/** Años de historia por segundo real. x1 = 1 año/s, x5 = 5 años/s, etc. */
export const TIMELINE_SPEED_OPTIONS = [1, 2, 4, 5, 10, 20, 40, 60, 120] as const;

export type TimelineSpeedOption = (typeof TIMELINE_SPEED_OPTIONS)[number];

export function clampTimelineSpeed(n: number): TimelineSpeedOption {
  const r = Math.round(n);
  return (TIMELINE_SPEED_OPTIONS as readonly number[]).includes(r)
    ? (r as TimelineSpeedOption)
    : 1;
}
