import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In dev, /api and /healthz are proxied to the FastAPI backend on :8000.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8000",
      "/healthz": "http://localhost:8000",
    },
  },
});
