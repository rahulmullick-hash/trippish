import React from 'react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import type { OTACode, ParsedQuery, Property } from '../types/trip';

export function buildOtaDealUrl(
  ota: OTACode,
  property: Property,
  parsedQuery?: ParsedQuery | null
): string {
  const queryText = `${property.name} ${property.destination}`.trim();
  const encodedQuery = encodeURIComponent(queryText);

  switch (ota) {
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

/**
 * Opens an external OTA booking link reliably across Web and Capacitor Android.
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
      toolbarColor: '#2563EB',
    });
    return;
  }

  // Web: prevent default anchor double-navigation and open synchronously in gesture
  event?.preventDefault();
  window.open(url, '_blank', 'noopener,noreferrer');
}
