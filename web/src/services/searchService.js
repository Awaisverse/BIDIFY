// Search service - abstracts search operations
// Low coupling: Components use this service, not Firestore directly
// High cohesion: All search operations in one place

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

class SearchService {
  // Search auctions by keyword
  async searchAuctions(keyword, filters = {}) {
    try {
      const auctionsRef = collection(db, 'auctions');
      let q = query(auctionsRef, where('status', '==', 'active'));

      // Apply filters
      if (filters.category) {
        q = query(q, where('category', '==', filters.category));
      }

      if (filters.type) {
        q = query(q, where('type', '==', filters.type));
      }

      if (filters.minPrice !== undefined) {
        q = query(q, where('currentPrice', '>=', filters.minPrice));
      }

      if (filters.maxPrice !== undefined) {
        q = query(q, where('currentPrice', '<=', filters.maxPrice));
      }

      // Order by
      const orderByField = filters.sortBy || 'createdAt';
      const orderDirection = filters.sortOrder || 'desc';
      q = query(q, orderBy(orderByField, orderDirection));

      // Limit
      const limitCount = filters.limit || 50;
      q = query(q, limit(limitCount));

      const querySnapshot = await getDocs(q);
      let auctions = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Client-side keyword filtering (Firestore doesn't support full-text search)
      if (keyword) {
        const keywordLower = keyword.toLowerCase();
        auctions = auctions.filter(auction => {
          const titleMatch = auction.title?.toLowerCase().includes(keywordLower);
          const descMatch = auction.description?.toLowerCase().includes(keywordLower);
          const categoryMatch = auction.category?.toLowerCase().includes(keywordLower);
          return titleMatch || descMatch || categoryMatch;
        });
      }

      return { success: true, data: auctions };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get all categories
  async getCategories() {
    try {
      const auctionsRef = collection(db, 'auctions');
      const q = query(auctionsRef, where('status', '==', 'active'));
      const querySnapshot = await getDocs(q);
      
      const categories = new Set();
      querySnapshot.docs.forEach(doc => {
        const category = doc.data().category;
        if (category) {
          categories.add(category);
        }
      });

      return { success: true, data: Array.from(categories).sort() };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get price range for filters
  async getPriceRange() {
    try {
      const auctionsRef = collection(db, 'auctions');
      const q = query(auctionsRef, where('status', '==', 'active'), orderBy('currentPrice', 'asc'));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return { success: true, min: 0, max: 0 };
      }

      const prices = querySnapshot.docs.map(doc => doc.data().currentPrice || doc.data().startingPrice);
      const min = Math.min(...prices);
      const max = Math.max(...prices);

      return { success: true, min, max };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Advanced search with multiple criteria
  async advancedSearch(searchParams) {
    const {
      keyword,
      category,
      type,
      minPrice,
      maxPrice,
      sellerId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      limit: limitCount = 50
    } = searchParams;

    return await this.searchAuctions(keyword, {
      category,
      type,
      minPrice,
      maxPrice,
      sellerId,
      sortBy,
      sortOrder,
      limit: limitCount
    });
  }
}

export default new SearchService();


