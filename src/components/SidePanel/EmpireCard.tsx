import type { EmpireData, TimePoint } from '@/types';
import { formatYear } from '@/utils/time';
import styles from './SidePanel.module.css';

interface EmpireCardProps {
  empire: EmpireData;
  currentYear: TimePoint;
  currentLabel: string;
}

export function EmpireCard({ empire, currentYear, currentLabel }: EmpireCardProps) {
  const yearsActive = currentYear - empire.periodo.inicio;
  const totalYears = empire.periodo.fin - empire.periodo.inicio;
  const progress = Math.max(0, Math.min(100, (yearsActive / totalYears) * 100));

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div
          className={styles.colorDot}
          style={{ backgroundColor: empire.color }}
        />
        <h2 className={styles.empireName}>{empire.nombre}</h2>
      </div>

      <div className={styles.periodRow}>
        <span>{formatYear(empire.periodo.inicio)}</span>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{
              width: `${progress}%`,
              backgroundColor: empire.color,
            }}
          />
        </div>
        <span>{formatYear(empire.periodo.fin)}</span>
      </div>

      <div className={styles.snapshotLabel}>
        {currentLabel}
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Capital</span>
          <span className={styles.detailValue}>{empire.capital.nombre}</span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Año actual</span>
          <span className={styles.detailValue}>{formatYear(currentYear)}</span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Duración</span>
          <span className={styles.detailValue}>{totalYears} años</span>
        </div>
      </div>

      <p className={styles.description}>{empire.descripcion}</p>
    </div>
  );
}
