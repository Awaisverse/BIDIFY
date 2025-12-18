// Bid service - abstracts Firestore bid operations
// Low coupling: Components use this service, not Firestore directly
// High cohesion: All bid-related operations in one place

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { serviceWrapper, createSuccessResponse, transformSnapshot } from '@shared/utils/firestoreHelpers';

class BidService {
  // Place a bid
  async placeBid(auctionId, userId, amount) {
    return serviceWrapper(async () => {
      const { addDoc } = await import('firebase/firestore');
      const bidsRef = collection(db, 'bids');
      const newBid = {
        auctionId,
        userId,
        amount,
        timestamp: serverTimestamp(),
        isWinning: false, // Will be updated by Cloud Function
      };
      const docRef = await addDoc(bidsRef, newBid);
      return createSuccessResponse(null, docRef.id);
    });
  }

  // Get bids for an auction
  async getAuctionBids(auctionId, limitCount = 50) {
    return serviceWrapper(async () => {
      const { getDocs } = await import('firebase/firestore');
      const bidsRef = collection(db, 'bids');
      const q = query(
        bidsRef,
        where('auctionId', '==', auctionId),
        orderBy('amount', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      return createSuccessResponse(transformSnapshot(querySnapshot));
    });
  }

  // Get user's bids
  async getUserBids(userId) {
    return serviceWrapper(async () => {
      const { getDocs } = await import('firebase/firestore');
      const bidsRef = collection(db, 'bids');
      const q = query(
        bidsRef,
        where('userId', '==', userId),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return createSuccessResponse(transformSnapshot(querySnapshot));
    });
  }

  // Subscribe to bids for an auction (real-time)
  subscribeToAuctionBids(auctionId, callback) {
    const bidsRef = collection(db, 'bids');
    const q = query(
      bidsRef,
      where('auctionId', '==', auctionId),
      orderBy('amount', 'desc'),
      limit(10)
    );
    return onSnapshot(q, (querySnapshot) => {
      callback(transformSnapshot(querySnapshot));
    });
  }
}

export default new BidService();


