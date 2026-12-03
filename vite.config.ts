import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
  },
  server: {
    port: parseInt(process.env.PORT || "5173", 10),
    host: "0.0.0.0",
    // In development, API calls go to the Express server started with `npm run dev:api`.
    proxy: { "/api": "http://localhost:3000" },
  },
});
