import React, { memo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Globe2,
  Heart,
  Lightbulb,
  MapPin,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { OTA_META } from '../data/properties';
import { useTrip } from '../context/TripContext';
import { buildGoogleWebSearchUrl, openExternalDealUrl } from '../services/linkHandoff';
import type { Property } from '../types/trip';
import { formatPrice } from '../utils/currency';

interface PropertyCardProps {
  property: Property;
}

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#DBEAFE"/>
          <stop offset="50%" stop-color="#EFF6FF"/>
          <stop offset="100%" stop-color="#E0F2FE"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <circle cx="640" cy="110" r="46" fill="#93C5FD" opacity="0.5"/>
      <path d="M0 370 Q200 310 420 365 T800 340 L800 500 L0 500 Z" fill="#60A5FA" opacity="0.35"/>
      <path d="M0 410 Q250 360 520 405 T800 390 L800 500 L0 500 Z" fill="#2563EB" opacity="0.28"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#1E40AF" font-family="sans-serif" font-size="24" font-weight="700">trip-ish stay preview</text>
    </svg>`
  );

export const PropertyCard: React.FC<PropertyCardProps> = memo(({ property }) => {
  const { isShortlisted, toggleShortlist, setSelectedDealProperty, parsedQuery, currency } =
    useTrip();
  const [imgSrc, setImgSrc] = useState(property.imageUrl);
  const shortlisted = isShortlisted(property.id);

  const bestDeal = property.deals.reduce((min, deal) =>
    deal.pricePerNight < min.pricePerNight ? deal : min
  );

  const nightsMultiplier =
    parsedQuery?.nights && parsedQuery.nights > 0 ? parsedQuery.nights : 1;

  const googleSearchUrl = buildGoogleWebSearchUrl(property, parsedQuery);

  return (
    <article className="group glass-surface rounded-3xl overflow-hidden flex flex-col transition-all duration-300 ease-butter hover:-translate-y-1 hover:shadow-[0_20px_44px_-14px_rgba(37,99,235,0.18)] animate-fade-up">
      {/* Image Header with Resilient Fallback */}
      <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-blue-50">
        <img
          src={imgSrc}
          alt={property.name}
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_SVG) {
              setImgSrc(FALLBACK_SVG);
            }
          }}
          className="w-full h-full object-cover transition-transform duration-500 ease-butter group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/15 to-transparent" />

        {/* Property Type & Live Discovery Pill */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5 pr-14">
          <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-white/90 backdrop-blur-md text-slate-800 shadow-sm">
            {property.propertyType}
          </span>
          {property.isLiveDiscovery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-500/90 text-white backdrop-blur-md shadow-sm">
              <Globe2 className="w-3 h-3" />
              Live Web
            </span>
          )}
        </div>

        {/* Heart Shortlist Toggle (44x44px touch target) */}
        <button
          type="button"
          onClick={() => toggleShortlist(property.id)}
          aria-label={
            shortlisted
              ? `Remove ${property.name} from shortlist`
              : `Save ${property.name} to shortlist`
          }
          aria-pressed={shortlisted}
          className={`absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-200 ease-butter active:scale-90 ${
            shortlisted
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30'
              : 'bg-white/85 text-slate-700 border-white/80 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart
            className={`w-5 h-5 transition-transform ${
              shortlisted ? 'fill-current scale-110' : ''
            }`}
          />
        </button>

        {/* Bottom Location Overlay */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold leading-snug truncate drop-shadow-sm">
              {property.name}
            </h2>
            <p className="flex items-center gap-1 text-xs text-white/90 font-medium truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {property.location}
            </p>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-4">
        {/* 4-Partner Cross-OTA + Google Rating Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {property.ratings.map((rating) => {
            const meta = OTA_META[rating.ota];
            return (
              <div
                key={rating.ota}
                className={`px-2 py-1.5 rounded-2xl border ${meta.badgeBg} ${meta.badgeBorder} flex flex-col justify-between`}
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide truncate ${meta.badgeText}`}
                >
                  {meta.shortName}
                </span>
                <div className="flex items-baseline gap-0.5 mt-0.5">
                  <Star className={`w-2.5 h-2.5 fill-current ${meta.badgeText} shrink-0`} />
                  <span className="text-xs font-extrabold text-slate-900">
                    {rating.score.toFixed(1)}
                  </span>
                  <span className="text-[9px] text-slate-500">/{rating.maxScore}</span>
                </div>
                <span className="text-[9px] text-slate-500 font-medium truncate">
                  {rating.reviews.toLocaleString()} rev
                </span>
              </div>
            );
          })}
        </div>

        {/* AI Summary Card */}
        <div className="rounded-2xl bg-gradient-to-br from-blue-50/90 to-white/80 border border-blue-100/90 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{property.isLiveDiscovery ? 'Live Discovery Snapshot' : 'AI Trip Verdict'}</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
            {property.aiSummary.verdict}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {property.aiSummary.whatGuestsLoved.map((perk) => (
              <span
                key={perk}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 bg-white/90 px-2 py-0.5 rounded-lg border border-slate-200/70"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                {perk}
              </span>
            ))}
          </div>
          <div className="flex items-start gap-1.5 pt-1 border-t border-blue-100/80 text-[11px] text-slate-600">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-800">Booking Tip:</strong>{' '}
              {property.aiSummary.bookingTip}
            </span>
          </div>
        </div>

        {/* Footer Price + Google.com Direct Button + View Live Deals CTA */}
        <div className="mt-auto pt-1 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-slate-500 block truncate">
              {property.isLiveDiscovery ? 'Est. from' : `Best on ${bestDeal.name}`}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-slate-900">
                {formatPrice(bestDeal.pricePerNight * nightsMultiplier, currency)}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                / {nightsMultiplier > 1 ? `${nightsMultiplier} nts` : 'night'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={googleSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => openExternalDealUrl(googleSearchUrl, e)}
              title={`Search ${property.name} on Google.com`}
              aria-label={`Search ${property.name} on Google.com`}
              className="min-w-[44px] min-h-[44px] px-2.5 rounded-2xl bg-white/85 hover:bg-white border border-slate-200/90 text-slate-700 hover:text-blue-600 text-xs font-bold inline-flex items-center justify-center gap-1 shadow-sm transition-all active:scale-95"
            >
              <Search className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Google</span>
            </a>

            <button
              type="button"
              onClick={() => setSelectedDealProperty(property)}
              className="min-h-[44px] px-3.5 sm:px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.97] text-white text-sm font-semibold inline-flex items-center gap-1 shadow-md shadow-blue-600/20 transition-all duration-200 ease-butter"
            >
              <span>Live Deals</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});

PropertyCard.displayName = 'PropertyCard';
