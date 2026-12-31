// Just enough of OAuth 2.1 for Claude to connect to /mcp: it registers itself, one of the two types
// their code on a page of ours, and Claude gets a token that can only read the log.
import { createHash } from "node:crypto";
import { spendIn, spendOnce, type Store } from "./store";
import { claimsFor, forOther, open, personOf, readCode, useCode, sign, type Claims } from "./crew";
import { claudeFile, type Me } from "./crews";

export const SCOPE = "log:read";
const HOSTED = new Set(["https://claude.ai/api/mcp/auth_callback", "https://claude.com/api/mcp/auth_callback"]);
/** Claude's own address, or Claude Code on the same computer, on any port. Nothing else gets a code. */
export function allowedRedirect(uri: unknown): uri is string {
  if (typeof uri !== "string" || uri.length > 300) return false;
  if (HOSTED.has(uri)) return true;
  try { const u = new URL(uri); return u.protocol === "http:" && ["localhost", "127.0.0.1"].includes(u.hostname) && u.pathname === "/callback" && !u.search && !u.hash && !u.username; } catch { return false; }
}
const sameRedirect = (a: string, b: string) => { if (a === b) return true; const x = new URL(a), y = new URL(b); return x.protocol === "http:" && y.protocol === "http:" && x.hostname === y.hostname && x.pathname === y.pathname; };

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => Response.json(body, { status, headers: { "cache-control": "no-store", ...extra } });
const fail = (error: string, text: string, status = 400) => json({ error, error_description: text }, status);

export const metadata = (origin: string) => json({
  issuer: origin, authorization_endpoint: `${origin}/oauth/authorize`, token_endpoint: `${origin}/oauth/token`, registration_endpoint: `${origin}/oauth/register`,
  response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], code_challenge_methods_supported: ["S256"],
  token_endpoint_auth_methods_supported: ["none"], scopes_supported: [SCOPE, "offline_access"],
}, 200, { "access-control-allow-origin": "*" });

