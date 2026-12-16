import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages project-site URL: /shopifylinkingsweetapp/
  base: '/shopifylinkingsweetapp/',
  plugins: [react()],
});
