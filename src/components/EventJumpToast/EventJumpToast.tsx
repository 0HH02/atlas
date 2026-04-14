import { useEffect } from 'react';
import type { PhilosopherJumpNotification } from '@/utils/philosopherJumpNotification';
import { formatYear } from '@/utils/time';
import styles from './EventJumpToast.module.css';

const AUTO_DISMISS_MS = 6500;

interface EventJumpToastProps {
  /** Se incrementa en cada salto con ⟨/⟩ para no reiniciar el temporizador al cerrar una sola tarjeta. */
  batchId: number;
  notifications: PhilosopherJumpNotification[];
  onDismissAll: () => void;
  onDismissAt: (index: number) => void;
}

export function EventJumpToast({
  batchId,
  notifications,
  onDismissAll,
  onDismissAt,
}: EventJumpToastProps) {
  useEffect(() => {
    if (notifications.length === 0) return;
    const t = window.setTimeout(onDismissAll, AUTO_DISMISS_MS);
    return () => window.clearTimeout(t);
  }, [batchId, onDismissAll]);

  if (notifications.length === 0) return null;

  return (
    <div className={styles.backdrop} role="status" aria-live="polite">
      <div className={styles.stack}>
        {notifications.map((notification, index) => (
          <div
            className={styles.toast}
            key={`${notification.philosopherId}-${notification.año}-${index}-${notification.descripcion.slice(0, 48)}`}
          >
            <img
              className={styles.portrait}
              src={notification.imagen}
              alt=""
              width={56}
              height={56}
            />
            <div className={styles.body}>
              <div className={styles.meta}>
                {notification.nombre} · {formatYear(notification.año)}
              </div>
              <p className={styles.text}>{notification.descripcion}</p>
            </div>
            <button
              type="button"
              className={styles.close}
              onClick={() => onDismissAt(index)}
              aria-label="Cerrar este aviso"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
