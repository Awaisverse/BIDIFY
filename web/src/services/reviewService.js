// Review service - abstracts review operations
// Low coupling: Components use this service, not Firestore directly
// High cohesion: All review operations in one place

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
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

class ReviewService {
  // Create a review
  async createReview(reviewData) {
    try {
      const reviewsRef = collection(db, 'reviews');
      const newReview = {
        ...reviewData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        status: 'pending', // For moderation
      };
      const docRef = await addDoc(reviewsRef, newReview);
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get reviews for a seller
  async getSellerReviews(sellerId, limitCount = 50) {
    try {
      const reviewsRef = collection(db, 'reviews');
      const q = query(
        reviewsRef,
        where('sellerId', '==', sellerId),
        where('status', '==', 'approved'),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      const reviews = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      return { success: true, data: reviews };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get reviews by a buyer
  async getBuyerReviews(buyerId) {
    try {
      const reviewsRef = collection(db, 'reviews');
      const q = query(
        reviewsRef,
        where('buyerId', '==', buyerId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const reviews = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      return { success: true, data: reviews };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Calculate seller rating
  async calculateSellerRating(sellerId) {
    try {
      const reviewsRef = collection(db, 'reviews');
      const q = query(
        reviewsRef,
        where('sellerId', '==', sellerId),
        where('status', '==', 'approved')
      );
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return { success: true, averageRating: 0, totalReviews: 0 };
      }

      let totalRating = 0;
      const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

      querySnapshot.docs.forEach(doc => {
        const review = doc.data();
        totalRating += review.rating;
        ratingCounts[review.rating] = (ratingCounts[review.rating] || 0) + 1;
      });

      const averageRating = totalRating / querySnapshot.size;

      return {
        success: true,
        averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
        totalReviews: querySnapshot.size,
        ratingBreakdown: ratingCounts,
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Check if buyer can review (must have completed a transaction)
  async canReview(buyerId, sellerId, auctionId) {
    try {
      // Check if buyer has already reviewed this auction
      const reviewsRef = collection(db, 'reviews');
      const existingReview = query(
        reviewsRef,
        where('buyerId', '==', buyerId),
        where('auctionId', '==', auctionId)
      );
      const existingSnapshot = await getDocs(existingReview);
      
      if (!existingSnapshot.empty) {
        return { success: true, canReview: false, reason: 'Already reviewed' };
      }

      // Check if buyer won this auction
      const auctionDoc = await getDoc(doc(db, 'auctions', auctionId));
      if (!auctionDoc.exists()) {
        return { success: true, canReview: false, reason: 'Auction not found' };
      }

      const auction = auctionDoc.data();
      if (auction.winnerId !== buyerId) {
        return { success: true, canReview: false, reason: 'You did not win this auction' };
      }

      if (auction.status !== 'ended') {
        return { success: true, canReview: false, reason: 'Auction not ended yet' };
      }

      return { success: true, canReview: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Update review
  async updateReview(reviewId, updates) {
    try {
      const reviewRef = doc(db, 'reviews', reviewId);
      await updateDoc(reviewRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new ReviewService();


