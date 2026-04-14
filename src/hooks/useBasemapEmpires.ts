import { useState, useEffect, useRef, useMemo } from 'react';
import type { Feature, FeatureCollection, Polygon, MultiPolygon } from 'geojson';
import type { EmpireData, TimePoint } from '@/types';
import {
  findClosestBasemapYear,
  findEmpireMapping,
} from '@/services/basemapRegistry';
import { loadBasemap, filterFeaturesByNames } from '@/services/basemapService';

type EmpireGeometry = Polygon | MultiPolygon;

interface EmpireFeatureProperties {
  id: string;
  nombre: string;
  color: string;
  colorBorde: string;
  opacity: number;
  label: string;
}

export function useBasemapEmpires(
  empires: EmpireData[],
  currentYear: TimePoint,
  selectedIds: Set<string>,
) {
  const [basemapCache, setBasemapCache] = useState<
    Map<string, FeatureCollection>
  >(() => new Map());

  const loadingRef = useRef<Set<string>>(new Set());

  const closestBasemap = useMemo(
    () => findClosestBasemapYear(currentYear),
    [currentYear]
  );

  useEffect(() => {
    const file = closestBasemap.file;
    if (basemapCache.has(file) || loadingRef.current.has(file)) return;

    loadingRef.current.add(file);
    loadBasemap(file).then((data) => {
      setBasemapCache((prev) => {
        const next = new Map(prev);
        next.set(file, data);
        return next;
      });
      loadingRef.current.delete(file);
    }).catch(() => {
      loadingRef.current.delete(file);
    });
  }, [closestBasemap.file, basemapCache]);

  const empiresGeoJSON = useMemo((): FeatureCollection<EmpireGeometry, EmpireFeatureProperties> => {
    const features: Feature<EmpireGeometry, EmpireFeatureProperties>[] = [];
    const currentBasemap = basemapCache.get(closestBasemap.file);
    if (!currentBasemap) {
      return { type: 'FeatureCollection', features };
    }

    for (const empire of empires) {
      if (!selectedIds.has(empire.id)) continue;
      if (currentYear < empire.periodo.inicio || currentYear > empire.periodo.fin) continue;

      const mapping = findEmpireMapping(empire.id, currentYear);
      if (!mapping) continue;

      const mapFile = findClosestBasemapYear(mapping.basemapYear).file;
      const basemap = basemapCache.get(mapFile) ?? currentBasemap;
      const entityFeatures = filterFeaturesByNames(basemap, mapping.names);

      if (entityFeatures.length === 0) continue;

      const fadeIn = 30;
      const fadeOut = 30;
      let opacity = 0.35;
      const sinceStart = currentYear - empire.periodo.inicio;
      const untilEnd = empire.periodo.fin - currentYear;
      if (sinceStart < fadeIn) opacity = 0.35 * (sinceStart / fadeIn);
      else if (untilEnd < fadeOut) opacity = 0.35 * (untilEnd / fadeOut);

      for (const feature of entityFeatures) {
        const geom = feature.geometry;
        if (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon') continue;

        const entityName = (feature.properties?.NAME as string) ?? '';

        features.push({
          type: 'Feature',
          properties: {
            id: empire.id,
            nombre: empire.nombre,
            color: empire.color,
            colorBorde: empire.colorBorde,
            opacity,
            label: `${entityName} (${closestBasemap.year < 0 ? Math.abs(closestBasemap.year) + ' a.C.' : closestBasemap.year + ' d.C.'})`,
          },
          geometry: geom as EmpireGeometry,
        });
      }
    }

    return { type: 'FeatureCollection', features };
  }, [empires, currentYear, selectedIds, basemapCache, closestBasemap]);

  return {
    empiresGeoJSON,
    isLoading: !basemapCache.has(closestBasemap.file),
    currentBasemapYear: closestBasemap.year,
  };
}
