import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const AdminVerification = () => {
  const { user } = useAuth();
  const [pendingVerifications, setPendingVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending'); // pending, verified, rejected

  useEffect(() => {
    loadVerifications();
  }, [filter]);

  const loadVerifications = async () => {
    setLoading(true);
    try {
      const usersRef = collection(db, 'users');
      let q;

      if (filter === 'pending') {
        q = query(usersRef, where('cnicVerificationStatus', '==', 'pending'));
      } else if (filter === 'verified') {
        q = query(usersRef, where('cnicVerified', '==', true));
      } else if (filter === 'rejected') {
        q = query(usersRef, where('cnicVerificationStatus', '==', 'rejected'));
      } else {
        q = query(usersRef, where('cnicVerificationStatus', 'in', ['pending', 'verified', 'rejected']));
      }

      const querySnapshot = await getDocs(q);
      const verifications = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setPendingVerifications(verifications);
    } catch (error) {
      console.error('Error loading verifications:', error);
    }
    setLoading(false);
  };

  const handleApprove = async (userId) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        cnicVerified: true,
        cnicVerificationStatus: 'verified',
        cnicVerifiedAt: new Date(),
      });
      loadVerifications();
    } catch (error) {
      console.error('Error approving verification:', error);
    }
  };

  const handleReject = async (userId, reason) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        cnicVerified: false,
        cnicVerificationStatus: 'rejected',
        cnicVerificationRejectionReason: reason,
        cnicRejectedAt: new Date(),
      });
      loadVerifications();
    } catch (error) {
      console.error('Error rejecting verification:', error);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  // TODO: Add admin role check
  // For now, this is accessible to all authenticated users
  // In production, add role-based access control

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2>Verification Management</h2>
        
        <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setFilter('pending')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'pending' ? '#1976d2' : '#e0e0e0',
              color: filter === 'pending' ? 'white' : 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('verified')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'verified' ? '#1976d2' : '#e0e0e0',
              color: filter === 'verified' ? 'white' : 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Verified
          </button>
          <button
            onClick={() => setFilter('rejected')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'rejected' ? '#1976d2' : '#e0e0e0',
              color: filter === 'rejected' ? 'white' : 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Rejected
          </button>
        </div>

        <div style={{ display: 'grid', gap: '1rem' }}>
          {pendingVerifications.length === 0 ? (
            <p>No {filter} verifications found.</p>
          ) : (
            pendingVerifications.map((verification) => (
              <div
                key={verification.id}
                style={{
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  padding: '1.5rem',
                  backgroundColor: 'white',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div>
                    <strong>User ID:</strong> {verification.id}
                  </div>
                  <div>
                    <strong>Status:</strong>{' '}
                    <span
                      style={{
                        color:
                          verification.cnicVerificationStatus === 'verified'
                            ? 'green'
                            : verification.cnicVerificationStatus === 'rejected'
                            ? 'red'
                            : 'orange',
                      }}
                    >
                      {verification.cnicVerificationStatus || 'pending'}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <strong>Name:</strong> {verification.cnicName || 'N/A'}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>CNIC:</strong> {verification.cnic || 'N/A'}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Email:</strong> {verification.email || 'N/A'}
                </div>

                {verification.cnicVerificationRejectionReason && (
                  <div style={{ marginBottom: '1rem', color: 'red' }}>
                    <strong>Rejection Reason:</strong> {verification.cnicVerificationRejectionReason}
                  </div>
                )}

                {verification.cnicVerificationStatus === 'pending' && (
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      onClick={() => handleApprove(verification.id)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: 'green',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Enter rejection reason:');
                        if (reason) {
                          handleReject(verification.id, reason);
                        }
                      }}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: 'red',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default AdminVerification;


