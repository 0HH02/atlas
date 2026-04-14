/**
 * Escala el radio del anillo en grados según el zoom del mapa.
 * Al alejarse (zoom bajo), hace falta más separación en lon/lat para que
 * en pantalla se vea una distancia similar (Web Mercator: ~2^(ref−zoom)).
 */
export function ringRadiusZoomScale(zoom: number, refZoom = 5.25): number {
  return Math.min(64, Math.max(0.25, Math.pow(2, refZoom - zoom)));
}
