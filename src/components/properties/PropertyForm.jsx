import React, { useState } from 'react';
import { createProperty, updateProperty } from '../../api/properties';

const PropertyForm = ({ property, onSave, onCancel }) => {
  const isEdit = !!property;
  const [formData, setFormData] = useState({
    name: property?.name || '',
    property_type: property?.property_type || 'apartment',
    address: property?.address || '',
    city: property?.city || '',
    state: property?.state || '',
    zip_code: property?.zip_code || '',
    country: property?.country || 'Nigeria',
    description: property?.description || '',
    total_units: property?.total_units || 1,
    total_floors: property?.total_floors || 1,
    year_built: property?.year_built || '',
    status: property?.status || 'active',
    purchase_price: property?.purchase_price || '',
    current_value: property?.current_value || '',
    property_tax: property?.property_tax || '',
    insurance_cost: property?.insurance_cost || '',
    latitude: property?.latitude || '',
    longitude: property?.longitude || '',
    featured_image: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Prepare data – for FormData (if file) or plain JSON
    const payload = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
        payload.append(key, formData[key]);
      }
    });

    try {
      let response;
      if (isEdit) {
        response = await updateProperty(property.id, payload);
      } else {
        response = await createProperty(payload);
      }

      // The backend returns { status, data, message }
      const savedProperty = response.data?.data || response.data;
      onSave(savedProperty);
    } catch (err) {
      console.error('Property save failed:', err);
      setError(err.response?.data?.message || 'Failed to save property. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>
        <i className="fas fa-edit"></i> {isEdit ? 'Edit' : 'Add'} Property
      </h3>
      {error && <div className="error" style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Property Name *</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="e.g., Oakwood Apartments" required />
          </div>
          <div className="form-group">
            <label>Property Type *</label>
            <select name="property_type" value={formData.property_type} onChange={handleChange} required>
              <option value="apartment">Apartment Building</option>
              <option value="house">Single Family Home</option>
              <option value="condo">Condo</option>
              <option value="hotel">Hotel / Guest House</option>
              <option value="commercial">Commercial</option>
              <option value="mixed">Mixed Use</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Address *</label>
          <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Street address" required />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>City *</label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="City" required />
          </div>
          <div className="form-group">
            <label>State *</label>
            <input type="text" name="state" value={formData.state} onChange={handleChange} placeholder="State" required />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>ZIP Code</label>
            <input type="text" name="zip_code" value={formData.zip_code} onChange={handleChange} placeholder="ZIP Code" />
          </div>
          <div className="form-group">
            <label>Country</label>
            <input type="text" name="country" value={formData.country} onChange={handleChange} placeholder="Country" />
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea name="description" rows="3" value={formData.description} onChange={handleChange} placeholder="Describe your property..." />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Total Floors</label>
            <input type="number" name="total_floors" value={formData.total_floors} onChange={handleChange} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Year Built</label>
            <input type="number" name="year_built" value={formData.year_built} onChange={handleChange} placeholder="e.g., 2018" />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="active">Active</option>
              <option value="maintenance">Under Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Latitude</label>
            <input type="text" name="latitude" value={formData.latitude} onChange={handleChange} placeholder="e.g., 6.5244" />
          </div>
          <div className="form-group">
            <label>Longitude</label>
            <input type="text" name="longitude" value={formData.longitude} onChange={handleChange} placeholder="e.g., 3.3792" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Purchase Price</label>
            <input type="number" step="0.01" name="purchase_price" value={formData.purchase_price} onChange={handleChange} placeholder="₦" />
          </div>
          <div className="form-group">
            <label>Current Value</label>
            <input type="number" step="0.01" name="current_value" value={formData.current_value} onChange={handleChange} placeholder="₦" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Property Tax</label>
            <input type="number" step="0.01" name="property_tax" value={formData.property_tax} onChange={handleChange} placeholder="₦" />
          </div>
          <div className="form-group">
            <label>Insurance Cost</label>
            <input type="number" step="0.01" name="insurance_cost" value={formData.insurance_cost} onChange={handleChange} placeholder="₦" />
          </div>
        </div>

        <div className="form-group">
          <label>Featured Image</label>
          <input type="file" name="featured_image" onChange={handleChange} accept="image/*" />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-success" disabled={loading}>
            <i className="fas fa-save"></i> {loading ? 'Saving...' : 'Save Property'}
          </button>
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;