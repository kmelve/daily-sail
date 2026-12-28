import { c as c$1, f } from "./eve147.mjs";
import { createRequire } from "node:module";
function r() {
	let e = createRequire(import.meta.url);
	return r = () => e, e;
}
var i = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, o = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, s = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, c = {};
	function l(e, t) {
		return new Promise((n, r) => {
			let i = () => r(t.reason);
			t.aborted ? i() : (t.addEventListener(`abort`, i, { once: !0 }), e.then((e) => {
				t.removeEventListener(`abort`, i), n(e);
			}, (e) => {
				t.removeEventListener(`abort`, i), r(e);
			}));
		});
	}
	o(c, { untilAborted: () => l }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
})), a = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, o = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, s = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, c = {};
	o(c, { version: () => l }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	let l = `6.0.8`;
})), o = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, s = Object.prototype.hasOwnProperty, c = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, l = (e, t, i, a) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of o(t)) !s.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(a = r(t, c)) || a.enumerable
		});
		return e;
	}, u = {};
	c(u, {
		exchangePlatformVercelOidcToken: () => _,
		exchangeVercelOidcToken: () => g
	}), t.exports = ((e) => l(n({}, `__esModule`, { value: !0 }), e))(u);
	var d = i(), f = a();
	let p = new class {
		constructor(e) {
			this.maxEntries = e, this.entries = /* @__PURE__ */ new Map();
		}
		get(e) {
			let t = this.entries.get(e);
			if (t !== void 0) {
				if (t.expiresAt <= Date.now()) this.entries.delete(e);
				else return this.entries.delete(e), this.entries.set(e, t), t;
			}
		}
		set(e, t) {
			for (this.entries.delete(e), this.entries.set(e, t); this.entries.size > this.maxEntries;) {
				let e = this.entries.keys().next().value;
				if (e === void 0) break;
				this.entries.delete(e);
			}
		}
	}(1e3);
	async function m(e, t) {
		let n = JSON.stringify([
			e,
			t.audience,
			t.jti
		]), r = await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(n));
		return Array.from(new Uint8Array(r)).map((e) => e.toString(16).padStart(2, `0`)).join(``);
	}
	let h = /* @__PURE__ */ new Map();
	async function g(e) {
		return v(e, void 0, 0);
	}
	async function _(e) {
		return v(e, function(e) {
			try {
				let t = e.split(`.`)[1].replace(/-/g, `+`).replace(/_/g, `/`), { iat: n, nbf: r, exp: i, ...a } = JSON.parse(atob(t));
				if (typeof i == `number`) return {
					claims: JSON.stringify(a),
					expiresAt: i * 1e3
				};
			} catch {}
		}(e.token), Math.max(3e5, e.expirationBufferMs ?? 0));
	}
	async function v(e, t, n) {
		if (e.signal?.aborted) throw e.signal.reason;
		let r = await m(t === void 0 ? `token:${e.token}` : `claims:${t.claims}`, e), i = e.skipCache ? void 0 : p.get(r);
		if (i !== void 0) {
			if (t === void 0 || i.expiresAt >= t.expiresAt) return i.token;
			let a = Date.now();
			if (i.expiresAt - a >= n) return a >= i.refreshAt && y(r, e), i.token;
		}
		let a = y(r, e);
		return e.signal ? (0, d.untilAborted)(a, e.signal) : a;
	}
	function y(e, t) {
		let n = h.get(e);
		return n === void 0 && ((n = b(t).then(({ token: t, expiry: n }) => {
			let r = (n ?? 0) * 1e3;
			if (r > Date.now()) {
				let n = r - 36e5 - Math.random() * 3e5;
				p.set(e, {
					token: t,
					expiresAt: r,
					refreshAt: n,
					failures: 0
				});
			}
			return t;
		}, (t) => {
			let n = p.get(e);
			throw n !== void 0 && (n.failures += 1, n.refreshAt = Date.now() + function(e) {
				return Math.min(5e3 * 2 ** (e - 1), 3e4) * (.5 + Math.random());
			}(n.failures)), t;
		}).finally(() => {
			h.delete(e);
		})).catch(() => {}), h.set(e, n)), n;
	}
	async function b(e) {
		for (let t = 0;; t++) {
			let n = await fetch(`https://oidc.vercel.com/~token`, {
				method: `POST`,
				headers: {
					"Content-Type": `application/json`,
					Accept: `application/json`,
					"User-Agent": `@vercel/oidc@${f.version}`
				},
				body: JSON.stringify({
					token: e.token,
					aud: e.audience,
					...e.jti ? { jti: e.jti } : void 0
				})
			}), r;
			if (n.status === 429 && t < 3) {
				await n.body?.cancel().catch(() => {});
				let e = 3500 + Math.random() * 1500;
				await new Promise((t) => setTimeout(t, e));
				continue;
			}
			if (!n.ok) throw Error(`Failed to exchange token: ${await x(n)}`);
			try {
				r = await n.json();
			} catch {
				throw Error(`Failed to exchange token: response was not valid JSON`);
			}
			if (!r || typeof r != `object` || !(`token` in r) || typeof r.token != `string`) throw Error(`Failed to exchange token: response did not contain a token`);
			let i = `expiry` in r && typeof r.expiry == `number` ? r.expiry : void 0;
			return {
				token: r.token,
				expiry: i
			};
		}
	}
	async function x(e) {
		try {
			let t = await e.json();
			if (t && typeof t == `object` && `error` in t && typeof t.error == `string`) return t.error;
		} catch {}
		return e.statusText || `HTTP ${e.status}`;
	}
})), s = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, o = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, s = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, c = {};
	o(c, {
		SYMBOL_FOR_REQ_CONTEXT: () => l,
		getContext: () => u
	}), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	let l = Symbol.for(`@vercel/request-context`);
	function u() {
		return globalThis[l]?.get?.() ?? {};
	}
})), c = /* @__PURE__ */ c$1(((e, t) => {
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
	o(l, { getVercelOidcTokenSync: () => d }), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = s();
	function d() {
		let e = (0, u.getContext)().headers?.[`x-vercel-oidc-token`] ?? process.env.VERCEL_OIDC_TOKEN;
		if (!e) throw Error(`The 'x-vercel-oidc-token' header is missing from the request.`);
		return e;
	}
})), l = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, o = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, s = (e, t, o, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of i(t)) !a.call(e, c) && c !== o && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, c = {};
	o(c, { VercelOidcTokenError: () => l }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	var l = class extends Error {
		constructor(e, t) {
			super(e), this.name = `VercelOidcTokenError`, this.cause = t;
		}
		toString() {
			return this.cause ? `${this.name}: ${this.message}: ${this.cause}` : `${this.name}: ${this.message}`;
		}
	};
})), u = /* @__PURE__ */ c$1(((t, n) => {
	var i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, u = Object.getOwnPropertyNames, d = Object.prototype.hasOwnProperty, f$1 = (e, t) => {
		for (var n in t) i(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, p = (e, t, n, r) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let o of u(t)) !d.call(e, o) && o !== n && i(e, o, {
			get: () => t[o],
			enumerable: !(r = a(t, o)) || r.enumerable
		});
		return e;
	}, m = {};
	f$1(m, { getVercelOidcToken: () => b }), n.exports = ((e) => p(i({}, `__esModule`, { value: !0 }), e))(m);
	var h = (/* @__PURE__ */ r())(`node:fs/promises`), g = o(), _ = s(), v = c(), y = l();
	async function b(t) {
		let n = ``, r, i = (0, _.getContext)().headers?.[`x-vercel-oidc-token`] ? null : await x();
		try {
			n = i ?? (0, v.getVercelOidcTokenSync)();
		} catch (e) {
			r = e;
		}
		try {
			let [{ getTokenPayload: r, isExpired: i }, { refreshToken: a }] = await Promise.all([await import("./_59.mjs").then((t) => /* @__PURE__ */ f(t.t())), await import("./_70.mjs").then((t) => /* @__PURE__ */ f(t.default))]);
			(!n || i(r(n), t?.expirationBufferMs)) && (await a(t), n = (0, v.getVercelOidcTokenSync)());
		} catch (e) {
			let t = r instanceof Error ? r.message : ``;
			throw e instanceof Error && (t = `${t}
${e.message}`), t ? new y.VercelOidcTokenError(t) : e;
		}
		return t?.audience && (n = await (0, g.exchangePlatformVercelOidcToken)({
			token: n,
			audience: t.audience,
			jti: t.jti,
			skipCache: t.skipCache,
			signal: t.signal,
			expirationBufferMs: t.expirationBufferMs
		})), n;
	}
	async function x() {
		let e = process.env.VERCEL_OIDC_TOKEN_FILE;
		if (!e) return null;
		let t = (await (0, h.readFile)(e, `utf8`)).trim();
		if (!t) throw new y.VercelOidcTokenError(`The Vercel OIDC token file is empty: ${e}`);
		return t;
	}
}));
export { a, c, i, l, o, s, u };
