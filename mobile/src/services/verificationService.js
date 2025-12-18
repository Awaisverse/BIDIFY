// Verification service for mobile - same interface as web
// Low coupling: Abstracts NADRA API from components

import { doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

class VerificationService {
  async submitCNICVerification(userId, cnicData) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        cnic: cnicData.cnic,
        cnicName: cnicData.name,
        cnicVerificationStatus: 'pending',
        cnicSubmittedAt: Timestamp.now(),
      });
      
      return { success: true, message: 'Verification request submitted' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getVerificationStatus(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          success: true,
          status: data.cnicVerificationStatus || 'not_submitted',
          cnicVerified: data.cnicVerified || false,
        };
      }
      return { success: false, error: 'User not found' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new VerificationService();


