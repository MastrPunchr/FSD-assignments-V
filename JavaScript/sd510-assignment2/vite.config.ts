import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    // The page must run on http://localhost:5173. strictPort stops Vite from moving to 5174 when 5173 is busy.
    port: 5173,
    strictPort: true,
    // Part 5: forward the app's /api and /app requests to the Campus Events server on http://localhost:4000.
    // Add the proxy option here.
  },
  build: {
    rollupOptions: {
      input: ['index.html', 'organizer.html'],
    },
  },
});
