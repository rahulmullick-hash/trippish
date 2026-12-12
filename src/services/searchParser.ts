import type { ParsedQuery } from '../types/trip';

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
  'jan',
  'feb',
  'mar',
  'apr',
  'jun',
  'jul',
  'aug',
  'sep',
  'sept',
  'oct',
  'nov',
  'dec',
];

const MONTH_CANONICAL: Record<string, string> = {
  jan: 'January',
  january: 'January',
  feb: 'February',
  february: 'February',
  mar: 'March',
  march: 'March',
  apr: 'April',
  april: 'April',
  may: 'May',
  jun: 'June',
  june: 'June',
  jul: 'July',
  july: 'July',
  aug: 'August',
  august: 'August',
  sep: 'September',
  sept: 'September',
  september: 'September',
  oct: 'October',
  october: 'October',
  nov: 'November',
  november: 'November',
  dec: 'December',
  december: 'December',
};

export const KNOWN_DESTINATIONS = [
  'kerala',
  'kochi',
  'munnar',
  'alleppey',
  'alappuzha',
  'mararikulam',
  'wayanad',
  'varkala',
  'kovalam',
  'kumarakom',
  'thekkady',
  'krabi',
  'klong muang',
  'phuket',
  'nai yang',
  'bangkok',
  'pattaya',
  'koh samui',
  'chiang mai',
  'goa',
  'nerul',
  'candolim',
  'anjuna',
  'vagator',
  'palolem',
  'bali',
  'uluwatu',
  'ubud',
  'seminyak',
  'canggu',
  'udaipur',
  'jaipur',
  'jodhpur',
  'jaisalmer',
  'rajasthan',
  'mumbai',
  'delhi',
  'new delhi',
  'bangalore',
  'bengaluru',
  'hyderabad',
  'chennai',
  'kolkata',
  'pune',
  'manali',
  'shimla',
  'kasol',
  'dharamshala',
  'himachal',
  'mussoorie',
  'rishikesh',
  'nainital',
  'uttarakhand',
  'pondicherry',
  'puducherry',
  'coorg',
  'chikmagalur',
  'ooty',
  'kodaikanal',
  'gokarna',
  'hampi',
  'darjeeling',
  'gangtok',
  'shillong',
  'andaman',
  'havelock',
  'leh',
  'ladakh',
  'srinagar',
  'gulmarg',
  'kashmir',
  'lonavala',
  'mahabaleshwar',
  'alibaug',
  'singapore',
  'dubai',
  'abu dhabi',
  'maldives',
  'sri lanka',
  'colombo',
  'galle',
  'vietnam',
  'hanoi',
  'da nang',
  'ho chi minh',
  'tokyo',
  'kyoto',
  'osaka',
  'seoul',
  'london',
  'paris',
  'rome',
  'amsterdam',
  'barcelona',
  'new york',
  'sydney',
  'thailand',
  'indonesia',
  'india',
  'japan',
];

// Explicit common spelling variations and typos -> canonical destination
const DESTINATION_ALIASES: Record<string, string> = {
  kerela: 'Kerala',
  kerla: 'Kerala',
  keralam: 'Kerala',
  cochin: 'Kochi',
  allepey: 'Alleppey',
  allapuzha: 'Alleppey',
  munar: 'Munnar',
  waynad: 'Wayanad',
  kovallam: 'Kovalam',
  banglore: 'Bengaluru',
  bangaluru: 'Bengaluru',
  bombay: 'Mumbai',
  pondichery: 'Pondicherry',
  puduchery: 'Pondicherry',
  pondi: 'Pondicherry',
  udaipir: 'Udaipur',
  udaipoor: 'Udaipur',
  jaipoor: 'Jaipur',
  manalli: 'Manali',
  shimlla: 'Shimla',
  simla: 'Shimla',
  rishikes: 'Rishikesh',
  hrishikesh: 'Rishikesh',
  mussorie: 'Mussoorie',
  musoorie: 'Mussoorie',
  darjiling: 'Darjeeling',
  kodai: 'Kodaikanal',
  madikeri: 'Coorg',
  kodagu: 'Coorg',
  singapor: 'Singapore',
  maldive: 'Maldives',
  tailand: 'Thailand',
};

