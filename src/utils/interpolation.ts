import { interpolate } from 'flubber';
import type { Position } from 'geojson';
import type { EmpireSnapshot, EmpireData, TimePoint } from '@/types';

interface InterpolationResult {
  coordinates: Position[][];
  opacity: number;
  currentLabel: string;
}

function findBracketingSnapshots(
  snapshots: EmpireSnapshot[],
  year: TimePoint
): { before: EmpireSnapshot; after: EmpireSnapshot; t: number } | null {
  if (snapshots.length === 0) return null;

  const sorted = [...snapshots].sort((a, b) => a.año - b.año);

  if (year <= sorted[0].año) {
    return { before: sorted[0], after: sorted[0], t: 0 };
  }
  if (year >= sorted[sorted.length - 1].año) {
    return { before: sorted[sorted.length - 1], after: sorted[sorted.length - 1], t: 0 };
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    if (year >= sorted[i].año && year <= sorted[i + 1].año) {
      const range = sorted[i + 1].año - sorted[i].año;
      const t = range === 0 ? 0 : (year - sorted[i].año) / range;
      return { before: sorted[i], after: sorted[i + 1], t };
    }
  }

  return null;
}

function svgPathToCoords(path: string): Position[] {
  const coords: Position[] = [];
  const parts = path.replace(/[MLZ]/gi, ' ').trim().split(/\s+/);
  for (let i = 0; i < parts.length - 1; i += 2) {
    coords.push([parseFloat(parts[i]), parseFloat(parts[i + 1])]);
  }
  if (coords.length > 0) {
    const first = coords[0];
    const last = coords[coords.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      coords.push([first[0], first[1]]);
    }
  }
  return coords;
}

export function interpolateEmpire(
  empire: EmpireData,
  currentYear: TimePoint
): InterpolationResult | null {
  const { periodo, snapshots } = empire;

  if (currentYear < periodo.inicio || currentYear > periodo.fin) {
    return null;
  }

  const bracket = findBracketingSnapshots(snapshots, currentYear);
  if (!bracket) return null;

  const { before, after, t } = bracket;

  const fadeInDuration = 30;
  const fadeOutDuration = 30;
  let opacity = 0.35;

  const yearsSinceStart = currentYear - periodo.inicio;
  const yearsUntilEnd = periodo.fin - currentYear;

  if (yearsSinceStart < fadeInDuration) {
    opacity = 0.35 * (yearsSinceStart / fadeInDuration);
  } else if (yearsUntilEnd < fadeOutDuration) {
    opacity = 0.35 * (yearsUntilEnd / fadeOutDuration);
  }

  if (t === 0 || before === after) {
    return {
      coordinates: before.geojson.geometry.coordinates as Position[][],
      opacity,
      currentLabel: before.etiqueta,
    };
  }

  try {
    const fromRing = before.geojson.geometry.coordinates[0] as [number, number][];
    const toRing = after.geojson.geometry.coordinates[0] as [number, number][];

    const interp = interpolate(fromRing, toRing, { string: false });
    const result = interp(t);

    let coords: Position[];
    if (typeof result === 'string') {
      coords = svgPathToCoords(result);
    } else {
      coords = result as Position[];
    }

    const label = t < 0.5 ? before.etiqueta : after.etiqueta;

    return {
      coordinates: [coords],
      opacity,
      currentLabel: label,
    };
  } catch {
    return {
      coordinates: before.geojson.geometry.coordinates as Position[][],
      opacity,
      currentLabel: before.etiqueta,
    };
  }
}

export function getVisibleEmpires(
  empires: EmpireData[],
  currentYear: TimePoint
): EmpireData[] {
  return empires.filter(
    (e) => currentYear >= e.periodo.inicio && currentYear <= e.periodo.fin
  );
}
