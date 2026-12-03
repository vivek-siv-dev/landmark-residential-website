import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, requests to /api and /media are forwarded to Django.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/media': 'http://127.0.0.1:8000',
    },
  },
});
