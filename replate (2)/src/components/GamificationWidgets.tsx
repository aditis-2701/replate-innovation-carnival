import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Award,
  Check,
  Flame,
  RotateCw,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import { WHEEL_PRIZES, WheelPrize, getLevelInfo } from '../data/seedData';
import { playCoinChime, playFanfare, playPop, playWheelTick } from '../lib/gameAudio';

const CONFETTI_SPECS = [
  { x: -140, y: -110, r: 42, c: '#F5B700', s: 10 },
  { x: -95, y: -145, r: -35, c: '#1B7A43', s: 11 },
  { x: -45, y: -160, r: 75, c: '#C9462B', s: 8 },
  { x: 35, y: -155, r: -60, c: '#FFD23F', s: 10 },
  { x: 95, y: -140, r: 50, c: '#16A34A', s: 9 },
  { x: 145, y: -95, r: -45, c: '#C9462B', s: 11 },
  { x: -160, y: -40, r: 120, c: '#FFD23F', s: 8 },
  { x: 165, y: -35, r: -95, c: '#1B7A43', s: 9 },
  { x: -110, y: 25, r: 65, c: '#16A34A', s: 8 },
  { x: 115, y: 30, r: -70, c: '#F5B700', s: 10 },
  { x: -65, y: -70, r: 95, c: '#C9462B', s: 7 },
  { x: 65, y: -65, r: -110, c: '#1B7A43', s: 8 },
  { x: -20, y: -105, r: 30, c: '#F5B700', s: 9 },
  { x: 20, y: -110, r: -25, c: '#16A34A', s: 7 },
  { x: 0, y: -175, r: 140, c: '#F5B700', s: 10 },
  { x: -125, y: -130, r: -85, c: '#C9462B', s: 8 },
  { x: 125, y: -130, r: 90, c: '#FFD23F', s: 9 },
];

