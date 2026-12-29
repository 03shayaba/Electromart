import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
    open: false,
  },
  preview: {
    port: 5174,
    host: '0.0.0.0',
    allowedHosts: ['electromart-1-exh7.onrender.com', '.onrender.com'],
  },
});
