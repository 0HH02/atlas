import { Source, Layer } from 'react-map-gl/maplibre';
import type { FeatureCollection, LineString } from 'geojson';

interface ContactEdgesLayerProps {
  data: FeatureCollection<LineString>;
}

export function ContactEdgesLayer({ data }: ContactEdgesLayerProps) {
  if (data.features.length === 0) return null;

  return (
    <Source id="contact-edges" type="geojson" data={data}>
      <Layer
        id="contact-edges-line"
        type="line"
        layout={{
          'line-cap': 'round',
          'line-join': 'round',
        }}
        paint={{
          'line-color': '#B08D57',
          'line-width': 2,
          'line-opacity': 0.82,
        }}
      />
    </Source>
  );
}
