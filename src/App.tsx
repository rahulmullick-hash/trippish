import React, { useEffect } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Compass, ExternalLink, Search, Sparkles } from 'lucide-react';
import { DealsModal } from './components/DealsModal';
import { FilterBar } from './components/FilterBar';
import { GlobalSearchBanner } from './components/GlobalSearchBanner';
import { HeaderSearch } from './components/HeaderSearch';
import { ItineraryBoard } from './components/ItineraryBoard';
import { DesktopNavigation, MobileBottomNavigation } from './components/Navigation';
import { PropertyCard } from './components/PropertyCard';
import { PropertySkeleton } from './components/PropertySkeleton';
import { ShortlistView } from './components/ShortlistView';
import { TripProvider, useTrip } from './context/TripContext';
import { buildGoogleWebSearchUrl, openExternalDealUrl } from './services/linkHandoff';

const QUICK_PROMPTS = [
  'hotels in Shimla for 3 nights in January',
  'bliss in krabi for 3 nights in December',
  'boutique stays in Tokyo for 5 nights',
  'seafront villas in Goa for 4 nights',
];

const AppShell: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    filteredProperties,
    isLoading,
    selectedDealProperty,
    setSelectedDealProperty,
    runSearch,
    clearSearch,
    resetFilters,
    searchInput,
    parsedQuery,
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

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-12">
      <HeaderSearch />
      <DesktopNavigation />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-5">
        {activeTab === 'explore' && (
          <div className="space-y-4">
            {/* Quick Worldwide Natural-Language Suggestions */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Try any city or hotel:
              </span>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    resetFilters();
                    void runSearch(prompt);
                  }}
                  className="min-h-[36px] px-3 py-1 rounded-full glass-pill text-xs font-medium text-slate-700 hover:text-blue-700 hover:border-blue-400/50 transition-all duration-200 active:scale-95"
                >
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>

            {/* Destination, Budget, Rating & Sort Filter Bar */}
            <FilterBar />

            {/* Live Google.com & Global OTA Metasearch Banner */}
            <GlobalSearchBanner />

            {/* Results Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <PropertySkeleton />
                <PropertySkeleton />
                <PropertySkeleton />
              </div>
            ) : filteredProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="glass-surface rounded-3xl p-10 text-center max-w-lg mx-auto mt-6 animate-fade-up space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-600 flex items-center justify-center mx-auto">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    No stays matched your strict budget/rating filter
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Reset filters to view all discovered stays or search directly on Google.com.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      resetFilters();
                      void clearSearch();
                    }}
                    className="min-h-[44px] px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all"
                  >
                    Show All Stays
                  </button>
                  <a
                    href={fallbackGoogleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => openExternalDealUrl(fallbackGoogleUrl, e)}
                    className="min-h-[44px] px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-all"
                  >
                    <Search className="w-4 h-4" />
                    <span>Find on Google.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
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
