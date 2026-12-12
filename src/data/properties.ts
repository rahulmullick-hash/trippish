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
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 8.9, maxScore: 10, reviews: 642 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.5, maxScore: 5, reviews: 218 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 9.1, maxScore: 10, reviews: 890 },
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
        'December peak rates climb fast; Agoda currently undercuts Booking.com by ~10% with free cancellation.',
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
    id: 'ahilya-by-the-sea-goa',
    name: 'Ahilya by the Sea',
    location: 'Coco Beach, Nerul, Goa',
    destination: 'Goa',
    country: 'India',
    propertyType: 'Heritage Seafront Villas',
    imageUrl:
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
    tags: ['Infinity Pools', 'Portuguese Villas', 'North Goa', 'Seafront'],
    basePricePerNight: 195,
    ratings: [
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 9.3, maxScore: 10, reviews: 388 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.8, maxScore: 5, reviews: 615 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 9.2, maxScore: 10, reviews: 294 },
    ],
    aiSummary: {
      verdict:
        'Serene Dolphin-Bay sanctuary minutes from Candolim nightlife—two infinity pools and art-filled villas tailor-made for stylish group getaways.',
      whatGuestsLoved: [
        'Sunrise & sunset infinity pools',
        'Treehouse sea-breeze dining',
        'Calm bay away from Baga traffic',
      ],
      bookingTip:
        'MakeMyTrip offers strong Indian bank card discounts on multi-room bookings with complimentary breakfast.',
    },
    deals: [
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 195,
        taxesAndFees: 35,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 72 hrs before check-in',
        availability: '3 villa suites left',
        perks: ['À-la-carte breakfast', 'Bank card 10% instant off'],
        isBestDeal: true,
      },
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 212,
        taxesAndFees: 38,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 5 days prior',
        availability: '4 suites left',
        perks: ['Pay at property', 'Breakfast included'],
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 205,
        taxesAndFees: 36,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 48 hrs prior',
        availability: '2 suites left',
        perks: ['Breakfast included', 'Airport transfer credit'],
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
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 9.2, maxScore: 10, reviews: 184 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.8, maxScore: 5, reviews: 412 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 9.0, maxScore: 10, reviews: 129 },
    ],
    aiSummary: {
      verdict:
        'Unbeatable for a 6–8 person group—private upper-deck lounge, onboard chef, and serene Punnamada backwater cruising.',
      whatGuestsLoved: [
        'Freshly cooked Kerala sadya & seafood',
        'Upper deck sunset views',
        'Dedicated captain & onboard chef',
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
    id: 'amet-haveli-udaipur',
    name: 'Amet Haveli Lakeside Heritage',
    location: 'Hanuman Ghat, Lake Pichola, Udaipur',
    destination: 'Udaipur',
    country: 'India',
    propertyType: 'Lakeside Royal Haveli',
    imageUrl:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    tags: ['Lake Pichola', 'Heritage Suites', 'Rooftop Dining', 'Old City'],
    basePricePerNight: 148,
    ratings: [
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 9.0, maxScore: 10, reviews: 760 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.6, maxScore: 5, reviews: 845 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 8.9, maxScore: 10, reviews: 420 },
    ],
    aiSummary: {
      verdict:
        'Historic waterfront haveli directly facing City Palace & Lake Pichola—home to famous Ambrai घाट dining for unforgettable group dinners.',
      whatGuestsLoved: [
        'Uninterrupted illuminated palace views',
        'Ambrai lakeside restaurant onsite',
        'Courtyard pool & traditional jharokhas',
      ],
      bookingTip:
        'Request Lake-Facing Heritage Suites on Booking.com early; courtyard rooms cost less if you mostly hang out lakeside.',
    },
    deals: [
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 148,
        taxesAndFees: 26,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 48 hrs prior',
        availability: '4 heritage rooms left',
        perks: ['Buffet breakfast', 'Pay at property'],
        isBestDeal: true,
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 152,
        taxesAndFees: 25,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 72 hrs prior',
        availability: '5 rooms left',
        perks: ['Breakfast included', 'Ambrai dining 10% off'],
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 156,
        taxesAndFees: 27,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 48 hrs prior',
        availability: '3 rooms left',
        perks: ['Breakfast included', 'Early check-in subject to availability'],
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
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 9.4, maxScore: 10, reviews: 915 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.7, maxScore: 5, reviews: 530 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 9.3, maxScore: 10, reviews: 678 },
    ],
    aiSummary: {
      verdict:
        'Iconic barefoot-luxury villas tucked in a 30-acre coconut grove—perfect post-houseboat wind-down for relaxed groups.',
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
  {
    id: 'blanket-hotel-munnar',
    name: 'Blanket Hotel & Spa Munnar',
    location: 'Attukad Waterfalls, Pallivasal, Munnar',
    destination: 'Munnar',
    country: 'India',
    propertyType: 'Misty Tea-Estate Retreat',
    imageUrl:
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    tags: ['Tea Gardens', 'Waterfall Views', 'Heated Pool', 'Hill Station'],
    basePricePerNight: 162,
    ratings: [
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 9.5, maxScore: 10, reviews: 1120 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.9, maxScore: 5, reviews: 1480 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 9.4, maxScore: 10, reviews: 690 },
    ],
    aiSummary: {
      verdict:
        'Perched right beside cascading Attukad Waterfalls amidst emerald tea slopes—top-rated hill retreat in Kerala for cool-weather trips.',
      whatGuestsLoved: [
        'Heated infinity pool overlooking tea hills',
        'Guided morning plantation walks',
        'Waterfall sound right from balconies',
      ],
      bookingTip:
        'MMT includes complimentary high-tea and plantation trek packages that save ~$25 per room.',
    },
    deals: [
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 162,
        taxesAndFees: 29,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 72 hrs prior',
        availability: '5 valley-view rooms left',
        perks: ['Breakfast & evening high-tea', 'Guided tea trail'],
        isBestDeal: true,
      },
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 169,
        taxesAndFees: 30,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 48 hrs prior',
        availability: '3 rooms left',
        perks: ['Breakfast included', 'Spa voucher'],
      },
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 174,
        taxesAndFees: 31,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 48 hrs prior',
        availability: '4 rooms left',
        perks: ['Pay later', 'Breakfast included'],
      },
    ],
  },
  {
    id: 'the-slate-phuket',
    name: 'The Slate Phuket',
    location: 'Nai Yang Beach, Phuket',
    destination: 'Phuket',
    country: 'Thailand',
    propertyType: 'Design Suites & Pool Villas',
    imageUrl:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
    tags: ['3 Pools', 'Adults-Only Lagoons', 'Beach Access', 'Design Icon'],
    basePricePerNight: 228,
    ratings: [
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 9.2, maxScore: 10, reviews: 1340 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.7, maxScore: 5, reviews: 390 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 9.3, maxScore: 10, reviews: 2150 },
    ],
    aiSummary: {
      verdict:
        'Bill Bensley architectural stunner on tranquil Nai Yang Beach—three dramatic pools (two adults-only) and oversized suites built for groups.',
      whatGuestsLoved: [
        'Black Ginger floating Thai restaurant',
        '10 mins from HKT airport with zero jet noise',
        'Massive D-Buk interconnectable suites',
      ],
      bookingTip:
        'Agoda consistently beats other OTAs across Thailand and includes cocktail credits at Tongkah Tin Syndicate.',
    },
    deals: [
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 228,
        taxesAndFees: 40,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 72 hrs prior',
        availability: '4 suites left',
        perks: ['Champagne breakfast', 'Welcome cocktails'],
        isBestDeal: true,
      },
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 245,
        taxesAndFees: 43,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 5 days prior',
        availability: '5 suites left',
        perks: ['Breakfast included', 'Pay at property'],
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 239,
        taxesAndFees: 42,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation up to 5 days prior',
        availability: '3 suites left',
        perks: ['Zero forex markup promo', 'Breakfast included'],
      },
    ],
  },
  {
    id: 'uluwatu-cliff-villas-bali',
    name: 'Uluwatu Cliffside Pool Villas',
    location: 'Pecatu Cliff, Uluwatu, Bali',
    destination: 'Bali',
    country: 'Indonesia',
    propertyType: 'Ocean-Cliff Private Pool Villas',
    imageUrl:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    tags: ['Cliffside Pool', 'Private Cabanas', 'Surf & Beach Clubs', 'Multi-Bedroom'],
    basePricePerNight: 275,
    ratings: [
      { ota: 'booking', name: 'Booking.com', shortName: 'Booking', score: 9.4, maxScore: 10, reviews: 870 },
      { ota: 'mmt', name: 'MakeMyTrip', shortName: 'MMT', score: 4.8, maxScore: 5, reviews: 310 },
      { ota: 'agoda', name: 'Agoda', shortName: 'Agoda', score: 9.5, maxScore: 10, reviews: 1560 },
    ],
    aiSummary: {
      verdict:
        'Dramatic Indian Ocean cliff-edge villas minutes from Savaya & Single Fin—private plunge pools and sunset cabanas made for milestone trips.',
      whatGuestsLoved: [
        '180-degree cliff sunset panoramas',
        'Private pool in every villa',
        'Shuttle to Padang Padang & Uluwatu Temple',
      ],
      bookingTip:
        'Book 2- or 3-bedroom villas via Agoda to cut per-person nightly rates by nearly 35% vs individual suites.',
    },
    deals: [
      {
        ota: 'agoda',
        name: 'Agoda',
        pricePerNight: 275,
        taxesAndFees: 48,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 72 hrs prior',
        availability: '2 cliff villas left',
        perks: ['Floating breakfast option', 'Beach club shuttle'],
        isBestDeal: true,
      },
      {
        ota: 'booking',
        name: 'Booking.com',
        pricePerNight: 292,
        taxesAndFees: 51,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 5 days prior',
        availability: '3 villas left',
        perks: ['Daily breakfast', 'Late 1 PM checkout'],
      },
      {
        ota: 'mmt',
        name: 'MakeMyTrip',
        pricePerNight: 286,
        taxesAndFees: 49,
        currency: 'USD',
        cancellationPolicy: 'Free cancellation until 5 days prior',
        availability: '2 villas left',
        perks: ['Airport pickup included', 'Daily breakfast'],
      },
    ],
  },
];
