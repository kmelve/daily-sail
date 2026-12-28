import { toErrorMessage } from "./eve50.mjs";
import { isObject } from "./eve19.mjs";
import { isJsonObjectValue } from "./eve25.mjs";
const LOOK_MODES = {
	"(?=": 0,
	"(?!": 1,
	"(?<=": 2,
	"(?<!": 3
};
const ATOM_RE = /\[(?:\\[\s\S]|[^\]\\])*\]|\\(?:[pP]\{[^}]*\}|u\{[^}]*\}|u[dD][89abAB]..(?:\\u[dD][c-fC-F]..)?|u.{4}|x..|c.|[\s\S])|\(\?(?:<[=!]|<[^>]*>|[ims-]*:|[=!:])|[\s\S]/uy;
const QUANT_RE = /(?:([*+?])|\{(\d+)(?:(,)(\d*))?\})\??/uy;
const BAIL_ERR = Symbol();
const EMPTY_FRAG = [
	-1,
	[],
	!1
];
const isLineTerm = (e) => e === 10 || e === 13 || e === 8232 || e === 8233;
const isWord = (e) => e >= 48 && e <= 57 || e >= 65 && e <= 90 || e >= 97 && e <= 122 || e === 95;
const isWordI = (e) => isWord(e) || e === 383 || e === 8490;
function compileBoundedRegex(e) {
	if (typeof e != `string`) return `invalid`;
	if (e.length > 4096) return `limit`;
	try {
		new RegExp(e, `u`);
	} catch {
		return `invalid`;
	}
	let t = e.length;
	let n = /* @__PURE__ */ new Map();
	let r = /* @__PURE__ */ new Map();
	let i = `limit`;
	let a = 0;
	let o = 0;
	let s = 0;
	let singleCharPred = (e, t) => {
		let r = (t ? `i` : `u`) + e;
		let fn = n.get(r);
		if (!fn) {
			let i = RegExp(`^${e}$`, t ? `iu` : `u`);
			fn = (e) => i.test(String.fromCodePoint(e)), n.set(r, fn);
		}
		return fn;
	};
	let compileSub = (n, c) => {
		let l = [];
		let emit = (e, t, n, r) => {
			if ((a += 1) > 4096) throw BAIL_ERR;
			return l.push([
				e,
				t,
				n,
				r
			]) - 1;
		};
		let patch = (e, t) => {
			for (let n of e) l[n >> 1][1 + (n & 1)] = t;
		};
		let single = (e, t, n) => {
			let r = emit(e, -1, t, n);
			return [
				r,
				[r * 2],
				e === 2 && t === 0
			];
		};
		let concat = (e, t) => e[0] === -1 ? t : t[0] === -1 ? e : (patch(e[1], t[0]), [
			e[0],
			t[1],
			e[2]
		]);
		let parseAlt = (n, r) => {
			if (r > 64) throw BAIL_ERR;
			let i = parseSeq(n, r);
			if (s >= t || e[s] !== `|`) return i;
			let a = i[0] === -1 ? [] : [...i[1]];
			for (; s < t && e[s] === `|`;) {
				s += 1;
				let e = parseSeq(n, r);
				let t = emit(0, i[0], e[0]);
				i[0] === -1 && a.push(t * 2), e[0] === -1 ? a.push(t * 2 + 1) : a.push(...e[1]), i = [
					t,
					a,
					i[2] && e[2]
				];
			}
			return i;
		};
		let parseSeq = (n, r) => {
			let i = EMPTY_FRAG;
			for (; s < t && e[s] !== `)` && e[s] !== `|`;) {
				let t = s;
				let a = parseAtom(n, r);
				QUANT_RE.lastIndex = s;
				let o = QUANT_RE.exec(e);
				if (o !== null) {
					s = QUANT_RE.lastIndex;
					let [, e, i, c, u] = o;
					let d = e ? +(e === `+`) : +i;
					let f = e ? e === `?` ? 1 : 1 / 0 : c ? u ? +u : 1 / 0 : d;
					if (f === 0 || a[0] === -1) a = EMPTY_FRAG;
					else if ((d > 1 || f > 1 && f < 1 / 0) && a[1].length === 1 && a[1][0] === a[0] * 2 && l[a[0]][0] === 1) {
						if (d > 65536 || u && f > 65536) throw BAIL_ERR;
						let e = a[0];
						l[e] = [
							5,
							-1,
							d,
							[l[e][3], f]
						];
					} else {
						if (d > 4096 || u && f > 4096) throw BAIL_ERR;
						let e = !1;
						let nextCopy = () => {
							if (!e) return e = !0, a;
							let i = s;
							s = t;
							let o = parseAtom(n, r);
							return s = i, o;
						};
						let i = EMPTY_FRAG;
						let o = f === 1 / 0 ? d > 0 ? d - 1 : 0 : d;
						for (let e = 0; e < o; e += 1) i = concat(i, nextCopy());
						if (f === 1 / 0) {
							let e = nextCopy();
							let t = emit(0, e[0], -1);
							patch(e[1], t), a = concat(i, [
								d === 0 ? t : e[0],
								[t * 2 + 1],
								d > 0 && e[2]
							]);
						} else {
							let e = [];
							for (let t = d; t < f; t += 1) {
								let t = nextCopy();
								let n = emit(0, t[0], -1);
								e.push(n * 2 + 1), i = concat(i, [
									n,
									t[1],
									!1
								]);
							}
							e.push(...i[1]), a = [
								i[0],
								e,
								i[2]
							];
						}
					}
				}
				i = concat(i, a);
			}
			return i;
		};
		let parseAtom = (t, n) => {
			let a = !!(t & 1);
			ATOM_RE.lastIndex = s;
			let c = ATOM_RE.exec(e)[0];
			s = ATOM_RE.lastIndex;
			let l = c[0];
			if (c === `^` || c === `$`) return single(2, (t & 2 ? 2 : 0) + +(c === `$`));
			if (c === `.`) return single(1, 0, t & 4 ? () => !0 : (e) => !isLineTerm(e));
			if (l === `[`) return single(1, 0, singleCharPred(c, a));
			if (l === `(`) {
				let e = t;
				let i = LOOK_MODES[c] ?? -1;
				if (c.length > 3 && c.endsWith(`:`)) {
					let bit = (e) => e === `i` ? 1 : e === `m` ? 2 : 4;
					let [t, n = ``] = c.slice(2, -1).split(`-`);
					for (let n of t) e |= bit(n);
					for (let t of n) e &= ~bit(t);
				}
				if (i !== -1) {
					let t = `${s}:${e}`;
					let a = r.get(t);
					if (a) s = a[1];
					else {
						let i = o;
						o += 1;
						let c = compileSub(e, n + 1);
						s += 1, a = [[i, c], s], r.set(t, a);
					}
					return single(3, i, a[0]);
				}
				let a = parseAlt(e, n + 1);
				return s += 1, a;
			}
			if (l === `\\`) {
				let e = c[1];
				if (e === `b` || e === `B`) return single(2, (a ? 6 : 4) + +(e === `B`));
				if (e === `k` || e >= `1` && e <= `9`) throw i = `unsupported`, BAIL_ERR;
				return single(1, 0, singleCharPred(c, a));
			}
			let u = c.codePointAt(0);
			return single(1, 0, a ? singleCharPred(`\\u{${u.toString(16)}}`, !0) : (e) => e === u);
		};
		let u = parseAlt(n, c);
		let d = emit(4, -1, -1);
		return u[0] === -1 ? [
			d,
			!1,
			l
		] : (patch(u[1], d), [
			u[0],
			u[2],
			l
		]);
	};
	try {
		return [compileSub(0, 0), o > 0];
	} catch (e) {
		if (e === BAIL_ERR) return i;
		throw e;
	}
}
function testBoundedRegex(e, t, n) {
	let [r, i] = e;
	let a = i ? /* @__PURE__ */ new Map() : void 0;
	let o = t.length;
	let isPairAt = (e) => (t.charCodeAt(e - 1) & 64512) == 55296 && (t.charCodeAt(e) & 64512) == 56320;
	let matchesAnchor = (e, n) => {
		if (e < 4) return e & 1 ? n === o || e === 3 && isLineTerm(t.charCodeAt(n)) : n === 0 || e === 2 && isLineTerm(t.charCodeAt(n - 1));
		let r = e >= 6 ? isWordI : isWord;
		let i = r(t.charCodeAt(n - 1)) !== r(t.charCodeAt(n));
		return e & 1 ? !i : i;
	};
	let reverseNfa = (e) => {
		let [t, , n] = e;
		let r = n.length;
		let i = Array.from({ length: r }, () => []);
		let a = n.map(([e, t, n, r], a) => (e !== 4 && t >= 0 && i[t].push(a), e === 0 && n >= 0 && i[n].push(a), [
			e,
			-1,
			e === 0 ? -1 : n,
			r
		]));
		return i[t].push(a.push([
			4,
			-1,
			-1
		]) - 1), [
			i.map((e, t) => {
				let n = e.reduce((e, t) => e < 0 ? t : a.push([
					0,
					e,
					t
				]) - 1, -1);
				return t < r - 1 && (a[t][1] = n), n;
			})[r - 1],
			!1,
			a
		];
	};
	let evalLook = (e, t, n) => {
		let [r, i] = t;
		let s = a.get(r);
		let c;
		if (!(s instanceof Uint32Array)) {
			if (e < 2 && !s) {
				if ((c = execNfa(i, n, o, !0)) === void 0) return;
				a.set(r, [n, c]);
			} else if (s?.[0] === n) c = s[1];
			else {
				let t = [];
				if ((e >= 2 ? execNfa(i, 0, o, i[1], t) : execNfa(reverseNfa(i), o, 0, !1, t, -1)) === void 0) return;
				let n = t.length ? Math.max(t[0], t[t.length - 1]) : -1;
				s = new Uint32Array(n < 0 ? 0 : n + 32 >>> 5);
				for (let e of t) s[e >>> 5] |= 1 << (e & 31);
				a.set(r, s);
			}
		}
		return c ??= !!(s[n >>> 5] & 1 << (n & 31)), (e & 1) == 1 ? !c : c;
	};
	let execNfa = (e, r, i, a, o, s = 1) => {
		let [c, , l] = e;
		if (c < 0) return !!o;
		let u = new Int32Array(l.length);
		let d = [];
		let f = [];
		let p;
		let m = [];
		let h = [];
		let g = 0;
		let _ = 0;
		let v = !1;
		let addState = (e, t, r) => {
			for (d.length = 0, d.push(e); d.length;) {
				let e = d.pop();
				if (e < 0 || u[e] === g) continue;
				if (u[e] = g, (n[0] += 1) > 5e6) return !1;
				let [i, a, o, s] = l[e];
				if (i === 0) d.push(o, a);
				else if (i === 2) matchesAnchor(o, t) && d.push(a);
				else if (i === 3) {
					let e = evalLook(o, s, t);
					if (e === void 0) return !1;
					e && d.push(a);
				} else if (i === 4) v = !0;
				else if (i === 5) {
					if (o === 0 && d.push(a), r) {
						let t = (p ??= [])[e] ??= [1];
						t[0] === t.length ? (t.push(_), r.push(e)) : s[1] !== 1 / 0 && t.push(_);
					}
				} else r && r.push(e);
			}
			return !0;
		};
		let recordAccept = (e) => !o || (o.push(e), !1);
		if (g += 1, addState(c, r, m)) for (let e = r;;) {
			if (v && recordAccept(e)) return !0;
			if ((s > 0 ? e >= i : e <= i) || !m.length && a || isPairAt(e)) return !!o;
			let r = isPairAt(e + s) ? 2 : 1;
			let u = e + s * r;
			let d = t.codePointAt(s > 0 ? e : u);
			if (!a && r === 2) {
				let t = e + u >> 1;
				if (v = !1, g += 1, !addState(c, t)) return;
				if (v && recordAccept(t)) return !0;
			}
			v = !1, h.length = 0, f.length = 0;
			let y = _ + 1;
			if (p) for (let e of m) {
				let t = l[e];
				if (t[0] !== 5) continue;
				if ((n[0] += 1) > 5e6) return;
				let r = p[e];
				let [i, a] = t[3];
				let o = r[0];
				if (i(d)) {
					let n = y - r[o];
					n >= t[2] && f.push(t[1]);
					let i = n === a ? o + 1 : o;
					if (i < r.length) {
						i >= 1024 && i * 2 >= r.length ? (r.copyWithin(1, i), r.length -= i - 1, r[0] = 1) : r[0] = i, h.push(e);
						continue;
					}
				}
				r.length = 1, r[0] = 1;
			}
			_ = y, g += 1;
			for (let e of f) if (!addState(e, u, h)) return;
			for (let e of m) {
				let t = l[e];
				if (t[0] === 1 && t[3](d) && !addState(t[1], u, h)) return;
			}
			if (!a && !addState(c, u, h)) return;
			[m, h] = [h, m], e = u;
		}
	};
	return execNfa(r, 0, o, r[1]);
}
function schemaIdOf(e) {
	return typeof e.$id == `string` ? e.$id : typeof e.id == `string` ? e.id : ``;
}
function schemaResourceOf(e, t) {
	let n = schemaIdOf(e);
	return n.length > 0 && !n.startsWith(`#`) ? e : t;
}
function* followRefsWithResource(e, t, n = e) {
	let r = /* @__PURE__ */ new Set();
	let i = t;
	let a = n;
	for (; isObject(i) && !r.has(i);) {
		r.add(i), a = schemaResourceOf(i, a), yield {
			node: i,
			resource: a
		};
		let t = typeof i.$ref == `string` ? i.$ref : void 0;
		if (t === void 0) return;
		let n = resolveLocalRefWithResource(e, t, a);
		if (n === void 0) return;
		i = n.node, a = n.resource;
	}
}
function* followRefs(e, t, n = e) {
	for (let r of followRefsWithResource(e, t, n)) yield r.node;
}
function resolveUri(e, t) {
	if (t === void 0 || t.length === 0) return e;
	try {
		return new URL(e, t).href;
	} catch {
		return e;
	}
}
function resourceBaseUri(e, t) {
	let n = schemaIdOf(e);
	return n.length > 0 && !n.startsWith(`#`) ? resolveUri(n, t) : t;
}
const DATA_KEYWORDS = /* @__PURE__ */ new Set([
	`const`,
	`default`,
	`enum`,
	`examples`
]);
function resolveLocalRefWithResource(e, t, n = e) {
	if (typeof t != `string` || t.length === 0) return;
	if (t.startsWith(`#`)) {
		let e = resolveFragment(n, t);
		return e === void 0 ? void 0 : {
			node: e,
			resource: n
		};
	}
	let r = t.indexOf(`#`);
	let i = r === -1 ? t : t.slice(0, r);
	let a = r === -1 ? `#` : t.slice(r);
	let o = findResourceById(e, resolveUri(i, resourceBaseUri(n, resourceBaseUri(e))), /* @__PURE__ */ new Set(), resourceBaseUri(e)) ?? findResourceById(e, i, /* @__PURE__ */ new Set(), resourceBaseUri(e));
	if (o === void 0) return;
	let s = resolveFragment(o, a);
	return s === void 0 ? void 0 : {
		node: s,
		resource: o
	};
}
function resolveDynamicRefWithResource(e, t, n = e, r = [e]) {
	if (typeof t != `string` || t.length === 0) return;
	let i = resolveLocalRefWithResource(e, t, n);
	let a = t.indexOf(`#`);
	let o = a === -1 ? `` : t.slice(a);
	let s = o.length > 1 && !o.startsWith(`#/`) ? o.slice(1) : void 0;
	if (s !== void 0 && (i !== void 0 && isObject(i.node) && i.node.$dynamicAnchor === s || i === void 0)) for (let e of r) {
		let t = findLocalAnchor(e, s, /* @__PURE__ */ new Set(), e, !0);
		if (t !== void 0) return {
			node: t,
			resource: e
		};
	}
	return i;
}
function resolveFragment(e, t) {
	if (t !== `#` && !t.startsWith(`#/`)) return findLocalAnchor(e, t.slice(1), /* @__PURE__ */ new Set(), e);
	let n = e;
	for (let e of decodeJsonPointer(t)) {
		if (typeof n != `object` || !n || !Object.hasOwn(n, e)) return;
		n = n[e];
	}
	return n;
}
function searchSchemaChildren(e, t) {
	for (let [n, r] of Object.entries(e)) if (!DATA_KEYWORDS.has(n)) {
		if (Array.isArray(r)) for (let e of r) {
			let n = t(e);
			if (n !== void 0) return n;
		}
		else {
			let e = t(r);
			if (e !== void 0) return e;
		}
	}
}
function findResourceById(e, t, n, r) {
	if (!isObject(e) || n.has(e)) return;
	n.add(e);
	let i = schemaIdOf(e);
	let a = i.endsWith(`#`) ? i.slice(0, -1) : i;
	let o = a.length > 0 && !a.startsWith(`#`) ? resolveUri(a, r) : a;
	let s = o.length > 0 && !o.startsWith(`#`) ? o : r;
	return o === t || a === t ? e : searchSchemaChildren(e, (e) => findResourceById(e, t, n, s));
}
function findLocalAnchor(e, t, n, r, i = !1) {
	if (isObject(e) && !n.has(e)) {
		if (n.add(e), e !== r) {
			let t = schemaIdOf(e);
			if (t.length > 0 && !t.startsWith(`#`)) return;
		}
		return e.$dynamicAnchor === t || !i && (e.$anchor === t || e.$id === `#${t}` || e.id === `#${t}`) ? e : searchSchemaChildren(e, (e) => findLocalAnchor(e, t, n, r, i));
	}
}
const SUBSCHEMA_KEYWORDS = [
	`additionalItems`,
	`additionalProperties`,
	`contains`,
	`else`,
	`if`,
	`not`,
	`propertyNames`,
	`then`,
	`unevaluatedItems`,
	`unevaluatedProperties`
];
const SUBSCHEMA_LIST_KEYWORDS = [
	`allOf`,
	`anyOf`,
	`oneOf`,
	`prefixItems`
];
const SUBSCHEMA_MAP_KEYWORDS = [
	`$defs`,
	`definitions`,
	`dependencies`,
	`dependentSchemas`,
	`patternProperties`,
	`properties`
];
function rebaseLocalJsonSchemaRefs(e, t) {
	if (typeof e.$id == `string` && e.$id !== `` && !e.$id.startsWith(`#`)) return e;
	let n = { ...e };
	let { $ref: r } = n;
	typeof r == `string` && (r === `#` || r.startsWith(`#/`)) && (n.$ref = t + r.slice(1));
	let rebase = (e) => isJsonObjectValue(e) ? rebaseLocalJsonSchemaRefs(e, t) : e;
	for (let e of [
		`items`,
		...SUBSCHEMA_KEYWORDS,
		...SUBSCHEMA_LIST_KEYWORDS
	]) {
		let t = n[e];
		t !== void 0 && (n[e] = Array.isArray(t) ? t.map(rebase) : rebase(t));
	}
	for (let e of SUBSCHEMA_MAP_KEYWORDS) {
		let t = n[e];
		isJsonObjectValue(t) && (n[e] = Object.fromEntries(Object.entries(t).map(([e, t]) => [e, rebase(t)])));
	}
	return n;
}
function decodeJsonPointer(e) {
	return e.split(`/`).slice(1).map((e) => {
		let t = e;
		try {
			t = decodeURIComponent(e);
		} catch {}
		return t.replaceAll(`~1`, `/`).replaceAll(`~0`, `~`);
	});
}
const JSON_TYPES = /* @__PURE__ */ new Set([
	`array`,
	`boolean`,
	`integer`,
	`null`,
	`number`,
	`object`,
	`string`
]);
const BUDGET_ERROR = `Schema validation exceeded maximum complexity budget.`;
const INVALID_PATTERN = `invalid pattern`;
const UNSUPPORTED_PATTERN = `unsupported pattern`;
function codePointLength(e) {
	let t = 0;
	for (let n of e) t += 1;
	return t;
}
function hasDuplicateItems(e) {
	let t;
	let n;
	for (let r of e) if (typeof r != `object` || !r) {
		let e = Object.is(r, -0) ? 0 : r;
		if ((t ??= /* @__PURE__ */ new Set()).has(e)) return !0;
		t.add(e);
	} else {
		if (n?.some((e) => jsonEqual(r, e))) return !0;
		(n ??= []).push(r);
	}
	return !1;
}
const isArr = Array.isArray;
const hasOwn = Object.hasOwn;
const stringify = JSON.stringify;
const isNum = (e) => typeof e == `number`;
const isStr = (e) => typeof e == `string`;
var JsonSchemaValidationLimitError = class extends Error {};
function createJsonSchemaValidator(e, t, n) {
	let { applyDefaults: r = !0, failClosed: i = !1, throwOnLimit: a = !1 } = n ?? {};
	let o = /* @__PURE__ */ new Map();
	let s = !1;
	let c = null;
	let l = !1;
	let warnOnce = (e) => {
		l || (l = !0, console.warn(`[eve] Tool schema cannot validate values locally; passing them through unvalidated: ${e}`));
	};
	let failSchema = (e, t) => i ? { issues: [{ message: t }] } : (warnOnce(t), { value: e });
	return (n) => {
		if (s || (s = !0, c = validateSchema(e, e, /* @__PURE__ */ new Set(), o) ?? null), c !== null) return failSchema(n, c);
		if (n === void 0) return { issues: [{ message: `Expected a JSON value.` }] };
		let validateRoot = (t) => {
			let push = (e, t, n) => {
				e.length >= 32 || e.push(t.length === 0 ? { message: n } : {
					message: n,
					path: [...t]
				});
			};
			let append = (e, t) => {
				for (let n of t) e.length < 32 && e.push(n);
			};
			let copySet = (e, t) => {
				for (let n of e) t.add(n);
			};
			let n;
			let r = !1;
			let s = [e];
			let probe = (e, t, n, i, a, o, s, c) => {
				if (l) return 0;
				let u = [];
				let d = s && /* @__PURE__ */ new Set();
				let f = r;
				r = !1, visit(e, t, n, u, i, a, d, o);
				let p = r;
				return r = f, l || u.length ? (c && !c.length && append(c, u), 0) : (d && s && copySet(d, s), p ? 2 : 1);
			};
			let c = 0;
			let l;
			let u = [0];
			let hitLimit = (e, t, r, i = !1) => {
				if (i && (l ??= r), a) throw new JsonSchemaValidationLimitError(r);
				n ??= [e, r], push(t, e, r);
			};
			let visit = (t, n, d, f, p, m, h, g = e) => {
				if (l || f.length >= 32) return;
				if ((c += 1) > 1e5) {
					hitLimit(d, f, BUDGET_ERROR, !0);
					return;
				}
				let emit = (e) => push(f, d, e);
				let expected = (e, t) => emit(`Expected ${e} ${t}.`);
				if (isNum(n) && !Number.isFinite(n)) {
					emit(`Expected a finite number.`);
					return;
				}
				if (p > 64 || m > 256) {
					hitLimit(d, f, p > 64 ? `Value exceeds maximum validation depth (64).` : `Schema exceeds maximum validation recursion depth (256).`);
					return;
				}
				let matchPattern = (e, t) => {
					let n = getCompiledPattern(e, o);
					if (n === INVALID_PATTERN) throw Error(n);
					if (n === `unsupported`) {
						i || a ? hitLimit(d, f, UNSUPPORTED_PATTERN, !0) : (warnOnce(UNSUPPORTED_PATTERN), r = !0);
						return;
					}
					let s = n === `limit` ? void 0 : testBoundedRegex(n, t, u);
					return s === void 0 && hitLimit(d, f, BUDGET_ERROR, !0), s;
				};
				let checkBounds = (e, t, n, r = e) => {
					isNum(t) && e < t && expected(`>=`, t), isNum(n) && r > n && expected(`<=`, n);
				};
				let _ = isObject(n) ? n : void 0;
				let checkRequired = (e) => {
					for (let t of e) isStr(t) && !hasOwn(_, t) && emit(`Instance does not have required property ${stringify(t)}.`);
				};
				let v = /* @__PURE__ */ new Set();
				let y = s.length;
				let b = t;
				try {
					for (; b !== void 0;) {
						if (typeof b == `boolean`) {
							b || emit(`Disallowed value.`);
							return;
						}
						if (!isObject(b) || v.has(b)) return;
						v.add(b), g = schemaResourceOf(b, g), s.at(-1) !== g && s.push(g);
						let { unevaluatedItems: t, unevaluatedProperties: i } = b;
						let a = h !== void 0 || i !== void 0 || t !== void 0 ? /* @__PURE__ */ new Set() : void 0;
						let visitChild = (e, t, n) => visit(e, t, [...d, String(n)], f, p + 1, m + 1, void 0, g);
						let visitSame = (e, t = g) => visit(e, n, d, f, p, m + 1, a, t);
						let checkExtra = (e, t) => {
							for (let n of Object.keys(_)) {
								if (l || f.length >= 32) return;
								t.has(n) || (a?.add(n), e === !1 ? emit(`Unrecognized key: ${stringify(n)}`) : visitChild(e, _[n], n));
							}
						};
						let subProbe = (e, t, r) => probe(e, n, d, p, m + 1, g, t, r);
						let checkUnion = (e, t) => {
							let n = 0;
							let i = 0;
							let o = [];
							for (let t of e) {
								if (l) return;
								let e = subProbe(t, a, o);
								e === 1 ? n += 1 : e === 2 && (i += 1);
							}
							if (l) return;
							let s = n + i;
							t && n > 1 || s === 0 ? s === 0 && o.length ? append(f, o) : emit(t ? `Must match exactly one schema.` : `No matching schema.`) : i > 0 && (t || n === 0) && (r = !0);
						};
						if (b.type !== void 0 && !matchesType(b.type, n)) emit(`Instance type "${n === null ? `null` : isArr(n) ? `array` : typeof n}" is invalid. Expected ${isArr(b.type) ? b.type.map((e) => stringify(e)).join(` or `) : stringify(b.type)}.`);
						else {
							if (`const` in b && !jsonEqual(n, b.const) && emit(`Expected ${stringify(b.const)}.`), isArr(b.enum) && !b.enum.some((e) => jsonEqual(n, e)) && emit(`Invalid enum value.`), isNum(n)) {
								let { exclusiveMaximum: e, exclusiveMinimum: t, maximum: r, minimum: i, multipleOf: a } = b;
								isNum(i) && (t === !0 ? n <= i : n < i) && expected(`>=`, i), isNum(r) && (e === !0 ? n >= r : n > r) && expected(`<=`, r), isNum(t) && n <= t && expected(`>`, t), isNum(e) && n >= e && expected(`<`, e), isNum(a) && a > 0 && !(Number.isInteger(a) ? n % a === 0 : Math.abs(n / a - Math.round(n / a)) <= 1e-9) && expected(`multiple of`, a);
							}
							if (isStr(n) && ((isNum(b.minLength) || isNum(b.maxLength)) && checkBounds(codePointLength(n), b.minLength, b.maxLength), isStr(b.pattern) && matchPattern(b.pattern, n) === !1 && emit(`Invalid pattern.`)), isArr(n)) {
								let { items: e, prefixItems: t } = b;
								checkBounds(n.length, b.minItems, b.maxItems), b.uniqueItems === !0 && hasDuplicateItems(n) && emit(`Items must be unique.`);
								let i = isArr(t);
								let o = i ? t : isArr(e) ? e : void 0;
								let s = i ? isArr(e) ? void 0 : e : isArr(e) ? b.additionalItems : e;
								let c = o?.length ?? 0;
								for (let e = 0; e < n.length; e += 1) {
									let t = e < c ? o[e] : s;
									if (t === void 0) break;
									a?.add(e), visitChild(t, n[e], e);
								}
								if (b.contains !== void 0) {
									let e = 0;
									let t = 0;
									for (let r = 0; r < n.length; r += 1) {
										if (l) return;
										let i = probe(b.contains, n[r], [...d, String(r)], p + 1, m + 1, g);
										i && (i === 1 ? e += 1 : t += 1, a?.add(r));
									}
									if (l) return;
									let i = isNum(b.minContains) ? b.minContains : 1;
									let o = b.maxContains;
									checkBounds(e + t, i, o, e), t > 0 && (e < i || isNum(o) && e + t > o) && (r = !0);
								}
							}
							if (_) {
								let { additionalProperties: e, patternProperties: t, properties: n, propertyNames: r, required: i } = b;
								let o = Object.keys(_);
								checkBounds(o.length, b.minProperties, b.maxProperties), isArr(i) && checkRequired(i);
								let s = isObject(n) ? n : void 0;
								let c = isObject(t) ? Object.entries(t) : void 0;
								let u = /* @__PURE__ */ new Set();
								let markProp = (e) => {
									u.add(e), a?.add(e);
								};
								for (let e of o) {
									if (l || f.length >= 32) break;
									if (r !== void 0 && visitChild(r, e, e), s && hasOwn(s, e) && (markProp(e), visitChild(s[e], _[e], e)), c) for (let [t, n] of c) {
										if (l || f.length >= 32) break;
										let r = matchPattern(t, e);
										if (l) break;
										r !== !1 && (markProp(e), r && visitChild(n, _[e], e));
									}
								}
								if (l) return;
								e !== void 0 && checkExtra(e, u);
								for (let e of [
									b.dependencies,
									b.dependentRequired,
									b.dependentSchemas
								]) if (isObject(e)) for (let [t, n] of Object.entries(e)) {
									if (l) return;
									hasOwn(_, t) && (isArr(n) ? checkRequired(n) : visitSame(n));
								}
							}
							if (isArr(b.allOf)) for (let e of b.allOf) visitSame(e);
							if (isArr(b.anyOf) && checkUnion(b.anyOf, !1), isArr(b.oneOf) && checkUnion(b.oneOf, !0), b.not !== void 0) {
								let e = subProbe(b.not);
								e === 1 ? emit(`Disallowed schema.`) : e === 2 && (r = !0);
							}
							if (b.if !== void 0) {
								let e = subProbe(b.if, a);
								if (l) return;
								if (e === 2) {
									if (r = !0, a) {
										for (let e of [b.then, b.else]) if (e !== void 0 && subProbe(e, a), l) return;
									}
								} else {
									let t = e === 1 ? b.then : b.else;
									t !== void 0 && visitSame(t);
								}
							}
						}
						if (l) return;
						let o = isStr(b.$ref) ? resolveLocalRefWithResource(e, b.$ref, g) : void 0;
						let c = isStr(b.$dynamicRef) ? resolveDynamicRefWithResource(e, b.$dynamicRef, g, s) : void 0;
						if (c && (o || a) && (visitSame(c.node, c.resource), l)) return;
						if (a) {
							if (o && (visitSame(o.node, o.resource), l)) return;
							if (isArr(n) && t !== void 0) for (let e = 0; e < n.length; e += 1) {
								if (l) return;
								a.has(e) || (a.add(e), visitChild(t, n[e], e));
							}
							if (_ && i !== void 0 && checkExtra(i, a), h && copySet(a, h), o || c) return;
						}
						let u = o ?? c;
						u ? (g = u.resource, b = u.node) : b = void 0;
					}
				} finally {
					s.length = y;
				}
			};
			let d = [];
			return visit(e, t, [], d, 0, 0), l ? d.some((e) => e.message === l) || push(d, n?.[0] ?? [], l) : n && !d.length && push(d, n[0], n[1]), d;
		};
		let l;
		try {
			l = validateRoot(n);
		} catch (e) {
			if (a && e instanceof JsonSchemaValidationLimitError) throw e;
			return failSchema(n, toErrorMessage(e));
		}
		if (l.length > 0) return { issues: l };
		let u = r ? applyDefaults(e, e, n) : n;
		let d = t?.(u);
		return d === void 0 ? { value: u } : { issues: [{ message: d }] };
	};
}
function validateSchema(e, t, n, r, i = e) {
	let invalid = (e) => `invalid ${e}`;
	if (typeof t == `boolean`) return;
	if (!isObject(t)) return invalid(`subschema`);
	if (n.has(t)) return;
	n.add(t);
	let a = schemaResourceOf(t, i);
	let { $dynamicRef: o, $ref: s, enum: c, pattern: l, required: u, type: d } = t;
	if (s !== void 0 && resolveLocalRefWithResource(e, s, a) === void 0) return `unresolvable $ref`;
	if (o !== void 0 && resolveDynamicRefWithResource(e, o, a, [e, a]) === void 0) return `unresolvable $dynamicRef`;
	let isJsonType = (e) => isStr(e) && JSON_TYPES.has(e);
	if (d !== void 0 && !(isArr(d) ? d.every(isJsonType) : isJsonType(d))) return `unsupported type`;
	if (c !== void 0 && !isArr(c)) return invalid(`enum`);
	if (u !== void 0 && !isStringArray(u)) return invalid(`required`);
	if (l !== void 0 && getCompiledPattern(l, r) === INVALID_PATTERN) return INVALID_PATTERN;
	let check = (t) => validateSchema(e, t, n, r, a);
	let f;
	for (let e of SUBSCHEMA_KEYWORDS) if (e in t && (f = check(t[e]))) return f;
	if (t.items !== void 0) {
		for (let e of isArr(t.items) ? t.items : [t.items]) if (f = check(e)) return f;
	}
	for (let e of SUBSCHEMA_LIST_KEYWORDS) {
		let n = t[e];
		if (n !== void 0) {
			if (!isArr(n)) return invalid(e);
			for (let e of n) if (f = check(e)) return f;
		}
	}
	for (let e of SUBSCHEMA_MAP_KEYWORDS) {
		let n = t[e];
		if (n !== void 0) {
			if (!isObject(n)) return invalid(e);
			for (let [t, i] of Object.entries(n)) {
				if (e === `patternProperties` && getCompiledPattern(t, r) === INVALID_PATTERN) return INVALID_PATTERN;
				if (e === `dependencies` && isArr(i)) {
					if (!isStringArray(i)) return invalid(e);
				} else if (f = check(i)) return f;
			}
		}
	}
	if (t.dependentRequired !== void 0 && (!isObject(t.dependentRequired) || !Object.values(t.dependentRequired).every(isStringArray))) return invalid(`dependentRequired`);
}
function isStringArray(e) {
	return isArr(e) && e.every(isStr);
}
function getCompiledPattern(e, t) {
	if (!isStr(e)) return INVALID_PATTERN;
	let n = t.get(e);
	if (n !== void 0) return n;
	let r = compileBoundedRegex(e);
	return r === `invalid` ? INVALID_PATTERN : (t.set(e, r), r);
}
function jsonEqual(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t || e === null || t === null) return !1;
	if (isArr(e)) return isArr(t) && e.length === t.length && e.every((e, n) => jsonEqual(e, t[n]));
	if (isObject(e) && isObject(t)) {
		let n = Object.keys(e);
		return n.length === Object.keys(t).length && n.every((n) => hasOwn(t, n) && jsonEqual(e[n], t[n]));
	}
	return !1;
}
function matchesType(e, t) {
	return isArr(e) ? e.some((e) => matchesType(e, t)) : e === `null` ? t === null : e === `array` ? isArr(t) : e === `object` ? isObject(t) : e === `integer` ? isNum(t) && Number.isInteger(t) : e === `number` ? isNum(t) && Number.isFinite(t) : typeof t === e;
}
function applyDefaults(e, t, n, r = e) {
	let i = n;
	for (let { node: n, resource: a } of followRefsWithResource(e, t, r)) {
		let { items: t, properties: r } = n;
		if (isObject(i) && isObject(r)) {
			let t = i;
			for (let [n, o] of Object.entries(r)) {
				let r = hasOwn(i, n) ? i[n] : void 0;
				let s = r;
				if (r === void 0) {
					for (let { node: t } of followRefsWithResource(e, o, a)) if (`default` in t) {
						s = structuredClone(t.default);
						break;
					}
				} else s = applyDefaults(e, o, r, a);
				s !== r && (t === i && (t = { ...i }), Object.defineProperty(t, n, {
					configurable: !0,
					enumerable: !0,
					value: s,
					writable: !0
				}));
			}
			i = t;
		} else if (isArr(i) && isObject(t)) {
			let n = i.map((n) => applyDefaults(e, t, n, a));
			n.some((e, t) => e !== i[t]) && (i = n);
		}
	}
	return i;
}
export { JsonSchemaValidationLimitError, compileBoundedRegex, createJsonSchemaValidator, followRefs, rebaseLocalJsonSchemaRefs };
