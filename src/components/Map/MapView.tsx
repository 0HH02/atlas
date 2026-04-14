import { useCallback, useRef, useState } from 'react';
import Map, { NavigationControl } from 'react-map-gl/maplibre';
import type { MapRef, MapLayerMouseEvent, ViewStateChangeEvent } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { FeatureCollection, LineString, Polygon, MultiPolygon, Point } from 'geojson';
import type { PinRegionHighlightParts } from '@/services/pinRegionFromBasemap';
import type { GeographyCollection } from '@/types';
import type { PhilosopherPin } from '@/hooks/useMarkers';
import { EmpireLayer } from './EmpireLayer';
import { GeographyLayer } from './GeographyLayer';
import { MarkersLayer } from './MarkersLayer';
import { PhilosopherMarkers } from './PhilosopherMarkers';
import { ContactEdgesLayer } from './ContactEdgesLayer';
import { PinRegionLayer } from './PinRegionLayer';
import styles from './MapView.module.css';

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';

const INITIAL_VIEW = {
  longitude: 38,
  latitude: 32,
  zoom: 3.5,
};

interface MapViewProps {
  mapRef: React.RefObject<MapRef | null>;
  empiresGeoJSON: FeatureCollection<Polygon | MultiPolygon>;
  contactEdgesGeoJSON: FeatureCollection<LineString>;
  /** Contorno + una etiqueta (nombre) del territorio historical-basemaps. */
  pinRegionParts: PinRegionHighlightParts;
  philosopherPins: PhilosopherPin[];
  mythologyGeoJSON: FeatureCollection<Point>;
  rivers: GeographyCollection;
  routes: GeographyCollection;
  onEmpireClick: (empireId: string) => void;
  onPhilosopherClick: (philosopherId: string) => void;
  /** Clic en el mapa sin imperio (p. ej. océano): quitar enfoque de aristas de contacto. */
  onMapBackgroundClick?: () => void;
}

export function MapView({
  mapRef,
  empiresGeoJSON,
  contactEdgesGeoJSON,
  pinRegionParts,
  philosopherPins,
  mythologyGeoJSON,
  rivers,
  routes,
  onEmpireClick,
  onPhilosopherClick,
  onMapBackgroundClick,
}: MapViewProps) {
  const [mapZoom, setMapZoom] = useState(INITIAL_VIEW.zoom);
  const zoomRafRef = useRef<number | null>(null);

  const handleMove = useCallback((e: ViewStateChangeEvent) => {
    const z = e.viewState.zoom;
    if (zoomRafRef.current !== null) {
      cancelAnimationFrame(zoomRafRef.current);
    }
    zoomRafRef.current = requestAnimationFrame(() => {
      setMapZoom(z);
      zoomRafRef.current = null;
    });
  }, []);

  const handleClick = useCallback(
    (e: MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      if (feature?.properties?.id) {
        onEmpireClick(feature.properties.id as string);
        return;
      }
      onMapBackgroundClick?.();
    },
    [onEmpireClick, onMapBackgroundClick]
  );

  return (
    <div className={styles.mapContainer}>
      <Map
        ref={mapRef}
        initialViewState={INITIAL_VIEW}
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAP_STYLE}
        interactiveLayerIds={['empires-fill']}
        onClick={handleClick}
        onMove={handleMove}
        cursor="pointer"
        attributionControl={false}
      >
        <NavigationControl position="top-right" />
        <GeographyLayer rivers={rivers} routes={routes} />
        <EmpireLayer data={empiresGeoJSON} />
        <ContactEdgesLayer data={contactEdgesGeoJSON} />
        <PinRegionLayer parts={pinRegionParts} />
        <MarkersLayer mythology={mythologyGeoJSON} />
        <PhilosopherMarkers
          pins={philosopherPins}
          mapZoom={mapZoom}
          onSelect={onPhilosopherClick}
        />
      </Map>
    </div>
  );
}
