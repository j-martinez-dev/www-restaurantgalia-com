import type { ConfigReservation } from '../lib/data';
import { ajaxForm } from './form';

/**
 * Formularios de reserva. No edites aquí días ni horas: todo sale de
 * src/content/horaires.yaml y src/content/restaurant.yaml (vía data-config).
 */
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function servicesOuverts(cfg: ConfigReservation, d: Date) {
  const day = iso(d);
  let open = cfg.semaine[d.getDay()];
  for (const f of cfg.fermetures) {
    if (day < f.du || day > f.au) continue;
    open = f.services ? open.filter((s) => !f.services!.includes(s)) : [];
  }
  return open;
}

/** Próximos `n` días con algún servicio abierto (y alguna hora aún reservable si es hoy). */
function prochainsJours(cfg: ConfigReservation, n: number, filtreHeures: boolean) {
  const out: Date[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  for (let i = 0; out.length < n && i < 120; i++, d.setDate(d.getDate() + 1)) {
    const open = servicesOuverts(cfg, d);
    if (!open.length) continue;
    if (filtreHeures && !open.some((s) => heuresDisponibles(cfg, d, s).length)) continue;
    out.push(new Date(d));
  }
  return out;
}

function heuresDisponibles(cfg: ConfigReservation, d: Date, service: string) {
  const now = new Date();
  return (cfg.services[service]?.creneaux ?? []).filter((h) => {
    const t = new Date(d);
    const [hh, mm] = h.split(':').map(Number);
    t.setHours(hh, mm, 0, 0);
    return t > now;
  });
}

function pill(name: string, value: string, text: string, required = true) {
  const label = document.createElement('label');
  label.className =
    'cursor-pointer border border-filet px-4 py-3 text-center text-sm transition hover:border-encre has-[:checked]:border-encre has-[:checked]:bg-encre has-[:checked]:text-ivoire has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-laiton';
  const input = document.createElement('input');
  Object.assign(input, { type: 'radio', name, value, required, className: 'sr-only' });
  label.append(input, text);
  return label;
}

function dateLabel(cfg: ConfigReservation, d: Date) {
  const s = new Intl.DateTimeFormat(cfg.locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// --- Reserva normal
const normal = document.querySelector<HTMLFormElement>('#form-reservation');
if (normal) {
  const cfg: ConfigReservation = JSON.parse(normal.dataset.config!);
  const jours = Number(normal.dataset.jours);
  const dates = normal.querySelector<HTMLElement>('[data-dates]')!;
  const heures = normal.querySelector<HTMLElement>('[data-heures]')!;
  const render = () => {
    dates.replaceChildren(...prochainsJours(cfg, jours, true).map((d) => pill('date', iso(d), dateLabel(cfg, d))));
    heures.innerHTML = `<p class="text-sm text-pierre">${heures.dataset.empty}</p>`;
  };
  dates.addEventListener('change', (e) => {
    const d = new Date(`${(e.target as HTMLInputElement).value}T00:00`);
    const groups = servicesOuverts(cfg, d)
      .map((s) => ({ s, hs: heuresDisponibles(cfg, d, s) }))
      .filter((g) => g.hs.length)
      .map(({ s, hs }) => {
        const wrap = document.createElement('div');
        wrap.innerHTML = `<p class="mb-3 font-serif text-lg italic text-pierre">${cfg.services[s].nom}</p>`;
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-3 gap-2 sm:grid-cols-5';
        grid.append(...hs.map((h) => pill('time', h, h)));
        wrap.append(grid);
        return wrap;
      });
    heures.replaceChildren(...(groups.length ? groups : [Object.assign(document.createElement('p'), { className: 'text-sm text-pierre', textContent: heures.dataset.none })]));
  });
  const voucher = normal.querySelector<HTMLElement>('[data-voucher]')!;
  normal.querySelectorAll<HTMLInputElement>('[name=has_voucher]').forEach((r) =>
    r.addEventListener('change', () => {
      const yes = r.checked && r.value === 'yes';
      voucher.hidden = !yes;
      voucher.querySelector('input')!.required = yes;
    }),
  );
  normal.addEventListener('reset-ui', () => {
    render();
    voucher.hidden = true;
  });
  render();
  ajaxForm(normal);
}

// --- Reserva de grupo
const groupe = document.querySelector<HTMLFormElement>('#form-groupe');
if (groupe) {
  const cfg: ConfigReservation = JSON.parse(groupe.dataset.config!);
  const creneaux: { service: string; heure: string; libelle: string }[] = JSON.parse(groupe.dataset.creneaux!);
  const jours = Number(groupe.dataset.jours);
  const dates = groupe.querySelector<HTMLElement>('[data-dates]')!;
  const select = groupe.querySelector<HTMLSelectElement>('[name=time_slot]')!;
  const placeholder = select.options[0].cloneNode(true) as HTMLOptionElement;
  const render = () => {
    dates.replaceChildren(...prochainsJours(cfg, jours, false).map((d) => pill('date', iso(d), dateLabel(cfg, d))));
    select.replaceChildren(placeholder.cloneNode(true));
    select.disabled = true;
  };
  dates.addEventListener('change', (e) => {
    const d = new Date(`${(e.target as HTMLInputElement).value}T00:00`);
    const open = servicesOuverts(cfg, d);
    select.replaceChildren(placeholder.cloneNode(true));
    for (const s of open) {
      const og = document.createElement('optgroup');
      og.label = cfg.services[s]?.nom ?? s;
      og.append(...creneaux.filter((c) => c.service === s).map((c) => new Option(`${c.heure} · ${c.libelle}`, `${c.heure} - ${c.libelle}`)));
      if (og.children.length) select.add(og);
    }
    select.disabled = false;
  });
  groupe.addEventListener('reset-ui', render);
  render();
  ajaxForm(groupe);
}

// --- Selector normal / grupo
const choix = document.querySelectorAll<HTMLButtonElement>('[data-choix]');
choix.forEach((b) =>
  b.addEventListener('click', () => {
    choix.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll<HTMLElement>('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.choix));
    history.replaceState(null, '', `#${b.dataset.choix}`);
  }),
);
const initial = location.hash.slice(1);
document.querySelector<HTMLButtonElement>(`[data-choix="${initial}"]`)?.click();
