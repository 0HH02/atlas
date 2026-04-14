import type { Feature, FeatureCollection, LineString } from 'geojson';
import type { PersonData, TimePoint } from '@/types';
import type { PhilosopherPin } from '@/hooks/useMarkers';

function isAliveAt(p: PersonData, y: TimePoint): boolean {
  return y >= p.nacimiento.año && y <= p.muerte.año;
}

/**
 * Aristas desde el filósofo enfocado hacia contactos cuyo `id` existe en `philosophers`,
 * el año actual cae dentro del periodo del contacto y ambos están vivos en ese año.
 * Coordenadas: posiciones actuales de los pins (incl. anillo si aplica).
 */
export function buildContactEdgesGeoJSON(
  focusedPhilosopherId: string | null,
  pins: PhilosopherPin[],
  philosophers: PersonData[],
  currentYear: TimePoint,
): FeatureCollection<LineString> {
  const empty: FeatureCollection<LineString> = { type: 'FeatureCollection', features: [] };

  if (!focusedPhilosopherId) return empty;

  const focusPerson = philosophers.find((p) => p.id === focusedPhilosopherId);
  if (!focusPerson) return empty;

  const pinById = new Map(pins.map((p) => [p.id, p]));
  const selfPin = pinById.get(focusedPhilosopherId);
  if (!selfPin) return empty;

  if (!isAliveAt(focusPerson, currentYear)) return empty;

  const personById = new Map(philosophers.map((p) => [p.id, p]));
  const features: Feature<LineString>[] = [];

  for (const c of focusPerson.contactos) {
    const other = personById.get(c.id);
    if (!other) continue;

    const [t0, t1] = c.periodo;
    if (currentYear < t0 || currentYear > t1) continue;
    if (!isAliveAt(other, currentYear)) continue;

    const otherPin = pinById.get(c.id);
    if (!otherPin) continue;

    features.push({
      type: 'Feature',
      properties: {
        fromId: focusPerson.id,
        toId: other.id,
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [selfPin.lng, selfPin.lat],
          [otherPin.lng, otherPin.lat],
        ],
      },
    });
  }

  return { type: 'FeatureCollection', features };
}
