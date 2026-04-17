import { useState, useCallback, useMemo, useEffect } from 'react';
import { MapView } from './components/Map/MapView';
import { Timeline } from './components/Timeline/Timeline';
import { SidePanel, type DetailView } from './components/SidePanel/SidePanel';
import { EventJumpToast } from './components/EventJumpToast/EventJumpToast';
import { YearEventsDrawer } from './components/YearEventsDrawer/YearEventsDrawer';
import { useTimeline } from './hooks/useTimeline';
import { useBasemapEmpires } from './hooks/useBasemapEmpires';
import { useMarkers } from './hooks/useMarkers';
import { useAnimatedPhilosopherPins } from './hooks/useAnimatedPhilosopherPins';
import { useMapFocus } from './hooks/useMapFocus';
import { loadEmpires, loadRivers, loadRoutes, loadBiographies, loadMythology } from './data/loader';
import { collectMapBreakpointYears } from './utils/mapTimelineBreakpoints';
import type { PhilosopherJumpNotification } from './utils/philosopherJumpNotification';
import { resolvePhilosopherJumpNotifications } from './utils/philosopherJumpNotification';
import type { TimePoint } from './types';
import { buildContactEdgesGeoJSON } from './utils/contactEdges';
import { loadBasemapForYear } from './services/basemapService';
import {
  EMPTY_PIN_REGION_PARTS,
  findSmallestContainingRegionFeature,
  regionFeatureToHighlightParts,
  type PinRegionHighlightParts,
} from './services/pinRegionFromBasemap';

const empires = loadEmpires();
const rivers = loadRivers();
const routes = loadRoutes();
const philosophers = loadBiographies();
const mythology = loadMythology();

function toggleInSet<T>(set: Set<T>, item: T): Set<T> {
  const next = new Set(set);
  if (next.has(item)) next.delete(item);
  else next.add(item);
  return next;
}

