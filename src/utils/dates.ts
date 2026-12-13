// Location-agnostic calendar date utilities powered by Temporal.PlainDate
// with conditional dynamic polyfill loading for Safari/older WebViews (per Modern Web Guidance).

interface PlainDateLike {
  year: number;
  month: number;
  day: number;
  add(duration: { days?: number; months?: number }): PlainDateLike;
  until(other: PlainDateLike, options?: { largestUnit?: 'days' }): { days: number };
  toString(): string;
}

interface TemporalNamespaceLike {
  Now: { plainDateISO(): PlainDateLike };
  PlainDate: {
    from(item: string | { year: number; month: number; day: number }): PlainDateLike;
    compare(one: PlainDateLike, two: PlainDateLike): number;
  };
}

function getNativeOrPolyfilledTemporal(): TemporalNamespaceLike | null {
  const g = globalThis as unknown as { Temporal?: TemporalNamespaceLike };
  return g.Temporal ?? null;
}

// Conditionally load temporal-polyfill ONLY when native Temporal is absent
export function ensureTemporalLoaded(): void {
  if (typeof window === 'undefined') return;
  if (!getNativeOrPolyfilledTemporal()) {
    void import('temporal-polyfill').then((mod) => {
      const g = globalThis as unknown as { Temporal?: unknown };
      if (!g.Temporal) {
        g.Temporal = mod.Temporal;
      }
    });
  }
}

// Pure integer Gregorian fallback used synchronously before polyfill chunk finishes loading
function parseYmd(iso: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  return {
    year: Number(m[1]),
    month: Number(m[2]),
    day: Number(m[3]),
  };
}

function toJulianDay(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045
  );
}

function fromJulianDay(jd: number): string {
  const a = jd + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(
    day
  ).padStart(2, '0')}`;
}

export function getTodayPlainIso(): string {
  const T = getNativeOrPolyfilledTemporal();
  if (T) {
    return T.Now.plainDateISO().toString();
  }
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function addDaysPlain(isoDate: string, daysToAdd: number): string {
  const T = getNativeOrPolyfilledTemporal();
  if (T) {
    try {
      return T.PlainDate.from(isoDate).add({ days: daysToAdd }).toString();
    } catch {
      // fall through
    }
  }
  const parsed = parseYmd(isoDate);
  if (!parsed) return isoDate;
  return fromJulianDay(toJulianDay(parsed.year, parsed.month, parsed.day) + daysToAdd);
}

export function computeNightsBetween(checkIn: string, checkOut: string): number {
  const T = getNativeOrPolyfilledTemporal();
  if (T) {
    try {
      const start = T.PlainDate.from(checkIn);
      const end = T.PlainDate.from(checkOut);
      const diff = start.until(end, { largestUnit: 'days' }).days;
      return Math.max(1, diff);
    } catch {
      // fall through
    }
  }
  const p1 = parseYmd(checkIn);
  const p2 = parseYmd(checkOut);
  if (!p1 || !p2) return 1;
  return Math.max(1, toJulianDay(p2.year, p2.month, p2.day) - toJulianDay(p1.year, p1.month, p1.day));
}

export function ensureValidCheckOut(
  checkIn: string,
  currentCheckOut: string,
  fallbackNights = 3
): string {
  const p1 = parseYmd(checkIn);
  const p2 = parseYmd(currentCheckOut);
  if (!p1) return currentCheckOut;
  if (!p2) return addDaysPlain(checkIn, Math.max(1, fallbackNights));

  const diff = toJulianDay(p2.year, p2.month, p2.day) - toJulianDay(p1.year, p1.month, p1.day);
  if (diff < 1) {
    return addDaysPlain(checkIn, Math.max(1, fallbackNights));
  }
  return currentCheckOut;
}

export function getDefaultDateRange(): { checkIn: string; checkOut: string } {
  const today = getTodayPlainIso();
  const checkIn = addDaysPlain(today, 7);
  const checkOut = addDaysPlain(checkIn, 3);
  return { checkIn, checkOut };
}

const MONTH_NUMBER_MAP: Record<string, number> = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

export function deriveDatesFromParsedQuery(
  monthOrDates?: string,
  nights?: number,
  currentCheckIn?: string
): { checkIn: string; checkOut: string } | null {
  const stayNights = nights && nights > 0 ? nights : 3;
  const today = parseYmd(getTodayPlainIso()) || { year: 2026, month: 12, day: 13 };

  if (monthOrDates) {
    const parts = monthOrDates.trim().split(/\s+/);
    const monthNum = MONTH_NUMBER_MAP[parts[0].toLowerCase()];
    if (monthNum) {
      const explicitDay = parts[1] ? Math.min(28, Math.max(1, parseInt(parts[1], 10) || 15)) : 15;
      let targetYear = today.year;
      if (
        monthNum < today.month ||
        (monthNum === today.month && explicitDay < today.day)
      ) {
        targetYear += 1;
      }
      const checkIn = `${targetYear}-${String(monthNum).padStart(2, '0')}-${String(
        explicitDay
      ).padStart(2, '0')}`;
      return {
        checkIn,
        checkOut: addDaysPlain(checkIn, stayNights),
      };
    }
  }

  if (nights && nights > 0 && currentCheckIn) {
    return {
      checkIn: currentCheckIn,
      checkOut: addDaysPlain(currentCheckIn, nights),
    };
  }

  return null;
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatShortHumanDate(isoDate: string): string {
  const p = parseYmd(isoDate);
  if (!p) return isoDate;
  return `${SHORT_MONTHS[p.month - 1] || ''} ${p.day}`;
}

export function formatMmDdYyyy(isoDate: string): string {
  const p = parseYmd(isoDate);
  if (!p) return '';
  return `${String(p.month).padStart(2, '0')}${String(p.day).padStart(2, '0')}${p.year}`;
}
