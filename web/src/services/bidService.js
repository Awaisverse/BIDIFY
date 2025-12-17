// Bid service - abstracts Firestore bid operations
// Low coupling: Components use this service, not Firestore directly
// High cohesion: All bid-related operations in one place

import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

class BidService {
  // Place a bid
  async placeBid(auctionId, userId, amount) {
    try {
      // Validate bid amount (should be done server-side too)
      const bidsRef = collection(db, 'bids');
      const newBid = {
        auctionId,
        userId,
        amount,
        timestamp: serverTimestamp(),
        isWinning: false, // Will be updated by Cloud Function
      };
      const docRef = await addDoc(bidsRef, newBid);
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get bids for an auction
  async getAuctionBids(auctionId, limitCount = 50) {
    try {
      const bidsRef = collection(db, 'bids');
      const q = query(
        bidsRef,
        where('auctionId', '==', auctionId),
        orderBy('amount', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      const bids = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      return { success: true, data: bids };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get user's bids
  async getUserBids(userId) {
    try {
      const bidsRef = collection(db, 'bids');
      const q = query(
        bidsRef,
        where('userId', '==', userId),
        orderBy('timestamp', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const bids = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      return { success: true, data: bids };
    } catch (error) {
      return { success: false, error: error.message };
    }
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
      const bids = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(bids);
    });
  }
}

export default new BidService();

