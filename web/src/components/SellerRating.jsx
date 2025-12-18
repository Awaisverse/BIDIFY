// Seller rating display component
// High cohesion: All rating display logic in one component

import { useState, useEffect } from 'react';
import reviewService from '../services/reviewService';
import { Link } from 'react-router-dom';

const SellerRating = ({ sellerId, showLink = true }) => {
  const [rating, setRating] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRating();
  }, [sellerId]);

  const loadRating = async () => {
    const result = await reviewService.calculateSellerRating(sellerId);
    if (result.success) {
      setRating(result);
    }
    setLoading(false);
  };

  if (loading) {
    return <span>Loading...</span>;
  }

  if (!rating || rating.totalReviews === 0) {
    return <span style={{ color: '#999' }}>No ratings yet</span>;
  }

  const renderStars = (average) => {
    const fullStars = Math.floor(average);
    const hasHalfStar = average % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <span style={{ color: '#ffc107', fontSize: '1.2rem' }}>
        {'★'.repeat(fullStars)}
        {hasHalfStar && '½'}
        {'☆'.repeat(emptyStars)}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      {renderStars(rating.averageRating)}
      <span style={{ fontWeight: 'bold' }}>{rating.averageRating}</span>
      <span style={{ color: '#666', fontSize: '0.9rem' }}>
        ({rating.totalReviews} {rating.totalReviews === 1 ? 'review' : 'reviews'})
      </span>
      {showLink && (
        <Link
          to={`/seller/${sellerId}/reviews`}
          style={{ fontSize: '0.9rem', color: '#1976d2', textDecoration: 'none' }}
        >
          View all
        </Link>
      )}
    </div>
  );
};

export default SellerRating;


