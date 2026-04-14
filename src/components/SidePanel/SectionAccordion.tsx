import { useState } from 'react';
import styles from './SidePanel.module.css';

interface SectionItem {
  id: string;
  nombre: string;
  color: string;
  subtitle?: string;
}

interface SectionAccordionProps {
  title: string;
  icon: string;
  items: SectionItem[];
  selectedIds: Set<string>;
  onToggleItem: (id: string) => void;
  onToggleAll: () => void;
  onItemClick?: (id: string) => void;
}

export function SectionAccordion({
  title,
  icon,
  items,
  selectedIds,
  onToggleItem,
  onToggleAll,
  onItemClick,
}: SectionAccordionProps) {
  const [expanded, setExpanded] = useState(false);

  const allSelected = items.length > 0 && items.every((it) => selectedIds.has(it.id));
  const someSelected = items.some((it) => selectedIds.has(it.id));
  const selectedCount = items.filter((it) => selectedIds.has(it.id)).length;

  return (
    <div className={styles.section}>
      <button
        className={styles.sectionHeader}
        onClick={() => setExpanded((v) => !v)}
      >
        <span className={styles.sectionIcon}>{icon}</span>
        <span className={styles.sectionTitle}>{title}</span>
        <span className={styles.sectionCount}>
          {selectedCount}/{items.length}
        </span>
        <span className={`${styles.chevron} ${expanded ? styles.chevronOpen : ''}`}>
          ›
        </span>
      </button>

      {expanded && (
        <div className={styles.sectionBody}>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = someSelected && !allSelected;
              }}
              onChange={onToggleAll}
              className={styles.checkbox}
            />
            <span className={styles.checkLabel}>
              {allSelected ? 'Deseleccionar todos' : 'Seleccionar todos'}
            </span>
          </label>

          <ul className={styles.itemList}>
            {items.map((item) => {
              const checked = selectedIds.has(item.id);
              return (
                <li key={item.id} className={styles.itemRow}>
                  <label className={styles.checkRow}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleItem(item.id)}
                      className={styles.checkbox}
                    />
                    <span
                      className={styles.colorDot}
                      style={{ backgroundColor: item.color }}
                    />
                    <span className={styles.itemName}>{item.nombre}</span>
                  </label>
                  {onItemClick && (
                    <button
                      className={styles.infoButton}
                      onClick={() => onItemClick(item.id)}
                      title="Ver detalle"
                    >
                      i
                    </button>
                  )}
                  {item.subtitle && (
                    <span className={styles.itemSubtitle}>{item.subtitle}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
