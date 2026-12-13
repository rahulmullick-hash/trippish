import React, { memo, useEffect, useRef } from 'react';
import { Check, ExternalLink, Globe2, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { OTA_META } from '../data/properties';
import { useTrip } from '../context/TripContext';
import {
  buildGoogleWebSearchUrl,
  buildOtaDealUrl,
  openExternalDealUrl,
} from '../services/linkHandoff';
import { formatPrice } from '../utils/currency';
import { formatShortHumanDate } from '../utils/dates';

export const DealsModal: React.FC = memo(() => {
  const {
    selectedDealProperty,
    setSelectedDealProperty,
    parsedQuery,
    currency,
    dateRange,
    activeNights,
  } = useTrip();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);

  // Open/close native <dialog> using showModal() per Modern Web Guidance
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedDealProperty) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedDealProperty]);

  // Sync React state when native <dialog> closes via Esc, mobile back gesture, or light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      setSelectedDealProperty(null);
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [setSelectedDealProperty]);

  // Fallback light-dismiss for browsers without native HTMLDialogElement.prototype.closedBy
  const isOutsideDialogBox = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    pressedOutsideRef.current = isOutsideDialogBox(e);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDialogElement>) => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    if (pressedOutsideRef.current && isOutsideDialogBox(e)) {
      dialogRef.current?.close();
    }
    pressedOutsideRef.current = false;
  };

  const nights = activeNights > 0 ? activeNights : 1;
  const googleWebUrl = selectedDealProperty
    ? buildGoogleWebSearchUrl(selectedDealProperty, parsedQuery, dateRange)
    : '#';

  return (
    <dialog
      ref={dialogRef}
      id="deals-comparison-dialog"
      aria-labelledby="deals-modal-title"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="w-full sm:max-w-2xl max-h-[90vh] m-auto mb-0 sm:mb-auto p-5 sm:p-6 pb-safe rounded-t-3xl sm:rounded-3xl glass-surface-strong text-slate-900 shadow-2xl"
    >
      {selectedDealProperty && (
        <div>
          <div
            aria-hidden="true"
            className="w-10 h-1 bg-slate-300 rounded-full mx-auto mb-4 sm:hidden"
          />

          {/* Header (Native modal uses h1 per Modern Web Guidance dialog rule) */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-300">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-blue-800 mb-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Google Hotels + Multi-OTA Comparison
              </span>
              <h1 id="deals-modal-title" className="text-xl font-extrabold text-slate-950">
                {selectedDealProperty.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                {selectedDealProperty.location} • {formatShortHumanDate(dateRange.checkIn)} –{' '}
                {formatShortHumanDate(dateRange.checkOut)} ({nights}{' '}
                {nights === 1 ? 'night' : 'nights'}, {dateRange.adults}{' '}
                {dateRange.adults === 1 ? 'adult' : 'adults'}, {dateRange.rooms}{' '}
                {dateRange.rooms === 1 ? 'room' : 'rooms'})
              </p>
            </div>

            <form method="dialog">
              <button
                type="submit"
                autoFocus
                aria-label="Close live deals dialog"
                className="min-w-[44px] min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Semantic List of OTA & Google Hotels Deals */}
          <ul role="list" className="mt-4 space-y-3">
            {selectedDealProperty.deals.map((deal) => {
              const meta = OTA_META[deal.ota];
              const dealUrl = buildOtaDealUrl(deal.ota, selectedDealProperty, parsedQuery, dateRange);
              const totalStay = (deal.pricePerNight + deal.taxesAndFees) * nights;

              return (
                <li
                  key={deal.ota}
                  className={`rounded-2xl p-4 border ${
                    deal.isBestDeal
                      ? 'bg-blue-50/90 border-blue-500 shadow-sm'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                        >
                          {meta.name}
                        </span>
                        {deal.isBestDeal && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-700 text-white">
                            Best Value
                          </span>
                        )}
                        <span className="text-xs font-bold text-amber-800">
                          {deal.availability}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-700">
                        <ShieldCheck
                          className="w-4 h-4 text-emerald-700 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{deal.cancellationPolicy}</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {deal.perks.map((perk) => (
                          <span
                            key={perk}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-300"
                          >
                            <Check className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                            <span>{perk}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-300">
                      <div className="sm:text-right">
                        <div className="text-2xl font-extrabold text-slate-950 leading-none">
                          {formatPrice(deal.pricePerNight, currency)}
                          <span className="text-xs font-semibold text-slate-700"> /night</span>
                        </div>
                        <div className="text-xs text-slate-700 mt-1">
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
                        className="min-h-[44px] px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors shrink-0"
                      >
                        <span>
                          {deal.ota === 'google'
                            ? 'Open Google Hotels'
                            : `Book on ${meta.shortName}`}
                        </span>
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Direct Google.com Web Search Footer */}
          <div className="mt-4 pt-4 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
              <Globe2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
              <span>
                Want official hotel phone numbers, direct websites, or regional portals?
              </span>
            </div>
            <a
              href={googleWebUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => openExternalDealUrl(googleWebUrl, e)}
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Search on Google.com</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
});

DealsModal.displayName = 'DealsModal';
