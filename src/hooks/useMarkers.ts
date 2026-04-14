import { useMemo } from 'react';
import type { FeatureCollection, Point, Feature } from 'geojson';
import type { PersonData, MythologyItem, TimePoint } from '@/types';

/** Pin de filósofo con coordenadas ya separadas si varios comparten sitio */
export interface PhilosopherPin {
  id: string;
  nombre: string;
  imagen: string;
  lng: number;
  lat: number;
  /** Coordenadas geográficas compartidas antes del anillo (mismo lugar “real”) */
  baseLng: number;
  baseLat: number;
  /** Clave común a todos los pins apilados en el mismo punto base */
  clusterKey: string;
  /** Cuántas personalidades compartían la misma posición base */
  stackTotal: number;
  /** Índice dentro del grupo (0 = primer arco en el anillo) */
  stackIndex: number;
}

/** Radio del anillo por defecto (grados); debe coincidir con el hover en PhilosopherMarkers */
export const PHILOSOPHER_RING_RADIUS = 0.00072;

/** Posición en el anillo alrededor de (baseLng, baseLat). `radiusScale` amplía el anillo (p. ej. hover). */
export function computeRingPosition(
  baseLng: number,
  baseLat: number,
  stackIndex: number,
  stackTotal: number,
  radiusScale = 1,
): { lng: number; lat: number } {
  if (stackTotal <= 1) {
    return { lng: baseLng, lat: baseLat };
  }
  const R = PHILOSOPHER_RING_RADIUS * radiusScale;
  const angle = (2 * Math.PI * stackIndex) / stackTotal - Math.PI / 2;
  const latRad = (baseLat * Math.PI) / 180;
  return {
    lng: baseLng + (R * Math.cos(angle)) / Math.max(Math.cos(latRad), 0.2),
    lat: baseLat + R * Math.sin(angle),
  };
}

function coordKey(lng: number, lat: number): string {
  return `${lng.toFixed(5)},${lat.toFixed(5)}`;
}

/** Desplaza puntos en anillo cuando coinciden (evita solapamiento visual) */
function spreadCoordinates(
  items: { lng: number; lat: number; id: string; nombre: string; imagen: string }[],
): PhilosopherPin[] {
  const groups = new Map<string, typeof items>();
  for (const it of items) {
    const k = coordKey(it.lng, it.lat);
    const g = groups.get(k) ?? [];
    g.push(it);
    groups.set(k, g);
  }

  const out: PhilosopherPin[] = [];

  for (const group of groups.values()) {
    const n = group.length;
    group.sort((a, b) => a.id.localeCompare(b.id));
    group.forEach((it, i) => {
      const baseLng = it.lng;
      const baseLat = it.lat;
      const clusterKey = coordKey(baseLng, baseLat);
      const pos = computeRingPosition(baseLng, baseLat, i, n, 1);
      out.push({
        id: it.id,
        nombre: it.nombre,
        imagen: it.imagen,
        lng: pos.lng,
        lat: pos.lat,
        baseLng,
        baseLat,
        clusterKey,
        stackTotal: n,
        stackIndex: i,
      });
    });
  }
  return out;
}

export function useMarkers(
  philosophers: PersonData[],
  mythology: MythologyItem[],
  currentYear: TimePoint,
  selectedPhilosopherIds: Set<string>,
  selectedMythologyIds: Set<string>,
) {
  const philosopherPins = useMemo((): PhilosopherPin[] => {
    const raw: { lng: number; lat: number; id: string; nombre: string; imagen: string }[] = [];

    for (const p of philosophers) {
      if (!selectedPhilosopherIds.has(p.id)) continue;
      if (currentYear < p.nacimiento.año || currentYear > p.muerte.año) continue;

      const currentEvent = [...p.eventos]
        .filter((e) => e.año <= currentYear)
        .sort((a, b) => b.año - a.año)[0];

      const coords = currentEvent ? currentEvent.lugar.coords : p.nacimiento.coords;

      raw.push({
        id: p.id,
        nombre: p.nombre,
        imagen: p.imagen,
        lng: coords[0],
        lat: coords[1],
      });
    }

    return spreadCoordinates(raw);
  }, [philosophers, currentYear, selectedPhilosopherIds]);

  const mythologyGeoJSON = useMemo((): FeatureCollection<Point> => {
    const features: Feature<Point>[] = [];

    for (const m of mythology) {
      if (!selectedMythologyIds.has(m.id)) continue;
      if (currentYear < m.periodo.inicio || currentYear > m.periodo.fin) continue;

      features.push({
        type: 'Feature',
        properties: {
          id: m.id,
          nombre: m.nombre,
          color: m.color,
          type: 'mythology',
        },
        geometry: { type: 'Point', coordinates: m.coords },
      });
    }

    return { type: 'FeatureCollection', features };
  }, [mythology, currentYear, selectedMythologyIds]);

  return { philosopherPins, mythologyGeoJSON };
}
