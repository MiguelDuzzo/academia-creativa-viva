// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

// En local, las funciones de servidor leen sus claves de process.env (Stripe, Resend,
// service role). Vite solo expone las VITE_*, así que se cargan aquí desde .env.local.
// En Vercel no hay .env.local: las variables vienen del panel y no se pisan.
for (const [clave, valor] of Object.entries(loadEnv("development", process.cwd(), ""))) {
  process.env[clave] ??= valor;
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
