import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import userService from '../services/userService';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';

const EditProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    displayName: '',
    phone: '',
    address: '',
    city: '',
    bio: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    
    const result = await userService.getUserProfile(user.uid);
    if (result.success) {
      setProfile({
        displayName: result.data.displayName || user.displayName || '',
        phone: result.data.phone || '',
        address: result.data.address || '',
        city: result.data.city || '',
        bio: result.data.bio || '',
      });
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    const result = await userService.saveUserProfile(user.uid, profile);
    
    if (result.success) {
      setSuccess('Profile updated successfully!');
      setTimeout(() => navigate('/profile'), 2000);
    } else {
      setError(result.error);
    }
    
    setSaving(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    setSaving(true);
    const result = await userService.uploadProfileImage(user.uid, file);
    
    if (result.success) {
      await userService.saveUserProfile(user.uid, { photoURL: result.url });
      setSuccess('Profile image updated!');
    } else {
      setError(result.error);
    }
    
    setSaving(false);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h2>Edit Profile</h2>
        
        <div style={{ marginBottom: '2rem' }}>
          <label>Profile Image:</label>
          <div style={{ marginTop: '0.5rem' }}>
            {user?.photoURL && (
              <img
                src={user.photoURL}
                alt="Profile"
                style={{ width: '100px', height: '100px', borderRadius: '50%', marginBottom: '1rem' }}
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={saving}
              style={{ marginBottom: '1rem' }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label>Display Name:</label>
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Phone:</label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Address:</label>
            <textarea
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              rows="3"
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>City:</label>
            <input
              type="text"
              value={profile.city}
              onChange={(e) => setProfile({ ...profile, city: e.target.value })}
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Bio:</label>
            <textarea
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              rows="4"
              style={{ width: '100%', padding: '0.5rem' }}
              placeholder="Tell us about yourself..."
            />
          </div>

          {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
          {success && <div style={{ color: 'green', marginBottom: '1rem' }}>{success}</div>}

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              type="submit"
              disabled={saving}
              style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}
            >
              {saving ? 'Saving...' : 'Save Profile'}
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
      </div>
    </ProtectedRoute>
  );
};

export default EditProfile;


