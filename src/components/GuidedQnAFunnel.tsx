import React, { memo, useMemo, useState } from 'react';
import {
  ArrowDown,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import type { StayVibe } from '../types/trip';
import { formatPrice } from '../utils/currency';

const VIBE_OPTIONS: { id: StayVibe; label: string; hint: string }[] = [
  { id: 'all', label: 'Keep All Vibes', hint: 'Do not eliminate by vibe' },
  { id: 'waterfront', label: 'Beach, Lake & Backwaters', hint: 'Coastline, rivers & lagoons' },
  { id: 'hills-nature', label: 'Hills, Tea & Nature', hint: 'Mountains, forests & estates' },
  { id: 'luxury-resort', label: 'Luxury Resorts & Spas', hint: '5-star & landmark retreats' },
  { id: 'heritage-boutique', label: 'Boutique, Heritage & Homestays', hint: 'Havelis, inns & villas' },
];

const BUDGET_CAPS_USD = [
  { usd: 0, label: 'No Budget Cap' },
  { usd: 110, label: 'Value Stays' },
  { usd: 190, label: 'Mid-Range Cap' },
  { usd: 290, label: 'Upscale Cap' },
];

export const GuidedQnAFunnel: React.FC = memo(() => {
  const {
    properties,
    filteredProperties,
    currency,
    selectedVibe,
    setSelectedVibe,
    maxPriceUsd,
    setMaxPriceUsd,
    minRating,
    setMinRating,
    requireFreeCancellation,
    setRequireFreeCancellation,
    requireBreakfast,
    setRequireBreakfast,
    eliminatedSubHubs,
    toggleEliminateSubHub,
    eliminatedPropertyIds,
    undoLastElimination,
    restoreAllEliminated,
    totalEliminatedCount,
    parsedQuery,
  } = useTrip();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isExpanded, setIsExpanded] = useState(true);

  // Extract distinct sub-hubs (areas/cities) present in the current discovered results
  const subHubCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of properties) {
      if (eliminatedPropertyIds.includes(p.id)) continue;
      const hub = p.subHub || p.destination;
      if (!hub) continue;
      counts.set(hub, (counts.get(hub) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [properties, eliminatedPropertyIds]);

  const vibeCounts = useMemo(() => {
    const map: Record<StayVibe, number> = {
      all: properties.length,
      waterfront: 0,
      'hills-nature': 0,
      'luxury-resort': 0,
      'heritage-boutique': 0,
    };
    for (const p of properties) {
      if (p.vibe) map[p.vibe] = (map[p.vibe] ?? 0) + 1;
    }
    return map;
  }, [properties]);

  if (properties.length <= 1) return null;

  const destinationTitle = parsedQuery?.destination || 'your trip';

  return (
    <div className="glass-surface rounded-3xl p-4 sm:p-5 border border-blue-500/30 space-y-4">
      {/* Top Bar: Conversational Header + Remaining/Eliminated Counters + Scroll Anytime Anchor */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="w-10 h-10 rounded-2xl bg-blue-700 text-white flex items-center justify-center shrink-0 shadow-sm"
          >
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              Narrow down {properties.length} stays via quick Q&amp;A
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Eliminate what doesn&apos;t fit step by step—or scroll all{' '}
              <strong className="text-slate-900">{filteredProperties.length}</strong> active
              options right below at any time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {eliminatedPropertyIds.length > 0 && (
            <button
              type="button"
              onClick={undoLastElimination}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/30 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo last dismiss</span>
            </button>
          )}

          {totalEliminatedCount > 0 && (
            <button
              type="button"
              onClick={restoreAllEliminated}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300/80 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restore {totalEliminatedCount} eliminated</span>
            </button>
          )}

          <a
            href="#stays-results-heading"
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <span>Scroll {filteredProperties.length} stays</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-controls="qna-funnel-panel"
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:text-slate-900 text-xs font-bold inline-flex items-center gap-1 transition-colors"
          >
            <span>{isExpanded ? 'Hide Q&A' : 'Open Q&A'}</span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div id="qna-funnel-panel" className="pt-3 border-t border-slate-300/70 space-y-4">
          {/* 4-Question Step Selector Pills */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Q&A narrowing steps">
            {[
              { num: 1 as const, title: '1. Stay Vibe' },
              { num: 2 as const, title: '2. Nightly Budget' },
              { num: 3 as const, title: '3. Areas to Keep / Cross Off' },
              { num: 4 as const, title: '4. Must-Haves' },
            ].map((q) => {
              const isCurrent = step === q.num;
              return (
                <button
                  key={q.num}
                  type="button"
                  onClick={() => setStep(q.num)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    isCurrent
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {q.title}
                </button>
              );
            })}
          </div>

          {/* Question 1: Stay Vibe Elimination */}
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-900">
                Q1: Which setting or vibe fits {destinationTitle}?{' '}
                <span className="font-normal text-slate-600">
                  (Selecting one eliminates non-matching vibes)
                </span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {VIBE_OPTIONS.map((opt) => {
                  const active = selectedVibe === opt.id;
                  const count = vibeCounts[opt.id] ?? 0;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedVibe(opt.id);
                        setStep(2);
                      }}
                      className={`min-h-[56px] p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                          : 'bg-white hover:bg-blue-50/70 text-slate-800 border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="text-xs sm:text-sm font-bold">{opt.label}</span>
                        <span
                          className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                            active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {count}
                        </span>
                      </div>
                      <span
                        className={`text-xs mt-1 ${
                          active ? 'text-blue-100' : 'text-slate-600'
                        }`}
                      >
                        {opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question 2: Nightly Budget Cap Elimination */}
          {step === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-900">
                Q2: What&apos;s your comfortable nightly room cap?{' '}
                <span className="font-normal text-slate-600">
                  (Eliminates stays priced above your ceiling)
                </span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {BUDGET_CAPS_USD.map((tier) => {
                  const active = maxPriceUsd === tier.usd;
                  const matchingCount = properties.filter(
                    (p) =>
                      !eliminatedPropertyIds.includes(p.id) &&
                      (selectedVibe === 'all' || !p.vibe || p.vibe === selectedVibe) &&
                      (tier.usd === 0 || p.basePricePerNight <= tier.usd)
                  ).length;

                  return (
                    <button
                      key={tier.usd}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setMaxPriceUsd(tier.usd);
                        setStep(3);
                      }}
                      className={`min-h-[56px] p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                          : 'bg-white hover:bg-blue-50/70 text-slate-800 border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="text-xs sm:text-sm font-bold">
                          {tier.usd === 0
                            ? 'Keep All Budgets'
                            : `Up to ${formatPrice(tier.usd, currency)}/nt`}
                        </span>
                        <span
                          className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                            active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {matchingCount}
                        </span>
                      </div>
                      <span
                        className={`text-xs mt-1 ${
                          active ? 'text-blue-100' : 'text-slate-600'
                        }`}
                      >
                        {tier.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question 3: Sub-Areas / Hubs to Eliminate */}
          {step === 3 && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  Q3: Tap any area below to cross it off{' '}
                  <span className="font-normal text-slate-600">
                    (tap again anytime to bring it back):
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="self-start sm:self-auto min-h-[38px] px-3.5 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <span>Next: Must-Haves</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {subHubCounts.length > 1 ? (
                <div className="flex flex-wrap items-center gap-2">
                  {subHubCounts.map(([hub, count]) => {
                    const isEliminated = eliminatedSubHubs.includes(hub);
                    return (
                      <button
                        key={hub}
                        type="button"
                        aria-pressed={isEliminated}
                        onClick={() => toggleEliminateSubHub(hub)}
                        className={`min-h-[42px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
                          isEliminated
                            ? 'bg-rose-50 text-rose-800 border-rose-300 line-through'
                            : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
                        }`}
                      >
                        <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {hub} ({count})
                        </span>
                        {isEliminated ? (
                          <RotateCcw className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
                        ) : (
                          <X className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-slate-600">
                  All current options are concentrated in {destinationTitle}. Continue to Step 4 to
                  filter by cancellation &amp; meal perks!
                </p>
              )}
            </div>
          )}

          {/* Question 4: Must-Have Perks & Rating Floor */}
          {step === 4 && (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-900">
                Q4: Which deal protections or ratings are non-negotiable?{' '}
                <span className="font-normal text-slate-600">
                  (Toggle any requirement to eliminate the rest)
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  aria-pressed={requireFreeCancellation}
                  onClick={() => setRequireFreeCancellation(!requireFreeCancellation)}
                  className={`min-h-[44px] px-4 rounded-2xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
                    requireFreeCancellation
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Free Cancellation Required</span>
                </button>

                <button
                  type="button"
                  aria-pressed={requireBreakfast}
                  onClick={() => setRequireBreakfast(!requireBreakfast)}
                  className={`min-h-[44px] px-4 rounded-2xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
                    requireBreakfast
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Breakfast / Meals Included</span>
                </button>

                <button
                  type="button"
                  aria-pressed={minRating === 9.0}
                  onClick={() => setMinRating(minRating === 9.0 ? 0 : 9.0)}
                  className={`min-h-[44px] px-4 rounded-2xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
                    minRating === 9.0
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Top-Rated Only (9.0+ / 4.5★+)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

GuidedQnAFunnel.displayName = 'GuidedQnAFunnel';
