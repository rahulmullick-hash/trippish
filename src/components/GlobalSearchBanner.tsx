import React, { memo } from 'react';
import { ExternalLink, Globe2, Search } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { buildGlobalMetasearchUrls, openExternalDealUrl } from '../services/linkHandoff';

export const GlobalSearchBanner: React.FC = memo(() => {
  const { parsedQuery, selectedDestination, searchInput, dateRange } = useTrip();

  const activeLabel =
    [parsedQuery?.property, parsedQuery?.destination].filter(Boolean).join(' in ') ||
    (selectedDestination !== 'All' ? `${selectedDestination} hotels & resorts` : '') ||
    searchInput.trim();

  if (!activeLabel) return null;

  const urls = buildGlobalMetasearchUrls(activeLabel, parsedQuery, dateRange);

  const partners = [
    {
      label: 'Google.com Search',
      url: urls.googleWeb,
      style: 'bg-blue-700 hover:bg-blue-800 text-white shadow-sm',
      isPrimary: true,
    },
    {
      label: 'Google Hotels Map',
      url: urls.googleHotels,
      style: 'bg-sky-50 text-sky-900 border border-sky-400 hover:bg-sky-100',
    },
    {
      label: 'Booking.com',
      url: urls.booking,
      style: 'bg-blue-50 text-blue-900 border border-blue-400 hover:bg-blue-100',
    },
    {
      label: 'MakeMyTrip',
      url: urls.mmt,
      style: 'bg-rose-50 text-rose-900 border border-rose-400 hover:bg-rose-100',
    },
    {
      label: 'Agoda',
      url: urls.agoda,
      style: 'bg-emerald-50 text-emerald-900 border border-emerald-400 hover:bg-emerald-100',
    },
  ];

  return (
    <div className="glass-surface rounded-3xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border border-blue-400/40">
      <div className="flex items-start sm:items-center gap-3">
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-2xl bg-blue-700/10 text-blue-700 flex items-center justify-center shrink-0"
        >
          <Globe2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-950">
            Expand across Google.com &amp; every global OTA for &ldquo;{activeLabel}&rdquo;
          </h2>
          <p className="text-xs sm:text-sm text-slate-700">
            Jump straight into live web search, Google Hotels maps, or full inventory listings:
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {partners.map((p) => (
          <a
            key={p.label}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => openExternalDealUrl(p.url, e)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${p.style}`}
          >
            {p.isPrimary ? <Search className="w-3.5 h-3.5" aria-hidden="true" /> : null}
            <span>{p.label}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
});

GlobalSearchBanner.displayName = 'GlobalSearchBanner';
