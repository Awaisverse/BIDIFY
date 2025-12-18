// Custom hook for single auction
// High cohesion: Single auction hook logic

import { useState, useEffect } from 'react';
import auctionService from '../services/auctionService';

export const useAuction = (auctionId) => {
  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!auctionId) {
      setLoading(false);
      return;
    }

    const unsubscribe = auctionService.subscribeToAuction(auctionId, (updatedAuction) => {
      setAuction(updatedAuction);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auctionId]);

  return { auction, loading, error };
};


