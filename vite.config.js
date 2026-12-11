import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  appType: 'spa',
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          charts: ['chart.js'],
          motion: ['gsap'],
          icons: ['lucide']
        }
      }
    }
  },
  server: {
    port: 5173,
    open: false
  }
});
