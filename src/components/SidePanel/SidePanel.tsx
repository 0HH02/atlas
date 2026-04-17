import type { EmpireData, PersonData, MythologyItem, TimePoint } from '@/types';
import { interpolateEmpire } from '@/utils/interpolation';
import { formatYear } from '@/utils/time';
import { SectionAccordion } from './SectionAccordion';
import { EmpireCard } from './EmpireCard';
import { PersonCard } from './PersonCard';
import { MythologyCard } from './MythologyCard';
import styles from './SidePanel.module.css';

type DetailView =
  | { type: 'empire'; id: string }
  | { type: 'philosopher'; id: string }
  | { type: 'mythology'; id: string }
  | null;

interface SidePanelProps {
  isOpen: boolean;
  currentYear: TimePoint;
  empires: EmpireData[];
  philosophers: PersonData[];
  mythology: MythologyItem[];
  selectedEmpireIds: Set<string>;
  selectedPhilosopherIds: Set<string>;
  selectedMythologyIds: Set<string>;
  detailView: DetailView;
  onToggleEmpire: (id: string) => void;
  onToggleAllEmpires: () => void;
  onTogglePhilosopher: (id: string) => void;
  onToggleAllPhilosophers: () => void;
  onToggleMythology: (id: string) => void;
  onToggleAllMythology: () => void;
  onShowDetail: (detail: DetailView) => void;
  onTogglePanel: () => void;
  /** Centrar el mapa principal en coordenadas (filósofo: lugares de la biografía). */
  onFocusMapLocation: (lng: number, lat: number) => void;
}

export function SidePanel({
  isOpen,
  currentYear,
  empires,
  philosophers,
  mythology,
  selectedEmpireIds,
  selectedPhilosopherIds,
  selectedMythologyIds,
  detailView,
  onToggleEmpire,
  onToggleAllEmpires,
  onTogglePhilosopher,
  onToggleAllPhilosophers,
  onToggleMythology,
  onToggleAllMythology,
  onShowDetail,
  onTogglePanel,
  onFocusMapLocation,
}: SidePanelProps) {
  const empireItems = empires.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    color: e.color,
    subtitle: `${formatYear(e.periodo.inicio)} — ${formatYear(e.periodo.fin)}`,
  }));

  const philosopherItems = philosophers.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    color: '#7E6B54',
    subtitle: p.ocupacion,
  }));

  const mythologyItems = mythology.map((m) => ({
    id: m.id,
    nombre: m.nombre,
    color: m.color,
    subtitle: m.tipo.charAt(0).toUpperCase() + m.tipo.slice(1),
  }));

  const detailEmpire = detailView?.type === 'empire'
    ? empires.find((e) => e.id === detailView.id) ?? null
    : null;

  const detailPhilosopher = detailView?.type === 'philosopher'
    ? philosophers.find((p) => p.id === detailView.id) ?? null
    : null;

  const detailMythologyItem = detailView?.type === 'mythology'
    ? mythology.find((m) => m.id === detailView.id) ?? null
    : null;

  const currentLabel = detailEmpire
    ? interpolateEmpire(detailEmpire, currentYear)?.currentLabel ?? ''
    : '';

  const showingDetail = detailView !== null;

  return (
    <>
    {!isOpen && (
      <button
        className={styles.openTab}
        onClick={onTogglePanel}
        title="Abrir panel"
      >
        ☰
      </button>
    )}
    <div className={`${styles.panel} ${isOpen ? styles.panelOpen : ''}`}>
      <div className={styles.panelInner}>
        <div className={styles.header}>
          {showingDetail && (
            <button
              className={styles.backButton}
              onClick={() => onShowDetail(null)}
              title="Volver a la lista"
            >
              ←
            </button>
          )}
          <h1 className={styles.title}>
            {detailEmpire
              ? detailEmpire.nombre
              : detailPhilosopher
                ? detailPhilosopher.nombre
                : detailMythologyItem
                  ? detailMythologyItem.nombre
                  : 'Atlas'}
          </h1>
          <button
            className={styles.collapseButton}
            onClick={onTogglePanel}
            title="Ocultar panel"
          >
            ✕
          </button>
        </div>

        <div className={styles.content}>
          {detailEmpire ? (
            <EmpireCard
              empire={detailEmpire}
              currentYear={currentYear}
              currentLabel={currentLabel}
            />
          ) : detailPhilosopher ? (
            <PersonCard
              person={detailPhilosopher}
              currentYear={currentYear}
              allPhilosophers={philosophers}
              onFocusMapLocation={onFocusMapLocation}
            />
          ) : detailMythologyItem ? (
            <MythologyCard item={detailMythologyItem} currentYear={currentYear} />
          ) : (
            <div className={styles.overview}>
              <p className={styles.subtitle}>
                Selecciona las capas que deseas visualizar en el mapa.
              </p>

              <SectionAccordion
                title="Imperios"
                icon="🏛"
                items={empireItems}
                selectedIds={selectedEmpireIds}
                onToggleItem={onToggleEmpire}
                onToggleAll={onToggleAllEmpires}
                onItemClick={(id) => onShowDetail({ type: 'empire', id })}
              />

              <SectionAccordion
                title="Filósofos"
                icon="📜"
                items={philosopherItems}
                selectedIds={selectedPhilosopherIds}
                onToggleItem={onTogglePhilosopher}
                onToggleAll={onToggleAllPhilosophers}
                onItemClick={(id) => onShowDetail({ type: 'philosopher', id })}
              />

              <SectionAccordion
                title="Mitología"
                icon="⚡"
                items={mythologyItems}
                selectedIds={selectedMythologyIds}
                onToggleItem={onToggleMythology}
                onToggleAll={onToggleAllMythology}
                onItemClick={(id) => onShowDetail({ type: 'mythology', id })}
              />
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <span>Atlas</span>
        </div>
      </div>
    </div>
    </>
  );
}

export type { DetailView };
