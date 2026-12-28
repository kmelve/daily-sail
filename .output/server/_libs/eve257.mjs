import { c as c$1 } from "./eve147.mjs";
import { p as p$1 } from "./eve256.mjs";
var n = /* @__PURE__ */ c$1(((e, t) => {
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
		CITY_HEADER_NAME: () => l,
		COUNTRY_HEADER_NAME: () => u,
		EMOJI_FLAG_UNICODE_STARTING_POSITION: () => _,
		IP_HEADER_NAME: () => d,
		LATITUDE_HEADER_NAME: () => f,
		LONGITUDE_HEADER_NAME: () => p,
		POSTAL_CODE_HEADER_NAME: () => h,
		REGION_HEADER_NAME: () => m,
		REQUEST_ID_HEADER_NAME: () => g,
		geolocation: () => b,
		ipAddress: () => y
	}), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	let l = `x-vercel-ip-city`, u = `x-vercel-ip-country`, d = `x-real-ip`, f = `x-vercel-ip-latitude`, p = `x-vercel-ip-longitude`, m = `x-vercel-ip-country-region`, h = `x-vercel-ip-postal-code`, g = `x-vercel-id`, _ = 127397;
	function v(e, t) {
		return e.get(t) ?? void 0;
	}
	function y(e) {
		return v(`headers` in e && typeof e.headers?.get == `function` ? e.headers : e, d);
	}
	function b(e) {
		var t;
		return {
			city: function(e, t) {
				let n = v(e.headers, t);
				return n ? decodeURIComponent(n) : void 0;
			}(e, l),
			country: v(e.headers, u),
			flag: function(e) {
				let t = (/* @__PURE__ */ RegExp(`^[A-Z]{2}$`)).test(e);
				if (e && t) return String.fromCodePoint(...e.split(``).map((e) => _ + e.charCodeAt(0)));
			}(v(e.headers, u)),
			countryRegion: v(e.headers, m),
			region: (t = v(e.headers, g)) ? t.split(`:`)[0] : `dev1`,
			latitude: v(e.headers, f),
			longitude: v(e.headers, p),
			postalCode: v(e.headers, h)
		};
	}
})), r = /* @__PURE__ */ c$1(((e, t) => {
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
	o(c, { getEnv: () => l }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	let l = (e = process.env) => ({
		VERCEL: u(e, `VERCEL`),
		CI: u(e, `CI`),
		VERCEL_ENV: u(e, `VERCEL_ENV`),
		VERCEL_URL: u(e, `VERCEL_URL`),
		VERCEL_BRANCH_URL: u(e, `VERCEL_BRANCH_URL`),
		VERCEL_PROJECT_PRODUCTION_URL: u(e, `VERCEL_PROJECT_PRODUCTION_URL`),
		VERCEL_REGION: u(e, `VERCEL_REGION`),
		VERCEL_DEPLOYMENT_ID: u(e, `VERCEL_DEPLOYMENT_ID`),
		VERCEL_SKEW_PROTECTION_ENABLED: u(e, `VERCEL_SKEW_PROTECTION_ENABLED`),
		VERCEL_AUTOMATION_BYPASS_SECRET: u(e, `VERCEL_AUTOMATION_BYPASS_SECRET`),
		VERCEL_GIT_PROVIDER: u(e, `VERCEL_GIT_PROVIDER`),
		VERCEL_GIT_REPO_SLUG: u(e, `VERCEL_GIT_REPO_SLUG`),
		VERCEL_GIT_REPO_OWNER: u(e, `VERCEL_GIT_REPO_OWNER`),
		VERCEL_GIT_REPO_ID: u(e, `VERCEL_GIT_REPO_ID`),
		VERCEL_GIT_COMMIT_REF: u(e, `VERCEL_GIT_COMMIT_REF`),
		VERCEL_GIT_COMMIT_SHA: u(e, `VERCEL_GIT_COMMIT_SHA`),
		VERCEL_GIT_COMMIT_MESSAGE: u(e, `VERCEL_GIT_COMMIT_MESSAGE`),
		VERCEL_GIT_COMMIT_AUTHOR_LOGIN: u(e, `VERCEL_GIT_COMMIT_AUTHOR_LOGIN`),
		VERCEL_GIT_COMMIT_AUTHOR_NAME: u(e, `VERCEL_GIT_COMMIT_AUTHOR_NAME`),
		VERCEL_GIT_PREVIOUS_SHA: u(e, `VERCEL_GIT_PREVIOUS_SHA`),
		VERCEL_GIT_PULL_REQUEST_ID: u(e, `VERCEL_GIT_PULL_REQUEST_ID`)
	}), u = (e, t) => {
		let n = e[t];
		return n === `` ? void 0 : n;
	};
})), i = /* @__PURE__ */ c$1(((e, t) => {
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
})), a = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, { getDeadline: () => d }), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = i();
	function d() {
		let e = (0, u.getContext)().deadline;
		if (e === void 0) return;
		let t = new Date(e);
		if (!isNaN(t.getTime())) return t;
	}
})), o = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, { waitUntil: () => d }), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = i();
	let d = (e) => {
		if (typeof e != `object` || !e || typeof e.then != `function`) throw TypeError(`waitUntil can only be called with a Promise, got ${typeof e}`);
		return (0, u.getContext)().waitUntil?.(e);
	};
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
	o(c, { metric: () => d }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	let l = Symbol.for(`@vercel/rusty-runtime-ipc`), u = /* @__PURE__ */ new Set([
		`ENOENT`,
		`ENXIO`,
		`EPIPE`,
		`EAGAIN`
	]);
	function d(e, t, n) {
		let r = globalThis[l];
		r?.sendMetric ? r.sendMetric(e, t, n) : function(e, t, n) {
			let r = globalThis.process?.env?.VERCEL_CUSTOM_METRICS_PATH;
			if (!r) return;
			let i = new TextEncoder().encode(`${JSON.stringify({
				name: e,
				value: t,
				tags: n
			})}
`);
			if (i.byteLength > 4096) throw RangeError(`metric(): "${e}" is ${i.byteLength} bytes as a JSON line. The limit in a daemon is 4096 bytes.`);
			let a = function() {
				try {
					return globalThis.process.getBuiltinModule?.(`node:fs`);
				} catch {}
			}();
			if (a) try {
				let e = a.openSync(r, a.constants.O_WRONLY | a.constants.O_NONBLOCK);
				try {
					a.writeSync(e, i);
				} finally {
					a.closeSync(e);
				}
			} catch (e) {
				if (!u.has(e.code ?? ``)) throw e;
			}
		}(e, t, n);
	}
})), c = /* @__PURE__ */ c$1(((e, t) => {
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
		if (e?.request?.headers) {
			if (!(e.request.headers instanceof Headers)) throw Error(`request.headers must be an instance of Headers`);
			let n = [];
			for (let [r, i] of e.request.headers) t.set(`x-middleware-request-` + r, i), n.push(r);
			t.set(`x-middleware-override-headers`, n.join(`,`));
		}
	}
	function u(e, t) {
		let n = new Headers(t?.headers ?? {});
		return n.set(`x-middleware-rewrite`, String(e)), l(t, n), new Response(null, {
			...t,
			headers: n
		});
	}
	function d(e) {
		let t = new Headers(e?.headers ?? {});
		return t.set(`x-middleware-next`, `1`), l(e, t), new Response(null, {
			...e,
			headers: t
		});
	}
	o(c, {
		next: () => d,
		rewrite: () => u
	}), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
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
	o(c, { InMemoryCache: () => l }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	var l = class {
		constructor() {
			this.cache = {};
		}
		async get(e) {
			let t = this.cache[e];
			return t ? t.ttl && t.lastModified + t.ttl * 1e3 < Date.now() ? (await this.delete(e), null) : JSON.parse(t.value) : null;
		}
		async set(e, t, n) {
			let r = JSON.stringify(t ?? null);
			this.cache[e] = {
				value: r,
				lastModified: Date.now(),
				ttl: n?.ttl,
				tags: new Set(n?.tags || [])
			};
		}
		async delete(e) {
			delete this.cache[e];
		}
		async expireTag(e) {
			let t = Array.isArray(e) ? e : [e];
			for (let e in this.cache) if (Object.prototype.hasOwnProperty.call(this.cache, e)) {
				let n = this.cache[e];
				t.some((e) => n.tags.has(e)) && delete this.cache[e];
			}
		}
	};
})), u = /* @__PURE__ */ c$1(((e, t) => {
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
	o(c, { BuildCache: () => u }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	var l = f(), u = class {
		constructor({ endpoint: e, headers: t, onError: n, timeout: r = 500 }) {
			this.get = async (e) => {
				let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeout);
				try {
					let r = await fetch(`${this.endpoint}${e}`, {
						headers: this.headers,
						method: `GET`,
						signal: t.signal
					});
					if (r.status === 404) return clearTimeout(n), null;
					if (r.status === 200) {
						if (r.headers.get(l.HEADERS_VERCEL_CACHE_STATE) !== l.PkgCacheState.Fresh) return r.body?.cancel?.(), clearTimeout(n), null;
						let e = await r.json();
						return clearTimeout(n), e;
					}
					throw clearTimeout(n), Error(`Failed to get cache: ${r.statusText}`);
				} catch (e) {
					if (clearTimeout(n), e.name === `AbortError`) {
						let t = /* @__PURE__ */ Error(`Cache request timed out after ${this.timeout}ms`);
						t.stack = e.stack, this.onError?.(t);
					} else this.onError?.(e);
					return null;
				}
			}, this.set = async (e, t, n) => {
				let r = new AbortController(), i = setTimeout(() => r.abort(), this.timeout);
				try {
					let a = {};
					n?.ttl && (a[l.HEADERS_VERCEL_REVALIDATE] = n.ttl.toString()), n?.tags && n.tags.length > 0 && (a[l.HEADERS_VERCEL_CACHE_TAGS] = n.tags.join(`,`)), n?.name && (a[l.HEADERS_VERCEL_CACHE_ITEM_NAME] = n.name);
					let o = await fetch(`${this.endpoint}${e}`, {
						method: `POST`,
						headers: {
							...this.headers,
							...a
						},
						body: JSON.stringify(t),
						signal: r.signal
					});
					if (clearTimeout(i), o.status !== 200) throw Error(`Failed to set cache: ${o.status} ${o.statusText}`);
				} catch (e) {
					if (clearTimeout(i), e.name === `AbortError`) {
						let t = /* @__PURE__ */ Error(`Cache request timed out after ${this.timeout}ms`);
						t.stack = e.stack, this.onError?.(t);
					} else this.onError?.(e);
				}
			}, this.delete = async (e) => {
				let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeout);
				try {
					let r = await fetch(`${this.endpoint}${e}`, {
						method: `DELETE`,
						headers: this.headers,
						signal: t.signal
					});
					if (clearTimeout(n), r.status !== 200) throw Error(`Failed to delete cache: ${r.statusText}`);
				} catch (e) {
					if (clearTimeout(n), e.name === `AbortError`) {
						let t = /* @__PURE__ */ Error(`Cache request timed out after ${this.timeout}ms`);
						t.stack = e.stack, this.onError?.(t);
					} else this.onError?.(e);
				}
			}, this.expireTag = async (e) => {
				let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeout);
				try {
					Array.isArray(e) && (e = e.join(`,`));
					let r = await fetch(`${this.endpoint}revalidate?tags=${e}`, {
						method: `POST`,
						headers: this.headers,
						signal: t.signal
					});
					if (clearTimeout(n), r.status !== 200) throw Error(`Failed to revalidate tag: ${r.statusText}`);
				} catch (e) {
					if (clearTimeout(n), e.name === `AbortError`) {
						let t = /* @__PURE__ */ Error(`Cache request timed out after ${this.timeout}ms`);
						t.stack = e.stack, this.onError?.(t);
					} else this.onError?.(e);
				}
			}, this.endpoint = e, this.headers = t, this.onError = n, this.timeout = r;
		}
	};
})), d = /* @__PURE__ */ c$1(((e, t) => {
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
	o(c, { sha256Hex: () => d }), t.exports = ((e) => s(n({}, `__esModule`, { value: !0 }), e))(c);
	let l = globalThis.process?.getBuiltinModule?.(`node:crypto`), u = new TextEncoder();
	function d(e) {
		return l ? l.hash(`sha256`, e) : crypto.subtle.digest(`SHA-256`, u.encode(e)).then((e) => function(e) {
			let t = ``;
			for (let n = 0; n < e.length; n++) t += e[n].toString(16).padStart(2, `0`);
			return t;
		}(new Uint8Array(e)));
	}
})), f = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, f = {};
	s(f, {
		HEADERS_VERCEL_CACHE_ITEM_NAME: () => T,
		HEADERS_VERCEL_CACHE_STATE: () => S,
		HEADERS_VERCEL_CACHE_TAGS: () => w,
		HEADERS_VERCEL_REVALIDATE: () => C,
		PkgCacheState: () => x,
		getCache: () => y
	}), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(f);
	var p = i(), m = l(), h = u();
	let g = d().sha256Hex, _ = null, v = null, y = (e) => function(e, t) {
		return {
			get: async (n) => e().get(await t(n)),
			set: async (n, r, i) => e().set(await t(n), r, {
				...i,
				name: i?.name ?? n
			}),
			delete: async (n) => e().delete(await t(n)),
			expireTag: (t) => e().expireTag(t)
		};
	}(() => (0, p.getContext)().cache ? (0, p.getContext)().cache : function(e) {
		if (_ ||= new m.InMemoryCache(), process.env.RUNTIME_CACHE_DISABLE_BUILD_CACHE === `true`) return e && console.log(`Using InMemoryCache as build cache is disabled`), _;
		let { RUNTIME_CACHE_ENDPOINT: t, RUNTIME_CACHE_HEADERS: n } = process.env;
		if (e && console.log(`Runtime cache environment variables:`, {
			RUNTIME_CACHE_ENDPOINT: t,
			RUNTIME_CACHE_HEADERS: n
		}), !t || !n) return b ||= (console.warn(`Runtime Cache unavailable in this environment. Falling back to in-memory cache.`), !0), _;
		if (!v) {
			let e = {};
			try {
				e = JSON.parse(n);
			} catch (e) {
				return console.error(`Failed to parse RUNTIME_CACHE_HEADERS:`, e), _;
			}
			let r = 500;
			if (process.env.RUNTIME_CACHE_TIMEOUT) {
				let e = parseInt(process.env.RUNTIME_CACHE_TIMEOUT, 10);
				!isNaN(e) && e > 0 ? r = e : console.warn(`Invalid RUNTIME_CACHE_TIMEOUT value: "${process.env.RUNTIME_CACHE_TIMEOUT}". Using default: ${r}ms`);
			}
			v = new h.BuildCache({
				endpoint: t,
				headers: e,
				onError: (e) => console.error(e),
				timeout: r
			});
		}
		return v;
	}(process.env.SUSPENSE_CACHE_DEBUG === `true`), function(e) {
		let t = e?.keyHashFunction || g;
		return async (n) => {
			let r = await t(n);
			if (!e?.namespace) return r;
			let i = e.namespaceSeparator || `$`;
			return `${e.namespace}${i}${r}`;
		};
	}(e)), b = !1;
	var x = /* @__PURE__ */ ((e) => (e.Fresh = `fresh`, e.Stale = `stale`, e.Expired = `expired`, e.NotFound = `notFound`, e.Error = `error`, e))(x || {});
	let S = `x-vercel-cache-state`, C = `x-vercel-revalidate`, w = `x-vercel-cache-tags`, T = `x-vercel-cache-item-name`;
})), p = /* @__PURE__ */ c$1(((e, t) => {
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
		attachDatabasePool: () => E,
		experimental_attachDatabasePool: () => D
	}), t.exports = ((e) => l(n({}, `__esModule`, { value: !0 }), e))(u);
	var d = i(), f = a();
	let p = !!process.env.DEBUG;
	function m(e) {
		if (typeof e != `function`) return !1;
		let { options: t } = e;
		return typeof t == `object` && !!t && `idle_timeout` in t;
	}
	function h() {
		let e = (0, d.getContext)();
		return {
			waitUntil: e.waitUntil?.bind(e),
			deadline: (0, f.getDeadline)()?.getTime()
		};
	}
	let g = /* @__PURE__ */ new WeakMap(), _ = /* @__PURE__ */ new WeakSet();
	function v() {
		return !!process.env.VERCEL_URL && !!process.env.VERCEL_REGION;
	}
	function y(e, t = h()) {
		if (!v()) return;
		if (!t?.waitUntil) {
			console.warn(`Pool release event triggered outside of request scope.`);
			return;
		}
		let { waitUntil: n } = t, r = t.deadline ?? Date.now() + 9e5, i = g.get(e);
		i && (i.deadline > r && (n = i.waitUntil, r = i.deadline), clearTimeout(i.timeout), i.resolve());
		let a = `options` in e && e.options && `maxIdleTimeMS` in e.options ? 200 : 100, o = Math.min(function(e) {
			if (m(e)) return (e.options.idle_timeout || 0) * 1e3;
			if (`options` in e && e.options) {
				if (`idleTimeoutMillis` in e.options) return typeof e.options.idleTimeoutMillis == `number` ? e.options.idleTimeoutMillis : 1e4;
				if (`maxIdleTimeMS` in e.options) return typeof e.options.maxIdleTimeMS == `number` ? e.options.maxIdleTimeMS : 0;
				if (`status` in e) return 5e3;
				if (`connect` in e && `execute` in e) return 3e4;
			}
			if (`config` in e && e.config) {
				if (`connectionConfig` in e.config && e.config.connectionConfig) return e.config.connectionConfig.idleTimeout || 6e4;
				if (`idleTimeout` in e.config) return typeof e.config.idleTimeout == `number` ? e.config.idleTimeout : 6e4;
			}
			return `poolTimeout` in e ? typeof e.poolTimeout == `number` ? e.poolTimeout : 6e4 : `idleTimeout` in e ? typeof e.idleTimeout == `number` ? e.idleTimeout : 0 : 1e4;
		}(e) + a, Math.max(100, r - Date.now() - 1e3)), s = new Promise((t) => {
			let i = setTimeout(() => {
				g.get(e)?.timeout === i && g.delete(e), t(), p && console.log(`Database pool idle timeout reached. Releasing connections.`);
			}, o);
			g.set(e, {
				timeout: i,
				resolve: t,
				waitUntil: n,
				deadline: r
			});
		});
		n(s);
	}
	let b = /* @__PURE__ */ new Set(), x = /* @__PURE__ */ new WeakMap(), S = /* @__PURE__ */ new Map(), C = !1, w = !1;
	function T(e) {
		for (let t of e.pools) y(t, e.request);
	}
	function E(e) {
		if (m(e)) (function(e) {
			for (let t of b) if (t.deref() === e) return;
			if (e.stats === void 0) throw Error(`Unsupported postgres.js version. attachDatabasePool requires postgres.js v4 or later.`);
			if (!e.options.idle_timeout) {
				console.warn(`postgres.js pool has no idle_timeout set, so idle connections are never closed. Set idle_timeout to use attachDatabasePool.`);
				return;
			}
			if (!v()) return;
			let t = function() {
				let e = (typeof process > `u` ? void 0 : process)?.getBuiltinModule?.(`node:diagnostics_channel`);
				return typeof e?.tracingChannel == `function` ? e : void 0;
			}();
			t ? (b.add(new WeakRef(e)), function(e) {
				C || (C = !0, e.tracingChannel(`postgres:query`).subscribe({
					start(e) {
						x.set(e, h());
					},
					asyncEnd(e) {
						let t = x.get(e);
						x.delete(e);
						let { connection: n } = e;
						if (n == null || !t) return;
						let r = S.get(n);
						if (r) r.request = t;
						else {
							let i = function(e) {
								let t = [];
								for (let n of b) {
									let r = n.deref();
									if (!r) {
										b.delete(n);
										continue;
									}
									if (r.stats?.connections === 0) continue;
									let { database: i, user: a, host: o, port: s } = r.options;
									i !== e.database || e.user != null && typeof a == `string` && a !== e.user || e.host != null && Array.isArray(o) && !o.some((t, n) => t === e.host && (e.port == null || !Array.isArray(s) || (s[n] || s[0]) === e.port)) || t.push(r);
								}
								return t;
							}(e);
							if (i.length === 0) return;
							i.length > 1 && !w && (w = !0, console.warn(`Multiple attached postgres.js pools share the same database, user, host, and port. The function may stay alive longer than necessary.`)), r = {
								pools: i,
								database: e.database,
								request: t
							}, S.set(n, r);
						}
						t.waitUntil && T(r);
					}
				}), e.subscribe(`postgres:pool`, (e) => {
					let { event: t, connection: n, database: r } = e ?? {};
					if (n == null) return;
					if (t === `close`) {
						S.delete(n);
						return;
					}
					if (t !== `idle`) return;
					let i = S.get(n);
					i && i.database === r && (p && console.log(`postgres.js connection idle`), T(i));
				}));
			}(t)) : console.warn(`attachDatabasePool could not load node:diagnostics_channel, which postgres.js support requires.`);
		})(e);
		else if (`on` in e && e.on && `options` in e && `idleTimeoutMillis` in e.options) {
			if (_.has(e)) return;
			let t = function(e) {
				if (typeof e.connect != `function`) return;
				let t = /* @__PURE__ */ new WeakMap(), n = e.connect.bind(e);
				return e.connect = function(e) {
					let r = h();
					return e ? n(function(...n) {
						let [i, a] = n;
						!i && a && t.set(a, r), e.apply(this, n);
					}) : n().then((e) => (t.set(e, r), e));
				}, t;
			}(e);
			e.on(`release`, (n, r) => {
				p && console.log(`Client released from pool`);
				let i = t ? (r && t.get(r)) ?? null : h();
				r && t?.delete(r), y(e, i);
			}), _.add(e);
		} else if (`on` in e && e.on && `config` in e && e.config && `connectionConfig` in e.config) e.on(`release`, () => {
			p && console.log(`MySQL client released from pool`), y(e);
		});
		else if (`on` in e && e.on && `config` in e && e.config && `idleTimeout` in e.config) e.on(`release`, () => {
			p && console.log(`MySQL2/MariaDB client released from pool`), y(e);
		});
		else if (`on` in e && e.on && `options` in e && e.options && `maxIdleTimeMS` in e.options) e.on(`connectionCheckedIn`, () => {
			p && console.log(`MongoDB connection checked in`), y(e);
		});
		else if (`on` in e && e.on && `options` in e && e.options && `socket` in e.options) e.on(`end`, () => {
			p && console.log(`Redis connection ended`), y(e);
		});
		else throw Error(`Unsupported database pool type`);
	}
	let D = E;
})), m = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, {
		dangerouslyDeleteBySrcImage: () => m,
		dangerouslyDeleteByTag: () => f,
		invalidateBySrcImage: () => p,
		invalidateByTag: () => d
	}), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = i();
	let d = (e) => {
		let t = (0, u.getContext)().purge;
		return t ? t.invalidateByTag(e) : Promise.resolve();
	}, f = (e, t) => {
		let n = (0, u.getContext)().purge;
		return n ? n.dangerouslyDeleteByTag(e, t) : Promise.resolve();
	}, p = (e) => {
		let t = (0, u.getContext)().purge;
		return t ? t.invalidateBySrcImage(e) : Promise.resolve();
	}, m = (e, t) => {
		let n = (0, u.getContext)().purge;
		return n ? n.dangerouslyDeleteBySrcImage(e, t) : Promise.resolve();
	};
})), h = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, { addCacheTag: () => d }), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = i();
	let d = (e) => {
		let t = (0, u.getContext)().addCacheTag;
		return t ? t(e) : Promise.resolve();
	};
})), g = /* @__PURE__ */ c$1(((e, t) => {
	var n = Object.defineProperty, r = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.prototype.hasOwnProperty, s = (e, t) => {
		for (var r in t) n(e, r, {
			get: t[r],
			enumerable: !0
		});
	}, c = (e, t, i, s) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of a(t)) !o.call(e, c) && c !== i && n(e, c, {
			get: () => t[c],
			enumerable: !(s = r(t, c)) || s.enumerable
		});
		return e;
	}, l = {};
	s(l, {
		experimental_upgradeWebSocket: () => p,
		upgradeWebSocket: () => f
	}), t.exports = ((e) => c(n({}, `__esModule`, { value: !0 }), e))(l);
	var u = i();
	async function d() {
		try {
			return (await import("./_71.mjs").then((e) => (e.n(), e.r))).WebSocketServer;
		} catch {
			throw Error(`The "ws" package is required for upgradeWebSocket(). Install it with: npm install ws`);
		}
	}
	async function f(e, t = {}) {
		let n = (0, u.getContext)();
		if (typeof n.upgradeWebSocket != `function`) throw Error(`upgradeWebSocket is not available in the current runtime environment. This feature requires a Vercel runtime that supports WebSocket upgrades.`);
		let r = await d(), { req: i, socket: a, head: o } = n.upgradeWebSocket(), s = new r({
			noServer: !0,
			maxPayload: t.maxPayload ?? 262144
		}), c = await new Promise((e, t) => {
			let n = () => {
				a.removeListener(`error`, l), a.removeListener(`close`, u);
			}, r = (e) => {
				if (n(), e instanceof Error) {
					t(e);
					return;
				}
				let r = /* @__PURE__ */ Error(`WebSocket upgrade failed`);
				r.cause = e, t(r);
			}, c = (t) => {
				n(), e(t);
			}, l = (e) => r(e), u = () => r(/* @__PURE__ */ Error(`socket closed before the WebSocket upgrade completed`));
			a.once(`error`, l), a.once(`close`, u);
			try {
				s.handleUpgrade(i, a, o, c);
			} catch (e) {
				r(e);
			}
		});
		try {
			await e(c);
		} catch (e) {
			throw c.close(1011, `WebSocket handler failed`), e;
		}
		return new Response(null, { status: 204 });
	}
	let p = f;
})), _ = /* @__PURE__ */ c$1(((e, n) => {
	var r = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyNames, s = Object.prototype.hasOwnProperty, c = (e, t) => {
		for (var n in t) r(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, l = (e, t, n, i) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let c of o(t)) !s.call(e, c) && c !== n && r(e, c, {
			get: () => t[c],
			enumerable: !(i = a(t, c)) || i.enumerable
		});
		return e;
	}, u = {};
	c(u, {
		unstable_getAffinityHeaders: () => h,
		unstable_getAffinityId: () => m
	}), n.exports = ((e) => l(r({}, `__esModule`, { value: !0 }), e))(u);
	var d = p$1(), f = i();
	let p = `x-vercel-affinity-id`;
	function m() {
		return (0, f.getContext)().headers?.[p];
	}
	async function h(e) {
		let { affinityId: t, oidc: n } = e;
		if (typeof t != `string` || t.length === 0 || t.length > 256 || /[^\x21-\x7e]/.test(t)) throw TypeError(`affinityId must contain 1 to 256 visible ASCII characters, without spaces`);
		let r = { [p]: t };
		return n === !0 && (r[`x-vercel-trusted-oidc-idp-token`] = await (0, d.getVercelOidcToken)()), r;
	}
}));
var functions_YLjkdshk_default = (/* @__PURE__ */ c$1(((e, t) => {
	var i = Object.defineProperty, l = Object.getOwnPropertyDescriptor, u = Object.getOwnPropertyNames, d = Object.prototype.hasOwnProperty, v = (e, t) => {
		for (var n in t) i(e, n, {
			get: t[n],
			enumerable: !0
		});
	}, y = (e, t, n, r) => {
		if (t && typeof t == `object` || typeof t == `function`) for (let a of u(t)) !d.call(e, a) && a !== n && i(e, a, {
			get: () => t[a],
			enumerable: !(r = l(t, a)) || r.enumerable
		});
		return e;
	}, b = {};
	v(b, {
		addCacheTag: () => A.addCacheTag,
		attachDatabasePool: () => O.attachDatabasePool,
		dangerouslyDeleteBySrcImage: () => k.dangerouslyDeleteBySrcImage,
		dangerouslyDeleteByTag: () => k.dangerouslyDeleteByTag,
		experimental_attachDatabasePool: () => O.experimental_attachDatabasePool,
		experimental_upgradeWebSocket: () => j.experimental_upgradeWebSocket,
		geolocation: () => x.geolocation,
		getCache: () => D.getCache,
		getDeadline: () => C.getDeadline,
		getEnv: () => S.getEnv,
		invalidateBySrcImage: () => k.invalidateBySrcImage,
		invalidateByTag: () => k.invalidateByTag,
		ipAddress: () => x.ipAddress,
		metric: () => T.metric,
		next: () => E.next,
		rewrite: () => E.rewrite,
		unstable_getAffinityHeaders: () => M.unstable_getAffinityHeaders,
		unstable_getAffinityId: () => M.unstable_getAffinityId,
		upgradeWebSocket: () => j.upgradeWebSocket,
		waitUntil: () => w.waitUntil
	}), t.exports = ((e) => y(i({}, `__esModule`, { value: !0 }), e))(b);
	var x = n(), S = r(), C = a(), w = o(), T = s(), E = c(), D = f(), O = p(), k = m(), A = h(), j = g(), M = _();
})))();
export { functions_YLjkdshk_default };
