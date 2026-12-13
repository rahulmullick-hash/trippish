import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SEED_PROPERTIES } from '../data/properties';
import {
  getInitialRoomId,
  publishTripRoomState,
  sanitizeRoomId,
  subscribeToTripRoom,
  updateUrlWithRoomId,
} from '../services/firebaseSync';
import {
  enrichSeedProperty,
  getAllKnownProperties,
  searchProperties,
} from '../services/hotelService';
import { parseSearchQuery } from '../services/searchParser';
import type {
  CurrencyCode,
  DateRangeState,
  ExploreViewMode,
  GroupNote,
  ItineraryDay,
  MinRatingFilter,
  ParsedQuery,
  Property,
  SortOption,
  StayVibe,
  SyncStatus,
  TabId,
} from '../types/trip';
import {
  addDaysPlain,
  computeNightsBetween,
  deriveDatesFromParsedQuery,
  ensureTemporalLoaded,
  ensureValidCheckOut,
  formatShortHumanDate,
  getDefaultDateRange,
} from '../utils/dates';

const STORAGE_KEYS = {
  shortlist: 'trippish_v1_shortlist',
  votes: 'trippish_v1_votes',
  userVotes: 'trippish_v1_user_votes',
  itinerary: 'trippish_v1_itinerary',
  notes: 'trippish_v1_notes',
  currency: 'trippish_v1_currency',
  dates: 'trippish_v1_dates',
};

const DEFAULT_ITINERARY: ItineraryDay[] = [
  { id: 'day-1', dayNumber: 1, dateLabel: 'Dec 14', title: 'Arrival & Sunset Check-in' },
  { id: 'day-2', dayNumber: 2, dateLabel: 'Dec 15', title: 'Local Exploration & Dining' },
  { id: 'day-3', dayNumber: 3, dateLabel: 'Dec 16', title: 'Slow Morning & Farewell Dinner' },
];

const DEFAULT_NOTES: GroupNote[] = [
  {
    id: 'note-1',
    author: 'Planner',
    avatarColor: 'bg-blue-700',
    text: 'Compare rates across Google Hotels, Agoda, and Booking.com before locking in dates.',
    timestamp: '2h ago',
  },
  {
    id: 'note-2',
    author: 'Co-Planner',
    avatarColor: 'bg-emerald-700',
    text: 'Check free cancellation windows for peak travel dates.',
    timestamp: '45m ago',
  },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors in restricted environments
  }
}

export function getNormalizedTenPointScore(property: Property): number {
  if (!property.ratings.length) return 0;
  const total = property.ratings.reduce((sum, r) => sum + (r.score / r.maxScore) * 10, 0);
  return total / property.ratings.length;
}

