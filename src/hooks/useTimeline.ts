import { useState, useCallback, useRef, useEffect } from 'react';
import type { TimePoint } from '@/types';
import { clampTimelineSpeed, type TimelineSpeedOption } from '@/constants/timelineSpeed';

interface UseTimelineOptions {
  minYear?: TimePoint;
  maxYear?: TimePoint;
  initialYear?: TimePoint;
  defaultSpeed?: number;
}

interface UseTimelineReturn {
  currentYear: TimePoint;
  minYear: TimePoint;
  maxYear: TimePoint;
  isPlaying: boolean;
  speed: TimelineSpeedOption;
  setYear: (year: TimePoint) => void;
  togglePlay: () => void;
  setSpeed: (speed: number) => void;
}

/**
 * Reproducción: avanza `speed` años por cada segundo real (x1 = 1 año/s, x5 = 5 años/s).
 */
export function useTimeline(options: UseTimelineOptions = {}): UseTimelineReturn {
  const {
    minYear = -1600,
    maxYear = 200,
    initialYear = -500,
    defaultSpeed = 1,
  } = options;

  const [currentYear, setCurrentYear] = useState<TimePoint>(initialYear);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeedState] = useState<TimelineSpeedOption>(() =>
    clampTimelineSpeed(defaultSpeed)
  );

  const speedRef = useRef(speed);
  speedRef.current = speed;

  const yearRemainderRef = useRef(0);

  const setSpeed = useCallback((next: number) => {
    setSpeedState(clampTimelineSpeed(next));
  }, []);

  const animationRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number>(0);

  const setYear = useCallback(
    (year: TimePoint) => {
      yearRemainderRef.current = 0;
      setCurrentYear(Math.max(minYear, Math.min(maxYear, Math.round(year))));
    },
    [minYear, maxYear]
  );

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    yearRemainderRef.current = 0;
    lastTimestampRef.current = 0;

    const tick = (timestamp: number) => {
      if (lastTimestampRef.current === 0) {
        lastTimestampRef.current = timestamp;
        animationRef.current = requestAnimationFrame(tick);
        return;
      }

      const elapsed = timestamp - lastTimestampRef.current;
      if (elapsed <= 0) {
        animationRef.current = requestAnimationFrame(tick);
        return;
      }

      lastTimestampRef.current = timestamp;
      const dt = elapsed / 1000;
      const yearsPerSecond = speedRef.current;
      yearRemainderRef.current += yearsPerSecond * dt;

      let intDelta = Math.floor(yearRemainderRef.current);
      if (intDelta <= 0) {
        animationRef.current = requestAnimationFrame(tick);
        return;
      }

      yearRemainderRef.current -= intDelta;

      setCurrentYear((prev) => {
        let next = prev + intDelta;
        if (next >= maxYear) {
          setIsPlaying(false);
          yearRemainderRef.current = 0;
          return maxYear;
        }
        return next;
      });

      animationRef.current = requestAnimationFrame(tick);
    };

    animationRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, maxYear]);

  return {
    currentYear,
    minYear,
    maxYear,
    isPlaying,
    speed,
    setYear,
    togglePlay,
    setSpeed,
  };
}
