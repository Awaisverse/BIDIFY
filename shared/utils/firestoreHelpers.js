// Shared Firestore helper functions
// Reduces code duplication between web and mobile services

import { Timestamp } from 'firebase/firestore';

/**
 * Wraps service methods with consistent error handling
 */
export const serviceWrapper = async (fn) => {
  try {
    return await fn();
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Creates a success response object
 */
export const createSuccessResponse = (data, message = null) => {
  const response = { success: true };
  if (data !== undefined) {
    response.data = data;
  }
  if (message) {
    response.message = message;
  }
  return response;
};

/**
 * Creates an error response object
 */
export const createErrorResponse = (error, defaultMessage = 'An error occurred') => {
  return {
    success: false,
    error: error?.message || error || defaultMessage,
  };
};

/**
 * Transforms Firestore snapshot to array of objects with IDs
 */
export const transformSnapshot = (snapshot) => {
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

/**
 * Adds timestamps to data object
 */
export const addTimestamps = (data, includeUpdated = true) => {
  const now = Timestamp.now();
  return {
    ...data,
    createdAt: data.createdAt || now,
    ...(includeUpdated && { updatedAt: now }),
  };
};

/**
 * Creates a Timestamp
 */
export const createTimestamp = () => Timestamp.now();

/**
 * Checks if document exists
 */
export const checkDocExists = (doc) => {
  if (!doc.exists()) {
    return { exists: false, error: 'Document not found' };
  }
  return { exists: true, data: { id: doc.id, ...doc.data() } };
};
