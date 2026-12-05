export type FoodCategory = 'Bakery' | 'Meals' | 'Desserts' | 'Groceries' | 'Beverages' | 'Weddings';

export type UserRole = 'customer' | 'business' | 'admin';

export type WorkspaceMode = 'customer' | 'business' | 'admin';

export type CustomerPage = 'home' | 'explore' | 'compost' | 'orders' | 'rewards' | 'profile';
export type BusinessPage = 'overview' | 'listings' | 'reservations' | 'analytics' | 'business-profile';
export type AdminPage = 'dashboard' | 'users' | 'businesses' | 'listings' | 'reservations' | 'reports';

export type PaymentMethod = 'pay_at_pickup' | 'upi' | 'card_saved' | 'apple_pay';

export type ReservationStatus = 'reserved' | 'ready_for_pickup' | 'collected' | 'cancelled';

export interface UserProfile {
  uid: string;
  displayName: string;
  avatarUrl?: string;
  role: 'customer' | 'business';
  neighborhood: string;
  points: number;
  totalRescued: number;
  co2SavedKg: number;
  moneySaved: number;
  unlockedBadges: string[];
  savedBusinessIds: string[];
  redeemedRewardIds: string[];
  status: 'active' | 'suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  category: FoodCategory;
  description: string;
  neighborhood: string;
  address: string;
  distanceKm: number;
  rating: number;
  verified: boolean;
  status: 'active' | 'paused' | 'suspended';
  totalRescued: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FoodListing {
  id: string;
  businessId: string;
  businessName: string;
  ownerId: string;
  title: string;
  description: string;
  category: FoodCategory;
  imageUrl: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
  quantityAvailable: number;
  maxPerOrder: number;
  pickupWindow: string;
  collectionDate?: string;
  bestBeforeDate?: string;
  collectionPlace?: string;
  pickupInstructions: string;
  allergens: string[];
  neighborhood: string;
  distanceKm: number;
  status: 'active' | 'paused' | 'sold_out' | 'removed';
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Reservation {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  businessId: string;
  businessName: string;
  businessOwnerId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  pickupWindow: string;
  collectionDate?: string;
  bestBeforeDate?: string;
  collectionPlace?: string;
  pickupInstructions: string;
  status: ReservationStatus;
  pointsAwarded: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'listing' | 'business' | 'order';
  targetId: string;
  targetName: string;
  reason: string;
  details: string;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  adminNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RewardRedemption {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  pointsCost: number;
  voucherCode: string;
  status: 'active' | 'used';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  target: number;
  metric: 'rescued' | 'points' | 'co2' | 'savedBusinesses';
  pointsBonus: number;
  tier: 'starter' | 'silver' | 'gold' | 'legend';
}

export interface Challenge {
  id: string;
  title: string;
  cadence: 'Daily' | 'Weekly';
  target: number;
  metric: 'rescued' | 'bakery' | 'co2';
  rewardPoints: number;
}

export interface RewardCatalogItem {
  id: string;
  title: string;
  partner: string;
  description: string;
  pointsCost: number;
  category: string;
}

export interface CompostProduct {
  id: string;
  name: string;
  weightLabel: string;
  scrapsDivertedKg: number;
  price: number;
  originalPrice: number;
  badge: string;
  description: string;
  idealFor: string;
  imageUrl: string;
}

export interface CompostOrder {
  id: string;
  orderCode: string;
  items: { productId: string; name: string; weightLabel: string; qty: number; unitPrice: number }[];
  subtotal: number;
  discountApplied: number;
  total: number;
  fulfillment: 'pickup' | 'delivery';
  address: string;
  scrapsDivertedKg: number;
  createdAt: string;
}
