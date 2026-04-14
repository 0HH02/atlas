import type { PersonData, TimePoint } from '@/types';
import { formatYear } from '@/utils/time';

/** Un lugar y año para abrir el visor de mapa histórico (historical-basemaps). */
export interface LocationMapAnchor {
  id: string;
  placeName: string;
  year: TimePoint;
  lng: number;
  lat: number;
  /** Etiqueta corta: Nacimiento, Suceso, etc. */
  kind: string;
}

/**
 * Todos los anclajes con coordenadas en la biografía: nacimiento, muerte, eventos y extremos de rutas.
 */
export function buildLocationMapAnchors(person: PersonData): LocationMapAnchor[] {
  const out: LocationMapAnchor[] = [];

  out.push({
    id: `${person.id}-nac`,
    placeName: person.nacimiento.lugar,
    year: person.nacimiento.año,
    lng: person.nacimiento.coords[0],
    lat: person.nacimiento.coords[1],
    kind: 'Nacimiento',
  });

  out.push({
    id: `${person.id}-muerte`,
    placeName: person.muerte.lugar,
    year: person.muerte.año,
    lng: person.muerte.coords[0],
    lat: person.muerte.coords[1],
    kind: 'Muerte',
  });

  person.eventos.forEach((e, i) => {
    out.push({
      id: `${person.id}-ev-${i}`,
      placeName: e.lugar.nombre,
      year: e.año,
      lng: e.lugar.coords[0],
      lat: e.lugar.coords[1],
      kind: `Suceso (${formatYear(e.año)})`,
    });
  });

  person.rutas.forEach((r, i) => {
    out.push({
      id: `${person.id}-ruta-${i}-desde`,
      placeName: r.desde.nombre,
      year: r.año,
      lng: r.desde.coords[0],
      lat: r.desde.coords[1],
      kind: `Itinerario · salida (${formatYear(r.año)})`,
    });
    out.push({
      id: `${person.id}-ruta-${i}-hasta`,
      placeName: r.hasta.nombre,
      year: r.año,
      lng: r.hasta.coords[0],
      lat: r.hasta.coords[1],
      kind: `Itinerario · llegada (${formatYear(r.año)})`,
    });
  });

  return out;
}

export function getAnchorById(
  anchors: LocationMapAnchor[],
  id: string,
): LocationMapAnchor | undefined {
  return anchors.find((a) => a.id === id);
}
