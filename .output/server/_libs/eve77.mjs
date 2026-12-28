const le = new TextEncoder(), et = new TextDecoder(), M = new TextDecoder(`utf-8`, { fatal: !0 });
function tt(...e) {
	let t = e.reduce((e, { length: t }) => e + t, 0), n = new Uint8Array(t), r = 0;
	for (let t of e) n.set(t, r), r += t.length;
	return n;
}
const i = /[^\x00-\x7f]/;
function a(e) {
	if (typeof e == `string` && e.length >= 128) {
		if (i.test(e)) throw TypeError(`non-ASCII string encountered in encode()`);
		return le.encode(e);
	}
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n++) {
		let r = e.charCodeAt(n);
		if (r > 127) throw TypeError(`non-ASCII string encountered in encode()`);
		t[n] = r;
	}
	return t;
}
function o(e, t = !1) {
	if (Uint8Array.fromBase64) return Uint8Array.fromBase64(e, { alphabet: t ? `base64url` : `base64` });
	if (t) {
		if (e.includes(`+`) || e.includes(`/`)) throw TypeError(`Invalid base64url`);
		e = e.replace(/-/g, `+`).replace(/_/g, `/`);
	}
	let n = atob(e), r = new Uint8Array(n.length);
	for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
	return r;
}
var s = class extends Error {
	static code = `ERR_JOSE_GENERIC`;
	code = `ERR_JOSE_GENERIC`;
	constructor(e, t) {
		super(e, t), this.name = this.constructor.name, Error.captureStackTrace?.(this, this.constructor);
	}
}, c = class extends s {
	static code = `ERR_JWT_CLAIM_VALIDATION_FAILED`;
	code = `ERR_JWT_CLAIM_VALIDATION_FAILED`;
	claim;
	reason;
	payload;
	constructor(e, t, n = `unspecified`, r = `unspecified`) {
		super(e, { cause: {
			claim: n,
			reason: r,
			payload: t
		} }), this.claim = n, this.reason = r, this.payload = t;
	}
}, l = class extends s {
	static code = `ERR_JWT_EXPIRED`;
	code = `ERR_JWT_EXPIRED`;
	claim;
	reason;
	payload;
	constructor(e, t, n = `unspecified`, r = `unspecified`) {
		super(e, { cause: {
			claim: n,
			reason: r,
			payload: t
		} }), this.claim = n, this.reason = r, this.payload = t;
	}
}, u = class extends s {
	static code = `ERR_JOSE_ALG_NOT_ALLOWED`;
	code = `ERR_JOSE_ALG_NOT_ALLOWED`;
}, d = class extends s {
	static code = `ERR_JOSE_NOT_SUPPORTED`;
	code = `ERR_JOSE_NOT_SUPPORTED`;
}, f = class extends s {
	static code = `ERR_JWS_INVALID`;
	code = `ERR_JWS_INVALID`;
}, p = class extends s {
	static code = `ERR_JWT_INVALID`;
	code = `ERR_JWT_INVALID`;
}, m = class extends s {
	static code = `ERR_JWKS_INVALID`;
	code = `ERR_JWKS_INVALID`;
}, h = class extends s {
	static code = `ERR_JWKS_NO_MATCHING_KEY`;
	code = `ERR_JWKS_NO_MATCHING_KEY`;
	constructor(e = `no applicable key found in the JSON Web Key Set`, t) {
		super(e, t);
	}
}, g = class extends s {
	[Symbol.asyncIterator] = async function* () {};
	static code = `ERR_JWKS_MULTIPLE_MATCHING_KEYS`;
	code = `ERR_JWKS_MULTIPLE_MATCHING_KEYS`;
	constructor(e = `multiple matching keys found in the JSON Web Key Set`, t) {
		super(e, t);
	}
}, _ = class extends s {
	static code = `ERR_JWKS_TIMEOUT`;
	code = `ERR_JWKS_TIMEOUT`;
	constructor(e = `request timed out`, t) {
		super(e, t);
	}
}, v = class extends s {
	static code = `ERR_JWS_SIGNATURE_VERIFICATION_FAILED`;
	code = `ERR_JWS_SIGNATURE_VERIFICATION_FAILED`;
	constructor(e = `signature verification failed`, t) {
		super(e, t);
	}
};
function y(e) {
	try {
		return o(typeof e == `string` ? e : et.decode(e), !0);
	} catch (e) {
		throw TypeError(`The input to be decoded is not correctly encoded.`, { cause: e });
	}
}
function b(e) {
	if (typeof e != `object` || !e || Object.prototype.toString.call(e) !== `[object Object]`) return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || Object.getPrototypeOf(t) === null;
}
function x(e) {
	return b(e) && Array.isArray(e.keys) && Array.from(e.keys).every(b);
}
function ee(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (n) for (let e of Object.keys(n)) {
		if (t.has(e)) return !1;
		t.add(e);
	}
	return !0;
}
function te(e, t, n) {
	try {
		return y(e);
	} catch (e) {
		throw new n(`Failed to base64url decode the ${t}`, { cause: e });
	}
}
const ne = {
	__proto__: null,
	b64: !0
}, S = (e, t, n) => {
	let { alg: r } = e;
	if (t.use !== void 0) {
		let e = n === `sign` || n === `verify` ? `sig` : `enc`;
		if (t.use !== e) throw TypeError(`Invalid key for this operation, its "use" must be "${e}" when present`);
	}
	if (t.alg !== void 0 && t.alg !== r) throw TypeError(`Invalid key for this operation, its "alg" must be "${r}" when present`);
	if (Array.isArray(t.key_ops)) {
		let r = n === `encrypt` || n === `decrypt` ? e.ops?.[n === `encrypt` ? 0 : 1] : n;
		if (r && !t.key_ops.includes(r)) throw TypeError(`Invalid key for this operation, its "key_ops" must include "${r}" when present`);
	}
};
async function re(e, t, n) {
	let { alg: r, secret: i } = e, a = n === `decrypt` || n === `sign`, o, s;
	if (i && t instanceof Uint8Array) return t;
	if (b(t)) {
		if (typeof (o = se(t)).kty != `string`) throw ae(r, t, i);
		if (!(i ? o.kty === `oct` && typeof o.k == `string` : o.kty !== `oct` && (a ? o.kty === `AKP` && typeof o.priv == `string` || typeof o.d == `string` : o.d === void 0 && o.priv === void 0))) throw TypeError(i ? `JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present` : `JSON Web Key for this operation must be a ${a ? `private` : `public`} JWK`);
		if (S(e, o, n), o.kty === `oct`) return y(o.k);
		if (!Object.isFrozen(t)) {
			let { key_ops: e } = t;
			Array.isArray(e) && Object.freeze(e), Object.freeze(t);
		}
	} else {
		if (!E(t)) throw ae(r, t, i);
		let e = i ? `secret` : a ? `private` : `public`;
		if (t.type !== e && (i || [
			`secret`,
			`public`,
			`private`
		].includes(t.type))) throw TypeError(`${t[Symbol.toStringTag]} instances must be of type "${e}" for the ${r} algorithm`);
		if (w(t)) return t;
		if ((s = t).type === `secret`) return s.export();
	}
	C ||= /* @__PURE__ */ new WeakMap();
	let c = C.get(t);
	if (c?.[r]) return c[r];
	if (c || C.set(t, c = {}), s && typeof s.toCryptoKey == `function`) {
		let t = s.type === `public`, n = ie[s.asymmetricKeyDetails?.namedCurve], i = e.resolve?.({
			crv: n,
			asymmetricKeyType: s.asymmetricKeyType
		}) ?? e.subtle;
		return c[r] = s.toCryptoKey(i, t, e.usages[+!t]);
	}
	return o ??= s.export({ format: `jwk` }), o.alg = r, c[r] = await A(e, o);
}
let C;
const ie = {
	__proto__: null,
	prime256v1: `P-256`,
	secp384r1: `P-384`,
	secp521r1: `P-521`
}, w = (e) => {
	if (e?.[Symbol.toStringTag] === `CryptoKey`) return !0;
	try {
		return e instanceof CryptoKey;
	} catch {
		return !1;
	}
}, T = (e) => e?.[Symbol.toStringTag] === `KeyObject`, E = (e) => w(e) || T(e);
function D(e, t, ...n) {
	if (n.length > 2) {
		let t = n.pop();
		e += `one of type ${n.join(`, `)}, or ${t}.`;
	} else n.length === 2 ? e += `one of type ${n[0]} or ${n[1]}.` : e += `of type ${n[0]}.`;
	return t == null ? e += ` Received ${t}` : typeof t == `function` && t.name ? e += ` Received function ${t.name}` : typeof t == `object` && t && t.constructor?.name && (e += ` Received an instance of ${t.constructor.name}`), e;
}
function ae(e, t, n) {
	let r = [
		`CryptoKey`,
		`KeyObject`,
		`JSON Web Key`
	];
	return n && r.push(`Uint8Array`), TypeError(D(`Key for the ${e} algorithm must be `, t, ...r));
}
const O = (e, t = `algorithm.name`) => /* @__PURE__ */ TypeError(`CryptoKey does not support this operation, its ${t} must be ${e}`);
function oe(e) {
	return {
		__proto__: null,
		...e
	};
}
function se(e) {
	let t = oe(e);
	if (t.ext !== void 0 && typeof t.ext != `boolean`) throw TypeError(`"ext" (Extractable) Parameter must be a boolean`);
	if (t.key_ops !== void 0) {
		let e = t.key_ops, n = Array.isArray(e) ? [...e] : void 0;
		if (!n || n.some((e) => typeof e != `string`) || new Set(n).size !== n.length) throw TypeError(`"key_ops" (Key Operations) Parameter must be an array of unique strings`);
		t.key_ops = n;
	}
	return t;
}
async function A(e, t, n) {
	if (!e.kty.includes(t.kty)) throw new d(`Invalid or unsupported JWK "alg" (Algorithm) Parameter value`);
	let r = e.resolve?.({
		kty: t.kty,
		crv: t.crv
	}) ?? e.subtle, i = !!(t.d || t.priv), a = {
		...t,
		ext: n ?? t.ext
	};
	return a.kty !== `AKP` && delete a.alg, delete a.use, crypto.subtle.importKey(`jwk`, a, r, a.ext ?? !i, t.key_ops ?? e.usages[+!!i]);
}
async function ce(e, t, n, r = !1) {
	return e instanceof Uint8Array && (e = await crypto.subtle.importKey(`raw`, e, t, r, [n])), function(e, t, n) {
		let r = e.algorithm;
		if (r.name !== t.name) throw O(t.name);
		if (t.hash && r.hash?.name !== t.hash) throw O(t.hash, `algorithm.hash`);
		if (t.namedCurve && r.namedCurve !== t.namedCurve) throw O(t.namedCurve, `algorithm.namedCurve`);
		if (t.length !== void 0 && r.length !== t.length) throw O(t.length, `algorithm.length`);
		if (n && !e.usages.includes(n)) throw TypeError(`CryptoKey does not support this operation, its usages must include ${n}.`);
	}(e, t, n), e;
}
function e(e) {
	let t = { __proto__: null };
	for (let n in e) t[n] = {
		...e[n],
		alg: n
	};
	return t;
}
const ue = [[`encrypt`, `wrapKey`], [`decrypt`, `unwrapKey`]], de = [[], [`deriveBits`]], j = [[], []];
function t(e) {
	return {
		kty: [`RSA`],
		mode: `key-encryption`,
		subtle: {
			name: `RSA-OAEP`,
			hash: `SHA-${e}`
		},
		usages: ue,
		ops: [`wrapKey`, `unwrapKey`]
	};
}
function n(e) {
	return {
		kty: [`EC`, `OKP`],
		mode: e,
		subtle: { name: `ECDH` },
		resolve: ({ kty: e, crv: t, asymmetricKeyType: n }) => {
			if (t === `X25519` || n === `x25519`) return { name: `X25519` };
			if (e === `OKP`) throw new d(`Invalid or unsupported JWK "alg" (Algorithm) Parameter value`);
			return {
				name: `ECDH`,
				namedCurve: t
			};
		},
		usages: de,
		ops: [void 0, `deriveBits`]
	};
}
function r(e, t = !1) {
	return {
		kty: [`oct`],
		mode: `key-wrapping`,
		secret: !0,
		subtle: {
			name: t ? `AES-GCM` : `AES-KW`,
			length: e
		},
		usages: j,
		ops: t ? [`encrypt`, `decrypt`] : [`wrapKey`, `unwrapKey`]
	};
}
function N() {
	return {
		kty: [`oct`],
		mode: `key-wrapping`,
		secret: !0,
		subtle: { name: `PBKDF2` },
		usages: j,
		ops: [`deriveBits`, `deriveBits`]
	};
}
e({
	dir: {
		kty: [`oct`],
		mode: `direct-encryption`,
		secret: !0,
		subtle: { name: `AES-GCM` },
		usages: j,
		ops: [`encrypt`, `decrypt`]
	},
	"RSA-OAEP": t(1),
	"RSA-OAEP-256": t(256),
	"RSA-OAEP-384": t(384),
	"RSA-OAEP-512": t(512),
	"ECDH-ES": n(`direct-key-agreement`),
	"ECDH-ES+A128KW": n(`key-agreement-with-key-wrapping`),
	"ECDH-ES+A192KW": n(`key-agreement-with-key-wrapping`),
	"ECDH-ES+A256KW": n(`key-agreement-with-key-wrapping`),
	A128KW: r(128),
	A192KW: r(192),
	A256KW: r(256),
	A128GCMKW: r(128, !0),
	A192GCMKW: r(192, !0),
	A256GCMKW: r(256, !0),
	"PBES2-HS256+A128KW": N(),
	"PBES2-HS384+A192KW": N(),
	"PBES2-HS512+A256KW": N()
});
const rt = [`encrypt`, `decrypt`];
function P(e, t = !1) {
	return {
		kty: [`oct`],
		secret: !0,
		subtle: {
			name: t ? `AES-CBC` : `AES-GCM`,
			length: e
		},
		usages: j,
		ops: rt,
		cekBits: e,
		ivBits: t ? 128 : 96,
		cbc: t
	};
}
e({
	A128GCM: P(128),
	A192GCM: P(192),
	A256GCM: P(256),
	"A128CBC-HS256": P(256, !0),
	"A192CBC-HS384": P(384, !0),
	"A256CBC-HS512": P(512, !0)
});
const F = [[`verify`], [`sign`]];
function I(e) {
	let t = {
		name: `HMAC`,
		hash: `SHA-${e}`
	};
	return {
		kty: [`oct`],
		secret: !0,
		subtle: t,
		signing: t,
		usages: F
	};
}
function L(e, t) {
	let n = {
		name: t ? `RSA-PSS` : `RSASSA-PKCS1-v1_5`,
		hash: `SHA-${e}`
	};
	return {
		kty: [`RSA`],
		subtle: n,
		signing: t ? {
			...n,
			saltLength: t
		} : n,
		usages: F,
		minRsaBits: 2048
	};
}
function R(e, t) {
	return {
		kty: [`EC`],
		crv: e,
		subtle: {
			name: `ECDSA`,
			namedCurve: e
		},
		signing: {
			name: `ECDSA`,
			hash: `SHA-${t}`
		},
		usages: F
	};
}
function z() {
	let e = { name: `Ed25519` };
	return {
		kty: [`OKP`],
		crv: `Ed25519`,
		subtle: e,
		signing: e,
		usages: F
	};
}
function B(e) {
	let t = { name: `ML-DSA-${e}` };
	return {
		kty: [`AKP`],
		subtle: t,
		signing: t,
		usages: F
	};
}
const V = e({
	HS256: I(256),
	HS384: I(384),
	HS512: I(512),
	RS256: L(256),
	RS384: L(384),
	RS512: L(512),
	PS256: L(256, 32),
	PS384: L(384, 48),
	PS512: L(512, 64),
	ES256: R(`P-256`, 256),
	ES384: R(`P-384`, 384),
	ES512: R(`P-521`, 512),
	EdDSA: z(),
	Ed25519: z(),
	"ML-DSA-44": B(44),
	"ML-DSA-65": B(65),
	"ML-DSA-87": B(87)
});
function it(e) {
	try {
		return a(e);
	} catch (e) {
		throw new f(`JWS Compact Serialization payload must use only ASCII characters`, { cause: e });
	}
}
async function at(e, t, n, r, i) {
	var o;
	let { protected: s, header: c, payload: l } = e, p = i ?? ((o = s) === void 0 ? {} : function(e, t, n) {
		let r;
		try {
			r = JSON.parse(M.decode(y(e)));
		} catch (e) {
			throw new t(n, { cause: e });
		}
		if (!b(r)) throw new t(n);
		return r;
	}(o, f, `JWS Protected Header is invalid`));
	if (!ee(p, c)) throw new f(`JWS Protected and JWS Unprotected Header Parameter names must be disjoint`);
	let m = {
		...p,
		...c
	}, h = function(e, t) {
		if (t.includes(`b64`)) {
			let t = e.b64;
			if (typeof t != `boolean`) throw new f(`The "b64" (base64url-encode payload) Header Parameter must be a boolean`);
			return t;
		}
		return !0;
	}(p, function(e, t, n, r, i) {
		if (i.crit !== void 0 && r?.crit === void 0) throw new e(`"crit" (Critical) Header Parameter MUST be integrity protected`);
		if (!r || r.crit === void 0) return [];
		if (!Array.isArray(r.crit) || r.crit.length === 0 || r.crit.some((e) => typeof e != `string` || e.length === 0)) throw new e(`"crit" (Critical) Header Parameter MUST be an array of non-empty strings when present`);
		let a = n === void 0 ? t : {
			__proto__: null,
			...n,
			...t
		};
		for (let t of r.crit) {
			if (!(t in a)) throw new d(`Extension Header Parameter "${t}" is not recognized`);
			if (!Object.hasOwn(i, t) || i[t] === void 0) throw new e(`Extension Header Parameter "${t}" is missing`);
			if (a[t] && (!Object.hasOwn(r, t) || r[t] === void 0)) throw new e(`Extension Header Parameter "${t}" MUST be integrity protected`);
		}
		return r.crit;
	}(f, ne, t[1], p, m)), { alg: g } = m;
	if (typeof g != `string` || !g) throw new f(`JWS "alg" (Algorithm) Header Parameter missing or invalid`);
	if (t[0] && !t[0].has(g)) throw new u(`"alg" (Algorithm) Header Parameter value not allowed`);
	if (h) {
		if (typeof l != `string`) throw new f(`JWS Payload must be a string`);
	} else if (typeof l != `string` && !(l instanceof Uint8Array)) throw new f(`JWS Payload must be a string or an Uint8Array instance`);
	let _ = h || typeof l != `string` ? l : r(l), x = !1;
	typeof n == `function` && (n = await n(p, e), x = !0);
	let S = function(e) {
		let t = typeof e == `string` ? V[e] : void 0;
		if (!t) throw new d(`alg ${e} is not supported either by JOSE or your javascript runtime`);
		return t;
	}(g), C = tt(s === void 0 ? /* @__PURE__ */ new Uint8Array() : a(s), a(`.`), typeof _ == `string` ? t[2] ??= function(e, t, n) {
		try {
			return a(e);
		} catch (e) {
			throw new n(`The ${t} is not a valid base64url string`, { cause: e });
		}
	}(_, `payload`, f) : _), ie = te(e.signature, `signature`, f), w = await re(S, n, `verify`), T = await ce(w, S.subtle, `verify`);
	S.minRsaBits && function(e, t) {
		let { modulusLength: n } = t.algorithm;
		if (typeof n != `number` || n < 2048) throw TypeError(`${e} requires key modulusLength to be 2048 bits or larger`);
	}(S.alg, T);
	let E = !1;
	try {
		E = await crypto.subtle.verify(S.signing, T, ie, C);
	} catch (e) {
		throw new v(void 0, { cause: e });
	}
	if (!E) throw new v();
	let D = { payload: typeof _ == `string` ? te(_, `payload`, f) : _ };
	return s !== void 0 && (D.protectedHeader = p), c !== void 0 && (D.unprotectedHeader = c), x ? [{
		...D,
		key: w
	}, h] : [D, h];
}
async function ot(e, t, n) {
	if (e instanceof Uint8Array && (e = et.decode(e)), typeof e != `string`) throw new f(`Compact JWS must be a string or Uint8Array`);
	let { 0: r, 1: i, 2: a, length: o } = e.split(`.`);
	if (o !== 3) throw new f(`Invalid Compact JWS`);
	return at({
		payload: i,
		protected: r,
		signature: a
	}, t, n, it);
}
const st = {
	s: 1,
	m: 60,
	h: 3600,
	d: 86400,
	w: 604800,
	y: 31557600
}, ct = /^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i, H = `check_failed`;
function U() {
	throw TypeError(`Invalid time period format`);
}
function lt(e) {
	typeof e != `string` && U();
	let t = ct.exec(e);
	(!t || t[4] && t[1]) && U();
	let n = parseFloat(t[2]), r = Math.round(n * st[t[3][0].toLowerCase()]);
	return Number.isFinite(r) || U(), t[1] === `-` || t[4] === `ago` ? -r : r;
}
function W(e, t) {
	if (!Number.isFinite(t)) throw TypeError(`Invalid ${e} input`);
	return t;
}
const ut = (e) => {
	let t = e.toLowerCase();
	return e.includes(`/`) ? t : `application/${t}`;
};
function G(e, t, n = !1) {
	let r = e[t];
	if (r !== void 0 || n) {
		if (typeof r != `number`) throw new c(`"${t}" claim must be a number`, e, t, `invalid`);
		return r;
	}
}
function K(e, t) {
	throw new c(`unexpected "${t}" claim value`, e, t, H);
}
function dt(e, t, n = {}) {
	let r;
	try {
		r = JSON.parse(M.decode(t));
	} catch (e) {
		throw new p(`JWT Claims Set must be a top-level JSON object`, { cause: e });
	}
	if (!b(r)) throw new p(`JWT Claims Set must be a top-level JSON object`);
	let { typ: i } = n;
	if (i !== void 0 && (typeof e.typ != `string` || ut(e.typ) !== ut(i))) throw new c(`unexpected "typ" JWT header value`, r, `typ`, H);
	let { requiredClaims: a = [], issuer: o, subject: s, audience: u, maxTokenAge: d } = n, f = [...a];
	d !== void 0 && f.push(`iat`), u !== void 0 && f.push(`aud`), s !== void 0 && f.push(`sub`), o !== void 0 && f.push(`iss`);
	for (let e of new Set(f.reverse())) if (!Object.hasOwn(r, e)) throw new c(`missing required "${e}" claim`, r, e, `missing`);
	o !== void 0 && !(Array.isArray(o) ? o : [o]).includes(r.iss) && K(r, `iss`), s !== void 0 && r.sub !== s && K(r, `sub`), u !== void 0 && !((e, t) => typeof e == `string` ? t.includes(e) : Array.isArray(e) ? t.some((t) => e.includes(t)) : !1)(r.aud, typeof u == `string` ? [u] : u) && K(r, `aud`);
	let { clockTolerance: m } = n, h = 0;
	if (typeof m == `string`) h = lt(m);
	else if (m !== void 0) {
		if (typeof m != `number`) throw TypeError(`Invalid clockTolerance option type`);
		h = m;
	}
	if (W(`clockTolerance option`, h), h < 0) throw TypeError(`Invalid clockTolerance option input`);
	let { currentDate: g } = n, _ = W(`currentDate option`, ((e) => Math.floor(e.getTime() / 1e3))(g === void 0 ? /* @__PURE__ */ new Date() : g)), v = G(r, `iat`, d !== void 0), y = G(r, `nbf`);
	if (y !== void 0 && y > _ + h) throw new c(`"nbf" claim timestamp check failed`, r, `nbf`, H);
	let x = G(r, `exp`);
	if (x !== void 0 && x <= _ - h) throw new l(`"exp" claim timestamp check failed`, r, `exp`, H);
	if (d !== void 0) {
		let e = _ - v, t = W(`maxTokenAge option`, typeof d == `number` ? d : lt(d));
		if (t < 0) throw TypeError(`Invalid maxTokenAge option input`);
		if (e - h > t) throw new l(`"iat" claim timestamp check failed (too far in the past)`, r, `iat`, H);
		if (e < -h) throw new c(`"iat" claim timestamp check failed (it should be in the past)`, r, `iat`, H);
	}
	return r;
}
async function en(e, t, n) {
	let [r, i] = await ot(e, [n && function(e, t) {
		if (t !== void 0 && (!Array.isArray(t) || t.some((e) => typeof e != `string`))) throw TypeError(`"${e}" option must be an array of strings`);
		return t === void 0 ? void 0 : new Set(t);
	}(`algorithms`, n.algorithms), n?.crit], t);
	if (!i) throw new p(`JWTs MUST NOT use unencoded payload`);
	let a = dt(r.protectedHeader, r.payload, n);
	return {
		...r,
		payload: a
	};
}
async function dn(e, t, n) {
	let r = e.get(t) || e.set(t, {}).get(t), { alg: i } = n;
	if (r[i] === void 0) {
		let e = A(n, t, !0).then((e) => {
			if (e.type !== `public`) throw new m(`JSON Web Key Set members must be public keys`);
			return r[i] = e, e;
		}).catch((t) => {
			throw r[i] === e && delete r[i], t;
		});
		r[i] = e;
	}
	return r[i];
}
function er(e) {
	let t;
	try {
		t = structuredClone(e);
	} catch (e) {
		throw new m(`JSON Web Key Set malformed`, { cause: e });
	}
	if (!x(t)) throw new m(`JSON Web Key Set malformed`);
	let n = t.keys.map((e) => {
		let t = oe(e);
		return Array.isArray(t.key_ops) && (t.key_ops = [...t.key_ops]), t;
	}), r = /* @__PURE__ */ new WeakMap();
	return Object.defineProperty(async (e, i) => {
		let { alg: a, kid: o } = {
			...e,
			...i?.header
		}, s = typeof a == `string` ? V[a] : void 0;
		if (!s || s.secret) throw new d(`Unsupported "alg" value for a JSON Web Key Set`);
		let c = t.keys.filter((e, t) => function(e, t, n, r) {
			let { kty: i, key_ops: a, ext: o, kid: s, alg: c, use: l, crv: u } = e;
			return (o === void 0 || typeof o == `boolean`) && (a === void 0 || Array.isArray(a) && a.every((e, t) => typeof e == `string` && a.indexOf(e) === t) && a.includes(`verify`)) && t.kty.includes(i) && (r === void 0 || typeof r == `string` && r === s) && (c === void 0 ? i !== `AKP` : n === c) && (l === void 0 || l === `sig`) && (!t.crv || u === t.crv);
		}(n[t], s, a, o)), { 0: l, length: u } = c;
		if (!u) throw new h();
		if (u !== 1) {
			let e = new g();
			throw e[Symbol.asyncIterator] = async function* () {
				for (let e of c) try {
					yield await dn(r, e, s);
				} catch {}
			}, e;
		}
		return dn(r, l, s);
	}, "jwks", { value: () => structuredClone(t) });
}
let Q;
typeof navigator < `u` && navigator.userAgent?.startsWith?.(`Mozilla/5.0 `) || (Q = `jose/v6.2.17`);
const tr = /* @__PURE__ */ Symbol();
async function nr(e, t, n, r = fetch) {
	let i = await r(e, {
		method: `GET`,
		signal: n,
		redirect: `manual`,
		headers: t
	}).catch((e) => {
		throw e.name === `TimeoutError` ? new _(void 0, { cause: e }) : e;
	});
	if (i.status !== 200) throw new s(`Expected 200 OK from the JSON Web Key Set HTTP response`);
	try {
		return await i.json();
	} catch (e) {
		throw new s(`Failed to parse the JSON Web Key Set HTTP response as JSON`, { cause: e });
	}
}
const rr = /* @__PURE__ */ Symbol();
function $(e, t) {
	return Number.isFinite(e) && Date.now() < e + t;
}
function ir(e, t, n) {
	if (Number.isNaN(e)) throw TypeError(`"${n}" option must not be NaN`);
	if (typeof e == `number` && e < 0) throw TypeError(`"${n}" option must not be negative`);
	return typeof e == `number` ? e : t;
}
function ar(e, t) {
	if (!(e instanceof URL)) throw TypeError(`url must be an instance of URL`);
	let n = new URL(e.href).href, r = t ?? {}, i = r.timeoutDuration;
	if (typeof i == `number` && (!Number.isInteger(i) || i < 0)) throw TypeError(`"timeoutDuration" option must be a non-negative integer`);
	let a = typeof i == `number` ? i : 5e3, o = ir(r.cooldownDuration, 3e4, `cooldownDuration`), s = ir(r.cacheMaxAge, 6e5, `cacheMaxAge`), c = new Headers(r.headers);
	Q && !c.has(`User-Agent`) && c.set(`User-Agent`, Q), c.has(`accept`) || c.set(`accept`, `application/json, application/jwk-set+json`);
	let l = r[tr], u = r[rr], d, f, p = 0, m = 0, g;
	if (u && typeof u == `object`) {
		let { uat: e, jwks: t } = u;
		$(e, s) && x(t) && (d = e, g = er(t));
	}
	let _ = async () => {
		if (f && (typeof WebSocketPair < `u` || typeof navigator < `u` && navigator.userAgent === `Cloudflare-Workers` || typeof EdgeRuntime < `u` && EdgeRuntime === `vercel`) && (f = void 0), !f) {
			let e = ++p, t = f = nr(n, c, AbortSignal.timeout(a), l).then((t) => {
				let n = er(t);
				if (e <= m) return;
				g = n;
				let r = Date.now();
				u && (u.uat = r, u.jwks = t), d = r, m = e;
			}).finally(() => {
				f === t && (f = void 0);
			});
		}
		await f;
	};
	return Object.defineProperties(async (e, t) => {
		g && $(d, s) || await _();
		try {
			return await g(e, t);
		} catch (n) {
			if (n instanceof h && !$(d, o)) return await _(), g(e, t);
			throw n;
		}
	}, {
		coolingDown: {
			get: () => $(d, o),
			enumerable: !0
		},
		fresh: {
			get: () => $(d, s),
			enumerable: !0
		},
		reload: {
			value: _,
			enumerable: !0
		},
		reloading: {
			get: () => !!f,
			enumerable: !0
		},
		jwks: {
			value: () => g?.jwks(),
			enumerable: !0
		}
	});
}
function cr(e) {
	if (typeof e != `string`) throw new p(`JWTs must use Compact JWS serialization, JWT must be a string`);
	let { 1: t, length: n } = e.split(`.`), r, i;
	if (n === 5) throw new p(`Only JWTs using Compact JWS serialization can be decoded`);
	if (n !== 3) throw new p(`Invalid JWT`);
	if (!t) throw new p(`JWTs must contain a payload`);
	try {
		r = y(t);
	} catch (e) {
		throw new p(`Failed to base64url decode the payload`, { cause: e });
	}
	try {
		i = JSON.parse(M.decode(r));
	} catch (e) {
		throw new p(`Failed to parse the decoded payload as JSON`, { cause: e });
	}
	if (!b(i)) throw new p(`Invalid JWT Claims Set`);
	return i;
}
export { ar, cr, en };
