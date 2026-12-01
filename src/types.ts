export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'map'
  | 'post'
  | 'detail'
  | 'chat'
  | 'profile';

export interface Listing {
  id: string | number;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
  created_at: string;
}

export interface NewListingInput {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string;
  image_url: string;
}

export interface StudentProfile {
  nickname: string;
  department: string;
  studentYear: string;
  emailId: string;
  verified: boolean;
  verificationMethod: 'webmail' | 'ocr';
  mannerScore: number;
  tradeCount: number;
  punctualityRate: number;
  savedAmountKrw: number;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner' | 'system';
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  listingId: string | number;
  listingTitle: string;
  listingPrice: number;
  listingImage: string | null;
  partnerName: string;
  campusZone: string;
  status: 'pending' | 'reserved' | 'confirmed';
  remitted: boolean;
  scheduledSlot: string | null;
  messages: ChatMessage[];
}
