import { useMemo } from 'react';
import { ArrowRight, Award, MapPin, Search, ShieldCheck, Sparkles, Sprout } from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import {
  ACHIEVEMENT_BADGES,
  CATEGORIES,
  HERO_IMAGE,
  NEIGHBORHOODS,
} from '../data/seedData';
import { playPop } from '../lib/gameAudio';
import { FoodCategory, FoodListing } from '../types/replate';
import { FoodImage } from './FoodImage';
import { QuestBannerStrip } from './GamificationWidgets';
import { ListingCard } from './ListingCard';

interface HomePageProps {
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onExplore: (category?: 'All' | FoodCategory) => void;
  onSelectListing: (listing: FoodListing, checkout?: boolean) => void;
  onOpenRewards: () => void;
  onOpenCompost: () => void;
  onOpenPartnerPortal: () => void;
}

export function HomePage({
  selectedLocation,
  setSelectedLocation,
  searchQuery,
  setSearchQuery,
  onExplore,
  onSelectListing,
  onOpenRewards,
  onOpenCompost,
  onOpenPartnerPortal,
}: HomePageProps) {
  const { listings, businesses, leaderboard, soundMuted } = useReplate();

  const activeListings = useMemo(() => {
    return listings.filter((l) => {
      if (l.status !== 'active' && l.status !== 'sold_out') return false;
      if (selectedLocation !== 'All Neighborhoods' && l.neighborhood !== selectedLocation) {
        return false;
      }
      return true;
    });
  }, [listings, selectedLocation]);

  const featuredListings = useMemo(() => {
    const base = activeListings.filter((l) => l.status === 'active');
    return (base.length > 0 ? base : listings.filter((l) => l.status === 'active')).slice(0, 6);
  }, [activeListings, listings]);

  const totalPartnerRescues = useMemo(
    () => businesses.reduce((acc, b) => acc + (b.totalRescued || 0), 0),
    [businesses]
  );

  const avgDiscount = useMemo(() => {
    if (listings.length === 0) return 75;
    return Math.round(
      listings.reduce((acc, l) => acc + l.discountPercent, 0) / listings.length
    );
  }, [listings]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playPop(soundMuted);
    onExplore('All');
  };

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Section */}
      <section className="pt-8 lg:pt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Hero Copy & Discovery Bar */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-white game-card-lg rounded-3xl p-7 sm:p-10">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#112217] bg-[#F2F7F1] border-2 border-[#112217] rounded-xl px-3 py-2 shadow-[2px_2px_0_#112217]">
                    <MapPin className="w-3.5 h-3.5 text-[#C9462B]" />
                    <select
                      aria-label="Select neighborhood"
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="bg-transparent font-extrabold text-[#112217] focus:outline-none cursor-pointer"
                    >
                      {NEIGHBORHOODS.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E1EFE0] border-2 border-[#112217] text-xs font-extrabold text-[#1B7A43] font-mono-num -rotate-1">
                    {activeListings.filter((l) => l.status === 'active').length} live boxes nearby!
                  </span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#112217] leading-[1.04] text-balance">
                  Save extra food &amp; milk before shutters drop.
                </h1>

                <p className="text-base text-[#112217]/80 max-w-xl leading-relaxed">
                  We collect surplus food &amp; fresh milk from stores, big hotels, weddings, and functions—sell it fast from ₹35, and compost every unsold scrap into Black Gold soil!
                </p>

                <form onSubmit={handleSearchSubmit} className="pt-1 flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#112217]/55 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Fresh milk, shaadi feast, samosas, mithai..."
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#F2F7F1] border-2 border-[#112217] text-sm font-medium text-[#112217] placeholder:text-[#112217]/45 focus:outline-none focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3.5 rounded-xl bg-[#1B7A43] text-white text-sm font-extrabold game-btn flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Hunt Food!</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Category quick-jump buttons */}
              <div className="pt-7 mt-7 border-t-2 border-dashed border-[#112217]/15">
                <p className="text-xs font-extrabold text-[#112217]/65 mb-3">
                  Pick your craving
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.filter((c) => c !== 'All').map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        playPop(soundMuted);
                        onExplore(category);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#F2F7F1] text-xs font-extrabold text-[#112217] game-btn hover:bg-[#F5B700] whitespace-nowrap cursor-pointer"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Hero Image Card */}
            <div className="lg:col-span-6 relative rounded-3xl overflow-hidden min-h-[340px] lg:min-h-full game-card-lg">
              <FoodImage
                src={HERO_IMAGE}
                alt="Paneer tikka rice bowls, butter garlic naan, flaky masala puffs, saffron mithai tartlets, and cutting masala chai from REPLATE India partners"
                className="w-full h-full object-cover lg:h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#112217]/92 via-[#112217]/25 to-transparent" />
              <div className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-[#F5B700] text-[#112217] border-2 border-[#112217] text-xs font-extrabold rotate-3 shadow-[3px_3px_0_#112217]">
                Fresh Out The Kitchen · ₹35+
              </div>
              <div className="absolute bottom-0 inset-x-0 p-7 text-white flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-[#C9462B] text-white border-2 border-[#112217] text-xs font-extrabold mb-2 -rotate-1">
                    ZERO-WASTE RESCUE
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                    Too good to bin. Too cheap to skip.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playPop(soundMuted);
                    onExplore('All');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white text-[#112217] text-xs font-extrabold border-2 border-[#112217] shadow-[3px_3px_0_#F5B700] hover:-translate-y-0.5 transition-all whitespace-nowrap cursor-pointer"
                >
                  See All Boxes
                </button>
              </div>
            </div>
          </div>

          {/* 4-Column Scoreboard Impact Strip */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white game-card rounded-2xl p-5">
              <p className="text-xs font-bold text-[#112217]/65">Plates Saved Together</p>
              <p className="font-mono-num text-2xl font-extrabold text-[#1B7A43] mt-1">
                {totalPartnerRescues.toLocaleString()}
              </p>
            </div>
            <div className="bg-[#E1EFE0] game-card rounded-2xl p-5">
              <p className="text-xs font-bold text-[#112217]/75">CO2 Kept Out of Air</p>
              <p className="font-mono-num text-2xl font-extrabold text-[#112217] mt-1">
                {(totalPartnerRescues * 1.8).toFixed(0)} kg
              </p>
            </div>
            <div className="bg-white game-card rounded-2xl p-5">
              <p className="text-xs font-bold text-[#112217]/65">Usual Savings</p>
              <p className="font-mono-num text-2xl font-extrabold text-[#C9462B] mt-1">
                {avgDiscount}% off
              </p>
            </div>
            <div className="bg-white game-card rounded-2xl p-5">
              <p className="text-xs font-bold text-[#112217]/65">Mohalla Kitchens</p>
              <p className="font-mono-num text-2xl font-extrabold text-[#112217] mt-1">
                {businesses.length} spots
              </p>
            </div>
          </div>

          {/* Interactive Daily Streak & XP Quest Strip */}
          <QuestBannerStrip onOpenRewards={onOpenRewards} />

          {/* Unsold Food -> Compost World Callout */}
          <div className="mt-5 rounded-3xl bg-[#1B7A43] text-white game-card-lg p-6 sm:p-7 flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#F5B700] border-2 border-[#112217] flex items-center justify-center shrink-0">
                <Sprout className="w-6 h-6 text-[#112217]" />
              </div>
              <div>
                <span className="inline-block px-2 py-0.5 rounded-md bg-white text-[#112217] border border-[#112217] text-[11px] font-extrabold mb-1">
                  COMPOST WORLD · COMIC &amp; GAME
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                  What happens to the food still left with us?
                </h2>
                <p className="text-xs sm:text-sm text-white/85 mt-1">
                  Play Farmer Kisan’s comic compost adventure, turn unsold scraps into Black Gold fertilizer, and shop organic compost bags!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playPop(soundMuted);
                onOpenCompost();
              }}
              className="px-5 py-3 rounded-xl bg-[#F5B700] text-[#112217] text-xs font-extrabold game-btn flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Visit Compost World</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Food Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-[#112217]">
              Hot Drops Up for Grabs
            </h2>
            <p className="text-sm font-medium text-[#112217]/75 mt-1">
              Every food or milk crate you rescue earns XP toward free kulhad chai, badges, and compost credits.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playPop(soundMuted);
              onExplore('All');
            }}
            className="px-4 py-2 rounded-xl bg-white text-xs font-extrabold text-[#112217] game-btn flex items-center gap-1.5 cursor-pointer"
          >
            <span>See all surplus deals</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onSelect={(item) => onSelectListing(item, false)}
              onQuickReserve={(item) => onSelectListing(item, true)}
            />
          ))}
        </div>
      </section>

      {/* Nearby Restaurants & Cafés */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-[#112217]">
              Stores, Big Hotels &amp; Shaadi Caterers
            </h2>
            <p className="text-sm font-medium text-[#112217]/75 mt-1">
              Partners get paid for extra food &amp; milk before expiry instead of throwing it away.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPartnerPortal}
            className="px-4 py-2 rounded-xl bg-[#F2F7F1] text-xs font-extrabold text-[#112217] game-btn cursor-pointer"
          >
            List Your Kitchen
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {businesses.slice(0, 6).map((biz) => (
            <button
              key={biz.id}
              type="button"
              onClick={() => {
                playPop(soundMuted);
                onExplore(biz.category);
              }}
              className="text-left bg-white game-card rounded-2xl p-5 hover:-translate-y-1 hover:shadow-[6px_6px_0_#112217] transition-all flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#112217]/65 mb-2">
                  <span className="font-extrabold text-[#1B7A43]">{biz.category}</span>
                  <span className="font-mono-num font-bold">{biz.distanceKm.toFixed(1)} km</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#112217] flex items-center gap-1.5">
                  <span className="truncate">{biz.name}</span>
                  {biz.verified && (
                    <ShieldCheck className="w-4 h-4 text-[#1B7A43] shrink-0" />
                  )}
                </h3>
                <p className="text-xs font-medium text-[#112217]/70 mt-1">{biz.neighborhood}</p>
              </div>
              <div className="pt-3 border-t-2 border-dashed border-[#112217]/12 flex items-center justify-between text-xs font-mono-num text-[#112217]/80">
                <span className="text-[#C9462B] font-extrabold">★ {biz.rating.toFixed(1)}</span>
                <span className="font-bold">{biz.totalRescued} rescued</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* How REPLATE Works + Gamification Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* How REPLATE Works */}
        <div className="lg:col-span-6 bg-white game-card-lg rounded-3xl p-8 flex flex-col justify-between space-y-6">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#F5B700] border-2 border-[#112217] text-[11px] font-extrabold -rotate-1 mb-2">
              THE FULL LOOP
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#112217]">
              Three Planet-Saving Moves
            </h2>
            <p className="text-sm text-[#112217]/75 mt-1">
              From surplus food &amp; milk pickup to affordable meals and organic compost.
            </p>
          </div>

          <div className="space-y-5">
            <div className="pb-5 border-b-2 border-dashed border-[#112217]/12">
              <h3 className="font-display text-lg font-extrabold text-[#1B7A43]">
                01. Buy Extra Food &amp; Milk From Partners
              </h3>
              <p className="text-sm text-[#112217]/75 mt-1">
                We pay stores, big hotels, weddings, and functions a fair rescue amount to collect fresh unsold food and dairy before closing.
              </p>
            </div>
            <div className="pb-5 border-b-2 border-dashed border-[#112217]/12">
              <h3 className="font-display text-lg font-extrabold text-[#1B7A43]">
                02. Sell Immediately at Cheap Prices
              </h3>
              <p className="text-sm text-[#112217]/75 mt-1">
                Neighbors grab sealed food &amp; milk boxes from ₹35 with instant 4-digit pickup codes and earn streak XP.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#1B7A43]">
                03. Compost Whatever Stays Unsold
              </h3>
              <p className="text-sm text-[#112217]/75 mt-1">
                If any food still stays left with us, Farmer Kisan turns it into nutrient-rich Black Gold organic compost we sell back to gardens!
              </p>
            </div>
          </div>
        </div>

        {/* Gamification & Rewards Preview */}
        <div className="lg:col-span-6 bg-[#112217] text-white game-card-lg rounded-3xl p-8 flex flex-col justify-between space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F5B700] text-[#112217] text-xs font-extrabold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ECO ARCADE</span>
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Play games, keep streaks, win real chai &amp; compost perks
              </h2>
            </div>
            <Award className="w-9 h-9 text-[#F5B700] shrink-0" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {ACHIEVEMENT_BADGES.slice(0, 4).map((badge) => (
              <div
                key={badge.id}
                className="bg-white/10 border-2 border-white/20 rounded-2xl p-4"
              >
                <p className="font-display font-extrabold text-sm text-[#FFD23F]">
                  {badge.title}
                </p>
                <p className="text-xs text-white/80 mt-1 line-clamp-2">
                  {badge.description}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t-2 border-dashed border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-white/85">
              Top saver this week:{' '}
              <strong className="text-[#FFD23F]">
                {leaderboard[0]?.displayName} ({leaderboard[0]?.points} XP)
              </strong>
            </div>
            <button
              type="button"
              onClick={() => {
                playPop(soundMuted);
                onOpenRewards();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#F5B700] text-[#112217] text-xs font-extrabold border-2 border-white shadow-[3px_3px_0_#16A34A] hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              Open Arcade &amp; Spin Wheel!
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

