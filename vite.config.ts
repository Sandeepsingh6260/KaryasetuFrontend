import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 3000,   // Changed from 8080 — avoids conflict with Java backend (8081/8082)
    host: true,
    strictPort: true,  // Fail clearly if 3000 is taken (no silent fallback to 8082)
  },
});
