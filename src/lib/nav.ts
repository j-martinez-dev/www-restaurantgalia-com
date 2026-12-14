import type { UIKey } from '../i18n';
/** Menú principal (rutas sin prefijo de idioma). Para añadir una página: crea src/pages/[...lang]/<ruta>.astro y añádela aquí. */
export const NAV: { path: string; key: UIKey }[] = [
  { path: '/', key: 'nav.home' },
  { path: '/galia', key: 'nav.galia' },
  { path: '/chef', key: 'nav.chef' },
  { path: '/cheques-cadeaux', key: 'nav.gift' },
  { path: '/gallery', key: 'nav.gallery' },
];
export const RESERVER = { path: '/reservation', key: 'nav.reserve' as UIKey };
