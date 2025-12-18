import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import verificationService from '../services/verificationService';
import ProtectedRoute from '../components/ProtectedRoute';
import { validateCNIC } from '@shared/utils';

const CNICVerification = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    cnic: '',
    name: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate CNIC format
    if (!validateCNIC(formData.cnic)) {
      setError('Invalid CNIC format. Please use format: 12345-1234567-1');
      return;
    }

    setLoading(true);

    const result = await verificationService.submitCNICVerification(user.uid, formData);

    if (result.success) {
      setSuccess('Verification request submitted successfully! It will be processed shortly.');
      setTimeout(() => navigate('/profile'), 3000);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h2>CNIC Verification</h2>
        <p style={{ marginBottom: '2rem', color: '#666' }}>
          Please provide your CNIC details for verification. This is required to place bids and create auctions.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label>CNIC Number:</label>
            <input
              type="text"
              value={formData.cnic}
              onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
              placeholder="12345-1234567-1"
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
            <small style={{ color: '#666' }}>Format: 12345-1234567-1</small>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Full Name (as on CNIC):</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          {error && <div style={{ color: 'red', marginBottom: '1rem', padding: '1rem', backgroundColor: '#ffebee', borderRadius: '4px' }}>{error}</div>}
          {success && <div style={{ color: 'green', marginBottom: '1rem', padding: '1rem', backgroundColor: '#e8f5e9', borderRadius: '4px' }}>{success}</div>}

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              type="submit"
              disabled={loading}
              style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}
            >
              {loading ? 'Submitting...' : 'Submit for Verification'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/profile')}
              style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}
            >
              Cancel
            </button>
          </div>
        </form>

        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#fff3e0', borderRadius: '4px' }}>
          <strong>Note:</strong> Your CNIC information will be verified through NADRA's Pak Identity API. 
          Only verification status will be stored, not your CNIC details.
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default CNICVerification;


