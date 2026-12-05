import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  ACHIEVEMENT_BADGES,
  COMMUNITY_LEADERBOARD_SEED,
  REWARDS_CATALOG,
  SEED_BUSINESSES,
  SEED_LISTINGS,
  WHEEL_PRIZES,
  WheelPrize,
} from '../data/seedData';
import {
  BLUEPRINT_LIMITS,
  calculateDiscountPercent,
  clampString,
  generateSafeId,
} from '../lib/validation';
import { getRelativeDateISO } from '../lib/dates';
import {
  Business,
  CompostOrder,
  CompostProduct,
  FoodCategory,
  FoodListing,
  PaymentMethod,
  Report,
  Reservation,
  ReservationStatus,
  RewardCatalogItem,
  RewardRedemption,
  UserProfile,
} from '../types/replate';

interface CreateListingInput {
  businessId: string;
  title: string;
  description: string;
  category: FoodCategory;
  imageUrl: string;
  originalPrice: number;
  discountedPrice: number;
  quantityAvailable: number;
  maxPerOrder: number;
  pickupWindow: string;
  collectionDate: string;
  bestBeforeDate: string;
  collectionPlace: string;
  pickupInstructions: string;
  allergens: string[];
  featured: boolean;
}

interface RegisterBusinessInput {
  name: string;
  category: FoodCategory;
  description: string;
  neighborhood: string;
  address: string;
}

export interface BonusVoucher {
  id: string;
  title: string;
  code: string;
  used: boolean;
  createdAt: string;
}

interface ArcadeState {
  streakDays: number;
  lastCheckInDate: string | null;
  lastSpinDate: string | null;
  lastSpinPrize: WheelPrize | null;
  lastDabbaDate: string | null;
  lastDabbaReward: number | null;
  soundMuted: boolean;
  bonusPoints: number;
  claimedChallengeIds: string[];
  bonusVouchers: BonusVoucher[];
  compostGameWon: boolean;
  compostPromoCode: string | null;
  compostOrders: CompostOrder[];
}

const DEFAULT_ARCADE: ArcadeState = {
  streakDays: 0,
  lastCheckInDate: null,
  lastSpinDate: null,
  lastSpinPrize: null,
  lastDabbaDate: null,
  lastDabbaReward: null,
  soundMuted: false,
  bonusPoints: 0,
  claimedChallengeIds: [],
  bonusVouchers: [],
  compostGameWon: false,
  compostPromoCode: null,
  compostOrders: [],
};

interface ReplateContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  businesses: Business[];
  listings: FoodListing[];
  allUsers: UserProfile[];
  customerReservations: Reservation[];
  businessReservations: Reservation[];
  allReservations: Reservation[];
  reports: Report[];
  redemptions: RewardRedemption[];
  myBusinesses: Business[];
  loadingData: boolean;
  usingSampleFallback: boolean;
  streakDays: number;
  claimedToday: boolean;
  spunToday: boolean;
  flippedToday: boolean;
  soundMuted: boolean;
  lastSpinPrize: WheelPrize | null;
  lastDabbaReward: number | null;
  claimedChallengeIds: string[];
  bonusVouchers: BonusVoucher[];
  compostGameWon: boolean;
  compostPromoCode: string | null;
  compostOrders: CompostOrder[];
  computedStats: {
    pointsBalance: number;
    lifetimePoints: number;
    totalRescued: number;
    co2SavedKg: number;
    moneySaved: number;
    bakeryRescued: number;
    unlockedBadgeIds: string[];
  };
  leaderboard: {
    uid: string;
    displayName: string;
    neighborhood: string;
    points: number;
    totalRescued: number;
    isCurrentUser?: boolean;
  }[];
  claimDailyCheckIn: () => { pointsAdded: number; streakDays: number; alreadyClaimed: boolean };
  spinBonusWheel: (prizeIndex: number) => WheelPrize;
  claimDabbaFlip: (points: number) => { pointsAdded: number; alreadyPlayed: boolean };
  claimCompostGameReward: () => { pointsAdded: number; promoCode: string; firstWin: boolean };
  placeCompostOrder: (
    items: { product: CompostProduct; qty: number }[],
    fulfillment: 'pickup' | 'delivery',
    address: string,
    usePromo: boolean
  ) => CompostOrder;
  toggleSound: () => void;
  resetArcade: () => void;
  resetDemoEverything: () => Promise<void>;
  claimChallengeReward: (challengeId: string, rewardPoints: number) => boolean;
  markBonusVoucherUsed: (voucherId: string) => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  seedSampleMarketplace: () => Promise<void>;
  updateUserProfile: (patch: { displayName: string; neighborhood: string }) => Promise<void>;
  toggleSavedBusiness: (businessId: string) => Promise<void>;
  reserveListing: (
    listing: FoodListing,
    quantity: number,
    paymentMethod: PaymentMethod
  ) => Promise<Reservation>;
  cancelReservation: (reservation: Reservation) => Promise<void>;
  updateReservationStatus: (
    reservation: Reservation,
    nextStatus: ReservationStatus
  ) => Promise<void>;
  registerBusiness: (input: RegisterBusinessInput) => Promise<Business>;
  updateBusiness: (
    businessId: string,
    patch: Partial<Pick<Business, 'name' | 'category' | 'description' | 'neighborhood' | 'address' | 'status'>>
  ) => Promise<void>;
  deleteBusiness: (businessId: string) => Promise<void>;
  createListing: (input: CreateListingInput) => Promise<void>;
  updateListing: (
    listingId: string,
    patch: Partial<FoodListing>
  ) => Promise<void>;
  deleteListing: (listingId: string) => Promise<void>;
  redeemReward: (reward: RewardCatalogItem) => Promise<RewardRedemption>;
  markVoucherUsed: (redemptionId: string) => Promise<void>;
  submitReport: (
    targetType: 'listing' | 'business' | 'order',
    targetId: string,
    targetName: string,
    reason: string,
    details: string
  ) => Promise<void>;
  adminVerifyBusiness: (businessId: string, verified: boolean) => Promise<void>;
  adminUpdateBusinessStatus: (
    businessId: string,
    status: 'active' | 'paused' | 'suspended'
  ) => Promise<void>;
  adminUpdateUserStatus: (userId: string, status: 'active' | 'suspended') => Promise<void>;
  adminUpdateListingStatus: (
    listingId: string,
    status: 'active' | 'paused' | 'sold_out' | 'removed'
  ) => Promise<void>;
  adminUpdateReport: (
    reportId: string,
    status: 'open' | 'investigating' | 'resolved' | 'dismissed',
    adminNote: string
  ) => Promise<void>;
}

