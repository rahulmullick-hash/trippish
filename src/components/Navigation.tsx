import React, { memo } from 'react';
import { CalendarDays, Compass, Heart } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import type { TabId } from '../types/trip';

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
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
      aria-label="Primary navigation"
      className="hidden md:flex items-center justify-between gap-4 max-w-6xl mx-auto px-6 pt-5 pb-1"
    >
      <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl glass-surface">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative min-h-[44px] px-5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-200 ease-butter ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              {id === 'shortlist' && shortlistIds.length > 0 && (
                <span
                  data-testid="shortlist-badge-desktop"
                  className={`ml-0.5 px-2 py-0.5 text-xs font-bold rounded-full transition-colors ${
                    isActive ? 'bg-white/25 text-white' : 'bg-blue-600 text-white'
                  }`}
                >
                  {shortlistIds.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-xs font-medium text-slate-500 hidden lg:block">
        Comparing <span className="text-slate-700 font-semibold">Google Hotels</span>,{' '}
        <span className="text-slate-700 font-semibold">Booking.com</span>,{' '}
        <span className="text-slate-700 font-semibold">MakeMyTrip</span> &amp;{' '}
        <span className="text-slate-700 font-semibold">Agoda</span> worldwide
      </div>
    </nav>
  );
});

DesktopNavigation.displayName = 'DesktopNavigation';

export const MobileBottomNavigation: React.FC = memo(() => {
  const { activeTab, setActiveTab, shortlistIds } = useTrip();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-safe glass-surface-strong border-t border-white/80"
    >
      <div className="grid grid-cols-3 gap-1 px-3 py-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all duration-200 ease-butter active:scale-95 ${
                isActive ? 'text-blue-600 bg-blue-600/10' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {id === 'shortlist' && shortlistIds.length > 0 && (
                  <span
                    data-testid="shortlist-badge-mobile"
                    className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm"
                  >
                    {shortlistIds.length}
                  </span>
                )}
              </div>
              <span className={`text-[11px] ${isActive ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});

MobileBottomNavigation.displayName = 'MobileBottomNavigation';
