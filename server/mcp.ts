// One address for Claude: three tools that read, and nothing else. No model runs here. Each connection belongs to one person,
// and the tools read that person's crew and no other (lib/whose.ts).
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { originOf } from "./lib/config";
import { ready } from "./lib/crew";
import { WORDS } from "./lib/known";
import { caller, limiter } from "./lib/limit";
import { reader, SCOPE } from "./lib/oauth";
import { store } from "./lib/store";
import log from "./tools/sailing_log";
import stats from "./tools/sailing_stats";
import wind from "./tools/sailing_wind";

const SAYS = "A private sailing practice log, shared by one crew. Start with sailing_stats for streaks, races and lessons. Use sailing_log for single days. sailing_wind gives the wind for a town by the sea, and is not for navigation. " + WORDS;
const allow = limiter(), said = (text: string, isError = false) => ({ content: [{ type: "text" as const, text }], ...(isError ? { isError } : {}) });

/** The answer, or null when the address isn't Claude's. */
export async function mcp(r: Request): Promise<Response | null> {
  const path = new URL(r.url).pathname, at = originOf(r);
  if (r.method === "GET" && /^\/\.well-known\/oauth-protected-resource(\/mcp)?$/.test(path)) return Response.json({ resource: `${at}/mcp`, authorization_servers: [at], scopes_supported: [SCOPE], bearer_methods_supported: ["header"] });
  if (path !== "/mcp") return null;
  const wait = allow("mcp", caller(r)); if (wait) return Response.json({ error: "slow_down" }, { status: 429, headers: { "retry-after": String(wait) } });
  const s = store(); await ready(s);
  const me = await reader(s, /^Bearer (.+)$/i.exec(r.headers.get("authorization") ?? "")?.[1] ?? null, at);
  if (!me) return Response.json({ error: "unauthorized" }, { status: 401, headers: { "www-authenticate": `Bearer resource_metadata="${at}/.well-known/oauth-protected-resource/mcp", scope="${SCOPE}"` } });
  if (r.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } });   // it never starts talking by itself
  const server = new McpServer({ name: "daily-sail", version: "1.0.0" }, { instructions: SAYS });
  for (const t of [stats, log, wind]) server.registerTool(t.name, { title: t.title, description: t.description, inputSchema: t.input, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: t.world } },
    async (asked: Record<string, unknown>) => { try { return said(JSON.stringify(await t.run(asked, me))); } catch (e) { return said((e as Error).message, true); } });
  const line = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(line); return line.handleRequest(r);
}
