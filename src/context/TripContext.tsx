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
import { getAllKnownProperties, searchProperties } from '../services/hotelService';
import { parseSearchQuery } from '../services/searchParser';
import type {
  CurrencyCode,
  GroupNote,
  ItineraryDay,
  MinRatingFilter,
  ParsedQuery,
  Property,
  SortOption,
  SyncStatus,
  TabId,
} from '../types/trip';

const STORAGE_KEYS = {
  shortlist: 'trippish_v1_shortlist',
  votes: 'trippish_v1_votes',
  userVotes: 'trippish_v1_user_votes',
  itinerary: 'trippish_v1_itinerary',
  notes: 'trippish_v1_notes',
  currency: 'trippish_v1_currency',
};

const DEFAULT_ITINERARY: ItineraryDay[] = [
  { id: 'day-1', dayNumber: 1, dateLabel: 'Dec 14', title: 'Arrival & Sunset Check-in' },
  { id: 'day-2', dayNumber: 2, dateLabel: 'Dec 15', title: 'Island Hopping & Beach Club' },
  { id: 'day-3', dayNumber: 3, dateLabel: 'Dec 16', title: 'Slow Morning & Farewell Dinner' },
];

const DEFAULT_NOTES: GroupNote[] = [
  {
    id: 'note-1',
    author: 'Planner',
    avatarColor: 'bg-blue-600',
    text: 'Compare sea-view room rates across Agoda and Booking.com before locking in dates.',
    timestamp: '2h ago',
  },
  {
    id: 'note-2',
    author: 'Co-Planner',
    avatarColor: 'bg-emerald-600',
    text: 'Check free cancellation windows for December peak dates.',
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

function getNormalizedTenPointScore(property: Property): number {
  if (!property.ratings.length) return 0;
  const total = property.ratings.reduce((sum, r) => sum + (r.score / r.maxScore) * 10, 0);
  return total / property.ratings.length;
}

interface TripContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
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
  setSelectedDestination: (dest: string) => void;
  maxPriceUsd: number;
  setMaxPriceUsd: (price: number) => void;
  minRating: MinRatingFilter;
  setMinRating: (rating: MinRatingFilter) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  resetFilters: () => void;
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
  const [activeTab, setActiveTab] = useState<TabId>('explore');
  const [currency, setCurrencyState] = useState<CurrencyCode>(() =>
    readStorage<CurrencyCode>(STORAGE_KEYS.currency, 'INR')
  );
  const [roomId, setRoomId] = useState<string>(() => getInitialRoomId());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local-live');

  const [searchInput, setSearchInput] = useState('');
  const [parsedQuery, setParsedQuery] = useState<ParsedQuery | null>(null);
  const [properties, setProperties] = useState<Property[]>(SEED_PROPERTIES);
  const [selectedDestination, setSelectedDestination] = useState<string>('All');
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(0);
  const [minRating, setMinRating] = useState<MinRatingFilter>(0);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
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

  // Latest state ref for immediate outgoing room sync on local mutations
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

  // Subscribe to Firestore (or local BroadcastChannel fallback) for the active roomId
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
  }, []);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    writeStorage(STORAGE_KEYS.currency, next);
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyState((prev) => {
      const next: CurrencyCode = prev === 'INR' ? 'USD' : 'INR';
      writeStorage(STORAGE_KEYS.currency, next);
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

  const runSearch = useCallback(async (queryText: string) => {
    const trimmed = queryText.trim();
    setSearchInput(queryText);
    setActiveTab('explore');

    if (!trimmed) {
      setParsedQuery(null);
      setIsLoading(true);
      const all = await searchProperties(null);
      setProperties(all);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const parsed = await parseSearchQuery(trimmed);
    setParsedQuery(parsed);
    const results = await searchProperties(parsed);
    setProperties(results);
    setIsLoading(false);
  }, []);

  const removeParsedEntity = useCallback(
    async (field: 'property' | 'destination' | 'nights' | 'monthOrDates') => {
      if (!parsedQuery) return;
      const updated: ParsedQuery = {
        ...parsedQuery,
        [field]: undefined,
      };

      const hasAnyEntity = Boolean(
        updated.property || updated.destination || updated.nights || updated.monthOrDates
      );

      if (!hasAnyEntity) {
        setParsedQuery(null);
        setSearchInput('');
        setIsLoading(true);
        const all = await searchProperties(null);
        setProperties(all);
        setIsLoading(false);
        return;
      }

      setParsedQuery(updated);
      setIsLoading(true);
      const results = await searchProperties(updated);
      setProperties(results);
      setIsLoading(false);
    },
    [parsedQuery]
  );

  const clearSearch = useCallback(async () => {
    setSearchInput('');
    setParsedQuery(null);
    setIsLoading(true);
    const all = await searchProperties(null);
    setProperties(all);
    setIsLoading(false);
  }, []);

  const toggleShortlist = useCallback(
    (propertyId: string) => {
      setShortlistIds((prev) => {
        const next = prev.includes(propertyId)
          ? prev.filter((id) => id !== propertyId)
          : [...prev, propertyId];
        broadcastRoomMutation({ shortlistIds: next });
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
        'bg-blue-600',
        'bg-indigo-600',
        'bg-emerald-600',
        'bg-amber-600',
        'bg-rose-600',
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

  const resetFilters = useCallback(() => {
    setSelectedDestination('All');
    setMaxPriceUsd(0);
    setMinRating(0);
    setSortBy('recommended');
  }, []);

  const filteredProperties = useMemo(() => {
    const result = properties.filter((item) => {
      if (selectedDestination !== 'All') {
        const destLower = selectedDestination.toLowerCase();
        const matchesDest =
          item.destination.toLowerCase().includes(destLower) ||
          item.location.toLowerCase().includes(destLower);
        if (!matchesDest) return false;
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
  }, [properties, selectedDestination, maxPriceUsd, minRating, sortBy]);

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
      setSelectedDestination,
      maxPriceUsd,
      setMaxPriceUsd,
      minRating,
      setMinRating,
      sortBy,
      setSortBy,
      resetFilters,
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
      maxPriceUsd,
      minRating,
      sortBy,
      resetFilters,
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
