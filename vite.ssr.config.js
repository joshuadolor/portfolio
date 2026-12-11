import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * SSR bundle used only by scripts/prerender.mjs. No chunking here — this
 * output runs at build time in Node, never ships to the browser.
 */
export default defineConfig({
  plugins: [react()],
  // gsap ships ESM files with no "type": "module", so Node cannot resolve its
  // named exports when the package is externalized (Node 20 has no syntax
  // auto-detection for .js). Bundling it keeps the prerender step portable
  // across the Node versions CI uses.
  ssr: {
    noExternal: ["gsap"],
  },
  build: {
    ssr: "src/entry-server.jsx",
    outDir: ".ssr",
    emptyOutDir: true,
    minify: false,
  },
});
