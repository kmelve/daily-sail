import { c } from "./eve147.mjs";
import { a, c as c$1, i, o, s, u as u$1 } from "./eve148.mjs";
import { a as a$1, x } from "./eve251.mjs";
import { createRequire } from "node:module";
function u() {
	let e = createRequire(import.meta.url);
	return u = () => e, e;
}
var d = /* @__PURE__ */ c(((e, t) => {
	var n = Object.defineProperty, i$1 = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, c = Object.prototype.hasOwnProperty, l = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, u = (e, t, r, a) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let s of o(t)) !c.call(e, s) && s !== r && n(e, s, {
			get: () => t[s],
			enumerable: !(a = i$1(t, s)) || a.enumerable
		});
		return e;
	}, d = {};
	l(d, {
		createVercelAppAuthHeaders: () => g,
		createVercelAppTokenProvider: () => h
	}), t.exports = ((e) => u(n({}, `__esModule`, { value: !0 }), e))(d);
	var f = a$1(), p = i(), m = a();
	function h(e) {
		let { clientId: t, teamId: n } = e;
		if (!t) throw TypeError("`clientId` is required.");
		if (e.oidcToken === void 0 == (e.clientSecret === void 0)) throw TypeError("Pass exactly one of `oidcToken` or `clientSecret`.");
		if (e.clientSecret !== void 0 && !e.clientSecret) throw TypeError("`clientSecret` must not be empty.");
		if (e.oidcToken === ``) throw TypeError("`oidcToken` must not be empty.");
		let r = e.expirationBufferMs ?? 6e4;
		if (!(r >= 0)) throw TypeError("`expirationBufferMs` must be 0 or more.");
		let i, a, o, s = 0;
		async function c() {
			try {
				let a = AbortSignal.timeout(3e4), c = e.clientSecret === void 0 ? { oidcToken: await (0, p.untilAborted)(b(e.oidcToken), a) } : { clientSecret: e.clientSecret }, l = Date.now(), { accessToken: u, expiresIn: d } = await x({
					clientId: t,
					teamId: n || (`oidcToken` in c ? y(c.oidcToken) : void 0),
					auth: c,
					signal: a
				}), f = d * 1e3, m = l + f, h = Math.min(r, f / 2);
				return i = {
					token: u,
					expiresAt: m,
					refreshAt: m - h,
					waitAt: m - h / 2
				}, o = void 0, s = 0, u;
			} catch (e) {
				if (s += 1, o = {
					error: e,
					retryAt: Date.now() + _(s, e)
				}, i !== void 0 && Date.now() < i.expiresAt) return i.token;
				throw e;
			}
		}
		return () => {
			let e = Date.now();
			if (i !== void 0 && e < i.refreshAt) return Promise.resolve(i.token);
			let t = i !== void 0 && e < i.expiresAt ? i.token : void 0;
			return a === void 0 && o !== void 0 && e < o.retryAt ? t === void 0 ? Promise.reject(o.error) : Promise.resolve(t) : (a === void 0 && (a = c().finally(() => {
				a = void 0;
			}), a.catch(() => {})), i === void 0 || e >= i.expiresAt ? a : e < i.waitAt ? Promise.resolve(i.token) : function(e, t, n) {
				return new Promise((r, i) => {
					let a = setTimeout(() => r(n), t);
					e.then((e) => {
						clearTimeout(a), r(e);
					}, (e) => {
						clearTimeout(a), i(e);
					});
				});
			}(a, (i.expiresAt - e) / 2, i.token));
		};
	}
	function g(e) {
		let t = h(e);
		return async () => ({ authorization: `Bearer ${await t()}` });
	}
	function _(e, t) {
		let n = Math.min(5e3 * 2 ** (e - 1), 3e4) * (.5 + Math.random()), r = t instanceof f.VercelAppTokenError && t.retryAfterMs !== void 0 ? Math.min(t.retryAfterMs, 3e5) : 0;
		return Math.max(n, r);
	}
	let v = `https://oidc.vercel.com`;
	function y(e) {
		let t = e.split(`.`)[1];
		if (t) try {
			let e = S(JSON.parse(atob(t.replace(/-/g, `+`).replace(/_/g, `/`)))), n = C(e?.iss);
			if (n !== v && !n?.startsWith(`${v}/`)) return;
			let r = C(e?.owner_id);
			return r?.startsWith(`team_`) ? r : void 0;
		} catch {}
	}
	async function b(e) {
		let t = typeof e == `function` ? await e() : e;
		if (typeof t != `string` || !t.trim()) throw new f.VercelAppTokenError(`The OIDC token is empty.`);
		return t.trim();
	}
	async function x({ clientId: e, teamId: t, auth: n, signal: r }) {
		let i = new URLSearchParams({
			grant_type: `client_credentials`,
			client_id: e
		});
		`clientSecret` in n ? i.set(`client_secret`, n.clientSecret) : (i.set(`client_assertion_type`, `urn:vercel:params:oauth:client-assertion-type:oidc-bearer`), i.set(`client_assertion`, n.oidcToken)), t && i.set(`team_id`, t);
		let a = await fetch(`https://api.vercel.com/login/oauth/token`, {
			method: `POST`,
			headers: {
				"Content-Type": `application/x-www-form-urlencoded`,
				Accept: `application/json`,
				"User-Agent": `@vercel/oidc@${m.version}`
			},
			body: i,
			signal: r
		}), o;
		try {
			o = await a.json();
		} catch (e) {
			if (a.ok && !(e instanceof SyntaxError)) throw e;
			o = void 0;
		}
		if (!a.ok) throw function(e, t) {
			let n = S(t), r = S(n?.error), i = C(n?.error) ?? C(r?.code), a = [i, C(n?.error_description) ?? C(r?.message)].filter(Boolean).join(`: `) || e.statusText || `unknown error`;
			return new f.VercelAppTokenError(`Failed to get a Vercel App token (HTTP ${e.status}): ${a}`, {
				code: i,
				status: e.status,
				retryAfterMs: function(e) {
					if (e === null || !e.trim()) return;
					let t = Number(e);
					if (Number.isFinite(t)) return Math.max(0, t * 1e3);
					let n = Date.parse(e);
					return Number.isNaN(n) ? void 0 : Math.max(0, n - Date.now());
				}(e.headers.get(`retry-after`))
			});
		}(a, o);
		if (!o || typeof o != `object`) throw new f.VercelAppTokenError(`Failed to get a Vercel App token: response was not a JSON object`, { status: a.status });
		let s = o;
		if (typeof s.access_token != `string` || !s.access_token) throw new f.VercelAppTokenError(`Failed to get a Vercel App token: response did not contain an access token`, { status: a.status });
		if (typeof s.token_type != `string` || s.token_type.toLowerCase() !== `bearer`) throw new f.VercelAppTokenError(`Failed to get a Vercel App token: response did not contain a Bearer token`, { status: a.status });
		let c = typeof s.expires_in == `number` && Number.isFinite(s.expires_in) && s.expires_in > 0 ? s.expires_in : 0;
		return {
			accessToken: s.access_token,
			expiresIn: c
		};
	}
	function S(e) {
		return e && typeof e == `object` ? e : void 0;
	}
	function C(e) {
		return typeof e == `string` ? e : void 0;
	}
})), f = /* @__PURE__ */ c(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, o = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	o(l, { oidcTokenFromFile: () => p }), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var d = (/* @__PURE__ */ u())(`node:fs/promises`), f = a$1();
	function p(e) {
		if (!e) throw TypeError("`filePath` is required.");
		let t;
		return () => t ??= m(e).finally(() => {
			t = void 0;
		});
	}
	async function m(e) {
		let t = (await (0, d.readFile)(e, `utf8`)).trim();
		if (!t) throw new f.VercelAppTokenError(`The OIDC token file is empty: ${e}`);
		return t;
	}
})), p = /* @__PURE__ */ c(((e, r) => {
	var a = Object.defineProperty, l = Object.getOwnPropertyDescriptor, u = Object.getOwnPropertyNames, p = Object.prototype.hasOwnProperty, m = (e, t) => {
		for (var n in t) a(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, h = (e, t, n, r) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let i of u(t)) !p.call(e, i) && i !== n && a(e, i, {
			get: () => t[i],
			enumerable: !(r = l(t, i)) || r.enumerable
		});
		return e;
	}, g = {};
	m(g, {
		AccessTokenMissingError: () => b.AccessTokenMissingError,
		RefreshAccessTokenFailedError: () => b.RefreshAccessTokenFailedError,
		VercelAppTokenError: () => b.VercelAppTokenError,
		createVercelAppAuthHeaders: () => C.createVercelAppAuthHeaders,
		createVercelAppTokenProvider: () => C.createVercelAppTokenProvider,
		exchangeVercelOidcToken: () => x$1.exchangeVercelOidcToken,
		getContext: () => y.getContext,
		getVercelOidcToken: () => _.getVercelOidcToken,
		getVercelOidcTokenSync: () => v.getVercelOidcTokenSync,
		getVercelToken: () => S.getVercelToken,
		oidcTokenFromFile: () => w.oidcTokenFromFile
	}), r.exports = ((e) => h(a({}, `__esModule`, { value: !0 }), e))(g);
	var _ = u$1(), v = c$1(), y = s(), b = a$1(), x$1 = o(), S = x(), C = d(), w = f();
}));
export { p };
