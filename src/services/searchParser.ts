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

const KNOWN_DESTINATIONS = [
  'krabi',
  'klong muang',
  'alleppey',
  'alappuzha',
  'mararikulam',
  'kerala',
  'phuket',
  'nai yang',
  'bangkok',
  'goa',
  'nerul',
  'bali',
  'uluwatu',
  'kochi',
  'munnar',
  'udaipur',
  'rajasthan',
  'thailand',
  'indonesia',
  'india',
];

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
  'resort',
  'stay',
  'place',
  'room',
  'called',
  'named',
  'in',
  'at',
  'near',
  'around',
  'sometime',
  'during',
  'around',
  'with',
  'my',
  'friends',
  'group',
  'please',
  'trip',
  'night',
  'nights',
]);

function toTitleCase(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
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
  const monthRegex = new RegExp(`\\b(?:sometime\\s+in\\s+|in\\s+|during\\s+)?(${MONTHS.join('|')})(?:\\s+(\\d{1,2}))?\\b`, 'i');
  const monthMatch = working.match(monthRegex);
  if (monthMatch) {
    const canonicalMonth = MONTH_CANONICAL[monthMatch[1].toLowerCase()] || toTitleCase(monthMatch[1]);
    monthOrDates = monthMatch[2] ? `${canonicalMonth} ${monthMatch[2]}` : canonicalMonth;
    working = working.replace(monthMatch[0], ' ');
  } else {
    const weekendMatch = working.match(/\b(this weekend|next weekend|next week|next month)\b/i);
    if (weekendMatch) {
      monthOrDates = toTitleCase(weekendMatch[1]);
      working = working.replace(weekendMatch[0], ' ');
    }
  }

  // 3. Extract destination (known destinations first, then "in <location>" pattern)
  let destination: string | undefined;
  for (const dest of KNOWN_DESTINATIONS) {
    const destRegex = new RegExp(`\\b${dest}\\b`, 'i');
    const match = working.match(destRegex);
    if (match) {
      destination = toTitleCase(dest);
      working = working.replace(new RegExp(`\\b(?:in|at|near)\\s+${dest}\\b|\\b${dest}\\b`, 'i'), ' ');
      break;
    }
  }

  if (!destination) {
    const inLocMatch = working.match(/\b(?:in|at|near)\s+([a-z]{3,}(?:\s+[a-z]{3,})?)\b/i);
    if (inLocMatch) {
      const candidate = inLocMatch[1].trim();
      if (!MONTH_CANONICAL[candidate.toLowerCase()]) {
        destination = toTitleCase(candidate);
        working = working.replace(inLocMatch[0], ' ');
      }
    }
  }

  // 4. Extract property name ("called X" / "named X" or remaining non-filler tokens)
  let property: string | undefined;
  const calledMatch = cleaned.match(
    /\b(?:called|named)\s+([a-z0-9\s'&-]+?)(?=\s+(?:in|at|for|sometime|during|on)\b|$)/i
  );
  if (calledMatch && calledMatch[1].trim()) {
    property = toTitleCase(calledMatch[1]);
  } else {
    const remainingTokens = working
      .replace(/[^a-z0-9\s'-]/gi, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1 && !FILLER_WORDS.has(t.toLowerCase()));

    if (remainingTokens.length > 0) {
      property = toTitleCase(remainingTokens.join(' '));
    }
  }

  return {
    rawQuery: cleaned,
    property,
    destination,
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
                  text: `Extract hotel search entities from this user query. Return ONLY valid JSON with optional keys: "property" (string), "destination" (string), "nights" (number), "monthOrDates" (string). Omit keys not mentioned. Query: "${trimmed}"`,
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
    return {
      rawQuery: trimmed,
      property: parsed.property ? String(parsed.property).trim() : undefined,
      destination: parsed.destination ? String(parsed.destination).trim() : undefined,
      nights: typeof parsed.nights === 'number' && parsed.nights > 0 ? parsed.nights : undefined,
      monthOrDates: parsed.monthOrDates ? String(parsed.monthOrDates).trim() : undefined,
      source: 'gemini',
    };
  } catch {
    return parseQueryLocally(trimmed);
  }
}
