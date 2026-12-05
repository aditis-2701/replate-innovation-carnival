import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import { getLevelInfo } from '../data/seedData';
import { formatINR } from '../lib/currency';
import { formatShortDate } from '../lib/dates';
import { FoodListing, PaymentMethod, Reservation } from '../types/replate';
import { playFanfare, playPop } from '../lib/gameAudio';
import { FoodImage } from './FoodImage';
import { CelebrationBurst } from './GamificationWidgets';

interface ListingDetailModalProps {
  listing: FoodListing;
  initialStep?: 'details' | 'checkout';
  onClose: () => void;
  onViewOrders: () => void;
}

export function ListingDetailModal({
  listing,
  initialStep = 'details',
  onClose,
  onViewOrders,
}: ListingDetailModalProps) {
  const {
    user,
    userProfile,
    businesses,
    computedStats,
    soundMuted,
    signInWithGoogle,
    toggleSavedBusiness,
    reserveListing,
    submitReport,
  } = useReplate();

  const [step, setStep] = useState<'details' | 'checkout' | 'confirmed'>(initialStep);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_at_pickup');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Reservation | null>(null);

  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate listing details');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  const business = businesses.find((b) => b.id === listing.businessId);
  const isSaved = userProfile?.savedBusinessIds?.includes(listing.businessId) || false;
  const maxAllowed = Math.max(1, Math.min(listing.quantityAvailable, listing.maxPerOrder));
  const isSoldOut = listing.status === 'sold_out' || listing.quantityAvailable <= 0;

  const subtotal = Number((listing.discountedPrice * quantity).toFixed(2));
  const totalSavings = Number(((listing.originalPrice - listing.discountedPrice) * quantity).toFixed(2));
  const estimatedPoints = Math.min(9500, Math.max(25, Math.round(subtotal / 2)) + quantity * 25);

  const projectedPoints = computedStats.lifetimePoints + (confirmedOrder?.pointsAwarded || estimatedPoints);
  const projectedLevel = getLevelInfo(projectedPoints);

  const handleConfirmReservation = async () => {
    setErrorMsg(null);
    if (!user) {
      try {
        await signInWithGoogle();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Sign-in cancelled.');
      }
      return;
    }

    setSubmitting(true);
    try {
      const order = await reserveListing(listing, quantity, paymentMethod);
      setConfirmedOrder(order);
      setStep('confirmed');
      playFanfare(soundMuted);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (reportDetails.trim().length < 5) {
      setErrorMsg('Please share at least a brief note (5+ characters) for our moderation team.');
      return;
    }
    setErrorMsg(null);
    await submitReport('listing', listing.id, listing.title, reportReason, reportDetails);
    setReportSuccess(true);
    setShowReport(false);
    setReportDetails('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#112217]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={listing.title}
    >
      <CelebrationBurst active={step === 'confirmed'} />

      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden game-card-lg my-auto max-h-[92vh] flex flex-col">
        {/* Top bar */}
        <div className="px-6 py-4 border-b-2 border-[#112217] bg-[#F2F7F1] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#112217]/75">
            <span className="font-extrabold text-[#1B7A43]">{listing.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold">{listing.businessName}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close listing modal"
            className="p-1.5 rounded-xl bg-white border-2 border-[#112217] text-[#112217] hover:bg-[#E1EFE0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-4 text-center max-w-lg mx-auto space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-[#F5B700] text-[#112217] border-2 border-[#112217] shadow-[3px_3px_0_#112217] flex items-center justify-center mx-auto -rotate-3">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#C9462B] text-white border-2 border-[#112217] text-xs font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>BOOM! RESCUE LOCKED IN!</span>
                </span>
                <h2 className="font-display text-3xl font-extrabold text-[#112217] mt-2">
                  Your Dabba Is Saved!
                </h2>
                <p className="text-sm text-[#112217]/75 mt-1">
                  Flash your secret code at {confirmedOrder.businessName} during the pickup window.
                </p>
              </div>

              {/* XP & Rank Preview Bar */}
              <div className="bg-[#112217] text-white rounded-2xl p-4 text-left space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#FFD23F]">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>
                      Rank Preview: Level {projectedLevel.current.level} · {projectedLevel.current.name}
                    </span>
                  </span>
                  <span className="font-mono-num font-bold text-[#16A34A]">
                    +{confirmedOrder.pointsAwarded} XP on pickup
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <motion.div
                    initial={{ width: `${getLevelInfo(computedStats.lifetimePoints).progressPercent}%` }}
                    animate={{ width: `${Math.max(8, projectedLevel.progressPercent)}%` }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[#16A34A] to-[#F5B700]"
                  />
                </div>
                <p className="text-[11px] text-white/75 font-mono-num">
                  {projectedLevel.next
                    ? `${Math.max(0, projectedLevel.next.minPoints - projectedPoints)} pts away from ${projectedLevel.next.name}`
                    : 'Annapurna Legend tier reached!'}
                </p>
              </div>

              <div className="bg-[#F2F7F1] border border-[#112217]/12 rounded-2xl p-6 text-left space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-[#112217]/10">
                  <div>
                    <span className="text-xs text-[#112217]/60 block">Reservation Code</span>
                    <span className="font-mono-num text-2xl font-bold text-[#1B7A43]">
                      {confirmedOrder.orderCode}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[#112217]/60 block">Pending Reward</span>
                    <span className="font-mono-num text-base font-bold text-[#112217]">
                      +{confirmedOrder.pointsAwarded} pts
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-[#112217]/55 block">Item</span>
                    <span className="font-semibold text-[#112217]">
                      {confirmedOrder.quantity} × {confirmedOrder.listingTitle}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#112217]/55 block">Total Due</span>
                    <span className="font-mono-num font-semibold text-[#112217]">
                      {formatINR(confirmedOrder.totalPrice)} ({confirmedOrder.paymentMethod === 'pay_at_pickup' ? 'Pay at pickup' : confirmedOrder.paymentMethod === 'upi' ? 'UPI' : 'Card'})
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#112217]/55 block">Date & Time of Collection</span>
                    <span className="font-medium text-[#112217]">
                      {formatShortDate(confirmedOrder.collectionDate)} · {confirmedOrder.pickupWindow}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#112217]/55 block">Best Before Date</span>
                    <span className="font-medium text-[#112217]">
                      {formatShortDate(confirmedOrder.bestBeforeDate)}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-[#112217]/55 block">Collection Place</span>
                    <span className="font-medium text-[#112217]">
                      {confirmedOrder.collectionPlace || business?.address || listing.neighborhood}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#112217]/10 text-xs text-[#112217]/75">
                  <strong className="text-[#112217]">Pickup instructions:</strong>{' '}
                  {confirmedOrder.pickupInstructions}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewOrders();
                  }}
                  className="px-6 py-3 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] transition-colors cursor-pointer"
                >
                  View My Orders
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl border border-[#112217]/15 text-[#112217] text-sm font-semibold hover:bg-[#112217]/5 transition-colors cursor-pointer"
                >
                  Keep Exploring
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Left Column: Food Photo & Business Info */}
              <div className="space-y-4">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F2F7F1]">
                  <FoodImage
                    src={listing.imageUrl}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#C9462B] text-white text-xs font-semibold font-mono-num">
                    Save {listing.discountPercent}%
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F2F7F1] border border-[#112217]/10 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-display font-semibold text-[#112217]">
                          {listing.businessName}
                        </h4>
                        {business?.verified && (
                          <ShieldCheck
                            className="w-4 h-4 text-[#1B7A43]"
                            aria-label="Verified partner"
                          />
                        )}
                      </div>
                      <p className="text-xs text-[#112217]/65 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{business?.address || listing.neighborhood}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        if (!user) {
                          await signInWithGoogle();
                          return;
                        }
                        await toggleSavedBusiness(listing.businessId);
                      }}
                      className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#1B7A43] border-[#1B7A43] text-white'
                          : 'bg-white border-[#112217]/15 text-[#112217] hover:border-[#1B7A43]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  {business && (
                    <p className="text-xs text-[#112217]/75 leading-relaxed">
                      {business.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column: Contiguous Purchase / Details Module */}
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#112217] leading-tight">
                    {listing.title}
                  </h2>
                  <p className="text-sm text-[#112217]/75 mt-2 leading-relaxed">
                    {listing.description}
                  </p>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-3xl font-bold text-[#1B7A43]">
                    {formatINR(listing.discountedPrice)}
                  </span>
                  <span className="font-mono-num text-base text-[#112217]/45 line-through">
                    {formatINR(listing.originalPrice)}
                  </span>
                  <span className="text-xs font-medium text-[#112217]/65">
                    {listing.quantityAvailable} available (max {listing.maxPerOrder}/order)
                  </span>
                </div>

                <div className="space-y-2.5 text-sm border-y border-[#112217]/10 py-4">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-[#1B7A43] mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-[#112217] block">
                        Date of Collection: {formatShortDate(listing.collectionDate)} ({listing.pickupWindow})
                      </span>
                      <span className="text-xs text-[#112217]/70">
                        {listing.pickupInstructions}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#C9462B] shrink-0" />
                    <span className="font-semibold text-[#112217]">
                      Best Before Date: {formatShortDate(listing.bestBeforeDate)}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#1B7A43] mt-0.5 shrink-0" />
                    <span className="text-[#112217]/85">
                      <strong className="text-[#112217]">Collection Place:</strong>{' '}
                      {listing.collectionPlace || business?.address || listing.neighborhood}
                    </span>
                  </div>
                  <div className="text-xs text-[#112217]/75 pt-1">
                    <strong className="text-[#112217]">Allergens & Dietary Info:</strong>{' '}
                    {listing.allergens.length > 0
                      ? listing.allergens.join(', ')
                      : 'None listed — check with partner at pickup'}
                  </div>
                </div>

                {step === 'details' ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => {
                        playPop(soundMuted);
                        setStep('checkout');
                      }}
                      className={`w-full py-3.5 px-5 rounded-xl text-sm font-extrabold cursor-pointer ${
                        isSoldOut
                          ? 'bg-[#112217]/10 border-2 border-[#112217]/20 text-[#112217]/45 cursor-not-allowed'
                          : 'bg-[#F5B700] text-[#112217] game-btn'
                      }`}
                    >
                      {isSoldOut ? 'Gone Today' : 'Lock My Dabba!'}
                    </button>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-medium text-[#1B7A43]">
                        Earn +{estimatedPoints} XP upon pickup
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowReport((prev) => !prev)}
                        className="text-xs text-[#112217]/60 hover:text-[#C9462B] flex items-center gap-1 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>Report listing</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#F2F7F1] border border-[#112217]/12 rounded-2xl p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#112217]">Quantity</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 rounded-lg bg-white border border-[#112217]/15 flex items-center justify-center hover:border-[#1B7A43] cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-mono-num text-base font-bold w-6 text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(maxAllowed, q + 1))}
                          aria-label="Increase quantity"
                          className="w-8 h-8 rounded-lg bg-white border border-[#112217]/15 flex items-center justify-center hover:border-[#1B7A43] cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-semibold text-[#112217]/75 block mb-2">
                        Payment Option
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'pay_at_pickup', label: 'Pay at Pickup' },
                            { id: 'upi', label: 'UPI / GPay' },
                            { id: 'card_saved', label: 'Saved Card' },
                          ] as { id: PaymentMethod; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              paymentMethod === opt.id
                                ? 'bg-[#1B7A43] text-white border-[#1B7A43]'
                                : 'bg-white text-[#112217] border-[#112217]/15 hover:border-[#1B7A43]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#112217]/10 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#112217]/70">You save</span>
                        <span className="font-mono-num font-semibold text-[#1B7A43]">
                          -{formatINR(totalSavings)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#112217]/70">Rescue reward</span>
                        <span className="font-mono-num font-semibold text-[#F5B700]">
                          +{estimatedPoints} XP
                        </span>
                      </div>
                      <div className="flex justify-between text-base font-bold pt-1">
                        <span>Total</span>
                        <span className="font-mono-num text-[#1B7A43]">
                          {formatINR(subtotal)}
                        </span>
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="p-3 rounded-xl bg-[#C9462B]/12 border border-[#C9462B]/30 text-xs text-[#112217] flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-[#C9462B] shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setStep('details')}
                        className="px-4 py-3 rounded-xl border border-[#112217]/15 bg-white text-sm font-semibold text-[#112217] hover:bg-[#112217]/5 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={submitting || isSoldOut}
                        onClick={handleConfirmReservation}
                        className="flex-1 py-3 px-5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {!user
                          ? 'Sign In & Save Plate'
                          : submitting
                            ? 'Locking it in...'
                            : 'Confirm Reservation'}
                      </button>
                    </div>
                  </div>
                )}

                {reportSuccess && (
                  <p className="text-xs text-[#1B7A43] font-medium">
                    Report submitted. Our moderation team will review it shortly.
                  </p>
                )}

                {showReport && (
                  <form
                    onSubmit={handleReportSubmit}
                    className="p-4 rounded-2xl bg-[#F2F7F1] border border-[#112217]/12 space-y-3"
                  >
                    <h4 className="text-xs font-semibold text-[#112217]">
                      Report Listing Issue
                    </h4>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#112217]/15 bg-white text-xs"
                    >
                      <option>Inaccurate listing details</option>
                      <option>Missing allergen information</option>
                      <option>Store closed during pickup window</option>
                      <option>Food quality concern</option>
                    </select>
                    <textarea
                      rows={2}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Describe the issue..."
                      className="w-full px-3 py-2 rounded-xl border border-[#112217]/15 bg-white text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowReport(false)}
                        className="px-3 py-1.5 text-xs font-medium text-[#112217]/70"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#C9462B] text-white text-xs font-semibold cursor-pointer"
                      >
                        Submit Report
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
