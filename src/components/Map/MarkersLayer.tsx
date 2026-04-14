import { Source, Layer } from 'react-map-gl/maplibre';
import type { FeatureCollection, Point } from 'geojson';

interface MarkersLayerProps {
  mythology: FeatureCollection<Point>;
}

export function MarkersLayer({ mythology }: MarkersLayerProps) {
  return (
    <Source id="mythology-markers" type="geojson" data={mythology}>
      <Layer
        id="mythology-circles"
        type="circle"
        paint={{
          'circle-radius': 7,
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.8,
          'circle-stroke-color': '#F5F0E8',
          'circle-stroke-width': 2,
        }}
      />
      <Layer
        id="mythology-labels"
        type="symbol"
        layout={{
          'text-field': ['get', 'nombre'],
          'text-size': 11,
          'text-font': ['Open Sans Bold'],
          'text-anchor': 'top',
          'text-offset': [0, 1],
          'text-allow-overlap': false,
        }}
        paint={{
          'text-color': '#4A3728',
          'text-halo-color': 'rgba(245, 240, 232, 0.85)',
          'text-halo-width': 1.5,
        }}
      />
    </Source>
  );
}
