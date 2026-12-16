import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // GitHub Pages project-site URL: /shopifylinkingsweetapp/
  base: '/shopifylinkingsweetapp/',
  plugins: [react()],
  resolve: {
    // The shared storefront module now lives inside this repository.
    alias: {
      '@shared': fileURLToPath(new URL('./shared', import.meta.url)),
    },
  },
});
