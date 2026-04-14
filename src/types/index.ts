import type { Feature, Polygon, LineString, FeatureCollection } from 'geojson';

/** Año histórico: negativo para a.C., positivo para d.C. */
export type TimePoint = number;

export interface TimePeriod {
  inicio: TimePoint;
  fin: TimePoint;
}

export interface GeoLocation {
  nombre: string;
  coords: [number, number]; // [lng, lat]
}

// ─── Imperios ───────────────────────────────────────────

export interface EmpireSnapshot {
  año: TimePoint;
  etiqueta: string;
  geojson: Feature<Polygon>;
}

export interface EmpireData {
  id: string;
  nombre: string;
  color: string;
  colorBorde: string;
  periodo: TimePeriod;
  capital: GeoLocation;
  snapshots: EmpireSnapshot[];
  descripcion: string;
}

// ─── Biografías ─────────────────────────────────────────

export type ContactType =
  | 'maestro-alumno'
  | 'rivales-politicos'
  | 'colaboradores-cientificos'
  | 'contemporaneos'
  | 'familiar';

export interface Contact {
  id: string;
  tipo: ContactType;
  periodo: [TimePoint, TimePoint];
  descripcion?: string;
}

export interface LifeEvent {
  año: TimePoint;
  lugar: GeoLocation;
  descripcion: string;
}

export interface TravelRoute {
  desde: GeoLocation;
  hasta: GeoLocation;
  año: TimePoint;
  descripcion?: string;
}

export interface PersonData {
  id: string;
  nombre: string;
  /** Ruta pública a retrato (p. ej. `/portraits/platon.jpg`) */
  imagen: string;
  nacimiento: { año: TimePoint; lugar: string; coords: [number, number] };
  muerte: { año: TimePoint; lugar: string; coords: [number, number] };
  ocupacion: string;
  eventos: LifeEvent[];
  contactos: Contact[];
  rutas: TravelRoute[];
  descripcion: string;
}

// ─── Mitología ──────────────────────────────────────────

export type MythologyType = 'oraculo' | 'templo' | 'misterio';

export interface MythologyItem {
  id: string;
  nombre: string;
  tipo: MythologyType;
  coords: [number, number];
  periodo: TimePeriod;
  descripcion: string;
  color: string;
}

// ─── Visibilidad / Selección ────────────────────────────

export interface VisibilityState {
  empires: Set<string>;
  philosophers: Set<string>;
  mythology: Set<string>;
}

// ─── Geografía ──────────────────────────────────────────

export interface RiverFeature extends Feature<LineString> {
  properties: {
    nombre: string;
    tipo: 'rio';
  };
}

export interface RouteFeature extends Feature<LineString> {
  properties: {
    nombre: string;
    tipo: 'comercial' | 'maritima' | 'militar';
  };
}

export type GeographyCollection = FeatureCollection<LineString>;

// ─── Estado de la App ───────────────────────────────────

export interface TimelineState {
  currentYear: TimePoint;
  minYear: TimePoint;
  maxYear: TimePoint;
  isPlaying: boolean;
  speed: number; // años por segundo
}

export interface AppState {
  timeline: TimelineState;
  selectedEmpireId: string | null;
  empires: EmpireData[];
  sidePanelOpen: boolean;
}
