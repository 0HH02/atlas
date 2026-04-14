import type { TimePoint } from '@/types';

export interface BasemapYear {
  year: TimePoint;
  file: string;
}

export const AVAILABLE_BASEMAPS: BasemapYear[] = [
  { year: -1500, file: 'world_bc1500.geojson' },
  { year: -1000, file: 'world_bc1000.geojson' },
  { year: -700,  file: 'world_bc700.geojson' },
  { year: -500,  file: 'world_bc500.geojson' },
  { year: -400,  file: 'world_bc400.geojson' },
  { year: -323,  file: 'world_bc323.geojson' },
  { year: -300,  file: 'world_bc300.geojson' },
  { year: -200,  file: 'world_bc200.geojson' },
  { year: -100,  file: 'world_bc100.geojson' },
  { year: -1,    file: 'world_bc1.geojson' },
  { year: 100,   file: 'world_100.geojson' },
  { year: 200,   file: 'world_200.geojson' },
];

/**
 * Maps each empire ID to an array of { year, names } entries.
 * `names` are the GeoJSON feature NAME properties that represent
 * that empire at that basemap year.
 */
export const EMPIRE_ENTITY_MAP: Record<string, { year: TimePoint; names: string[] }[]> = {
  persa: [
    { year: -500, names: ['Achaemenid Empire'] },
    { year: -400, names: ['Achaemenid Empire'] },
  ],
  egipcio: [
    { year: -1500, names: ['Egypt'] },
    { year: -1000, names: ['Egypt'] },
    { year: -700,  names: ['Egypt'] },
    { year: -300,  names: ['Ptolemaic Kingdom'] },
    { year: -200,  names: ['Ptolemaic Kingdom'] },
    { year: -100,  names: ['Ptolemaic Kingdom'] },
  ],
  griego: [
    { year: -1500, names: ['Greek city-states'] },
    { year: -1000, names: ['Greek city-states'] },
    { year: -700,  names: ['Greek city-states'] },
    { year: -500,  names: ['Greek city-states'] },
    { year: -400,  names: ['Greek city-states', 'Greek colonies'] },
    { year: -323,  names: ['Empire of Alexander', 'Greek city-states'] },
    { year: -300,  names: ['Greek city-states', 'Kingdom of Kassander', 'Kingdom of Lysimachus', 'Kingdom of Antigonus'] },
    { year: -200,  names: ['Macedon and Hellenic League'] },
  ],
};

/**
 * Find the closest available basemap year to a given target year.
 */
export function findClosestBasemapYear(targetYear: TimePoint): BasemapYear {
  let closest = AVAILABLE_BASEMAPS[0];
  let minDiff = Math.abs(targetYear - closest.year);

  for (const bm of AVAILABLE_BASEMAPS) {
    const diff = Math.abs(targetYear - bm.year);
    if (diff < minDiff) {
      minDiff = diff;
      closest = bm;
    }
  }
  return closest;
}

/**
 * For a given empire, find the closest mapping entry to the current year.
 * Returns null if the empire has no mapping for any year near the target.
 */
export function findEmpireMapping(
  empireId: string,
  targetYear: TimePoint
): { basemapYear: TimePoint; names: string[] } | null {
  const entries = EMPIRE_ENTITY_MAP[empireId];
  if (!entries || entries.length === 0) return null;

  let closest = entries[0];
  let minDiff = Math.abs(targetYear - closest.year);

  for (const entry of entries) {
    const diff = Math.abs(targetYear - entry.year);
    if (diff < minDiff) {
      minDiff = diff;
      closest = entry;
    }
  }

  if (minDiff > 150) return null;

  return { basemapYear: closest.year, names: closest.names };
}

/**
 * Get all unique entity names from all empires across all years.
 * Useful for quick lookup.
 */
export function getAllEntityNames(): string[] {
  const names = new Set<string>();
  for (const entries of Object.values(EMPIRE_ENTITY_MAP)) {
    for (const entry of entries) {
      for (const name of entry.names) {
        names.add(name);
      }
    }
  }
  return [...names];
}
