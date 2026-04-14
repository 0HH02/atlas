import { Source, Layer } from 'react-map-gl/maplibre';
import type { PinRegionHighlightParts } from '@/services/pinRegionFromBasemap';

interface PinRegionLayerProps {
  parts: PinRegionHighlightParts;
}

/**
 * Resalta el contorno del basemap historical-basemaps que contiene el pin del filósofo.
 * El nombre de la región va en un punto (centroide): una sola etiqueta, solo NAME.
 */
export function PinRegionLayer({ parts }: PinRegionLayerProps) {
  const hasOutline = parts.outlines.features.length > 0;
  const hasLabel = parts.labelPoint.features.length > 0;
  if (!hasOutline && !hasLabel) return null;

  return (
    <>
      {hasOutline && (
        <Source id="pin-region-outlines" type="geojson" data={parts.outlines}>
          <Layer
            id="pin-region-fill"
            type="fill"
            paint={{
              'fill-color': '#C9A84C',
              'fill-opacity': 0.12,
            }}
          />
          <Layer
            id="pin-region-border"
            type="line"
            paint={{
              'line-color': '#B08D57',
              'line-width': 2.5,
              'line-dasharray': [2, 2],
              'line-opacity': 0.95,
            }}
          />
        </Source>
      )}
      {hasLabel && (
        <Source id="pin-region-label-src" type="geojson" data={parts.labelPoint}>
          <Layer
            id="pin-region-label"
            type="symbol"
            layout={{
              'text-field': ['get', 'mapLabel'],
              'text-size': 13,
              'text-font': ['Open Sans Bold'],
              'text-anchor': 'center',
              'text-allow-overlap': true,
            }}
            paint={{
              'text-color': '#2C1810',
              'text-halo-color': 'rgba(245, 240, 232, 0.92)',
              'text-halo-width': 2,
            }}
          />
        </Source>
      )}
    </>
  );
}
