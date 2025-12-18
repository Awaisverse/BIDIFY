// Cloud Function for bid notifications
// High cohesion: All notification logic in one place

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

export const notifyNewBid = functions.firestore
  .document('bids/{bidId}')
  .onCreate(async (snap, context) => {
    const bid = snap.data();
    const bidId = context.params.bidId;

    try {
      // Get auction details
      const auctionDoc = await admin.firestore().doc(`auctions/${bid.auctionId}`).get();
      if (!auctionDoc.exists) {
        return null;
      }

      const auction = auctionDoc.data();

      // Notify seller about new bid
      if (auction?.sellerId && auction.sellerId !== bid.userId) {
        await sendNotification(auction.sellerId, {
          title: 'New Bid on Your Auction',
          body: `Someone placed a bid of PKR ${bid.amount.toLocaleString()} on "${auction.title}"`,
          type: 'new_bid',
          auctionId: bid.auctionId,
          bidId: bidId,
        });
      }

      // Notify previous highest bidder they were outbid
      const previousBids = await admin.firestore()
        .collection('bids')
        .where('auctionId', '==', bid.auctionId)
        .where('isWinning', '==', true)
        .where('userId', '!=', bid.userId)
        .limit(1)
        .get();

      for (const prevBidDoc of previousBids.docs) {
        const prevBid = prevBidDoc.data();
        if (prevBid.userId !== bid.userId) {
          await sendNotification(prevBid.userId, {
            title: 'You Were Outbid',
            body: `Someone placed a higher bid on "${auction.title}"`,
            type: 'outbid',
            auctionId: bid.auctionId,
          });
        }
      }

      return null;
    } catch (error) {
      console.error('Error sending bid notification:', error);
      return null;
    }
  });

export const notifyAuctionEnded = functions.firestore
  .document('auctions/{auctionId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const auctionId = context.params.auctionId;

    // Check if auction just ended
    if (before.status === 'active' && after.status === 'ended') {
      try {
        // Notify seller
        if (after.sellerId) {
          await sendNotification(after.sellerId, {
            title: 'Auction Ended',
            body: `Your auction "${after.title}" has ended`,
            type: 'auction_ended',
            auctionId: auctionId,
          });
        }

        // Notify winner if exists
        if (after.winnerId) {
          await sendNotification(after.winnerId, {
            title: 'You Won!',
            body: `Congratulations! You won the auction for "${after.title}"`,
            type: 'auction_won',
            auctionId: auctionId,
          });
        }

        // Notify all bidders who didn't win
        const allBids = await admin.firestore()
          .collection('bids')
          .where('auctionId', '==', auctionId)
          .get();

        for (const bidDoc of allBids.docs) {
          const bid = bidDoc.data();
          if (bid.userId !== after.winnerId) {
            await sendNotification(bid.userId, {
              title: 'Auction Ended',
              body: `The auction "${after.title}" has ended. You were not the winning bidder.`,
              type: 'auction_ended',
              auctionId: auctionId,
            });
          }
        }

        return null;
      } catch (error) {
        console.error('Error sending auction ended notification:', error);
        return null;
      }
    }

    return null;
  });

async function sendNotification(userId: string, notification: {
  title: string;
  body: string;
  type: string;
  auctionId?: string;
  bidId?: string;
}) {
  try {
    // Get user's FCM token
    const userDoc = await admin.firestore().doc(`users/${userId}`).get();
    const user = userDoc.data();
    const fcmToken = user?.fcmToken;

    if (!fcmToken) {
      // Store notification in database for later
      await admin.firestore().collection('notifications').add({
        userId,
        ...notification,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return;
    }

    // Send FCM notification
    await admin.messaging().send({
      token: fcmToken,
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: {
        type: notification.type,
        auctionId: notification.auctionId || '',
        bidId: notification.bidId || '',
      },
    });

    // Also store in database
    await admin.firestore().collection('notifications').add({
      userId,
      ...notification,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    // Store in database even if FCM fails
    await admin.firestore().collection('notifications').add({
      userId,
      ...notification,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }
}


