import React, { memo } from 'react';
import { ExternalLink, Globe2, Search } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { buildGlobalMetasearchUrls, openExternalDealUrl } from '../services/linkHandoff';

export const GlobalSearchBanner: React.FC = memo(() => {
  const { parsedQuery, selectedDestination, searchInput } = useTrip();

  const activeLabel =
    [parsedQuery?.property, parsedQuery?.destination].filter(Boolean).join(' in ') ||
    (selectedDestination !== 'All' ? `${selectedDestination} hotels & resorts` : '') ||
    searchInput.trim();

  if (!activeLabel) return null;

  const urls = buildGlobalMetasearchUrls(activeLabel, parsedQuery);

  const partners = [
    {
      label: 'Google.com Search',
      url: urls.googleWeb,
      style:
        'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm shadow-blue-600/20 hover:from-blue-700 hover:to-sky-600',
      isPrimary: true,
    },
    {
      label: 'Google Hotels Map',
      url: urls.googleHotels,
      style: 'bg-sky-500/10 text-sky-800 border border-sky-500/25 hover:bg-sky-500/20',
    },
    {
      label: 'Booking.com',
      url: urls.booking,
      style: 'bg-blue-600/10 text-blue-800 border border-blue-500/25 hover:bg-blue-600/20',
    },
    {
      label: 'MakeMyTrip',
      url: urls.mmt,
      style: 'bg-rose-500/10 text-rose-800 border border-rose-500/25 hover:bg-rose-500/20',
    },
    {
      label: 'Agoda',
      url: urls.agoda,
      style:
        'bg-emerald-500/10 text-emerald-800 border border-emerald-500/25 hover:bg-emerald-500/20',
    },
  ];

  return (
    <div className="glass-surface rounded-3xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border border-blue-400/30 animate-fade-up">
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-blue-600/10 text-blue-600 flex items-center justify-center shrink-0">
          <Globe2 className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-slate-900">
            Expand across Google.com &amp; every global OTA for &ldquo;{activeLabel}&rdquo;
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500">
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
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all duration-200 active:scale-95 ${p.style}`}
          >
            {p.isPrimary ? <Search className="w-3.5 h-3.5" /> : null}
            <span>{p.label}</span>
            <ExternalLink className="w-3 h-3 opacity-80" />
          </a>
        ))}
      </div>
    </div>
  );
});

GlobalSearchBanner.displayName = 'GlobalSearchBanner';
