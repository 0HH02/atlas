import type { TimePoint } from '@/types';

export function formatYear(year: TimePoint): string {
  if (year < 0) {
    return `${Math.abs(year)} a.C.`;
  }
  if (year === 0) {
    return '1 a.C.';
  }
  return `${year} d.C.`;
}

export function formatYearShort(year: TimePoint): string {
  if (year < 0) {
    return `${Math.abs(year)} aC`;
  }
  return `${year} dC`;
}

export function yearToSliderValue(year: TimePoint, min: TimePoint, max: TimePoint): number {
  return ((year - min) / (max - min)) * 100;
}

export function sliderValueToYear(value: number, min: TimePoint, max: TimePoint): TimePoint {
  return Math.round(min + (value / 100) * (max - min));
}

export function getEraName(year: TimePoint): string {
  if (year < -3000) return 'Edad del Bronce Temprana';
  if (year < -1200) return 'Edad del Bronce';
  if (year < -800) return 'Edad Oscura';
  if (year < -500) return 'Período Arcaico';
  if (year < -323) return 'Período Clásico';
  if (year < -30) return 'Período Helenístico';
  return 'Período Romano';
}
