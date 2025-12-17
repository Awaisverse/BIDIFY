import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import userService from '../services/userService';
import verificationService from '../services/verificationService';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verificationStatus, setVerificationStatus] = useState(null);

  useEffect(() => {
    if (user) {
      loadProfile();
      loadVerificationStatus();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    const result = await userService.getUserProfile(user.uid);
    if (result.success) {
      setProfile(result.data);
    }
    setLoading(false);
  };

  const loadVerificationStatus = async () => {
    if (!user) return;
    const result = await verificationService.getVerificationStatus(user.uid);
    if (result.success) {
      setVerificationStatus(result);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>User Profile</h2>
          <Link
            to="/profile/edit"
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#1976d2',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
            }}
          >
            Edit Profile
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Profile"
                style={{ width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <div
                style={{
                  width: '150px',
                  height: '150px',
                  borderRadius: '50%',
                  backgroundColor: '#e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem',
                }}
              >
                {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
              </div>
            )}
          </div>

          <div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Display Name:</strong> {profile?.displayName || user?.displayName || 'Not set'}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Email:</strong> {user?.email}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Phone:</strong> {profile?.phone || 'Not set'}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>City:</strong> {profile?.city || 'Not set'}
            </div>
            {profile?.bio && (
              <div style={{ marginBottom: '1rem' }}>
                <strong>Bio:</strong>
                <p style={{ marginTop: '0.5rem' }}>{profile.bio}</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: '1.5rem', backgroundColor: '#f5f5f5', borderRadius: '8px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Verification Status</h3>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>CNIC Verification:</strong>{' '}
            {verificationStatus?.cnicVerified ? (
              <span style={{ color: 'green', fontWeight: 'bold' }}>✓ Verified</span>
            ) : (
              <span style={{ color: 'orange', fontWeight: 'bold' }}>✗ Not Verified</span>
            )}
          </div>
          {!verificationStatus?.cnicVerified && (
            <Link
              to="/verify"
              style={{
                display: 'inline-block',
                marginTop: '1rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#1976d2',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
              }}
            >
              Verify CNIC
            </Link>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Profile;