interface TripContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  exploreViewMode: ExploreViewMode;
  setExploreViewMode: (mode: ExploreViewMode) => void;
  dateRange: DateRangeState;
  setCheckIn: (isoDate: string) => void;
  setCheckOut: (isoDate: string) => void;
  setAdults: (adults: number) => void;
  setRooms: (rooms: number) => void;
  activeNights: number;
  syncDatesToItinerary: () => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  toggleCurrency: () => void;
  roomId: string;
  switchRoom: (newRoomId: string) => void;
  syncStatus: SyncStatus;
  searchInput: string;
  setSearchInput: (val: string) => void;
  parsedQuery: ParsedQuery | null;
  properties: Property[];
  filteredProperties: Property[];
  selectedDestination: string;
  selectDestinationPill: (dest: string) => Promise<void>;
  maxPriceUsd: number;
  setMaxPriceUsd: (price: number) => void;
  minRating: MinRatingFilter;
  setMinRating: (rating: MinRatingFilter) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  // Guided Q&A Elimination state
  selectedVibe: StayVibe;
  setSelectedVibe: (vibe: StayVibe) => void;
  requireFreeCancellation: boolean;
  setRequireFreeCancellation: (val: boolean) => void;
  requireBreakfast: boolean;
  setRequireBreakfast: (val: boolean) => void;
  eliminatedSubHubs: string[];
  toggleEliminateSubHub: (hub: string) => void;
  eliminatedPropertyIds: string[];
  eliminateProperty: (propertyId: string, propertyName?: string) => void;
  undoLastElimination: () => void;
  restoreAllEliminated: () => void;
  totalEliminatedCount: number;
  resetFilters: () => void;
  statusAnnouncement: string;
  isLoading: boolean;
  selectedDealProperty: Property | null;
  setSelectedDealProperty: (property: Property | null) => void;
  shortlistIds: string[];
  shortlistedProperties: Property[];
  toggleShortlist: (propertyId: string) => void;
  isShortlisted: (propertyId: string) => boolean;
  votes: Record<string, number>;
  userVotedIds: string[];
  toggleVote: (propertyId: string) => void;
  itineraryDays: ItineraryDay[];
  assignPropertyToDay: (dayId: string, propertyId: string | undefined) => void;
  addItineraryDay: (dateLabel?: string, title?: string) => void;
  updateItineraryDay: (
    dayId: string,
    updates: Partial<Pick<ItineraryDay, 'dateLabel' | 'title'>>
  ) => void;
  removeItineraryDay: (dayId: string) => void;
  groupNotes: GroupNote[];
  addGroupNote: (author: string, text: string, dayId?: string) => void;
  deleteGroupNote: (noteId: string) => void;
  runSearch: (queryText: string) => Promise<void>;
  removeParsedEntity: (
    field: 'property' | 'destination' | 'nights' | 'monthOrDates'
  ) => Promise<void>;
  clearSearch: () => Promise<void>;
}

const TripContext = createContext<TripContextValue | undefined>(undefined);

