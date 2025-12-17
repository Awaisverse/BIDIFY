import { useState, useEffect } from 'react';
import auctionService from '../services/auctionService';
import { Link } from 'react-router-dom';

const Auctions = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to real-time auction updates
    const unsubscribe = auctionService.subscribeToActiveAuctions((updatedAuctions) => {
      setAuctions(updatedAuctions);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Loading auctions...</div>;
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Active Auctions</h2>
      {auctions.length === 0 ? (
        <p>No active auctions at the moment.</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {auctions.map((auction) => (
            <div
              key={auction.id}
              style={{
                border: '1px solid #ccc',
                padding: '1rem',
                borderRadius: '8px',
              }}
            >
              <h3>
                <Link to={`/auctions/${auction.id}`}>{auction.title}</Link>
              </h3>
              <p>{auction.description}</p>
              <p>
                <strong>Current Price:</strong> PKR {auction.currentPrice?.toLocaleString()}
              </p>
              <p>
                <strong>Type:</strong> {auction.type}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Auctions;

