import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import reviewService from '../services/reviewService';
import userService from '../services/userService';
import SellerRating from '../components/SellerRating';
import LoadingSpinner from '../components/LoadingSpinner';

const SellerReviews = () => {
  const { sellerId } = useParams();
  const [reviews, setReviews] = useState([]);
  const [seller, setSeller] = useState(null);
  const [rating, setRating] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [sellerId]);

  const loadData = async () => {
    setLoading(true);
    
    // Load seller info
    const sellerResult = await userService.getUserProfile(sellerId);
    if (sellerResult.success) {
      setSeller(sellerResult.data);
    }

    // Load reviews
    const reviewsResult = await reviewService.getSellerReviews(sellerId);
    if (reviewsResult.success) {
      setReviews(reviewsResult.data);
    }

    // Load rating
    const ratingResult = await reviewService.calculateSellerRating(sellerId);
    if (ratingResult.success) {
      setRating(ratingResult);
    }

    setLoading(false);
  };

  const renderStars = (rating) => {
    return (
      <span style={{ color: '#ffc107' }}>
        {'★'.repeat(rating)}
        {'☆'.repeat(5 - rating)}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Seller Reviews</h2>
      
      {seller && (
        <div style={{ marginBottom: '2rem', padding: '1.5rem', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <h3>{seller.displayName || seller.email}</h3>
          <SellerRating sellerId={sellerId} showLink={false} />
        </div>
      )}

      {rating && rating.ratingBreakdown && (
        <div style={{ marginBottom: '2rem', padding: '1.5rem', backgroundColor: 'white', border: '1px solid #e0e0e0', borderRadius: '8px' }}>
          <h4>Rating Breakdown</h4>
          {[5, 4, 3, 2, 1].map((star) => (
            <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
              <span>{star} stars</span>
              <div style={{ flex: 1, height: '20px', backgroundColor: '#e0e0e0', borderRadius: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    backgroundColor: '#ffc107',
                    width: `${(rating.ratingBreakdown[star] || 0) / rating.totalReviews * 100}%`,
                  }}
                />
              </div>
              <span>{rating.ratingBreakdown[star] || 0}</span>
            </div>
          ))}
        </div>
      )}

      <h3>All Reviews ({reviews.length})</h3>
      
      {reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
          No reviews yet
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reviews.map((review) => (
            <div
              key={review.id}
              style={{
                padding: '1.5rem',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                backgroundColor: 'white',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {review.buyerName || 'Anonymous'}
                  </div>
                  <div>{renderStars(review.rating)}</div>
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  {review.createdAt?.toDate?.().toLocaleDateString() || 'Recently'}
                </div>
              </div>
              {review.comment && (
                <div style={{ color: '#333', lineHeight: '1.6' }}>
                  {review.comment}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerReviews;


