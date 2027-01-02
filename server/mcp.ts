// One address for Claude and other apps that speak MCP: four tools that read, two things to listen to (lib/listen.ts), and nothing
// that writes. No model runs here. Each connection belongs to one person, and reads that person's crew and no other (lib/whose.ts).
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { ABOUT } from "./lib/card";
import { originOf } from "./lib/config";
import { WORDS } from "./lib/known";
import type { Here } from "./lib/here";
import { EVENTS, No, type Asker } from "./lib/listen";
import { reader, SCOPE } from "./lib/oauth";
import type { Line } from "./lib/race";
import log from "./tools/sailing_log";
import news from "./tools/sailing_news";
import stats from "./tools/sailing_stats";
import wind from "./tools/sailing_wind";

const SAYS = "A private sailing practice log, shared by one crew. Start with sailing_stats for streaks, races and lessons. Use sailing_log for single days. sailing_wind gives the wind for a town by the sea, and is not for navigation. sailing_news says what's new in the game. If you can listen to events, crew.result comes when somebody in the crew finishes a sail, and game.updated when the game gets something new. If you can't, and somebody asks to be told, check now and then instead: sailing_log and sailing_news both take `after`. Say that you check, and how often. " + WORDS;
const said = (text: string, isError = false) => ({ content: [{ type: "text" as const, text }], ...(isError ? { isError } : {}) });
const say = (id: unknown, body: object, status = 200) => Response.json({ jsonrpc: "2.0", id: id ?? null, ...body }, { status, headers: { "cache-control": "no-store" } });
const refuse = (id: unknown, e: unknown) => { if (e instanceof No) return say(id, { error: { code: e.code, message: e.message, ...(e.data ? { data: e.data } : {}) } }); console.error(e); return say(id, { error: { code: -32603, message: "Internal error" } }); };

/** Who's calling, or the answer that sends them to the sign-in. */
async function whoIs(r: Request, at: string, h: Here): Promise<Response | { me: Asker["me"]; link: string | null }> {
  const is = await reader(h.s, bearer(r), at); if (!is) return stranger(at);
  const wait = h.allow("mcp", is.link ?? is.me.who); return wait ? Response.json({ error: "slow_down" }, { status: 429, headers: { "retry-after": String(wait) } }) : is;
}
export const bearer = (r: Request) => /^Bearer (.+)$/i.exec(r.headers.get("authorization") ?? "")?.[1] ?? null;
export const stranger = (at: string) => Response.json({ error: "unauthorized" }, { status: 401, headers: { "www-authenticate": `Bearer resource_metadata="${at}/.well-known/oauth-protected-resource/mcp", scope="${SCOPE}"` } });
/** Where to sign in, for anyone who asks. */
export const resource = (at: string) => Response.json({ resource: `${at}/mcp`, authorization_servers: [at], scopes_supported: [SCOPE], bearer_methods_supported: ["header"] });
/** From 2026-07-28 on, what the headers say has to be what the message says. */
const mixed = (r: Request, m: any) => (r.headers.get("mcp-protocol-version") ?? "") >= "2026-07-28" && (r.headers.get("mcp-method") !== m.method || (m.method !== "events/list" && r.headers.get("mcp-name") !== m.params?.name));
const MIXED = { error: { code: -32020, message: "The Mcp-Method and Mcp-Name headers must match the message." } }, isAsk = (m: any) => m?.jsonrpc === "2.0" && typeof m.method === "string";
/** A connection without a line in the person's list has none to end, so it can't listen. It gets one when its app renews the sign-in. */
const NEWER = new No(-32024, "Forbidden", { reason: "Listening works once your app has renewed its sign-in, within an hour." });

export async function mcp(r: Request, h: Here): Promise<Response> {
  const at = originOf(r), is = await whoIs(r, at, h); if (is instanceof Response) return is;
  if (r.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } });
  const text = await r.text(); let m: any; try { m = text.length > 100_000 ? undefined : JSON.parse(text); } catch { /* said below */ } if (m === undefined) return say(null, { error: { code: -32700, message: "Parse error" } }, 400);
  if (isAsk(m) && m.method.startsWith("events/")) {
    if (mixed(r, m)) return say(m.id, MIXED, 400); if (m.id === undefined) return new Response(null, { status: 202 });
    try { if (!is.link && m.method !== "events/list") throw NEWER; return say(m.id, { result: { resultType: "complete", ...(await h.ears.events(m.method, m.params ?? {}, is as Asker, at)) } }); } catch (e) { return refuse(m.id, e); }
  }
  // Nothing in the list of tools ever changes while somebody is connected, so there's no line to hold open for that.
  if (isAsk(m) && m.method === "subscriptions/listen") return say(m.id, { error: { code: -32601, message: "Method not found" } }, 404);
  const handler = createMcpHandler(() => {
    // ChatGPT looks for `events` beside the tools, everyone else under the extension's name.
    const server = new McpServer(ABOUT, { instructions: SAYS, capabilities: { tools: { listChanged: false }, events: {} } as object, extensions: [{ id: EVENTS, setup() {} }] });
    for (const t of [stats, log, wind, news]) server.registerTool(t.name, { title: t.title, description: t.description, inputSchema: t.input, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: t.world } },
      async (asked: Record<string, unknown>) => { try { return said(JSON.stringify(await t.run(asked, is.me, h))); } catch (e) { return said((e as Error).message, true); } });
    return server;
  }, { responseMode: "auto", onerror: () => {} });
  return handler.fetch(new Request(r.url, { method: "POST", headers: r.headers, body: text }), { parsedBody: m });
}

/** The door asks for a line to hold (lib/hold.ts): the same checks, and then the line instead of an answer. */
export async function line(r: Request, h: Here): Promise<Response> {
  const at = originOf(r), is = await whoIs(r, at, h); if (is instanceof Response) return is;
  let m: any; try { m = JSON.parse(decodeURIComponent(r.headers.get("ask") ?? "")); } catch { return say(null, { error: { code: -32700, message: "Parse error" } }, 400); }
  if (!isAsk(m) || !(typeof m.id === "number" || (typeof m.id === "string" && m.id.length <= 100))) return say(null, { error: { code: -32600, message: "Invalid request" } }, 400);
  if (mixed(r, m) || m.method !== "events/stream") return say(m.id, MIXED, 400);
  const { 0: door, 1: here } = new WebSocketPair();
  try { if (!is.link) throw NEWER; await h.ears.listen(here as unknown as Line, m.id, m.params ?? {}, is as Asker); } catch (e) { return refuse(m.id, e); }
  return new Response(null, { status: 101, webSocket: door } as ResponseInit);
}
