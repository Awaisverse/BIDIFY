// Reusable auction card component
// High cohesion: All auction card UI logic in one component

import { Link } from 'react-router-dom';

const AuctionCard = ({ auction }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
    }).format(price);
  };

  const getTimeRemaining = (endTime) => {
    if (!endTime) return 'N/A';
    const end = endTime.toDate ? endTime.toDate() : new Date(endTime);
    const now = new Date();
    const diff = end - now;

    if (diff <= 0) return 'Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div
      style={{
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        padding: '1rem',
        marginBottom: '1rem',
        transition: 'box-shadow 0.3s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <Link
        to={`/auctions/${auction.id}`}
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <h3 style={{ marginBottom: '0.5rem', color: '#1976d2' }}>
          {auction.title}
        </h3>
        <p style={{ color: '#666', marginBottom: '0.5rem' }}>
          {auction.description?.substring(0, 100)}
          {auction.description?.length > 100 ? '...' : ''}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#1976d2' }}>
              {formatPrice(auction.currentPrice || auction.startingPrice)}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>
              {auction.type} • {getTimeRemaining(auction.endTime)}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default AuctionCard;


