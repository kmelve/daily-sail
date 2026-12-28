import { resolveForwardedPrincipal } from "./eve13.mjs";
/*! js-yaml 5.5.0 https://github.com/nodeca/js-yaml @license MIT */
var i = Symbol(`NOT_RESOLVED`);
function e(e, t) {
	return {
		tagName: e,
		nodeKind: `scalar`,
		implicit: t.implicit ?? !1,
		matchByTagPrefix: t.matchByTagPrefix ?? !1,
		implicitFirstChars: t.implicitFirstChars ?? null,
		resolve: t.resolve,
		identify: t.identify,
		represent: t.represent ?? ((e) => String(e)),
		representTagName: t.representTagName ?? (() => e)
	};
}
function t(e, t) {
	let n = t.finalize === void 0;
	return {
		tagName: e,
		nodeKind: `sequence`,
		implicit: !1,
		matchByTagPrefix: t.matchByTagPrefix ?? !1,
		create: t.create,
		addItem: t.addItem,
		finalize: t.finalize ?? ((e) => e),
		carrierIsResult: n,
		identify: t.identify,
		represent: t.represent ?? ((e) => e),
		representTagName: t.representTagName ?? (() => e)
	};
}
function n(e, t) {
	let n = t.finalize === void 0;
	return {
		tagName: e,
		nodeKind: `mapping`,
		implicit: !1,
		matchByTagPrefix: t.matchByTagPrefix ?? !1,
		create: t.create,
		addPair: t.addPair,
		has: t.has,
		keys: t.keys,
		get: t.get,
		finalize: t.finalize ?? ((e) => e),
		carrierIsResult: n,
		identify: t.identify,
		represent: t.represent ?? ((e) => e),
		representTagName: t.representTagName ?? (() => e)
	};
}
var r = e(`tag:yaml.org,2002:str`, {
	resolve: (e) => e,
	identify: (e) => typeof e == `string`
}), a = [
	``,
	`~`,
	`null`,
	`Null`,
	`NULL`
], o = e(`tag:yaml.org,2002:null`, {
	implicit: !0,
	implicitFirstChars: [
		``,
		`~`,
		`n`,
		`N`
	],
	resolve: (e) => a.indexOf(e) === -1 ? i : null,
	identify: (e) => e === null,
	represent: () => `null`
}), s = e(`tag:yaml.org,2002:null`, {
	implicit: !0,
	implicitFirstChars: [`n`],
	resolve: (e, t) => e === `null` || t && e === `` ? null : i,
	identify: (e) => e === null,
	represent: () => `null`
}), c = [
	``,
	`~`,
	`null`,
	`Null`,
	`NULL`
], l = e(`tag:yaml.org,2002:null`, {
	implicit: !0,
	implicitFirstChars: [
		``,
		`~`,
		`n`,
		`N`
	],
	resolve: (e) => c.indexOf(e) === -1 ? i : null,
	identify: (e) => e === null,
	represent: () => `null`
}), u = [
	`true`,
	`True`,
	`TRUE`
], d = [
	`false`,
	`False`,
	`FALSE`
], f = e(`tag:yaml.org,2002:bool`, {
	implicit: !0,
	implicitFirstChars: [
		`t`,
		`T`,
		`f`,
		`F`
	],
	resolve: (e) => u.indexOf(e) !== -1 || d.indexOf(e) === -1 && i,
	identify: (e) => Object.prototype.toString.call(e) === `[object Boolean]`,
	represent: (e) => e ? `true` : `false`
}), p = [`true`], ee = [`false`], te = e(`tag:yaml.org,2002:bool`, {
	implicit: !0,
	implicitFirstChars: [`t`, `f`],
	resolve: (e) => p.indexOf(e) !== -1 || ee.indexOf(e) === -1 && i,
	identify: (e) => Object.prototype.toString.call(e) === `[object Boolean]`,
	represent: (e) => e ? `true` : `false`
}), ne = [
	`true`,
	`True`,
	`TRUE`,
	`y`,
	`Y`,
	`yes`,
	`Yes`,
	`YES`,
	`on`,
	`On`,
	`ON`
], re = [
	`false`,
	`False`,
	`FALSE`,
	`n`,
	`N`,
	`no`,
	`No`,
	`NO`,
	`off`,
	`Off`,
	`OFF`
], ie = e(`tag:yaml.org,2002:bool`, {
	implicit: !0,
	implicitFirstChars: [
		`y`,
		`Y`,
		`n`,
		`N`,
		`t`,
		`T`,
		`f`,
		`F`,
		`o`,
		`O`
	],
	resolve: (e) => ne.indexOf(e) !== -1 || re.indexOf(e) === -1 && i,
	identify: (e) => Object.prototype.toString.call(e) === `[object Boolean]`,
	represent: (e) => e ? `true` : `false`
}), ae = /* @__PURE__ */ RegExp(`^(?:0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+)$`), oe = /* @__PURE__ */ RegExp(`^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$`), se = e(`tag:yaml.org,2002:int`, {
	implicit: !0,
	implicitFirstChars: [
		`-`,
		`+`,
		...`0123456789`
	],
	resolve: function(e, t) {
		if (t) {
			if (!oe.test(e)) return i;
		} else if (!ae.test(e)) return i;
		let n = function(e) {
			let t = e, n = 1;
			return (t[0] === `-` || t[0] === `+`) && (t[0] === `-` && (n = -1), t = t.slice(1)), t.startsWith(`0b`) ? n * parseInt(t.slice(2), 2) : t.startsWith(`0o`) ? n * parseInt(t.slice(2), 8) : t.startsWith(`0x`) ? n * parseInt(t.slice(2), 16) : n * parseInt(t, 10);
		}(e);
		return Number.isFinite(n) ? n : i;
	},
	identify: (e) => Number.isInteger(e) && !Object.is(e, -0) && e.toString(10).indexOf(`e`) < 0,
	represent: (e) => e.toString(10)
}), ce = /* @__PURE__ */ RegExp(`^-?(?:0|[1-9][0-9]*)$`), le = /* @__PURE__ */ RegExp(`^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$`), ue = e(`tag:yaml.org,2002:int`, {
	implicit: !0,
	implicitFirstChars: [`-`, ...`0123456789`],
	resolve: function(e, t) {
		if (t) {
			if (!le.test(e)) return i;
		} else if (!ce.test(e)) return i;
		let n = function(e) {
			let t = e, n = 1;
			return (t[0] === `-` || t[0] === `+`) && (t[0] === `-` && (n = -1), t = t.slice(1)), t.startsWith(`0b`) ? n * parseInt(t.slice(2), 2) : t.startsWith(`0o`) ? n * parseInt(t.slice(2), 8) : t.startsWith(`0x`) ? n * parseInt(t.slice(2), 16) : n * parseInt(t, 10);
		}(e);
		return Number.isFinite(n) ? n : i;
	},
	identify: (e) => Number.isInteger(e) && !Object.is(e, -0) && e.toString(10).indexOf(`e`) < 0,
	represent: (e) => e.toString(10)
}), de = /* @__PURE__ */ RegExp(`^(?:[-+]?0b[0-1_]+|[-+]?0[0-7_]+|[-+]?0x[0-9a-fA-F_]+|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+|[-+]?(?:0|[1-9][0-9_]*))$`), m = e(`tag:yaml.org,2002:int`, {
	implicit: !0,
	implicitFirstChars: [
		`-`,
		`+`,
		...`0123456789`
	],
	resolve: function(e) {
		if (!de.test(e)) return i;
		let t = function(e) {
			let t = e.replace(/_/g, ``), n = 1;
			if ((t[0] === `-` || t[0] === `+`) && (t[0] === `-` && (n = -1), t = t.slice(1)), t.startsWith(`0b`)) return n * parseInt(t.slice(2), 2);
			if (t.startsWith(`0x`)) return n * parseInt(t.slice(2), 16);
			if (t.includes(`:`)) {
				let e = 0;
				for (let n of t.split(`:`)) e = e * 60 + Number(n);
				return n * e;
			}
			return t !== `0` && t[0] === `0` ? n * parseInt(t, 8) : n * parseInt(t, 10);
		}(e);
		return Number.isFinite(t) ? t : i;
	},
	identify: (e) => Number.isInteger(e) && !Object.is(e, -0) && e.toString(10).indexOf(`e`) < 0,
	represent: (e) => e.toString(10)
}), et = /* @__PURE__ */ RegExp(`^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$`), tt = /* @__PURE__ */ RegExp(`^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$`), nt = e(`tag:yaml.org,2002:float`, {
	implicit: !0,
	implicitFirstChars: [
		`-`,
		`+`,
		`.`,
		...`0123456789`
	],
	resolve: function(e) {
		if (!et.test(e)) return i;
		let t = e.toLowerCase(), n = t[0] === `-` ? -1 : 1;
		if (`+-`.includes(t[0]) && (t = t.slice(1)), t === `.inf`) return n === 1 ? 1 / 0 : -1 / 0;
		if (t === `.nan`) return NaN;
		let r = n * parseFloat(t);
		return Number.isFinite(r) || tt.test(e) ? r : i;
	},
	identify: (e) => typeof e == `number` && (!Number.isInteger(e) || Object.is(e, -0) || e.toString(10).indexOf(`e`) >= 0),
	represent: function(e) {
		if (isNaN(e)) return `.nan`;
		if (e === 1 / 0) return `.inf`;
		if (e === -1 / 0) return `-.inf`;
		if (Object.is(e, -0)) return `-0.0`;
		let t = e.toString(10);
		return /^[-+]?[0-9]+e/.test(t) ? t.replace(`e`, `.e`) : t;
	}
}), rt = /* @__PURE__ */ RegExp(`^-?(?:0|[1-9][0-9]*)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$`), it = /* @__PURE__ */ RegExp(`^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$`), at = e(`tag:yaml.org,2002:float`, {
	implicit: !0,
	implicitFirstChars: [`-`, ...`0123456789`],
	resolve: function(e, t) {
		if (t) {
			if (!it.test(e)) return i;
			let t = e.toLowerCase(), n = t[0] === `-` ? -1 : 1;
			if (`+-`.includes(t[0]) && (t = t.slice(1)), t === `.inf`) return n === 1 ? 1 / 0 : -1 / 0;
			if (t === `.nan`) return NaN;
			let r = n * parseFloat(t);
			return Number.isFinite(r) ? r : i;
		}
		if (!rt.test(e)) return i;
		let n = Number(e);
		return Number.isFinite(n) ? n : i;
	},
	identify: (e) => typeof e == `number` && (!Number.isInteger(e) || Object.is(e, -0) || e.toString(10).indexOf(`e`) >= 0),
	represent: function(e) {
		if (isNaN(e)) return `.nan`;
		if (e === 1 / 0) return `.inf`;
		if (e === -1 / 0) return `-.inf`;
		if (Object.is(e, -0)) return `-0.0`;
		let t = e.toString(10);
		return /^[-+]?[0-9]+e/.test(t) ? t.replace(`e`, `.e`) : t;
	}
}), ot = /* @__PURE__ */ RegExp(`^(?:[-+]?(?:(?:[0-9][0-9_]*)?\\.[0-9_]*)(?:[eE][-+][0-9]+)?|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\\.[0-9_]*|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$`), st = /* @__PURE__ */ RegExp(`^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$`), h = e(`tag:yaml.org,2002:float`, {
	implicit: !0,
	implicitFirstChars: [
		`-`,
		`+`,
		`.`,
		...`0123456789`
	],
	resolve: function(e) {
		if (!ot.test(e)) return i;
		let t = e.toLowerCase().replace(/_/g, ``), n = t[0] === `-` ? -1 : 1;
		if (`+-`.includes(t[0]) && (t = t.slice(1)), t === `.inf`) return n === 1 ? 1 / 0 : -1 / 0;
		if (t === `.nan`) return NaN;
		let r = 0;
		if (t.includes(`:`)) {
			for (let e of t.split(`:`)) r = r * 60 + Number(e);
			r *= n;
		} else r = n * parseFloat(t);
		return Number.isFinite(r) || st.test(e) ? r : i;
	},
	identify: (e) => typeof e == `number` && (!Number.isInteger(e) || Object.is(e, -0) || e.toString(10).indexOf(`e`) >= 0),
	represent: function(e) {
		if (isNaN(e)) return `.nan`;
		if (e === 1 / 0) return `.inf`;
		if (e === -1 / 0) return `-.inf`;
		if (Object.is(e, -0)) return `-0.0`;
		let t = e.toString(10);
		return /^[-+]?[0-9]+e/.test(t) ? t.replace(`e`, `.e`) : t;
	}
}), ct = e(`tag:yaml.org,2002:merge`, {
	implicit: !0,
	implicitFirstChars: [`<`],
	resolve: (e, t) => e === `<<` || t && e === `` ? `<<` : i,
	identify: () => !1
}), lt = /^[A-Za-z0-9+/]*={0,2}$/, ut = e(`tag:yaml.org,2002:binary`, {
	resolve: function(e) {
		let t = e.replace(/\s/g, ``);
		if (t.length % 4 != 0 || !lt.test(t)) return i;
		let n = atob(t), r = new Uint8Array(n.length);
		for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
		return r;
	},
	identify: (e) => Object.prototype.toString.call(e) === `[object Uint8Array]`,
	represent: function(e) {
		let t = ``;
		for (let n = 0; n < e.length; n++) t += String.fromCharCode(e[n]);
		return btoa(t);
	}
}), dt = /* @__PURE__ */ RegExp(`^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$`), en = /* @__PURE__ */ RegExp(`^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$`);
function tn(e, t, n, r = 0, i = 0, a = 0, o = 0) {
	let s = new Date(Date.UTC(e, t, n, r, i, a, o));
	return s.setUTCFullYear(e, t, n), s;
}
var nn = e(`tag:yaml.org,2002:timestamp`, {
	implicit: !0,
	implicitFirstChars: [...`0123456789`],
	resolve: function(e) {
		let t = dt.exec(e);
		if (t === null && (t = en.exec(e)), t === null) return i;
		let n = +t[1], r = t[2] - 1, a = +t[3];
		if (!t[4]) {
			let e = tn(n, r, a);
			return e.getUTCFullYear() !== n || e.getUTCMonth() !== r || e.getUTCDate() !== a ? i : e;
		}
		let o = +t[4], s = +t[5], c = +t[6], l = 0;
		if (o > 23 || s > 59 || c > 59) return i;
		if (t[7]) {
			let e = t[7].slice(0, 3);
			for (; e.length < 3;) e += `0`;
			l = +e;
		}
		let u = tn(n, r, a, o, s, c, l);
		if (u.getUTCFullYear() !== n || u.getUTCMonth() !== r || u.getUTCDate() !== a) return i;
		if (t[9]) {
			let e = +t[10], n = +(t[11] || 0);
			if (e > 23 || n > 59) return i;
			let r = (e * 60 + n) * 6e4;
			u.setTime(u.getTime() - (t[9] === `-` ? -r : r));
		}
		return u;
	},
	identify: (e) => e instanceof Date,
	represent: (e) => e.toISOString()
}), rn = t(`tag:yaml.org,2002:seq`, {
	create: () => [],
	addItem: (e, t) => {
		e.push(t);
	},
	identify: Array.isArray
});
function g(e) {
	if (typeof e != `object` || !e || Array.isArray(e)) return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || t === Object.prototype;
}
function an(e, t) {
	let n = {};
	for (let r of t) e[r] !== void 0 && (n[r] = e[r]);
	return n;
}
var on = t(`tag:yaml.org,2002:omap`, {
	create: () => ({
		list: [],
		seen: /* @__PURE__ */ new Set()
	}),
	addItem: (e, t) => {
		let n;
		if (t instanceof Map) {
			if (t.size !== 1) return `cannot resolve an ordered map item`;
			n = t.keys().next().value;
		} else if (g(t)) {
			let e = Object.keys(t);
			if (e.length !== 1) return `cannot resolve an ordered map item`;
			n = e[0];
		} else return `cannot resolve an ordered map item`;
		return e.seen.has(n) ? `duplicate key in ordered map` : (e.seen.add(n), e.list.push(t), ``);
	},
	finalize: (e) => e.list,
	identify: () => !1
}), sn = t(`tag:yaml.org,2002:pairs`, {
	create: () => [],
	addItem: (e, t) => {
		if (t instanceof Map) return t.size === 1 ? (e.push(t.entries().next().value), ``) : `cannot resolve a pairs item`;
		if (Object.prototype.toString.call(t) !== `[object Object]`) return `cannot resolve a pairs item`;
		let n = Object.keys(t);
		return n.length === 1 ? (e.push([n[0], t[n[0]]]), ``) : `cannot resolve a pairs item`;
	},
	identify: () => !1
}), cn = n(`tag:yaml.org,2002:map`, {
	create: () => ({}),
	identify: g,
	represent: (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n of Object.keys(e)) t.set(n, e[n]);
		return t;
	},
	addPair: (e, t, n) => {
		if (typeof t == `object` && t) return `object-based map does not support complex keys`;
		let r = String(t);
		return r === `__proto__` ? Object.defineProperty(e, r, {
			value: n,
			enumerable: !0,
			configurable: !0,
			writable: !0
		}) : e[r] = n, ``;
	},
	has: (e, t) => typeof t == `object` && t ? !1 : Object.prototype.hasOwnProperty.call(e, String(t)),
	keys: (e) => Object.keys(e),
	get: (e, t) => {
		let n = String(t);
		return Object.prototype.hasOwnProperty.call(e, n) ? e[n] : null;
	}
}), ln = n(`tag:yaml.org,2002:set`, {
	create: () => /* @__PURE__ */ new Set(),
	identify: (e) => e instanceof Set,
	represent: (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) t.set(n, null);
		return t;
	},
	addPair: (e, t, n) => n === null ? (e.add(t), ``) : `cannot resolve a set item`,
	has: (e, t) => e.has(t),
	keys: (e) => e.keys(),
	get: () => null
}), _ = class e {
	tags;
	implicitScalarTags;
	implicitScalarByFirstChar;
	implicitScalarAnyFirstChar;
	defaultScalarTag;
	defaultSequenceTag;
	defaultMappingTag;
	exact;
	prefix;
	constructor(e) {
		let t = function(e) {
			let t = [];
			for (let n of e) {
				let e = t.length;
				for (let r = 0; r < t.length; r++) {
					let i = t[r];
					if (i.nodeKind === n.nodeKind && i.tagName === n.tagName && i.matchByTagPrefix === n.matchByTagPrefix) {
						e = r;
						break;
					}
				}
				t[e] = n;
			}
			return t;
		}(e), n = [], r = {
			scalar: Object.create(null),
			sequence: Object.create(null),
			mapping: Object.create(null)
		}, i = {
			scalar: [],
			sequence: [],
			mapping: []
		};
		for (let e of t) {
			if (e.nodeKind === `scalar` && e.implicit) {
				if (e.matchByTagPrefix) throw Error(`Implicit scalar tags cannot match by tag prefix`);
				n.push(e);
			}
			switch (e.nodeKind) {
				case `scalar`:
					e.matchByTagPrefix ? i.scalar.push(e) : r.scalar[e.tagName] = e;
					break;
				case `sequence`:
					e.matchByTagPrefix ? i.sequence.push(e) : r.sequence[e.tagName] = e;
					break;
				case `mapping`: e.matchByTagPrefix ? i.mapping.push(e) : r.mapping[e.tagName] = e;
			}
		}
		let a = n.filter((e) => e.implicitFirstChars === null), o = /* @__PURE__ */ new Set();
		for (let e of n) if (e.implicitFirstChars !== null) for (let t of e.implicitFirstChars) o.add(t);
		let s = /* @__PURE__ */ new Map();
		for (let e of o) s.set(e, n.filter((t) => t.implicitFirstChars === null || t.implicitFirstChars.indexOf(e) !== -1));
		let c = r.scalar[`tag:yaml.org,2002:str`];
		if (!c) throw Error(`schema does not define the default scalar tag (tag:yaml.org,2002:str)`);
		this.tags = t, this.implicitScalarTags = n, this.implicitScalarByFirstChar = s, this.implicitScalarAnyFirstChar = a, this.defaultScalarTag = c, this.defaultSequenceTag = r.sequence[`tag:yaml.org,2002:seq`], this.defaultMappingTag = r.mapping[`tag:yaml.org,2002:map`], this.exact = r, this.prefix = i;
	}
	lookupScalarTag(e) {
		let t = this.exact.scalar[e];
		if (t) return t;
		for (let t of this.prefix.scalar) if (e.startsWith(t.tagName)) return t;
	}
	lookupSequenceTag(e) {
		let t = this.exact.sequence[e];
		if (t) return t;
		for (let t of this.prefix.sequence) if (e.startsWith(t.tagName)) return t;
	}
	lookupMappingTag(e) {
		let t = this.exact.mapping[e];
		if (t) return t;
		for (let t of this.prefix.mapping) if (e.startsWith(t.tagName)) return t;
	}
	resolveImplicitScalarTag(e) {
		let t = this.implicitScalarByFirstChar.get(e.charAt(0)) ?? this.implicitScalarAnyFirstChar;
		for (let n of t) {
			let t = n.resolve(e, !1, n.tagName);
			if (t !== i) return {
				value: t,
				tag: n
			};
		}
		let n = this.defaultScalarTag;
		return {
			value: n.resolve(e, !1, n.tagName),
			tag: n
		};
	}
	withTags(...t) {
		let n = [];
		for (let e of t) n = n.concat(e);
		return new e([...this.tags, ...n]);
	}
}, un = new _([
	r,
	rn,
	cn
]);
new _([
	...un.tags,
	s,
	te,
	ue,
	at
]);
var dn = new _([
	...un.tags,
	o,
	f,
	se,
	nt
]);
function er(e) {
	if (Array.isArray(e)) {
		let t = Array.prototype.slice.call(e);
		for (let e = 0; e < t.length; e++) {
			if (Array.isArray(t[e])) return null;
			typeof t[e] == `object` && Object.prototype.toString.call(t[e]) === `[object Object]` && (t[e] = `[object Object]`);
		}
		return String(t);
	}
	return typeof e == `object` && Object.prototype.toString.call(e) === `[object Object]` ? `[object Object]` : String(e);
}
new _([
	...un.tags,
	l,
	ie,
	m,
	h,
	nn,
	ct,
	ut,
	on,
	sn,
	ln
]).withTags({
	...m,
	resolve: (e, t, n) => {
		let r = m.resolve(e, t, n);
		return r === i ? se.resolve(e, t, n) : r;
	}
}, {
	...h,
	resolve: (e, t, n) => {
		let r = h.resolve(e, t, n);
		return r === i ? nt.resolve(e, t, n) : r;
	}
}), n(`tag:yaml.org,2002:map`, {
	create: () => /* @__PURE__ */ new Map(),
	addPair: (e, t, n) => (e.set(t, n), ``),
	has: (e, t) => e.has(t),
	keys: (e) => e.keys(),
	get: (e, t) => e.get(t),
	identify: (e) => e instanceof Map || g(e),
	represent: (e) => {
		if (e instanceof Map) return e;
		let t = /* @__PURE__ */ new Map();
		for (let n of Object.keys(e)) t.set(n, e[n]);
		return t;
	}
}), n(`tag:yaml.org,2002:map`, {
	create: () => ({}),
	identify: g,
	represent: (e) => {
		let t = /* @__PURE__ */ new Map();
		for (let n of Object.keys(e)) t.set(n, e[n]);
		return t;
	},
	addPair: (e, t, n) => {
		let r = er(t);
		return r === null ? `nested arrays are not supported inside keys` : (r === `__proto__` ? Object.defineProperty(e, r, {
			value: n,
			enumerable: !0,
			configurable: !0,
			writable: !0
		}) : e[r] = n, ``);
	},
	has: (e, t) => {
		let n = er(t);
		return n !== null && Object.prototype.hasOwnProperty.call(e, n);
	},
	keys: (e) => Object.keys(e),
	get: (e, t) => {
		let n = String(t);
		return Object.prototype.hasOwnProperty.call(e, n) ? e[n] : null;
	}
});
var tr = {
	maxLength: 79,
	indent: 1,
	linesBefore: 3,
	linesAfter: 2
};
function v(e, t, n, r, i) {
	let a = ``, o = ``, s = Math.floor(i / 2) - 1;
	return r - t > s && (a = ` ... `, t = r - s + a.length), n - r > s && (o = ` ...`, n = r + s - o.length), {
		str: a + e.slice(t, n).replace(/\t/g, `→`) + o,
		pos: r - t + a.length
	};
}
function y(e, t) {
	return ` `.repeat(Math.max(t - e.length, 0)) + e;
}
function nr(e, t) {
	let n = ``;
	return e.mark ? (e.mark.name && (n += `in "${e.mark.name}" `), n += `(${e.mark.line + 1}:${e.mark.column + 1})`, !t && e.mark.snippet && (n += `

${e.mark.snippet}`), `${e.reason} ${n}`) : e.reason;
}
var b = class e extends Error {
	reason;
	mark;
	constructor(e, t) {
		super(), this.name = `YAMLException`, this.reason = e, this.mark = t, this.message = nr(this, !1), Error.captureStackTrace && Error.captureStackTrace(this, this.constructor);
	}
	toString(e) {
		return `${this.name}: ${nr(this, e)}`;
	}
	static throwAt(t, n, r, i = ``) {
		let a = 0, o = 0;
		for (let e = 0; e < n; e++) {
			let n = t.charCodeAt(e);
			n === 10 ? (a++, o = e + 1) : n === 13 && (a++, t.charCodeAt(e + 1) === 10 && e++, o = e + 1);
		}
		let s = {
			name: i,
			buffer: t,
			position: n,
			line: a,
			column: n - o
		};
		throw s.snippet = function(e, t) {
			if (!e.buffer) return null;
			let n = { ...tr }, r = /\r?\n|\r|\0/g, i = [0], a = [], o, s = -1;
			for (; o = r.exec(e.buffer);) a.push(o.index), i.push(o.index + o[0].length), e.position <= o.index && s < 0 && (s = i.length - 2);
			s < 0 && (s = i.length - 1);
			let c = ``, l = Math.min(e.line + n.linesAfter, a.length).toString().length, u = n.maxLength - (n.indent + l + 3);
			for (let t = 1; t <= n.linesBefore && !(s - t < 0); t++) {
				let r = v(e.buffer, i[s - t], a[s - t], e.position - (i[s] - i[s - t]), u);
				c = `${` `.repeat(n.indent)}${y((e.line - t + 1).toString(), l)} | ${r.str}
${c}`;
			}
			let d = v(e.buffer, i[s], a[s], e.position, u);
			c += `${` `.repeat(n.indent)}${y((e.line + 1).toString(), l)} | ${d.str}
`, c += `${`-`.repeat(n.indent + l + 3 + d.pos)}^
`;
			for (let t = 1; t <= n.linesAfter && !(s + t >= a.length); t++) {
				let r = v(e.buffer, i[s + t], a[s + t], e.position - (i[s] - i[s + t]), u);
				c += `${` `.repeat(n.indent)}${y((e.line + t + 1).toString(), l)} | ${r.str}
`;
			}
			return c.replace(/\n$/, ``);
		}(s), new e(r, s);
	}
}, x = {
	DOCUMENT: 1,
	SEQUENCE: 2,
	MAPPING: 3,
	SCALAR: 4,
	ALIAS: 5,
	POP: 6
}, S = {
	PLAIN: 1,
	SINGLE_QUOTED: 2,
	DOUBLE_QUOTED: 3,
	LITERAL_BLOCK: 4,
	FOLDED_BLOCK: 5
}, C = {
	BLOCK: 1,
	FLOW: 2
}, w = {
	CLIP: 1,
	STRIP: 2,
	KEEP: 3
}, rr = -1;
function ir(e) {
	switch (e) {
		case 48: return `\0`;
		case 97: return `\x07`;
		case 98: return `\b`;
		case 116:
		case 9: return `	`;
		case 110: return `
`;
		case 118: return `\v`;
		case 102: return `\f`;
		case 114: return `\r`;
		case 101: return `\x1B`;
		case 32: return ` `;
		case 34: return `"`;
		case 47: return `/`;
		case 92: return `\\`;
		case 78: return ``;
		case 95: return `\xA0`;
		case 76: return `\u2028`;
		case 80: return `\u2029`;
		default: return ``;
	}
}
var ar = Array(256), or = Array(256);
for (let e = 0; e < 256; e++) ar[e] = +!!ir(e), or[e] = ir(e);
function sr(e) {
	return e <= 65535 ? String.fromCharCode(e) : String.fromCharCode((e - 65536 >> 10) + 55296, (e - 65536 & 1023) + 56320);
}
function cr(e) {
	return e >= 48 && e <= 57 ? e - 48 : (e | 32) - 87;
}
function lr(e) {
	return e === 120 ? 2 : e === 117 ? 4 : 8;
}
function T(e, t, n) {
	let r = 0;
	for (; t < n;) {
		let n = e.charCodeAt(t);
		if (n === 10) r++, t++;
		else if (n === 13) r++, t++, e.charCodeAt(t) === 10 && t++;
		else if (n === 32 || n === 9) t++;
		else break;
	}
	return {
		position: t,
		breaks: r
	};
}
function ur(e) {
	return e === 1 ? ` ` : `
`.repeat(e - 1);
}
function dr(e, t, n) {
	let r = ``, i = t, a = t, o = t;
	for (; i < n;) {
		let t = e.charCodeAt(i);
		if (t === 10 || t === 13) {
			r += e.slice(a, o);
			let t = T(e, i, n);
			r += ur(t.breaks), i = a = o = t.position;
		} else i++, t !== 32 && t !== 9 && (o = i);
	}
	return r + e.slice(a, o);
}
function ei(e, t, n) {
	let r = ``, i = t, a = t, o = t;
	for (; i < n;) {
		let t = e.charCodeAt(i);
		if (t === 39) r += e.slice(a, i) + `'`, i += 2, a = o = i;
		else if (t === 10 || t === 13) {
			r += e.slice(a, o);
			let t = T(e, i, n);
			r += ur(t.breaks), i = a = o = t.position;
		} else i++, t !== 32 && t !== 9 && (o = i);
	}
	return r + e.slice(a, n);
}
function ti(e, t, n) {
	let r = ``, i = t, a = t, o = t;
	for (; i < n;) {
		let t = e.charCodeAt(i);
		if (t === 92) {
			r += e.slice(a, i), i++;
			let t = e.charCodeAt(i);
			if (t === 10 || t === 13) i = T(e, i, n).position;
			else if (t < 256 && ar[t]) r += or[t], i++;
			else {
				let n = lr(t), a = 0;
				for (; n > 0; n--) {
					i++;
					let t = cr(e.charCodeAt(i));
					a = (a << 4) + t;
				}
				r += sr(a), i++;
			}
			a = o = i;
		} else if (t === 10 || t === 13) {
			r += e.slice(a, o);
			let t = T(e, i, n);
			r += ur(t.breaks), i = a = o = t.position;
		} else i++, t !== 32 && t !== 9 && (o = i);
	}
	return r + e.slice(a, n);
}
function ni(e, t, n, r, i, a) {
	let o = r < 0 ? 0 : r, s = e.slice(t, n).replace(/\r\n?/g, `
`), c = s === `` ? [] : (s.endsWith(`
`) ? s.slice(0, -1) : s).split(`
`), l = ``, u = !1, d = 0, f = !1;
	for (let e of c) {
		let t = 0;
		for (; t < o && e.charCodeAt(t) === 32;) t++;
		if (r < 0 || t >= e.length) {
			d++;
			continue;
		}
		let n = e.slice(o), i = n.charCodeAt(0);
		a ? i === 32 || i === 9 ? (f = !0, l += `
`.repeat(u ? 1 + d : d)) : f ? (f = !1, l += `
`.repeat(d + 1)) : d === 0 ? u && (l += ` `) : l += `
`.repeat(d) : l += `
`.repeat(u ? 1 + d : d), l += n, u = !0, d = 0;
	}
	return i === w.KEEP ? l += `
`.repeat(u ? 1 + d : d) : i !== w.STRIP && u && (l += `
`), l;
}
var ri = Object.assign(Object.create(null), {
	"!": `!`,
	"!!": `tag:yaml.org,2002:`
});
function E(e) {
	let t = ``, n = 0;
	for (; n < e.length;) {
		if (e.charCodeAt(n) !== 37) {
			t += e[n++];
			continue;
		}
		let r = parseInt(e.slice(n + 1, n + 3), 16);
		if (n += 3, r >= 192) {
			let t = r < 224 ? 1 : r < 240 ? 2 : 3;
			for (r &= (1 << 6 - t) - 1; t-- > 0;) r = r << 6 | parseInt(e.slice(n + 1, n + 3), 16) & 63, n += 3;
		}
		r < 65536 ? t += String.fromCharCode(r) : (r -= 65536, t += String.fromCharCode(55296 | r >> 10, 56320 | r & 1023));
	}
	return t;
}
function ii(e, t) {
	if (e.startsWith(`!<`) && e.endsWith(`>`)) return E(e.slice(2, -1));
	let n = e.indexOf(`!`, 1), r = n === -1 ? `!` : e.slice(0, n + 1);
	return E(t?.[r] ?? ri[r] ?? r) + E(e.slice(r.length));
}
var D = -1, ai = `tag:yaml.org,2002:merge`, oi = {
	filename: ``,
	schema: dn,
	json: !1,
	maxTotalMergeKeys: 1e4,
	maxAliases: -1
};
function si(e) {
	return `tagStart` in e && e.tagStart !== D ? e.tagStart : `anchorStart` in e && e.anchorStart !== D ? e.anchorStart : `valueStart` in e && e.valueStart !== D ? e.valueStart : `start` in e ? e.start : 0;
}
function O(e, t) {
	b.throwAt(e.source, e.position, t, e.filename);
}
function ci(e, t, n, r) {
	try {
		return n.finalize(r);
	} catch (n) {
		if (n instanceof b) throw n;
		b.throwAt(e.source, t, n instanceof Error ? n.message : String(n), e.filename);
	}
}
function li(e, t) {
	let n = function(e, t) {
		if (t.valueStart === rr) return ``;
		let { valueStart: n, valueEnd: r } = t;
		if (t.fast) return e.slice(n, r);
		switch (t.style) {
			case S.SINGLE_QUOTED: return ei(e, n, r);
			case S.DOUBLE_QUOTED: return ti(e, n, r);
			case S.LITERAL_BLOCK: return ni(e, n, r, t.indent, t.chomping, !1);
			case S.FOLDED_BLOCK: return ni(e, n, r, t.indent, t.chomping, !0);
			default: return dr(e, n, r);
		}
	}(e.source, t), r = t.tagStart === D ? `` : e.source.slice(t.tagStart, t.tagEnd), a = e.schema.defaultScalarTag;
	if (r !== ``) {
		if (r === `!`) return {
			value: n,
			tag: a
		};
		let t = ii(r, e.tagHandlers), o = e.schema.lookupScalarTag(t);
		if (o) {
			let r = o.resolve(n, !0, t);
			return r === i && O(e, `cannot resolve a node with !<${t}> explicit tag`), {
				value: r,
				tag: o
			};
		}
		let s = e.schema.lookupMappingTag(t) ?? e.schema.lookupSequenceTag(t);
		if (s) {
			n !== `` && O(e, `cannot resolve a node with !<${t}> explicit tag`);
			let r = s.create(t);
			return {
				value: s.carrierIsResult ? r : ci(e, e.position, s, r),
				tag: s
			};
		}
		O(e, `unknown scalar tag !<${t}>`);
	}
	return t.style === S.PLAIN ? e.schema.resolveImplicitScalarTag(n) : {
		value: a.resolve(n, !1, a.tagName),
		tag: a
	};
}
function ui(e, t, n) {
	let r = t.tagStart === D ? `` : e.source.slice(t.tagStart, t.tagEnd);
	return r === `` || r === `!` ? n : ii(r, e.tagHandlers);
}
function di(e) {
	return e.nodeKind === `mapping`;
}
function ea(e) {
	e.totalMergeKeys++, e.maxTotalMergeKeys !== -1 && e.totalMergeKeys > e.maxTotalMergeKeys && O(e, `merge keys exceeded maxTotalMergeKeys (${e.maxTotalMergeKeys})`);
}
function ta(e, t, n, r) {
	ea(e);
	for (let i of r.keys(n)) {
		if (ea(e), t.tag.has(t.value, i)) continue;
		let a = t.tag.addPair(t.value, i, r.get(n, i));
		a && O(e, a), t.overridable ??= /* @__PURE__ */ new Set(), t.overridable.add(i);
	}
}
function k(e, t, n) {
	let r = e.frames[e.frames.length - 1];
	if (r.kind === `document`) r.value = t, r.hasValue = !0;
	else if (r.kind === `sequence`) {
		di(n) && e.nodeTags.set(t, n);
		let i = r.tag.addItem(r.value, t, r.index++);
		i && O(e, i);
	} else if (r.hasKey) {
		let i = r.key;
		r.key = void 0, r.hasKey = !1, function(e, t, n, r, i) {
			if (e.position = t.keyPosition, t.keyIsMerge) {
				if (e.position = t.keyPosition, di(i)) ta(e, t, r, i);
				else if (i.nodeKind === `sequence` && Array.isArray(r)) {
					r.length > 100 && O(e, `abnormal merge sequence size`);
					for (let n of r) {
						let r = e.nodeTags.get(n);
						r || O(e, `cannot merge mappings; the provided source object is unacceptable`), ta(e, t, n, r);
					}
				} else O(e, `cannot merge mappings; the provided source object is unacceptable`);
				return;
			}
			!e.json && t.tag.has(t.value, n) && !t.overridable?.has(n) && O(e, `duplicated mapping key`);
			let a = t.tag.addPair(t.value, n, r);
			a && O(e, a), t.overridable?.delete(n);
		}(e, r, i, t, n);
	} else r.key = t, r.keyPosition = e.position, r.hasKey = !0, r.keyIsMerge = n.tagName === ai;
}
function A(e, t, n, r, i) {
	if (t.anchorStart !== D) {
		let a = {
			value: n,
			tag: r,
			isValueFinal: i
		};
		return e.anchors.set(e.source.slice(t.anchorStart, t.anchorEnd), a), a;
	}
	return null;
}
var j = -1, na = Object.prototype.hasOwnProperty, M = 1, ra = 2, ia = 3, N = 4, aa = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/, oa = /[,\[\]{}]/, sa = /^(?:!|!!|![0-9A-Za-z-]+!)$/, ca = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$,_.!~*'()\[\]])`, la = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$.~*'()_])`, ua = RegExp(`^(?:${ca})*$`), da = RegExp(`^(?:${la})+$`), eo = RegExp(`^(?:!(?:${ca})*|${la}(?:${ca})*)$`), to = {
	filename: ``,
	maxDepth: 100
};
function no(e, t, n, r, i, a, o) {
	e.events.push({
		type: x.SEQUENCE,
		start: t,
		anchorStart: n,
		anchorEnd: r,
		tagStart: i,
		tagEnd: a,
		style: o
	});
}
function ro(e, t, n, r, i, a, o) {
	e.events.push({
		type: x.MAPPING,
		start: t,
		anchorStart: n,
		anchorEnd: r,
		tagStart: i,
		tagEnd: a,
		style: o
	});
}
function io(e, t) {
	e.events.splice(t.eventsLength, 0, {
		type: x.MAPPING,
		start: t.position,
		anchorStart: j,
		anchorEnd: j,
		tagStart: j,
		tagEnd: j,
		style: C.FLOW
	});
}
function P(e, t, n, r, i, a, o, s, c = w.CLIP, l = -1, u = !1) {
	e.events.push({
		type: x.SCALAR,
		valueStart: t,
		valueEnd: n,
		anchorStart: r,
		anchorEnd: i,
		tagStart: a,
		tagEnd: o,
		style: s,
		chomping: c,
		indent: l,
		fast: u
	});
}
function F(e) {
	e.events.push({ type: x.POP });
}
function I(e) {
	P(e, j, j, j, j, j, j, S.PLAIN);
}
function ao() {
	return {
		anchorStart: j,
		anchorEnd: j,
		tagStart: j,
		tagEnd: j
	};
}
function L(e) {
	return {
		position: e.position,
		line: e.line,
		lineStart: e.lineStart,
		lineIndent: e.lineIndent,
		firstTabInLine: e.firstTabInLine,
		eventsLength: e.events.length
	};
}
function R(e, t) {
	e.position = t.position, e.line = t.line, e.lineStart = t.lineStart, e.lineIndent = t.lineIndent, e.firstTabInLine = t.firstTabInLine, e.events.length = t.eventsLength;
}
function z(e, t) {
	b.throwAt(e.input.slice(0, e.length), e.position, t, e.filename);
}
function B(e) {
	return e === 10 || e === 13;
}
function V(e) {
	return e === 9 || e === 32;
}
function H(e) {
	return V(e) || B(e);
}
function U(e) {
	return e === 0 || H(e);
}
function W(e) {
	return e === 44 || e === 91 || e === 93 || e === 123 || e === 125;
}
function oo(e) {
	return e >= 48 && e <= 57 ? e - 48 : -1;
}
function so(e) {
	if (e >= 48 && e <= 57) return e - 48;
	let t = e | 32;
	return t >= 97 && t <= 102 ? t - 97 + 10 : -1;
}
function co(e) {
	return e === 120 ? 2 : e === 117 ? 4 : e === 85 ? 8 : 0;
}
function lo(e) {
	return e === 48 || e === 97 || e === 98 || e === 116 || e === 9 || e === 110 || e === 118 || e === 102 || e === 114 || e === 101 || e === 32 || e === 34 || e === 47 || e === 92 || e === 78 || e === 95 || e === 76 || e === 80;
}
function G(e) {
	e.input.charCodeAt(e.position) === 10 ? e.position++ : (e.position++, e.input.charCodeAt(e.position) === 10 && e.position++), e.line++, e.lineStart = e.position, e.lineIndent = 0, e.firstTabInLine = -1;
}
function K(e, t) {
	let n = 0, r = e.input.charCodeAt(e.position), i = e.position === e.lineStart || H(e.input.charCodeAt(e.position - 1));
	for (; r !== 0;) {
		for (; V(r);) i = !0, r === 9 && e.firstTabInLine === -1 && (e.firstTabInLine = e.position), r = e.input.charCodeAt(++e.position);
		if (t && i && r === 35) do
			r = e.input.charCodeAt(++e.position);
		while (!B(r) && r !== 0);
		if (!B(r)) break;
		for (G(e), n++, i = !0, r = e.input.charCodeAt(e.position); r === 32;) e.lineIndent++, r = e.input.charCodeAt(++e.position);
	}
	return n;
}
function q(e, t = e.position) {
	let n = e.input.charCodeAt(t);
	if ((n === 45 || n === 46) && n === e.input.charCodeAt(t + 1) && n === e.input.charCodeAt(t + 2)) {
		let n = e.input.charCodeAt(t + 3);
		return n === 0 || H(n);
	}
	return !1;
}
function uo(e) {
	e.position === e.lineStart && e.input.charCodeAt(e.position) === 65279 && (e.position++, e.lineStart = e.position);
}
function J(e) {
	if (e.position !== e.lineStart) return !1;
	if (q(e)) return !0;
	if (e.input.charCodeAt(e.position) !== 65279) return !1;
	let t = L(e);
	uo(e), K(e, !0);
	let n = e.input.charCodeAt(e.position), r = e.position === e.lineStart && (n === 37 || n === 45 && q(e));
	return R(e, t), r;
}
function es(e) {
	let t = e.input.charCodeAt(e.position);
	for (; t !== 0 && !B(t);) t = e.input.charCodeAt(++e.position);
}
function ts(e, t, n) {
	let r = aa.exec(e.input.slice(t, n));
	r !== null && (e.position = t + r.index + r[0].length - 1, z(e, `the stream contains non-printable characters`));
}
function ns(e, t, n) {
	if (e.input.charCodeAt(e.position) !== 33) return !1;
	t.tagStart !== j && z(e, `duplication of a tag property`);
	let r = e.position, i = !1, a = !1, o = `!`, s = e.input.charCodeAt(++e.position);
	s === 60 ? (i = !0, s = e.input.charCodeAt(++e.position)) : s === 33 && (a = !0, o = `!!`, s = e.input.charCodeAt(++e.position));
	let c = e.position, l;
	if (i) {
		for (; s !== 0 && s !== 62;) s = e.input.charCodeAt(++e.position);
		s !== 62 && z(e, `unexpected end of the stream within a verbatim tag`), l = e.input.slice(c, e.position), e.position++;
	} else {
		for (; s !== 0 && !H(s) && !(n && W(s));) s === 33 && (a ? z(e, `tag suffix cannot contain exclamation marks`) : (o = e.input.slice(c - 1, e.position + 1), sa.test(o) || z(e, `named tag handle cannot contain such characters`), a = !0, c = e.position + 1)), s = e.input.charCodeAt(++e.position);
		l = e.input.slice(c, e.position), oa.test(l) && z(e, `tag suffix cannot contain flow indicator characters`);
	}
	return l && !(i ? ua.test(l) : da.test(l)) && z(e, `tag name cannot contain such characters: ${l}`), !i && o !== `!` && o !== `!!` && !na.call(e.tagHandlers, o) && z(e, `undeclared tag handle "${o}"`), t.tagStart = r, t.tagEnd = e.position, !0;
}
function rs(e, t) {
	if (e.input.charCodeAt(e.position) !== 38) return !1;
	t.anchorStart !== j && z(e, `duplication of an anchor property`), e.position++;
	let n = e.position;
	for (; e.input.charCodeAt(e.position) !== 0 && !H(e.input.charCodeAt(e.position)) && !W(e.input.charCodeAt(e.position));) e.position++;
	return e.position === n && z(e, `name of an anchor node must contain at least one character`), t.anchorStart = n, t.anchorEnd = e.position, !0;
}
function Y(e, t) {
	K(e, !1), e.lineIndent < t && z(e, `deficient indentation`);
}
function X(e, t) {
	let n = e.line;
	K(e, !0), (e.line > n && e.lineIndent < t || e.firstTabInLine !== -1 && e.lineIndent < t) && z(e, `deficient indentation`);
}
function is(e, t, n) {
	if (e.firstTabInLine !== -1 || e.input.charCodeAt(e.position) !== 45 || !U(e.input.charCodeAt(e.position + 1))) return !1;
	for (no(e, e.position, n.anchorStart, n.anchorEnd, n.tagStart, n.tagEnd, C.BLOCK); e.input.charCodeAt(e.position) === 45 && U(e.input.charCodeAt(e.position + 1));) {
		e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, z(e, `tab characters must not be used in indentation`));
		let n = e.line;
		e.position++;
		let r = K(e, !0) > 0;
		if (e.firstTabInLine !== -1 && e.input.charCodeAt(e.position) === 45 && U(e.input.charCodeAt(e.position + 1)) && z(e, `bad indentation of a sequence entry`), r && e.lineIndent <= t ? I(e) : Z(e, t, ia, !1, !0), K(e, !0), e.lineIndent < t || e.position >= e.length) break;
		e.lineIndent > t && z(e, `bad indentation of a sequence entry`), e.line === n && e.input.charCodeAt(e.position) === 45 && U(e.input.charCodeAt(e.position + 1)) && z(e, `bad indentation of a sequence entry`);
	}
	return F(e), !0;
}
function as(e, t, n, r) {
	let i = !1, a = !1, o = !1, s = !1;
	if (e.firstTabInLine !== -1) return !1;
	let c = e.input.charCodeAt(e.position);
	for (; c !== 0;) {
		!i && e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, z(e, `tab characters must not be used in indentation`));
		let l = e.input.charCodeAt(e.position + 1), u = e.line;
		if ((c === 63 || c === 58) && U(l)) o ||= (ro(e, e.position, r.anchorStart, r.anchorEnd, r.tagStart, r.tagEnd, C.BLOCK), !0), c === 63 ? (i && I(e), i = a = !0) : (i || (I(e), a = !0), i = !1), e.position += 1, s = !0;
		else {
			i &&= (I(e), !1);
			let t = L(e);
			if (!Z(e, n, ra, !1, !0)) break;
			if (e.line === u) {
				for (c = e.input.charCodeAt(e.position); V(c);) c = e.input.charCodeAt(++e.position);
				if (c === 58) c = e.input.charCodeAt(++e.position), U(c) || z(e, `a whitespace character is expected after the key-value separator within a block mapping`), o ||= (e.events.splice(t.eventsLength, 0, {
					type: x.MAPPING,
					start: t.position,
					anchorStart: r.anchorStart,
					anchorEnd: r.anchorEnd,
					tagStart: r.tagStart,
					tagEnd: r.tagEnd,
					style: C.BLOCK
				}), !0), a = !0, s = i = !1;
				else if (a) z(e, `expected ':' after a mapping key`);
				else return r.anchorStart !== j || r.tagStart !== j ? (R(e, t), !1) : !0;
			} else if (a) z(e, `can not read a block mapping entry; a multiline key may not be an implicit key`);
			else return r.anchorStart !== j || r.tagStart !== j ? (R(e, t), !1) : !0;
		}
		if (Z(e, t, N, !0, s) && (s = !1), i || (s &&= (I(e), !1)), K(e, !0), c = e.input.charCodeAt(e.position), (e.line === u || e.lineIndent > t) && c !== 0) z(e, `bad indentation of a mapping entry`);
		else if (e.lineIndent < t) break;
	}
	return a ? (i && I(e), o && F(e), !0) : !1;
}
function Z(e, t, n, r, i, a = !0) {
	e.depth >= e.maxDepth && z(e, `nesting exceeded maxDepth (${e.maxDepth})`), e.depth++;
	let o = 1, s = !1, c = !1, l = null, u = ao(), d = n === N || n === ia, f = d, p = d;
	if (r && K(e, !0) && (s = !0, o = e.lineIndent > t ? 1 : e.lineIndent === t ? 0 : -1), o === 1) for (;;) {
		let r = e.input.charCodeAt(e.position), i = L(e);
		if (s && o !== 1 && (r === 33 || r === 38)) break;
		if (s && p && (u.tagStart !== j || u.anchorStart !== j) && (r === 33 || r === 38)) {
			let n = L(e), r = t + 1;
			if (as(e, e.position - e.lineStart, r, u) && e.events[n.eventsLength]?.type === x.MAPPING) return e.depth--, !0;
			R(e, n);
		}
		if (s && (r === 33 && u.tagStart !== j || r === 38 && u.anchorStart !== j) || !ns(e, u, n === M) && !rs(e, u)) break;
		l === null && (l = i), K(e, !0) ? (s = !0, f = p, o = e.lineIndent > t ? 1 : e.lineIndent === t ? 0 : -1) : f = !1;
	}
	if (f &&= s || i, o === 1 || n === N) {
		let r = n === M || n === ra ? t : t + 1, i = e.position - e.lineStart;
		if (o === 1) {
			if (f && (is(e, i, u) || as(e, i, r, u)) || function(e, t, n) {
				let r = e.input.charCodeAt(e.position), i = r === 123, a = e.position, o = !0;
				if (r !== 91 && r !== 123) return !1;
				let s = i ? 125 : 93;
				for (i ? ro(e, a, n.anchorStart, n.anchorEnd, n.tagStart, n.tagEnd, C.FLOW) : no(e, a, n.anchorStart, n.anchorEnd, n.tagStart, n.tagEnd, C.FLOW), e.position++; e.input.charCodeAt(e.position) !== 0;) {
					X(e, t);
					let n = e.input.charCodeAt(e.position);
					if (n === s) return e.position++, F(e), !0;
					o ? n === 44 && z(e, `expected the node content, but found ','`) : z(e, `missed comma between flow collection entries`);
					let r = !1, a = !1;
					n === 63 && H(e.input.charCodeAt(e.position + 1)) && (r = a = !0, e.position += 1, X(e, t));
					let c = e.line, l = L(e), u = Z(e, t, M, !1, !0);
					X(e, t), n = e.input.charCodeAt(e.position), (i || a || e.line === c) && n === 58 ? (r = !0, e.position++, X(e, t), i || io(e, l), u || I(e), Z(e, t, M, !1, !0) || I(e), X(e, t), i || F(e)) : i && r ? (u || I(e), I(e)) : i ? I(e) : r && (io(e, l), u || I(e), I(e), F(e)), (n = e.input.charCodeAt(e.position)) === 44 ? (o = !0, e.position++) : o = !1;
				}
				z(e, `unexpected end of the stream within a flow collection`);
			}(e, r, u)) c = !0;
			else {
				let t = e.input.charCodeAt(e.position);
				if (l !== null && a && p && !f && t !== 124 && t !== 62) {
					let t = L(e), n = l.position - l.lineStart;
					R(e, l), as(e, n, r, ao()) && e.events[t.eventsLength]?.type === x.MAPPING ? c = !0 : R(e, t);
				}
				!c && (d && function(e, t, n) {
					let r = e.input.charCodeAt(e.position), i = w.CLIP, a = -1, o = !1;
					if (r !== 124 && r !== 62) return !1;
					let s = r === 124 ? S.LITERAL_BLOCK : S.FOLDED_BLOCK;
					for (e.position++; e.input.charCodeAt(e.position) !== 0;) {
						let n = e.input.charCodeAt(e.position), r = oo(n);
						if (n === 43 || n === 45) i !== w.CLIP && z(e, `repeat of a chomping mode identifier`), i = n === 43 ? w.KEEP : w.STRIP, e.position++;
						else if (r >= 0) r === 0 && z(e, `bad explicit indentation width of a block scalar; it cannot be less than one`), o && z(e, `repeat of an indentation width identifier`), a = t + r - 1, o = !0, e.position++;
						else break;
					}
					let c = !1;
					for (; V(e.input.charCodeAt(e.position));) c = !0, e.position++;
					c && e.input.charCodeAt(e.position) === 35 && es(e), B(e.input.charCodeAt(e.position)) ? G(e) : e.input.charCodeAt(e.position) !== 0 && z(e, `a line break is expected`);
					let l = o ? a : -1, u = 0, d = e.position, f = e.position;
					for (; e.input.charCodeAt(e.position) !== 0;) {
						let n = e.position, r = 0;
						for (; e.input.charCodeAt(n + r) === 32;) r++;
						let i = e.input.charCodeAt(n + r);
						if (i === 0) {
							l >= 0 ? r > l && (f = n + r) : r > 0 && (f = n + r);
							break;
						}
						if (J(e)) break;
						if (!o && l === -1 && B(i) && (u = Math.max(u, r)), !o && l === -1 && !B(i) && (i === 9 && r < t && (e.position = n + r, z(e, `tab characters must not be used in indentation`)), r >= t && r < u && (e.position = n + r, z(e, `bad indentation of a mapping entry`))), l === -1 && i !== 0 && !B(i) && r < t) {
							e.lineIndent = r, e.position = n + r;
							break;
						}
						!o && i !== 0 && !B(i) && l === -1 && (l = r);
						let a = l === -1 ? t + 1 : l;
						if (i !== 0 && !B(i) && r < a) {
							e.lineIndent = r, e.position = n + r;
							break;
						}
						es(e), f = e.position, B(e.input.charCodeAt(e.position)) && (G(e), f = e.position);
					}
					return ts(e, d, f), P(e, d, f, n.anchorStart, n.anchorEnd, n.tagStart, n.tagEnd, s, i, l), !0;
				}(e, r, u) || function(e, t, n) {
					if (e.input.charCodeAt(e.position) !== 39) return !1;
					e.position++;
					let r = e.position, i = !0;
					for (; e.input.charCodeAt(e.position) !== 0;) {
						let a = e.input.charCodeAt(e.position);
						if (a === 39) {
							if (e.input.charCodeAt(e.position + 1) === 39) {
								i = !1, e.position += 2;
								continue;
							}
							let t = e.position;
							return e.position++, P(e, r, t, n.anchorStart, n.anchorEnd, n.tagStart, n.tagEnd, S.SINGLE_QUOTED, w.CLIP, -1, i), !0;
						}
						B(a) ? (i = !1, Y(e, t)) : e.position === e.lineStart && q(e) ? z(e, `unexpected end of the document within a single quoted scalar`) : a !== 9 && a < 32 ? z(e, `expected valid JSON character`) : e.position++;
					}
					z(e, `unexpected end of the stream within a single quoted scalar`);
				}(e, r, u) || function(e, t, n) {
					if (e.input.charCodeAt(e.position) !== 34) return !1;
					e.position++;
					let r = e.position, i = !0;
					for (; e.input.charCodeAt(e.position) !== 0;) {
						let a = e.input.charCodeAt(e.position);
						if (a === 34) {
							let t = e.position;
							return e.position++, P(e, r, t, n.anchorStart, n.anchorEnd, n.tagStart, n.tagEnd, S.DOUBLE_QUOTED, w.CLIP, -1, i), !0;
						}
						if (a === 92) {
							i = !1;
							let n = e.input.charCodeAt(++e.position);
							if (B(n)) Y(e, t);
							else if (lo(n)) e.position++;
							else {
								let t = co(n);
								for (t === 0 && z(e, `unknown escape sequence`); t-- > 0;) e.position++, so(e.input.charCodeAt(e.position)) < 0 && z(e, `expected hexadecimal character`);
								e.position++;
							}
						} else B(a) ? (i = !1, Y(e, t)) : e.position === e.lineStart && q(e) ? z(e, `unexpected end of the document within a double quoted scalar`) : a !== 9 && a < 32 ? z(e, `expected valid JSON character`) : e.position++;
					}
					z(e, `unexpected end of the stream within a double quoted scalar`);
				}(e, r, u) || function(e, t) {
					if (e.input.charCodeAt(e.position) !== 42) return !1;
					(t.anchorStart !== j || t.tagStart !== j) && z(e, `alias node should not have any properties`), e.position++;
					let n = e.position;
					for (; e.input.charCodeAt(e.position) !== 0 && !H(e.input.charCodeAt(e.position)) && !W(e.input.charCodeAt(e.position));) e.position++;
					return e.position === n && z(e, `name of an alias node must contain at least one character`), function(e, t, n) {
						e.events.push({
							type: x.ALIAS,
							anchorStart: t,
							anchorEnd: n
						});
					}(e, n, e.position), !0;
				}(e, u) || function(e, t, n, r) {
					if (!function(e, t) {
						let n = e.input.charCodeAt(e.position), r = t === M;
						if (n === 0 || H(n) || n === 35 || n === 38 || n === 42 || n === 33 || n === 124 || n === 62 || n === 39 || n === 34 || n === 37 || n === 64 || n === 96 || W(n)) return !1;
						if (n === 63 || n === 45) {
							let t = e.input.charCodeAt(e.position + 1);
							if (U(t) || r && W(t)) return !1;
						}
						return !0;
					}(e, n)) return !1;
					let i = e.position, a = e.position, o = e.input.charCodeAt(e.position), s = n === M, c = !1;
					for (; o !== 0 && !J(e);) {
						if (o === 58) {
							let t = e.input.charCodeAt(e.position + 1);
							if (U(t) || s && W(t)) break;
						} else if (o === 35) {
							if (H(e.input.charCodeAt(e.position - 1))) break;
						} else if (s && W(o)) break;
						else if (B(o)) {
							let n = e.position, r = e.line, i = e.lineStart, a = e.lineIndent;
							if (K(e, !1), e.lineIndent >= t) {
								c = !0, o = e.input.charCodeAt(e.position);
								continue;
							}
							e.position = n, e.line = r, e.lineStart = i, e.lineIndent = a;
							break;
						}
						V(o) || (a = e.position + 1), o = e.input.charCodeAt(++e.position);
					}
					return a !== i && (ts(e, i, a), P(e, i, a, r.anchorStart, r.anchorEnd, r.tagStart, r.tagEnd, S.PLAIN, w.CLIP, -1, !c), !0);
				}(e, r, n, u)) && (c = !0);
			}
		} else o === 0 && (c = f && is(e, i, u));
	}
	return d &&= !c, !c && (u.anchorStart !== j || u.tagStart !== j || d) && (P(e, j, j, u.anchorStart, u.anchorEnd, u.tagStart, u.tagEnd, S.PLAIN), c = !0), e.depth--, c || u.anchorStart !== j || u.tagStart !== j;
}
function os(e) {
	if (e.lineIndent > 0 || e.input.charCodeAt(e.position) !== 37) return !1;
	e.position++;
	let t = e.position;
	for (; e.input.charCodeAt(e.position) !== 0 && !H(e.input.charCodeAt(e.position));) e.position++;
	let n = e.input.slice(t, e.position), r = [];
	for (n.length === 0 && z(e, `directive name must not be less than one character in length`); e.input.charCodeAt(e.position) !== 0 && !B(e.input.charCodeAt(e.position));) {
		for (; V(e.input.charCodeAt(e.position));) e.position++;
		if (e.input.charCodeAt(e.position) === 35 || B(e.input.charCodeAt(e.position)) || e.input.charCodeAt(e.position) === 0) break;
		let t = e.position;
		for (; e.input.charCodeAt(e.position) !== 0 && !H(e.input.charCodeAt(e.position));) e.position++;
		r.push(e.input.slice(t, e.position));
	}
	if (B(e.input.charCodeAt(e.position)) && G(e), n === `YAML`) {
		e.directives.some((e) => e.kind === `yaml`) && z(e, `duplication of %YAML directive`), r.length !== 1 && z(e, `YAML directive accepts exactly one argument`);
		let t = /^([0-9]+)\.([0-9]+)$/.exec(r[0]);
		t === null && z(e, `ill-formed argument of the YAML directive`), parseInt(t[1], 10) !== 1 && z(e, `unacceptable YAML version of the document`), e.directives.push({
			kind: `yaml`,
			version: r[0]
		});
	} else if (n === `TAG`) {
		r.length !== 2 && z(e, `TAG directive accepts exactly two arguments`);
		let [t, n] = r;
		sa.test(t) || z(e, `ill-formed tag handle (first argument) of the TAG directive`), na.call(e.tagHandlers, t) && z(e, `there is a previously declared suffix for "${t}" tag handle`), eo.test(n) || z(e, `ill-formed tag prefix (second argument) of the TAG directive`), e.tagHandlers[t] = n, e.directives.push({
			kind: `tag`,
			handle: t,
			prefix: n
		});
	}
	return !0;
}
function ss(e) {
	e.directives = [], e.tagHandlers = Object.create(null);
	let t = !1;
	for (K(e, !0); os(e);) t = !0, K(e, !0);
	let n = !1, r = !1, i = !0;
	if (e.lineIndent === 0 && e.input.charCodeAt(e.position) === 45 && e.input.charCodeAt(e.position + 1) === 45 && e.input.charCodeAt(e.position + 2) === 45 && U(e.input.charCodeAt(e.position + 3))) {
		n = !0;
		let t = e.line;
		e.position += 3, K(e, !0), i = e.line > t;
	} else t && z(e, `directives end mark is expected`);
	let a = e.events.length;
	if (!n && e.position === e.lineStart && e.input.charCodeAt(e.position) === 46 && q(e)) {
		e.position += 3, K(e, !0);
		return;
	}
	if (function(e, t, n) {
		e.events.push({
			type: x.DOCUMENT,
			explicitStart: t,
			explicitEnd: n,
			directives: e.directives
		});
	}(e, n, !1), Z(e, e.lineIndent - 1, N, !1, i, i) || I(e), K(e, !0), e.position === e.lineStart && q(e) && (r = e.input.charCodeAt(e.position) === 46)) {
		let t = e.line;
		e.position += 3, K(e, !0), e.line === t && e.position < e.length && z(e, `end of the stream or a document separator is expected`);
	}
	let o = e.events[a];
	o?.type === x.DOCUMENT && (o.explicitEnd = r), F(e), !r && e.position < e.length && !J(e) && z(e, `end of the stream or a document separator is expected`);
}
var cs = {
	...to,
	...oi
};
function ls(e, t = {}) {
	let n = {
		...cs,
		...t
	}, r = String(e), i = Object.keys(to), a = Object.keys(oi);
	return function(e, t) {
		let n = {
			...oi,
			...t,
			events: e,
			documents: [],
			eventIndex: 0,
			position: 0,
			frames: [],
			anchors: /* @__PURE__ */ new Map(),
			nodeTags: /* @__PURE__ */ new Map(),
			tagHandlers: Object.create(null),
			totalMergeKeys: 0,
			aliasCount: 0
		};
		for (; n.eventIndex < n.events.length;) {
			let e = n.events[n.eventIndex++];
			switch (n.position = si(e), e.type) {
				case x.DOCUMENT:
					n.anchors = /* @__PURE__ */ new Map(), n.nodeTags = /* @__PURE__ */ new Map(), n.aliasCount = 0, n.tagHandlers = Object.create(null);
					for (let t of e.directives) t.kind === `tag` && (n.tagHandlers[t.handle] = t.prefix);
					n.frames.push({
						kind: `document`,
						position: n.position,
						value: void 0,
						hasValue: !1
					});
					break;
				case x.SCALAR: {
					let { value: t, tag: r } = li(n, e);
					A(n, e, t, r, !0), k(n, t, r);
					break;
				}
				case x.SEQUENCE: {
					let t = ui(n, e, `tag:yaml.org,2002:seq`), r = n.schema.lookupSequenceTag(t);
					r || O(n, `unknown sequence tag !<${t}>`);
					let i = r.create(t), a = A(n, e, i, r, r.carrierIsResult);
					n.frames.push({
						kind: `sequence`,
						position: n.position,
						value: i,
						tag: r,
						anchor: a,
						index: 0
					});
					break;
				}
				case x.MAPPING: {
					let t = ui(n, e, `tag:yaml.org,2002:map`), r = n.schema.lookupMappingTag(t);
					r || O(n, `unknown mapping tag !<${t}>`);
					let i = r.create(t), a = A(n, e, i, r, r.carrierIsResult);
					n.frames.push({
						kind: `mapping`,
						position: n.position,
						value: i,
						tag: r,
						anchor: a,
						key: void 0,
						keyPosition: n.position,
						hasKey: !1,
						keyIsMerge: !1,
						overridable: null
					});
					break;
				}
				case x.ALIAS: {
					n.maxAliases !== -1 && ++n.aliasCount > n.maxAliases && O(n, `aliases exceeded maxAliases (${n.maxAliases})`);
					let t = n.source.slice(e.anchorStart, e.anchorEnd), r = n.anchors.get(t);
					r || O(n, `unidentified alias "${t}"`), r.isValueFinal || O(n, `recursive alias "${t}" is not supported for tag ${r.tag.tagName} because it uses finalize()`), k(n, r.value, r.tag);
					break;
				}
				case x.POP: {
					let e = n.frames.pop();
					if (e.kind === `mapping` && e.hasKey && (n.position = e.keyPosition, O(n, `incomplete mapping pair in event stream`)), e.kind === `document`) n.documents.push(e.value);
					else {
						let t = e.tag.carrierIsResult ? e.value : ci(n, e.position, e.tag, e.value);
						e.anchor && (e.anchor.value = t, e.anchor.isValueFinal = !0), k(n, t, e.tag);
					}
				}
			}
		}
		return n.documents;
	}(function(e, t) {
		let n = e.length, r = {
			...to,
			...t,
			input: `${e}\0`,
			length: n,
			position: 0,
			line: 0,
			lineStart: 0,
			lineIndent: 0,
			firstTabInLine: -1,
			depth: 0,
			directives: [],
			tagHandlers: Object.create(null),
			events: []
		}, i = e.indexOf(`\0`);
		for (i !== -1 && b.throwAt(e, i, `null byte is not allowed in input`, r.filename); r.position < r.length && (uo(r), K(r, !0), !(r.position >= r.length));) {
			let e = r.position;
			ss(r), r.position === e && z(r, `can not read a document`);
		}
		return r.events;
	}(r, an(n, i)), {
		...an(n, a),
		source: r
	});
}
function us(e, t, n) {
	let r = null;
	typeof t == `function` ? r = t : typeof t == `object` && t && (n = t);
	let i = ls(e, n);
	if (r === null) return i;
	for (let e of i) r(e);
}
function Q(e, t) {
	return !!(e & 1 << t);
}
var ds = {
	applyQuoteFlowKeysOption: function(e) {
		e.presenterOptions.quoteFlowKeys && e.isKey && e.flowOnly && e.style === S.PLAIN && (e.style = S.DOUBLE_QUOTED);
	},
	doubleQuoteForInvisibles: function(e) {
		e.style === S.PLAIN && /[\t\x7F-\xA0\u2028\u2029\uFEFF\uFFFE\uFFFF]/.test(e.node.value) && (e.style = S.DOUBLE_QUOTED);
	},
	doubleQuoteWhitespaceOnly: function(e) {
		e.style === S.PLAIN && /^\s+$/.test(e.node.value) && (e.style = S.DOUBLE_QUOTED);
	},
	applyForceQuotesOption: function(e) {
		e.presenterOptions.forceQuotes && (e.isKey || e.style !== S.PLAIN || e.node.tag === e.presenterOptions.schema.defaultScalarTag.tagName && (e.style = e.node.value.includes(`
