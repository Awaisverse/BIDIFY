import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import verificationService from '../services/verificationService';

const Profile = () => {
  const { user } = useAuth();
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
    return <div>Loading profile...</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h2>User Profile</h2>
      <div style={{ marginBottom: '1rem' }}>
        <strong>Email:</strong> {user?.email}
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <strong>Display Name:</strong> {user?.displayName || 'Not set'}
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <strong>CNIC Verification:</strong>{' '}
        {verificationStatus?.cnicVerified ? (
          <span style={{ color: 'green' }}>Verified</span>
        ) : (
          <span style={{ color: 'orange' }}>Not Verified</span>
        )}
      </div>
    </div>
  );
};

export default Profile;

