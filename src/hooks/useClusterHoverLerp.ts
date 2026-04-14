import { useEffect, useRef, useState } from 'react';

const LERP_MS = 300;

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/**
 * Interpola 0→1 al activar un clúster y 1→0 al desactivar (transición suave).
 */
export function useClusterHoverLerp(hoveredClusterKey: string | null): number {
  const [lerp, setLerp] = useState(0);
  const lerpRef = useRef(0);

  useEffect(() => {
    const goal = hoveredClusterKey ? 1 : 0;
    const start = performance.now();
    const from = lerpRef.current;
    let raf = 0;

    const step = (now: number) => {
      const u = Math.min(1, (now - start) / LERP_MS);
      const v = from + (goal - from) * easeOutCubic(u);
      lerpRef.current = v;
      setLerp(v);
      if (u < 1) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [hoveredClusterKey]);

  return lerp;
}
