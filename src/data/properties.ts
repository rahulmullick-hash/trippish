import type { OTACode, Property } from '../types/trip';

export const OTA_META: Record<
  OTACode,
  {
    name: string;
    shortName: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    accentColor: string;
  }
> = {
  booking: {
    name: 'Booking.com',
    shortName: 'Booking',
    badgeBg: 'bg-blue-600/10',
    badgeText: 'text-blue-700',
    badgeBorder: 'border-blue-500/25',
    accentColor: '#003580',
  },
  mmt: {
    name: 'MakeMyTrip',
    shortName: 'MMT',
    badgeBg: 'bg-rose-500/10',
    badgeText: 'text-rose-700',
    badgeBorder: 'border-rose-500/25',
    accentColor: '#EB2026',
  },
  agoda: {
    name: 'Agoda',
    shortName: 'Agoda',
    badgeBg: 'bg-emerald-500/10',
    badgeText: 'text-emerald-700',
    badgeBorder: 'border-emerald-500/25',
    accentColor: '#047857',
  },
};

export const SEED_PROPERTIES: Property[] = [
  {
    id: 'bliss-resort-krabi',
    name: 'Bliss Resort Krabi',
    location: 'Klong Muang Beach, Krabi',
    destination: 'Krabi',
    country: 'Thailand',
    propertyType: 'Beachfront Boutique Resort',
    imageUrl:
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
    tags: ['Beachfront', 'Sunset Views', 'Group-Friendly', 'Poolside'],
    basePricePerNight: 124,
    ratings: [
      {
        ota: 'booking',
        name: 'Booking.com',
        shortName: 'Booking',
        score: 8.9,
        maxScore: 10,
        reviews: 642,
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        shortName: 'MMT',
        score: 4.5,
        maxScore: 5,
        reviews: 218,
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        shortName: 'Agoda',
        score: 9.1,
        maxScore: 10,
        reviews: 890,
      },
    ],
    aiSummary: {
      verdict:
        'Quiet beachfront gem away from Ao Nang crowds—ideal for groups wanting direct sand access and golden-hour dinners.',
      whatGuestsLoved: [
        'Steps from calm Klong Muang Beach',
        'Spacious sea-view balconies',
        'Warm staff & island-hopping desk',
      ],
      bookingTip:
        'December peak rates climb fast; Agoda currently undercuts Booking.com by ~$14/night with free cancellation.',
    },
    deals: [
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 124,
        taxesAndFees: 21,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 48 hrs before check-in',
        availability: '3 sea-view rooms left',
        perks: ['Breakfast included', 'Late checkout'],
        isBestDeal: true,
      },
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 138,
        taxesAndFees: 24,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until Dec 1',
        availability: '5 rooms left',
        perks: ['Pay at property', 'Welcome drink'],
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 132,
        taxesAndFees: 22,
        currency: 'USD',
        cancellationPolicy: 'Partial refund (80%) up to 72 hrs prior',
        availability: '4 rooms left',
        perks: ['Airport shuttle discount', 'UPI/Card cashback'],
      },
    ],
  },
  {
    id: 'alleppey-luxury-houseboat',
    name: 'Private 4-BHK Luxury Houseboat',
    location: 'Punnamada Jetty, Alleppey, Kerala',
    destination: 'Alleppey',
    country: 'India',
    propertyType: 'Private Backwater Kettuvallam',
    imageUrl:
      'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80',
    tags: ['Private Charter', 'All Meals', '4 Bedrooms', 'Backwaters'],
    basePricePerNight: 340,
    ratings: [
      {
        ota: 'booking',
        name: 'Booking.com',
        shortName: 'Booking',
        score: 9.2,
        maxScore: 10,
        reviews: 184,
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        shortName: 'MMT',
        score: 4.8,
        maxScore: 5,
        reviews: 412,
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        shortName: 'Agoda',
        score: 9.0,
        maxScore: 10,
        reviews: 129,
      },
    ],
    aiSummary: {
      verdict:
        'Unbeatable for a 6–8 person crew—private upper-deck lounge, onboard chef, and serene Punnamada backwater cruising.',
      whatGuestsLoved: [
        'Freshly cooked Kerala sadya & seafood',
        'Upper deck sunset views',
        'Full-time captain & crew',
      ],
      bookingTip:
        'MakeMyTrip bundles all 3 meals + evening tea with zero hidden docking fees, beating standalone charters.',
    },
    deals: [
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 340,
        taxesAndFees: 42,
        currency: 'USD',
        cancellationPolicy: 'Free reschedule up to 5 days prior',
        availability: '1 private boat available',
        perks: ['All meals included', 'Private sunset cruise'],
        isBestDeal: true,
      },
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 365,
        taxesAndFees: 48,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 7 days prior',
        availability: '2 boats available',
        perks: ['All meals included', 'AC bedrooms'],
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 358,
        taxesAndFees: 45,
        currency: 'USD',
        cancellationPolicy: 'Non-refundable promo rate',
        availability: '1 boat left',
        perks: ['Instant confirmation', 'Welcome coconut'],
      },
    ],
  },
  {
    id: 'marari-beach-resort-cgh',
    name: 'Marari Beach Resort (CGH Earth)',
    location: 'Mararikulam, Kerala',
    destination: 'Kerala',
    country: 'India',
    propertyType: 'Eco-Luxury Coastal Villa',
    imageUrl:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
    tags: ['Eco Villas', 'Private Pools', 'Ayurveda Spa', 'Coconut Grove'],
    basePricePerNight: 215,
    ratings: [
      {
        ota: 'booking',
        name: 'Booking.com',
        shortName: 'Booking',
        score: 9.4,
        maxScore: 10,
        reviews: 915,
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        shortName: 'MMT',
        score: 4.7,
        maxScore: 5,
        reviews: 530,
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        shortName: 'Agoda',
        score: 9.3,
        maxScore: 10,
        reviews: 678,
      },
    ],
    aiSummary: {
      verdict:
        'Iconic barefoot-luxury villas tucked in a 30-acre coconut grove—perfect post-houseboat wind-down for couples or small groups.',
      whatGuestsLoved: [
        'Thatched-roof garden & pool villas',
        'Farm-to-table organic dining',
        'Unspoiled Marari shoreline',
      ],
      bookingTip:
        'Booking.com offers Genius-eligible garden villas with flexible pay-later terms; check MMT for domestic card promos.',
    },
    deals: [
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 215,
        taxesAndFees: 38,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 72 hrs prior',
        availability: '4 garden villas left',
        perks: ['Organic breakfast', 'Evening cultural show'],
        isBestDeal: true,
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 222,
        taxesAndFees: 39,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 48 hrs prior',
        availability: '3 villas left',
        perks: ['Breakfast included', 'Yoga session'],
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 229,
        taxesAndFees: 36,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 7 days prior',
        availability: '6 villas left',
        perks: ['Spa 15% off', 'Breakfast included'],
      },
    ],
  },
];
