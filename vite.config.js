import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  // Forward frontend /api requests to the local Node API during development.
  server: { proxy: { '/api': { target: 'http://localhost:8000', changeOrigin: true } } },
});