export default function App() {
  const { currentYear, minYear, maxYear, isPlaying, speed, setYear, togglePlay, setSpeed } =
    useTimeline({ minYear: -1600, maxYear: 200, initialYear: -500, defaultSpeed: 1 });

  const [selectedEmpireIds, setSelectedEmpireIds] = useState<Set<string>>(() => new Set());
  const [selectedPhilosopherIds, setSelectedPhilosopherIds] = useState<Set<string>>(
    () => new Set(philosophers.map((p) => p.id))
  );
  const [selectedMythologyIds, setSelectedMythologyIds] = useState<Set<string>>(() => new Set());

  const mapBreakpointYears = useMemo(
    () =>
      collectMapBreakpointYears(philosophers, mythology, minYear, maxYear, {
        selectedEmpireIds,
        selectedPhilosopherIds,
        selectedMythologyIds,
      }),
    [
      philosophers,
      mythology,
      minYear,
      maxYear,
      selectedEmpireIds,
      selectedPhilosopherIds,
      selectedMythologyIds,
    ]
  );

  const [detailView, setDetailView] = useState<DetailView>(null);
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [jumpToasts, setJumpToasts] = useState<PhilosopherJumpNotification[]>([]);
  const [jumpToastBatchId, setJumpToastBatchId] = useState(0);
  /** Filósofo pulsado en el mapa: aristas de contacto mientras el año sigue en vidas cruzadas. */
  const [mapContactFocusId, setMapContactFocusId] = useState<string | null>(null);
  const [pinRegionParts, setPinRegionParts] = useState<PinRegionHighlightParts>(EMPTY_PIN_REGION_PARTS);

  const { empiresGeoJSON } = useBasemapEmpires(empires, currentYear, selectedEmpireIds);
  const { philosopherPins, mythologyGeoJSON } = useMarkers(
    philosophers, mythology, currentYear, selectedPhilosopherIds, selectedMythologyIds
  );
  const animatedPhilosopherPins = useAnimatedPhilosopherPins(philosopherPins, speed);
  const { mapRef, focusOnEmpire, resetView, focusOnLngLat } = useMapFocus();

  const contactEdgesGeoJSON = useMemo(
    () =>
      buildContactEdgesGeoJSON(
        mapContactFocusId,
        animatedPhilosopherPins,
        philosophers,
        currentYear
      ),
    [mapContactFocusId, animatedPhilosopherPins, philosophers, currentYear]
  );

  useEffect(() => {
    if (!mapContactFocusId) {
      setPinRegionParts(EMPTY_PIN_REGION_PARTS);
      return;
    }
    const pin = philosopherPins.find((p) => p.id === mapContactFocusId);
    if (!pin) {
      setPinRegionParts(EMPTY_PIN_REGION_PARTS);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data, basemapYear } = await loadBasemapForYear(currentYear);
        const hit = findSmallestContainingRegionFeature(data, pin.lng, pin.lat);
        const parts = regionFeatureToHighlightParts(hit, basemapYear.year);
        if (!cancelled) setPinRegionParts(parts);
      } catch {
        if (!cancelled) setPinRegionParts(EMPTY_PIN_REGION_PARTS);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mapContactFocusId, currentYear, philosopherPins]);

  const handleToggleEmpire = useCallback((id: string) => {
    setSelectedEmpireIds((prev) => toggleInSet(prev, id));
  }, []);

  const handleToggleAllEmpires = useCallback(() => {
    setSelectedEmpireIds((prev) => {
      const allSelected = empires.every((e) => prev.has(e.id));
      return allSelected ? new Set<string>() : new Set(empires.map((e) => e.id));
    });
  }, []);

  const handleTogglePhilosopher = useCallback((id: string) => {
    setSelectedPhilosopherIds((prev) => toggleInSet(prev, id));
  }, []);

  const handleToggleAllPhilosophers = useCallback(() => {
    setSelectedPhilosopherIds((prev) => {
      const allSelected = philosophers.every((p) => prev.has(p.id));
      return allSelected ? new Set<string>() : new Set(philosophers.map((p) => p.id));
    });
  }, []);

  const handleTogglePanel = useCallback(() => {
    setSidePanelOpen((prev) => !prev);
  }, []);

  const handleToggleMythology = useCallback((id: string) => {
    setSelectedMythologyIds((prev) => toggleInSet(prev, id));
  }, []);

  const handleToggleAllMythology = useCallback(() => {
    setSelectedMythologyIds((prev) => {
      const allSelected = mythology.every((m) => prev.has(m.id));
      return allSelected ? new Set<string>() : new Set(mythology.map((m) => m.id));
    });
  }, []);

  const handleShowDetail = useCallback((detail: DetailView) => {
    setDetailView(detail);
    if (detail === null) {
      resetView();
      return;
    }
    if (detail.type === 'empire') {
      const empire = empires.find((e) => e.id === detail.id);
      if (empire) focusOnEmpire(empire, currentYear);
    }
  }, [currentYear, focusOnEmpire, resetView]);

  const handleEmpireClick = useCallback((empireId: string) => {
    setMapContactFocusId(null);
    setDetailView({ type: 'empire', id: empireId });
    const empire = empires.find((e) => e.id === empireId);
    if (empire) focusOnEmpire(empire, currentYear);
  }, [currentYear, focusOnEmpire]);

  const handlePhilosopherClick = useCallback((philosopherId: string) => {
    setMapContactFocusId(philosopherId);
    setDetailView({ type: 'philosopher', id: philosopherId });
    setSidePanelOpen(true);
  }, []);

  const handleMapBackgroundClick = useCallback(() => {
    setMapContactFocusId(null);
  }, []);

  const dismissJumpToasts = useCallback(() => setJumpToasts([]), []);

  const dismissJumpAt = useCallback((index: number) => {
    setJumpToasts((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleJumpYearChange = useCallback(
    (y: TimePoint) => {
      setYear(y);
      setJumpToastBatchId((k) => k + 1);
      setJumpToasts(
        resolvePhilosopherJumpNotifications(y, philosophers, selectedPhilosopherIds)
      );
    },
    [setYear, selectedPhilosopherIds]
  );

  return (
    <>
      <EventJumpToast
        batchId={jumpToastBatchId}
        notifications={jumpToasts}
        onDismissAll={dismissJumpToasts}
        onDismissAt={dismissJumpAt}
      />

      <YearEventsDrawer
        currentYear={currentYear}
        philosophers={philosophers}
        selectedPhilosopherIds={selectedPhilosopherIds}
      />

      <MapView
        mapRef={mapRef}
        empiresGeoJSON={empiresGeoJSON}
        contactEdgesGeoJSON={contactEdgesGeoJSON}
        pinRegionParts={pinRegionParts}
        philosopherPins={animatedPhilosopherPins}
        mythologyGeoJSON={mythologyGeoJSON}
        rivers={rivers}
        routes={routes}
        onEmpireClick={handleEmpireClick}
        onPhilosopherClick={handlePhilosopherClick}
        onMapBackgroundClick={handleMapBackgroundClick}
      />

      <SidePanel
        isOpen={sidePanelOpen}
        currentYear={currentYear}
        empires={empires}
        philosophers={philosophers}
        mythology={mythology}
        selectedEmpireIds={selectedEmpireIds}
        selectedPhilosopherIds={selectedPhilosopherIds}
        selectedMythologyIds={selectedMythologyIds}
        detailView={detailView}
        onToggleEmpire={handleToggleEmpire}
        onToggleAllEmpires={handleToggleAllEmpires}
        onTogglePhilosopher={handleTogglePhilosopher}
        onToggleAllPhilosophers={handleToggleAllPhilosophers}
        onToggleMythology={handleToggleMythology}
        onToggleAllMythology={handleToggleAllMythology}
        onShowDetail={handleShowDetail}
        onTogglePanel={handleTogglePanel}
        onFocusMapLocation={focusOnLngLat}
      />

      <Timeline
        currentYear={currentYear}
        minYear={minYear}
        maxYear={maxYear}
        mapBreakpointYears={mapBreakpointYears}
        isPlaying={isPlaying}
        speed={speed}
        onYearChange={setYear}
        onJumpYearChange={handleJumpYearChange}
        onTogglePlay={togglePlay}
        onSpeedChange={setSpeed}
      />
    </>
  );
}
