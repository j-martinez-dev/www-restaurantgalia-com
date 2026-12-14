# CLAUDE.md

Guía para agentes (Claude Code u otros) que trabajan en este repositorio.

## Qué es

Web estática del **Restaurant Galia** (123 rue Didot, Paris 14e), en **francés (idioma por defecto), español e inglés**.
Hecha con [Astro](https://astro.build) + Tailwind CSS. Se publica en GitHub Pages (`www.restaurantgalia.com`)
con `.github/workflows/deploy.yml` en cada push a `master`.

## Regla principal: contenido ≠ diseño

- **Todo el contenido editable está en `src/content/`** (archivos YAML) y las fotos en `src/assets/`.
- Para cambiar textos, precios, horarios, fotos o cheques regalo, **edita solo esos archivos**.
  No toques `src/pages/`, `src/components/`, `src/layouts/` ni `src/styles/` salvo que se pida un cambio de diseño o funcionalidad.
- Cada archivo YAML empieza con un comentario que explica sus campos. Léelo antes de editar.
- Los esquemas están en `src/content.config.ts`. `npm run build` valida todo el contenido y
  **falla si algo está mal** (campo que falta, hora con formato incorrecto, imagen que no existe, traducción que falta…).
  Un cambio no está terminado hasta que `npm run build` pasa.

### Textos traducidos

Todo texto visible lleva los tres idiomas:

```yaml
titre:
  fr: Le Chef
  es: El Chef
  en: The Chef
```

Si cambias un idioma, **actualiza los otros dos** (traduce tú mismo si no te dan la traducción) y
dilo en el resumen del cambio. En los textos largos, los párrafos se separan con una línea en blanco.

Los textos fijos de la interfaz (menú, botones, etiquetas de formularios) están en `src/i18n/ui.ts`.

## Mapa del contenido

| Archivo | Qué controla |
| --- | --- |
| `src/content/restaurant.yaml` | Nombre, dirección, teléfono, email, redes sociales, endpoint de formularios, reglas de reservas (máx. personas, días que se proponen, franjas de grupo) |
| `src/content/horaires.yaml` | Horario semanal, horas en que se aceptan reservas y **cierres excepcionales** (vacaciones, festivos). Alimenta el pie de página, la página de reservas y el calendario |
| `src/content/carte.yaml` | Menús y precios de "La carte" (inicio) |
| `src/content/distinctions.yaml` | Premios (inicio) |
| `src/content/cheques-cadeaux.yaml` | Página de cheques regalo: intro, condiciones, cheques a la venta y precios |
| `src/content/galerie.yaml` | Fotos de la galería y su orden |
| `src/content/pages/accueil.yaml` | Textos e imágenes de la página de inicio |
| `src/content/pages/galia.yaml` | Página "Galia" (bloques imagen + texto) |
| `src/content/pages/chef.yaml` | Página "Le Chef" (bloques título + imagen + texto) |

## Recetas

**Cerrar por vacaciones / festivo** → en `horaires.yaml`, añade a `fermetures`:
```yaml
fermetures:
  - du: 2026-08-01
    au: 2026-08-24
    motif: { fr: Congés d'été, es: Vacaciones de verano, en: Summer holidays }
```
Para cerrar solo un servicio, añade `services: [soir]`. El calendario de reservas deja de ofrecer esos días
y se muestra un aviso en el pie de página. Los cierres pasados se pueden borrar.

**Cambiar el horario semanal** → `horaires.yaml` → `semaine` (qué servicios abren cada día) y `services`
(horas de apertura y franja de reservas).

**Cambiar un precio o un menú** → `carte.yaml` (`prix` es un número, sin "€").

**Añadir / quitar un cheque regalo** → `cheques-cadeaux.yaml` → `bons`. Cada uno necesita un `id` único
(minúsculas y guiones) y una imagen en `src/assets/cheques-cadeaux/`.

**Añadir fotos a la galería** → copia la imagen (JPG, idealmente ≤ 2000 px de lado) a `src/assets/galerie/`
y añade una entrada en `galerie.yaml` con `alt` en los tres idiomas.

**Cambiar teléfono, email o dirección** → `restaurant.yaml`.

## Formularios

Las reservas (normal y de grupo) y los pedidos de cheques regalo se envían a Formspree
(`restaurant.yaml` → `formulaires.formspree`), que reenvía cada solicitud por email al restaurante.
El envío está aislado en `src/scripts/form.ts`; la lógica de fechas y horas en `src/scripts/reservation.ts`
(lee `horaires.yaml`, no hay fechas escritas en el código).

## Comandos

```bash
npm install        # Node 22+
npm run dev        # servidor local en http://localhost:4321
npm run build      # valida contenido + tipos y genera dist/
npm run preview    # sirve dist/
npm run build:preview  # versión de pruebas para https://j-martinez-dev.github.io/galia-paris-gem/
```

La versión de pruebas se publica subiendo el contenido de `dist/` a la rama `gh-pages` del repo
`j-martinez-dev/galia-paris-gem` (GitHub Pages sirve esa rama). Esa build no lleva `CNAME` y tiene
`noindex`, para no interferir con el dominio oficial.

No hay tests; la validación es `npm run build` (incluye `astro check`).

## Estructura técnica

- `src/pages/[...lang]/*.astro`: cada página se genera en `/` (fr), `/es/` y `/en/`. URLs `.html`
  (`build.format: 'file'`) para conservar las de la web anterior (`/galia.html`, `/reservation.html`, `/gallery.html`).
- `src/i18n/`: idiomas, textos de interfaz y helpers (`url()`, `useT()`, `tr()`).
- `src/lib/data.ts`: lectura del contenido y utilidades (precios, horas, configuración de reservas).
- `src/components/`, `src/layouts/Base.astro`: cabecera, pie, SEO (hreflang, Open Graph, JSON-LD `Restaurant`
  generado desde `restaurant.yaml` + `horaires.yaml`).
- `src/styles/global.css`: paleta y tipografías (Cormorant Garamond + Inter).
- `public/CNAME`: dominio de GitHub Pages. No borrar.

## Flujo de trabajo recomendado para agentes

1. Crea una rama, edita solo lo necesario en `src/content/` (y `src/assets/` si hay fotos).
2. Ejecuta `npm run build` y corrige hasta que pase.
3. Abre un pull request describiendo el cambio en lenguaje sencillo. La GitHub Action vuelve a validar.
4. Al hacer merge a `master`, la web se publica sola en unos minutos.
