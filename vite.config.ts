import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: './app.html',
        legacy: './index.html',
        portal: './portal.html',
        admin: './admin.html'
      }
    }
  },
  server: {
    port: 3000,
    open: false
  }
});
