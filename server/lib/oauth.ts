// Just enough of OAuth 2.1 for Claude, and other apps that speak MCP, to connect to /mcp: the app registers itself, somebody in a crew
// says yes on a page of ours, and the app gets a token that can only read. Each yes becomes a connection the person can end (links.ts).
import { createHash, randomBytes } from "node:crypto";
import { spendIn, spendOnce, type Store } from "./store";
import { claimsFor, crewIn, forOther, open, personOf, phonePerson, readCode, useCode, sign, type Claims } from "./crew";
import { isPreview } from "./config";
import { claudeFile, type Me } from "./crews";
import { linked, newLink, usedToday } from "./links";
import { useKey } from "./passkey";

export const SCOPE = "log:read";
const HOSTED: Record<string, string> = { "https://claude.ai/api/mcp/auth_callback": "Claude", "https://claude.com/api/mcp/auth_callback": "Claude", "https://chatgpt.com/connector_platform_oauth_redirect": "ChatGPT" };
/** Where an answer may go: Claude's own addresses, ChatGPT's, or an app on the same computer, on any port. Nothing else gets one. */
export function allowedRedirect(uri: unknown): uri is string {
  if (typeof uri !== "string" || uri.length > 300) return false;
  if (Object.hasOwn(HOSTED, uri) || /^https:\/\/chatgpt\.com\/connector\/oauth\/[\w-]{1,100}$/.test(uri)) return true;
  try { const u = new URL(uri); return u.protocol === "http:" && ["localhost", "127.0.0.1"].includes(u.hostname) && /^\/[\w/-]{1,60}$/.test(u.pathname) && !u.search && !u.hash && !u.username; } catch { return false; }
}
/** On a preview, our own test page may connect too (bench/listen.html). The app has no such page. */
const testPage = (uri: unknown, origin: string) => isPreview() && uri === `${origin}/listen`;
/** Who's asking. An app says its own name, so that one counts only where the answer stays on this computer, and then the page says that too. */
const nameFor = (redirect: string, own: string) => HOSTED[redirect] ?? (redirect.startsWith("https://chatgpt.com/") ? "ChatGPT" : own);
const hostFor = (redirect: string) => { const u = new URL(redirect); return u.protocol === "http:" ? "a computer" : u.host; };
const sameRedirect = (a: string, b: string) => { if (a === b) return true; const x = new URL(a), y = new URL(b); return x.protocol === "http:" && y.protocol === "http:" && x.hostname === y.hostname && x.pathname === y.pathname; };

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => Response.json(body, { status, headers: { "cache-control": "no-store", ...extra } });
const fail = (error: string, text: string, status = 400) => json({ error, error_description: text }, status);

export const metadata = (origin: string) => json({
  issuer: origin, authorization_endpoint: `${origin}/oauth/authorize`, token_endpoint: `${origin}/oauth/token`, registration_endpoint: `${origin}/oauth/register`,
  response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], code_challenge_methods_supported: ["S256"],
  token_endpoint_auth_methods_supported: ["none"], scopes_supported: [SCOPE, "offline_access"], authorization_response_iss_parameter_supported: true,
}, 200, { "access-control-allow-origin": "*" });

