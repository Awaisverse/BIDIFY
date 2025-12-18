// Cloud Function to automatically end auctions
// High cohesion: Auction ending logic in one place

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

export const endAuction = functions.pubsub
  .schedule('every 1 minutes')
  .onRun(async (context) => {
    const now = admin.firestore.Timestamp.now();

    try {
      // Find auctions that should end
      const activeAuctions = await admin.firestore()
        .collection('auctions')
        .where('status', '==', 'active')
        .where('endTime', '<=', now)
        .get();

      const batch = admin.firestore().batch();

      for (const auctionDoc of activeAuctions.docs) {
        const auction = auctionDoc.data();

        // Find winning bid
        const winningBid = await admin.firestore()
          .collection('bids')
          .where('auctionId', '==', auctionDoc.id)
          .where('isWinning', '==', true)
          .limit(1)
          .get();

        if (!winningBid.empty) {
          const bid = winningBid.docs[0].data();
          // Update auction with winner
          batch.update(auctionDoc.ref, {
            status: 'ended',
            winnerId: bid.userId,
            winnerBidId: winningBid.docs[0].id,
            endedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        } else {
          // No bids, just end the auction
          batch.update(auctionDoc.ref, {
            status: 'ended',
            endedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        }
      }

      await batch.commit();
      console.log(`Ended ${activeAuctions.size} auctions`);
      return null;
    } catch (error) {
      console.error('Error ending auctions:', error);
      return null;
    }
  });


