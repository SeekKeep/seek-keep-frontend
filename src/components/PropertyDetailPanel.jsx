import React, { useState, useEffect, useRef } from 'react';
import { getPropertyDetail, getPropertyReviews, addReview } from '../api/discover';
import { useAuth } from '../context/AuthContext';
import './PropertyDetailPanel.css';

const PropertyDetailPanel = ({ propertyId, onClose }) => {
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [height, setHeight] = useState(400); // Default height in px
  const [isCollapsed, setIsCollapsed] = useState(false);
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startHeight = useRef(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [propRes, revRes] = await Promise.all([
          getPropertyDetail(propertyId),
          getPropertyReviews(propertyId, { limit: 10 })
        ]);
        setProperty(propRes.data.data);
        setReviews(revRes.data.data || []);
      } catch (error) {
        console.error('Failed to load property details', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [propertyId]);

  // Drag handlers
  const handleMouseDown = (e) => {
    if (e.target.closest('.panel-controls')) return;
    isDragging.current = true;
    startY.current = e.clientY;
    startHeight.current = height;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const deltaY = startY.current - e.clientY;
    const newHeight = Math.min(Math.max(startHeight.current + deltaY, 150), window.innerHeight * 0.85);
    setHeight(newHeight);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
    if (!isCollapsed) {
      // Store current height before collapsing
      setHeight(50); // Collapsed height (just the header)
    } else {
      // Restore to previous height
      setHeight(400);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!rating || !reviewText.trim()) return;
    setSubmitting(true);
    try {
      const response = await addReview(propertyId, { rating, comment: reviewText });
      setReviews([response.data.data, ...reviews]);
      setRating(0);
      setReviewText('');
    } catch (error) {
      console.error('Failed to submit review', error);
      alert('You have already reviewed this property or an error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="detail-panel" style={{ height: '200px' }}>
      <div className="panel-header" ref={dragRef} onMouseDown={handleMouseDown}>
        <div className="panel-controls">
          <button className="panel-btn" onClick={toggleCollapse}>
            <i className={`fas fa-chevron-${isCollapsed ? 'up' : 'down'}`}></i>
          </button>
          <button className="panel-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="panel-title">Loading...</div>
        <div className="drag-handle">
          <span className="dots">⋯</span>
        </div>
      </div>
      <div className="panel-body" style={{ display: isCollapsed ? 'none' : 'block' }}>
        <div className="loading">Loading property details...</div>
      </div>
    </div>
  );

  if (!property) return (
    <div className="detail-panel" style={{ height: '200px' }}>
      <div className="panel-header" ref={dragRef} onMouseDown={handleMouseDown}>
        <div className="panel-controls">
          <button className="panel-btn" onClick={toggleCollapse}>
            <i className={`fas fa-chevron-${isCollapsed ? 'up' : 'down'}`}></i>
          </button>
          <button className="panel-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="panel-title">Error</div>
        <div className="drag-handle">
          <span className="dots">⋯</span>
        </div>
      </div>
      <div className="panel-body" style={{ display: isCollapsed ? 'none' : 'block' }}>
        <div className="error">Property not found</div>
      </div>
    </div>
  );

  // Convert average_rating to number
  const avgRating = parseFloat(property.average_rating) || 0;
  const fullStars = Math.round(avgRating);
  const emptyStars = 5 - fullStars;
  
  // Get price from property
  const price = property.price || property.monthly_rent || 'N/A';
  const formattedPrice = typeof price === 'number' ? price.toLocaleString() : price;

  return (
    <div 
      className={`detail-panel ${isCollapsed ? 'collapsed' : ''}`} 
      ref={panelRef}
      style={{ height: isCollapsed ? '50px' : `${height}px` }}
    >
      <div 
        className="panel-header" 
        ref={dragRef} 
        onMouseDown={handleMouseDown}
      >
        <div className="panel-controls">
          <button className="panel-btn" onClick={toggleCollapse} title="Collapse/Expand">
            <i className={`fas fa-chevron-${isCollapsed ? 'up' : 'down'}`}></i>
          </button>
          <button className="panel-btn" onClick={onClose} title="Close panel">
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="panel-title">
          <span className="property-name">{property.name}</span>
          <span className="property-price">₦{formattedPrice}</span>
        </div>
        <div className="drag-handle">
          <span className="dots">⋮</span>
          <span className="drag-hint">Drag to resize</span>
        </div>
      </div>

      <div className="panel-body" style={{ display: isCollapsed ? 'none' : 'block' }}>
        {/* Rating Section */}
        <div className="detail-rating">
          <div className="rating-main">
            <span className="rating-avg">{avgRating.toFixed(1)}</span>
            <span className="rating-stars">
              {'★'.repeat(fullStars)}
              {'☆'.repeat(emptyStars)}
            </span>
            <span className="rating-count">({property.total_reviews || 0} reviews)</span>
          </div>
          <div className="rating-meta">
            <span><i className="fas fa-map-pin"></i> {property.address}, {property.city}</span>
            <span><i className="fas fa-building"></i> {property.property_type}</span>
          </div>
        </div>

        {/* Description */}
        <div className="detail-description">
          <p>{property.description || 'No description available.'}</p>
        </div>

        {/* Reviews Section */}
        <div className="detail-reviews">
          <h4>
            <i className="fas fa-comment"></i> Reviews 
            <span className="review-count">{reviews.length}</span>
          </h4>
          <div className="reviews-list">
            {reviews.length === 0 && (
              <p className="empty">No reviews yet. Be the first to review!</p>
            )}
            {reviews.map((review) => (
              <div key={review.id} className="review-item">
                <div className="review-header">
                  <span className="reviewer-name">
                    <i className="fas fa-user-circle"></i> 
                    {review.user_full_name || review.user_username || 'Anonymous'}
                  </span>
                  <span className="review-stars">
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </span>
                  <span className="review-date">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="review-text">{review.comment || 'No comment provided.'}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Add Review Section */}
        {user ? (
          <form onSubmit={handleReviewSubmit} className="add-review">
            <div className="review-input-header">
              <span className="review-label">Write a review</span>
            </div>
            <div className="star-input">
              <span>Rate: </span>
              {[1, 2, 3, 4, 5].map((s) => (
                <span 
                  key={s} 
                  onClick={() => setRating(s)} 
                  className={s <= rating ? 'selected' : ''}
                >
                  ★
                </span>
              ))}
            </div>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your experience..."
              rows="2"
            />
            <button 
              type="submit" 
              className="btn btn-success" 
              disabled={submitting || !rating || !reviewText.trim()}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <div className="login-prompt">
            <i className="fas fa-lock"></i> Please <a href="/login">log in</a> to leave a review.
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyDetailPanel;