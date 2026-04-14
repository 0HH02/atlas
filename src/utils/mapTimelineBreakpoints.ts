import { AVAILABLE_BASEMAPS, EMPIRE_ENTITY_MAP } from '@/services/basemapRegistry';
import type { MythologyItem, PersonData, TimePoint } from '@/types';

export interface MapBreakpointSelection {
  selectedEmpireIds: Set<string>;
  selectedPhilosopherIds: Set<string>;
  selectedMythologyIds: Set<string>;
}

/**
 * Años en los que puede cambiar la visualización del mapa:
 * basemaps, mapeo de imperios (solo imperios seleccionados), nacimiento/muerte y eventos
 * de biografías (solo filósofos seleccionados), periodos de mitología (solo entradas seleccionadas),
 * y fronteras entre años de basemap adyacentes.
 */
export function collectMapBreakpointYears(
  philosophers: PersonData[],
  mythology: MythologyItem[],
  minYear: TimePoint,
  maxYear: TimePoint,
  selection: MapBreakpointSelection,
): TimePoint[] {
  const set = new Set<number>();

  const basemapYears = [...new Set(AVAILABLE_BASEMAPS.map((b) => b.year))].sort((a, b) => a - b);
  for (const y of basemapYears) {
    set.add(y);
  }
  for (let i = 0; i < basemapYears.length - 1; i++) {
    const a = basemapYears[i];
    const b = basemapYears[i + 1];
    const mid = Math.floor((a + b) / 2);
    set.add(mid);
    set.add(mid + 1);
  }

  for (const [empireId, entries] of Object.entries(EMPIRE_ENTITY_MAP)) {
    if (!selection.selectedEmpireIds.has(empireId)) continue;
    for (const entry of entries) {
      set.add(entry.year);
    }
  }

  for (const p of philosophers) {
    if (!selection.selectedPhilosopherIds.has(p.id)) continue;
    set.add(p.nacimiento.año);
    set.add(p.muerte.año);
    for (const e of p.eventos) {
      set.add(e.año);
    }
    for (const r of p.rutas) {
      set.add(r.año);
    }
  }

  for (const m of mythology) {
    if (!selection.selectedMythologyIds.has(m.id)) continue;
    set.add(m.periodo.inicio);
    set.add(m.periodo.fin);
  }

  return [...set]
    .filter((y) => y >= minYear && y <= maxYear)
    .sort((a, b) => a - b);
}

export function findPreviousMapBreakpoint(
  currentYear: TimePoint,
  sortedBreakpoints: TimePoint[],
): TimePoint | null {
  const prev = [...sortedBreakpoints].filter((y) => y < currentYear).pop();
  return prev !== undefined ? prev : null;
}

export function findNextMapBreakpoint(
  currentYear: TimePoint,
  sortedBreakpoints: TimePoint[],
): TimePoint | null {
  const next = sortedBreakpoints.find((y) => y > currentYear);
  return next !== undefined ? next : null;
}
