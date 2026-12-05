import { useState } from 'react';
import {
  Award,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Gift,
  MapPin,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Store,
  Trophy,
} from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import {
  ACHIEVEMENT_BADGES,
  NEIGHBORHOODS,
  REWARDS_CATALOG,
  WEEKLY_CHALLENGES,
  getLevelInfo,
} from '../data/seedData';
import { Reservation } from '../types/replate';
import { formatINR } from '../lib/currency';
import { formatShortDate } from '../lib/dates';
import { FoodImage } from './FoodImage';
import {
  CelebrationBurst,
  DailyStreakCard,
  MysteryDabbaGame,
  ThaliBonusWheel,
} from './GamificationWidgets';
import { playCoinChime, playFanfare } from '../lib/gameAudio';

export function OrdersView({ onBrowseMarketplace }: { onBrowseMarketplace: () => void }) {
  const {
    user,
    customerReservations,
    compostOrders,
    signInWithGoogle,
    cancelReservation,
    submitReport,
  } = useReplate();

  const [tab, setTab] = useState<'active' | 'completed' | 'cancelled' | 'all'>('active');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reportingOrder, setReportingOrder] = useState<Reservation | null>(null);
  const [reportText, setReportText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#112217]/12 rounded-3xl p-10 space-y-4">
          <ShoppingBag className="w-10 h-10 text-[#1B7A43] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#112217]">
            Sign in to check your pickups
          </h1>
          <p className="text-sm text-[#112217]/70 max-w-md mx-auto">
            Grab your 4-digit pickup codes, check collection timings, and track every plate you’ve saved.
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

  const filtered = customerReservations.filter((r) => {
    if (tab === 'active') return r.status === 'reserved' || r.status === 'ready_for_pickup';
    if (tab === 'completed') return r.status === 'collected';
    if (tab === 'cancelled') return r.status === 'cancelled';
    return true;
  });

  const statusLabel: Record<Reservation['status'], string> = {
    reserved: 'Reserved',
    ready_for_pickup: 'Ready for Pickup',
    collected: 'Collected',
    cancelled: 'Cancelled',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#112217]">My Orders</h1>
          <p className="text-sm text-[#112217]/70 mt-1">
            Your pickup codes, collection spots, and saved plates all in one place.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-[#112217]/12 rounded-xl">
          {(
            [
              { id: 'active', label: 'Active' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Cancelled' },
              { id: 'all', label: 'All' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#1B7A43] text-white'
                  : 'text-[#112217]/70 hover:text-[#112217]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-[#16A34A]/15 border border-[#1B7A43]/25 text-xs font-medium text-[#112217]">
          {feedback}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white game-card-lg rounded-3xl p-12 text-center space-y-4">
          <h3 className="font-display text-2xl font-extrabold text-[#112217]">
            No {tab === 'all' ? '' : tab} pickups yet
          </h3>
          <p className="text-sm text-[#112217]/75">
            Hunt down hot samosas, shaadi feasts, and mithai drops nearby to claim your first rescue box!
          </p>
          <button
            type="button"
            onClick={onBrowseMarketplace}
            className="px-5 py-2.5 rounded-xl bg-[#F5B700] text-[#112217] text-sm font-extrabold game-btn cursor-pointer"
          >
            Browse Today’s Drops
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="bg-white game-card rounded-2xl p-5 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between"
            >
              <div className="flex items-start gap-4">
                <div className="w-24 h-20 rounded-xl overflow-hidden bg-[#F2F7F1] shrink-0">
                  <FoodImage
                    src={order.listingImage}
                    alt={order.listingTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#112217]/65">
                    <span className="font-mono-num font-bold text-[#1B7A43]">
                      {order.orderCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#112217]">
                      {statusLabel[order.status]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{order.businessName}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#112217]">
                    {order.quantity} × {order.listingTitle}
                  </h3>
                  <div className="space-y-1 text-xs text-[#112217]/70 pt-0.5">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#1B7A43] shrink-0" />
                      <span>
                        Collection: <strong className="text-[#112217]">{formatShortDate(order.collectionDate)}</strong> · {order.pickupWindow}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#C9462B] shrink-0" />
                      <span>
                        Best before: <strong className="text-[#112217]">{formatShortDate(order.bestBeforeDate)}</strong>
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1B7A43] shrink-0" />
                      <span>
                        {order.collectionPlace || order.businessName} — {order.pickupInstructions}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#112217]/10">
                <div className="text-left md:text-right">
                  <p className="font-mono-num text-lg font-bold text-[#112217]">
                    {formatINR(order.totalPrice)}
                  </p>
                  <p className="text-xs text-[#1B7A43] font-mono-num">
                    {order.status === 'collected'
                      ? `+${order.pointsAwarded} XP earned`
                      : order.status === 'cancelled'
                        ? 'Order cancelled'
                        : `+${order.pointsAwarded} XP on pickup`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {order.status === 'reserved' && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={async () => {
                        setBusyId(order.id);
                        try {
                          await cancelReservation(order);
                          setFeedback(`Reservation ${order.orderCode} cancelled and portions restored.`);
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#112217]/15 text-xs font-semibold text-[#112217] hover:border-[#C9462B] hover:text-[#C9462B] transition-colors cursor-pointer"
                    >
                      {busyId === order.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setReportingOrder(order)}
                    aria-label="Report order issue"
                    className="p-2 rounded-xl border border-[#112217]/12 text-[#112217]/60 hover:text-[#C9462B] transition-colors cursor-pointer"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {compostOrders.length > 0 && (
        <div className="space-y-3 pt-4 border-t-2 border-dashed border-[#112217]/15">
          <h2 className="font-display text-xl font-extrabold text-[#112217]">
            Black Gold Compost Orders
          </h2>
          <div className="space-y-3">
            {compostOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-[#E1EFE0] game-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono-num font-extrabold text-[#1B7A43]">{ord.orderCode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold capitalize text-[#112217]">{ord.fulfillment}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#112217]/75">{ord.scrapsDivertedKg} kg scraps composted</span>
                  </div>
                  <p className="font-display text-base font-extrabold text-[#112217]">
                    {ord.items.map((i) => `${i.qty} × ${i.name}`).join(', ')}
                  </p>
                  <p className="text-xs text-[#112217]/70">{ord.address}</p>
                </div>
                <div className="text-right font-mono-num">
                  <p className="text-lg font-extrabold text-[#112217]">{formatINR(ord.total)}</p>
                  <p className="text-xs font-bold text-[#1B7A43]">+30 Eco XP earned</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {reportingOrder && (
        <div className="fixed inset-0 z-50 bg-[#112217]/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#112217]">
              Report issue with {reportingOrder.orderCode}
            </h3>
            <textarea
              rows={3}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Explain what happened during pickup..."
              className="w-full px-3 py-2 rounded-xl border border-[#112217]/15 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setReportingOrder(null);
                  setReportText('');
                }}
                className="px-4 py-2 text-xs font-semibold text-[#112217]/70"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (reportText.trim().length < 5) return;
                  await submitReport(
                    'order',
                    reportingOrder.id,
                    `${reportingOrder.orderCode} · ${reportingOrder.listingTitle}`,
                    'Order pickup issue',
                    reportText
                  );
                  setReportingOrder(null);
                  setReportText('');
                  setFeedback('Order complaint submitted to REPLATE support.');
                }}
                className="px-4 py-2 rounded-xl bg-[#C9462B] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Complaint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function RewardsView() {
  const {
    user,
    userProfile,
    computedStats,
    leaderboard,
    redemptions,
    claimedChallengeIds,
    bonusVouchers,
    soundMuted,
    signInWithGoogle,
    redeemReward,
    markVoucherUsed,
    claimChallengeReward,
    markBonusVoucherUsed,
    resetArcade,
    resetDemoEverything,
  } = useReplate();

  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [burst, setBurst] = useState(false);

  const levelInfo = getLevelInfo(computedStats.lifetimePoints);

  const triggerCelebration = (msg: string) => {
    setNotice(msg);
    setBurst(true);
    playFanfare(soundMuted);
    setTimeout(() => setBurst(false), 1250);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <CelebrationBurst active={burst} />

      {/* Level & Points Hero */}
      <div className="bg-[#1B7A43] text-white game-card-lg rounded-3xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#F5B700] text-[#112217] border-2 border-[#112217] text-xs font-extrabold shadow-[2px_2px_0_#112217]">
            <Trophy className="w-4 h-4" />
            <span>LVL {levelInfo.current.level} · {levelInfo.current.name}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
            {`${computedStats.pointsBalance.toLocaleString()} XP in Your Stash!`}
          </h1>
          <p className="text-sm text-white/85 max-w-xl">
            Punch your Chai-Adda stamp card, pop a steaming mystery dabba, spin the Lucky Thali Wheel, and cash in XP for real chai & snacks.
          </p>

          <div className="space-y-2 max-w-lg pt-2">
            <div className="flex justify-between text-xs text-white/90 font-mono-num font-bold">
              <span>Total XP: {computedStats.lifetimePoints}</span>
              <span>
                {levelInfo.next
                  ? `${levelInfo.next.minPoints - computedStats.lifetimePoints} XP to ${levelInfo.next.name}`
                  : 'Annapurna Legend Reached!'}
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-[#112217]/40 border-2 border-[#112217] overflow-hidden p-0.5">
              <div
                className="h-full bg-[#F5B700] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(6, levelInfo.progressPercent)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#112217]/35 border-2 border-white/25 rounded-2xl p-4">
              <p className="text-xs font-bold text-white/80">Rescued</p>
              <p className="font-mono-num text-2xl font-extrabold text-white mt-1">
                {computedStats.totalRescued}
              </p>
            </div>
            <div className="bg-[#112217]/35 border-2 border-white/25 rounded-2xl p-4">
              <p className="text-xs font-bold text-white/80">CO2 Saved</p>
              <p className="font-mono-num text-2xl font-extrabold text-[#FFD23F] mt-1">
                {computedStats.co2SavedKg}kg
              </p>
            </div>
            <div className="bg-[#112217]/35 border-2 border-white/25 rounded-2xl p-4">
              <p className="text-xs font-bold text-white/80">Badges</p>
              <p className="font-mono-num text-2xl font-extrabold text-[#FFD23F] mt-1">
                {computedStats.unlockedBadgeIds.length}/{ACHIEVEMENT_BADGES.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={() => {
                resetArcade();
                setNotice('Arcade reset! Streaks, Lucky Thali Wheel & Mystery Dabba are fresh and ready.');
              }}
              className="px-3.5 py-2 rounded-xl bg-white text-[#112217] text-xs font-extrabold border-2 border-[#112217] shadow-[2px_2px_0_#112217] hover:-translate-y-0.5 transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Arcade</span>
            </button>
            {user && (
              <button
                type="button"
                disabled={resettingDemo}
                onClick={async () => {
                  setResettingDemo(true);
                  setErrorMsg(null);
                  try {
                    await resetDemoEverything();
                    setNotice('Full carnival demo reset! Custom test entries removed and all stocks & arcade restored.');
                  } catch (err) {
                    setErrorMsg(err instanceof Error ? err.message : 'Unable to reset demo data.');
                  } finally {
                    setResettingDemo(false);
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-[#F5B700] text-[#112217] text-xs font-extrabold border-2 border-[#112217] shadow-[2px_2px_0_#112217] hover:-translate-y-0.5 disabled:opacity-60 transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${resettingDemo ? 'animate-spin' : ''}`} />
                <span>{resettingDemo ? 'Resetting...' : 'Reset Full Carnival Demo'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {notice && (
        <div className="p-4 rounded-2xl bg-[#E1EFE0] game-card text-sm font-bold text-[#112217]">
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-[#C9462B]/15 border-2 border-[#C9462B] text-sm font-bold text-[#112217]">
          {errorMsg}
        </div>
      )}

      {/* Playable Arcade Row: Daily Stamp Card + Spin the Thali Wheel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 flex">
          <DailyStreakCard />
        </div>
        <div className="lg:col-span-6 flex">
          <ThaliBonusWheel />
        </div>
      </div>

      {/* Playable Mini-Game: Mystery Dabba Pick */}
      <MysteryDabbaGame />

      {/* Achievement Badges + Claimable Challenges + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-[#112217]">
            Trophy Shelf
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const unlocked = computedStats.unlockedBadgeIds.includes(badge.id);
              let currentVal = 0;
              if (badge.metric === 'rescued') currentVal = computedStats.totalRescued;
              if (badge.metric === 'co2') currentVal = computedStats.co2SavedKg;
              if (badge.metric === 'savedBusinesses') {
                currentVal = userProfile?.savedBusinessIds?.length || 0;
              }
              const pct = Math.min(100, Math.round((currentVal / badge.target) * 100));

              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-5 game-card transition-colors ${
                    unlocked ? 'bg-[#E1EFE0]' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Award
                        className={`w-5 h-5 ${
                          unlocked ? 'text-[#C9462B]' : 'text-[#112217]/35'
                        }`}
                      />
                      <h3 className="font-display font-extrabold text-[#112217]">
                        {badge.title}
                      </h3>
                    </div>
                    <span className="font-mono-num text-xs font-extrabold text-[#1B7A43]">
                      +{badge.pointsBonus} XP
                    </span>
                  </div>
                  <p className="text-xs text-[#112217]/75 mb-3">{badge.description}</p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono-num font-bold text-[#112217]/70">
                      <span>{unlocked ? 'Unlocked!' : 'In Progress'}</span>
                      <span>
                        {Math.min(currentVal, badge.target)}/{badge.target}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F2F7F1] border border-[#112217]/30 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          unlocked ? 'bg-[#1B7A43]' : 'bg-[#F5B700]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily & Weekly Challenges + Leaderboard */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white game-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#112217]">
                Weekly Quests
              </h2>
              <span className="text-xs font-medium text-[#C9462B] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Claimable XP</span>
              </span>
            </div>
            <div className="space-y-4">
              {WEEKLY_CHALLENGES.map((chl) => {
                let prog = 0;
                if (chl.metric === 'rescued') prog = computedStats.totalRescued;
                if (chl.metric === 'bakery') prog = computedStats.bakeryRescued;
                if (chl.metric === 'co2') prog = computedStats.co2SavedKg;
                const pct = Math.min(100, Math.round((prog / chl.target) * 100));
                const isReady = prog >= chl.target;
                const isClaimed = claimedChallengeIds.includes(chl.id);

                return (
                  <div key={chl.id} className="space-y-2 pb-3 border-b last:border-b-0 last:pb-0 border-[#112217]/8">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#112217]">
                        {chl.cadence} · {chl.title}
                      </span>
                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 font-mono-num font-bold text-[#1B7A43] shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>Claimed</span>
                        </span>
                      ) : isReady ? (
                        <button
                          type="button"
                          onClick={() => {
                            const ok = claimChallengeReward(chl.id, chl.rewardPoints);
                            if (ok) {
                              triggerCelebration(`Quest complete! +${chl.rewardPoints} XP added to your points.`);
                            }
                          }}
                          className="px-3 py-1 rounded-lg bg-[#F5B700] text-[#112217] font-mono-num font-bold hover:bg-[#FFD23F] transition-colors shrink-0 cursor-pointer"
                        >
                          Claim +{chl.rewardPoints} Pts
                        </button>
                      ) : (
                        <span className="font-mono-num font-bold text-[#1B7A43] shrink-0">
                          +{chl.rewardPoints} pts
                        </span>
                      )}
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F7F1] border border-[#112217]/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isClaimed ? 'bg-[#1B7A43]' : isReady ? 'bg-[#F5B700]' : 'bg-[#C9462B]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white game-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#112217]">
              Mohalla Leaderboard
            </h2>
            <div className="divide-y-2 divide-[#112217]/8">
              {leaderboard.slice(0, 6).map((entry, idx) => (
                <div
                  key={entry.uid}
                  className={`py-2.5 flex items-center justify-between gap-3 ${
                    entry.isCurrentUser ? 'font-extrabold text-[#1B7A43]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono-num text-xs w-7 font-extrabold ${
                        idx === 0
                          ? 'text-[#F5B700]'
                          : idx === 1
                            ? 'text-[#C9462B]'
                            : 'text-[#112217]/55'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">
                        {entry.displayName} {entry.isCurrentUser ? '(You)' : ''}
                      </p>
                      <p className="text-xs text-[#112217]/55 truncate">
                        {entry.neighborhood}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono-num shrink-0">
                    <p className="text-sm font-extrabold">{entry.points} XP</p>
                    <p className="text-xs text-[#112217]/55">{entry.totalRescued} plates</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reward Redemption Catalog */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#112217]">
              Cash In Your XP Loot
            </h2>
            <p className="text-sm text-[#112217]/75 mt-1">
              Swap points for instant rupees off, free kulhad masala chai, bun maska, and handloom jhola bags.
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-4 py-2 rounded-xl bg-[#F5B700] text-[#112217] text-xs font-extrabold game-btn cursor-pointer"
            >
              Sign In to Redeem
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {REWARDS_CATALOG.map((reward) => {
            const canAfford = user && computedStats.pointsBalance >= reward.pointsCost;
            return (
              <div
                key={reward.id}
                className="bg-white game-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-extrabold text-[#1B7A43]">
                    {reward.category} · {reward.partner}
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-[#112217] mt-1">
                    {reward.title}
                  </h3>
                  <p className="text-xs text-[#112217]/75 mt-1.5 leading-relaxed">
                    {reward.description}
                  </p>
                </div>

                <div className="pt-3 border-t-2 border-dashed border-[#112217]/12 flex items-center justify-between gap-2">
                  <span className="font-mono-num text-sm font-extrabold text-[#112217]">
                    {reward.pointsCost} XP
                  </span>
                  <button
                    type="button"
                    disabled={!canAfford || redeemingId === reward.id}
                    onClick={async () => {
                      setErrorMsg(null);
                      setNotice(null);
                      if (!user) {
                        await signInWithGoogle();
                        return;
                      }
                      setRedeemingId(reward.id);
                      try {
                        const rdm = await redeemReward(reward);
                        playCoinChime(soundMuted);
                        triggerCelebration(`Unlocked "${rdm.rewardTitle}" — Code: ${rdm.voucherCode}`);
                      } catch (err) {
                        setErrorMsg(err instanceof Error ? err.message : 'Unable to redeem.');
                      } finally {
                        setRedeemingId(null);
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      canAfford
                        ? 'bg-[#F5B700] text-[#112217] game-btn'
                        : 'bg-[#112217]/10 border-2 border-[#112217]/20 text-[#112217]/45 cursor-not-allowed'
                    }`}
                  >
                    {redeemingId === reward.id ? 'Unlocking...' : 'Redeem'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Your Vouchers & Wheel Perks */}
        {(redemptions.length > 0 || bonusVouchers.length > 0) && (
          <div className="bg-white border border-[#112217]/12 rounded-2xl p-6 space-y-3 mt-6">
            <h3 className="font-display text-lg font-bold text-[#112217] flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#1B7A43]" />
              <span>Your Vouchers & Perks</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {bonusVouchers.map((bv) => (
                <div
                  key={bv.id}
                  className="p-4 rounded-xl bg-[#F2F7F1] border border-[#F5B700]/40 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-[#C9462B]">Thali Wheel Perk</p>
                    <p className="text-sm font-semibold text-[#112217]">{bv.title}</p>
                    <p className="font-mono-num text-xs font-bold text-[#1B7A43] mt-0.5">
                      Code: {bv.code}
                    </p>
                  </div>
                  {!bv.used ? (
                    <button
                      type="button"
                      onClick={() => markBonusVoucherUsed(bv.id)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#112217]/15 text-xs font-semibold hover:border-[#1B7A43] cursor-pointer"
                    >
                      Mark Used
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-[#112217]/55 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Used</span>
                    </span>
                  )}
                </div>
              ))}

              {redemptions.map((rdm) => (
                <div
                  key={rdm.id}
                  className="p-4 rounded-xl bg-[#F2F7F1] border border-[#112217]/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#112217]">{rdm.rewardTitle}</p>
                    <p className="font-mono-num text-xs font-bold text-[#1B7A43] mt-0.5">
                      Code: {rdm.voucherCode}
                    </p>
                  </div>
                  {rdm.status === 'active' ? (
                    <button
                      type="button"
                      onClick={() => markVoucherUsed(rdm.id)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#112217]/15 text-xs font-semibold hover:border-[#1B7A43] cursor-pointer"
                    >
                      Mark Used
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-[#112217]/55 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Used</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export function ProfileView({
  onOpenBusinessPortal,
  onOpenExplore,
  onOpenOrders,
}: {
  onOpenBusinessPortal: () => void;
  onOpenExplore: () => void;
  onOpenOrders: () => void;
}) {
  const {
    user,
    userProfile,
    businesses,
    customerReservations,
    computedStats,
    streakDays,
    signInWithGoogle,
    updateUserProfile,
    toggleSavedBusiness,
    resetDemoEverything,
  } = useReplate();

  const [displayName, setDisplayName] = useState(
    userProfile?.displayName || user?.displayName || ''
  );
  const [neighborhood, setNeighborhood] = useState(
    userProfile?.neighborhood || 'Bandra West, Mumbai'
  );
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [resetToast, setResetToast] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#112217]/12 rounded-3xl p-10 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#112217]">
            Your REPLATE Profile
          </h1>
          <p className="text-sm text-[#112217]/70 max-w-md mx-auto">
            Sign in with Google to save your favorite local bakeries, track rupees saved, and carry your streaks across devices.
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

  const levelInfo = getLevelInfo(computedStats.lifetimePoints);
  const savedStores = businesses.filter((b) =>
    userProfile?.savedBusinessIds?.includes(b.id)
  );
  const activeOrders = customerReservations.filter(
    (r) => r.status === 'reserved' || r.status === 'ready_for_pickup'
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await updateUserProfile({ displayName, neighborhood });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Impact Header */}
      <div className="bg-white border border-[#112217]/12 rounded-3xl p-7 flex flex-wrap items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-[#1B7A43]">
            Level {levelInfo.current.level} · {levelInfo.current.name} · {streakDays}-day streak
          </span>
          <h1 className="font-display text-3xl font-bold text-[#112217] mt-1">
            Namaste, {userProfile?.displayName || user.displayName}
          </h1>
          <p className="text-sm text-[#112217]/70 mt-1">
            Home neighborhood: {userProfile?.neighborhood || 'Bandra West, Mumbai'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={resettingDemo}
            onClick={async () => {
              setResettingDemo(true);
              try {
                await resetDemoEverything();
                setResetToast('Carnival demo reset! Custom test listings removed & Arcade wiped clean.');
              } finally {
                setResettingDemo(false);
              }
            }}
            className="px-4 py-3 rounded-xl bg-[#F5B700] text-[#112217] text-xs font-extrabold game-btn flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className={`w-4 h-4 ${resettingDemo ? 'animate-spin' : ''}`} />
            <span>{resettingDemo ? 'Resetting...' : 'Reset Carnival Demo'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBusinessPortal}
            className="px-5 py-3 rounded-xl bg-[#F2F7F1] border-2 border-[#112217] text-sm font-bold text-[#112217] hover:bg-white flex items-center gap-2 cursor-pointer"
          >
            <Store className="w-4 h-4 text-[#1B7A43]" />
            <span>Open Business Partner Portal</span>
          </button>
        </div>
      </div>

      {resetToast && (
        <div className="p-4 rounded-2xl bg-[#E1EFE0] game-card text-sm font-bold text-[#112217]">
          {resetToast}
        </div>
      )}

      {/* 4-Column Customer Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#112217]/12 rounded-2xl p-5">
          <p className="text-xs text-[#112217]/60">Reward Points</p>
          <p className="font-mono-num text-2xl font-bold text-[#1B7A43] mt-1">
            {computedStats.pointsBalance}
          </p>
        </div>
        <div className="bg-white border border-[#112217]/12 rounded-2xl p-5">
          <p className="text-xs text-[#112217]/60">Plates Rescued</p>
          <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
            {computedStats.totalRescued}
          </p>
        </div>
        <div className="bg-white border border-[#112217]/12 rounded-2xl p-5">
          <p className="text-xs text-[#112217]/60">CO2 Prevented</p>
          <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
            {computedStats.co2SavedKg} kg
          </p>
        </div>
        <div className="bg-white border border-[#112217]/12 rounded-2xl p-5">
          <p className="text-xs text-[#112217]/60">Money Saved</p>
          <p className="font-mono-num text-2xl font-bold text-[#C9462B] mt-1">
            {formatINR(computedStats.moneySaved)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white border border-[#112217]/12 rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#112217]">
            Profile Settings
          </h2>
          <div>
            <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#112217]/75 block mb-1.5">
              Primary Neighborhood
            </label>
            <select
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/15 text-sm"
            >
              {NEIGHBORHOODS.filter((n) => n !== 'All Neighborhoods').map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#1B7A43] font-medium">
              {savedToast ? 'Profile updated.' : ''}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Active Reservations + Saved Businesses */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#112217]/12 rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#112217]">
                Active Reservations ({activeOrders.length})
              </h2>
              <button
                type="button"
                onClick={onOpenOrders}
                className="text-xs font-semibold text-[#1B7A43] hover:underline cursor-pointer"
              >
                Manage Orders
              </button>
            </div>
            {activeOrders.length === 0 ? (
              <p className="text-sm text-[#112217]/65">
                No active pickups right now.{' '}
                <button
                  type="button"
                  onClick={onOpenExplore}
                  className="text-[#1B7A43] font-semibold hover:underline cursor-pointer"
                >
                  Browse today’s drops
                </button>
              </p>
            ) : (
              <div className="divide-y divide-[#112217]/8">
                {activeOrders.slice(0, 3).map((ord) => (
                  <div key={ord.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <span className="font-mono-num font-bold text-[#1B7A43] mr-2">
                        {ord.orderCode}
                      </span>
                      <span className="font-medium">{ord.listingTitle}</span>
                    </div>
                    <span className="text-xs text-[#112217]/65">{ord.pickupWindow}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#112217]/12 rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#112217]">
              Saved Kitchens & Bakeries ({savedStores.length})
            </h2>
            {savedStores.length === 0 ? (
              <p className="text-sm text-[#112217]/65">
                Bookmark your favorite neighborhood restaurants, mithai shops, and caterers from any listing page.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedStores.map((store) => (
                  <div
                    key={store.id}
                    className="p-3.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/10 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#112217] truncate">
                        {store.name}
                      </p>
                      <p className="text-xs text-[#112217]/60">
                        {store.category} · {store.neighborhood}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSavedBusiness(store.id)}
                      aria-label={`Remove ${store.name} from saved`}
                      className="p-1.5 rounded-lg bg-white text-[#1B7A43] border border-[#112217]/10 cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
