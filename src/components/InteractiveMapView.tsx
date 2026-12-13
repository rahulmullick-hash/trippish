import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowUpRight,
  EyeOff,
  Heart,
  MapPin,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { buildGoogleWebSearchUrl, openExternalDealUrl } from '../services/linkHandoff';
import type { Property } from '../types/trip';
import { formatPrice } from '../utils/currency';

interface InteractiveMapViewProps {
  heightClass?: string;
}

export const InteractiveMapView: React.FC<InteractiveMapViewProps> = memo(
  ({ heightClass = 'h-[520px]' }) => {
    const {
      filteredProperties,
      currency,
      activeNights,
      isShortlisted,
      toggleShortlist,
      eliminateProperty,
      setSelectedDealProperty,
      parsedQuery,
      dateRange,
    } = useTrip();

    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markersLayerRef = useRef<L.LayerGroup | null>(null);
    const [activePinId, setActivePinId] = useState<string | null>(null);

    const mappableProperties = useMemo(
      () =>
        filteredProperties.filter(
          (p): p is Property & { lat: number; lng: number } =>
            typeof p.lat === 'number' &&
            Number.isFinite(p.lat) &&
            typeof p.lng === 'number' &&
            Number.isFinite(p.lng)
        ),
      [filteredProperties]
    );

    const activePinProperty = useMemo(
      () =>
        mappableProperties.find((p) => p.id === activePinId) ||
        mappableProperties[0] ||
        null,
      [mappableProperties, activePinId]
    );

    // Initialize Leaflet map instance once
    useEffect(() => {
      if (!containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: [15.5, 76.5],
        zoom: 5,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      return () => {
        map.remove();
        mapRef.current = null;
        markersLayerRef.current = null;
      };
    }, []);

    // Render price-pill pins and fit map bounds when properties, currency, or shortlist state updates
    useEffect(() => {
      const map = mapRef.current;
      const layer = markersLayerRef.current;
      if (!map || !layer) return;

      layer.clearLayers();
      if (mappableProperties.length === 0) return;

      const bounds: [number, number][] = [];

      for (const prop of mappableProperties) {
        bounds.push([prop.lat, prop.lng]);
        const bestDeal = prop.deals.reduce((min, d) =>
          d.pricePerNight < min.pricePerNight ? d : min
        );
        const priceLabel = formatPrice(bestDeal.pricePerNight, currency);
        const shortlisted = isShortlisted(prop.id);
        const isSelected = activePinProperty?.id === prop.id;

        const bgColor = isSelected
          ? '#0f172a'
          : shortlisted
          ? '#e11d48'
          : '#1d4ed8';

        const borderColor = isSelected ? '#38bdf8' : '#ffffff';

        const icon = L.divIcon({
          className: 'tripish-price-marker-wrapper',
          html: `<button type="button" aria-label="${prop.name}, ${priceLabel} per night" style="background:${bgColor};color:#ffffff;border:2px solid ${borderColor};border-radius:9999px;padding:4px 10px;font-weight:800;font-size:12px;line-height:1.2;white-space:nowrap;box-shadow:0 6px 16px rgba(15,23,42,0.28);cursor:pointer;">${priceLabel}</button>`,
          iconSize: [78, 30],
          iconAnchor: [39, 15],
        });

        const marker = L.marker([prop.lat, prop.lng], {
          icon,
          keyboard: true,
          title: `${prop.name} (${priceLabel}/night)`,
        });

        marker.on('click', () => {
          setActivePinId(prop.id);
        });

        marker.addTo(layer);
      }

      if (bounds.length === 1) {
        map.setView(bounds[0], 13);
      } else if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 });
      }

      // Ensure Leaflet recalculates tile dimensions cleanly when toggled into view
      setTimeout(() => {
        map.invalidateSize();
      }, 60);
    }, [mappableProperties, currency, isShortlisted, activePinProperty?.id]);

    const selectedBestDeal = activePinProperty
      ? activePinProperty.deals.reduce((min, d) =>
          d.pricePerNight < min.pricePerNight ? d : min
        )
      : null;

    const selectedGoogleUrl = activePinProperty
      ? buildGoogleWebSearchUrl(activePinProperty, parsedQuery, dateRange)
      : '#';

    return (
      <div className="relative glass-surface rounded-3xl overflow-hidden border border-slate-300">
        {/* Map Header Strip */}
        <div className="px-4 py-2.5 bg-white/95 border-b border-slate-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900">
            <MapPin className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>
              Interactive Stay Map ({mappableProperties.length}{' '}
              {mappableProperties.length === 1 ? 'pinned stay' : 'pinned stays'})
            </span>
          </div>
          <span className="text-xs text-slate-700 font-medium hidden sm:inline">
            Click any price pin to inspect deals, shortlist, or eliminate
          </span>
        </div>

        {/* Map Canvas */}
        <div
          ref={containerRef}
          role="region"
          aria-label="Interactive hotel price map"
          className={`w-full ${heightClass} z-0`}
        />

        {/* Accessible React Detail Overlay Card for Selected Pin */}
        {activePinProperty && selectedBestDeal && (
          <div className="sm:absolute sm:bottom-4 sm:left-4 sm:right-4 lg:right-auto lg:w-[400px] z-[500] m-3 sm:m-0 p-4 rounded-2xl glass-surface-strong border border-slate-300 shadow-xl space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block text-xs font-extrabold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md mb-1">
                  {activePinProperty.propertyType}
                </span>
                <h3 className="text-base font-extrabold text-slate-950 leading-snug">
                  {activePinProperty.name}
                </h3>
                <p className="text-xs text-slate-700 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>{activePinProperty.location}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActivePinId('__closed__')}
                aria-label="Hide selected pin card"
                className="min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Ratings + Total for Selected Dates */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Star
                  className="w-3.5 h-3.5 text-amber-600 fill-amber-500"
                  aria-hidden="true"
                />
                <span>
                  {activePinProperty.ratings[0]?.score.toFixed(1)}/
                  {activePinProperty.ratings[0]?.maxScore}{' '}
                  {activePinProperty.ratings[0]?.shortName}
                </span>
              </div>

              <div className="text-right">
                <span className="text-lg font-extrabold text-slate-950">
                  {formatPrice(selectedBestDeal.pricePerNight * activeNights, currency)}
                </span>
                <span className="text-xs text-slate-700 font-semibold">
                  {' '}
                  / {activeNights} {activeNights === 1 ? 'night' : 'nights'}
                </span>
              </div>
            </div>

            {/* Pin Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={isShortlisted(activePinProperty.id)}
                  onClick={() => toggleShortlist(activePinProperty.id)}
                  aria-label={`Shortlist ${activePinProperty.name}`}
                  className={`min-w-[40px] min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                    isShortlisted(activePinProperty.id)
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-800 border-slate-300 hover:text-rose-600'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isShortlisted(activePinProperty.id) ? 'fill-current' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>Save</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    eliminateProperty(activePinProperty.id, activePinProperty.name);
                    setActivePinId(null);
                  }}
                  aria-label={`Eliminate ${activePinProperty.name}`}
                  className="min-w-[40px] min-h-[40px] px-3 rounded-xl bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-300 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                >
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Eliminate</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href={selectedGoogleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => openExternalDealUrl(selectedGoogleUrl, e)}
                  aria-label={`Google search for ${activePinProperty.name}`}
                  className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Search className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                  <span>Google</span>
                </a>

                <button
                  type="button"
                  onClick={() => setSelectedDealProperty(activePinProperty)}
                  aria-label={`Live Deals for ${activePinProperty.name}`}
                  className="min-h-[40px] px-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm"
                >
                  <span>Live Deals</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

InteractiveMapView.displayName = 'InteractiveMapView';
