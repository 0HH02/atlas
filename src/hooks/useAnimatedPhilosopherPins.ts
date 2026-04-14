import { useEffect, useRef, useState } from 'react';
import type { PhilosopherPin } from './useMarkers';

/**
 * λ base: a mayor velocidad del timeline, más rápido converge hacia el objetivo (años/s).
 * No se cancela el bucle al cambiar destino: solo se actualiza la meta y el punto sigue moviéndose.
 */
const LAMBDA_BASE = 2.4;

/**
 * Interpola lng/lat hacia los pins objetivo con RAF continuo.
 * `timelineSpeed` = multiplicador del timeline (1,2,4,…): acelera la convergencia visual.
 */
export function useAnimatedPhilosopherPins(
  targetPins: PhilosopherPin[],
  timelineSpeed: number,
): PhilosopherPin[] {
  const [rendered, setRendered] = useState<PhilosopherPin[]>(targetPins);
  const currRef = useRef<Map<string, { lng: number; lat: number }>>(new Map());
  const targetRef = useRef(targetPins);
  const speedRef = useRef(timelineSpeed);
  const lastFrameRef = useRef(0);
  const rafRef = useRef(0);

  targetRef.current = targetPins;
  speedRef.current = Math.max(1, timelineSpeed);

  useEffect(() => {
    lastFrameRef.current = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.12, Math.max(0, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const targets = targetRef.current;
      const sp = speedRef.current;
      const lambda = LAMBDA_BASE * sp;
      const beta = 1 - Math.exp(-lambda * dt);

      if (targets.length === 0) {
        currRef.current.clear();
        setRendered([]);
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const targetIds = new Set(targets.map((p) => p.id));
      for (const id of [...currRef.current.keys()]) {
        if (!targetIds.has(id)) currRef.current.delete(id);
      }

      const out: PhilosopherPin[] = [];

      for (const p of targets) {
        const goal = { lng: p.lng, lat: p.lat };
        let cur = currRef.current.get(p.id);
        if (!cur) {
          cur = { ...goal };
        }

        const dLng = goal.lng - cur.lng;
        const dLat = goal.lat - cur.lat;
        if (dLng * dLng + dLat * dLat < 1e-20) {
          currRef.current.set(p.id, goal);
          out.push({ ...p, lng: goal.lng, lat: goal.lat });
          continue;
        }

        const lng = cur.lng + dLng * beta;
        const lat = cur.lat + dLat * beta;
        currRef.current.set(p.id, { lng, lat });
        out.push({ ...p, lng, lat });
      }

      setRendered(out);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return rendered;
}
