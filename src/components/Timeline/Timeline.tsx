import { useCallback, useMemo } from 'react';
import type { TimePoint } from '@/types';
import { formatYear, getEraName } from '@/utils/time';
import {
  findNextMapBreakpoint,
  findPreviousMapBreakpoint,
} from '@/utils/mapTimelineBreakpoints';
import styles from './Timeline.module.css';
import { TIMELINE_SPEED_OPTIONS } from '@/constants/timelineSpeed';

interface TimelineProps {
  currentYear: TimePoint;
  minYear: TimePoint;
  maxYear: TimePoint;
  mapBreakpointYears: TimePoint[];
  isPlaying: boolean;
  speed: number;
  onYearChange: (year: TimePoint) => void;
  /** Solo se llama desde los botones ⟨ ⟩ (salto a punto de ruptura); no desde el slider ni reproducción. */
  onJumpYearChange?: (year: TimePoint) => void;
  onTogglePlay: () => void;
  onSpeedChange: (speed: number) => void;
}

export function Timeline({
  currentYear,
  minYear,
  maxYear,
  mapBreakpointYears,
  isPlaying,
  speed,
  onYearChange,
  onJumpYearChange,
  onTogglePlay,
  onSpeedChange,
}: TimelineProps) {
  const handleSliderChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onYearChange(parseInt(e.target.value, 10));
    },
    [onYearChange]
  );

  const prevBreakpoint = useMemo(
    () => findPreviousMapBreakpoint(currentYear, mapBreakpointYears),
    [currentYear, mapBreakpointYears]
  );
  const nextBreakpoint = useMemo(
    () => findNextMapBreakpoint(currentYear, mapBreakpointYears),
    [currentYear, mapBreakpointYears]
  );

  const applyJump = useCallback(
    (year: TimePoint) => {
      if (onJumpYearChange) onJumpYearChange(year);
      else onYearChange(year);
    },
    [onJumpYearChange, onYearChange]
  );

  const jumpPrev = useCallback(() => {
    if (prevBreakpoint !== null) applyJump(prevBreakpoint);
  }, [applyJump, prevBreakpoint]);

  const jumpNext = useCallback(() => {
    if (nextBreakpoint !== null) applyJump(nextBreakpoint);
  }, [applyJump, nextBreakpoint]);

  const percentage = ((currentYear - minYear) / (maxYear - minYear)) * 100;

  return (
    <div className={styles.timeline}>
      <div className={styles.sliderRow}>
        <button
          type="button"
          className={styles.jumpButton}
          onClick={jumpPrev}
          disabled={prevBreakpoint === null}
          title="Retroceder al año del cambio anterior según las capas activas en el panel y el fondo del mapa"
        >
          ⟨
        </button>
        <button
          className={styles.playButton}
          onClick={onTogglePlay}
          title={isPlaying ? 'Pausar' : 'Reproducir'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        <div className={styles.sliderContainer}>
          <input
            type="range"
            min={minYear}
            max={maxYear}
            value={currentYear}
            onChange={handleSliderChange}
            className={styles.slider}
            style={{
              background: `linear-gradient(to right, var(--color-bronce) 0%, var(--color-bronce) ${percentage}%, rgba(245, 240, 232, 0.2) ${percentage}%, rgba(245, 240, 232, 0.2) 100%)`,
            }}
          />
        </div>

        <div className={styles.yearDisplay}>
          <span className={styles.year}>{formatYear(currentYear)}</span>
          <span className={styles.era}>{getEraName(currentYear)}</span>
        </div>

        <button
          type="button"
          className={styles.jumpButton}
          onClick={jumpNext}
          disabled={nextBreakpoint === null}
          title="Avanzar al año del siguiente cambio según las capas activas en el panel y el fondo del mapa"
        >
          ⟩
        </button>
      </div>

      <div className={styles.controls}>
        <span className={styles.speedLabel}>Velocidad (años/s):</span>
        {TIMELINE_SPEED_OPTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className={`${styles.speedButton} ${s === speed ? styles.speedActive : ''}`}
            onClick={() => onSpeedChange(s)}
            title={`${s} año${s === 1 ? '' : 's'} de historia por cada segundo real`}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}
