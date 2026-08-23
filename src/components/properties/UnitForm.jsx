// src/components/properties/UnitForm.jsx
import React, { useState, useEffect } from 'react';
import { createUnit, updateUnit, getProperties } from '../../api/properties';

const UnitForm = ({ propertyId, unit, onSave, onCancel }) => {
  const isEdit = !!unit;
  const [properties, setProperties] = useState([]);
  const [loadingProps, setLoadingProps] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    property_id: propertyId || '',
    unit_number: unit?.unit_number || '',
    unit_type: unit?.unit_type || 'studio',
    bedrooms: unit?.bedrooms || 1,
    bathrooms: unit?.bathrooms || 1,
    square_feet: unit?.square_feet || '',
    rent_amount: unit?.rent_amount || '',
    security_deposit: unit?.security_deposit || '',
    available_date: unit?.available_date || '',
    is_available: unit?.is_available ?? true,
    has_washer_dryer: unit?.has_washer_dryer || false,
    has_dishwasher: unit?.has_dishwasher || false,
    has_patio: unit?.has_patio || false,
    has_parking: unit?.has_parking || false,
    pet_friendly: unit?.pet_friendly || false,
    has_shared_rooms: unit?.has_shared_rooms || false,
    description: unit?.description || '',
  });

  // Fetch landlord's properties
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await getProperties();
        let data = [];
        if (response.data && response.data.data) {
          data = response.data.data;
        } else if (Array.isArray(response.data)) {
          data = response.data;
        }
        setProperties(data);
        // If no property preselected and we have properties, pick the first one
        if (!formData.property_id && data.length > 0) {
          setFormData(prev => ({ ...prev, property_id: data[0].id }));
        }
      } catch (error) {
        console.error('Failed to load properties', error);
      } finally {
        setLoadingProps(false);
      }
    };
    fetchProperties();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error when user changes something
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.property_id) {
      alert('Please select a property.');
      return;
    }

    // Prepare payload with proper data types
    const payload = {
      unit_number: formData.unit_number,
      unit_type: formData.unit_type,
      bedrooms: parseInt(formData.bedrooms) || 1,
      bathrooms: parseFloat(formData.bathrooms) || 1,
      square_feet: formData.square_feet ? parseInt(formData.square_feet) : null,
      rent_amount: parseFloat(formData.rent_amount) || 0,
      security_deposit: formData.security_deposit ? parseFloat(formData.security_deposit) : null,
      available_date: formData.available_date || null,
      is_available: formData.is_available,
      has_washer_dryer: formData.has_washer_dryer,
      has_dishwasher: formData.has_dishwasher,
      has_patio: formData.has_patio,
      has_parking: formData.has_parking,
      pet_friendly: formData.pet_friendly,
      has_shared_rooms: formData.has_shared_rooms,
      description: formData.description || '',
    };

    console.log('Submitting payload:', payload); // Debug log

    try {
      let response;
      if (isEdit) {
        response = await updateUnit(formData.property_id, unit.id, payload);
      } else {
        response = await createUnit(formData.property_id, payload);
      }
      onSave(response.data);
    } catch (err) {
      console.error('Unit save failed:', err);
      // Display detailed validation errors from backend
      const errorData = err.response?.data;
      if (errorData?.errors) {
        // Format errors as a readable string
        const errorMessages = Object.entries(errorData.errors)
          .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
          .join('; ');
        setError(`Validation failed: ${errorMessages}`);
      } else {
        setError(errorData?.message || 'Failed to save unit. Please try again.');
      }
    }
  };

  if (loadingProps) return <div className="loading">Loading properties...</div>;

  return (
    <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card" style={{ maxWidth: '600px', width: '100%', margin: '20px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h3><i className="fas fa-door-open"></i> {isEdit ? 'Edit' : 'Add'} Unit</h3>
        
        {error && (
          <div style={{ background: '#3a1a1a', color: '#ef4444', padding: '10px', borderRadius: '6px', marginBottom: '12px', border: '1px solid #ef4444' }}>
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Property *</label>
            <select name="property_id" value={formData.property_id} onChange={handleChange} required>
              <option value="">Select a property</option>
              {properties.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.address})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Unit Number *</label>
            <input type="text" name="unit_number" value={formData.unit_number} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Unit Type</label>
            <select name="unit_type" value={formData.unit_type} onChange={handleChange}>
              <option value="studio">Studio</option>
              <option value="1br">1 Bedroom</option>
              <option value="2br">2 Bedroom</option>
              <option value="3br">3 Bedroom</option>
              <option value="4br">4+ Bedroom</option>
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Bedrooms</label>
              <input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Bathrooms</label>
              <input type="number" step="0.5" name="bathrooms" value={formData.bathrooms} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Square Feet</label>
            <input type="number" name="square_feet" value={formData.square_feet} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Rent Amount *</label>
            <input type="number" step="0.01" name="rent_amount" value={formData.rent_amount} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Security Deposit</label>
            <input type="number" step="0.01" name="security_deposit" value={formData.security_deposit} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Available Date</label>
            <input type="date" name="available_date" value={formData.available_date} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>
              <input type="checkbox" name="is_available" checked={formData.is_available} onChange={handleChange} />
              Is Available
            </label>
          </div>
          <div className="form-group">
            <label>Features</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <label><input type="checkbox" name="has_washer_dryer" checked={formData.has_washer_dryer} onChange={handleChange} /> Washer/Dryer</label>
              <label><input type="checkbox" name="has_dishwasher" checked={formData.has_dishwasher} onChange={handleChange} /> Dishwasher</label>
              <label><input type="checkbox" name="has_patio" checked={formData.has_patio} onChange={handleChange} /> Patio</label>
              <label><input type="checkbox" name="has_parking" checked={formData.has_parking} onChange={handleChange} /> Parking</label>
              <label><input type="checkbox" name="pet_friendly" checked={formData.pet_friendly} onChange={handleChange} /> Pet Friendly</label>
              <label><input type="checkbox" name="has_shared_rooms" checked={formData.has_shared_rooms} onChange={handleChange} /> Shared Rooms</label>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" rows="3" value={formData.description} onChange={handleChange} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-success"><i className="fas fa-save"></i> Save Unit</button>
            <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UnitForm;