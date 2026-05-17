export type Currency = 'SDG' | 'USD';
export type ListingStatus = 'active' | 'sold' | 'deleted' | 'spam';
export type CategoryId = 
  | 'starlink' 
  | 'electronics' 
  | 'cars' 
  | 'real-estate' 
  | 'generators' 
  | 'batteries' 
  | 'internet' 
  | 'home' 
  | 'jobs' 
  | 'misc';

export interface User {
  uid: string;
  phoneNumber: string;
  displayName: string;
  photoURL?: string;
  createdAt: number;
  isVerified: boolean;
  role: 'user' | 'admin';
  favorites: string[];
  verificationStatus?: 'none' | 'pending' | 'verified' | 'rejected';
  documentType?: 'national_id' | 'passport' | 'national_card';
}

export interface VerificationRequest {
  id: string;
  userId: string;
  documentType: 'national_id' | 'passport' | 'national_card';
  documentNumber: string;
  frontImage: string;
  backImage?: string;
  status: 'pending' | 'verified' | 'rejected';
  submittedAt: number;
  reviewedAt?: number;
}

export interface Listing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerPhoto?: string;
  title: string;
  description: string;
  price: number;
  currency: Currency;
  category: CategoryId;
  location: string;
  images: string[];
  whatsapp: string;
  createdAt: number;
  isFeatured: boolean;
  status: ListingStatus;
  views: number;
}

export interface Chat {
  id: string;
  participants: string[];
  listingId: string;
  listingTitle: string;
  lastMessage: string;
  lastTimestamp: number;
  unreadCount?: { [userId: string]: number };
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: number;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'message' | 'favorite' | 'listing';
  title: string;
  body: string;
  data: any;
  read: boolean;
  createdAt: number;
}
