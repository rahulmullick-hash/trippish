import React, { memo, useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  Clock,
  Globe2,
  Link2,
  MapPin,
  Radio,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';

export const HeaderSearch: React.FC = memo(() => {
  const {
    searchInput,
    parsedQuery,
    runSearch,
    removeParsedEntity,
    clearSearch,
    isLoading,
    currency,
    setCurrency,
    roomId,
    switchRoom,
    syncStatus,
  } = useTrip();

  const [localValue, setLocalValue] = useState(searchInput);
  const [editingRoom, setEditingRoom] = useState(false);
  const [roomDraft, setRoomDraft] = useState(roomId);
  const [copiedRoom, setCopiedRoom] = useState(false);

  useEffect(() => {
    setLocalValue(searchInput);
  }, [searchInput]);

  useEffect(() => {
    setRoomDraft(roomId);
  }, [roomId]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runSearch(localValue);
  };

  const handleRoomSave = (e: React.FormEvent) => {
    e.preventDefault();
    switchRoom(roomDraft);
    setEditingRoom(false);
  };

  const handleCopyRoomLink = async () => {
    try {
      const shareUrl = new URL(window.location.href);
      shareUrl.searchParams.set('trip', roomId);
      await navigator.clipboard.writeText(shareUrl.toString());
      setCopiedRoom(true);
      setTimeout(() => setCopiedRoom(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const hasChips = Boolean(
    parsedQuery &&
      (parsedQuery.destination ||
        parsedQuery.property ||
        parsedQuery.nights ||
        parsedQuery.monthOrDates)
  );

  return (
    <header className="sticky top-0 z-40 pt-safe glass-surface-strong border-b">
      {/* WCAG 2.4.1 Skip Link */}
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Top Row: trip-ish Brand Lockup + Mobile Currency Toggle */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => void clearSearch()}
              className="group flex items-center gap-3 text-left min-h-[44px]"
              aria-label="trip-ish — Reset search and return to all stays"
            >
              <div
                aria-hidden="true"
                className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1E3A8A] via-[#2563EB] to-[#06B6D4] text-white shadow-md ring-1 ring-white/50 shrink-0"
              >
                <MapPin className="w-5 h-5 stroke-[2.5]" />
                <Sparkles className="w-3.5 h-3.5 absolute -top-1 -right-1 text-amber-300 fill-amber-300" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl sm:text-[1.625rem] font-extrabold tracking-tight leading-none">
                    <span className="text-slate-900">trip</span>
                    <span className="text-blue-700">-ish</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-300">
                    <Globe2 className="w-3 h-3" aria-hidden="true" />
                    Global Stays
                  </span>
                </div>
                <p className="text-xs text-slate-700 font-medium mt-0.5 hidden sm:block">
                  Every stay on Earth — compared across Google.com &amp; top OTAs
                </p>
              </div>
            </button>

            {/* Mobile Currency Toggle */}
            <div className="flex items-center gap-2 lg:hidden">
              <div
                role="group"
                aria-label="Display currency"
                className="inline-flex items-center p-1 rounded-xl glass-pill"
              >
                <button
                  type="button"
                  aria-pressed={currency === 'INR'}
                  onClick={() => setCurrency('INR')}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-colors ${
                    currency === 'INR'
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  ₹ INR
                </button>
                <button
                  type="button"
                  aria-pressed={currency === 'USD'}
                  onClick={() => setCurrency('USD')}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-colors ${
                    currency === 'USD'
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  $ USD
                </button>
              </div>
            </div>
          </div>

          {/* Top-Pinned Natural Language Worldwide Search Form */}
          <form
            onSubmit={handleSubmit}
            className="flex-1 max-w-xl flex items-center gap-2 p-1.5 rounded-2xl glass-pill shadow-sm focus-within:ring-2 focus-within:ring-blue-700"
            role="search"
          >
            <div className="pl-2.5 text-blue-700 shrink-0" aria-hidden="true">
              <Search className="w-5 h-5" />
            </div>
            <label htmlFor="global-hotel-search" className="visually-hidden">
              Search any hotel, city, or region worldwide
            </label>
            <input
              id="global-hotel-search"
              type="search"
              value={localValue}
              onChange={(e) => setLocalValue(e.target.value)}
              placeholder='Search any city or hotel (e.g. "hotels in Kerala for 3 nights")'
              className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-500 focus:outline-none min-h-[42px]"
            />
            {localValue && (
              <button
                type="button"
                onClick={() => {
                  setLocalValue('');
                  void clearSearch();
                }}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
                aria-label="Clear search query"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors shrink-0"
            >
              {isLoading ? 'Scouring…' : 'Search'}
            </button>
          </form>

          {/* Desktop Right Toolbar: Live Room Sync + ₹ INR / $ USD Switcher */}
          <div className="flex items-center justify-between lg:justify-end gap-2">
            {editingRoom ? (
              <form
                onSubmit={handleRoomSave}
                className="inline-flex items-center gap-1.5 glass-pill px-2.5 py-1 rounded-xl"
              >
                <Users className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                <label htmlFor="trip-room-code-input" className="visually-hidden">
                  Trip room code
                </label>
                <input
                  id="trip-room-code-input"
                  type="text"
                  value={roomDraft}
                  onChange={(e) => setRoomDraft(e.target.value)}
                  placeholder="room-code"
                  className="w-24 bg-transparent text-xs font-bold text-slate-900 focus:outline-none min-h-[34px]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-700 text-white text-xs font-bold"
                >
                  Join
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoomDraft(roomId);
                    setEditingRoom(false);
                  }}
                  className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900"
                  aria-label="Cancel editing room code"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <div className="inline-flex items-center gap-1 glass-pill pl-3 pr-1.5 py-1 rounded-xl">
                <Radio
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 shrink-0 ${
                    syncStatus === 'firebase-live' ? 'text-emerald-700' : 'text-blue-700'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setEditingRoom(true)}
                  className="min-h-[36px] px-1 text-xs font-bold text-slate-800 hover:text-blue-700 transition-colors"
                >
                  Room: #{roomId}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyRoomLink()}
                  aria-label={copiedRoom ? 'Copied room invite link' : 'Copy room invite link'}
                  className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-blue-700/10 text-blue-700 flex items-center justify-center transition-colors"
                >
                  {copiedRoom ? (
                    <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}

            <div
              role="group"
              aria-label="Display currency"
              className="hidden lg:inline-flex items-center p-1 rounded-xl glass-pill"
            >
              <button
                type="button"
                aria-pressed={currency === 'INR'}
                onClick={() => setCurrency('INR')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors ${
                  currency === 'INR'
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                aria-pressed={currency === 'USD'}
                onClick={() => setCurrency('USD')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors ${
                  currency === 'USD'
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </div>

        {/* Extracted NLP Search Chips */}
        {hasChips && parsedQuery && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
              {parsedQuery.source === 'gemini' ? 'Gemini NLP:' : 'Smart Parse:'}
            </span>

            {parsedQuery.destination && (
              <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-900 border border-blue-300">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Destination: {parsedQuery.destination}
                  {parsedQuery.correctedFrom
                    ? ` (matched from "${parsedQuery.correctedFrom}")`
                    : ''}
                </span>
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('destination')}
                  className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full hover:bg-blue-200/70 transition-colors"
                  aria-label={`Remove destination ${parsedQuery.destination}`}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </span>
            )}

            {parsedQuery.property && (
              <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-900 border border-indigo-300">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Property: {parsedQuery.property}</span>
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('property')}
                  className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full hover:bg-indigo-200/70 transition-colors"
                  aria-label={`Remove property ${parsedQuery.property}`}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </span>
            )}

            {parsedQuery.nights && (
              <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {parsedQuery.nights} {parsedQuery.nights === 1 ? 'Night' : 'Nights'}
                </span>
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('nights')}
                  className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full hover:bg-emerald-200/70 transition-colors"
                  aria-label="Remove nights filter"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </span>
            )}

            {parsedQuery.monthOrDates && (
              <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{parsedQuery.monthOrDates}</span>
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('monthOrDates')}
                  className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full hover:bg-amber-200/70 transition-colors"
                  aria-label={`Remove date ${parsedQuery.monthOrDates}`}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={() => void clearSearch()}
              className="min-h-[32px] text-xs font-bold text-slate-700 hover:text-blue-700 underline underline-offset-2 px-2 py-1 transition-colors"
            >
              Clear all
            </button>
          </div>
        )}
      </div>
    </header>
  );
});

HeaderSearch.displayName = 'HeaderSearch';
