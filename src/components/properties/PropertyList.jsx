import React from 'react';
import PropertyCard from './PropertyCard';

const PropertyList = ({ properties, loading, onSelect, onDelete }) => {
  if (loading) return <div className="loading">Loading properties...</div>;
  if (!properties || properties.length === 0) return <div className="empty">No properties found.</div>;

  return (
    <div className="property-grid">
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          onSelect={onSelect}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default PropertyList;