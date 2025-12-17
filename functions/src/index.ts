import * as functions from 'firebase-functions';

// Placeholder for Cloud Functions
export const helloWorld = functions.https.onRequest((request, response) => {
  response.json({ message: 'BIDIFY Cloud Functions - Coming Soon' });
});

