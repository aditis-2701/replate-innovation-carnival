import { useMemo, useState } from 'react';
import { MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import { CATEGORIES, NEIGHBORHOODS } from '../data/seedData';
import { FoodCategory, FoodListing } from '../types/replate';
import { ListingCard } from './ListingCard';

interface ExplorePageProps {
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: 'All' | FoodCategory;
  setSelectedCategory: (cat: 'All' | FoodCategory) => void;
  onSelectListing: (listing: FoodListing, checkout?: boolean) => void;
}

export function ExplorePage({
  selectedLocation,
  setSelectedLocation,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onSelectListing,
}: ExplorePageProps) {
  const { listings, loadingData } = useReplate();

  const [maxPrice, setMaxPrice] = useState<'all' | '50' | '80' | '100'>('all');
  const [maxDistance, setMaxDistance] = useState<'all' | '1' | '2.5' | '5'>('all');
  const [minDiscount, setMinDiscount] = useState<'all' | '50' | '70' | '75'>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [sortBy, setSortBy] = useState<'nearest' | 'cheapest' | 'discount' | 'newest'>('nearest');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (item.status === 'paused' || item.status === 'removed') return false;
      if (onlyAvailable && (item.status === 'sold_out' || item.quantityAvailable <= 0)) {
        return false;
      }
      if (selectedLocation !== 'All Neighborhoods' && item.neighborhood !== selectedLocation) {
        return false;
      }
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.businessName} ${item.description} ${item.category} ${item.neighborhood}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (maxPrice !== 'all' && item.discountedPrice > Number(maxPrice)) {
        return false;
      }
      if (maxDistance !== 'all' && item.distanceKm > Number(maxDistance)) {
        return false;
      }
      if (minDiscount !== 'all' && item.discountPercent < Number(minDiscount)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'nearest') return a.distanceKm - b.distanceKm;
      if (sortBy === 'cheapest') return a.discountedPrice - b.discountedPrice;
      if (sortBy === 'discount') return b.discountPercent - a.discountPercent;
      return b.id.localeCompare(a.id);
    });
  }, [
    listings,
    onlyAvailable,
    selectedLocation,
    selectedCategory,
    searchQuery,
    maxPrice,
    maxDistance,
    minDiscount,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLocation('All Neighborhoods');
    setSelectedCategory('All');
    setMaxPrice('all');
    setMaxDistance('all');
    setMinDiscount('all');
    setOnlyAvailable(true);
    setSortBy('nearest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#112217]">
            Hunt Tonight’s Kitchen Drops
          </h1>
          <p className="text-sm font-medium text-[#112217]/75 mt-1">
            Hot snacks, mithai boxes, and untouched shaadi buffets waiting for pickup near you.
          </p>
        </div>
        <span className="px-3 py-1 rounded-xl bg-[#E1EFE0] border-2 border-[#112217] font-mono-num text-xs font-extrabold text-[#1B7A43] shadow-[2px_2px_0_#112217]">
          {filtered.length} {filtered.length === 1 ? 'box' : 'boxes'} live
        </span>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white game-card-lg rounded-3xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#112217]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shaadi feast, samosas, paneer bowls, mithai..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F2F7F1] border-2 border-[#112217] text-sm font-medium focus:outline-none focus:bg-white"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2 bg-[#F2F7F1] border-2 border-[#112217] rounded-xl px-3 py-2">
            <MapPin className="w-4 h-4 text-[#C9462B] shrink-0" />
            <select
              aria-label="Filter by neighborhood"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-transparent text-sm font-bold text-[#112217] focus:outline-none cursor-pointer"
            >
              {NEIGHBORHOODS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2 bg-[#F2F7F1] border-2 border-[#112217] rounded-xl px-3 py-2">
            <SlidersHorizontal className="w-4 h-4 text-[#112217] shrink-0" />
            <select
              aria-label="Sort listings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full bg-transparent text-sm font-bold text-[#112217] focus:outline-none cursor-pointer"
            >
              <option value="nearest">Sort: Nearest</option>
              <option value="cheapest">Sort: Cheapest</option>
              <option value="discount">Sort: Highest Discount</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>
        </div>

        {/* Category Segmented Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t-2 border-dashed border-[#112217]/12">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                    active
                      ? 'bg-[#1B7A43] text-white border-2 border-[#112217] shadow-[2px_2px_0_#112217]'
                      : 'bg-[#F2F7F1] border-2 border-[#112217]/25 text-[#112217]/80 hover:border-[#112217] hover:text-[#112217]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Secondary Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="Price filter"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value as typeof maxPrice)}
              className="px-3 py-1.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/12 font-medium cursor-pointer"
            >
              <option value="all">Any price</option>
              <option value="50">Under ₹50</option>
              <option value="80">Under ₹80</option>
              <option value="100">Under ₹100</option>
            </select>

            <select
              aria-label="Distance filter"
              value={maxDistance}
              onChange={(e) => setMaxDistance(e.target.value as typeof maxDistance)}
              className="px-3 py-1.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/12 font-medium cursor-pointer"
            >
              <option value="all">Any distance</option>
              <option value="1">Within 1 km</option>
              <option value="2.5">Within 2.5 km</option>
              <option value="5">Within 5 km</option>
            </select>

            <select
              aria-label="Discount filter"
              value={minDiscount}
              onChange={(e) => setMinDiscount(e.target.value as typeof minDiscount)}
              className="px-3 py-1.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/12 font-medium cursor-pointer"
            >
              <option value="all">Any discount</option>
              <option value="50">50%+ off</option>
              <option value="70">70%+ off</option>
              <option value="75">75%+ off</option>
            </select>

            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F7F1] border border-[#112217]/12 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#1B7A43]"
              />
              <span>Available only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Grid / Loading / Empty states */}
      {loadingData && listings.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-[#112217]/12 rounded-2xl h-80 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#112217]/12 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4">
          <h3 className="font-display text-xl font-bold text-[#112217]">
            Nothing matches those filters right now
          </h3>
          <p className="text-sm text-[#112217]/70">
            Try widening your distance or resetting filters to see fresh boxes nearby.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onSelect={(item) => onSelectListing(item, false)}
              onQuickReserve={(item) => onSelectListing(item, true)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
