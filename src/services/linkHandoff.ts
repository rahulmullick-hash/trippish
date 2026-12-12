import React from 'react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import type { OTACode, ParsedQuery, Property } from '../types/trip';

function buildSearchContextPhrase(
  baseText: string,
  parsedQuery?: ParsedQuery | null
): string {
  const parts = [baseText.trim()];
  if (parsedQuery?.monthOrDates) parts.push(parsedQuery.monthOrDates);
  if (parsedQuery?.nights) parts.push(`${parsedQuery.nights} nights`);
  return parts.filter(Boolean).join(' ');
}

export function buildOtaDealUrl(
  ota: OTACode,
  property: Property,
  parsedQuery?: ParsedQuery | null
): string {
  const queryText = `${property.name} ${property.destination}`.trim();
  const contextualQuery = buildSearchContextPhrase(queryText, parsedQuery);
  const encodedQuery = encodeURIComponent(queryText);

  switch (ota) {
    case 'google': {
      return `https://www.google.com/travel/hotels?q=${encodeURIComponent(contextualQuery)}`;
    }

    case 'booking': {
      const params = new URLSearchParams({
        ss: queryText,
      });
      if (parsedQuery?.nights) {
        params.set('no_rooms', '1');
      }
      return `https://www.booking.com/searchresults.html?${params.toString()}`;
    }

    case 'mmt': {
      const params = new URLSearchParams({
        searchText: queryText,
      });
      return `https://www.makemytrip.com/hotels/hotel-listing/?${params.toString()}`;
    }

    case 'agoda': {
      return `https://www.agoda.com/search?textToSearch=${encodedQuery}`;
    }

    default:
      return `https://www.google.com/search?q=${encodedQuery}`;
  }
}

export function buildGoogleWebSearchUrl(
  propertyOrQuery: Property | string,
  parsedQuery?: ParsedQuery | null
): string {
  const base =
    typeof propertyOrQuery === 'string'
      ? propertyOrQuery
      : `${propertyOrQuery.name} ${propertyOrQuery.location}`;
  const fullPhrase = `${buildSearchContextPhrase(base, parsedQuery)} hotel prices reviews booking`;
  return `https://www.google.com/search?q=${encodeURIComponent(fullPhrase.trim())}`;
}

export function buildGlobalMetasearchUrls(
  queryLabel: string,
  parsedQuery?: ParsedQuery | null
): {
  googleWeb: string;
  googleHotels: string;
  booking: string;
  mmt: string;
  agoda: string;
} {
  const clean = queryLabel.trim() || 'best resorts and hotels';
  const withDates = buildSearchContextPhrase(clean, parsedQuery);

  return {
    googleWeb: `https://www.google.com/search?q=${encodeURIComponent(`${withDates} hotels best rates`)}`,
    googleHotels: `https://www.google.com/travel/hotels?q=${encodeURIComponent(withDates)}`,
    booking: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(clean)}`,
    mmt: `https://www.makemytrip.com/hotels/hotel-listing/?searchText=${encodeURIComponent(clean)}`,
    agoda: `https://www.agoda.com/search?textToSearch=${encodeURIComponent(clean)}`,
  };
}

/**
 * Opens an external OTA or Google.com link reliably across Web and Capacitor Android.
 * - On Capacitor Android: opens Chrome Custom Tabs via @capacitor/browser.
 * - On Web: calls window.open synchronously in the user-gesture click handler
 *   (never inside setTimeout/async) so browsers never block the popup.
 */
export function openExternalDealUrl(url: string, event?: React.MouseEvent): void {
  if (Capacitor.isNativePlatform()) {
    event?.preventDefault();
    void Browser.open({
      url,
      presentationStyle: 'popover',
      toolbarColor: '#1D4ED8',
    });
    return;
  }

  event?.preventDefault();
  window.open(url, '_blank', 'noopener,noreferrer');
}
