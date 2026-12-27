import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // The browser calls /api on this address and Vite forwards it to Express.
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
