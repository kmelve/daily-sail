import { c, f } from "./eve147.mjs";
import { f as f$1, m } from "./eve162.mjs";
import { e as e$2, h as h$1 } from "./eve163.mjs";
import { t as t$2 } from "./eve196.mjs";
import { e as e$3, f as f$2, n as n$2, s } from "./eve197.mjs";
import { createRequire } from "node:module";
const e$1 = `0123456789ABCDEFGHJKMNPQRSTVWXYZ`, t$1 = (() => {
	let t = (/* @__PURE__ */ new Int8Array(128)).fill(-1);
	for (let n = 0; n < 32; n++) t[e$1.charCodeAt(n)] = n;
	for (let n = 0; n < 32; n++) {
		let r = e$1[n].toLowerCase();
		r !== e$1[n] && (t[r.charCodeAt(0)] = n);
	}
	return t;
})();
function n$1(e) {
	if (typeof e != `string`) throw TypeError(`Expected ULID string, got ${typeof e}`);
	if (e.length !== 26) throw Error(`Invalid ULID length: expected 26, got ${e.length}`);
	let n = /* @__PURE__ */ new Uint8Array(26);
	for (let r = 0; r < 26; r++) {
		let i = e.charCodeAt(r), a = i < 128 ? t$1[i] : -1;
		if (a < 0) throw Error(`Invalid Crockford-Base32 character at index ${r}: ${JSON.stringify(e[r])}`);
		n[r] = a;
	}
	if (n[0] & 24) throw Error(`Invalid ULID: top 2 bits must be zero (first char > '7'): ${JSON.stringify(e[0])}`);
	let r = /* @__PURE__ */ new Uint8Array(16), i = n[0] & 7, a = 3, o = 0;
	for (let e = 1; e < 26; e++) for (i = i << 5 | n[e], a += 5; a >= 8;) a -= 8, r[o++] = i >> a & 255;
	/* c8 ignore next 3 */
	if (o !== 16 || a !== 0) throw Error(`Internal error: ULID bit packing did not consume cleanly`);
	return r;
}
function r(t) {
	if (t.length !== 16) throw Error(`Invalid byte length: expected 16, got ${t.length}`);
	let n = 0, r = 0;
	n = 0, r = 2;
	let i = ``;
	for (let a = 0; a < 16; a++) for (n = n << 8 | t[a], r += 8; r >= 5;) r -= 5, i += e$1[n >> r & 31];
	/* c8 ignore next 3 */
	if (i.length !== 26 || r !== 0) throw Error(`Internal error: ULID bit packing did not flush cleanly`);
	return i;
}
const o = new Map(Object.entries({
	unknown: 0,
	iad1: 1,
	sfo1: 2,
	pdx1: 3,
	cle1: 4,
	yul1: 5,
	gru1: 6,
	dub1: 7,
	lhr1: 8,
	cdg1: 9,
	fra1: 10,
	bru1: 11,
	arn1: 12,
	hel1: 13,
	zrh1: 14,
	cpt1: 15,
	dxb1: 16,
	bom1: 17,
	sin1: 18,
	hkg1: 19,
	hnd1: 20,
	icn1: 21,
	kix1: 22,
	syd1: 23
}).filter((e) => e[0] !== `unknown`).map(([e, t]) => [t, e]));
function l(e) {
	let t = n$1(e), i = !!(t[0] & 128);
	t[0] &= -129;
	let a = r(t);
	if (!i) return {
		tagged: !1,
		ulid: a,
		version: null,
		regionId: null,
		region: null
	};
	let s = (t[6] & 252) >> 2;
	return {
		tagged: !0,
		ulid: a,
		version: (t[6] & 3) << 3 | (t[7] & 224) >> 5,
		regionId: s,
		region: function(e) {
			return o.get(e) ?? null;
		}(s)
	};
}
function h() {
	let e = createRequire(import.meta.url);
	return h = () => e, e;
}
var g = /* @__PURE__ */ c(((e, t, n) => {
	var r;
	(function(e, t, n) {
		function r(e) {
			var t = this, n = function() {
				var e = 0xefc8249d;
				return function(t) {
					t = String(t);
					for (var n = 0; n < t.length; n++) {
						e += t.charCodeAt(n);
						var r = .02519603282416938 * e;
						e = r >>> 0, r -= e, r *= e, e = r >>> 0, r -= e, e += r * 4294967296;
					}
					return (e >>> 0) * 23283064365386963e-26;
				};
			}();
			t.next = function() {
				var e = 2091639 * t.s0 + t.c * 23283064365386963e-26;
				return t.s0 = t.s1, t.s1 = t.s2, t.s2 = e - (t.c = e | 0);
			}, t.c = 1, t.s0 = n(` `), t.s1 = n(` `), t.s2 = n(` `), t.s0 -= n(e), t.s0 < 0 && (t.s0 += 1), t.s1 -= n(e), t.s1 < 0 && (t.s1 += 1), t.s2 -= n(e), t.s2 < 0 && (t.s2 += 1), n = null;
		}
		function i(e, t) {
			return t.c = e.c, t.s0 = e.s0, t.s1 = e.s1, t.s2 = e.s2, t;
		}
		function a(e, t) {
			var n = new r(e), a = t && t.state, o = n.next;
			return o.int32 = function() {
				return n.next() * 4294967296 | 0;
			}, o.double = function() {
				return o() + (o() * 2097152 | 0) * 11102230246251565e-32;
			}, o.quick = o, a && (typeof a == `object` && i(a, n), o.state = function() {
				return i(n, {});
			}), o;
		}
		t && t.exports ? t.exports = a : n && n.amd ? n(function() {
			return a;
		}) : this.alea = a;
	})(n, typeof t == `object` && t, typeof r == `function` && r);
})), _ = /* @__PURE__ */ c(((e, t, n) => {
	var r;
	(function(e, t, n) {
		function r(e) {
			var t = this, n = ``;
			t.x = 0, t.y = 0, t.z = 0, t.w = 0, t.next = function() {
				var e = t.x ^ t.x << 11;
				return t.x = t.y, t.y = t.z, t.z = t.w, t.w ^= t.w >>> 19 ^ e ^ e >>> 8;
			}, e === (e | 0) ? t.x = e : n += e;
			for (var r = 0; r < n.length + 64; r++) t.x ^= n.charCodeAt(r) | 0, t.next();
		}
		function i(e, t) {
			return t.x = e.x, t.y = e.y, t.z = e.z, t.w = e.w, t;
		}
		function a(e, t) {
			var n = new r(e), a = t && t.state, o = function() {
				return (n.next() >>> 0) / 4294967296;
			};
			return o.double = function() {
				do
					var e = ((n.next() >>> 11) + (n.next() >>> 0) / 4294967296) / (1 << 21);
				while (e === 0);
				return e;
			}, o.int32 = n.next, o.quick = o, a && (typeof a == `object` && i(a, n), o.state = function() {
				return i(n, {});
			}), o;
		}
		t && t.exports ? t.exports = a : n && n.amd ? n(function() {
			return a;
		}) : this.xor128 = a;
	})(n, typeof t == `object` && t, typeof r == `function` && r);
})), v = /* @__PURE__ */ c(((e, t, n) => {
	var r;
	(function(e, t, n) {
		function r(e) {
			var t = this, n = ``;
			t.next = function() {
				var e = t.x ^ t.x >>> 2;
				return t.x = t.y, t.y = t.z, t.z = t.w, t.w = t.v, (t.d = t.d + 362437 | 0) + (t.v = t.v ^ t.v << 4 ^ (e ^ e << 1)) | 0;
			}, t.x = 0, t.y = 0, t.z = 0, t.w = 0, t.v = 0, e === (e | 0) ? t.x = e : n += e;
			for (var r = 0; r < n.length + 64; r++) t.x ^= n.charCodeAt(r) | 0, r == n.length && (t.d = t.x << 10 ^ t.x >>> 4), t.next();
		}
		function i(e, t) {
			return t.x = e.x, t.y = e.y, t.z = e.z, t.w = e.w, t.v = e.v, t.d = e.d, t;
		}
		function a(e, t) {
			var n = new r(e), a = t && t.state, o = function() {
				return (n.next() >>> 0) / 4294967296;
			};
			return o.double = function() {
				do
					var e = ((n.next() >>> 11) + (n.next() >>> 0) / 4294967296) / (1 << 21);
				while (e === 0);
				return e;
			}, o.int32 = n.next, o.quick = o, a && (typeof a == `object` && i(a, n), o.state = function() {
				return i(n, {});
			}), o;
		}
		t && t.exports ? t.exports = a : n && n.amd ? n(function() {
			return a;
		}) : this.xorwow = a;
	})(n, typeof t == `object` && t, typeof r == `function` && r);
})), y = /* @__PURE__ */ c(((e, t, n) => {
	var r;
	(function(e, t, n) {
		function r(e) {
			var t = this;
			t.next = function() {
				var e = t.x, n = t.i, r = e[n], i;
				return r ^= r >>> 7, i = r ^ r << 24, r = e[n + 1 & 7], i ^= r ^ r >>> 10, r = e[n + 3 & 7], i ^= r ^ r >>> 3, r = e[n + 4 & 7], i ^= r ^ r << 7, r = e[n + 7 & 7], r ^= r << 13, i ^= r ^ r << 9, e[n] = i, t.i = n + 1 & 7, i;
			}, function(e, t) {
				var n, r = [];
				if (t === (t | 0)) r[0] = t;
				else for (t = `` + t, n = 0; n < t.length; ++n) r[n & 7] = r[n & 7] << 15 ^ t.charCodeAt(n) + r[n + 1 & 7] << 13;
				for (; r.length < 8;) r.push(0);
				for (n = 0; n < 8 && r[n] === 0; ++n);
				for (n == 8 ? r[7] = -1 : r[n], e.x = r, e.i = 0, n = 256; n > 0; --n) e.next();
			}(t, e);
		}
		function i(e, t) {
			return t.x = e.x.slice(), t.i = e.i, t;
		}
		function a(e, t) {
			e ??= +/* @__PURE__ */ new Date();
			var n = new r(e), a = t && t.state, o = function() {
				return (n.next() >>> 0) / 4294967296;
			};
			return o.double = function() {
				do
					var e = ((n.next() >>> 11) + (n.next() >>> 0) / 4294967296) / (1 << 21);
				while (e === 0);
				return e;
			}, o.int32 = n.next, o.quick = o, a && (a.x && i(a, n), o.state = function() {
				return i(n, {});
			}), o;
		}
		t && t.exports ? t.exports = a : n && n.amd ? n(function() {
			return a;
		}) : this.xorshift7 = a;
	})(n, typeof t == `object` && t, typeof r == `function` && r);
})), ee = /* @__PURE__ */ c(((e, t, n) => {
	var r;
	(function(e, t, n) {
		function r(e) {
			var t = this;
			t.next = function() {
				var e = t.w, n = t.X, r = t.i, i, a;
				return t.w = e = e + 0x61c88647 | 0, a = n[r + 34 & 127], i = n[r = r + 1 & 127], a ^= a << 13, i ^= i << 17, a ^= a >>> 15, i ^= i >>> 12, a = n[r] = a ^ i, t.i = r, a + (e ^ e >>> 16) | 0;
			}, function(e, t) {
				var n, r, i, a, o, s = [], c = 128;
				for (t === (t | 0) ? (r = t, t = null) : (t += `\0`, r = 0, c = Math.max(c, t.length)), i = 0, a = -32; a < c; ++a) t && (r ^= t.charCodeAt((a + 32) % t.length)), a === 0 && (o = r), r ^= r << 10, r ^= r >>> 15, r ^= r << 4, r ^= r >>> 13, a >= 0 && (o = o + 0x61c88647 | 0, n = s[a & 127] ^= r + o, i = n == 0 ? i + 1 : 0);
				for (i >= 128 && (s[(t && t.length || 0) & 127] = -1), i = 127, a = 512; a > 0; --a) r = s[i + 34 & 127], n = s[i = i + 1 & 127], r ^= r << 13, n ^= n << 17, r ^= r >>> 15, n ^= n >>> 12, s[i] = r ^ n;
				e.w = o, e.X = s, e.i = i;
			}(t, e);
		}
		function i(e, t) {
			return t.i = e.i, t.w = e.w, t.X = e.X.slice(), t;
		}
		function a(e, t) {
			e ??= +/* @__PURE__ */ new Date();
			var n = new r(e), a = t && t.state, o = function() {
				return (n.next() >>> 0) / 4294967296;
			};
			return o.double = function() {
				do
					var e = ((n.next() >>> 11) + (n.next() >>> 0) / 4294967296) / (1 << 21);
				while (e === 0);
				return e;
			}, o.int32 = n.next, o.quick = o, a && (a.X && i(a, n), o.state = function() {
				return i(n, {});
			}), o;
		}
		t && t.exports ? t.exports = a : n && n.amd ? n(function() {
			return a;
		}) : this.xor4096 = a;
	})(n, typeof t == `object` && t, typeof r == `function` && r);
})), te = /* @__PURE__ */ c(((e, t, n) => {
	var r;
	(function(e, t, n) {
		function r(e) {
			var t = this, n = ``;
			t.next = function() {
				var e = t.b, n = t.c, r = t.d, i = t.a;
				return e = e << 25 ^ e >>> 7 ^ n, n = n - r | 0, r = r << 24 ^ r >>> 8 ^ i, i = i - e | 0, t.b = e = e << 20 ^ e >>> 12 ^ n, t.c = n = n - r | 0, t.d = r << 16 ^ n >>> 16 ^ i, t.a = i - e | 0;
			}, t.a = 0, t.b = 0, t.c = -0x61c88647, t.d = 0x517cc1b7, e === Math.floor(e) ? (t.a = e / 4294967296 | 0, t.b = e | 0) : n += e;
			for (var r = 0; r < n.length + 20; r++) t.b ^= n.charCodeAt(r) | 0, t.next();
		}
		function i(e, t) {
			return t.a = e.a, t.b = e.b, t.c = e.c, t.d = e.d, t;
		}
		function a(e, t) {
			var n = new r(e), a = t && t.state, o = function() {
				return (n.next() >>> 0) / 4294967296;
			};
			return o.double = function() {
				do
					var e = ((n.next() >>> 11) + (n.next() >>> 0) / 4294967296) / (1 << 21);
				while (e === 0);
				return e;
			}, o.int32 = n.next, o.quick = o, a && (typeof a == `object` && i(a, n), o.state = function() {
				return i(n, {});
			}), o;
		}
		t && t.exports ? t.exports = a : n && n.amd ? n(function() {
			return a;
		}) : this.tychei = a;
	})(n, typeof t == `object` && t, typeof r == `function` && r);
})), ne = /* @__PURE__ */ c(((e, t, n) => {
	var r;
	(function(e, n, i) {
		var a = `random`, o = i.pow(256, 6), s = i.pow(2, 52), c = s * 2, l = 255, u;
		function d(t, r, l) {
			var d = [];
			r = r == 1 ? { entropy: !0 } : r || {};
			var h = g(m(r.entropy ? [t, _(n)] : t ?? function() {
				try {
					var t;
					return u && (t = u.randomBytes) ? t = t(256) : (t = /* @__PURE__ */ new Uint8Array(256), (e.crypto || e.msCrypto).getRandomValues(t)), _(t);
				} catch {
					var r = e.navigator, i = r && r.plugins;
					return [
						+/* @__PURE__ */ new Date(),
						e,
						i,
						e.screen,
						_(n)
					];
				}
			}(), 3), d), v = new f(d), y = function() {
				for (var e = v.g(6), t = o, n = 0; e < s;) e = (e + n) * 256, t *= 256, n = v.g(1);
				for (; e >= c;) e /= 2, t /= 2, n >>>= 1;
				return (e + n) / t;
			};
			return y.int32 = function() {
				return v.g(4) | 0;
			}, y.quick = function() {
				return v.g(4) / 4294967296;
			}, y.double = y, g(_(v.S), n), (r.pass || l || function(e, t, n, r) {
				return r && (r.S && p(r, v), e.state = function() {
					return p(v, {});
				}), n ? (i[a] = e, t) : e;
			})(y, h, `global` in r ? r.global : this == i, r.state);
		}
		function f(e) {
			var t, n = e.length, r = this, i = 0, a = r.i = r.j = 0, o = r.S = [];
			for (n || (e = [n++]); i < 256;) o[i] = i++;
			for (i = 0; i < 256; i++) o[i] = o[a = l & a + e[i % n] + (t = o[i])], o[a] = t;
			(r.g = function(e) {
				for (var t, n = 0, i = r.i, a = r.j, o = r.S; e--;) t = o[i = l & i + 1], n = n * 256 + o[l & (o[i] = o[a = l & a + t]) + (o[a] = t)];
				return r.i = i, r.j = a, n;
			})(256);
		}
		function p(e, t) {
			return t.i = e.i, t.j = e.j, t.S = e.S.slice(), t;
		}
		function m(e, t) {
			var n = [], r = typeof e, i;
			if (t && r == `object`) for (i in e) try {
				n.push(m(e[i], t - 1));
			} catch {}
			return n.length ? n : r == `string` ? e : e + `\0`;
		}
		function g(e, t) {
			for (var n = e + ``, r, i = 0; i < n.length;) t[l & i] = l & (r ^= t[l & i] * 19) + n.charCodeAt(i++);
			return _(t);
		}
		function _(e) {
			return String.fromCharCode.apply(0, e);
		}
		if (g(i.random(), n), typeof t == `object` && t.exports) {
			t.exports = d;
			try {
				u = (/* @__PURE__ */ h())(`crypto`);
			} catch {}
		} else typeof r == `function` && r.amd ? r(function() {
			return d;
		}) : i[`seed` + a] = d;
	})(typeof self < `u` ? self : n, [], Math);
})), re = /* @__PURE__ */ c(((e, t) => {
	var n = g(), r = _(), i = v(), a = y(), o = ee(), s = te(), c = ne();
	c.alea = n, c.xor128 = r, c.xorwow = i, c.xorshift7 = a, c.xor4096 = o, c.tychei = s, t.exports = c;
}));
function ie(e) {
	return () => {
		let t = (/* @__PURE__ */ new Uint8Array(34)).map(() => 256 * e()), n = ``;
		for (let e = 33; n.length < 21; e--) n += `useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict`[t[e] & 63];
		return n;
	};
}
var ae = 44, b = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/`, oe = /* @__PURE__ */ new Uint8Array(64), x = /* @__PURE__ */ new Uint8Array(128);
for (let e = 0; e < b.length; e++) {
	let t = b.charCodeAt(e);
	oe[e] = t, x[t] = e;
}
function S(e) {
	let t = 0, n = 0, r = 0;
	do
		r = x[e.next()], t |= (r & 31) << n, n += 5;
	while (r & 32);
	return t;
}
function C(e) {
	return e & 1 ? -0x80000000 | -(e >>> 1) : e >>> 1;
}
function w(e, t) {
	return e.pos >= t ? !1 : e.peek() !== ae;
}
var T = class {
	constructor(e) {
		this.pos = 0, this.buffer = e;
	}
	next() {
		return this.buffer.charCodeAt(this.pos++);
	}
	peek() {
		return this.buffer.charCodeAt(this.pos);
	}
	indexOf(e) {
		let { buffer: t, pos: n } = this, r = t.indexOf(e, n);
		return r === -1 ? t.length : r;
	}
};
function E(e) {
	e.sort(se);
}
function se(e, t) {
	return e[0] - t[0];
}
const ce = /^[\w+.-]+:\/\//, le = /^([\w+.-]+:)\/\/([^@/#?]*@)?([^:/#?]*)(:\d+)?(\/[^#?]*)?(\?[^#]*)?(#.*)?/, ue = /^file:(?:\/\/((?![a-z]:)[^/#?]*)?)?(\/?[^#?]*)(\?[^#]*)?(#.*)?/i;
function D(e) {
	return e.startsWith(`/`);
}
function O(e) {
	return /^[.?#]/.test(e);
}
function k(e) {
	let t = le.exec(e);
	return A(t[1], t[2] || ``, t[3], t[4] || ``, t[5] || `/`, t[6] || ``, t[7] || ``);
}
function A(e, t, n, r, i, a, o) {
	return {
		scheme: e,
		user: t,
		host: n,
		port: r,
		path: i,
		query: a,
		hash: o,
		type: 7
	};
}
function j(e) {
	if (e.startsWith(`//`)) {
		let t = k(`http:` + e);
		return t.scheme = ``, t.type = 6, t;
	}
	if (D(e)) {
		let t = k(`http://foo.com` + e);
		return t.scheme = ``, t.host = ``, t.type = 5, t;
	}
	if (e.startsWith(`file:`)) return function(e) {
		let t = ue.exec(e), n = t[2];
		return A(`file:`, ``, t[1] || ``, ``, D(n) ? n : `/` + n, t[3] || ``, t[4] || ``);
	}(e);
	if (function(e) {
		return ce.test(e);
	}(e)) return k(e);
	let t = k(`http://foo.com/` + e);
	return t.scheme = ``, t.host = ``, t.type = e ? e.startsWith(`?`) ? 3 : e.startsWith(`#`) ? 2 : 4 : 1, t;
}
function de(e, t) {
	M(t, t.type), e.path = e.path === `/` ? t.path : function(e) {
		if (e.endsWith(`/..`)) return e;
		let t = e.lastIndexOf(`/`);
		return e.slice(0, t + 1);
	}(t.path) + e.path;
}
function M(e, t) {
	let n = t <= 4, r = e.path.split(`/`), i = 1, a = 0, o = !1;
	for (let e = 1; e < r.length; e++) {
		let t = r[e];
		t ? (o = !1, t !== `.` && (t === `..` ? a ? (o = !0, a--, i--) : n && (r[i++] = t) : (r[i++] = t, a++))) : o = !0;
	}
	let s = ``;
	for (let e = 1; e < i; e++) s += `/` + r[e];
	(!s || o && !s.endsWith(`/..`)) && (s += `/`), e.path = s;
}
var N = 0, et = 1, tt = 2, nt = 3, rt = 4;
function P(e, t) {
	for (let n = t; n < e.length; n++) if (!F(e[n])) return n;
	return e.length;
}
function F(e) {
	for (let t = 1; t < e.length; t++) if (e[t][N] < e[t - 1][N]) return !1;
	return !0;
}
function I(e, t) {
	return t || (e = e.slice()), e.sort(L);
}
function L(e, t) {
	return e[N] - t[N];
}
var R = !1, it = "`line` must be greater than 0 (lines start at line 1)", at = "`column` must be greater than or equal to 0 (columns start at column 0)", ot = class {
	constructor(e, t) {
		let n = typeof e == `string`;
		if (!n && e._decodedMemo) return e;
		let r = typeof e == `string` ? JSON.parse(e) : e, { version: i, file: a, names: o, sourceRoot: s, sources: c, sourcesContent: l } = r;
		this.version = i, this.file = a, this.names = o || [], this.sourceRoot = s, this.sources = c, this.sourcesContent = l, this.ignoreList = r.ignoreList || r.x_google_ignoreList || void 0;
		let u = function(e, t) {
			let n = function(e) {
				if (!e) return ``;
				let t = e.lastIndexOf(`/`);
				return e.slice(0, t + 1);
			}(e), r = t ? t + `/` : ``;
			return (e) => function(e, t) {
				if (!e && !t) return ``;
				let n = j(e), r = n.type;
				if (t && r !== 7) {
					let e = j(t), i = e.type;
					switch (r) {
						case 1: n.hash = e.hash;
						case 2: n.query = e.query;
						case 3:
						case 4: de(n, e);
						case 5: n.user = e.user, n.host = e.host, n.port = e.port;
						case 6: n.scheme = e.scheme;
					}
					i > r && (r = i);
				}
				M(n, r);
				let i = n.query + n.hash;
				switch (r) {
					case 2:
					case 3: return i;
					case 4: {
						let r = n.path.slice(1);
						return r ? O(t || e) && !O(r) ? `./` + r + i : r + i : i || `.`;
					}
					case 5: return n.path + i;
					default: return n.scheme + `//` + n.user + n.host + n.port + n.path + i;
				}
			}(r + (e || ``), n);
		}(t, s);
		this.resolvedSources = c.map(u);
		let { mappings: d } = r;
		if (typeof d == `string`) this._encoded = d, this._decoded = void 0;
		else if (Array.isArray(d)) this._encoded = void 0, this._decoded = function(e, t) {
			let n = P(e, 0);
			if (n === e.length) return e;
			t || (e = e.slice());
			for (let r = n; r < e.length; r = P(e, r + 1)) e[r] = I(e[r], t);
			return e;
		}(d, n);
		else if (r.sections) throw Error(`TraceMap passed sectioned source map, please use FlattenMap export instead`);
		else throw Error(`invalid source map: ${JSON.stringify(r)}`);
		this._decodedMemo = {
			lastKey: -1,
			lastNeedle: -1,
			lastIndex: -1
		}, this._bySources = void 0, this._bySourceMemos = void 0;
	}
};
function z(e) {
	return e;
}
function st(e, t) {
	let { line: n, column: r, bias: i } = t;
	if (--n < 0) throw Error(it);
	if (r < 0) throw Error(at);
	let a = function(e) {
		var t;
		return (t = z(e))._decoded || (t._decoded = function(e) {
			let { length: t } = e, n = new T(e), r = [], i = 0, a = 0, o = 0, s = 0, c = 0;
			do {
				let e = n.indexOf(`;`), t = [], l = !0, u = 0;
				for (i = 0; n.pos < e;) {
					let r;
					(i += C(S(n))) < u && (l = !1), u = i, w(n, e) ? (a += C(S(n)), o += C(S(n)), s += C(S(n)), w(n, e) ? (c += C(S(n)), r = [
						i,
						a,
						o,
						s,
						c
					]) : r = [
						i,
						a,
						o,
						s
					]) : r = [i], t.push(r), n.pos++;
				}
				l || E(t), r.push(t), n.pos = e + 1;
			} while (n.pos <= t);
			return r;
		}(z(e)._encoded));
	}(e);
	if (n >= a.length) return B(null, null, null, null);
	let o = a[n], s = function(e, t, n, r, i) {
		let a = function(e, t, n, r) {
			let { lastKey: i, lastNeedle: a, lastIndex: o } = n, s = 0, c = e.length - 1;
			if (r === i) {
				if (t === a) return R = o !== -1 && e[o][N] === t, o;
				t >= a ? s = o === -1 ? 0 : o : c = o;
			}
			return n.lastKey = r, n.lastNeedle = t, n.lastIndex = function(e, t, n, r) {
				for (; n <= r;) {
					let i = n + (r - n >> 1), a = e[i][N] - t;
					if (a === 0) return R = !0, i;
					a < 0 ? n = i + 1 : r = i - 1;
				}
				return R = !1, n - 1;
			}(e, t, s, c);
		}(e, r, t, n);
		return R ? a = (i === -1 ? function(e, t, n) {
			for (let r = n + 1; r < e.length && e[r][N] === t; n = r++);
			return n;
		} : function(e, t, n) {
			for (let r = n - 1; r >= 0 && e[r][N] === t; n = r--);
			return n;
		})(e, r, a) : i === -1 && a++, a === -1 || a === e.length ? -1 : a;
	}(o, z(e)._decodedMemo, n, r, i || 1);
	if (s === -1) return B(null, null, null, null);
	let c = o[s];
	if (c.length === 1) return B(null, null, null, null);
	let { names: l, resolvedSources: u } = e;
	return B(u[c[et]], c[tt] + 1, c[nt], c.length === 5 ? l[c[rt]] : null);
}
function B(e, t, n, r) {
	return {
		source: e,
		line: t,
		column: n,
		name: r
	};
}
function ct(e) {
	let t = e.lastIndexOf(`//# sourceMappingURL=data:application/json;base64,`);
	if (t === -1) return e;
	let n = t + 50, r = n, i = e.length;
	for (; n < i && V(e.charCodeAt(n));) n++;
	if (n === r) return e;
	for (; n < i;) {
		let t = e.charCodeAt(n);
		if (t !== 32 && t !== 9 && t !== 10 && t !== 13) return e;
		n++;
	}
	return e.slice(0, t);
}
function V(e) {
	return e >= 65 && e <= 90 || e >= 97 && e <= 122 || e >= 48 && e <= 57 || e === 43 || e === 47 || e === 61;
}
const H = e$2(`@workflow/core//sourceMapTracers`, 1, () => ({ byCode: /* @__PURE__ */ new Map() }));
function lt(e, t, n) {
	if (!e.includes(t)) return e;
	let r = function(e) {
		let t = H.byCode.get(e);
		if (t !== void 0) return H.byCode.delete(e), H.byCode.set(e, t), t;
		let n = null, r = function(e) {
			let t = 0;
			for (; t < e.length;) {
				let n = e.indexOf(`//# sourceMappingURL=data:application/json`, t);
				if (n === -1) return;
				let r = e.indexOf(`;base64,`, n + 42);
				if (r === -1) {
					t = n + 42;
					continue;
				}
				let i = e.indexOf(`,`, n);
				if (i !== -1 && i < r) {
					t = r + 8;
					continue;
				}
				let a = r + 8, o = a;
				for (; o < e.length && V(e.charCodeAt(o));) o++;
				if (o > a) return e.slice(a, o);
				t = o;
			}
		}(e);
		if (r) try {
			let e = Buffer.from(r, `base64`).toString(`utf-8`);
			n = new ot(JSON.parse(e));
		} catch {
			n = null;
		}
		for (H.byCode.set(e, n); H.byCode.size > 8;) {
			let e = H.byCode.keys().next().value;
			if (e === void 0) break;
			H.byCode.delete(e);
		}
		return n;
	}(n);
	if (!r) return e;
	try {
		return e.split(`
`).map((e) => {
			let n = e.match(/^\s*at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?$/);
			if (!n) return e;
			let [, i, a, o, s] = n;
			if (!a.includes(t)) return e;
			let c = parseInt(o, 10), l = parseInt(s, 10), u = st(r, {
				line: c,
				column: l
			});
			if (u.source && u.line !== null) {
				let e = i || u.name || `anonymous`, t = u.column === null ? l : u.column;
				return `    at ${e} (${u.source}:${u.line}:${t})`;
			}
			return e;
		}).join(`
`);
	} catch {
		return e;
	}
}
const U = `https://workflow-sdk.dev/docs/api-reference/workflow-globals`, W = `Move the code that uses it into a "use step" function. If a dependency uses it as soon as it is imported, import that dependency from step code only.`, G = {
	hint: `Timers are not available in workflow functions. Use "sleep" from "workflow" to wait.`,
	slug: m.TIMEOUT_FUNCTIONS_IN_WORKFLOW
}, K = {
	hint: `Workflow bundles are not CommonJS modules. ${W}`,
	slug: m.NODE_JS_MODULE_IN_WORKFLOW
}, ut = /* @__PURE__ */ new Set(/* @__PURE__ */ `Atomics.Blob.BroadcastChannel.ByteLengthQueuingStrategy.CloseEvent.CompressionStream.CountQueuingStrategy.Crypto.CryptoKey.CustomEvent.DecompressionStream.Event.EventTarget.File.FinalizationRegistry.FormData.MessageChannel.MessageEvent.MessagePort.Navigator.Performance.PerformanceEntry.PerformanceMark.PerformanceMeasure.PerformanceObserver.PerformanceObserverEntryList.PerformanceResourceTiming.ReadableByteStreamController.ReadableStreamBYOBReader.ReadableStreamBYOBRequest.ReadableStreamDefaultController.ReadableStreamDefaultReader.SubtleCrypto.TextDecoderStream.TextEncoderStream.TransformStreamDefaultController.URLPattern.WeakRef.WebAssembly.WebSocket.WritableStreamDefaultController.WritableStreamDefaultWriter.navigator.performance.queueMicrotask`.split(`.`)), q = {
	Buffer: { hint: `"Buffer" is a Node.js API that workflow functions do not provide. Use Uint8Array, which has toBase64(), fromBase64(), toHex() and fromHex() in workflow functions, or move the code that uses Buffer into a "use step" function.
See ${U}` },
	global: { hint: `Workflow functions have no "global". Use "globalThis" instead.` },
	fetch: {
		hint: `Use "fetch" from "workflow", which runs the request as a step.`,
		slug: m.FETCH_IN_WORKFLOW_FUNCTION
	},
	setTimeout: G,
	setInterval: G,
	setImmediate: G,
	clearTimeout: G,
	clearInterval: G,
	clearImmediate: G,
	require: K,
	module: K,
	exports: K,
	__dirname: K,
	__filename: K
}, dt = /^([A-Za-z_$][\w$]*) is not defined$/;
function J(e, t) {
	if (e !== `ReferenceError` || typeof t != `string`) return;
	let n = dt.exec(t)?.[1];
	if (n === void 0) return;
	let r = function(e) {
		if (Object.hasOwn(q, e)) return q[e];
		if (ut.has(e)) return { hint: `"${e}" is a Node.js global that workflow functions do not provide. ${W}
See ${U}` };
	}(n);
	if (r) return f$1(t, r);
}
function en(e, t, n) {
	let r = e.split(`
`), i = r.indexOf(t);
	return i === -1 ? e : (r[i] = n, r.join(`
`));
}
function tn(e) {
	if (typeof e != `object` || !e) return;
	let { name: t, message: n } = e, r = J(t, n);
	if (r !== void 0) try {
		let i = e.stack;
		e.message = r, typeof i == `string` && (e.stack = en(i, `${t}: ${n}`, `${t}: ${r}`));
	} catch {}
}
var Y = /* @__PURE__ */ f(t$2(), 1);
const nn = [
	`concurrency`,
	`lease`,
	`allowReservedKey`
], rn = [`concurrency`, `lease`];
function an(e, t) {
	if (t !== void 0 && (typeof t != `object` || !t)) throw TypeError(`experimental_lock() expects an options object: { concurrency, lease }`);
	if (t !== void 0) {
		for (let e of Object.keys(t)) if (!nn.includes(e)) throw RangeError(`experimental_lock(): unknown option. The options are ${rn.join(` and `)}.`);
	}
	let n = t?.concurrency === void 0 ? 1 : t.concurrency, r = 36e5;
	if (t?.lease !== void 0) {
		let e;
		try {
			e = typeof t.lease == `number` ? t.lease : (0, Y.default)(t.lease);
		} catch {
			e = void 0;
		}
		if (typeof e != `number` || !Number.isFinite(e)) throw RangeError(`experimental_lock(): invalid lease, got ${e$3(t.lease)}. Expected a duration like "10m" or "1h", or milliseconds.`);
		r = Math.round(e);
	}
	if (t?.allowReservedKey !== void 0 && typeof t.allowReservedKey != `boolean`) throw TypeError(`experimental_lock(): allowReservedKey must be true or false, got ${e$3(t.allowReservedKey)}`);
	let i = {
		key: e,
		concurrency: n,
		leaseTtlMs: r
	};
	try {
		f$2({
			...i,
			allowReservedKey: t?.allowReservedKey
		});
	} catch (e) {
		throw RangeError(`experimental_lock(): ${e.message}`);
	}
	return {
		...i,
		...t?.allowReservedKey === !0 && { allowReservedKey: !0 }
	};
}
function on(e) {
	return `experimental_lock() needs a run at spec version 11 or later, and this run is at ${e ?? `an unknown version`}. A World that keeps locks creates spec 11 runs by default, unless WORKFLOW_SPEC_VERSION selects an earlier version.`;
}
function X(e, t) {
	let n;
	try {
		n = typeof e == `number` ? e : (0, Y.default)(e);
	} catch {
		n = void 0;
	}
	if (typeof n != `number` || !Number.isFinite(n) || n < 0) throw RangeError(`experimental_rateLimit(): invalid ${t}, got ${e$3(e)}. Expected a duration like "1s", "1m" or "1h", or milliseconds.`);
	return n;
}
function Z(e, t) {
	if (!e || typeof e != `object`) throw TypeError(`experimental_rateLimit() expects an options object: { key, limit, period }`);
	if (e.burst !== void 0 && (typeof e.burst != `number` || !Number.isSafeInteger(e.burst) || e.burst < 1)) throw RangeError(`experimental_rateLimit(): burst must be a whole number of at least 1, got ${e$3(e.burst)}`);
	let n = {
		key: e.key,
		limit: e.limit,
		periodMs: X(e.period, `period`),
		...e.burst !== void 0 && e.burst > 1 && { burst: e.burst }
	};
	if (e.allowReservedKey !== void 0 && typeof e.allowReservedKey != `boolean`) throw TypeError(`experimental_rateLimit(): allowReservedKey must be true or false, got ${e$3(e.allowReservedKey)}`);
	try {
		s(n), n$2(n.key, e.allowReservedKey);
	} catch (e) {
		throw RangeError(`experimental_rateLimit(): ${e.message}`);
	}
	let r = e.maxWait === void 0 ? 2592e6 : Math.min(X(e.maxWait, `maxWait`), 2592e6);
	return {
		...n,
		expiresAt: new Date(t + r),
		...e.allowReservedKey === !0 && { allowReservedKey: !0 }
	};
}
function sn(e) {
	return `experimental_rateLimit() needs a run at spec version 10 or later, and this run is at ${e ?? `an unknown version`}. A World that supports rate limits creates spec 10 runs by default, unless WORKFLOW_SPEC_VERSION selects an earlier version.`;
}
const Q = Symbol.for(`@workflow/core//QuickJSAssetError`);
var cn = class extends Error {
	[Q] = !0;
	constructor(e) {
		super(`QuickJS engine startup failed: ${e instanceof Error ? e.message : String(e)}`, { cause: e }), this.name = `QuickJSAssetError`;
	}
	static is(e) {
		return e instanceof Error && Q in e;
	}
};
const $ = e$2(`@workflow/core//quickjsPrecompiledModules`, 1, () => ({ modules: void 0 }));
function un() {
	return $.modules;
}
function dn(e) {
	let t = e.startsWith(`wrun_`) ? e.slice(5) : e;
	try {
		return h$1(l(t).ulid);
	} catch {}
}
function e(e) {
	return !e || e.length === 0 ? {} : { replayDivergenceEventIds: e.slice(-8) };
}
var t = class {
	divergenceCount;
	divergenceEventIds;
	active = !1;
	reported = !1;
	constructor(e, t = []) {
		this.divergenceCount = e, this.divergenceEventIds = t;
	}
	static inert() {
		return new n();
	}
	activate() {
		this.active = !0;
	}
	async withEventCreate(t, n) {
		if (!this.active || this.reported) return n(t);
		this.reported = !0;
		try {
			return await n({
				...t,
				replayDivergenceCount: this.divergenceCount,
				...e(this.divergenceEventIds)
			});
		} catch (e) {
			throw this.reported = !1, e;
		}
	}
}, n = class extends t {
	constructor() {
		super(0);
	}
	activate() {}
};
export { J, Z, an, cn, ct, dn, e, ie, lt, on, re, sn, t, tn, un };
