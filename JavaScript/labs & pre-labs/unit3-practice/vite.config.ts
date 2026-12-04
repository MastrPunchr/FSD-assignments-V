import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    // The shop server allows pages from http://localhost:5173 only, so the page must use this port.
    // strictPort stops Vite from moving to 5174 when 5173 is busy.
    port: 5173,
    strictPort: true,
    // Lesson 3, Exercise 2: forward /api requests to the shop server.
    // Add the proxy option here.
  },
});
