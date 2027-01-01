// How an agent finds us before it connects: a card that says what this server is and where (SEP-2127, MCP Server Cards), and at the domain's
// front door a catalog that leads to the card. Both are the same for everybody, and hold nothing about anyone.
import { createHash } from "node:crypto";
import { LATEST_PROTOCOL_VERSION, SUPPORTED_PROTOCOL_VERSIONS } from "@modelcontextprotocol/server";

export const ABOUT = { name: "daily-sail", version: "2.1.0", title: "Daily sail" };
const SAYS = "Your crew's sailing practice from Daily sail: streaks, races, lessons and the wind. It only reads.", CARD = "application/mcp-server-card+json";
/** The newest one has no session and no handshake, and the SDK lists it apart. */
export const VERSIONS = [...new Set(["2026-07-28", LATEST_PROTOCOL_VERSION, ...SUPPORTED_PROTOCOL_VERSIONS])].filter((v) => v >= "2025-03-26");
export const cardOf = (at: string) => ({
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json", name: "app.dailysail/daily-sail", version: ABOUT.version, title: ABOUT.title, description: SAYS, websiteUrl: at,
  icons: [{ src: `${at}/icon-192.png`, mimeType: "image/png", sizes: ["192x192"] }], remotes: [{ type: "streamable-http", url: `${at}/mcp`, supportedProtocolVersions: VERSIONS }],
});
export const catalogOf = (at: string) => ({ specVersion: "1.0", entries: [{ identifier: `urn:air:${new URL(at).hostname}:mcp:daily-sail`, displayName: ABOUT.title, type: CARD, url: `${at}/mcp/server-card` }] });
/** A file that any page may read and keep for an hour, and ask about again without getting it twice. */
function file(r: Request, type: string, what: object) {
  const text = JSON.stringify(what), tag = `"${createHash("sha256").update(text).digest("base64url").slice(0, 22)}"`, headers = { "content-type": type, etag: tag, "cache-control": "public, max-age=3600", "access-control-allow-origin": "*", "access-control-allow-methods": "GET", "access-control-allow-headers": "Content-Type, If-None-Match", "access-control-expose-headers": "ETag" };
  return (r.headers.get("if-none-match") ?? "").split(",").some((t) => t.trim().replace(/^W\//, "") === tag) ? new Response(null, { status: 304, headers }) : new Response(text, { headers });
}
export const card = (r: Request, at: string) => file(r, CARD, cardOf(at)), catalog = (r: Request, at: string) => file(r, "application/ai-catalog+json", catalogOf(at));
/** What an app that runs in a browser may call from its own page. It brings a token and never our cookie, so it gets no further than any other app. */
export const OPEN = /^\/(mcp|mcp\/server-card|oauth\/(register|token)|\.well-known\/[\w./-]+)$/;
export const forPages = (r: Response) => { if (r.status === 101) return r; const is = new Response(r.body, r); is.headers.set("access-control-allow-origin", "*"); if (!r.headers.has("access-control-expose-headers")) is.headers.set("access-control-expose-headers", "WWW-Authenticate, Retry-After, ETag"); return is; };
export const mayAsk = () => new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "Authorization, Content-Type, Accept, If-None-Match, Last-Event-ID, Mcp-Protocol-Version, Mcp-Session-Id, Mcp-Method, Mcp-Name", "access-control-max-age": "86400" } });
