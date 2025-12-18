// Base service class for common patterns
// Reduces code duplication across services

import { createErrorResponse, createSuccessResponse, transformSnapshot, addTimestamps } from '@shared/utils/firestoreHelpers';

export class BaseService {
  /**
   * Standard async wrapper with error handling
   */
  async execute(asyncFn) {
    try {
      return await asyncFn();
    } catch (error) {
      return createErrorResponse(error);
    }
  }

  /**
   * Get single document
   */
  async getDocument(collectionName, docId) {
    return this.execute(async () => {
      const { doc, getDoc } = await import('firebase/firestore');
      const { db } = await import('../config/firebase');
      const docRef = doc(db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return createSuccessResponse({ id: docSnap.id, ...docSnap.data() });
      }
      return createErrorResponse(new Error(`${collectionName} not found`));
    });
  }

  /**
   * Get documents from query
   */
  async getDocuments(queryFn, limitCount = 50) {
    return this.execute(async () => {
      const { getDocs } = await import('firebase/firestore');
      const querySnapshot = await getDocs(queryFn(limitCount));
      const data = transformSnapshot(querySnapshot);
      return createSuccessResponse(data);
    });
  }

  /**
   * Create document
   */
  async createDocument(collectionName, data, options = {}) {
    return this.execute(async () => {
      const { collection, addDoc } = await import('firebase/firestore');
      const { db } = await import('../config/firebase');
      const collectionRef = collection(db, collectionName);
      const docData = addTimestamps(data, options.includeUpdated !== false);
      const docRef = await addDoc(collectionRef, docData);
      return createSuccessResponse(null, docRef.id);
    });
  }

  /**
   * Update document
   */
  async updateDocument(collectionName, docId, updates) {
    return this.execute(async () => {
      const { doc, updateDoc } = await import('firebase/firestore');
      const { db } = await import('../config/firebase');
      const { createTimestamp } = await import('@shared/utils/firestoreHelpers');
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: createTimestamp(),
      });
      return createSuccessResponse();
    });
  }
}

