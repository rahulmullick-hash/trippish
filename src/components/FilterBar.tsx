import React, { memo } from 'react';
import { ArrowUpDown, RotateCcw, SlidersHorizontal, Star } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import type { MinRatingFilter, SortOption } from '../types/trip';
import { formatPrice } from '../utils/currency';

const DESTINATIONS = [
  'All',
  'Goa',
  'Mumbai',
  'Manali',
  'Rishikesh',
  'Jaipur',
  'Udaipur',
  'Pondicherry',
  'Coorg',
  'Kerala',
  'Munnar',
  'Krabi',
  'Phuket',
  'Bali',
  'Singapore',
  'Dubai',
];

const MAX_BUDGET_TIERS_USD = [
  { label: 'Any Budget', value: 0 },
  { usd: 180, value: 180 },
  { usd: 240, value: 240 },
  { usd: 300, value: 300 },
];

export const FilterBar: React.FC = memo(() => {
  const {
    selectedDestination,
    setSelectedDestination,
    maxPriceUsd,
    setMaxPriceUsd,
    minRating,
    setMinRating,
    sortBy,
    setSortBy,
    resetFilters,
    currency,
    filteredProperties,
  } = useTrip();

  const hasActiveFilter =
    selectedDestination !== 'All' || maxPriceUsd > 0 || minRating > 0 || sortBy !== 'recommended';

  return (
    <section
      aria-label="Destination and price filters"
      className="glass-surface rounded-3xl p-3.5 sm:p-4 space-y-3"
    >
      {/* Top Row: Destination Quick-Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {DESTINATIONS.map((dest) => {
          const active = selectedDestination === dest;
          return (
            <button
              key={dest}
              type="button"
              onClick={() => setSelectedDestination(dest)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ease-butter shrink-0 ${
                active
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                  : 'bg-white/75 text-slate-600 hover:text-slate-900 hover:bg-white border border-slate-200/70'
              }`}
            >
              {dest}
            </button>
          );
        })}
      </div>

      {/* Bottom Row: Budget, Rating, Sort & Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
        <div className="flex flex-wrap items-center gap-2">
          {/* Max Nightly Budget */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/80 border border-slate-200/80">
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <select
              aria-label="Max nightly price"
              value={maxPriceUsd}
              onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none min-h-[28px]"
            >
              {MAX_BUDGET_TIERS_USD.map((tier) => (
                <option key={tier.value} value={tier.value}>
                  {tier.value === 0
                    ? 'Any Budget'
                    : `Up to ${formatPrice(tier.usd!, currency)}/nt`}
                </option>
              ))}
            </select>
          </div>

          {/* Min Cross-OTA Rating */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/80 border border-slate-200/80">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <select
              aria-label="Minimum guest rating"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value) as MinRatingFilter)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none min-h-[28px]"
            >
              <option value={0}>Any Rating</option>
              <option value={8.5}>8.5+ Very Good</option>
              <option value={9.0}>9.0+ Exceptional</option>
            </select>
          </div>

          {/* Sort Order */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/80 border border-slate-200/80">
            <ArrowUpDown className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <select
              aria-label="Sort properties"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none min-h-[28px]"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="rating-desc">Rating: Highest First</option>
            </select>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[34px] px-2.5 rounded-xl text-xs font-semibold text-blue-600 hover:bg-blue-600/10 inline-flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <span className="text-xs font-semibold text-slate-500">
          Showing <strong className="text-slate-800">{filteredProperties.length}</strong>{' '}
          {filteredProperties.length === 1 ? 'stay' : 'stays'}
        </span>
      </div>
    </section>
  );
});

FilterBar.displayName = 'FilterBar';
