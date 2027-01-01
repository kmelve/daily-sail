// Who may ask to be connected: any app, once somebody in a crew says yes to it on our own page. What an app says about itself is only its
// word for it. What we go by is the address the answer is sent to, and that's what the page shows.
import { isPreview } from "./config";
import { hook, read } from "./outside";

const HOSTED: Record<string, string> = { "https://claude.ai/api/mcp/auth_callback": "Claude", "https://claude.com/api/mcp/auth_callback": "Claude", "https://chatgpt.com/connector_platform_oauth_redirect": "ChatGPT" };
const ours = (uri: string) => HOSTED[uri] ?? (/^https:\/\/chatgpt\.com\/connector\/oauth\/[\w-]{1,100}$/.test(uri) ? "ChatGPT" : null), FAMOUS = /(^|\.)(claude\.ai|claude\.com|anthropic\.com|chatgpt\.com|openai\.com)$/;
/** Apps on a device that take their answer by a name of their own instead of a web address. A name with a dot in it belongs to whoever has that domain (RFC 8252), and these are well known. */
const SCHEMES = new Set(["cursor", "vscode", "vscode-insiders", "windsurf", "zed", "warp", "raycast"]);
const plain = (uri: string) => URL.canParse(uri) && [uri, uri + "/"].includes(new URL(uri).href) && !/[\s"'<>\\;,]/.test(uri);

/** Where an answer may go: a web address on the open internet, or an app on the same device. `of` is the address an app describes itself at, if it has one. */
export function allowedRedirect(uri: unknown, origin = "https://dailysail.app", of: string | null = null): uri is string {
  if (typeof uri !== "string" || uri.length > 500 || !plain(uri)) return false; const u = new URL(uri);
  if (u.protocol === "http:") return ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname) && /^\/[\w/.-]{0,80}$/.test(u.pathname) && !u.search && !u.hash && !u.username;
  if (u.protocol === "https:") return ours(uri) !== null || (isPreview() && uri === `${origin}/listen`) || (hook(uri, origin) !== null && (!FAMOUS.test(u.hostname) || (!!of && new URL(of).hostname === u.hostname)));
  const scheme = u.protocol.slice(0, -1); return (SCHEMES.has(scheme) || /^[a-z][a-z0-9-]*(\.[a-z0-9-]+)+$/.test(scheme)) && !u.hash;
}
export const onDevice = (redirect: string) => !redirect.startsWith("https:");
/** On any port, because an app on a computer takes the one that's free. Everything else has to be the same to the letter. */
export const sameRedirect = (a: string, b: string) => { if (a === b) return true; const x = new URL(a), y = new URL(b); return x.protocol === "http:" && y.protocol === "http:" && x.hostname === y.hostname && x.pathname === y.pathname; };
export const hostFor = (redirect: string) => onDevice(redirect) ? "a computer" : new URL(redirect).host;
/** An app we know by its address, or null. */
export const known = (redirect: string) => ours(redirect);
/** What to call an app. One on the web that borrows a famous name, or ours, goes by its address. On this computer it may, and the page says that the name is only what it says. */
export const nameFor = (redirect: string, own: string) => ours(redirect) ?? (onDevice(redirect) || (own && !/claude|anthropic|chat\s*gpt|open\s*ai|daily\s*sail/i.test(own) && !/\.\w\w/.test(own)) || FAMOUS.test(new URL(redirect).hostname) ? own : new URL(redirect).host);
export const tidy = (name: unknown) => typeof name === "string" ? name.replace(/[^\w .-]/g, "").trim().slice(0, 40) : "";

/** An app that can describe itself: its id is the address of that description (Client ID Metadata Documents). */
export interface Described { id: string; name: string; uris: string[] }
/** Whether an id is such an address: https, a path, and nothing that could be read in two ways. */
export const isAddress = (id: unknown, origin: string): id is string => typeof id === "string" && id.length <= 500 && id.startsWith("https://") && plain(id) && new URL(id).href === id && new URL(id).pathname.length > 1 && hook(id, origin) !== null;
const MINUTE = 60, DAY = 86_400;
/** Reads the description, or keeps to the one read a while ago. A stranger picks the address, so it goes the careful way (outside.ts): only out to the open
 *  internet, no redirects, five seconds, and no more than a page of text. Null when it isn't there or isn't whole. */
export async function describe(id: string, origin: string, get = read, shelf = (globalThis as { caches?: { default?: Cache } }).caches?.default): Promise<Described | null> {
  // What's kept is what the app said. Which of its addresses may get an answer is looked at every time, so a change of ours counts at once.
  const may = (d: Described): Described | null => { const uris = d.uris.filter((u) => allowedRedirect(u, origin, id)); return uris.length ? { ...d, uris } : null; };
  const key = "https://kept.invalid/described/" + encodeURIComponent(id), had = await shelf?.match(key).catch(() => undefined); if (had) return may(await had.json() as Described);
  const r = await get(id, 20_000); if (!r || r.status !== 200 || !/^application\/([\w.-]+\+)?json\b/i.test(r.type)) return null;
  let d: any; try { d = JSON.parse(r.text); } catch { return null; }
  // It has to say the address it's at, or anybody could put up somebody else's.
  if (d?.client_id !== id || !Array.isArray(d.redirect_uris) || "client_secret" in d || /^client_secret/.test(d.token_endpoint_auth_method ?? "")) return null;
  const is: Described = { id, name: tidy(d.client_name) || new URL(id).host, uris: d.redirect_uris.slice(0, 50).filter((u: unknown) => typeof u === "string") }; if (!may(is)) return null;
  const age = /no-store|no-cache/i.test(r.cache) ? 0 : +(/max-age=(\d{1,9})/i.exec(r.cache)?.[1] ?? 3600);
  await shelf?.put(key, Response.json(is, { headers: { "cache-control": `public, max-age=${Math.min(DAY, Math.max(5 * MINUTE, age))}` } })).catch(() => {});
  return may(is);
}
