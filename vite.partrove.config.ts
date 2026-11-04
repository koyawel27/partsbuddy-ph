import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

const nitroPreset = process.env.NITRO_PRESET?.replaceAll("_", "-");
const cloudflareBuild = nitroPreset === "cloudflare-module";
const vercelBuild = nitroPreset === "vercel";
const outputDir = vercelBuild
  ? ".output-partrove-vercel.local"
  : cloudflareBuild
    ? ".output-partrove-cloudflare.local"
    : ".output-partrove.local";

// Owner-controlled React/TanStack/Nitro configuration shared by all commands.
export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
    }),
    ...(command === "build"
      ? [
          nitro({
            defaultPreset: "node-server",
            compatibilityDate: "2026-10-30",
            cloudflare: {
              nodeCompat: true,
              deployConfig: true,
              wrangler: { name: "app", workers_dev: true, preview_urls: false },
            },
            ...(vercelBuild
              ? {
                  vercel: {
                    functions: { runtime: "nodejs24.x" },
                    config: {
                      version: 3 as const,
                      overrides: { "offline.html": { path: "offline" } },
                    },
                  },
                }
              : {}),
            routeRules: {
              "/offline": { proxy: "/offline.html", headers: { "cache-control": "no-cache" } },
              "/offline.html": { headers: { "cache-control": "no-cache" } },
              "/sw.js": { headers: { "cache-control": "no-cache" } },
            },
            output: {
              dir: outputDir,
              serverDir: vercelBuild
                ? `${outputDir}/functions/__server.func`
                : `${outputDir}/server`,
              publicDir: vercelBuild ? `${outputDir}/static` : `${outputDir}/public`,
            },
          }),
        ]
      : []),
    react(),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
  },
  css: { transformer: "lightningcss" },
  build: {
    outDir: vercelBuild
      ? "dist-partrove-vercel.local"
      : cloudflareBuild
        ? "dist-partrove-cloudflare.local"
        : "dist-partrove.local",
  },
  server: {
    host: "localhost",
    port: 3000,
    strictPort: true,
    watch: { ignored: ["**/*.local/**"] },
  },
}));
