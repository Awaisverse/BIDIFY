// Cloud Function for bid validation
// High cohesion: All bid validation logic in one place
// Low coupling: Independent function triggered by events

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

export const validateBid = functions.firestore
  .document('bids/{bidId}')
  .onCreate(async (snap, context) => {
    const bid = snap.data();
    const bidId = context.params.bidId;

    try {
      // Get auction
      const auctionDoc = await admin.firestore().doc(`auctions/${bid.auctionId}`).get();
      if (!auctionDoc.exists) {
        throw new Error('Auction not found');
      }

      const auction = auctionDoc.data();

      // Validate auction is active
      if (auction?.status !== 'active') {
        await admin.firestore().doc(`bids/${bidId}`).delete();
        throw new Error('Auction is not active');
      }

      // Validate bid amount
      if (bid.amount <= auction.currentPrice) {
        await admin.firestore().doc(`bids/${bidId}`).delete();
        throw new Error('Bid must be higher than current price');
      }

      // Get user verification status
      const userDoc = await admin.firestore().doc(`users/${bid.userId}`).get();
      const user = userDoc.data();

      if (!user?.cnicVerified) {
        await admin.firestore().doc(`bids/${bidId}`).delete();
        throw new Error('User must be CNIC verified to place bids');
      }

      // Update auction current price
      await admin.firestore().doc(`auctions/${bid.auctionId}`).update({
        currentPrice: bid.amount,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Mark previous winning bid as not winning
      const previousBids = await admin.firestore()
        .collection('bids')
        .where('auctionId', '==', bid.auctionId)
        .where('isWinning', '==', true)
        .get();

      const batch = admin.firestore().batch();
      previousBids.docs.forEach(doc => {
        batch.update(doc.ref, { isWinning: false });
      });

      // Mark new bid as winning
      batch.update(snap.ref, { isWinning: true });
      await batch.commit();

      return { success: true };
    } catch (error) {
      console.error('Bid validation error:', error);
      return { success: false, error: error.message };
    }
  });


