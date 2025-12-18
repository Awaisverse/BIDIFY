// Cloud Function for review moderation
// High cohesion: All review moderation logic in one place

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

export const moderateReview = functions.firestore
  .document('reviews/{reviewId}')
  .onCreate(async (snap, context) => {
    const review = snap.data();
    const reviewId = context.params.reviewId;

    try {
      // Basic auto-moderation checks
      const shouldAutoApprove = await checkAutoModeration(review);

      if (shouldAutoApprove) {
        await admin.firestore().doc(`reviews/${reviewId}`).update({
          status: 'approved',
          moderatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } else {
        // Flag for manual review
        await admin.firestore().doc(`reviews/${reviewId}`).update({
          status: 'pending',
          needsReview: true,
        });
      }

      return null;
    } catch (error) {
      console.error('Error moderating review:', error);
      return null;
    }
  });

async function checkAutoModeration(review: any): Promise<boolean> {
  // Auto-approve if:
  // 1. Rating is between 3-5 (positive reviews)
  // 2. Comment doesn't contain profanity (basic check)
  // 3. Comment length is reasonable

  const profanityWords = ['spam', 'fake', 'scam']; // Basic list, expand in production
  const comment = (review.comment || '').toLowerCase();

  // Check for profanity
  const hasProfanity = profanityWords.some(word => comment.includes(word));

  // Check rating
  const isPositiveRating = review.rating >= 3;

  // Check comment length (not too short, not too long)
  const commentLength = comment.length;
  const isValidLength = commentLength >= 10 && commentLength <= 1000;

  return isPositiveRating && !hasProfanity && isValidLength;
}


