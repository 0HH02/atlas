import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PersonData, TimePoint } from '@/types';
import { resolvePhilosopherJumpNotifications } from '@/utils/philosopherJumpNotification';
import { formatYear } from '@/utils/time';
import styles from './YearEventsDrawer.module.css';

const PANEL_TITLE_ID = 'year-events-panel-title';
const PANEL_ID = 'year-events-panel';

interface YearEventsDrawerProps {
  currentYear: TimePoint;
  philosophers: PersonData[];
  selectedPhilosopherIds: Set<string>;
}

export function YearEventsDrawer({
  currentYear,
  philosophers,
  selectedPhilosopherIds,
}: YearEventsDrawerProps) {
  const [open, setOpen] = useState(false);

  const notifications = useMemo(
    () =>
      resolvePhilosopherJumpNotifications(currentYear, philosophers, selectedPhilosopherIds),
    [currentYear, philosophers, selectedPhilosopherIds]
  );

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  return (
    <>
      {!open && (
        <div className={styles.wrap}>
          <button
            type="button"
            className={styles.toggleBtn}
            aria-expanded={false}
            aria-controls={PANEL_ID}
            title="Hitos de filósofos en el año actual"
            onClick={() => setOpen(true)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <path
              d="M12 10.2v-.1c0-.9.1-1.4.9-1.4s.9.5.9 1.2c0 1.1-.9 1.5-1.2 2.1-.2.4-.3.6-.3 1.1v.3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="12" cy="16.8" r="1" fill="currentColor" />
          </svg>
          </button>
        </div>
      )}

      <div
        className={`${styles.backdrop} ${open ? styles.visible : ''}`}
        aria-hidden={!open}
        onClick={close}
      />

      <aside
        id={PANEL_ID}
        className={`${styles.drawer} ${open ? styles.open : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={PANEL_TITLE_ID}
        aria-hidden={!open}
      >
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <h2 id={PANEL_TITLE_ID} className={styles.title}>
              Eventos del año
            </h2>
            <p className={styles.subtitle}>
              Mismos hitos que al usar «siguiente» / «anterior» en la línea de tiempo (
              {formatYear(currentYear)})
            </p>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={close}
            aria-label="Cerrar panel de eventos"
          >
            ×
          </button>
        </div>

        <div className={styles.list}>
          {notifications.length === 0 ? (
            <p className={styles.empty}>
              No hay hitos de filósofos activos en el panel para este año (nacimiento, muerte,
              eventos o desplazamientos).
            </p>
          ) : (
            notifications.map((n, index) => (
              <article
                className={styles.card}
                key={`${n.philosopherId}-${n.año}-${index}-${n.descripcion.slice(0, 40)}`}
              >
                <img className={styles.portrait} src={n.imagen} alt="" width={48} height={48} />
                <div className={styles.body}>
                  <div className={styles.meta}>
                    {n.nombre} · {formatYear(n.año)}
                  </div>
                  <p className={styles.text}>{n.descripcion}</p>
                </div>
              </article>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
