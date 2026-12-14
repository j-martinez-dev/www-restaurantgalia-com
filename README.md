# Restaurant Galia — www.restaurantgalia.com

Web estática (Astro + Tailwind) en francés, español e inglés.

- Contenido editable: `src/content/` (YAML) y `src/assets/` (fotos).
- Guía completa para editar (personas y agentes): [CLAUDE.md](CLAUDE.md).

```bash
npm install
npm run dev     # http://localhost:4321
npm run build   # valida el contenido y genera dist/
```

Publicación automática en GitHub Pages al hacer push a `master` (`.github/workflows/deploy.yml`).
