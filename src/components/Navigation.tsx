import React, { memo } from 'react';
import { CalendarDays, Compass, Heart } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import type { TabId } from '../types/trip';

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'shortlist', label: 'Shortlist', icon: Heart },
  { id: 'itinerary', label: 'Itinerary', icon: CalendarDays },
];

export const DesktopNavigation: React.FC = memo(() => {
  const { activeTab, setActiveTab, shortlistIds } = useTrip();

  return (
    <nav
      aria-label="Primary"
      className="hidden md:flex items-center justify-between gap-4 max-w-6xl mx-auto px-6 pt-5 pb-1"
    >
      <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl glass-surface">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveTab(id)}
              className={`relative min-h-[44px] px-5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors ${
                isActive
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden />
              <span>{label}</span>
              {id === 'shortlist' && shortlistIds.length > 0 && (
                <span
                  data-testid="shortlist-badge-desktop"
                  className={`ml-0.5 px-2 py-0.5 text-xs font-extrabold rounded-full ${
                    isActive ? 'bg-white/25 text-white' : 'bg-blue-700 text-white'
                  }`}
                >
                  {shortlistIds.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-xs font-medium text-slate-700 hidden lg:block">
        Comparing <strong className="text-slate-900">Google Hotels</strong>,{' '}
        <strong className="text-slate-900">Booking.com</strong>,{' '}
        <strong className="text-slate-900">MakeMyTrip</strong> &amp;{' '}
        <strong className="text-slate-900">Agoda</strong> worldwide
      </p>
    </nav>
  );
});

DesktopNavigation.displayName = 'DesktopNavigation';

export const MobileBottomNavigation: React.FC = memo(() => {
  const { activeTab, setActiveTab, shortlistIds } = useTrip();

  return (
    <nav
      aria-label="Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-safe glass-surface-strong border-t"
    >
      <div className="grid grid-cols-3 gap-1 px-3 py-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveTab(id)}
              className={`relative min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive
                  ? 'text-blue-800 bg-blue-700/12 font-extrabold'
                  : 'text-slate-700 hover:text-slate-950 font-semibold'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[2]'}`} aria-hidden />
                {id === 'shortlist' && shortlistIds.length > 0 && (
                  <span
                    data-testid="shortlist-badge-mobile"
                    className="absolute -top-1.5 -right-3 min-w-[20px] min-h-[20px] px-1 rounded-full bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center shadow-sm"
                  >
                    {shortlistIds.length}
                  </span>
                )}
              </div>
              <span className="text-xs">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});

MobileBottomNavigation.displayName = 'MobileBottomNavigation';
