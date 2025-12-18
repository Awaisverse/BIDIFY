// Bid service for mobile - same interface as web
// Low coupling: Abstracts Firestore from components

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

class BidService {
  async placeBid(auctionId, userId, amount) {
    try {
      const bidsRef = collection(db, 'bids');
      const newBid = {
        auctionId,
        userId,
        amount,
        timestamp: serverTimestamp(),
        isWinning: false,
      };
      const docRef = await addDoc(bidsRef, newBid);
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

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


