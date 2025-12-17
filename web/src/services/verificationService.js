// Verification service - abstracts NADRA API calls
// Low coupling: Components use this service, not API directly
// High cohesion: All verification-related operations in one place

import { doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

class VerificationService {
  // Submit CNIC for verification
  async submitCNICVerification(userId, cnicData) {
    try {
      // TODO: Phase 8 - Integrate with NADRA Pak Identity API
      // For now, store verification request
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        cnic: cnicData.cnic,
        cnicName: cnicData.name,
        cnicVerificationStatus: 'pending',
        cnicSubmittedAt: Timestamp.now(),
      });
      
      // In Phase 8, this will call NADRA API
      // const nadraResponse = await this.callNADRAAPI(cnicData);
      
      return { success: true, message: 'Verification request submitted' };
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

