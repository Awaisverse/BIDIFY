import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuction } from '../hooks/useAuction';
import { useBids } from '../hooks/useBids';
import bidService from '../services/bidService';
import auctionService from '../services/auctionService';
import LoadingSpinner from '../components/LoadingSpinner';
import AuctionTimer from '../components/AuctionTimer';
import SellerRating from '../components/SellerRating';

const AuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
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

      {auction.type === 'timed' && auction.endTime && (
        <div style={{ marginBottom: '1rem' }}>
          <AuctionTimer
            endTime={auction.endTime}
            onEnd={() => {
              // Auction ended - Cloud Function will handle this
              console.log('Auction ended');
            }}
          />
        </div>
      )}

      {auction.type === 'sealed' && (
        <div style={{ padding: '1rem', backgroundColor: '#fff3e0', borderRadius: '4px', marginBottom: '1rem' }}>
          <strong>Sealed Auction:</strong> Bids are hidden until the auction ends.
        </div>
      )}

      {auction.buyNowPrice && (
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#e8f5e9', borderRadius: '4px' }}>
          <strong>Buy Now Price:</strong> PKR {auction.buyNowPrice.toLocaleString()}
          <button
            onClick={() => {
              if (!user) {
                alert('Please login to buy now');
                return;
              }
              navigate(`/auctions/${id}/buy-now`);
            }}
            style={{
              marginLeft: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Buy Now
          </button>
        </div>
      )}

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

      {auction.status === 'ended' && user && auction.winnerId === user.uid && (
        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#e8f5e9', borderRadius: '4px' }}>
          <h4>You Won This Auction!</h4>
          <p>Share your experience by leaving a review.</p>
          <button
            onClick={() => navigate(`/auctions/${id}/review`)}
            style={{
              marginTop: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Write a Review
          </button>
        </div>
      )}

      <div style={{ marginTop: '2rem' }}>
        <h3>Seller Information</h3>
        <SellerRating sellerId={auction.sellerId} />
      </div>
    </div>
  );
};

export default AuctionDetail;