/** The client's id is its own signed registration, so there is nothing to store. */
export async function register(request: Request) {
  const body = await request.json().catch(() => null) as { redirect_uris?: unknown; client_name?: unknown } | null, uris = body?.redirect_uris;
  if (!Array.isArray(uris) || !uris.length || uris.length > 5 || !uris.every(allowedRedirect)) return fail("invalid_redirect_uri", "Only Claude can connect here.");
  const name = String(body?.client_name ?? "Claude").replace(/[^\w .-]/g, "").slice(0, 40) || "Claude";
  return json({ client_id: sign("client", { uris, name }, 5 * 365 * 86400), client_name: name, redirect_uris: uris, grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" }, 201);
}

interface Ask { client: Claims & { uris: string[]; name: string }; redirect: string; state: string; challenge: string; raw: URLSearchParams }
function readAsk(q: URLSearchParams, origin: string): Ask | string {
  const client = open("client", q.get("client_id")) as Ask["client"] | null, redirect = q.get("redirect_uri") ?? "";
  if (!client) return "This link is from a connection that no longer works. Add the connector in Claude again.";
  if (!allowedRedirect(redirect) || !client.uris.some((u) => sameRedirect(u, redirect))) return "This link doesn’t lead back to Claude, so it was stopped.";
  if (q.get("response_type") !== "code" || q.get("code_challenge_method") !== "S256" || !/^[\w-]{43}$/.test(q.get("code_challenge") ?? "")) return "Claude’s request was incomplete. Try connecting again.";
  if (q.has("resource") && q.get("resource")!.replace(/\/$/, "") !== `${origin}/mcp`) return "This link was made for another app.";
  return { client, redirect, state: (q.get("state") ?? "").slice(0, 1000), challenge: q.get("code_challenge")!, raw: q };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function page(title: string, inside: string, status: number, goes?: string) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
:root{color-scheme:light dark}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;box-sizing:border-box;font:17px/1.5 system-ui,sans-serif;background:light-dark(#d9ebf2,#0e2231);color:light-dark(#17283a,#e3edf3)}
main{max-width:380px;display:grid;gap:14px}img{border-radius:23%}h1{font-size:28px;line-height:1.1;margin:0;text-wrap:balance}p{margin:0;text-wrap:pretty}label{font-weight:600}
input{font:600 20px/1 ui-monospace,monospace;letter-spacing:.06em;width:100%;box-sizing:border-box;padding:13px;border-radius:10px;border:1.5px solid light-dark(#5b7f93,#6f93a8);background:light-dark(#fffdf6,#142c3d);color:inherit;text-transform:uppercase}
button{font:600 17px/1 system-ui;min-height:48px;border:0;border-radius:10px;background:light-dark(#17283a,#e3edf3);color:light-dark(#fff,#0e2231)}.bad{font-weight:600;color:light-dark(#9c2464,#ef8abb)}</style>
<main><img src="/icon-192.png" width="64" height="64" alt="">${inside}</main></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "no-referrer",
    "content-security-policy": `default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'${goes ? " " + goes : ""}` } });
}
const askPage = (a: Ask, bad = false) => page("Connect Claude to Daily sail", `<h1>Let Claude read your sailing log?</h1>
<p>${esc(a.client.name)} at <strong>${esc(new URL(a.redirect).host)}</strong> will be able to read your crew’s scores, lessons and streak. It can’t change them.</p>
<form method="post" action="/oauth/authorize" style="display:grid;gap:12px">${[...a.raw].map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join("")}
<p>On a phone where you’re signed in, open Daily sail, tap your name on the first screen, and then <strong>Connect Claude</strong>.</p>
<label for="code">Code</label><input id="code" name="crew_code" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="40">
${bad ? `<p class="bad" role="alert">That code isn’t right, or it ran out. Make a new one and try again.</p>` : ""}<button>Connect</button></form>`, bad ? 401 : 200, new URL(a.redirect).origin);

export async function authorize(request: Request, origin: string, s: Store) {
  const posted = request.method === "POST";
  if (posted && request.headers.get("origin") && request.headers.get("origin") !== origin) return page("Stopped", "<h1>That didn’t come from this page</h1>", 403);
  const q = new URLSearchParams(posted ? await request.text() : new URL(request.url).search), code = q.get("crew_code");
  q.delete("crew_code");
  const a = readAsk(q, origin);
  if (typeof a === "string") return page("Can’t connect", `<h1>Can’t connect</h1><p>${a}</p>`, 400);
  if (!posted) return askPage(a);
  // An invite is for a person, not for Claude, so it isn’t used up here.
  const is = await readCode(s, code), used = is?.who && !forOther(is, "claude") ? await useCode(s, code) : null, person: Me | null = used?.who ? { crew: used.crew, who: used.who } : null;
  if (!person) { await new Promise((r) => setTimeout(r, 400)); return askPage(a, true); }
  const to = new URL(a.redirect);
  to.searchParams.set("code", sign("code", { ...(await claimsFor(s, person)), redirect: a.redirect, challenge: a.challenge, client: a.client.jti }, 90));
  if (a.state) to.searchParams.set("state", a.state);
  to.searchParams.set("iss", origin);
  return new Response(null, { status: 303, headers: { location: to.href, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}

const grant = (is: Awaited<ReturnType<typeof claimsFor>>, client: string, origin: string) => json({
  access_token: sign("access", { ...is, aud: `${origin}/mcp` }, 3600), token_type: "Bearer", expires_in: 3600, scope: SCOPE,
  refresh_token: sign("refresh", { ...is, client, aud: `${origin}/mcp` }, 60 * 86400),
});
export async function token(request: Request, origin: string, s: Store) {
  const q = new URLSearchParams(await request.text()), client = open("client", q.get("client_id"));
  if (!client) return fail("invalid_client", "Unknown client.", 401);
  if (q.get("grant_type") === "authorization_code") {
    const c = open("code", q.get("code")), person = await personOf(s, c), verifier = q.get("code_verifier") ?? "";
    const good = person && c && c.client === client.jti && c.redirect === q.get("redirect_uri") && /^[\w.~-]{43,128}$/.test(verifier) && createHash("sha256").update(verifier).digest("base64url") === c.challenge;
    if (!good || !(await spendOnce(s, c.jti, c.exp))) return fail("invalid_grant", "The code is wrong, old or already used.");
    return grant(await claimsFor(s, person!), client.jti, origin);
  }
  if (q.get("grant_type") === "refresh_token") {
    const c = open("refresh", q.get("refresh_token")), person = await personOf(s, c);
    if (!person || !c || c.client !== client.jti || c.aud !== `${origin}/mcp` || !(await spendIn(s, claudeFile(person.crew), c.jti, c.exp))) return fail("invalid_grant", "Connect again in Claude.");
    return grant(await claimsFor(s, person!), client.jti, origin);
  }
  return fail("unsupported_grant_type", "Only codes and refresh tokens work here.");
}
/** The person behind a bearer token on /mcp. */
export const reader = async (s: Store, bearer: string | null | undefined, origin: string): Promise<Me | null> => { const c = open("access", bearer); return c?.aud === `${origin}/mcp` ? personOf(s, c) : null; };