const FILLER_WORDS = new Set([
  'i',
  'want',
  'to',
  'book',
  'find',
  'search',
  'look',
  'looking',
  'for',
  'a',
  'an',
  'the',
  'hotel',
  'hotels',
  'resort',
  'resorts',
  'stay',
  'stays',
  'villa',
  'villas',
  'hostel',
  'hostels',
  'homestay',
  'homestays',
  'place',
  'places',
  'options',
  'room',
  'rooms',
  'called',
  'named',
  'in',
  'at',
  'near',
  'around',
  'sometime',
  'during',
  'with',
  'my',
  'friends',
  'group',
  'please',
  'trip',
  'night',
  'nights',
  'best',
  'good',
  'top',
  'cheap',
  'luxury',
  'budget',
]);

function toTitleCase(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function resolveDestinationTypo(rawCandidate: string): {
  canonical: string;
  wasCorrected: boolean;
} {
  const lower = rawCandidate.trim().toLowerCase();
  if (!lower) return { canonical: '', wasCorrected: false };

  if (DESTINATION_ALIASES[lower]) {
    const target = DESTINATION_ALIASES[lower];
    return {
      canonical: target,
      wasCorrected: target.toLowerCase() !== lower,
    };
  }

  const exactKnown = KNOWN_DESTINATIONS.find((d) => d === lower);
  if (exactKnown) {
    return { canonical: toTitleCase(exactKnown), wasCorrected: false };
  }

  // Fuzzy match single-word or multi-word destination typos (edit distance <= 1 for 5-6 chars, <= 2 for 7+ chars)
  if (lower.length >= 5) {
    const maxDist = lower.length >= 7 ? 2 : 1;
    let bestMatch = '';
    let bestDist = maxDist + 1;

    for (const known of KNOWN_DESTINATIONS) {
      if (Math.abs(known.length - lower.length) > maxDist) continue;
      // Require same starting letter to avoid false swaps across unrelated short cities
      if (known[0] !== lower[0]) continue;
      const dist = levenshteinDistance(lower, known);
      if (dist < bestDist) {
        bestDist = dist;
        bestMatch = known;
      }
    }

    if (bestMatch && bestDist <= maxDist) {
      return { canonical: toTitleCase(bestMatch), wasCorrected: true };
    }
  }

  return { canonical: toTitleCase(rawCandidate), wasCorrected: false };
}

export function parseQueryLocally(rawQuery: string): ParsedQuery {
  const cleaned = rawQuery.trim();
  if (!cleaned) {
    return { rawQuery: '', source: 'local' };
  }

  let working = cleaned.toLowerCase();

  // 1. Extract nights
  let nights: number | undefined;
  const nightsMatch = working.match(/\b(\d{1,2})\s*(?:nights?|nts?|days?)\b/i);
  if (nightsMatch) {
    nights = parseInt(nightsMatch[1], 10);
    working = working.replace(nightsMatch[0], ' ');
  }

  // 2. Extract month or date phrase
  let monthOrDates: string | undefined;
  const monthRegex = new RegExp(
    `\\b(?:sometime\\s+in\\s+|in\\s+|during\\s+)?(${MONTHS.join('|')})(?:\\s+(\\d{1,2}))?\\b`,
    'i'
  );
  const monthMatch = working.match(monthRegex);
  if (monthMatch) {
    const canonicalMonth =
      MONTH_CANONICAL[monthMatch[1].toLowerCase()] || toTitleCase(monthMatch[1]);
    monthOrDates = monthMatch[2] ? `${canonicalMonth} ${monthMatch[2]}` : canonicalMonth;
    working = working.replace(monthMatch[0], ' ');
  } else {
    const weekendMatch = working.match(
      /\b(this weekend|next weekend|next week|next month)\b/i
    );
    if (weekendMatch) {
      monthOrDates = toTitleCase(weekendMatch[1]);
      working = working.replace(weekendMatch[0], ' ');
    }
  }

  // 3. Extract destination (check aliases & known destinations first, then "in/at/near <Place>" with typo correction)
  let destination: string | undefined;
  let correctedFrom: string | undefined;

  for (const [alias, canonical] of Object.entries(DESTINATION_ALIASES)) {
    const aliasRegex = new RegExp(`\\b${alias}\\b`, 'i');
    if (aliasRegex.test(working)) {
      destination = canonical;
      if (alias.toLowerCase() !== canonical.toLowerCase()) {
        correctedFrom = toTitleCase(alias);
      }
      working = working.replace(
        new RegExp(`\\b(?:in|at|near|around|to)\\s+${alias}\\b|\\b${alias}\\b`, 'i'),
        ' '
      );
      break;
    }
  }

  if (!destination) {
    for (const dest of KNOWN_DESTINATIONS) {
      const destRegex = new RegExp(`\\b${dest}\\b`, 'i');
      if (destRegex.test(working)) {
        destination = toTitleCase(dest);
        working = working.replace(
          new RegExp(`\\b(?:in|at|near|around|to)\\s+${dest}\\b|\\b${dest}\\b`, 'i'),
          ' '
        );
        break;
      }
    }
  }

  if (!destination) {
    const inLocMatch = working.match(
      /\b(?:in|at|near|around|to)\s+([a-z]{3,}(?:\s+[a-z]{3,}){0,2}?)(?=\s+(?:for|sometime|during|with|on|under|from)\b|$)/i
    );
    if (inLocMatch) {
      const candidate = inLocMatch[1].trim();
      if (!MONTH_CANONICAL[candidate.toLowerCase()]) {
        const resolved = resolveDestinationTypo(candidate);
        destination = resolved.canonical;
        if (resolved.wasCorrected) {
          correctedFrom = toTitleCase(candidate);
        }
        working = working.replace(inLocMatch[0], ' ');
      }
    }
  }

  // 4. Extract property name
  let property: string | undefined;
  const calledMatch = cleaned.match(
    /\b(?:called|named)\s+([a-z0-9\s'&-]+?)(?=\s+(?:in|at|near|for|sometime|during|on)\b|$)/i
  );
  if (calledMatch && calledMatch[1].trim()) {
    property = toTitleCase(calledMatch[1]);
  } else {
    const remainingTokens = working
      .replace(/[^a-z0-9\s'-]/gi, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1 && !FILLER_WORDS.has(t.toLowerCase()));

    if (remainingTokens.length > 0) {
      const candidateRaw = remainingTokens.join(' ');
      if (
        !destination &&
        remainingTokens.length <= 2 &&
        !/\b(hotel|resort|inn|palace|taj|marriott|hilton|hyatt|oberoi|itc|radisson|leela|novotel|ibis|zostel)\b/i.test(
          cleaned
        )
      ) {
        const resolved = resolveDestinationTypo(candidateRaw);
        destination = resolved.canonical;
        if (resolved.wasCorrected) {
          correctedFrom = toTitleCase(candidateRaw);
        }
      } else {
        property = toTitleCase(candidateRaw);
      }
    }
  }

  return {
    rawQuery: cleaned,
    property,
    destination,
    correctedFrom,
    nights,
    monthOrDates,
    source: 'local',
  };
}

export async function parseSearchQuery(rawQuery: string): Promise<ParsedQuery> {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return { rawQuery: '', source: 'local' };
  }

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey) {
    return parseQueryLocally(trimmed);
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Extract hotel search entities from this user query (auto-correct spelling typos like "kerela" -> "Kerala"). Return ONLY valid JSON with optional keys: "property" (string), "destination" (string), "nights" (number), "monthOrDates" (string). Omit keys not mentioned. Query: "${trimmed}"`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      }
    );

    if (!response.ok) {
      return parseQueryLocally(trimmed);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return parseQueryLocally(trimmed);
    }

    const parsed = JSON.parse(text) as Partial<ParsedQuery>;
    const resolvedDest = parsed.destination
      ? resolveDestinationTypo(String(parsed.destination))
      : null;

    return {
      rawQuery: trimmed,
      property: parsed.property ? String(parsed.property).trim() : undefined,
      destination: resolvedDest ? resolvedDest.canonical : undefined,
      nights:
        typeof parsed.nights === 'number' && parsed.nights > 0 ? parsed.nights : undefined,
      monthOrDates: parsed.monthOrDates ? String(parsed.monthOrDates).trim() : undefined,
      source: 'gemini',
    };
  } catch {
    return parseQueryLocally(trimmed);
  }
}
