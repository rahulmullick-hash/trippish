import React, { memo } from 'react';
import {
  CalendarCheck,
  CalendarDays,
  Columns2,
  LayoutGrid,
  Map as MapIcon,
  Users,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import type { ExploreViewMode } from '../types/trip';
import { addDaysPlain, formatShortHumanDate, getTodayPlainIso } from '../utils/dates';

const VIEW_MODES: {
  id: ExploreViewMode;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { id: 'grid', label: 'Cards', icon: LayoutGrid },
  { id: 'split', label: 'Split', icon: Columns2 },
  { id: 'map', label: 'Map', icon: MapIcon },
];

export const DateAndMapBar: React.FC = memo(() => {
  const {
    dateRange,
    setCheckIn,
    setCheckOut,
    setAdults,
    setRooms,
    activeNights,
    syncDatesToItinerary,
    exploreViewMode,
    setExploreViewMode,
  } = useTrip();

  const todayIso = getTodayPlainIso();
  const minCheckOut = addDaysPlain(dateRange.checkIn, 1);

  return (
    <div className="glass-surface rounded-3xl p-3.5 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
      {/* Left: Check-in, Check-out, Nights Pill, Guests & Rooms */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white border border-slate-300">
          <CalendarDays className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          <label htmlFor="trip-checkin-date" className="text-xs font-bold text-slate-700">
            Check-in:
          </label>
          <input
            id="trip-checkin-date"
            type="date"
            min={todayIso}
            value={dateRange.checkIn}
            onChange={(e) => {
              if (e.target.value) setCheckIn(e.target.value);
            }}
            className="bg-transparent text-xs sm:text-sm font-extrabold text-slate-900 min-h-[30px]"
          />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white border border-slate-300">
          <CalendarDays className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          <label htmlFor="trip-checkout-date" className="text-xs font-bold text-slate-700">
            Check-out:
          </label>
          <input
            id="trip-checkout-date"
            type="date"
            min={minCheckOut}
            value={dateRange.checkOut}
            onChange={(e) => {
              if (e.target.value) setCheckOut(e.target.value);
            }}
            className="bg-transparent text-xs sm:text-sm font-extrabold text-slate-900 min-h-[30px]"
          />
        </div>

        <span className="inline-flex items-center px-3 py-1.5 rounded-2xl bg-blue-50 text-blue-900 border border-blue-300 text-xs font-extrabold">
          {formatShortHumanDate(dateRange.checkIn)} – {formatShortHumanDate(dateRange.checkOut)} •{' '}
          {activeNights} {activeNights === 1 ? 'Night' : 'Nights'}
        </span>

        {/* Guests & Rooms */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white border border-slate-300">
          <Users className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          <label htmlFor="trip-adults-select" className="text-xs font-bold text-slate-700">
            Guests:
          </label>
          <select
            id="trip-adults-select"
            value={dateRange.adults}
            onChange={(e) => setAdults(Number(e.target.value))}
            className="bg-transparent text-xs sm:text-sm font-extrabold text-slate-900 min-h-[28px]"
          >
            {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'Adult' : 'Adults'}
              </option>
            ))}
          </select>

          <span className="text-slate-300" aria-hidden="true">
            |
          </span>

          <label htmlFor="trip-rooms-select" className="text-xs font-bold text-slate-700">
            Rooms:
          </label>
          <select
            id="trip-rooms-select"
            value={dateRange.rooms}
            onChange={(e) => setRooms(Number(e.target.value))}
            className="bg-transparent text-xs sm:text-sm font-extrabold text-slate-900 min-h-[28px]"
          >
            {[1, 2, 3, 4, 5, 6].map((r) => (
              <option key={r} value={r}>
                {r} {r === 1 ? 'Room' : 'Rooms'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right: Sync Dates to Itinerary + Cards / Split / Map View Switcher */}
      <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2">
        <button
          type="button"
          onClick={syncDatesToItinerary}
          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-400 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <CalendarCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          <span>Sync Dates to Itinerary</span>
        </button>

        <div
          role="group"
          aria-label="Explore layout view"
          className="inline-flex items-center p-1 rounded-2xl bg-slate-200/75 border border-slate-300"
        >
          {VIEW_MODES.map(({ id, label, icon: Icon }) => {
            const active = exploreViewMode === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setExploreViewMode(id)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

DateAndMapBar.displayName = 'DateAndMapBar';
