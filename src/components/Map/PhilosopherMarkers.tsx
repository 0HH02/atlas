import { useCallback, useEffect, useRef, useState } from 'react';
import { Marker, useMap } from 'react-map-gl/maplibre';
import type { PhilosopherPin } from '@/hooks/useMarkers';
import { useClusterHoverLerp } from '@/hooks/useClusterHoverLerp';
import {
  CLUSTER_HOVER_EXIT_PX,
  computePhilosopherMarkPosition,
} from './philosopherPinLayout';
import styles from './PhilosopherMarkers.module.css';

interface PhilosopherMarkersProps {
  pins: PhilosopherPin[];
  mapZoom: number;
  onSelect: (id: string) => void;
}

/**
 * Los botones se mueven al expandir el clúster; `pointerleave` dispara y re-cierra el hover
 * en bucle. Se usa posición en pantalla (project) + distancia al puntero para salir del hover.
 */
export function PhilosopherMarkers({ pins, mapZoom, onSelect }: PhilosopherMarkersProps) {
  const mapCollection = useMap();
  const [hoveredClusterKey, setHoveredClusterKey] = useState<string | null>(null);
  const hoverLerp = useClusterHoverLerp(hoveredClusterKey);

  const pinPositionsRef = useRef<
    Map<string, { lng: number; lat: number; clusterKey: string; stackTotal: number }>
  >(new Map());

  const hoveredClusterKeyRef = useRef<string | null>(null);
  hoveredClusterKeyRef.current = hoveredClusterKey;

  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onClusterPointerEnter = useCallback((pin: PhilosopherPin) => {
    if (pin.stackTotal > 1) {
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      setHoveredClusterKey(pin.clusterKey);
    }
  }, []);

  useEffect(() => {
    if (!hoveredClusterKey) return;

    const clearExitTimer = () => {
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const m = mapCollection.current?.getMap?.();
      if (!m) return;

      const container = m.getContainer();
      const rect = container.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const activeKey = hoveredClusterKeyRef.current;
      if (!activeKey) return;

      const clusterPins = [...pinPositionsRef.current.values()].filter(
        (p) => p.clusterKey === activeKey && p.stackTotal > 1,
      );
      if (clusterPins.length === 0) return;

      let minDist = Infinity;
      for (const p of clusterPins) {
        const pt = m.project([p.lng, p.lat]);
        const d = Math.hypot(mx - pt.x, my - pt.y);
        if (d < minDist) minDist = d;
      }

      if (minDist > CLUSTER_HOVER_EXIT_PX) {
        if (exitTimerRef.current === null) {
          exitTimerRef.current = setTimeout(() => {
            setHoveredClusterKey(null);
            exitTimerRef.current = null;
          }, 200);
        }
      } else {
        clearExitTimer();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      clearExitTimer();
    };
  }, [hoveredClusterKey]);

  pinPositionsRef.current.clear();

  return (
    <>
      {pins.map((pin) => {
        const { lng, lat } = computePhilosopherMarkPosition(
          pin,
          mapZoom,
          hoveredClusterKey,
          hoverLerp,
        );
        pinPositionsRef.current.set(pin.id, {
          lng,
          lat,
          clusterKey: pin.clusterKey,
          stackTotal: pin.stackTotal,
        });
        const clusterActive =
          pin.stackTotal > 1 && hoveredClusterKey === pin.clusterKey;

        return (
          <Marker
            key={pin.id}
            longitude={lng}
            latitude={lat}
            anchor="bottom"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              onSelect(pin.id);
            }}
          >
            <button
              type="button"
              className={`${styles.pin} ${clusterActive && hoverLerp > 0.15 ? styles.pinClusterHover : ''}`}
              aria-label={pin.nombre}
              title={pin.nombre}
              onPointerEnter={() => onClusterPointerEnter(pin)}
            >
              <span className={styles.pinInner}>
                <span className={styles.avatarWrap}>
                  <img src={pin.imagen} alt="" className={styles.avatar} loading="lazy" />
                  {pin.stackTotal > 1 && pin.stackIndex === 0 && (
                    <span
                      className={styles.stackBadge}
                      title={`${pin.stackTotal} personajes en el mismo lugar; pasa el cursor para separarlos`}
                    >
                      {pin.stackTotal}
                    </span>
                  )}
                </span>
                <span className={styles.pinName}>{pin.nombre}</span>
              </span>
            </button>
          </Marker>
        );
      })}
    </>
  );
}
