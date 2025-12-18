import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import notificationService from '../services/notificationService';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';
import { Link } from 'react-router-dom';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read

  useEffect(() => {
    if (user) {
      loadNotifications();
      subscribeToNotifications();
    }
  }, [user, filter]);

  const loadNotifications = async () => {
    if (!user) return;
    setLoading(true);
    const result = await notificationService.getNotifications(user.uid, 100);
    if (result.success) {
      let filtered = result.data;
      if (filter === 'unread') {
        filtered = filtered.filter(n => !n.read);
      } else if (filter === 'read') {
        filtered = filtered.filter(n => n.read);
      }
      setNotifications(filtered);
    }
    setLoading(false);
  };

  const subscribeToNotifications = () => {
    if (!user) return;
    const unsubscribe = notificationService.subscribeToNotifications(user.uid, (updatedNotifications) => {
      let filtered = updatedNotifications;
      if (filter === 'unread') {
        filtered = filtered.filter(n => !n.read);
      } else if (filter === 'read') {
        filtered = filtered.filter(n => n.read);
      }
      setNotifications(filtered);
    });

    return () => unsubscribe();
  };

  const handleMarkAsRead = async (notificationId) => {
    await notificationService.markAsRead(notificationId);
  };

  const handleMarkAllAsRead = async () => {
    if (!user) return;
    await notificationService.markAllAsRead(user.uid);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <ProtectedRoute>
      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>Notifications</h2>
          <button
            onClick={handleMarkAllAsRead}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Mark All as Read
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'all' ? '#1976d2' : '#e0e0e0',
              color: filter === 'all' ? 'white' : 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            All
          </button>
          <button
            onClick={() => setFilter('unread')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'unread' ? '#1976d2' : '#e0e0e0',
              color: filter === 'unread' ? 'white' : 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Unread
          </button>
          <button
            onClick={() => setFilter('read')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'read' ? '#1976d2' : '#e0e0e0',
              color: filter === 'read' ? 'white' : 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Read
          </button>
        </div>

        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
            No notifications found
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {notifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => {
                  if (!notification.read) {
                    handleMarkAsRead(notification.id);
                  }
                  if (notification.auctionId) {
                    window.location.href = `/auctions/${notification.auctionId}`;
                  }
                }}
                style={{
                  padding: '1.5rem',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  backgroundColor: notification.read ? 'white' : '#e3f2fd',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f5f5f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = notification.read ? 'white' : '#e3f2fd';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: notification.read ? 'normal' : 'bold', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                      {notification.title}
                    </div>
                    <div style={{ color: '#666', marginBottom: '0.5rem' }}>
                      {notification.body}
                    </div>
                    {notification.createdAt && (
                      <div style={{ fontSize: '0.85rem', color: '#999' }}>
                        {notification.createdAt.toDate?.().toLocaleString() || 'Recently'}
                      </div>
                    )}
                  </div>
                  {!notification.read && (
                    <div
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: '#1976d2',
                        marginLeft: '1rem',
                      }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
};

export default Notifications;


