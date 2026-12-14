// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.restaurantgalia.com',
  // Genera /galia.html, /reservation.html... igual que la web anterior,
  // para no romper enlaces ni posicionamiento.
  build: { format: 'file' },
  trailingSlash: 'never',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
