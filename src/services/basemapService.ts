import type { FeatureCollection, Feature, Geometry } from 'geojson';
import type { TimePoint } from '@/types';
import {
  AVAILABLE_BASEMAPS,
  findClosestBasemapYear,
  type BasemapYear,
} from './basemapRegistry';

const cache = new Map<string, FeatureCollection>();

const BASE_PATH = import.meta.env.BASE_URL + 'basemaps/';

/** Misma estructura que en github.com/aourednik/historical-basemaps/tree/master/geojson */
const GITHUB_HISTORICAL_BASEMAPS_GEOJSON =
  'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/';

async function fetchBasemap(file: string): Promise<FeatureCollection> {
  const cached = cache.get(file);
  if (cached) return cached;

  let response = await fetch(BASE_PATH + file);
  if (!response.ok) {
    response = await fetch(GITHUB_HISTORICAL_BASEMAPS_GEOJSON + file);
  }
  if (!response.ok) {
    throw new Error(`Failed to load basemap: ${file} (${response.status})`);
  }

  const data: FeatureCollection = await response.json();
  cache.set(file, data);
  return data;
}

/**
 * Load the full basemap for a specific year file.
 */
export async function loadBasemap(file: string): Promise<FeatureCollection> {
  return fetchBasemap(file);
}

/**
 * Load the basemap closest to the given year.
 */
export async function loadBasemapForYear(year: TimePoint): Promise<{
  data: FeatureCollection;
  basemapYear: BasemapYear;
}> {
  const basemapYear = findClosestBasemapYear(year);
  const data = await fetchBasemap(basemapYear.file);
  return { data, basemapYear };
}

/**
 * Extract features matching specific entity names from a basemap.
 */
export function filterFeaturesByNames(
  basemap: FeatureCollection,
  names: string[]
): Feature<Geometry>[] {
  const nameSet = new Set(names);
  return basemap.features.filter(
    (f) => f.properties && nameSet.has(f.properties.NAME as string)
  );
}

/**
 * Load all available basemap years. Returns the list of available years.
 */
export function getAvailableYears(): number[] {
  return AVAILABLE_BASEMAPS.map((bm) => bm.year);
}

/**
 * Preload basemaps for a range of years (for smooth timeline scrubbing).
 */
export async function preloadBasemapsForRange(
  minYear: TimePoint,
  maxYear: TimePoint
): Promise<void> {
  const relevant = AVAILABLE_BASEMAPS.filter(
    (bm) => bm.year >= minYear && bm.year <= maxYear
  );
  await Promise.all(relevant.map((bm) => fetchBasemap(bm.file)));
}

/**
 * Get all entity names present in a given basemap.
 */
export async function getEntityNamesForYear(year: TimePoint): Promise<string[]> {
  const { data } = await loadBasemapForYear(year);
  const names = new Set<string>();
  for (const f of data.features) {
    if (f.properties?.NAME) {
      names.add(f.properties.NAME as string);
    }
  }
  return [...names].sort();
}

/**
 * Quick single call: get the polygon(s) for a named entity at the
 * closest available year. This is the "simple call" entry point.
 */
export async function getEntityFeatures(
  entityName: string,
  year: TimePoint
): Promise<Feature<Geometry>[]> {
  const { data } = await loadBasemapForYear(year);
  return filterFeaturesByNames(data, [entityName]);
}
