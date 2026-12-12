import React, { memo } from 'react';
import { ArrowUpDown, RotateCcw, SlidersHorizontal, Star } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import type { MinRatingFilter, SortOption } from '../types/trip';
import { formatPrice } from '../utils/currency';

const DESTINATIONS = [
  'All',
  'Kerala',
  'Goa',
  'Mumbai',
  'Manali',
  'Rishikesh',
  'Jaipur',
  'Udaipur',
  'Pondicherry',
  'Coorg',
  'Munnar',
  'Krabi',
  'Phuket',
  'Bali',
  'Singapore',
  'Dubai',
];

const MAX_BUDGET_TIERS_USD = [
  { label: 'Any Budget', value: 0 },
  { usd: 110, value: 110 },
  { usd: 190, value: 190 },
  { usd: 290, value: 290 },
];

export const FilterBar: React.FC = memo(() => {
  const {
    selectedDestination,
    selectDestinationPill,
    maxPriceUsd,
    setMaxPriceUsd,
    minRating,
    setMinRating,
    sortBy,
    setSortBy,
    resetFilters,
    currency,
    filteredProperties,
    properties,
    totalEliminatedCount,
  } = useTrip();

  const hasActiveFilter =
    selectedDestination !== 'All' ||
    maxPriceUsd > 0 ||
    minRating > 0 ||
    sortBy !== 'recommended' ||
    totalEliminatedCount > 0;

  return (
    <div className="glass-surface rounded-3xl p-3.5 sm:p-4 space-y-3">
      {/* Top Row: Destination Quick-Pills (triggers live deep web scouring!) */}
      <div
        role="group"
        aria-label="Popular destinations"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {DESTINATIONS.map((dest) => {
          const active = selectedDestination === dest;
          return (
            <button
              key={dest}
              type="button"
              aria-pressed={active}
              onClick={() => void selectDestinationPill(dest)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors shrink-0 ${
                active
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border border-slate-300'
              }`}
            >
              {dest}
            </button>
          );
        })}
      </div>

      {/* Bottom Row: Explicitly Labeled Budget, Rating, Sort Controls & Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-slate-300/70">
        <div className="flex flex-wrap items-center gap-2">
          {/* Max Nightly Budget */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300">
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
            <label htmlFor="filter-max-budget" className="text-xs font-bold text-slate-700">
              Budget:
            </label>
            <select
              id="filter-max-budget"
              value={maxPriceUsd}
              onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
              className="bg-transparent text-xs sm:text-sm font-bold text-slate-900 focus:outline-none min-h-[28px]"
            >
              {MAX_BUDGET_TIERS_USD.map((tier) => (
                <option key={tier.value} value={tier.value}>
                  {tier.value === 0
                    ? 'Any'
                    : `Up to ${formatPrice(tier.usd!, currency)}/nt`}
                </option>
              ))}
            </select>
          </div>

          {/* Min Cross-OTA Rating */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300">
            <Star
              className="w-3.5 h-3.5 text-amber-600 fill-amber-500 shrink-0"
              aria-hidden="true"
            />
            <label htmlFor="filter-min-rating" className="text-xs font-bold text-slate-700">
              Rating:
            </label>
            <select
              id="filter-min-rating"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value) as MinRatingFilter)}
              className="bg-transparent text-xs sm:text-sm font-bold text-slate-900 focus:outline-none min-h-[28px]"
            >
              <option value={0}>Any</option>
              <option value={8.5}>8.5+ Very Good</option>
              <option value={9.0}>9.0+ Exceptional</option>
            </select>
          </div>

          {/* Sort Order */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
            <label htmlFor="filter-sort-order" className="text-xs font-bold text-slate-700">
              Sort:
            </label>
            <select
              id="filter-sort-order"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs sm:text-sm font-bold text-slate-900 focus:outline-none min-h-[28px]"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="rating-desc">Rating: Highest First</option>
            </select>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[38px] px-3 rounded-xl text-xs font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-300 inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset All</span>
            </button>
          )}
        </div>

        <p className="text-xs sm:text-sm font-semibold text-slate-700">
          Showing <strong className="text-slate-950">{filteredProperties.length}</strong> of{' '}
          <strong className="text-slate-950">{properties.length}</strong>{' '}
          {properties.length === 1 ? 'stay' : 'stays'}
        </p>
      </div>
    </div>
  );
});

FilterBar.displayName = 'FilterBar';
