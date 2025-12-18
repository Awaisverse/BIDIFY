import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import auctionService from '../services/auctionService';
import ProtectedRoute from '../components/ProtectedRoute';

const CreateAuction = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startingPrice: '',
    buyNowPrice: '',
    type: 'standard',
    endTime: '',
    category: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!user) {
      setError('You must be logged in to create an auction');
      setLoading(false);
      return;
    }

    const auctionData = {
      sellerId: user.uid,
      title: formData.title,
      description: formData.description,
      startingPrice: parseFloat(formData.startingPrice),
      buyNowPrice: formData.buyNowPrice ? parseFloat(formData.buyNowPrice) : null,
      type: formData.type,
      endTime: new Date(formData.endTime),
      category: formData.category,
      images: [], // TODO: Add image upload
    };

    const result = await auctionService.createAuction(auctionData);

    if (result.success) {
      navigate(`/auctions/${result.id}`);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h2>Create New Auction</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label>Title:</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Description:</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows="5"
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Starting Price (PKR):</label>
            <input
              type="number"
              value={formData.startingPrice}
              onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
              required
              min="0"
              step="100"
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Buy Now Price (PKR) - Optional:</label>
            <input
              type="number"
              value={formData.buyNowPrice}
              onChange={(e) => setFormData({ ...formData, buyNowPrice: e.target.value })}
              min="0"
              step="100"
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Auction Type:</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              style={{ width: '100%', padding: '0.5rem' }}
            >
              <option value="standard">Standard Auction</option>
              <option value="sealed">Sealed Auction</option>
              <option value="timed">Timed Auction</option>
              <option value="buy-now">Buy Now Only</option>
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>End Time:</label>
            <input
              type="datetime-local"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Category:</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
          >
            {loading ? 'Creating...' : 'Create Auction'}
          </button>
        </form>
      </div>
    </ProtectedRoute>
  );
};

export default CreateAuction;


