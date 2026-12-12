import React, { memo, useEffect } from 'react';
import { Check, ExternalLink, Globe2, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { OTA_META } from '../data/properties';
import { useTrip } from '../context/TripContext';
import {
  buildGoogleWebSearchUrl,
  buildOtaDealUrl,
  openExternalDealUrl,
} from '../services/linkHandoff';
import { formatPrice } from '../utils/currency';

export const DealsModal: React.FC = memo(() => {
  const { selectedDealProperty, setSelectedDealProperty, parsedQuery, currency } = useTrip();

  useEffect(() => {
    if (!selectedDealProperty) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedDealProperty(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDealProperty, setSelectedDealProperty]);

  if (!selectedDealProperty) return null;

  const nights = parsedQuery?.nights && parsedQuery.nights > 0 ? parsedQuery.nights : 1;
  const googleWebUrl = buildGoogleWebSearchUrl(selectedDealProperty, parsedQuery);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deals-modal-title"
      onClick={() => setSelectedDealProperty(null)}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto glass-surface-strong rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="w-10 h-1 bg-slate-300/90 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/70">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Google Hotels + Multi-OTA Comparison
            </span>
            <h2 id="deals-modal-title" className="text-xl font-extrabold text-slate-900">
              {selectedDealProperty.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {selectedDealProperty.location}
              {parsedQuery?.monthOrDates ? ` • ${parsedQuery.monthOrDates}` : ''}
              {nights > 1 ? ` • ${nights} nights` : ' • per night'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDealProperty(null)}
            aria-label="Close deals modal"
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-slate-100/80 hover:bg-slate-200/80 text-slate-600 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Deals List (Google Hotels, Booking.com, MakeMyTrip, Agoda) */}
        <div className="mt-4 space-y-3">
          {selectedDealProperty.deals.map((deal) => {
            const meta = OTA_META[deal.ota];
            const dealUrl = buildOtaDealUrl(deal.ota, selectedDealProperty, parsedQuery);
            const totalStay = (deal.pricePerNight + deal.taxesAndFees) * nights;

            return (
              <div
                key={deal.ota}
                className={`rounded-2xl p-4 border transition-all duration-200 ${
                  deal.isBestDeal
                    ? 'bg-gradient-to-r from-blue-50/90 via-white/90 to-emerald-50/60 border-blue-400/50 shadow-sm'
                    : 'bg-white/75 border-slate-200/80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                      >
                        {meta.name}
                      </span>
                      {deal.isBestDeal && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white">
                          Best Value
                        </span>
                      )}
                      <span className="text-xs font-semibold text-amber-700">
                        {deal.availability}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{deal.cancellationPolicy}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {deal.perks.map((perk) => (
                        <span
                          key={perk}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 bg-slate-100/90 px-2 py-0.5 rounded-md"
                        >
                          <Check className="w-3 h-3 text-blue-600" />
                          {perk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Price + Synchronous Direct <a> Deep-Link */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                    <div className="sm:text-right">
                      <div className="text-2xl font-extrabold text-slate-900 leading-none">
                        {formatPrice(deal.pricePerNight, currency)}
                        <span className="text-xs font-medium text-slate-500"> /night</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        +{formatPrice(deal.taxesAndFees, currency)} taxes • Total{' '}
                        {formatPrice(totalStay, currency)} ({nights}{' '}
                        {nights === 1 ? 'night' : 'nights'})
                      </div>
                    </div>

                    <a
                      href={dealUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => openExternalDealUrl(dealUrl, e)}
                      className="min-h-[44px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.97] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 transition-all duration-200 ease-butter shrink-0"
                    >
                      <span>
                        {deal.ota === 'google'
                          ? 'Open Google Hotels'
                          : `Book on ${meta.shortName}`}
                      </span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Direct Google.com Web Search Footer */}
        <div className="mt-4 pt-4 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Globe2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Want direct hotel contact details, official websites, or smaller regional portals?
            </span>
          </div>
          <a
            href={googleWebUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => openExternalDealUrl(googleWebUrl, e)}
            className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>Search on Google.com</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
});

DealsModal.displayName = 'DealsModal';
