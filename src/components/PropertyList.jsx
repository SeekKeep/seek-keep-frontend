import React from 'react';
import PropertyCard from './PropertyCard';

const PropertyList = ({ properties, loading, selectedId, onSelect }) => {
  console.log('PropertyList received:', properties);
  
  if (loading) return <div className="loading">Loading properties...</div>;
  if (!properties || properties.length === 0) return <div className="empty">No properties found.</div>;

  return (
    <div className="property-list">
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          isSelected={property.id === selectedId}
          onSelect={onSelect}  // Make sure this is passed correctly
        />
      ))}
    </div>
  );
};

export default PropertyList;