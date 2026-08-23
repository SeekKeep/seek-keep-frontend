// src/components/properties/RoomForm.jsx
import React, { useState, useEffect } from 'react';
import { createRoom, updateRoom, getProperties, getUnits } from '../../api/properties';

const RoomForm = ({ room, onSave, onCancel }) => {
  const isEdit = !!room;
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [loadingProps, setLoadingProps] = useState(true);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    property_id: room?.property_ref?.id || '',
    unit_id: room?.unit?.id || '',
    room_number: room?.room_number || '',
    room_type: room?.room_type || 'standard',
    rental_type: room?.rental_type || 'monthly',
    daily_rate: room?.daily_rate || '',
    weekly_rate: room?.weekly_rate || '',
    monthly_rate: room?.monthly_rate || '',
    max_occupancy: room?.max_occupancy || 1,
    is_available: room?.is_available ?? true,
    square_feet: room?.square_feet || '',
    has_private_bathroom: room?.has_private_bathroom || false,
    has_private_entrance: room?.has_private_entrance || false,
    has_kitchenette: room?.has_kitchenette || false,
    has_balcony: room?.has_balcony || false,
    has_tv: room?.has_tv ?? true,
    has_wifi: room?.has_wifi ?? true,
    has_air_conditioning: room?.has_air_conditioning || false,
    pet_friendly: room?.pet_friendly || false,
    furnished: room?.furnished ?? true,
    min_stay_days: room?.min_stay_days || 1,
    max_stay_days: room?.max_stay_days || '',
    cleaning_fee: room?.cleaning_fee || 0,
    security_deposit: room?.security_deposit || '',
    description: room?.description || '',
  });

  // Fetch properties
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await getProperties();
        let data = [];
        if (response.data && response.data.data) data = response.data.data;
        else if (Array.isArray(response.data)) data = response.data;
        setProperties(data);
        if (!formData.property_id && data.length > 0) {
          setFormData(prev => ({ ...prev, property_id: data[0].id }));
        }
      } catch (err) {
        console.error('Failed to load properties', err);
        setError('Failed to load properties');
      } finally {
        setLoadingProps(false);
      }
    };
    fetchProperties();
  }, []);

  // Fetch units when property changes
  useEffect(() => {
    if (!formData.property_id) {
      setUnits([]);
      return;
    }
    const fetchUnits = async () => {
      setLoadingUnits(true);
      try {
        const response = await getUnits(formData.property_id);
        setUnits(response.data.data || []);
      } catch (err) {
        console.error('Failed to load units', err);
        setUnits([]);
      } finally {
        setLoadingUnits(false);
      }
    };
    fetchUnits();
  }, [formData.property_id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear errors when user changes something
    setError(null);
    setFieldErrors({});
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSuccess(false);

    // --- Validate rental type + required rate ---
    const rentalType = formData.rental_type;
    let rateError = null;
    if (rentalType === 'daily' && !formData.daily_rate) {
      rateError = 'Daily rate is required for daily rentals.';
    } else if (rentalType === 'weekly' && !formData.weekly_rate) {
      rateError = 'Weekly rate is required for weekly rentals.';
    } else if (rentalType === 'monthly' && !formData.monthly_rate) {
      rateError = 'Monthly rate is required for monthly rentals.';
    }

    if (rateError) {
      setError(rateError);
      return;
    }

    // Build the payload
    const payload = {
      room_number: formData.room_number,
      room_type: formData.room_type,
      rental_type: formData.rental_type,
      daily_rate: formData.daily_rate ? parseFloat(formData.daily_rate) : null,
      weekly_rate: formData.weekly_rate ? parseFloat(formData.weekly_rate) : null,
      monthly_rate: formData.monthly_rate ? parseFloat(formData.monthly_rate) : null,
      max_occupancy: parseInt(formData.max_occupancy) || 1,
      is_available: formData.is_available,
      square_feet: formData.square_feet ? parseInt(formData.square_feet) : null,
      has_private_bathroom: formData.has_private_bathroom,
      has_private_entrance: formData.has_private_entrance,
      has_kitchenette: formData.has_kitchenette,
      has_balcony: formData.has_balcony,
      has_tv: formData.has_tv,
      has_wifi: formData.has_wifi,
      has_air_conditioning: formData.has_air_conditioning,
      pet_friendly: formData.pet_friendly,
      furnished: formData.furnished,
      min_stay_days: parseInt(formData.min_stay_days) || 1,
      max_stay_days: formData.max_stay_days ? parseInt(formData.max_stay_days) : null,
      cleaning_fee: parseFloat(formData.cleaning_fee) || 0,
      security_deposit: formData.security_deposit ? parseFloat(formData.security_deposit) : null,
      description: formData.description || '',
    };

    // 🟢 Decide which parent to send – ONLY ONE
    if (formData.unit_id) {
      payload.unit_id = parseInt(formData.unit_id);
    } else if (formData.property_id) {
      payload.property_id = parseInt(formData.property_id);
    } else {
      setError('Please select a property or unit.');
      return;
    }

    try {
      let response;
      if (isEdit) {
        response = await updateRoom(room.id, payload);
      } else {
        response = await createRoom(payload);
      }
      // Success
      setSuccess(true);
      // Wait a moment, then call onSave to refresh the parent list
      setTimeout(() => {
        onSave(response.data);
      }, 500);

    } catch (err) {
      console.error('Room save failed:', err);
      console.error('Error response:', err.response);
      const errorData = err.response?.data;
      if (errorData?.errors) {
        setFieldErrors(errorData.errors);
        const messages = Object.entries(errorData.errors)
          .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
          .join('; ');
        setError(`Validation failed: ${messages}`);
      } else if (errorData?.message) {
        setError(errorData.message);
      } else if (errorData && typeof errorData === 'string') {
        setError(errorData);
      } else {
        // If there's a status code but no data, show status text
        if (err.response?.status === 400) {
          setError('Bad request. Please check your input.');
        } else if (err.response?.status === 403) {
          setError('You do not have permission to perform this action.');
        } else if (err.response?.status === 404) {
          setError('Resource not found.');
        } else {
          setError('Failed to save room. Please try again.');
        }
      }
    }
        
  };

  if (loadingProps) return <div className="loading">Loading properties...</div>;

  return (
    <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card" style={{ maxWidth: '700px', width: '100%', margin: '20px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h3><i className="fas fa-bed"></i> {isEdit ? 'Edit' : 'Add'} Room</h3>

        {/* Success message */}
        {success && (
          <div style={{ background: '#1a3a2a', color: '#4ade80', padding: '10px', borderRadius: '6px', marginBottom: '12px', border: '1px solid #4ade80' }}>
            <i className="fas fa-check-circle"></i> Room {isEdit ? 'updated' : 'created'} successfully!
          </div>
        )}

        {/* General error message */}
        {error && !success && (
          <div style={{ background: '#3a1a1a', color: '#ef4444', padding: '10px', borderRadius: '6px', marginBottom: '12px', border: '1px solid #ef4444' }}>
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Property</label>
            <select name="property_id" value={formData.property_id} onChange={handleChange}>
              <option value="">Select a property</option>
              {properties.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Unit (optional – for shared housing)</label>
            <select name="unit_id" value={formData.unit_id} onChange={handleChange} disabled={!formData.property_id || loadingUnits}>
              <option value="">Select a unit</option>
              {units.map(u => (
                <option key={u.id} value={u.id}>{u.unit_number}</option>
              ))}
            </select>
            {loadingUnits && <span style={{ fontSize: '12px', color: '#8888a0' }}>Loading units...</span>}
          </div>
          <div className="form-group">
            <label>Room Number *</label>
            <input type="text" name="room_number" value={formData.room_number} onChange={handleChange} required />
            {fieldErrors.room_number && (
              <span style={{ color: '#ef4444', fontSize: '12px' }}>{fieldErrors.room_number.join(', ')}</span>
            )}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Room Type</label>
              <select name="room_type" value={formData.room_type} onChange={handleChange}>
                <option value="single">Single</option>
                <option value="double">Double</option>
                <option value="twin">Twin</option>
                <option value="suite">Suite</option>
                <option value="standard">Standard</option>
                <option value="deluxe">Deluxe</option>
                <option value="presidential">Presidential</option>
              </select>
            </div>
            <div className="form-group">
              <label>Rental Type</label>
              <select name="rental_type" value={formData.rental_type} onChange={handleChange}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Daily Rate</label>
              <input type="number" step="0.01" name="daily_rate" value={formData.daily_rate} onChange={handleChange} />
              {fieldErrors.daily_rate && (
                <span style={{ color: '#ef4444', fontSize: '12px' }}>{fieldErrors.daily_rate.join(', ')}</span>
              )}
            </div>
            <div className="form-group">
              <label>Weekly Rate</label>
              <input type="number" step="0.01" name="weekly_rate" value={formData.weekly_rate} onChange={handleChange} />
              {fieldErrors.weekly_rate && (
                <span style={{ color: '#ef4444', fontSize: '12px' }}>{fieldErrors.weekly_rate.join(', ')}</span>
              )}
            </div>
            <div className="form-group">
              <label>Monthly Rate</label>
              <input type="number" step="0.01" name="monthly_rate" value={formData.monthly_rate} onChange={handleChange} />
              {fieldErrors.monthly_rate && (
                <span style={{ color: '#ef4444', fontSize: '12px' }}>{fieldErrors.monthly_rate.join(', ')}</span>
              )}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Max Occupancy</label>
              <input type="number" name="max_occupancy" value={formData.max_occupancy} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Square Feet</label>
              <input type="number" name="square_feet" value={formData.square_feet} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Min Stay (days)</label>
              <input type="number" name="min_stay_days" value={formData.min_stay_days} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Max Stay (days)</label>
              <input type="number" name="max_stay_days" value={formData.max_stay_days} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Cleaning Fee</label>
              <input type="number" step="0.01" name="cleaning_fee" value={formData.cleaning_fee} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Security Deposit</label>
              <input type="number" step="0.01" name="security_deposit" value={formData.security_deposit} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Features</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <label><input type="checkbox" name="has_private_bathroom" checked={formData.has_private_bathroom} onChange={handleChange} /> Private Bathroom</label>
              <label><input type="checkbox" name="has_private_entrance" checked={formData.has_private_entrance} onChange={handleChange} /> Private Entrance</label>
              <label><input type="checkbox" name="has_kitchenette" checked={formData.has_kitchenette} onChange={handleChange} /> Kitchenette</label>
              <label><input type="checkbox" name="has_balcony" checked={formData.has_balcony} onChange={handleChange} /> Balcony</label>
              <label><input type="checkbox" name="has_tv" checked={formData.has_tv} onChange={handleChange} /> TV</label>
              <label><input type="checkbox" name="has_wifi" checked={formData.has_wifi} onChange={handleChange} /> Wi-Fi</label>
              <label><input type="checkbox" name="has_air_conditioning" checked={formData.has_air_conditioning} onChange={handleChange} /> Air Conditioning</label>
              <label><input type="checkbox" name="pet_friendly" checked={formData.pet_friendly} onChange={handleChange} /> Pet Friendly</label>
              <label><input type="checkbox" name="furnished" checked={formData.furnished} onChange={handleChange} /> Furnished</label>
              <label><input type="checkbox" name="is_available" checked={formData.is_available} onChange={handleChange} /> Available</label>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" rows="3" value={formData.description} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-success"><i className="fas fa-save"></i> {isEdit ? 'Update' : 'Save'} Room</button>
            <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomForm;