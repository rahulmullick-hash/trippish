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
    <header className="sticky top-0 z-40 pt-safe glass-surface-strong border-b border-white/80 transition-all duration-300 ease-butter">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Top Row: Elevated trip-ish Brand Lockup + Mobile Currency Toggle */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => void clearSearch()}
              className="group flex items-center gap-3 text-left min-h-[44px] focus:outline-none"
              aria-label="trip-ish home"
            >
              {/* Upgraded Layered Squircle Brand Emblem */}
              <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1E3A8A] via-[#2563EB] to-[#06B6D4] text-white shadow-lg shadow-blue-600/25 ring-1 ring-white/50 transition-transform duration-300 ease-butter group-hover:scale-105 group-active:scale-95 shrink-0">
                <div className="absolute inset-[1px] rounded-[15px] bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
                <MapPin className="w-5 h-5 stroke-[2.5] drop-shadow-sm" />
                <Sparkles className="w-3.5 h-3.5 absolute -top-1 -right-1 text-amber-300 fill-amber-300 drop-shadow" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl sm:text-[26px] font-extrabold tracking-tight leading-none">
                    <span className="text-slate-900">trip</span>
                    <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent">
                      -ish
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gradient-to-r from-blue-600/10 to-cyan-500/10 text-blue-700 border border-blue-500/20">
                    <Globe2 className="w-2.5 h-2.5" />
                    global stays
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5 hidden sm:block">
                  Every stay on Earth — compared across Google.com &amp; top OTAs
                </p>
              </div>
            </button>

            {/* Mobile Currency Toggle */}
            <div className="flex items-center gap-2 lg:hidden">
              <div
                role="group"
                aria-label="Currency selector"
                className="inline-flex items-center p-1 rounded-xl glass-pill"
              >
                <button
                  type="button"
                  onClick={() => setCurrency('INR')}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition-all ${
                    currency === 'INR'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ₹ INR
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition-all ${
                    currency === 'USD'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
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
            className="flex-1 max-w-xl flex items-center gap-2 p-1.5 rounded-2xl glass-pill shadow-sm focus-within:ring-2 focus-within:ring-blue-500/35 focus-within:border-blue-400/60 transition-all duration-200"
            role="search"
          >
            <div className="pl-2.5 text-blue-600 shrink-0">
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <input
              type="text"
              value={localValue}
              onChange={(e) => setLocalValue(e.target.value)}
              placeholder='Search any hotel or city worldwide (e.g. "resorts in Shimla for 3 nights")'
              aria-label="Search any hotel or city worldwide in natural language"
              className="w-full bg-transparent text-sm sm:text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none min-h-[40px]"
            />
            {localValue && (
              <button
                type="button"
                onClick={() => {
                  setLocalValue('');
                  void clearSearch();
                }}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                aria-label="Clear search text"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.97] disabled:opacity-60 text-white text-sm font-semibold shadow-sm shadow-blue-600/25 transition-all duration-200 ease-butter shrink-0"
            >
              {isLoading ? 'Discovering…' : 'Search'}
            </button>
          </form>

          {/* Desktop Right Toolbar: Live Room Sync + ₹ INR / $ USD Switcher */}
          <div className="flex items-center justify-between lg:justify-end gap-2">
            {editingRoom ? (
              <form
                onSubmit={handleRoomSave}
                className="inline-flex items-center gap-1.5 glass-pill px-2 py-1 rounded-xl"
              >
                <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <input
                  type="text"
                  value={roomDraft}
                  onChange={(e) => setRoomDraft(e.target.value)}
                  placeholder="room-code"
                  aria-label="Trip room code"
                  className="w-24 bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold"
                >
                  Join
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoomDraft(roomId);
                    setEditingRoom(false);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Cancel room edit"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <div className="inline-flex items-center gap-1 glass-pill pl-2.5 pr-1.5 py-1 rounded-xl">
                <span
                  title={
                    syncStatus === 'firebase-live'
                      ? 'Cloud Firestore real-time sync active'
                      : 'Real-time local room sync active'
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700"
                >
                  <Radio
                    className={`w-3.5 h-3.5 ${
                      syncStatus === 'firebase-live'
                        ? 'text-emerald-600 animate-pulse'
                        : 'text-blue-600'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setEditingRoom(true)}
                    className="hover:text-blue-600 transition-colors"
                    title="Switch or join a shared trip room"
                  >
                    Room: #{roomId}
                  </button>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyRoomLink()}
                  aria-label="Copy room invite link"
                  title="Copy room invite link"
                  className="min-w-[32px] min-h-[32px] rounded-lg hover:bg-blue-600/10 text-blue-600 flex items-center justify-center transition-colors"
                >
                  {copiedRoom ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}

            <div
              role="group"
              aria-label="Desktop currency selector"
              className="hidden lg:inline-flex items-center p-1 rounded-xl glass-pill"
            >
              <button
                type="button"
                onClick={() => setCurrency('INR')}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition-all ${
                  currency === 'INR'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition-all ${
                  currency === 'USD'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </div>

        {/* Extracted NLP Search Chips */}
        {hasChips && parsedQuery && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 animate-fade-up">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
              <Sparkles className="w-3 h-3 text-blue-600" />
              {parsedQuery.source === 'gemini' ? 'Gemini NLP' : 'Smart Parse'}
            </span>

            {parsedQuery.destination && (
              <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-semibold bg-blue-600/10 text-blue-700 border border-blue-500/25">
                <MapPin className="w-3.5 h-3.5" />
                Destination: {parsedQuery.destination}
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('destination')}
                  className="p-0.5 rounded-full hover:bg-blue-600/20 transition-colors"
                  aria-label="Remove destination filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {parsedQuery.property && (
              <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-semibold bg-indigo-600/10 text-indigo-700 border border-indigo-500/25">
                <Building2 className="w-3.5 h-3.5" />
                Property: {parsedQuery.property}
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('property')}
                  className="p-0.5 rounded-full hover:bg-indigo-600/20 transition-colors"
                  aria-label="Remove property filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {parsedQuery.nights && (
              <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-semibold bg-emerald-600/10 text-emerald-700 border border-emerald-500/25">
                <Clock className="w-3.5 h-3.5" />
                {parsedQuery.nights} {parsedQuery.nights === 1 ? 'Night' : 'Nights'}
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('nights')}
                  className="p-0.5 rounded-full hover:bg-emerald-600/20 transition-colors"
                  aria-label="Remove nights filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {parsedQuery.monthOrDates && (
              <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-800 border border-amber-500/30">
                <Calendar className="w-3.5 h-3.5" />
                {parsedQuery.monthOrDates}
                <button
                  type="button"
                  onClick={() => void removeParsedEntity('monthOrDates')}
                  className="p-0.5 rounded-full hover:bg-amber-500/25 transition-colors"
                  aria-label="Remove dates filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={() => void clearSearch()}
              className="text-xs font-semibold text-slate-500 hover:text-blue-600 underline underline-offset-2 px-1.5 py-1 transition-colors"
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
