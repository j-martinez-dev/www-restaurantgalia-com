import { getCollection, type CollectionKey, type CollectionEntry } from 'astro:content';
import { JOURS_KEYS } from './jours';
import { locale, tr, type Lang } from '../i18n';

/** Lee un archivo de datos "único" de src/content/ (horaires.yaml, carte.yaml...). */
export async function single<C extends CollectionKey>(name: C): Promise<CollectionEntry<C>['data']> {
  const [entry] = await getCollection(name);
  if (!entry) throw new Error(`Falta el archivo de contenido de la colección "${name}"`);
  return entry.data;
}

export { JOURS_KEYS };
export type Horaires = CollectionEntry<'horaires'>['data'];

export const prix = (lang: Lang, n: number) =>
  new Intl.NumberFormat(locale(lang), { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

export const dateLongue = (lang: Lang, d: Date) =>
  new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);

export const heure = (h: string) => h.replace(':', 'h');

/** Cierres excepcionales que aún no han terminado. */
export function fermeturesAVenir(h: Horaires, today = new Date()) {
  const t = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  return h.fermetures.filter((f) => f.au >= t);
}

/** Horas reservables entre dos horas, cada `pas` minutos. */
export function creneaux(de: string, a: string, pas: number) {
  const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  const out: string[] = [];
  for (let m = toMin(de); m <= toMin(a); m += pas)
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  return out;
}

/** Datos que necesita el formulario de reservas en el navegador. */
export function configReservation(h: Horaires, lang: Lang) {
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return {
    locale: locale(lang),
    // índice = Date.getDay() (0 = domingo)
    semaine: [h.semaine.dimanche, h.semaine.lundi, h.semaine.mardi, h.semaine.mercredi, h.semaine.jeudi, h.semaine.vendredi, h.semaine.samedi],
    services: Object.fromEntries(
      Object.entries(h.services).map(([id, s]) => [id, { nom: tr(lang, s.nom), creneaux: creneaux(s.reservationsDe, s.reservationsA, h.pasMinutes) }]),
    ),
    fermetures: h.fermetures.map((f) => ({ du: iso(f.du), au: iso(f.au), services: f.services ?? null })),
  };
}
export type ConfigReservation = ReturnType<typeof configReservation>;
