import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Map, { Marker, NavigationControl } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { PinRegionLayer } from '@/components/Map/PinRegionLayer';
import { loadBasemapForYear } from '@/services/basemapService';
import {
  EMPTY_PIN_REGION_PARTS,
  findSmallestContainingRegionFeature,
  regionFeatureToHighlightParts,
  type PinRegionHighlightParts,
} from '@/services/pinRegionFromBasemap';
import type { LocationMapAnchor } from '@/utils/philosopherLocations';
import { formatYear } from '@/utils/time';
import styles from './PlaceMapModal.module.css';

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';

interface PlaceMapModalProps {
  open: boolean;
  anchor: LocationMapAnchor | null;
  philosopherName: string;
  onClose: () => void;
}

export function PlaceMapModal({
  open,
  anchor,
  philosopherName,
  onClose,
}: PlaceMapModalProps) {
  const [parts, setParts] = useState<PinRegionHighlightParts>(EMPTY_PIN_REGION_PARTS);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !anchor) {
      setParts(EMPTY_PIN_REGION_PARTS);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data, basemapYear } = await loadBasemapForYear(anchor.year);
        const hit = findSmallestContainingRegionFeature(data, anchor.lng, anchor.lat);
        const next = regionFeatureToHighlightParts(hit, basemapYear.year);
        if (!cancelled) setParts(next);
      } catch {
        if (!cancelled) setParts(EMPTY_PIN_REGION_PARTS);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, anchor]);

  if (!open || !anchor) return null;

  const title = `${anchor.placeName} · ${formatYear(anchor.year)}`;

  const modal = (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-map-title"
      onClick={onClose}
    >
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <h2 id="place-map-title" className={styles.title}>
              {title}
            </h2>
            <p className={styles.subtitle}>
              {philosopherName} — {anchor.kind}. Contorno: capa política más específica del archivo
              historical-basemaps para ese año (escala mundial; no hay mapas urbanos separados en el
              repositorio).
            </p>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </div>
        <div className={styles.mapWrap}>
          <Map
            key={`${anchor.id}-${anchor.lng}-${anchor.lat}-${anchor.year}`}
            initialViewState={{
              longitude: anchor.lng,
              latitude: anchor.lat,
              zoom: 9.2,
            }}
            style={{ width: '100%', height: '100%' }}
            mapStyle={MAP_STYLE}
            attributionControl={false}
          >
            <NavigationControl position="top-right" />
            <PinRegionLayer parts={parts} />
            <Marker longitude={anchor.lng} latitude={anchor.lat} anchor="center">
              <div className={styles.pinDot} title={anchor.placeName} />
            </Marker>
          </Map>
        </div>
        <div className={styles.footer}>
          Político-administrativo:{' '}
          <a
            href="https://github.com/aourednik/historical-basemaps"
            target="_blank"
            rel="noreferrer"
          >
            aourednik/historical-basemaps
          </a>
          . Ciudad: punto según coordenadas de la biografía en Atlas.
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
