// Custom hook for auction operations
// High cohesion: All auction-related hook logic in one place

import { useState, useEffect } from 'react';
import auctionService from '../services/auctionService';

export const useAuctions = (limit = 20) => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = auctionService.subscribeToActiveAuctions(
      (updatedAuctions) => {
        setAuctions(updatedAuctions);
        setLoading(false);
      },
      limit
    );

    return () => unsubscribe();
  }, [limit]);

  return { auctions, loading, error };
};


