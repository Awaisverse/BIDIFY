// Auction service - abstracts Firestore auction operations
// Low coupling: Components use this service, not Firestore directly
// High cohesion: All auction-related operations in one place

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

class AuctionService {
  // Get single auction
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

  // Get all active auctions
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

  // Get auctions by type
  async getAuctionsByType(type, limitCount = 20) {
    try {
      const auctionsRef = collection(db, 'auctions');
      const q = query(
        auctionsRef,
        where('status', '==', 'active'),
        where('type', '==', type),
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

  // Create new auction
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

  // Activate auction (change from draft to active)
  async activateAuction(auctionId) {
    try {
      const auctionRef = doc(db, 'auctions', auctionId);
      await updateDoc(auctionRef, {
        status: 'active',
        startTime: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Update auction
  async updateAuction(auctionId, updates) {
    try {
      const auctionRef = doc(db, 'auctions', auctionId);
      await updateDoc(auctionRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Subscribe to auction updates (real-time)
  subscribeToAuction(auctionId, callback) {
    const auctionRef = doc(db, 'auctions', auctionId);
    return onSnapshot(auctionRef, (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() });
      }
    });
  }

  // Subscribe to active auctions (real-time)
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

  // Subscribe to auctions by type (real-time)
  subscribeToAuctionsByType(type, callback, limitCount = 20) {
    const auctionsRef = collection(db, 'auctions');
    const q = query(
      auctionsRef,
      where('status', '==', 'active'),
      where('type', '==', type),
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
