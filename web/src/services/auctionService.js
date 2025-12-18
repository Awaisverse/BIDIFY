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
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  serviceWrapper, 
  createSuccessResponse, 
  createErrorResponse, 
  transformSnapshot, 
  addTimestamps,
  createTimestamp
} from '@shared/utils/firestoreHelpers';

class AuctionService {
  // Get single auction
  async getAuction(auctionId) {
    return serviceWrapper(async () => {
      const auctionDoc = await getDoc(doc(db, 'auctions', auctionId));
      if (auctionDoc.exists()) {
        return createSuccessResponse({ id: auctionDoc.id, ...auctionDoc.data() });
      }
      return createErrorResponse(new Error('Auction not found'));
    });
  }

  // Get all active auctions
  async getActiveAuctions(limitCount = 20) {
    return serviceWrapper(async () => {
      const auctionsRef = collection(db, 'auctions');
      const q = query(
        auctionsRef,
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      return createSuccessResponse(transformSnapshot(querySnapshot));
    });
  }

  // Get auctions by type
  async getAuctionsByType(type, limitCount = 20) {
    return serviceWrapper(async () => {
      const auctionsRef = collection(db, 'auctions');
      const q = query(
        auctionsRef,
        where('status', '==', 'active'),
        where('type', '==', type),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      return createSuccessResponse(transformSnapshot(querySnapshot));
    });
  }

  // Create new auction
  async createAuction(auctionData) {
    return serviceWrapper(async () => {
      const auctionsRef = collection(db, 'auctions');
      const newAuction = {
        ...auctionData,
        status: 'draft',
        currentPrice: auctionData.startingPrice,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      const docRef = await addDoc(auctionsRef, newAuction);
      return createSuccessResponse({ id: docRef.id });
    });
  }

  // Activate auction (change from draft to active)
  async activateAuction(auctionId) {
    return serviceWrapper(async () => {
      const auctionRef = doc(db, 'auctions', auctionId);
      await updateDoc(auctionRef, {
        status: 'active',
        startTime: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return createSuccessResponse();
    });
  }

  // Update auction
  async updateAuction(auctionId, updates) {
    return serviceWrapper(async () => {
      const auctionRef = doc(db, 'auctions', auctionId);
      await updateDoc(auctionRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
      return createSuccessResponse();
    });
  }

  // Subscribe to auction updates (real-time)
  subscribeToAuction(auctionId, callback) {
    const auctionRef = doc(db, 'auctions', auctionId);
    return onSnapshot(auctionRef, (docSnap) => {
      if (docSnap.exists()) {
        callback({ id: docSnap.id, ...docSnap.data() });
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
      callback(transformSnapshot(querySnapshot));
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
      callback(transformSnapshot(querySnapshot));
    });
  }
}

export default new AuctionService();
