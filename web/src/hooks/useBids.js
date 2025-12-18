// Custom hook for auction bids
// High cohesion: Bid-related hook logic

import { useState, useEffect } from 'react';
import bidService from '../services/bidService';

export const useBids = (auctionId) => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auctionId) {
      setLoading(false);
      return;
    }

    const unsubscribe = bidService.subscribeToAuctionBids(auctionId, (updatedBids) => {
      setBids(updatedBids);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auctionId]);

  return { bids, loading };
};


