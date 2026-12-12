import React, { useEffect } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Compass, ExternalLink, Search, Sparkles } from 'lucide-react';
import { DealsModal } from './components/DealsModal';
import { FilterBar } from './components/FilterBar';
import { GlobalSearchBanner } from './components/GlobalSearchBanner';
import { GuidedQnAFunnel } from './components/GuidedQnAFunnel';
import { HeaderSearch } from './components/HeaderSearch';
import { ItineraryBoard } from './components/ItineraryBoard';
import { DesktopNavigation, MobileBottomNavigation } from './components/Navigation';
import { PropertyCard } from './components/PropertyCard';
import { PropertySkeleton } from './components/PropertySkeleton';
import { ShortlistView } from './components/ShortlistView';
import { TripProvider, useTrip } from './context/TripContext';
import { buildGoogleWebSearchUrl, openExternalDealUrl } from './services/linkHandoff';

const QUICK_PROMPTS = [
  'hotels in Kerala for 3 nights in December',
  'hotels in Shimla for 3 nights in January',
  'boutique stays in Tokyo for 5 nights',
  'seafront villas in Goa for 4 nights',
];

const AppShell: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    filteredProperties,
    properties,
    isLoading,
    selectedDealProperty,
    setSelectedDealProperty,
    runSearch,
    clearSearch,
    resetFilters,
    restoreAllEliminated,
    totalEliminatedCount,
    searchInput,
    parsedQuery,
    statusAnnouncement,
  } = useTrip();

  // Android hardware back-button handling via @capacitor/app
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const listenerPromise = CapacitorApp.addListener('backButton', () => {
      if (selectedDealProperty) {
        setSelectedDealProperty(null);
        return;
      }
      if (activeTab !== 'explore') {
        setActiveTab('explore');
        return;
      }
      void CapacitorApp.exitApp();
    });

    return () => {
      void listenerPromise.then((handle) => handle.remove());
    };
  }, [activeTab, selectedDealProperty, setActiveTab, setSelectedDealProperty]);

  const fallbackGoogleUrl = buildGoogleWebSearchUrl(
    searchInput.trim() || 'best hotels and resorts',
    parsedQuery
  );

  const activePlaceHeading = parsedQuery?.destination
    ? `Stays in ${parsedQuery.destination}`
    : parsedQuery?.property
    ? `Matches for "${parsedQuery.property}"`
    : 'Explore Global Stays';

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-12">
      {/* Centralized polite live region (suppressed while modal is open so inert DOM doesn't queue stale speech) */}
      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {!selectedDealProperty ? statusAnnouncement : ''}
      </div>

      <HeaderSearch />
      <DesktopNavigation />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-5">
        {activeTab === 'explore' && (
          <div className="space-y-4">
            {/* Primary Page Heading (Skip-Link Target) + Quick Natural-Language Suggestions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h1
                id="main-heading"
                tabIndex={-1}
                className="text-lg sm:text-xl font-extrabold text-slate-950"
              >
                {activePlaceHeading}
              </h1>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
                  <Sparkles className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                  Try:
                </span>
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      resetFilters();
                      void runSearch(prompt);
                    }}
                    className="min-h-[36px] px-3 py-1 rounded-full glass-pill text-xs font-semibold text-slate-800 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                  >
                    &ldquo;{prompt}&rdquo;
                  </button>
                ))}
              </div>
            </div>

            {/* Destination, Budget, Rating & Sort Filter Bar */}
            <FilterBar />

            {/* Interactive Step-by-Step Q&A Elimination Funnel (with scroll-anytime anchor) */}
            {!isLoading && <GuidedQnAFunnel />}

            {/* Live Google.com & Global OTA Metasearch Banner */}
            <GlobalSearchBanner />

            {/* Results Section Heading (Target of "Scroll N stays" in Q&A Funnel) */}
            <div className="flex items-center justify-between pt-1">
              <h2
                id="stays-results-heading"
                tabIndex={-1}
                className="text-base sm:text-lg font-extrabold text-slate-900"
              >
                {isLoading
                  ? 'Scouring hotels & resorts across the web…'
                  : `${filteredProperties.length} ${
                      filteredProperties.length === 1 ? 'option' : 'options'
                    } ready to browse`}
                {totalEliminatedCount > 0 && !isLoading
                  ? ` (${totalEliminatedCount} eliminated)`
                  : ''}
              </h2>
            </div>

            {/* Results Grid */}
            {isLoading ? (
              <div
                role="progressbar"
                aria-label="Loading hotel options"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                <PropertySkeleton />
                <PropertySkeleton />
                <PropertySkeleton />
              </div>
            ) : filteredProperties.length > 0 ? (
              <ul
                role="list"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filteredProperties.map((property) => (
                  <li key={property.id} className="flex flex-col">
                    <PropertyCard property={property} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="glass-surface rounded-3xl p-10 text-center max-w-lg mx-auto mt-6 space-y-4">
                <div
                  aria-hidden="true"
                  className="w-12 h-12 rounded-2xl bg-blue-700/10 text-blue-700 flex items-center justify-center mx-auto"
                >
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-950">
                    All {properties.length} stays were eliminated by your filters
                  </h3>
                  <p className="text-sm text-slate-700 mt-1">
                    Restore your eliminated options in one tap or search Google.com directly.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {totalEliminatedCount > 0 ? (
                    <button
                      type="button"
                      onClick={restoreAllEliminated}
                      className="min-h-[44px] px-5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition-colors"
                    >
                      Restore {totalEliminatedCount} Eliminated Stays
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        resetFilters();
                        void clearSearch();
                      }}
                      className="min-h-[44px] px-5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition-colors"
                    >
                      Show All Stays
                    </button>
                  )}
                  <a
                    href={fallbackGoogleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => openExternalDealUrl(fallbackGoogleUrl, e)}
                    className="min-h-[44px] px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Find on Google.com</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'shortlist' && <ShortlistView />}
        {activeTab === 'itinerary' && <ItineraryBoard />}
      </main>

      <MobileBottomNavigation />
      <DealsModal />
    </div>
  );
};

export function App() {
  return (
    <TripProvider>
      <AppShell />
    </TripProvider>
  );
}

export default App;
