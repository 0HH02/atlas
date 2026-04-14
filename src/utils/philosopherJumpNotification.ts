import type { PersonData, TimePoint } from '@/types';

export interface PhilosopherJumpNotification {
  philosopherId: string;
  nombre: string;
  imagen: string;
  año: TimePoint;
  descripcion: string;
}

function pushNotificationsForPerson(
  p: PersonData,
  year: TimePoint,
  out: PhilosopherJumpNotification[],
): void {
  for (const e of p.eventos) {
    if (e.año !== year) continue;
    out.push({
      philosopherId: p.id,
      nombre: p.nombre,
      imagen: p.imagen,
      año: year,
      descripcion: e.descripcion,
    });
  }

  for (const route of p.rutas) {
    if (route.año !== year) continue;
    const desc =
      route.descripcion?.trim() ||
      `Desplazamiento: ${route.desde.nombre} → ${route.hasta.nombre}`;
    out.push({
      philosopherId: p.id,
      nombre: p.nombre,
      imagen: p.imagen,
      año: year,
      descripcion: desc,
    });
  }

  if (p.nacimiento.año === year) {
    out.push({
      philosopherId: p.id,
      nombre: p.nombre,
      imagen: p.imagen,
      año: year,
      descripcion: `Nacimiento${p.nacimiento.lugar ? ` (${p.nacimiento.lugar})` : ''}.`,
    });
  }

  if (p.muerte.año === year) {
    out.push({
      philosopherId: p.id,
      nombre: p.nombre,
      imagen: p.imagen,
      año: year,
      descripcion: `Muerte${p.muerte.lugar ? ` (${p.muerte.lugar})` : ''}.`,
    });
  }
}

/**
 * Todos los hitos de filósofos seleccionados en `year` (orden: orden del array `philosophers`,
 * y dentro de cada persona: eventos → rutas → nacimiento → muerte).
 */
export function resolvePhilosopherJumpNotifications(
  year: TimePoint,
  philosophers: PersonData[],
  selectedPhilosopherIds: Set<string>,
): PhilosopherJumpNotification[] {
  const out: PhilosopherJumpNotification[] = [];

  for (const p of philosophers) {
    if (!selectedPhilosopherIds.has(p.id)) continue;
    pushNotificationsForPerson(p, year, out);
  }

  return out;
}
