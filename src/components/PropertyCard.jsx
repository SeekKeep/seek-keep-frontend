import React from 'react';

const PropertyCard = ({ property, isSelected, onSelect }) => {
  const { 
    id, 
    name, 
    address, 
    city, 
    property_type, 
    average_rating, 
    total_reviews, 
    featured_image,
    images = []
  } = property;

  // Convert average_rating to number (it comes as string from API)
  const rating = parseFloat(average_rating) || 0;
  const displayRating = rating.toFixed(1);
  
  // Get first image if available
  const imageUrl = featured_image || (images.length > 0 ? images[0].image : null);

  const handleClick = () => {
    if (onSelect) {
      onSelect(property);
    }
  };

  return (
    <div
      className={`property-card ${isSelected ? 'active' : ''}`}
      onClick={handleClick}
    >
      {imageUrl && (
        <div className="property-image">
          <img src={imageUrl} alt={name} />
        </div>
      )}
      <div className="property-content">
        <div className="flex justify-between items-start">
          <div>
            <h4>{name}</h4>
            <p className="address"><i className="fas fa-map-pin"></i> {address}, {city}</p>
            <span className="type">{property_type}</span>
          </div>
          <div className="price">₦{property.price?.toLocaleString() || 'N/A'}</div>
        </div>
        <div className="rating">
          <i className="fas fa-star"></i>
          <span>{displayRating}</span>
          <span className="count">({total_reviews || 0} reviews)</span>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;