`) ? S.DOUBLE_QUOTED : ec(e)));
	},
	tryLongOrMultilineAsBlock: function(e) {
		if (e.style !== S.PLAIN || e.isKey) return;
		let t = e.node.value, n = t.indexOf(`
`) !== -1;
		if (!Q(e.allowedStylesMask, S.LITERAL_BLOCK)) {
			n && (e.style = S.DOUBLE_QUOTED);
			return;
		}
		let r = e.presenterOptions.lineWidth;
		if (r === -1) {
			n && (e.style = S.LITERAL_BLOCK);
			return;
		}
		let i = Math.max(Math.min(r, 40), r - e.shiftOfContent), a = 0, o = !1;
		for (; a <= t.length;) {
			let e = t.length, n = t.indexOf(`
`, a);
			n !== -1 && (e = n);
			let r = t.slice(a, e);
			if (r.length > i && r[0] !== ` ` && / [^ \t]/.test(r) && (o = !0), n === -1) break;
			a = n + 1;
		}
		o ? e.style = S.FOLDED_BLOCK : n && (e.style = S.LITERAL_BLOCK);
	},
	quoteInvalidPlain: function(e) {
		e.style === S.PLAIN && !Q(e.allowedStylesMask, S.PLAIN) && (e.style = ec(e));
	},
	fallbackToDoubleQuoted: function(e) {
		Q(e.allowedStylesMask, e.style) || (e.style = S.DOUBLE_QUOTED);
	}
};
function ec(e) {
	return e.presenterOptions.quoteStyle === `single` && Q(e.allowedStylesMask, S.SINGLE_QUOTED) ? S.SINGLE_QUOTED : S.DOUBLE_QUOTED;
}
var tc = `[ \\t]`, nc = `(?:(?!(?:[\\n\\r]|\\uFEFF))[\\x09\\x0A\\x0D\\x20-\\x7E\\x85\\xA0-\\uD7FF\\uE000-\\uFFFD\\u{10000}-\\u{10FFFF}])`, $ = `(?:(?!${tc})${nc})`, rc = `[\\x09\\x20-\\uD7FF\\uE000-\\uFFFF\\u{10000}-\\u{10FFFF}]`, ic = `[-?:,\\[\\]{}#&*!|>'"%@\`]`, ac = `(?:(?![,\\[\\]{}])${$})`, oc = `(?:(?:(?!${ic})${$})|[?:-](?=${$}))`, sc = `(?:(?:(?!${ic})${$})|[?:-](?=${ac}))`, cc = `(?:(?:(?![:#])${$})|:(?=${$}))#*`, lc = `(?:(?:(?![:#])${ac})|:(?=${ac}))#*`, uc = `(?:${tc}*${cc})*`, dc = `(?:${tc}*${lc})*`, el = `${oc}#*${uc}`, tl = `${sc}#*${dc}`, nl = `\\n+${cc}${uc}`, rl = `\\n+${lc}${dc}`, il = `${el}(?:${nl})*`, al = `${tl}(?:${rl})*`;
RegExp(`^(?:${il})$`, `u`), RegExp(`^(?:${al})$`, `u`), RegExp(`^(?:${el})$`, `u`), RegExp(`^(?:${tl})$`, `u`), RegExp(`^(?:${rc})*$`, `u`), RegExp(`^(?:${rc}|\\n)*$`, `u`), RegExp(`^(?:${nc}|\\n)*$`, `u`), Object.keys(ds).map((e) => Reflect.get(ds, e)), x.DOCUMENT, x.SEQUENCE, x.MAPPING, x.SCALAR, x.ALIAS, x.POP, S.PLAIN, S.SINGLE_QUOTED, S.DOUBLE_QUOTED, S.LITERAL_BLOCK, S.FOLDED_BLOCK, C.BLOCK, C.FLOW, w.CLIP, w.STRIP, w.KEEP;
const schema = dn.withTags(ct);
function loadDocument(e, t) {
	let n = us(e, {
		schema,
		maxAliases: t
	});
	if (n.length > 1) throw Error(`Expected a single YAML document, but found more than one.`);
	return n[0] ?? {};
}
const OPENING_FENCE = /^\uFEFF?---(?!-)([^\r\n]*)(?:\r?\n|$)/;
const CLOSING_FENCE = /^---[ \t]*(?:\r?\n|$)/m;
function parseFrontmatter(e, t) {
	let n = OPENING_FENCE.exec(e);
	if (n === null) return;
	let r = n[1].trim();
	if (r !== `` && r.toLowerCase() !== `yaml`) throw Error(`Frontmatter language "${r}" is not supported. Use YAML frontmatter.`);
	let i = e.slice(n[0].length);
	let a = CLOSING_FENCE.exec(i);
	return a === null ? void 0 : {
		data: loadDocument(i.slice(0, a.index), t),
		content: i.slice(a.index + a[0].length)
	};
}
function parseYaml(e) {
	let t = parseFrontmatter(e);
	return t === void 0 ? loadDocument(e) : t.data;
}
const BASE64URL_UNPADDED = /^[A-Za-z0-9_-]+$/;
async function resolveMcpRequestPrincipals(e, t, n) {
	let r = e.headers.get("eve-forwarded-principal");
	if (r === null) return {
		current: t,
		initiator: t
	};
	if (n === void 0) return failure(403, `This deployment does not accept a forwarded principal.`);
	if (t.principalType === `anonymous`) return failure(403, `An anonymous caller cannot forward a principal. Authenticate it.`);
	let i = function(e) {
		if (e.length > 16384) return `The eve-forwarded-principal header must be at most 16384 bytes.`;
		if (!BASE64URL_UNPADDED.test(e) || e.length % 4 == 1) return `The eve-forwarded-principal header must be unpadded base64url.`;
		try {
			let t = new TextDecoder(`utf-8`, { fatal: !0 }).decode(Buffer.from(e, `base64url`));
			return { value: JSON.parse(t) };
		} catch {
			return `The eve-forwarded-principal header must encode UTF-8 JSON.`;
		}
	}(r);
	if (typeof i == `string`) return failure(400, i);
	let a = await resolveForwardedPrincipal({
		forwarder: t,
		payload: { forwardedPrincipal: i.value },
		trustedForwarders: n
	});
	return a instanceof Response ? a : a.accepted ? {
		current: a.auth,
		forwarder: t,
		initiator: a.initiatorAuth
	} : {
		current: t,
		initiator: t
	};
}
function encodeForwardedPrincipalHeader(e, t) {
	let n = Buffer.from(JSON.stringify(e), `utf8`).toString(`base64url`);
	if (n.length > 16384) throw Error(`Connection "${t}" cannot forward the caller's principal: the eve-forwarded-principal header would be ${n.length} bytes, over the 16384-byte limit. Trim the principal's attributes.`);
	return n;
}
function failure(e, t) {
	return Response.json({
		error: t,
		ok: !1
	}, { status: e });
}
function parseFrontmatterJson(e) {
	let t;
	let n;
	try {
		n = parseFrontmatter(e, 0), t = JSON.parse(JSON.stringify(n?.data ?? {}));
	} catch {
		return;
	}
	if (typeof t == `object` && t && !Array.isArray(t)) return {
		content: n?.content ?? e,
		data: t,
		present: n !== void 0
	};
}
const SKILL_URI_PREFIX = `skill://`;
function parseSkillUri(e) {
	if (!e.startsWith(SKILL_URI_PREFIX)) return;
	let t = decodeSkillPath(e.slice(8));
	if (!t) return;
	let [n, ...r] = t;
	if (n !== void 0) return r.length === 0 ? { skill: n } : {
		skill: n,
		path: r.join(`/`)
	};
}
function decodeSkillPath(e) {
	if (/[?#\\\s]/u.test(e)) return;
	let t = [];
	for (let n of e.split(`/`)) {
		let e;
		try {
			e = decodeURIComponent(n);
		} catch {
			return;
		}
		if (!isSafeSkillSegment(e)) return;
		t.push(e);
	}
	return t;
}
function isSafeSkillSegment(e) {
	return e.length > 0 && e !== `.` && e !== `..` && !e.includes(`/`) && !e.includes(`\\`) && !/\p{Cc}/u.test(e);
}
function skillFileUri(e, t) {
	let n = t.split(`/`).map(encodeURIComponent).join(`/`);
	return `${SKILL_URI_PREFIX}${encodeURIComponent(e)}/${n}`;
}
async function readJsonBody(e, t) {
	let n = e.body;
	if (n === null) return { kind: `empty` };
	let r = Number(e.headers.get(`content-length`));
	if (Number.isFinite(r) && r > t) return await n.cancel().catch(() => {}), { kind: `too-large` };
	let i = n.getReader();
	let a = [];
	let o = 0;
	try {
		for (;;) {
			let e = await i.read();
			if (e.done) break;
			if ((o += e.value.byteLength) > t) return await i.cancel().catch(() => {}), { kind: `too-large` };
			a.push(e.value);
		}
		let e = new Uint8Array(o);
		let n = 0;
		for (let t of a) e.set(t, n), n += t.byteLength;
		return {
			kind: `json`,
			value: JSON.parse(new TextDecoder().decode(e))
		};
	} catch {
		return { kind: `invalid-json` };
	}
}
export { decodeSkillPath, encodeForwardedPrincipalHeader, isSafeSkillSegment, parseFrontmatterJson, parseSkillUri, parseYaml, readJsonBody, resolveMcpRequestPrincipals, skillFileUri };