const ReplateContext = createContext<ReplateContextValue | null>(null);

export function useReplate() {
  const ctx = useContext(ReplateContext);
  if (!ctx) throw new Error('useReplate must be used inside ReplateProvider');
  return ctx;
}

export function ReplateProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [dbBusinesses, setDbBusinesses] = useState<Business[]>([]);
  const [dbListings, setDbListings] = useState<FoodListing[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [customerReservations, setCustomerReservations] = useState<Reservation[]>([]);
  const [businessReservations, setBusinessReservations] = useState<Reservation[]>([]);
  const [allReservations, setAllReservations] = useState<Reservation[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);
  const [seededAttempted, setSeededAttempted] = useState(false);
  const [arcadeState, setArcadeState] = useState<ArcadeState>(DEFAULT_ARCADE);

  const arcadeStorageKey = `replate_arcade_v2_${user?.uid || 'guest'}`;

  useEffect(() => {
    try {
      // Remove legacy arcade storage once so carnival launch starts clean
      localStorage.removeItem(`replate_arcade_${user?.uid || 'guest'}`);
      const raw = localStorage.getItem(arcadeStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ArcadeState>;
        setArcadeState({ ...DEFAULT_ARCADE, ...parsed });
      } else {
        setArcadeState(DEFAULT_ARCADE);
      }
    } catch {
      setArcadeState(DEFAULT_ARCADE);
    }
  }, [arcadeStorageKey, user?.uid]);

  const updateArcade = (updater: (prev: ArcadeState) => ArcadeState) => {
    setArcadeState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(arcadeStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const todayISO = getRelativeDateISO(0);
  const yesterdayISO = getRelativeDateISO(-1);
  const claimedToday = arcadeState.lastCheckInDate === todayISO;
  const spunToday = arcadeState.lastSpinDate === todayISO;
  const flippedToday = arcadeState.lastDabbaDate === todayISO;

  const claimDailyCheckIn = () => {
    if (arcadeState.lastCheckInDate === todayISO) {
      return { pointsAdded: 0, streakDays: arcadeState.streakDays, alreadyClaimed: true };
    }
    const nextStreak =
      arcadeState.lastCheckInDate === yesterdayISO ? arcadeState.streakDays + 1 : Math.max(1, arcadeState.streakDays === 0 ? 1 : 1);
    const pointsAdded = 25 + Math.min(35, (nextStreak - 1) * 5);
    updateArcade((prev) => ({
      ...prev,
      streakDays: nextStreak,
      lastCheckInDate: todayISO,
      bonusPoints: prev.bonusPoints + pointsAdded,
    }));
    return { pointsAdded, streakDays: nextStreak, alreadyClaimed: false };
  };

  const spinBonusWheel = (prizeIndex: number): WheelPrize => {
    const prize = WHEEL_PRIZES[prizeIndex % WHEEL_PRIZES.length];
    updateArcade((prev) => {
      if (prev.lastSpinDate === todayISO) return prev;
      const nextVouchers = [...prev.bonusVouchers];
      if (prize.voucherTitle) {
        const code = `THALI-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        nextVouchers.unshift({
          id: generateSafeId('bvc'),
          title: prize.voucherTitle,
          code,
          used: false,
          createdAt: todayISO,
        });
      }
      return {
        ...prev,
        lastSpinDate: todayISO,
        lastSpinPrize: prize,
        bonusPoints: prev.bonusPoints + prize.points,
        bonusVouchers: nextVouchers,
      };
    });
    return prize;
  };

  const claimDabbaFlip = (points: number) => {
    if (arcadeState.lastDabbaDate === todayISO) {
      return { pointsAdded: 0, alreadyPlayed: true };
    }
    updateArcade((prev) => ({
      ...prev,
      lastDabbaDate: todayISO,
      lastDabbaReward: points,
      bonusPoints: prev.bonusPoints + points,
    }));
    return { pointsAdded: points, alreadyPlayed: false };
  };

  const claimCompostGameReward = () => {
    const promoCode = 'BLACKGOLD20';
    const firstWin = !arcadeState.compostGameWon;
    const pointsAdded = firstWin ? 50 : 0;
    updateArcade((prev) => ({
      ...prev,
      compostGameWon: true,
      compostPromoCode: prev.compostPromoCode === null && !prev.compostGameWon ? promoCode : prev.compostPromoCode,
      bonusPoints: prev.bonusPoints + (prev.compostGameWon ? 0 : 50),
    }));
    return { pointsAdded, promoCode, firstWin };
  };

  const placeCompostOrder = (
    items: { product: CompostProduct; qty: number }[],
    fulfillment: 'pickup' | 'delivery',
    address: string,
    usePromo: boolean
  ): CompostOrder => {
    const subtotal = items.reduce((acc, it) => acc + it.product.price * it.qty, 0);
    const discountApplied = usePromo && arcadeState.compostPromoCode ? Math.min(20, subtotal) : 0;
    const total = Math.max(0, subtotal - discountApplied);
    const scrapsDivertedKg = items.reduce(
      (acc, it) => acc + it.product.scrapsDivertedKg * it.qty,
      0
    );
    const order: CompostOrder = {
      id: generateSafeId('cmp'),
      orderCode: `CMP-${Math.floor(1000 + Math.random() * 9000)}`,
      items: items.map((it) => ({
        productId: it.product.id,
        name: it.product.name,
        weightLabel: it.product.weightLabel,
        qty: it.qty,
        unitPrice: it.product.price,
      })),
      subtotal,
      discountApplied,
      total,
      fulfillment,
      address: address.trim() || 'REPLATE Compost Yard Hub',
      scrapsDivertedKg,
      createdAt: todayISO,
    };
    updateArcade((prev) => ({
      ...prev,
      compostOrders: [order, ...(prev.compostOrders || [])].slice(0, 20),
      compostPromoCode: discountApplied > 0 ? null : prev.compostPromoCode,
      bonusPoints: prev.bonusPoints + 30,
    }));
    return order;
  };

  const toggleSound = () => {
    updateArcade((prev) => ({
      ...prev,
      soundMuted: !prev.soundMuted,
    }));
  };

  const claimChallengeReward = (challengeId: string, rewardPoints: number): boolean => {
    if (arcadeState.claimedChallengeIds.includes(challengeId)) return false;
    updateArcade((prev) => ({
      ...prev,
      claimedChallengeIds: [...prev.claimedChallengeIds, challengeId],
      bonusPoints: prev.bonusPoints + rewardPoints,
    }));
    return true;
  };

  const markBonusVoucherUsed = (voucherId: string) => {
    updateArcade((prev) => ({
      ...prev,
      bonusVouchers: prev.bonusVouchers.map((v) =>
        v.id === voucherId ? { ...v, used: true } : v
      ),
    }));
  };

  const resetArcade = () => {
    setArcadeState((prev) => {
      const next: ArcadeState = {
        ...DEFAULT_ARCADE,
        soundMuted: prev.soundMuted,
      };
      try {
        localStorage.setItem(arcadeStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === ADMIN_EMAIL || hasAdminDoc;
  }, [user, hasAdminDoc]);

  // Auth listener & user profile bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          setHasAdminDoc(adminSnap.exists());
        } catch {
          setHasAdminDoc(false);
        }

        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              displayName: clampString(currentUser.displayName || 'Food Saver', BLUEPRINT_LIMITS.displayNameMax),
              avatarUrl: clampString(currentUser.photoURL || '', 500),
              role: 'customer',
              neighborhood: 'Bandra West, Mumbai',
              points: 0,
              totalRescued: 0,
              co2SavedKg: 0,
              moneySaved: 0,
              unlockedBadges: [],
              savedBusinessIds: [],
              redeemedRewardIds: [],
              status: 'active',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, newProfile);
          }

          if (currentUser.email) {
            const privRef = doc(db, 'users', currentUser.uid, 'private', 'info');
            await setDoc(
              privRef,
              {
                uid: currentUser.uid,
                email: clampString(currentUser.email, 160),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
        }
      } else {
        setUserProfile(null);
        setHasAdminDoc(false);
        setCustomerReservations([]);
        setBusinessReservations([]);
        setAllReservations([]);
        setReports([]);
        setRedemptions([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Public catalog listeners (businesses, listings, community leaderboard)
  useEffect(() => {
    const unsubBiz = onSnapshot(
      collection(db, 'businesses'),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as Business);
        setDbBusinesses(list);
        setLoadingData(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'businesses')
    );

    const unsubListings = onSnapshot(
      collection(db, 'listings'),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as FoodListing);
        setDbListings(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'listings')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setAllUsers(snap.docs.map((d) => d.data() as UserProfile));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    return () => {
      unsubBiz();
      unsubListings();
      unsubUsers();
    };
  }, []);

  // Auto-seed or upgrade initial marketplace into Firestore on first authenticated session
  const seedSampleMarketplace = async () => {
    if (!auth.currentUser) return;
    const ownerId = auth.currentUser.uid;
    const [existingBizSnap, existingListingsSnap] = await Promise.all([
      getDocs(collection(db, 'businesses')),
      getDocs(collection(db, 'listings')),
    ]);

    const seedBizIds = new Set(SEED_BUSINESSES.map((b) => b.id));
    const seedListingIds = new Set(SEED_LISTINGS.map((l) => l.id));

    const hasLegacyUSSeed = existingBizSnap.docs.some((d) => {
      const data = d.data() as Business;
      return data.address?.includes('San Francisco') && (data.ownerId === ownerId || isAdmin);
    });

    const existingBizMap = new Set(existingBizSnap.docs.map((d) => d.id));
    const existingListingMap = new Set(existingListingsSnap.docs.map((d) => d.id));

    const hasMissingSeedDocs =
      SEED_BUSINESSES.some((b) => !existingBizMap.has(b.id)) ||
      SEED_LISTINGS.some((l) => !existingListingMap.has(l.id));

    const needsListingRefresh = existingListingsSnap.docs.some((d) => {
      const data = d.data() as FoodListing;
      if (!seedListingIds.has(d.id)) return false;
      if (data.ownerId !== ownerId && !isAdmin) return false;
      return (
        !data.collectionDate ||
        !data.bestBeforeDate ||
        !data.collectionPlace ||
        data.discountedPrice > 100
      );
    });

    if (!existingBizSnap.empty && !hasLegacyUSSeed && !needsListingRefresh && !hasMissingSeedDocs) return;

    const batch = writeBatch(db);
    for (const biz of SEED_BUSINESSES) {
      const bizRef = doc(db, 'businesses', biz.id);
      if (existingBizMap.has(biz.id)) {
        if (hasLegacyUSSeed && seedBizIds.has(biz.id)) {
          batch.update(bizRef, {
            name: biz.name,
            category: biz.category,
            description: biz.description,
            neighborhood: biz.neighborhood,
            address: biz.address,
            distanceKm: biz.distanceKm,
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        batch.set(bizRef, {
          ...biz,
          ownerId,
          verified: isAdmin ? biz.verified : false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    for (const lst of SEED_LISTINGS) {
      const lstRef = doc(db, 'listings', lst.id);
      if (existingListingMap.has(lst.id)) {
        batch.update(lstRef, {
          businessName: lst.businessName,
          title: lst.title,
          description: lst.description,
          category: lst.category,
          imageUrl: lst.imageUrl,
          originalPrice: lst.originalPrice,
          discountedPrice: lst.discountedPrice,
          discountPercent: lst.discountPercent,
          pickupWindow: lst.pickupWindow,
          collectionDate: lst.collectionDate,
          bestBeforeDate: lst.bestBeforeDate,
          collectionPlace: lst.collectionPlace,
          pickupInstructions: lst.pickupInstructions,
          allergens: lst.allergens,
          neighborhood: lst.neighborhood,
          distanceKm: lst.distanceKm,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(lstRef, {
          ...lst,
          ownerId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'businesses/seed');
    }
  };

  useEffect(() => {
    const seedIds = new Set(SEED_LISTINGS.map((l) => l.id));
    const dbBizIds = new Set(dbBusinesses.map((b) => b.id));
    const dbLstIds = new Set(dbListings.map((l) => l.id));
    const hasMissingSeedDocs =
      SEED_BUSINESSES.some((b) => !dbBizIds.has(b.id)) ||
      SEED_LISTINGS.some((l) => !dbLstIds.has(l.id));
    const hasLegacy = dbBusinesses.some((b) => b.address?.includes('San Francisco'));
    const hasOutdatedSeedListings = dbListings.some(
      (l) =>
        seedIds.has(l.id) &&
        (l.ownerId === user?.uid || isAdmin) &&
        (!l.collectionDate || !l.bestBeforeDate || !l.collectionPlace || l.discountedPrice > 100)
    );
    if (
      authReady &&
      user &&
      !loadingData &&
      (dbBusinesses.length === 0 || hasLegacy || hasOutdatedSeedListings || hasMissingSeedDocs) &&
      !seededAttempted
    ) {
      setSeededAttempted(true);
      void seedSampleMarketplace();
    }
  }, [authReady, user, isAdmin, loadingData, dbBusinesses, dbListings, seededAttempted]);

  // Auto-cleanup leftover test "Rangoli Banquet Wedding" entries in Firestore when signed in
  useEffect(() => {
    if (!authReady || !user || loadingData) return;
    const rangoliListings = dbListings.filter(
      (l) =>
        (/rangoli/i.test(l.title) || /rangoli/i.test(l.businessName)) &&
        (isAdmin || l.ownerId === user.uid)
    );
    const rangoliBusinesses = dbBusinesses.filter(
      (b) => /rangoli/i.test(b.name) && (isAdmin || b.ownerId === user.uid)
    );
    if (rangoliListings.length === 0 && rangoliBusinesses.length === 0) return;

    const cleanup = async () => {
      const batch = writeBatch(db);
      for (const l of rangoliListings) {
        batch.delete(doc(db, 'listings', l.id));
      }
      for (const b of rangoliBusinesses) {
        batch.delete(doc(db, 'businesses', b.id));
      }
      try {
        await batch.commit();
      } catch {
        // Ignore if user lacks permission on foreign doc
      }
    };
    void cleanup();
  }, [authReady, user, isAdmin, loadingData, dbListings, dbBusinesses]);

  const resetDemoEverything = async () => {
    resetArcade();
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const seedBizIds = new Set(SEED_BUSINESSES.map((b) => b.id));
    const seedListingIds = new Set(SEED_LISTINGS.map((l) => l.id));

    const batch = writeBatch(db);

    for (const lst of dbListings) {
      if (!seedListingIds.has(lst.id) && (isAdmin || lst.ownerId === uid)) {
        batch.delete(doc(db, 'listings', lst.id));
      }
    }
    for (const biz of dbBusinesses) {
      if (!seedBizIds.has(biz.id) && (isAdmin || biz.ownerId === uid)) {
        batch.delete(doc(db, 'businesses', biz.id));
      }
    }

    for (const biz of SEED_BUSINESSES) {
      const existing = dbBusinesses.find((b) => b.id === biz.id);
      if (!existing) {
        batch.set(doc(db, 'businesses', biz.id), {
          ...biz,
          ownerId: uid,
          verified: isAdmin ? biz.verified : false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (isAdmin || existing.ownerId === uid) {
        batch.update(doc(db, 'businesses', biz.id), {
          status: 'active',
          totalRescued: biz.totalRescued,
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const lst of SEED_LISTINGS) {
      const existing = dbListings.find((l) => l.id === lst.id);
      if (!existing) {
        batch.set(doc(db, 'listings', lst.id), {
          ...lst,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (isAdmin || existing.ownerId === uid) {
        batch.update(doc(db, 'listings', lst.id), {
          quantityAvailable: lst.quantityAvailable,
          status: 'active',
          collectionDate: lst.collectionDate,
          bestBeforeDate: lst.bestBeforeDate,
          updatedAt: serverTimestamp(),
        });
      }
    }

    if (isAdmin) {
      const [resSnap, rdmSnap, repSnap] = await Promise.all([
        getDocs(collection(db, 'reservations')),
        getDocs(collection(db, 'rewardRedemptions')),
        getDocs(collection(db, 'reports')),
      ]);
      resSnap.forEach((d) => batch.delete(d.ref));
      rdmSnap.forEach((d) => batch.delete(d.ref));
      repSnap.forEach((d) => batch.delete(d.ref));
    }

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'demo/reset');
    }
  };

  // Authenticated user-scoped listeners
  useEffect(() => {
    if (!authReady || !user) return;

    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`)
    );

    const custQuery = query(
      collection(db, 'reservations'),
      where('customerId', '==', user.uid)
    );
    const unsubCustRes = onSnapshot(
      custQuery,
      (snap) => {
        setCustomerReservations(snap.docs.map((d) => d.data() as Reservation));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reservations')
    );

    const bizQuery = query(
      collection(db, 'reservations'),
      where('businessOwnerId', '==', user.uid)
    );
    const unsubBizRes = onSnapshot(
      bizQuery,
      (snap) => {
        setBusinessReservations(snap.docs.map((d) => d.data() as Reservation));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reservations')
    );

    const redemptionsQuery = query(
      collection(db, 'rewardRedemptions'),
      where('userId', '==', user.uid)
    );
    const unsubRedemptions = onSnapshot(
      redemptionsQuery,
      (snap) => {
        setRedemptions(snap.docs.map((d) => d.data() as RewardRedemption));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'rewardRedemptions')
    );

    const reportsRef = isAdmin
      ? collection(db, 'reports')
      : query(collection(db, 'reports'), where('reporterId', '==', user.uid));
    const unsubReports = onSnapshot(
      reportsRef,
      (snap) => {
        setReports(snap.docs.map((d) => d.data() as Report));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
    );

    let unsubAllRes: (() => void) | undefined;
    if (isAdmin) {
      unsubAllRes = onSnapshot(
        collection(db, 'reservations'),
        (snap) => {
          setAllReservations(snap.docs.map((d) => d.data() as Reservation));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'reservations')
      );
    }

    return () => {
      unsubProfile();
      unsubCustRes();
      unsubBizRes();
      unsubRedemptions();
      unsubReports();
      if (unsubAllRes) unsubAllRes();
    };
  }, [authReady, user, isAdmin]);

  // Ensure sample seed docs are always available even if Firestore only has partial records
  const usingSampleFallback = useMemo(() => {
    const dbBizIds = new Set(dbBusinesses.map((b) => b.id));
    const dbLstIds = new Set(dbListings.map((l) => l.id));
    return (
      SEED_BUSINESSES.some((b) => !dbBizIds.has(b.id)) ||
      SEED_LISTINGS.some((l) => !dbLstIds.has(l.id))
    );
  }, [dbBusinesses, dbListings]);

  const businesses = useMemo<Business[]>(() => {
    const cleanDb = dbBusinesses.filter((b) => !/rangoli/i.test(b.name));
    const dbIds = new Set(cleanDb.map((b) => b.id));
    const missingSeeds = SEED_BUSINESSES.filter((b) => !dbIds.has(b.id)).map((b) => ({
      ...b,
      ownerId: 'sample_partner',
    }));
    return [...cleanDb, ...missingSeeds];
  }, [dbBusinesses]);

  const listings = useMemo<FoodListing[]>(() => {
    const cleanDb = dbListings.filter(
      (l) => !/rangoli/i.test(l.title) && !/rangoli/i.test(l.businessName)
    );
    const dbIds = new Set(cleanDb.map((l) => l.id));
    const missingSeeds = SEED_LISTINGS.filter((l) => !dbIds.has(l.id)).map((l) => ({
      ...l,
      ownerId: 'sample_partner',
    }));
    return [...cleanDb, ...missingSeeds];
  }, [dbListings]);

  const myBusinesses = useMemo(() => {
    if (!user) return [];
    return businesses.filter((b) => b.ownerId === user.uid);
  }, [businesses, user]);

  // Real calculated stats from actual Firestore reservations & redemptions
  const computedStats = useMemo(() => {
    const collectedOrders = customerReservations.filter((r) => r.status === 'collected');
    const totalRescued = collectedOrders.reduce((acc, r) => acc + r.quantity, 0);
    const co2SavedKg = Number((totalRescued * 1.8).toFixed(1));
    const moneySaved = Number(
      collectedOrders
        .reduce((acc, r) => {
          const listing = listings.find((l) => l.id === r.listingId);
          const orig = listing ? listing.originalPrice : r.unitPrice * 2.2;
          return acc + Math.max(0, (orig - r.unitPrice) * r.quantity);
        }, 0)
        .toFixed(2)
    );

    const bakeryRescued = collectedOrders.reduce((acc, r) => {
      const listing = listings.find((l) => l.id === r.listingId);
      if (listing && (listing.category === 'Bakery' || listing.category === 'Desserts')) {
        return acc + r.quantity;
      }
      return acc;
    }, 0);

    const orderPoints = collectedOrders.reduce((acc, r) => acc + r.pointsAwarded, 0);
    const savedCount = userProfile?.savedBusinessIds?.length || 0;

    const unlockedBadgeIds = ACHIEVEMENT_BADGES.filter((badge) => {
      if (badge.metric === 'rescued') return totalRescued >= badge.target;
      if (badge.metric === 'co2') return co2SavedKg >= badge.target;
      if (badge.metric === 'savedBusinesses') return savedCount >= badge.target;
      return orderPoints >= badge.target;
    }).map((b) => b.id);

    const badgeBonusPoints = ACHIEVEMENT_BADGES.filter((b) =>
      unlockedBadgeIds.includes(b.id)
    ).reduce((acc, b) => acc + b.pointsBonus, 0);

    const lifetimePoints = orderPoints + badgeBonusPoints + arcadeState.bonusPoints;
    const spentPoints = redemptions.reduce((acc, r) => acc + r.pointsCost, 0);
    const pointsBalance = Math.max(0, lifetimePoints - spentPoints);

    return {
      pointsBalance,
      lifetimePoints,
      totalRescued,
      co2SavedKg,
      moneySaved,
      bakeryRescued,
      unlockedBadgeIds,
    };
  }, [customerReservations, redemptions, listings, userProfile?.savedBusinessIds, arcadeState.bonusPoints]);

  // Keep user profile stats synced with calculated real totals
  useEffect(() => {
    if (!user || !userProfile) return;
    const needsSync =
      userProfile.points !== computedStats.pointsBalance ||
      userProfile.totalRescued !== computedStats.totalRescued ||
      userProfile.co2SavedKg !== computedStats.co2SavedKg ||
      userProfile.moneySaved !== computedStats.moneySaved ||
      userProfile.unlockedBadges.length !== computedStats.unlockedBadgeIds.length;

    if (needsSync) {
      updateDoc(doc(db, 'users', user.uid), {
        points: computedStats.pointsBalance,
        totalRescued: computedStats.totalRescued,
        co2SavedKg: computedStats.co2SavedKg,
        moneySaved: computedStats.moneySaved,
        unlockedBadges: computedStats.unlockedBadgeIds,
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // Ignore silent background sync error if offline or suspended
      });
    }
  }, [user, userProfile, computedStats]);

  const leaderboard = useMemo(() => {
    const merged = new Map<
      string,
      { uid: string; displayName: string; neighborhood: string; points: number; totalRescued: number; isCurrentUser?: boolean }
    >();
    for (const s of COMMUNITY_LEADERBOARD_SEED) {
      merged.set(s.uid, { ...s });
    }
    for (const u of allUsers) {
      merged.set(u.uid, {
        uid: u.uid,
        displayName: u.displayName,
        neighborhood: u.neighborhood,
        points: u.uid === user?.uid ? computedStats.lifetimePoints : u.points,
        totalRescued: u.uid === user?.uid ? computedStats.totalRescued : u.totalRescued,
        isCurrentUser: u.uid === user?.uid,
      });
    }
    return Array.from(merged.values()).sort((a, b) => b.points - a.points);
  }, [allUsers, user?.uid, computedStats]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUserProfile = async (patch: { displayName: string; neighborhood: string }) => {
    if (!user) throw new Error('Please sign in first.');
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: clampString(patch.displayName, BLUEPRINT_LIMITS.displayNameMax),
        neighborhood: clampString(patch.neighborhood, BLUEPRINT_LIMITS.neighborhoodMax),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const toggleSavedBusiness = async (businessId: string) => {
    if (!user || !userProfile) throw new Error('Sign in to save favorite businesses.');
    const exists = userProfile.savedBusinessIds.includes(businessId);
    const next = exists
      ? userProfile.savedBusinessIds.filter((id) => id !== businessId)
      : [...userProfile.savedBusinessIds, businessId].slice(0, 50);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        savedBusinessIds: next,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const reserveListing = async (
    listing: FoodListing,
    quantity: number,
    paymentMethod: PaymentMethod
  ): Promise<Reservation> => {
    if (!user) throw new Error('Please sign in with Google to complete your reservation.');
    if (quantity < 1 || quantity > listing.quantityAvailable || quantity > listing.maxPerOrder) {
      throw new Error('Requested quantity exceeds availability or order limit.');
    }

    // Ensure Firestore catalog exists if reserving from initial sample
    if (usingSampleFallback) {
      await seedSampleMarketplace();
    }

    const latestSnap = await getDoc(doc(db, 'listings', listing.id));
    if (!latestSnap.exists()) {
      throw new Error('Listing is no longer available.');
    }
    const freshListing = latestSnap.data() as FoodListing;
    if (freshListing.status !== 'active' || freshListing.quantityAvailable < quantity) {
      throw new Error('Not enough portions left. Availability just updated.');
    }

    const newQuantity = freshListing.quantityAvailable - quantity;
    const reservationId = generateSafeId('res');
    const orderCode = `RPL-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalPrice = Number((freshListing.discountedPrice * quantity).toFixed(2));
    const pointsAwarded = Math.min(9500, Math.max(25, Math.round(totalPrice / 2)) + quantity * 25);
    const bizObj = businesses.find((b) => b.id === freshListing.businessId);

    const reservationPayload: Reservation = {
      id: reservationId,
      orderCode,
      customerId: user.uid,
      customerName: clampString(userProfile?.displayName || user.displayName || 'Customer', 100),
      businessId: freshListing.businessId,
      businessName: clampString(freshListing.businessName, 100),
      businessOwnerId: freshListing.ownerId,
      listingId: freshListing.id,
      listingTitle: clampString(freshListing.title, 120),
      listingImage: freshListing.imageUrl,
      quantity,
      unitPrice: freshListing.discountedPrice,
      totalPrice,
      paymentMethod,
      pickupWindow: freshListing.pickupWindow,
      collectionDate: clampString(freshListing.collectionDate || getRelativeDateISO(0), BLUEPRINT_LIMITS.collectionDateMax),
      bestBeforeDate: clampString(freshListing.bestBeforeDate || getRelativeDateISO(1), BLUEPRINT_LIMITS.bestBeforeDateMax),
      collectionPlace: clampString(
        freshListing.collectionPlace || bizObj?.address || freshListing.neighborhood,
        BLUEPRINT_LIMITS.collectionPlaceMax
      ),
      pickupInstructions: freshListing.pickupInstructions,
      status: 'reserved',
      pointsAwarded,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'reservations', reservationId), reservationPayload);
    batch.update(doc(db, 'listings', freshListing.id), {
      quantityAvailable: newQuantity,
      status: newQuantity === 0 ? 'sold_out' : 'active',
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return reservationPayload;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `reservations/${reservationId}`);
    }
  };

  const cancelReservation = async (reservation: Reservation) => {
    if (!user) return;
    const listingRef = doc(db, 'listings', reservation.listingId);
    const listingSnap = await getDoc(listingRef);
    const batch = writeBatch(db);
    batch.update(doc(db, 'reservations', reservation.id), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
    if (listingSnap.exists()) {
      const current = listingSnap.data() as FoodListing;
      if (current.status === 'active' || current.status === 'sold_out') {
        batch.update(listingRef, {
          quantityAvailable: current.quantityAvailable + reservation.quantity,
          status: 'active',
          updatedAt: serverTimestamp(),
        });
      }
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reservations/${reservation.id}`);
    }
  };

  const updateReservationStatus = async (
    reservation: Reservation,
    nextStatus: ReservationStatus
  ) => {
    if (!user) return;
    const batch = writeBatch(db);
    batch.update(doc(db, 'reservations', reservation.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    if (nextStatus === 'cancelled') {
      const listingSnap = await getDoc(doc(db, 'listings', reservation.listingId));
      if (listingSnap.exists()) {
        const cur = listingSnap.data() as FoodListing;
        batch.update(doc(db, 'listings', reservation.listingId), {
          quantityAvailable: cur.quantityAvailable + reservation.quantity,
          status: 'active',
          updatedAt: serverTimestamp(),
        });
      }
    } else if (nextStatus === 'collected') {
      const bizSnap = await getDoc(doc(db, 'businesses', reservation.businessId));
      if (bizSnap.exists()) {
        const biz = bizSnap.data() as Business;
        batch.update(doc(db, 'businesses', reservation.businessId), {
          totalRescued: (biz.totalRescued || 0) + reservation.quantity,
          updatedAt: serverTimestamp(),
        });
      }
    }

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reservations/${reservation.id}`);
    }
  };

  const registerBusiness = async (input: RegisterBusinessInput): Promise<Business> => {
    if (!user) throw new Error('Sign in with Google to register your business.');
    const businessId = generateSafeId('biz');
    const newBiz: Business = {
      id: businessId,
      ownerId: user.uid,
      name: clampString(input.name, BLUEPRINT_LIMITS.businessNameMax),
      category: input.category,
      description: clampString(input.description, BLUEPRINT_LIMITS.businessDescMax),
      neighborhood: clampString(input.neighborhood, BLUEPRINT_LIMITS.neighborhoodMax),
      address: clampString(input.address, BLUEPRINT_LIMITS.addressMax),
      distanceKm: 0.8,
      rating: 4.9,
      verified: isAdmin,
      status: 'active',
      totalRescued: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'businesses', businessId), newBiz);
    batch.update(doc(db, 'users', user.uid), {
      role: 'business',
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      return newBiz;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `businesses/${businessId}`);
    }
  };

  const updateBusiness = async (
    businessId: string,
    patch: Partial<Pick<Business, 'name' | 'category' | 'description' | 'neighborhood' | 'address' | 'status'>>
  ) => {
    try {
      await updateDoc(doc(db, 'businesses', businessId), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `businesses/${businessId}`);
    }
  };

  const deleteBusiness = async (businessId: string) => {
    if (!user) throw new Error('Sign in required.');
    const batch = writeBatch(db);
    batch.delete(doc(db, 'businesses', businessId));
    const relatedListings = dbListings.filter(
      (l) => l.businessId === businessId && (isAdmin || l.ownerId === user.uid)
    );
    for (const lst of relatedListings) {
      batch.delete(doc(db, 'listings', lst.id));
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `businesses/${businessId}`);
    }
  };

  const createListing = async (input: CreateListingInput) => {
    if (!user) throw new Error('Sign in required.');
    const biz = businesses.find((b) => b.id === input.businessId);
    if (!biz) throw new Error('Selected business not found.');

    const listingId = generateSafeId('lst');
    const discountPercent = calculateDiscountPercent(input.originalPrice, input.discountedPrice);
    const payload: FoodListing = {
      id: listingId,
      businessId: biz.id,
      businessName: clampString(biz.name, 100),
      ownerId: user.uid,
      title: clampString(input.title, BLUEPRINT_LIMITS.listingTitleMax),
      description: clampString(input.description, BLUEPRINT_LIMITS.listingDescMax),
      category: input.category,
      imageUrl: clampString(input.imageUrl, BLUEPRINT_LIMITS.imageUrlMax),
      originalPrice: Number(input.originalPrice.toFixed(2)),
      discountedPrice: Number(input.discountedPrice.toFixed(2)),
      discountPercent,
      quantityAvailable: input.quantityAvailable,
      maxPerOrder: input.maxPerOrder,
      pickupWindow: clampString(input.pickupWindow, BLUEPRINT_LIMITS.pickupWindowMax),
      collectionDate: clampString(input.collectionDate, BLUEPRINT_LIMITS.collectionDateMax),
      bestBeforeDate: clampString(input.bestBeforeDate, BLUEPRINT_LIMITS.bestBeforeDateMax),
      collectionPlace: clampString(input.collectionPlace, BLUEPRINT_LIMITS.collectionPlaceMax),
      pickupInstructions: clampString(input.pickupInstructions, BLUEPRINT_LIMITS.pickupInstructionsMax),
      allergens: input.allergens.slice(0, BLUEPRINT_LIMITS.allergensMaxItems),
      neighborhood: biz.neighborhood,
      distanceKm: biz.distanceKm,
      status: input.quantityAvailable > 0 ? 'active' : 'sold_out',
      featured: input.featured,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'listings', listingId), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `listings/${listingId}`);
    }
  };

  const updateListing = async (listingId: string, patch: Partial<FoodListing>) => {
    try {
      await updateDoc(doc(db, 'listings', listingId), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `listings/${listingId}`);
    }
  };

  const deleteListing = async (listingId: string) => {
    try {
      await deleteDoc(doc(db, 'listings', listingId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `listings/${listingId}`);
    }
  };

  const redeemReward = async (reward: RewardCatalogItem): Promise<RewardRedemption> => {
    if (!user || !userProfile) throw new Error('Sign in to redeem rewards.');
    if (computedStats.pointsBalance < reward.pointsCost) {
      throw new Error('Not enough points for this reward yet.');
    }

    const redemptionId = generateSafeId('rdm');
    const voucherCode = `RPL-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    const payload: RewardRedemption = {
      id: redemptionId,
      userId: user.uid,
      rewardId: reward.id,
      rewardTitle: clampString(reward.title, 100),
      pointsCost: reward.pointsCost,
      voucherCode,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'rewardRedemptions', redemptionId), payload);
    batch.update(doc(db, 'users', user.uid), {
      redeemedRewardIds: [...userProfile.redeemedRewardIds, reward.id].slice(0, 50),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return payload;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `rewardRedemptions/${redemptionId}`);
    }
  };

  const markVoucherUsed = async (redemptionId: string) => {
    try {
      await updateDoc(doc(db, 'rewardRedemptions', redemptionId), {
        status: 'used',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `rewardRedemptions/${redemptionId}`);
    }
  };

  const submitReport = async (
    targetType: 'listing' | 'business' | 'order',
    targetId: string,
    targetName: string,
    reason: string,
    details: string
  ) => {
    if (!user) throw new Error('Sign in to submit a report.');
    const reportId = generateSafeId('rpt');
    const payload: Report = {
      id: reportId,
      reporterId: user.uid,
      reporterName: clampString(userProfile?.displayName || user.displayName || 'User', 100),
      targetType,
      targetId,
      targetName: clampString(targetName, 120),
      reason: clampString(reason, BLUEPRINT_LIMITS.reportReasonMax),
      details: clampString(details, BLUEPRINT_LIMITS.reportDetailsMax),
      status: 'open',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'reports', reportId), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
    }
  };

  const adminVerifyBusiness = async (businessId: string, verified: boolean) => {
    try {
      await updateDoc(doc(db, 'businesses', businessId), {
        verified,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `businesses/${businessId}`);
    }
  };

  const adminUpdateBusinessStatus = async (
    businessId: string,
    status: 'active' | 'paused' | 'suspended'
  ) => {
    try {
      await updateDoc(doc(db, 'businesses', businessId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `businesses/${businessId}`);
    }
  };

  const adminUpdateUserStatus = async (userId: string, status: 'active' | 'suspended') => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const adminUpdateListingStatus = async (
    listingId: string,
    status: 'active' | 'paused' | 'sold_out' | 'removed'
  ) => {
    try {
      await updateDoc(doc(db, 'listings', listingId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `listings/${listingId}`);
    }
  };

  const adminUpdateReport = async (
    reportId: string,
    status: 'open' | 'investigating' | 'resolved' | 'dismissed',
    adminNote: string
  ) => {
    try {
      await updateDoc(doc(db, 'reports', reportId), {
        status,
        adminNote: clampString(adminNote, BLUEPRINT_LIMITS.adminNoteMax),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reports/${reportId}`);
    }
  };

  const value: ReplateContextValue = {
    user,
    authReady,
    isAdmin,
    userProfile,
    businesses,
    listings,
    allUsers,
    customerReservations,
    businessReservations,
    allReservations,
    reports,
    redemptions,
    myBusinesses,
    loadingData,
    usingSampleFallback,
    streakDays: arcadeState.streakDays,
    claimedToday,
    spunToday,
    flippedToday,
    soundMuted: arcadeState.soundMuted,
    lastSpinPrize: arcadeState.lastSpinPrize,
    lastDabbaReward: arcadeState.lastDabbaReward,
    claimedChallengeIds: arcadeState.claimedChallengeIds,
    bonusVouchers: arcadeState.bonusVouchers,
    compostGameWon: arcadeState.compostGameWon,
    compostPromoCode: arcadeState.compostPromoCode,
    compostOrders: arcadeState.compostOrders || [],
    computedStats,
    leaderboard,
    claimDailyCheckIn,
    spinBonusWheel,
    claimDabbaFlip,
    claimCompostGameReward,
    placeCompostOrder,
    toggleSound,
    resetArcade,
    resetDemoEverything,
    claimChallengeReward,
    markBonusVoucherUsed,
    signInWithGoogle,
    logout,
    seedSampleMarketplace,
    updateUserProfile,
    toggleSavedBusiness,
    reserveListing,
    cancelReservation,
    updateReservationStatus,
    registerBusiness,
    updateBusiness,
    deleteBusiness,
    createListing,
    updateListing,
    deleteListing,
    redeemReward,
    markVoucherUsed,
    submitReport,
    adminVerifyBusiness,
    adminUpdateBusinessStatus,
    adminUpdateUserStatus,
    adminUpdateListingStatus,
    adminUpdateReport,
  };

  return <ReplateContext.Provider value={value}>{children}</ReplateContext.Provider>;
}
