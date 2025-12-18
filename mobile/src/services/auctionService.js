// Auction service for mobile - same interface as web
// Low coupling: Abstracts Firestore from components

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

class AuctionService {
  async getAuction(auctionId) {
    try {
      const auctionDoc = await getDoc(doc(db, 'auctions', auctionId));
      if (auctionDoc.exists()) {
        return { success: true, data: { id: auctionDoc.id, ...auctionDoc.data() } };
      }
      return { success: false, error: 'Auction not found' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getActiveAuctions(limitCount = 20) {
    try {
      const auctionsRef = collection(db, 'auctions');
      const q = query(
        auctionsRef,
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      const auctions = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      return { success: true, data: auctions };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async createAuction(auctionData) {
    try {
      const auctionsRef = collection(db, 'auctions');
      const newAuction = {
        ...auctionData,
        status: 'draft',
        currentPrice: auctionData.startingPrice,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      const docRef = await addDoc(auctionsRef, newAuction);
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  subscribeToAuction(auctionId, callback) {
    const auctionRef = doc(db, 'auctions', auctionId);
    return onSnapshot(auctionRef, (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() });
      }
    });
  }

  subscribeToActiveAuctions(callback, limitCount = 20) {
    const auctionsRef = collection(db, 'auctions');
    const q = query(
      auctionsRef,
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    return onSnapshot(q, (querySnapshot) => {
      const auctions = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(auctions);
    });
  }
}

export default new AuctionService();


