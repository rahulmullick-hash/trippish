export type OTACode = 'google' | 'booking' | 'mmt' | 'agoda';

export type CurrencyCode = 'INR' | 'USD';

export type SyncStatus = 'firebase-live' | 'local-live' | 'connecting';

export type SortOption = 'recommended' | 'price-asc' | 'rating-desc';

export type MinRatingFilter = 0 | 8.5 | 9.0;

export type ExploreViewMode = 'grid' | 'split' | 'map';

export type StayVibe =
  | 'all'
  | 'waterfront'
  | 'hills-nature'
  | 'heritage-boutique'
  | 'luxury-resort';

export interface DateRangeState {
  checkIn: string; // ISO PlainDate YYYY-MM-DD
  checkOut: string; // ISO PlainDate YYYY-MM-DD
  adults: number;
  rooms: number;
}

export interface OTARating {
  ota: OTACode;
  name: string;
  shortName: string;
  score: number;
  maxScore: number;
  reviews: number;
}

export interface OTADeal {
  ota: OTACode;
  name: string;
  pricePerNight: number;
  taxesAndFees: number;
  currency: string;
  cancellationPolicy: string;
  availability: string;
  perks: string[];
  isBestDeal?: boolean;
}

export interface AISummary {
  verdict: string;
  whatGuestsLoved: string[];
  bookingTip: string;
}

export interface Property {
  id: string;
  name: string;
  location: string;
  destination: string;
  subHub?: string;
  country: string;
  propertyType: string;
  vibe?: Exclude<StayVibe, 'all'>;
  hasFreeCancellation?: boolean;
  hasBreakfastIncluded?: boolean;
  lat?: number;
  lng?: number;
  imageUrl: string;
  tags: string[];
  basePricePerNight: number;
  ratings: OTARating[];
  aiSummary: AISummary;
  deals: OTADeal[];
  isLiveDiscovery?: boolean;
}

export interface ParsedQuery {
  rawQuery: string;
  property?: string;
  destination?: string;
  correctedFrom?: string;
  nights?: number;
  monthOrDates?: string;
  source: 'gemini' | 'local';
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  dateLabel: string;
  title: string;
  propertyId?: string;
}

export interface GroupNote {
  id: string;
  author: string;
  avatarColor: string;
  text: string;
  timestamp: string;
  dayId?: string;
}

export interface SharedTripState {
  shortlistIds: string[];
  votes: Record<string, number>;
  itineraryDays: ItineraryDay[];
  groupNotes: GroupNote[];
  updatedAt: number;
  updatedBy: string;
}

export type TabId = 'explore' | 'shortlist' | 'itinerary';
