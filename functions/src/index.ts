import * as functions from 'firebase-functions';

// Export all Cloud Functions
export { validateBid } from './auctions/bidValidation';
export { endAuction } from './auctions/endAuction';
export { verifyCNIC } from './verification/nadraVerification';
export { notifyNewBid, notifyAuctionEnded } from './notifications/bidNotifications';
export { moderateReview } from './reviews/reviewModeration';

// Placeholder function
export const helloWorld = functions.https.onRequest((request, response) => {
  response.json({ message: 'BIDIFY Cloud Functions' });
});
