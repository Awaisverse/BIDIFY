// NADRA verification Cloud Function
// High cohesion: All NADRA verification logic in one place
// Low coupling: Independent function that can be called from anywhere

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as https from 'https';

interface NADRARequest {
  cnic: string;
  name: string;
}

interface NADRAResponse {
  success: boolean;
  verified: boolean;
  message?: string;
  data?: {
    name: string;
    cnic: string;
    dob?: string;
    address?: string;
  };
}

export const verifyCNIC = functions.https.onCall(async (data: NADRARequest, context) => {
  // Verify user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const userId = context.auth.uid;
  const { cnic, name } = data;

  // Validate input
  if (!cnic || !name) {
    throw new functions.https.HttpsError('invalid-argument', 'CNIC and name are required');
  }

  // Validate CNIC format
  const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
  if (!cnicRegex.test(cnic)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid CNIC format');
  }

  try {
    // TODO: Replace with actual NADRA Pak Identity API call
    // This is a placeholder implementation
    // In production, you would:
    // 1. Get NADRA API credentials from environment variables
    // 2. Make HTTPS request to NADRA API endpoint
    // 3. Handle response and verify identity
    
    const nadraApiUrl = process.env.NADRA_API_URL || 'https://api.nadra.gov.pk/verify';
    const nadraApiKey = process.env.NADRA_API_KEY || '';

    // Placeholder: Simulate API call
    // In real implementation:
    /*
    const response = await fetch(nadraApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${nadraApiKey}`,
      },
      body: JSON.stringify({
        cnic: cnic.replace(/-/g, ''), // Remove dashes for API
        name: name,
      }),
    });

    const result = await response.json();
    */

    // For now, simulate verification (in production, use actual API response)
    const simulatedVerification: NADRAResponse = {
      success: true,
      verified: true, // In production, this comes from NADRA API
      message: 'Identity verified successfully',
      data: {
        name: name,
        cnic: cnic,
      },
    };

    // Update user document with verification status
    const userRef = admin.firestore().doc(`users/${userId}`);
    await userRef.update({
      cnic: cnic,
      cnicName: name,
      cnicVerified: simulatedVerification.verified,
      cnicVerificationStatus: simulatedVerification.verified ? 'verified' : 'rejected',
      cnicVerifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      cnicVerificationData: simulatedVerification.data,
    });

    // Check if this CNIC is already used by another account
    const existingUser = await admin.firestore()
      .collection('users')
      .where('cnic', '==', cnic)
      .where('cnicVerified', '==', true)
      .where(admin.firestore.FieldPath.documentId(), '!=', userId)
      .limit(1)
      .get();

    if (!existingUser.empty) {
      // CNIC already verified for another account
      await userRef.update({
        cnicVerified: false,
        cnicVerificationStatus: 'rejected',
        cnicVerificationRejectionReason: 'CNIC already verified for another account',
      });
      
      return {
        success: false,
        verified: false,
        message: 'This CNIC is already verified for another account',
      };
    }

    return {
      success: true,
      verified: simulatedVerification.verified,
      message: simulatedVerification.message,
    };
  } catch (error: any) {
    console.error('NADRA verification error:', error);
    
    // Update user document with error status
    await admin.firestore().doc(`users/${userId}`).update({
      cnicVerificationStatus: 'error',
      cnicVerificationError: error.message,
    });

    throw new functions.https.HttpsError('internal', 'Verification failed', error.message);
  }
});


