// Verification service - abstracts NADRA API calls
// Low coupling: Components use this service, not API directly
// High cohesion: All verification-related operations in one place

import { doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

class VerificationService {
  // Submit CNIC for verification
  async submitCNICVerification(userId, cnicData) {
    try {
      // Store verification request first
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        cnic: cnicData.cnic,
        cnicName: cnicData.name,
        cnicVerificationStatus: 'pending',
        cnicSubmittedAt: Timestamp.now(),
      });
      
      // Call Cloud Function for NADRA verification
      const { getFunctions, httpsCallable } = await import('firebase/functions');
      const { default: app } = await import('../config/firebase');
      const functions = getFunctions(app);
      const verifyCNIC = httpsCallable(functions, 'verifyCNIC');
      
      const result = await verifyCNIC({
        cnic: cnicData.cnic,
        name: cnicData.name,
      });
      
      return {
        success: result.data.success,
        verified: result.data.verified,
        message: result.data.message || 'Verification completed',
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Check verification status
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

  // Call NADRA API (to be implemented in Phase 8)
  async callNADRAAPI(cnicData) {
    // TODO: Phase 8 implementation
    // This will make HTTP request to NADRA Pak Identity API
    throw new Error('NADRA API integration not yet implemented');
  }
}

export default new VerificationService();

