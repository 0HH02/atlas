import { computeRingPosition, type PhilosopherPin } from '@/hooks/useMarkers';
import { ringRadiusZoomScale } from '@/utils/ringZoomScale';

const HOVER_RING_SCALE = 1000;

/** Distancia en pantalla (px) desde la que se considera “fuera” del grupo en hover */
export const CLUSTER_HOVER_EXIT_PX = 130;

export function computePhilosopherMarkPosition(
  pin: PhilosopherPin,
  mapZoom: number,
  hoveredClusterKey: string | null,
  hoverLerp: number,
): { lng: number; lat: number } {
  const zScale = ringRadiusZoomScale(mapZoom);
  const fixedRest = computeRingPosition(
    pin.baseLng,
    pin.baseLat,
    pin.stackIndex,
    pin.stackTotal,
    1,
  );
  const zoomRest = computeRingPosition(
    pin.baseLng,
    pin.baseLat,
    pin.stackIndex,
    pin.stackTotal,
    zScale,
  );
  const pinLng = pin.lng + (zoomRest.lng - fixedRest.lng);
  const pinLat = pin.lat + (zoomRest.lat - fixedRest.lat);

  const expanded = computeRingPosition(
    pin.baseLng,
    pin.baseLat,
    pin.stackIndex,
    pin.stackTotal,
    HOVER_RING_SCALE * zScale,
  );
  const clusterActive =
    pin.stackTotal > 1 && hoveredClusterKey === pin.clusterKey;
  const t = clusterActive ? hoverLerp : 0;
  return {
    lng: pinLng + (expanded.lng - pinLng) * t,
    lat: pinLat + (expanded.lat - pinLat) * t,
  };
}
