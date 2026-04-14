import * as turf from '@turf/turf';
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Point, Polygon } from 'geojson';
import type { TimePoint } from '@/types';

type PolyFeature = Feature<Polygon | MultiPolygon>;

export interface PinRegionHighlightParts {
  outlines: FeatureCollection<Polygon | MultiPolygon>;
  labelPoint: FeatureCollection<Point>;
}

const EMPTY_OUTLINES: FeatureCollection<Polygon | MultiPolygon> = {
  type: 'FeatureCollection',
  features: [],
};

const EMPTY_LABEL: FeatureCollection<Point> = {
  type: 'FeatureCollection',
  features: [],
};

export const EMPTY_PIN_REGION_PARTS: PinRegionHighlightParts = {
  outlines: EMPTY_OUTLINES,
  labelPoint: EMPTY_LABEL,
};

/**
 * Entre todos los polígonos del basemap que contienen el punto, devuelve el de menor área
 * (suele ser la entidad más específica cuando hay solapamientos jerárquicos).
 * Datos: github.com/aourednik/historical-basemaps (NAME, SUBJECTO, PARTOF).
 */
export function findSmallestContainingRegionFeature(
  basemap: FeatureCollection,
  lng: number,
  lat: number,
): Feature<Geometry> | null {
  const point = turf.point([lng, lat]);
  const hits: PolyFeature[] = [];

  for (const f of basemap.features) {
    const g = f.geometry;
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) continue;
    try {
      const feat = f as PolyFeature;
      if (turf.booleanPointInPolygon(point, feat)) {
        hits.push(feat);
      }
    } catch {
      continue;
    }
  }

  if (hits.length === 0) return null;

  hits.sort((a, b) => turf.area(a) - turf.area(b));
  return hits[0];
}

/**
 * Polígono para dibujo; punto único en el centroide con solo `NAME` (una etiqueta).
 */
export function regionFeatureToHighlightParts(
  feature: Feature<Geometry> | null,
  _basemapYear?: TimePoint,
): PinRegionHighlightParts {
  if (!feature || !feature.geometry) {
    return EMPTY_PIN_REGION_PARTS;
  }
  const g = feature.geometry;
  if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') {
    return EMPTY_PIN_REGION_PARTS;
  }

  const props = feature.properties ?? {};
  const regionName = (props.NAME as string | null | undefined)?.trim() || 'Región histórica';

  const polyFeature: Feature<Polygon | MultiPolygon> = {
    type: 'Feature',
    geometry: g,
    properties: { ...props },
  };

  try {
    const c = turf.centroid(polyFeature);
    const labelFeature: Feature<Point> = {
      type: 'Feature',
      geometry: c.geometry,
      properties: { mapLabel: regionName },
    };
    return {
      outlines: { type: 'FeatureCollection', features: [polyFeature] },
      labelPoint: { type: 'FeatureCollection', features: [labelFeature] },
    };
  } catch {
    return {
      outlines: { type: 'FeatureCollection', features: [polyFeature] },
      labelPoint: EMPTY_LABEL,
    };
  }
}
