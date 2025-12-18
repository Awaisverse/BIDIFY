import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuction } from '../hooks/useAuction';
import paymentService from '../services/paymentService';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';

const BuyNow = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { auction, loading } = useAuction(id);
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handlePurchase = async () => {
    if (!user) {
      setError('Please login to purchase');
      return;
    }

    if (!auction?.buyNowPrice) {
      setError('Buy Now price not available');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const result = await paymentService.processPayment({
        method: paymentMethod,
        amount: auction.buyNowPrice,
        auctionId: id,
        userId: user.uid,
      });

      if (result.success) {
        // Redirect to success page or auction detail
        navigate(`/auctions/${id}?purchased=true`);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!auction) {
    return <div>Auction not found</div>;
  }

  if (!auction.buyNowPrice) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Buy Now Not Available</h2>
        <p>This auction does not have a Buy Now option.</p>
        <button onClick={() => navigate(`/auctions/${id}`)}>Back to Auction</button>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h2>Buy Now: {auction.title}</h2>
        
        <div style={{ marginBottom: '2rem', padding: '1.5rem', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Item:</strong> {auction.title}
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Price:</strong> PKR {auction.buyNowPrice.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>
            By purchasing now, you will skip the auction and buy this item immediately.
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            <strong>Payment Method:</strong>
          </label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
          >
            <option value="stripe">Stripe</option>
            <option value="easypaisa">Easypaisa</option>
            <option value="jazzcash">JazzCash</option>
          </select>
        </div>

        {error && (
          <div style={{ color: 'red', marginBottom: '1rem', padding: '1rem', backgroundColor: '#ffebee', borderRadius: '4px' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={handlePurchase}
            disabled={processing}
            style={{
              flex: 1,
              padding: '1rem',
              fontSize: '1.1rem',
              backgroundColor: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: processing ? 'not-allowed' : 'pointer',
            }}
          >
            {processing ? 'Processing...' : `Buy Now for PKR ${auction.buyNowPrice.toLocaleString()}`}
          </button>
          <button
            onClick={() => navigate(`/auctions/${id}`)}
            style={{
              padding: '1rem',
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
      </div>
    </ProtectedRoute>
  );
};

export default BuyNow;


