// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";

export const SITE = "https://www.solref.fun";

export default defineConfig({
  site: SITE,
  // Public URLs have no trailing slash (/docs/pda). Emit docs/pda.html and let
  // Vercel's cleanUrls serve it at /docs/pda.
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [
    react(),
    sitemap({ filter: (page) => !page.endsWith("/404") }),
  ],
  vite: {
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        // Existing components import react-router-dom; under Astro each page is
        // a real document, so a tiny shim renders links as plain anchors.
        "react-router-dom": fileURLToPath(new URL("./src/compat/router.tsx", import.meta.url)),
      },
    },
  },
});
