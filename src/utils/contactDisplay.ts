import type { Contact, ContactType, PersonData } from '@/types';

const CONTACT_TIPO_LABEL: Record<ContactType, string> = {
  'maestro-alumno': 'Maestro y alumno',
  'rivales-politicos': 'Rivales políticos',
  'colaboradores-cientificos': 'Colaboración intelectual o política',
  contemporaneos: 'Contemporáneos',
  familiar: 'Familia',
};

export function formatContactTipo(tipo: ContactType): string {
  return CONTACT_TIPO_LABEL[tipo] ?? tipo;
}

/** Nombre para la ficha enlazada; si no hay biografía cargada, formatea el id. */
export function displayNameForContactId(
  contactId: string,
  philosophers: PersonData[],
): string {
  const found = philosophers.find((p) => p.id === contactId);
  if (found) return found.nombre;

  return contactId
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export function sortContactsByPeriod(contacts: Contact[]): Contact[] {
  return [...contacts].sort((a, b) => a.periodo[0] - b.periodo[0]);
}
