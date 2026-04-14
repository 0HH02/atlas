import { Source, Layer } from 'react-map-gl/maplibre';
import type { GeographyCollection } from '@/types';

interface GeographyLayerProps {
  rivers: GeographyCollection;
  routes: GeographyCollection;
}

export function GeographyLayer({ rivers, routes }: GeographyLayerProps) {
  return (
    <>
      <Source id="rivers" type="geojson" data={rivers}>
        <Layer
          id="rivers-line"
          type="line"
          paint={{
            'line-color': '#7BA7BC',
            'line-width': 2,
            'line-opacity': 0.7,
          }}
        />
        <Layer
          id="rivers-label"
          type="symbol"
          layout={{
            'text-field': ['get', 'nombre'],
            'text-size': 11,
            'symbol-placement': 'line',
            'text-font': ['Open Sans Italic'],
            'text-offset': [0, -0.8],
          }}
          paint={{
            'text-color': '#4A7B8C',
            'text-halo-color': 'rgba(245, 240, 232, 0.6)',
            'text-halo-width': 1.5,
          }}
        />
      </Source>

      <Source id="routes" type="geojson" data={routes}>
        <Layer
          id="routes-line"
          type="line"
          paint={{
            'line-color': '#B08D57',
            'line-width': 1.5,
            'line-opacity': 0.5,
            'line-dasharray': [4, 3],
          }}
        />
        <Layer
          id="routes-label"
          type="symbol"
          layout={{
            'text-field': ['get', 'nombre'],
            'text-size': 10,
            'symbol-placement': 'line',
            'text-font': ['Open Sans Regular'],
            'text-offset': [0, -0.7],
          }}
          paint={{
            'text-color': '#8B6914',
            'text-halo-color': 'rgba(245, 240, 232, 0.5)',
            'text-halo-width': 1,
          }}
        />
      </Source>
    </>
  );
}
