import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { createRequire } from "node:module";
import { interopAuthoredModuleNamespace } from "../_libs/eve11.mjs";
import { loadFrameworkProgrammaticModule, mcpChannel, memoizeModuleNamespaceFactories, resolveBundledRootChannels } from "../_libs/eve10.mjs";
import { GET, POST, defineChannel } from "../_libs/eve13.mjs";
import { PEOPLE, hashCode, originOf, plain, settings, useSecret } from "./compiled-artifacts-shared-D-d0Ahy4.mjs";
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { signIns, spendOnce, store } from "./compiled-artifacts-shared-CvQb_85m.mjs";
import { since, write } from "./compiled-artifacts-shared-o5fMlItQ.mjs";
import { wind } from "./compiled-artifacts-shared-U6FLLafi.mjs";
import { eveChannel, extractBearerToken, localDev, oauthResource } from "../_libs/eve83.mjs";
const __filename$1 = fileURLToPath(import.meta.url);
dirname(__filename$1);
createRequire(import.meta.url);
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
const __filename = fileURLToPath(import.meta.url);
dirname(__filename);
createRequire(import.meta.url);
const b64 = (v) => Buffer.from(v).toString("base64url");
const same = (a, b) => {
	const x = Buffer.from(a), y = Buffer.from(b);
	return x.length === y.length && timingSafeEqual(x, y);
};
const mark = (person) => settings().codes[person].slice(0, 12);
function sign(kind, body, seconds, now = Date.now()) {
	const text = b64(JSON.stringify({
		...body,
		kind,
		jti: randomUUID(),
		exp: Math.floor(now / 1e3) + seconds
	}));
	return `${text}.${b64(createHmac("sha256", settings().secret).update(`${kind}.${text}`).digest())}`;
}
function open(kind, token, now = Date.now()) {
	if (typeof token !== "string" || token.length > 6e3) return null;
	const [text, mac, more] = token.split(".");
	if (!text || !mac || more !== void 0) return null;
	if (!same(mac, b64(createHmac("sha256", settings().secret).update(`${kind}.${text}`).digest()))) return null;
	try {
		const c = JSON.parse(Buffer.from(text, "base64url").toString());
		return c.kind === kind && typeof c.exp === "number" && c.exp > now / 1e3 ? c : null;
	} catch {
		return null;
	}
}
function personOf(c) {
	const p = PEOPLE.find((q) => q === c?.sub);
	return p && c?.mark === mark(p) ? p : null;
}
let loaded = null;
function ready(s) {
	if (process.env.APP_SECRET) return Promise.resolve();
	loaded ??= s.change("secret", { value: "" }, (d) => d.value ||= randomBytes(32).toString("base64url")).then(useSecret);
	loaded.catch(() => {
		loaded = null;
	});
	return loaded;
}
const LETTERS = "ABCDEFGHJKMNPQRSTVWXYZ23456789", MINUTES = 10;
async function newCode(s, person) {
	let code = "";
	while (code.length < 8) {
		const b = randomBytes(1)[0];
		if (b < 240) code += LETTERS[b % 30];
	}
	await signIns(s, (d) => {
		d.codes[hashCode(code)] = {
			who: person,
			exp: Date.now() / 1e3 + 600
		};
	});
	return {
		code: `${code.slice(0, 4)}-${code.slice(4)}`,
		minutes: MINUTES
	};
}
async function useCode(s, code) {
	if (typeof code !== "string" || code.length > 60 || plain(code).length < 8) return null;
	const hash = hashCode(code), { codes } = settings(), first = PEOPLE.find((p) => same(hash, codes[p])), by = randomUUID();
	return signIns(s, (d) => {
		const made = d.codes[hash], who = first ?? (made && made.exp > Date.now() / 1e3 ? made.who : null);
		if (!who) return null;
		d.spent["code:" + hash] ??= {
			exp: first ? 4e9 : made.exp,
			by
		};
		return d.spent["code:" + hash].by === by ? who : null;
	});
}
const YEAR = 31536e3;
const cookieName = (origin) => origin.startsWith("https:") ? "__Host-crew" : "crew";
function phoneCookie(origin, person) {
	const value = person ? sign("phone", {
		sub: person,
		mark: mark(person)
	}, YEAR) : "";
	return `${cookieName(origin)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${person ? YEAR : 0}${origin.startsWith("https:") ? "; Secure" : ""}`;
}
function phonePerson(request, origin) {
	const name = cookieName(origin) + "=";
	return personOf(open("phone", (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(name))?.slice(name.length)));
}
const SCOPE = "log:read";
const HOSTED = /* @__PURE__ */ new Set(["https://claude.ai/api/mcp/auth_callback", "https://claude.com/api/mcp/auth_callback"]);
function allowedRedirect(uri) {
	if (typeof uri !== "string" || uri.length > 300) return false;
	if (HOSTED.has(uri)) return true;
	try {
		const u = new URL(uri);
		return u.protocol === "http:" && ["localhost", "127.0.0.1"].includes(u.hostname) && u.pathname === "/callback" && !u.search && !u.hash && !u.username;
	} catch {
		return false;
	}
}
const sameRedirect = (a, b) => {
	if (a === b) return true;
	const x = new URL(a), y = new URL(b);
	return x.protocol === "http:" && y.protocol === "http:" && x.hostname === y.hostname && x.pathname === y.pathname;
};
const json$1 = (body, status = 200, extra = {}) => Response.json(body, {
	status,
	headers: {
		"cache-control": "no-store",
		...extra
	}
});
const fail = (error, text, status = 400) => json$1({
	error,
	error_description: text
}, status);
const metadata = (origin) => json$1({
	issuer: origin,
	authorization_endpoint: `${origin}/oauth/authorize`,
	token_endpoint: `${origin}/oauth/token`,
	registration_endpoint: `${origin}/oauth/register`,
	response_types_supported: ["code"],
	grant_types_supported: ["authorization_code", "refresh_token"],
	code_challenge_methods_supported: ["S256"],
	token_endpoint_auth_methods_supported: ["none"],
	scopes_supported: [SCOPE, "offline_access"]
}, 200, { "access-control-allow-origin": "*" });
async function register(request) {
	const body = await request.json().catch(() => null), uris = body?.redirect_uris;
	if (!Array.isArray(uris) || !uris.length || uris.length > 5 || !uris.every(allowedRedirect)) return fail("invalid_redirect_uri", "Only Claude can connect here.");
	const name = String(body?.client_name ?? "Claude").replace(/[^\w .-]/g, "").slice(0, 40) || "Claude";
	return json$1({
		client_id: sign("client", {
			uris,
			name
		}, 15768e4),
		client_name: name,
		redirect_uris: uris,
		grant_types: ["authorization_code", "refresh_token"],
		response_types: ["code"],
		token_endpoint_auth_method: "none"
	}, 201);
}
function readAsk(q, origin) {
	const client = open("client", q.get("client_id")), redirect = q.get("redirect_uri") ?? "";
	if (!client) return "This link is from a connection that no longer works. Add the connector in Claude again.";
	if (!allowedRedirect(redirect) || !client.uris.some((u) => sameRedirect(u, redirect))) return "This link doesn’t lead back to Claude, so it was stopped.";
	if (q.get("response_type") !== "code" || q.get("code_challenge_method") !== "S256" || !/^[\w-]{43}$/.test(q.get("code_challenge") ?? "")) return "Claude’s request was incomplete. Try connecting again.";
	if (q.has("resource") && q.get("resource").replace(/\/$/, "") !== `${origin}/mcp`) return "This link was made for another app.";
	return {
		client,
		redirect,
		state: (q.get("state") ?? "").slice(0, 1e3),
		challenge: q.get("code_challenge"),
		raw: q
	};
}
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function page(title, inside, status, goes) {
	const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
:root{color-scheme:light dark}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;box-sizing:border-box;font:17px/1.5 system-ui,sans-serif;background:light-dark(#d9ebf2,#0e2231);color:light-dark(#17283a,#e3edf3)}
main{max-width:380px;display:grid;gap:14px}img{border-radius:23%}h1{font-size:28px;line-height:1.1;margin:0;text-wrap:balance}p{margin:0;text-wrap:pretty}label{font-weight:600}
input{font:600 20px/1 ui-monospace,monospace;letter-spacing:.06em;width:100%;box-sizing:border-box;padding:13px;border-radius:10px;border:1.5px solid light-dark(#5b7f93,#6f93a8);background:light-dark(#fffdf6,#142c3d);color:inherit;text-transform:uppercase}
button{font:600 17px/1 system-ui;min-height:48px;border:0;border-radius:10px;background:light-dark(#17283a,#e3edf3);color:light-dark(#fff,#0e2231)}.bad{font-weight:600;color:light-dark(#9c2464,#ef8abb)}</style>
<main><img src="/icon-192.png" width="64" height="64" alt="">${inside}</main></html>`;
	return new Response(html, {
		status,
		headers: {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store",
			"x-frame-options": "DENY",
			"referrer-policy": "no-referrer",
			"content-security-policy": `default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'${goes ? " " + goes : ""}`
		}
	});
}
const askPage = (a, bad = false) => page("Connect Claude to Daily sail", `<h1>Let Claude read your sailing log?</h1>
<p>${esc(a.client.name)} at <strong>${esc(new URL(a.redirect).host)}</strong> will be able to read your and the other sailor’s scores, lessons and streak. It can’t change them.</p>
<form method="post" action="/oauth/authorize" style="display:grid;gap:12px">${[...a.raw].map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join("")}
<p>On a phone where you’re signed in, open Daily sail, scroll down to <strong>Phones and Claude</strong> and make a code.</p>
<label for="code">Code</label><input id="code" name="crew_code" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="40">
${bad ? `<p class="bad" role="alert">That code isn’t right, or it ran out. Make a new one and try again.</p>` : ""}<button>Connect</button></form>`, bad ? 401 : 200, new URL(a.redirect).origin);
async function authorize(request, origin, s) {
	const posted = request.method === "POST";
	if (posted && request.headers.get("origin") && request.headers.get("origin") !== origin) return page("Stopped", "<h1>That didn’t come from this page</h1>", 403);
	const q = new URLSearchParams(posted ? await request.text() : new URL(request.url).search), code = q.get("crew_code");
	q.delete("crew_code");
	const a = readAsk(q, origin);
	if (typeof a === "string") return page("Can’t connect", `<h1>Can’t connect</h1><p>${a}</p>`, 400);
	if (!posted) return askPage(a);
	const person = await useCode(s, code);
	if (!person) {
		await new Promise((r) => setTimeout(r, 400));
		return askPage(a, true);
	}
	const to = new URL(a.redirect);
	to.searchParams.set("code", sign("code", {
		sub: person,
		mark: mark(person),
		redirect: a.redirect,
		challenge: a.challenge,
		client: a.client.jti
	}, 90));
	if (a.state) to.searchParams.set("state", a.state);
	to.searchParams.set("iss", origin);
	return new Response(null, {
		status: 303,
		headers: {
			location: to.href,
			"cache-control": "no-store",
			"referrer-policy": "no-referrer"
		}
	});
}
const grant = (person, client, origin) => json$1({
	access_token: sign("access", {
		sub: person,
		mark: mark(person),
		aud: `${origin}/mcp`
	}, 3600),
	token_type: "Bearer",
	expires_in: 3600,
	scope: SCOPE,
	refresh_token: sign("refresh", {
		sub: person,
		mark: mark(person),
		client,
		aud: `${origin}/mcp`
	}, 5184e3)
});
async function token(request, origin, s) {
	const q = new URLSearchParams(await request.text()), client = open("client", q.get("client_id"));
	if (!client) return fail("invalid_client", "Unknown client.", 401);
	if (q.get("grant_type") === "authorization_code") {
		const c = open("code", q.get("code")), person = personOf(c), verifier = q.get("code_verifier") ?? "";
		if (!(person && c && c.client === client.jti && c.redirect === q.get("redirect_uri") && /^[\w.~-]{43,128}$/.test(verifier) && createHash("sha256").update(verifier).digest("base64url") === c.challenge) || !await spendOnce(s, c.jti, c.exp)) return fail("invalid_grant", "The code is wrong, old or already used.");
		return grant(person, client.jti, origin);
	}
	if (q.get("grant_type") === "refresh_token") {
		const c = open("refresh", q.get("refresh_token")), person = personOf(c);
		if (!person || !c || c.client !== client.jti || c.aud !== `${origin}/mcp` || !await spendOnce(s, c.jti, c.exp)) return fail("invalid_grant", "Connect again in Claude.");
		return grant(person, client.jti, origin);
	}
	return fail("unsupported_grant_type", "Only codes and refresh tokens work here.");
}
const reader = (bearer, origin) => {
	const c = open("access", bearer);
	return c?.aud === `${origin}/mcp` ? personOf(c) : null;
};
var app_exports = __exportAll({ default: () => app_default });
const json = (body, status = 200, headers = {}) => Response.json(body, {
	status,
	headers: {
		"cache-control": "no-store",
		...headers
	}
});
const ours = (request) => request.headers.get("origin") === originOf(request);
async function body(request, most) {
	const text = await request.text();
	if (text.length > most) return null;
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}
const guard = (run) => async (request) => {
	try {
		await ready(store());
		return await run(request);
	} catch (e) {
		console.error(e);
		return json({ error: "unavailable" }, 503);
	}
};
var app_default = defineChannel({ routes: [
	GET("/api/me", guard(async (r) => json({ who: phonePerson(r, originOf(r)) }))),
	POST("/api/join", guard(async (r) => {
		if (!ours(r)) return json({ error: "forbidden" }, 403);
		const who = await useCode(store(), (await body(r, 500))?.code);
		if (!who) {
			await new Promise((done) => setTimeout(done, 400));
			return json({ error: "wrong_code" }, 401);
		}
		return json({ who }, 200, { "set-cookie": phoneCookie(originOf(r), who) });
	})),
	POST("/api/code", guard(async (r) => {
		if (!ours(r)) return json({ error: "forbidden" }, 403);
		const me = phonePerson(r, originOf(r));
		return me ? json({
			...await newCode(store(), me),
			connector: `${originOf(r)}/mcp`
		}) : json({ error: "join" }, 401);
	})),
	POST("/api/leave", guard(async (r) => ours(r) ? json({ who: null }, 200, { "set-cookie": phoneCookie(originOf(r), null) }) : json({ error: "forbidden" }, 403))),
	GET("/api/log", guard(async (r) => {
		if (!phonePerson(r, originOf(r))) return json({ error: "join" }, 401);
		const rev = Number(new URL(r.url).searchParams.get("since") ?? 0);
		return json(await since(store(), Number.isSafeInteger(rev) && rev > 0 ? rev : 0));
	})),
	POST("/api/log", guard(async (r) => {
		if (!ours(r)) return json({ error: "forbidden" }, 403);
		const me = phonePerson(r, originOf(r));
		if (!me) return json({ error: "join" }, 401);
		const changes = (await body(r, 5e5))?.changes;
		if (!Array.isArray(changes) || changes.length > 200) return json({ error: "bad_request" }, 400);
		return json(await write(store(), changes, me));
	})),
	GET("/api/wind", guard(async (r) => json(await wind(store(), phonePerson(r, originOf(r)) ? "game" : "open"), 200, process.env.ACCUWEATHER_API_KEY ? {} : { "vercel-cdn-cache-control": "public, s-maxage=300" }))),
	GET("/.well-known/oauth-authorization-server", async (r) => metadata(originOf(r))),
	POST("/oauth/register", guard((r) => register(r))),
	GET("/oauth/authorize", guard((r) => authorize(r, originOf(r), store()))),
	POST("/oauth/authorize", guard((r) => authorize(r, originOf(r), store()))),
	POST("/oauth/token", guard(async (r) => token(r, originOf(r), store())))
] });
var eve_exports = __exportAll({ default: () => eve_default });
var eve_default = eveChannel({ auth: [localDev()] });
var mcp_exports = __exportAll({ default: () => mcp_default });
const origin = process.env.APP_ORIGIN ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const crew = async (request) => {
	await ready(store());
	const who = reader(extractBearerToken(request.headers.get("authorization")), originOf(request));
	return who ? {
		authenticator: "crew-code",
		principalId: who,
		principalType: "user",
		issuer: origin,
		attributes: {}
	} : null;
};
var mcp_default = mcpChannel({
	route: "/mcp",
	auth: oauthResource(crew, {
		issuer: origin,
		resource: `${origin}/mcp`,
		scopes: [SCOPE]
	}),
	agent: false,
	tools: { include: [
		"sailing_stats",
		"sailing_log",
		"sailing_wind"
	] },
	instructions: "Knut and Olga's private sailing practice log. Start with sailing_stats for streaks, races and lessons. Use sailing_log for single days. sailing_wind is the National Weather Service forecast off Richmond, California, and is not for navigation."
});
const channel_module_0 = memoizeModuleNamespaceFactories(interopAuthoredModuleNamespace(app_exports));
const channel_module_1 = memoizeModuleNamespaceFactories(interopAuthoredModuleNamespace(eve_exports));
const channel_module_2 = memoizeModuleNamespaceFactories(interopAuthoredModuleNamespace(mcp_exports));
const channel_module_3 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "channels/home.ts",
	"registryId": "eve:root-defaults",
	"revision": "eve:compiled-manifest-v54"
});
const rootChannelModules = Object.freeze({
	"channels/app.ts": channel_module_0,
	"channels/eve.ts": channel_module_1,
	"channels/mcp.ts": channel_module_2,
	"eve:root-defaults:channels/home.ts": channel_module_3
});
const createRootChannels = (data) => resolveBundledRootChannels({
	effectiveRoutes: data.hostMetadata.nodes["__root__"].channelRoutes.effective,
	modules: rootChannelModules
});
export { __exportAll, createRootChannels, rootChannelModules };
