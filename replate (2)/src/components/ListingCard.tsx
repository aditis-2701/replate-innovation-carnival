import { Calendar, Clock, MapPin } from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import { formatINR } from '../lib/currency';
import { formatShortDate } from '../lib/dates';
import { playPop } from '../lib/gameAudio';
import { FoodListing } from '../types/replate';
import { FoodImage } from './FoodImage';

interface ListingCardProps {
  listing: FoodListing;
  onSelect: (listing: FoodListing) => void;
  onQuickReserve: (listing: FoodListing) => void;
}

export function ListingCard({ listing, onSelect, onQuickReserve }: ListingCardProps) {
  const { soundMuted } = useReplate();
  const isSoldOut = listing.status === 'sold_out' || listing.quantityAvailable <= 0;

  return (
    <article
      onClick={() => {
        playPop(soundMuted);
        onSelect(listing);
      }}
      className="group bg-white game-card rounded-3xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0_#112217] cursor-pointer"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2F7F1] border-b-2 border-[#112217]">
        <FoodImage
          src={listing.imageUrl}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#C9462B] text-white border-2 border-[#112217] text-xs font-extrabold font-mono-num -rotate-3 shadow-[2px_2px_0_#112217]">
          -{listing.discountPercent}% OFF
        </span>
        {isSoldOut && (
          <div className="absolute inset-0 bg-[#112217]/60 flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-xl bg-[#F5B700] text-[#112217] border-2 border-[#112217] text-xs font-extrabold -rotate-2 shadow-[2px_2px_0_#112217]">
              Gone Today!
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#112217]/65 mb-1 truncate">
              <span className="font-extrabold text-[#1B7A43]">{listing.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-semibold">{listing.distanceKm.toFixed(1)} km</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{listing.neighborhood}</span>
            </div>

            <h3 className="font-display text-lg font-extrabold text-[#112217] leading-snug line-clamp-1 group-hover:text-[#1B7A43] transition-colors">
              {listing.title}
            </h3>
            <p className="text-sm font-medium text-[#112217]/75 mt-0.5 line-clamp-1">
              {listing.businessName}
            </p>
          </div>

          <div className="pt-2.5 border-t-2 border-dashed border-[#112217]/12 space-y-1 text-xs text-[#112217]/80">
            <div className="flex items-center gap-1.5 truncate">
              <Calendar className="w-3.5 h-3.5 text-[#1B7A43] shrink-0" />
              <span className="truncate">
                Collect: <strong className="font-bold text-[#112217]">{formatShortDate(listing.collectionDate)}</strong> · {listing.pickupWindow}
              </span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <Clock className="w-3.5 h-3.5 text-[#C9462B] shrink-0" />
              <span className="truncate">
                Best before: <strong className="font-bold text-[#112217]">{formatShortDate(listing.bestBeforeDate)}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#1B7A43] shrink-0" />
              <span className="truncate">
                {listing.collectionPlace || listing.neighborhood}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t-2 border-[#112217]/10 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-num text-xl font-extrabold text-[#1B7A43]">
                {formatINR(listing.discountedPrice)}
              </span>
              <span className="font-mono-num text-xs text-[#112217]/45 line-through">
                {formatINR(listing.originalPrice)}
              </span>
            </div>
            <p className="text-xs font-bold text-[#C9462B] font-mono-num">
              {isSoldOut ? '0 left' : `${listing.quantityAvailable} left tonight`}
            </p>
          </div>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={(e) => {
              e.stopPropagation();
              playPop(soundMuted);
              onQuickReserve(listing);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
              isSoldOut
                ? 'bg-[#112217]/10 border-2 border-[#112217]/25 text-[#112217]/40 cursor-not-allowed'
                : 'bg-[#F5B700] text-[#112217] game-btn'
            }`}
          >
            {isSoldOut ? 'Gone' : 'Grab Box!'}
          </button>
        </div>
      </div>
    </article>
  );
}