export const TripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<TabId>('explore');
  const [exploreViewMode, setExploreViewMode] = useState<ExploreViewMode>('grid');
  const [dateRange, setDateRange] = useState<DateRangeState>(() => {
    const def = getDefaultDateRange();
    return readStorage<DateRangeState>(STORAGE_KEYS.dates, {
      checkIn: def.checkIn,
      checkOut: def.checkOut,
      adults: 2,
      rooms: 1,
    });
  });
  const [currency, setCurrencyState] = useState<CurrencyCode>(() =>
    readStorage<CurrencyCode>(STORAGE_KEYS.currency, 'INR')
  );

  useEffect(() => {
    ensureTemporalLoaded();
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.dates, dateRange);
  }, [dateRange]);

  const activeNights = useMemo(
    () => computeNightsBetween(dateRange.checkIn, dateRange.checkOut),
    [dateRange.checkIn, dateRange.checkOut]
  );
  const [roomId, setRoomId] = useState<string>(() => getInitialRoomId());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local-live');

  const [searchInput, setSearchInput] = useState('');
  const [parsedQuery, setParsedQuery] = useState<ParsedQuery | null>(null);
  const [properties, setProperties] = useState<Property[]>(() =>
    SEED_PROPERTIES.map(enrichSeedProperty)
  );
  const [selectedDestination, setSelectedDestination] = useState<string>('All');
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(0);
  const [minRating, setMinRating] = useState<MinRatingFilter>(0);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  // Q&A Elimination state
  const [selectedVibe, setSelectedVibe] = useState<StayVibe>('all');
  const [requireFreeCancellation, setRequireFreeCancellation] = useState(false);
  const [requireBreakfast, setRequireBreakfast] = useState(false);
  const [eliminatedSubHubs, setEliminatedSubHubs] = useState<string[]>([]);
  const [eliminatedPropertyIds, setEliminatedPropertyIds] = useState<string[]>([]);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [selectedDealProperty, setSelectedDealProperty] = useState<Property | null>(null);

  const [shortlistIds, setShortlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.shortlist, [])
  );
  const [votes, setVotes] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(STORAGE_KEYS.votes, {
      'bliss-resort-krabi': 3,
      'alleppey-luxury-houseboat': 2,
      'marari-beach-resort-cgh': 1,
    })
  );
  const [userVotedIds, setUserVotedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.userVotes, [])
  );
  const [itineraryDays, setItineraryDays] = useState<ItineraryDay[]>(() =>
    readStorage<ItineraryDay[]>(STORAGE_KEYS.itinerary, DEFAULT_ITINERARY)
  );
  const [groupNotes, setGroupNotes] = useState<GroupNote[]>(() =>
    readStorage<GroupNote[]>(STORAGE_KEYS.notes, DEFAULT_NOTES)
  );

  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabState(tab);
    const titles: Record<TabId, string> = {
      explore: 'Explore Stays | trip-ish',
      shortlist: 'Group Shortlist | trip-ish',
      itinerary: 'Trip Itinerary & Discussion | trip-ish',
    };
    document.title = titles[tab];
  }, []);

  const latestSharedRef = useRef({
    shortlistIds,
    votes,
    itineraryDays,
    groupNotes,
  });
  useEffect(() => {
    latestSharedRef.current = { shortlistIds, votes, itineraryDays, groupNotes };
  }, [shortlistIds, votes, itineraryDays, groupNotes]);

  const lastAppliedTimestampRef = useRef<number>(0);

  useEffect(() => {
    updateUrlWithRoomId(roomId);
    lastAppliedTimestampRef.current = 0;

    const unsubscribe = subscribeToTripRoom(
      roomId,
      (remote) => {
        if (remote.updatedAt && remote.updatedAt <= lastAppliedTimestampRef.current) {
          return;
        }
        lastAppliedTimestampRef.current = remote.updatedAt || Date.now();
        if (Array.isArray(remote.shortlistIds)) setShortlistIds(remote.shortlistIds);
        if (remote.votes && typeof remote.votes === 'object') setVotes(remote.votes);
        if (Array.isArray(remote.itineraryDays)) setItineraryDays(remote.itineraryDays);
        if (Array.isArray(remote.groupNotes)) setGroupNotes(remote.groupNotes);
      },
      (status) => setSyncStatus(status)
    );

    return unsubscribe;
  }, [roomId]);

  const broadcastRoomMutation = useCallback(
    (overrides: Partial<typeof latestSharedRef.current>) => {
      const nextPayload = {
        ...latestSharedRef.current,
        ...overrides,
      };
      latestSharedRef.current = nextPayload;
      lastAppliedTimestampRef.current = Date.now();
      void publishTripRoomState(roomId, nextPayload);
    },
    [roomId]
  );

  const switchRoom = useCallback((newRoomId: string) => {
    const clean = sanitizeRoomId(newRoomId);
    setRoomId(clean);
    setStatusAnnouncement(`Joined collaborative room ${clean}`);
  }, []);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    writeStorage(STORAGE_KEYS.currency, next);
    setStatusAnnouncement(`Prices displayed in ${next}`);
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyState((prev) => {
      const next: CurrencyCode = prev === 'INR' ? 'USD' : 'INR';
      writeStorage(STORAGE_KEYS.currency, next);
      setStatusAnnouncement(`Prices displayed in ${next}`);
      return next;
    });
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.shortlist, shortlistIds);
  }, [shortlistIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.votes, votes);
  }, [votes]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.userVotes, userVotedIds);
  }, [userVotedIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.itinerary, itineraryDays);
  }, [itineraryDays]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.notes, groupNotes);
  }, [groupNotes]);

  const clearEliminationsOnly = useCallback(() => {
    setSelectedVibe('all');
    setRequireFreeCancellation(false);
    setRequireBreakfast(false);
    setEliminatedSubHubs([]);
    setEliminatedPropertyIds([]);
  }, []);

  const resetFilters = useCallback(() => {
    setSelectedDestination('All');
    setMaxPriceUsd(0);
    setMinRating(0);
    setSortBy('recommended');
    clearEliminationsOnly();
    setStatusAnnouncement('All filters and Q&A eliminations reset');
  }, [clearEliminationsOnly]);

  const selectDestinationPill = useCallback(
    async (dest: string) => {
      setSelectedDestination(dest);
      clearEliminationsOnly();
      if (dest === 'All') {
        setParsedQuery(null);
        setSearchInput('');
        setIsLoading(true);
        const all = await searchProperties(null, 'All');
        setProperties(all);
        setIsLoading(false);
        setStatusAnnouncement(`Showing ${all.length} curated stays across all destinations`);
        return;
      }

      setParsedQuery({
        rawQuery: dest,
        destination: dest,
        source: 'local',
      });
      setSearchInput(`hotels in ${dest}`);
      setIsLoading(true);
      const results = await searchProperties(
        { rawQuery: dest, destination: dest, source: 'local' },
        dest
      );
      setProperties(results);
      setIsLoading(false);
      document.title = `${dest} Stays (${results.length}) | trip-ish`;
      setStatusAnnouncement(`Discovered ${results.length} stays in ${dest}`);
    },
    [clearEliminationsOnly]
  );

  const runSearch = useCallback(
    async (queryText: string) => {
      const trimmed = queryText.trim();
      setSearchInput(queryText);
      setActiveTabState('explore');
      setSelectedDestination('All');
      clearEliminationsOnly();

      if (!trimmed) {
        setParsedQuery(null);
        setIsLoading(true);
        const all = await searchProperties(null);
        setProperties(all);
        setIsLoading(false);
        document.title = 'Explore Stays | trip-ish';
        setStatusAnnouncement(`Showing ${all.length} curated global stays`);
        return;
      }

      setIsLoading(true);
      const parsed = await parseSearchQuery(trimmed);
      setParsedQuery(parsed);

      // Sync check-in/check-out calendar dates if NLP extracted month or nights
      const derived = deriveDatesFromParsedQuery(
        parsed.monthOrDates,
        parsed.nights,
        dateRange.checkIn
      );
      if (derived) {
        setDateRange((prev) => ({
          ...prev,
          checkIn: derived.checkIn,
          checkOut: derived.checkOut,
        }));
      }

      const results = await searchProperties(parsed);
      setProperties(results);
      setIsLoading(false);

      const label = parsed.destination || parsed.property || trimmed;
      document.title = `${label} (${results.length} Stays) | trip-ish`;
      setStatusAnnouncement(
        `Found ${results.length} stays for ${label}. Use the Q&A assistant, Map View, or scroll below.`
      );
    },
    [clearEliminationsOnly, dateRange.checkIn]
  );

  const setCheckIn = useCallback((isoDate: string) => {
    setDateRange((prev) => {
      const currentNights = computeNightsBetween(prev.checkIn, prev.checkOut);
      const safeOut = ensureValidCheckOut(isoDate, prev.checkOut, currentNights);
      return { ...prev, checkIn: isoDate, checkOut: safeOut };
    });
  }, []);

  const setCheckOut = useCallback((isoDate: string) => {
    setDateRange((prev) => ({
      ...prev,
      checkOut: ensureValidCheckOut(prev.checkIn, isoDate, 1),
    }));
  }, []);

  const setAdults = useCallback((adults: number) => {
    setDateRange((prev) => ({ ...prev, adults: Math.max(1, adults) }));
  }, []);

  const setRooms = useCallback((rooms: number) => {
    setDateRange((prev) => ({ ...prev, rooms: Math.max(1, rooms) }));
  }, []);

  const syncDatesToItinerary = useCallback(() => {
    const nights = Math.min(21, computeNightsBetween(dateRange.checkIn, dateRange.checkOut));
    setItineraryDays((prev) => {
      const nextDays: ItineraryDay[] = [];
      for (let i = 0; i < nights; i++) {
        const dayIso = addDaysPlain(dateRange.checkIn, i);
        const existing = prev[i];
        nextDays.push({
          id: existing?.id || `day-${Date.now()}-${i}`,
          dayNumber: i + 1,
          dateLabel: formatShortHumanDate(dayIso),
          title:
            existing?.title ||
            (i === 0
              ? 'Arrival & Check-in'
              : i === nights - 1
              ? 'Final Day & Evening Dinner'
              : 'Explore & Local Highlights'),
          propertyId: existing?.propertyId,
        });
      }
      broadcastRoomMutation({ itineraryDays: nextDays });
      return nextDays;
    });
    setActiveTabState('itinerary');
    document.title = 'Trip Itinerary & Discussion | trip-ish';
    setStatusAnnouncement(`Synced ${nights} trip days into the Itinerary Board`);
  }, [dateRange.checkIn, dateRange.checkOut, broadcastRoomMutation]);

  const removeParsedEntity = useCallback(
    async (field: 'property' | 'destination' | 'nights' | 'monthOrDates') => {
      if (!parsedQuery) return;
      const updated: ParsedQuery = {
        ...parsedQuery,
        [field]: undefined,
        correctedFrom: field === 'destination' ? undefined : parsedQuery.correctedFrom,
      };

      const hasAnyEntity = Boolean(
        updated.property || updated.destination || updated.nights || updated.monthOrDates
      );

      if (!hasAnyEntity) {
        setParsedQuery(null);
        setSearchInput('');
        clearEliminationsOnly();
        setIsLoading(true);
        const all = await searchProperties(null);
        setProperties(all);
        setIsLoading(false);
        setStatusAnnouncement(`Cleared filters. Showing ${all.length} stays.`);
        return;
      }

      setParsedQuery(updated);
      setIsLoading(true);
      const results = await searchProperties(updated);
      setProperties(results);
      setIsLoading(false);
      setStatusAnnouncement(`Updated search. Showing ${results.length} stays.`);
    },
    [parsedQuery, clearEliminationsOnly]
  );

  const clearSearch = useCallback(async () => {
    setSearchInput('');
    setParsedQuery(null);
    setSelectedDestination('All');
    clearEliminationsOnly();
    setIsLoading(true);
    const all = await searchProperties(null);
    setProperties(all);
    setIsLoading(false);
    document.title = 'Explore Stays | trip-ish';
    setStatusAnnouncement(`Cleared search. Showing ${all.length} global stays.`);
  }, [clearEliminationsOnly]);

  const toggleEliminateSubHub = useCallback((hub: string) => {
    setEliminatedSubHubs((prev) => {
      const exists = prev.includes(hub);
      const next = exists ? prev.filter((h) => h !== hub) : [...prev, hub];
      setStatusAnnouncement(
        exists ? `Restored stays in ${hub}` : `Eliminated stays in ${hub}`
      );
      return next;
    });
  }, []);

  const eliminateProperty = useCallback((propertyId: string, propertyName?: string) => {
    setEliminatedPropertyIds((prev) => {
      if (prev.includes(propertyId)) return prev;
      setStatusAnnouncement(
        `Eliminated ${propertyName || 'stay'}. You can undo anytime in the Q&A bar.`
      );
      return [...prev, propertyId];
    });
  }, []);

  const undoLastElimination = useCallback(() => {
    setEliminatedPropertyIds((prev) => {
      if (!prev.length) return prev;
      setStatusAnnouncement('Restored last eliminated stay');
      return prev.slice(0, -1);
    });
  }, []);

  const restoreAllEliminated = useCallback(() => {
    clearEliminationsOnly();
    setMaxPriceUsd(0);
    setMinRating(0);
    setStatusAnnouncement('Restored all eliminated stays');
  }, [clearEliminationsOnly]);

  const toggleShortlist = useCallback(
    (propertyId: string) => {
      setShortlistIds((prev) => {
        const exists = prev.includes(propertyId);
        const next = exists
          ? prev.filter((id) => id !== propertyId)
          : [...prev, propertyId];
        broadcastRoomMutation({ shortlistIds: next });
        setStatusAnnouncement(
          exists ? 'Removed stay from shortlist' : 'Saved stay to group shortlist'
        );
        return next;
      });
    },
    [broadcastRoomMutation]
  );

  const isShortlisted = useCallback(
    (propertyId: string) => shortlistIds.includes(propertyId),
    [shortlistIds]
  );

  const toggleVote = useCallback(
    (propertyId: string) => {
      setUserVotedIds((prevVoted) => {
        const alreadyVoted = prevVoted.includes(propertyId);
        setVotes((prevCounts) => {
          const nextVotes = {
            ...prevCounts,
            [propertyId]: Math.max(0, (prevCounts[propertyId] ?? 0) + (alreadyVoted ? -1 : 1)),
          };
          broadcastRoomMutation({ votes: nextVotes });
          return nextVotes;
        });
        return alreadyVoted
          ? prevVoted.filter((id) => id !== propertyId)
          : [...prevVoted, propertyId];
      });
    },
    [broadcastRoomMutation]
  );

  const assignPropertyToDay = useCallback(
    (dayId: string, propertyId: string | undefined) => {
      setItineraryDays((prev) => {
        const next = prev.map((day) => (day.id === dayId ? { ...day, propertyId } : day));
        broadcastRoomMutation({ itineraryDays: next });
        return next;
      });
    },
    [broadcastRoomMutation]
  );

  const addItineraryDay = useCallback(
    (dateLabel?: string, title?: string) => {
      setItineraryDays((prev) => {
        const nextNum = prev.length + 1;
        const newDay: ItineraryDay = {
          id: `day-${Date.now()}`,
          dayNumber: nextNum,
          dateLabel: dateLabel?.trim() || `Day ${nextNum}`,
          title: title?.trim() || 'Explore & Unwind',
        };
        const next = [...prev, newDay];
        broadcastRoomMutation({ itineraryDays: next });
        return next;
      });
    },
    [broadcastRoomMutation]
  );

  const updateItineraryDay = useCallback(
    (dayId: string, updates: Partial<Pick<ItineraryDay, 'dateLabel' | 'title'>>) => {
      setItineraryDays((prev) => {
        const next = prev.map((day) => (day.id === dayId ? { ...day, ...updates } : day));
        broadcastRoomMutation({ itineraryDays: next });
        return next;
      });
    },
    [broadcastRoomMutation]
  );

  const removeItineraryDay = useCallback(
    (dayId: string) => {
      setItineraryDays((prev) => {
        const next = prev
          .filter((day) => day.id !== dayId)
          .map((day, idx) => ({ ...day, dayNumber: idx + 1 }));
        broadcastRoomMutation({ itineraryDays: next });
        return next;
      });
    },
    [broadcastRoomMutation]
  );

  const addGroupNote = useCallback(
    (author: string, text: string, dayId?: string) => {
      const cleanText = text.trim();
      if (!cleanText) return;
      const colors = [
        'bg-blue-700',
        'bg-indigo-700',
        'bg-emerald-700',
        'bg-amber-700',
        'bg-rose-700',
      ];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const note: GroupNote = {
        id: `note-${Date.now()}`,
        author: author.trim() || 'Traveler',
        avatarColor: color,
        text: cleanText,
        timestamp: 'Just now',
        dayId,
      };
      setGroupNotes((prev) => {
        const next = [note, ...prev];
        broadcastRoomMutation({ groupNotes: next });
        return next;
      });
    },
    [broadcastRoomMutation]
  );

  const deleteGroupNote = useCallback(
    (noteId: string) => {
      setGroupNotes((prev) => {
        const next = prev.filter((n) => n.id !== noteId);
        broadcastRoomMutation({ groupNotes: next });
        return next;
      });
    },
    [broadcastRoomMutation]
  );

  const filteredProperties = useMemo(() => {
    const result = properties.filter((item) => {
      if (eliminatedPropertyIds.includes(item.id)) return false;

      if (item.subHub && eliminatedSubHubs.includes(item.subHub)) {
        return false;
      }

      if (selectedVibe !== 'all' && item.vibe && item.vibe !== selectedVibe) {
        return false;
      }

      if (requireFreeCancellation && item.hasFreeCancellation === false) {
        return false;
      }

      if (requireBreakfast && item.hasBreakfastIncluded === false) {
        return false;
      }

      if (maxPriceUsd > 0 && item.basePricePerNight > maxPriceUsd) {
        return false;
      }

      if (minRating > 0 && getNormalizedTenPointScore(item) < minRating) {
        return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...result].sort((a, b) => a.basePricePerNight - b.basePricePerNight);
    }

    if (sortBy === 'rating-desc') {
      return [...result].sort(
        (a, b) => getNormalizedTenPointScore(b) - getNormalizedTenPointScore(a)
      );
    }

    return result;
  }, [
    properties,
    eliminatedPropertyIds,
    eliminatedSubHubs,
    selectedVibe,
    requireFreeCancellation,
    requireBreakfast,
    maxPriceUsd,
    minRating,
    sortBy,
  ]);

  const totalEliminatedCount = Math.max(0, properties.length - filteredProperties.length);

  const shortlistedProperties = useMemo(() => {
    const map = new Map<string, Property>();
    for (const p of getAllKnownProperties()) map.set(p.id, p);
    for (const p of properties) map.set(p.id, p);
    return shortlistIds.map((id) => map.get(id)).filter((p): p is Property => Boolean(p));
  }, [shortlistIds, properties]);

  const value = useMemo<TripContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      exploreViewMode,
      setExploreViewMode,
      dateRange,
      setCheckIn,
      setCheckOut,
      setAdults,
      setRooms,
      activeNights,
      syncDatesToItinerary,
      currency,
      setCurrency,
      toggleCurrency,
      roomId,
      switchRoom,
      syncStatus,
      searchInput,
      setSearchInput,
      parsedQuery,
      properties,
      filteredProperties,
      selectedDestination,
      selectDestinationPill,
      maxPriceUsd,
      setMaxPriceUsd,
      minRating,
      setMinRating,
      sortBy,
      setSortBy,
      selectedVibe,
      setSelectedVibe,
      requireFreeCancellation,
      setRequireFreeCancellation,
      requireBreakfast,
      setRequireBreakfast,
      eliminatedSubHubs,
      toggleEliminateSubHub,
      eliminatedPropertyIds,
      eliminateProperty,
      undoLastElimination,
      restoreAllEliminated,
      totalEliminatedCount,
      resetFilters,
      statusAnnouncement,
      isLoading,
      selectedDealProperty,
      setSelectedDealProperty,
      shortlistIds,
      shortlistedProperties,
      toggleShortlist,
      isShortlisted,
      votes,
      userVotedIds,
      toggleVote,
      itineraryDays,
      assignPropertyToDay,
      addItineraryDay,
      updateItineraryDay,
      removeItineraryDay,
      groupNotes,
      addGroupNote,
      deleteGroupNote,
      runSearch,
      removeParsedEntity,
      clearSearch,
    }),
    [
      activeTab,
      setActiveTab,
      exploreViewMode,
      dateRange,
      setCheckIn,
      setCheckOut,
      setAdults,
      setRooms,
      activeNights,
      syncDatesToItinerary,
      currency,
      setCurrency,
      toggleCurrency,
      roomId,
      switchRoom,
      syncStatus,
      searchInput,
      parsedQuery,
      properties,
      filteredProperties,
      selectedDestination,
      selectDestinationPill,
      maxPriceUsd,
      minRating,
      sortBy,
      selectedVibe,
      requireFreeCancellation,
      requireBreakfast,
      eliminatedSubHubs,
      toggleEliminateSubHub,
      eliminatedPropertyIds,
      eliminateProperty,
      undoLastElimination,
      restoreAllEliminated,
      totalEliminatedCount,
      resetFilters,
      statusAnnouncement,
      isLoading,
      selectedDealProperty,
      shortlistIds,
      shortlistedProperties,
      toggleShortlist,
      isShortlisted,
      votes,
      userVotedIds,
      toggleVote,
      itineraryDays,
      assignPropertyToDay,
      addItineraryDay,
      updateItineraryDay,
      removeItineraryDay,
      groupNotes,
      addGroupNote,
      deleteGroupNote,
      runSearch,
      removeParsedEntity,
      clearSearch,
    ]
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
};

export function useTrip(): TripContextValue {
  const ctx = useContext(TripContext);
  if (!ctx) {
    throw new Error('useTrip must be used within a TripProvider');
  }
  return ctx;
}
