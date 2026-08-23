import React from 'react';

const PropertyDetail = ({ property, onBack }) => {
  if (!property) return null;

  const { 
    name, address, city, state, country, property_type, 
    total_units, total_floors, year_built, status,
    description, purchase_price, current_value, 
    property_tax, insurance_cost, monthly_rent, 
    created_at, updated_at, average_rating, total_reviews,
    landlord, images 
  } = property;

  const statusClass = status === 'active' ? 'active' : status === 'maintenance' ? 'maintenance' : 'inactive';

  return (
    <div className="property-detail">
      <button className="btn btn-outline" onClick={onBack} style={{ marginBottom: '16px' }}>
        <i className="fas fa-arrow-left"></i> Back
      </button>

      {/* Hero */}
      <div className="detail-hero">
        <div className="icon"><i className="fas fa-building"></i></div>
        <div className="info">
          <h2>{name}</h2>
          <div className="address">{address}, {city}, {state}, {country}</div>
          <div className="badge-group">
            <span className={`badge badge-${statusClass}`}>{status}</span>
            <span className="badge" style={{ background: '#1a2a3a', color: '#60a5fa' }}>{property_type}</span>
            <span className="badge" style={{ background: '#1a3a2a', color: '#4ade80' }}>{total_units} Units</span>
            <span className="badge" style={{ background: '#3a2a1a', color: '#fbbf24' }}>⭐ {average_rating || 0}</span>
          </div>
        </div>
        <div className="stats-row">
          <div className="stat"><div className="num">{property.occupied_units || 0}</div><div className="lbl">Occupied</div></div>
          <div className="stat"><div className="num">{property.vacant_units || 0}</div><div className="lbl">Vacant</div></div>
          <div className="stat"><div className="num">₦{monthly_rent?.toLocaleString() || 0}</div><div className="lbl">Monthly Rent</div></div>
        </div>
      </div>

      {/* Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="card">
          <h3><i className="fas fa-info-circle"></i> Property Details</h3>
          <div className="row"><span className="label">Type</span><span className="value">{property_type}</span></div>
          <div className="row"><span className="label">Total Units</span><span className="value">{total_units}</span></div>
          <div className="row"><span className="label">Total Floors</span><span className="value">{total_floors}</span></div>
          <div className="row"><span className="label">Year Built</span><span className="value">{year_built || 'N/A'}</span></div>
          <div className="row"><span className="label">Status</span><span className="value"><span className={`badge badge-${statusClass}`}>{status}</span></span></div>
          <div className="row"><span className="label">Created</span><span className="value">{created_at ? new Date(created_at).toLocaleDateString() : 'N/A'}</span></div>
          <div className="row"><span className="label">Updated</span><span className="value">{updated_at ? new Date(updated_at).toLocaleDateString() : 'N/A'}</span></div>
        </div>
        <div className="card">
          <h3><i className="fas fa-money-bill-wave"></i> Financial Information</h3>
          <div className="row"><span className="label">Purchase Price</span><span className="value">₦{purchase_price?.toLocaleString() || 'N/A'}</span></div>
          <div className="row"><span className="label">Current Value</span><span className="value" style={{ color: '#4ade80' }}>₦{current_value?.toLocaleString() || 'N/A'}</span></div>
          <div className="row"><span className="label">Property Tax</span><span className="value">₦{property_tax?.toLocaleString() || 'N/A'}</span></div>
          <div className="row"><span className="label">Insurance</span><span className="value">₦{insurance_cost?.toLocaleString() || 'N/A'}</span></div>
          <div className="row"><span className="label">Monthly Rent</span><span className="value" style={{ color: '#60a5fa' }}>₦{monthly_rent?.toLocaleString() || 'N/A'}</span></div>
        </div>
      </div>

      {/* Description */}
      <div className="card">
        <h3><i className="fas fa-align-left"></i> Description</h3>
        <p style={{ color: '#a0a0b0', fontSize: '14px', lineHeight: '1.7' }}>
          {description || 'No description available.'}
        </p>
      </div>
    </div>
  );
};

export default PropertyDetail;