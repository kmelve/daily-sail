import { f } from "./eve147.mjs";
import { A, B, C, D, E, O, P, T, b, c, de, et, g, it, j, k, m, ne, oe, w } from "./eve162.mjs";
import { D as D$1, I$1, I$2 as I, P as P$1, X as X$1, Y as Y$1, _l, _n, aa$1 as aa, af, ag as ag$1, ag$1 as ag, ai, ar$1 as ar, b as b$1, ca$1 as ca, ci$1 as ci, di$1 as di, dn, dr, ds as ds$1, du, dv, e as e$1, e4, e_, ec as ec$1, ef, em, eo, fr, gl, gm, hl, hm, hr, ia, ie, ii$1 as ii, ir, k$1, lc as lc$1, ld, lr, mm, na$1 as na, ne as ne$1, nf, ng, nr$1 as nr, oa$1 as oa, oc as oc$1, od, oi$1 as oi, oo, p0, pv, r_, ra$1 as ra, rg, ri, rm, sa$1 as sa, sd, si$1 as si, sm, sr$1 as sr, t_, td, ti, tl as tl$1, tm$1 as tm, to, tr, ue, ug, ur$1 as ur, uv, y$1 as y } from "./eve163.mjs";
import { h } from "./eve164.mjs";
import { S, a as a$1, b as b$2, g as g$1, h as h$1, i, n } from "./eve165.mjs";
import { z } from "./eve166.mjs";
import { _m, dy, eh, g_, gm as gm$1, mm as mm$1, p1, pc, r$1 as r, y as y$1 } from "./eve195.mjs";
import { t as t$1 } from "./eve196.mjs";
import { Z as Z$1, an, dn as dn$1, ie as ie$1, on, re, sn, tn } from "./eve198.mjs";
import { createHash } from "node:crypto";
import { types } from "node:util";
import { Script, constants, createContext, runInContext } from "node:vm";
function os(e) {
	let t = e.indexOf(`_`);
	return t === -1 ? void 0 : e.slice(t + 1);
}
function ss(e, t, n) {
	let r = e.correlationId ? function(e, t) {
		let n = e.get(t);
		if (n) return n;
		let r = os(t);
		if (r) {
			for (let [t, n] of e) if (os(t) === r) return n;
		}
	}(t, e.correlationId) : void 0, i = n.describe();
	return [`pending at this id: ${r ? function(e) {
		switch (e.type) {
			case `step`: return `step ${e.stepName} (${e.correlationId})`;
			case `hook`: return `hook (${e.correlationId})`;
			case `wait`: return `wait (${e.correlationId})`;
			case `rate`: return `rate limit ${JSON.stringify(e.key)} (${e.correlationId})`;
			case `lock`: return `lock ${JSON.stringify(e.key)} (${e.correlationId})`;
			case `lock_release`: return `release of lock ${JSON.stringify(e.key)} (${e.correlationId})`;
			case `attribute`: return `attribute (${e.correlationId})`;
		}
		return `unknown`;
	}(r) : `none`}.`, `consumer: index=${i.index}, length=${i.length}, parked=${i.parked}, lastConsumed=${i.lastConsumedEventId ?? `none`}`].join(` `);
}
function Y(e) {
	let t = e.heldLockLeases;
	if (t === void 0 || t.size === 0) return;
	let n = e.now?.() ?? e.globalThis.Date.now();
	for (let r of t.values()) if (n >= r.leaseExpiresAtMs) return new D(r.key, r.fencingToken, new e.globalThis.Date(r.leaseExpiresAtMs));
}
var cs = /* @__PURE__ */ f(re(), 1);
const ls = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/`, X = (/* @__PURE__ */ new Uint8Array(128)).fill(255);
for (let e = 0; e < 64; e++) X[ls.charCodeAt(e)] = e;
function us(e) {
	return e === 9 || e === 10 || e === 12 || e === 13 || e === 32;
}
function ds(e, t) {
	for (; t < e.length && us(e.charCodeAt(t));) t++;
	return t;
}
function Z(e, t) {
	let n = e.length, r = e;
	n === 2 ? r = e + `AA` : n === 3 && (r = e + `A`);
	let i = X[r.charCodeAt(0)], a = X[r.charCodeAt(1)], o = X[r.charCodeAt(2)], s = X[r.charCodeAt(3)], c = i << 2 | a >> 4, l = (a & 15) << 4 | o >> 2, u = (o & 3) << 6 | s;
	if (n === 2) {
		if (t && l !== 0) throw SyntaxError(`Extra bits in base64 chunk`);
		return [c];
	}
	if (n === 3) {
		if (t && u !== 0) throw SyntaxError(`Extra bits in base64 chunk`);
		return [c, l];
	}
	return [
		c,
		l,
		u
	];
}
function ec(e, t, n, r) {
	if (r === void 0 && (r = 2 ** 53 - 1), r === 0) return {
		read: 0,
		bytes: [],
		error: null
	};
	let i = 0, a = [], o = ``, s = 0, c = 0, l = e.length;
	for (;;) {
		if ((c = ds(e, c)) === l) {
			if (s > 0) {
				if (n === `stop-before-partial`) return {
					read: i,
					bytes: a,
					error: null
				};
				if (n === `loose`) {
					if (s === 1) return {
						read: i,
						bytes: a,
						error: /* @__PURE__ */ SyntaxError(`Invalid base64: lone character in final chunk`)
					};
					a.push(...Z(o, !1));
				} else return {
					read: i,
					bytes: a,
					error: /* @__PURE__ */ SyntaxError(`Invalid base64: incomplete chunk in strict mode`)
				};
			}
			return {
				read: l,
				bytes: a,
				error: null
			};
		}
		let u = e[c];
		if (c++, u === `=`) {
			if (s < 2) return {
				read: i,
				bytes: a,
				error: /* @__PURE__ */ SyntaxError(`Invalid base64: padding in unexpected place`)
			};
			if (c = ds(e, c), s === 2) {
				if (c === l) return n === `stop-before-partial` ? {
					read: i,
					bytes: a,
					error: null
				} : {
					read: i,
					bytes: a,
					error: /* @__PURE__ */ SyntaxError(`Invalid base64: missing second padding character`)
				};
				(u = e[c]) === `=` && (c = ds(e, c + 1));
			}
			if (c < l) return {
				read: i,
				bytes: a,
				error: /* @__PURE__ */ SyntaxError(`Invalid base64: unexpected characters after padding`)
			};
			let t = n === `strict`;
			try {
				a.push(...Z(o, t));
			} catch (e) {
				return {
					read: i,
					bytes: a,
					error: e
				};
			}
			return {
				read: l,
				bytes: a,
				error: null
			};
		}
		if (t === `base64url`) {
			if (u === `+` || u === `/`) return {
				read: i,
				bytes: a,
				error: /* @__PURE__ */ SyntaxError(`Invalid base64url: unexpected character '${u}'`)
			};
			u === `-` ? u = `+` : u === `_` && (u = `/`);
		}
		let d = u.charCodeAt(0);
		if (d >= 128 || X[d] === 255) return {
			read: i,
			bytes: a,
			error: /* @__PURE__ */ SyntaxError(`Invalid base64: unexpected character '${e[c - 1]}'`)
		};
		let f = r - a.length;
		if (f === 1 && s === 2 || f === 2 && s === 3 || (o += u, (s = o.length) === 4 && (a.push(...Z(o)), o = ``, s = 0, i = c, a.length === r))) return {
			read: i,
			bytes: a,
			error: null
		};
	}
}
function tc(e, t) {
	t === void 0 && (t = 2 ** 53 - 1);
	let n = e.length, r = [], i = 0;
	if (n % 2 != 0) return {
		read: 0,
		bytes: [],
		error: /* @__PURE__ */ SyntaxError(`Invalid hex: string length must be even`)
	};
	for (; i < n && r.length < t;) {
		let t = e.substring(i, i + 2);
		if (!/^[0-9a-fA-F]{2}$/.test(t)) return {
			read: i,
			bytes: r,
			error: /* @__PURE__ */ SyntaxError(`Invalid hex: unexpected character at position ${i}`)
		};
		i += 2, r.push(Number.parseInt(t, 16));
	}
	return {
		read: i,
		bytes: r,
		error: null
	};
}
const nc = {
	"SHA-1": `sha1`,
	"SHA-256": `sha256`,
	"SHA-384": `sha384`,
	"SHA-512": `sha512`
}, rc = /* @__PURE__ */ new Set([`timeZoneId`, `timeZone`]), Q = e$1(`@workflow/core//vmScriptCache`, 1, () => ({ byCode: /* @__PURE__ */ new Map() }));
function ic(e, t) {
	let n = function(e) {
		let t = Q.byCode.get(e);
		if (t !== void 0) return Q.byCode.delete(e), Q.byCode.set(e, t), t;
	}(e);
	if (n === void 0) for (n = /* @__PURE__ */ new Map(), Q.byCode.set(e, n); Q.byCode.size > 8;) {
		let e = Q.byCode.keys().next().value;
		if (e === void 0) break;
		Q.byCode.delete(e);
	}
	let r = n.get(t), i = r !== void 0;
	return r === void 0 && (r = new Script(e, { filename: t }), n.set(t, r)), {
		script: r,
		cacheHit: i
	};
}
const ac = Symbol.for(`WORKFLOW_HOOK_RELEASE_AWAITER`);
async function oc(e, t, n, r, i$1, a) {
	if (t.size !== 0 && a) try {
		await a(new i(t, n), r);
	} catch (t) {
		hm.warn(`Failed to drain pending queue items for ${i$1} workflow run`, {
			workflowRunId: e,
			message: t instanceof Error ? t.message : String(t)
		});
	}
}
function sc(e, t, n) {
	let r = ie(t)?.moduleSpecifier || t, i = `globalThis.__private_workflows?.get(${JSON.stringify(t)})`;
	return em(`workflow.bundle.compile`, async (t) => {
		let a = n === `shared` ? ic(e, r) : {
			script: new Script(e, { filename: r }),
			cacheHit: !1
		}, o = n === `shared` ? ic(i, r) : {
			script: new Script(i, { filename: r }),
			cacheHit: !1
		};
		return t?.setAttributes({ ...ti(a.cacheHit) }), {
			bundleScript: a.script,
			workflowLookupScript: o.script
		};
	});
}
function cc(e, t) {
	return sc(e, t, `shared`);
}
function lc(e, t) {
	return sc(e, t, `none`);
}
function uc(e) {
	return el(`replay`, e.workflowRun, e.events, async (t) => {
		let { session: n, execution: r } = await nl(e);
		return t?.setAttributes({ ...si(n.argumentCount) }), tl(await r, t);
	});
}
function dc(e, t, n) {
	return el(`retained`, e.workflowRun, t, async (r) => {
		r?.setAttributes({ ...si(e.argumentCount) });
		let i = await e.resume(t, n);
		return i.type === `replay` ? i : tl(i, r);
	});
}
function el(e, t, n, r) {
	return em(`workflow.run ${t.workflowName}`, (i) => (i?.setAttributes({
		..._n(t.workflowName),
		...tr(t.runId),
		...nr(t.status),
		...ir(n.length),
		...ar(e)
	}), r(i)));
}
function tl(e, t) {
	return e.type === `completed` ? t?.setAttributes({ ...ci(e.resultType) }) : t && (sm(e.suspension, t), e.parked?.eventId !== void 0 && t.setAttributes({
		...ri(e.parked.count),
		...ii(e.parked.eventId),
		...e.parked.eventType === void 0 ? {} : ai(e.parked.eventType)
	}), e.parked?.unclaimedStartHook !== void 0 && t.setAttributes({ ...oi(e.parked.unclaimedStartHook) })), e;
}
async function nl(e) {
	let t = await tm(`workflow.vm.create_context`), n = {};
	return rl(e, t.end, n).catch((e) => {
		throw n.current?.(), t.fail(e), e;
	});
}
async function rl({ workflowCode: e, workflowRun: t, events: n$1, encryptionKey: r$2, replayPayloadCache: i$2, compiledWorkflowScripts: a, drainPendingQueue: o, worldCapabilities: l, startHook: u }, d, p) {
	let m$1 = t.startedAt;
	if (!m$1) throw new b(`Workflow run "${t.runId}" has no "startedAt" timestamp (should not happen)`);
	let h$2 = dn$1(t.runId) ?? +t.createdAt, g = !!process.env.VERCEL_URL, y$2 = y$1(g ? `https://${process.env.VERCEL_URL}` : `http://localhost:${await p1() ?? 3e3}`), { context: b$3, globalThis: x, updateTimestamp: C$2 } = function(e) {
		let { fixedTimestamp: t } = e, { seed: n } = e, r = (0, cs.default)(n), i = createContext(constants?.DONT_CONTEXTIFY), a = runInContext(`globalThis`, i);
		a.Math.random = r;
		let o = a.Date;
		a.Date = function(...e) {
			return new.target === void 0 ? new o(t).toString() : Reflect.construct(o, e.length === 0 ? [t] : e, new.target);
		}, a.Date.prototype = o.prototype, Object.setPrototypeOf(a.Date, o), a.Date.now = () => t, function(e, t) {
			let n = e.Temporal, r = n?.Now;
			if (!n || !r) return;
			let i = r.timeZoneId ?? r.timeZone, a = () => n.Instant.fromEpochMilliseconds(t()), o = (e) => a().toZonedDateTimeISO(e === void 0 ? i?.call(r) : e), s = {
				instant() {
					return a();
				},
				zonedDateTimeISO(e) {
					return o(e);
				},
				plainDateTimeISO(e) {
					return o(e).toPlainDateTime();
				},
				plainDateISO(e) {
					return o(e).toPlainDate();
				},
				plainTimeISO(e) {
					return o(e).toPlainTime();
				}
			};
			for (let e of Object.getOwnPropertyNames(r)) {
				if (rc.has(e) || typeof r[e] != `function`) continue;
				let t = s[e] ?? { [e]() {
					throw new b(`\`Temporal.Now.${e}()\` is not available inside a workflow function. Use \`Temporal.Now.instant()\` or the \`Temporal.Now.*ISO()\` functions, which read the workflow's logical clock, or call it in a step function.`);
				} }[e];
				Object.defineProperty(r, e, {
					value: t,
					writable: !0,
					enumerable: !1,
					configurable: !0
				});
			}
		}(a, () => t);
		let s = globalThis.crypto, c = s.subtle;
		function l(e) {
			for (let t = 0; t < e.length; t++) e[t] = Math.floor(r() * 256);
			return e;
		}
		let u = function(e) {
			return function() {
				let t = `0123456789abcdef`, n = ``;
				for (let r = 0; r < 36; r++) n += r === 8 || r === 13 || r === 18 || r === 23 ? `-` : r === 14 ? `4` : r === 19 ? t[Math.floor(e() * 4) + 8] : t[Math.floor(e() * 16)];
				return n;
			};
		}(r), d = a;
		delete d.Atomics.waitAsync, delete d.WebAssembly.compile, delete d.WebAssembly.instantiate, delete d.WebAssembly.compileStreaming, delete d.WebAssembly.instantiateStreaming, delete d.WeakRef, delete d.FinalizationRegistry;
		let f = async (e, t) => {
			let n = typeof e == `string` ? e : e.name, r = nc[n.toUpperCase()];
			if (!r) throw new DOMException(`Unrecognized algorithm name: ${n}`, `NotSupportedError`);
			let i = createHash(r).update(function(e) {
				if (types.isTypedArray(e) || types.isDataView(e)) {
					if (types.isSharedArrayBuffer(e.buffer)) throw TypeError(`crypto.subtle.digest does not accept SharedArrayBuffer-backed views`);
					return e;
				}
				if (!types.isArrayBuffer(e)) throw TypeError(`data must be an ArrayBuffer or ArrayBufferView`);
				return new Uint8Array(e);
			}(t)).digest(), a = new ArrayBuffer(i.byteLength);
			return new Uint8Array(a).set(i), a;
		};
		return a.crypto = new Proxy(s, { get(e, t) {
			return t === `getRandomValues` ? l : t === `randomUUID` ? u : t === `subtle` ? new Proxy(c, { get(e, t) {
				if (t === `digest`) return f;
				let n = e[t];
				return typeof n == `function` ? () => {
					throw new b(`\`crypto.subtle.${String(t)}()\` is not available inside a workflow function. Move it to a step function where full Node.js crypto is available.`);
				} : n;
			} }) : e[t];
		} }), a.process = { env: Object.freeze({ ...process.env }) }, a.DOMException = globalThis.DOMException, a.Headers = globalThis.Headers, a.TextEncoder = globalThis.TextEncoder, a.TextDecoder = globalThis.TextDecoder, a.console = globalThis.console, a.URL = globalThis.URL, a.URLSearchParams = globalThis.URLSearchParams, a.structuredClone = globalThis.structuredClone, a.atob = globalThis.atob, a.btoa = globalThis.btoa, function(e) {
			let t = e.prototype;
			t.toBase64 || Object.defineProperty(t, "toBase64", {
				value: function(t) {
					if (!(this instanceof e)) throw TypeError(`this is not a Uint8Array`);
					return function(e, t) {
						let n = t?.alphabet ?? `base64`;
						if (n !== `base64` && n !== `base64url`) throw TypeError(`Invalid alphabet: expected "base64" or "base64url", got "${n}"`);
						let r = !!t?.omitPadding, i = ``, a = e.length;
						for (let t = 0; t < a; t += 3) {
							let n = e[t], o = t + 1 < a ? e[t + 1] : 0, s = t + 2 < a ? e[t + 2] : 0;
							i += ls[n >> 2 & 63], i += ls[(n & 3) << 4 | o >> 4 & 15], t + 1 < a ? i += ls[(o & 15) << 2 | s >> 6 & 3] : r || (i += `=`), t + 2 < a ? i += ls[s & 63] : r || (i += `=`);
						}
						return n === `base64url` && (i = i.replace(/\+/g, `-`).replace(/\//g, `_`)), i;
					}(this, t);
				},
				writable: !0,
				enumerable: !1,
				configurable: !0
			}), t.toHex || Object.defineProperty(t, "toHex", {
				value: function() {
					if (!(this instanceof e)) throw TypeError(`this is not a Uint8Array`);
					return function(e) {
						let t = ``;
						for (let n = 0; n < e.length; n++) t += e[n].toString(16).padStart(2, `0`);
						return t;
					}(this);
				},
				writable: !0,
				enumerable: !1,
				configurable: !0
			}), t.setFromBase64 || Object.defineProperty(t, "setFromBase64", {
				value: function(t, n) {
					if (!(this instanceof e)) throw TypeError(`this is not a Uint8Array`);
					if (typeof t != `string`) throw TypeError(`expected a string`);
					let r = n?.alphabet ?? `base64`;
					if (r !== `base64` && r !== `base64url`) throw TypeError(`Invalid alphabet: expected "base64" or "base64url", got "${r}"`);
					let i = n?.lastChunkHandling ?? `loose`;
					if (i !== `loose` && i !== `strict` && i !== `stop-before-partial`) throw TypeError(`Invalid lastChunkHandling: expected "loose", "strict", or "stop-before-partial", got "${i}"`);
					let a = ec(t, r, i, this.length), o = a.bytes, s = o.length;
					for (let e = 0; e < s; e++) this[e] = o[e];
					if (a.error) throw a.error;
					return {
						read: a.read,
						written: s
					};
				},
				writable: !0,
				enumerable: !1,
				configurable: !0
			}), t.setFromHex || Object.defineProperty(t, "setFromHex", {
				value: function(t) {
					if (!(this instanceof e)) throw TypeError(`this is not a Uint8Array`);
					if (typeof t != `string`) throw TypeError(`expected a string`);
					let n = tc(t, this.length), r = n.bytes, i = r.length;
					for (let e = 0; e < i; e++) this[e] = r[e];
					if (n.error) throw n.error;
					return {
						read: n.read,
						written: i
					};
				},
				writable: !0,
				enumerable: !1,
				configurable: !0
			}), e.fromBase64 || Object.defineProperty(e, "fromBase64", {
				value: function(t, n) {
					if (typeof t != `string`) throw TypeError(`expected a string`);
					let r = n?.alphabet ?? `base64`;
					if (r !== `base64` && r !== `base64url`) throw TypeError(`Invalid alphabet: expected "base64" or "base64url", got "${r}"`);
					let i = n?.lastChunkHandling ?? `loose`;
					if (i !== `loose` && i !== `strict` && i !== `stop-before-partial`) throw TypeError(`Invalid lastChunkHandling: expected "loose", "strict", or "stop-before-partial", got "${i}"`);
					let a = ec(t, r, i);
					if (a.error) throw a.error;
					return new e(a.bytes);
				},
				writable: !0,
				enumerable: !1,
				configurable: !0
			}), e.fromHex || Object.defineProperty(e, "fromHex", {
				value: function(t) {
					if (typeof t != `string`) throw TypeError(`expected a string`);
					let n = tc(t);
					if (n.error) throw n.error;
					return new e(n.bytes);
				},
				writable: !0,
				enumerable: !1,
				configurable: !0
			});
		}(a.Uint8Array), a.Symbol.dispose ??= Symbol.for(`Symbol.dispose`), a.Symbol.asyncDispose ??= Symbol.for(`Symbol.asyncDispose`), a.exports = {}, a.module = { exports: a.exports }, {
			context: i,
			globalThis: a,
			updateTimestamp: (e) => {
				t = e;
			}
		};
	}({
		seed: `${t.runId}:${t.workflowName}:${t.deploymentId}`,
		fixedTimestamp: h$2
	});
	i$2.stateContext = new uv(), dv(x, i$2.stateContext);
	let w$2 = n();
	w$2.promise.catch(() => {});
	let T$1 = {
		type: `running`,
		interruption: w$2
	}, D = (e) => {
		switch (T$1.type) {
			case `running`: {
				let { interruption: t } = T$1;
				T$1 = i.is(e) ? {
					type: `suspended`,
					suspension: e
				} : { type: `replay` }, N.suspensionGeneration++, t.reject(e);
				return;
			}
			case `suspended`: T$1 = { type: `replay` };
		}
	}, ee = ne$1(() => x.Math.random()), j = 0, M = () => (j += 1, ee(h$2)), ne = ie$1(() => x.Math.random()), ie = { current: Promise.resolve() }, ae = { current: () => !0 }, ce = h$2, ue$1 = (e) => {
		e > ce && (ce = e, C$2(e));
	}, v = new od(n$1, {
		onUnconsumedEvent: (e) => {
			D(new oe(`Replay could not consume event: eventType=${e.eventType}, correlationId=${e.correlationId}, eventId=${e.eventId}. ${ss(e, N.invocationsQueue, v)}`, { eventId: e.eventId }));
		},
		onDuplicateEvent: (e, n) => {
			let r = {
				workflowRunId: t.runId,
				eventId: e.eventId,
				eventType: e.eventType,
				firstEventType: n,
				correlationId: e.correlationId
			};
			n !== e.eventType && b$1(n) === b$1(e.eventType) ? hm.debug(`Ignoring inert event that decides an already-decided outcome differently`, r) : n === e.eventType ? hm.debug(`Ignoring inert event that repeats a class already in the event log`, r) : hm.debug(`Ignoring inert event for an entity whose terminal event is already in the event log`, r);
		},
		getPromiseQueue: () => ie.current,
		isDeliveryIdle: () => ae.current(),
		...u ? { eagerParkCorrelationId: u.hookId } : {}
	});
	p.current = () => {
		T$1 = { type: `replay` }, v.abandon();
	};
	let N = {
		runId: t.runId,
		encryptionKey: r$2,
		worldCapabilities: l,
		...u ? { startHook: {
			token: u.token,
			hookId: u.hookId,
			tokenRetentionUntil: u.tokenRetentionUntil,
			bound: !1
		} } : {},
		globalThis: x,
		onWorkflowError: D,
		eventsConsumer: v,
		generateUlid: M,
		generateNanoid: ne,
		get mintCount() {
			return j;
		},
		invocationsQueue: /* @__PURE__ */ new Map(),
		get promiseQueue() {
			return ie.current;
		},
		set promiseQueue(e) {
			ie.current = e;
		},
		pendingDeliveries: 0,
		suspensionGeneration: 0,
		pendingDeliveryBarriers: /* @__PURE__ */ new Map(),
		hookPayloadAwaiters: /* @__PURE__ */ new Map(),
		advanceClock: ue$1,
		now: () => ce,
		replayPayloadCache: i$2
	};
	ae.current = () => b$2(N);
	let ut = !1;
	N.eventsConsumer.subscribe((e) => e ? e.eventType === `run_created` ? Y$1.Consumed : e.eventType === `run_started` ? ut ? Y$1.NotConsumed : (ut = !0, Y$1.Consumed) : e.eventType === `attr_set` && e.eventData.writer.type === `step` ? Y$1.Consumed : Y$1.NotConsumed : Y$1.NotConsumed);
	let W = function(e) {
		return function(t, n$2) {
			let r = function(...r) {
				let i = Y(e);
				if (i) return Promise.reject(i);
				let { promise: a, resolve: o, reject: s } = n(), c = `step_${e.generateUlid()}`, l = {
					type: `step`,
					correlationId: c,
					stepName: t,
					args: function(e) {
						let t, n;
						for (let r = 0; r < e.length; r++) {
							let i = e[r];
							if (typeof i != `object` || !i) continue;
							t ??= /* @__PURE__ */ new Map();
							let a = t.get(i);
							a === void 0 && (a = tl$1(i), t.set(i, a)), a !== i && (n ??= [...e], n[r] = a);
						}
						return n ?? e;
					}(r)
				};
				this !== void 0 && this !== null && this !== globalThis && this !== e.globalThis && (l.thisVal = this);
				let u = n$2?.();
				return u && (l.closureVars = u), e.invocationsQueue.set(c, l), mm.debug(`Step consumer setup`, {
					correlationId: c,
					stepName: t,
					args: r
				}), e.eventsConsumer.subscribeFor(c, (n) => {
					if (!n) return S(e), Y$1.NotConsumed;
					if (n.correlationId !== c) return Y$1.NotConsumed;
					mm.debug(`Step consumer event processing`, {
						correlationId: c,
						stepName: t,
						eventType: n.eventType
					});
					let r = `eventData` in n && n.eventData && `stepName` in n.eventData ? n.eventData.stepName : void 0;
					if (typeof r == `string` && r !== t) return e.promiseQueue = e.promiseQueue.then(() => {
						e.onWorkflowError(new oe(`Replay divergence: step event ${n.eventType} for ${c} belongs to "${r}", but the current step consumer is "${t}"`, { eventId: n.eventId }));
					}), Y$1.Finished;
					if (n.eventType === `step_created`) {
						let r = e.invocationsQueue.get(c);
						return !r || r.type !== `step` ? (e.promiseQueue = e.promiseQueue.then(() => {
							s(new oe(`Replay divergence: step ${c} (${t}) created but not found in invocation queue`, { eventId: n.eventId }));
						}), Y$1.Finished) : (r.hasCreatedEvent = !0, Y$1.Consumed);
					}
					if (n.eventType === `step_started`) {
						let t = e.invocationsQueue.get(c);
						return t && t.type === `step` && (t.hasCreatedEvent = !0, t.ownerMessageId = `eventData` in n && n.eventData && `ownerMessageId` in n.eventData && typeof n.eventData.ownerMessageId == `string` ? n.eventData.ownerMessageId : void 0, t.lastStartedAt = +n.createdAt), Y$1.Consumed;
					}
					if (n.eventType === `step_retrying`) {
						let t = e.invocationsQueue.get(c);
						return t && t.type === `step` && (t.sawRetrying = !0, t.ownerMessageId = void 0), Y$1.Consumed;
					}
					if (n.eventType === `step_failed`) {
						e.invocationsQueue.delete(n.correlationId);
						let t = e.eventsConsumer.eventIndex, r = g$1(e, t, `step`, { deliveredAt: +n.createdAt }), i, a = h$1(e, t, `step`);
						return e.pendingDeliveries++, e.promiseQueue = e.promiseQueue.then(async () => {
							try {
								let t = await e.replayPayloadCache.prepareEventPayload(sd(n), `error`, n.eventData.error);
								i = await ug(n.eventData.error, e.runId, e.encryptionKey, e.globalThis, {}, t);
							} catch (e) {
								mm.error(`Failed to hydrate step_failed error`, {
									correlationId: n.correlationId,
									error: e instanceof Error ? e.message : String(e)
								}), i = new B(`Failed to hydrate step error: ${e instanceof Error ? e.message : String(e)}`);
							} finally {
								e.pendingDeliveries--;
							}
							a.then(() => {
								r.markDelivered(), s(i);
							});
						}), Y$1.Finished;
					}
					if (n.eventType === `step_completed`) {
						e.invocationsQueue.delete(n.correlationId);
						let t = sd(n), r = n.eventData.result, i = e.eventsConsumer.eventIndex, a = g$1(e, i, `step`, { deliveredAt: +n.createdAt }), c, l = h$1(e, i, `step`);
						return e.pendingDeliveries++, e.promiseQueue = e.promiseQueue.then(async () => {
							try {
								c = {
									ok: !0,
									value: await e.replayPayloadCache.getStepResult(t, async () => {
										let n = await e.replayPayloadCache.prepareEventPayload(t, `result`, r);
										return await r_(r, e.runId, e.encryptionKey, e.globalThis, {}, n);
									})
								};
							} catch (e) {
								c = {
									ok: !1,
									error: e
								};
							} finally {
								e.pendingDeliveries--;
							}
							l.then(() => {
								a.markDelivered(), c.ok ? o(c.value) : s(c.error);
							});
						}), Y$1.Finished;
					}
					return e.promiseQueue = e.promiseQueue.then(() => {
						e.onWorkflowError(new oe(`Replay divergence: Unexpected event type for step ${c} (name: ${t}) "${n.eventType}"`, { eventId: n.eventId }));
					}), Y$1.Finished;
				}), a;
			}, i = t.split(`//`).pop();
			return Object.defineProperty(r, "name", { value: i }), Object.defineProperty(r, "stepId", {
				value: t,
				writable: !1,
				enumerable: !1,
				configurable: !1
			}), n$2 && (ag(n$2), Object.defineProperty(r, "__closureVarsFn", {
				value: n$2,
				writable: !1,
				enumerable: !1,
				configurable: !1
			})), Object.defineProperty(r, "bind", {
				value: function(e, ...r) {
					let i = Function.prototype.bind.call(this, e, ...r);
					return Object.defineProperty(i, "stepId", {
						value: t,
						writable: !1,
						enumerable: !1,
						configurable: !1
					}), n$2 && Object.defineProperty(i, "__closureVarsFn", {
						value: n$2,
						writable: !1,
						enumerable: !1,
						configurable: !1
					}), Object.defineProperty(i, "__boundThis", {
						value: e,
						writable: !1,
						enumerable: !1,
						configurable: !1
					}), r.length > 0 && Object.defineProperty(i, "__boundArgs", {
						value: r,
						writable: !1,
						enumerable: !1,
						configurable: !1
					}), i;
				},
				writable: !1,
				enumerable: !1,
				configurable: !1
			}), r;
		};
	}(N), en = function(e) {
		return function(t = {}) {
			if (t.token === ``) throw Error("`createHook()` was called with an empty string token. Pass a non-empty token, or omit the `token` option to use a generated one.");
			let n$4 = e.startHook, r$1 = n$4 !== void 0 && !n$4.bound && typeof t.token == `string` && t.token === n$4.token;
			if (r$1) {
				let e = [
					t.metadata !== void 0 && `metadata`,
					t.minRetention !== void 0 && `minRetention`,
					t.experimental_minRetention !== void 0 && `experimental_minRetention`,
					t.isWebhook === !0 && `isWebhook`,
					t.experimental_force === !0 && `experimental_force`
				].filter((e) => typeof e == `string`);
				if (e.length > 0) throw Error(function(e) {
					return `\`createHook()\` was called with this run's start token and ${e.map((e) => `\`${e}\``).join(`, `)}, but the start Hook was already created by \`start()\`, so they cannot apply. Set \`metadata\` and \`minRetention\` on \`start(workflow, args, { hook })\` instead; \`isWebhook\` and \`experimental_force\` are not available for a start Hook.`;
				}(e));
			}
			let i = eh(t, `createHook()`), a = _m(t);
			if (t.isWebhook === !0 && i !== void 0) throw Error(`Webhook hooks do not support \`${a}\`. Use a non-webhook \`createHook()\` with \`resumeHook()\`.`);
			if (i !== void 0 && e.worldCapabilities?.hookRetention?.active !== !0) throw new B(`The configured World does not support \`${a}\` for Hooks.`);
			if (t.experimental_force === !0) {
				if (t.token === void 0 || t.token === null) throw Error("`createHook()` was called with `experimental_force: true` but no `token`. Force-claiming only applies to an explicit token another run may hold.");
				if (t.isWebhook === !0) throw Error("Webhook hooks do not support `experimental_force`. Use a non-webhook `createHook()` with an explicit token.");
				if (e.worldCapabilities?.hookForceClaim !== !0) throw new B("The configured World does not support `experimental_force` for Hooks.");
			}
			let o = t.isSystem === !0;
			if (!o) {
				let t = Y(e);
				if (t) throw t;
			}
			let c;
			r$1 ? (e.generateUlid(), c = n$4.hookId, n$4.bound = !0, e.eventsConsumer.startHookOpened()) : c = e4(e.generateUlid, n$4);
			let l = t.token ?? e.generateNanoid(), u = r$1 ? n$4.tokenRetentionUntil : i === void 0 ? void 0 : r(i), d = t.isWebhook ?? !1, f = t.isSystem === !0 && !d;
			e.invocationsQueue.set(c, r$1 ? {
				type: `hook`,
				correlationId: c,
				token: l,
				tokenRetentionUntil: u,
				isWebhook: !1,
				hasCreatedEvent: !0,
				startHook: !0
			} : {
				type: `hook`,
				correlationId: c,
				token: l,
				tokenRetentionUntil: u,
				...t.experimental_force === !0 && { force: !0 },
				metadata: t.metadata,
				isWebhook: d,
				...f && { isSystem: !0 }
			});
			let p = [], m;
			e.hookPayloadAwaiters?.set(c, () => m !== void 0);
			let h, g = [], _ = !1, F = r$1, y = !1, b = !1, x = null, S$1 = null, C$1 = Promise.resolve(), w$1, T = null, D = Promise.resolve();
			function O(t, n) {
				let r = e.eventsConsumer.eventIndex, i = g$1(e, r, `hook`, { deliveredAt: t }), a = h$1(e, r, `hook`);
				D = e.promiseQueue.then(() => a).then(() => {
					i.markDelivered(), n();
				});
			}
			function k(t) {
				let n = D;
				e.promiseQueue = e.promiseQueue.then(() => {
					n.then(t);
				});
			}
			let ee = /* @__PURE__ */ new Set();
			gm.debug(`Hook consumer setup`, {
				correlationId: c,
				token: l
			}), e.eventsConsumer.subscribe((n$3) => {
				if (!n$3) return _ = !0, (m !== void 0 && p.length === 0 || g.length > 0 && !F && !b) && S(e), Y$1.NotConsumed;
				if (n$3.correlationId !== c) return Y$1.NotConsumed;
				let r = `eventData` in n$3 && n$3.eventData && `token` in n$3.eventData ? n$3.eventData.token : void 0;
				if (typeof r == `string` && r !== l) return e.promiseQueue = e.promiseQueue.then(() => {
					e.onWorkflowError(new oe(`Replay divergence: hook event ${n$3.eventType} for ${c} belongs to token "${r}", but the current hook consumer expects "${l}"`, { eventId: n$3.eventId }));
				}), Y$1.Finished;
				if (n$3.eventType === `hook_created`) {
					let t = e.invocationsQueue.get(c);
					t && t.type === `hook` && (t.hasCreatedEvent = !0, t.tokenRetentionUntil = n$3.eventData.tokenRetentionUntil), F = !0;
					let r = g.slice();
					return g.length = 0, O(+n$3.createdAt, () => {
						for (let e of r) e.resolve(null);
					}), Y$1.Consumed;
				}
				if (n$3.eventType === `hook_conflict`) {
					e.invocationsQueue.delete(c), e.hookPayloadAwaiters?.delete(c);
					let r = t.experimental_force === !0 && n$3.eventData.forceRefusedReason === void 0, i = r ? new B(`createHook({ experimental_force: true }) for token "${n$3.eventData.token}" was answered with a hook_conflict: the configured World does not support force-claiming hook tokens${n$3.eventData.conflictingRunId ? ` (run "${n$3.eventData.conflictingRunId}" holds it)` : ``}.`) : new C(n$3.eventData.token, n$3.eventData.conflictingRunId);
					b = !0, x = i, T = r ? null : function(e, t) {
						if (typeof t != `string`) return null;
						let n = lc$1("class//workflow//Run", e.globalThis), r = n?.[oc$1];
						return typeof r == `function` ? r.call(n, { runId: t }) : null;
					}(e, n$3.eventData.conflictingRunId);
					let a = m;
					m = void 0;
					let o = g.slice();
					return g.length = 0, O(+n$3.createdAt, () => {
						a?.reject(i);
						for (let e of o) T ? e.resolve(T) : e.reject(i);
					}), Y$1.Consumed;
				}
				if (n$3.eventType === `hook_received`) {
					let t = n$3.resumeId;
					if (typeof t == `string`) {
						if (ee.has(t)) return Y$1.Consumed;
						ee.add(t);
					}
					let r = e.eventsConsumer.eventIndex, i = m !== void 0, a = g$1(e, r, `hook`, {
						armed: i,
						deliveredAt: +n$3.createdAt
					});
					if (i) {
						let t = h$1(e, r, `hook`), i = m;
						if (m = void 0, i) {
							h = i, e.pendingDeliveries++;
							let r;
							e.promiseQueue = e.promiseQueue.then(async () => {
								try {
									let t = await e.replayPayloadCache.prepareEventPayload(sd(n$3), `payload`, n$3.eventData.payload), i = await r_(n$3.eventData.payload, e.runId, e.encryptionKey, e.globalThis, {}, t);
									pv(e.globalThis, p0(n$3), i), r = {
										ok: !0,
										value: i
									};
								} catch (e) {
									r = {
										ok: !1,
										error: e
									};
								} finally {
									e.pendingDeliveries--;
								}
								t.then(() => {
									a.markDelivered(), h === i && (h = void 0), r.ok ? i.resolve(r.value) : i.reject(r.error);
								});
							});
						}
					} else {
						let t, i = n();
						e.pendingDeliveries++, e.promiseQueue = e.promiseQueue.then(async () => {
							try {
								let r = await e.replayPayloadCache.prepareEventPayload(sd(n$3), `payload`, n$3.eventData.payload), i = await r_(n$3.eventData.payload, e.runId, e.encryptionKey, e.globalThis, {}, r);
								pv(e.globalThis, p0(n$3), i), t = {
									ok: !0,
									value: i
								};
							} catch (e) {
								t = {
									ok: !1,
									error: e
								};
							} finally {
								e.pendingDeliveries--, i.resolve();
							}
						}), p.push({ claim: () => (a.arm(), i.promise.then(() => h$1(e, r, `hook`)).then(() => {
							if (a.markDelivered(), t && !t.ok) throw t.error;
							return t.value;
						})) });
					}
					return Y$1.Consumed;
				}
				if (n$3.eventType === `hook_disposed`) {
					e.invocationsQueue.delete(c), e.hookPayloadAwaiters?.delete(c), y = !0;
					let t = n$3.eventData?.forceClaimedBy;
					if (t) {
						let n = new w(l, t.runId, t.hookId);
						S$1 = n;
						let r = m;
						m = void 0;
						let i = g.slice();
						g.length = 0;
						let a = e.eventsConsumer.eventIndex, o = g$1(e, a, `hook`, {
							armed: r !== void 0 || i.length > 0,
							deliveredAt: null
						});
						w$1 = o;
						let s = h$1(e, a, `hook`);
						C$1 = e.promiseQueue.then(() => s).then(() => {
							o.markDelivered(), r?.reject(n);
							for (let e of i) e.resolve(null);
						}), gm.debug(`Hook force-claimed by another run`, {
							correlationId: c,
							token: l,
							claimedByRunId: t.runId
						});
					}
					return Y$1.Finished;
				}
				return e.promiseQueue = e.promiseQueue.then(() => {
					e.onWorkflowError(new oe(`Replay divergence: Unexpected event type for hook ${c} (token: ${l}) "${n$3.eventType}"`, { eventId: n$3.eventId }));
				}), Y$1.Finished;
			});
			let A = !1;
			function j() {
				if (A || (A = !0, e.hookPayloadAwaiters?.delete(c), y)) return;
				let t = e.invocationsQueue.get(c);
				t && t.type === `hook` && (t.disposed = !0), m && (m = void 0, S(e)), gm.debug(`Hook disposed`, {
					correlationId: c,
					token: l
				});
			}
			let M = {
				token: l,
				getConflict() {
					return function() {
						let t = n();
						if (F) return k(() => {
							t.resolve(null);
						}), t.promise;
						if (b) return k(() => {
							T ? t.resolve(T) : t.reject(x);
						}), t.promise;
						let n$5 = e.invocationsQueue.get(c);
						return n$5 && n$5.type === `hook` && (n$5.hasConflictAwaiter = !0), _ && S(e), g.push(t), t.promise;
					}();
				},
				then(t, n$6) {
					if (!o) {
						let r = Y(e);
						if (r) return Promise.reject(r).then(t, n$6);
					}
					return function() {
						if (b && x) {
							let e = n();
							return k(() => {
								e.reject(x);
							}), e.promise;
						}
						if (h) return gm.debug(`Hook await joined an in-flight payload`, {
							correlationId: c,
							token: l
						}), h.promise;
						if (p.length > 0) {
							let e = p.shift();
							if (e) return e.claim();
						}
						if (S$1) {
							let t = S$1;
							w$1?.arm();
							let n$7 = C$1, r = n();
							return e.promiseQueue = e.promiseQueue.then(() => {
								n$7.then(() => r.reject(t));
							}), r.promise;
						}
						return _ && S(e), m ? gm.debug(`Hook await joined the pending awaiter`, {
							correlationId: c,
							token: l
						}) : m = n(), m.promise;
					}().then(t, n$6);
				},
				async *[Symbol.asyncIterator]() {
					for (; !A;) yield await this;
				},
				dispose: j,
				[Symbol.dispose]: j,
				[ac]: () => {
					m = void 0;
				}
			}, ne = e.globalThis.Symbol.dispose;
			return ne && ne !== Symbol.dispose && (M[ne] = j), M;
		};
	}(N), sn$1 = function(e) {
		return async function(t) {
			let n$8 = Y(e);
			if (n$8) throw n$8;
			let { promise: r$3, resolve: i } = n(), a = `wait_${e.generateUlid()}`, o = r(t), s = {
				type: `wait`,
				correlationId: a,
				resumeAt: o
			};
			return e.invocationsQueue.set(a, s), e.eventsConsumer.subscribe((t) => {
				if (!t) return S(e), Y$1.NotConsumed;
				if (t.correlationId !== a) return Y$1.NotConsumed;
				if (t.eventType === `wait_created`) {
					let n = e.invocationsQueue.get(a);
					return n && n.type === `wait` && (n.hasCreatedEvent = !0, n.resumeAt = t.eventData.resumeAt), Y$1.Consumed;
				}
				if (t.eventType === `wait_completed`) {
					let n = t.eventData?.resumeAt;
					if (n !== void 0) {
						let r = e.invocationsQueue.get(a), i = r && r.type === `wait` ? r.resumeAt : o, s = new Date(n), c = s.getTime(), l = i.getTime(), u = Number.isFinite(c) ? s.toISOString() : String(n);
						if (c !== l) return e.promiseQueue = e.promiseQueue.then(() => {
							e.onWorkflowError(new oe(`Replay divergence: wait_completed event for ${a} has resumeAt "${u}", but the current wait consumer expects "${i.toISOString()}"`, { eventId: t.eventId }));
						}), Y$1.Finished;
					}
					e.invocationsQueue.delete(a);
					let r = e.eventsConsumer.eventIndex, s = g$1(e, r, `wait`, { deliveredAt: +t.createdAt }), c = h$1(e, r, `wait`);
					return e.promiseQueue.then(() => c).then(() => {
						s.markDelivered(), i();
					}), Y$1.Finished;
				}
				return e.promiseQueue = e.promiseQueue.then(() => {
					e.onWorkflowError(new oe(`Replay divergence: Unexpected event type for wait ${a} "${t.eventType}"`, { eventId: t.eventId }));
				}), Y$1.Finished;
			}), r$3;
		};
	}(N), cn = function(e, t) {
		return async function(n$9) {
			if ((t ?? 0) < 9) throw Error(sn(t));
			let r = Z$1(n$9, e.globalThis.Date.now()), i = Y(e);
			if (i) throw i;
			let { promise: a, resolve: o, reject: s } = n(), c = `rate_${e.generateUlid()}`, l = {
				type: `rate`,
				correlationId: c,
				...r
			};
			e.invocationsQueue.set(c, l);
			let u = (t, n) => (e.promiseQueue = e.promiseQueue.then(() => {
				e.onWorkflowError(new oe(`Replay divergence: ${n}`, { eventId: t.eventId }));
			}), Y$1.Finished);
			return e.eventsConsumer.subscribe((t) => {
				if (!t) return S(e), Y$1.NotConsumed;
				if (t.correlationId !== c) return Y$1.NotConsumed;
				if ((t.eventType === `rate_created` || t.eventType === `rate_acquired` || t.eventType === `rate_failed`) && t.eventData?.key !== void 0 && t.eventData.key !== r.key) return u(t, `${t.eventType} for ${c} is for rate limit key ${JSON.stringify(t.eventData.key)}, but the current call is for ${JSON.stringify(r.key)}`);
				if (t.eventType === `rate_created`) return l.hasCreatedEvent = !0, Y$1.Consumed;
				if (t.eventType !== `rate_acquired` && t.eventType !== `rate_failed`) return u(t, `Unexpected event type for rate limit call ${c} "${t.eventType}"`);
				e.invocationsQueue.delete(c);
				let n = t.eventType === `rate_acquired` ? () => o() : () => s(new T(r.key, t.eventData.acquireAt === void 0 ? void 0 : new Date(t.eventData.acquireAt))), i = e.eventsConsumer.eventIndex, a = g$1(e, i, `step`, { deliveredAt: +t.createdAt }), d = h$1(e, i, `step`);
				return e.promiseQueue.then(() => d).then(() => {
					a.markDelivered(), n();
				}), Y$1.Finished;
			}), a;
		};
	}(N, t.specVersion), er = function(e, t) {
		let n$10 = (t, n) => {
			let r = e.eventsConsumer.eventIndex, i = g$1(e, r, `step`, { deliveredAt: +t.createdAt }), a = h$1(e, r, `step`);
			e.promiseQueue.then(() => a).then(() => {
				i.markDelivered(), n();
			});
		}, r = (t, n) => (e.promiseQueue = e.promiseQueue.then(() => {
			e.onWorkflowError(new oe(`Replay divergence: ${n}`, { eventId: t.eventId }));
		}), Y$1.Finished), i = (t, i, a, o) => {
			let { promise: s, resolve: c } = n(), l = {
				type: `lock_release`,
				correlationId: t,
				key: i,
				fencingToken: a,
				...o !== null && { acquiredSlot: o }
			};
			return e.invocationsQueue.set(t, l), e.eventsConsumer.subscribe((i) => {
				if (!i) return S(e), Y$1.NotConsumed;
				if (i.correlationId !== t) return Y$1.NotConsumed;
				if (i.eventType !== `lock_released`) return r(i, `Unexpected event type for the release of lock ${t} "${i.eventType}"`);
				if (i.eventData.fencingToken !== a) return r(i, `lock_released for ${t} gives back token ${i.eventData.fencingToken}, but the call holds ${a}`);
				e.invocationsQueue.delete(t);
				let o = {
					released: i.eventData.released ?? !0,
					leaseExpired: i.eventData.leaseExpired ?? !1
				};
				return n$10(i, () => c(o)), Y$1.Finished;
			}), s;
		}, a = (t, n, r) => {
			let a, o = () => (e.heldLockLeases?.delete(t), a ??= i(t, n.key, r.fencingToken, r.acquiredSlot));
			Object.defineProperty(o, Symbol.for("@workflow/core//LockSlot"), { value: !0 });
			let s = {
				key: n.key,
				concurrency: n.concurrency,
				fencingToken: r.fencingToken,
				leaseExpiresAt: r.leaseExpiresAt,
				release: o
			}, c = async () => {
				await o();
			}, l = e.globalThis.Symbol;
			return l.asyncDispose !== void 0 && Object.defineProperty(s, l.asyncDispose, { value: c }), Object.defineProperty(s, Symbol.for(`Symbol.asyncDispose`), { value: c }), s;
		};
		return async function(i, o) {
			if ((t ?? 0) < 9) throw Error(on(t));
			let s = an(i, o), c = Y(e);
			if (c) throw c;
			let { promise: l, resolve: u, reject: d } = n(), f = `lock_${e.generateUlid()}`, p = {
				type: `lock`,
				correlationId: f,
				...s
			};
			return e.invocationsQueue.set(f, p), e.eventsConsumer.subscribe((t) => {
				if (!t) return S(e), Y$1.NotConsumed;
				if (t.correlationId !== f) return Y$1.NotConsumed;
				if ((t.eventType === `lock_created` || t.eventType === `lock_acquired` || t.eventType === `lock_failed`) && t.eventData?.key !== void 0 && t.eventData.key !== s.key) return r(t, `${t.eventType} for ${f} is for lock key ${JSON.stringify(t.eventData.key)}, but the current call is for ${JSON.stringify(s.key)}`);
				if (t.eventType === `lock_created`) return p.hasCreatedEvent = !0, Y$1.Consumed;
				if (t.eventType === `lock_acquired`) {
					let { fencingToken: i, leaseExpiresAt: o } = t.eventData;
					if (i === void 0 || o === void 0) return r(t, `lock_acquired for ${f} carries no fencing token or lease`);
					e.invocationsQueue.delete(f);
					let c = a(f, s, {
						fencingToken: i,
						leaseExpiresAt: new e.globalThis.Date(+new Date(o)),
						acquiredSlot: X$1(t.eventId)
					});
					return n$10(t, () => {
						var t;
						(t = e, t.heldLockLeases ??= /* @__PURE__ */ new Map(), t.heldLockLeases).set(f, {
							key: s.key,
							fencingToken: i,
							leaseExpiresAtMs: +new Date(o)
						}), u(c);
					}), Y$1.Finished;
				}
				if (t.eventType === `lock_failed`) {
					e.invocationsQueue.delete(f);
					let { eventData: r } = t;
					return n$10(t, () => d(function(e, t) {
						switch (t.reason) {
							case `waitlist_full`: return new E(e.key);
							case `concurrency_too_high`: return new O(e.key, e.concurrency, t.maxConcurrency);
							default: return new k(e.key, t.reason);
						}
					}(s, r))), Y$1.Finished;
				}
				return r(t, `Unexpected event type for lock call ${f} "${t.eventType}"`);
			}), l;
		};
	}(N, t.specVersion), ei = function(e) {
		return async function(t, n$11 = {}) {
			let { promise: r, resolve: i } = n(), a = `attr_${e.generateUlid()}`;
			try {
				ue({
					changes: t,
					writer: { type: `workflow` },
					...n$11.allowReservedAttributes === !0 ? { allowReservedAttributes: !0 } : {}
				});
			} catch (t) {
				if (!(t instanceof y)) throw t;
				if (!e.eventsConsumer.events.some((e) => e.eventType === `attr_set` && e.correlationId === a)) throw new B(t.message);
			}
			let o = {
				type: `attribute`,
				correlationId: a,
				changes: t,
				...n$11.allowReservedAttributes === !0 ? { allowReservedAttributes: !0 } : {}
			};
			return e.invocationsQueue.set(a, o), e.eventsConsumer.subscribe((r) => {
				if (!r) return S(e), Y$1.NotConsumed;
				if (r.correlationId !== a) return Y$1.NotConsumed;
				if (r.eventType !== `attr_set` || r.eventData.writer.type !== `workflow` || JSON.stringify(r.eventData.changes) !== JSON.stringify(t) || r.eventData.allowReservedAttributes === !0 != (n$11.allowReservedAttributes === !0)) return e.promiseQueue = e.promiseQueue.then(() => {
					e.onWorkflowError(new oe(`Replay divergence: Unexpected attribute event for ${a}`, { eventId: r.eventId }));
				}), Y$1.Finished;
				e.invocationsQueue.delete(a);
				let o = e.eventsConsumer.eventIndex, s = g$1(e, o, `attribute`, { deliveredAt: null }), c = h$1(e, o, `attribute`);
				return e.promiseQueue.then(() => c).then(() => {
					s.markDelivered(), i();
				}), Y$1.Finished;
			}), r;
		};
	}(N);
	x[na] = W, x[ra] = ei, x[ia] = en, x[aa] = sn$1, x[oa] = cn, x[sa] = er, x[ca] = (e) => du(t.runId, e);
	let ti = {
		workflowName: t.workflowName,
		workflowRunId: t.runId,
		workflowStartedAt: new x.Date(+m$1),
		url: y$2,
		features: { encryption: !!r$2 }
	};
	x[h] = ti, x[I] = M, x.fetch = () => {
		throw new x.Error(`Global "fetch" is unavailable in workflow functions. Use the "fetch" step function from "workflow" to make HTTP requests.

Learn more: https://workflow-sdk.dev/err/${m.FETCH_IN_WORKFLOW_FUNCTION}`);
	};
	let H = `Timeout functions like "setTimeout" and "setInterval" are not supported in workflow functions. Use the "sleep" function from "workflow" for time-based delays.`;
	x.setTimeout = () => {
		throw new b(H, { slug: m.TIMEOUT_FUNCTIONS_IN_WORKFLOW });
	}, x.setInterval = () => {
		throw new b(H, { slug: m.TIMEOUT_FUNCTIONS_IN_WORKFLOW });
	}, x.clearTimeout = () => {
		throw new b(H, { slug: m.TIMEOUT_FUNCTIONS_IN_WORKFLOW });
	}, x.clearInterval = () => {
		throw new b(H, { slug: m.TIMEOUT_FUNCTIONS_IN_WORKFLOW });
	}, x.setImmediate = () => {
		throw new b(H, { slug: m.TIMEOUT_FUNCTIONS_IN_WORKFLOW });
	}, x.clearImmediate = () => {
		throw new b(H, { slug: m.TIMEOUT_FUNCTIONS_IN_WORKFLOW });
	};
	let ni = ld();
	ef(x, ni), x.AbortController = nf(N, ni), x.AbortSignal = af(x.TypeError, ni);
	class ri {
		cache;
		credentials;
		destination;
		headers;
		integrity;
		method;
		mode;
		redirect;
		referrer;
		referrerPolicy;
		url;
		keepalive;
		signal;
		duplex;
		body;
		constructor(e, t) {
			if (typeof e == `string` || e instanceof x.URL) {
				let t = String(e);
				try {
					new x.URL(t), this.url = t;
				} catch (e) {
					throw TypeError(`Failed to parse URL from ${t}`, { cause: e });
				}
			} else {
				if (this.url = e.url, !t) {
					this.method = e.method, this.headers = new x.Headers(e.headers), this.body = e.body, this.mode = e.mode, this.credentials = e.credentials, this.cache = e.cache, this.redirect = e.redirect, this.referrer = e.referrer, this.referrerPolicy = e.referrerPolicy, this.integrity = e.integrity, this.keepalive = e.keepalive, this.signal = e.signal, this.duplex = e.duplex, this.destination = e.destination;
					return;
				}
				this.method = e.method, this.headers = new x.Headers(e.headers), this.body = e.body, this.mode = e.mode, this.credentials = e.credentials, this.cache = e.cache, this.redirect = e.redirect, this.referrer = e.referrer, this.referrerPolicy = e.referrerPolicy, this.integrity = e.integrity, this.keepalive = e.keepalive, this.signal = e.signal, this.duplex = e.duplex, this.destination = e.destination;
			}
			t?.method ? this.method = t.method.toUpperCase() : typeof this.method != `string` && (this.method = `GET`), t?.headers ? this.headers = new x.Headers(t.headers) : (typeof e == `string` || e instanceof x.URL) && (this.headers = new x.Headers()), t?.mode === void 0 ? typeof this.mode != `string` && (this.mode = `cors`) : this.mode = t.mode, t?.credentials === void 0 ? typeof this.credentials != `string` && (this.credentials = `same-origin`) : this.credentials = t.credentials, t?.cache === void 0 ? typeof this.cache != `string` && (this.cache = `default`) : this.cache = t.cache, t?.redirect === void 0 ? typeof this.redirect != `string` && (this.redirect = `follow`) : this.redirect = t.redirect, t?.referrer === void 0 ? typeof this.referrer != `string` && (this.referrer = `about:client`) : this.referrer = t.referrer, t?.referrerPolicy === void 0 ? typeof this.referrerPolicy != `string` && (this.referrerPolicy = ``) : this.referrerPolicy = t.referrerPolicy, t?.integrity === void 0 ? typeof this.integrity != `string` && (this.integrity = ``) : this.integrity = t.integrity, t?.keepalive === void 0 ? typeof this.keepalive != `boolean` && (this.keepalive = !1) : this.keepalive = t.keepalive, t?.signal === void 0 ? this.signal ||= { aborted: !1 } : this.signal = t.signal, this.duplex ||= `half`, this.destination ||= `document`;
			let n = t?.body;
			if (n != null && (this.method === `GET` || this.method === `HEAD`)) throw TypeError(`Request with GET/HEAD method cannot have body.`);
			this.body = n == null ? null : Object.create(x.ReadableStream.prototype, { [to]: {
				value: n,
				writable: !1
			} });
		}
		clone() {
			a$1();
		}
		get bodyUsed() {
			return !1;
		}
		blob;
		formData;
		async bytes() {
			return new Uint8Array(await this.arrayBuffer());
		}
	}
	x.Request = ri, Object.defineProperties(ri.prototype, {
		arrayBuffer: {
			value: W(`__builtin_response_array_buffer`),
			writable: !0,
			configurable: !0
		},
		json: {
			value: W(`__builtin_response_json`),
			writable: !0,
			configurable: !0
		},
		text: {
			value: W(`__builtin_response_text`),
			writable: !0,
			configurable: !0
		}
	});
	class U {
		type;
		url;
		status;
		statusText;
		body;
		headers;
		redirected;
		constructor(e, t) {
			if (this.status = t?.status ?? 200, this.statusText = t?.statusText ?? ``, this.headers = new x.Headers(t?.headers), this.type = `default`, this.url = ``, this.redirected = !1, e != null && (this.status === 204 || this.status === 205 || this.status === 304)) throw TypeError(`Response constructor: Invalid response status code ${this.status}`);
			this.body = e == null ? null : Object.create(x.ReadableStream.prototype, { [to]: {
				value: e,
				writable: !1
			} });
		}
		clone;
		blob;
		formData;
		get ok() {
			return this.status >= 200 && this.status < 300;
		}
		get bodyUsed() {
			return !1;
		}
		async bytes() {
			return new Uint8Array(await this.arrayBuffer());
		}
		static json(e, t) {
			let n = JSON.stringify(e), r = new x.Headers(t?.headers);
			return r.has(`content-type`) || r.set(`content-type`, `application/json`), new U(n, {
				...t,
				headers: r
			});
		}
		static error() {
			a$1();
		}
		static redirect(e, t = 302) {
			if (![
				301,
				302,
				303,
				307,
				308
			].includes(t)) throw RangeError(`Invalid redirect status code: ${t}. Must be one of: 301, 302, 303, 307, 308`);
			let n = new x.Headers();
			n.set(`Location`, String(e));
			let r = Object.create(U.prototype);
			return r.status = t, r.statusText = ``, r.headers = n, r.body = null, r.type = `default`, r.url = ``, r.redirected = !1, r;
		}
	}
	x.Response = U, Object.defineProperties(U.prototype, {
		arrayBuffer: {
			value: W(`__builtin_response_array_buffer`),
			writable: !0,
			configurable: !0
		},
		json: {
			value: W(`__builtin_response_json`),
			writable: !0,
			configurable: !0
		},
		text: {
			value: W(`__builtin_response_text`),
			writable: !0,
			configurable: !0
		}
	});
	class ra$1 {
		constructor() {
			a$1();
		}
		get locked() {
			return !1;
		}
		cancel() {
			a$1();
		}
		getReader() {
			a$1();
		}
		pipeThrough() {
			a$1();
		}
		pipeTo() {
			a$1();
		}
		tee() {
			a$1();
		}
		values() {
			a$1();
		}
		static from() {
			a$1();
		}
		[Symbol.asyncIterator]() {
			a$1();
		}
	}
	x.ReadableStream = ra$1;
	class ia$1 {
		constructor() {
			a$1();
		}
		get locked() {
			return !1;
		}
		abort() {
			a$1();
		}
		close() {
			a$1();
		}
		getWriter() {
			a$1();
		}
	}
	x.WritableStream = ia$1;
	class aa$1 {
		readable;
		writable;
		constructor() {
			a$1();
		}
	}
	x.TransformStream = aa$1, x.console = globalThis.console;
	let oa$1 = Symbol.for(`@vercel/request-context`);
	x[oa$1] = globalThis[oa$1], d();
	let { bundleScript: ca$1, workflowLookupScript: la } = a ?? await cc(e, t.workflowName), to$1 = await em(`workflow.bundle.evaluate`, async () => {
		try {
			ca$1.runInContext(b$3);
		} catch (e) {
			throw tn(e), e;
		}
		return la.runInContext(b$3);
	});
	if (typeof to$1 != `function`) throw new de(t.workflowName);
	let io = [];
	N.promiseQueue = N.promiseQueue.then(async () => {
		io = await em(`workflow.input.hydrate`, async () => {
			let e = await i$2.prepareWorkflowInput(t), n = await ng(t.input, t.runId, r$2, x, {}, e);
			return pv(x, p0(`run-input`), n), n;
		});
	}), await N.promiseQueue;
	let oo = async (e) => {
		throw i.is(e) || oe.is(e) ? T$1.type === `running` && (T$1 = { type: `replay` }) : (T$1 = { type: `completed` }, tn(e), await oc(t.runId, N.invocationsQueue, x, t, `failed`, o)), e;
	}, G = async (e, n) => {
		let i;
		try {
			i = await Promise.race([e, n.promise]);
		} catch (e) {
			return T$1.type === `suspended` && e === T$1.suspension ? {
				type: `suspended`,
				suspension: T$1.suspension,
				session: ds,
				parked: v.parkedSummary
			} : oo(e);
		}
		T$1 = { type: `completed` };
		let a = v.strandedEvent;
		if (a) return oo(new oe(`Replay finished without consuming event: eventType=${a.eventType}, correlationId=${a.correlationId}, eventId=${a.eventId}. ${ss(a, N.invocationsQueue, v)}`, { eventId: a.eventId }));
		try {
			let e = await rg(i, t.runId, r$2, x, !1, (t.specVersion ?? 0) >= 5);
			return await oc(t.runId, N.invocationsQueue, x, t, `completed`, o), {
				type: `completed`,
				output: e,
				resultType: typeof i
			};
		} catch (e) {
			return oo(e);
		}
	}, q = await rm(), co = await tm(`workflow.replay.execute`), lo = q.run(async () => to$1(...io)), es = /* @__PURE__ */ new WeakMap(), ns = !1, os = /* @__PURE__ */ new Set(), X = (e) => es.get(e) ?? e.eventId, us = (e, t) => {
		if (t) for (let e of v.events) {
			if (es.has(e)) continue;
			let n = t.aliases.get(e.eventId);
			n !== void 0 && es.set(e, n);
		}
		let n = /* @__PURE__ */ new Map();
		for (let [t, r] of e.entries()) n.set(r.eventId, t);
		let r = /* @__PURE__ */ new Set(), i = -1;
		for (let e of v.events) {
			let t = X(e), a = n.get(t);
			if (a === void 0 || r.has(t)) return;
			if (r.add(t), !os.has(t)) {
				if (a < i) return;
				i = a;
			}
		}
		let a = [];
		for (let [n, o] of e.entries()) if (!r.has(o.eventId)) {
			if (n < i) {
				if (!t?.admitBelow(o)) return;
				os.add(o.eventId);
			}
			a.push(o);
		}
		return a.length > 0 ? a : void 0;
	}, ds = {
		workflowRun: t,
		argumentCount: io.length,
		async resume(e, n$12) {
			switch (T$1.type) {
				case `suspended`: {
					if (n$12 || ns) {
						ns = !0;
						let t = us(e, n$12);
						if (!t) return T$1 = { type: `replay` }, { type: `replay` };
						let r = n();
						return T$1 = {
							type: `running`,
							interruption: r
						}, N.suspensionGeneration++, q.refresh(), v.append(t), G(lo, r);
					}
					let t = v.events;
					if (!(e.length > t.length && t.every((t, n) => t.eventId === e[n].eventId))) return T$1 = { type: `replay` }, { type: `replay` };
					let r = n();
					return T$1 = {
						type: `running`,
						interruption: r
					}, N.suspensionGeneration++, q.refresh(), v.append(e.slice(t.length)), G(lo, r);
				}
				case `replay`: return { type: `replay` };
				case `completed`:
				case `running`: throw new b(`Cannot resume ${T$1.type} workflow "${t.runId}"`);
			}
		}
	}, Z = G(lo, w$2);
	return Z.then(co.end, co.fail), {
		session: ds,
		execution: Z
	};
}
var $ = /* @__PURE__ */ f(t$1(), 1);
async function il(e) {
	let { world: t, message: n, metadata: r, run: i, singleOrchestrator: a } = e;
	if (n.runInput || typeof i.specVersion != `number`) return !1;
	let o = i.specVersion;
	return o >= 9 !== a && (hm.warn(`Delivery reached the orchestrator of another spec version than its run's; handing it on`, {
		workflowRunId: i.runId,
		runSpecVersion: o,
		messageRunSpecVersion: n.runSpecVersion
	}), await eo(t, r.queueName, {
		...n,
		runSpecVersion: o
	}, {
		deploymentId: i.deploymentId,
		specVersion: o
	}), !0);
}
function al({ suspension: e, serializationBlockerCount: t, hookContinuation: n = !1, invocationContinuation: r = !1 }) {
	return k$1() ? t > 0 ? {
		retain: !1,
		reason: `serialization_executed_workflow_code`
	} : n ? { retain: !0 } : !r && e.stepCount === 0 && e.attributeCount === 0 ? {
		retain: !1,
		reason: `no_replay_driver`
	} : { retain: !0 } : {
		retain: !1,
		reason: `disabled`
	};
}
function ol(e, t) {
	return {
		serializationBlockerCount: t,
		serializationBlockers: e.map(({ source: e, correlationId: t, kind: n, detail: r }) => ({
			source: e,
			correlationId: t,
			kind: n,
			detail: r && r.length > 160 ? `${r.slice(0, 160)}…` : r
		})),
		serializationBlockersTruncated: t > e.length
	};
}
function sl(e) {
	let t = D$1();
	return t === void 0 ? e : e === void 0 ? t : Math.min(e, t);
}
function cl(e, t) {
	let n = function(e, t) {
		return e.find((e) => e.runId === t && (e.eventType === `run_completed` || e.eventType === `run_failed` || e.eventType === `run_cancelled`));
	}(e, t);
	return n ? (hm.debug(`Run reached terminal event, exiting`, {
		workflowRunId: t,
		eventType: n.eventType,
		eventId: n.eventId
	}), !0) : !1;
}
async function ll(e, t) {
	let n = process.env.WORKFLOW_V2_TIMEOUT_MS;
	if (n !== void 0 && n !== ``) {
		let e = Number(n);
		if (Number.isFinite(e) && e > 0) return e;
	}
	let r = await e.getRuntimeDeadline?.();
	if (r !== void 0) {
		let e = r.getTime();
		if (!Number.isNaN(e)) {
			let n = Math.floor(e - t);
			if (n >= (0, $.default)(`25m`)) return (0, $.default)(`10m`);
			if (n >= (0, $.default)(`10m`)) return (0, $.default)(`5m`);
		}
	}
	return (0, $.default)(`2m`);
}
function ul(e) {
	return ne.is(e) ? c.USER_ERROR : b.is(e) ? c.RUNTIME_ERROR : di(e) ? c.WORLD_CONTRACT_ERROR : null;
}
async function dl({ world: e, workflowRun: t, runId: n, workflowName: r, requestId: i, err: a, errorCode: o, logMessage: s, namespace: c$1 }) {
	hm.error(s, {
		workflowRunId: n,
		errorCode: o,
		error: a instanceof Error ? a.message : String(a)
	});
	let l, u, d;
	try {
		l = await oo(e, t ?? n)(), u = await t_(a, n, l, globalThis, (t?.specVersion ?? 0) >= 5);
		let r = await e.events.create(n, {
			eventType: `run_failed`,
			specVersion: z(t?.specVersion),
			eventData: {
				error: u,
				errorCode: o
			}
		}, {
			requestId: i,
			inBand: !1
		});
		d = r?.run, await pc(e, n, r?.lockHandoffs, c$1);
	} catch (e) {
		if (j.is(e) || P.is(e)) return;
		if (di(e)) {
			hm.error(`Fatal world contract error while recording workflow failure`, {
				workflowRunId: n,
				errorCode: c.WORLD_CONTRACT_ERROR,
				error: e instanceof Error ? e.message : String(e)
			});
			return;
		}
		throw e;
	}
	await g_(e, t ?? d ?? n, r, u, l, o);
}
async function eu(e, t, n, r, i) {
	let a = gm$1(t.executionContext);
	if (!a) return { code: e };
	let o = `Workflow run "${t.runId}" is a dynamic workflow run (source ${a.sourceHash.slice(0, 12)})`;
	if (!P$1()) throw new ne(`${o}, but dynamic workflows are not enabled for this project on the deployment that received it, so its stored code was not executed.`);
	let s = mm$1(a);
	if (t.workflowName !== s) throw new b(`${o}, but its workflow name ${JSON.stringify(t.workflowName)} does not match the dynamic id ${JSON.stringify(s)} its marker derives, so its stored code was not executed.`);
	let c = t.dynamicWorkflowCode;
	if (c === void 0 && (await i(), c = (await r.runs.get(t.runId, { resolveData: `all` })).dynamicWorkflowCode), c === void 0) throw new b(`${o}, but its stored workflow code is missing, so it cannot be replayed. This means the code was never persisted or its storage has expired.`);
	let l = await n(), u = t.executionContext?.features;
	try {
		return {
			code: await e_(c, l, { encryptionRequired: u?.encryption === !0 }),
			dynamicWorkflow: a
		};
	} catch (e) {
		throw new b(`${o}, but its stored workflow code could not be decoded, so it was not executed: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
	}
}
const tu = { outcome: `continue` };
function nu(e, t, n) {
	return {
		outcome: e,
		spanAttributes: {
			...hl(t),
			...gl(n),
			..._l(e === `rerouted`)
		}
	};
}
async function ru({ world: e, run: t, workflowName: n, requestId: r, retryCount: i = 0, reenqueue: a, isDeploymentUnavailableError: o, beforeStop: s, writeEvent: c$2, namespace: l }) {
	if (e.capabilities?.deploymentAffinity !== !0) return tu;
	let u = await e.getDeploymentId();
	if (t.deploymentId === u) return tu;
	await s?.();
	let d = I$1(), f = {
		workflowRunId: t.runId,
		pinnedDeploymentId: t.deploymentId,
		actualDeploymentId: u,
		retryCount: i,
		maxRetries: d
	}, p = async (i, a) => {
		let o = new et(t.runId, t.deploymentId, u, {
			recoveryAttempts: i,
			cause: a
		}), s;
		try {
			s = await t_(o, t.runId, void 0, void 0, (t.specVersion ?? 0) >= 5);
			let n = {
				eventType: `run_failed`,
				specVersion: z(t.specVersion),
				eventData: {
					error: s,
					errorCode: c.DEPLOYMENT_MISMATCH
				}
			};
			if (c$2) await c$2(n, { requestId: r });
			else {
				let i = await e.events.create(t.runId, n, {
					requestId: r,
					inBand: !1
				});
				await pc(e, t.runId, i?.lockHandoffs, l);
			}
		} catch (e) {
			if (!j.is(e) && !P.is(e)) throw e;
			return nu(`failed`, t.deploymentId, i);
		}
		return await g_(e, t, n, s, void 0, c.DEPLOYMENT_MISMATCH), nu(`failed`, t.deploymentId, i);
	};
	if (a && i < d) {
		let e = i + 1, n = Math.min(2 ** i, 8);
		try {
			return await a({
				deploymentId: t.deploymentId,
				specVersion: t.specVersion,
				deploymentMismatchRetryCount: e,
				delaySeconds: n
			}), hm.warn(`Workflow run received by a deployment it is not pinned to; re-routing to its own deployment`, {
				...f,
				attempt: e,
				delaySeconds: n
			}), nu(`rerouted`, t.deploymentId, e);
		} catch (t) {
			if (!o?.(t)) throw t;
			return hm.error(`Cannot re-route a misrouted workflow run to its own deployment; failing the run`, {
				...f,
				attempt: e,
				errorMessage: t instanceof Error ? t.message : String(t)
			}), p(0, t);
		}
	}
	return hm.error(i > 0 ? `Workflow run kept arriving at a deployment it is not pinned to after re-routing; failing the run` : `Workflow run received by a deployment it is not pinned to; failing the run`, f), p(i);
}
function iu(e) {
	return e?.startHook === void 0;
}
function au(e, t, n, r) {
	return t?.startHook === void 0 ? !1 : C.is(e) ? (r?.setAttributes({
		...su(`rejected`),
		...e.conflictingRunId ? ur(e.conflictingRunId) : {}
	}), hm.info(`Start Hook candidate refused: another run owns the token, skipping`, {
		workflowRunId: n,
		conflictingRunId: e.conflictingRunId
	}), !0) : g.is(e) && e.code === "START_HOOK_ADMISSION_REJECTED" ? (r?.setAttributes({
		...su(`failed`),
		...fr("START_HOOK_ADMISSION_REJECTED"),
		...e.reason ? dr(e.reason) : {}
	}), (e.reason === `disabled` ? hm.warn : hm.error)(`Start Hook candidate permanently rejected by the World, skipping`, {
		workflowRunId: n,
		...e.reason ? { reason: e.reason } : {},
		error: e.message
	}), !0) : !1;
}
function ou(e, t, n, r = `run_started`) {
	if (e?.startHook !== void 0) {
		if (t.startHook?.token !== e.startHook.token) throw n?.setAttributes({
			...su(`failed`, r),
			...fr(c.WORLD_CONTRACT_ERROR)
		}), new g(`Workflow run "${t.runId}" was started, but the World did not confirm reserving its start Hook token, so the start would not be idempotent. Its code was not run.`, { code: c.WORLD_CONTRACT_ERROR });
		n?.setAttributes(su(`accepted`, r));
	}
}
function su(e, t = `run_started`) {
	return {
		...sr(!0),
		...lr(e),
		...hr(t)
	};
}
async function cu(e) {
	let t = (await Promise.allSettled(e)).filter((e) => e.status === `rejected`).map((e) => e.reason);
	if (t.length !== 0) throw t.find((e) => it.is(e)) ?? t[0];
}
async function lu({ suspension: e, world: t, run: n, runId: r, requestId: i, allHookItems: a, hooksNeedingCreation: o, eventLog: s, forceClaimVictimWakes: c, createGuarded: u, hookCreateEvent: d, eventSpecVersion: f, beforeWrites: p, terminalDrain: m }) {
	let h = /* @__PURE__ */ new Map();
	for (let e of a) {
		if (e.hasCreatedEvent && !e.disposed) continue;
		let t = h.get(e.token);
		t ? t.push(e) : h.set(e.token, [e]);
	}
	let g = await t.getEncryptionKeyForRun?.(n), _ = g ? await dn(g) : void 0, F = (n.specVersion ?? 0) >= 5, y = {
		count: 0,
		sample: []
	};
	async function b(t, n) {
		let i = { executions: [] };
		try {
			return await ag$1(t, r, _, e.globalThis, !1, F, i);
		} finally {
			y.count += i.totalExecutions ?? i.executions.length, y.sample.push(...i.executions.slice(0, 5 - y.sample.length).map((e) => ({
				...n,
				...e
			})));
		}
	}
	async function x(e) {
		let t = {
			eventType: `hook_disposed`,
			specVersion: f,
			correlationId: e.correlationId,
			eventData: { token: e.token }
		};
		try {
			await u(t, { requestId: i });
		} catch (t) {
			if (j.is(t)) hm.info(`Hook already disposed, skipping duplicate disposal`, {
				workflowRunId: r,
				correlationId: e.correlationId,
				message: t.message
			});
			else if (P.is(t)) hm.info(`Workflow run already completed, skipping hook disposal`, {
				workflowRunId: r,
				correlationId: e.correlationId,
				message: t.message
			});
			else if (A.is(t)) hm.info(`Hook not found for disposal, continuing`, {
				workflowRunId: r,
				correlationId: e.correlationId,
				message: t.message
			});
			else throw t;
		}
	}
	let S = [], C = [], w = o.length === 1 && typeof s?.cursor == `string` ? s.cursor : void 0, T = async (e) => {
		let n = m ? e.reduce((e, t, n) => t.hasCreatedEvent ? e : n, -1) : -1;
		for (let [a, o] of e.entries()) {
			let e = !1;
			if (!o.hasCreatedEvent) {
				let n = o.metadata === void 0 ? void 0 : await b(o.metadata, {
					source: `hook_metadata`,
					correlationId: o.correlationId
				}), a = {
					eventType: `hook_created`,
					specVersion: f,
					correlationId: o.correlationId,
					eventData: {
						token: o.token,
						tokenRetentionUntil: o.tokenRetentionUntil,
						metadata: n,
						isWebhook: o.isWebhook ?? !1,
						...o.isSystem && { isSystem: !0 },
						...o.force && { force: !0 }
					}
				}, s = await dy({
					runId: r,
					hookEvent: a,
					queueItem: o,
					requestId: i,
					sinceCursor: w,
					createEvent: d?.(o) ?? u,
					world: t,
					forceClaimVictimWakes: c
				});
				s.hasHookConflict && S.push(o.correlationId), s.hasAwaitedHookCreation && C.push(o.correlationId), e = s.hasHookConflict;
			}
			o.disposed && !e && (!m || a < n || o.tokenRetentionUntil !== void 0) && await x(o);
		}
	}, E = async (e) => {
		try {
			let n = await b({
				aborted: !0,
				reason: e.abortReason
			}, {
				source: `hook_abort`,
				correlationId: e.correlationId
			});
			await u({
				eventType: `hook_received`,
				specVersion: f,
				correlationId: e.correlationId,
				eventData: {
					token: e.token,
					payload: n
				}
			});
			try {
				let i = td(e.token);
				ds$1(r, i, n), await t.streams.write(r, i, ec$1(n)), await t.streams.close(r, i);
			} catch {
				hm.debug(`Failed to write abort stream packet, hook event will provide fallback`, {
					workflowRunId: r,
					correlationId: e.correlationId
				});
			}
		} catch (t) {
			if (j.is(t) || P.is(t)) hm.info(`Workflow run already completed, skipping abort`, {
				workflowRunId: r,
				correlationId: e.correlationId,
				message: t.message
			});
			else throw t;
		}
	}, D = [...h.values()], O = a.filter((e) => e.abortRequested && !e.disposed), k;
	return {
		encryptionKey: _,
		compression: F,
		dehydrateInput: b,
		blockers: y,
		hookConflictCorrelationIds: S,
		awaitedHookCorrelationIds: C,
		hookOp: D.length > 0 || O.length > 0 ? (async () => {
			if (await p?.(), D.length > 0) {
				let e = { startMs: Date.now() };
				k = e, await cu(D.map(T)), e.endMs = Date.now();
			}
			O.length > 0 && await cu(O.map(E));
		})() : void 0,
		hookGroupsWindow: () => k
	};
}
function e(e) {
	return e.isSystem === !0 && !e.token.startsWith(`wkf_child_run_completion:`);
}
function t(t) {
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0;
	for (let c of t.items) c.type === `step` ? t.selfExecutedStepIds.has(c.correlationId) || s++ : c.type !== `hook` || c.disposed || (c.isSystem && o++, e(c) ? a++ : t.observedHookIds === void 0 ? i++ : t.observedHookIds.has(c.correlationId) ? n++ : r++);
	let c = n === 0 && i === 0 && a === 0 && s === 0 && !t.waitDue;
	return {
		observedHookCount: n,
		unobservedHookCount: r,
		unknownHookCount: i,
		abortSignalHookCount: a,
		systemHookCount: o,
		externalStepCount: s,
		waitDue: t.waitDue,
		inert: c || t.speculativeDecisions === !0,
		speculative: !c && t.speculativeDecisions === !0
	};
}
export { al, au, cc, cl, cu, dc, dl, e, eu, il, iu, lc, ll, lu, ol, ou, ru, sl, t, uc, ul };
