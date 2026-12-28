import { C, I as I$1, M as M$1, P as P$1, P$1 as P$2, R as R$1, S as S$1, W as W$1, X as X$1, _n, _r, a as a$2, ac as ac$1, ad as ad$1, ag as ag$1, c$1, cd$1, cf$1, cr, dc$1, dd as dd$1, dg as dg$1, dl$1, dn, dr, dt, du as du$1, e as e$1, ea$1 as ea, ed as ed$1, eh as eh$1, ei$1 as ei, em as em$1, eo$2 as eo, er$1 as er, eu as eu$1, fr, gr, hm as hm$1, ic$1, id as id$1, ig as ig$1, ih as ih$1, ii, is as is$1, iu as iu$1, ld$1, lr, lu as lu$1, mh as mh$1, ml as ml$1, mr, n as n$3, n2, n_, nd as nd$1, ne, nh as nh$2, nh$1, nr$1 as nr, ns as ns$1, nu$1, oc as oc$1, od$1, oh as oh$1, oo, or, ot, p as p$1, pr, q as q$1, r as r$4, r2, rd as rd$1, re, rh as rh$1, rn, rs as rs$1, ru as ru$1, sd$1, si$1 as si, sr, sr$1, st, t_, ta$1 as ta, td$1, tg as tg$1, tr, ts, tu as tu$1, u, ud as ud$1, up as up$1, ur$1 as ur, y$1 } from "./eve163.mjs";
import { l as l$1, n as n$4 } from "./eve165.mjs";
import { f as f$1 } from "./eve147.mjs";
import { t as t$1 } from "./eve196.mjs";
import { b as b$2, f as f$2, g as g$1, m as m$1, p as p$2 } from "./eve164.mjs";
import { F as F$1, I as I$2, q as q$2, st as st$1, ue, z as z$1 } from "./eve166.mjs";
import { createRequire } from "node:module";
import { types } from "node:util";
import { pathToFileURL } from "node:url";
import { A as A$1, B as B$1, C as C$1, P as P$3, V, ae, b as b$3, c as c$2, f as f$3, g as g$2, ie, j as j$1, le, m as m$2, ne as ne$1, nt, ot as ot$1, r as r$5, re as re$1, rt, tt } from "./eve162.mjs";
const n$2 = /^[A-Za-z0-9_-]{43}$/;
function r$3() {
	let e = /* @__PURE__ */ new Uint8Array(32);
	globalThis.crypto.getRandomValues(e);
	let t = ``;
	for (let n of e) t += String.fromCharCode(n);
	return btoa(t).replace(/\+/g, `-`).replace(/\//g, `_`).replace(/=+$/, ``);
}
function i$1(e) {
	return typeof e == `string` && n$2.test(e);
}
function a$1() {
	return e$1(`@workflow/utils//queueAuthKey`, 1, () => ({ key: r$3() })).key;
}
function o(e, t = a$1()) {
	if (typeof e != `string` || typeof t != `string` || e.length !== t.length) return !1;
	let n = 0;
	for (let r = 0; r < t.length; r++) n |= e.charCodeAt(r) ^ t.charCodeAt(r);
	return n === 0;
}
const s = () => e$1(`@workflow/utils//queueAuthKeySources`, 1, () => ({ sources: /* @__PURE__ */ new Map() }));
function c(e, t) {
	let { sources: n } = s();
	t ? n.set(e, t) : n.delete(e);
}
async function l(e) {
	let { sources: t } = s();
	if (t.size === 0) return o(e);
	for (let n of t.values()) if (o(e, n.current())) return !0;
	let n = await Promise.all([...t.values()].map((e) => e.reload()));
	return i$1(e) && n.some((t) => o(e, t));
}
function f(e) {
	return e.status === 401 && e.headers.get(`x-workflow-auth-refused`) === `1`;
}
function p(e = 6e4) {
	let t = -1 / 0, n = 0;
	return (r) => {
		let i = Date.now();
		if (i - t < e) {
			n++;
			return;
		}
		t = i;
		let a = n + 1;
		n = 0, r(a);
	};
}
const h = Symbol.for(`@workflow/core/basePath`), g = globalThis;
function _(e) {
	g[h] = e ?? ``;
}
function v() {
	return g[h] ?? ``;
}
function y(e) {
	return new URL(e), `${e.replace(/[?#].*$/, ``).replace(/\/+$/, ``)}${v()}`;
}
function b$1(e, t) {
	let n = new URL(e);
	return n.pathname = `${n.pathname.replace(/\/+$/, ``)}/.well-known/workflow/v1/${function(e) {
		switch (e.type) {
			case `flow`:
			case `health`: return `flow`;
			case `manifest`: return `manifest.json`;
			case `webhook`: return `webhook/${encodeURIComponent(e.token)}`;
		}
		throw Error(`Unsupported workflow route: ${String(e.type)}`);
	}(t)}`, n.search = t.type === `health` ? `__health` : ``, n.hash = ``, n.toString();
}
function x(e, t) {
	if (!t.startsWith(`/`)) throw TypeError(`App route "${t}" must start with "/"`);
	let n = new URL(e);
	return n.pathname = `${n.pathname.replace(/\/+$/, ``)}${t}`, n.search = ``, n.hash = ``, n.toString();
}
function S() {
	return `${v()}/.well-known/workflow/v1/flow?__health`;
}
var n$1 = /* @__PURE__ */ f$1(t$1(), 1);
function r$2(e) {
	let t = function(e) {
		if (typeof e == `string`) {
			let t = (0, n$1.default)(e);
			if (typeof t != `number` || t < 0) throw Error(`Invalid duration: "${e}". Expected a valid duration string like "1s", "1m", "1h", etc.`);
			return new Date(Date.now() + t);
		}
		if (typeof e == `number`) {
			if (e < 0 || !Number.isFinite(e)) throw Error(`Invalid duration: ${e}. Expected a non-negative finite number of milliseconds.`);
			return new Date(Date.now() + e);
		}
		if (e instanceof Date || e && typeof e == `object` && typeof e.getTime == `function`) return e instanceof Date ? e : new Date(e.getTime());
		throw Error(`Invalid duration parameter. Expected a duration string, number (milliseconds), or Date object.`);
	}(e);
	if (Number.isNaN(t.getTime())) throw Error(typeof e == `object` ? `Invalid date: the Date object does not hold a valid time.` : `Invalid duration: ${JSON.stringify(e)} ends past the latest time a Date can represent.`);
	return t;
}
function a(e) {
	return Math.min(Math.max(0, e), 0x7fffffff);
}
function e(e) {
	return Math.ceil(e / 5e3) * 5e3;
}
function t(t, n) {
	return e(Math.max(t, n + 1e3));
}
function n(e, t) {
	return {
		idempotencyKey: `lock-tick:${e}:${t}`,
		concurrencyKey: r$1(e)
	};
}
function r$1(e) {
	return `lock-tick:${e}`;
}
const ns = `The workflow event log contains orphaned or mismatched events and cannot be replayed. This is an internal workflow SDK error; please report it with the runId.`, rs = `The workflow replay between step boundaries took too long. This bounds workflow-VM and event-log replay time only — step bodies (\`"use step"\` functions) are excluded. This usually means the event log is unusually large or the workflow function is doing heavy synchronous work in workflow code outside of step bodies. Run long-running workflows on the QuickJS VM with snapshotting by setting WORKFLOW_VM=quickjs in the environment that starts runs. Snapshotted QuickJS runs resume without replaying the full event log and are exempt from the default per-run event limit. Runs keep the VM they started with. You can also override the default budget via the WORKFLOW_REPLAY_TIMEOUT_MS env var.`, is = `The workflow exceeded the maximum number of events per run. If the run is expected to be long-running: Run long-running workflows on the QuickJS VM with snapshotting by setting WORKFLOW_VM=quickjs in the environment that starts runs. Snapshotted QuickJS runs resume without replaying the full event log and are exempt from the default per-run event limit. Runs keep the VM they started with. Otherwise, check for unbounded work in the workflow function (e.g. a loop that keeps creating steps without terminating), or split the work into child workflows.`, as = `Dynamic workflows are not enabled for this project. Set the WORKFLOW_EXPERIMENTAL_DYNAMIC_WORKFLOWS=1 environment variable on your project, then redeploy (or restart your dev server) so the new value takes effect.`;
c$2.REPLAY_TIMEOUT, c$2.MAX_DELIVERIES_EXCEEDED, c$2.MAX_EVENTS_EXCEEDED, c$2.CORRUPTED_EVENT_LOG, c$2.STREAM_ERROR, c$2.WORLD_CONTRACT_ERROR, c$2.DEPLOYMENT_MISMATCH, c$2.WORKFLOW_NOT_REGISTERED, c$2.RUNTIME_ERROR;
function os(e, t) {
	let n = t ?? ta(e);
	return le.is(e) ? {
		attribution: `user`,
		errorCode: n,
		hint: `A value passed across a workflow/step boundary could not be serialized. See the error message for the offending path and the Learn More link for details.`
	} : e instanceof f$2 || e instanceof p$2 || e instanceof m$1 || e instanceof g$1 ? {
		attribution: `user`,
		errorCode: n,
		hint: `A workflow-only or step-only API was called from the wrong context. The error message includes the exact API and how to move the call.`
	} : ne$1.is(e) ? {
		attribution: `user`,
		errorCode: n,
		hint: as
	} : ae.is(e) ? {
		attribution: `sdk`,
		errorCode: n,
		hint: ns
	} : n === c$2.DEPLOYMENT_MISMATCH ? {
		attribution: `sdk`,
		errorCode: n,
		hint: `The run was delivered to a deployment other than the deployment it is pinned to, and was stopped to protect against code-skew errors after the runtime failed to re-route it there. Verify that the run's deployment is still available and that queue callbacks route to it.`
	} : n === c$2.WORKFLOW_NOT_REGISTERED ? {
		attribution: `sdk`,
		errorCode: n,
		hint: `The deployment that executed this run does not have its workflow registered. Usually the run was started or replayed against a deployment where the workflow was renamed, moved, or removed, or the build did not bundle it. Check the workflowId and the deployment the run is pinned to.`
	} : e instanceof b$3 ? {
		attribution: `sdk`,
		errorCode: n,
		hint: `This is an internal workflow SDK error, not a bug in your code. If it keeps happening, please report it with the stack trace and the runId.`
	} : n === c$2.REPLAY_TIMEOUT ? {
		attribution: `sdk`,
		errorCode: n,
		hint: rs
	} : n === c$2.MAX_DELIVERIES_EXCEEDED ? {
		attribution: `sdk`,
		errorCode: n,
		hint: `The workflow queue exceeded its max-delivery budget. This usually indicates a persistent runtime failure — check the most recent stack traces for the underlying cause.`
	} : n === c$2.MAX_EVENTS_EXCEEDED ? {
		attribution: `user`,
		errorCode: n,
		hint: is
	} : n === c$2.CORRUPTED_EVENT_LOG ? {
		attribution: `sdk`,
		errorCode: n,
		hint: ns
	} : n === c$2.STREAM_ERROR ? {
		attribution: `sdk`,
		errorCode: n,
		hint: `Workflow stream infrastructure failed while reading or writing data. This is an SDK or backend failure, not an error in your workflow code; please retry the run and report persistent failures with the runId.`
	} : n === c$2.WORLD_CONTRACT_ERROR ? {
		attribution: `sdk`,
		errorCode: n,
		hint: `The workflow backend returned data that violated the SDK contract. This is not retryable; please report it with the stack trace and runId.`
	} : {
		attribution: `user`,
		errorCode: n
	};
}
const ss = [
	250,
	1e3,
	3e3,
	6e3
];
function cs(e) {
	let t = e?.["completionParentRunId"];
	return typeof t == `string` && t !== `` ? t : void 0;
}
async function ls(e, t, n) {
	let r = typeof t == `string` ? t : t.runId, i;
	try {
		if (!(i = cs((typeof t == `string` ? await e.runs.get(t, { resolveData: `none` }) : t).executionContext))) return;
		let a = dt(i), o = {
			runId: r,
			status: n
		};
		for (let t = 0;; t++) try {
			await st$1(e, a, o);
			return;
		} catch (e) {
			if (A$1.is(e) || P$3.is(e)) return;
			let n = ss[t];
			if (n === void 0 || !(j$1.is(e) || ea(e))) throw e;
			await new Promise((e) => setTimeout(e, n));
		}
	} catch (e) {
		hm$1.error(`Failed to resume the parent workflow's child-run completion hook. A parent waiting on this run notices it finished at its next safety-net check.`, {
			workflowRunId: r,
			parentRunId: i,
			status: n,
			error: e instanceof Error ? e.message : String(e)
		});
	}
}
function us(e) {
	return types.isNativeError(e) ? e.name : `Error`;
}
function ds(e) {
	return types.isNativeError(e) ? e.message : String(e);
}
function fs(e) {
	if (types.isNativeError(e)) {
		let t = ec(e, `stack`);
		return typeof t == `string` ? t : ``;
	}
	return ``;
}
function ps(e) {
	if (typeof e != `object` || !e) return String(e);
	let { name: t, message: n, code: r } = e, i = typeof t == `string` && t ? t : `Error`, a = typeof n == `string` && n ? `${i}: ${n}` : i;
	return typeof r == `string` && r && !a.includes(r) ? `${a} (${r})` : a;
}
function r(e) {
	let t = [], n = /* @__PURE__ */ new Set();
	try {
		for (let r = hs(e); r != null && t.length <= 4; r = hs(r)) {
			if (typeof r != `object`) {
				t.push(String(r));
				break;
			}
			if (n.has(r)) break;
			n.add(r), t.push(ps(r), ...gs(r));
		}
	} catch {
		t.push(`[unavailable cause]`);
	}
	return t.length > 4 ? [...t.slice(0, 4), `…`].join(`
`) : t.join(`
`);
}
function hs(e) {
	return typeof e == `object` && e ? e.cause : void 0;
}
function gs(e) {
	let t = e.errors;
	return Array.isArray(t) ? t.slice(0, 4).map(ps) : [];
}
function _s(e) {
	if (!(typeof e == `object` && e && `name` in e && e.name === `AbortError` && `message` in e && typeof e.message == `string` && (!(`stack` in e) || e.stack === void 0 || typeof e.stack == `string`)) || B$1.is(e)) return e;
	let t = new B$1(`Aborted: ${e.message}`);
	return e.stack && (t.stack = e.stack), t;
}
function ec(e, t) {
	try {
		return e[t];
	} catch {}
}
function tc(e) {
	if ((typeof e != `object` || !e) && typeof e != `function`) return;
	let t = ec(e, `then`);
	return typeof t == `function` ? t : void 0;
}
function nc(e, t) {
	return new Promise((n) => {
		try {
			t.call(e, (e) => n({ value: e }), (e) => n({ value: e }));
		} catch (e) {
			n({ value: e });
		}
	});
}
function rc(e) {
	if (types.isNativeError(e)) {
		let t = ec(e, `name`), n = ec(e, `message`);
		return {
			name: typeof t == `string` ? t : `Error`,
			message: typeof n == `string` ? n : a$2(n),
			stack: fs(e)
		};
	}
	return {
		name: `Error`,
		message: typeof e == `string` ? e : a$2(e),
		stack: ``
	};
}
function ic(e, t, n = [], r = /* @__PURE__ */ new Map()) {
	let i = typeof e == `object` && !!e && n.length < 4 && !n.includes(e), a = !i && t.name === `AggregateError` ? `Error` : t.name, o = Object.assign(Error(t.message), {
		name: a,
		stack: t.stack
	});
	if (!i) return o;
	n.push(e);
	let s = (e) => e === null || [
		`string`,
		`number`,
		`boolean`,
		`undefined`
	].includes(typeof e) ? e : r.get(e) ?? ic(e, rc(e), n, r), c = ec(e, `cause`);
	return c !== void 0 && Object.assign(o, { cause: s(c) }), a === `AggregateError` && Object.assign(o, { errors: function(e) {
		try {
			let t = ec(e, `errors`);
			return Array.isArray(t) ? [...t] : [];
		} catch {
			return [];
		}
	}(e).map(s) }), n.pop(), r.set(e, o), o;
}
async function ac(e, t, n, r) {
	try {
		return await n(e);
	} catch (i) {
		let a;
		try {
			a = await n(ic(e, t));
		} catch {
			throw i;
		}
		return r(i), a;
	}
}
function oc(e) {
	let t = {
		name: `Error`,
		message: `Promise rejection: ${e}`,
		stack: ``
	};
	return {
		...t,
		unwrapped: ic(void 0, t)
	};
}
function sc(e) {
	types.isPromise(e) && Promise.prototype.then.call(e, void 0, () => {});
}
async function cc(e) {
	let t = tc(e);
	if (!t) return rc(e);
	let n = c$1(`WORKFLOW_THROWN_THENABLE_TIMEOUT_MS`, 1e4, {
		integer: !0,
		min: 1,
		max: 0x7fffffff
	}), r, i$2 = new Promise((e) => {
		r = setTimeout(() => e(void 0), n);
	});
	try {
		let r = e;
		for (let e = 0; t && e < 8; e++) {
			let e = await Promise.race([nc(r, t), i$2]);
			if (!e) return oc(`thrown thenable did not settle within ${n}ms`);
			r = e.value, t = tc(r);
		}
		if (t) return oc(`thrown thenable kept resolving to another thenable after 8 steps`);
		let a = rc(r);
		return {
			...a,
			message: `Promise rejection: ${a.message}`,
			unwrapped: r
		};
	} finally {
		clearTimeout(r);
	}
}
const lc = new Set(Object.values(nt));
function uc(e) {
	return g$2.is(e) && typeof e.code == `string` && lc.has(e.code);
}
async function dc(e, t, n) {
	if (!g$2.is(n) || n.code !== nt.NOT_HELD) return !1;
	try {
		let n = await e.runs.get(t, { resolveData: `none` });
		return eo(n.status);
	} catch {
		return !1;
	}
}
async function pc(e, t, n, r) {
	if (!n || n.length === 0) return [];
	let i = [], a = /* @__PURE__ */ new Map();
	for (let e of n) e.runId === t ? i.push(e.correlationId) : a.has(e.runId) || a.set(e.runId, e);
	return await Promise.all([...a.values()].map(async (n) => {
		if (n.workflowName === void 0) hm$1.warn(`Handed a lock slot to a run whose workflow name is unknown; it claims it at its backstop`, {
			workflowRunId: t,
			grantedRunId: n.runId
		});
		else try {
			await F$1(() => e.queue(sr(n.workflowName, r), {
				runId: n.runId,
				runSpecVersion: 11
			}, {
				...n.deploymentId !== void 0 && { deploymentId: n.deploymentId },
				specVersion: 11
			}), e.isDeploymentUnavailableError?.bind(e));
		} catch (e) {
			hm$1.warn(`Handed a lock slot to a run but could not wake it; it claims the slot at its backstop`, {
				workflowRunId: t,
				grantedRunId: n.runId,
				correlationId: n.correlationId,
				error: e instanceof Error ? e.message : String(e)
			});
		}
	})), i;
}
var mc = [
	509,
	0,
	227,
	0,
	150,
	4,
	294,
	9,
	1368,
	2,
	2,
	1,
	6,
	3,
	41,
	2,
	5,
	0,
	166,
	1,
	574,
	3,
	9,
	9,
	7,
	9,
	32,
	4,
	318,
	1,
	31,
	4,
	33,
	15,
	71,
	10,
	50,
	3,
	123,
	2,
	54,
	14,
	32,
	10,
	3,
	1,
	11,
	3,
	46,
	10,
	8,
	0,
	46,
	9,
	7,
	2,
	37,
	13,
	2,
	9,
	6,
	1,
	45,
	0,
	13,
	2,
	49,
	13,
	9,
	3,
	2,
	11,
	83,
	11,
	7,
	0,
	3,
	0,
	158,
	11,
	6,
	9,
	7,
	3,
	56,
	1,
	2,
	6,
	3,
	1,
	3,
	2,
	10,
	0,
	11,
	1,
	3,
	6,
	4,
	4,
	68,
	8,
	2,
	0,
	3,
	0,
	2,
	3,
	2,
	4,
	2,
	0,
	15,
	1,
	83,
	17,
	10,
	9,
	5,
	0,
	82,
	19,
	13,
	9,
	214,
	6,
	3,
	8,
	28,
	1,
	83,
	16,
	16,
	9,
	82,
	12,
	9,
	9,
	7,
	19,
	58,
	14,
	5,
	9,
	243,
	14,
	166,
	9,
	71,
	5,
	2,
	1,
	3,
	3,
	2,
	0,
	2,
	1,
	13,
	9,
	120,
	6,
	3,
	6,
	4,
	0,
	29,
	9,
	41,
	6,
	2,
	3,
	9,
	0,
	10,
	10,
	47,
	15,
	199,
	7,
	137,
	9,
	54,
	7,
	2,
	7,
	17,
	9,
	57,
	21,
	2,
	13,
	123,
	5,
	4,
	0,
	2,
	1,
	2,
	6,
	2,
	0,
	9,
	9,
	49,
	4,
	2,
	1,
	2,
	4,
	9,
	9,
	55,
	9,
	7,
	0,
	259,
	3,
	10,
	1,
	2,
	0,
	49,
	6,
	4,
	4,
	14,
	10,
	5350,
	0,
	7,
	14,
	11465,
	27,
	2343,
	9,
	87,
	9,
	39,
	4,
	60,
	6,
	26,
	9,
	535,
	9,
	470,
	0,
	2,
	54,
	8,
	3,
	82,
	0,
	12,
	1,
	19628,
	1,
	4178,
	9,
	519,
	45,
	3,
	22,
	481,
	1,
	61,
	4,
	4,
	5,
	9,
	7,
	3,
	6,
	31,
	3,
	149,
	2,
	12,
	2,
	9,
	1,
	3,
	0,
	33,
	1,
	1357,
	49,
	513,
	54,
	5,
	49,
	9,
	0,
	15,
	0,
	23,
	4,
	2,
	14,
	1361,
	6,
	2,
	16,
	3,
	6,
	2,
	1,
	2,
	4,
	101,
	0,
	161,
	6,
	10,
	9,
	357,
	0,
	62,
	13,
	499,
	13,
	245,
	1,
	2,
	9,
	233,
	0,
	3,
	0,
	8,
	1,
	6,
	0,
	475,
	6,
	110,
	6,
	6,
	9,
	4759,
	9,
	787719,
	239
], hc = [
	0,
	11,
	2,
	25,
	2,
	18,
	2,
	1,
	2,
	14,
	3,
	13,
	35,
	122,
	70,
	52,
	268,
	28,
	4,
	48,
	48,
	31,
	14,
	29,
	6,
	37,
	11,
	29,
	3,
	35,
	5,
	7,
	2,
	4,
	43,
	157,
	19,
	35,
	5,
	35,
	5,
	39,
	9,
	51,
	13,
	10,
	2,
	14,
	2,
	6,
	2,
	1,
	2,
	10,
	2,
	14,
	2,
	6,
	2,
	1,
	4,
	51,
	13,
	310,
	10,
	21,
	11,
	7,
	25,
	5,
	2,
	41,
	2,
	13,
	65,
	5,
	3,
	0,
	2,
	43,
	2,
	1,
	4,
	0,
	3,
	22,
	11,
	22,
	10,
	30,
	66,
	18,
	2,
	1,
	11,
	21,
	11,
	25,
	7,
	25,
	39,
	55,
	7,
	1,
	65,
	0,
	16,
	3,
	2,
	2,
	2,
	28,
	43,
	28,
	4,
	28,
	36,
	7,
	2,
	27,
	28,
	53,
	11,
	21,
	11,
	18,
	14,
	17,
	111,
	72,
	56,
	50,
	14,
	50,
	14,
	35,
	39,
	27,
	10,
	22,
	251,
	41,
	7,
	1,
	17,
	5,
	18,
	21,
	18,
	28,
	11,
	0,
	9,
	21,
	43,
	17,
	47,
	20,
	28,
	22,
	13,
	52,
	58,
	1,
	3,
	0,
	14,
	44,
	33,
	24,
	27,
	35,
	30,
	0,
	3,
	0,
	9,
	34,
	4,
	0,
	13,
	47,
	15,
	3,
	22,
	0,
	2,
	0,
	36,
	17,
	2,
	24,
	20,
	1,
	64,
	6,
	2,
	0,
	2,
	3,
	2,
	14,
	2,
	9,
	8,
	46,
	39,
	7,
	3,
	1,
	3,
	21,
	2,
	6,
	2,
	1,
	2,
	4,
	4,
	0,
	19,
	0,
	13,
	4,
	31,
	9,
	2,
	0,
	3,
	0,
	2,
	37,
	2,
	0,
	26,
	0,
	2,
	0,
	45,
	52,
	19,
	3,
	21,
	2,
	31,
	47,
	21,
	1,
	2,
	0,
	185,
	46,
	42,
	3,
	37,
	47,
	21,
	0,
	60,
	42,
	14,
	0,
	72,
	26,
	38,
	6,
	186,
	43,
	117,
	63,
	32,
	7,
	3,
	0,
	3,
	7,
	2,
	1,
	2,
	23,
	16,
	0,
	2,
	0,
	95,
	7,
	3,
	38,
	17,
	0,
	2,
	0,
	29,
	0,
	11,
	39,
	8,
	0,
	22,
	0,
	12,
	45,
	20,
	0,
	19,
	72,
	18,
	0,
	182,
	32,
	32,
	8,
	2,
	36,
	18,
	0,
	50,
	29,
	113,
	6,
	2,
	1,
	2,
	37,
	22,
	0,
	26,
	5,
	2,
	1,
	2,
	31,
	15,
	0,
	24,
	43,
	22,
	0,
	239,
	18,
	16,
	0,
	2,
	12,
	2,
	33,
	125,
	0,
	80,
	921,
	103,
	111,
	6,
	206,
	13,
	310,
	2314,
	96,
	16,
	1071,
	18,
	5,
	26,
	3994,
	6,
	582,
	6842,
	29,
	1763,
	568,
	8,
	30,
	18,
	78,
	18,
	29,
	19,
	47,
	17,
	3,
	32,
	20,
	6,
	18,
	433,
	44,
	212,
	63,
	33,
	24,
	3,
	24,
	45,
	74,
	6,
	0,
	67,
	12,
	65,
	1,
	2,
	0,
	15,
	4,
	10,
	7386,
	37,
	33,
	96,
	114,
	14,
	913,
	15,
	50,
	7710,
	3,
	2,
	6,
	2,
	1,
	2,
	296,
	10,
	0,
	30,
	2,
	3,
	0,
	15,
	4,
	8,
	395,
	2309,
	106,
	6,
	12,
	4,
	8,
	8,
	9,
	5991,
	84,
	2,
	70,
	2,
	1,
	3,
	0,
	3,
	1,
	3,
	3,
	2,
	11,
	2,
	0,
	2,
	6,
	2,
	64,
	2,
	3,
	3,
	7,
	2,
	6,
	2,
	27,
	2,
	3,
	2,
	4,
	2,
	0,
	4,
	6,
	2,
	340,
	2,
	24,
	2,
	24,
	2,
	30,
	2,
	24,
	2,
	30,
	2,
	24,
	2,
	30,
	2,
	24,
	2,
	30,
	2,
	24,
	2,
	7,
	1845,
	129,
	15,
	6,
	55,
	50,
	49,
	61,
	147,
	44,
	11,
	6,
	17,
	0,
	322,
	29,
	19,
	43,
	485,
	27,
	229,
	29,
	3,
	0,
	208,
	30,
	2,
	2,
	2,
	1,
	2,
	6,
	3,
	4,
	10,
	1,
	225,
	6,
	2,
	3,
	2,
	1,
	2,
	14,
	2,
	196,
	60,
	67,
	8,
	0,
	1205,
	3,
	2,
	26,
	2,
	1,
	2,
	0,
	3,
	0,
	2,
	9,
	2,
	3,
	2,
	0,
	2,
	0,
	7,
	0,
	5,
	0,
	2,
	0,
	2,
	0,
	2,
	2,
	2,
	1,
	2,
	0,
	3,
	0,
	2,
	0,
	2,
	0,
	2,
	0,
	2,
	0,
	2,
	1,
	2,
	0,
	3,
	3,
	2,
	6,
	2,
	3,
	2,
	3,
	2,
	0,
	2,
	9,
	2,
	16,
	6,
	2,
	2,
	4,
	2,
	16,
	4421,
	42719,
	33,
	4382,
	2,
	5773,
	3,
	7472,
	16,
	621,
	2467,
	541,
	1507,
	4938,
	6,
	8489,
	39815,
	11327
], gc = `ªµºÀ-ÖØ-öø-ˁˆ-ˑˠ-ˤˬˮͰ-ʹͶͷͺ-ͽͿΆΈ-ΊΌΎ-ΡΣ-ϵϷ-ҁҊ-ԯԱ-Ֆ՘ՙՠ-ֈ֋֌א-תׯ-ײؠ-يٮٯٱ-ۓەۥۦۮۯۺ-ۼۿܐܒ-ܯݍ-ޥޱߊ-ߪߴߵߺࠀ-ࠕࠚࠤࠨࡀ-ࡘࡠ-ࡪࡰ-ࢇࢉ-࢏ࢠ-ࣉऄ-हऽॐक़-ॡॱ-ঀঅ-ঌএঐও-নপ-রলশ-হঽৎড়ঢ়য়-ৡৰৱৼਅ-ਊਏਐਓ-ਨਪ-ਰਲਲ਼ਵਸ਼ਸਹਖ਼-ੜਫ਼ੲ-ੴઅ-ઍએ-ઑઓ-નપ-રલળવ-હઽૐૠૡૹଅ-ଌଏଐଓ-ନପ-ରଲଳଵ-ହଽଡ଼ଢ଼ୟ-ୡୱஃஅ-ஊஎ-ஐஒ-கஙசஜஞடணதந-பம-ஹௐఅ-ఌఎ-ఐఒ-నప-హఽౘ-ౚ౜ౝౠౡಀಅ-ಌಎ-ಐಒ-ನಪ-ಳವ-ಹಽ೜-ೞೠೡೱೲഄ-ഌഎ-ഐഒ-ഺഽൎൔ-ൖൟ-ൡൺ-ൿඅ-ඖක-නඳ-රලව-ෆก-ะาำเ-ๆກຂຄຆ-ຊຌ-ຣລວ-ະາຳຽເ-ໄໆໜ-ໟༀཀ-ཇཉ-ཬྈ-ྌက-ဪဿၐ-ၕၚ-ၝၡၥၦၮ-ၰၵ-ႁႎႠ-ჅჇჍა-ჺჼ-ቈቊ-ቍቐ-ቖቘቚ-ቝበ-ኈኊ-ኍነ-ኰኲ-ኵኸ-ኾዀዂ-ዅወ-ዖዘ-ጐጒ-ጕጘ-ፚᎀ-ᎏᎠ-Ᏽᏸ-ᏽᐁ-ᙬᙯ-ᙿᚁ-ᚚᚠ-ᛪᛮ-ᛸᜀ-ᜑᜟ-ᜱᝀ-ᝑᝠ-ᝬᝮ-ᝰក-ឳៗៜᠠ-ᡸᢀ-ᢨᢪᢰ-ᣵᤀ-ᤞᥐ-ᥭᥰ-ᥴᦀ-ᦫᦰ-ᧉᨀ-ᨖᨠ-ᩔᪧᬅ-ᬳᭅ-ᭌᮃ-ᮠᮮᮯᮺ-ᯥᰀ-ᰣᱍ-ᱏᱚ-ᱽᲀ-ᲊᲐ-ᲺᲽ-Ჿᳩ-ᳬᳮ-ᳳᳵᳶᳺᴀ-ᶿḀ-ἕἘ-Ἕἠ-ὅὈ-Ὅὐ-ὗὙὛὝὟ-ώᾀ-ᾴᾶ-ᾼιῂ-ῄῆ-ῌῐ-ΐῖ-Ίῠ-Ῥῲ-ῴῶ-ῼⁱⁿ₏-₟ℂℇℊ-ℓℕ℘-ℝℤΩℨK-ℹℼ-ℿⅅ-ⅉⅎⅠ-ↈⰀ-ⳤⳫ-ⳮⳲⳳⴀ-ⴥⴧⴭⴰ-ⵧⵯⶀ-ⶖⶠ-ⶦⶨ-ⶮⶰ-ⶶⶸ-ⶾⷀ-ⷆⷈ-ⷎⷐ-ⷖⷘ-ⷞ々-〇〡-〩〱-〵〸-〼ぁ-ゖ゛-ゟァ-ヺー-ヿㄅ-ㄯㄱ-ㆎㆠ-ㆿㇰ-ㇿ㐀-䶿一-ꒌꓐ-ꓽꔀ-ꘌꘐ-ꘟꘪꘫꙀ-ꙮꙿ-ꚝꚠ-ꛯꜗ-ꜟꜢ-ꞈꞋ-꟝꟢꟱-ꠁꠃ-ꠅꠇ-ꠊꠌ-ꠢꡀ-ꡳꢂ-ꢳꣲ-ꣷꣻꣽꣾꤊ-ꤥꤰ-ꥆꥠ-ꥼꦄ-ꦲꧏꧠ-ꧤꧦ-ꧯꧺ-ꧾꨀ-ꨨꩀ-ꩂꩄ-ꩋꩠ-ꩶꩺꩾ-ꪯꪱꪵꪶꪹ-ꪽꫀꫂꫛ-ꫝꫠ-ꫪꫲ-ꫴꬁ-ꬆꬉ-ꬎꬑ-ꬖꬠ-ꬦꬨ-ꬮꬰ-ꭚꭜ-ꭩ꭬꭭ꭰ-ꯢ가-힣ힰ-ퟆퟋ-ퟻ豈-舘並-龎ﬀ-ﬆﬓ-ﬗיִײַ-ﬨשׁ-זּטּ-לּמּנּסּףּפּצּ-ﮱﯓ-ﴽﵐ-ﶏﶒ-ﷇﷰ-ﷻﹰ-ﹴﹶ-ﻼＡ-Ｚａ-ｚｦ-ﾾￂ-ￇￊ-ￏￒ-ￗￚ-ￜ`, _c = {
	3: `abstract boolean byte char class double enum export extends final float goto implements import int interface long native package private protected public short static super synchronized throws transient volatile`,
	5: `class enum extends super const export import`,
	6: `enum`,
	strict: `implements interface let package private protected public static yield`,
	strictBind: `eval arguments`
}, el = `break case catch continue debugger default do else finally for function if return switch throw try var while with null true false instanceof typeof void delete new in this`, tl = {
	5: el,
	"5module": el + ` export import`,
	6: el + ` const class extends export import super`
}, nl = /^in(stanceof)?$/, rl = RegExp(`[` + gc + `]`), il = RegExp(`[` + gc + `‌‍·̀-ͯ·҃-֑҇-ׇֽֿׁׂׅׄ-׉ؐ-ًؚ-٩ٰۖ-ۜ۟-۪ۤۧۨ-ۭ۰-۹ܑܰ-݊ަ-ް߀-߉߫-߽߳ࠖ-࠙ࠛ-ࠣࠥ-ࠧࠩ-࡙࠭-࡛ࢗ-࢟࣊-ࣣ࣡-ःऺ-़ा-ॏ॑-ॗॢॣ०-९ঁ-ঃ়া-ৄেৈো-্ৗৢৣ০-৯৾ਁ-ਃ਼ਾ-ੂੇੈੋ-੍ੑ੦-ੱੵઁ-ઃ઼ા-ૅે-ૉો-્ૢૣ૦-૯ૺ-૿ଁ-ଃ଼ା-ୄେୈୋ-୍୓-ୗୢୣ୦-୯ஂா-ூெ-ைொ-்ௗ௦-௯ఀ-ఄ఼ా-ౄె-ైొ-్ౕౖౢౣ౦-౯ಁ-ಃ಼ಾ-ೄೆ-ೈೊ-್ೕೖೢೣ೦-೯ೳഀ-ഃ഻഼ാ-ൄെ-ൈൊ-്ൗൢൣ൦-൯ඁ-ඃ්ා-ුූෘ-ෟ෦-෯ෲෳัิ-ฺ็-๎๐-๙ັິ-ຼ່-໎໐-໙༘༙༠-༩༹༵༷༾༿ཱ-྄྆྇ྍ-ྗྙ-ྼ࿆ါ-ှ၀-၉ၖ-ၙၞ-ၠၢ-ၤၧ-ၭၱ-ၴႂ-ႍႏ-ႝ፝-፟፩-፱ᜒ-᜕ᜲ-᜴ᝒᝓᝲᝳ឴-៓៝០-៩᠋-᠍᠏-᠙ᢩᤠ-ᤫᤰ-᤻᥆-᥏᧐-᧚ᨗ-ᨛᩕ-ᩞ᩠-᩿᩼-᪉᪐-᪙᪰-᪽ᪿ-᫰ᬀ-ᬄ᬴-᭄᭐-᭙᭫-᭳ᮀ-ᮂᮡ-ᮭ᮰-᮹᯦-᯳ᰤ-᰷᱀-᱉᱐-᱙᳐-᳔᳒-᳨᳭᳴᳷-᳹᷀-᷿‌‍‿⁀⁔⃐-⃥⃜⃡-⃰⳯-⵿⳱ⷠ-〪ⷿ-゙゚〯・꘠-꘩꙯ꙴ-꙽ꚞꚟ꛰꛱ꠂ꠆ꠋꠣ-ꠧ꠬ꢀꢁꢴ-ꣅ꣐-꣙꣠-꣱ꣿ-꤉ꤦ-꤭ꥇ-꥓ꦀ-ꦃ꦳-꧀꧐-꧙ꧥ꧰-꧹ꨩ-ꨶꩃꩌꩍ꩐-꩙ꩻ-ꩽꪰꪲ-ꪴꪷꪸꪾ꪿꫁ꫫ-ꫯꫵ꫶ꯣ-ꯪ꯬꯭꯰-꯹ﬞ︀-️︠-︯︳︴﹍-﹏０-９＿･]`);
function al(e, t) {
	for (var n = 65536, r = 0; r < t.length; r += 2) {
		if ((n += t[r]) > e) return !1;
		if ((n += t[r + 1]) >= e) return !0;
	}
	return !1;
}
function T(e, t) {
	return e < 65 ? e === 36 : e < 91 ? !0 : e < 97 ? e === 95 : e < 123 ? !0 : e <= 65535 ? e >= 170 && rl.test(String.fromCharCode(e)) : t !== !1 && al(e, hc);
}
function E(e, t) {
	return e < 48 ? e === 36 : e < 58 ? !0 : e < 65 ? !1 : e < 91 ? !0 : e < 97 ? e === 95 : e < 123 ? !0 : e <= 65535 ? e >= 170 && il.test(String.fromCharCode(e)) : t === !1 ? !1 : al(e, hc) || al(e, mc);
}
var D = function(e, t) {
	t === void 0 && (t = {}), this.label = e, this.keyword = t.keyword, this.beforeExpr = !!t.beforeExpr, this.startsExpr = !!t.startsExpr, this.isLoop = !!t.isLoop, this.isAssign = !!t.isAssign, this.prefix = !!t.prefix, this.postfix = !!t.postfix, this.binop = t.binop || null, this.updateContext = null;
};
function O(e, t) {
	return new D(e, {
		beforeExpr: !0,
		binop: t
	});
}
var k = { beforeExpr: !0 }, A = { startsExpr: !0 }, ol = {};
function j(e, t) {
	return t === void 0 && (t = {}), t.keyword = e, ol[e] = new D(e, t);
}
var M = {
	num: new D(`num`, A),
	regexp: new D(`regexp`, A),
	string: new D(`string`, A),
	name: new D(`name`, A),
	privateId: new D(`privateId`, A),
	eof: new D(`eof`),
	bracketL: new D(`[`, {
		beforeExpr: !0,
		startsExpr: !0
	}),
	bracketR: new D(`]`),
	braceL: new D(`{`, {
		beforeExpr: !0,
		startsExpr: !0
	}),
	braceR: new D(`}`),
	parenL: new D(`(`, {
		beforeExpr: !0,
		startsExpr: !0
	}),
	parenR: new D(`)`),
	comma: new D(`,`, k),
	semi: new D(`;`, k),
	colon: new D(`:`, k),
	dot: new D(`.`),
	question: new D(`?`, k),
	questionDot: new D(`?.`),
	arrow: new D(`=>`, k),
	template: new D(`template`),
	invalidTemplate: new D(`invalidTemplate`),
	ellipsis: new D(`...`, k),
	backQuote: new D("`", A),
	dollarBraceL: new D("${", {
		beforeExpr: !0,
		startsExpr: !0
	}),
	eq: new D(`=`, {
		beforeExpr: !0,
		isAssign: !0
	}),
	assign: new D(`_=`, {
		beforeExpr: !0,
		isAssign: !0
	}),
	incDec: new D(`++/--`, {
		prefix: !0,
		postfix: !0,
		startsExpr: !0
	}),
	prefix: new D(`!/~`, {
		beforeExpr: !0,
		prefix: !0,
		startsExpr: !0
	}),
	logicalOR: O(`||`, 1),
	logicalAND: O(`&&`, 2),
	bitwiseOR: O(`|`, 3),
	bitwiseXOR: O(`^`, 4),
	bitwiseAND: O(`&`, 5),
	equality: O(`==/!=/===/!==`, 6),
	relational: O(`</>/<=/>=`, 7),
	bitShift: O(`<</>>/>>>`, 8),
	plusMin: new D(`+/-`, {
		beforeExpr: !0,
		binop: 9,
		prefix: !0,
		startsExpr: !0
	}),
	modulo: O(`%`, 10),
	star: O(`*`, 10),
	slash: O(`/`, 10),
	starstar: new D(`**`, { beforeExpr: !0 }),
	coalesce: O(`??`, 1),
	_break: j(`break`),
	_case: j(`case`, k),
	_catch: j(`catch`),
	_continue: j(`continue`),
	_debugger: j(`debugger`),
	_default: j(`default`, k),
	_do: j(`do`, {
		isLoop: !0,
		beforeExpr: !0
	}),
	_else: j(`else`, k),
	_finally: j(`finally`),
	_for: j(`for`, { isLoop: !0 }),
	_function: j(`function`, A),
	_if: j(`if`),
	_return: j(`return`, k),
	_switch: j(`switch`),
	_throw: j(`throw`, k),
	_try: j(`try`),
	_var: j(`var`),
	_const: j(`const`),
	_while: j(`while`, { isLoop: !0 }),
	_with: j(`with`),
	_new: j(`new`, {
		beforeExpr: !0,
		startsExpr: !0
	}),
	_this: j(`this`, A),
	_super: j(`super`, A),
	_class: j(`class`, A),
	_extends: j(`extends`, k),
	_export: j(`export`),
	_import: j(`import`, A),
	_null: j(`null`, A),
	_true: j(`true`, A),
	_false: j(`false`, A),
	_in: j(`in`, {
		beforeExpr: !0,
		binop: 7
	}),
	_instanceof: j(`instanceof`, {
		beforeExpr: !0,
		binop: 7
	}),
	_typeof: j(`typeof`, {
		beforeExpr: !0,
		prefix: !0,
		startsExpr: !0
	}),
	_void: j(`void`, {
		beforeExpr: !0,
		prefix: !0,
		startsExpr: !0
	}),
	_delete: j(`delete`, {
		beforeExpr: !0,
		prefix: !0,
		startsExpr: !0
	})
}, N = /\r\n?|\n|\u2028|\u2029/, sl = new RegExp(N.source, `g`);
function cl(e) {
	return e === 10 || e === 13 || e === 8232 || e === 8233;
}
function ll(e, t, n) {
	n === void 0 && (n = e.length);
	for (var r = t; r < n; r++) {
		var i = e.charCodeAt(r);
		if (cl(i)) return r < n - 1 && i === 13 && e.charCodeAt(r + 1) === 10 ? r + 2 : r + 1;
	}
	return -1;
}
var ul = /[\u1680\u2000-\u200a\u202f\u205f\u3000\ufeff]/, P = /(?:\s|\/\/.*|\/\*[^]*?\*\/)*/g, dl = Object.prototype, fl = dl.hasOwnProperty, pl = dl.toString, ml = Object.hasOwn || (function(e, t) {
	return fl.call(e, t);
}), hl = Array.isArray || (function(e) {
	return pl.call(e) === `[object Array]`;
}), gl = Object.create(null);
function _l(e) {
	return gl[e] || (gl[e] = RegExp(`^(?:` + e.replace(/ /g, `|`) + `)$`));
}
function F(e) {
	return e <= 65535 ? String.fromCharCode(e) : (e -= 65536, String.fromCharCode((e >> 10) + 55296, (e & 1023) + 56320));
}
var eu = /(?:[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF])/, tu = function(e, t) {
	this.line = e, this.column = t;
};
tu.prototype.offset = function(e) {
	return new tu(this.line, this.column + e);
};
var nu = function(e, t, n) {
	this.start = t, this.end = n, e.sourceFile !== null && (this.source = e.sourceFile);
};
function ru(e, t) {
	for (var n = 1, r = 0;;) {
		var i = ll(e, r, t);
		if (i < 0) return new tu(n, t - r);
		++n, r = i;
	}
}
var iu = {
	ecmaVersion: null,
	sourceType: `script`,
	strict: !1,
	onInsertedSemicolon: null,
	onTrailingComma: null,
	allowReserved: null,
	allowReturnOutsideFunction: !1,
	allowImportExportEverywhere: !1,
	allowAwaitOutsideFunction: null,
	allowSuperOutsideMethod: null,
	allowHashBang: !1,
	checkPrivateFields: !0,
	locations: !1,
	startLocation: null,
	onToken: null,
	onComment: null,
	ranges: !1,
	program: null,
	sourceFile: null,
	directSourceFile: null,
	preserveParens: !1
}, au = !1, ou = 1, su = 2, cu = 4, lu = 8, uu = 16, du = 32, fu = 64, pu = 128, mu = 256, hu = 512, gu = 1024, _u = ou | su | mu;
function ed(e, t) {
	return su | (e ? cu : 0) | (t ? lu : 0);
}
var td = 0, nd = 1, rd = 2, id = 3, ad = 4, od = 5, I = function(e, t, n) {
	this.options = e = function(e) {
		var t = {};
		for (var n in iu) t[n] = e && ml(e, n) ? e[n] : iu[n];
		if (t.ecmaVersion === `latest` ? t.ecmaVersion = 1e8 : t.ecmaVersion == null ? (!au && typeof console == `object` && console.warn && (au = !0, console.warn(`Since Acorn 8.0.0, options.ecmaVersion is required.
Defaulting to 2020, but this will stop working in the future.`)), t.ecmaVersion = 11) : t.ecmaVersion >= 2015 && (t.ecmaVersion -= 2009), t.allowReserved ??= t.ecmaVersion < 5, e && e.allowHashBang != null || (t.allowHashBang = t.ecmaVersion >= 14), hl(t.onToken)) {
			var r = t.onToken;
			t.onToken = function(e) {
				return r.push(e);
			};
		}
		if (hl(t.onComment) && (t.onComment = function(e, t) {
			return function(n, r, i, a, o, s) {
				var c = {
					type: n ? `Block` : `Line`,
					value: r,
					start: i,
					end: a
				};
				e.locations && (c.loc = new nu(this, o, s)), e.ranges && (c.range = [i, a]), t.push(c);
			};
		}(t, t.onComment)), t.sourceType === `commonjs` && t.allowAwaitOutsideFunction) throw Error(`Cannot use allowAwaitOutsideFunction with sourceType: commonjs`);
		return t;
	}(e), this.sourceFile = e.sourceFile, this.keywords = _l(tl[e.ecmaVersion >= 6 ? 6 : e.sourceType === `module` ? `5module` : 5]);
	var r = ``;
	e.allowReserved !== !0 && (r = _c[e.ecmaVersion >= 6 ? 6 : e.ecmaVersion === 5 ? 5 : 3], e.sourceType === `module` && (r += ` await`)), this.reservedWords = _l(r);
	var i = (r ? r + ` ` : ``) + _c.strict;
	this.reservedWordsStrict = _l(i), this.reservedWordsStrictBind = _l(i + ` ` + _c.strictBind), this.input = String(t), this.containsEsc = !1, this.pos = n || 0, this.curLine = 1, e.startLocation ? (this.lineStart = this.pos - e.startLocation.column, this.curLine = e.startLocation.line) : n ? (this.lineStart = this.input.lastIndexOf(`
`, n - 1) + 1, this.options.locations && (this.curLine = this.input.slice(0, this.lineStart).split(N).length)) : this.lineStart = 0, this.type = M.eof, this.value = null, this.start = this.end = this.pos, this.startLoc = this.endLoc = this.curPosition(), this.lastTokEndLoc = this.lastTokStartLoc = null, this.lastTokStart = this.lastTokEnd = this.pos, this.context = this.initialContext(), this.exprAllowed = !0, this.inModule = e.sourceType === `module`, this.strict = this.inModule || e.strict === !0 || this.strictDirective(this.pos), this.potentialArrowAt = -1, this.potentialArrowInForAwait = !1, this.yieldPos = this.awaitPos = this.awaitIdentPos = 0, this.labels = [], this.undefinedExports = Object.create(null), this.pos === 0 && e.allowHashBang && this.input.slice(0, 2) === `#!` && this.skipLineComment(2), this.scopeStack = [], this.enterScope(this.options.sourceType === `commonjs` ? su : ou), this.regexpState = null, this.privateNameStack = [];
}, L = {
	inFunction: { configurable: !0 },
	inGenerator: { configurable: !0 },
	inAsync: { configurable: !0 },
	canAwait: { configurable: !0 },
	allowReturn: { configurable: !0 },
	allowSuper: { configurable: !0 },
	allowDirectSuper: { configurable: !0 },
	treatFunctionsAsVar: { configurable: !0 },
	allowNewDotTarget: { configurable: !0 },
	allowUsing: { configurable: !0 },
	inClassStaticBlock: { configurable: !0 }
};
I.prototype.parse = function() {
	var e = this, t = this.options.program || this.startNode();
	return this.nextToken(), this.catchStackOverflow(function() {
		return e.parseTopLevel(t);
	});
}, L.inFunction.get = function() {
	return (this.currentVarScope().flags & su) > 0;
}, L.inGenerator.get = function() {
	return (this.currentVarScope().flags & lu) > 0;
}, L.inAsync.get = function() {
	return (this.currentVarScope().flags & cu) > 0;
}, L.canAwait.get = function() {
	for (var e = this.scopeStack.length - 1; e >= 0; e--) {
		var t = this.scopeStack[e].flags;
		if (t & (mu | hu)) return !1;
		if (t & su) return (t & cu) > 0;
	}
	return this.inModule && this.options.ecmaVersion >= 13 || this.options.allowAwaitOutsideFunction;
}, L.allowReturn.get = function() {
	return !!(this.inFunction || this.options.allowReturnOutsideFunction && this.currentVarScope().flags & ou);
}, L.allowSuper.get = function() {
	return (this.currentThisScope().flags & fu) > 0 || this.options.allowSuperOutsideMethod;
}, L.allowDirectSuper.get = function() {
	return (this.currentThisScope().flags & pu) > 0;
}, L.treatFunctionsAsVar.get = function() {
	return this.treatFunctionsAsVarInScope(this.currentScope());
}, L.allowNewDotTarget.get = function() {
	for (var e = this.scopeStack.length - 1; e >= 0; e--) {
		var t = this.scopeStack[e].flags;
		if (t & (mu | hu) || t & su && !(t & uu)) return !0;
	}
	return !1;
}, L.allowUsing.get = function() {
	var e = this.currentScope().flags;
	return !(e & gu || !this.inModule && e & ou);
}, L.inClassStaticBlock.get = function() {
	return (this.currentVarScope().flags & mu) > 0;
}, I.extend = function() {
	for (var e = [], t = arguments.length; t--;) e[t] = arguments[t];
	for (var n = this, r = 0; r < e.length; r++) n = e[r](n);
	return n;
}, I.parse = function(e, t) {
	return new this(t, e).parse();
}, I.parseExpressionAt = function(e, t, n) {
	var r = new this(n, e, t);
	return r.nextToken(), r.parseExpression();
}, I.tokenizer = function(e, t) {
	return new this(t, e);
}, Object.defineProperties(I.prototype, L);
var R = I.prototype, sd = /^(?:'((?:\\[^]|[^'\\])*?)'|"((?:\\[^]|[^"\\])*?)")/;
function cd(e, t) {
	for (var n = t + 1, r = Math.min(e.input.length, t + 11); n < r;) {
		var i = e.fullCharCodeAt(n);
		if (!E(i, !0)) break;
		n += i <= 65535 ? 1 : 2;
	}
	return n === t + 2 && e.input.slice(t, n) === `in` || n === t + 10 && e.input.slice(t, n) === `instanceof`;
}
R.strictDirective = function(e) {
	if (this.options.ecmaVersion < 5) return !1;
	for (;;) {
		P.lastIndex = e, e += P.exec(this.input)[0].length;
		var t = sd.exec(this.input.slice(e));
		if (!t) return !1;
		if ((t[1] || t[2]) === `use strict`) {
			P.lastIndex = e + t[0].length;
			var n = P.exec(this.input), r = n.index + n[0].length, i = this.input.charAt(r);
			return i === `;` || i === `}` || N.test(n[0]) && !(/[(`.[+\-/*%<>=,?^&]/.test(i) || i === `!` && this.input.charAt(r + 1) === `=` || i === `i` && cd(this, r));
		}
		e += t[0].length, P.lastIndex = e, e += P.exec(this.input)[0].length, this.input[e] === `;` && e++;
	}
}, R.eat = function(e) {
	return this.type === e && (this.next(), !0);
}, R.isContextual = function(e) {
	return this.type === M.name && this.value === e && !this.containsEsc;
}, R.eatContextual = function(e) {
	return this.isContextual(e) ? (this.next(), !0) : !1;
}, R.catchStackOverflow = function(e) {
	try {
		return e();
	} catch (e) {
		if (e instanceof Error && (/\bstack\b.*\b(exceeded|overflow)\b/i.test(e.message) || /\btoo much recursion\b/i.test(e.message))) this.raise(this.start, `Not enough stack space to parse input`);
		else throw e;
	}
}, R.expectContextual = function(e) {
	this.eatContextual(e) || this.unexpected();
}, R.canInsertSemicolon = function() {
	return this.type === M.eof || this.type === M.braceR || N.test(this.input.slice(this.lastTokEnd, this.start));
}, R.insertSemicolon = function() {
	if (this.canInsertSemicolon()) return this.options.onInsertedSemicolon && this.options.onInsertedSemicolon(this.lastTokEnd, this.lastTokEndLoc), !0;
}, R.semicolon = function() {
	!this.eat(M.semi) && !this.insertSemicolon() && this.unexpected();
}, R.afterTrailingComma = function(e, t) {
	if (this.type === e) return this.options.onTrailingComma && this.options.onTrailingComma(this.lastTokStart, this.lastTokStartLoc), t || this.next(), !0;
}, R.expect = function(e) {
	this.eat(e) || this.unexpected();
}, R.unexpected = function(e) {
	this.raise(e ?? this.start, `Unexpected token`);
};
var ld = function() {
	this.shorthandAssign = this.trailingComma = this.parenthesizedAssign = this.parenthesizedBind = this.doubleProto = -1;
};
R.checkPatternErrors = function(e, t) {
	if (e) {
		e.trailingComma > -1 && this.raiseRecoverable(e.trailingComma, `Comma is not permitted after the rest element`);
		var n = t ? e.parenthesizedAssign : e.parenthesizedBind;
		n > -1 && this.raiseRecoverable(n, t ? `Assigning to rvalue` : `Parenthesized pattern`);
	}
}, R.checkExpressionErrors = function(e, t) {
	if (!e) return !1;
	var n = e.shorthandAssign, r = e.doubleProto;
	if (!t) return n >= 0 || r >= 0;
	n >= 0 && this.raise(n, `Shorthand property assignments are valid only in destructuring patterns`), r >= 0 && this.raiseRecoverable(r, `Redefinition of __proto__ property`);
}, R.checkYieldAwaitInDefaultParams = function() {
	this.yieldPos && (!this.awaitPos || this.yieldPos < this.awaitPos) && this.raise(this.yieldPos, `Yield expression cannot be a default value`), this.awaitPos && this.raise(this.awaitPos, `Await expression cannot be a default value`);
}, R.isSimpleAssignTarget = function(e) {
	return e.type === `ParenthesizedExpression` ? this.isSimpleAssignTarget(e.expression) : e.type === `Identifier` || e.type === `MemberExpression`;
};
var z = I.prototype;
z.parseTopLevel = function(e) {
	var t = Object.create(null);
	for (e.body ||= []; this.type !== M.eof;) {
		var n = this.parseStatement(null, !0, t);
		e.body.push(n);
	}
	if (this.inModule) for (var r = 0, i = Object.keys(this.undefinedExports); r < i.length; r += 1) {
		var a = i[r];
		this.raiseRecoverable(this.undefinedExports[a].start, `Export '` + a + `' is not defined`);
	}
	return this.adaptDirectivePrologue(e.body), this.next(), e.sourceType = this.options.sourceType === `commonjs` ? `script` : this.options.sourceType, this.finishNode(e, `Program`);
};
var ud = { kind: `loop` }, dd = { kind: `switch` };
z.isLet = function(e) {
	if (this.options.ecmaVersion < 6 || !this.isContextual(`let`)) return !1;
	P.lastIndex = this.pos;
	var t = P.exec(this.input), n = this.pos + t[0].length, r = this.fullCharCodeAt(n);
	if (r === 91 || r === 92) return !0;
	if (e) return !1;
	if (r === 123) return !0;
	if (T(r)) {
		var i = n;
		do
			n += r <= 65535 ? 1 : 2;
		while (E(r = this.fullCharCodeAt(n)));
		if (r === 92) return !0;
		var a = this.input.slice(i, n);
		if (!nl.test(a)) return !0;
	}
	return !1;
}, z.isAsyncFunction = function() {
	if (this.options.ecmaVersion < 8 || !this.isContextual(`async`)) return !1;
	P.lastIndex = this.pos;
	var e = P.exec(this.input), t = this.pos + e[0].length, n;
	return !N.test(this.input.slice(this.pos, t)) && this.input.slice(t, t + 8) === `function` && (t + 8 === this.input.length || !(E(n = this.fullCharCodeAt(t + 8)) || n === 92));
}, z.isUsingKeyword = function(e, t) {
	if (this.options.ecmaVersion < 17 || !this.isContextual(e ? `await` : `using`)) return !1;
	P.lastIndex = this.pos;
	var n = P.exec(this.input), r = this.pos + n[0].length;
	if (N.test(this.input.slice(this.pos, r))) return !1;
	if (e) {
		var i = r + 5, a;
		if (this.input.slice(r, i) !== `using` || i === this.input.length || E(a = this.fullCharCodeAt(i)) || a === 92) return !1;
		P.lastIndex = i;
		var o = P.exec(this.input);
		if (r = i + o[0].length, o && N.test(this.input.slice(i, r))) return !1;
	}
	var s = this.fullCharCodeAt(r);
	if (!T(s) && s !== 92) return !1;
	var c = r;
	do
		r += s <= 65535 ? 1 : 2;
	while (E(s = this.fullCharCodeAt(r)));
	if (s === 92) return !0;
	var l = this.input.slice(c, r);
	if (nl.test(l)) return !1;
	if (t && !e && l === `of`) {
		P.lastIndex = r;
		var u = P.exec(this.input);
		if (r += u[0].length, this.input.charCodeAt(r) !== 61 || (s = this.input.charCodeAt(r + 1)) === 61 || s === 62) return !1;
	}
	return !0;
}, z.isAwaitUsing = function(e) {
	return this.isUsingKeyword(!0, e);
}, z.isUsing = function(e) {
	return this.isUsingKeyword(!1, e);
}, z.parseStatement = function(e, t, n) {
	var r = this.type, i = this.startNode(), a;
	switch (this.isLet(e) && (r = M._var, a = `let`), r) {
		case M._break:
		case M._continue: return this.parseBreakContinueStatement(i, r.keyword);
		case M._debugger: return this.parseDebuggerStatement(i);
		case M._do: return this.parseDoStatement(i);
		case M._for: return this.parseForStatement(i);
		case M._function: return e && (this.strict || e !== `if` && e !== `label`) && this.options.ecmaVersion >= 6 && this.unexpected(), this.parseFunctionStatement(i, !1, !e);
		case M._class: return e && this.unexpected(), this.parseClass(i, !0);
		case M._if: return this.parseIfStatement(i);
		case M._return: return this.parseReturnStatement(i);
		case M._switch: return this.parseSwitchStatement(i);
		case M._throw: return this.parseThrowStatement(i);
		case M._try: return this.parseTryStatement(i);
		case M._const:
		case M._var: return a ||= this.value, e && a !== `var` && this.unexpected(), this.parseVarStatement(i, a);
		case M._while: return this.parseWhileStatement(i);
		case M._with: return this.parseWithStatement(i);
		case M.braceL: return this.parseBlock(!0, i);
		case M.semi: return this.parseEmptyStatement(i);
		case M._export:
		case M._import:
			if (this.options.ecmaVersion > 10 && r === M._import) {
				P.lastIndex = this.pos;
				var o = P.exec(this.input), s = this.pos + o[0].length, c = this.input.charCodeAt(s);
				if (c === 40 || c === 46) return this.parseExpressionStatement(i, this.parseExpression());
			}
			return this.options.allowImportExportEverywhere || (t || this.raise(this.start, `'import' and 'export' may only appear at the top level`), this.inModule || this.raise(this.start, `'import' and 'export' may appear only with 'sourceType: module'`)), r === M._import ? this.parseImport(i) : this.parseExport(i, n);
		default:
			if (this.isAsyncFunction()) return e && this.unexpected(), this.next(), this.parseFunctionStatement(i, !0, !e);
			var l = this.isAwaitUsing(!1) ? `await using` : this.isUsing(!1) ? `using` : null;
			if (l) return this.allowUsing || this.raise(this.start, "Using declaration cannot appear in the top level when source type is `script` or in the bare case statement"), e && this.raise(this.start, `Using declaration is not allowed in single-statement positions`), l === `await using` && (this.canAwait || this.raise(this.start, `Await using cannot appear outside of async function`), this.next()), this.next(), this.parseVar(i, !1, l), this.semicolon(), this.finishNode(i, `VariableDeclaration`);
			var u = this.value, d = this.parseExpression();
			return r === M.name && d.type === `Identifier` && this.eat(M.colon) ? this.parseLabeledStatement(i, u, d, e) : this.parseExpressionStatement(i, d);
	}
}, z.parseBreakContinueStatement = function(e, t) {
	var n = t === `break`;
	this.next(), this.eat(M.semi) || this.insertSemicolon() ? e.label = null : this.type === M.name ? (e.label = this.parseIdent(), this.semicolon()) : this.unexpected();
	for (var r = 0; r < this.labels.length; ++r) {
		var i = this.labels[r];
		if ((e.label == null || i.name === e.label.name) && (i.kind != null && (n || i.kind === `loop`) || e.label && n)) break;
	}
	return r === this.labels.length && this.raise(e.start, `Unsyntactic ` + t), this.finishNode(e, n ? `BreakStatement` : `ContinueStatement`);
}, z.parseDebuggerStatement = function(e) {
	return this.next(), this.semicolon(), this.finishNode(e, `DebuggerStatement`);
}, z.parseDoStatement = function(e) {
	return this.next(), this.labels.push(ud), e.body = this.parseStatement(`do`), this.labels.pop(), this.expect(M._while), e.test = this.parseParenExpression(), this.options.ecmaVersion >= 6 ? this.eat(M.semi) : this.semicolon(), this.finishNode(e, `DoWhileStatement`);
}, z.parseForStatement = function(e) {
	this.next();
	var t = this.options.ecmaVersion >= 9 && this.canAwait && this.eatContextual(`await`) ? this.lastTokStart : -1;
	if (this.labels.push(ud), this.enterScope(0), this.expect(M.parenL), this.type === M.semi) return t > -1 && this.unexpected(t), this.parseFor(e, null);
	var n = this.isLet();
	if (this.type === M._var || this.type === M._const || n) {
		var r = this.startNode(), i = n ? `let` : this.value;
		return this.next(), this.parseVar(r, !0, i), this.finishNode(r, `VariableDeclaration`), this.parseForAfterInit(e, r, t);
	}
	var a = this.isContextual(`let`), o = !1, s = this.isUsing(!0) ? `using` : this.isAwaitUsing(!0) ? `await using` : null;
	if (s) {
		var c = this.startNode();
		return this.next(), s === `await using` && (this.canAwait || this.raise(this.start, `Await using cannot appear outside of async function`), this.next()), this.parseVar(c, !0, s), this.finishNode(c, `VariableDeclaration`), this.parseForAfterInit(e, c, t);
	}
	var l = this.containsEsc, u = new ld(), d = this.start, f = t > -1 ? this.parseExprSubscripts(u, `await`) : this.parseExpression(!0, u);
	return this.type === M._in || (o = this.options.ecmaVersion >= 6 && this.isContextual(`of`)) ? (t > -1 ? (this.type === M._in && this.unexpected(t), e.await = !0) : o && this.options.ecmaVersion >= 8 && (f.start === d && !l && f.type === `Identifier` && f.name === `async` ? this.unexpected() : this.options.ecmaVersion >= 9 && (e.await = !1)), a && o && this.raise(f.start, `The left-hand side of a for-of loop may not start with 'let'.`), this.toAssignable(f, !1, u), this.checkLValPattern(f), this.parseForIn(e, f)) : (this.checkExpressionErrors(u, !0), t > -1 && this.unexpected(t), this.parseFor(e, f));
}, z.parseForAfterInit = function(e, t, n) {
	return (this.type === M._in || this.options.ecmaVersion >= 6 && this.isContextual(`of`)) && t.declarations.length === 1 ? (this.type === M._in ? (t.kind !== `using` && t.kind !== `await using` || t.declarations[0].init || this.raise(this.start, `Using declaration is not allowed in for-in loops`), this.options.ecmaVersion >= 9 && n > -1 && this.unexpected(n)) : this.options.ecmaVersion >= 9 && (e.await = n > -1), this.parseForIn(e, t)) : (n > -1 && this.unexpected(n), this.parseFor(e, t));
}, z.parseFunctionStatement = function(e, t, n) {
	return this.next(), this.parseFunction(e, pd | (n ? 0 : md), !1, t);
}, z.parseIfStatement = function(e) {
	return this.next(), e.test = this.parseParenExpression(), e.consequent = this.parseStatement(`if`), e.alternate = this.eat(M._else) ? this.parseStatement(`if`) : null, this.finishNode(e, `IfStatement`);
}, z.parseReturnStatement = function(e) {
	return this.allowReturn || this.raise(this.start, `'return' outside of function`), this.next(), this.eat(M.semi) || this.insertSemicolon() ? e.argument = null : (e.argument = this.parseExpression(), this.semicolon()), this.finishNode(e, `ReturnStatement`);
}, z.parseSwitchStatement = function(e) {
	this.next(), e.discriminant = this.parseParenExpression(), e.cases = [], this.expect(M.braceL), this.labels.push(dd), this.enterScope(gu);
	for (var t, n = !1; this.type !== M.braceR;) if (this.type === M._case || this.type === M._default) {
		var r = this.type === M._case;
		t && this.finishNode(t, `SwitchCase`), e.cases.push(t = this.startNode()), t.consequent = [], this.next(), r ? t.test = this.parseExpression() : (n && this.raiseRecoverable(this.lastTokStart, `Multiple default clauses`), n = !0, t.test = null), this.expect(M.colon);
	} else t || this.unexpected(), t.consequent.push(this.parseStatement(null));
	return this.exitScope(), t && this.finishNode(t, `SwitchCase`), this.next(), this.labels.pop(), this.finishNode(e, `SwitchStatement`);
}, z.parseThrowStatement = function(e) {
	return this.next(), N.test(this.input.slice(this.lastTokEnd, this.start)) && this.raise(this.lastTokEnd, `Illegal newline after throw`), e.argument = this.parseExpression(), this.semicolon(), this.finishNode(e, `ThrowStatement`);
};
var fd = [];
z.parseCatchClauseParam = function() {
	var e = this.parseBindingAtom(), t = e.type === `Identifier`;
	return this.enterScope(t ? du : 0), this.checkLValPattern(e, t ? ad : rd), this.expect(M.parenR), e;
}, z.parseTryStatement = function(e) {
	if (this.next(), e.block = this.parseBlock(), e.handler = null, this.type === M._catch) {
		var t = this.startNode();
		this.next(), this.eat(M.parenL) ? t.param = this.parseCatchClauseParam() : (this.options.ecmaVersion < 10 && this.unexpected(), t.param = null, this.enterScope(0)), t.body = this.parseBlock(!1), this.exitScope(), e.handler = this.finishNode(t, `CatchClause`);
	}
	return e.finalizer = this.eat(M._finally) ? this.parseBlock() : null, !e.handler && !e.finalizer && this.raise(e.start, `Missing catch or finally clause`), this.finishNode(e, `TryStatement`);
}, z.parseVarStatement = function(e, t, n) {
	return this.next(), this.parseVar(e, !1, t, n), this.semicolon(), this.finishNode(e, `VariableDeclaration`);
}, z.parseWhileStatement = function(e) {
	return this.next(), e.test = this.parseParenExpression(), this.labels.push(ud), e.body = this.parseStatement(`while`), this.labels.pop(), this.finishNode(e, `WhileStatement`);
}, z.parseWithStatement = function(e) {
	return this.strict && this.raise(this.start, `'with' in strict mode`), this.next(), e.object = this.parseParenExpression(), e.body = this.parseStatement(`with`), this.finishNode(e, `WithStatement`);
}, z.parseEmptyStatement = function(e) {
	return this.next(), this.finishNode(e, `EmptyStatement`);
}, z.parseLabeledStatement = function(e, t, n, r) {
	for (var i = 0, a = this.labels; i < a.length; i += 1) a[i].name === t && this.raise(n.start, `Label '` + t + `' is already declared`);
	for (var o = this.type.isLoop ? `loop` : this.type === M._switch ? `switch` : null, s = this.labels.length - 1; s >= 0; s--) {
		var c = this.labels[s];
		if (c.statementStart === e.start) c.statementStart = this.start, c.kind = o;
		else break;
	}
	return this.labels.push({
		name: t,
		kind: o,
		statementStart: this.start
	}), e.body = this.parseStatement(r ? r.indexOf(`label`) === -1 ? r + `label` : r : `label`), this.labels.pop(), e.label = n, this.finishNode(e, `LabeledStatement`);
}, z.parseExpressionStatement = function(e, t) {
	return e.expression = t, this.semicolon(), this.finishNode(e, `ExpressionStatement`);
}, z.parseBlock = function(e, t, n) {
	for (e === void 0 && (e = !0), t === void 0 && (t = this.startNode()), t.body = [], this.expect(M.braceL), e && this.enterScope(0); this.type !== M.braceR;) {
		var r = this.parseStatement(null);
		t.body.push(r);
	}
	return n && (this.strict = !1), this.next(), e && this.exitScope(), this.finishNode(t, `BlockStatement`);
}, z.parseFor = function(e, t) {
	return e.init = t, this.expect(M.semi), e.test = this.type === M.semi ? null : this.parseExpression(), this.expect(M.semi), e.update = this.type === M.parenR ? null : this.parseExpression(), this.expect(M.parenR), e.body = this.parseStatement(`for`), this.exitScope(), this.labels.pop(), this.finishNode(e, `ForStatement`);
}, z.parseForIn = function(e, t) {
	var n = this.type === M._in;
	return this.next(), t.type === `VariableDeclaration` && t.declarations[0].init != null && (!n || this.options.ecmaVersion < 8 || this.strict || t.kind !== `var` || t.declarations[0].id.type !== `Identifier`) && this.raise(t.start, (n ? `for-in` : `for-of`) + ` loop variable declaration may not have an initializer`), e.left = t, e.right = n ? this.parseExpression() : this.parseMaybeAssign(), this.expect(M.parenR), e.body = this.parseStatement(`for`), this.exitScope(), this.labels.pop(), this.finishNode(e, n ? `ForInStatement` : `ForOfStatement`);
}, z.parseVar = function(e, t, n, r) {
	for (e.declarations = [], e.kind = n;;) {
		var i = this.startNode();
		if (this.parseVarId(i, n), this.eat(M.eq) ? i.init = this.parseMaybeAssign(t) : !r && n === `const` && !(this.type === M._in || this.options.ecmaVersion >= 6 && this.isContextual(`of`)) ? this.unexpected() : !r && (n === `using` || n === `await using`) && this.options.ecmaVersion >= 17 && this.type !== M._in && !this.isContextual(`of`) ? this.raise(this.lastTokEnd, `Missing initializer in ` + n + ` declaration`) : !r && i.id.type !== `Identifier` && (!t || this.type !== M._in && !this.isContextual(`of`)) ? this.raise(this.lastTokEnd, `Complex binding patterns require an initialization value`) : i.init = null, e.declarations.push(this.finishNode(i, `VariableDeclarator`)), !this.eat(M.comma)) break;
	}
	return e;
}, z.parseVarId = function(e, t) {
	e.id = t === `using` || t === `await using` ? this.parseIdent() : this.parseBindingAtom(), this.checkLValPattern(e.id, t === `var` ? nd : rd, !1);
};
var pd = 1, md = 2, hd = 4;
function gd(e, t) {
	var n = t.key.name, r = e[n], i = `true`;
	return t.type === `MethodDefinition` && (t.kind === `get` || t.kind === `set`) && (i = (t.static ? `s` : `i`) + t.kind), r === `iget` && i === `iset` || r === `iset` && i === `iget` || r === `sget` && i === `sset` || r === `sset` && i === `sget` ? (e[n] = `true`, !1) : r ? !0 : (e[n] = i, !1);
}
function _d(e, t) {
	var n = e.computed, r = e.key;
	return !n && (r.type === `Identifier` && r.name === t || r.type === `Literal` && r.value === t);
}
z.parseFunction = function(e, t, n, r, i) {
	this.initFunction(e), (this.options.ecmaVersion >= 9 || this.options.ecmaVersion >= 6 && !r) && (this.type === M.star && t & md && this.unexpected(), e.generator = this.eat(M.star)), this.options.ecmaVersion >= 8 && (e.async = !!r), t & pd && (e.id = t & hd && this.type !== M.name ? null : this.parseIdent(), e.id && !(t & md) && this.checkLValSimple(e.id, this.strict || e.generator || e.async ? this.treatFunctionsAsVar ? nd : rd : id));
	var a = this.yieldPos, o = this.awaitPos, s = this.awaitIdentPos;
	return this.yieldPos = 0, this.awaitPos = 0, this.awaitIdentPos = 0, this.enterScope(ed(e.async, e.generator)), t & pd || (e.id = this.type === M.name ? this.parseIdent() : null), this.parseFunctionParams(e), this.parseFunctionBody(e, n, !1, i), this.yieldPos = a, this.awaitPos = o, this.awaitIdentPos = s, this.finishNode(e, t & pd ? `FunctionDeclaration` : `FunctionExpression`);
}, z.parseFunctionParams = function(e) {
	this.expect(M.parenL), e.params = this.parseBindingList(M.parenR, !1, this.options.ecmaVersion >= 8), this.checkYieldAwaitInDefaultParams();
}, z.parseClass = function(e, t) {
	this.next();
	var n = this.strict;
	this.strict = !0, this.parseClassId(e, t), this.parseClassSuper(e);
	var r = this.enterClassBody(), i = this.startNode(), a = !1;
	for (i.body = [], this.expect(M.braceL); this.type !== M.braceR;) {
		var o = this.parseClassElement(e.superClass !== null);
		o && (i.body.push(o), o.type === `MethodDefinition` && o.kind === `constructor` ? (a && this.raiseRecoverable(o.start, `Duplicate constructor in the same class`), a = !0) : o.key && o.key.type === `PrivateIdentifier` && gd(r, o) && this.raiseRecoverable(o.key.start, `Identifier '#` + o.key.name + `' has already been declared`));
	}
	return this.strict = n, this.next(), e.body = this.finishNode(i, `ClassBody`), this.exitClassBody(), this.finishNode(e, t ? `ClassDeclaration` : `ClassExpression`);
}, z.parseClassElement = function(e) {
	if (this.eat(M.semi)) return null;
	var t = this.options.ecmaVersion, n = this.startNode(), r = ``, i = !1, a = !1, o = `method`, s = !1;
	if (this.eatContextual(`static`)) {
		if (t >= 13 && this.eat(M.braceL)) return this.parseClassStaticBlock(n), n;
		this.isClassElementNameStart() || this.type === M.star ? s = !0 : r = `static`;
	}
	if (n.static = s, !r && t >= 8 && this.eatContextual(`async`) && ((this.isClassElementNameStart() || this.type === M.star) && !this.canInsertSemicolon() ? a = !0 : r = `async`), !r && (t >= 9 || !a) && this.eat(M.star) && (i = !0), !r && !a && !i) {
		var c = this.value;
		(this.eatContextual(`get`) || this.eatContextual(`set`)) && (this.isClassElementNameStart() ? o = c : r = c);
	}
	if (r ? (n.computed = !1, n.key = this.startNodeAt(this.lastTokStart, this.lastTokStartLoc), n.key.name = r, this.finishNode(n.key, `Identifier`)) : this.parseClassElementName(n), t < 13 || this.type === M.parenL || o !== `method` || i || a) {
		var l = !n.static && _d(n, `constructor`), u = l && e;
		l && o !== `method` && this.raise(n.key.start, `Constructor can't have get/set modifier`), n.kind = l ? `constructor` : o, this.parseClassMethod(n, i, a, u);
	} else this.parseClassField(n);
	return n;
}, z.isClassElementNameStart = function() {
	return this.type === M.name || this.type === M.privateId || this.type === M.num || this.type === M.string || this.type === M.bracketL || this.type.keyword;
}, z.parseClassElementName = function(e) {
	this.type === M.privateId ? (this.value === `constructor` && this.raise(this.start, `Classes can't have an element named '#constructor'`), e.computed = !1, e.key = this.parsePrivateIdent()) : this.parsePropertyName(e);
}, z.parseClassMethod = function(e, t, n, r) {
	var i = e.key;
	e.kind === `constructor` ? (t && this.raise(i.start, `Constructor can't be a generator`), n && this.raise(i.start, `Constructor can't be an async method`)) : e.static && _d(e, `prototype`) && this.raise(i.start, `Classes may not have a static property named prototype`);
	var a = e.value = this.parseMethod(t, n, r);
	return e.kind === `get` && a.params.length !== 0 && this.raiseRecoverable(a.start, `getter should have no params`), e.kind === `set` && a.params.length !== 1 && this.raiseRecoverable(a.start, `setter should have exactly one param`), e.kind === `set` && a.params[0].type === `RestElement` && this.raiseRecoverable(a.params[0].start, `Setter cannot use rest params`), this.finishNode(e, `MethodDefinition`);
}, z.parseClassField = function(e) {
	return _d(e, `constructor`) ? this.raise(e.key.start, `Classes can't have a field named 'constructor'`) : e.static && _d(e, `prototype`) && this.raise(e.key.start, `Classes can't have a static field named 'prototype'`), this.eat(M.eq) ? (this.enterScope(hu | fu), e.value = this.parseMaybeAssign(), this.exitScope()) : e.value = null, this.semicolon(), this.finishNode(e, `PropertyDefinition`);
}, z.parseClassStaticBlock = function(e) {
	e.body = [];
	var t = this.labels;
	for (this.labels = [], this.enterScope(mu | fu); this.type !== M.braceR;) {
		var n = this.parseStatement(null);
		e.body.push(n);
	}
	return this.next(), this.exitScope(), this.labels = t, this.finishNode(e, `StaticBlock`);
}, z.parseClassId = function(e, t) {
	this.type === M.name ? (e.id = this.parseIdent(), t && this.checkLValSimple(e.id, rd, !1)) : (t === !0 && this.unexpected(), e.id = null);
}, z.parseClassSuper = function(e) {
	e.superClass = this.eat(M._extends) ? this.parseExprSubscripts(null, !1) : null;
}, z.enterClassBody = function() {
	var e = {
		declared: Object.create(null),
		used: []
	};
	return this.privateNameStack.push(e), e.declared;
}, z.exitClassBody = function() {
	var e = this.privateNameStack.pop(), t = e.declared, n = e.used;
	if (this.options.checkPrivateFields) for (var r = this.privateNameStack.length, i = r === 0 ? null : this.privateNameStack[r - 1], a = 0; a < n.length; ++a) {
		var o = n[a];
		ml(t, o.name) || (i ? i.used.push(o) : this.raiseRecoverable(o.start, `Private field '#` + o.name + `' must be declared in an enclosing class`));
	}
}, z.parseExportAllDeclaration = function(e, t) {
	return this.options.ecmaVersion >= 11 && (this.eatContextual(`as`) ? (e.exported = this.parseModuleExportName(), this.checkExport(t, e.exported, this.lastTokStart)) : e.exported = null), this.expectContextual(`from`), this.type !== M.string && this.unexpected(), e.source = this.parseExprAtom(), this.options.ecmaVersion >= 16 && (e.attributes = this.parseWithClause()), this.semicolon(), this.finishNode(e, `ExportAllDeclaration`);
}, z.parseExport = function(e, t) {
	if (this.next(), this.eat(M.star)) return this.parseExportAllDeclaration(e, t);
	if (this.eat(M._default)) return this.checkExport(t, `default`, this.lastTokStart), e.declaration = this.parseExportDefaultDeclaration(), this.finishNode(e, `ExportDefaultDeclaration`);
	if (this.shouldParseExportStatement()) e.declaration = this.parseExportDeclaration(e), e.declaration.type === `VariableDeclaration` ? this.checkVariableExport(t, e.declaration.declarations) : this.checkExport(t, e.declaration.id, e.declaration.id.start), e.specifiers = [], e.source = null, this.options.ecmaVersion >= 16 && (e.attributes = []);
	else {
		if (e.declaration = null, e.specifiers = this.parseExportSpecifiers(t), this.eatContextual(`from`)) this.type !== M.string && this.unexpected(), e.source = this.parseExprAtom(), this.options.ecmaVersion >= 16 && (e.attributes = this.parseWithClause());
		else {
			for (var n = 0, r = e.specifiers; n < r.length; n += 1) {
				var i = r[n];
				this.checkUnreserved(i.local), this.checkLocalExport(i.local), i.local.type === `Literal` && this.raise(i.local.start, "A string literal cannot be used as an exported binding without `from`.");
			}
			e.source = null, this.options.ecmaVersion >= 16 && (e.attributes = []);
		}
		this.semicolon();
	}
	return this.finishNode(e, `ExportNamedDeclaration`);
}, z.parseExportDeclaration = function(e) {
	return this.parseStatement(null);
}, z.parseExportDefaultDeclaration = function() {
	var e;
	if (this.type === M._function || (e = this.isAsyncFunction())) {
		var t = this.startNode();
		return this.next(), e && this.next(), this.parseFunction(t, pd | hd, !1, e);
	}
	if (this.type === M._class) {
		var n = this.startNode();
		return this.parseClass(n, `nullableID`);
	}
	var r = this.parseMaybeAssign();
	return this.semicolon(), r;
}, z.checkExport = function(e, t, n) {
	e && (typeof t != `string` && (t = t.type === `Identifier` ? t.name : t.value), ml(e, t) && this.raiseRecoverable(n, `Duplicate export '` + t + `'`), e[t] = !0);
}, z.checkPatternExport = function(e, t) {
	var n = t.type;
	if (n === `Identifier`) this.checkExport(e, t, t.start);
	else if (n === `ObjectPattern`) for (var r = 0, i = t.properties; r < i.length; r += 1) {
		var a = i[r];
		this.checkPatternExport(e, a);
	}
	else if (n === `ArrayPattern`) for (var o = 0, s = t.elements; o < s.length; o += 1) {
		var c = s[o];
		c && this.checkPatternExport(e, c);
	}
	else n === `Property` ? this.checkPatternExport(e, t.value) : n === `AssignmentPattern` ? this.checkPatternExport(e, t.left) : n === `RestElement` && this.checkPatternExport(e, t.argument);
}, z.checkVariableExport = function(e, t) {
	if (e) for (var n = 0, r = t; n < r.length; n += 1) {
		var i = r[n];
		this.checkPatternExport(e, i.id);
	}
}, z.shouldParseExportStatement = function() {
	return this.type.keyword === `var` || this.type.keyword === `const` || this.type.keyword === `class` || this.type.keyword === `function` || this.isLet() || this.isAsyncFunction();
}, z.parseExportSpecifier = function(e) {
	var t = this.startNode();
	return t.local = this.parseModuleExportName(), t.exported = this.eatContextual(`as`) ? this.parseModuleExportName() : t.local, this.checkExport(e, t.exported, t.exported.start), this.finishNode(t, `ExportSpecifier`);
}, z.parseExportSpecifiers = function(e) {
	var t = [], n = !0;
	for (this.expect(M.braceL); !this.eat(M.braceR);) {
		if (n) n = !1;
		else if (this.expect(M.comma), this.afterTrailingComma(M.braceR)) break;
		t.push(this.parseExportSpecifier(e));
	}
	return t;
}, z.parseImport = function(e) {
	return this.next(), this.type === M.string ? (e.specifiers = fd, e.source = this.parseExprAtom()) : (e.specifiers = this.parseImportSpecifiers(), this.expectContextual(`from`), e.source = this.type === M.string ? this.parseExprAtom() : this.unexpected()), this.options.ecmaVersion >= 16 && (e.attributes = this.parseWithClause()), this.semicolon(), this.finishNode(e, `ImportDeclaration`);
}, z.parseImportSpecifier = function() {
	var e = this.startNode();
	return e.imported = this.parseModuleExportName(), this.eatContextual(`as`) ? e.local = this.parseIdent() : (this.checkUnreserved(e.imported), e.local = e.imported), this.checkLValSimple(e.local, rd), this.finishNode(e, `ImportSpecifier`);
}, z.parseImportDefaultSpecifier = function() {
	var e = this.startNode();
	return e.local = this.parseIdent(), this.checkLValSimple(e.local, rd), this.finishNode(e, `ImportDefaultSpecifier`);
}, z.parseImportNamespaceSpecifier = function() {
	var e = this.startNode();
	return this.next(), this.expectContextual(`as`), e.local = this.parseIdent(), this.checkLValSimple(e.local, rd), this.finishNode(e, `ImportNamespaceSpecifier`);
}, z.parseImportSpecifiers = function() {
	var e = [], t = !0;
	if (this.type === M.name && (e.push(this.parseImportDefaultSpecifier()), !this.eat(M.comma))) return e;
	if (this.type === M.star) return e.push(this.parseImportNamespaceSpecifier()), e;
	for (this.expect(M.braceL); !this.eat(M.braceR);) {
		if (t) t = !1;
		else if (this.expect(M.comma), this.afterTrailingComma(M.braceR)) break;
		e.push(this.parseImportSpecifier());
	}
	return e;
}, z.parseWithClause = function() {
	var e = [];
	if (!this.eat(M._with)) return e;
	this.expect(M.braceL);
	for (var t = {}, n = !0; !this.eat(M.braceR);) {
		if (n) n = !1;
		else if (this.expect(M.comma), this.afterTrailingComma(M.braceR)) break;
		var r = this.parseImportAttribute(), i = r.key.type === `Identifier` ? r.key.name : r.key.value;
		ml(t, i) && this.raiseRecoverable(r.key.start, `Duplicate attribute key '` + i + `'`), t[i] = !0, e.push(r);
	}
	return e;
}, z.parseImportAttribute = function() {
	var e = this.startNode();
	return e.key = this.type === M.string ? this.parseExprAtom() : this.parseIdent(this.options.allowReserved !== `never`), this.expect(M.colon), this.type !== M.string && this.unexpected(), e.value = this.parseExprAtom(), this.finishNode(e, `ImportAttribute`);
}, z.parseModuleExportName = function() {
	if (this.options.ecmaVersion >= 13 && this.type === M.string) {
		var e = this.parseLiteral(this.value);
		return eu.test(e.value) && this.raise(e.start, `An export name cannot include a lone surrogate.`), e;
	}
	return this.parseIdent(!0);
}, z.adaptDirectivePrologue = function(e) {
	for (var t = 0; t < e.length && this.isDirectiveCandidate(e[t]); ++t) e[t].directive = e[t].expression.raw.slice(1, -1);
}, z.isDirectiveCandidate = function(e) {
	return this.options.ecmaVersion >= 5 && e.type === `ExpressionStatement` && e.expression.type === `Literal` && typeof e.expression.value == `string` && (this.input[e.start] === `"` || this.input[e.start] === `'`);
};
var B = I.prototype;
B.toAssignable = function(e, t, n) {
	if (this.options.ecmaVersion >= 6 && e) switch (e.type) {
		case `Identifier`:
			this.inAsync && e.name === `await` && this.raise(e.start, `Cannot use 'await' as identifier inside an async function`);
			break;
		case `ObjectPattern`:
		case `ArrayPattern`:
		case `AssignmentPattern`:
		case `RestElement`: break;
		case `ObjectExpression`:
			e.type = `ObjectPattern`, n && this.checkPatternErrors(n, !0);
			for (var r = 0, i = e.properties; r < i.length; r += 1) {
				var a = i[r];
				this.toAssignable(a, t), a.type === `RestElement` && (a.argument.type === `ArrayPattern` || a.argument.type === `ObjectPattern`) && this.raise(a.argument.start, `Unexpected token`);
			}
			break;
		case `Property`:
			e.kind !== `init` && this.raise(e.key.start, `Object pattern can't contain getter or setter`), this.toAssignable(e.value, t);
			break;
		case `ArrayExpression`:
			e.type = `ArrayPattern`, n && this.checkPatternErrors(n, !0), this.toAssignableList(e.elements, t);
			break;
		case `SpreadElement`:
			e.type = `RestElement`, this.toAssignable(e.argument, t), e.argument.type === `AssignmentPattern` && this.raise(e.argument.start, `Rest elements cannot have a default value`);
			break;
		case `AssignmentExpression`:
			e.operator !== `=` && this.raise(e.left.end, `Only '=' operator can be used for specifying default value.`), e.type = `AssignmentPattern`, delete e.operator, this.toAssignable(e.left, t);
			break;
		case `ParenthesizedExpression`:
			this.toAssignable(e.expression, t, n);
			break;
		case `ChainExpression`:
			this.raiseRecoverable(e.start, `Optional chaining cannot appear in left-hand side`);
			break;
		case `MemberExpression`: if (!t) break;
		default: this.raise(e.start, `Assigning to rvalue`);
	}
	else n && this.checkPatternErrors(n, !0);
	return e;
}, B.toAssignableList = function(e, t) {
	for (var n = e.length, r = 0; r < n; r++) {
		var i = e[r];
		i && this.toAssignable(i, t);
	}
	if (n) {
		var a = e[n - 1];
		this.options.ecmaVersion === 6 && t && a && a.type === `RestElement` && a.argument.type !== `Identifier` && this.unexpected(a.argument.start);
	}
	return e;
}, B.parseSpread = function(e) {
	var t = this.startNode();
	return this.next(), t.argument = this.parseMaybeAssign(!1, e), this.finishNode(t, `SpreadElement`);
}, B.parseRestBinding = function() {
	var e = this.startNode();
	return this.next(), this.options.ecmaVersion === 6 && this.type !== M.name && this.unexpected(), e.argument = this.parseBindingAtom(), this.finishNode(e, `RestElement`);
}, B.parseBindingAtom = function() {
	if (this.options.ecmaVersion >= 6) switch (this.type) {
		case M.bracketL:
			var e = this.startNode();
			return this.next(), e.elements = this.parseBindingList(M.bracketR, !0, !0), this.finishNode(e, `ArrayPattern`);
		case M.braceL: return this.parseObj(!0);
	}
	return this.parseIdent();
}, B.parseBindingList = function(e, t, n, r) {
	for (var i = [], a = !0; !this.eat(e);) if (a ? a = !1 : this.expect(M.comma), t && this.type === M.comma) i.push(null);
	else if (n && this.afterTrailingComma(e)) break;
	else if (this.type === M.ellipsis) {
		var o = this.parseRestBinding();
		this.parseBindingListItem(o), i.push(o), this.type === M.comma && this.raiseRecoverable(this.start, `Comma is not permitted after the rest element`), this.expect(e);
		break;
	} else i.push(this.parseAssignableListItem(r));
	return i;
}, B.parseAssignableListItem = function(e) {
	var t = this.parseMaybeDefault(this.start, this.startLoc);
	return this.parseBindingListItem(t), t;
}, B.parseBindingListItem = function(e) {
	return e;
}, B.parseMaybeDefault = function(e, t, n) {
	if (n ||= this.parseBindingAtom(), this.options.ecmaVersion < 6 || !this.eat(M.eq)) return n;
	var r = this.startNodeAt(e, t);
	return r.left = n, r.right = this.parseMaybeAssign(), this.finishNode(r, `AssignmentPattern`);
}, B.checkLValSimple = function(e, t, n) {
	t === void 0 && (t = td);
	var r = t !== td;
	switch (e.type) {
		case `Identifier`:
			this.strict && this.reservedWordsStrictBind.test(e.name) && this.raiseRecoverable(e.start, (r ? `Binding ` : `Assigning to `) + e.name + ` in strict mode`), r && (t === rd && e.name === `let` && this.raiseRecoverable(e.start, `let is disallowed as a lexically bound name`), n && (ml(n, e.name) && this.raiseRecoverable(e.start, `Argument name clash`), n[e.name] = !0), t !== od && this.declareName(e.name, t, e.start));
			break;
		case `ChainExpression`:
			this.raiseRecoverable(e.start, `Optional chaining cannot appear in left-hand side`);
			break;
		case `MemberExpression`:
			r && this.raiseRecoverable(e.start, `Binding member expression`);
			break;
		case `ParenthesizedExpression`: return r && this.raiseRecoverable(e.start, `Binding parenthesized expression`), this.checkLValSimple(e.expression, t, n);
		default: this.raise(e.start, (r ? `Binding` : `Assigning to`) + ` rvalue`);
	}
}, B.checkLValPattern = function(e, t, n) {
	switch (t === void 0 && (t = td), e.type) {
		case `ObjectPattern`:
			for (var r = 0, i = e.properties; r < i.length; r += 1) {
				var a = i[r];
				this.checkLValInnerPattern(a, t, n);
			}
			break;
		case `ArrayPattern`:
			for (var o = 0, s = e.elements; o < s.length; o += 1) {
				var c = s[o];
				c && this.checkLValInnerPattern(c, t, n);
			}
			break;
		default: this.checkLValSimple(e, t, n);
	}
}, B.checkLValInnerPattern = function(e, t, n) {
	switch (t === void 0 && (t = td), e.type) {
		case `Property`:
			this.checkLValInnerPattern(e.value, t, n);
			break;
		case `AssignmentPattern`:
			this.checkLValPattern(e.left, t, n);
			break;
		case `RestElement`:
			this.checkLValPattern(e.argument, t, n);
			break;
		default: this.checkLValPattern(e, t, n);
	}
};
var b = function(e, t, n, r, i) {
	this.token = e, this.isExpr = !!t, this.preserveSpace = !!n, this.override = r, this.generator = !!i;
}, H = {
	b_stat: new b(`{`, !1),
	b_expr: new b(`{`, !0),
	b_tmpl: new b("${", !1),
	p_stat: new b(`(`, !1),
	p_expr: new b(`(`, !0),
	q_tmpl: new b("`", !0, !0, function(e) {
		return e.tryReadTemplateToken();
	}),
	f_stat: new b(`function`, !1),
	f_expr: new b(`function`, !0),
	f_expr_gen: new b(`function`, !0, !1, null, !0),
	f_gen: new b(`function`, !1, !1, null, !0)
}, ef = I.prototype;
ef.initialContext = function() {
	return [H.b_stat];
}, ef.curContext = function() {
	return this.context[this.context.length - 1];
}, ef.braceIsBlock = function(e) {
	var t = this.curContext();
	return t === H.f_expr || t === H.f_stat ? !0 : e === M.colon && (t === H.b_stat || t === H.b_expr) ? !t.isExpr : e === M._return || e === M.name && this.exprAllowed ? N.test(this.input.slice(this.lastTokEnd, this.start)) : e === M._else || e === M.semi || e === M.eof || e === M.parenR || e === M.arrow ? !0 : e === M.braceL ? t === H.b_stat : e === M._var || e === M._const || e === M.name ? !1 : !this.exprAllowed;
}, ef.inGeneratorContext = function() {
	for (var e = this.context.length - 1; e >= 1; e--) {
		var t = this.context[e];
		if (t.token === `function`) return t.generator;
	}
	return !1;
}, ef.updateContext = function(e) {
	var t, n = this.type;
	n.keyword && e === M.dot ? this.exprAllowed = !1 : (t = n.updateContext) ? t.call(this, e) : this.exprAllowed = n.beforeExpr;
}, ef.overrideContext = function(e) {
	this.curContext() !== e && (this.context[this.context.length - 1] = e);
}, M.parenR.updateContext = M.braceR.updateContext = function() {
	if (this.context.length === 1) this.exprAllowed = !0;
	else {
		var e = this.context.pop();
		e === H.b_stat && this.curContext().token === `function` && (e = this.context.pop()), this.exprAllowed = !e.isExpr;
	}
}, M.braceL.updateContext = function(e) {
	this.context.push(this.braceIsBlock(e) ? H.b_stat : H.b_expr), this.exprAllowed = !0;
}, M.dollarBraceL.updateContext = function() {
	this.context.push(H.b_tmpl), this.exprAllowed = !0;
}, M.parenL.updateContext = function(e) {
	var t = e === M._if || e === M._for || e === M._with || e === M._while;
	this.context.push(t ? H.p_stat : H.p_expr), this.exprAllowed = !0;
}, M.incDec.updateContext = function() {}, M._function.updateContext = M._class.updateContext = function(e) {
	e.beforeExpr && e !== M._else && (e !== M.semi || this.curContext() === H.p_stat) && !(e === M._return && N.test(this.input.slice(this.lastTokEnd, this.start))) && (e !== M.colon && e !== M.braceL || this.curContext() !== H.b_stat) ? this.context.push(H.f_expr) : this.context.push(H.f_stat), this.exprAllowed = !1;
}, M.colon.updateContext = function() {
	this.curContext().token === `function` && this.context.pop(), this.exprAllowed = !0;
}, M.backQuote.updateContext = function() {
	this.curContext() === H.q_tmpl ? this.context.pop() : this.context.push(H.q_tmpl), this.exprAllowed = !1;
}, M.star.updateContext = function(e) {
	if (e === M._function) {
		var t = this.context.length - 1;
		this.context[t] === H.f_expr ? this.context[t] = H.f_expr_gen : this.context[t] = H.f_gen;
	}
	this.exprAllowed = !0;
}, M.name.updateContext = function(e) {
	var t = !1;
	this.options.ecmaVersion >= 6 && e !== M.dot && (this.value === `of` && !this.exprAllowed || this.value === `yield` && this.inGeneratorContext()) && (t = !0), this.exprAllowed = t;
};
var U = I.prototype;
function tf(e) {
	return e.type === `Identifier` || e.type === `ParenthesizedExpression` && tf(e.expression);
}
function nf(e) {
	return e.type === `MemberExpression` && e.property.type === `PrivateIdentifier` || e.type === `ChainExpression` && nf(e.expression) || e.type === `ParenthesizedExpression` && nf(e.expression);
}
U.checkPropClash = function(e, t, n) {
	if (!(this.options.ecmaVersion >= 9 && e.type === `SpreadElement`) && !(this.options.ecmaVersion >= 6 && (e.computed || e.method || e.shorthand))) {
		var r = e.key, i;
		switch (r.type) {
			case `Identifier`:
				i = r.name;
				break;
			case `Literal`:
				i = String(r.value);
				break;
			default: return;
		}
		var a = e.kind;
		if (this.options.ecmaVersion >= 6) i === `__proto__` && a === `init` && (t.proto && (n ? n.doubleProto < 0 && (n.doubleProto = r.start) : this.raiseRecoverable(r.start, `Redefinition of __proto__ property`)), t.proto = !0);
		else {
			i = `$` + i;
			var o = t[i];
			o ? (a === `init` ? this.strict && o.init || o.get || o.set : o.init || o[a]) && this.raiseRecoverable(r.start, `Redefinition of property`) : o = t[i] = {
				init: !1,
				get: !1,
				set: !1
			}, o[a] = !0;
		}
	}
}, U.parseExpression = function(e, t) {
	var n = this;
	return this.catchStackOverflow(function() {
		var r = n.start, i = n.startLoc, a = n.parseMaybeAssign(e, t);
		if (n.type === M.comma) {
			var o = n.startNodeAt(r, i);
			for (o.expressions = [a]; n.eat(M.comma);) o.expressions.push(n.parseMaybeAssign(e, t));
			return n.finishNode(o, `SequenceExpression`);
		}
		return a;
	});
}, U.parseMaybeAssign = function(e, t, n) {
	if (this.isContextual(`yield`)) {
		if (this.inGenerator) return this.parseYield(e);
		this.exprAllowed = !1;
	}
	var r = !1, i = -1, a = -1, o = -1;
	t ? (i = t.parenthesizedAssign, a = t.trailingComma, o = t.doubleProto, t.parenthesizedAssign = t.trailingComma = -1) : (t = new ld(), r = !0);
	var s = this.start, c = this.startLoc;
	(this.type === M.parenL || this.type === M.name) && (this.potentialArrowAt = this.start, this.potentialArrowInForAwait = e === `await`);
	var l = this.parseMaybeConditional(e, t);
	if (n && (l = n.call(this, l, s, c)), this.type.isAssign) {
		var u = this.startNodeAt(s, c);
		return u.operator = this.value, this.type === M.eq && (l = this.toAssignable(l, !1, t)), r || (t.parenthesizedAssign = t.trailingComma = -1, t.shorthandAssign >= l.start && (t.shorthandAssign = -1), t.doubleProto >= l.start && (t.doubleProto = -1)), this.type === M.eq ? this.checkLValPattern(l) : this.checkLValSimple(l), u.left = l, this.next(), u.right = this.parseMaybeAssign(e), o > -1 && (t.doubleProto = o), this.finishNode(u, `AssignmentExpression`);
	}
	return r && this.checkExpressionErrors(t, !0), i > -1 && (t.parenthesizedAssign = i), a > -1 && (t.trailingComma = a), l;
}, U.parseMaybeConditional = function(e, t) {
	var n = this.start, r = this.startLoc, i = this.parseExprOps(e, t);
	if (this.checkExpressionErrors(t)) return i;
	if ((i.type !== `ArrowFunctionExpression` || i.start !== n) && this.eat(M.question)) {
		var a = this.startNodeAt(n, r);
		return a.test = i, a.consequent = this.parseMaybeAssign(), this.expect(M.colon), a.alternate = this.parseMaybeAssign(e), this.finishNode(a, `ConditionalExpression`);
	}
	return i;
}, U.parseExprOps = function(e, t) {
	var n = this.start, r = this.startLoc, i = this.parseMaybeUnary(t, !1, !1, e);
	return this.checkExpressionErrors(t) || i.start === n && i.type === `ArrowFunctionExpression` ? i : this.parseExprOp(i, n, r, -1, e);
}, U.parseExprOp = function(e, t, n, r, i) {
	var a = this.type.binop;
	if (a != null && (!i || this.type !== M._in) && a > r) {
		var o = this.type === M.logicalOR || this.type === M.logicalAND, s = this.type === M.coalesce;
		s && (a = M.logicalAND.binop);
		var c = this.value;
		this.next();
		var l = this.start, u = this.startLoc, d = this.parseExprOp(this.parseMaybeUnary(null, !1, !1, i), l, u, a, i), f = this.buildBinary(t, n, e, d, c, o || s);
		return (o && this.type === M.coalesce || s && (this.type === M.logicalOR || this.type === M.logicalAND)) && this.raiseRecoverable(this.start, `Logical expressions and coalesce expressions cannot be mixed. Wrap either by parentheses`), this.parseExprOp(f, t, n, r, i);
	}
	return e;
}, U.buildBinary = function(e, t, n, r, i, a) {
	r.type === `PrivateIdentifier` && this.raise(r.start, `Private identifier can only be left side of binary expression`);
	var o = this.startNodeAt(e, t);
	return o.left = n, o.operator = i, o.right = r, this.finishNode(o, a ? `LogicalExpression` : `BinaryExpression`);
}, U.parseMaybeUnary = function(e, t, n, r) {
	var i = this.start, a = this.startLoc, o;
	if (this.isContextual(`await`) && this.canAwait) o = this.parseAwait(r), t = !0;
	else if (this.type.prefix) {
		var s = this.startNode(), c = this.type === M.incDec;
		s.operator = this.value, s.prefix = !0, this.next(), s.argument = this.parseMaybeUnary(null, !0, c, r), this.checkExpressionErrors(e, !0), c ? this.checkLValSimple(s.argument) : this.strict && s.operator === `delete` && tf(s.argument) ? this.raiseRecoverable(s.start, `Deleting local variable in strict mode`) : s.operator === `delete` && nf(s.argument) ? this.raiseRecoverable(s.start, `Private fields can not be deleted`) : t = !0, o = this.finishNode(s, c ? `UpdateExpression` : `UnaryExpression`);
	} else if (!t && this.type === M.privateId) (r || this.privateNameStack.length === 0) && this.options.checkPrivateFields && this.unexpected(), o = this.parsePrivateIdent(), this.type !== M._in && this.unexpected();
	else {
		if (o = this.parseExprSubscripts(e, r), this.checkExpressionErrors(e)) return o;
		for (; this.type.postfix && !this.canInsertSemicolon();) {
			var l = this.startNodeAt(i, a);
			l.operator = this.value, l.prefix = !1, l.argument = o, this.checkLValSimple(o), this.next(), o = this.finishNode(l, `UpdateExpression`);
		}
	}
	if (!n && (o.type !== `ArrowFunctionExpression` || o.start !== i) && this.eat(M.starstar)) {
		if (t) this.unexpected(this.lastTokStart);
		else return this.buildBinary(i, a, o, this.parseMaybeUnary(null, !1, !1, r), `**`, !1);
	} else return o;
}, U.parseExprSubscripts = function(e, t) {
	var n = this.start, r = this.startLoc, i = -1, a = -1;
	e && (i = e.doubleProto, a = e.shorthandAssign, e.doubleProto = e.shorthandAssign = -1);
	var o = this.parseExprAtom(e, t);
	if (o.type === `ArrowFunctionExpression` && this.input.slice(this.lastTokStart, this.lastTokEnd) !== `)`) return o;
	var s = this.parseSubscripts(o, n, r, !1, t);
	return e && (s.end > o.end && (this.checkExpressionErrors(e, !0), e.parenthesizedAssign >= s.start && (e.parenthesizedAssign = -1), e.parenthesizedBind >= s.start && (e.parenthesizedBind = -1), e.trailingComma >= s.start && (e.trailingComma = -1)), i > -1 && (e.doubleProto = i), a > -1 && (e.shorthandAssign = a)), s;
}, U.parseSubscripts = function(e, t, n, r, i) {
	for (var a = this.options.ecmaVersion >= 8 && e.type === `Identifier` && e.name === `async` && this.lastTokEnd === e.end && !this.canInsertSemicolon() && e.end - e.start === 5 && this.potentialArrowAt === e.start, o = !1;;) {
		var s = this.parseSubscript(e, t, n, r, a, o, i);
		if (s.optional && (o = !0), s.end === e.end || s.type === `ArrowFunctionExpression`) {
			if (o) {
				var c = this.startNodeAt(t, n);
				c.expression = s, s = this.finishNode(c, `ChainExpression`);
			}
			return s;
		}
		e = s, a = !1;
	}
}, U.shouldParseAsyncArrow = function() {
	return !this.canInsertSemicolon() && this.eat(M.arrow);
}, U.parseSubscriptAsyncArrow = function(e, t, n, r) {
	return this.parseArrowExpression(this.startNodeAt(e, t), n, !0, r);
}, U.parseSubscript = function(e, t, n, r, i, a, o) {
	var s = this.options.ecmaVersion >= 11, c = s && this.eat(M.questionDot);
	r && c && this.raise(this.lastTokStart, `Optional chaining cannot appear in the callee of new expressions`);
	var l = this.eat(M.bracketL);
	if (l || c && this.type !== M.parenL && this.type !== M.backQuote || this.eat(M.dot)) {
		var u = this.startNodeAt(t, n);
		u.object = e, l ? (u.property = this.parseExpression(), this.expect(M.bracketR)) : u.property = this.type === M.privateId && e.type !== `Super` ? this.parsePrivateIdent() : this.parseIdent(this.options.allowReserved !== `never`), u.computed = !!l, s && (u.optional = c), e = this.finishNode(u, `MemberExpression`);
	} else if (!r && this.eat(M.parenL)) {
		var d = new ld(), f = this.yieldPos, p = this.awaitPos, m = this.awaitIdentPos;
		this.yieldPos = 0, this.awaitPos = 0, this.awaitIdentPos = 0;
		var h = this.parseExprList(M.parenR, this.options.ecmaVersion >= 8, !1, d);
		if (i && !c && this.shouldParseAsyncArrow()) return this.checkPatternErrors(d, !1), this.checkYieldAwaitInDefaultParams(), this.awaitIdentPos > 0 && this.raise(this.awaitIdentPos, `Cannot use 'await' as identifier inside an async function`), this.yieldPos = f, this.awaitPos = p, this.awaitIdentPos = m, this.parseSubscriptAsyncArrow(t, n, h, o);
		this.checkExpressionErrors(d, !0), this.yieldPos = f || this.yieldPos, this.awaitPos = p || this.awaitPos, this.awaitIdentPos = m || this.awaitIdentPos;
		var g = this.startNodeAt(t, n);
		g.callee = e, g.arguments = h, s && (g.optional = c), e = this.finishNode(g, `CallExpression`);
	} else if (this.type === M.backQuote) {
		(c || a) && this.raise(this.start, `Optional chaining cannot appear in the tag of tagged template expressions`);
		var _ = this.startNodeAt(t, n);
		_.tag = e, _.quasi = this.parseTemplate({ isTagged: !0 }), e = this.finishNode(_, `TaggedTemplateExpression`);
	}
	return e;
}, U.parseExprAtom = function(e, t, n) {
	this.type === M.slash && this.readRegexp();
	var r, i = this.potentialArrowAt === this.start;
	switch (this.type) {
		case M._super: return this.allowSuper || this.raise(this.start, `'super' keyword outside a method`), r = this.startNode(), this.next(), this.type === M.parenL && !this.allowDirectSuper && this.raise(r.start, `super() call outside constructor of a subclass`), this.type !== M.dot && this.type !== M.bracketL && this.type !== M.parenL && this.unexpected(), this.finishNode(r, `Super`);
		case M._this: return r = this.startNode(), this.next(), this.finishNode(r, `ThisExpression`);
		case M.name:
			var a = this.start, o = this.startLoc, s = this.containsEsc, c = this.parseIdent(!1);
			if (this.options.ecmaVersion >= 8 && !s && c.name === `async` && !this.canInsertSemicolon() && this.eat(M._function)) return this.overrideContext(H.f_expr), this.parseFunction(this.startNodeAt(a, o), 0, !1, !0, t);
			if (i && !this.canInsertSemicolon()) {
				if (this.eat(M.arrow)) return this.parseArrowExpression(this.startNodeAt(a, o), [c], !1, t);
				if (this.options.ecmaVersion >= 8 && c.name === `async` && this.type === M.name && !s && (!this.potentialArrowInForAwait || this.value !== `of` || this.containsEsc)) return c = this.parseIdent(!1), (this.canInsertSemicolon() || !this.eat(M.arrow)) && this.unexpected(), this.parseArrowExpression(this.startNodeAt(a, o), [c], !0, t);
			}
			return c;
		case M.regexp:
			var l = this.value;
			return r = this.parseLiteral(l.value), r.regex = {
				pattern: l.pattern,
				flags: l.flags
			}, r;
		case M.num:
		case M.string: return this.parseLiteral(this.value);
		case M._null:
		case M._true:
		case M._false: return r = this.startNode(), r.value = this.type === M._null ? null : this.type === M._true, r.raw = this.type.keyword, this.next(), this.finishNode(r, `Literal`);
		case M.parenL:
			var u = this.start, d = this.parseParenAndDistinguishExpression(i, t);
			return e && (e.parenthesizedAssign < 0 && !this.isSimpleAssignTarget(d) && (e.parenthesizedAssign = u), e.parenthesizedBind < 0 && (e.parenthesizedBind = u)), d;
		case M.bracketL: return r = this.startNode(), this.next(), r.elements = this.parseExprList(M.bracketR, !0, !0, e), this.finishNode(r, `ArrayExpression`);
		case M.braceL: return this.overrideContext(H.b_expr), this.parseObj(!1, e);
		case M._function: return r = this.startNode(), this.next(), this.parseFunction(r, 0);
		case M._class: return this.parseClass(this.startNode(), !1);
		case M._new: return this.parseNew();
		case M.backQuote: return this.parseTemplate();
		case M._import: return this.options.ecmaVersion >= 11 ? this.parseExprImport(n) : this.unexpected();
		default: return this.parseExprAtomDefault();
	}
}, U.parseExprAtomDefault = function() {
	this.unexpected();
}, U.parseExprImport = function(e) {
	var t = this.startNode();
	if (this.containsEsc && this.raiseRecoverable(this.start, `Escape sequence in keyword import`), this.next(), this.type === M.parenL && !e) return this.parseDynamicImport(t);
	if (this.type === M.dot) {
		var n = this.startNodeAt(t.start, t.loc && t.loc.start);
		return n.name = `import`, t.meta = this.finishNode(n, `Identifier`), this.parseImportMeta(t);
	}
	this.unexpected();
}, U.parseDynamicImport = function(e) {
	if (this.next(), e.source = this.parseMaybeAssign(), this.options.ecmaVersion >= 16) this.eat(M.parenR) ? e.options = null : (this.expect(M.comma), this.afterTrailingComma(M.parenR) ? e.options = null : (e.options = this.parseMaybeAssign(), this.eat(M.parenR) || (this.expect(M.comma), this.afterTrailingComma(M.parenR) || this.unexpected())));
	else if (!this.eat(M.parenR)) {
		var t = this.start;
		this.eat(M.comma) && this.eat(M.parenR) ? this.raiseRecoverable(t, `Trailing comma is not allowed in import()`) : this.unexpected(t);
	}
	return this.finishNode(e, `ImportExpression`);
}, U.parseImportMeta = function(e) {
	this.next();
	var t = this.containsEsc;
	return e.property = this.parseIdent(!0), e.property.name !== `meta` && this.raiseRecoverable(e.property.start, `The only valid meta property for import is 'import.meta'`), t && this.raiseRecoverable(e.start, `'import.meta' must not contain escaped characters`), this.options.sourceType !== `module` && !this.options.allowImportExportEverywhere && this.raiseRecoverable(e.start, `Cannot use 'import.meta' outside a module`), this.finishNode(e, `MetaProperty`);
}, U.parseLiteral = function(e) {
	var t = this.startNode();
	return t.value = e, t.raw = this.input.slice(this.start, this.end), t.raw.charCodeAt(t.raw.length - 1) === 110 && (t.bigint = t.value == null ? t.raw.slice(0, -1).replace(/_/g, ``) : t.value.toString()), this.next(), this.finishNode(t, `Literal`);
}, U.parseParenExpression = function() {
	this.expect(M.parenL);
	var e = this.parseExpression();
	return this.expect(M.parenR), e;
}, U.shouldParseArrow = function(e) {
	return !this.canInsertSemicolon();
}, U.parseParenAndDistinguishExpression = function(e, t) {
	var n = this.start, r = this.startLoc, i, a = this.options.ecmaVersion >= 8;
	if (this.options.ecmaVersion >= 6) {
		this.next();
		var o = this.start, s = this.startLoc, c = [], l = !0, u = !1, d = new ld(), f = this.yieldPos, p = this.awaitPos, m;
		for (this.yieldPos = 0, this.awaitPos = 0; this.type !== M.parenR;) {
			if (l ? l = !1 : this.expect(M.comma), a && this.afterTrailingComma(M.parenR, !0)) {
				u = !0;
				break;
			}
			if (this.type === M.ellipsis) {
				m = this.start, c.push(this.parseParenItem(this.parseRestBinding())), this.type === M.comma && this.raiseRecoverable(this.start, `Comma is not permitted after the rest element`);
				break;
			}
			c.push(this.parseMaybeAssign(!1, d, this.parseParenItem));
		}
		var h = this.lastTokEnd, g = this.lastTokEndLoc;
		if (this.expect(M.parenR), e && this.shouldParseArrow(c) && this.eat(M.arrow)) return this.checkPatternErrors(d, !1), this.checkYieldAwaitInDefaultParams(), this.yieldPos = f, this.awaitPos = p, this.parseParenArrowList(n, r, c, t);
		(!c.length || u) && this.unexpected(this.lastTokStart), m && this.unexpected(m), this.checkExpressionErrors(d, !0), this.yieldPos = f || this.yieldPos, this.awaitPos = p || this.awaitPos, c.length > 1 ? (i = this.startNodeAt(o, s), i.expressions = c, this.finishNodeAt(i, `SequenceExpression`, h, g)) : i = c[0];
	} else i = this.parseParenExpression();
	if (this.options.preserveParens) {
		var _ = this.startNodeAt(n, r);
		return _.expression = i, this.finishNode(_, `ParenthesizedExpression`);
	}
	return i;
}, U.parseParenItem = function(e) {
	return e;
}, U.parseParenArrowList = function(e, t, n, r) {
	return this.parseArrowExpression(this.startNodeAt(e, t), n, !1, r);
};
var rf = [];
U.parseNew = function() {
	this.containsEsc && this.raiseRecoverable(this.start, `Escape sequence in keyword new`);
	var e = this.startNode();
	if (this.next(), this.options.ecmaVersion >= 6 && this.type === M.dot) {
		var t = this.startNodeAt(e.start, e.loc && e.loc.start);
		t.name = `new`, e.meta = this.finishNode(t, `Identifier`), this.next();
		var n = this.containsEsc;
		return e.property = this.parseIdent(!0), e.property.name !== `target` && this.raiseRecoverable(e.property.start, `The only valid meta property for new is 'new.target'`), n && this.raiseRecoverable(e.start, `'new.target' must not contain escaped characters`), this.allowNewDotTarget || this.raiseRecoverable(e.start, `'new.target' can only be used in functions and class static block`), this.finishNode(e, `MetaProperty`);
	}
	var r = this.start, i = this.startLoc;
	return e.callee = this.parseSubscripts(this.parseExprAtom(null, !1, !0), r, i, !0, !1), e.callee.type === `Super` && this.raiseRecoverable(r, `Invalid use of 'super'`), e.arguments = this.eat(M.parenL) ? this.parseExprList(M.parenR, this.options.ecmaVersion >= 8, !1) : rf, this.finishNode(e, `NewExpression`);
}, U.parseTemplateElement = function(e) {
	var t = e.isTagged, n = this.startNode();
	return this.type === M.invalidTemplate ? (t || this.raiseRecoverable(this.start, `Bad escape sequence in untagged template literal`), n.value = {
		raw: this.value.replace(/\r\n?/g, `
`),
		cooked: null
	}) : n.value = {
		raw: this.input.slice(this.start, this.end).replace(/\r\n?/g, `
`),
		cooked: this.value
	}, this.next(), n.tail = this.type === M.backQuote, this.finishNode(n, `TemplateElement`);
}, U.parseTemplate = function(e) {
	e === void 0 && (e = {});
	var t = e.isTagged;
	t === void 0 && (t = !1);
	var n = this.startNode();
	this.next(), n.expressions = [];
	var r = this.parseTemplateElement({ isTagged: t });
	for (n.quasis = [r]; !r.tail;) this.type === M.eof && this.raise(this.pos, `Unterminated template literal`), this.expect(M.dollarBraceL), n.expressions.push(this.parseExpression()), this.expect(M.braceR), n.quasis.push(r = this.parseTemplateElement({ isTagged: t }));
	return this.next(), this.finishNode(n, `TemplateLiteral`);
}, U.isAsyncProp = function(e) {
	return !e.computed && e.key.type === `Identifier` && e.key.name === `async` && (this.type === M.name || this.type === M.num || this.type === M.string || this.type === M.bracketL || this.type.keyword || this.options.ecmaVersion >= 9 && this.type === M.star) && !N.test(this.input.slice(this.lastTokEnd, this.start));
}, U.parseObj = function(e, t) {
	var n = this.startNode(), r = !0, i = {};
	for (n.properties = [], this.next(); !this.eat(M.braceR);) {
		if (r) r = !1;
		else if (this.expect(M.comma), this.options.ecmaVersion >= 5 && this.afterTrailingComma(M.braceR)) break;
		var a = this.parseProperty(e, t);
		e || this.checkPropClash(a, i, t), n.properties.push(a);
	}
	return this.finishNode(n, e ? `ObjectPattern` : `ObjectExpression`);
}, U.parseProperty = function(e, t) {
	var n = this.startNode(), r, i, a, o;
	if (this.options.ecmaVersion >= 9 && this.eat(M.ellipsis)) return e ? (n.argument = this.parseIdent(!1), this.type === M.comma && this.raiseRecoverable(this.start, `Comma is not permitted after the rest element`), this.finishNode(n, `RestElement`)) : (n.argument = this.parseMaybeAssign(!1, t), this.type === M.comma && t && t.trailingComma < 0 && (t.trailingComma = this.start), this.finishNode(n, `SpreadElement`));
	this.options.ecmaVersion >= 6 && (n.method = !1, n.shorthand = !1, (e || t) && (a = this.start, o = this.startLoc), e || (r = this.eat(M.star)));
	var s = this.containsEsc;
	return this.parsePropertyName(n), !e && !s && this.options.ecmaVersion >= 8 && !r && this.isAsyncProp(n) ? (i = !0, r = this.options.ecmaVersion >= 9 && this.eat(M.star), this.parsePropertyName(n)) : i = !1, this.parsePropertyValue(n, e, r, i, a, o, t, s), this.finishNode(n, `Property`);
}, U.parseGetterSetter = function(e) {
	var t = e.key.name;
	this.parsePropertyName(e), e.value = this.parseMethod(!1), e.kind = t;
	var n = e.kind === `get` ? 0 : 1;
	if (e.value.params.length !== n) {
		var r = e.value.start;
		e.kind === `get` ? this.raiseRecoverable(r, `getter should have no params`) : this.raiseRecoverable(r, `setter should have exactly one param`);
	} else e.kind === `set` && e.value.params[0].type === `RestElement` && this.raiseRecoverable(e.value.params[0].start, `Setter cannot use rest params`);
}, U.parsePropertyValue = function(e, t, n, r, i, a, o, s) {
	(n || r) && this.type === M.colon && this.unexpected(), this.eat(M.colon) ? (e.value = t ? this.parseMaybeDefault(this.start, this.startLoc) : this.parseMaybeAssign(!1, o), e.kind = `init`) : this.options.ecmaVersion >= 6 && this.type === M.parenL ? (t && this.unexpected(), e.method = !0, e.value = this.parseMethod(n, r), e.kind = `init`) : !t && !s && this.options.ecmaVersion >= 5 && !e.computed && e.key.type === `Identifier` && (e.key.name === `get` || e.key.name === `set`) && this.type !== M.comma && this.type !== M.braceR && this.type !== M.eq ? ((n || r) && this.unexpected(), this.parseGetterSetter(e)) : this.options.ecmaVersion >= 6 && !e.computed && e.key.type === `Identifier` ? ((n || r) && this.unexpected(), this.checkUnreserved(e.key), e.key.name === `await` && !this.awaitIdentPos && (this.awaitIdentPos = i), t ? e.value = this.parseMaybeDefault(i, a, this.copyNode(e.key)) : this.type === M.eq && o ? (o.shorthandAssign < 0 && (o.shorthandAssign = this.start), e.value = this.parseMaybeDefault(i, a, this.copyNode(e.key))) : e.value = this.copyNode(e.key), e.kind = `init`, e.shorthand = !0) : this.unexpected();
}, U.parsePropertyName = function(e) {
	if (this.options.ecmaVersion >= 6) {
		if (this.eat(M.bracketL)) return e.computed = !0, e.key = this.parseMaybeAssign(), this.expect(M.bracketR), e.key;
		e.computed = !1;
	}
	return e.key = this.type === M.num || this.type === M.string ? this.parseExprAtom() : this.parseIdent(this.options.allowReserved !== `never`);
}, U.initFunction = function(e) {
	e.id = null, this.options.ecmaVersion >= 6 && (e.generator = e.expression = !1), this.options.ecmaVersion >= 8 && (e.async = !1);
}, U.parseMethod = function(e, t, n) {
	var r = this.startNode(), i = this.yieldPos, a = this.awaitPos, o = this.awaitIdentPos;
	return this.initFunction(r), this.options.ecmaVersion >= 6 && (r.generator = e), this.options.ecmaVersion >= 8 && (r.async = !!t), this.yieldPos = 0, this.awaitPos = 0, this.awaitIdentPos = 0, this.enterScope(ed(t, r.generator) | fu | (n ? pu : 0)), this.expect(M.parenL), r.params = this.parseBindingList(M.parenR, !1, this.options.ecmaVersion >= 8), this.checkYieldAwaitInDefaultParams(), this.parseFunctionBody(r, !1, !0, !1), this.yieldPos = i, this.awaitPos = a, this.awaitIdentPos = o, this.finishNode(r, `FunctionExpression`);
}, U.parseArrowExpression = function(e, t, n, r) {
	var i = this.yieldPos, a = this.awaitPos, o = this.awaitIdentPos;
	return this.enterScope(ed(n, !1) | uu), this.initFunction(e), this.options.ecmaVersion >= 8 && (e.async = !!n), this.yieldPos = 0, this.awaitPos = 0, this.awaitIdentPos = 0, e.params = this.toAssignableList(t, !0), this.parseFunctionBody(e, !0, !1, r), this.yieldPos = i, this.awaitPos = a, this.awaitIdentPos = o, this.finishNode(e, `ArrowFunctionExpression`);
}, U.parseFunctionBody = function(e, t, n, r) {
	var i = t && this.type !== M.braceL, a = this.strict, o = !1;
	if (i) e.body = this.parseMaybeAssign(r), e.expression = !0, this.checkParams(e, !1);
	else {
		var s = this.options.ecmaVersion >= 7 && !this.isSimpleParamList(e.params);
		(!a || s) && (o = this.strictDirective(this.end)) && s && this.raiseRecoverable(e.start, `Illegal 'use strict' directive in function with non-simple parameter list`);
		var c = this.labels;
		this.labels = [], o && (this.strict = !0), this.checkParams(e, !a && !o && !t && !n && this.isSimpleParamList(e.params)), this.strict && e.id && this.checkLValSimple(e.id, od), e.body = this.parseBlock(!1, void 0, o && !a), e.expression = !1, this.adaptDirectivePrologue(e.body.body), this.labels = c;
	}
	this.exitScope();
}, U.isSimpleParamList = function(e) {
	for (var t = 0, n = e; t < n.length; t += 1) if (n[t].type !== `Identifier`) return !1;
	return !0;
}, U.checkParams = function(e, t) {
	for (var n = Object.create(null), r = 0, i = e.params; r < i.length; r += 1) {
		var a = i[r];
		this.checkLValInnerPattern(a, nd, t ? null : n);
	}
}, U.parseExprList = function(e, t, n, r) {
	for (var i = [], a = !0; !this.eat(e);) {
		if (a) a = !1;
		else if (this.expect(M.comma), t && this.afterTrailingComma(e)) break;
		var o = void 0;
		n && this.type === M.comma ? o = null : this.type === M.ellipsis ? (o = this.parseSpread(r), r && this.type === M.comma && r.trailingComma < 0 && (r.trailingComma = this.start)) : o = this.parseMaybeAssign(!1, r), i.push(o);
	}
	return i;
}, U.checkUnreserved = function(e) {
	var t = e.start, n = e.end, r = e.name;
	this.inGenerator && r === `yield` && this.raiseRecoverable(t, `Cannot use 'yield' as identifier inside a generator`), this.inAsync && r === `await` && this.raiseRecoverable(t, `Cannot use 'await' as identifier inside an async function`), !(this.currentThisScope().flags & _u) && r === `arguments` && this.raiseRecoverable(t, `Cannot use 'arguments' in class field initializer`), this.inClassStaticBlock && (r === `arguments` || r === `await`) && this.raise(t, `Cannot use ` + r + ` in class static initialization block`), this.keywords.test(r) && this.raise(t, `Unexpected keyword '` + r + `'`), this.options.ecmaVersion < 6 && this.input.slice(t, n).indexOf(`\\`) !== -1 || (this.strict ? this.reservedWordsStrict : this.reservedWords).test(r) && (!this.inAsync && r === `await` && this.raiseRecoverable(t, `Cannot use keyword 'await' outside an async function`), this.raiseRecoverable(t, `The keyword '` + r + `' is reserved`));
}, U.parseIdent = function(e) {
	var t = this.parseIdentNode();
	return this.next(!!e), this.finishNode(t, `Identifier`), e || (this.checkUnreserved(t), t.name === `await` && !this.awaitIdentPos && (this.awaitIdentPos = t.start)), t;
}, U.parseIdentNode = function() {
	var e = this.startNode();
	return this.type === M.name ? e.name = this.value : this.type.keyword ? (e.name = this.type.keyword, e.name !== `class` && e.name !== `function` || this.lastTokEnd === this.lastTokStart + 1 && this.input.charCodeAt(this.lastTokStart) === 46 || this.context.pop(), this.type = M.name) : this.unexpected(), e;
}, U.parsePrivateIdent = function() {
	var e = this.startNode();
	return this.type === M.privateId ? e.name = this.value : this.unexpected(), this.next(), this.finishNode(e, `PrivateIdentifier`), this.options.checkPrivateFields && (this.privateNameStack.length === 0 ? this.raise(e.start, `Private field '#` + e.name + `' must be declared in an enclosing class`) : this.privateNameStack[this.privateNameStack.length - 1].used.push(e)), e;
}, U.parseYield = function(e) {
	this.yieldPos ||= this.start;
	var t = this.startNode();
	return this.next(), this.type === M.semi || this.canInsertSemicolon() || this.type !== M.star && !this.type.startsExpr ? (t.delegate = !1, t.argument = null) : (t.delegate = this.eat(M.star), t.argument = this.parseMaybeAssign(e)), this.finishNode(t, `YieldExpression`);
}, U.parseAwait = function(e) {
	this.awaitPos ||= this.start;
	var t = this.startNode();
	return this.next(), t.argument = this.parseMaybeUnary(null, !0, !1, e), this.finishNode(t, `AwaitExpression`);
};
var af = I.prototype;
af.raise = function(e, t) {
	var n = ru(this.input, e);
	t += ` (` + n.line + `:` + n.column + `)`, this.sourceFile && (t += ` in ` + this.sourceFile);
	var r = SyntaxError(t);
	throw r.pos = e, r.loc = n, r.raisedAt = this.pos, r;
}, af.raiseRecoverable = af.raise, af.curPosition = function() {
	if (this.options.locations) return new tu(this.curLine, this.pos - this.lineStart);
};
var of = I.prototype, sf = function(e) {
	this.flags = e, this.var = [], this.lexical = [], this.functions = [];
};
of.enterScope = function(e) {
	this.scopeStack.push(new sf(e));
}, of.exitScope = function() {
	this.scopeStack.pop();
}, of.treatFunctionsAsVarInScope = function(e) {
	return e.flags & su || !this.inModule && e.flags & ou;
}, of.declareName = function(e, t, n) {
	var r = !1;
	if (t === rd) {
		var i = this.currentScope();
		r = i.lexical.indexOf(e) > -1 || i.functions.indexOf(e) > -1 || i.var.indexOf(e) > -1, i.lexical.push(e), this.inModule && i.flags & ou && delete this.undefinedExports[e];
	} else if (t === ad) this.currentScope().lexical.push(e);
	else if (t === id) {
		var a = this.currentScope();
		r = this.treatFunctionsAsVar ? a.lexical.indexOf(e) > -1 : a.lexical.indexOf(e) > -1 || a.var.indexOf(e) > -1, a.functions.push(e);
	} else for (var o = this.scopeStack.length - 1; o >= 0; --o) {
		var s = this.scopeStack[o];
		if (s.lexical.indexOf(e) > -1 && !(s.flags & du && s.lexical[0] === e) || !this.treatFunctionsAsVarInScope(s) && s.functions.indexOf(e) > -1) {
			r = !0;
			break;
		}
		if (s.var.push(e), this.inModule && s.flags & ou && delete this.undefinedExports[e], s.flags & _u) break;
	}
	r && this.raiseRecoverable(n, `Identifier '` + e + `' has already been declared`);
}, of.checkLocalExport = function(e) {
	this.scopeStack[0].lexical.indexOf(e.name) === -1 && this.scopeStack[0].var.indexOf(e.name) === -1 && (this.undefinedExports[e.name] = e);
}, of.currentScope = function() {
	return this.scopeStack[this.scopeStack.length - 1];
}, of.currentVarScope = function() {
	for (var e = this.scopeStack.length - 1;; e--) {
		var t = this.scopeStack[e];
		if (t.flags & (_u | hu | mu)) return t;
	}
}, of.currentThisScope = function() {
	for (var e = this.scopeStack.length - 1;; e--) {
		var t = this.scopeStack[e];
		if (t.flags & (_u | hu | mu) && !(t.flags & uu)) return t;
	}
};
var cf = function(e, t, n) {
	this.type = ``, this.start = t, this.end = 0, e.options.locations && (this.loc = new nu(e, n)), e.options.directSourceFile && (this.sourceFile = e.options.directSourceFile), e.options.ranges && (this.range = [t, 0]);
}, lf = I.prototype;
function uf(e, t, n, r) {
	return e.type = t, e.end = n, this.options.locations && (e.loc.end = r), this.options.ranges && (e.range[1] = n), e;
}
lf.startNode = function() {
	return new cf(this, this.start, this.startLoc);
}, lf.startNodeAt = function(e, t) {
	return new cf(this, e, t);
}, lf.finishNode = function(e, t) {
	return uf.call(this, e, t, this.lastTokEnd, this.lastTokEndLoc);
}, lf.finishNodeAt = function(e, t, n, r) {
	return uf.call(this, e, t, n, r);
}, lf.copyNode = function(e) {
	var t = new cf(this, e.start, this.startLoc);
	for (var n in e) t[n] = e[n];
	return t;
};
var df = `ASCII ASCII_Hex_Digit AHex Alphabetic Alpha Any Assigned Bidi_Control Bidi_C Bidi_Mirrored Bidi_M Case_Ignorable CI Cased Changes_When_Casefolded CWCF Changes_When_Casemapped CWCM Changes_When_Lowercased CWL Changes_When_NFKC_Casefolded CWKCF Changes_When_Titlecased CWT Changes_When_Uppercased CWU Dash Default_Ignorable_Code_Point DI Deprecated Dep Diacritic Dia Emoji Emoji_Component Emoji_Modifier Emoji_Modifier_Base Emoji_Presentation Extender Ext Grapheme_Base Gr_Base Grapheme_Extend Gr_Ext Hex_Digit Hex IDS_Binary_Operator IDSB IDS_Trinary_Operator IDST ID_Continue IDC ID_Start IDS Ideographic Ideo Join_Control Join_C Logical_Order_Exception LOE Lowercase Lower Math Noncharacter_Code_Point NChar Pattern_Syntax Pat_Syn Pattern_White_Space Pat_WS Quotation_Mark QMark Radical Regional_Indicator RI Sentence_Terminal STerm Soft_Dotted SD Terminal_Punctuation Term Unified_Ideograph UIdeo Uppercase Upper Variation_Selector VS White_Space space XID_Continue XIDC XID_Start XIDS`, ff = df + ` Extended_Pictographic`, pf = ff + ` EBase EComp EMod EPres ExtPict`, mf = {
	9: df,
	10: ff,
	11: ff,
	12: pf,
	13: pf,
	14: pf
}, hf = {
	9: ``,
	10: ``,
	11: ``,
	12: ``,
	13: ``,
	14: `Basic_Emoji Emoji_Keycap_Sequence RGI_Emoji_Modifier_Sequence RGI_Emoji_Flag_Sequence RGI_Emoji_Tag_Sequence RGI_Emoji_ZWJ_Sequence RGI_Emoji`
}, gf = `Cased_Letter LC Close_Punctuation Pe Connector_Punctuation Pc Control Cc cntrl Currency_Symbol Sc Dash_Punctuation Pd Decimal_Number Nd digit Enclosing_Mark Me Final_Punctuation Pf Format Cf Initial_Punctuation Pi Letter L Letter_Number Nl Line_Separator Zl Lowercase_Letter Ll Mark M Combining_Mark Math_Symbol Sm Modifier_Letter Lm Modifier_Symbol Sk Nonspacing_Mark Mn Number N Open_Punctuation Ps Other C Other_Letter Lo Other_Number No Other_Punctuation Po Other_Symbol So Paragraph_Separator Zp Private_Use Co Punctuation P punct Separator Z Space_Separator Zs Spacing_Mark Mc Surrogate Cs Symbol S Titlecase_Letter Lt Unassigned Cn Uppercase_Letter Lu`, _f = `Adlam Adlm Ahom Anatolian_Hieroglyphs Hluw Arabic Arab Armenian Armn Avestan Avst Balinese Bali Bamum Bamu Bassa_Vah Bass Batak Batk Bengali Beng Bhaiksuki Bhks Bopomofo Bopo Brahmi Brah Braille Brai Buginese Bugi Buhid Buhd Canadian_Aboriginal Cans Carian Cari Caucasian_Albanian Aghb Chakma Cakm Cham Cham Cherokee Cher Common Zyyy Coptic Copt Qaac Cuneiform Xsux Cypriot Cprt Cyrillic Cyrl Deseret Dsrt Devanagari Deva Duployan Dupl Egyptian_Hieroglyphs Egyp Elbasan Elba Ethiopic Ethi Georgian Geor Glagolitic Glag Gothic Goth Grantha Gran Greek Grek Gujarati Gujr Gurmukhi Guru Han Hani Hangul Hang Hanunoo Hano Hatran Hatr Hebrew Hebr Hiragana Hira Imperial_Aramaic Armi Inherited Zinh Qaai Inscriptional_Pahlavi Phli Inscriptional_Parthian Prti Javanese Java Kaithi Kthi Kannada Knda Katakana Kana Kayah_Li Kali Kharoshthi Khar Khmer Khmr Khojki Khoj Khudawadi Sind Lao Laoo Latin Latn Lepcha Lepc Limbu Limb Linear_A Lina Linear_B Linb Lisu Lisu Lycian Lyci Lydian Lydi Mahajani Mahj Malayalam Mlym Mandaic Mand Manichaean Mani Marchen Marc Masaram_Gondi Gonm Meetei_Mayek Mtei Mende_Kikakui Mend Meroitic_Cursive Merc Meroitic_Hieroglyphs Mero Miao Plrd Modi Mongolian Mong Mro Mroo Multani Mult Myanmar Mymr Nabataean Nbat New_Tai_Lue Talu Newa Newa Nko Nkoo Nushu Nshu Ogham Ogam Ol_Chiki Olck Old_Hungarian Hung Old_Italic Ital Old_North_Arabian Narb Old_Permic Perm Old_Persian Xpeo Old_South_Arabian Sarb Old_Turkic Orkh Oriya Orya Osage Osge Osmanya Osma Pahawh_Hmong Hmng Palmyrene Palm Pau_Cin_Hau Pauc Phags_Pa Phag Phoenician Phnx Psalter_Pahlavi Phlp Rejang Rjng Runic Runr Samaritan Samr Saurashtra Saur Sharada Shrd Shavian Shaw Siddham Sidd SignWriting Sgnw Sinhala Sinh Sora_Sompeng Sora Soyombo Soyo Sundanese Sund Syloti_Nagri Sylo Syriac Syrc Tagalog Tglg Tagbanwa Tagb Tai_Le Tale Tai_Tham Lana Tai_Viet Tavt Takri Takr Tamil Taml Tangut Tang Telugu Telu Thaana Thaa Thai Thai Tibetan Tibt Tifinagh Tfng Tirhuta Tirh Ugaritic Ugar Vai Vaii Warang_Citi Wara Yi Yiii Zanabazar_Square Zanb`, ep = _f + ` Dogra Dogr Gunjala_Gondi Gong Hanifi_Rohingya Rohg Makasar Maka Medefaidrin Medf Old_Sogdian Sogo Sogdian Sogd`, tp = ep + ` Elymaic Elym Nandinagari Nand Nyiakeng_Puachue_Hmong Hmnp Wancho Wcho`, np = tp + ` Chorasmian Chrs Diak Dives_Akuru Khitan_Small_Script Kits Yezi Yezidi`, rp = np + ` Cypro_Minoan Cpmn Old_Uyghur Ougr Tangsa Tnsa Toto Vithkuqi Vith`, ip = {
	9: _f,
	10: ep,
	11: tp,
	12: np,
	13: rp,
	14: rp + ` Berf Beria_Erfe Gara Garay Gukh Gurung_Khema Hrkt Katakana_Or_Hiragana Kawi Kirat_Rai Krai Nag_Mundari Nagm Ol_Onal Onao Sidetic Sidt Sunu Sunuwar Tai_Yo Tayo Todhri Todr Tolong_Siki Tols Tulu_Tigalari Tutg Unknown Zzzz`
}, ap = {};
function op(e) {
	var t = ap[e] = {
		binary: _l(mf[e] + ` ` + gf),
		binaryOfStrings: _l(hf[e]),
		nonBinary: {
			General_Category: _l(gf),
			Script: _l(ip[e])
		}
	};
	t.nonBinary.Script_Extensions = t.nonBinary.Script, t.nonBinary.gc = t.nonBinary.General_Category, t.nonBinary.sc = t.nonBinary.Script, t.nonBinary.scx = t.nonBinary.Script_Extensions;
}
for (var sp = 0, cp = [
	9,
	10,
	11,
	12,
	13,
	14
]; sp < cp.length; sp += 1) op(cp[sp]);
var W = I.prototype, lp = function(e, t) {
	this.parent = e, this.base = t || this;
};
lp.prototype.separatedFrom = function(e) {
	for (var t = this; t; t = t.parent) for (var n = e; n; n = n.parent) if (t.base === n.base && t !== n) return !0;
	return !1;
}, lp.prototype.sibling = function() {
	return new lp(this.parent, this.base);
};
var G = function(e) {
	this.parser = e, this.validFlags = `gim` + (e.options.ecmaVersion >= 6 ? `uy` : ``) + (e.options.ecmaVersion >= 9 ? `s` : ``) + (e.options.ecmaVersion >= 13 ? `d` : ``) + (e.options.ecmaVersion >= 15 ? `v` : ``), this.unicodeProperties = ap[e.options.ecmaVersion >= 14 ? 14 : e.options.ecmaVersion], this.source = ``, this.flags = ``, this.start = 0, this.switchU = !1, this.switchV = !1, this.switchN = !1, this.pos = 0, this.lastIntValue = 0, this.lastStringValue = ``, this.lastAssertionIsQuantifiable = !1, this.numCapturingParens = 0, this.maxBackReference = 0, this.groupNames = Object.create(null), this.backReferenceNames = [], this.branchID = null;
};
function up(e) {
	return e === 105 || e === 109 || e === 115;
}
function dp(e) {
	return e === 36 || e >= 40 && e <= 43 || e === 46 || e === 63 || e >= 91 && e <= 94 || e >= 123 && e <= 125;
}
function fp(e) {
	return e >= 65 && e <= 90 || e >= 97 && e <= 122;
}
G.prototype.reset = function(e, t, n) {
	var r = n.indexOf(`v`) !== -1, i = n.indexOf(`u`) !== -1;
	this.start = e | 0, this.source = t + ``, this.flags = n, r && this.parser.options.ecmaVersion >= 15 ? (this.switchU = !0, this.switchV = !0, this.switchN = !0) : (this.switchU = i && this.parser.options.ecmaVersion >= 6, this.switchV = !1, this.switchN = i && this.parser.options.ecmaVersion >= 9);
}, G.prototype.raise = function(e) {
	this.parser.raiseRecoverable(this.start, `Invalid regular expression: /` + this.source + `/: ` + e);
}, G.prototype.at = function(e, t) {
	t === void 0 && (t = !1);
	var n = this.source, r = n.length;
	if (e >= r) return -1;
	var i = n.charCodeAt(e);
	if (!(t || this.switchU) || i <= 55295 || i >= 57344 || e + 1 >= r) return i;
	var a = n.charCodeAt(e + 1);
	return a >= 56320 && a <= 57343 ? (i << 10) + a - 56613888 : i;
}, G.prototype.nextIndex = function(e, t) {
	t === void 0 && (t = !1);
	var n = this.source, r = n.length;
	if (e >= r) return r;
	var i = n.charCodeAt(e), a;
	return !(t || this.switchU) || i <= 55295 || i >= 57344 || e + 1 >= r || (a = n.charCodeAt(e + 1)) < 56320 || a > 57343 ? e + 1 : e + 2;
}, G.prototype.current = function(e) {
	return e === void 0 && (e = !1), this.at(this.pos, e);
}, G.prototype.lookahead = function(e) {
	return e === void 0 && (e = !1), this.at(this.nextIndex(this.pos, e), e);
}, G.prototype.advance = function(e) {
	e === void 0 && (e = !1), this.pos = this.nextIndex(this.pos, e);
}, G.prototype.eat = function(e, t) {
	return t === void 0 && (t = !1), this.current(t) === e && (this.advance(t), !0);
}, G.prototype.eatChars = function(e, t) {
	t === void 0 && (t = !1);
	for (var n = this.pos, r = 0, i = e; r < i.length; r += 1) {
		var a = i[r], o = this.at(n, t);
		if (o === -1 || o !== a) return !1;
		n = this.nextIndex(n, t);
	}
	return this.pos = n, !0;
}, W.validateRegExpFlags = function(e) {
	for (var t = e.validFlags, n = e.flags, r = !1, i = !1, a = 0; a < n.length; a++) {
		var o = n.charAt(a);
		t.indexOf(o) === -1 && this.raise(e.start, `Invalid regular expression flag`), n.indexOf(o, a + 1) > -1 && this.raise(e.start, `Duplicate regular expression flag`), o === `u` && (r = !0), o === `v` && (i = !0);
	}
	this.options.ecmaVersion >= 15 && r && i && this.raise(e.start, `Invalid regular expression flag`);
}, W.validateRegExpPattern = function(e) {
	this.regexp_pattern(e), !e.switchN && this.options.ecmaVersion >= 9 && function(e) {
		for (var t in e) return !0;
		return !1;
	}(e.groupNames) && (e.switchN = !0, this.regexp_pattern(e));
}, W.regexp_pattern = function(e) {
	e.pos = 0, e.lastIntValue = 0, e.lastStringValue = ``, e.lastAssertionIsQuantifiable = !1, e.numCapturingParens = 0, e.maxBackReference = 0, e.groupNames = Object.create(null), e.backReferenceNames.length = 0, e.branchID = null, this.regexp_disjunction(e), e.pos !== e.source.length && (e.eat(41) && e.raise(`Unmatched ')'`), e.eat(93) || e.eat(125)) && e.raise(`Lone quantifier brackets`), e.maxBackReference > e.numCapturingParens && e.raise(`Invalid escape`);
	for (var t = 0, n = e.backReferenceNames; t < n.length; t += 1) {
		var r = n[t];
		e.groupNames[r] || e.raise(`Invalid named capture referenced`);
	}
}, W.regexp_disjunction = function(e) {
	var t = this.options.ecmaVersion >= 16;
	for (t && (e.branchID = new lp(e.branchID, null)), this.regexp_alternative(e); e.eat(124);) t && (e.branchID = e.branchID.sibling()), this.regexp_alternative(e);
	t && (e.branchID = e.branchID.parent), this.regexp_eatQuantifier(e, !0) && e.raise(`Nothing to repeat`), e.eat(123) && e.raise(`Lone quantifier brackets`);
}, W.regexp_alternative = function(e) {
	for (; e.pos < e.source.length && this.regexp_eatTerm(e););
}, W.regexp_eatTerm = function(e) {
	return this.regexp_eatAssertion(e) ? (e.lastAssertionIsQuantifiable && this.regexp_eatQuantifier(e) && e.switchU && e.raise(`Invalid quantifier`), !0) : (e.switchU ? this.regexp_eatAtom(e) : this.regexp_eatExtendedAtom(e)) ? (this.regexp_eatQuantifier(e), !0) : !1;
}, W.regexp_eatAssertion = function(e) {
	var t = e.pos;
	if (e.lastAssertionIsQuantifiable = !1, e.eat(94) || e.eat(36)) return !0;
	if (e.eat(92)) {
		if (e.eat(66) || e.eat(98)) return !0;
		e.pos = t;
	}
	if (e.eat(40) && e.eat(63)) {
		var n = !1;
		if (this.options.ecmaVersion >= 9 && (n = e.eat(60)), e.eat(61) || e.eat(33)) return this.regexp_disjunction(e), e.eat(41) || e.raise(`Unterminated group`), e.lastAssertionIsQuantifiable = !n, !0;
	}
	return e.pos = t, !1;
}, W.regexp_eatQuantifier = function(e, t) {
	return t === void 0 && (t = !1), this.regexp_eatQuantifierPrefix(e, t) ? (e.eat(63), !0) : !1;
}, W.regexp_eatQuantifierPrefix = function(e, t) {
	return e.eat(42) || e.eat(43) || e.eat(63) || this.regexp_eatBracedQuantifier(e, t);
}, W.regexp_eatBracedQuantifier = function(e, t) {
	var n = e.pos;
	if (e.eat(123)) {
		var r = 0, i = -1;
		if (this.regexp_eatDecimalDigits(e) && (r = e.lastIntValue, e.eat(44) && this.regexp_eatDecimalDigits(e) && (i = e.lastIntValue), e.eat(125))) return i !== -1 && i < r && !t && e.raise(`numbers out of order in {} quantifier`), !0;
		e.switchU && !t && e.raise(`Incomplete quantifier`), e.pos = n;
	}
	return !1;
}, W.regexp_eatAtom = function(e) {
	return this.regexp_eatPatternCharacters(e) || e.eat(46) || this.regexp_eatReverseSolidusAtomEscape(e) || this.regexp_eatCharacterClass(e) || this.regexp_eatUncapturingGroup(e) || this.regexp_eatCapturingGroup(e);
}, W.regexp_eatReverseSolidusAtomEscape = function(e) {
	var t = e.pos;
	if (e.eat(92)) {
		if (this.regexp_eatAtomEscape(e)) return !0;
		e.pos = t;
	}
	return !1;
}, W.regexp_eatUncapturingGroup = function(e) {
	var t = e.pos;
	if (e.eat(40)) {
		if (e.eat(63)) {
			if (this.options.ecmaVersion >= 16) {
				var n = this.regexp_eatModifiers(e), r = e.eat(45);
				if (n || r) {
					for (var i = 0; i < n.length; i++) {
						var a = n.charAt(i);
						n.indexOf(a, i + 1) > -1 && e.raise(`Duplicate regular expression modifiers`);
					}
					if (r) {
						var o = this.regexp_eatModifiers(e);
						!n && !o && e.current() === 58 && e.raise(`Invalid regular expression modifiers`);
						for (var s = 0; s < o.length; s++) {
							var c = o.charAt(s);
							(o.indexOf(c, s + 1) > -1 || n.indexOf(c) > -1) && e.raise(`Duplicate regular expression modifiers`);
						}
					}
				}
			}
			if (e.eat(58)) {
				if (this.regexp_disjunction(e), e.eat(41)) return !0;
				e.raise(`Unterminated group`);
			}
		}
		e.pos = t;
	}
	return !1;
}, W.regexp_eatCapturingGroup = function(e) {
	if (e.eat(40)) {
		if (this.options.ecmaVersion >= 9 ? this.regexp_groupSpecifier(e) : e.current() === 63 && e.raise(`Invalid group`), this.regexp_disjunction(e), e.eat(41)) return e.numCapturingParens += 1, !0;
		e.raise(`Unterminated group`);
	}
	return !1;
}, W.regexp_eatModifiers = function(e) {
	for (var t = ``, n = 0; (n = e.current()) !== -1 && up(n);) t += F(n), e.advance();
	return t;
}, W.regexp_eatExtendedAtom = function(e) {
	return e.eat(46) || this.regexp_eatReverseSolidusAtomEscape(e) || this.regexp_eatCharacterClass(e) || this.regexp_eatUncapturingGroup(e) || this.regexp_eatCapturingGroup(e) || this.regexp_eatInvalidBracedQuantifier(e) || this.regexp_eatExtendedPatternCharacter(e);
}, W.regexp_eatInvalidBracedQuantifier = function(e) {
	return this.regexp_eatBracedQuantifier(e, !0) && e.raise(`Nothing to repeat`), !1;
}, W.regexp_eatSyntaxCharacter = function(e) {
	var t = e.current();
	return dp(t) ? (e.lastIntValue = t, e.advance(), !0) : !1;
}, W.regexp_eatPatternCharacters = function(e) {
	for (var t = e.pos, n = 0; (n = e.current()) !== -1 && !dp(n);) e.advance();
	return e.pos !== t;
}, W.regexp_eatExtendedPatternCharacter = function(e) {
	var t = e.current();
	return t !== -1 && t !== 36 && !(t >= 40 && t <= 43) && t !== 46 && t !== 63 && t !== 91 && t !== 94 && t !== 124 && (e.advance(), !0);
}, W.regexp_groupSpecifier = function(e) {
	if (e.eat(63)) {
		this.regexp_eatGroupName(e) || e.raise(`Invalid group`);
		var t = this.options.ecmaVersion >= 16, n = e.groupNames[e.lastStringValue];
		if (n) {
			if (t) for (var r = 0, i = n; r < i.length; r += 1) i[r].separatedFrom(e.branchID) || e.raise(`Duplicate capture group name`);
			else e.raise(`Duplicate capture group name`);
		}
		t ? (n || (e.groupNames[e.lastStringValue] = [])).push(e.branchID) : e.groupNames[e.lastStringValue] = !0;
	}
}, W.regexp_eatGroupName = function(e) {
	if (e.lastStringValue = ``, e.eat(60)) {
		if (this.regexp_eatRegExpIdentifierName(e) && e.eat(62)) return !0;
		e.raise(`Invalid capture group name`);
	}
	return !1;
}, W.regexp_eatRegExpIdentifierName = function(e) {
	if (e.lastStringValue = ``, this.regexp_eatRegExpIdentifierStart(e)) {
		for (e.lastStringValue += F(e.lastIntValue); this.regexp_eatRegExpIdentifierPart(e);) e.lastStringValue += F(e.lastIntValue);
		return !0;
	}
	return !1;
}, W.regexp_eatRegExpIdentifierStart = function(e) {
	var t, n = e.pos, r = this.options.ecmaVersion >= 11, i = e.current(r);
	return e.advance(r), i === 92 && this.regexp_eatRegExpUnicodeEscapeSequence(e, r) && (i = e.lastIntValue), t = i, T(t, !0) || t === 36 || t === 95 ? (e.lastIntValue = i, !0) : (e.pos = n, !1);
}, W.regexp_eatRegExpIdentifierPart = function(e) {
	var t, n = e.pos, r = this.options.ecmaVersion >= 11, i = e.current(r);
	return e.advance(r), i === 92 && this.regexp_eatRegExpUnicodeEscapeSequence(e, r) && (i = e.lastIntValue), t = i, E(t, !0) || t === 36 || t === 95 || t === 8204 || t === 8205 ? (e.lastIntValue = i, !0) : (e.pos = n, !1);
}, W.regexp_eatAtomEscape = function(e) {
	return this.regexp_eatBackReference(e) || this.regexp_eatCharacterClassEscape(e) || this.regexp_eatCharacterEscape(e) || e.switchN && this.regexp_eatKGroupName(e) ? !0 : (e.switchU && (e.current() === 99 && e.raise(`Invalid unicode escape`), e.raise(`Invalid escape`)), !1);
}, W.regexp_eatBackReference = function(e) {
	var t = e.pos;
	if (this.regexp_eatDecimalEscape(e)) {
		var n = e.lastIntValue;
		if (e.switchU) return n > e.maxBackReference && (e.maxBackReference = n), !0;
		if (n <= e.numCapturingParens) return !0;
		e.pos = t;
	}
	return !1;
}, W.regexp_eatKGroupName = function(e) {
	if (e.eat(107)) {
		if (this.regexp_eatGroupName(e)) return e.backReferenceNames.push(e.lastStringValue), !0;
		e.raise(`Invalid named reference`);
	}
	return !1;
}, W.regexp_eatCharacterEscape = function(e) {
	return this.regexp_eatControlEscape(e) || this.regexp_eatCControlLetter(e) || this.regexp_eatZero(e) || this.regexp_eatHexEscapeSequence(e) || this.regexp_eatRegExpUnicodeEscapeSequence(e, !1) || !e.switchU && this.regexp_eatLegacyOctalEscapeSequence(e) || this.regexp_eatIdentityEscape(e);
}, W.regexp_eatCControlLetter = function(e) {
	var t = e.pos;
	if (e.eat(99)) {
		if (this.regexp_eatControlLetter(e)) return !0;
		e.pos = t;
	}
	return !1;
}, W.regexp_eatZero = function(e) {
	return e.current() === 48 && !gp(e.lookahead()) && (e.lastIntValue = 0, e.advance(), !0);
}, W.regexp_eatControlEscape = function(e) {
	var t = e.current();
	return t === 116 ? (e.lastIntValue = 9, e.advance(), !0) : t === 110 ? (e.lastIntValue = 10, e.advance(), !0) : t === 118 ? (e.lastIntValue = 11, e.advance(), !0) : t === 102 ? (e.lastIntValue = 12, e.advance(), !0) : t === 114 && (e.lastIntValue = 13, e.advance(), !0);
}, W.regexp_eatControlLetter = function(e) {
	var t = e.current();
	return fp(t) ? (e.lastIntValue = t % 32, e.advance(), !0) : !1;
}, W.regexp_eatRegExpUnicodeEscapeSequence = function(e, t) {
	t === void 0 && (t = !1);
	var n = e.pos, r = t || e.switchU;
	if (e.eat(117)) {
		if (this.regexp_eatFixedHexDigits(e, 4)) {
			var i = e.lastIntValue;
			if (r && i >= 55296 && i <= 56319) {
				var a = e.pos;
				if (e.eat(92) && e.eat(117) && this.regexp_eatFixedHexDigits(e, 4)) {
					var o = e.lastIntValue;
					if (o >= 56320 && o <= 57343) return e.lastIntValue = (i - 55296) * 1024 + (o - 56320) + 65536, !0;
				}
				e.pos = a, e.lastIntValue = i;
			}
			return !0;
		}
		if (r && e.eat(123) && this.regexp_eatHexDigits(e) && e.eat(125) && function(e) {
			return e >= 0 && e <= 1114111;
		}(e.lastIntValue)) return !0;
		r && e.raise(`Invalid unicode escape`), e.pos = n;
	}
	return !1;
}, W.regexp_eatIdentityEscape = function(e) {
	if (e.switchU) return this.regexp_eatSyntaxCharacter(e) ? !0 : e.eat(47) ? (e.lastIntValue = 47, !0) : !1;
	var t = e.current();
	return t !== 99 && (!e.switchN || t !== 107) && (e.lastIntValue = t, e.advance(), !0);
}, W.regexp_eatDecimalEscape = function(e) {
	e.lastIntValue = 0;
	var t = e.current();
	if (t >= 49 && t <= 57) {
		do
			e.lastIntValue = 10 * e.lastIntValue + (t - 48), e.advance();
		while ((t = e.current()) >= 48 && t <= 57);
		return !0;
	}
	return !1;
};
var pp = 0, K = 1, q = 2;
function mp(e) {
	return fp(e) || e === 95;
}
function hp(e) {
	return mp(e) || gp(e);
}
function gp(e) {
	return e >= 48 && e <= 57;
}
function _p(e) {
	return e >= 48 && e <= 57 || e >= 65 && e <= 70 || e >= 97 && e <= 102;
}
function em(e) {
	return e >= 65 && e <= 70 ? 10 + (e - 65) : e >= 97 && e <= 102 ? 10 + (e - 97) : e - 48;
}
function tm(e) {
	return e >= 48 && e <= 55;
}
W.regexp_eatCharacterClassEscape = function(e) {
	var t = e.current();
	if (t === 100 || t === 68 || t === 115 || t === 83 || t === 119 || t === 87) return e.lastIntValue = -1, e.advance(), K;
	var n = !1;
	if (e.switchU && this.options.ecmaVersion >= 9 && ((n = t === 80) || t === 112)) {
		e.lastIntValue = -1, e.advance();
		var r;
		if (e.eat(123) && (r = this.regexp_eatUnicodePropertyValueExpression(e)) && e.eat(125)) return n && r === q && e.raise(`Invalid property name`), r;
		e.raise(`Invalid property name`);
	}
	return pp;
}, W.regexp_eatUnicodePropertyValueExpression = function(e) {
	var t = e.pos;
	if (this.regexp_eatUnicodePropertyName(e) && e.eat(61)) {
		var n = e.lastStringValue;
		if (this.regexp_eatUnicodePropertyValue(e)) {
			var r = e.lastStringValue;
			return this.regexp_validateUnicodePropertyNameAndValue(e, n, r), K;
		}
	}
	if (e.pos = t, this.regexp_eatLoneUnicodePropertyNameOrValue(e)) {
		var i = e.lastStringValue;
		return this.regexp_validateUnicodePropertyNameOrValue(e, i);
	}
	return pp;
}, W.regexp_validateUnicodePropertyNameAndValue = function(e, t, n) {
	ml(e.unicodeProperties.nonBinary, t) || e.raise(`Invalid property name`), e.unicodeProperties.nonBinary[t].test(n) || e.raise(`Invalid property value`);
}, W.regexp_validateUnicodePropertyNameOrValue = function(e, t) {
	if (e.unicodeProperties.binary.test(t)) return K;
	if (e.switchV && e.unicodeProperties.binaryOfStrings.test(t)) return q;
	e.raise(`Invalid property name`);
}, W.regexp_eatUnicodePropertyName = function(e) {
	var t = 0;
	for (e.lastStringValue = ``; mp(t = e.current());) e.lastStringValue += F(t), e.advance();
	return e.lastStringValue !== ``;
}, W.regexp_eatUnicodePropertyValue = function(e) {
	var t = 0;
	for (e.lastStringValue = ``; hp(t = e.current());) e.lastStringValue += F(t), e.advance();
	return e.lastStringValue !== ``;
}, W.regexp_eatLoneUnicodePropertyNameOrValue = function(e) {
	return this.regexp_eatUnicodePropertyValue(e);
}, W.regexp_eatCharacterClass = function(e) {
	if (e.eat(91)) {
		var t = e.eat(94), n = this.regexp_classContents(e);
		return e.eat(93) || e.raise(`Unterminated character class`), t && n === q && e.raise(`Negated character class may contain strings`), !0;
	}
	return !1;
}, W.regexp_classContents = function(e) {
	return e.current() === 93 ? K : e.switchV ? this.regexp_classSetExpression(e) : (this.regexp_nonEmptyClassRanges(e), K);
}, W.regexp_nonEmptyClassRanges = function(e) {
	for (; this.regexp_eatClassAtom(e);) {
		var t = e.lastIntValue;
		if (e.eat(45) && this.regexp_eatClassAtom(e)) {
			var n = e.lastIntValue;
			e.switchU && (t === -1 || n === -1) && e.raise(`Invalid character class`), t !== -1 && n !== -1 && t > n && e.raise(`Range out of order in character class`);
		}
	}
}, W.regexp_eatClassAtom = function(e) {
	var t = e.pos;
	if (e.eat(92)) {
		if (this.regexp_eatClassEscape(e)) return !0;
		if (e.switchU) {
			var n = e.current();
			(n === 99 || tm(n)) && e.raise(`Invalid class escape`), e.raise(`Invalid escape`);
		}
		e.pos = t;
	}
	var r = e.current();
	return r !== 93 && (e.lastIntValue = r, e.advance(), !0);
}, W.regexp_eatClassEscape = function(e) {
	var t = e.pos;
	if (e.eat(98)) return e.lastIntValue = 8, !0;
	if (e.switchU && e.eat(45)) return e.lastIntValue = 45, !0;
	if (!e.switchU && e.eat(99)) {
		if (this.regexp_eatClassControlLetter(e)) return !0;
		e.pos = t;
	}
	return this.regexp_eatCharacterClassEscape(e) || this.regexp_eatCharacterEscape(e);
}, W.regexp_classSetExpression = function(e) {
	var t = K, n;
	if (!this.regexp_eatClassSetRange(e)) {
		if (n = this.regexp_eatClassSetOperand(e)) {
			n === q && (t = q);
			for (var r = e.pos; e.eatChars([38, 38]);) e.current() !== 38 && (n = this.regexp_eatClassSetOperand(e)) ? n !== q && (t = K) : e.raise(`Invalid character in character class`);
			if (r !== e.pos) return t;
			for (; e.eatChars([45, 45]);) this.regexp_eatClassSetOperand(e) || e.raise(`Invalid character in character class`);
			if (r !== e.pos) return t;
		} else e.raise(`Invalid character in character class`);
	}
	for (;;) if (!this.regexp_eatClassSetRange(e)) {
		if (!(n = this.regexp_eatClassSetOperand(e))) return t;
		n === q && (t = q);
	}
}, W.regexp_eatClassSetRange = function(e) {
	var t = e.pos;
	if (this.regexp_eatClassSetCharacter(e)) {
		var n = e.lastIntValue;
		if (e.eat(45) && this.regexp_eatClassSetCharacter(e)) {
			var r = e.lastIntValue;
			return n !== -1 && r !== -1 && n > r && e.raise(`Range out of order in character class`), !0;
		}
		e.pos = t;
	}
	return !1;
}, W.regexp_eatClassSetOperand = function(e) {
	return this.regexp_eatClassSetCharacter(e) ? K : this.regexp_eatClassStringDisjunction(e) || this.regexp_eatNestedClass(e);
}, W.regexp_eatNestedClass = function(e) {
	var t = e.pos;
	if (e.eat(91)) {
		var n = e.eat(94), r = this.regexp_classContents(e);
		if (e.eat(93)) return n && r === q && e.raise(`Negated character class may contain strings`), r;
		e.pos = t;
	}
	if (e.eat(92)) {
		var i = this.regexp_eatCharacterClassEscape(e);
		if (i) return i;
		e.pos = t;
	}
	return null;
}, W.regexp_eatClassStringDisjunction = function(e) {
	var t = e.pos;
	if (e.eatChars([92, 113])) {
		if (e.eat(123)) {
			var n = this.regexp_classStringDisjunctionContents(e);
			if (e.eat(125)) return n;
		} else e.raise(`Invalid escape`);
		e.pos = t;
	}
	return null;
}, W.regexp_classStringDisjunctionContents = function(e) {
	for (var t = this.regexp_classString(e); e.eat(124);) this.regexp_classString(e) === q && (t = q);
	return t;
}, W.regexp_classString = function(e) {
	for (var t = 0; this.regexp_eatClassSetCharacter(e);) t++;
	return t === 1 ? K : q;
}, W.regexp_eatClassSetCharacter = function(e) {
	var t = e.pos;
	if (e.eat(92)) return this.regexp_eatCharacterEscape(e) || this.regexp_eatClassSetReservedPunctuator(e) ? !0 : e.eat(98) ? (e.lastIntValue = 8, !0) : (e.pos = t, !1);
	var n = e.current();
	return n < 0 || n === e.lookahead() && (n === 33 || n >= 35 && n <= 38 || n >= 42 && n <= 44 || n === 46 || n >= 58 && n <= 64 || n === 94 || n === 96 || n === 126) || n === 40 || n === 41 || n === 45 || n === 47 || n >= 91 && n <= 93 || n >= 123 && n <= 125 ? !1 : (e.advance(), e.lastIntValue = n, !0);
}, W.regexp_eatClassSetReservedPunctuator = function(e) {
	var t = e.current();
	return t === 33 || t === 35 || t === 37 || t === 38 || t === 44 || t === 45 || t >= 58 && t <= 62 || t === 64 || t === 96 || t === 126 ? (e.lastIntValue = t, e.advance(), !0) : !1;
}, W.regexp_eatClassControlLetter = function(e) {
	var t = e.current();
	return gp(t) || t === 95 ? (e.lastIntValue = t % 32, e.advance(), !0) : !1;
}, W.regexp_eatHexEscapeSequence = function(e) {
	var t = e.pos;
	if (e.eat(120)) {
		if (this.regexp_eatFixedHexDigits(e, 2)) return !0;
		e.switchU && e.raise(`Invalid escape`), e.pos = t;
	}
	return !1;
}, W.regexp_eatDecimalDigits = function(e) {
	var t = e.pos, n = 0;
	for (e.lastIntValue = 0; gp(n = e.current());) e.lastIntValue = 10 * e.lastIntValue + (n - 48), e.advance();
	return e.pos !== t;
}, W.regexp_eatHexDigits = function(e) {
	var t = e.pos, n = 0;
	for (e.lastIntValue = 0; _p(n = e.current());) e.lastIntValue = 16 * e.lastIntValue + em(n), e.advance();
	return e.pos !== t;
}, W.regexp_eatLegacyOctalEscapeSequence = function(e) {
	if (this.regexp_eatOctalDigit(e)) {
		var t = e.lastIntValue;
		if (this.regexp_eatOctalDigit(e)) {
			var n = e.lastIntValue;
			e.lastIntValue = t <= 3 && this.regexp_eatOctalDigit(e) ? t * 64 + n * 8 + e.lastIntValue : t * 8 + n;
		} else e.lastIntValue = t;
		return !0;
	}
	return !1;
}, W.regexp_eatOctalDigit = function(e) {
	var t = e.current();
	return tm(t) ? (e.lastIntValue = t - 48, e.advance(), !0) : (e.lastIntValue = 0, !1);
}, W.regexp_eatFixedHexDigits = function(e, t) {
	var n = e.pos;
	e.lastIntValue = 0;
	for (var r = 0; r < t; ++r) {
		var i = e.current();
		if (!_p(i)) return e.pos = n, !1;
		e.lastIntValue = 16 * e.lastIntValue + em(i), e.advance();
	}
	return !0;
};
var nm = function(e) {
	this.type = e.type, this.value = e.value, this.start = e.start, this.end = e.end, e.options.locations && (this.loc = new nu(e, e.startLoc, e.endLoc)), e.options.ranges && (this.range = [e.start, e.end]);
}, J = I.prototype;
function rm(e) {
	return typeof BigInt == `function` ? BigInt(e.replace(/_/g, ``)) : null;
}
J.next = function(e) {
	!e && this.type.keyword && this.containsEsc && this.raiseRecoverable(this.start, `Escape sequence in keyword ` + this.type.keyword), this.options.onToken && this.options.onToken(new nm(this)), this.lastTokEnd = this.end, this.lastTokStart = this.start, this.lastTokEndLoc = this.endLoc, this.lastTokStartLoc = this.startLoc, this.nextToken();
}, J.getToken = function() {
	return this.next(), new nm(this);
}, typeof Symbol < `u` && (J[Symbol.iterator] = function() {
	var e = this;
	return { next: function() {
		var t = e.getToken();
		return {
			done: t.type === M.eof,
			value: t
		};
	} };
}), J.nextToken = function() {
	var e = this.curContext();
	if (e && e.preserveSpace || this.skipSpace(), this.start = this.pos, this.options.locations && (this.startLoc = this.curPosition()), this.pos >= this.input.length) return this.finishToken(M.eof);
	if (e.override) return e.override(this);
	this.readToken(this.fullCharCodeAtPos());
}, J.readToken = function(e) {
	return T(e, this.options.ecmaVersion >= 6) || e === 92 ? this.readWord() : this.getTokenFromCode(e);
}, J.fullCharCodeAt = function(e) {
	var t = this.input.charCodeAt(e);
	if (t <= 55295 || t >= 56320) return t;
	var n = this.input.charCodeAt(e + 1);
	return n <= 56319 || n >= 57344 ? t : (t << 10) + n - 56613888;
}, J.fullCharCodeAtPos = function() {
	return this.fullCharCodeAt(this.pos);
}, J.skipBlockComment = function() {
	var e = this.options.onComment && this.curPosition(), t = this.pos, n = this.input.indexOf(`*/`, this.pos += 2);
	if (n === -1 && this.raise(this.pos - 2, `Unterminated comment`), this.pos = n + 2, this.options.locations) for (var r = void 0, i = t; (r = ll(this.input, i, this.pos)) > -1;) ++this.curLine, i = this.lineStart = r;
	this.options.onComment && this.options.onComment(!0, this.input.slice(t + 2, n), t, this.pos, e, this.curPosition());
}, J.skipLineComment = function(e) {
	for (var t = this.pos, n = this.options.onComment && this.curPosition(), r = this.input.charCodeAt(this.pos += e); this.pos < this.input.length && !cl(r);) r = this.input.charCodeAt(++this.pos);
	this.options.onComment && this.options.onComment(!1, this.input.slice(t + e, this.pos), t, this.pos, n, this.curPosition());
}, J.skipSpace = function() {
	e: for (; this.pos < this.input.length;) {
		var e = this.input.charCodeAt(this.pos);
		switch (e) {
			case 32:
			case 160:
				++this.pos;
				break;
			case 13: this.input.charCodeAt(this.pos + 1) === 10 && ++this.pos;
			case 10:
			case 8232:
			case 8233:
				++this.pos, this.options.locations && (++this.curLine, this.lineStart = this.pos);
				break;
			case 47:
				switch (this.input.charCodeAt(this.pos + 1)) {
					case 42:
						this.skipBlockComment();
						break;
					case 47:
						this.skipLineComment(2);
						break;
					default: break e;
				}
				break;
			default: if (e > 8 && e < 14 || e >= 5760 && ul.test(String.fromCharCode(e))) ++this.pos;
			else break e;
		}
	}
}, J.finishToken = function(e, t) {
	this.end = this.pos, this.options.locations && (this.endLoc = this.curPosition());
	var n = this.type;
	this.type = e, this.value = t, this.updateContext(n);
}, J.readToken_dot = function() {
	var e = this.input.charCodeAt(this.pos + 1);
	if (e >= 48 && e <= 57) return this.readNumber(!0);
	var t = this.input.charCodeAt(this.pos + 2);
	return this.options.ecmaVersion >= 6 && e === 46 && t === 46 ? (this.pos += 3, this.finishToken(M.ellipsis)) : (++this.pos, this.finishToken(M.dot));
}, J.readToken_slash = function() {
	var e = this.input.charCodeAt(this.pos + 1);
	return this.exprAllowed ? (++this.pos, this.readRegexp()) : e === 61 ? this.finishOp(M.assign, 2) : this.finishOp(M.slash, 1);
}, J.readToken_mult_modulo_exp = function(e) {
	var t = this.input.charCodeAt(this.pos + 1), n = 1, r = e === 42 ? M.star : M.modulo;
	return this.options.ecmaVersion >= 7 && e === 42 && t === 42 && (++n, r = M.starstar, t = this.input.charCodeAt(this.pos + 2)), t === 61 ? this.finishOp(M.assign, n + 1) : this.finishOp(r, n);
}, J.readToken_pipe_amp = function(e) {
	var t = this.input.charCodeAt(this.pos + 1);
	return t === e ? this.options.ecmaVersion >= 12 && this.input.charCodeAt(this.pos + 2) === 61 ? this.finishOp(M.assign, 3) : this.finishOp(e === 124 ? M.logicalOR : M.logicalAND, 2) : t === 61 ? this.finishOp(M.assign, 2) : this.finishOp(e === 124 ? M.bitwiseOR : M.bitwiseAND, 1);
}, J.readToken_caret = function() {
	return this.input.charCodeAt(this.pos + 1) === 61 ? this.finishOp(M.assign, 2) : this.finishOp(M.bitwiseXOR, 1);
}, J.readToken_plus_min = function(e) {
	var t = this.input.charCodeAt(this.pos + 1);
	return t === e ? t === 45 && !this.inModule && this.input.charCodeAt(this.pos + 2) === 62 && (this.lastTokEnd === 0 || N.test(this.input.slice(this.lastTokEnd, this.pos))) ? (this.skipLineComment(3), this.skipSpace(), this.nextToken()) : this.finishOp(M.incDec, 2) : t === 61 ? this.finishOp(M.assign, 2) : this.finishOp(M.plusMin, 1);
}, J.readToken_lt_gt = function(e) {
	var t = this.input.charCodeAt(this.pos + 1), n = 1;
	return t === e ? (n = e === 62 && this.input.charCodeAt(this.pos + 2) === 62 ? 3 : 2, this.input.charCodeAt(this.pos + n) === 61 ? this.finishOp(M.assign, n + 1) : this.finishOp(M.bitShift, n)) : t === 33 && e === 60 && !this.inModule && this.input.charCodeAt(this.pos + 2) === 45 && this.input.charCodeAt(this.pos + 3) === 45 ? (this.skipLineComment(4), this.skipSpace(), this.nextToken()) : (t === 61 && (n = 2), this.finishOp(M.relational, n));
}, J.readToken_eq_excl = function(e) {
	var t = this.input.charCodeAt(this.pos + 1);
	return t === 61 ? this.finishOp(M.equality, this.input.charCodeAt(this.pos + 2) === 61 ? 3 : 2) : e === 61 && t === 62 && this.options.ecmaVersion >= 6 ? (this.pos += 2, this.finishToken(M.arrow)) : this.finishOp(e === 61 ? M.eq : M.prefix, 1);
}, J.readToken_question = function() {
	var e = this.options.ecmaVersion;
	if (e >= 11) {
		var t = this.input.charCodeAt(this.pos + 1);
		if (t === 46) {
			var n = this.input.charCodeAt(this.pos + 2);
			if (n < 48 || n > 57) return this.finishOp(M.questionDot, 2);
		}
		if (t === 63) return e >= 12 && this.input.charCodeAt(this.pos + 2) === 61 ? this.finishOp(M.assign, 3) : this.finishOp(M.coalesce, 2);
	}
	return this.finishOp(M.question, 1);
}, J.readToken_numberSign = function() {
	var e = this.options.ecmaVersion, t = 35;
	if (e >= 13 && (++this.pos, t = this.fullCharCodeAtPos(), T(t, !0) || t === 92)) return this.finishToken(M.privateId, this.readWord1());
	this.raise(this.pos, `Unexpected character '` + F(t) + `'`);
}, J.getTokenFromCode = function(e) {
	switch (e) {
		case 46: return this.readToken_dot();
		case 40: return ++this.pos, this.finishToken(M.parenL);
		case 41: return ++this.pos, this.finishToken(M.parenR);
		case 59: return ++this.pos, this.finishToken(M.semi);
		case 44: return ++this.pos, this.finishToken(M.comma);
		case 91: return ++this.pos, this.finishToken(M.bracketL);
		case 93: return ++this.pos, this.finishToken(M.bracketR);
		case 123: return ++this.pos, this.finishToken(M.braceL);
		case 125: return ++this.pos, this.finishToken(M.braceR);
		case 58: return ++this.pos, this.finishToken(M.colon);
		case 96:
			if (this.options.ecmaVersion < 6) break;
			return ++this.pos, this.finishToken(M.backQuote);
		case 48:
			var t = this.input.charCodeAt(this.pos + 1);
			if (t === 120 || t === 88) return this.readRadixNumber(16);
			if (this.options.ecmaVersion >= 6) {
				if (t === 111 || t === 79) return this.readRadixNumber(8);
				if (t === 98 || t === 66) return this.readRadixNumber(2);
			}
		case 49:
		case 50:
		case 51:
		case 52:
		case 53:
		case 54:
		case 55:
		case 56:
		case 57: return this.readNumber(!1);
		case 34:
		case 39: return this.readString(e);
		case 47: return this.readToken_slash();
		case 37:
		case 42: return this.readToken_mult_modulo_exp(e);
		case 124:
		case 38: return this.readToken_pipe_amp(e);
		case 94: return this.readToken_caret();
		case 43:
		case 45: return this.readToken_plus_min(e);
		case 60:
		case 62: return this.readToken_lt_gt(e);
		case 61:
		case 33: return this.readToken_eq_excl(e);
		case 63: return this.readToken_question();
		case 126: return this.finishOp(M.prefix, 1);
		case 35: return this.readToken_numberSign();
	}
	this.raise(this.pos, `Unexpected character '` + F(e) + `'`);
}, J.finishOp = function(e, t) {
	var n = this.input.slice(this.pos, this.pos + t);
	return this.pos += t, this.finishToken(e, n);
}, J.readRegexp = function() {
	for (var e, t, n = this.pos;;) {
		this.pos >= this.input.length && this.raise(n, `Unterminated regular expression`);
		var r = this.input.charAt(this.pos);
		if (N.test(r) && this.raise(n, `Unterminated regular expression`), e) e = !1;
		else {
			if (r === `[`) t = !0;
			else if (r === `]` && t) t = !1;
			else if (r === `/` && !t) break;
			e = r === `\\`;
		}
		++this.pos;
	}
	var i = this.input.slice(n, this.pos);
	++this.pos;
	var a = this.pos, o = this.readWord1();
	this.containsEsc && this.unexpected(a);
	var s = this.regexpState ||= new G(this);
	s.reset(n, i, o), this.validateRegExpFlags(s), this.validateRegExpPattern(s);
	var c = null;
	try {
		c = new RegExp(i, o);
	} catch {}
	return this.finishToken(M.regexp, {
		pattern: i,
		flags: o,
		value: c
	});
}, J.readInt = function(e, t, n) {
	for (var r = this.options.ecmaVersion >= 12 && t === void 0, i = n && this.input.charCodeAt(this.pos) === 48, a = this.pos, o = 0, s = 0, c = 0, l = t ?? 1 / 0; c < l; ++c, ++this.pos) {
		var u = this.input.charCodeAt(this.pos), d = void 0;
		if (r && u === 95) i && this.raiseRecoverable(this.pos, `Numeric separator is not allowed in legacy octal numeric literals`), s === 95 && this.raiseRecoverable(this.pos, `Numeric separator must be exactly one underscore`), c === 0 && this.raiseRecoverable(this.pos, `Numeric separator is not allowed at the first of digits`), s = u;
		else {
			if ((d = u >= 97 ? u - 97 + 10 : u >= 65 ? u - 65 + 10 : u >= 48 && u <= 57 ? u - 48 : 1 / 0) >= e) break;
			s = u, o = o * e + d;
		}
	}
	return r && s === 95 && this.raiseRecoverable(this.pos - 1, `Numeric separator is not allowed at the last of digits`), this.pos === a || t != null && this.pos - a !== t ? null : o;
}, J.readRadixNumber = function(e) {
	var t = this.pos;
	this.pos += 2;
	var n = this.readInt(e);
	return n ?? this.raise(this.start + 2, `Expected number in radix ` + e), this.options.ecmaVersion >= 11 && this.input.charCodeAt(this.pos) === 110 ? (n = rm(this.input.slice(t, this.pos)), ++this.pos) : T(this.fullCharCodeAtPos()) && this.raise(this.pos, `Identifier directly after number`), this.finishToken(M.num, n);
}, J.readNumber = function(e) {
	var t = this.pos;
	!e && this.readInt(10, void 0, !0) === null && this.raise(t, `Invalid number`);
	var n = this.pos - t >= 2 && this.input.charCodeAt(t) === 48;
	n && this.strict && this.raise(t, `Invalid number`);
	var r = this.input.charCodeAt(this.pos);
	if (!n && !e && this.options.ecmaVersion >= 11 && r === 110) {
		var i = rm(this.input.slice(t, this.pos));
		return ++this.pos, T(this.fullCharCodeAtPos()) && this.raise(this.pos, `Identifier directly after number`), this.finishToken(M.num, i);
	}
	n && /[89]/.test(this.input.slice(t, this.pos)) && (n = !1), r === 46 && !n && (++this.pos, this.readInt(10), r = this.input.charCodeAt(this.pos)), r !== 69 && r !== 101 || n || (((r = this.input.charCodeAt(++this.pos)) === 43 || r === 45) && ++this.pos, this.readInt(10) === null && this.raise(t, `Invalid number`)), T(this.fullCharCodeAtPos()) && this.raise(this.pos, `Identifier directly after number`);
	var a = function(e, t) {
		return t ? parseInt(e, 8) : parseFloat(e.replace(/_/g, ``));
	}(this.input.slice(t, this.pos), n);
	return this.finishToken(M.num, a);
}, J.readCodePoint = function() {
	var e = this.input.charCodeAt(this.pos), t;
	if (e === 123) {
		this.options.ecmaVersion < 6 && this.unexpected();
		var n = ++this.pos;
		t = this.readHexChar(this.input.indexOf(`}`, this.pos) - this.pos), ++this.pos, t > 1114111 && this.invalidStringToken(n, `Code point out of bounds`);
	} else t = this.readHexChar(4);
	return t;
}, J.readString = function(e) {
	for (var t = ``, n = ++this.pos;;) {
		this.pos >= this.input.length && this.raise(this.start, `Unterminated string constant`);
		var r = this.input.charCodeAt(this.pos);
		if (r === e) break;
		r === 92 ? (t += this.input.slice(n, this.pos), t += this.readEscapedChar(!1), n = this.pos) : r === 8232 || r === 8233 ? (this.options.ecmaVersion < 10 && this.raise(this.start, `Unterminated string constant`), ++this.pos, this.options.locations && (this.curLine++, this.lineStart = this.pos)) : (cl(r) && this.raise(this.start, `Unterminated string constant`), ++this.pos);
	}
	return t += this.input.slice(n, this.pos++), this.finishToken(M.string, t);
};
var im = {};
J.tryReadTemplateToken = function() {
	this.inTemplateElement = !0;
	try {
		this.readTmplToken();
	} catch (e) {
		if (e === im) this.readInvalidTemplateToken();
		else throw e;
	}
	this.inTemplateElement = !1;
}, J.invalidStringToken = function(e, t) {
	if (this.inTemplateElement && this.options.ecmaVersion >= 9) throw im;
	this.raise(e, t);
}, J.readTmplToken = function() {
	for (var e = ``, t = this.pos;;) {
		this.pos >= this.input.length && this.raise(this.start, `Unterminated template`);
		var n = this.input.charCodeAt(this.pos);
		if (n === 96 || n === 36 && this.input.charCodeAt(this.pos + 1) === 123) return this.pos === this.start && (this.type === M.template || this.type === M.invalidTemplate) ? n === 36 ? (this.pos += 2, this.finishToken(M.dollarBraceL)) : (++this.pos, this.finishToken(M.backQuote)) : (e += this.input.slice(t, this.pos), this.finishToken(M.template, e));
		if (n === 92) e += this.input.slice(t, this.pos), e += this.readEscapedChar(!0), t = this.pos;
		else if (cl(n)) {
			switch (e += this.input.slice(t, this.pos), ++this.pos, n) {
				case 13: this.input.charCodeAt(this.pos) === 10 && ++this.pos;
				case 10:
					e += `
`;
					break;
				default: e += String.fromCharCode(n);
			}
			this.options.locations && (++this.curLine, this.lineStart = this.pos), t = this.pos;
		} else ++this.pos;
	}
}, J.readInvalidTemplateToken = function() {
	for (; this.pos < this.input.length; this.pos++) switch (this.input[this.pos]) {
		case `\\`:
			++this.pos;
			break;
		case `$`: if (this.input[this.pos + 1] !== `{`) break;
		case "`": return this.finishToken(M.invalidTemplate, this.input.slice(this.start, this.pos));
		case `\r`: this.input[this.pos + 1] === `
` && ++this.pos;
		case `
`:
		case `\u2028`:
		case `\u2029`: ++this.curLine, this.lineStart = this.pos + 1;
	}
	this.raise(this.start, `Unterminated template`);
}, J.readEscapedChar = function(e) {
	var t = this.input.charCodeAt(++this.pos);
	switch (++this.pos, t) {
		case 110: return `
`;
		case 114: return `\r`;
		case 120: return String.fromCharCode(this.readHexChar(2));
		case 117: return F(this.readCodePoint());
		case 116: return `	`;
		case 98: return `\b`;
		case 118: return `\v`;
		case 102: return `\f`;
		case 13: this.input.charCodeAt(this.pos) === 10 && ++this.pos;
		case 10: return this.options.locations && (this.lineStart = this.pos, ++this.curLine), ``;
		case 56:
		case 57: if (this.strict && this.invalidStringToken(this.pos - 1, `Invalid escape sequence`), e) {
			var n = this.pos - 1;
			this.invalidStringToken(n, `Invalid escape sequence in template string`);
		}
		default:
			if (t >= 48 && t <= 55) {
				var r = this.input.substr(this.pos - 1, 3).match(/^[0-7]+/)[0], i = parseInt(r, 8);
				return i > 255 && (r = r.slice(0, -1), i = parseInt(r, 8)), this.pos += r.length - 1, t = this.input.charCodeAt(this.pos), (r !== `0` || t === 56 || t === 57) && (this.strict || e) && this.invalidStringToken(this.pos - 1 - r.length, e ? `Octal literal in template string` : `Octal literal in strict mode`), String.fromCharCode(i);
			}
			return cl(t) ? (this.options.locations && (this.lineStart = this.pos, ++this.curLine), ``) : String.fromCharCode(t);
	}
}, J.readHexChar = function(e) {
	var t = this.pos, n = this.readInt(16, e);
	return n === null && this.invalidStringToken(t, `Bad character escape sequence`), n;
}, J.readWord1 = function() {
	this.containsEsc = !1;
	for (var e = ``, t = !0, n = this.pos, r = this.options.ecmaVersion >= 6; this.pos < this.input.length;) {
		var i = this.fullCharCodeAtPos();
		if (E(i, r)) this.pos += i <= 65535 ? 1 : 2;
		else if (i === 92) {
			this.containsEsc = !0, e += this.input.slice(n, this.pos);
			var a = this.pos;
			this.input.charCodeAt(++this.pos) !== 117 && this.invalidStringToken(this.pos, `Expecting Unicode escape sequence \\uXXXX`), ++this.pos;
			var o = this.readCodePoint();
			(t ? T : E)(o, r) || this.invalidStringToken(a, `Invalid Unicode escape`), e += F(o), n = this.pos;
		} else break;
		t = !1;
	}
	return e + this.input.slice(n, this.pos);
}, J.readWord = function() {
	var e = this.readWord1(), t = M.name;
	return this.keywords.test(e) && (t = ol[e]), this.finishToken(t, e);
}, I.acorn = {
	Parser: I,
	version: `8.19.0`,
	defaultOptions: iu,
	Position: tu,
	SourceLocation: nu,
	getLineInfo: ru,
	Node: cf,
	TokenType: D,
	tokTypes: M,
	keywordTypes: ol,
	TokContext: b,
	tokContexts: H,
	isIdentifierChar: E,
	isIdentifierStart: T,
	Token: nm,
	isNewLine: cl,
	lineBreak: N,
	lineBreakG: sl,
	nonASCIIwhitespace: ul
};
function am(e, t) {
	return I.parse(e, t);
}
function Y(e, t) {
	return Object.assign(new b$3(e, t), { fatal: !0 });
}
function om(e) {
	return Y(e instanceof Error ? e.message : String(e), { cause: e });
}
const sm = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/, cm = /^[a-zA-Z_][a-zA-Z0-9_]*$/, lm = /^[ \t]*(?:import(?:\s+[\w$]|\s*(?:[*{(]|['"]))|export(?:\s+(?:async\s+)?(?:function|const|let|var|class|default)\b|\s*[{*]))/m;
function um(e, t) {
	if (!sm.test(t)) throw Y(`Invalid dynamic workflow ${e} ${JSON.stringify(t)}. Use a valid JavaScript identifier: letters, digits, "_" and "$", not starting with a digit.`);
}
function dm(e) {
	return Array.isArray(e) ? `[${e.map(dm).join(`,`)}]` : e && typeof e == `object` ? `{${Object.entries(e).sort(([e], [t]) => e < t ? -1 : +(e > t)).map(([e, t]) => `${JSON.stringify(e)}:${dm(t)}`).join(`,`)}}` : JSON.stringify(e);
}
async function fm(e) {
	let t = await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(e));
	return Array.from(new Uint8Array(t)).map((e) => e.toString(16).padStart(2, `0`)).join(``);
}
function pm(e) {
	let t = [];
	for (let n of Object.values(e)) for (let e of Array.isArray(n) ? n : [n]) e && typeof e == `object` && `type` in e && t.push(e);
	return t;
}
function mm(e) {
	return `workflow//dynamic/${e.sourceHash.slice(0, 32)}//${e.exportName}`;
}
async function hm(e, t) {
	let n = t.exportName ?? `workflow`;
	if (n.length > 64) throw Y(`Dynamic workflow exportName is ${n.length} characters, over the 64-character limit. It becomes part of the workflow id and queue name.`);
	if (um(`exportName`, n), !cm.test(n)) throw Y(`Invalid dynamic workflow exportName ${JSON.stringify(n)}. Use letters, digits, and "_", not starting with a digit; "$" cannot appear in workflow queue names.`);
	if (function(e, t) {
		let n = new TextEncoder().encode(e).byteLength;
		if (n > 131072) throw Y(`Dynamic workflow source is ${n} bytes, over the 131072-byte limit.`);
		if (lm.test(e)) throw Y("Dynamic workflow source cannot use `import` or `export`. Reach registered steps through the injected `steps` object instead.");
		let r = function(e, t) {
			try {
				return am(e, {
					ecmaVersion: 2024,
					sourceType: `script`
				});
			} catch (e) {
				throw Y(`Dynamic workflow source is not valid JavaScript: ${e instanceof Error ? e.message : String(e)}. The source is evaluated as-is, so it cannot contain TypeScript syntax or module declarations. If the error is at an \`await\`, declare the function as \`async function ${t}(...)\`.`);
			}
		}(e, t), i = function(e, t) {
			let n = `Dynamic workflow source must declare \`async function ${t}(...)\` at top level`, r = e.body.filter((e) => e.type === `FunctionDeclaration` && e.id.name === t), [i] = r, a = ``;
			if (r.length > 1 ? a = ` exactly once, but declares \`function ${t}\` ${r.length} times` : i?.generator ? a = `, but \`${t}\` is a generator function` : i && !i.async && (a = `, but \`${t}\` is not async`), !i || a) throw Y(`${n}${a}.`);
			return i;
		}(r, t).body.body[0];
		if (i?.type !== `ExpressionStatement` || i.directive !== `use workflow`) throw Y(`Dynamic workflow function ${JSON.stringify(t)} must open with a "use workflow" directive.`);
		if (function(e, t) {
			let n = [e];
			for (; n.length > 0;) {
				let e = n.pop();
				if (e.directive === t) return !0;
				for (let t of pm(e)) n.push(t);
			}
			return !1;
		}(r, `use step`)) throw Y("Dynamic workflow source cannot declare \"use step\" functions. Register the step with the deployment and expose it through `experimental_dynamic.steps` instead.");
	}(e, n), !t.steps || Object.keys(t.steps).length === 0) throw Y("Dynamic workflow options must expose at least one registered step through `experimental_dynamic.steps`.");
	let r = Object.entries(t.steps).sort(([e], [t]) => e < t ? -1 : +(e > t)).map(([e, t]) => (um(`step alias`, e), [e, function(e, t) {
		let n = t && typeof t == `object` || typeof t == `function` ? t.stepId : void 0;
		if (typeof n != `string` || n.length === 0) throw Y(`Dynamic workflow step ${JSON.stringify(e)} must be an imported step function or an object with a non-empty \`stepId\`.`);
		return n;
	}(e, t)])), i = Object.fromEntries(r), a = await fm(`${e}
${dm(i)}`), o = mm({
		sourceHash: a,
		exportName: n
	}), s = `const __dynamicGlobalThis = globalThis;
__dynamicGlobalThis.__private_workflows ??= new Map();
const __dynamicUseStep = __dynamicGlobalThis[Symbol.for("WORKFLOW_USE_STEP")];
if (typeof __dynamicUseStep !== "function") {
  throw new Error("Dynamic workflows require a workflow VM that provides WORKFLOW_USE_STEP.");
}
const __dynamicSteps = Object.freeze({
${r.map(([e, t]) => `  [${JSON.stringify(e)}]: __dynamicUseStep(${JSON.stringify(t)})`).join(`,
`)}
});
const __dynamicSleep = __dynamicGlobalThis[Symbol.for("WORKFLOW_SLEEP")];
const __dynamicCreateHook = __dynamicGlobalThis[Symbol.for("WORKFLOW_CREATE_HOOK")];
const __dynamicWorkflow = ((steps, sleep, createHook) => (() => {
${e}
return ${n};
})())(__dynamicSteps, __dynamicSleep, __dynamicCreateHook);
Object.defineProperty(__dynamicWorkflow, "workflowId", {
  value: ${JSON.stringify(o)},
  writable: false,
  enumerable: false,
  configurable: false
});
__dynamicGlobalThis.__private_workflows.set(${JSON.stringify(o)}, __dynamicWorkflow);
`;
	return function(e) {
		try {
			am(e, {
				ecmaVersion: 2024,
				sourceType: `script`
			});
		} catch (e) {
			throw Y(`Generated dynamic workflow code is not valid JavaScript: ${e instanceof Error ? e.message : String(e)}.`);
		}
	}(s), {
		workflowName: o,
		workflowCode: s,
		metadata: {
			version: 1,
			sourceHash: a,
			exportName: n,
			steps: i
		}
	};
}
function gm(e) {
	if (!e || typeof e != `object`) return;
	let t = e.dynamicWorkflow;
	if (t && typeof t == `object` && t.version === 1 && typeof t.exportName == `string` && typeof t.sourceHash == `string`) return {
		version: 1,
		sourceHash: t.sourceHash,
		exportName: t.exportName,
		steps: t.steps && typeof t.steps == `object` ? t.steps : {}
	};
}
function _m(e) {
	return e.minRetention === void 0 && e.experimental_minRetention !== void 0 ? `experimental_minRetention` : `minRetention`;
}
function eh(e, t) {
	let { minRetention: n, experimental_minRetention: r } = e;
	if (n !== void 0 && r !== void 0 && !function(e, t) {
		if (e === t) return !0;
		let n = (e) => e instanceof Date || typeof e == `object` && e && typeof e.getTime == `function` ? e.getTime() : void 0, r = n(e);
		return r !== void 0 && r === n(t);
	}(n, r)) throw Error(`\`${t}\` was called with both \`minRetention\` and \`experimental_minRetention\` set to different values. \`experimental_minRetention\` is a deprecated alias for \`minRetention\`; pass only \`minRetention\`.`);
	return n ?? r;
}
function th(e) {
	return Math.floor(e / 6e4);
}
const nh = e$1(`@workflow/core//startHookHolderWakes`, 1, () => ({ byRunId: /* @__PURE__ */ new Map() }));
function rh(e, t) {
	let { byRunId: n } = nh, r = th(t);
	if (n.get(e) === r) return !1;
	if (n.size >= 1e3) for (let [e, t] of n) t < r && n.delete(e);
	return n.set(e, r), !0;
}
function ih(e, t) {
	let { byRunId: n } = nh;
	n.get(e) === th(t) && n.delete(e);
}
function ah(e, t) {
	return `start-hook-wake-${e}-${th(t)}`;
}
async function oh(e, t, n) {
	let r = (e) => (hm$1.debug(`Start Hook holder not woken`, {
		workflowRunId: t,
		reason: e
	}), e);
	try {
		let i = await e.runs.get(t, { resolveData: `none` }), a = Date.now();
		if (i.status !== `pending`) return r(`not_pending`);
		if (a - new Date(i.createdAt).getTime() < 6e4) return r(`too_young`);
		let o = (i.specVersion ?? 1) >= 9;
		return o && !rh(i.runId, a) ? r(`throttled`) : (await e.queue(sr(i.workflowName, dc$1(i.executionContext)), {
			runId: i.runId,
			traceCarrier: n,
			...o ? {
				requestedAt: new Date(a),
				runSpecVersion: i.specVersion
			} : {}
		}, {
			deploymentId: i.deploymentId,
			...i.specVersion === void 0 ? {} : { specVersion: i.specVersion },
			...o ? {} : { idempotencyKey: ah(i.runId, a) }
		}).catch((e) => {
			throw o && ih(i.runId, a), e;
		}), hm$1.info(`Re-published the orchestrator message of a start Hook holder stuck pending`, {
			workflowRunId: i.runId,
			reason: `woken`
		}), `woken`);
	} catch (e) {
		return tt.is(e) ? r(`not_found`) : (hm$1.warn(`Could not check or wake the holder of a refused start Hook`, {
			workflowRunId: t,
			reason: `error`,
			error: e instanceof Error ? e.message : String(e)
		}), `error`);
	}
}
function sh(e, t) {
	let n, r;
	return typeof e?.specVersion == `number` && Number.isInteger(e.specVersion) && e.specVersion >= 1 ? (n = e.specVersion, r = `probe`) : e?.format === `json` ? (n = 3, r = `probe-malformed`) : e?.healthy ? (n = 2, r = `probe-unversioned`) : (n = 6, r = e ? `probe-miss` : `no-probe-channel`), {
		specVersion: Math.min(n, t),
		source: r
	};
}
const ch = ne(), lh = e$1(`@workflow/core//latestNoOpWarning`, 1, () => ({ warned: !1 })), uh = e$1(`@workflow/core//crossDeploymentProbeMissWarning`, 1, () => ({ warned: !1 })), dh = e$1(`@workflow/core//crossDeploymentProbeCache`, 1, () => /* @__PURE__ */ new WeakMap());
async function fh(e, t) {
	let n = dh.get(e);
	n || (n = /* @__PURE__ */ new Map(), dh.set(e, n));
	let r = `${t.namespace ?? ``}\0${t.deploymentId}`, i = Date.now(), a = n.get(r);
	if (a?.probe !== void 0 && i - a.at < 6e5) return {
		probe: a.probe,
		cached: !0
	};
	let o = a !== void 0 && a.probe === void 0 && i - a.at < 6e4, s = await ii(e, {
		deploymentId: t.deploymentId,
		runId: t.runId,
		timeout: o ? 2e3 : 1e4,
		namespace: t.namespace
	}).catch(() => void 0), c = s?.format !== void 0;
	if (n.delete(r), n.set(r, {
		at: !c && o ? a.at : Date.now(),
		probe: c ? {
			...s,
			encryptionPublicKey: void 0
		} : void 0
	}), n.size > 256) {
		let e = n.keys().next().value;
		e !== void 0 && n.delete(e);
	}
	return {
		probe: s,
		cached: !1
	};
}
function ph(e) {
	if (r$5.is(e)) return `WorkflowStartError:${e.stage}`;
	let t = e?.code;
	return typeof t == `string` ? t : e instanceof Error ? e.name : typeof e;
}
function mh(e) {
	let t = r$5.is(e) ? e.cause : e;
	return g$2.is(t) && typeof t.reason == `string` ? t.reason : void 0;
}
function X(e) {
	return new g$2(`${e} No run was created.`, { code: c$2.WORLD_CONTRACT_ERROR });
}
const hh = [
	100,
	300,
	900
], gh = (e) => new Promise((t) => setTimeout(t, e));
function _h(e) {
	return lu$1.getStore()?.workflowMetadata !== void 0 && e instanceof Error && Object.defineProperty(e, "fatal", {
		value: !0,
		enumerable: !1,
		configurable: !0,
		writable: !0
	}), e;
}
function eg(e) {
	return g$2.is(e) && !ea(e);
}
async function tg(e, t, n) {
	"use step";
	return await q$2(async () => {
		let r = [], a = n ?? {};
		Array.isArray(t) ? r = t : typeof t == `object` && t && (a = t);
		let s = function(e) {
			let { hook: t, experimental_hook: n } = e;
			if (t !== void 0 && n !== void 0 && t !== n) throw new b$3("`start()` was called with both `hook` and `experimental_hook`. `experimental_hook` is a deprecated alias for `hook`; pass only `hook`.");
			return t ?? n;
		}(a), u$1 = s === void 0 ? void 0 : function(e) {
			if (typeof e?.token != `string` || e.token.length === 0) throw new b$3(`start({ hook }) requires hook.token to be a non-empty string.`);
			let t;
			try {
				t = eh(e, `start({ hook })`);
			} catch (e) {
				throw new b$3(e.message);
			}
			if (t === void 0 || t === 0) return { token: e.token };
			let n = r$2(t);
			if (!Number.isFinite(n.getTime()) || n.getTime() <= Date.now()) throw new b$3(`start({ hook }) requires hook.${_m(e)} to resolve to a future time.`);
			return {
				token: e.token,
				tokenRetentionUntil: n
			};
		}(s);
		if (u$1 && typeof e == `string`) throw Y(`start({ hook }) is not supported for dynamic workflows, so no run was created.`);
		let p, g;
		if (typeof e == `string`) {
			let t = a.experimental_dynamic;
			if (!t) throw Y("'start' was given workflow source but no `experimental_dynamic` options. Pass `{ experimental_dynamic: { steps } }` to declare which registered steps the source may call.");
			let n = await hm(e, t);
			(function() {
				if (!P$1()) throw new ne$1(`Dynamic workflows are not enabled for this project, so start() did not create a run for the given workflow source.`);
			})(), g = n.workflowName, p = {
				code: n.workflowCode,
				metadata: n.metadata
			};
		} else g = e?.workflowId;
		if (!g) throw new b$3(`'start' received an invalid workflow function. Ensure the Workflow SDK is configured correctly and the function includes a 'use workflow' directive.`, { slug: `start-invalid-workflow-function` });
		let re = sr(g, a.namespace), oe = u(a.runtime), pe = `workflow.start ${n$3(g)}`, he, _e = (e, t, n = {}) => {
			he === void 0 && (he = t, e?.setAttributes({
				...lr(t),
				...n
			}));
		}, v = async (e) => {
			e?.setAttributes({
				..._n(g),
				...er(`start`)
			}), e?.setAttributes({ ...si(r.length) });
			let t = a.world ?? await P$2();
			if (ts(t), t.specVersion >= 9 && ns$1(t), t.specVersion >= 10 && rs$1(t), t.specVersion >= 11 && is$1(t), u$1) {
				if (e?.setAttributes(sr$1(!0)), t.capabilities?.atomicStartHook?.active !== !0) throw X(`start({ hook }) requires a World that supports atomic start Hooks, and the configured World does not.`);
				if (u$1.tokenRetentionUntil !== void 0 && t.capabilities?.hookRetention?.active !== !0) throw X(`start({ hook: { minRetention } }) requires a World that supports Hook retention, and the configured World does not.`);
			}
			let n, l;
			if (a.deploymentId === void 0 || a.deploymentId === `latest`) {
				let e = await t.getDeploymentId();
				n = e, (l = a.deploymentId ?? e) === `latest` && (t.resolveLatestDeploymentId ? l = await t.resolveLatestDeploymentId() : (lh.warned || (lh.warned = !0, hm$1.warn(`deploymentId: 'latest' has no effect in this world and was ignored. It is only supported by worlds with atomic deployments, such as Vercel. The run will target the current deployment.`, { currentDeploymentId: n })), l = e));
			} else {
				l = a.deploymentId;
				try {
					n = await t.getDeploymentId();
				} catch (e) {
					hm$1.debug(`Current deployment is unavailable; starting as a cross-deployment run`, {
						deploymentId: l,
						error: String(e)
					});
				}
			}
			let f = l !== n;
			if (p && f) {
				let e = `Dynamic workflows can only start on the current deployment. This start targets ${JSON.stringify(l)} from ${n === void 0 ? `an unknown current deployment` : JSON.stringify(n)}, so no run was created.`;
				throw n === void 0 ? new b$3(e) : Y(e);
			}
			let h = `wrun_${t.createRunId ? t.createRunId(a) : ch()}`, se, pe, he, v, tt, ot$2, ut, dt, ft;
			if (e?.setAttributes(tr(h)), p && !t.capabilities?.dynamicWorkflowCode) throw Y("Dynamic workflows require a World that declares `capabilities.dynamicWorkflowCode`. This World does not, so no run was created.");
			if (!f) he = pe = se = !0, v = M$1(), tt = 1, ut = !0, dt = t.specVersion, ft = `same-deployment`;
			else if (typeof t.streams?.get != `function`) {
				if (u$1) throw X(`start({ hook }) cannot verify that the target deployment (${l}) supports atomic start Hooks: the configured World has no stream channel for the capability probe.`);
				he = pe = se = !1, tt = v = void 0, ut = !1, {specVersion: dt, source: ft} = sh(void 0, t.specVersion);
			} else {
				let { probe: n, cached: r } = await fh(t, {
					deploymentId: l,
					runId: h,
					namespace: a.namespace
				});
				u$1 && function(e, t, n) {
					if (n?.format === void 0) throw new g$2(`start({ hook }) could not verify that the target deployment (${t}) supports atomic start Hooks: it did not answer the capability probe${n?.error ? ` (${n.error})` : ``}. No run was created; retry the start.`, { code: `TIMEOUT` });
					if (n.capabilities?.atomicStartHook?.active !== !0) throw X(`start({ hook }) requires the target deployment (${t}) to support atomic start Hooks, and it does not.`);
					if (e.tokenRetentionUntil !== void 0 && n.capabilities.hookRetention?.active !== !0) throw X(`start({ hook: { minRetention } }) requires the target deployment (${t}) to support Hook retention, and it does not.`);
				}(u$1, l, n), ot$2 = n?.encryptionPublicKey;
				let i = ot(n?.workflowCoreVersion, n?.nodeVersion);
				se = i.framedByteStreams, pe = i.framedAbortStreams, he = st(i), v = n?.nodeVersion, tt = n?.hookResumeInputVersion, ut = (n?.childRunCompletionVersion ?? 0) >= 1, {specVersion: dt, source: ft} = sh(n, t.specVersion), e?.setAttributes({
					...ru$1(r),
					...!r && n?.latencyMs !== void 0 ? nu$1(n.latencyMs) : {},
					...!r && n?.error ? iu$1(n.error) : {}
				}), ft === `probe-miss` && a.specVersion === void 0 && !uh.warned && (uh.warned = !0, hm$1.warn(`The target deployment did not answer the capability probe, so the run was stamped with a fallback spec version instead of the target's own. A target on an older major version may not be able to execute it.`, {
					deploymentId: l,
					specVersion: dt,
					error: n?.error
				}));
			}
			let pt = [], ht = await up$1(), V = a.specVersion ?? dt;
			a.specVersion !== void 0 && (ft = `explicit`), V >= 9 && ns$1(t), V >= 10 && rs$1(t), V >= 11 && is$1(t), e?.setAttributes({
				...eu$1(V),
				...tu$1(ft)
			});
			let tn = (e) => new b$3(f && a.specVersion === void 0 ? `${e} spec version 4 or later, but the target deployment (${l}) runs spec version ${V}.` : `${e} a World that supports spec version 4 or later.`), nn = ic$1(V);
			if (u$1 && V < 3) throw X(`start({ hook }) requires spec version 3 or later, but this run would be stamped ${V}.`);
			u$1 && e?.setAttributes(u$1.tokenRetentionUntil ? cr(u$1.tokenRetentionUntil.toISOString()) : {});
			let x = a.allowReservedAttributes === !0, on, cn;
			if (a.attributes && Object.keys(a.attributes).length > 0) {
				if (V < 4) throw tn(`Initial workflow attributes require`);
				for (let [e, t] of Object.entries(a.attributes)) if (typeof t != `string`) throw new b$3(`Initial workflow attribute ${JSON.stringify(e)} must be a string value.`);
				let e = b$2(a.attributes, { allowReservedAttributes: x });
				on = Object.fromEntries(e.map(({ key: e, value: t }) => [e, t]));
			}
			if (a.experimental_retention !== void 0 && a.experimental_retention !== "default") {
				if (a.experimental_retention !== 0) throw new b$3(`start({ experimental_retention }) must be 0 or 'default'; received ${JSON.stringify(a.experimental_retention)}.`);
				if (V < 4) throw tn(`start({ experimental_retention }) requires`);
				cn = { ["$retention"]: `0` };
			}
			let ln = V >= 4 ? function() {
				let e = lu$1.getStore(), t = e?.workflowMetadata?.workflowRunId;
				if (t) return {
					["$rootRunId"]: e.rootRunId ?? t,
					["$parentRunId"]: t
				};
			}() : void 0, dn$1 = ln || cn ? {
				...ln,
				...on,
				...cn
			} : on, mn = dn$1 ? {
				attributes: dn$1,
				...x || ln != null || cn != null ? { allowReservedAttributes: !0 } : {}
			} : {};
			if (a.replayedFromRunId !== void 0 && !cf$1.safeParse(a.replayedFromRunId).success) throw new b$3(`replayedFromRunId must be a run ID (wrun_<ulid>); received ${JSON.stringify(String(a.replayedFromRunId).slice(0, 64))}.`);
			let gn = mh$1(ot$2), _n$1, er$1;
			if (gn) _n$1 = n2(gn), er$1 = ot$2;
			else {
				let e = await t.getEncryptionKeyForRun?.(h, {
					...a,
					deploymentId: l
				});
				_n$1 = e ? await dn(e) : void 0, er$1 = e ? oh$1((await nh$1(e)).publicKey) : void 0;
			}
			let tr$1 = a.allowSpeculativeDecisions ?? R$1(), ir = oe ?? (tr$1 === !0 ? `node` : void 0), sr = p$1(ir), cr$1 = q$1(a.namespace), ur$1 = ut ? function() {
				if (function() {
					let e = process.env.WORKFLOW_CHILD_RUN_COMPLETION_HOOK;
					return e === void 0 || e === `` || e !== `0` && e.toLowerCase() !== `false`;
				}()) return lu$1.getStore()?.workflowMetadata?.workflowRunId;
			}() : void 0, dr = {
				traceCarrier: ht,
				workflowCoreVersion: I$1,
				...cr$1 ? { queueNamespace: cr$1 } : {},
				...v ? { nodeVersion: v } : {},
				features: { encryption: !!_n$1 },
				...tt === void 0 ? {} : { hookResumeInputVersion: tt },
				...ir ? { workflowVm: ir } : {},
				...ir === `quickjs` ? { quickjsClock: `delivery` } : {},
				...tr$1 === void 0 ? {} : { ["allowSpeculativeDecisions"]: tr$1 },
				...sr === void 0 ? {} : { snapshotThreshold: sr },
				...a.replayedFromRunId ? { replayedFromRunId: a.replayedFromRunId } : {},
				...p ? { dynamicWorkflow: p.metadata } : {},
				...ur$1 ? { ["completionParentRunId"]: ur$1 } : {}
			};
			if (p) try {
				t.validateRunExecutionContext?.(dr);
			} catch (e) {
				throw om(e);
			}
			let fr = V >= 5 && he, pr$1 = a.compressArguments !== !1 && fr, _r$1 = u$1 ? n$4() : void 0, ti = await tg$1(r, h, _n$1, pt, globalThis, nn, se, pr$1, pt, pe, _r$1?.promise), ri, ii;
			if (u$1 && s?.metadata !== void 0 && (u$1.metadata = await ag$1(s.metadata, h, _n$1, globalThis, nn, fr)), p) {
				let n = await dg$1(p.code, _n$1, fr);
				n.byteLength > 24576 && t.uploadDynamicWorkflowCode ? ii = await t.uploadDynamicWorkflowCode(h, {
					workflowName: g,
					code: n
				}) : ri = n, e?.setAttributes({
					...or(!0),
					...gr(p.metadata.sourceHash),
					..._r(n.byteLength),
					...ei(ii ? `ref` : `inline`)
				});
			}
			let ai = p ? {
				...ri ? { dynamicWorkflowCode: ri } : {},
				...ii ? { dynamicWorkflowCodeRef: ii } : {}
			} : {}, oi = t.getEnvironment?.(), si$1 = {
				deploymentId: l,
				workflowName: g,
				input: ti,
				executionContext: dr,
				...er$1 ? { encryptionPublicKey: er$1 } : {},
				...mn,
				...ai,
				...u$1 ? { startHook: u$1 } : {}
			}, ci = () => t.events.create(h, {
				eventType: `run_created`,
				specVersion: V,
				eventData: si$1
			}, {
				v1Compat: nn,
				inBand: !1
			}), li = () => t.queue(re, {
				runId: h,
				traceCarrier: ht,
				...V >= 3 ? { runInput: {
					...si$1,
					specVersion: V,
					...oi === void 0 ? {} : { environment: oi }
				} } : {}
			}, {
				deploymentId: l,
				specVersion: V,
				...a.region === void 0 ? {} : { region: a.region }
			}), ui = () => ue(Promise.all(pt), (e) => {
				hm$1.warn(`Background flush of workflow argument streams failed`, {
					workflowRunId: h,
					error: e instanceof Error ? e.message : String(e)
				});
			});
			if (u$1) {
				ui(), e?.setAttributes(ml$1(l));
				let n;
				try {
					let r;
					try {
						await li();
					} catch (t) {
						if (eg(t)) throw t;
						e?.setAttributes(mr(!0)), r = { error: t };
					}
					let a, s = 0, c = () => e?.setAttributes(pr(s));
					for (; a === void 0; s++) try {
						a = await ci(), c();
					} catch (n) {
						if (C$1.is(n)) throw c(), n.conflictingRunId ? (_e(e, `rejected`, ur(n.conflictingRunId)), ue(oh(t, n.conflictingRunId, ht), () => {}), new C$1(n.token, n.conflictingRunId, { kind: `start` })) : X(`The World refused start Hook candidate "${h}" without naming the run that owns the token.`);
						if (j$1.is(n)) throw c(), X(`The World answered start Hook candidate "${h}" with EntityConflictError instead of its admission decision.`);
						if (eg(n) && n.code !== "START_HOOK_ADMISSION_DISABLED") throw c(), n;
						if (s < hh.length) {
							await gh(hh[s]);
							continue;
						}
						throw c(), _e(e, `uncertain`), new r$5(h, r ? `queue` : `admission`, r?.error ?? n);
					}
					if (a.run?.runId !== h) throw X(`The World admitted run "${a.run?.runId}" for start Hook candidate "${h}".`);
					if (a.run.startHook?.token !== u$1.token) throw new g$2(`Workflow run "${h}" was created, but the World did not confirm reserving its start Hook token, so the start was not idempotent. The run is queued and may execute.`, { code: c$2.WORLD_CONTRACT_ERROR });
					if (r) for (let t = 0;; t++) try {
						await li();
						break;
					} catch (n) {
						if (!eg(n) && t < hh.length) {
							await gh(hh[t]);
							continue;
						}
						throw _e(e, `uncertain`), new r$5(h, `queue`, n);
					}
					n = a.run.status, _r$1.resolve(!0);
				} finally {
					_r$1.resolve(!1);
				}
				return _e(e, `accepted`, nr(n)), new c_(h, {
					resilientStart: !1,
					parentRunId: ur$1
				});
			}
			let di = ci();
			if (p) {
				let { run: e } = await di;
				if (e.dynamicWorkflowCode === void 0) throw new b$3(`Workflow run ${h} was created, but this deployment's Workflow backend did not store its dynamic workflow code, so the run can never be replayed. It was not queued, so it will not execute. Dynamic workflows require a backend with encrypted dynamic-source storage; upgrade it, or start a workflow function from the build-time manifest instead.`);
			}
			let [fi, hi] = await Promise.allSettled([di, li()]);
			if (hi.status === `rejected`) throw hi.reason;
			let gi = !1;
			if (fi.status === `rejected`) {
				let e = fi.reason;
				if (!j$1.is(e)) {
					if (ea(e)) gi = !0, hm$1.warn(`Run creation event failed, but the run was accepted via the queue. The run_created event will be re-tried async by the runtime.`, {
						workflowRunId: h,
						error: e.message
					});
					else throw e;
				}
			} else {
				let e = fi.value;
				if (!nn && e.run.runId !== h) throw new b$3(`Server returned different runId than requested: expected ${h}, got ${e.run.runId}`);
			}
			return ui(), e?.setAttributes({
				...tr(h),
				...ml$1(l),
				...fi.status === `fulfilled` ? nr(fi.value.run.status) : {}
			}), new c_(h, {
				resilientStart: gi,
				parentRunId: ur$1
			});
		}, ot$3 = em$1(pe, async (e) => {
			if (!u$1) return v(e);
			try {
				return await v(e);
			} catch (t) {
				_e(e, `failed`), he !== `rejected` && e?.setAttributes(fr(ph(t)));
				let n = mh(t);
				throw n && e?.setAttributes(dr(n)), r$5.is(t) && hm$1.warn(`start({ hook }) could not confirm its candidate; retrying with the same hook token is safe`, {
					workflowRunId: t.runId,
					stage: t.stage,
					...n ? { reason: n } : {},
					error: t.cause instanceof Error ? t.cause.message : String(t.cause)
				}), t;
			}
		});
		if (!u$1) return ot$3;
		try {
			return await ot$3;
		} catch (e) {
			throw (C$1.is(e) || g$2.is(e) && (e.code === "START_HOOK_ADMISSION_REJECTED" || e.code === c$2.WORLD_CONTRACT_ERROR)) && _h(e), e;
		}
	});
}
function ig(e) {
	return (e.specVersion ?? 1) >= 9;
}
async function ag(e, t) {
	if (ig(t)) try {
		await e.queue(sr(t.workflowName), {
			runId: t.runId,
			requestedAt: /* @__PURE__ */ new Date(),
			runSpecVersion: t.specVersion ?? 1
		}, {
			deploymentId: t.deploymentId,
			...t.specVersion === void 0 ? {} : { specVersion: t.specVersion }
		});
	} catch (e) {
		hm$1.warn(`Failed to wake the run after an out-of-band write`, {
			workflowRunId: t.runId,
			error: e instanceof Error ? e.message : String(e)
		});
	}
}
async function og(e, t, n) {
	let r = !1;
	try {
		let i = await e.runs.get(t, { resolveData: `none` }).catch((t) => {
			if (!tt.is(t) || e.capabilities?.atomicStartHook?.active !== !0) throw t;
			r = !0;
		}), a = i ? z$1(i.specVersion, 1) : 8, o = ic$1(a), s = {
			eventType: `run_cancelled`,
			specVersion: a,
			...n?.cancelReason === void 0 ? {} : { eventData: { cancelReason: n.cancelReason } }
		}, c = await e.events.create(t, s, {
			v1Compat: o,
			...i && ig(i) ? { inBand: !1 } : {}
		});
		i && (await ag(e, i), await pc(e, t, c?.lockHandoffs), await __(e, i));
	} catch (e) {
		if (g$2.is(e) && e.code === "START_HOOK_CANDIDATE_CANCELLED") return;
		throw r && tt.is(e) ? e : Error(`Failed to cancel run ${t}: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
	}
}
async function cg(e, t) {
	if (t.length === 0) throw new B$1(`deleteRuns requires at least one run ID.`);
	if (t.length > 100) throw new B$1(`deleteRuns accepts at most 100 run IDs (received ${t.length}).`);
	if (new Set(t).size !== t.length) throw new B$1(`deleteRuns requires unique run IDs (duplicates found).`);
	if (!e.runs.deleteDataMany) throw new B$1(`The configured World does not support deleting run data.`);
	let { deleteDataMany: n } = e.runs, r = (t) => n.call(e.runs, { runIds: t }), i = lu$1.getStore() !== void 0, a = await dg(r, t, i);
	if (i) {
		let e = fg(a);
		if (e.length > 0) {
			await new Promise((e) => setTimeout(e, lg));
			let t = await dg(r, e.map((e) => e.runId), i), n = new Map(t.map((e) => [e.runId, e]));
			a = a.map((e) => n.get(e.runId) ?? e), e = fg(a);
		}
		if (e.length > 0) {
			let t = [...new Set(e.map((e) => e.code))];
			throw new V(`Deleting the data of ${pg(e.map((e) => e.runId))} failed (${t.join(`, `)}) and will be retried.`, { retryAfter: ug });
		}
	}
	return {
		summary: function(e) {
			let t = (t) => e.filter((e) => e.outcome === t).length;
			return {
				requested: e.length,
				deleted: t(`deleted`),
				alreadyDeleted: t(`already_deleted`),
				skipped: t(`skipped`),
				notCreated: t(`not_created`),
				notFound: t(`not_found`),
				failed: t(`failed`)
			};
		}(a),
		results: a
	};
}
const lg = 1e3, ug = 1e4;
async function dg(e, t, n) {
	let r;
	try {
		r = await e(t);
	} catch (e) {
		throw n && rt.is(e) ? new V(`The World rate-limited deleting the data of ${pg(t)}.`, { retryAfter: typeof e.retryAfter == `number` ? e.retryAfter * 1e3 : 1e4 }) : e;
	}
	let i = new Map(r.results.map((e) => [e.runId, e]));
	if (i.size !== r.results.length || r.results.length !== t.length || !t.every((e) => i.has(e))) {
		let e = t.filter((e) => !i.has(e));
		throw Error(`The World did not answer the deletion of the data of ${pg(e.length > 0 ? e : t)} with exactly one result per run (requested ${t.length}, received ${r.results.length}).`);
	}
	return t.map((e) => i.get(e));
}
function fg(e) {
	return e.filter((e) => e.outcome === `failed` && e.retryable);
}
function pg(e) {
	let t = e.slice(0, 3).join(`, `), n = e.length > 3 ? ` and ${e.length - 3} more` : ``;
	return `${e.length === 1 ? `run` : `runs`} ${t}${n}`;
}
const Z = e$1(`@workflow/core//pendingWakeUpWaits`, 1, () => ({ byRun: /* @__PURE__ */ new Map() }));
function _g(e, t) {
	let n = Z.byRun.get(e) ?? /* @__PURE__ */ new Set(), r = t.filter((e) => !n.has(e));
	for (let e of r) n.add(e);
	for (Z.byRun.delete(e), Z.byRun.set(e, n); Z.byRun.size > 1e3;) {
		let e = Z.byRun.keys().next().value;
		if (e === void 0) break;
		Z.byRun.delete(e);
	}
	return () => {
		let t = Z.byRun.get(e);
		if (t) {
			for (let e of r) t.delete(e);
			t.size === 0 && Z.byRun.delete(e);
		}
	};
}
async function e_(e, t, n) {
	try {
		let r = await e.runs.get(t, { resolveData: `none` }), i = ic$1(r.specVersion), a = [], o = null;
		do {
			let n = await e.events.list({
				runId: t,
				pagination: {
					sortOrder: `asc`,
					...o ? { cursor: o } : {}
				},
				resolveData: `none`,
				...r.specVersion !== void 0 && { specVersion: r.specVersion }
			});
			a.push(...n.data), o = n.hasMore ? n.cursor : null;
		} while (o);
		let s = a.filter((e) => e.eventType === `wait_created`), c = new Set(a.filter((e) => e.eventType === `wait_completed`).map((e) => e.correlationId)), l = s.filter((e) => !c.has(e.correlationId));
		if (n?.correlationIds && n.correlationIds.length > 0) {
			let e = new Set(n.correlationIds);
			l = l.filter((t) => t.correlationId && e.has(t.correlationId));
		}
		if ((r.specVersion ?? 0) >= 9) {
			let i = l.flatMap((e) => e.correlationId ? [e.correlationId] : []);
			if (i.length > 0) {
				let a = _g(t, i);
				try {
					await e.queue(sr(r.workflowName, n?.namespace), {
						runId: t,
						runSpecVersion: r.specVersion ?? 1,
						completeWaits: i
					}, {
						deploymentId: r.deploymentId,
						specVersion: z$1(r.specVersion, 1)
					});
				} catch (e) {
					throw a(), e;
				}
			}
			return { stoppedCount: i.length };
		}
		let u = [], d = 0;
		for (let n of l) {
			if (!n.correlationId) continue;
			let a = i ? {
				eventType: `wait_completed`,
				correlationId: n.correlationId
			} : {
				eventType: `wait_completed`,
				correlationId: n.correlationId,
				specVersion: z$1(r.specVersion),
				eventData: { resumeAt: n.eventData.resumeAt }
			};
			try {
				await e.events.create(t, a, {
					v1Compat: i,
					inBand: !1
				}), d++;
			} catch (e) {
				j$1.is(e) ? d++ : u.push(e instanceof Error ? e : Error(String(e)));
			}
		}
		if (d > 0 && await e.queue(sr(r.workflowName, n?.namespace), {
			runId: t,
			runSpecVersion: r.specVersion ?? 1
		}, {
			deploymentId: r.deploymentId,
			specVersion: z$1(r.specVersion, 1)
		}), u.length > 0) throw AggregateError(u, `Failed to complete ${u.length}/${l.length} pending wait(s) for run ${t}`);
		return { stoppedCount: d };
	} catch (e) {
		throw e instanceof AggregateError ? e : Error(`Failed to wake up run ${t}: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
	}
}
function r_(e, t, n) {
	if (t >= 10 || !ea(e)) return;
	let r = Math.min(n * 2 ** t, Math.max(3e4, n)), i = e.retryAfter, a = typeof i == `number` && Number.isFinite(i) ? i * 1e3 : 0;
	return Math.max(r, Math.min(a, 3e5));
}
const i_ = /* @__PURE__ */ new Set([`completed`, `failed`]), a_ = [
	1e3,
	3e3,
	6e3
];
function o_() {
	return c$1(`WORKFLOW_RETURN_VALUE_POLL_INTERVAL_MS`, 1e3, {
		integer: !0,
		min: 1
	});
}
function s_() {
	return c$1(`WORKFLOW_RETURN_VALUE_WAIT_MS`, 5e4, {
		integer: !0,
		min: 1
	});
}
var c_ = class e {
	static [ac$1](e) {
		return {
			runId: e.runId,
			resilientStart: e.#r,
			...e.#i ? { parentRunId: e.#i } : {}
		};
	}
	static [oc$1](t) {
		return new e(t.runId, {
			resilientStart: t.resilientStart,
			parentRunId: t.parentRunId
		});
	}
	runId;
	#e;
	get #t() {
		return this.#e ||= P$2(), this.#e;
	}
	#n = null;
	#r = !1;
	#i;
	constructor(e, t) {
		this.runId = e, this.#r = t?.resilientStart ?? !1, this.#i = t?.parentRunId;
	}
	#a(e) {
		return this.#n ||= (async () => {
			let t = await this.#t, n;
			if (t.getEncryptionKeyForRun) {
				if (e) n = await t.getEncryptionKeyForRun(e);
				else {
					let { deploymentId: e } = await t.runs.get(this.runId, { resolveData: `none` });
					n = await t.getEncryptionKeyForRun(this.runId, { deploymentId: e });
				}
				return n ? await r2(n) : void 0;
			}
		})(), this.#n;
	}
	#o() {
		return () => this.#a();
	}
	async wakeUp(e) {
		"use step";
		return e_(await this.#t, this.runId, e);
	}
	async cancel(e) {
		"use step";
		let t = await this.#t, n = await t.runs.get(this.runId, { resolveData: `none` }).catch((e) => {
			if (!tt.is(e) || t.capabilities?.atomicStartHook?.active !== !0) throw e;
		}), r = {
			eventType: `run_cancelled`,
			specVersion: n ? z$1(n.specVersion) : 8,
			...e?.cancelReason === void 0 ? {} : { eventData: { cancelReason: e.cancelReason } }
		};
		if (!n) {
			try {
				await t.events.create(this.runId, r);
			} catch (e) {
				if (g$2.is(e) && e.code === "START_HOOK_CANDIDATE_CANCELLED") return;
				throw e;
			}
			return;
		}
		let i = ig(n) ? await t.events.create(this.runId, r, { inBand: !1 }) : await t.events.create(this.runId, r);
		await ag(t, n), await pc(t, this.runId, i?.lockHandoffs), await __(t, n);
	}
	async delete() {
		"use step";
		let { results: e } = await cg(await this.#t, [this.runId]);
		return e[0];
	}
	get exists() {
		"use step";
		return this.#t.then((e) => e.runs.get(this.runId, { resolveData: `none` }).then(() => !0).catch((e) => {
			if (tt.is(e)) return !1;
			throw e;
		}));
	}
	get status() {
		"use step";
		return this.#t.then((e) => e.runs.get(this.runId, { resolveData: `none` }).then((e) => e.status));
	}
	get returnValue() {
		return rn(this.runId, this.#i, () => this.readReturnValue(), (t) => e.readFinishedRunIds(t)) ?? this.readReturnValue();
	}
	async readReturnValue() {
		"use step";
		return this.#l();
	}
	static async readFinishedRunIds(e) {
		"use step";
		let t = await P$2(), n = /* @__PURE__ */ new Set(), r = 0;
		return await Promise.all(Array.from({ length: Math.min(20, e.length) }, async () => {
			for (let i = e[r++]; i !== void 0; i = e[r++]) try {
				let e = await t.runs.get(i, { resolveData: `none` });
				eo(e.status) && n.add(i);
			} catch (e) {
				if (!tt.is(e)) throw e;
				n.add(i);
			}
		})), e.filter((e) => n.has(e));
	}
	get workflowName() {
		"use step";
		return this.#t.then((e) => e.runs.get(this.runId, { resolveData: `none` }).then((e) => e.workflowName));
	}
	get createdAt() {
		"use step";
		return this.#t.then((e) => e.runs.get(this.runId, { resolveData: `none` }).then((e) => e.createdAt));
	}
	get startedAt() {
		"use step";
		return this.#t.then((e) => e.runs.get(this.runId, { resolveData: `none` }).then((e) => e.startedAt));
	}
	get completedAt() {
		"use step";
		return this.#t.then((e) => e.runs.get(this.runId, { resolveData: `none` }).then((e) => e.completedAt));
	}
	get readable() {
		return this.getReadable();
	}
	getReadable(e = {}) {
		"use step";
		let { ops: t = [], global: n = globalThis, startIndex: r, namespace: i } = e, a = du$1(this.runId, i), o = this.#o(), s = ih$1(n, t, this.runId, a, r, o), c = this.#t, l = this.runId;
		return Object.assign(s, { getTailIndex: async () => (await (await c).streams.getInfo(l, a)).tailIndex });
	}
	get writable() {
		return this.getWritable();
	}
	getWritable(e = {}) {
		"use step";
		let { ops: t = [], global: n = globalThis, namespace: r } = e, i = du$1(this.runId, r), a, o, s = () => a ??= this.#s().then(async (e) => {
			let t = {
				key: await eh$1(this.runId, e.deploymentId, e.encryptionPublicKey),
				deploymentId: e.deploymentId,
				encryptionPublicKey: e.encryptionPublicKey
			};
			return nh$2(o, t), t;
		});
		return o = rh$1({
			global: n,
			ops: t,
			runId: this.runId,
			name: i,
			key: () => s().then(({ key: e }) => e)
		});
	}
	async #s() {
		let e = await this.#t, t = this.#r ? a_.length : 0, n = 0;
		for (;;) try {
			return await e.runs.get(this.runId, { resolveData: `none` });
		} catch (e) {
			if (!tt.is(e) || n >= t) throw e;
			let r = a_[n];
			n++, await new Promise((e) => setTimeout(e, r));
		}
	}
	async #c(e) {
		let t = e.expiredAt;
		if (t != null && t <= /* @__PURE__ */ new Date()) throw new P$3(`Run "${this.runId}" ${e.status === `completed` ? `completed` : `is ${e.status}`}, but its data expired at ${t.toISOString()} and is no longer readable.`, this.runId, e.status, t);
		if (e.status === `completed`) {
			let t = await this.#a(e);
			return await ig$1(e.output, this.runId, t);
		}
		if (e.status === `cancelled`) throw new ot$1(this.runId);
		if (e.status === `failed`) {
			let t = await this.#a(e), n;
			try {
				n = await n_(e.error, this.runId, t);
			} catch {
				n = /* @__PURE__ */ Error(`Failed to hydrate workflow run error`);
			}
			throw new re$1(this.runId, n, { errorCode: e.errorCode });
		}
		throw new ie(this.runId, e.status);
	}
	async #l() {
		let e = await this.#t, t = 0, n = this.#r ? a_.length : 0, r = e.runs.waitForTerminalStatus?.bind(e.runs), i = 0, a = c$1(`WORKFLOW_RETURN_VALUE_MAX_LONG_POLLS`, 10, {
			integer: !0,
			min: 1
		}), o = 0;
		for (;;) {
			let s = Date.now();
			try {
				let t = r && i < a, n = t ? await r(this.runId, {
					timeoutMs: s_(),
					resolveData: `none`
				}) : await e.runs.get(this.runId, { resolveData: `none` });
				if (t && i++, n.status === `cancelled`) throw new ot$1(this.runId);
				if (i_.has(n.status)) {
					let t = await e.runs.get(this.runId, { resolveData: `all` });
					return await this.#c(t);
				}
				throw new ie(this.runId, n.status);
			} catch (e) {
				if (ie.is(e)) {
					o = 0;
					let e = o_() - (Date.now() - s);
					e > 0 && await new Promise((t) => setTimeout(t, e));
					continue;
				}
				if (tt.is(e) && t < n) {
					let e = a_[t];
					t++, await new Promise((t) => setTimeout(t, e));
					continue;
				}
				let r = r_(e, o, o_());
				if (r !== void 0) {
					o++, hm$1.warn(`Transient World error while awaiting returnValue; retrying`, {
						workflowRunId: this.runId,
						attempt: o,
						retryDelayMs: r,
						errorName: e instanceof Error ? e.name : void 0,
						errorMessage: e instanceof Error ? e.message : String(e)
					}), await new Promise((e) => setTimeout(e, r));
					continue;
				}
				throw e;
			}
		}
	}
};
function l_(e) {
	return new c_(e);
}
const u_ = Symbol.for(`@workflow/core//lifecycleHooks`);
function d_() {
	return Object.hasOwn(globalThis, u_) || Object.defineProperty(globalThis, u_, {
		value: [],
		writable: !1,
		enumerable: !1,
		configurable: !1
	}), globalThis[u_];
}
function f_(e, t, n, r, i) {
	let a, o = (r, i) => {
		let o = (e, t) => {
			try {
				return e();
			} catch {
				return t;
			}
		}, s = o(() => us(i), `Error`), c = o(() => ds(i), `[unavailable error message]`), l = o(() => fs(i), ``);
		try {
			a?.addEvent(`workflow.lifecycle.failure`, {
				phase: r,
				"exception.type": s,
				"exception.message": c,
				"exception.stacktrace": l
			});
		} catch {}
		try {
			hm$1.error(`Workflow lifecycle ${n} ${r}`, {
				workflowRunId: e,
				workflowName: t,
				errorName: s,
				errorMessage: c,
				errorStack: l
			});
		} catch {}
	};
	try {
		let s = d_().slice().filter((e) => {
			try {
				return !!e[n];
			} catch (e) {
				return o(`handler property access threw`, e), !1;
			}
		});
		if (s.length === 0) return;
		ue(em$1(`workflow.lifecycle.${n}`, { attributes: {
			...tr(e),
			..._n(t)
		} }, async (e) => {
			a = e;
			let t = [];
			try {
				let e = await r(t, (e) => o(`error hydration failed`, e));
				for (let t of s) try {
					await i(t, e);
				} catch (e) {
					o(`handler threw`, e);
				}
			} finally {
				let e = 0;
				for (; e < t.length;) {
					let n = t.slice(e);
					e = t.length;
					let r = await Promise.allSettled(n);
					for (let e of r) e.status === `rejected` && o(`stream operation failed`, e.reason);
				}
			}
		}), (e) => o(`dispatch failed`, e));
	} catch (e) {
		o(`dispatch failed`, e);
	}
}
async function p_(e, t, n, r, i) {
	try {
		return await n_(e, t, n, r, globalThis, void 0, {
			lazyStreams: !0,
			liveAbortSignals: !1
		});
	} catch (e) {
		return i(e), /* @__PURE__ */ Error(`Failed to hydrate workflow run error`);
	}
}
const m_ = (e) => typeof e == `string` ? e : e.runId;
async function h_(e, t, n) {
	(function(e, t) {
		f_(e, t, `onRunCompleted`, async () => ({
			run: new c_(e),
			workflowName: t
		}), (e, t) => e.onRunCompleted?.(t));
	})(m_(t), n), await ls(e, t, `completed`);
}
async function g_(e, t, n, r, i, a) {
	(function(e, t, n, r, i) {
		f_(e, t, `onRunFailed`, async (a, o) => ({
			run: new c_(e),
			workflowName: t,
			error: new re$1(e, await p_(n, e, r, a, o), { errorCode: i })
		}), (e, t) => e.onRunFailed?.(t));
	})(m_(t), n, r, i, a), await ls(e, t, `failed`);
}
async function __(e, t) {
	await ls(e, t, `cancelled`);
}
const e1 = e$1(`@workflow/core//computeInstanceId`, 1, () => ({ id: void 0 }));
function t1() {
	return e1.id ??= `cinst_${re()}`, e1.id;
}
function n1(e) {
	return e.capabilities?.lockTicks === !0 && typeof e.locks?.tick == `function`;
}
async function r1(e$2, t, { namespace: n$5, now: r = Date.now } = {}) {
	let i = await e$2.getDeploymentId(), a = e(t.at), o = {
		__lockTick: !0,
		id: t.id,
		deploymentId: i
	}, s = a - r();
	await e$2.queue(dl$1(n$5), o, {
		deploymentId: i,
		idempotencyKey: n(t.id, a).idempotencyKey,
		...s > 0 && { delaySeconds: Math.ceil(s / 1e3) },
		specVersion: 11
	});
}
async function i1(e, t, n = {}, r) {
	if (n1(e)) try {
		await r1(e, t, { namespace: r });
	} catch (e) {
		throw hm$1.warn(`Could not arm a lock tick; the delivery will be retried to arm it again`, {
			...n,
			lockTickId: t.id,
			lockTickAt: t.at,
			error: e instanceof Error ? e.message : String(e)
		}), e;
	}
}
async function a1(e, t$2, n, { namespace: r, now: i = Date.now } = {}) {
	if (!n1(e)) {
		hm$1.warn(`Dropping a lock tick: this World runs no lock ticks`, {
			lockTickId: t$2.id,
			messageId: n.messageId
		});
		return;
	}
	let a = e.locks, o = await e.getDeploymentId(), s;
	try {
		s = await a.tick({
			id: t$2.id,
			deploymentId: o
		});
	} catch (e) {
		if (g$2.is(e) && e.status === 400) {
			hm$1.error(`The World refused a lock tick; dropping it`, {
				lockTickId: t$2.id,
				messageId: n.messageId,
				error: e.message
			});
			return;
		}
		throw e;
	}
	await pc(e, void 0, s.lockHandoffs, r), s.next !== void 0 && await r1(e, {
		id: t$2.id,
		at: t(s.next.at, i())
	}, {
		namespace: r,
		now: i
	});
}
var o1 = class {
	limitMs;
	elapsedMs = 0;
	intervalStart;
	constructor(e = S$1()) {
		this.limitMs = e, this.intervalStart = Date.now();
	}
	get configuredLimitMs() {
		return this.limitMs;
	}
	elapsed() {
		let e = this.intervalStart === null ? 0 : Date.now() - this.intervalStart;
		return this.elapsedMs + e;
	}
	pause() {
		this.intervalStart !== null && (this.elapsedMs += Date.now() - this.intervalStart, this.intervalStart = null);
	}
	resume() {
		this.intervalStart = Date.now();
	}
	isExhausted() {
		return this.elapsed() >= this.limitMs;
	}
}, s1 = class extends Error {
	name = `ReplayTimeoutRetryError`;
};
async function c1(e) {
	let { runId: t, workflowName: n, requestId: r, attempt: i, limitMs: a, slotSnapshot: o } = e, s = hm$1.forRun(t, n), c = C();
	if (i <= c) throw s.warn(`Workflow replay exceeded timeout; retrying delivery`, {
		timeoutMs: a,
		attempt: i,
		maxRetries: c
	}), new s1(`Workflow replay exceeded maximum duration (${a / 1e3}s)`);
	let l = await W$1(), u = os(void 0, c$2.REPLAY_TIMEOUT);
	s.error(`Workflow replay exceeded timeout and max retries exceeded. Failing the run`, {
		timeoutMs: a,
		attempt: i,
		maxRetries: c,
		errorCode: u.errorCode,
		errorAttribution: u.attribution
	});
	let d = oo(l, t), f = new B$1(f$3(`Workflow replay exceeded maximum duration (${a / 1e3}s) after ${i} attempts`, {
		hint: `Replay time grows with the size of the event log. Run long-running workflows on the QuickJS VM with snapshotting by setting WORKFLOW_VM=quickjs in the environment that starts runs. Snapshotted QuickJS runs resume without replaying the full event log and are exempt from the default per-run event limit. Runs keep the VM they started with.`,
		slug: m$2.REPLAY_TIMEOUT
	})), p = await d(), m = await t_(f, t, p), h = {
		eventType: `run_failed`,
		specVersion: z$1(e.runSpecVersion),
		eventData: {
			error: m,
			errorCode: c$2.REPLAY_TIMEOUT
		}
	}, g = {
		requestId: r,
		...o
	}, _ = await (e.writeEvent ? e.writeEvent(h, g) : l.events.create(t, h, g));
	e.writeEvent || await pc(l, t, _?.lockHandoffs, e.namespace), await g_(l, _?.run ?? t, n, m, p, c$2.REPLAY_TIMEOUT);
}
function l1(e, t) {
	if (e && Number.isFinite(e.resumeRequestedAtMs) && Number.isFinite(e.queuePublishRequestedAtMs)) return {
		trigger: `hook`,
		...e.strategy === `lazy` || e.strategy === `parallel` || e.strategy === `sequential` ? { strategy: e.strategy } : {},
		resumeRequestedAtMs: e.resumeRequestedAtMs,
		queuePublishRequestedAtMs: e.queuePublishRequestedAtMs,
		consumerStartedAtMs: e.consumerStartedAtMs ?? NaN,
		...e.replayStartedAtMs === void 0 ? {} : { replayStartedAtMs: e.replayStartedAtMs },
		...e.nextStepEncounteredAtMs === void 0 ? {} : { nextStepEncounteredAtMs: e.nextStepEncounteredAtMs },
		...e.setupSource === `hook_preload` || e.setupSource === `run_started` || e.setupSource === `event_load` ? { setupSource: e.setupSource } : {},
		stepExecution: t
	};
}
function u1(e) {
	if (e && Number.isFinite(e.consumerStartedAtMs)) return {
		resumeRequestedAtMs: e.resumeRequestedAtMs,
		queuePublishRequestedAtMs: e.queuePublishRequestedAtMs,
		...e.strategy === void 0 ? {} : { strategy: e.strategy },
		consumerStartedAtMs: e.consumerStartedAtMs,
		...e.replayStartedAtMs === void 0 ? {} : { replayStartedAtMs: e.replayStartedAtMs },
		...e.nextStepEncounteredAtMs === void 0 ? {} : { nextStepEncounteredAtMs: e.nextStepEncounteredAtMs },
		...e.setupSource === void 0 ? {} : { setupSource: e.setupSource }
	};
}
function d1(e) {
	let { tracking: t } = e;
	if (!t || e.attempt !== 1 || t.replayStartedAtMs === void 0 || t.nextStepEncounteredAtMs === void 0 || e.stepClaimStartedAtMs === void 0) return;
	let n = {
		resumeRequestedAtMs: t.resumeRequestedAtMs,
		queuePublishRequestedAtMs: t.queuePublishRequestedAtMs,
		consumerStartedAtMs: t.consumerStartedAtMs,
		replayStartedAtMs: t.replayStartedAtMs,
		nextStepEncounteredAtMs: t.nextStepEncounteredAtMs,
		stepClaimStartedAtMs: e.stepClaimStartedAtMs,
		stepClaimCompletedAtMs: e.stepClaimCompletedAtMs,
		stepCodeStartedAtMs: e.stepCodeStartedAtMs
	};
	if (!function(e) {
		let t = [
			e.resumeRequestedAtMs,
			e.queuePublishRequestedAtMs,
			e.consumerStartedAtMs,
			e.replayStartedAtMs,
			e.nextStepEncounteredAtMs,
			e.stepClaimStartedAtMs,
			...e.stepClaimCompletedAtMs === void 0 ? [] : [e.stepClaimCompletedAtMs],
			e.stepCodeStartedAtMs
		];
		for (let e of t) if (typeof e != `number` || !Number.isFinite(e)) return;
		for (let e = 1; e < t.length; e++) if (t[e] < t[e - 1]) return;
		return t;
	}(n)) return;
	let { resumeRequestedAtMs: r, queuePublishRequestedAtMs: i, consumerStartedAtMs: o, replayStartedAtMs: c, nextStepEncounteredAtMs: l, stepClaimStartedAtMs: d, stepClaimCompletedAtMs: f, stepCodeStartedAtMs: m } = n;
	return {
		...ed$1(m - r),
		...td$1(i - r),
		...nd$1(o - i),
		...rd$1(c - o),
		...id$1(l - c),
		...ad$1(d - l),
		...f === void 0 ? {} : od$1(f - d),
		...sd$1(m - (f ?? d)),
		...cd$1(t.trigger),
		...t.strategy === void 0 ? {} : ld$1(t.strategy),
		...t.setupSource === void 0 ? {} : ud$1(t.setupSource),
		...dd$1(t.stepExecution)
	};
}
function f1(e, t) {
	try {
		e.stack = t;
		return;
	} catch {}
	try {
		Object.defineProperty(e, "stack", {
			value: t,
			writable: !0,
			configurable: !0
		});
	} catch {}
}
const Q = e$1(`@workflow/core//devServerPort`, 2, () => ({
	getPort: void 0,
	cachedPort: void 0,
	inFlight: void 0,
	noPortUntil: void 0,
	fallbackPort: void 0,
	fallbackUntil: void 0,
	fallbackTtlMs: void 0
}));
async function p1() {
	if (Q.cachedPort !== void 0) return Q.cachedPort;
	if (Q.inFlight) return Q.fallbackPort ?? Q.inFlight;
	let e = function(e) {
		if (!e || !/^\d+$/.test(e)) return;
		let t = Number(e);
		return t > 0 && t <= 65535 ? t : void 0;
	}(process.env.PORT);
	if (e !== void 0) return e;
	let t = Date.now();
	if (Q.noPortUntil !== void 0 && t < Q.noPortUntil) return;
	if (Q.fallbackPort !== void 0 && Q.fallbackUntil !== void 0 && t < Q.fallbackUntil) return Q.fallbackPort;
	Q.getPort ||= function() {
		let e = `@workflow/utils/get-port`, t = [], n = (e) => t.push(e instanceof Error ? e.message : String(e)), r;
		try {
			r = createRequire(pathToFileURL(`${process.cwd()}/package.json`).href);
		} catch (e) {
			return n(e), h1(t);
		}
		let i = [`workflow`, `@workflow/core`];
		for (let a = 0;; a++) {
			try {
				let t = r(e);
				if (typeof t?.detectWorkflowPort == `function`) {
					let e = t.detectWorkflowPort;
					return () => e({
						endpoint: S(),
						probeSinglePort: !0
					});
				}
				if (typeof t?.getPort == `function`) return t.getPort;
				n(`${e} has no detectWorkflowPort or getPort export`);
			} catch (e) {
				n(e);
			}
			let o = !1;
			for (; !o && a < i.length;) try {
				r = createRequire(r.resolve(i[a])), o = !0;
			} catch (e) {
				n(e), a++;
			}
			if (!o) return h1(t);
		}
	}();
	let n = (Q.getPort ?? (async () => void 0))().then((e) => {
		let { port: t, confirmed: n } = typeof e == `number` ? {
			port: e,
			confirmed: !0
		} : e && typeof e.port == `number` ? {
			port: e.port,
			confirmed: e.confirmed === !0
		} : {
			port: void 0,
			confirmed: !1
		};
		if (t === void 0) m1(), Q.noPortUntil = Date.now() + 5e3;
		else if (n) Q.cachedPort = t, m1();
		else {
			let e = t === Q.fallbackPort && Q.fallbackTtlMs !== void 0 ? Math.min(Q.fallbackTtlMs * 2, 6e4) : 5e3;
			Q.fallbackPort = t, Q.fallbackTtlMs = e, Q.fallbackUntil = Date.now() + e;
		}
		return t;
	}).finally(() => {
		Q.inFlight = void 0;
	});
	return Q.inFlight = n, Q.fallbackPort === void 0 ? n : (n.catch(() => {}), Q.fallbackPort);
}
function m1() {
	Q.fallbackPort = void 0, Q.fallbackUntil = void 0, Q.fallbackTtlMs = void 0;
}
function h1(e) {
	return hm$1.warn(`Could not detect the port this server listens on, so webhook and workflow URLs fall back to port 3000. Set the PORT environment variable to the port your server listens on.`, { errors: e }), async () => void 0;
}
const g1 = [
	.5,
	.8,
	.95
], _1 = `If this run keeps looping over the same steps, hooks or sleeps, check the loop for a missing stop condition or deadline (see https://workflow-sdk.dev/err/${m$2.TIMEOUT_FUNCTIONS_IN_WORKFLOW}).`, e0 = e$1(`@workflow/core//eventLimitWarnings`, 1, () => /* @__PURE__ */ new Set());
function t0(e) {
	let { runId: t, workflowName: n, eventCount: r, limit: i, isQuickJS: a } = e, o = function(e, t) {
		if (t === void 0 || t <= 0 || t >= 2 ** 53 - 1) return;
		let n;
		for (let r of g1) e >= Math.ceil(t * r) && (n = r);
		return n;
	}(r, i);
	if (o === void 0) return;
	let s = `${t}:${o}`;
	if (e0.has(s)) return;
	e0.size >= 1e4 && e0.clear(), e0.add(s);
	let c = a ? "This QuickJS run is still subject to the limit because it was not started with a positive snapshot threshold (WORKFLOW_SNAPSHOT_THRESHOLD=0, or WORKFLOW_VM=quickjs was not set where the run was started). If you are intending to use the QuickJS runtime, ensure WORKFLOW_VM is set consistently and `WORKFLOW_SNAPSHOT_THRESHOLD` is set to a positive value." : "Run long-running workflows on the QuickJS VM with snapshotting by setting WORKFLOW_VM=quickjs in the environment that starts runs. Snapshotted QuickJS runs resume without replaying the full event log and are exempt from the default per-run event limit. Runs keep the VM they started with.";
	hm$1.forRun(t, n).warn(`Workflow run is approaching the per-run event limit (${r} of ${i} events, ${Math.round(o * 100)}%). The run will fail with MAX_EVENTS_EXCEEDED when it reaches the limit. ${_1} ${c}`, {
		eventCount: r,
		maxEvents: i,
		milestone: o,
		docs: `https://workflow-sdk.dev/err/max-events-exceeded`
	});
}
function r0(e) {
	if (e.eventType === `step_created`) return {
		stepName: e.eventData.stepName,
		inline: e.eventData.inline === !0,
		creatorMessageId: e.eventData.creatorMessageId
	};
	if (e.eventType === `step_started` && e.eventData?.inline === !0 && e.eventData.stepName !== void 0) return {
		stepName: e.eventData.stepName,
		inline: !0
	};
}
function i0(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = r.correlationId;
		if (!e) continue;
		if (!t.has(e)) {
			let n = r0(r);
			n && t.set(e, {
				correlationId: e,
				stepName: n.stepName,
				createdEventId: r.eventId,
				...r.eventType === `step_created` ? { createdAt: new Date(r.createdAt) } : {},
				inline: n.inline,
				starts: 0,
				terminal: !1,
				lastIsRetrying: !1,
				runnableInline: !1
			});
		}
		if (r.eventType === `step_created`) continue;
		let i = t.get(e);
		if (i && !i.terminal) switch (r.eventType) {
			case `step_started`:
				i.starts++, i.firstStartedAt ??= new Date(r.createdAt), i.lastStartedAt = new Date(r.createdAt), i.lastIsRetrying = !1;
				break;
			case `step_retrying`:
				i.lastIsRetrying = !0, n.add(e);
				break;
			case `step_completed`:
			case `step_failed`: i.terminal = !0;
		}
	}
	let r = [...t.values()];
	for (let e of r) e.runnableInline = e.inline && !e.terminal && !n.has(e.correlationId);
	return r;
}
function a0(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let i of e) if (i.correlationId) {
		if (i.eventType === `hook_created`) {
			let e = i.eventData?.token;
			(t === void 0 || typeof e != `string` || !e.startsWith(`wkf_child_run_completion:`) || t.has(i.correlationId)) && n.add(i.correlationId);
		} else i.eventType === `hook_disposed` ? n.delete(i.correlationId) : i.eventType === `step_retrying` && r.add(i.correlationId);
	}
	return i0(e).some((e) => !e.terminal && (!e.inline || r.has(e.correlationId))) ? `step` : n.size > 0 ? `hook` : void 0;
}
const o0 = /* @__PURE__ */ new Date(864e13);
function s0(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) n.correlationId && (n.eventType === `wait_completed` || n.eventType === `rate_acquired` || n.eventType === `rate_failed` || n.eventType === `lock_acquired` || n.eventType === `lock_failed`) && t.add(n.correlationId);
	let n = /* @__PURE__ */ new Set(), r = [];
	for (let i of e) {
		if (!i.correlationId) continue;
		let e, a;
		if (i.eventType === `wait_created`) e = `wait`, a = new Date(i.eventData.resumeAt);
		else if (i.eventType === `rate_created` && i.eventData.acquireAt !== void 0) e = `rate`, a = new Date(i.eventData.acquireAt);
		else if (i.eventType === `lock_created`) e = `lock`, a = i.eventData.retryAt === void 0 ? o0 : new Date(i.eventData.retryAt);
		else continue;
		if (t.has(i.correlationId)) continue;
		let o = {
			kind: e,
			correlationId: i.correlationId,
			resumeAt: a,
			resumeAtMs: a === o0 ? 1 / 0 : a.getTime(),
			event: i
		};
		if (n.has(i.correlationId)) {
			if (e === `rate`) {
				let e = r.findIndex((e) => e.correlationId === i.correlationId);
				r[e] = o;
			}
		} else n.add(i.correlationId), r.push(o);
	}
	return r;
}
function c0(e, t, n, r) {
	return s0(e).filter((e) => e.kind === `lock` && r !== void 0 ? r(e) : e.resumeAtMs <= t || e.kind === `wait` && n?.has(e.correlationId));
}
function l0(e, t = (e) => e.resumeAtMs) {
	let n;
	for (let r of s0(e)) {
		let e = t(r);
		Number.isFinite(e) && (n === void 0 || e < n) && (n = e);
	}
	return n === void 0 ? {} : { nextTimerAtMs: n };
}
function u0(e) {
	if (e.stepAttempt !== void 0 && e.stepAttempt > 1) return {};
	let t = e.stepCreatedAt?.getTime();
	return t !== void 0 && Number.isFinite(t) ? { stepCreatedAt: t } : {};
}
const d0 = [
	1,
	5,
	10
], f0 = `https://workflow-sdk.dev/err/timeout-in-workflow`, $ = e$1(`@workflow/core//repeatedStepWarnings`, 1, () => ({
	warnedKeys: /* @__PURE__ */ new Set(),
	trackers: /* @__PURE__ */ new Map(),
	invalidEnvValues: /* @__PURE__ */ new Set()
}));
function p0() {
	let e = process.env.WORKFLOW_REPEATED_STEP_WARNING_THRESHOLD;
	if (!e) return 100;
	let t = Number(e);
	return !Number.isInteger(t) || t < 0 ? ($.invalidEnvValues.has(e) || ($.invalidEnvValues.add(e), hm$1.warn(`Ignoring WORKFLOW_REPEATED_STEP_WARNING_THRESHOLD: not a nonnegative integer; using default`, {
		raw: e,
		defaultValue: 100
	})), 100) : t;
}
function m0(e, t) {
	if (t <= 0) return;
	let n;
	for (let r of d0) e >= t * r && (n = t * r);
	return n;
}
function h0(e, t) {
	let n = t.correlationId;
	if (!n) return;
	if (t.eventType === `step_completed` || t.eventType === `step_failed`) {
		let t = e.openNames.get(n);
		if (t === void 0) return;
		if (e.openNames.delete(n), e.byName.get(t)?.open.delete(n), e.recentlyClosed.add(n), e.recentlyClosed.size > 256) {
			let t = e.recentlyClosed.values().next().value;
			t !== void 0 && e.recentlyClosed.delete(t);
		}
		return;
	}
	if (e.openNames.has(n) || e.recentlyClosed.has(n)) return;
	let r = r0(t);
	if (!r) return;
	let i = e.byName.get(r.stepName);
	i || (i = {
		count: 0,
		open: /* @__PURE__ */ new Set()
	}, e.byName.set(r.stepName, i)), i.open.size === 0 && i.count++, i.open.add(n), e.openNames.set(n, r.stepName);
}
function g0(e, t, n) {
	let r = $.trackers.get(e);
	if (r) {
		$.trackers.delete(e), $.trackers.set(e, r);
		let i = function(e, t, n) {
			if (e.lastEventId === void 0) return 0;
			let r = e.processed - 1;
			if (r < t.length && t[r]?.eventId === e.lastEventId) return e.processed;
			if (n) {
				for (let n = t.length - 1; n >= 0; n--) if (t[n]?.eventId === e.lastEventId) return n + 1;
			}
		}(r, t, n);
		if (i !== void 0) return {
			tracker: r,
			from: i
		};
		if (n) return {
			tracker: r,
			from: 0
		};
	} else if ($.trackers.size >= 1e3) {
		let e = $.trackers.keys().next().value;
		e !== void 0 && $.trackers.delete(e);
	}
	let i = {
		processed: 0,
		lastEventId: void 0,
		byName: /* @__PURE__ */ new Map(),
		openNames: /* @__PURE__ */ new Map(),
		recentlyClosed: /* @__PURE__ */ new Set()
	};
	return $.trackers.set(e, i), {
		tracker: i,
		from: 0
	};
}
function _0(e, t, n, r) {
	let i = /* @__PURE__ */ new Set();
	for (let r = n; r < t.length; r++) {
		let n = t[r];
		h0(e, n);
		let a = e.openNames.get(n.correlationId ?? ``);
		a !== void 0 && i.add(a);
	}
	return e.processed = r ? e.processed + (t.length - n) : t.length, e.lastEventId = t[t.length - 1]?.eventId, i;
}
function ev(e, t, n) {
	let r = `${e}:${t}:${n}`;
	return !$.warnedKeys.has(r) && ($.warnedKeys.size >= 1e4 && $.warnedKeys.clear(), $.warnedKeys.add(r), !0);
}
function tv(e, t, n, r, i, a) {
	hm$1.forRun(e, t).warn(`Step "${n}" has run ${r} times in this workflow run, which has ${a} events so far. If the workflow keeps repeating this step, check its loop for a missing stop condition or deadline: every step and sleep adds events to the run. See ${f0} for a bounded polling loop. Set WORKFLOW_REPEATED_STEP_WARNING_THRESHOLD to change when this warning is logged, or to 0 to turn it off.`, {
		stepName: n,
		stepCount: r,
		eventCount: a,
		milestone: i,
		docs: f0
	});
}
function nv(e) {
	try {
		let t = p0();
		if (t === 0) return;
		let { runId: n, workflowName: r, events: i } = e, { tracker: a, from: o } = g0(n, i, e.partial === !0), s;
		if (o >= i.length) return;
		for (let c of _0(a, i, o, e.partial === !0)) {
			let i = a.byName.get(c)?.count ?? 0, o = m0(i, t);
			o !== void 0 && ev(n, c, o) && (s ??= e.eventCount(), tv(n, r, c, i, o, s));
		}
	} catch (t) {
		hm$1.debug(`Repeated-step warning check failed`, {
			workflowRunId: e.runId,
			error: t instanceof Error ? t.message : String(t)
		});
	}
}
const rv = e$1(`@workflow/core//retryExhaustionWarnings`, 1, () => ({
	warnedKeys: /* @__PURE__ */ new Set(),
	invalidEnvValues: /* @__PURE__ */ new Set()
}));
function iv() {
	let e = process.env.WORKFLOW_RETRY_EXHAUSTION_WARNING_THRESHOLD;
	if (!e) return 10;
	let t = Number(e);
	return !Number.isInteger(t) || t < 0 ? (rv.invalidEnvValues.has(e) || (rv.invalidEnvValues.add(e), hm$1.warn(`Ignoring WORKFLOW_RETRY_EXHAUSTION_WARNING_THRESHOLD: not a nonnegative integer; using default`, {
		raw: e,
		defaultValue: 10
	})), 10) : t;
}
function av(e, t, n = ov) {
	let r = {
		counts: new Map(t?.counts),
		retried: new Map(t?.retried),
		lastStepEvent: new Map(t?.lastStepEvent),
		starts: new Map([...t?.starts ?? []].map(([e, t]) => [e, {
			bare: t.bare,
			byOwner: new Map(t.byOwner)
		}])),
		unnamed: [],
		maxRetriesOf: n
	}, i = t?.throughSlot, a = [];
	for (let n of e) {
		let e = typeof n.eventId == `string` ? X$1(n.eventId) : null;
		if (e !== null) {
			if (t?.throughSlot !== void 0 && e <= t.throughSlot) continue;
			(i === void 0 || e > i) && (i = e);
		}
		a.push(n), uv(r, n);
	}
	return r.unnamed.length > 0 && function(e, t) {
		let n = new Set(e.unnamed.map((e) => e.id)), r = /* @__PURE__ */ new Map();
		for (let e of t) {
			if (e.eventType !== `step_created` && e.eventType !== `step_started`) continue;
			let t = e.correlationId, i = e.eventData?.stepName;
			t !== void 0 && n.has(t) && !r.has(t) && i !== void 0 && r.set(t, i);
		}
		for (let { id: t, attempt: n } of e.unnamed) {
			let i = r.get(t);
			i !== void 0 && lv(e, i, n) && sv(e.counts, i);
		}
	}(r, a), {
		counts: r.counts,
		retried: r.retried,
		lastStepEvent: r.lastStepEvent,
		starts: r.starts,
		throughSlot: i
	};
}
function ov(e) {
	let t = l$1(e);
	if (t) return t.maxRetries ?? 3;
}
function sv(e, t) {
	e.set(t, (e.get(t) ?? 0) + 1);
}
function cv(e, t, n) {
	let r = e.starts.get(t);
	r || (r = {
		bare: 0,
		byOwner: /* @__PURE__ */ new Map()
	}, e.starts.set(t, r));
	let i = n.eventData?.ownerMessageId;
	typeof i == `string` ? r.byOwner.set(i, (r.byOwner.get(i) ?? 0) + 1) : r.bare++;
}
function lv(e, t, n) {
	let r = e.maxRetriesOf(t);
	return r === void 0 || n >= r + 1;
}
function uv(e, t) {
	let n = t.correlationId;
	if (n !== void 0) switch (t.eventType) {
		case `step_retrying`:
			e.retried.set(n, t.eventData?.stepName ?? e.retried.get(n)), e.lastStepEvent.set(n, `step_retrying`);
			return;
		case `step_started`:
			if (cv(e, n, t), !e.retried.has(n)) return;
			e.lastStepEvent.set(n, `step_started`), e.retried.get(n) === void 0 && e.retried.set(n, t.eventData?.stepName);
			return;
		case `step_failed`:
			dv(e, n, t);
			return;
		case `step_completed`: e.retried.delete(n), e.lastStepEvent.delete(n), e.starts.delete(n);
	}
}
function dv(e, t, n) {
	let r = e.retried.has(t), i = e.lastStepEvent.get(t), a = e.retried.get(t), o = r && i === `step_started` ? function(e, t) {
		let n = e.starts.get(t);
		if (!n) return 0;
		let r = 0;
		for (let e of n.byOwner.values()) e > r && (r = e);
		return n.bare + r;
	}(e, t) : 0;
	if (e.retried.delete(t), e.lastStepEvent.delete(t), e.starts.delete(t), !r || i !== `step_started`) return;
	let s = n.eventData, c = s?.stepName ?? a, l = s?.attempt ?? o;
	c === void 0 ? e.unnamed.push({
		id: t,
		attempt: l
	}) : lv(e, c, l) && sv(e.counts, c);
}
function fv(e) {
	try {
		let t = iv();
		if (t === 0) return;
		let { runId: n, workflowName: r, events: i } = e, a = av(i, e.from);
		for (let [e, i] of a.counts) {
			if (i < t) continue;
			let a = `${n}:${e}`;
			rv.warnedKeys.has(a) || (rv.warnedKeys.size >= 1e4 && rv.warnedKeys.clear(), rv.warnedKeys.add(a), hm$1.forRun(n, r).warn(`Step "${r$4(e)}" has run out of retries ${i} times in this workflow run. If it fails with an error that retrying will not fix (bad input, a missing permission, a 4xx response), throw FatalError from the step so it fails on the first attempt instead of using every retry. Also check that the step is idempotent: every retry runs its body again.`, {
				stepName: e,
				retryExhaustions: i,
				threshold: t,
				docs: `https://workflow-sdk.dev/docs/foundations/errors-and-retries#intentional-errors`
			}));
		}
		return a;
	} catch (t) {
		hm$1.debug(`Retry exhaustion warning check failed`, {
			workflowRunId: e.runId,
			error: t instanceof Error ? t.message : String(t)
		});
	}
}
const pv = /* @__PURE__ */ new Set([
	`step_created`,
	`step_started`,
	`step_completed`,
	`step_failed`,
	`step_retrying`,
	`hook_received`,
	`wait_created`,
	`wait_completed`
]);
function mv(e) {
	let { events: t } = e, n = e.invocationStartedClean && e.runCreatedAtMs !== void 0 && !e.suspensionHasWaits, r;
	if (n) for (let e of t) {
		if (pv.has(e.eventType)) {
			n = !1;
			break;
		}
		if (e.eventType === `attr_set`) {
			let t = +(e.occurredAt ?? e.createdAt);
			r = r === void 0 ? t : Math.min(r, t);
		}
	}
	let i, a, o, s = t[t.length - 1];
	if (!e.suspensionHasWaits && !e.suspensionCreatedHooks && s && (s.eventType === `step_completed` || s.eventType === `step_failed`)) {
		i = +(s.occurredAt ?? s.createdAt);
		let e = /* @__PURE__ */ new Set();
		for (let n of t) (n.eventType === `step_completed` || n.eventType === `step_failed`) && n.correlationId !== void 0 && e.add(n.correlationId);
		a = e.size, o = t.length;
	}
	let c = n && e.runStartedReceivedAtMs !== void 0;
	if (n || i !== void 0) return {
		...n ? {
			ttfsAnchorMs: e.runCreatedAtMs,
			preStepBlockingMs: r === void 0 ? e.preStepBlockingMs : e.preStepBlockingBeforeAttrMs ?? 0,
			...r === void 0 ? {} : { preStepAttrStartMs: r }
		} : {},
		...c ? { rsfsAnchorMs: e.runStartedReceivedAtMs } : {},
		...i === void 0 ? {} : {
			prevStepEndMs: i,
			stepCount: a,
			eventCount: o
		},
		replayMs: e.replayMs,
		turbo: e.turbo,
		retained: e.retained
	};
}
function hv(e) {
	let { tracking: t } = e;
	if (!t || e.attempt !== 1) return;
	let n = t.preStepAttrStartMs ?? e.stepCodeStartedAtMs, r = t.ttfsAnchorMs === void 0 ? void 0 : n - t.ttfsAnchorMs - (t.preStepBlockingMs ?? 0), i = r !== void 0 && r >= -6e4 ? Math.max(0, r) : void 0, a = t.prevStepEndMs === void 0 ? void 0 : e.stepCodeStartedAtMs - t.prevStepEndMs, o = a !== void 0 && a >= -6e4 ? Math.max(0, a) : void 0, s = t.rsfsAnchorMs !== void 0 && e.stepStartPostSentAtMs !== void 0 ? Math.max(0, e.stepStartPostSentAtMs - t.rsfsAnchorMs) : void 0, c = t.replayMs === void 0 ? void 0 : Math.max(0, t.replayMs);
	if (i === void 0 && o === void 0) return;
	let l = [];
	return t.turbo && l.push(`turbo`), e.lazyStepStart && l.push(`lazyStepStart`), e.optimisticStart && l.push(`optimisticStart`), e.preclaimedStart && l.push(`preclaimedStart`), t.retained && l.push(`retained`), {
		...i === void 0 ? {} : { ttfs: i },
		...o === void 0 ? {} : { stso: o },
		...o !== void 0 && t.stepCount !== void 0 ? { stepCount: t.stepCount } : {},
		...o !== void 0 && t.eventCount !== void 0 ? { eventCount: t.eventCount } : {},
		...s === void 0 ? {} : { rsfs: s },
		...c === void 0 ? {} : { finalSchedulingReplay: c },
		optimizations: l
	};
}
const gv = () => c$1(`WORKFLOW_WAIT_CONTINUATION_MAX_DELAY_SECONDS`, 82800, {
	integer: !0,
	min: 1
}), _v = () => c$1(`WORKFLOW_NEAR_ELAPSED_WAIT_THRESHOLD_SECONDS`, 2), ey = () => Math.max(_v(), 5);
function ty(e, t, n = Date.now(), r = 0) {
	let i = function(e, t, n) {
		let r = gv();
		if (e <= Math.min(_v(), r)) return {
			delaySeconds: e,
			idempotencyKey: `${t}:${Math.floor(n / 1e3)}`
		};
		let i = Math.ceil(e / r);
		return {
			delaySeconds: Math.min(e, r),
			idempotencyKey: i === 1 ? t : `${t}:hop-${i}`
		};
	}(e, t, n);
	return r <= 0 ? i : {
		delaySeconds: i.delaySeconds,
		idempotencyKey: `${i.idempotencyKey}:a${r}`
	};
}
function ny(e) {
	let t = e?.name;
	return t === `AbortError` || t === `ResponseAborted`;
}
async function ry(e) {
	if (e.length === 0) return;
	let t = c$1(`WORKFLOW_STEP_STREAM_DRAIN_TIMEOUT_MS`, 3e4, {
		integer: !0,
		min: 1
	}), n;
	try {
		await Promise.race([Promise.all(e.map((e) => (e.settleReleasedWrites?.() ?? Promise.resolve(!1)).catch((t) => {
			if (!ny(t) && !e.failuresDeliveredToStep?.has(t)) throw t;
			return !1;
		}))), new Promise((e, r) => {
			n = setTimeout(() => r(new b$3(`Timed out draining step stream writes after ${t}ms`)), t);
		})]);
	} catch (e) {
		if (!ny(e)) throw e;
	} finally {
		n !== void 0 && clearTimeout(n);
	}
}
function iy(e) {
	for (let t of e) t.stepBodyReturned = !0;
}
function ay(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let e of t) e.failuresDeliveredToStep?.size && r.set(e.promise, e.failuresDeliveredToStep);
	return r.size === 0 ? e : e.map((e) => {
		let t = r.get(e);
		return t ? e.catch((e) => {
			if (!t.has(e)) throw e;
			n(e);
		}) : e;
	});
}
const oy = `__workflowUnserializableStepInput`;
function sy() {
	return {
		args: [`[input unavailable: step argument serialization failed]`],
		closureVars: [],
		thisVal: void 0,
		[oy]: !0
	};
}
function cy(e) {
	return typeof e == `object` && !!e && e[oy] === !0;
}
const ly = e$1(`@workflow/core//stepSingleFlight`, 2, () => ({ inFlight: /* @__PURE__ */ new Map() }));
async function uy(e, t, n, r, i = `warn`, a, o) {
	let s = `${e}:${t}`, c = ly.inFlight.get(s);
	if (c) {
		let s = c.quiet ? `debug` : i, l;
		hm$1[s](`Step execution already in flight in this process; awaiting its settlement instead of executing again`, {
			workflowRunId: e,
			stepId: t
		});
		try {
			l = {
				settled: await c.settlement,
				state: c.state
			};
		} catch {}
		return l && a?.(l.settled) ? uy(e, t, n, r, i, a, o) : r(l);
	}
	let l = n();
	ly.inFlight.set(s, {
		settlement: l,
		state: o,
		quiet: i === `debug`
	});
	try {
		return await l;
	} finally {
		ly.inFlight.delete(s);
	}
}
async function dy({ runId: e, hookEvent: t, queueItem: n, requestId: r, sinceCursor: i, createEvent: a, world: o, forceClaimVictimWakes: s }) {
	try {
		let c = await a(t, {
			requestId: r,
			...i === void 0 ? {} : { sinceCursor: i }
		});
		if (c.event?.eventType === `hook_conflict`) return {
			hasHookConflict: !0,
			hasAwaitedHookCreation: !1
		};
		if (c.hook?.claimedFrom) {
			s?.add(c.hook.hookId);
			let t = await I$2(o, e, c.hook);
			hm$1.info(`Hook token force-claimed from another run`, {
				workflowRunId: e,
				hookId: n.correlationId,
				victimRunId: c.hook.claimedFrom.runId,
				victimWake: t
			});
		}
		return {
			hasHookConflict: !1,
			hasAwaitedHookCreation: n.hasConflictAwaiter === !0
		};
	} catch (t) {
		if (j$1.is(t)) return hm$1.info(`Hook already exists, continuing`, {
			workflowRunId: e,
			message: t.message
		}), {
			hasHookConflict: !1,
			hasAwaitedHookCreation: n.hasConflictAwaiter === !0
		};
		if (P$3.is(t)) return hm$1.info(`Workflow run already completed, skipping hook`, {
			workflowRunId: e,
			message: t.message
		}), {
			hasHookConflict: !1,
			hasAwaitedHookCreation: !1
		};
		if (fy(t)) {
			let e = new B$1(`createHook failed World validation: ${t instanceof Error ? t.message : String(t)}`);
			throw e.cause = t, e;
		}
		throw t;
	}
}
function fy(e) {
	return e instanceof y$1 || e instanceof Error && e.name === `AttributeValidationError` || g$2.is(e) && e.status === 400;
}
export { S, _, _m, _s, a, a$1, a0, a1, ac, ay, b$1 as b, c, c0, c1, cc, cy, d1, dc, ds, dy, eh, ey, f, f1, fs, fv, fy, g_, gm, gv, h_, hv, i$1 as i, i0, i1, iy, l, l0, l1, l_, mm, mv, n1, nv, ny, o1, og, os, p, p1, pc, r, r$2 as r$1, r$3 as r$2, r0, rc, ry, s0, sc, sy, t0, t1, tg, ty, u0, u1, uc, us, uy, x, y };
