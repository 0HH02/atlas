import type { MythologyItem, TimePoint } from '@/types';
import { formatYear } from '@/utils/time';
import styles from './SidePanel.module.css';

interface MythologyCardProps {
  item: MythologyItem;
  currentYear: TimePoint;
}

const TYPE_LABELS: Record<string, string> = {
  oraculo: 'Oráculo',
  templo: 'Templo / Santuario',
  misterio: 'Misterios / Culto',
};

export function MythologyCard({ item, currentYear }: MythologyCardProps) {
  const isActive =
    currentYear >= item.periodo.inicio && currentYear <= item.periodo.fin;

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.colorDot} style={{ backgroundColor: item.color }} />
        <h2 className={styles.empireName}>{item.nombre}</h2>
      </div>

      <div className={styles.personMeta}>
        <span className={styles.occupation}>
          {TYPE_LABELS[item.tipo] ?? item.tipo}
        </span>
        {isActive ? (
          <span className={styles.aliveTag}>Activo</span>
        ) : currentYear < item.periodo.inicio ? (
          <span className={styles.futureTag}>Aún no fundado</span>
        ) : (
          <span className={styles.deceasedTag}>Abandonado</span>
        )}
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Fundación</span>
          <span className={styles.detailValue}>
            {formatYear(item.periodo.inicio)}
          </span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Fin</span>
          <span className={styles.detailValue}>
            {formatYear(item.periodo.fin)}
          </span>
        </div>
      </div>

      <p className={styles.description}>{item.descripcion}</p>
    </div>
  );
}
