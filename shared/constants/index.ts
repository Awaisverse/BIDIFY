// Shared constants used across web and mobile applications

export const AUCTION_TYPES = {
  STANDARD: 'standard',
  SEALED: 'sealed',
  TIMED: 'timed',
  BUY_NOW: 'buy-now',
} as const;

export const AUCTION_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ENDED: 'ended',
  CANCELLED: 'cancelled',
} as const;

export const USER_ROLES = {
  BUYER: 'buyer',
  SELLER: 'seller',
  ADMIN: 'admin',
  VERIFICATION_OFFICER: 'verification_officer',
} as const;

export const PAYMENT_METHODS = {
  STRIPE: 'stripe',
  EASYPAISA: 'easypaisa',
  JAZZCASH: 'jazzcash',
} as const;

export const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
} as const;

export const COLLECTIONS = {
  USERS: 'users',
  AUCTIONS: 'auctions',
  BIDS: 'bids',
  REVIEWS: 'reviews',
  PAYMENTS: 'payments',
  NOTIFICATIONS: 'notifications',
} as const;

export const MIN_BID_INCREMENT = 100; // PKR
export const MAX_BID_AMOUNT = 10000000; // PKR (10 million)


