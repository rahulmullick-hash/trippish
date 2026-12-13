import React from 'react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import type { DateRangeState, OTACode, ParsedQuery, Property } from '../types/trip';
import { computeNightsBetween, formatMmDdYyyy } from '../utils/dates';

function buildSearchContextPhrase(
  baseText: string,
  parsedQuery?: ParsedQuery | null,
  dates?: DateRangeState | null
): string {
  const parts = [baseText.trim()];
  if (dates?.checkIn && dates?.checkOut) {
    parts.push(`${dates.checkIn} to ${dates.checkOut}`);
  } else {
    if (parsedQuery?.monthOrDates) parts.push(parsedQuery.monthOrDates);
    if (parsedQuery?.nights) parts.push(`${parsedQuery.nights} nights`);
  }
  return parts.filter(Boolean).join(' ');
}

export function buildOtaDealUrl(
  ota: OTACode,
  property: Property,
  parsedQuery?: ParsedQuery | null,
  dates?: DateRangeState | null
): string {
  const queryText = `${property.name} ${property.destination}`.trim();
  const contextualQuery = buildSearchContextPhrase(queryText, parsedQuery, dates);
  const adults = dates?.adults || 2;
  const rooms = dates?.rooms || 1;
  const nights =
    dates?.checkIn && dates?.checkOut
      ? computeNightsBetween(dates.checkIn, dates.checkOut)
      : parsedQuery?.nights || 1;

  switch (ota) {
    case 'google': {
      return `https://www.google.com/travel/hotels?q=${encodeURIComponent(contextualQuery)}`;
    }

    case 'booking': {
      const params = new URLSearchParams({
        ss: queryText,
        group_adults: String(adults),
        no_rooms: String(rooms),
      });
      if (dates?.checkIn && dates?.checkOut) {
        params.set('checkin', dates.checkIn);
        params.set('checkout', dates.checkOut);
      }
      return `https://www.booking.com/searchresults.html?${params.toString()}`;
    }

    case 'mmt': {
      const params = new URLSearchParams({
        searchText: queryText,
      });
      if (dates?.checkIn && dates?.checkOut) {
        const inMmt = formatMmDdYyyy(dates.checkIn);
        const outMmt = formatMmDdYyyy(dates.checkOut);
        if (inMmt && outMmt) {
          params.set('checkin', inMmt);
          params.set('checkout', outMmt);
        }
      }
      params.set('roomStayQualifier', `${adults}e0e`);
      return `https://www.makemytrip.com/hotels/hotel-listing/?${params.toString()}`;
    }

    case 'agoda': {
      const params = new URLSearchParams({
        textToSearch: queryText,
        rooms: String(rooms),
        adults: String(adults),
      });
      if (dates?.checkIn && dates?.checkOut) {
        params.set('checkIn', dates.checkIn);
        params.set('checkOut', dates.checkOut);
        params.set('los', String(nights));
      }
      return `https://www.agoda.com/search?${params.toString()}`;
    }

    default:
      return `https://www.google.com/search?q=${encodeURIComponent(queryText)}`;
  }
}

export function buildGoogleWebSearchUrl(
  propertyOrQuery: Property | string,
  parsedQuery?: ParsedQuery | null,
  dates?: DateRangeState | null
): string {
  const base =
    typeof propertyOrQuery === 'string'
      ? propertyOrQuery
      : `${propertyOrQuery.name} ${propertyOrQuery.location}`;
  const fullPhrase = `${buildSearchContextPhrase(base, parsedQuery, dates)} hotel prices reviews booking`;
  return `https://www.google.com/search?q=${encodeURIComponent(fullPhrase.trim())}`;
}

export function buildGlobalMetasearchUrls(
  queryLabel: string,
  parsedQuery?: ParsedQuery | null,
  dates?: DateRangeState | null
): {
  googleWeb: string;
  googleHotels: string;
  booking: string;
  mmt: string;
  agoda: string;
} {
  const clean = queryLabel.trim() || 'best resorts and hotels';
  const withDates = buildSearchContextPhrase(clean, parsedQuery, dates);
  const adults = dates?.adults || 2;
  const rooms = dates?.rooms || 1;
  const nights =
    dates?.checkIn && dates?.checkOut
      ? computeNightsBetween(dates.checkIn, dates.checkOut)
      : parsedQuery?.nights || 1;

  const bookingParams = new URLSearchParams({
    ss: clean,
    group_adults: String(adults),
    no_rooms: String(rooms),
  });
  if (dates?.checkIn && dates?.checkOut) {
    bookingParams.set('checkin', dates.checkIn);
    bookingParams.set('checkout', dates.checkOut);
  }

  const mmtParams = new URLSearchParams({ searchText: clean });
  if (dates?.checkIn && dates?.checkOut) {
    const inMmt = formatMmDdYyyy(dates.checkIn);
    const outMmt = formatMmDdYyyy(dates.checkOut);
    if (inMmt && outMmt) {
      mmtParams.set('checkin', inMmt);
      mmtParams.set('checkout', outMmt);
    }
  }

  const agodaParams = new URLSearchParams({
    textToSearch: clean,
    rooms: String(rooms),
    adults: String(adults),
  });
  if (dates?.checkIn && dates?.checkOut) {
    agodaParams.set('checkIn', dates.checkIn);
    agodaParams.set('checkOut', dates.checkOut);
    agodaParams.set('los', String(nights));
  }

  return {
    googleWeb: `https://www.google.com/search?q=${encodeURIComponent(`${withDates} hotels best rates`)}`,
    googleHotels: `https://www.google.com/travel/hotels?q=${encodeURIComponent(withDates)}`,
    booking: `https://www.booking.com/searchresults.html?${bookingParams.toString()}`,
    mmt: `https://www.makemytrip.com/hotels/hotel-listing/?${mmtParams.toString()}`,
    agoda: `https://www.agoda.com/search?${agodaParams.toString()}`,
  };
}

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