export function CelebrationBurst({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();

  if (!active || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden"
    >
      <div className="relative">
        {CONFETTI_SPECS.map((p, i) => (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.35, rotate: 0 }}
            animate={{
              x: p.x * 1.5,
              y: p.y * 1.4 + 48,
              opacity: 0,
              scale: 1.25,
              rotate: p.r * 2.8,
            }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: p.s,
              height: p.s,
              backgroundColor: p.c,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 block border border-[#112217] ${
              i % 3 === 0 ? 'rounded-full' : 'rounded-xs'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function QuestBannerStrip({ onOpenRewards }: { onOpenRewards: () => void }) {
  const {
    computedStats,
    streakDays,
    claimedToday,
    spunToday,
    flippedToday,
    soundMuted,
    toggleSound,
    claimDailyCheckIn,
  } = useReplate();

  const [burst, setBurst] = useState(false);
  const [stampToast, setStampToast] = useState<string | null>(null);
  const levelInfo = getLevelInfo(computedStats.lifetimePoints);

  const handleStamp = () => {
    const res = claimDailyCheckIn();
    if (!res.alreadyClaimed) {
      playCoinChime(soundMuted);
      setBurst(true);
      setStampToast(`Boom! +${res.pointsAdded} XP · Day ${res.streakDays} stamped!`);
      setTimeout(() => setBurst(false), 1200);
      setTimeout(() => setStampToast(null), 3500);
    }
  };

  return (
    <div className="mt-6 bg-white game-card-lg rounded-3xl p-5 sm:p-6">
      <CelebrationBurst active={burst} />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Player HUD + XP Bar */}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5B700] border-2 border-[#112217] text-xs font-extrabold text-[#112217] shadow-[2px_2px_0_#112217]">
              <Trophy className="w-3.5 h-3.5" />
              <span>
                LVL {levelInfo.current.level} · {levelInfo.current.name}
              </span>
            </span>

            <span className="text-xs font-mono-num font-bold text-[#1B7A43]">
              {computedStats.pointsBalance.toLocaleString()} XP ready
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C9462B] font-mono-num">
              <Flame className="w-4 h-4 fill-current" />
              <span>{streakDays}d streak</span>
            </span>

            {!flippedToday && (
              <span className="text-xs font-bold text-[#112217]/75">
                · Mystery Dabba ready!
              </span>
            )}
          </div>

          <div className="max-w-xl space-y-1">
            <div className="h-3.5 rounded-full bg-[#F2F7F1] border-2 border-[#112217] overflow-hidden p-0.5">
              <motion.div
                initial={false}
                animate={{ width: `${Math.max(8, levelInfo.progressPercent)}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-[#1B7A43] via-[#16A34A] to-[#F5B700]"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#112217]/70 font-mono-num">
              <span>{computedStats.lifetimePoints} total XP</span>
              <span>
                {levelInfo.next
                  ? `${levelInfo.next.minPoints - computedStats.lifetimePoints} XP to ${levelInfo.next.name}`
                  : 'Annapurna Legend unlocked!'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Tactile Arcade Controls */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {stampToast && (
            <span className="text-xs font-bold text-[#1B7A43]">{stampToast}</span>
          )}

          <button
            type="button"
            onClick={() => {
              toggleSound();
              if (soundMuted) playPop(false);
            }}
            aria-label={soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
            title={soundMuted ? 'Sound Off (tap to turn on)' : 'Sound On'}
            className="p-2.5 rounded-xl bg-[#F2F7F1] text-[#112217] game-btn cursor-pointer"
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleStamp}
            disabled={claimedToday}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              claimedToday
                ? 'bg-[#F2F7F1] border-2 border-[#1B7A43] text-[#1B7A43] cursor-default'
                : 'bg-[#F5B700] text-[#112217] game-btn'
            }`}
          >
            {claimedToday ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Stamped Today</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Punch Daily +25 XP</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playPop(soundMuted);
              onOpenRewards();
            }}
            className="px-4 py-2.5 rounded-xl bg-[#1B7A43] text-white text-xs font-extrabold game-btn flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5 text-[#FFD23F]" />
            <span>{spunToday && flippedToday ? 'Open Arcade' : 'Play Games & Spin'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function DailyStreakCard() {
  const { streakDays, claimedToday, soundMuted, claimDailyCheckIn } = useReplate();
  const [burst, setBurst] = useState(false);
  const [justClaimedNote, setJustClaimedNote] = useState<string | null>(null);

  const filledInCycle = streakDays === 0 ? 0 : ((streakDays - 1) % 7) + 1;
  const nextBonus =
    25 + Math.min(35, (claimedToday ? Math.max(0, streakDays - 1) : streakDays) * 5);

  const handleCheckIn = () => {
    const res = claimDailyCheckIn();
    if (!res.alreadyClaimed) {
      playCoinChime(soundMuted);
      setBurst(true);
      setJustClaimedNote(`Thappa! Day ${res.streakDays} stamped — +${res.pointsAdded} XP in your pocket.`);
      setTimeout(() => setBurst(false), 1250);
    }
  };

  return (
    <div className="bg-white game-card-lg rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 w-full">
      <CelebrationBurst active={burst} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#C9462B] text-white border-2 border-[#112217] text-[11px] font-extrabold -rotate-1 shadow-[2px_2px_0_#112217]">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>CHAI-ADDA PUNCH CARD</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#112217] mt-2">
            Daily Streak Thappa
          </h2>
          <p className="text-sm text-[#112217]/75 mt-1">
            Show up once a day to stamp your card. Don’t break the chain—day 7 pays +55 XP!
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-2xl bg-[#F2F7F1] border-2 border-[#112217] text-center font-mono-num shadow-[2px_2px_0_#112217]">
          <p className="text-2xl font-extrabold text-[#1B7A43] leading-none">{streakDays}d</p>
          <p className="text-[10px] font-bold text-[#112217]/65 mt-1">STREAK</p>
        </div>
      </div>

      {/* 7 Stamp Slots */}
      <div className="grid grid-cols-7 gap-2">
        {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
          const stamped = dayNum <= filledInCycle;
          const isNext = !claimedToday && dayNum === filledInCycle + 1;
          const bonusPts = 25 + (dayNum - 1) * 5;

          return (
            <motion.div
              key={dayNum}
              initial={false}
              animate={stamped ? { scale: [0.95, 1.03, 1] } : {}}
              transition={{ duration: 0.25 }}
              className={`rounded-2xl p-2 border-2 text-center flex flex-col items-center justify-between gap-1.5 transition-all ${
                stamped
                  ? 'bg-[#1B7A43] border-[#112217] text-white shadow-[2px_2px_0_#112217]'
                  : isNext
                    ? 'bg-[#E1EFE0] border-[#112217] text-[#112217] shadow-[2px_2px_0_#F5B700]'
                    : 'bg-[#F2F7F1] border-[#112217]/25 text-[#112217]/55'
              }`}
            >
              <span className="text-[11px] font-extrabold">D{dayNum}</span>
              <div
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                  stamped
                    ? 'bg-[#F5B700] border-[#112217] text-[#112217] -rotate-6'
                    : isNext
                      ? 'bg-white border-[#112217] text-[#C9462B]'
                      : 'bg-white border-[#112217]/20 text-[#112217]/35'
                }`}
              >
                {stamped ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
              </div>
              <span className="font-mono-num text-[11px] font-extrabold">+{bonusPts}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-dashed border-[#112217]/15">
        <p className="text-xs font-medium text-[#112217]/75">
          {justClaimedNote ||
            (claimedToday
              ? 'Today’s stamp is locked in. Catch you tomorrow!'
              : `Tap to slap today’s +${nextBonus} XP stamp.`)}
        </p>

        <button
          type="button"
          onClick={handleCheckIn}
          disabled={claimedToday}
          className={`px-5 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
            claimedToday
              ? 'bg-[#F2F7F1] border-2 border-[#1B7A43] text-[#1B7A43] cursor-default'
              : 'bg-[#F5B700] text-[#112217] game-btn'
          }`}
        >
          {claimedToday ? 'Stamped for Today' : `Stamp Card (+${nextBonus} XP)`}
        </button>
      </div>
    </div>
  );
}

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function slicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export function ThaliBonusWheel() {
  const { spunToday, lastSpinPrize, soundMuted, spinBonusWheel } = useReplate();
  const prefersReduced = useReducedMotion();

  const initialIdx = lastSpinPrize
    ? Math.max(0, WHEEL_PRIZES.findIndex((p) => p.id === lastSpinPrize.id))
    : 0;
  const [rotation, setRotation] = useState<number>(
    spunToday && lastSpinPrize ? (360 - (initialIdx * 60 + 30)) % 360 : 0
  );
  const [spinning, setSpinning] = useState(false);
  const [burst, setBurst] = useState(false);
  const [wonPrize, setWonPrize] = useState<WheelPrize | null>(spunToday ? lastSpinPrize : null);
  const [wasFreeSpin, setWasFreeSpin] = useState(false);
  const timerRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (tickRef.current !== null) window.clearInterval(tickRef.current);
    };
  }, []);

  useEffect(() => {
    if (spunToday && lastSpinPrize && !spinning && !wonPrize) {
      setWonPrize(lastSpinPrize);
    } else if (!spunToday && !lastSpinPrize && !spinning && wonPrize) {
      setWonPrize(null);
      setWasFreeSpin(false);
      setRotation(0);
    }
  }, [spunToday, lastSpinPrize, spinning, wonPrize]);

  const handleSpin = (freePlay = false) => {
    if (spinning) return;
    if (spunToday && !freePlay) return;

    const winIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const desiredMod = (360 - (winIdx * 60 + 30) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const extraSpins = prefersReduced ? 0 : 5 * 360;
    const nextRotation = rotation + extraSpins + delta;

    const isDemoRound = spunToday || freePlay;
    playPop(soundMuted);
    setWonPrize(null);
    setWasFreeSpin(isDemoRound);
    setSpinning(true);
    setRotation(nextRotation);

    if (!prefersReduced) {
      let ticks = 0;
      tickRef.current = window.setInterval(() => {
        ticks += 1;
        playWheelTick(soundMuted);
        if (ticks >= 14 && tickRef.current !== null) {
          window.clearInterval(tickRef.current);
          tickRef.current = null;
        }
      }, 190);
    }

    const delayMs = prefersReduced ? 120 : 3300;
    timerRef.current = window.setTimeout(() => {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
      const prize = isDemoRound
        ? WHEEL_PRIZES[winIdx % WHEEL_PRIZES.length]
        : spinBonusWheel(winIdx);
      setWonPrize(prize);
      setSpinning(false);
      setBurst(true);
      playFanfare(soundMuted);
      window.setTimeout(() => setBurst(false), 1250);
    }, delayMs);
  };

  const cx = 140;
  const cy = 140;
  const radius = 126;

  return (
    <div className="bg-[#112217] text-white game-card-lg rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-6 justify-between w-full">
      <CelebrationBurst active={burst} />

      {/* Interactive SVG Wheel */}
      <div className="relative w-[240px] h-[240px] shrink-0 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M12 22L2.5 3.5H21.5L12 22Z" fill="#F5B700" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        </div>

        <motion.div
          animate={{ rotate: rotation }}
          transition={
            prefersReduced
              ? { duration: 0.1 }
              : { duration: 3.2, ease: [0.12, 0.88, 0.2, 1] }
          }
          className="w-full h-full"
        >
          <svg viewBox="0 0 280 280" className="w-full h-full drop-shadow-md">
            <circle cx={cx} cy={cy} r={radius + 7} fill="#F5B700" />
            <circle cx={cx} cy={cy} r={radius + 2} fill="#112217" />
            {WHEEL_PRIZES.map((slice, idx) => {
              const startDeg = idx * 60;
              const endDeg = (idx + 1) * 60;
              const midDeg = startDeg + 30;
              const labelPos = polarToCartesian(cx, cy, radius * 0.64, midDeg);

              return (
                <g key={slice.id}>
                  <path
                    d={slicePath(cx, cy, radius, startDeg, endDeg)}
                    fill={slice.color}
                    stroke="#112217"
                    strokeWidth="2.5"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill={slice.textColor}
                    fontSize="12"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midDeg}, ${labelPos.x}, ${labelPos.y})`}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {slice.shortLabel}
                  </text>
                </g>
              );
            })}
            <circle cx={cx} cy={cy} r="25" fill="#112217" stroke="#F5B700" strokeWidth="3" />
            <text
              x={cx}
              y={cy + 1}
              fill="#FFD23F"
              fontSize="10"
              fontWeight="800"
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              THALI
            </text>
          </svg>
        </motion.div>
      </div>

      {/* Wheel Copy & Action */}
      <div className="flex-1 space-y-4 text-center sm:text-left">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F5B700] text-[#112217] text-[11px] font-extrabold">
            <Award className="w-3.5 h-3.5" />
            <span>DAILY CHAKRI SPIN</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-white mt-2">
            Spin the Lucky Thali!
          </h2>
          <p className="text-xs text-white/80 mt-1.5 leading-relaxed">
            One free spin every single day—land on +100 Annapurna Jackpot XP, free kulhad masala chai, or instant ₹20 off.
          </p>
        </div>

        {wonPrize && !spinning ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-white/10 border-2 border-[#F5B700] text-left space-y-1">
              <p className="text-xs text-[#FFD23F] font-extrabold">
                {wasFreeSpin ? `Free Play landed on: ${wonPrize.label}!` : `You landed on: ${wonPrize.label}!`}
              </p>
              <p className="text-xs text-white/85">
                {wasFreeSpin
                  ? 'Daily real bonus already claimed—spin anytime for fun & demo!'
                  : wonPrize.voucherTitle
                    ? 'Perk unlocked in Your Vouchers & Perks below!'
                    : `+${wonPrize.points} XP dropped into your wallet. Spin again anytime in Free Play!`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSpin(true)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white text-[#112217] text-xs font-extrabold border-2 border-[#F5B700] shadow-[3px_3px_0_#F5B700] hover:-translate-y-0.5 active:translate-y-0.5 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Spin Again (Free Play)</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={spinning}
            onClick={() => handleSpin(spunToday)}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#F5B700] text-[#112217] text-sm font-extrabold border-2 border-white shadow-[3px_3px_0_#16A34A] hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
            <span>
              {spinning
                ? 'Spinning the Thali...'
                : spunToday
                  ? 'Spin Again (Free Play)'
                  : 'Spin It Now!'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

const DABBA_TIERS = [20, 45, 90] as const;

function shuffleRewards(): number[] {
  const arr = [...DABBA_TIERS];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function TiffinIllustration({ open, reward }: { open: boolean; reward: number | null }) {
  return (
    <svg viewBox="0 0 88 88" className="w-16 h-16 mx-auto" aria-hidden="true">
      {/* Lid */}
      <g
        transform={open ? 'translate(-6, -12) rotate(-18 44 26)' : 'translate(0, 0)'}
        style={{ transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        <path
          d="M36 16C36 11 52 11 52 16"
          fill="none"
          stroke="#112217"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="22"
          y="16"
          width="44"
          height="11"
          rx="5"
          fill={open ? '#F5B700' : '#FFD23F'}
          stroke="#112217"
          strokeWidth="2.5"
        />
      </g>

      {/* Steaming reveal or glowing XP */}
      {open && reward !== null && (
        <text
          x="44"
          y="39"
          textAnchor="middle"
          fill="#1B7A43"
          fontSize="12"
          fontWeight="800"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          +{reward}
        </text>
      )}

      {/* Middle tier */}
      <rect
        x="24"
        y="44"
        width="40"
        height="14"
        rx="3"
        fill="#FFFFFF"
        stroke="#112217"
        strokeWidth="2.5"
      />
      {/* Bottom tier */}
      <rect
        x="24"
        y="58"
        width="40"
        height="16"
        rx="4"
        fill="#F5B700"
        stroke="#112217"
        strokeWidth="2.5"
      />
      {/* Side clasps */}
      <line x1="20" y1="26" x2="20" y2="68" stroke="#112217" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="68" y1="26" x2="68" y2="68" stroke="#112217" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function MysteryDabbaGame() {
  const { flippedToday, lastDabbaReward, soundMuted, claimDabbaFlip } = useReplate();

  const [rewards, setRewards] = useState<number[]>(() => shuffleRewards());
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [practiceMode, setPracticeMode] = useState(false);
  const [burst, setBurst] = useState(false);
  const [message, setMessage] = useState<string | null>(
    flippedToday && lastDabbaReward
      ? `Today’s mystery dabba paid out +${lastDabbaReward} XP! Play free rounds anytime below.`
      : null
  );

  useEffect(() => {
    if (!flippedToday && lastDabbaReward === null && (pickedIdx !== null || practiceMode || message !== null)) {
      setPickedIdx(null);
      setPracticeMode(false);
      setRewards(shuffleRewards());
      setMessage(null);
    }
  }, [flippedToday, lastDabbaReward, pickedIdx, practiceMode, message]);

  const handlePick = (idx: number) => {
    if (pickedIdx !== null) return;
    const pts = rewards[idx];
    setPickedIdx(idx);

    if (!flippedToday && !practiceMode) {
      const res = claimDabbaFlip(pts);
      if (!res.alreadyPlayed) {
        if (pts >= 90) {
          playFanfare(soundMuted);
          setBurst(true);
          setTimeout(() => setBurst(false), 1250);
        } else {
          playCoinChime(soundMuted);
        }
        setMessage(`Jackpot lid popped! +${pts} XP added to your stash!`);
        return;
      }
    }

    playPop(soundMuted);
    setMessage(`Practice round: Dabba #${idx + 1} held +${pts} XP!`);
  };

  const handleShuffle = () => {
    playPop(soundMuted);
    setPracticeMode(true);
    setPickedIdx(null);
    setRewards(shuffleRewards());
    setMessage('Dabbas shuffled! Pick one to peek inside.');
  };

  return (
    <div className="bg-[#E1EFE0] game-card-lg rounded-3xl p-6 sm:p-7 space-y-5">
      <CelebrationBurst active={burst} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1B7A43] text-white border-2 border-[#112217] text-[11px] font-extrabold rotate-1 shadow-[2px_2px_0_#112217]">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD23F]" />
            <span>MINI-GAME · MYSTERY DABBA</span>
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#112217] mt-2">
            Pick a Steaming Tiffin, Win Up to +90 XP!
          </h2>
          <p className="text-sm text-[#112217]/80 mt-1">
            One brass dabba hides the +90 XP feast, one holds +45 XP, and one holds +20 XP. Your first pick each day pays real points!
          </p>
        </div>

        {(flippedToday || pickedIdx !== null) && (
          <button
            type="button"
            onClick={handleShuffle}
            className="px-4 py-2 rounded-xl bg-white text-[#112217] text-xs font-extrabold game-btn inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle & Play Free</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[0, 1, 2].map((idx) => {
          const isOpen = pickedIdx !== null;
          const isChosen = pickedIdx === idx;
          const val = rewards[idx];

          return (
            <motion.button
              key={idx}
              type="button"
              disabled={pickedIdx !== null}
              onClick={() => handlePick(idx)}
              whileHover={pickedIdx === null ? { y: -4, rotate: idx === 1 ? 0 : idx === 0 ? -2 : 2 } : {}}
              whileTap={pickedIdx === null ? { scale: 0.96 } : {}}
              className={`rounded-2xl p-4 sm:p-5 border-2 border-[#112217] text-center transition-colors cursor-pointer ${
                isChosen
                  ? 'bg-white shadow-[4px_4px_0_#1B7A43] ring-2 ring-[#F5B700]'
                  : isOpen
                    ? 'bg-white/75 opacity-80'
                    : 'bg-white shadow-[4px_4px_0_#112217] hover:bg-[#F2F7F1]'
              }`}
            >
              <TiffinIllustration open={isOpen} reward={isOpen ? val : null} />
              <p className="font-display text-sm font-extrabold text-[#112217] mt-2">
                {isOpen ? (isChosen ? `Your Pick: +${val} XP` : `Held +${val} XP`) : `Dabba #${idx + 1}`}
              </p>
              <p className="text-[11px] font-medium text-[#112217]/65 mt-0.5">
                {isOpen ? (val === 90 ? 'Grand Feast!' : 'Tasty Snack') : 'Tap to pop lid'}
              </p>
            </motion.button>
          );
        })}
      </div>

      {message && (
        <p className="text-xs font-bold text-[#1B7A43] bg-white border-2 border-[#112217] rounded-xl px-4 py-2.5 inline-block shadow-[2px_2px_0_#112217]">
          {message}
        </p>
      )}
    </div>
  );
}
