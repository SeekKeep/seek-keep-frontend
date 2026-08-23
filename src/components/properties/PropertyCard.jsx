import React from 'react';

const PropertyCard = ({ property, onSelect, onDelete }) => {
  const { id, name, address, city, property_type, total_units, occupied_units, vacant_units, status } = property;

  const statusClass = status === 'active' ? 'active' : status === 'maintenance' ? 'maintenance' : 'inactive';

  return (
    <div className="property-card">
      <div className="image" style={{ background: `linear-gradient(135deg, #1a2a3a, #0a0a0f)` }}>
        <i className="fas fa-building" style={{ color: '#2a2a35', fontSize: '56px' }}></i>
        <span className={`status-badge ${statusClass}`}>{status}</span>
      </div>
      <div className="body">
        <h3>{name}</h3>
        <div className="address">{address}, {city}</div>
        <span className="type">{property_type}</span>
        <div className="stats">
          <div><div className="num">{total_units || 0}</div><div className="lbl">Units</div></div>
          <div><div className="num">{occupied_units || 0}</div><div className="lbl">Occupied</div></div>
          <div><div className="num">{vacant_units || 0}</div><div className="lbl">Vacant</div></div>
        </div>
        <div className="actions">
          <button className="btn btn-primary btn-sm" onClick={() => onSelect(property)}>
            <i className="fas fa-eye"></i> View
          </button>
          <button className="btn btn-outline btn-sm"><i className="fas fa-edit"></i> Edit</button>
          <button className="btn btn-danger btn-sm" onClick={() => onDelete && onDelete(id)}>
            <i className="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;