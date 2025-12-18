// Format helpers for web (can be shared if needed)
// Centralizes formatting logic

import { formatCurrency, formatDate, calculateTimeRemaining } from '@shared/utils';

/**
 * Format price for display
 */
export const formatPrice = (price) => {
  return formatCurrency(price, 'PKR');
};

/**
 * Format auction time remaining
 */
export const formatTimeRemaining = (endTime) => {
  const remaining = calculateTimeRemaining(endTime);
  if (remaining.days > 0) {
    return `${remaining.days}d ${remaining.hours}h`;
  }
  if (remaining.hours > 0) {
    return `${remaining.hours}h ${remaining.minutes}m`;
  }
  return `${remaining.minutes}m ${remaining.seconds}s`;
};

/**
 * Format date for display
 */
export const formatDisplayDate = (date) => {
  return formatDate(date);
};

