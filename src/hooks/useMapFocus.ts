import { useCallback, useRef } from 'react';
import { bbox } from '@turf/turf';
import type { MapRef } from 'react-map-gl/maplibre';
import type { EmpireData } from '@/types';
import { interpolateEmpire } from '@/utils/interpolation';

const DEFAULT_BOUNDS: [[number, number], [number, number]] = [
  [10, 15],
  [75, 45],
];

export function useMapFocus() {
  const mapRef = useRef<MapRef>(null);

  const focusOnEmpire = useCallback((empire: EmpireData, currentYear: number) => {
    const map = mapRef.current;
    if (!map) return;

    const result = interpolateEmpire(empire, currentYear);
    if (!result) return;

    const feature = {
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'Polygon' as const,
        coordinates: result.coordinates,
      },
    };

    const [minLng, minLat, maxLng, maxLat] = bbox(feature);

    map.fitBounds(
      [
        [minLng, minLat],
        [maxLng, maxLat],
      ],
      {
        padding: { top: 80, bottom: 140, left: 400, right: 40 },
        duration: 1200,
      }
    );
  }, []);

  const resetView = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    map.fitBounds(DEFAULT_BOUNDS, {
      padding: { top: 40, bottom: 140, left: 400, right: 40 },
      duration: 1000,
    });
  }, []);

  /** Centra el mapa principal en un punto (p. ej. lugar de un suceso vital). */
  const focusOnLngLat = useCallback((lng: number, lat: number) => {
    const map = mapRef.current;
    if (!map) return;
    const margin = 0.12;
    map.fitBounds(
      [
        [lng - margin, lat - margin],
        [lng + margin, lat + margin],
      ],
      {
        padding: { top: 80, bottom: 140, left: 400, right: 40 },
        duration: 1200,
        maxZoom: 8,
      }
    );
  }, []);

  return { mapRef, focusOnEmpire, resetView, focusOnLngLat };
}
