import { SEED_PROPERTIES } from '../data/properties';
import type { ParsedQuery, Property } from '../types/trip';

const SIMULATED_LATENCY_MS = 320;

export async function searchProperties(parsedQuery: ParsedQuery | null): Promise<Property[]> {
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS));

  if (!parsedQuery) {
    return SEED_PROPERTIES;
  }

  const propertyTerm = parsedQuery.property?.toLowerCase().trim() || '';
  const destinationTerm = parsedQuery.destination?.toLowerCase().trim() || '';
  const rawTerm = parsedQuery.rawQuery?.toLowerCase().trim() || '';

  if (!propertyTerm && !destinationTerm && !rawTerm) {
    return SEED_PROPERTIES;
  }

  const scored = SEED_PROPERTIES.map((item) => {
    const searchable = [
      item.name,
      item.location,
      item.destination,
      item.country,
      item.propertyType,
      ...item.tags,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;

    if (propertyTerm && item.name.toLowerCase().includes(propertyTerm)) {
      score += 10;
    } else if (propertyTerm) {
      const words = propertyTerm.split(/\s+/);
      for (const word of words) {
        if (word.length > 2 && searchable.includes(word)) {
          score += 4;
        }
      }
    }

    if (
      destinationTerm &&
      (item.destination.toLowerCase().includes(destinationTerm) ||
        item.location.toLowerCase().includes(destinationTerm) ||
        item.country.toLowerCase().includes(destinationTerm))
    ) {
      score += 8;
    }

    if (score === 0 && rawTerm) {
      const rawTokens = rawTerm.split(/\s+/).filter((t) => t.length > 2);
      for (const token of rawTokens) {
        if (searchable.includes(token)) {
          score += 2;
        }
      }
    }

    return { item, score };
  });

  const matches = scored.filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score);

  return matches.map((entry) => entry.item);
}