/** The client's id is its own signed registration, so there is nothing to store. */
export async function register(request: Request, origin = "") {
  const body = await request.json().catch(() => null) as { redirect_uris?: unknown; client_name?: unknown } | null, uris = body?.redirect_uris;
  if (!Array.isArray(uris) || !uris.length || uris.length > 5 || !uris.every((u) => allowedRedirect(u) || testPage(u, origin))) return fail("invalid_redirect_uri", "Only Claude, ChatGPT or an app on the same computer can connect here.");
  const name = String(body?.client_name ?? "Claude").replace(/[^\w .-]/g, "").slice(0, 40) || "Claude";
  return json({ client_id: sign("client", { uris, name }, 5 * 365 * 86400), client_name: name, redirect_uris: uris, grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" }, 201);
}

interface Ask { client: Claims & { uris: string[]; name: string }; redirect: string; state: string; challenge: string; raw: URLSearchParams }
function readAsk(q: URLSearchParams, origin: string): Ask | string {
  const client = open("client", q.get("client_id")) as Ask["client"] | null, redirect = q.get("redirect_uri") ?? "";
  if (!client) return "This link is from a connection that no longer works. Remove Daily sail in your app and add it again.";
  if (!(allowedRedirect(redirect) || testPage(redirect, origin)) || !client.uris.some((u) => sameRedirect(u, redirect))) return "This link doesn’t lead back to an app we know, so it was stopped.";
  if (q.get("response_type") !== "code" || q.get("code_challenge_method") !== "S256" || !/^[\w-]{43}$/.test(q.get("code_challenge") ?? "")) return "The app’s request was incomplete. Try connecting again.";
  if (q.has("resource") && q.get("resource")!.replace(/\/$/, "") !== `${origin}/mcp`) return "This link was made for another app.";
  return { client, redirect, state: (q.get("state") ?? "").slice(0, 1000), challenge: q.get("code_challenge")!, raw: q };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function page(title: string, inside: string, status: number, goes?: string, script?: string) {
  const nonce = randomBytes(16).toString("base64url"), html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
:root{color-scheme:light dark}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;box-sizing:border-box;font:17px/1.5 system-ui,sans-serif;background:light-dark(#d9ebf2,#0e2231);color:light-dark(#17283a,#e3edf3)}
main{width:100%;max-width:400px;display:grid;gap:14px}main>img{border-radius:23%}h1{font-size:28px;line-height:1.1;margin:0;text-wrap:balance;overflow-wrap:anywhere}p{margin:0;text-wrap:pretty;overflow-wrap:anywhere}label{font-weight:600}form,section{display:grid;gap:12px}[hidden]{display:none!important}ul{margin:0;padding-inline-start:1.2em;display:grid;gap:4px}
input{font:600 20px/1 ui-monospace,monospace;letter-spacing:.06em;width:100%;box-sizing:border-box;padding:13px;border-radius:10px;border:1.5px solid light-dark(#5b7f93,#6f93a8);background:light-dark(#fffdf6,#142c3d);color:inherit;text-transform:uppercase}
button{font:600 17px/1.2 system-ui;min-height:48px;padding:8px 14px;border:1.5px solid light-dark(#17283a,#e3edf3);border-radius:10px;background:none;color:inherit}button.main{background:light-dark(#17283a,#e3edf3);color:light-dark(#fff,#0e2231)}button.link{border-color:transparent;text-decoration:underline;text-underline-offset:3px}button:disabled{opacity:.6}summary{min-height:44px;display:flex;align-items:center;font-weight:600;cursor:pointer}a{color:inherit}.bad{font-weight:600;color:light-dark(#9c2464,#ef8abb)}</style>
<main><img src="/icon-192.png" width="64" height="64" alt="">${inside}</main>${script ? `<script nonce="${nonce}">${script}</script>` : ""}</html>`;
  // same-origin and not no-referrer: with that one a browser says "null" where this page's own address should stand, and then our own form is turned away.
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "same-origin",
    "content-security-policy": `default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; ${script ? `script-src 'nonce-${nonce}'; ` : ""}base-uri 'none'; frame-ancestors 'none'; form-action 'self'${goes ? " " + goes : ""}` } });
}
/** Three ways to say yes, on one page: as whoever is signed in here, with a passkey, or with a code from a phone that's signed in. The
 *  sign-in's cookie doesn't come along from another site, so the page asks who's here once it's open (/api/me). Without a script only the code is there. */
const SCRIPT = `const $=(id)=>document.getElementById(id),b64=(v)=>btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
const canKey=!!window.PublicKeyCredential&&!!navigator.credentials?.get,post=(p,b)=>fetch(p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then((r)=>r.ok?r.json():Promise.reject(new Error('no')));
let q=null;const ask=()=>{q=canKey?{at:Date.now(),is:post('/api/passkey',{do:'ask'})}:null;q?.is.catch(()=>{})},ways=(why)=>{$('look').hidden=true;$('here').hidden=true;$('ways').hidden=false;$('why').textContent=why;$('withKey').hidden=!canKey;$('byCode').open=!canKey||!!$('codeNo');if(canKey)ask()};
$('look').hidden=false;$('ways').hidden=true;
fetch('/api/me',{cache:'no-store',signal:AbortSignal.timeout?.(15000)}).then((r)=>r.ok?r.json():Promise.reject()).then((me)=>{
if(!me.who||$('codeNo'))return ways(me.who?'':'You’re not signed in to a crew in this browser. Say who you are:');
const others=Object.entries(me.names).filter(([id])=>id!==me.who).map(([,n])=>n);$('look').hidden=true;$('here').hidden=false;
$('as').textContent='You’re signed in here as '+me.names[me.who]+(others.length?', in a crew with '+(others.length>1?others.slice(0,-1).join(', ')+' and ':'')+others.at(-1):'')+'.';
}).catch(()=>ways('We couldn’t look up who’s signed in here. You can still say who you are:'));
$('other').onclick=()=>ways('Say who you are:');
$('withKey').onclick=async()=>{const b=$('withKey');b.disabled=true;$('keyNo').textContent='';try{if(!q||Date.now()-q.at>24e4)ask();const{challenge}=await q.is;q=null;
const got=await navigator.credentials.get({publicKey:{challenge:new TextEncoder().encode(challenge),rpId:location.hostname,userVerification:'required',timeout:12e4}}),r=got.response;
$('passkey').value=JSON.stringify({id:b64(got.rawId),user:r.userHandle?b64(r.userHandle):'',auth:b64(r.authenticatorData),client:b64(r.clientDataJSON),sig:b64(r.signature)});$('keyForm').submit();
}catch(e){$('keyNo').textContent=e?.name==='NotAllowedError'?'No passkey was used. If you have none here, use a code from a phone that’s signed in.':'That didn’t go through. Try again in a minute.';b.disabled=false;ask()}};`;
const askPage = (a: Ask, bad?: "code" | "key" | "phone") => {
  const app = esc(nameFor(a.redirect, a.client.name)), here = a.redirect.startsWith("http:"), carry = [...a.raw].map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join(""), form = (id: string, inside: string) => `<form method="post" action="/oauth/authorize" id="${id}">${carry}${inside}</form>`;
  return page("Connect to Daily sail", `<h1>Let ${app} follow your crew?</h1>
<p>${here ? `An app on this computer that calls itself <strong>${app}</strong>` : `<strong>${app}</strong>, at ${esc(new URL(a.redirect).host)},`} will be able to:</p>
<ul><li>read your crew’s first names, laps, scores and lessons</li><li>hear when somebody in the crew finishes a sail</li></ul>
<p>It can’t change anything. You can end this any time in Daily sail, under your crew. Only say yes if you just asked for this yourself.</p>
${bad === "phone" ? `<p class="bad" role="alert">You’re not signed in here any more.</p>` : bad === "key" ? `<p class="bad" role="alert">That passkey doesn’t open a crew here.</p>` : ""}
<p id="look" role="status" hidden>Looking up who’s signed in here…</p>
<section id="here" hidden><p id="as"></p>${form("asPhone", `<input type="hidden" name="as" value="phone"><button class="main">Yes, connect</button>`)}<button id="other" type="button" class="link">That’s not me</button></section>
<section id="ways"><p id="why"></p><button id="withKey" type="button" class="main" hidden>Use my passkey</button><p id="keyNo" class="bad" role="alert"></p>${form("keyForm", `<input type="hidden" name="passkey" id="passkey">`)}
<details id="byCode" open><summary>Use a code</summary>${form("codeForm", `<p>On a phone where you’re signed in, open Daily sail and your crew, then tap <strong>Connect an app</strong> and <strong>Get a code</strong>.</p>
<label for="code">Code</label><input id="code" name="crew_code" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="40">
${bad === "code" ? `<p class="bad" role="alert" id="codeNo">That code isn’t right, or it ran out. Make a new one and try again.</p>` : ""}<button>Connect</button>`)}</details>
<p>Not in a crew yet? <a href="/" target="_blank" rel="noopener">Open Daily sail</a> and start one. Then come back here.</p></section>
${form("noForm", `<input type="hidden" name="as" value="no"><button class="link">No, don’t connect</button>`)}`, bad ? 401 : 200, new URL(a.redirect).origin, SCRIPT);
};

/** The three ways to say yes. Each asks the crew it leads to, and answers what goes into that person's tokens, or null. */
export type Yes = { phone: true } | { passkey: unknown } | { code: string };
export type Vouch = (yes: Yes) => Promise<Awaited<ReturnType<typeof claimsFor>> | null>;
/** In the crew: whether this yes is one of theirs. */
export async function vouch(s: Store, yes: Yes, request: Request, origin: string) {
  let me: Me | null = null;
  if ("phone" in yes) me = await phonePerson(s, request, origin);
  else if ("passkey" in yes) me = await useKey(s, yes.passkey, origin);
  else {   // An invite is for a person, not for an app, so it isn’t used up here.
    const is = await readCode(s, yes.code), used = is?.who && !forOther(is, "claude") ? await useCode(s, yes.code) : null; me = used?.who ? { crew: used.crew, who: used.who } : null;
  }
  return me ? claimsFor(s, me) : null;
}
/** The page that asks, and what happens after the answer. It needs no crew of its own, only somebody who vouches. */
export async function authorize(request: Request, origin: string, vouch: Vouch) {
  const posted = request.method === "POST";
  // Only this page may say yes for somebody. A browser always says where a form comes from.
  if (posted && request.headers.get("origin") !== origin) return page("Stopped", "<h1>That didn’t come from this page</h1>", 403);
  const sent = posted ? await request.text() : new URL(request.url).search; if (sent.length > 20_000) return page("Can’t connect", "<h1>Can’t connect</h1><p>That was too much.</p>", 400);
  const q = new URLSearchParams(sent), code = q.get("crew_code"), as = q.get("as"), key = q.get("passkey"); for (const k of ["crew_code", "as", "passkey"]) q.delete(k);
  const a = readAsk(q, origin);
  if (typeof a === "string") return page("Can’t connect", `<h1>Can’t connect</h1><p>${a}</p>`, 400);
  if (!posted) return askPage(a);
  const to = new URL(a.redirect), back = (more: Record<string, string>) => { for (const [k, v] of Object.entries({ ...more, ...(a.state ? { state: a.state } : {}), iss: origin })) to.searchParams.set(k, v); return new Response(null, { status: 303, headers: { location: to.href, "cache-control": "no-store", "referrer-policy": "no-referrer" } }); };
  if (as === "no") return back({ error: "access_denied" });
  let is: Awaited<ReturnType<Vouch>> = null;
  if (as === "phone") { is = await vouch({ phone: true }); if (!is) return askPage(a, "phone"); }
  else if (key !== null) { let b: unknown = null; try { b = JSON.parse(key); } catch { /* no passkey */ } is = b ? await vouch({ passkey: b }) : null; if (!is) return askPage(a, "key"); }
  else { is = code ? await vouch({ code }) : null; if (!is) { await new Promise((r) => setTimeout(r, 400)); return askPage(a, "code"); } }
  return back({ code: sign("code", { ...is, redirect: a.redirect, challenge: a.challenge, client: a.client.jti, app: nameFor(a.redirect, a.client.name), host: hostFor(a.redirect) }, 90) });
}

const grant = (is: Awaited<ReturnType<typeof claimsFor>>, link: string, client: string, origin: string) => json({
  access_token: sign("access", { ...is, link, aud: `${origin}/mcp` }, 3600), token_type: "Bearer", expires_in: 3600, scope: SCOPE,
  refresh_token: sign("refresh", { ...is, link, client, aud: `${origin}/mcp` }, 60 * 86400),
});
/** Which crew a request for a token belongs to. Null when it holds nothing of ours. */
export const crewOfToken = (q: URLSearchParams) => { const c = open("code", q.get("code")) ?? open("refresh", q.get("refresh_token")); return c ? crewIn(q.get(c.kind === "code" ? "code" : "refresh_token")) : null; };
/** The answer to one that holds nothing of ours. */
export const noToken = (q: URLSearchParams) => open("client", q.get("client_id")) ? fail("invalid_grant", "Connect Daily sail again.") : fail("invalid_client", "Unknown client.", 401);
export async function token(request: Request, origin: string, s: Store) {
  const q = new URLSearchParams(await request.text()), client = open("client", q.get("client_id"));
  if (!client) return fail("invalid_client", "Unknown client.", 401);
  if (q.get("grant_type") === "authorization_code") {
    const c = open("code", q.get("code")), person = await personOf(s, c), verifier = q.get("code_verifier") ?? "";
    const good = person && c && c.client === client.jti && c.redirect === q.get("redirect_uri") && /^[\w.~-]{43,128}$/.test(verifier) && createHash("sha256").update(verifier).digest("base64url") === c.challenge;
    if (!good || !(await spendOnce(s, c.jti, c.exp))) return fail("invalid_grant", "The code is wrong, old or already used.");
    return grant(await claimsFor(s, person!), await newLink(s, person!, String(c.app ?? client.name), String(c.host ?? "")), client.jti, origin);
  }
  if (q.get("grant_type") === "refresh_token") {
    const c = open("refresh", q.get("refresh_token")), person = await personOf(s, c);
    // One from before connections had a line of their own gets it now, and shows up in the person's list like any other.
    if (!person || !c || c.client !== client.jti || c.aud !== `${origin}/mcp` || (c.link !== undefined && !(await linked(s, person, c.link))) || !(await spendIn(s, claudeFile(person.crew), c.jti, c.exp))) return fail("invalid_grant", "Connect Daily sail again.");
    const uri = String((client.uris as string[] | undefined)?.[0] ?? ""), known = allowedRedirect(uri), link = typeof c.link === "string" ? c.link : await newLink(s, person, known ? nameFor(uri, String(client.name)) : String(client.name), known ? hostFor(uri) : ""); await usedToday(s, person, link);
    return grant(await claimsFor(s, person), link, client.jti, origin);
  }
  return fail("unsupported_grant_type", "Only codes and refresh tokens work here.");
}
/** The person behind a bearer token on /mcp, and the connection it belongs to. Without its connection a token is worth nothing. */
export async function reader(s: Store, bearer: string | null | undefined, origin: string): Promise<{ me: Me; link: string | null } | null> {
  const c = open("access", bearer), me = c?.aud === `${origin}/mcp` ? await personOf(s, c) : null; if (!c || !me) return null;
  return c.link === undefined ? { me, link: null } : (await linked(s, me, c.link)) ? { me, link: String(c.link) } : null;
}
