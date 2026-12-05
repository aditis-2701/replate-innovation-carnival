import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Edit3,
  PauseCircle,
  PlayCircle,
  Plus,
  ShieldCheck,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import { CATEGORIES, IMAGE_PRESETS, NEIGHBORHOODS } from '../data/seedData';
import {
  calculateDiscountPercent,
  validateBusinessForm,
  validateListingForm,
} from '../lib/validation';
import {
  BusinessPage,
  FoodCategory,
  FoodListing,
  Reservation,
} from '../types/replate';
import { formatINR } from '../lib/currency';
import { formatShortDate, getRelativeDateISO } from '../lib/dates';
import { FoodImage } from './FoodImage';

const ALLERGEN_OPTIONS = ['Wheat', 'Dairy', 'Eggs', 'Tree Nuts', 'Peanuts', 'Sesame', 'Soy'];

export function BusinessDashboard({
  page,
  setPage,
}: {
  page: BusinessPage;
  setPage: (p: BusinessPage) => void;
}) {
  const {
    user,
    myBusinesses,
    listings,
    businessReservations,
    signInWithGoogle,
    registerBusiness,
    updateBusiness,
    deleteBusiness,
    createListing,
    updateListing,
    deleteListing,
    updateReservationStatus,
  } = useReplate();

  // Registration form state
  const [bizName, setBizName] = useState('');
  const [bizCat, setBizCat] = useState<FoodCategory>('Bakery');
  const [bizNeighborhood, setBizNeighborhood] = useState('Bandra West, Mumbai');
  const [bizAddress, setBizAddress] = useState('');
  const [bizDesc, setBizDesc] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [regBusy, setRegBusy] = useState(false);

  // Listing modal state
  const [showListingForm, setShowListingForm] = useState(false);
  const [editingListing, setEditingListing] = useState<FoodListing | null>(null);
  const [lstTitle, setLstTitle] = useState('');
  const [lstDesc, setLstDesc] = useState('');
  const [lstCat, setLstCat] = useState<FoodCategory>('Bakery');
  const [lstImg, setLstImg] = useState(IMAGE_PRESETS[0].url);
  const [lstOrigPrice, setLstOrigPrice] = useState('240');
  const [lstDiscPrice, setLstDiscPrice] = useState('49');
  const [lstQty, setLstQty] = useState('6');
  const [lstMaxOrder, setLstMaxOrder] = useState('2');
  const [lstWindow, setLstWindow] = useState('18:00 - 20:30');
  const [lstCollectionDate, setLstCollectionDate] = useState(() => getRelativeDateISO(0));
  const [lstBestBeforeDate, setLstBestBeforeDate] = useState(() => getRelativeDateISO(1));
  const [lstCollectionPlace, setLstCollectionPlace] = useState('');
  const [lstInstructions, setLstInstructions] = useState('Pick up at the main counter with your REPLATE order code.');
  const [lstAllergens, setLstAllergens] = useState<string[]>(['Wheat', 'Dairy']);
  const [lstFeatured, setLstFeatured] = useState(true);
  const [lstError, setLstError] = useState<string | null>(null);
  const [lstBusy, setLstBusy] = useState(false);

  // Business profile editing & selection (custom kitchens shown first)
  const orderedBusinesses = useMemo(() => {
    return [...myBusinesses].sort((a, b) => {
      const aSeed = a.id.startsWith('biz_seed_') ? 1 : 0;
      const bSeed = b.id.startsWith('biz_seed_') ? 1 : 0;
      return aSeed - bSeed;
    });
  }, [myBusinesses]);

  const [selectedBizId, setSelectedBizId] = useState<string>('');
  const activeBusiness = useMemo(() => {
    if (orderedBusinesses.length === 0) return null;
    return orderedBusinesses.find((b) => b.id === selectedBizId) || orderedBusinesses[0];
  }, [orderedBusinesses, selectedBizId]);

  const [profName, setProfName] = useState('');
  const [profDesc, setProfDesc] = useState('');
  const [profAddress, setProfAddress] = useState('');
  const [profNeighborhood, setProfNeighborhood] = useState('Bandra West, Mumbai');
  const [profCat, setProfCat] = useState<FoodCategory>('Bakery');
  const [profSaved, setProfSaved] = useState(false);

  // Delete kitchen inline confirmation state
  const [confirmDeleteBiz, setConfirmDeleteBiz] = useState(false);
  const [deletingBiz, setDeletingBiz] = useState(false);
  const [deleteBizError, setDeleteBizError] = useState<string | null>(null);

  useEffect(() => {
    if (activeBusiness) {
      setProfName(activeBusiness.name);
      setProfDesc(activeBusiness.description);
      setProfAddress(activeBusiness.address);
      setProfNeighborhood(activeBusiness.neighborhood);
      setProfCat(activeBusiness.category);
    }
    setConfirmDeleteBiz(false);
    setDeleteBizError(null);
    setProfSaved(false);
  }, [activeBusiness?.id]);

  // Reservations filter
  const [resFilter, setResFilter] = useState<'all' | 'reserved' | 'ready_for_pickup' | 'collected' | 'cancelled'>('all');

  const myListings = useMemo(() => {
    if (!user) return [];
    const myBizIds = new Set(myBusinesses.map((b) => b.id));
    return listings.filter((l) => l.ownerId === user.uid || myBizIds.has(l.businessId));
  }, [listings, myBusinesses, user]);

  // Real calculated business metrics
  const metrics = useMemo(() => {
    const activeListingsCount = myListings.filter((l) => l.status === 'active').length;
    const totalReservations = businessReservations.length;
    const completedOrders = businessReservations.filter((r) => r.status === 'collected');
    const totalRevenue = Number(
      completedOrders.reduce((acc, r) => acc + r.totalPrice, 0).toFixed(2)
    );
    const itemsRescued = completedOrders.reduce((acc, r) => acc + r.quantity, 0);
    const wastePreventedKg = Number((itemsRescued * 0.85).toFixed(1));
    return {
      activeListingsCount,
      totalReservations,
      completedCount: completedOrders.length,
      totalRevenue,
      itemsRescued,
      wastePreventedKg,
    };
  }, [myListings, businessReservations]);

  // Analytics computed series
  const analyticsData = useMemo(() => {
    const byListing = new Map<string, { title: string; count: number; revenue: number }>();
    for (const r of businessReservations) {
      if (r.status === 'cancelled') continue;
      const prev = byListing.get(r.listingId) || { title: r.listingTitle, count: 0, revenue: 0 };
      prev.count += r.quantity;
      if (r.status === 'collected') prev.revenue += r.totalPrice;
      byListing.set(r.listingId, prev);
    }
    const popular = Array.from(byListing.values()).sort((a, b) => b.count - a.count).slice(0, 5);

    const statusCounts = {
      reserved: businessReservations.filter((r) => r.status === 'reserved').length,
      ready: businessReservations.filter((r) => r.status === 'ready_for_pickup').length,
      collected: businessReservations.filter((r) => r.status === 'collected').length,
      cancelled: businessReservations.filter((r) => r.status === 'cancelled').length,
    };

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const baseDaily = days.map((day, i) => {
      const matching = businessReservations.filter((_, idx) => idx % 7 === i);
      const rescued = matching.reduce((acc, r) => acc + (r.status === 'collected' ? r.quantity : 0), 0);
      const revenue = matching.reduce((acc, r) => acc + (r.status === 'collected' ? r.totalPrice : 0), 0);
      return {
        day,
        rescued,
        revenue: Number(revenue.toFixed(2)),
        reservations: matching.length,
      };
    });

    return { popular, statusCounts, baseDaily };
  }, [businessReservations]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#112217]/10 rounded-3xl p-10 space-y-4">
          <Store className="w-10 h-10 text-[#1B7A43] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#112217]">
            REPLATE Business Partner Portal
          </h1>
          <p className="text-sm text-[#112217]/70 max-w-md mx-auto">
            Sign in with Google to register your restaurant, bakery, café, wedding caterer, or grocery store, publish surplus listings, and manage customer pickups.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="px-6 py-3 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateBusinessForm({
      name: bizName,
      description: bizDesc,
      neighborhood: bizNeighborhood,
      address: bizAddress,
    });
    if (err) {
      setRegError(err);
      return;
    }
    setRegError(null);
    setRegBusy(true);
    try {
      await registerBusiness({
        name: bizName,
        category: bizCat,
        description: bizDesc,
        neighborhood: bizNeighborhood,
        address: bizAddress,
      });
      setPage('overview');
    } catch (error) {
      setRegError(error instanceof Error ? error.message : 'Registration failed.');
    } finally {
      setRegBusy(false);
    }
  };

  const handleQuickDemoPartner = async () => {
    setRegBusy(true);
    try {
      await registerBusiness({
        name: 'Annapurna Artisan Bakery',
        category: 'Bakery',
        description: 'Warm Irani mawa cakes, crisp jeera khari, stuffed kulchas, and evening bakery boxes.',
        neighborhood: 'Bandra West, Mumbai',
        address: '14 Hill Road, Bandra West, Mumbai',
      });
      setPage('overview');
    } finally {
      setRegBusy(false);
    }
  };

  if (!activeBusiness) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-[#112217]/10 rounded-3xl p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#112217]">
                Register Your Food Business
              </h1>
              <p className="text-sm text-[#112217]/70 mt-1">
                Turn daily unsold food into revenue and new neighborhood regulars.
              </p>
            </div>
            <button
              type="button"
              disabled={regBusy}
              onClick={handleQuickDemoPartner}
              className="px-4 py-2 rounded-xl bg-[#F5B700] text-[#112217] text-xs font-bold hover:bg-[#FFD23F] transition-colors cursor-pointer"
            >
              Quick-Launch Sample Store
            </button>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
                  Business Name
                </label>
                <input
                  type="text"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="e.g. Bombay Bakehouse & Mithai"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
                  Primary Category
                </label>
                <select
                  value={bizCat}
                  onChange={(e) => setBizCat(e.target.value as FoodCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
                  Neighborhood
                </label>
                <select
                  value={bizNeighborhood}
                  onChange={(e) => setBizNeighborhood(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                >
                  {NEIGHBORHOODS.filter((n) => n !== 'All Neighborhoods').map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
                  Pickup Street Address
                </label>
                <input
                  type="text"
                  value={bizAddress}
                  onChange={(e) => setBizAddress(e.target.value)}
                  placeholder="24 Pali Hill, Bandra West, Mumbai"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
                Store Description
              </label>
              <textarea
                rows={3}
                value={bizDesc}
                onChange={(e) => setBizDesc(e.target.value)}
                placeholder="Tell customers about your kitchen, specialties, and surplus bags..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                required
              />
            </div>

            {regError && (
              <p className="text-xs text-[#C9462B] font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>{regError}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={regBusy}
              className="px-6 py-3 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] transition-colors cursor-pointer"
            >
              {regBusy ? 'Creating Partner Store...' : 'Register Partner Business'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingListing(null);
    setLstTitle('');
    setLstDesc('');
    setLstCat(activeBusiness.category);
    setLstImg(IMAGE_PRESETS[0].url);
    setLstOrigPrice('240');
    setLstDiscPrice('49');
    setLstQty('6');
    setLstMaxOrder('2');
    setLstWindow('18:00 - 20:30');
    setLstCollectionDate(getRelativeDateISO(0));
    setLstBestBeforeDate(getRelativeDateISO(1));
    setLstCollectionPlace(`Main Counter, ${activeBusiness.address}`);
    setLstInstructions('Pick up at the front counter with your REPLATE order code.');
    setLstAllergens(['Wheat', 'Dairy']);
    setLstFeatured(true);
    setLstError(null);
    setShowListingForm(true);
  };

  const openEditModal = (lst: FoodListing) => {
    setEditingListing(lst);
    setLstTitle(lst.title);
    setLstDesc(lst.description);
    setLstCat(lst.category);
    setLstImg(lst.imageUrl);
    setLstOrigPrice(String(Math.round(lst.originalPrice)));
    setLstDiscPrice(String(Math.round(lst.discountedPrice)));
    setLstQty(String(lst.quantityAvailable));
    setLstMaxOrder(String(lst.maxPerOrder));
    setLstWindow(lst.pickupWindow);
    setLstCollectionDate(lst.collectionDate || getRelativeDateISO(0));
    setLstBestBeforeDate(lst.bestBeforeDate || getRelativeDateISO(1));
    setLstCollectionPlace(lst.collectionPlace || activeBusiness.address);
    setLstInstructions(lst.pickupInstructions);
    setLstAllergens(lst.allergens);
    setLstFeatured(lst.featured);
    setLstError(null);
    setShowListingForm(true);
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    const orig = Number(lstOrigPrice);
    const disc = Number(lstDiscPrice);
    const qty = Number(lstQty);
    const maxO = Number(lstMaxOrder);

    const err = validateListingForm({
      title: lstTitle,
      description: lstDesc,
      originalPrice: orig,
      discountedPrice: disc,
      quantityAvailable: qty,
      maxPerOrder: maxO,
      pickupWindow: lstWindow,
      collectionDate: lstCollectionDate,
      bestBeforeDate: lstBestBeforeDate,
      collectionPlace: lstCollectionPlace,
      pickupInstructions: lstInstructions,
    });
    if (err) {
      setLstError(err);
      return;
    }

    setLstBusy(true);
    setLstError(null);
    try {
      if (editingListing) {
        await updateListing(editingListing.id, {
          title: lstTitle.trim(),
          description: lstDesc.trim(),
          category: lstCat,
          imageUrl: lstImg.trim(),
          originalPrice: orig,
          discountedPrice: disc,
          discountPercent: calculateDiscountPercent(orig, disc),
          quantityAvailable: qty,
          maxPerOrder: maxO,
          pickupWindow: lstWindow.trim(),
          collectionDate: lstCollectionDate.trim(),
          bestBeforeDate: lstBestBeforeDate.trim(),
          collectionPlace: lstCollectionPlace.trim(),
          pickupInstructions: lstInstructions.trim(),
          allergens: lstAllergens,
          featured: lstFeatured,
          status: qty > 0 ? 'active' : 'sold_out',
        });
      } else {
        await createListing({
          businessId: activeBusiness.id,
          title: lstTitle.trim(),
          description: lstDesc.trim(),
          category: lstCat,
          imageUrl: lstImg.trim(),
          originalPrice: orig,
          discountedPrice: disc,
          quantityAvailable: qty,
          maxPerOrder: maxO,
          pickupWindow: lstWindow.trim(),
          collectionDate: lstCollectionDate.trim(),
          bestBeforeDate: lstBestBeforeDate.trim(),
          collectionPlace: lstCollectionPlace.trim(),
          pickupInstructions: lstInstructions.trim(),
          allergens: lstAllergens,
          featured: lstFeatured,
        });
      }
      setShowListingForm(false);
    } catch (error) {
      setLstError(error instanceof Error ? error.message : 'Unable to save listing.');
    } finally {
      setLstBusy(false);
    }
  };

  const filteredReservations = businessReservations.filter((r) =>
    resFilter === 'all' ? true : r.status === resFilter
  );

  const previewDiscount = calculateDiscountPercent(Number(lstOrigPrice), Number(lstDiscPrice));

  const activeBizListingCount = listings.filter((l) => l.businessId === activeBusiness.id).length;

  const handleConfirmDeleteBusiness = async () => {
    if (!activeBusiness) return;
    setDeletingBiz(true);
    setDeleteBizError(null);
    try {
      await deleteBusiness(activeBusiness.id);
      setConfirmDeleteBiz(false);
      setSelectedBizId('');
      setPage('overview');
    } catch (err) {
      setDeleteBizError(err instanceof Error ? err.message : 'Unable to delete kitchen.');
    } finally {
      setDeletingBiz(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Contextual Top Header */}
      <div className="space-y-4 pb-6 border-b border-[#112217]/10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#112217]/65">
              <span>Business Partner</span>
              <span aria-hidden="true">·</span>
              <span>{activeBusiness.neighborhood}</span>
              {activeBusiness.verified ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1B7A43] font-semibold inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                </>
              ) : (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C9462B] font-semibold">Pending Verification</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <h1 className="font-display text-3xl font-bold text-[#112217]">
                {activeBusiness.name}
              </h1>
              {orderedBusinesses.length > 1 && (
                <select
                  aria-label="Switch active kitchen"
                  value={activeBusiness.id}
                  onChange={(e) => setSelectedBizId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white border-2 border-[#112217] text-xs font-bold text-[#112217] cursor-pointer"
                >
                  {orderedBusinesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setConfirmDeleteBiz(true);
                setDeleteBizError(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-white border-2 border-[#C9462B] text-[#C9462B] text-sm font-bold hover:bg-[#C9462B]/10 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Kitchen</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-5 py-2.5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Surplus Listing</span>
            </button>
          </div>
        </div>

        {confirmDeleteBiz && (
          <div className="rounded-2xl bg-[#C9462B]/10 border-2 border-[#C9462B] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#112217]">
                Delete &ldquo;{activeBusiness.name}&rdquo;?
              </p>
              <p className="text-xs text-[#112217]/75">
                This will permanently remove your kitchen and its {activeBizListingCount} surplus food listing{activeBizListingCount === 1 ? '' : 's'} from REPLATE.
              </p>
              {deleteBizError && (
                <p className="text-xs font-semibold text-[#C9462B]">{deleteBizError}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deletingBiz}
                onClick={() => setConfirmDeleteBiz(false)}
                className="px-3.5 py-2 rounded-xl bg-white border-2 border-[#112217] text-xs font-bold text-[#112217] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBiz}
                onClick={handleConfirmDeleteBusiness}
                className="px-4 py-2 rounded-xl bg-[#C9462B] text-white text-xs font-bold hover:bg-[#A8371F] cursor-pointer"
              >
                {deletingBiz ? 'Deleting...' : 'Confirm Delete Kitchen'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* OVERVIEW */}
      {page === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Active Listings</p>
              <p className="font-mono-num text-2xl font-bold text-[#1B7A43] mt-1">
                {metrics.activeListingsCount}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Total Reservations</p>
              <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
                {metrics.totalReservations}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Completed Orders</p>
              <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
                {metrics.completedCount}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Total Revenue</p>
              <p className="font-mono-num text-2xl font-bold text-[#1B7A43] mt-1">
                {formatINR(metrics.totalRevenue)}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Items Rescued</p>
              <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
                {metrics.itemsRescued}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Waste Prevented</p>
              <p className="font-mono-num text-2xl font-bold text-[#C9462B] mt-1">
                {metrics.wastePreventedKg} kg
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Recent Activity */}
            <div className="lg:col-span-7 bg-white border border-[#112217]/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#112217]">
                  Recent Reservations
                </h2>
                <button
                  type="button"
                  onClick={() => setPage('reservations')}
                  className="text-xs font-semibold text-[#1B7A43] hover:underline cursor-pointer"
                >
                  Manage All
                </button>
              </div>
              {businessReservations.length === 0 ? (
                <p className="text-sm text-[#112217]/65 py-6">
                  Incoming customer reservations will appear here in real time.
                </p>
              ) : (
                <div className="divide-y divide-[#112217]/8">
                  {businessReservations.slice(0, 5).map((r) => (
                    <div key={r.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-[#112217]">
                          <span className="font-mono-num text-[#1B7A43] mr-2">{r.orderCode}</span>
                          {r.quantity} × {r.listingTitle}
                        </p>
                        <p className="text-xs text-[#112217]/60">
                          {r.customerName} · {r.pickupWindow}
                        </p>
                      </div>
                      <span className="font-mono-num text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F2F7F1] text-[#112217]">
                        {r.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Business Recognition & Achievements */}
            <div className="lg:col-span-5 bg-white border border-[#112217]/10 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#112217] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#1B7A43]" />
                <span>Partner Recognition</span>
              </h2>
              <div className="space-y-3">
                {[
                  {
                    title: 'Verified Kitchen Partner',
                    done: activeBusiness.verified,
                    desc: 'Passed REPLATE food safety & pickup verification.',
                  },
                  {
                    title: 'First Surplus Drop',
                    done: myListings.length > 0,
                    desc: 'Published at least 1 surplus food listing.',
                  },
                  {
                    title: '10+ Meals Rescued',
                    done: metrics.itemsRescued + activeBusiness.totalRescued >= 10,
                    desc: 'Saved 10 or more edible portions from landfill.',
                  },
                ].map((ach) => (
                  <div
                    key={ach.title}
                    className={`p-4 rounded-xl border ${
                      ach.done
                        ? 'bg-[#16A34A]/15 border-[#1B7A43]/25'
                        : 'bg-[#F2F7F1] border-[#112217]/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#112217]">
                        {ach.title}
                      </span>
                      {ach.done && <CheckCircle2 className="w-4 h-4 text-[#1B7A43]" />}
                    </div>
                    <p className="text-xs text-[#112217]/70 mt-1">{ach.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MY LISTINGS */}
      {page === 'listings' && (
        <div className="space-y-4">
          {myListings.length === 0 ? (
            <div className="bg-white border border-[#112217]/10 rounded-3xl p-12 text-center space-y-4">
              <h2 className="font-display text-xl font-bold text-[#112217]">
                No food listings yet
              </h2>
              <p className="text-sm text-[#112217]/70">
                Create your first surplus listing with discounted pricing and pickup instructions.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="px-5 py-2.5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold cursor-pointer"
              >
                Create First Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myListings.map((lst) => (
                <div
                  key={lst.id}
                  className="bg-white border border-[#112217]/10 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-[#F2F7F1]">
                      <FoodImage
                        src={lst.imageUrl}
                        alt={lst.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#112217] text-white text-xs font-semibold">
                        {lst.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="text-xs text-[#112217]/60">
                        {lst.category} · Collect {formatShortDate(lst.collectionDate)} ({lst.pickupWindow})
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#112217]">
                        {lst.title}
                      </h3>
                      <p className="text-xs text-[#112217]/65 truncate">
                        Best before: {formatShortDate(lst.bestBeforeDate)} · {lst.collectionPlace || lst.neighborhood}
                      </p>
                      <div className="flex items-baseline gap-2 font-mono-num pt-1">
                        <span className="text-lg font-bold text-[#1B7A43]">
                          {formatINR(lst.discountedPrice)}
                        </span>
                        <span className="text-xs text-[#112217]/45 line-through">
                          {formatINR(lst.originalPrice)}
                        </span>
                        <span className="text-xs text-[#112217]/70 ml-auto">
                          Qty: {lst.quantityAvailable}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-[#112217]/8 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(lst)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#112217]/15 font-semibold hover:border-[#1B7A43] flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateListing(lst.id, {
                            status: lst.status === 'paused' ? (lst.quantityAvailable > 0 ? 'active' : 'sold_out') : 'paused',
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-[#112217]/15 font-semibold hover:border-[#1B7A43] flex items-center gap-1 cursor-pointer"
                      >
                        {lst.status === 'paused' ? (
                          <>
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </>
                        )}
                      </button>
                      {lst.status === 'active' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateListing(lst.id, { status: 'sold_out', quantityAvailable: 0 })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#112217]/15 font-semibold hover:border-[#C9462B] cursor-pointer"
                        >
                          Sold Out
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteListing(lst.id)}
                      aria-label={`Delete ${lst.title}`}
                      className="p-1.5 rounded-lg text-[#C9462B] hover:bg-[#C9462B]/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* RESERVATIONS MANAGEMENT */}
      {page === 'reservations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#112217]">
              Incoming Reservations
            </h2>
            <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#112217]/10 rounded-xl">
              {(['all', 'reserved', 'ready_for_pickup', 'collected', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setResFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      resFilter === st
                        ? 'bg-[#1B7A43] text-white'
                        : 'text-[#112217]/70 hover:text-[#112217]'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </button>
                )
              )}
            </div>
          </div>

          {filteredReservations.length === 0 ? (
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-10 text-center text-sm text-[#112217]/65">
              No reservations match this status filter.
            </div>
          ) : (
            <div className="bg-white border border-[#112217]/10 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#112217]/10 text-xs text-[#112217]/60">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Order ID</th>
                    <th className="py-3.5 px-4 font-semibold">Food Item</th>
                    <th className="py-3.5 px-4 font-semibold">Customer</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Qty</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Total</th>
                    <th className="py-3.5 px-4 font-semibold">Pickup Window</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#112217]/8">
                  {filteredReservations.map((r: Reservation) => (
                    <tr key={r.id} className="hover:bg-[#F2F7F1]/50">
                      <td className="py-3.5 px-4 font-mono-num font-bold text-[#1B7A43]">
                        {r.orderCode}
                      </td>
                      <td className="py-3.5 px-4 font-medium">{r.listingTitle}</td>
                      <td className="py-3.5 px-4 text-[#112217]/75">{r.customerName}</td>
                      <td className="py-3.5 px-4 font-mono-num text-right">{r.quantity}</td>
                      <td className="py-3.5 px-4 font-mono-num text-right font-semibold">
                        {formatINR(r.totalPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#112217]/70">
                        <div>{formatShortDate(r.collectionDate)} · {r.pickupWindow}</div>
                        <div className="text-[#112217]/55 truncate max-w-[200px]">
                          {r.collectionPlace || r.businessName}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-xs font-semibold capitalize">
                          {r.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        {r.status === 'reserved' && (
                          <button
                            type="button"
                            onClick={() => updateReservationStatus(r, 'ready_for_pickup')}
                            className="px-2.5 py-1 rounded-lg bg-[#F5B700] text-[#112217] text-xs font-semibold cursor-pointer"
                          >
                            Ready
                          </button>
                        )}
                        {(r.status === 'reserved' || r.status === 'ready_for_pickup') && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateReservationStatus(r, 'collected')}
                              className="px-2.5 py-1 rounded-lg bg-[#1B7A43] text-white text-xs font-semibold cursor-pointer"
                            >
                              Collected
                            </button>
                            <button
                              type="button"
                              onClick={() => updateReservationStatus(r, 'cancelled')}
                              className="px-2.5 py-1 rounded-lg border border-[#C9462B]/40 text-[#C9462B] text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ANALYTICS */}
      {page === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Items Rescued & Waste Prevented Chart */}
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#112217]">
                  Items Rescued & Reservations Over Time
                </h2>
                <p className="text-xs text-[#112217]/60">
                  Calculated from your live order records ({metrics.itemsRescued} portions · {metrics.wastePreventedKg} kg saved)
                </p>
              </div>
              <div className="h-52 flex items-end justify-between gap-3 pt-4 border-t border-[#112217]/8">
                {analyticsData.baseDaily.map((d) => {
                  const maxVal = Math.max(
                    1,
                    ...analyticsData.baseDaily.map((x) => Math.max(x.rescued, x.reservations))
                  );
                  const resH = Math.round((d.reservations / maxVal) * 140);
                  const colH = Math.round((d.rescued / maxVal) * 140);
                  return (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex items-end justify-center gap-1 h-36">
                        <div
                          title={`${d.day}: ${d.reservations} reservations`}
                          className="w-3.5 rounded-t-md bg-[#F5B700] transition-all"
                          style={{ height: `${Math.max(6, resH)}px` }}
                        />
                        <div
                          title={`${d.day}: ${d.rescued} rescued`}
                          className="w-3.5 rounded-t-md bg-[#1B7A43] transition-all"
                          style={{ height: `${Math.max(6, colH)}px` }}
                        />
                      </div>
                      <span className="text-xs font-mono-num text-[#112217]/65">{d.day}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-4 text-xs text-[#112217]/70">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#F5B700] inline-block" /> Reservations
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#1B7A43] inline-block" /> Rescued Items
                </span>
              </div>
            </div>

            {/* Revenue & Most Popular Listings */}
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#112217]">
                  Most Popular Surplus Listings
                </h2>
                <p className="text-xs text-[#112217]/60">
                  Total collected revenue: {formatINR(metrics.totalRevenue)}
                </p>
              </div>
              {analyticsData.popular.length === 0 ? (
                <p className="text-sm text-[#112217]/60 py-10 text-center">
                  Listing popularity metrics will populate as customers reserve your items.
                </p>
              ) : (
                <div className="space-y-3 pt-2">
                  {analyticsData.popular.map((item) => {
                    const maxC = Math.max(1, ...analyticsData.popular.map((p) => p.count));
                    const w = Math.round((item.count / maxC) * 100);
                    return (
                      <div key={item.title} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-[#112217] truncate pr-3">
                            {item.title}
                          </span>
                          <span className="font-mono-num text-[#1B7A43] font-semibold shrink-0">
                            {item.count} orders · {formatINR(item.revenue)}
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-[#F2F7F1] overflow-hidden">
                          <div
                            className="h-full bg-[#16A34A] rounded-full"
                            style={{ width: `${w}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Order Lifecycle Breakdown */}
          <div className="bg-white border border-[#112217]/10 rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-[#112217]/60">Reserved</p>
              <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
                {analyticsData.statusCounts.reserved}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#112217]/60">Ready for Pickup</p>
              <p className="font-mono-num text-2xl font-bold text-[#1B7A43] mt-1">
                {analyticsData.statusCounts.ready}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#112217]/60">Collected</p>
              <p className="font-mono-num text-2xl font-bold text-[#1B7A43] mt-1">
                {analyticsData.statusCounts.collected}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#112217]/60">Cancelled</p>
              <p className="font-mono-num text-2xl font-bold text-[#C9462B] mt-1">
                {analyticsData.statusCounts.cancelled}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* BUSINESS PROFILE */}
      {page === 'business-profile' && (
        <div className="max-w-2xl space-y-6">
          <div className="bg-white border border-[#112217]/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#112217]">
                Storefront Settings
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateBusiness(activeBusiness.id, {
                    status: activeBusiness.status === 'active' ? 'paused' : 'active',
                  })
                }
                className="px-3.5 py-1.5 rounded-xl border border-[#112217]/15 text-xs font-semibold cursor-pointer"
              >
                {activeBusiness.status === 'active' ? 'Pause Storefront' : 'Activate Storefront'}
              </button>
            </div>

            <form
              key={activeBusiness.id}
              onSubmit={async (e) => {
                e.preventDefault();
                await updateBusiness(activeBusiness.id, {
                  name: profName || activeBusiness.name,
                  description: profDesc || activeBusiness.description,
                  address: profAddress || activeBusiness.address,
                  neighborhood: profNeighborhood || activeBusiness.neighborhood,
                  category: profCat || activeBusiness.category,
                });
                setProfSaved(true);
                setTimeout(() => setProfSaved(false), 2500);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Category
                  </label>
                  <select
                    value={profCat}
                    onChange={(e) => setProfCat(e.target.value as FoodCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Neighborhood
                  </label>
                  <select
                    value={profNeighborhood}
                    onChange={(e) => setProfNeighborhood(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  >
                    {NEIGHBORHOODS.filter((n) => n !== 'All Neighborhoods').map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={profAddress}
                    onChange={(e) => setProfAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={profDesc}
                  onChange={(e) => setProfDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#1B7A43] font-medium">
                  {profSaved ? 'Business profile saved.' : ''}
                </span>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] cursor-pointer"
                >
                  Save Storefront
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white border-2 border-[#C9462B] rounded-2xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#112217]">
                  Remove Kitchen
                </h3>
                <p className="text-xs text-[#112217]/70 mt-0.5">
                  Permanently delete &ldquo;{activeBusiness.name}&rdquo; and all of its surplus food listings.
                </p>
              </div>
              {!confirmDeleteBiz && (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteBiz(true);
                    setDeleteBizError(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#C9462B] text-white text-xs font-bold hover:bg-[#A8371F] flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Kitchen</span>
                </button>
              )}
            </div>
            {confirmDeleteBiz && (
              <div className="pt-3 border-t border-[#C9462B]/25 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#C9462B]">
                  Are you sure? This action cannot be undone.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={deletingBiz}
                    onClick={() => setConfirmDeleteBiz(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-[#112217]/20 text-xs font-semibold text-[#112217] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deletingBiz}
                    onClick={handleConfirmDeleteBusiness}
                    className="px-4 py-1.5 rounded-xl bg-[#C9462B] text-white text-xs font-bold hover:bg-[#A8371F] cursor-pointer"
                  >
                    {deletingBiz ? 'Deleting...' : 'Yes, Delete Kitchen'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE / EDIT LISTING MODAL */}
      {showListingForm && (
        <div className="fixed inset-0 z-50 bg-[#112217]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#112217]/10">
              <h2 className="font-display text-xl font-bold text-[#112217]">
                {editingListing ? 'Edit Surplus Listing' : 'Create Surplus Listing'}
              </h2>
              <button
                type="button"
                onClick={() => setShowListingForm(false)}
                className="p-1.5 rounded-xl hover:bg-[#112217]/8 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveListing} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Food Item Name
                  </label>
                  <input
                    type="text"
                    value={lstTitle}
                    onChange={(e) => setLstTitle(e.target.value)}
                    placeholder="e.g. Irani Mawa Cake & Samosa Box"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Category
                  </label>
                  <select
                    value={lstCat}
                    onChange={(e) => setLstCat(e.target.value as FoodCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={lstDesc}
                  onChange={(e) => setLstDesc(e.target.value)}
                  placeholder="What is included in this surplus bundle?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
                  Food Photography Preset
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setLstImg(preset.url)}
                      className={`rounded-xl overflow-hidden border-2 aspect-[4/3] cursor-pointer ${
                        lstImg === preset.url ? 'border-[#1B7A43]' : 'border-transparent'
                      }`}
                    >
                      <FoodImage
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Original (₹)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="10"
                    value={lstOrigPrice}
                    onChange={(e) => setLstOrigPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm font-mono-num"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Discounted (₹)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="5"
                    value={lstDiscPrice}
                    onChange={(e) => setLstDiscPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm font-mono-num"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Qty Available
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="500"
                    value={lstQty}
                    onChange={(e) => setLstQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm font-mono-num"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Max / Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={lstMaxOrder}
                    onChange={(e) => setLstMaxOrder(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm font-mono-num"
                    required
                  />
                </div>
              </div>

              <div className="text-xs font-medium text-[#1B7A43]">
                Calculated discount: <span className="font-mono-num font-bold">-{previewDiscount}%</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Date of Collection
                  </label>
                  <input
                    type="date"
                    value={lstCollectionDate}
                    onChange={(e) => setLstCollectionDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm font-mono-num"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Pickup Time Window
                  </label>
                  <input
                    type="text"
                    value={lstWindow}
                    onChange={(e) => setLstWindow(e.target.value)}
                    placeholder="e.g. 18:00 - 20:30"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Best Before Date
                  </label>
                  <input
                    type="date"
                    value={lstBestBeforeDate}
                    onChange={(e) => setLstBestBeforeDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm font-mono-num"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Collection Place
                  </label>
                  <input
                    type="text"
                    value={lstCollectionPlace}
                    onChange={(e) => setLstCollectionPlace(e.target.value)}
                    placeholder="e.g. Main Counter, 14 Hill Road, Bandra West"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#112217]/75 block mb-1">
                    Pickup Instructions
                  </label>
                  <input
                    type="text"
                    value={lstInstructions}
                    onChange={(e) => setLstInstructions(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
                  Allergens
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALLERGEN_OPTIONS.map((alg) => {
                    const selected = lstAllergens.includes(alg);
                    return (
                      <button
                        key={alg}
                        type="button"
                        onClick={() =>
                          setLstAllergens((prev) =>
                            selected ? prev.filter((x) => x !== alg) : [...prev, alg]
                          )
                        }
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                          selected
                            ? 'bg-[#1B7A43] border-[#1B7A43] text-white'
                            : 'bg-[#F2F7F1] border-[#112217]/12 text-[#112217]'
                        }`}
                      >
                        {alg}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#112217] cursor-pointer">
                <input
                  type="checkbox"
                  checked={lstFeatured}
                  onChange={(e) => setLstFeatured(e.target.checked)}
                  className="accent-[#1B7A43]"
                />
                <span>Highlight on Featured Marketplace</span>
              </label>

              {lstError && (
                <p className="text-xs text-[#C9462B] font-medium flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>{lstError}</span>
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowListingForm(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#112217]/15 text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={lstBusy}
                  className="px-6 py-2.5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] cursor-pointer"
                >
                  {lstBusy ? 'Saving...' : editingListing ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
