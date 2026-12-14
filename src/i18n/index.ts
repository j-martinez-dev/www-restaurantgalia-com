import { DEFAULT_LANG, LANGS, UI, LOCALES, type Lang, type UIKey } from './ui';
export * from './ui';

/** Rutas estáticas para páginas multilingües: fr en la raíz, es y en con prefijo. */
export const langPaths = () => LANGS.map((lang) => ({ params: { lang: lang === DEFAULT_LANG ? undefined : lang }, props: { lang } }));

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

/** Prefijo de la web si no se publica en la raíz del dominio (p. ej. '/galia-paris-gem'). */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** URL de una página en un idioma: url('es', '/chef') → '/es/chef'. */
export function url(lang: Lang, path = '/') {
  const clean = path === '/' ? '' : path;
  return BASE + (lang === DEFAULT_LANG ? clean || '/' : `/${lang}${clean}`);
}

/** Ruta sin base ni prefijo de idioma: '/es/chef' → '/chef'. */
export function stripLang(pathname: string) {
  const sinBase = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname;
  const p = sinBase.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/$/, '') || '/';
  const m = p.match(/^\/(es|en)(\/.*)?$/);
  return m ? m[2] || '/' : p;
}

/** Traductor de textos de interfaz, con sustitución de {variables}. */
export const useT = (lang: Lang) => (key: UIKey, vars: Record<string, string | number> = {}) =>
  UI[lang][key].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));

/** Elige el idioma de un texto de contenido { fr, es, en }. */
export const tr = <T>(lang: Lang, v: Record<Lang, T>) => v[lang];

export const locale = (lang: Lang) => LOCALES[lang];
