import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuction } from '../hooks/useAuction';
import { useBids } from '../hooks/useBids';
import bidService from '../services/bidService';
import LoadingSpinner from '../components/LoadingSpinner';

const AuctionDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { auction, loading: auctionLoading } = useAuction(id);
  const { bids, loading: bidsLoading } = useBids(id);
  const [bidAmount, setBidAmount] = useState('');

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to place a bid');
      return;
    }

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= auction.currentPrice) {
      alert('Bid must be higher than current price');
      return;
    }

    const result = await bidService.placeBid(id, user.uid, amount);
    if (result.success) {
      setBidAmount('');
      alert('Bid placed successfully!');
    } else {
      alert('Error placing bid: ' + result.error);
    }
  };

  if (auctionLoading) {
    return <LoadingSpinner />;
  }

  if (!auction) {
    return <div>Auction not found</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2>{auction.title}</h2>
      <p>{auction.description}</p>
      <div style={{ marginBottom: '1rem' }}>
        <strong>Current Price:</strong> PKR {auction.currentPrice?.toLocaleString()}
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <strong>Starting Price:</strong> PKR {auction.startingPrice?.toLocaleString()}
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <strong>Type:</strong> {auction.type}
      </div>

      <h3>Place a Bid</h3>
      <form onSubmit={handlePlaceBid}>
        <input
          type="number"
          value={bidAmount}
          onChange={(e) => setBidAmount(e.target.value)}
          placeholder="Enter bid amount"
          min={auction.currentPrice + 1}
          step="100"
          required
          style={{ padding: '0.5rem', marginRight: '0.5rem' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem' }}>
          Place Bid
        </button>
      </form>

      <h3>Recent Bids</h3>
      {bids.length === 0 ? (
        <p>No bids yet</p>
      ) : (
        <ul>
          {bids.map((bid) => (
            <li key={bid.id}>
              PKR {bid.amount?.toLocaleString()} - {bid.timestamp?.toDate?.().toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AuctionDetail;

