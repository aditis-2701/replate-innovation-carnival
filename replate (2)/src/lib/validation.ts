export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  displayNameMax: 100,
  neighborhoodMax: 80,
  businessNameMin: 2,
  businessNameMax: 100,
  businessDescMin: 5,
  businessDescMax: 500,
  addressMin: 5,
  addressMax: 180,
  listingTitleMin: 2,
  listingTitleMax: 120,
  listingDescMin: 5,
  listingDescMax: 600,
  imageUrlMax: 500,
  pickupWindowMin: 3,
  pickupWindowMax: 80,
  collectionDateMin: 3,
  collectionDateMax: 60,
  bestBeforeDateMin: 3,
  bestBeforeDateMax: 60,
  collectionPlaceMin: 3,
  collectionPlaceMax: 180,
  pickupInstructionsMin: 3,
  pickupInstructionsMax: 300,
  allergensMaxItems: 10,
  allergenMaxLen: 40,
  reportReasonMin: 3,
  reportReasonMax: 100,
  reportDetailsMin: 5,
  reportDetailsMax: 500,
  adminNoteMax: 300,
} as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, BLUEPRINT_LIMITS.idMaxLength);
  return cleaned || `id_${Date.now()}`;
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}_${Date.now()}_${rand}`);
}

export function calculateDiscountPercent(originalPrice: number, discountedPrice: number): number {
  if (originalPrice <= 0 || discountedPrice >= originalPrice) return 0;
  return Math.min(95, Math.max(1, Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)));
}

export function validateListingForm(input: {
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  quantityAvailable: number;
  maxPerOrder: number;
  pickupWindow: string;
  collectionDate: string;
  bestBeforeDate: string;
  collectionPlace: string;
  pickupInstructions: string;
}): string | null {
  if (input.title.trim().length < BLUEPRINT_LIMITS.listingTitleMin) {
    return 'Food name must be at least 2 characters.';
  }
  if (input.description.trim().length < BLUEPRINT_LIMITS.listingDescMin) {
    return 'Description must be at least 5 characters.';
  }
  if (!Number.isFinite(input.originalPrice) || input.originalPrice <= 0) {
    return 'Original price must be greater than ₹0.';
  }
  if (!Number.isFinite(input.discountedPrice) || input.discountedPrice <= 0) {
    return 'Discounted price must be greater than ₹0.';
  }
  if (input.discountedPrice >= input.originalPrice) {
    return 'Discounted price must be strictly lower than original price.';
  }
  if (!Number.isInteger(input.quantityAvailable) || input.quantityAvailable < 0 || input.quantityAvailable > 500) {
    return 'Quantity must be between 0 and 500.';
  }
  if (!Number.isInteger(input.maxPerOrder) || input.maxPerOrder < 1 || input.maxPerOrder > 20) {
    return 'Reservation limit per order must be between 1 and 20.';
  }
  if (input.collectionDate.trim().length < BLUEPRINT_LIMITS.collectionDateMin) {
    return 'Please select a valid date of collection.';
  }
  if (input.bestBeforeDate.trim().length < BLUEPRINT_LIMITS.bestBeforeDateMin) {
    return 'Please select a valid best before date.';
  }
  if (input.collectionPlace.trim().length < BLUEPRINT_LIMITS.collectionPlaceMin) {
    return 'Please specify the collection place.';
  }
  if (input.pickupWindow.trim().length < BLUEPRINT_LIMITS.pickupWindowMin) {
    return 'Please specify a valid pickup window.';
  }
  if (input.pickupInstructions.trim().length < BLUEPRINT_LIMITS.pickupInstructionsMin) {
    return 'Please include pickup instructions.';
  }
  return null;
}

export function validateBusinessForm(input: {
  name: string;
  description: string;
  neighborhood: string;
  address: string;
}): string | null {
  if (input.name.trim().length < BLUEPRINT_LIMITS.businessNameMin) {
    return 'Business name must be at least 2 characters.';
  }
  if (input.description.trim().length < BLUEPRINT_LIMITS.businessDescMin) {
    return 'Business description must be at least 5 characters.';
  }
  if (input.neighborhood.trim().length < 2) {
    return 'Please choose or enter a neighborhood.';
  }
  if (input.address.trim().length < BLUEPRINT_LIMITS.addressMin) {
    return 'Please enter a complete street address.';
  }
  return null;
}
