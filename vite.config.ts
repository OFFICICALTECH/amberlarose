// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import fs from "node:fs";
import path from "node:path";

import type { IncomingMessage, ServerResponse } from "node:http";

// Find any .asset.json file in src/assets dynamically
let projectId = "dd08254a-6db6-4415-a8c2-9a101f142542"; // Fallback
try {
  const assetsDir = path.join(process.cwd(), "src/assets");
  const files = fs.readdirSync(assetsDir);
  const assetJsonFile = files.find((f) => f.endsWith(".asset.json"));
  if (assetJsonFile) {
    const content = fs.readFileSync(path.join(assetsDir, assetJsonFile), "utf8");
    const json = JSON.parse(content);
    if (json.project_id) {
      projectId = json.project_id;
    }
  }
} catch (e) {
  console.error("Failed to dynamically find Lovable project ID:", e);
}

const proxyTargetHost = `id-preview--${projectId}.lovable.app`;

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  plugins: [
    {
      name: "lovable-assets-proxy-plugin",
      configureServer(server) {
        const proxyMiddleware = async (
          req: IncomingMessage,
          res: ServerResponse,
          next: (err?: unknown) => void,
        ) => {
          if (req.url && req.url.startsWith("/__l5e/")) {
            try {
              const targetUrl = `https://${proxyTargetHost}${req.url}`;
              const response = await fetch(targetUrl);
              if (!response.ok) {
                res.statusCode = response.status;
                res.end();
                return;
              }
              res.statusCode = response.status;
              res.setHeader(
                "Content-Type",
                response.headers.get("Content-Type") || "application/octet-stream",
              );
              res.setHeader("Cache-Control", "public, max-age=31536000");

              const arrayBuffer = await response.arrayBuffer();
              res.end(Buffer.from(arrayBuffer));
            } catch (error) {
              console.error("Proxy error for", req.url, error);
              res.statusCode = 500;
              res.end();
            }
          } else {
            next();
          }
        };

        // Prepend to the top of Vite's middleware stack to run before other handlers/routers
        server.middlewares.stack.unshift({ route: "", handle: proxyMiddleware });
      },
    },
  ],
});
