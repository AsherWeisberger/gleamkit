import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "docs",
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 4000,
    target: "esnext",
  },
  preview: { port: 4179, host: "127.0.0.1", strictPort: true },
  server: { port: 5179, host: "127.0.0.1", strictPort: true },
  optimizeDeps: {
    include: ["shiki", "shiki/core", "shiki/engine/javascript"],
  },
});
