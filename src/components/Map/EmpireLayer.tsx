import { Source, Layer } from 'react-map-gl/maplibre';
import type { FeatureCollection, Polygon, MultiPolygon } from 'geojson';
import type { FillLayerSpecification, LineLayerSpecification } from 'maplibre-gl';

interface EmpireLayerProps {
  data: FeatureCollection<Polygon | MultiPolygon>;
}

const fillLayer: FillLayerSpecification = {
  id: 'empires-fill',
  type: 'fill',
  source: 'empires',
  paint: {
    'fill-color': ['get', 'color'],
    'fill-opacity': ['get', 'opacity'],
  },
};

const borderLayer: LineLayerSpecification = {
  id: 'empires-border',
  type: 'line',
  source: 'empires',
  paint: {
    'line-color': ['get', 'colorBorde'],
    'line-width': 2,
    'line-opacity': 0.8,
  },
};

const labelLayer = {
  id: 'empires-label',
  type: 'symbol' as const,
  source: 'empires',
  layout: {
    'text-field': ['get', 'nombre'],
    'text-size': 14,
    'text-font': ['Open Sans Bold'],
    'text-anchor': 'center' as const,
    'text-allow-overlap': false,
  },
  paint: {
    'text-color': '#2C1810',
    'text-halo-color': 'rgba(245, 240, 232, 0.8)',
    'text-halo-width': 2,
  },
};

export function EmpireLayer({ data }: EmpireLayerProps) {
  return (
    <Source id="empires" type="geojson" data={data}>
      {/* @ts-expect-error MapLibre layer spec types are loosely matched */}
      <Layer {...fillLayer} />
      {/* @ts-expect-error MapLibre layer spec types are loosely matched */}
      <Layer {...borderLayer} />
      {/* @ts-expect-error MapLibre layer spec types are loosely matched */}
      <Layer {...labelLayer} />
    </Source>
  );
}
