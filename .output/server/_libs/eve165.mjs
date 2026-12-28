import { b as b$1 } from "./eve162.mjs";
function t(e, t, n) {
	return n === 1 ? e : t;
}
function n() {
	let e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
function r$1(e) {
	let t = { get value() {
		let n = e();
		return Object.defineProperty(t, "value", { value: n }), n;
	} };
	return t;
}
var i$1 = class e extends Error {
	items;
	steps;
	globalThis;
	stepCount;
	hookCount;
	waitCount;
	rateCount;
	lockCount;
	attributeCount;
	hookDisposedCount;
	abortCount;
	observedHookIds;
	constructor(e, n) {
		let r = [...e.values()], i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = 0, d = 0;
		for (let e of r) e.type === `step` ? i++ : e.type === `hook` ? e.disposed ? u++ : e.abortRequested ? d++ : a++ : e.type === `wait` ? o++ : e.type === `rate` ? s++ : e.type === `lock` || e.type === `lock_release` ? c++ : e.type === `attribute` && l++;
		let f = [];
		i > 0 && f.push(`${i} ${t(`step`, `steps`, i)}`), a > 0 && f.push(`${a} ${t(`hook`, `hooks`, a)}`), o > 0 && f.push(`${o} ${t(`wait`, `waits`, o)}`), s > 0 && f.push(`${s} ${t(`rate limit call`, `rate limit calls`, s)}`), c > 0 && f.push(`${c} ${t(`lock call`, `lock calls`, c)}`), l > 0 && f.push(`${l} ${t(`attribute write`, `attribute writes`, l)}`), u > 0 && f.push(`${u} hook ${t(`disposal`, `disposals`, u)}`);
		let p = t(`has`, `have`, i + a + o + s + c + l + u), m = +(i > 0) + +(a > 0) + +(o > 0) + +(s > 0) + +(c > 0) + +(l > 0) + +(u > 0), h;
		h = m > 1 ? `processed` : i > 0 ? `run` : a > 0 || o > 0 ? `created` : s > 0 || c > 0 ? `made` : l > 0 ? `written` : u > 0 ? `processed` : `received`;
		let g = f.length > 0 ? `${f.join(` and `)} ${p} not been ${h} yet` : `0 steps have not been run yet`;
		super(g), this.name = `WorkflowSuspension`, this.items = r, this.steps = r, this.globalThis = n, this.stepCount = i, this.hookCount = a, this.waitCount = o, this.rateCount = s, this.lockCount = c, this.attributeCount = l, this.hookDisposedCount = u, this.abortCount = d;
	}
	static is(t) {
		return t instanceof e;
	}
};
function a$1() {
	throw new b$1(`This API is not available inside a workflow function. Workflow functions run in a deterministic VM; move the call to a step function for full Node.js access.`);
}
const r = Symbol.for(`@workflow/core//registeredSteps`), i = globalThis, a = i[r] ??= /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set([
	`__builtin_response_array_buffer`,
	`__builtin_response_json`,
	`__builtin_response_text`
]);
function s(e) {
	let t = e.split(`//`);
	if (t.length !== 3 || t[0] !== `step`) return [];
	let n = t[1], r = t[2], i = /* @__PURE__ */ new Set(), a = (e) => {
		e !== n && i.add(e);
	};
	if (n.startsWith(`./workflows/`)) {
		let e = n.slice(2);
		a(`./example/${e}`), a(`./src/${e}`);
	} else if (n.startsWith(`./example/workflows/`)) {
		let e = n.slice(10);
		a(`./${e}`), a(`./src/${e}`);
	} else if (n.startsWith(`./src/workflows/`)) {
		let e = n.slice(6);
		a(`./${e}`), a(`./example/${e}`);
	}
	return Array.from(i, (e) => `step//${e}//${r}`);
}
function c(e, t) {
	a.set(e, t), t.stepId = e;
}
function l(e) {
	let t = a.get(e);
	if (t) return t;
	for (let t of s(e)) {
		let e = a.get(t);
		if (e) return e;
	}
	let n = function(e) {
		if (o.has(e)) {
			for (let [t, n] of a.entries()) if (t.endsWith(`//${e}`)) return n;
		}
	}(e);
	if (n) return n;
}
const u = {
	hook: [
		`hook`,
		`wait`,
		`step`,
		`attribute`
	],
	wait: [
		`hook`,
		`step`,
		`attribute`
	],
	step: [
		`wait`,
		`hook`,
		`step`,
		`attribute`
	],
	attribute: [
		`hook`,
		`wait`,
		`step`,
		`attribute`
	]
};
function d(e, t, n, r) {
	return n >= t || !u[e].includes(r.kind) ? !1 : e !== `step` && e !== `attribute` || !!r.armed;
}
function f(e, t, n, r) {
	let i = r.get(t);
	if (i !== void 0) return i;
	let a = function(e, t, n, r) {
		if (!n.armed) return !1;
		for (let [i, a] of e) if (d(n.kind, t, i, a) && !f(e, i, a, r)) return !1;
		return !0;
	}(e, t, n, r);
	return r.set(t, a), a;
}
function p(e) {
	return new Promise(e === 0 && typeof setImmediate == `function` ? (e) => setImmediate(e) : (t) => setTimeout(t, e));
}
async function m(e, t) {
	for (;;) {
		let n = e.mintCount ?? 0, r = e.pendingDeliveries;
		if (await p(await e.promiseQueue.then(() => !1, () => !0) ? 50 : 0), (e.mintCount ?? 0) !== n || r !== 0 || e.pendingDeliveries !== 0) continue;
		let i = !1;
		for (let [n, r] of e.pendingDeliveryBarriers ?? []) if (n < t && r.armed) {
			i = !0;
			break;
		}
		if (!i) return;
	}
}
async function h(e, t, n) {
	if (t === void 0 || !e.pendingDeliveryBarriers) return;
	let r = e.pendingDeliveryBarriers, i = [];
	for (let [e, a] of r) d(n, t, e, a) && i.push(a.released);
	i.length > 0 && await Promise.all(i), await m(e, t);
}
function g(n$1, r, i, a) {
	let o = !1, s = () => !o && (o = !0, a.deliveredAt !== null && n$1.advanceClock?.(a.deliveredAt), !0), c = n$1.pendingDeliveryBarriers;
	if (!c || r === void 0) return {
		markDelivered: () => {
			s();
		},
		arm: () => {}
	};
	let l = (a) => {
		if (c.has(r)) throw new b$1(`Delivery barrier already registered at event index ${r}`);
		let { promise: o, resolve: s } = n(), l = {
			kind: i,
			released: o,
			armed: a,
			retired: !1,
			retire: () => {
				l.retired || (l.retired = !0, c.get(r) === l && c.delete(r), s());
			}
		};
		return c.set(r, l), function(e) {
			let t = e.pendingDeliveryBarriers;
			if (!t || _.has(e)) return;
			_.add(e);
			let n = () => {
				setTimeout(i, 0);
			}, r = () => {
				setTimeout(i, 50);
			}, i = () => {
				if (t.size === 0) _.delete(e);
				else if (!v(e)) e.promiseQueue.then(n, r);
				else {
					for (; t.size > 0 && v(e);) {
						let e, n;
						for (let [r, i] of t) (e === void 0 || r < e) && (e = r, n = i);
						n?.retire();
					}
					setTimeout(i, 0);
				}
			};
			setTimeout(i, 0);
		}(n$1), l;
	}, u = l(a.armed ?? !0);
	return {
		markDelivered: () => {
			s() && u.retire();
		},
		arm: () => {
			if (!o) {
				if (u.retired) u = l(!0);
				else {
					if (c.get(r) !== u) throw new b$1(`Delivery barrier lost ownership of event index ${r}`);
					u.armed = !0;
				}
			}
		}
	};
}
const _ = /* @__PURE__ */ new WeakSet();
function v(e) {
	return e.pendingDeliveries === 0 && !y(e);
}
function y(e) {
	let t = e.pendingDeliveryBarriers;
	if (!t || t.size === 0) return !1;
	let n = /* @__PURE__ */ new Map();
	for (let [e, r] of t) if (f(t, e, r, n)) return !0;
	return !1;
}
function b(e) {
	return e.pendingDeliveries === 0 && (!e.pendingDeliveryBarriers || e.pendingDeliveryBarriers.size === 0);
}
function x(e, t, n) {
	let r = () => {
		n?.() || (b(e) ? t() : e.promiseQueue.then(() => {
			setTimeout(r, 0);
		}));
	};
	setTimeout(r, 0);
}
function S(e) {
	let t = e.suspensionGeneration;
	if (t !== void 0 && e.suspensionPollGeneration === t) return;
	e.suspensionPollGeneration = t;
	let r = () => {
		e.suspensionPollGeneration === t && (e.suspensionPollGeneration = void 0);
	};
	x(e, () => {
		if (r(), t !== e.suspensionGeneration) return;
		let i = new i$1(e.invocationsQueue, e.globalThis);
		if (e.hookPayloadAwaiters) {
			let t = /* @__PURE__ */ new Set();
			for (let [n, r] of e.hookPayloadAwaiters) r() && t.add(n);
			i.observedHookIds = t;
		}
		e.onWorkflowError(i);
	}, () => t !== e.suspensionGeneration && (r(), !0));
}
export { S, a$1 as a, b, c, g, h, i$1 as i, l, n, r$1 as r, t };
