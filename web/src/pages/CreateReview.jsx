import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import reviewService from '../services/reviewService';
import auctionService from '../services/auctionService';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';

const CreateReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [auction, setAuction] = useState(null);
  const [canReview, setCanReview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    comment: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadAuctionAndCheckReview();
  }, [id, user]);

  const loadAuctionAndCheckReview = async () => {
    if (!user || !id) return;

    setLoading(true);
    const auctionResult = await auctionService.getAuction(id);
    if (auctionResult.success) {
      setAuction(auctionResult.data);
      
      const reviewCheck = await reviewService.canReview(user.uid, auctionResult.data.sellerId, id);
      if (reviewCheck.success) {
        setCanReview(reviewCheck.canReview);
        if (!reviewCheck.canReview) {
          setError(reviewCheck.reason);
        }
      }
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (!user || !auction) {
      setError('Invalid request');
      setSubmitting(false);
      return;
    }

    const result = await reviewService.createReview({
      buyerId: user.uid,
      sellerId: auction.sellerId,
      auctionId: id,
      rating: formData.rating,
      comment: formData.comment,
    });

    if (result.success) {
      navigate(`/auctions/${id}`);
    } else {
      setError(result.error);
    }

    setSubmitting(false);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!auction) {
    return <div>Auction not found</div>;
  }

  if (!canReview) {
    return (
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <h2>Cannot Review</h2>
        <p>{error || 'You cannot review this auction.'}</p>
        <button onClick={() => navigate(`/auctions/${id}`)}>Back to Auction</button>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h2>Write a Review</h2>
        <p style={{ marginBottom: '2rem', color: '#666' }}>
          Review for: <strong>{auction.title}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '1rem' }}>
              <strong>Rating:</strong>
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', fontSize: '2rem' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '2rem',
                    color: star <= formData.rating ? '#ffc107' : '#e0e0e0',
                    padding: 0,
                  }}
                >
                  ★
                </button>
              ))}
            </div>
            <div style={{ marginTop: '0.5rem', color: '#666' }}>
              {formData.rating === 5 && 'Excellent'}
              {formData.rating === 4 && 'Good'}
              {formData.rating === 3 && 'Average'}
              {formData.rating === 2 && 'Poor'}
              {formData.rating === 1 && 'Very Poor'}
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              <strong>Comment:</strong>
            </label>
            <textarea
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              rows="6"
              required
              style={{ width: '100%', padding: '0.75rem', fontSize: '1rem', border: '1px solid #ccc', borderRadius: '4px' }}
              placeholder="Share your experience..."
            />
          </div>

          {error && (
            <div style={{ color: 'red', marginBottom: '1rem', padding: '1rem', backgroundColor: '#ffebee', borderRadius: '4px' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                flex: 1,
                padding: '0.75rem 1.5rem',
                fontSize: '1rem',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/auctions/${id}`)}
              style={{
                padding: '0.75rem 1.5rem',
                fontSize: '1rem',
                backgroundColor: '#e0e0e0',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
};

export default CreateReview;


