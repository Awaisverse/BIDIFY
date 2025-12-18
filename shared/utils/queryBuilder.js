// Shared query builder utilities
// Reduces duplication in service query construction

import { query, where, orderBy, limit, startAfter } from 'firebase/firestore';

/**
 * Builds a Firestore query with common filters
 */
export const buildQuery = (collectionRef, options = {}) => {
  let q = collectionRef;

  // Apply where clauses
  if (options.filters) {
    options.filters.forEach(filter => {
      q = query(q, where(filter.field, filter.operator, filter.value));
    });
  }

  // Apply ordering
  if (options.orderBy) {
    const orderField = typeof options.orderBy === 'string' 
      ? options.orderBy 
      : options.orderBy.field;
    const orderDirection = options.orderBy.direction || 'desc';
    q = query(q, orderBy(orderField, orderDirection));
  }

  // Apply limit
  if (options.limit) {
    q = query(q, limit(options.limit));
  }

  // Apply pagination
  if (options.startAfter) {
    q = query(q, startAfter(options.startAfter));
  }

  return q;
};

/**
 * Common filter presets
 */
export const FilterPresets = {
  activeAuctions: [
    { field: 'status', operator: '==', value: 'active' }
  ],
  approvedReviews: [
    { field: 'status', operator: '==', value: 'approved' }
  ],
  unreadNotifications: (userId) => [
    { field: 'userId', operator: '==', value: userId },
    { field: 'read', operator: '==', value: false }
  ],
};
