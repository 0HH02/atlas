import { useMemo, useState } from 'react';
import type { PersonData, TimePoint } from '@/types';
import { PlaceMapModal } from '@/components/PlaceMapModal/PlaceMapModal';
import {
  displayNameForContactId,
  formatContactTipo,
  sortContactsByPeriod,
} from '@/utils/contactDisplay';
import {
  buildLocationMapAnchors,
  getAnchorById,
  type LocationMapAnchor,
} from '@/utils/philosopherLocations';
import { formatYear } from '@/utils/time';
import styles from './SidePanel.module.css';

interface PersonCardProps {
  person: PersonData;
  currentYear: TimePoint;
  /** Para resolver nombres de los contactos que tienen biografía en el atlas. */
  allPhilosophers: PersonData[];
}

export function PersonCard({ person, currentYear, allPhilosophers }: PersonCardProps) {
  const [placeMapAnchor, setPlaceMapAnchor] = useState<LocationMapAnchor | null>(null);
  const locationAnchors = useMemo(() => buildLocationMapAnchors(person), [person]);

  const isAlive =
    currentYear >= person.nacimiento.año && currentYear <= person.muerte.año;
  const age = isAlive ? currentYear - person.nacimiento.año : null;

  return (
    <div className={styles.card}>
      <div className={styles.portraitWrap}>
        <img
          className={styles.portrait}
          src={person.imagen}
          alt={person.nombre}
          width={120}
          height={120}
          loading="lazy"
        />
      </div>
      <div className={styles.cardHeader}>
        <div className={styles.colorDot} style={{ backgroundColor: '#7E6B54' }} />
        <h2 className={styles.empireName}>{person.nombre}</h2>
      </div>

      <div className={styles.personMeta}>
        <span className={styles.occupation}>{person.ocupacion}</span>
        {isAlive && age !== null && (
          <span className={styles.aliveTag}>Edad: {age} años</span>
        )}
        {!isAlive && currentYear > person.muerte.año && (
          <span className={styles.deceasedTag}>Fallecido</span>
        )}
        {!isAlive && currentYear < person.nacimiento.año && (
          <span className={styles.futureTag}>Aún no ha nacido</span>
        )}
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Nacimiento</span>
          <span className={styles.detailValue}>
            {formatYear(person.nacimiento.año)}
          </span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Lugar</span>
          <div className={styles.detailValueWithMap}>
            <span className={styles.detailValue}>{person.nacimiento.lugar}</span>
            <button
              type="button"
              className={styles.mapLinkBtn}
              onClick={() =>
                setPlaceMapAnchor(
                  getAnchorById(locationAnchors, `${person.id}-nac`) ?? null
                )
              }
            >
              Mapa histórico
            </button>
          </div>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Muerte</span>
          <span className={styles.detailValue}>
            {formatYear(person.muerte.año)}
          </span>
        </div>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Lugar</span>
          <div className={styles.detailValueWithMap}>
            <span className={styles.detailValue}>{person.muerte.lugar}</span>
            <button
              type="button"
              className={styles.mapLinkBtn}
              onClick={() =>
                setPlaceMapAnchor(
                  getAnchorById(locationAnchors, `${person.id}-muerte`) ?? null
                )
              }
            >
              Mapa histórico
            </button>
          </div>
        </div>
      </div>

      {person.eventos.some((e) => e.año <= currentYear) && (
        <>
          <h3 className={styles.sectionTitle}>Eventos hasta {formatYear(currentYear)}</h3>
          <ul className={styles.eventList}>
            {person.eventos.map((ev, i) => {
              if (ev.año > currentYear) return null;
              return (
                <li key={i} className={styles.eventItem}>
                  <span className={styles.eventYear}>{formatYear(ev.año)}</span>
                  <div className={styles.eventBody}>
                    <span className={styles.eventPlace}>{ev.lugar.nombre}</span>
                    <span className={styles.eventDesc}>{ev.descripcion}</span>
                    <button
                      type="button"
                      className={styles.mapLinkBtn}
                      onClick={() =>
                        setPlaceMapAnchor(
                          getAnchorById(locationAnchors, `${person.id}-ev-${i}`) ??
                            null
                        )
                      }
                    >
                      Ver mapa
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {person.rutas.some((r) => r.año <= currentYear) && (
        <>
          <h3 className={styles.sectionTitle}>
            Desplazamientos hasta {formatYear(currentYear)}
          </h3>
          <ul className={styles.eventList}>
            {person.rutas.map((r, i) => {
              if (r.año > currentYear) return null;
              return (
                <li key={`ruta-${i}`} className={styles.eventItem}>
                  <span className={styles.eventYear}>{formatYear(r.año)}</span>
                  <div className={styles.eventBody}>
                    <span className={styles.eventPlace}>
                      {r.desde.nombre} → {r.hasta.nombre}
                    </span>
                    {r.descripcion && (
                      <span className={styles.eventDesc}>{r.descripcion}</span>
                    )}
                    <div className={styles.routeMapRow}>
                      <button
                        type="button"
                        className={styles.mapLinkBtn}
                        onClick={() =>
                          setPlaceMapAnchor(
                            getAnchorById(
                              locationAnchors,
                              `${person.id}-ruta-${i}-desde`
                            ) ?? null
                          )
                        }
                      >
                        Mapa: salida
                      </button>
                      <button
                        type="button"
                        className={styles.mapLinkBtn}
                        onClick={() =>
                          setPlaceMapAnchor(
                            getAnchorById(
                              locationAnchors,
                              `${person.id}-ruta-${i}-hasta`
                            ) ?? null
                          )
                        }
                      >
                        Mapa: llegada
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {person.contactos.length > 0 && (
        <>
          <h3 className={styles.sectionTitle}>Vínculos con otras personalidades</h3>
          <ul className={styles.contactList}>
            {sortContactsByPeriod(person.contactos).map((c) => {
              const peerName = displayNameForContactId(c.id, allPhilosophers);
              const [t0, t1] = c.periodo;
              return (
                <li key={`${c.id}-${t0}-${t1}`} className={styles.contactItem}>
                  <div className={styles.contactHeader}>
                    <span className={styles.contactPeerName}>{peerName}</span>
                    <span className={styles.contactTipo}>{formatContactTipo(c.tipo)}</span>
                  </div>
                  <span className={styles.contactPeriod}>
                    {formatYear(t0)} — {formatYear(t1)}
                  </span>
                  {c.descripcion && (
                    <p className={styles.contactDesc}>{c.descripcion}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <p className={styles.description}>{person.descripcion}</p>

      <PlaceMapModal
        open={placeMapAnchor !== null}
        anchor={placeMapAnchor}
        onClose={() => setPlaceMapAnchor(null)}
        philosopherName={person.nombre}
      />
    </div>
  );
}
