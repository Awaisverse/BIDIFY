// Shared TypeScript types and interfaces

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  cnicVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Auction {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  startingPrice: number;
  currentPrice: number;
  buyNowPrice?: number;
  type: 'standard' | 'sealed' | 'timed' | 'buy-now';
  status: 'draft' | 'active' | 'ended' | 'cancelled';
  startTime: Date;
  endTime: Date;
  images: string[];
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Bid {
  id: string;
  auctionId: string;
  userId: string;
  amount: number;
  timestamp: Date;
  isWinning: boolean;
}

export type AuctionType = 'standard' | 'sealed' | 'timed' | 'buy-now';
export type AuctionStatus = 'draft' | 'active' | 'ended' | 'cancelled';


