import React, { memo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  EyeOff,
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
  const {
    isShortlisted,
    toggleShortlist,
    eliminateProperty,
    setSelectedDealProperty,
    parsedQuery,
    currency,
    dateRange,
    activeNights,
  } = useTrip();
  const [imgSrc, setImgSrc] = useState(property.imageUrl);
  const shortlisted = isShortlisted(property.id);

  const bestDeal = property.deals.reduce((min, deal) =>
    deal.pricePerNight < min.pricePerNight ? deal : min
  );

  const nightsMultiplier = activeNights > 0 ? activeNights : 1;

  const googleSearchUrl = buildGoogleWebSearchUrl(property, parsedQuery, dateRange);

  return (
    <article className="group glass-surface rounded-3xl overflow-hidden flex flex-col h-full transition-shadow duration-200 hover:shadow-xl motion-fade-up">
      {/* Image Header with Resilient Fallback */}
      <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-blue-100">
        <img
          src={imgSrc}
          alt={`${property.name} in ${property.location}`}
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_SVG) {
              setImgSrc(FALLBACK_SVG);
            }
          }}
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent"
        />

        {/* Property Type & Live Discovery Pill */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-24">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-slate-900 shadow-sm">
            {property.propertyType}
          </span>
          {property.isLiveDiscovery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-700 text-white shadow-sm">
              <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
              Live Web
            </span>
          )}
        </div>

        {/* Top-Right Action Controls: Eliminate ("Dismiss") + Save ("Heart") — minimum 44x44px targets */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => eliminateProperty(property.id, property.name)}
            aria-label={`Eliminate ${property.name}`}
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-white/95 text-slate-700 hover:bg-rose-50 hover:text-rose-700 border border-slate-300 shadow-sm transition-colors"
          >
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => toggleShortlist(property.id)}
            aria-label={`Shortlist ${property.name}`}
            aria-pressed={shortlisted}
            className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center border shadow-sm transition-colors ${
              shortlisted
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-white/95 text-slate-800 border-slate-300 hover:text-rose-600'
            }`}
          >
            <Heart
              aria-hidden="true"
              className={`w-5 h-5 ${shortlisted ? 'fill-current' : ''}`}
            />
          </button>
        </div>

        {/* Bottom Title & Location Overlay (un-truncated 2-line readable title, high contrast over dark scrim) */}
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h3 className="text-lg sm:text-xl font-extrabold leading-snug line-clamp-2 drop-shadow-sm">
            {property.name}
          </h3>
          <p className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-100 font-medium mt-0.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{property.location}</span>
          </p>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-4">
        {/* 4-Partner Cross-OTA + Google Rating Matrix (minimum 12px font size, high contrast) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {property.ratings.map((rating) => {
            const meta = OTA_META[rating.ota];
            return (
              <div
                key={rating.ota}
                className={`px-2.5 py-2 rounded-2xl border ${meta.badgeBg} ${meta.badgeBorder} flex flex-col justify-between`}
              >
                <span className={`text-xs font-extrabold ${meta.badgeText}`}>
                  {meta.shortName}
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <Star
                    className={`w-3 h-3 fill-current ${meta.badgeText} shrink-0`}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-extrabold text-slate-950">
                    {rating.score.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-700">/{rating.maxScore}</span>
                </div>
                <span className="text-xs text-slate-700 font-medium">
                  {rating.reviews.toLocaleString()} rev
                </span>
              </div>
            );
          })}
        </div>

        {/* AI / Discovery Summary Card (max-w-65ch, >= 4.5:1 contrast, 13-14px body text) */}
        <div className="rounded-2xl bg-blue-50/75 border border-blue-200 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{property.isLiveDiscovery ? 'Live Discovery Summary' : 'AI Trip Verdict'}</span>
          </div>
          <p className="text-sm text-slate-800 leading-relaxed max-w-[65ch]">
            {property.aiSummary.verdict}
          </p>
          <ul role="list" className="flex flex-wrap gap-1.5">
            {property.aiSummary.whatGuestsLoved.map((perk) => (
              <li
                key={perk}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-slate-300"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
          <p className="flex items-start gap-1.5 pt-1.5 border-t border-blue-200 text-xs text-slate-700 leading-relaxed">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-slate-900">Booking Tip:</strong>{' '}
              {property.aiSummary.bookingTip}
            </span>
          </p>
        </div>

        {/* Footer Price + Google.com Direct Button + Live Deals CTA */}
        <div className="mt-auto pt-1 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-xs font-semibold text-slate-700 block">
              {property.isLiveDiscovery ? 'Est. from' : `Best on ${bestDeal.name}`}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-slate-950">
                {formatPrice(bestDeal.pricePerNight * nightsMultiplier, currency)}
              </span>
              <span className="text-xs text-slate-700 font-semibold">
                / {nightsMultiplier > 1 ? `${nightsMultiplier} nights` : 'night'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={googleSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => openExternalDealUrl(googleSearchUrl, e)}
              aria-label={`Google search for ${property.name}`}
              className="min-w-[44px] min-h-[44px] px-3 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 hover:text-blue-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
              <span>Google</span>
            </a>

            <button
              type="button"
              onClick={() => setSelectedDealProperty(property)}
              aria-label={`Live Deals for ${property.name}`}
              className="min-h-[44px] px-4 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center gap-1 shadow-sm transition-colors"
            >
              <span>Live Deals</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});

PropertyCard.displayName = 'PropertyCard';
