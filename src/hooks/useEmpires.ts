import { useMemo } from 'react';
import type { Feature, FeatureCollection, Polygon } from 'geojson';
import type { EmpireData, TimePoint } from '@/types';
import { interpolateEmpire, getVisibleEmpires } from '@/utils/interpolation';

interface EmpireFeatureProperties {
  id: string;
  nombre: string;
  color: string;
  colorBorde: string;
  opacity: number;
  label: string;
}

export function useEmpires(
  empires: EmpireData[],
  currentYear: TimePoint,
  selectedIds: Set<string>,
) {
  const visibleEmpires = useMemo(
    () => getVisibleEmpires(empires, currentYear).filter((e) => selectedIds.has(e.id)),
    [empires, currentYear, selectedIds]
  );

  const empiresGeoJSON = useMemo((): FeatureCollection<Polygon, EmpireFeatureProperties> => {
    const features: Feature<Polygon, EmpireFeatureProperties>[] = [];

    for (const empire of visibleEmpires) {
      const result = interpolateEmpire(empire, currentYear);
      if (!result) continue;

      features.push({
        type: 'Feature',
        properties: {
          id: empire.id,
          nombre: empire.nombre,
          color: empire.color,
          colorBorde: empire.colorBorde,
          opacity: result.opacity,
          label: result.currentLabel,
        },
        geometry: {
          type: 'Polygon',
          coordinates: result.coordinates,
        },
      });
    }

    return { type: 'FeatureCollection', features };
  }, [visibleEmpires, currentYear]);

  return { visibleEmpires, empiresGeoJSON };
}
