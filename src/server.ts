import "./lib/error-capture";
import fs from "node:fs";
import path from "node:path";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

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
  console.error("Failed to dynamically find Lovable project ID in server:", e);
}

const proxyTargetHost = `id-preview--${projectId}.lovable.app`;

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname.startsWith("/__l5e/")) {
        const targetUrl = `https://${proxyTargetHost}${url.pathname}${url.search}`;
        const response = await fetch(targetUrl);
        const headers = new Headers();
        if (response.headers.has("content-type")) {
          headers.set("content-type", response.headers.get("content-type")!);
        }
        if (response.headers.has("cache-control")) {
          headers.set("cache-control", response.headers.get("cache-control")!);
        }
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
