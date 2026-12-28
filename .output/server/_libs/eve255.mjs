import de from "node:assert/strict";
import { types } from "node:util";
import { A, B, D, N, P, R, V, ae, at, b, c, g, j, le, oe, rt, se, tt } from "./eve162.mjs";
import { l, r, t } from "./eve165.mjs";
import { _s, a, a0, ac, ay, c0, c1, cc, cy, d1, dc, ds, ey, f1, fs, fv, fy, g_ as g_$1, gm as gm$1, gv, h_ as h_$1, hv, i0, i1 as i1$1, iy, l0, mv, n1 as n1$1, nv, ny, p1, pc, r as r$1, r0, rc, ry, s0, sc, t0, t1 as t1$1, u0, u1, uc, us, uy, y } from "./eve195.mjs";
import { $ as $$1, A as A$1, E, F, M$1 as M, N as N$1, Q as Q$1, U, V as V$1, X, Y$1 as Y, Z, _, _2, _a, _n, _o, _u, _v, ac$1, al, am as am$2, am$1, ao as ao$1, ao$1 as ao, as, ca, cc as cc$1, cd as cd$1, cf as cf$1, cg as cg$1, ci, co$1 as co, cs, d, dc as dc$1, di, di$1, dt$1 as dt, du$1 as du, e, ea as ea$1, ea$1 as ea, ef$2 as ef$1, el, em as em$1, eo, eo$1 as eo$2, eo$2 as eo$1, es, ey as ey$1, f, fc, fo, g as g$1, ga, go, gr, gu, h, h2, hc, hm as hm$1, ho, hu, ie, il, io$1 as io, ip as ip$1, is$1 as is, j as j$1, l as l$1, l$1 as l$2, lc$1 as lc, lg as lg$1, lo$1 as lo, lu, mc, mm as mm$1, mu, na, nf$1, nl, nm as nm$1, no, no$2 as no$1, nr$1 as nr, ns, ns$1, nu, ny as ny$1, oa, oc$1 as oc, of as of$1, ol, oo as oo$1, oo$1 as oo, or, os, pc as pc$1, pu, r as r$2, rl, ro, rp as rp$1, rr, rs$1 as rs, sa, sc as sc$1, sf as sf$1, sg as sg$1, si, sl, so, sr, ss, t_ as t_$1, ta, ta$1, tf as tf$2, tf$1, tl$1 as tl, to$1 as to, tr, tr$1, ts$1 as ts, ty, ua, uc as uc$1, ui, uo, uu, v, y as y$1, z } from "./eve163.mjs";
import { cn, dn, e as e$1, lt, on, sn, t as t$1 } from "./eve198.mjs";
import { al as al$1, au, cc as cc$2, cl, cu, dc as dc$2, dl, e as e$2, eu, il as il$1, iu, lc as lc$1, ll, lu as lu$1, ol as ol$1, ou, ru, sl as sl$1, t as t$2, uc as uc$2, ul } from "./eve199.mjs";
import { $ as $$2, A as A$2, D as D$1, E as E$1, H, I, T, W, Y as Y$1, Z as Z$1 } from "./eve254.mjs";
import { K, R as R$1, ue } from "./eve166.mjs";
function id(e, t) {
	if (t.hasMore === !0) return { type: `reload` };
	let n = t.event;
	if (!n) return { type: `reload` };
	let r = [...(t.events ?? []).filter((e) => e.eventId !== n.eventId), n];
	return {
		type: `merged`,
		added: Array.isArray(e) ? Q$1(e, r) : e.merge(r)
	};
}
const ad = /* @__PURE__ */ new WeakMap();
function od(e) {
	let t = ad.get(e);
	return t || (t = /* @__PURE__ */ new Map(), ad.set(e, t)), t;
}
function sd(e, t, n) {
	let r = od(e);
	if (r.delete(t), r.set(t, n), r.size > 1e4) {
		let e = r.keys().next().value;
		e !== void 0 && r.delete(e);
	}
}
function cd(e, t) {
	sd(e, t, {
		slot: 0,
		terminal: !0
	});
}
function ld(e, t) {
	od(e).delete(t);
}
const ud = /* @__PURE__ */ new WeakMap(), dd = (e, t) => `${e}\0${t}`;
function pd(e) {
	let t = e[0], n = t ? X(t.eventId) : null;
	return n === null ? void 0 : n - 1;
}
function md(e) {
	let t = pd(e);
	if (t === void 0) return !1;
	for (let n of e) if (n.consumedThrough !== void 0) return n.consumedThrough < t;
	return !1;
}
const hd = 828e5, gd = /* @__PURE__ */ new Map();
function _d(e) {
	let t = +new Date(e.createdAt);
	return Number.isFinite(t) ? t : -1 / 0;
}
function ef(e, t) {
	return e.eventType !== `step_retrying` || t === void 0 ? e : {
		...e,
		eventData: {
			...e.eventData,
			creatorMessageId: t
		}
	};
}
function tf(e) {
	let t = e.eventData?.creatorMessageId;
	return typeof t == `string` ? t : void 0;
}
function nf(e) {
	let { events: t, messageId: n, completedWaits: r, timerFor: i, redelivery: a } = e, o = /* @__PURE__ */ new Set([n]), s = (e) => sf(t.find((t) => (t.eventType === `wait_created` || t.eventType === `rate_created` || t.eventType === `lock_created`) && t.correlationId === e));
	for (let e of r) {
		let t = s(e);
		t !== void 0 && o.add(t);
	}
	if (a && i !== void 0) {
		let e = s(i);
		e !== void 0 && o.add(e);
	}
	return o;
}
function rf(e) {
	let { wait: t, correlationId: n, timerFor: r, ownedChains: i } = e;
	if (r === n || t === void 0 || t.eventType === `rate_created` || t.eventType === `lock_created`) return !0;
	let a = sf(t);
	return a !== void 0 && i.has(a);
}
function af(e) {
	let { openWaits: t } = e, n = new Set(e.completing), r = /* @__PURE__ */ new Map();
	for (let e of n) {
		let i = sf(t.find((t) => t.correlationId === e)?.event), a;
		if (!(i === void 0 || r.has(i))) {
			for (let e of t) n.has(e.correlationId) || sf(e.event) === i && (!a || e.resumeAtMs < a.resumeAtMs) && (a = e);
			a && r.set(i, a);
		}
	}
	return [...r.values()];
}
function of(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = [];
	for (let a of e) {
		a.correlationId === n && i.push(a);
		let e = a.event?.eventType === `rate_created` ? `rate:${a.correlationId}` : a.event?.eventType === `lock_created` ? `lock:${a.correlationId}` : sf(a.event) ?? t, o = r.get(e);
		(!o || a.resumeAtMs < o.resumeAtMs) && r.set(e, a);
	}
	for (let e of r.values()) i.includes(e) || i.push(e);
	return i;
}
function sf(e) {
	if (e?.eventType === `wait_created` || e?.eventType === `rate_created` || e?.eventType === `lock_created`) return e.eventData.creatorMessageId;
}
function cf(e = process.env) {
	let t = e.WORKFLOW_INLINE_STEP_DEADLINE_MARGIN_MS;
	if (t === void 0 || t === ``) return 6e4;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? n : 6e4;
}
function lf(e) {
	return e.deadlineMs === void 0 || e.nowMs < e.deadlineMs - e.marginMs;
}
const uf = /* @__PURE__ */ new Map();
function df(e) {
	let t = (uf.get(e) ?? 0) + 1;
	if (uf.delete(e), uf.set(e, t), uf.size > 1e3) {
		let e = uf.keys().next().value;
		e !== void 0 && uf.delete(e);
	}
	return t;
}
function ff(e) {
	uf.delete(e);
}
function pf(e) {
	return e < 3 ? !1 : e === 3 || !(e & e - 1);
}
var mf = class extends Error {
	cause;
	constructor(e) {
		super(`This orchestrator invocation was superseded by another invocation of the same run`), this.cause = e, this.name = `OrchestratorSupersededError`;
	}
	static is(e) {
		return e instanceof Error && e.name === `OrchestratorSupersededError`;
	}
};
const hf = /* @__PURE__ */ new Set([
	`EntityConflictError`,
	`RunExpiredError`,
	`HookNotFoundError`,
	`TooEarlyError`,
	`ThrottleError`,
	`WorkflowRunNotFoundError`,
	`AttributeValidationError`
]);
function gf(e) {
	if (typeof e != `object` || !e) return !1;
	let t = e.name;
	if (typeof t == `string` && hf.has(t)) return !0;
	let n = e.status;
	return typeof n == `number` && n >= 400 && n < 500;
}
const _f = Symbol.for(`WORKFLOW_WRITE_AFTER_UNANSWERED_ATTEMPT`);
function ep(e) {
	let t = mf.is(e) ? e.cause : e;
	return gf(t) && !(typeof t == `object` && t && t[_f] === !0);
}
function tp() {
	return {
		errors: 0,
		resends: 0,
		recovered: 0,
		drains: 0,
		drainMs: 0
	};
}
function np(e) {
	return {
		"workflow.world_errors": e.errors,
		"workflow.world_errors.write_resends": e.resends,
		"workflow.world_errors.writes_recovered": e.recovered,
		"workflow.world_errors.drains": e.drains,
		"workflow.world_errors.drain_ms": e.drainMs
	};
}
function rp(e, t) {
	if (t.snapshot) return t.snapshot;
	if (t.events.length === 0) return ip;
	throw new g(`The World returned no in-band fence snapshot (\`snapshot: { seq, seqInBand }\`) with the event log of run "${e}". A World that drives spec 9 runs must return it on their logs; see \`WorldCapabilities.inBandFence\`.`, { code: c.WORLD_CONTRACT_ERROR });
}
const ip = Object.freeze({
	seq: 0,
	seqInBand: 1
});
var ap = class {
	world;
	runId;
	options;
	expected;
	knownMaxSlot = 0;
	loadedSlot;
	completeThrough = 0;
	stoppedBy;
	stopped = !1;
	decisionsStop;
	openGroup;
	tail = Promise.resolve();
	onAccepted;
	onLockHandoffs;
	onLockTick;
	commitListeners = /* @__PURE__ */ new Set();
	addCommitListener(e) {
		return this.commitListeners.add(e), () => {
			this.commitListeners.delete(e);
		};
	}
	constructor(e, t, n = {}) {
		this.world = e, this.runId = t, this.options = n, ns(e), this.worldErrorStats = n.stats ?? tp();
	}
	worldErrorStats;
	worldErrorSeen = !1;
	queuedOperations = 0;
	get drainDue() {
		return this.worldErrorSeen;
	}
	get hasQueuedWork() {
		return this.queuedOperations > 0;
	}
	noteWorldError(e) {
		this.worldErrorStats.errors++, this.worldErrorSeen = !0;
	}
	noteFailedAttempt(e) {
		(function(e) {
			if (typeof e != `object` || !e) return !1;
			let t = e.name;
			if (t === `EntityConflictError` || t === `HookConflictError` || t === `TooEarlyError`) return !0;
			let n = e.status;
			return n === 409 || n === 425;
		})(e) || this.noteWorldError(e);
	}
	async drain(e) {
		let t = Date.now();
		this.worldErrorStats.drains++;
		do
			this.worldErrorSeen = !1, await e?.(), await this.idle();
		while (this.worldErrorSeen || this.queuedOperations > 0);
		this.worldErrorStats.drainMs += Date.now() - t;
	}
	afterFailedSend(e, t) {
		this.noteFailedAttempt(e);
		let n = Date.now(), r = this.resendDelayMs(e, 1, n);
		if (r === void 0) throw e;
		return this.resend(t, e, r, n);
	}
	async resend(e, t, n, r) {
		let i = t, a = n;
		for (let t = 1; a !== void 0 && (this.worldErrorStats.resends++, hm$1.warn(`In-band write failed; sending it again`, {
			workflowRunId: this.runId,
			attempt: t,
			delayMs: a,
			errorName: i instanceof Error ? i.name : void 0,
			errorMessage: i instanceof Error ? i.message : String(i),
			status: i.status
		}), await new Promise((e) => setTimeout(e, a)), !this.stopped && this.mayResendAt(Date.now(), r)); t++) try {
			let n = await e();
			return this.worldErrorStats.recovered++, hm$1.info(`In-band write committed after sending it again`, {
				workflowRunId: this.runId,
				attempts: t + 1,
				failingMs: Date.now() - r
			}), n;
		} catch (e) {
			this.noteFailedAttempt(e), i = e, typeof e == `object` && e && Reflect.defineProperty(e, _f, { value: !0 }), a = this.resendDelayMs(e, t + 1, r);
		}
		throw i;
	}
	resendDelayMs(e, t, n) {
		if (!this.options.resend || this.stopped || gf(e) || !ea(e)) return;
		let r = Math.min(250 * 2 ** (t - 1), 4e3), i = e.retryAfter, a = typeof i == `number` && i > 0 ? Math.max(r, i * 1e3) : r;
		return this.mayResendAt(Date.now() + a, n) ? a : void 0;
	}
	mayResendAt(e, t) {
		let n = this.options.resend;
		return !n || e > t + n.windowMs ? !1 : n.deadlineMs === void 0 || e < n.deadlineMs;
	}
	accepted(e) {
		if (e) {
			this.onAccepted?.(e);
			for (let e of this.commitListeners) e();
		}
	}
	adoptSnapshot(e, t) {
		this.stopped || (t?.keepFence || (this.expected = e.seqInBand), this.loadedSlot = e.seq, this.completeThrough = e.seq, this.knownMaxSlot = Math.max(this.knownMaxSlot, e.seq));
	}
	get hasSnapshot() {
		return this.expected !== void 0;
	}
	get highestKnownSlot() {
		return this.knownMaxSlot;
	}
	get awaitedWritesInFlight() {
		return this.pendingPositions - this.aheadPositions;
	}
	get isStopped() {
		return this.stopped;
	}
	stopDecisions(e, t) {
		this.stopped || this.decisionsStop || (this.decisionsStop = {
			error: e,
			mayStillWrite: t
		});
	}
	assertMayWrite(e) {
		if (this.stopped && this.assertActive(), this.decisionsStop && !this.decisionsStop.mayStillWrite(e)) throw this.decisionsStop.error;
	}
	get isSuperseded() {
		return this.stopped && at.is(this.stoppedBy);
	}
	get supportsBatch() {
		return typeof this.world.events.createBatch == `function`;
	}
	get coalescesAhead() {
		return this.world.capabilities?.batchOutcomeBarrier === !0;
	}
	get expectedSeqInBand() {
		return this.expected;
	}
	assertActive() {
		if (this.stopped) throw at.is(this.stoppedBy) ? new mf(this.stoppedBy) : this.stoppedBy;
		if (this.decisionsStop) throw this.decisionsStop.error;
	}
	create(e, t) {
		return this.batchesRateWrite(e) ? this.writeRate(e, t ?? {}, 0) : this.write(e, t, !1);
	}
	batchesRateWrite(e) {
		return (e.eventType === `rate_created` || e.eventType === `rate_acquired`) && this.world.capabilities?.rateEventsInBatch === !0 && this.supportsBatch;
	}
	writeRate(e, t, n) {
		return new Promise((r, i) => {
			let a = {
				kind: `single`,
				events: [{
					event: e,
					...t.occurredAt === void 0 ? {} : { occurredAt: new Date(t.occurredAt) },
					...t.computeInstanceId === void 0 ? {} : { computeInstanceId: t.computeInstanceId }
				}],
				params: t,
				verify: () => {},
				own: !0,
				resends: n,
				resolve: r,
				reject: i
			};
			this.pendingPositions += 1;
			let o = this.openGroup;
			if (o && (o.at(-1)?.own === !0 || this.coalescesAhead) && op(o) + 1 <= 16 && sp(o) + H(e) <= 524288) {
				o.push(a);
				return;
			}
			let s = [a];
			this.serialize(0, () => this.sendGroup(s)).catch(() => {}), this.openGroup = s;
		});
	}
	createRequired(e, t, n) {
		return this.write(e, t, !0, n);
	}
	predictNextSlot() {
		return this.knownMaxSlot + this.pendingPositions - (this.sending?.covered ?? 0) + 1;
	}
	observeSlot(e) {
		e > this.knownMaxSlot && (this.knownMaxSlot = e);
	}
	observeEvent(e) {
		let t = X(e.eventId);
		if (t === null || t <= this.knownMaxSlot) return;
		this.knownMaxSlot = t;
		let n = this.sending;
		if (!n || n.covered >= n.positions) return;
		let r = n.unechoed.findIndex((t) => t.eventType === e.eventType && t.correlationId === e.correlationId);
		r !== -1 && (n.unechoed.splice(r, 1), n.covered++);
	}
	sending;
	beginSend(e) {
		this.sending = {
			positions: e.length,
			covered: 0,
			unechoed: e.map((e) => ({
				eventType: e.eventType,
				correlationId: e.correlationId
			}))
		};
	}
	answerSend() {
		let e = this.sending;
		e && (e.covered = e.positions, e.unechoed = []);
	}
	halt(e) {
		this.stopped || (this.stopped = !0, this.stoppedBy = e);
	}
	get stopCause() {
		return this.stoppedBy;
	}
	exclusive(e) {
		return this.serialize(0, e);
	}
	idle() {
		return this.tail.then(() => {});
	}
	write(e, t, n, r) {
		return this.serialize(1, () => this.sendSingle(e, t, n, r));
	}
	async sendSingle(e, t, n, r) {
		{
			this.assertMayWrite([e]);
			let i = this.knownMaxSlot, a;
			try {
				let n = this.sendPosition(t?.eventCount), r = this.fenceParams();
				this.beginSend([e]);
				let o = {
					...t,
					...n,
					...r
				}, s = () => this.world.events.create(this.runId, e, o), c;
				try {
					c = await s();
				} catch (e) {
					c = await this.afterFailedSend(e, s);
				}
				this.noteComplete(n, c, [c.event]);
				let l = this.allocatedBy([c.event], i);
				this.answerSend();
				let u = c.allocated ?? l;
				this.advance(u), a = c.event ? {
					...c,
					event: cp(c.event, e, u > 0)
				} : c;
			} catch (t) {
				throw this.answerSend(), R.is(t) && t.lockHandoffs !== void 0 && this.onLockHandoffs?.(t.lockHandoffs), R.is(t) && t.lockTick !== void 0 && this.onLockTick?.(t.lockTick, fp(e)), this.stop(t, n);
			}
			if (this.accepted(a.event), a.lockHandoffs !== void 0 && a.lockHandoffs.length > 0 && this.onLockHandoffs?.(a.lockHandoffs), a.lockTick !== void 0 && this.onLockTick?.(a.lockTick, fp(e)), r) try {
				r(a);
			} catch (e) {
				throw this.stop(e, !0);
			}
			return a;
		}
	}
	createBatch(e, t) {
		return this.writeBatch(e, t, !1);
	}
	createBatchRequired(e, t, n) {
		return this.writeBatch(e, t, !0, n);
	}
	createAhead(e, t, n) {
		return this.supportsBatch ? this.enqueueAhead({
			kind: `single`,
			events: [{
				event: e,
				...t.occurredAt === void 0 ? {} : { occurredAt: new Date(t.occurredAt) },
				...t.consumedThrough === void 0 ? {} : { consumedThrough: t.consumedThrough },
				...t.computeInstanceId === void 0 ? {} : { computeInstanceId: t.computeInstanceId }
			}],
			params: t,
			verify: n
		}) : this.countedAhead(1, () => this.createRequired(e, t, n));
	}
	createBatchAhead(e, t, n) {
		return this.supportsBatch ? this.enqueueAhead({
			kind: `batch`,
			events: e,
			params: t,
			verify: n
		}) : this.countedAhead(e.length, () => this.createBatchRequired(e, t, n));
	}
	countedAhead(e, t) {
		return this.aheadPositions += e, t().finally(() => {
			this.aheadPositions -= e;
		});
	}
	enqueueAhead(e) {
		return new Promise((t, n) => {
			let r = {
				...e,
				resolve: t,
				reject: n
			};
			if (this.pendingPositions += r.events.length, this.aheadPositions += r.events.length, this.openGroup && this.coalescesAhead && this.openGroup.at(-1)?.own !== !0 && op(this.openGroup) + r.events.length <= 16 && sp(this.openGroup) + sp([r]) <= 524288) {
				this.openGroup.push(r);
				return;
			}
			let i = [r];
			this.serialize(0, () => this.sendGroup(i)).catch(() => {}), this.openGroup = i;
		});
	}
	async sendGroup(e) {
		this.openGroup === e && (this.openGroup = void 0);
		let t = e.reduce((e, t) => e + t.events.length, 0);
		try {
			let t = [];
			for (let n of e) try {
				this.assertMayWrite(n.events.map(({ event: e }) => e)), t.push(n);
			} catch (e) {
				n.reject(e);
			}
			if (t.length === 0) return;
			let n = t[0];
			if (t.length === 1 && n.kind === `single`) {
				try {
					n.resolve(await this.sendSingle(n.events[0].event, n.params, n.own !== !0, n.verify));
				} catch (e) {
					n.reject(e);
				}
				return;
			}
			if (t.length === 1 && n.events.length === 1) {
				await this.sendBatchOfOne(n);
				return;
			}
			let r = t.flatMap((e) => e.events), i = t.some((e) => e.params.resolveData === `all`) ? `all` : void 0, a = this.knownMaxSlot, o = this.sendPosition(n.params.eventCount), s;
			this.beginSend(r.map(({ event: e }) => e));
			try {
				let e = {
					...o,
					...n.params.requestId === void 0 ? {} : { requestId: n.params.requestId },
					...i === void 0 ? {} : { resolveData: i },
					...this.fenceParams()
				}, t = () => this.world.events.createBatch.call(this.world.events, this.runId, r, e);
				try {
					s = await t();
				} catch (e) {
					s = await this.afterFailedSend(e, t);
				}
			} catch (e) {
				this.answerSend();
				let n = this.stop(e, !0);
				for (let e of t) e.reject(n);
				return;
			}
			this.noteComplete(o, s, s.results.map((e) => e.error === void 0 ? e.event : void 0));
			let c = s.results.map((e) => e.error === void 0 && Q(e.event.eventId, a)), l = s.results.filter((e, t) => e.error === void 0 && !c[t]).length;
			for (let e of s.results) e.error === void 0 && this.noteSlot(e.event.eventId);
			this.answerSend(), this.advance(s.allocated ?? r.length - l);
			let u = 0, d, f = !0;
			for (let e of t) {
				let t = e.events.length, n = s.results.slice(u, u + t).map((e, t) => {
					let n = r[u + t]?.event;
					return e.error === void 0 && n ? {
						...e,
						event: cp(e.event, n, c[u + t] === !0)
					} : e;
				});
				u += t;
				for (let e of n) e.error === void 0 && this.accepted(e.event);
				if (d !== void 0) {
					e.reject(d);
					continue;
				}
				let i = f ? {
					...s.events === void 0 ? {} : { events: s.events },
					...s.hasMore ? { hasMore: !0 } : {}
				} : {};
				try {
					let r;
					if (e.kind === `single`) {
						let t = n[0];
						if (e.own === !0 && t && t.error !== void 0) {
							let n = e.resends ?? 0, r = t.error === lp, i = $.has(t.error), a = {
								workflowRunId: this.runId,
								eventType: e.events[0]?.event.eventType,
								correlationId: e.events[0]?.event.correlationId,
								status: t.status,
								error: t.error,
								resends: n
							};
							if (i && (r || n < up)) {
								hm$1.debug(`Rate limit write refused before it was decided, sending it again`, a), this.writeRate(e.events[0].event, e.params, r ? n : n + 1).then(e.resolve, e.reject);
								continue;
							}
							i && hm$1.debug(`Rate limit write refused before it was decided, out of resends`, a), e.reject(dp(t, e.events[0]?.event.eventType));
							continue;
						}
						if (!t || t.error !== void 0) throw new g(`A run-ahead ${e.events[0]?.event.eventType} was refused` + (t ? ` (${t.status}: ${t.message})` : ``), { status: t?.status });
						r = {
							event: t.event,
							...i
						};
					} else r = {
						results: n,
						...i,
						allocated: t
					};
					f = !1, e.verify(r), e.resolve(r);
				} catch (t) {
					d = this.stop(t, !0), e.reject(d);
				}
			}
		} finally {
			this.pendingPositions -= t, this.aheadPositions -= e.reduce((e, t) => e + (t.own === !0 ? 0 : t.events.length), 0), this.sending = void 0;
		}
	}
	async sendBatchOfOne(e) {
		let t = e.events[0], n = e.params, r;
		try {
			let e = await this.sendSingle(t.event, {
				...n.eventCount === void 0 ? {} : { eventCount: n.eventCount },
				...n.requestId === void 0 ? {} : { requestId: n.requestId },
				...t.occurredAt === void 0 ? {} : { occurredAt: t.occurredAt },
				...t.consumedThrough === void 0 ? {} : { consumedThrough: t.consumedThrough },
				...t.computeInstanceId === void 0 ? {} : { computeInstanceId: t.computeInstanceId }
			}, !1);
			r = {
				results: e.event ? [{
					status: 200,
					event: e.event
				}] : [],
				...e.events === void 0 ? {} : { events: e.events },
				...e.hasMore ? { hasMore: !0 } : {},
				allocated: e.allocated ?? 1
			};
		} catch (t) {
			if (this.stopped || !gf(t)) {
				e.reject(t);
				return;
			}
			if (!ep(t)) {
				e.reject(this.stop(t, !0));
				return;
			}
			let n = t.status;
			r = {
				results: [{
					status: typeof n == `number` ? n : 400,
					error: t.name ?? `refused`,
					message: t.message
				}],
				allocated: 0
			};
		}
		try {
			e.verify(r), e.resolve(r);
		} catch (t) {
			e.reject(this.stop(t, !0));
		}
	}
	writeBatch(e, t, n, r) {
		let i = this.world.events.createBatch;
		return i ? this.serialize(e.length, async () => {
			this.assertMayWrite(e.map(({ event: e }) => e));
			let a = this.knownMaxSlot, o = this.sendPosition(t?.eventCount);
			try {
				this.beginSend(e.map(({ event: e }) => e));
				let n = {
					...t,
					...o,
					...this.fenceParams()
				}, s = () => i.call(this.world.events, this.runId, e, n), c;
				try {
					c = await s();
				} catch (e) {
					c = await this.afterFailedSend(e, s);
				}
				this.noteComplete(o, c, c.results.map((e) => e.error === void 0 ? e.event : void 0));
				let l = c.results.map((e) => e.error === void 0 && Q(e.event.eventId, a)), u = c.results.filter((e, t) => e.error === void 0 && !l[t]).length;
				for (let e of c.results) e.error === void 0 && this.noteSlot(e.event.eventId);
				this.answerSend(), this.advance(c.allocated ?? e.length - u);
				let d = {
					...c,
					results: c.results.map((t, n) => {
						let r = e[n]?.event;
						return t.error === void 0 && r ? {
							...t,
							event: cp(t.event, r, l[n] === !0)
						} : t;
					})
				};
				for (let e of d.results) e.error === void 0 && this.accepted(e.event);
				if (r) try {
					r(d);
				} catch (e) {
					throw this.stop(e, !0);
				}
				return d;
			} catch (e) {
				throw this.answerSend(), this.stop(e, n);
			}
		}) : Promise.reject(/* @__PURE__ */ Error(`InBandWriter.createBatch: the World has no createBatch`));
	}
	fenceParams() {
		if (this.expected === void 0) throw new b(`InBandWriter for run "${this.runId}" wrote before adopting a log snapshot`);
		return {
			inBand: !0,
			expectedSeqInBand: this.expected
		};
	}
	advance(e) {
		this.expected !== void 0 && (this.expected += e);
	}
	allocatedBy(e, t) {
		let n = 0;
		for (let r of e) (!r || Q(r.eventId, t)) && n++, r && this.noteSlot(r.eventId);
		return n;
	}
	noteSlot(e) {
		let t = X(e);
		t !== null && t > this.knownMaxSlot && (this.knownMaxSlot = t);
	}
	sendPosition(e) {
		let t = e ?? this.loadedSlot;
		return t === void 0 ? {} : { eventCount: Math.max(t, this.completeThrough) };
	}
	noteComplete(e, t, n) {
		if (e.eventCount !== void 0 && !t.hasMore) for (let e of n) {
			let t = e ? X(e.eventId) : null;
			t !== null && t > this.completeThrough && (this.completeThrough = t);
		}
	}
	stop(e, t = !1) {
		return !t && !at.is(e) && gf(e) ? e : (this.stopped || (this.stopped = !0, this.stoppedBy = e), at.is(e) ? new mf(e) : e);
	}
	pendingPositions = 0;
	aheadPositions = 0;
	serialize(e, t) {
		this.openGroup = void 0, this.pendingPositions += e, this.queuedOperations++;
		let n = () => {
			this.queuedOperations--, this.pendingPositions -= e, e > 0 && (this.sending = void 0);
		}, r = async () => {
			try {
				return await t();
			} finally {
				n();
			}
		}, i = this.tail.then(r, r);
		return this.tail = i.catch(() => {}), i;
	}
};
function op(e) {
	return e.reduce((e, t) => e + t.events.length, 0);
}
function sp(e) {
	let t = 0;
	for (let n of e) for (let e of n.events) t += H(e.event);
	return t;
}
function Q(e, t) {
	let n = X(e);
	return n === null || n > t;
}
function cp(e, t, n) {
	if (e.eventType !== t.eventType) return e;
	let r = t.eventData;
	if (!r) return e;
	let i = e.eventData ?? {};
	return {
		...e,
		eventData: n ? {
			...i,
			...r
		} : {
			...r,
			...i
		}
	};
}
const $ = /* @__PURE__ */ new Set([
	`rate-batch-deferred`,
	`rate-decision-failed`,
	`batch-earlier-position-failed`
]), lp = `batch-earlier-position-failed`, up = 2;
function dp(e, t) {
	let n = `${t ?? `Event`} refused in a batch (${e.status} ${e.error}): ${e.message}`;
	return e.status === 409 ? new j(n) : e.status === 425 ? new R(n, { retryAfter: 1 }) : new g(n, { status: e.status });
}
function fp(e) {
	let { correlationId: t } = e;
	return typeof t == `string` ? t : ``;
}
function pp(e = process.env) {
	let t = e.WORKFLOW_ORCHESTRATOR_READ_TIMEOUT_MS;
	if (t === void 0 || t === ``) return 5e3;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? n : 5e3;
}
const mp = Symbol(`timed out`);
async function hp(e, t) {
	let { timeoutMs: n, label: r, runId: i } = t;
	if (n <= 0) return e(void 0);
	let a = Math.max(1, t.attempts ?? 3);
	for (let o = 1;; o++) {
		let s = n * 2 ** (o - 1), c = new AbortController(), l, u = new Promise((e) => {
			l = setTimeout(() => e(mp), s);
		}), d = e(c.signal), f;
		try {
			f = await Promise.race([d, u]);
		} finally {
			clearTimeout(l);
		}
		if (f !== mp) return f;
		let p = new g(`${r} did not answer within ${s}ms (attempt ${o} of ${a})`, { code: `TIMEOUT` });
		if (c.abort(p), t.onTimeout?.(p), d.catch(() => void 0), hm$1.warn(`Event log read timed out`, {
			workflowRunId: i,
			read: r,
			timeoutMs: s,
			attempt: o,
			attempts: a
		}), o >= a) throw p;
	}
}
function gp(e = process.env) {
	let t = e.WORKFLOW_ORCHESTRATOR_POLL_INTERVAL_MS;
	if (t === void 0 || t === ``) return 2e3;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? n : 2e3;
}
function _p(e = process.env) {
	let t = e.WORKFLOW_ORCHESTRATOR_FEED_POLL_INTERVAL_MS;
	if (t === void 0 || t === ``) return 1e4;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? n : 1e4;
}
const em = [
	10,
	20,
	40,
	80
];
function tm(e = process.env) {
	let t = e.WORKFLOW_ORCHESTRATOR_RATE_WAIT_MS;
	if (t === void 0 || t === ``) return 5e3;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? n : 5e3;
}
function nm(e = process.env) {
	let t = e.WORKFLOW_ORCHESTRATOR_LINGER_MS;
	if (t === void 0 || t === ``) return 5e3;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? n : 5e3;
}
function rm(e = process.env) {
	let t = nm(e), n = e.WORKFLOW_ORCHESTRATOR_HOOK_LINGER_MS;
	if (n === void 0 || n === ``) return Math.min(5e3, t);
	let r = Number(n);
	return Math.min(Number.isFinite(r) && r >= 0 ? r : 5e3, t);
}
function im(e, t = process.env) {
	return e === `step` ? nm(t) : e === `hook` ? rm(t) : 0;
}
function am(e = process.env) {
	let t = nm(e), n = e.WORKFLOW_ORCHESTRATOR_WAIT_LINGER_MS;
	if (n === void 0 || n === ``) return t;
	let r = Number(n);
	return Math.min(Number.isFinite(r) && r >= 0 ? r : t, t);
}
function om(e, t = process.env) {
	let { work: n, nextWaitAtMs: r, nowMs: i, capMs: a } = e, o = im(n, t), s = am(t), c = o > 0 ? i + o : i, l = !1;
	if (r !== void 0 && s > 0 && r <= a && r - 1e3 - i <= s) {
		let e = r + 1e3;
		e > c && (c = e, l = !0);
	}
	return (c = Math.min(c, a)) > i ? {
		untilMs: c,
		forWait: l
	} : void 0;
}
function sm(e, t) {
	return e.forWait || t === void 0 ? `wait` : t;
}
var cm = class {
	totals = {
		wait: 0,
		step: 0,
		hook: 0
	};
	add(e, t) {
		return this.totals[e] += t, {
			...io(this.totals.wait),
			...ao(this.totals.step),
			...oo(this.totals.hook)
		};
	}
}, lm = class {
	world;
	runId;
	nextSlot;
	unsubscribe;
	timer;
	polling = !1;
	stopped = !1;
	cursor;
	pending = /* @__PURE__ */ new Map();
	feedLive = !1;
	currentIntervalMs;
	timerDueAtMs;
	constructor(e, t, n) {
		this.world = e, this.runId = t, this.nextSlot = n.afterSlot + 1, this.cursor = n.cursor, this.pollIntervalMs = n.pollIntervalMs, this.feedPollIntervalMs = Math.max(n.feedPollIntervalMs ?? 0, n.pollIntervalMs), this.currentIntervalMs = n.pollIntervalMs, this.onEvents = n.onEvents, this.onFeedDown = n.onFeedDown, this.onWorldError = n.onWorldError;
	}
	get isLive() {
		return this.feedLive && !this.stopped;
	}
	get nextPollIntervalMs() {
		return this.currentIntervalMs;
	}
	pollIntervalMs;
	feedPollIntervalMs;
	onEvents;
	onFeedDown;
	onWorldError;
	worldError(e) {
		this.stopped || this.onWorldError?.(e);
	}
	start() {
		let e = this.world.events.subscribe;
		if (e) {
			this.feedLive = !0;
			try {
				this.unsubscribe = e.call(this.world.events, this.runId, this.nextSlot - 1, (e) => this.offer([e], `push`), { onError: (e) => {
					let t = this.feedLive;
					this.feedLive = !1, this.resetInterval(), hm$1.debug(`Live event feed stopped; polling only`, {
						workflowRunId: this.runId,
						error: e instanceof Error ? e.message : String(e)
					}), t && this.feedDown(), this.worldError(e);
				} });
			} catch (e) {
				let t = this.feedLive;
				this.feedLive = !1, hm$1.debug(`Live event feed unavailable; polling only`, {
					workflowRunId: this.runId,
					error: e instanceof Error ? e.message : String(e)
				}), t && this.feedDown(), this.worldError(e);
			}
		}
		this.feedLive && (this.currentIntervalMs = this.feedPollIntervalMs), this.schedulePoll();
	}
	feedDown() {
		this.stopped || this.onFeedDown?.();
	}
	stop() {
		this.stopped = !0, this.feedLive = !1, this.unsubscribe?.(), this.unsubscribe = void 0, this.timer && clearTimeout(this.timer), this.timer = void 0, this.timerDueAtMs = void 0;
	}
	async pollNow() {
		if (this.polling || this.stopped) return;
		this.polling = !0;
		let e = this.feedLive, t = !1, n = 0;
		try {
			let t = !0;
			for (; t && !this.stopped;) {
				let r = this.cursor ?? void 0, i = await hp((e) => this.world.events.list({
					runId: this.runId,
					pagination: {
						sortOrder: `asc`,
						cursor: r
					},
					resolveData: "skip-step-inputs",
					specVersion: 9,
					...e ? { signal: e } : {}
				}), {
					timeoutMs: pp(),
					attempts: 1,
					label: `Live event feed poll`,
					runId: this.runId
				});
				this.cursor = i.cursor ?? this.cursor, t = i.hasMore;
				let a = this.offer(i.data, `poll`);
				n += a, a > 0 && (e = !1);
			}
		} catch (n) {
			e = !1, t = !0, hm$1.debug(`Live event feed poll failed`, {
				workflowRunId: this.runId,
				error: n instanceof Error ? n.message : String(n)
			}), this.worldError(n);
		} finally {
			this.polling = !1;
		}
		this.currentIntervalMs = e && this.feedLive && this.pending.size === 0 ? Math.min(this.currentIntervalMs * 2, this.feedPollIntervalMs * 2) : !this.feedLive && !t && n === 0 && this.pending.size === 0 ? Math.min(Math.max(this.currentIntervalMs, this.pollIntervalMs) * 2, Math.max(this.pollIntervalMs, 1e4)) : this.pollIntervalMs;
	}
	schedulePoll(e = this.currentIntervalMs) {
		this.stopped || this.pollIntervalMs <= 0 || (this.timerDueAtMs = Date.now() + e, this.timer = setTimeout(async () => {
			this.timer = void 0, this.timerDueAtMs = void 0, await this.pollNow(), this.schedulePoll();
		}, e), this.timer.unref?.());
	}
	noteActivity() {
		this.stopped || this.feedLive || this.resetInterval();
	}
	resetInterval() {
		this.currentIntervalMs = this.pollIntervalMs, this.timer === void 0 || this.timerDueAtMs === void 0 || this.timerDueAtMs <= Date.now() + this.pollIntervalMs || (clearTimeout(this.timer), this.schedulePoll(this.pollIntervalMs));
	}
	offer(e, t) {
		if (this.stopped) return 0;
		for (let t of e) {
			let e = X(t.eventId);
			e === null || e < this.nextSlot || this.pending.set(e, t);
		}
		let n = [], r = this.pending.get(this.nextSlot);
		for (; r !== void 0;) n.push(r), this.pending.delete(this.nextSlot), this.nextSlot++, r = this.pending.get(this.nextSlot);
		return t === `push` && this.pending.size > 0 && this.resetInterval(), n.length > 0 && this.onEvents(n), n.length;
	}
};
const um = (e, t) => e.eventId < t.eventId ? -1 : +(e.eventId > t.eventId);
var dm = class {
	events;
	ids = /* @__PURE__ */ new Set();
	slots = /* @__PURE__ */ new Set();
	unslotted;
	max;
	denseThrough = 1;
	sorted = !0;
	trackedLength = 0;
	trackedTail;
	constructor(e) {
		this.events = e;
		let t;
		for (let n of e) t !== void 0 && n.eventId < t && (this.sorted = !1), t = n.eventId, this.track(n);
		this.advanceWatermark(), this.trackedLength = e.length, this.trackedTail = e[e.length - 1];
	}
	covers(e) {
		return e === this.events && e.length === this.trackedLength && e[e.length - 1] === this.trackedTail;
	}
	has(e) {
		return this.ids.has(e);
	}
	maxSlot() {
		return this.unslotted !== void 0 && tf$1(this.unslotted), this.max;
	}
	maxSlotExcept(e) {
		this.unslotted !== void 0 && tf$1(this.unslotted);
		let t = this.events, n;
		if (this.sorted) for (let n = t.length - 1; n >= 0; n--) {
			let r = t[n];
			if (!e(r)) return tf$1(r.eventId);
		}
		else {
			for (let r of t) {
				if (e(r)) continue;
				let t = tf$1(r.eventId);
				(n === void 0 || t > n) && (n = t);
			}
			return n;
		}
	}
	slotGap() {
		if (this.unslotted !== void 0 && tf$1(this.unslotted), !(this.max === void 0 || this.denseThrough >= this.max)) return $$1(this.events);
	}
	merge(e) {
		if (e.length === 0) return 0;
		let t = [];
		for (let n of e) this.ids.has(n.eventId) || (this.track(n), t.push(n));
		if (t.length === 0) return 0;
		let n = this.events, r = n.length > 0 ? n[n.length - 1].eventId : ``, i = this.sorted;
		if (i) for (let e of t) {
			if (e.eventId < r) {
				i = !1;
				break;
			}
			r = e.eventId;
		}
		if (i) for (let e of t) n.push(e);
		else if (this.sorted && t.length <= 32) for (let e of t) fm(n, e);
		else {
			for (let e of t) n.push(e);
			n.sort(um), this.sorted = !0;
		}
		return this.advanceWatermark(), this.trackedLength = n.length, this.trackedTail = n[n.length - 1], t.length;
	}
	track(e) {
		this.ids.add(e.eventId);
		let t = X(e.eventId);
		t === null ? this.unslotted ??= e.eventId : (this.slots.add(t), (this.max === void 0 || t > this.max) && (this.max = t));
	}
	advanceWatermark() {
		for (; this.slots.has(this.denseThrough + 1);) this.denseThrough++;
	}
};
function fm(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + r >>> 1;
		e[i].eventId < t.eventId ? n = i + 1 : r = i;
	}
	e.splice(n, 0, t);
}
const mm = e(`@workflow/core//quickjsParkedSnapshotCaches@5.13.2`, 2, () => /* @__PURE__ */ new WeakMap());
function hm(e, t) {
	if (e === void 0 || e === ``) return t;
	let n = Number(e);
	return !Number.isFinite(n) || n < 0 ? t : Math.floor(n);
}
function gm() {
	return hm(process.env.WORKFLOW_QUICKJS_PARKED_CACHE_MAX_BYTES, 67108864);
}
function th() {
	return gm() > 0;
}
function ih(e, t, n) {
	let r = mm.get(e);
	if (!r) return;
	let i = r.entries.get(t);
	i && (n === void 0 || i.data === n) && (r.entries.delete(t), r.totalBytes -= i.data.byteLength + (i.mirrorBytes ?? 0), `session` in i.data && i.data.session.dispose());
}
var oh = class extends Error {
	reason;
	constructor(e) {
		super(`Run-ahead stopped: ${e}`), this.reason = e, this.name = `RunAheadStopError`;
	}
	static is(e) {
		return e instanceof Error && e.name === `RunAheadStopError`;
	}
};
function sh(e, t, n) {
	if (n(e)) return;
	let r = e.correlationId;
	switch (e.eventType) {
		case `hook_received`:
		case `hook_disposed`:
		case `hook_conflict`: return r !== void 0 && t.sensitiveHookIds.has(r) ? `${e.eventType} for a hook the workflow may be waiting on` : void 0;
		case `step_started`:
		case `step_completed`:
		case `step_failed`:
		case `step_retrying`: return r !== void 0 && t.selfStepIds.has(r) ? void 0 : `${e.eventType} of a step this delivery does not run`;
		case `wait_completed`: return `wait_completed written by another writer`;
	}
}
function ch(e) {
	let t = /* @__PURE__ */ new Set();
	if (e.speculativeDecisions) return {
		sensitiveHookIds: t,
		selfStepIds: e.selfStepIds
	};
	for (let n of e.hookItems) n.disposed || (e$2(n) || e.observedHookIds === void 0 || e.observedHookIds.has(n.correlationId)) && t.add(n.correlationId);
	return {
		sensitiveHookIds: t,
		selfStepIds: e.selfStepIds
	};
}
const lh = e(`@workflow/core//runAheadDisabledWorlds`, 1, () => ({ worlds: /* @__PURE__ */ new WeakSet() }));
function uh(e) {
	return lh.worlds.has(e);
}
function dh(e) {
	lh.worlds.add(e);
}
const fh = e(`@workflow/core//runAheadLiveOrderDisabledWorlds`, 1, () => ({ worlds: /* @__PURE__ */ new WeakSet() }));
function ph(e) {
	return fh.worlds.has(e);
}
function mh(e) {
	fh.worlds.add(e);
}
function hh(e, t, n, r) {
	let i = 0;
	for (let a of n) a.eventId && t.has(a.eventId) || (a.eventId && t.add(a.eventId), e.push(a), r && !dt(a) && i++);
	return i;
}
async function gh(e) {
	let { world: t, runId: n, afterCursor: r, snapshotEventCount: i, eventLimit: a } = e, o = [], s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = r, u = 0, d = !0, f, p, m = 0, h, g = !0;
	for (; g;) {
		l !== null && c.add(l);
		let e = await t.events.list({
			runId: n,
			pagination: {
				sortOrder: `asc`,
				cursor: l ?? void 0
			},
			resolveData: "skip-step-inputs",
			specVersion: 9
		});
		u === 0 && (f = e.snapshot), u++, p = e.maxEvents ?? p, m += hh(o, s, e.data, a !== void 0), g = e.hasMore, si(n, g, e.cursor, c), e.cursor == null ? e.data.length > 0 && (d = !1) : l = e.cursor;
		let r = a?.(p);
		if (g && r !== void 0 && i + m >= r) {
			h = r;
			break;
		}
	}
	return {
		events: o,
		cursor: l,
		pages: u,
		covered: d,
		snapshot: f,
		maxEvents: p,
		stoppedAtEventLimit: h
	};
}
function _h(e) {
	let { snapshotEventCount: t, events: n, fenceSnapshot: r, stoppedAtEventLimit: i } = e;
	if (!Number.isSafeInteger(t) || t < 2) return {
		ok: !1,
		reason: `invalid_count`
	};
	if (r.seq < t) return {
		ok: !1,
		reason: `snapshot_ahead_of_log`
	};
	if (n.length === 0) return !i && r.seq !== t ? {
		ok: !1,
		reason: `gap`
	} : {
		ok: !0,
		tailPosition: t,
		effectiveRestoredEventCount: t
	};
	let a = n[0], o = a ? X(a.eventId) : null;
	if (o === null) return {
		ok: !1,
		reason: `non_slot_ids`
	};
	if (o > 1 + t || !function(e, t) {
		for (let n = 1; n < e.length; n++) {
			let r = e[n];
			if (!r || X(r.eventId) !== t + n) return !1;
		}
		return !0;
	}(n, o)) return {
		ok: !1,
		reason: `gap`
	};
	let s = o + n.length - 1;
	return !i && s < r.seq ? {
		ok: !1,
		reason: `short_tail`
	} : md(n) ? {
		ok: !1,
		reason: `mark_below_cursor`
	} : {
		ok: !0,
		tailPosition: s - 1 + 1,
		effectiveRestoredEventCount: o - 1
	};
}
function eg(e, t) {
	return e.eventType === t.eventType && e.correlationId === t.correlationId;
}
function tg(e, t) {
	let n = [], r = !1;
	for (let i of e) {
		let e = t(i.eventId);
		e === void 0 ? r || n.push(i) : eg(e, i) || (r = !0);
	}
	return {
		fold: n,
		displaced: r,
		complete: n.length === e.length
	};
}
function ng(e) {
	return e.writtenAhead ? e.unconfirmed ? e.slotHeld ? `displaced` : `fold` : `committed` : `fold`;
}
function rg(e) {
	let { events: t, stepId: n, nowMs: r } = e, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o, s = 0;
	for (let e of t) {
		switch (e.eventType) {
			case `lock_created`:
				typeof e.eventData?.key == `string` && a.set(e.correlationId, e.eventData.key);
				break;
			case `lock_acquired`: {
				let { key: t, fencingToken: n, leaseExpiresAt: r } = e.eventData ?? {};
				if (typeof n != `number` || r === void 0) break;
				i.set(e.correlationId, {
					key: t ?? a.get(e.correlationId) ?? ``,
					fencingToken: n,
					leaseExpiresAt: new Date(r)
				});
				break;
			}
			case `lock_released`: i.delete(e.correlationId);
		}
		e.correlationId === n && (o === void 0 && r0(e) && (o = [...i.keys()]), e.eventType === `step_started` && s++);
	}
	if (s !== 0 && o !== void 0) for (let e of o) {
		let t = i.get(e);
		if (t !== void 0 && +t.leaseExpiresAt <= r) return t;
	}
}
const ig = 36e5;
function ag(e) {
	return (l(e)?.maxRetries ?? 3) > 0;
}
function og(e, t) {
	hm$1.warn(e ? `Step body ran ahead of its step_started, which then did not commit; the attempt is not in the event log` : `Step body ran ahead of its step_started, whose write failed without an answer from the World; the attempt may or may not be in the event log`, t);
}
var sg = class {
	workflowRunId;
	entered = /* @__PURE__ */ new Set();
	owed = /* @__PURE__ */ new Map();
	constructor(e) {
		this.workflowRunId = e;
	}
	bodyEntered(e) {
		this.entered.add(e);
		let t = this.owed.get(e);
		t && (this.owed.delete(e), t());
	}
	batchFailed(e) {
		let { answered: t, error: n } = e, r = t !== void 0 || ep(n);
		for (let i of e.starts) {
			if (t?.has(i.stepId)) continue;
			let e = () => og(r, {
				workflowRunId: this.workflowRunId,
				stepId: i.stepId,
				stepName: i.stepName,
				attempt: i.attempt,
				message: n?.message
			});
			this.entered.has(i.stepId) ? e() : this.owed.set(i.stepId, e);
		}
	}
};
async function cg(e) {
	let t$4 = function(e, t$3, n) {
		let r = `Step "${e}" exceeded max retries (${t$3} ${t(`retry`, `retries`, t$3)})`;
		return n ? `${r}: attempt ${n.attempt} started at ${n.startedAt.toISOString()} and never recorded a result. The invocation running it likely crashed, ran out of memory, hit its timeout, or was stopped before it could record the result. Check that invocation's logs for the cause.` : r;
	}(e.stepName, e.maxRetries, e.lastStartedAt ? {
		attempt: e.attempt - 1,
		startedAt: e.lastStartedAt
	} : void 0);
	mm$1.error(`Step exceeded max retries`, {
		workflowRunId: e.workflowRunId,
		stepName: e.stepName,
		stepId: e.stepId,
		attempt: e.attempt,
		maxRetries: e.maxRetries,
		...e.lastStartedAt ? { lastStartedAt: e.lastStartedAt.toISOString() } : {}
	});
	try {
		return {
			type: `failed`,
			result: await e.createEvent({
				eventType: `step_failed`,
				specVersion: 9,
				correlationId: e.stepId,
				eventData: {
					stepName: e.stepName,
					workflowName: e.workflowName,
					attempt: e.attempt,
					error: await lg$1(new B(t$4), e.workflowRunId, e.encryptionKey, [], globalThis, (e.runSpecVersion ?? 0) >= 5)
				}
			})
		};
	} catch (e) {
		if (P.is(e)) return { type: `gone` };
		throw e;
	}
}
async function lg(e) {
	let t = new D(e.lock.key, e.lock.fencingToken, e.lock.leaseExpiresAt);
	mm$1.warn(`Step retry not run: the lease of a lock slot the run holds has passed`, {
		workflowRunId: e.workflowRunId,
		stepName: e.stepName,
		stepId: e.stepId,
		attempt: e.attempt,
		fencingToken: e.lock.fencingToken,
		leaseExpiresAt: e.lock.leaseExpiresAt.toISOString()
	});
	try {
		return {
			type: `failed`,
			result: await e.createEvent({
				eventType: `step_failed`,
				specVersion: 9,
				correlationId: e.stepId,
				eventData: {
					stepName: e.stepName,
					workflowName: e.workflowName,
					attempt: e.attempt,
					error: await lg$1(t, e.workflowRunId, e.encryptionKey, [], globalThis, (e.runSpecVersion ?? 0) >= 5)
				}
			})
		};
	} catch (e) {
		if (P.is(e)) return { type: `gone` };
		throw e;
	}
}
async function ug(e) {
	let t = function(e, t, n) {
		return `Step "${e}" failed with ${c.MAX_DELIVERIES_EXCEEDED}: its queue message was delivered ${t} times (more than ${n}) without the step starting`;
	}(e.stepName, e.deliveries, e.maxDeliveries), n = {
		workflowRunId: e.workflowRunId,
		stepName: e.stepName,
		stepId: e.stepId,
		deliveries: e.deliveries,
		maxDeliveries: e.maxDeliveries,
		errorCode: c.MAX_DELIVERIES_EXCEEDED
	};
	mm$1.error(`Step message exceeded max deliveries without starting`, n);
	try {
		return {
			type: `failed`,
			result: await e.createEvent({
				eventType: `step_failed`,
				specVersion: 9,
				correlationId: e.stepId,
				eventData: {
					stepName: e.stepName,
					workflowName: e.workflowName,
					attempt: e.attempt,
					error: await lg$1(new B(t), e.workflowRunId, e.encryptionKey, [], globalThis, (e.runSpecVersion ?? 0) >= 5)
				}
			})
		};
	} catch (e) {
		if (P.is(e)) return { type: `gone` };
		throw mm$1.error(`Failed to write step_failed for a step message past max deliveries; the queue redelivers it`, {
			...n,
			errorName: e instanceof Error ? e.name : `UnknownError`,
			errorMessage: e instanceof Error ? e.message : String(e)
		}), e;
	}
}
async function dg(e) {
	let { world: t$6, workflowRunId: n, workflowName: r, workflowStartedAt: a, stepId: o, stepName: s, attempt: c } = e, l$3 = !!process.env.VERCEL_URL, u = (e.runSpecVersion ?? 0) >= 5, g = e.createEvent, _ = {
		computeInstanceId: t1$1(),
		...e.requestId ? { requestId: e.requestId } : {},
		...e.stepCreatedAt !== void 0 && e.attempt === 1 && e.started === void 0 ? { stepCreatedAt: e.stepCreatedAt } : {}
	}, v = `step.execute ${r$2(s)}`;
	return em$1(v, {}, async (v) => {
		v?.setAttributes({
			...ac$1(s),
			..._n(r),
			...tr(n),
			...oc(o),
			...sc$1(c)
		});
		let X = `encryptionKey` in e ? async () => e.encryptionKey : oo$1(t$6, n), x = l(s);
		if (!x || typeof x != `function`) {
			let t = `Step "${s}" is not registered in the current deployment. This usually indicates a build or bundling issue that caused the step to not be included in the deployment.`;
			hm$1.error(`Step function not registered, failing step`, {
				workflowRunId: n,
				stepName: s,
				stepId: o
			});
			try {
				e.runReadyBarrier && await e.runReadyBarrier, e.startAfter && await e.startAfter;
				let a = await g({
					eventType: `step_failed`,
					specVersion: 9,
					correlationId: o,
					eventData: {
						stepName: s,
						workflowName: r,
						attempt: c,
						error: await lg$1(new B(t), n, await X(), [], globalThis, u)
					}
				}, e.terminalEventParams);
				return v?.setAttributes({
					...cc$1(`failed`),
					...il(!0)
				}), {
					type: `failed`,
					result: a
				};
			} catch (e) {
				if (P.is(e)) return { type: `gone` };
				throw e;
			}
		}
		let ee = x.maxRetries ?? 3;
		if (v?.setAttributes({ ...lc(ee) }), c > 1 && e.lostLock !== void 0) return await lg({
			createEvent: g,
			workflowRunId: n,
			workflowName: r,
			stepId: o,
			stepName: s,
			attempt: c,
			lock: e.lostLock,
			encryptionKey: e.encryptionKey ?? await X(),
			runSpecVersion: e.runSpecVersion
		});
		if (c > ee + 1) return await cg({
			createEvent: g,
			workflowRunId: n,
			workflowName: r,
			stepId: o,
			stepName: s,
			attempt: c,
			maxRetries: ee,
			...e.lastStartedAt ? { lastStartedAt: e.lastStartedAt } : {},
			encryptionKey: await X(),
			runSpecVersion: e.runSpecVersion
		});
		let S = e.started?.postSentAtMs, w = e.started?.completedAtMs, E, te = {
			eventType: `step_started`,
			specVersion: 9,
			correlationId: o,
			eventData: {
				stepName: s,
				attempt: c
			}
		}, ne = (e) => {
			if (rt.is(e)) {
				let t = Math.max(1, typeof e.retryAfter == `number` ? e.retryAfter : 1);
				return hm$1.info(`Throttled on step_started, deferring`, { retryAfterSeconds: t }), {
					type: `throttled`,
					timeoutSeconds: t
				};
			}
			if (R.is(e)) return {
				type: `throttled`,
				timeoutSeconds: Math.max(1, e.retryAfter ?? 1)
			};
			if (P.is(e)) return hm$1.info(`Workflow run "${n}" has already completed, skipping step "${o}": ${e.message}`), { type: `gone` };
		};
		if (e.startRefusal !== void 0) {
			let t = ne(e.startRefusal);
			if (t) return t;
		}
		let O = e.forceOptimisticStart === !0 && e.started === void 0 && !A$1() && ag(s);
		v?.setAttributes(hc(e.started ? `batch_preclaimed` : O ? `optimistic` : `awaited`));
		let k;
		if (e.started) E = e.started.startedAt;
		else if (O) k = Promise.all([e.runReadyBarrier, e.startAfter]).then(async ([, e]) => {
			e ? (S = e.postSentAtMs, w = e.completedAtMs) : (S = Date.now(), await g(te, _), w = Date.now());
		}).then(() => ({ ok: !0 }), (e) => ({
			ok: !1,
			err: e
		})), E = /* @__PURE__ */ new Date();
		else try {
			e.runReadyBarrier && await e.runReadyBarrier;
			let t = e.startAfter ? await e.startAfter : void 0;
			if (t) S = t.postSentAtMs, w = t.completedAtMs, E = t.startedAt;
			else {
				S = Date.now();
				let e = await g(te, _);
				w = Date.now(), E = e.event?.createdAt ?? /* @__PURE__ */ new Date();
			}
		} catch (e) {
			let t = ne(e);
			if (t) return t;
			throw e;
		}
		let ie = !1, ae = async () => {
			if (!k) return;
			let t = await k;
			if (t.ok) {
				let t = e.latencyTracking?.rsfsAnchorMs;
				I && I.rsfs === void 0 && t !== void 0 && S !== void 0 && (I.rsfs = Math.max(0, S - t), v?.setAttributes(fc(I.rsfs)));
				return;
			}
			let r = ep(t.err);
			v?.setAttributes(r ? { "workflow.step.start_committed": !1 } : { "workflow.step.start_outcome_unknown": !0 }), ie && og(r, {
				workflowRunId: n,
				stepId: o,
				stepName: s,
				attempt: c,
				message: t.err?.message
			});
			let i = ne(t.err);
			if (!i) throw t.err;
			return i;
		};
		v?.setAttributes({ ...cc$1(`running`) });
		let j, oe = [], se = { count: 0 }, M = [], N = [], P$1 = !0, I;
		e.beforeBody?.();
		try {
			let i = await X(), d = e.stateContext ?? _v(e.input), f = await em$1(`step.hydrate`, {}, async (t) => {
				let r = Date.now(), a = await sg$1(e.input, n, i, M, globalThis, {}, e.workflowDeploymentId, N, O ? e.runReadyBarrier : void 0, d);
				d = _v(a) ?? d;
				let o = Date.now() - r;
				return t?.setAttributes({
					...ey$1(d),
					...el(a.args.length),
					...of$1(o)
				}), a;
			});
			if (cy(f)) {
				let { message: e, hint: t } = h2(`step arguments`, void 0);
				throw new le(e, { hint: t });
			}
			let m = f.args, h = f.thisVal ?? null, g = y(l$3 ? `https://${process.env.VERCEL_URL}` : `http://localhost:${await p1() ?? 3e3}`), _, b = !1, C = Date.now();
			(I = hv({
				tracking: e.latencyTracking,
				stepCodeStartedAtMs: C,
				attempt: c,
				lazyStepStart: !1,
				optimisticStart: O,
				preclaimedStart: e.started !== void 0,
				stepStartPostSentAtMs: S
			})) && v?.setAttributes({
				...I.ttfs === void 0 ? {} : uc$1(I.ttfs),
				...I.stso === void 0 ? {} : dc$1(I.stso),
				...I.rsfs === void 0 ? {} : fc(I.rsfs),
				...I.finalSchedulingReplay === void 0 ? {} : pc$1(I.finalSchedulingReplay),
				...mc(I.optimizations ?? [])
			});
			let D = () => {
				let t = e.resumeTracking;
				if (!t || t.reported) return;
				let n = d1({
					tracking: t,
					attempt: c,
					stepClaimStartedAtMs: S,
					stepClaimCompletedAtMs: w,
					stepCodeStartedAtMs: Date.now()
				});
				n && (t.reported = !0, v?.setAttributes(n));
			}, te = `ok`, ne = performance.now();
			try {
				j = await em$1(`step.execute`, {}, async () => await lu.run({
					stepMetadata: {
						stepName: s,
						stepId: o,
						stepStartedAt: /* @__PURE__ */ new Date(+(e.firstStartedAt ?? E)),
						attempt: c,
						maxAttempts: ee + 1
					},
					workflowMetadata: {
						workflowName: r,
						workflowRunId: n,
						workflowStartedAt: /* @__PURE__ */ new Date(+a),
						url: g,
						features: { encryption: !!i }
					},
					workflowDeploymentId: e.workflowDeploymentId,
					rootRunId: e.rootRunId,
					ops: M,
					preCompletionOps: oe,
					ownRunWrites: se,
					streamStates: N,
					closureVars: f.closureVars,
					encryptionKey: i,
					runReadyBarrier: e.runReadyBarrier,
					runSpecVersion: e.runSpecVersion
				}, () => (D(), t$6.telemetry?.recordStepExecution?.(o), ie = !0, e.onBodyEntered?.(), x.apply(h, m))));
			} catch (e) {
				te = `error`, _ = e, b = !0;
			} finally {
				iy(N), am$1(performance.now() - ne, te);
			}
			let k = Date.now() - C;
			if (am$2(...m, h, f.closureVars), b) throw await ry(N).catch((e) => {
				hm$1.warn(`Failed to drain released streams after step error`, {
					workflowRunId: n,
					stepId: o,
					error: e instanceof Error ? e.message : String(e)
				});
			}), _;
			if (v?.setAttributes({ ...sf$1(k) }), j = await em$1(`step.dehydrate`, {}, async (t) => {
				let r = Date.now(), a = ty(d), o = await cg$1(j, n, i, M, globalThis, !1, !1, u, O ? e.runReadyBarrier : void 0, M, !0, d), s = Date.now() - r;
				return t?.setAttributes({
					...ny$1(d, a),
					...cf$1(s),
					...tl(typeof o)
				}), o;
			}), M.length > 0) {
				let e = ay(M, N, (e) => {
					hm$1.warn(`Step body handled a stream write failure; completing the step`, {
						workflowRunId: n,
						stepId: o,
						error: e instanceof Error ? e.message : String(e)
					});
				}), t = Promise.all(e);
				ue(t, (e) => {
					hm$1.warn(`Background flush of step stream ops failed`, {
						workflowRunId: n,
						stepId: o,
						error: e instanceof Error ? e.message : String(e)
					});
				}), P$1 = !1;
				let r = Promise.race([t.then(() => {
					P$1 = !0;
				}, (e) => {
					if (ny(e)) P$1 = !0;
					else throw e;
				}), new Promise((e) => setTimeout(e, 500))]);
				r.catch(() => {}), await ry(N), await r;
			}
			oe.length > 0 && await Promise.all(oe).catch(() => {}), (oe.length > 0 || se.count > 0) && e.onOwnRunWrite?.();
		} catch (t$5) {
			if (sc(t$5), nu.is(t$5)) throw t$5;
			oe.length > 0 && await Promise.all(oe).catch(() => {}), (oe.length > 0 || se.count > 0) && e.onOwnRunWrite?.();
			let a = _s(t$5), l = await cc(a), p = l.stack || fs(a) || ``, m = `unwrapped` in l ? _s(l.unwrapped) : a, h = {
				...rc(m),
				stack: p
			}, _ = async (e, t) => {
				let r = await X();
				return ac(e, t, (e) => lg$1(e, n, r, [], globalThis, u), (e) => mm$1.warn(`Step error could not be serialized, recording it as plain errors`, {
					workflowRunId: n,
					stepName: s,
					message: ds(e)
				}));
			};
			m instanceof Error && v?.recordException?.(m);
			let x = B.is(m);
			if (v?.setAttributes({
				...nl(us(m)),
				...rl(l.message),
				...tf$2(us(m)),
				...ip$1(x ? `fatal` : V.is(m) ? `retryable` : `transient`),
				...rp$1(!x)
			}), P.is(t$5)) return mm$1.warn(`Workflow run gone, skipping step`, {
				workflowRunId: n,
				stepId: o,
				during: `body`,
				message: t$5.message,
				status: t$5.status
			}), { type: `gone` };
			let S = await ae();
			if (S) return S;
			let w = async (t, n, i) => {
				try {
					let a = await g({
						eventType: `step_failed`,
						specVersion: 9,
						correlationId: o,
						eventData: {
							stepName: s,
							workflowName: r,
							attempt: c,
							error: await _(t, n),
							...I
						}
					}, {
						...e.terminalEventParams,
						afterStepBody: !0
					});
					return v?.setAttributes({
						...cc$1(`failed`),
						...i
					}), {
						type: `failed`,
						result: a
					};
				} catch (e) {
					if (P.is(e)) return { type: `gone` };
					throw e;
				}
			};
			if (x) return mm$1.error(`Encountered FatalError while executing step, bubbling up to parent workflow`, {
				workflowRunId: n,
				stepName: s,
				errorStack: p
			}), types.isNativeError(m) && p && f1(m, p), w(m, h, il(!0));
			v?.setAttributes({
				...sc$1(c),
				...lc(ee)
			});
			let T = (e) => {
				let t = new B(e);
				return t.cause = m, p && (t.stack = p), w(t, {
					name: t.name,
					message: e,
					stack: p
				}, al(!0));
			};
			if (c >= ee + 1) return mm$1.error(`Max retries reached, bubbling error to parent workflow`, {
				workflowRunId: n,
				stepName: s,
				attempt: c,
				retryCount: c - 1,
				errorStack: p
			}), T(`Step "${s}" failed after ${ee} ${t(`retry`, `retries`, ee)}: ${l.message}`);
			let E = V.is(m) ? new Date(m.retryAfter) : new Date(Date.now() + 1e3), te;
			if (e.retryOutlivesMessage?.(E.getTime())) return mm$1.error(`Step retry would outlive its queue message, failing the step`, {
				workflowRunId: n,
				stepName: s,
				attempt: c,
				retryAt: E.toISOString()
			}), T(`Step "${s}" could not be retried: its next attempt at ${E.toISOString()} is past the retention of its queue message: ${l.message}`);
			V.is(m) ? mm$1.info(`Encountered RetryableError, step will be retried`, {
				workflowRunId: n,
				stepName: s,
				attempt: c,
				message: m.message
			}) : mm$1.info(`Encountered Error, step will be retried`, {
				workflowRunId: n,
				stepName: s,
				attempt: c,
				errorStack: p
			}), types.isNativeError(m) && p && f1(m, p);
			try {
				te = await g({
					eventType: `step_retrying`,
					specVersion: 9,
					correlationId: o,
					eventData: {
						stepName: s,
						attempt: c,
						error: await _(m, h),
						retryAfter: E
					}
				});
			} catch (e) {
				if (P.is(e)) return { type: `gone` };
				throw e;
			}
			let ne = Math.max(1, Math.ceil((E.getTime() - Date.now()) / 1e3));
			return v?.setAttributes({
				...ol(ne),
				...sl(!0)
			}), {
				type: `retry`,
				timeoutSeconds: ne,
				retryAt: E,
				result: te
			};
		}
		let le$1 = await ae(), de;
		if (le$1) return le$1;
		try {
			de = await g({
				eventType: `step_completed`,
				specVersion: 9,
				correlationId: o,
				eventData: {
					stepName: s,
					workflowName: r,
					result: j,
					...I
				}
			}, e.terminalEventParams);
		} catch (e) {
			if (P.is(e)) return mm$1.warn(`Workflow run gone, skipping step`, {
				workflowRunId: n,
				stepId: o,
				during: `outcome`,
				message: e.message,
				status: e.status
			}), { type: `gone` };
			throw e;
		}
		return v?.setAttributes({
			...cc$1(`completed`),
			...tl(typeof j)
		}), M.length > 0 && mm$1.debug(`Step has pending ops`, {
			workflowRunId: n,
			stepName: s,
			opsCount: M.length
		}), {
			type: `completed`,
			hasPendingOps: !P$1,
			result: de
		};
	});
}
function fg(e) {
	return e > 0 ? 604800 : 86400;
}
function pg(e) {
	let { messageCreatedAt: t, retentionSeconds: n, retryAtMs: r } = e;
	return t ? r > t.getTime() + (n - 1800) * 1e3 : !1;
}
function mg(e, t, n, r = `warn`) {
	return uy(e, t, n, () => ({
		type: `throttled`,
		timeoutSeconds: 1
	}), r);
}
async function hg(e) {
	let { world: t, runId: n, workflowName: r, payload: i, meta: a, span: o } = e, { stepId: s, stepName: c } = i, l$4 = await t_(e);
	if (l$4 === `terminal`) return;
	let u = {
		...e,
		specVersion: l$4.specVersion
	};
	if (o?.setAttributes(pu(i.runContext ? `run_context` : `runs_get`)), !await e.guardDeployment({
		runId: n,
		deploymentId: l$4.deploymentId,
		specVersion: l$4.specVersion
	})) return;
	let d = l(c)?.maxRetries ?? 3, { log: f, decision: p, pastCap: m, logRead: h } = await gg(e, d);
	if (m) return _g({
		ctx: e,
		wakeCtx: u,
		attempt: m.attempt,
		deliveries: m.deliveries,
		maxDeliveries: m.maxDeliveries,
		runSpecVersion: l$4.specVersion
	});
	o?.setAttributes({
		...oc(s),
		...ac$1(c),
		...mu(p.action),
		...gu(h),
		...`reason` in p ? hu(p.reason) : {},
		...p.action === `redeliver` ? _u(p.timeoutSeconds) : {}
	}), hm$1.debug(`Step delivery decision`, {
		workflowRunId: n,
		stepId: s,
		deliveryCount: a.deliveryCount,
		decision: p.action,
		...`reason` in p ? { reason: p.reason } : {}
	});
	let g = (r, i) => t.events.create(n, r, {
		...i,
		inBand: !1,
		...e.requestId ? { requestId: e.requestId } : {}
	}), _ = oo$1(t, n);
	switch (p.action) {
		case `ack`:
			p.reason === `step-terminal` && await e_(u);
			return;
		case `redeliver`: return { timeoutSeconds: p.timeoutSeconds };
		case `fail`:
			if (p.reason === `lock-lost`) {
				(await lg({
					createEvent: g,
					workflowRunId: n,
					workflowName: r,
					stepId: s,
					stepName: c,
					attempt: p.attempt,
					lock: p.lock,
					encryptionKey: await _(),
					runSpecVersion: l$4.specVersion
				})).type !== `gone` && await e_(u);
				return;
			}
			(await cg({
				createEvent: g,
				workflowRunId: n,
				workflowName: r,
				stepId: s,
				stepName: c,
				attempt: p.attempt,
				maxRetries: d,
				...p.lastStartedAt ? { lastStartedAt: p.lastStartedAt } : {},
				encryptionKey: await _(),
				runSpecVersion: l$4.specVersion
			})).type !== `gone` && await e_(u);
			return;
	}
	let v = await n_(e, f), X = function(e, t) {
		if (e.payload.stepCreatedAt !== void 0) return e.payload.stepCreatedAt;
		let n = t?.find((t) => t.correlationId === e.payload.stepId && t.eventType === `step_created`), r = n ? new Date(n.createdAt).getTime() : void 0;
		return r !== void 0 && Number.isFinite(r) ? r : void 0;
	}(e, f), b = fg(d), x = await mg(n, s, () => dg({
		world: t,
		createEvent: g,
		workflowRunId: n,
		workflowDeploymentId: l$4.deploymentId,
		workflowName: r,
		workflowStartedAt: l$4.startedAt ?? Date.now(),
		rootRunId: l$4.rootRunId ?? n,
		requestId: e.requestId,
		stepId: s,
		stepName: c,
		runSpecVersion: l$4.specVersion,
		attempt: p.attempt,
		...p.firstStartedAt ? { firstStartedAt: p.firstStartedAt } : {},
		input: v,
		...X === void 0 ? {} : { stepCreatedAt: X },
		forceOptimisticStart: f === void 0 && j$1(),
		retryOutlivesMessage: (e) => pg({
			messageCreatedAt: a.createdAt,
			retentionSeconds: b,
			retryAtMs: e
		}),
		...e.resumeTracking ? { resumeTracking: e.resumeTracking } : {}
	}));
	switch (x.type) {
		case `gone`: return;
		case `throttled`: return { timeoutSeconds: x.timeoutSeconds };
		case `retry`: return await e_(u), { timeoutSeconds: x.timeoutSeconds };
		case `completed`:
		case `failed`: await e_(u);
	}
}
async function gg(e, t) {
	var n;
	let { runId: r, payload: i, meta: a } = e, { stepId: o, stepName: s } = i, c = y$1(), l = a.attempt, u = l !== void 0 && l > c;
	if (u && function(e) {
		let t = e.attempt - e.maxDeliveries;
		t & t - 1 || hm$1.warn(`Step message delivered past max deliveries`, {
			workflowRunId: e.runId,
			stepId: e.stepId,
			stepName: e.stepName,
			attempt: e.attempt,
			maxDeliveries: e.maxDeliveries
		});
	}({
		runId: r,
		stepId: o,
		stepName: s,
		attempt: l,
		maxDeliveries: c
	}), !u && !((n = {
		deliveryCount: a.deliveryCount,
		stepAttempt: i.stepAttempt,
		stepResent: i.stepResent
	}).deliveryCount !== 1 || (n.stepAttempt ?? 1) > 1 || n.stepResent === !0)) return {
		log: void 0,
		decision: function(e) {
			return {
				action: `run`,
				attempt: e ?? 1
			};
		}(i.stepAttempt),
		logRead: `none`
	};
	let d = (await Z(r, void 0, { specVersion: 9 })).events, f = Date.now(), p = function(e) {
		let { events: t, stepId: n, maxRetries: r, nowMs: i } = e, a = 0, o, s, c, l;
		for (let e of t) {
			if (tr$1(e.eventType)) return {
				action: `ack`,
				reason: `run-terminal`
			};
			if (e.correlationId === n) switch (e.eventType) {
				case `step_completed`:
				case `step_failed`: return {
					action: `ack`,
					reason: `step-terminal`
				};
				case `step_started`:
					a++, o ??= new Date(e.createdAt), s = new Date(e.createdAt), c = e;
					break;
				case `step_retrying`: c = l = e;
			}
		}
		if (c !== void 0 && c === l) {
			let e = l.eventType === `step_retrying` ? l.eventData.retryAfter : void 0, t = e ? new Date(e).getTime() : void 0;
			if (t !== void 0 && t > i) return {
				action: `redeliver`,
				timeoutSeconds: Math.max(1, Math.ceil((t - i) / 1e3)),
				reason: `retry-after`
			};
		}
		let u = a + 1, d = rg({
			events: t,
			stepId: n,
			nowMs: i
		});
		return d === void 0 ? u > r + 1 ? s ? {
			action: `fail`,
			attempt: u,
			reason: `max-retries`,
			lastStartedAt: s
		} : {
			action: `fail`,
			attempt: u,
			reason: `max-retries`
		} : o ? {
			action: `run`,
			attempt: u,
			firstStartedAt: o
		} : {
			action: `run`,
			attempt: u
		} : {
			action: `fail`,
			attempt: u,
			reason: `lock-lost`,
			lock: d
		};
	}({
		events: d,
		stepId: o,
		maxRetries: t,
		nowMs: f
	});
	return u && p.action === `run` && function(e) {
		let { events: t, stepId: n, nowMs: r } = e, i = r - (e.windowMs ?? ig), a, o = (e) => {
			Number.isFinite(e) && (a === void 0 || e > a) && (a = e);
		};
		for (let e of t) if (e.correlationId === n) switch (e.eventType) {
			case `step_created`:
			case `step_started`:
				o(new Date(e.createdAt).getTime());
				break;
			case `step_retrying`: {
				o(new Date(e.createdAt).getTime());
				let t = e.eventData.retryAfter;
				t && o(new Date(t).getTime());
			}
		}
		return a === void 0 || a < i;
	}({
		events: d,
		stepId: o,
		nowMs: f
	}) ? {
		log: d,
		decision: p,
		pastCap: {
			attempt: p.attempt,
			deliveries: l,
			maxDeliveries: c
		},
		logRead: `full_log`
	} : {
		log: d,
		decision: p,
		logRead: `full_log`
	};
}
async function _g(e) {
	let { ctx: t, wakeCtx: n } = e, { world: r, runId: i, span: a } = t, { stepId: o, stepName: s } = t.payload;
	a?.setAttributes({
		...oc(o),
		...ac$1(s),
		...mu(`fail`),
		...hu(`max-deliveries`)
	}), (await ug({
		createEvent: (e, n) => r.events.create(i, e, {
			...n,
			inBand: !1,
			...t.requestId ? { requestId: t.requestId } : {}
		}),
		workflowRunId: i,
		workflowName: t.workflowName,
		stepId: o,
		stepName: s,
		attempt: e.attempt,
		deliveries: e.deliveries,
		maxDeliveries: e.maxDeliveries,
		encryptionKey: await oo$1(r, i)(),
		runSpecVersion: e.runSpecVersion
	})).type !== `gone` && await e_(n);
}
async function e_(e) {
	await eo(e.world, sr(e.workflowName, e.namespace), {
		runId: e.runId,
		traceCarrier: await e.nextTraceCarrier(),
		requestedAt: /* @__PURE__ */ new Date()
	}, { specVersion: e.specVersion });
}
async function t_(e) {
	if (e.payload.runContext) return e.payload.runContext;
	let t = e.prefetchedRun ?? await e.world.runs.get(e.runId, { resolveData: `none` });
	return t.status === `running` ? {
		deploymentId: t.deploymentId,
		specVersion: t.specVersion ?? 1,
		...t.startedAt ? { startedAt: +t.startedAt } : {},
		rootRunId: oa(t.attributes, e.runId)
	} : (hm$1.debug(`Run already finished, skipping background step`, {
		workflowRunId: e.runId,
		status: t.status
	}), `terminal`);
}
async function n_(e, t) {
	if (e.payload.stepInput) return e.payload.stepInput.input;
	let n = e.payload.stepCreatedEventId;
	if (n === void 0 && (n = (t ?? (await Z(e.runId, void 0, { specVersion: 9 })).events).find((t) => t.correlationId === e.payload.stepId && r0(t) !== void 0)?.eventId), n === void 0) throw Error(`Step "${e.payload.stepId}" of run "${e.runId}" has no creation event`);
	let r = await e.world.events.get(e.runId, n, {
		resolveData: `all`,
		specVersion: 9
	}), i = r.eventType === `step_created` || r.eventType === `step_started` && r0(r) !== void 0 ? r.eventData?.input : void 0;
	if (i === void 0) throw Error(`Event "${n}" of run "${e.runId}" is not the creation of "${e.payload.stepId}"`);
	return i;
}
async function r_(e) {
	if (e.length === 0) return;
	let t = (await Promise.allSettled(e)).find((e) => e.status === `rejected`);
	if (t) throw t.reason;
}
async function i_(e, t) {
	if (e.length === 0) return;
	let n = [], r = 0;
	if (await Promise.all(Array.from({ length: Math.max(1, Math.min(t, e.length)) }, async () => {
		for (; r < e.length;) {
			let t = r++;
			try {
				await e[t]();
			} catch (e) {
				n.push({
					index: t,
					reason: e
				});
			}
		}
	})), n.length > 0) throw n.reduce((e, t) => t.index < e.index ? t : e).reason;
}
function a_(e) {
	let { run: t, step: n, traceCarrier: r, delaySeconds: i, hookResumeTiming: a } = e, o = (t.specVersion ?? 0) >= 3 && n.input instanceof Uint8Array && n.input.byteLength <= 131072;
	return {
		message: {
			runId: t.runId,
			stepId: n.correlationId,
			stepName: n.stepName,
			traceCarrier: r,
			requestedAt: /* @__PURE__ */ new Date(),
			runContext: sa(t),
			...n.stepCreatedEventId ? { stepCreatedEventId: n.stepCreatedEventId } : {},
			...u0(n),
			...o ? { stepInput: { input: n.input } } : {},
			...n.stepAttempt !== void 0 && n.stepAttempt > 1 ? { stepAttempt: n.stepAttempt } : {},
			...n.resent ? { stepResent: !0 } : {},
			...a ? { hookResumeTiming: a } : {}
		},
		opts: {
			idempotencyKey: ca(n.correlationId, n.stepName),
			retentionSeconds: fg(l(n.stepName)?.maxRetries ?? 3),
			...i !== void 0 && i > 0 ? { delaySeconds: i } : {}
		}
	};
}
async function o_(e, t, n, r, i) {
	if (n.length === 0) return;
	let a = n.map(r), o = [];
	for (let r = 0; r < n.length; r += 16) {
		let s = r + 16;
		o.push(no(e, t, a.slice(r, s)).then(() => i?.(n.slice(r, s))));
	}
	await r_(o);
}
async function s_({ suspension: e, world: t, run: n, span: r, requestId: a, creatorMessageId: o, eventLog: s, replayRecoveryReporter: c, forceClaimVictimWakes: l, writeEvent: u, terminalDrain: d }) {
	let p = n.runId, m = R$1(t, p, s?.events, { alreadyWoken: l }), h = c ?? t$1.inert(), g = (e, n) => h.withEventCreate(n, (n) => u ? u(e, n) : t.events.create(p, e, n)), _ = async (e, t) => {
		if (!s) return g(e, t);
		let n = s, r = await g(e, {
			...t,
			...na(n.events)
		});
		if (typeof t?.sinceCursor == `string`) return n.cursor === t.sinceCursor && r.events !== void 0 && r.hasMore !== !0 && (Q$1(n.events, r.events), n.cursor = r.cursor ?? n.cursor), r;
		let i = di(n.events, r);
		return i.truncated ? hm$1.debug(`Dropped a truncated skipped-slot report`, {
			workflowRunId: p,
			eventType: e.eventType,
			eventId: r.event?.eventId,
			offered: i.offered
		}) : i.added > 0 && hm$1.debug(`Suspension write skipped occupied slots`, {
			workflowRunId: p,
			eventType: e.eventType,
			eventId: r.event?.eventId,
			reported: i.added
		}), r;
	}, v = e.items.filter((e) => e.type === `step`), X = e.items.filter((e) => e.type === `hook` && !(d && e.isSystem && !e.hasCreatedEvent && !e.abortRequested)), b = e.items.filter((e) => e.type === `wait`), x = e.items.filter((e) => e.type === `attribute`), ee = d ? [] : e.items.filter((e) => e.type === `rate` && !e.hasCreatedEvent), S = [], C = d ? [] : e.items.filter((e) => e.type === `lock` && !e.hasCreatedEvent), w = d ? [] : e.items.filter((e) => e.type === `lock_release`), T = [], E = X.filter((e) => !e.hasCreatedEvent), D = await lu$1({
		suspension: e,
		world: t,
		run: n,
		runId: p,
		requestId: a,
		allHookItems: X,
		hooksNeedingCreation: E,
		eventLog: s,
		forceClaimVictimWakes: l,
		createGuarded: _,
		eventSpecVersion: 9,
		terminalDrain: d
	}), { dehydrateInput: te, blockers: ne, hookConflictCorrelationIds: O, awaitedHookCorrelationIds: k, hookOp: re } = D, ie = 0, A = new Set(v.filter((e) => !e.hasCreatedEvent).map((e) => e.correlationId)), j$2 = [];
	re && j$2.push(re);
	for (let e of v) A.has(e.correlationId) && j$2.push((async () => {
		let t;
		try {
			t = await te({
				args: e.args,
				closureVars: e.closureVars,
				thisVal: e.thisVal
			}, {
				source: `step_input`,
				correlationId: e.correlationId
			});
		} catch (e) {
			throw e;
		}
		try {
			await _({
				eventType: `step_created`,
				specVersion: 9,
				correlationId: e.correlationId,
				eventData: {
					stepName: e.stepName,
					workflowName: n.workflowName,
					input: t,
					inline: !1
				}
			}, { requestId: a });
		} catch (t) {
			if (j.is(t) || P.is(t)) hm$1.info(`Step not recorded by the drain, continuing`, {
				workflowRunId: p,
				correlationId: e.correlationId,
				message: t.message
			});
			else throw t;
		}
	})());
	for (let e of b) e.hasCreatedEvent || j$2.push((async () => {
		try {
			await _({
				eventType: `wait_created`,
				specVersion: 9,
				correlationId: e.correlationId,
				eventData: { resumeAt: e.resumeAt }
			}, { requestId: a });
		} catch (t) {
			if (j.is(t) || P.is(t)) hm$1.info(`Wait not recorded by the drain, continuing`, {
				workflowRunId: p,
				correlationId: e.correlationId,
				message: t.message
			});
			else throw t;
		}
	})());
	for (let e of x) j$2.push((async () => {
		try {
			await _({
				eventType: `attr_set`,
				specVersion: 9,
				correlationId: e.correlationId,
				eventData: {
					changes: e.changes,
					writer: { type: `workflow` },
					...e.allowReservedAttributes ? { allowReservedAttributes: !0 } : {}
				}
			}, { requestId: a });
		} catch (t) {
			if (j.is(t)) hm$1.info(`Workflow attribute event already exists, continuing`, {
				workflowRunId: p,
				correlationId: e.correlationId,
				message: t.message
			});
			else if (fy(t)) {
				let e = new B(`setAttributes failed World validation: ${t instanceof Error ? t.message : String(t)}`);
				throw e.cause = t, e;
			} else throw t;
		}
	})());
	for (let e of ee) j$2.push((async () => {
		try {
			let t = (await _({
				eventType: `rate_created`,
				specVersion: 10,
				correlationId: e.correlationId,
				eventData: {
					key: e.key,
					limit: e.limit,
					periodMs: e.periodMs,
					...e.burst !== void 0 && { burst: e.burst },
					expiresAt: e.expiresAt,
					...e.allowReservedKey === !0 && { allowReservedKey: !0 },
					...o !== void 0 && { creatorMessageId: o }
				}
			}, { requestId: a })).event?.eventType;
			(t === `rate_acquired` || t === `rate_failed`) && S.push(e.correlationId);
		} catch (t) {
			if (j.is(t)) hm$1.info(`Rate limit call already recorded, continuing`, {
				workflowRunId: p,
				correlationId: e.correlationId,
				message: t.message
			});
			else if (fy(t)) {
				let e = t instanceof Error ? t.message : String(t), r = new B(/spec[ -]?(version )?10/i.test(e) ? `${sn(n.specVersion)} (The World refused it: ${e})` : `experimental_rateLimit() failed World validation: ${e}`);
				throw r.cause = t, r;
			} else throw t;
		}
	})());
	let oe = (e, t) => {
		let r = e instanceof Error ? e.message : String(e), a = new B(/spec[ -]?(version )?11/i.test(r) ? `${on(n.specVersion)} (The World refused it: ${r})` : `experimental_lock() ${t} was refused by the World: ${r}`);
		throw a.cause = e, a;
	};
	for (let e of C) j$2.push((async () => {
		try {
			let n = (await _({
				eventType: `lock_created`,
				specVersion: 11,
				correlationId: e.correlationId,
				eventData: {
					key: e.key,
					concurrency: e.concurrency,
					leaseTtlMs: e.leaseTtlMs,
					...e.allowReservedKey === !0 && { allowReservedKey: !0 },
					...o !== void 0 && { creatorMessageId: o },
					...n1$1(t) && { lockTicks: !0 }
				}
			}, { requestId: a })).event?.eventType;
			(n === `lock_acquired` || n === `lock_failed`) && T.push(e.correlationId);
		} catch (t) {
			if (j.is(t)) hm$1.info(`Lock call already recorded, continuing`, {
				workflowRunId: p,
				correlationId: e.correlationId,
				message: t.message
			});
			else if (fy(t) || uc(t)) oe(t, `call`);
			else throw t;
		}
	})());
	for (let e of w) j$2.push((async () => {
		try {
			await _({
				eventType: `lock_released`,
				specVersion: 11,
				correlationId: e.correlationId,
				eventData: {
					fencingToken: e.fencingToken,
					...e.acquiredSlot !== void 0 && { acquiredSlot: e.acquiredSlot }
				}
			}, { requestId: a }), T.push(`${e.correlationId}#released`);
		} catch (n) {
			if (j.is(n)) hm$1.info(`Lock release already recorded, continuing`, {
				workflowRunId: p,
				correlationId: e.correlationId,
				message: n.message
			});
			else if (await dc(t, p, n)) hm$1.info("experimental_lock() release came after the run ended, so its lock was already released", {
				workflowRunId: p,
				correlationId: e.correlationId,
				message: n instanceof Error ? n.message : String(n)
			});
			else if (fy(n) || uc(n)) oe(n, `release`);
			else throw n;
		}
	})());
	let se = Promise.allSettled(j$2.filter((e) => e !== re)).then(() => Date.now());
	try {
		await cu(j$2);
	} finally {
		await m;
	}
	let M = D.hookGroupsWindow();
	if (M?.endMs !== void 0) {
		let e = Math.max(M.startMs, await se);
		ie += Math.max(0, M.endMs - e);
	}
	return r?.setAttributes({
		...nr(`workflow_suspended`),
		...os(v.length),
		...ss(E.length),
		...cs(b.length)
	}), {
		hookConflictCorrelationIds: O,
		awaitedHookCorrelationIds: k,
		resolvedRateCorrelationIds: S,
		resolvedLockCorrelationIds: T,
		hookCreationMs: ie,
		serializationBlockerCount: ne.count,
		serializationBlockers: ne.sample
	};
}
function c_(e, t) {
	return async (n, r) => {
		await s_({
			suspension: n,
			world: e,
			run: r,
			writeEvent: t,
			terminalDrain: !0
		});
	};
}
function l_(e) {
	let { kind: t, remainingMs: n, windowMs: r } = e;
	return t === `rate` && r > 0 && n > r ? Math.max(1, Math.ceil((n - r) / 1e3)) : Math.max(0, Math.ceil(n / 1e3));
}
function u_(e) {
	let { correlationId: t, resumeAtMs: n, seconds: r, nowMs: i, attempt: a = 0, afterHopAtMs: o } = e, s = gv(), c = function(e) {
		let { resumeAtMs: t, nowMs: n, afterHopAtMs: r } = e, i = gv() * 1e3, a = t - n, o = a <= i ? t : t - (Math.ceil(a / i) - 1) * i;
		return r !== void 0 && (o = Math.max(o, Math.min(t, r + i))), o;
	}({
		resumeAtMs: n,
		nowMs: i,
		afterHopAtMs: o
	}), l = c < n;
	return {
		delaySeconds: Math.min(s, l ? Math.max(1, Math.ceil((c - i) / 1e3)) : r),
		hopAtMs: c,
		idempotencyKey: function(e) {
			let { correlationId: t, resumeAtMs: n, hopAtMs: r, attempt: i = 0 } = e;
			return `wait:${t}:${n}:${r}${i > 0 ? `:a${i}` : ``}`;
		}({
			correlationId: t,
			resumeAtMs: n,
			hopAtMs: c,
			attempt: a
		}),
		waitContinuation: {
			correlationId: t,
			attempt: a,
			...l ? {
				resumeAtMs: n,
				hopAtMs: c
			} : {}
		}
	};
}
function d_(e) {
	let { correlationId: t, resumeAtMs: n, nowMs: r } = e;
	return `wait:${t}:${n}:s${Math.floor(r / 1e3)}`;
}
const f_ = e(`@workflow/core//sentNearDueTimerKeys`, 1, () => ({ keys: /* @__PURE__ */ new Set() }));
async function p_(e, t) {
	let { keys: n } = f_;
	if (n.has(e)) return !1;
	n.add(e);
	try {
		await t();
	} catch (t) {
		throw n.delete(e), t;
	}
	for (; n.size > 1e4;) {
		let e = n.values().next().value;
		if (e === void 0) break;
		n.delete(e);
	}
	return !0;
}
function m_(e) {
	let { anchorMs: t, retryAtMs: n, nowMs: r } = e, i = r + 2e3, a = n - r;
	if (!Number.isFinite(t) || !Number.isFinite(n) || a < 6e4) return n;
	let o = Math.min(6, Math.floor(Math.log2(a / 6e4)));
	for (; o >= 0; o--) {
		let e = 6e4 * 2 ** o, r = t + Math.floor((n - t) / e) * e;
		if (r > i) return r;
	}
	return n;
}
function h_(e) {
	let t = e.claimed ?? /* @__PURE__ */ new Set(), n = async (n, r = {}) => {
		var i;
		if (t.add(n.correlationId), !Number.isFinite(n.resumeAtMs)) return;
		let a = n.correlationId.startsWith(`lock_`), o = Date.now(), s = !a && e.waitContinuation?.correlationId === n.correlationId ? e.waitContinuation.attempt + 1 : 0, c = u_({
			correlationId: n.correlationId,
			resumeAtMs: n.resumeAtMs,
			seconds: e.secondsFor(n, o),
			nowMs: o,
			attempt: s
		}), l = !a && (r.nearDue === !0 || (i = {
			mayHoldCoalescedTimer: e.mayHoldCoalescedTimer,
			intermediate: c.waitContinuation.resumeAtMs !== void 0,
			attempt: s
		}).mayHoldCoalescedTimer && !i.intermediate && i.attempt === 0);
		try {
			if (l) {
				let t = d_({
					correlationId: n.correlationId,
					resumeAtMs: n.resumeAtMs,
					nowMs: o
				});
				await p_(t, () => e.queue(c.waitContinuation, c.delaySeconds, t));
			} else await e.queue(c.waitContinuation, c.delaySeconds, c.idempotencyKey);
		} catch (e) {
			throw t.delete(n.correlationId), e;
		}
		e.onSent?.(n, {
			delaySeconds: c.delaySeconds,
			nearDue: l
		});
	};
	return {
		send: n,
		async sendAll(e, r) {
			let i = /* @__PURE__ */ new Map();
			for (let n of e) {
				let e = n.correlationId;
				!t.has(e) && !i.has(e) && i.set(e, n);
			}
			for (let e of i.keys()) t.add(e);
			await i_([...i.values()].map((e) => () => n(e, r)), 16);
		},
		claimed: (e) => t.has(e),
		release: (e) => {
			t.delete(e);
		}
	};
}
function g_(e) {
	return e.catch(() => {}), e;
}
function __(e, t) {
	return {
		eventId: ef$1(1),
		runId: e,
		eventType: `run_created`,
		specVersion: t.specVersion ?? 9,
		createdAt: new Date(dn(e) ?? Date.now()),
		eventData: {
			deploymentId: t.deploymentId,
			workflowName: t.workflowName,
			input: t.input,
			...t.executionContext ? { executionContext: t.executionContext } : {},
			...t.attributes ? { attributes: t.attributes } : {}
		}
	};
}
function e1(e) {
	return e ? {
		startedAt: new Date(e.event.createdAt),
		postSentAtMs: e.postSentAtMs,
		completedAtMs: e.completedAtMs
	} : void 0;
}
function t1(e) {
	return e.reduce((e, t) => dt(t) ? e : e + 1, 0);
}
async function n1(e) {
	if (e.length === 0) return;
	let t = await Promise.allSettled(e);
	for (let e of t) if (e.status === `rejected`) throw e.reason;
}
async function r1(e, t) {
	var n;
	let { workflowCode: r$3, namespace: o, metadata: s, world: d$1, span: p, runLogger: m, workflowName: b$1, requestId: C, nextTraceCarrier: T$1, replayBudget: D, prefetchedRun: O, runSpecVersion: k, quickjsBaseline: re, loadAsset: ae$1 } = e, { resumeTracking: A$3 } = e, { runId: N$2, stepId: P$2, stepName: F$2, deploymentMismatchRetryCount: ce, runInput: I$2, hookInput: L, stepInput: ue, stepAttempt: fe, stepResent: he, stepCreatedEventId: ge, stepCreatedAt: et, runContext: nt, hookResumeTiming: rt, wakeEventId: it, waitContinuation: R$2, completeWaits: at, recovery: ot } = e.message, st = new Set(at ?? []), ct = /* @__PURE__ */ new Map(), lt$1 = /* @__PURE__ */ new Set(), ut = (e) => {
		if (lt$1.has(e.correlationId)) return !0;
		let t = ct.get(e.correlationId);
		return t === void 0 || t <= Date.now();
	}, ft = (e) => e.kind === `lock` ? lt$1.has(e.correlationId) ? Date.now() : ct.get(e.correlationId) ?? e.resumeAtMs : e.resumeAtMs, pt = /* @__PURE__ */ new Set(), gt = s.messageId, en = s.deliveryCount === void 0 ? void 0 : Math.min(s.deliveryCount, s.attempt), tn = s.deliveryCount !== 1, nn = ot === !0 && !P$2, rn = (n = {
		deliveryCount: s.deliveryCount,
		recovery: nn
	}).recovery === !0 || n.deliveryCount !== 1, ln = s.deliveryCount, dn$2 = function(e) {
		let t = () => ({
			sent: /* @__PURE__ */ new Set(),
			tooOld: /* @__PURE__ */ new Set(),
			swept: !1
		});
		if (e.invocationStartedAt === void 0) return t();
		let n = `${e.runId}|${e.messageId}|${e.invocationStartedAt}`, r = gd.get(n);
		if (!r && (r = t(), gd.set(n, r), gd.size > 1e3)) {
			let e = gd.keys().next().value;
			e !== void 0 && gd.delete(e);
		}
		return r;
	}({
		runId: N$2,
		messageId: gt,
		invocationStartedAt: s.invocationStartedAt
	}), z$2 = {
		sent: 0,
		tooOld: 0
	}, pn = () => p?.setAttributes({
		...es(z$2.sent),
		...ts(z$2.tooOld),
		...nn ? ns$1(!0) : {}
	}), mn = (e) => {
		if (!rn) return /* @__PURE__ */ new Set();
		let t = function(e) {
			let { events: t, deliveryCount: n, nowMs: r, exclude: i } = e, a = e.recovery === !0, o = {
				resend: [],
				tooOld: []
			};
			if (!a && n === 1) return o;
			let s = /* @__PURE__ */ new Map();
			for (let e of t) {
				let t = e.correlationId;
				if (t) {
					if (!s.has(t)) {
						let n = r0(e);
						n && s.set(t, {
							inline: n.inline,
							createdAtMs: _d(e),
							started: !1,
							terminal: !1,
							retried: !1,
							lastIsRetrying: !1
						});
					}
					switch (e.eventType) {
						case `step_started`: {
							let e = s.get(t);
							e && (e.started = !0, e.lastIsRetrying = !1, e.retryCreator = void 0);
							break;
						}
						case `step_retrying`: {
							let n = s.get(t);
							n && (n.retried = !0, n.lastIsRetrying = !0, n.retryCreator = tf(e), n.retriedAtMs = _d(e));
							break;
						}
						case `step_completed`:
						case `step_failed`: {
							let e = s.get(t);
							e && (e.terminal = !0);
						}
					}
				}
			}
			for (let [e, t] of s) {
				if (t.terminal || i?.has(e)) continue;
				if (a) {
					(!t.inline || t.retried) && o.resend.push(e);
					continue;
				}
				let n;
				t.inline ? t.lastIsRetrying && t.retryCreator !== void 0 && (n = t.retriedAtMs) : t.started || (n = t.createdAtMs), n !== void 0 && (r - n < hd ? o.resend.push(e) : o.tooOld.push(e));
			}
			return o;
		}({
			events: e,
			deliveryCount: ln,
			nowMs: Date.now(),
			recovery: nn,
			exclude: { has: (e) => dn$2.sent.has(e) || dn$2.tooOld.has(e) }
		});
		for (let e of t.tooOld) dn$2.tooOld.add(e);
		return z$2.tooOld += t.tooOld.length, t.tooOld.length > 0 && hm$1.info(`Not re-sending step messages whose last send is past the re-send age bound`, {
			workflowRunId: N$2,
			correlationIds: t.tooOld.slice(0, 10),
			count: t.tooOld.length
		}), dn$2.swept = !0, pn(), new Set(t.resend);
	}, hn = (e) => {
		dn$2.sent.add(e), z$2.sent++, pn();
	}, gn = s.invocationStartedAt ?? Date.now(), _n = await ll(d$1, gn), tr = (await d$1.getRuntimeDeadline?.())?.getTime(), nr$2 = tr === void 0 || Number.isNaN(tr) ? void 0 : tr - cf(), rr$1 = 0, ir = /* @__PURE__ */ new Set(), dr = [], pr = t$1.inert(), hr = 0, gr$2 = !1, _r = !1, ni = !1, ii, ci$2, li = await nm$1((e) => {
		if (e && !d(e) && !gm$1(e.executionContext)) return ci$2 !== e.workflowName && (ci$2 = e.workflowName, ii = cc$2(r$3, e.workflowName), ii.catch(() => {})), ii;
	}), pi = r(() => {
		let e = ao$1(d$1, N$2);
		return e.catch(() => {}), e;
	}), sa, ca = (e) => {
		if (e && !d(e)) return sa ||= new cd$1(pi.value);
	}, la = (e) => {
		if (nf$1(e) && `eventData` in e && e.eventData) {
			let t = e.eventData;
			ca(t), li(t);
		}
		sa?.prepareEvent(e);
	}, fa = /* @__PURE__ */ new Map(), pa = /* @__PURE__ */ new Set(), ma = /* @__PURE__ */ new Map(), ha = /* @__PURE__ */ new Map(), eo$3 = /* @__PURE__ */ new Map(), to$1 = /* @__PURE__ */ new Set(), no = /* @__PURE__ */ new Set(), ro$1 = (e) => {
		(e.eventType === `run_completed` || e.eventType === `run_failed`) && cd(d$1, N$2);
		let t = e.correlationId;
		if (!t) return;
		let n = r0(e);
		if (n && !ha.has(t) && ha.set(t, e.eventId), e.eventType === `step_created` || e.eventType === `step_started`) {
			let n = X(e.eventId);
			n !== null && n > (eo$3.get(t) ?? 0) && eo$3.set(t, n);
		}
		if (e.eventType === `step_created` && n && !n.inline) fa.set(t, {
			correlationId: t,
			stepName: n.stepName,
			stepCreatedEventId: e.eventId,
			stepCreatedAt: new Date(e.createdAt),
			input: e.eventData.input
		});
		else if (e.eventType === `step_retrying`) {
			let n = e.eventData;
			if (n.stepName === void 0) return;
			fa.set(t, {
				correlationId: t,
				stepName: n.stepName,
				stepAttempt: (n.attempt ?? 1) + 1,
				...n.retryAfter === void 0 ? {} : { retryAfter: new Date(n.retryAfter) }
			});
		} else e.eventType === `step_completed` || e.eventType === `step_failed` ? fa.delete(t) : e.eventType === `wait_created` || e.eventType === `rate_created` && e.eventData.acquireAt !== void 0 ? (e.eventType === `rate_created` && to$1.delete(t), ma.set(t, e)) : e.eventType === `lock_created` ? (ma.set(t, e), ct.set(t, e.eventData.retryAt === void 0 ? 1 / 0 : new Date(e.eventData.retryAt).getTime())) : e.eventType === `wait_completed` || e.eventType === `rate_acquired` || e.eventType === `lock_acquired` ? (ma.delete(t), no.add(t), function(e, t, n) {
			let r = ud.get(e);
			r || (r = /* @__PURE__ */ new Set(), ud.set(e, r));
			let i = dd(t, n);
			if (r.delete(i), r.add(i), r.size > 1e4) {
				let e = r.values().next().value;
				e !== void 0 && r.delete(e);
			}
		}(d$1, N$2, t)) : (e.eventType === `rate_failed` || e.eventType === `lock_failed`) && ma.delete(t);
	}, ao = (e) => {
		fa.delete(e), pa.add(e);
	}, so$1 = tp(), G = () => {
		let e = new ap(d$1, N$2, {
			resend: {
				windowMs: 6e4,
				...nr$2 === void 0 ? {} : { deadlineMs: nr$2 }
			},
			stats: so$1
		});
		return e.onAccepted = ro$1, e.onLockHandoffs = (e) => {
			let t = pc(d$1, N$2, e, o).then((e) => {
				for (let t of e) lt$1.add(t);
			});
			pt.add(t), K(t), t.finally(() => pt.delete(t));
		}, e.onLockTick = (e, n) => {
			let r = i1$1(d$1, e, {
				workflowRunId: N$2,
				correlationId: n
			}, o);
			r.catch(() => {}), t.lockTickArms.push(r), K(r.catch(() => {}));
		}, e;
	}, q = G(), go, ts$1, ps = N$1(s.createdAt), ec = M() && I$2 !== void 0 && iu(I$2) && s.attempt === 1 && (s.deliveryCount ?? 1) === 1 && ps && !P$2 && !L && !R$2;
	if (!ps && I$2 !== void 0 && (s.deliveryCount ?? 1) === 1) {
		let e = s.createdAt === void 0 ? void 0 : Date.now() - s.createdAt.getTime();
		e !== void 0 && p?.setAttributes(uo(e)), hm$1.info(`First orchestrator message is older than a first delivery can be; loading the log instead of taking the turbo path`, {
			workflowRunId: N$2,
			messageAgeMs: e,
			requestId: C
		});
	}
	p?.setAttributes(ga(ec));
	let mc = M() && !ec && I$2?.startHook !== void 0 && !O && s.attempt === 1 && (s.deliveryCount ?? 1) === 1 && ps && !P$2 && !L && !R$2;
	mc && p?.setAttributes(_a(!0));
	let hc, il, ol, sl, cl$1 = ec && !A$1(), ll$1 = async () => {
		await hc?.catch(() => {});
	}, J, pl, Y$2 = (e) => (pl?.covers(e) || (pl = new dm(e)), pl), hl = () => {
		if (!J) return {};
		let e = Y$2(J.events), t = ed.size === 0 && y.size === 0 ? e.maxSlot() : e.maxSlotExcept((e) => {
			if (y.has(e)) return !0;
			let t = X(e.eventId);
			return t !== null && ed.has(t);
		});
		return t === void 0 ? {} : { eventCount: t };
	}, y = /* @__PURE__ */ new Set(), au$1 = [], ed = /* @__PURE__ */ new Set(), Z$2 = !1, rd = /* @__PURE__ */ new WeakSet(), ad = (e) => {
		for (let t of y) if (t.eventId === e) return t;
	}, fd = (e) => {
		Z$2 = !0;
	}, pd = (e, t) => {
		de(J, `The event log is loaded to fold read events`);
		let { fold: n, displaced: r, complete: i } = tg(e, ad);
		r && fd(t);
		for (let e of n) la(e);
		return Y$2(J.events).merge(n), i;
	}, md = !1, uf = /* @__PURE__ */ new Set(), hf = 0, gf = function() {
		let e = [], t, n = 0, r = [], i = !1, a = (t) => {
			if (t.length < e.length) return !1;
			for (let n = 0; n < e.length; n++) if (t[n] !== e[n]) return !1;
			return !0;
		};
		return (o) => {
			a(o) || (e = [], t = void 0, n = 0, r = [], i = !1);
			for (let a = e.length; a < o.length; a++) {
				let s = o[a];
				if (e.push(s), i) continue;
				let c = s.consumedThrough;
				if (c === void 0) {
					let e = X(s.eventId);
					if (e === null) {
						i = !0, t = void 0;
						continue;
					}
					r.push(e), t?.push(s);
					continue;
				}
				let l = 0;
				for (; l < r.length && r[l] <= c;) l++;
				l < r.length ? ((t ??= o.slice(0, a)).splice(n + l, 0, s), r = r.slice(l)) : (t?.push(s), r = []), n += l + 1;
			}
			return t ?? o;
		};
	}(), _f = (e) => {
		let t = ol;
		if (t && t !== e ? (ol = void 0, _f(t)) : t && (ol = void 0), !J || !e.event) return;
		if (Z$2) {
			au$1.push(e);
			return;
		}
		if (e.hasMore) {
			md = !0;
			return;
		}
		let n = e.event, r = (e.events ?? []).filter((e) => e.eventId !== n.eventId);
		if ([n, ...r].some((e) => function(e, t) {
			let n = t(e.eventId);
			return n !== void 0 && !eg(n, e);
		}(e, ad))) {
			fd(`response`), au$1.push(e);
			return;
		}
		let i = Math.max(Y$2(J.events).maxSlot() ?? 0, ea$1(r) ?? 0), a = X(n.eventId);
		if (a !== null && a > i + 1) md = !0;
		else {
			a !== null && uf.add(a);
			for (let e of r) la(e);
			la(n), Y$2(J.events).merge([...r, n]);
		}
	}, ep = (e) => {
		for (let t of e.events ?? []) la(t);
		return e.event && la(e.event), e;
	}, op = async (e, t) => {
		let n = await q.create(e, t?.eventCount === void 0 ? {
			...hl(),
			...t
		} : t);
		return _f(n), n;
	}, sp = async (e, t) => pr.withEventCreate({
		...hl(),
		resolveData: "skip-step-inputs",
		...t
	}, (t) => op(e, t)), Q = async () => {
		let e = await q.exclusive(async () => {
			let e = await Z(N$2, void 0, {
				specVersion: 9,
				eventLimit: sl$1
			}), t = rp(N$2, e), n = y.size > 0 && q.expectedSeqInBand !== void 0 && q.expectedSeqInBand !== t.seqInBand;
			return q.adoptSnapshot(t, { keepFence: n }), e;
		});
		e.maxEvents !== void 0 && (lp = sl$1(e.maxEvents)), up = e.stoppedAtEventLimit !== void 0;
		for (let t of e.events) la(t);
		if (md = !1, y.size === 0) J = {
			events: e.events,
			cursor: e.cursor
		};
		else {
			let t = (J?.events ?? []).filter((e) => y.has(e)), { fold: n, displaced: r, complete: i } = tg(e.events, ad);
			r && fd(`read`), J = {
				events: n,
				cursor: i ? e.cursor : null
			}, Y$2(J.events).merge(t);
		}
		return q.observeSlot(ea$1(e.events) ?? 0), J;
	}, cp = async () => {
		if (md = !1, !J || J.cursor === null) return Q();
		up = !1;
		let e = J.cursor, t = await hp((t) => Z(N$2, e, {
			signal: t,
			specVersion: 9
		}), {
			timeoutMs: pp(),
			label: `Incremental event log read`,
			runId: N$2,
			onTimeout: (e) => q.noteWorldError(e)
		});
		for (let e of t.events) q.observeEvent(e);
		return pd(t.events, `read`) && (J.cursor = t.cursor ?? J.cursor), J;
	}, $, lp = sl$1(void 0), up = !1, dp = -1, fp, mp, nm = 0, rm = async (e) => {
		let t = ul(e);
		return t ? (hc && await hc, await dl({
			world: d$1,
			workflowRun: $,
			runId: N$2,
			workflowName: b$1,
			requestId: C,
			err: e,
			errorCode: t,
			logMessage: `Fatal runtime error during workflow setup`,
			namespace: o
		}), !0) : !1;
	}, im = async () => ({
		runId: N$2,
		traceCarrier: await T$1(),
		requestedAt: /* @__PURE__ */ new Date()
	}), am = async (e, n, r) => {
		let i = n !== void 0 && n > 0;
		!i && e === void 0 ? (await ts$1?.(), t.handoff = !0) : await eo(d$1, sr(b$1, o), {
			...await im(),
			...e
		}, {
			specVersion: k,
			...i ? { delaySeconds: n } : {},
			...r === void 0 ? {} : { idempotencyKey: r }
		});
	}, um = h_({
		waitContinuation: R$2,
		mayHoldCoalescedTimer: tn,
		claimed: to$1,
		secondsFor: (e, t) => l_({
			kind: e.kind,
			remainingMs: e.resumeAtMs - t,
			windowMs: tm()
		}),
		queue: (e, t, n) => am({ waitContinuation: e }, t, n)
	}), fm = async (e, t, n, r) => {
		let { outcome: i, spanAttributes: a } = await ru({
			world: d$1,
			run: e,
			workflowName: b$1,
			requestId: C,
			retryCount: ce,
			beforeStop: n,
			writeEvent: r,
			namespace: o,
			isDeploymentUnavailableError: d$1.isDeploymentUnavailableError,
			reenqueue: async ({ deploymentId: e, specVersion: n, deploymentMismatchRetryCount: r, delaySeconds: i }) => {
				let a = await t();
				await eo(d$1, sr(b$1, o), {
					...a,
					deploymentMismatchRetryCount: r
				}, {
					deploymentId: e,
					specVersion: n ?? k,
					delaySeconds: i,
					...a.stepId !== void 0 && a.stepName !== void 0 ? { retentionSeconds: fg(l(a.stepName)?.maxRetries ?? 3) } : {}
				});
			}
		});
		return a && p?.setAttributes(a), i;
	}, pm = R$2?.resumeAtMs;
	if (R$2 && pm !== void 0) {
		let e = O;
		try {
			e ??= await d$1.runs.get(N$2, { resolveData: `none` });
		} catch (e) {
			if (!tt.is(e)) throw e;
		}
		if (!e || eo$1(e.status)) return;
		let t = Date.now(), n = u_({
			correlationId: R$2.correlationId,
			resumeAtMs: pm,
			seconds: Math.max(0, Math.ceil((pm - t) / 1e3)),
			nowMs: t,
			attempt: R$2.attempt,
			afterHopAtMs: R$2.hopAtMs
		});
		hm$1.debug(`Wait timer hop; sending the next hop`, {
			workflowRunId: N$2,
			correlationId: R$2.correlationId,
			delaySeconds: n.delaySeconds,
			intermediate: n.waitContinuation.resumeAtMs !== void 0
		}), p?.setAttributes({
			...no$1(!0),
			...ro(`hop`)
		}), await am({ waitContinuation: n.waitContinuation }, n.delaySeconds, n.idempotencyKey);
		return;
	}
	if (P$2 && F$2) {
		let e = A$3;
		A$3 = void 0;
		try {
			return await hg({
				world: d$1,
				runId: N$2,
				workflowName: b$1,
				namespace: o,
				requestId: C,
				payload: {
					stepId: P$2,
					stepName: F$2,
					stepAttempt: fe,
					stepResent: he,
					stepInput: ue,
					stepCreatedEventId: ge,
					stepCreatedAt: et,
					runContext: nt
				},
				prefetchedRun: O,
				meta: s,
				resumeTracking: e,
				span: p,
				nextTraceCarrier: T$1,
				guardDeployment: async (e) => await fm(e, async () => ({
					...await im(),
					stepId: P$2,
					stepName: F$2,
					...fe ? { stepAttempt: fe } : {},
					...he ? { stepResent: he } : {},
					...ue ? { stepInput: ue } : {},
					...ge ? { stepCreatedEventId: ge } : {},
					...et === void 0 ? {} : { stepCreatedAt: et },
					...nt ? { runContext: nt } : {},
					...rt ? { hookResumeTiming: rt } : {}
				})) === `continue`
			});
		} catch (e) {
			let t = ul(e);
			if (!t) throw e;
			await dl({
				world: d$1,
				workflowRun: $,
				runId: N$2,
				workflowName: b$1,
				requestId: C,
				err: e,
				errorCode: t,
				logMessage: `Fatal error while preparing background workflow step`,
				namespace: o
			});
			return;
		}
	}
	let hm = () => {
		let e = it ? X(it) : null, t = e !== null && function(e, t, n) {
			let r = od(e).get(t);
			return r !== void 0 && n > r.slot;
		}(d$1, N$2, e);
		return t && p?.setAttributes(so(!0)), t;
	};
	if (!I$2 && !L && function(e, t) {
		return od(e).get(t)?.terminal === !0;
	}(d$1, N$2)) {
		p?.setAttributes({
			...no$1(!0),
			...ro(`terminal`)
		}), hm$1.debug(`Run already ended in this process; acknowledging without a read`, { workflowRunId: N$2 });
		return;
	}
	if ((!rn || dn$2.swept) && !I$2 && !L && (!R$2 || function(e, t, n) {
		return n.resumeAtMs === void 0 ? ud.get(e)?.has(dd(t, n.correlationId)) ?? !1 : !1;
	}(d$1, N$2, R$2)) && st.size === 0 && function(e, t) {
		let n = od(e).get(t);
		return n !== void 0 && n.waitsOnLock !== !0;
	}(d$1, N$2) && !hm()) {
		let e = (await d$1.events.list({
			runId: N$2,
			pagination: {
				sortOrder: `desc`,
				limit: 1
			},
			resolveData: `none`,
			specVersion: 9
		})).data[0]?.eventId, t = e === void 0 ? void 0 : X(e) ?? void 0;
		if (function(e) {
			let t = od(e.world).get(e.runId);
			return t?.terminal ? !0 : !t || e.tailSlot === void 0 || e.tailSlot !== t.slot || t.waitsOnLock ? !1 : t.nextTimerAtMs === void 0 || t.nextTimerAtMs > e.nowMs + (e.coalescedTimerHorizonMs ?? 0);
		}({
			world: d$1,
			runId: N$2,
			tailSlot: t,
			nowMs: Date.now(),
			...tn && { coalescedTimerHorizonMs: tm() + ey() * 1e3 }
		})) {
			p?.setAttributes({
				...no$1(!0),
				...ro(`tail`)
			}), hm$1.debug(`Nothing new since the last consumed position; acknowledging without a replay`, {
				workflowRunId: N$2,
				tailSlot: t
			});
			return;
		}
	}
	for (;;) try {
		let e = await ah();
		if (e === `retry-divergence`) {
			ld(d$1, N$2), ih(d$1, N$2), _m();
			continue;
		}
		if (await hc?.catch(() => {}), sl) throw sl.error;
		return ff(N$2), e;
	} catch (n) {
		let r = sl ? sl.error : n;
		if (mf.is(r) || q.isSuperseded) {
			ld(d$1, N$2), hm$1.info(`Orchestrator write refused by the in-band fence; sending the messages its own writes owe and redelivering the message`, {
				workflowRunId: N$2,
				loopIteration: rr$1,
				unsentStepMessages: fa.size,
				expectedSeqInBand: q.expectedSeqInBand
			}), p?.setAttributes(co(!0));
			let n = df(N$2);
			if (pf(n)) {
				let e = q.stopCause;
				hm$1.warn(`Orchestrator writes of this run keep being refused by the in-band fence`, {
					workflowRunId: N$2,
					consecutiveRefusals: n,
					deliveryCount: en,
					expectedSeqInBand: q.expectedSeqInBand,
					refusalSeq: e?.seq,
					refusalSeqInBand: e?.seqInBand
				}), p?.setAttributes(_o(n));
			}
			if (t.exit = `superseded:${r?.message?.slice(0, 200)}`, await go?.(), l$1(d$1) && Y(e.message) === void 0) throw await n1(t.lockTickArms), new mf(q.stopCause);
			return t.handoff = !1, { timeoutSeconds: 1 };
		}
		if (!sl && (oh.is(r) || oh.is(q.stopCause))) {
			ld(d$1, N$2), await q.idle();
			let e = oh.is(r) ? r.reason : q.stopCause.reason;
			if (await go?.(), hr >= 1) {
				hm$1.info(`Run-ahead stopped again after a restart in place; handing the run to the next delivery`, {
					workflowRunId: N$2,
					reason: e,
					runAheadRestarts: hr
				}), t.exit = `run-ahead-stop-handoff:${e}`, t.handoff = !0;
				return;
			}
			hr++, hm$1.info(`Run-ahead stopped before writing from a speculative state; continuing in place from a fresh load`, {
				workflowRunId: N$2,
				reason: e,
				runAheadRestarts: hr
			}), t.exit = `run-ahead-restart:${e}`, _m();
			continue;
		}
		if (gm(r)) {
			ld(d$1, N$2), await go?.(), hm$1.info(`run_started conflicted with an earlier start of the run; continuing in place from a full load`, {
				workflowRunId: N$2,
				turbo: ec,
				code: r.code,
				deliveryCount: s.deliveryCount,
				requestId: C
			}), p?.setAttributes(lo(!0)), t.exit = `start-conflict-restart`, gr$2 = !0, _m();
			continue;
		}
		if (sl) {
			if (au(r, I$2, N$2, p)) return;
			if (P.is(r)) {
				hm$1.info(`Run already finished during setup, skipping`, {
					workflowRunId: N$2,
					message: r.message
				});
				return;
			}
			if (hc = void 0, await rm(r)) return;
		}
		throw r;
	}
	function gm(e) {
		return gr$2 ? !1 : sl ? j.is(sl.error) : ni ? j.is(e) : N(e);
	}
	function _m() {
		q = G(), J = void 0, y.clear(), ed.clear(), au$1.length = 0, Z$2 = !1, md = !1, hf = 0, ec = !1, mc = !1, ni = !1, cl$1 = !1, ol = void 0, sl = void 0, il = void 0, hc = void 0, go = void 0, ts$1 = void 0;
	}
	function eh() {
		return {
			eventType: `run_started`,
			specVersion: I$2?.specVersion ?? 9,
			...I$2 ? { eventData: {
				input: I$2.input,
				deploymentId: I$2.deploymentId,
				workflowName: I$2.workflowName,
				executionContext: I$2.executionContext,
				attributes: I$2.attributes,
				allowReservedAttributes: I$2.allowReservedAttributes,
				dynamicWorkflowCode: I$2.dynamicWorkflowCode,
				dynamicWorkflowCodeRef: I$2.dynamicWorkflowCodeRef,
				encryptionPublicKey: I$2.encryptionPublicKey,
				startHook: I$2.startHook
			} } : {}
		};
	}
	function nh(e) {
		let t = /* @__PURE__ */ new Date();
		return {
			runId: N$2,
			status: `running`,
			deploymentId: e.deploymentId,
			workflowName: e.workflowName,
			specVersion: e.specVersion,
			executionContext: e.executionContext,
			input: e.input,
			...e.dynamicWorkflowCode ? { dynamicWorkflowCode: e.dynamicWorkflowCode } : {},
			attributes: e.attributes ?? {},
			startedAt: t,
			createdAt: t,
			updatedAt: t
		};
	}
	function rh(e) {
		return fm(e, async () => ({
			...await im(),
			...L ? { hookInput: L } : {},
			...rt ? { hookResumeTiming: rt } : {}
		}), void 0, op);
	}
	async function ah() {
		let n, c$1, x;
		if (ec && I$2) {
			n = function(e) {
				q.adoptSnapshot({
					seq: 1,
					seqInBand: 1
				}), J = {
					events: [__(N$2, e)],
					cursor: null
				}, p?.addEvent(`workflow.run_started.create.start`, { "workflow.run_started.skip_preload": !0 });
				let t = q.createRequired(eh(), {
					requestId: C,
					skipPreload: !0,
					resolveData: "skip-step-inputs"
				});
				return il = t, hc = t.then((e) => {
					ol = e, _r = !0;
					let t = sl$1(e.maxEvents);
					t !== void 0 && (lp = t);
				}, (e) => {
					throw sl = { error: e }, e;
				}), hc.catch(() => {}), nh(e);
			}(I$2);
			try {
				li(I$2), ca(I$2);
				for (let e of J?.events ?? []) la(e);
			} catch (e) {
				if (!await rm(e)) throw e;
				return;
			}
			if (mp = +n.startedAt, A$3 && (A$3.setupSource = `run_started`), await fm(n, im, ll$1, op) !== `continue`) return;
		} else {
			let t = dr.length === 0 && !I$2 && L === void 0 && !nn ? function(e, t) {
				if (!th()) return;
				let n = mm.get(e);
				if (!n) return;
				let r = n.entries.get(t);
				if (r) return n.entries.delete(t), n.entries.set(t, r), r;
			}(d$1, N$2) : void 0;
			if (mc && I$2) q.adoptSnapshot({
				seq: 1,
				seqInBand: 1
			}), J = {
				events: [__(N$2, I$2)],
				cursor: null
			}, n = nh(I$2);
			else if (t !== void 0) {
				let r = D$1(), i = t.metadata.eventsCursor, a = t.metadata.eventCount, o = t.metadata.formatVersion === 6 && t.metadata.rngDraws !== void 0 && (`session` in t.data || t.metadata.serdeRootPtr !== void 0) && !Z$1(t.metadata) && typeof i == `string` && i.length > 0 && a !== void 0 && a >= 2, [l, u, f, m] = await Promise.allSettled([
					O ?? d$1.runs.get(N$2, { resolveData: `none` }),
					o ? q.exclusive(async () => {
						let e = await gh({
							world: d$1,
							runId: N$2,
							afterCursor: i,
							snapshotEventCount: a,
							eventLimit: sl$1
						});
						return e.snapshot && q.adoptSnapshot(e.snapshot), e;
					}) : Promise.resolve(void 0),
					pi.value,
					import("../_virtual/workflow-quickjs-stub.mjs")
				]);
				if (!(n = l.status === `fulfilled` ? l.value : void 0)) throw ih(d$1, N$2), l.status === `rejected` ? l.reason : new b(`Workflow run "${N$2}" not found`);
				if (eo$1(n.status)) {
					ih(d$1, N$2), A$2(N$2), hm$1.info(`Workflow already completed or failed, skipping`, {
						workflowRunId: N$2,
						status: n.status
					});
					return;
				}
				if (await il$1({
					world: d$1,
					message: e.message,
					metadata: s,
					run: n,
					singleOrchestrator: !0
				})) return;
				let h = !1, X;
				try {
					h = d(n);
				} catch {
					h = !1;
				}
				if (o && h && n.status === `running` && u.status === `fulfilled` && u.value?.snapshot !== void 0 && m.status === `fulfilled` && f.status === `fulfilled` && t.metadata.engineVersion === m.value.quickjsWasiVersion) {
					let e = u.value, n = e.snapshot, i = n ? _h({
						snapshotEventCount: a,
						events: e.events,
						fenceSnapshot: n,
						stoppedAtEventLimit: e.stoppedAtEventLimit !== void 0
					}) : {
						ok: !1,
						reason: `missing_fence_snapshot`
					};
					i.ok || (X = i.reason), i.ok && (e.maxEvents !== void 0 && (lp = sl$1(e.maxEvents)), up = e.stoppedAtEventLimit !== void 0, md = !1, J = {
						events: e.events,
						cursor: e.cursor
					}, q.observeSlot(Math.max(Y$2(J.events).maxSlot() ?? 0, i.tailPosition)), c$1 = {
						data: t.data,
						metadata: t.metadata,
						deltaEvents: e.events,
						deltaCursor: e.cursor,
						deltaCovered: e.covered,
						deltaPages: e.pages,
						tailPosition: i.tailPosition,
						effectiveRestoredEventCount: i.effectiveRestoredEventCount,
						loadMs: Math.round(D$1() - r),
						encryptionKey: f.value,
						source: `parked`,
						eventsSincePersisted: t.eventsSincePersisted,
						retryExhaustionScan: t.retryExhaustionScan
					});
				} else if (u.status === `rejected` && !ci(u.reason, i ?? ``, !1)) {
					if (ih(d$1, N$2, t.data), $ ??= n, await rm(u.reason)) return;
					throw u.reason;
				}
				if (!c$1) {
					X ??= o ? !h || n.status !== `running` ? `not_applicable` : u.status === `rejected` ? `cursor_rejected` : u.value?.snapshot === void 0 ? `missing_fence_snapshot` : m.status === `fulfilled` && t.metadata.engineVersion !== m.value.quickjsWasiVersion ? `format_mismatch` : `load_failed` : `invalid_metadata`, p?.addEvent(`workflow.quickjs.snapshot.parked_miss`, { reason: X }), hm$1.debug(`QuickJS runtime: parked snapshot not usable, falling back to a full load`, {
						workflowRunId: N$2,
						reason: X
					}), ih(d$1, N$2, t.data);
					try {
						await Q();
					} catch (e) {
						try {
							if (!tt.is(e) && !(g.is(e) && e.status === 404)) throw e;
							p?.addEvent(`workflow.replay.load.not_found_retry`), await Q();
						} catch (e) {
							if ($ ??= n, await rm(e)) return;
							throw e;
						}
					}
				}
			} else if (dr.length === 0 && function(e) {
				let { world: t, runId: n, prefetchedRun: r, hasRunInput: i, hasHookInput: a, recoveryDelivery: o, runAheadRestarts: s } = e;
				if (!t.experimental_snapshots || T.has(n) || o || a || s > 0 || typeof t.getEncryptionKeyForRun != `function` && !v()) return !1;
				let c = E$1.has(n);
				return i && !c ? !1 : c ? !0 : r === void 0 ? function() {
					try {
						return l$2() === `quickjs` && f() !== 0;
					} catch {
						return !1;
					}
				}() : function(e) {
					try {
						return d(e) ? _(e, () => {}) > 0 : !1;
					} catch {
						return !1;
					}
				}(r);
			}({
				world: d$1,
				runId: N$2,
				prefetchedRun: O,
				hasRunInput: I$2 !== void 0,
				hasHookInput: L !== void 0,
				recoveryDelivery: nn,
				runAheadRestarts: hr
			})) {
				let t = d$1.experimental_snapshots, i = D$1(), [a, o] = await Promise.allSettled([O ?? d$1.runs.get(N$2, { resolveData: `none` }), t.load(N$2)]);
				if (n = a.status === `fulfilled` ? a.value : void 0) {
					if (eo$1(n.status)) {
						A$2(N$2), hm$1.info(`Workflow already completed or failed, skipping`, {
							workflowRunId: N$2,
							status: n.status
						});
						return;
					}
					if (await il$1({
						world: d$1,
						message: e.message,
						metadata: s,
						run: n,
						singleOrchestrator: !0
					})) return;
					let t = !1;
					try {
						t = d(n);
					} catch {
						t = !1;
					}
					let a = t ? _(n, (e) => W(`snapshot-threshold:${e}`, () => hm$1.warn(`QuickJS runtime: invalid snapshot threshold, snapshotting disabled`, {
						workflowRunId: N$2,
						message: e
					}))) : 0;
					if (t && a > 0 && n.status === `running`) {
						if (o.status === `rejected`) x = {
							stored: !1,
							fallbackReason: `load_failed`
						}, hm$1.warn(`QuickJS runtime: snapshot load failed, falling back to full replay`, {
							workflowRunId: N$2,
							reason: `load_failed`,
							message: o.reason?.message
						});
						else if (o.value !== null) {
							let e = o.value, t, [a, s] = await Promise.all([pi.value, import("../_virtual/workflow-quickjs-stub.mjs")]);
							if (!a && !v()) g$1(n) && W(`snapshot-unencrypted`, () => hm$1.warn(`QuickJS runtime: VM snapshotting is configured but this run has no encryption key; snapshots are disabled. Set WORKFLOW_SNAPSHOT_ALLOW_UNENCRYPTED=1 to store them unencrypted.`, { workflowRunId: N$2 }));
							else {
								let o = e.metadata.formatVersion, l = Z$1(e.metadata);
								if (o !== 6 || e.metadata.rngDraws === void 0 || e.metadata.serdeRootPtr === void 0 || e.metadata.engineVersion !== s.quickjsWasiVersion) t = `format_mismatch`, hm$1.warn(`QuickJS runtime: snapshot format/engine mismatch, falling back to full replay`, {
									workflowRunId: N$2,
									snapshotVersion: o,
									expectedVersion: 6,
									snapshotEngine: e.metadata.engineVersion,
									expectedEngine: s.quickjsWasiVersion
								});
								else if (l) t = `out_of_bounds`, hm$1.warn(`QuickJS runtime: snapshot metadata out of bounds, falling back to full replay`, {
									workflowRunId: N$2,
									message: l
								});
								else if (typeof e.metadata.eventsCursor != `string` || e.metadata.eventsCursor.length === 0 || e.metadata.eventCount === void 0 || e.metadata.eventCount < 2) t = `invalid_count`;
								else {
									let o = e.metadata.eventsCursor, l = e.metadata.eventCount, [u, f] = await Promise.allSettled([$$2({
										runId: N$2,
										stored: e.data,
										metadata: e.metadata,
										encryptionKey: a,
										getDictionary: () => s.resolveBaselineDictionary(r$3, b$1, re, ae$1)
									}), q.exclusive(async () => {
										let e = await gh({
											world: d$1,
											runId: N$2,
											afterCursor: o,
											snapshotEventCount: l,
											eventLimit: sl$1
										});
										return e.snapshot && q.adoptSnapshot(e.snapshot), e;
									})]);
									if (u.status === `rejected`) {
										let e = u.reason;
										t = e instanceof Y$1 ? e.reason : `load_failed`, hm$1.warn(`QuickJS runtime: snapshot load failed, falling back to full replay`, {
											workflowRunId: N$2,
											reason: t,
											message: e?.message
										});
									} else if (f.status === `rejected`) {
										let e = f.reason;
										if (ci(e, o, !1)) t = `cursor_rejected`, hm$1.warn(`QuickJS runtime: snapshot cursor rejected, falling back to full replay`, {
											workflowRunId: N$2,
											eventsCursor: o,
											message: e?.message
										});
										else {
											if ($ ??= n, await rm(e)) return;
											throw e;
										}
									} else {
										let n = f.value;
										if (!n.snapshot) t = `missing_fence_snapshot`;
										else {
											let r = _h({
												snapshotEventCount: l,
												events: n.events,
												fenceSnapshot: n.snapshot,
												stoppedAtEventLimit: n.stoppedAtEventLimit !== void 0
											});
											r.ok ? (n.maxEvents !== void 0 && (lp = sl$1(n.maxEvents)), up = n.stoppedAtEventLimit !== void 0, md = !1, J = {
												events: n.events,
												cursor: n.cursor
											}, q.observeSlot(Math.max(Y$2(J.events).maxSlot() ?? 0, r.tailPosition)), c$1 = {
												data: u.value,
												metadata: e.metadata,
												deltaEvents: n.events,
												deltaCursor: n.cursor,
												deltaCovered: n.covered,
												deltaPages: n.pages,
												tailPosition: r.tailPosition,
												effectiveRestoredEventCount: r.effectiveRestoredEventCount,
												loadMs: Math.round(D$1() - i),
												encryptionKey: a,
												source: `storage`
											}) : (t = r.reason, r.reason === `mark_below_cursor` ? hm$1.info(`QuickJS runtime: a later write is ordered before the snapshot cursor, falling back to full replay`, {
												workflowRunId: N$2,
												eventsCursor: o
											}) : hm$1.warn(`QuickJS runtime: snapshot tail failed integrity check, falling back to full replay`, {
												workflowRunId: N$2,
												reason: r.reason,
												eventsCursor: o
											}));
										}
									}
								}
							}
							c$1 || (x = {
								stored: !0,
								...t ? { fallbackReason: t } : {}
							});
						} else x = { stored: !1 };
					}
					if (!c$1) try {
						await Q();
					} catch (e) {
						try {
							if (!tt.is(e) && !(g.is(e) && e.status === 404)) throw e;
							p?.addEvent(`workflow.replay.load.not_found_retry`), await Q();
						} catch (e) {
							if ($ ??= n, await rm(e)) return;
							throw e;
						}
					}
				} else {
					if (!I$2) throw a.status === `rejected` ? a.reason : new b(`Workflow run "${N$2}" not found`);
					J = {
						events: [],
						cursor: null
					}, q.hasSnapshot || q.adoptSnapshot(ip);
				}
			} else {
				let [e, t] = await Promise.allSettled([Q(), O ?? d$1.runs.get(N$2, { resolveData: `none` })]);
				if (!(n = t.status === `fulfilled` ? t.value : void 0)) {
					if (!I$2) throw t.status === `rejected` ? t.reason : new b(`Workflow run "${N$2}" not found`);
					J = {
						events: [],
						cursor: null
					}, q.hasSnapshot || q.adoptSnapshot(ip);
				} else if (e.status === `rejected`) try {
					let t = e.reason;
					if (!tt.is(t) && !(g.is(t) && t.status === 404)) throw t;
					p?.addEvent(`workflow.replay.load.not_found_retry`), await Q();
				} catch (e) {
					if ($ ??= n, await rm(e)) return;
					throw e;
				}
			}
			if (n && eo$1(n.status)) {
				A$2(N$2), hm$1.info(`Workflow already completed or failed, skipping`, {
					workflowRunId: N$2,
					status: n.status
				});
				return;
			}
			if (n && await il$1({
				world: d$1,
				message: e.message,
				metadata: s,
				run: n,
				singleOrchestrator: !0
			}) || (de(J, `The event log is loaded before setup`), n && !mc && await rh(n) !== `continue`)) return;
			if (up) return $ ??= n, await ig(lh(J.events, c$1?.effectiveRestoredEventCount ?? 0), ``);
			if (c$1 !== void 0 || J.events.some((e) => e.eventType === `run_started`)) {
				rn || _r || I$2 === void 0 || s.deliveryCount !== 1 || (rn = !0, ln = void 0, p?.setAttributes(fo(!0)), hm$1.info(`First delivery found the run already started by an earlier delivery of its message; re-sending what that delivery may have left unsent`, {
					workflowRunId: N$2,
					requestId: C
				}));
				try {
					ou(I$2, n ?? { runId: N$2 }, p, `run_load`);
				} catch (e) {
					if (!await rm(e)) throw e;
					return;
				}
				A$3 && (A$3.setupSource = `event_load`);
			} else {
				try {
					li(I$2), ca(I$2), p?.addEvent(`workflow.run_started.create.start`, { "workflow.run_started.skip_preload": mc });
					let e = await sp(eh(), {
						requestId: C,
						...mc ? { skipPreload: !0 } : {}
					});
					ou(I$2, e.run ?? { runId: N$2 }, p), _r = !0, n = e.run ?? n, lp = sl$1(e.maxEvents), mp = Date.now(), A$3 && (A$3.setupSource = `run_started`);
				} catch (e) {
					if (au(e, I$2, N$2, p)) return;
					if (mc && (mf.is(e) || q.isSuperseded)) return p?.setAttributes(eo$2(`fence`)), hm$1.info(`Start Hook first delivery: run_started refused, setting up again from a full load`, {
						workflowRunId: N$2,
						reason: `fence`,
						message: e instanceof Error ? e.message : String(e)
					}), _m(), await ah();
					if (mc && j.is(e)) throw ni = !0, p?.setAttributes(eo$2(`conflict`)), e;
					if (N(e)) throw e;
					if (j.is(e) || P.is(e)) {
						mc && p?.setAttributes(to(!0)), hm$1.info(`Run already finished during setup, skipping`, {
							workflowRunId: N$2,
							message: e.message
						});
						return;
					}
					if (!await rm(e)) throw e;
					return;
				}
				if (mc && md && (p?.setAttributes(eo$2(`report`)), hm$1.info(`Start Hook first delivery: run_started report incomplete, loading the log`, {
					workflowRunId: N$2,
					reason: `report`
				})), (!mc || md) && await Q(), mc && n && await rh(n) !== `continue`) return;
			}
		}
		de(n, `Workflow run must be loaded before replay`), de(J, `The event log is loaded before replay`), fp = c$1 === void 0 && J.events.every((e) => e.eventType === `run_created` || e.eventType === `run_started` || e.eventType === `attr_set` || dt(e));
		let S = J.events.find(nf$1), w = S && `eventData` in S ? S.eventData?.input : void 0, te;
		try {
			te = w === void 0 ? c$1 === void 0 ? ec && I$2 ? I$2.input : (await d$1.runs.get(N$2, { resolveData: `all` })).input : n.input : w;
		} catch (e) {
			if (!await rm(e)) throw e;
			return;
		}
		let ne = J.events.find((e) => e.eventType === `run_started`);
		$ = {
			...n,
			input: te,
			status: `running`,
			output: void 0,
			error: void 0,
			completedAt: void 0,
			startedAt: n.startedAt ?? ne?.createdAt ?? /* @__PURE__ */ new Date()
		}, dp = +$.startedAt, li($);
		let k = $, ie;
		if (go = () => tp(k), ts$1 = async function() {
			if (ma.size === 0) return;
			let e = [...J?.events ?? [], ...[...ma.values()].filter((e) => !J?.events.some((t) => t.eventId === e.eventId))];
			await _d(of(s0(e).filter((e) => (sf(e.event) ?? gt) === gt), gt, void 0).filter((e) => ma.has(e.correlationId) && !to$1.has(e.correlationId)));
		}, p?.setAttributes({
			...nr(`running`),
			...rr(dp)
		}), L && !J.events.some((e) => e.eventType === `hook_received` && e.resumeId === L.resumeId)) {
			let e;
			try {
				e = new Date(h(L.resumeId));
			} catch {
				e = void 0;
			}
			try {
				await sp({
					eventType: `hook_received`,
					specVersion: 9,
					correlationId: L.hookId,
					eventData: {
						token: L.token,
						payload: L.payload
					}
				}, {
					requestId: C,
					occurredAt: e,
					resumeId: L.resumeId,
					resumePayloadDigest: L.payloadDigest
				}), p?.setAttributes(du(!0));
			} catch (e) {
				if (A.is(e) || P.is(e)) return;
				throw e;
			}
			await cp();
		}
		try {
			ie = await eu(r$3, $, () => pi.value, d$1, async () => {});
		} catch (e) {
			if (!await rm(e)) throw e;
			return;
		}
		let j$3 = ie.code, se = ie.dynamicWorkflow;
		se && (p?.setAttributes({
			...or(!0),
			...gr(se.sourceHash)
		}), m.info(`Executing stored dynamic workflow code`, { sourceHash: se.sourceHash }));
		let P$3 = se && !d($) ? lc$1(j$3, $.workflowName) : void 0;
		if (d($)) {
			let { runWorkflowWithQuickJS: e } = await import("../_virtual/workflow-quickjs-stub.mjs");
			try {
				let n = await e({
					workflowCode: j$3,
					replayRecoveryReporter: dr.length ? pr : void 0,
					workflowName: b$1,
					workflowRun: $,
					getEncryptionKey: () => pi.value,
					host: {
						writer: q,
						ownerMessageId: gt,
						stepResends: mn,
						continueInNextDelivery: () => (t.exit = `quickjs-continue`, am()),
						log: c$1 ? { preloadedSnapshot: c$1 } : {
							preloadedEvents: J.events,
							preloadedEventsComplete: !0,
							preloadedCursor: J.cursor,
							...x ? { snapshotAlreadyProbed: x } : {}
						}
					},
					runInput: I$2,
					parentSpan: p,
					maxEventsLimit: lp,
					namespace: o,
					nextTraceCarrier: T$1,
					waitContinuation: R$2,
					quickjsBaseline: re,
					loadAsset: ae$1,
					deliveryAttempt: en,
					armsNearDueWaits: tn,
					onStepResent: hn,
					recovery: nn,
					inlineDeadlineMs: gn + _n,
					requestId: C,
					runAheadDepth: uh(d$1) || hr > 0 || dr.length > 0 ? 0 : V$1(),
					speculativeDecisions: d$1.capabilities?.consumedThrough === !0 && !ph(d$1) && z($.executionContext),
					onStepMessageSent: ao,
					onWaitTimerSent: (e) => to$1.add(e),
					completedWaits: no,
					invocationStartedClean: fp === !0,
					runStartedReceivedAtMs: mp,
					...A$3 ? { resumeTracking: A$3 } : {},
					...st.size > 0 ? { wakeUpWaits: st } : {},
					...il && hc ? { turbo: {
						runStarted: il,
						runReadyBarrier: hc,
						optimistic: cl$1
					} } : {}
				});
				n?.timeoutSeconds !== void 0 && await am(void 0, n.timeoutSeconds), A$3 = void 0;
				return;
			} catch (e) {
				if (mf.is(e) || sl || cn.is(e) || ea(e) || ua(e) || oh.is(e) || oh.is(q.stopCause)) throw e;
				if (await fh(e)) return;
				if (oe.is(e)) {
					if (await ll$1(), await q.idle(), q.stopCause) throw q.stopCause;
					let t = rp(e);
					return t.type === `recover` ? `retry-divergence` : await ig(t.error, j$3, {
						count: t.divergenceCount,
						eventIds: t.divergenceEventIds
					}, t.logFields);
				}
				return await ig(e, j$3);
			}
		}
		p?.setAttributes(ui(`node`));
		let F$1 = null, ce = /* @__PURE__ */ new Set(), le = /* @__PURE__ */ new Map(), ue = /* @__PURE__ */ new Set(), fe = /* @__PURE__ */ new Map(), pe = (e, t) => {
			if (!ue.has(e)) return !1;
			let n = fe.get(e);
			if (n === void 0) return !0;
			let r = t?.eventData?.attempt;
			return typeof r == `number` && r <= n;
		}, he = (e) => {
			let t = X(e.eventId);
			if (t !== null && uf.has(t)) return !0;
			if (gr$1 && t !== null && ed.has(t)) {
				let n = U$1.get(t)?.event;
				return n !== void 0 && n.eventType === e.eventType && n.correlationId === e.correlationId;
			}
			return ec && (e.eventType === `run_created` || e.eventType === `run_started`) || e.eventType.startsWith(`step_`) && e.correlationId !== void 0 && pe(e.correlationId, e) ? !0 : J?.events.some((t) => t.eventId === e.eventId) ?? !1;
		}, ge = [], _e = 0, et = /* @__PURE__ */ new Set(), nt = /* @__PURE__ */ new Set(), rt, it = (e) => {
			let t = e.then(() => {}, (e) => {
				rt ??= e, z$1();
			});
			et.add(t), t.then(() => et.delete(t));
		}, at, ot = [], dt$1 = [], ht, _t, sn = !1, cn$1 = !1, un, dn$1, z$1 = () => {
			cn$1 = !0;
			let e = un;
			un = void 0, e?.();
		}, pn = () => {
			un = void 0, clearTimeout(dn$1), dn$1 = void 0;
		}, er = () => {
			if (dt$1.length === 0) return;
			let e = dt$1.splice(0);
			for (let t of e) q.observeEvent(t), _o(t, `live feed`);
			Z$2 || pd(e, `feed`);
		}, tr = () => {
			if (J && (ol && _f(ol), er(), ot.length > 0)) {
				let e = ot.splice(0);
				e.sort((e, t) => (X(e.event?.eventId ?? ``) ?? 0) - (X(t.event?.eventId ?? ``) ?? 0));
				for (let t of e) _f(t);
			}
		}, nr$1 = async () => {
			if (cn$1) {
				cn$1 = !1;
				return;
			}
			let e = J ? l0(J.events, ft) : {}, t = e.nextTimerAtMs === void 0 ? void 0 : a(e.nextTimerAtMs - Date.now()), n;
			await new Promise((e) => {
				un = e, t !== void 0 && (n = dn$1 = setTimeout(e, t));
			}), n && clearTimeout(n), dn$1 === n && (dn$1 = void 0), un = void 0, cn$1 = !1;
		}, ar = () => {
			if (ht || !J) return;
			ht = new lm(d$1, N$2, {
				afterSlot: hl().eventCount ?? 0,
				cursor: J.cursor,
				pollIntervalMs: gp(),
				feedPollIntervalMs: _p(),
				onEvents: (e) => {
					dt$1.push(...e), z$1();
				},
				onFeedDown: z$1,
				onWorldError: (e) => q.noteWorldError(e)
			}), ht.start();
			let e = ht;
			_t = q.addCommitListener(() => e.noteActivity());
		}, sr$1 = async () => {
			for (; le.size > 0;) await Promise.allSettled([...le.values()]);
			for (; et.size > 0;) await Promise.allSettled([...et]);
			if (await ps(), _t?.(), _t = void 0, ht?.stop(), ht = void 0, rt !== void 0) throw rt;
		}, mr = uh(d$1) || hr > 0 ? 0 : V$1(), gr$1 = d$1.capabilities?.consumedThrough === !0 && !ph(d$1) && z($?.executionContext), ti = gr$1, ri = /* @__PURE__ */ new Set(), ii = 0, ai = (e = 0) => ti ? (ii = Math.max(ii, hl().eventCount ?? 0, e), { consumedThrough: ii }) : {}, si = /* @__PURE__ */ new Set(), ci$1 = /* @__PURE__ */ new Set(), ea$2 = (e, t) => {
			if (t !== void 0 && e.consumedThrough !== t) throw mh(d$1), new oh(`the World does not return the consumedThrough of an in-band write`);
		}, ta$2 = (e = []) => {
			if (Z$2 || W$1 !== void 0 || q.isStopped) return !1;
			let t = new Set([...U$1.values()].flatMap((e) => (e.event.eventType === `step_completed` || e.event.eventType === `step_failed`) && e.event.correlationId ? [e.event.correlationId] : []));
			for (let n of e) t.add(n);
			return t.size <= mr;
		}, U$1 = /* @__PURE__ */ new Map(), W$1, ua$1 = /* @__PURE__ */ new Map(), ga = /* @__PURE__ */ new Map(), ro = /* @__PURE__ */ new Set(), io, oo = (e) => {
			ua$1.set(e, (ua$1.get(e) ?? 0) + 1), G.contextsMax = Math.max(G.contextsMax, ua$1.size);
			for (let t of e.sensitiveHookIds) ro.add(t);
			let t = !1;
			return () => {
				if (t) return;
				t = !0;
				let n = (ua$1.get(e) ?? 0) - 1;
				n > 0 ? ua$1.set(e, n) : ua$1.delete(e);
			};
		}, G = {
			runAhead: 0,
			drained: 0,
			depthCap: 0,
			failureStops: 0,
			hazardStops: 0,
			repairs: 0,
			repairsByCause: {
				feed: 0,
				outcome: 0,
				creation: 0,
				response: 0,
				read: 0
			},
			repairMs: 0,
			repairsRetained: 0,
			repairReads: 0,
			contextsMax: 0
		}, lo = (e) => {
			Z$2 || (Z$2 = !0, G.repairs++, G.repairsByCause[e]++, ho());
		};
		fd = lo;
		let uo = () => function(e) {
			let t = e.heldMaxSlot ?? 0;
			for (let n of e.unconfirmedSlots) n > t && (t = n);
			return Math.max(e.predicted, t + 1);
		}({
			predicted: q.predictNextSlot(),
			heldMaxSlot: J ? Y$2(J.events).maxSlot() : void 0,
			unconfirmedSlots: ed
		}), K = {
			inert: 0,
			speculative: 0,
			observedHook: 0,
			unknownHook: 0,
			abortSignal: 0,
			systemHook: 0,
			externalStep: 0,
			waitDue: 0
		}, ho = () => {
			p?.setAttributes({
				"workflow.out_of_band.inert_boundaries": K.inert,
				"workflow.out_of_band.speculative_boundaries": K.speculative,
				"workflow.run_ahead.speculative_decisions": gr$1,
				"workflow.out_of_band.observed_hook_boundaries": K.observedHook,
				"workflow.out_of_band.unknown_hook_boundaries": K.unknownHook,
				"workflow.out_of_band.abort_signal_boundaries": K.abortSignal,
				"workflow.out_of_band.system_hook_boundaries": K.systemHook,
				"workflow.out_of_band.external_step_boundaries": K.externalStep,
				"workflow.out_of_band.wait_due_boundaries": K.waitDue,
				"workflow.run_ahead.depth": mr,
				"workflow.run_ahead.boundaries": G.runAhead,
				"workflow.run_ahead.drained_boundaries": G.drained,
				"workflow.run_ahead.depth_cap_steps": G.depthCap,
				"workflow.run_ahead.failure_stops": G.failureStops,
				"workflow.run_ahead.hazard_stops": G.hazardStops,
				"workflow.run_ahead.repairs": G.repairs,
				"workflow.run_ahead.repairs.feed": G.repairsByCause.feed,
				"workflow.run_ahead.repairs.outcome": G.repairsByCause.outcome,
				"workflow.run_ahead.repairs.creation": G.repairsByCause.creation,
				"workflow.run_ahead.repairs.response": G.repairsByCause.response,
				"workflow.run_ahead.repairs.read": G.repairsByCause.read,
				"workflow.run_ahead.repair_ms": G.repairMs,
				"workflow.run_ahead.repairs_retained": G.repairsRetained,
				"workflow.run_ahead.repair_reads": G.repairReads,
				"workflow.run_ahead.contexts_max": G.contextsMax
			});
		};
		function _o(e, t) {
			if (U$1.size === 0 || gr$1) return;
			let n = [...ua$1.keys()], r = sh(e, {
				sensitiveHookIds: { has: (e) => n.some((t) => t.sensitiveHookIds.has(e)) },
				selfStepIds: { has: (e) => pe(e) || !fe.has(e) && n.some((t) => t.selfStepIds.has(e)) }
			}, (e) => function(e) {
				let t = X(e.eventId);
				if (t !== null && ed.has(t)) {
					let n = U$1.get(t)?.event;
					return n !== void 0 && n.eventType === e.eventType && n.correlationId === e.correlationId;
				}
				return t !== null && uf.has(t) ? !0 : J?.events.some((t) => t.eventId === e.eventId) ?? !1;
			}(e) || e.eventType.startsWith(`step_`) && e.correlationId !== void 0 && pe(e.correlationId, e));
			if (!r) return;
			G.hazardStops++, ho(), m.error(`Run-ahead stopped: an event that could change the workflow landed below a speculative write`, {
				possibleLogCorruption: !0,
				reason: r,
				source: t,
				eventType: e.eventType,
				eventId: e.eventId,
				correlationId: e.correlationId,
				speculativeSlots: [...ed]
			});
			let i = new oh(r);
			q.stopDecisions(i, us), W$1 ??= i, z$1();
		}
		let rs = /* @__PURE__ */ new Set(), as = new sg(N$2);
		function us(e) {
			return e.every((e) => {
				if (e.eventType !== `step_completed` && e.eventType !== `step_failed` && e.eventType !== `step_retrying`) return !1;
				let t = e.correlationId;
				if (t === void 0) return !1;
				if (rs.has(t)) return !0;
				let n = (e) => e?.eventType === `step_started` && e.correlationId === t && !y.has(e);
				return (J?.events.some(n) ?? !1) || ot.some((e) => n(e.event)) || au$1.some((e) => n(e.event));
			});
		}
		async function ps() {
			for (; U$1.size > 0;) await Promise.allSettled([...U$1.values()].map((e) => e.settled));
		}
		async function ms() {
			let e = q.hasQueuedWork || U$1.size > 0;
			hm$1.debug(`World error; draining queued in-band writes before deciding more`, {
				workflowRunId: N$2,
				queuedWrites: q.hasQueuedWork,
				speculativeWrites: U$1.size,
				inlineStepsRunning: le.size
			}), D.pause();
			try {
				await q.drain(ps);
			} finally {
				D.resume();
			}
			return p?.setAttributes(np(so$1)), e;
		}
		async function hs() {
			if (await ps(), W$1 !== void 0) throw W$1;
			return q.assertActive(), ua$1.clear(), Z$2 ? `repair` : `clean`;
		}
		async function tc() {
			if (Z$2) {
				if (await ps(), W$1 !== void 0) throw W$1;
				await lc();
			}
		}
		async function lc() {
			let e = Date.now();
			if (await q.idle(), await ps(), Z$2 = !1, ed.clear(), de(J, `The event log is loaded to repair run-ahead`), y.size > 0) for (let e = J.events.length - 1; e >= 0; e--) y.has(J.events[e]) && J.events.splice(e, 1);
			y.clear();
			let t = [...au$1.splice(0), ...ot.splice(0)], n = !0;
			for (let e of t) {
				if (e.hasMore) {
					n = !1;
					continue;
				}
				let t = [...e.events ?? [], ...e.event ? [e.event] : []];
				for (let e of t) la(e);
				if (e.event) {
					let t = X(e.event.eventId);
					t !== null && uf.add(t);
				}
				Y$2(J.events).merge(t);
			}
			let r = !n || Y$2(J.events).slotGap() !== void 0;
			if (r && (G.repairReads++, await cp()), function(e) {
				for (let [t, n] of e) {
					let e = X(t), r = X(n);
					if (e !== null && r !== null && r < e) return !0;
				}
				return !1;
			}(ga) && (F$1 = null), F$1) {
				let e = new Set(ro);
				io = {
					aliases: new Map(ga),
					admitBelow: (t) => function(e, t) {
						switch (e.eventType) {
							case `hook_received`:
							case `hook_disposed`:
							case `hook_conflict`: return e.correlationId !== void 0 && !t.has(e.correlationId);
							case `attr_set`:
							case `noop`: return !0;
							default: return !1;
						}
					}(t, e)
				};
			}
			hm$1.debug(`Run-ahead repaired`, {
				workflowRunId: N$2,
				writes: t.length,
				readLog: r,
				rebased: io !== void 0
			}), ga.clear(), ro.clear(), G.repairMs += Date.now() - e, ho();
		}
		function dc(e, t, n) {
			let r = /* @__PURE__ */ new Date(), i = uo(), a = ai(((e) => e === void 0 || si.has(e) ? 0 : eo$3.get(e) ?? 0)(e.correlationId)), o = {
				...e,
				runId: N$2,
				eventId: ef$1(i),
				createdAt: r,
				...a
			};
			ed.add(i), y.add(o), rd.add(o), e.correlationId && ci$1.add(e.correlationId);
			let s = oo(n), c = q.createAhead(e, {
				...t,
				...hl(),
				resolveData: "skip-step-inputs",
				occurredAt: r,
				...a
			}, (e) => {
				let t = e.event;
				for (let t of e.events ?? []) _o(t, `skipped-slot report`);
				if (!t || +new Date(t.createdAt) != +r) throw dh(d$1), new oh(`the World does not record an in-band write at its occurredAt`);
				ea$2(t, a.consumedThrough), X(t.eventId) !== i && (ga.set(o.eventId, t.eventId), lo(`outcome`));
			}).then((e) => {
				s(), ed.delete(i), U$1.delete(i), Z$2 ? au$1.push(e) : (y.delete(o), ot.push(e)), z$1();
			}, (e) => {
				s(), U$1.delete(i), W$1 === void 0 && (G.failureStops++, ho()), W$1 ??= e, z$1();
			});
			return U$1.set(i, {
				event: o,
				settled: c
			}), { event: o };
		}
		let rl = gn + _n, ul = cf(), fl = new cm(), pl = async (e) => {
			if (!d$1.events.subscribe || !J) return !1;
			let t = a0(J.events, e), n = om({
				work: t,
				nextWaitAtMs: l0(J.events, ft).nextTimerAtMs,
				nowMs: Date.now(),
				capMs: rl - ul
			});
			if (!n) return !1;
			let { untilMs: r } = n;
			if (ar(), !ht?.isLive) return hm$1.debug(`Not lingering: live event feed is down`, { workflowRunId: N$2 }), !1;
			n.forWait && (await gd(J.events), await dd(J.events));
			let i = sm(n, t), a$1 = Date.now(), o = () => {
				let e = Date.now() - a$1;
				return p?.setAttributes(fl.add(i, e)), e;
			};
			D.pause();
			try {
				for (;;) {
					let e = r - Date.now();
					if (e <= 0) break;
					let t;
					if (await Promise.race([nr$1(), new Promise((n) => {
						t = setTimeout(n, a(e));
					})]), clearTimeout(t), pn(), dt$1.some((e) => !he(e)) || c0(J.events, Date.now(), st, ut).length > 0) return hm$1.debug(`Lingering delivery resumed`, {
						workflowRunId: N$2,
						kind: i,
						lingeredMs: o()
					}), !0;
					if (!ht?.isLive) return hm$1.debug(`Lingering delivery ended: live event feed went down`, {
						workflowRunId: N$2,
						kind: i,
						lingeredMs: o()
					}), !1;
				}
			} finally {
				D.resume();
			}
			return hm$1.debug(`Lingering delivery found no new work`, {
				workflowRunId: N$2,
				kind: i,
				lingeredMs: o()
			}), !1;
		}, ml = async () => {
			if (!J) return !1;
			let e = tm();
			if (e <= 0) return !1;
			let t = Date.now(), n = Math.min(t + e, rl - ul), r = s0(J.events).filter((e) => e.kind === `rate` && e.resumeAtMs > t && e.resumeAtMs + 15 <= n).map((e) => e.resumeAtMs);
			if (r.length === 0) return !1;
			let i = Math.min(...r) + 15;
			await gd(J.events), await dd(J.events), d$1.events.subscribe && ar(), hm$1.debug(`Waiting in process for a rate limit slot`, {
				workflowRunId: N$2,
				waitMs: i - t
			}), D.pause();
			try {
				for (;;) {
					let e = i - Date.now();
					if (e <= 0) break;
					let n;
					await Promise.race([nr$1(), new Promise((t) => {
						n = setTimeout(t, a(e));
					})]), clearTimeout(n), pn();
					let r = Date.now();
					if (dt$1.some((e) => !he(e)) || c0(J.events, r, st, ut).some((e) => e.kind !== `rate`)) {
						hm$1.debug(`In-process rate limit wait ended early`, {
							workflowRunId: N$2,
							waitedMs: r - t
						});
						break;
					}
				}
			} finally {
				D.resume();
			}
			return !0;
		}, gl = (e) => {
			if (lp === void 0) return;
			let t = t1(e);
			if (t >= lp) throw lh(e);
			t0({
				runId: N$2,
				workflowName: b$1,
				eventCount: t,
				limit: lp,
				isQuickJS: !1
			});
		};
		try {
			for (;;) {
				if (rr$1++, de(J, `The event log is loaded in the loop`), D.isExhausted()) {
					await c1({
						runId: N$2,
						workflowName: b$1,
						requestId: C,
						attempt: s.attempt,
						limitMs: D.configuredLimitMs,
						slotSnapshot: hl(),
						runSpecVersion: n.specVersion,
						writeEvent: (e, t) => op(e, t),
						namespace: o
					});
					return;
				}
				if (Date.now() >= rl && le.size === 0) {
					hm$1.info(`Invocation deadline reached, handing the run to the next delivery`, {
						workflowRunId: N$2,
						loopIteration: rr$1,
						elapsedMs: Date.now() - gn
					}), t.exit = `deadline`, await am();
					return;
				}
				let e = 0;
				try {
					if (q.drainDue && await ms(), await tc(), tr(), await tc(), md && (await cp(), await tc()), de(J, `The event log is loaded in the loop`), cl(J.events, N$2)) {
						cd(d$1, N$2);
						return;
					}
					let t = c0(J.events, Date.now(), st, ut);
					if (t.length > 0 && (U$1.size > 0 || Z$2)) {
						if (await hs() === `repair` && await lc(), await q.idle(), tr(), await tc(), md && (await cp(), await tc()), de(J, `The event log is loaded in the loop`), cl(J.events, N$2)) {
							cd(d$1, N$2);
							return;
						}
						t = c0(J.events, Date.now(), st, ut);
					}
					t.length > 0 && await _d(af({
						openWaits: s0(J.events),
						completing: t.map((e) => e.correlationId)
					}).filter((e) => !to$1.has(e.correlationId)));
					let n = /* @__PURE__ */ new Map();
					for (let [e, r] of t.entries()) {
						if ((r.kind === `rate` || r.kind === `lock`) && !n.has(r)) for (let i of t.slice(e)) {
							if (i.kind !== r.kind) break;
							st.delete(i.correlationId);
							let e = i.kind === `rate` ? tf(i) : df(i);
							e.catch(() => {}), n.set(i, e);
						}
						st.delete(r.correlationId);
						let i = r.kind === `rate` || r.kind === `lock` ? await n.get(r) : await sp({
							eventType: `wait_completed`,
							specVersion: 9,
							correlationId: r.correlationId,
							eventData: { resumeAt: r.resumeAt }
						}, { requestId: C });
						i !== void 0 && id(Y$2(J.events), ep(i)).type === `reload` && (F$1 = null, await Q());
					}
					if (de(J, `The event log is loaded in the loop`), t.length > 0 && await dd(J.events, `other-chains`), U$1.size > 0 && (_e > 0 || Y$2(J.events).slotGap() !== void 0) && (await hs() === `repair` && await lc(), await q.idle(), tr(), await tc()), Y$2(J.events).slotGap() !== void 0) {
						let e = await ta(N$2, {
							events: J.events,
							cursor: J.cursor
						}, { specVersion: 9 });
						if (e.log.events !== J.events && (F$1 = null), J = {
							events: e.log.events,
							cursor: e.log.cursor
						}, e.gap !== void 0) throw new ae(`Event log for run ${N$2} has a hole at slot ${e.gap.firstMissingSlot}: ${e.gap.missingCount} of the ${e.gap.maxSlot} slots up to the log's maximum hold no event.`);
					}
					if (cl(J.events, N$2)) {
						cd(d$1, N$2);
						return;
					}
					if (ci$1.size > 0) {
						let e = await ad($);
						if (e.type === `return`) return e.result;
						e.type === `reload-full` && await tu();
						continue;
					}
					gl(J.events);
					let r = J.events;
					nv({
						runId: N$2,
						workflowName: b$1,
						events: r,
						eventCount: () => t1(r)
					}), fv({
						runId: N$2,
						workflowName: b$1,
						events: J.events
					}), hm$1.debug(`Starting workflow execution`, {
						workflowRunId: N$2,
						loopIteration: rr$1,
						eventCount: J.events.length,
						executionMode: F$1 ? `retained` : `replay`
					}), e = Date.now(), A$3 && (A$3.replayStartedAtMs ??= e);
					let i = ca($);
					de(i, `Node workflow replay requires payload preparation`);
					let a = i.prewarm($, J.events);
					hf = Y$2(J.events).maxSlot() ?? 0;
					let o = io;
					io = void 0;
					let s = gf(J.events), c = F$1 ? await dc$2(F$1, s, o) : { type: `replay` };
					o && c.type !== `replay` && (G.repairsRetained++, ho());
					let l = F$1 !== null && c.type !== `replay`;
					if (c.type === `replay`) {
						F$1 = null;
						let e = li($);
						de(e || P$3, `Node workflow replay requires compiled scripts`), c = await uc$2({
							workflowCode: j$3,
							workflowRun: $,
							events: s,
							encryptionKey: await pi.value,
							replayPayloadCache: i,
							...e ?? P$3 ? { compiledWorkflowScripts: await (e ?? P$3) } : {},
							worldCapabilities: d$1.capabilities,
							drainPendingQueue: c_(d$1, (e, t) => op(e, t)),
							startHook: _2({
								events: J.events,
								workflowRun: $,
								runInput: I$2
							})
						});
					}
					if (await a, c.type === `completed`) {
						pr.activate();
						let e;
						try {
							e = await sp({
								eventType: `run_completed`,
								specVersion: 9,
								eventData: { output: c.output }
							}, { requestId: C });
						} catch (e) {
							if (j.is(e) || P.is(e)) {
								hm$1.info(`Tried completing workflow run, but run has already finished.`, {
									workflowRunId: N$2,
									message: e.message
								});
								return;
							}
							throw e;
						}
						cd(d$1, N$2);
						let t = e.run?.status;
						if (t !== void 0 && t !== `completed`) {
							hm$1.info(`Run reached another terminal state first; not dispatching completion hooks`, {
								workflowRunId: N$2,
								status: t
							});
							return;
						}
						await h_$1(d$1, e.run ?? $ ?? N$2, b$1), p?.setAttributes({ ...nr(`completed`) });
						return;
					}
					pr.activate();
					let u = c.suspension;
					F$1 = c.session, A$3 && u.stepCount > 0 && (A$3.nextStepEncounteredAtMs ??= Date.now());
					let m = uu(u.stepCount, u.hookCount, u.waitCount);
					if (m && hm$1.debug(m), q.drainDue && await ms()) {
						F$1 = null, io = void 0;
						continue;
					}
					let h = await gu(u, $, J, Date.now() - e, l);
					if (h.type === `return`) return h.result;
					h.type === `reload-full` ? await tu() : h.type === `reload` ? (h.retainSession || (F$1 = null), await cp()) : h.retainSession || (F$1 = null);
				} catch (t) {
					if (mf.is(t) || q.isSuperseded || sl || oh.is(t) || oh.is(q.stopCause) || W$1 !== void 0) throw t;
					if (ea(t) || ua(t)) throw m.warn(`Transient world error during replay; redelivering via queue instead of failing the run`, {
						errorName: t instanceof Error ? t.name : `UnknownError`,
						errorMessage: t instanceof Error ? t.message : String(t),
						deliveryAttempt: s.attempt
					}), t;
					if (oe.is(t)) {
						let e = rp(t);
						if (e.type === `fail`) return await ig(e.error, j$3, {
							count: e.divergenceCount,
							eventIds: e.divergenceEventIds
						}, e.logFields);
						if (await ps(), W$1 !== void 0) throw W$1;
						Z$2 && await lc(), F$1 = null, io = void 0, await Q();
						continue;
					}
					return await fh(t) ? void 0 : (e > 0 && pr.activate(), await ig(t, j$3));
				}
			}
		} finally {
			await sr$1();
		}
		async function tu() {
			if (await ps(), W$1 !== void 0) throw W$1;
			Z$2 ? await lc() : (F$1 = null, await Q());
		}
		async function gu(e, n, r, a, o) {
			let c = (n.specVersion ?? 0) >= 5, l = e.attributeCount > 0, u = r.events.slice(), f = e.items.filter((e) => e.type !== `step` && e.type !== `wait`), m = e.items.some((e) => e.type === `hook` && !e.hasCreatedEvent && e.hasConflictAwaiter === !0);
			if (W$1 !== void 0) throw W$1;
			q.assertActive();
			let h = i0(u).filter((e) => e.runnableInline && !ue.has(e.correlationId)), g$2 = !m && lf({
				nowMs: Date.now(),
				deadlineMs: rl,
				marginMs: ul
			}), _ = g$2 ? Math.max(0, E() - h.length - le.size) : 0, X$1 = e.items.flatMap((e) => e.type === `step` && !e.hasCreatedEvent ? [e.correlationId] : []), b = /* @__PURE__ */ new Set([
				...[...ue].filter((e) => pe(e)),
				...h.map((e) => e.correlationId),
				...X$1.slice(0, _)
			]), x = !m && h.length > 0 || g$2 && _ > 0 && X$1.length > 0, ee = U(Date.now(), rl), S = t$2({
				items: e.items,
				observedHookIds: e.observedHookIds,
				selfExecutedStepIds: b,
				speculativeDecisions: gr$1,
				waitDue: s0(u).some((e) => e.resumeAtMs <= ee) || e.items.some((e) => e.type === `wait` && +new Date(e.resumeAt) <= ee)
			}), w, T;
			if (x && (S.inert && !S.speculative ? K.inert++ : (S.speculative && K.speculative++, S.observedHookCount > 0 && K.observedHook++, S.unknownHookCount > 0 && K.unknownHook++, S.abortSignalHookCount > 0 && K.abortSignal++, S.systemHookCount > 0 && K.systemHook++, S.externalStepCount > 0 && K.externalStep++, S.waitDue && K.waitDue++), mr > 0 && S.inert ? (G.runAhead++, w = ch({
				observation: S,
				hookItems: e.items.flatMap((e) => e.type === `hook` ? [e] : []),
				observedHookIds: e.observedHookIds,
				selfStepIds: b,
				speculativeDecisions: gr$1
			})) : mr > 0 && G.drained++, ho()), !S.inert && (U$1.size > 0 || Z$2)) {
				if (await hs() === `repair`) return await lc(), {
					type: `continue`,
					retainSession: !1
				};
				if (tr(), J && J.events.some((e) => {
					let t = X(e.eventId);
					return t !== null && t > hf && !uf.has(t) && !ed.has(t) && e.eventType !== `noop`;
				})) return {
					type: `continue`,
					retainSession: !0
				};
			}
			if (f.length > 0) try {
				T = await s_({
					suspension: Object.assign(Object.create(Object.getPrototypeOf(e)), e, {
						items: f,
						steps: f
					}),
					world: d$1,
					run: n,
					span: p,
					requestId: C,
					creatorMessageId: gt,
					eventLog: r,
					replayRecoveryReporter: pr,
					forceClaimVictimWakes: ir,
					writeEvent: (e, t) => op(e, t)
				});
			} catch (e) {
				if (mf.is(e) || !B.is(e)) throw e;
				return {
					type: `return`,
					result: await ig(e, j$3)
				};
			}
			if (T && T.hookConflictCorrelationIds.length > 0) {
				let e = T.hookConflictCorrelationIds.filter((e) => !ce.has(e));
				if (e.length > 0) {
					for (let t of e) ce.add(t);
					return {
						type: `continue`,
						retainSession: !0
					};
				}
				return t.exit = `hook-conflict`, await am(), {
					type: `return`,
					result: void 0
				};
			}
			if (T && T.resolvedRateCorrelationIds.length > 0) {
				let e = T.resolvedRateCorrelationIds.filter((e) => !ce.has(e));
				if (e.length > 0) {
					for (let t of e) ce.add(t);
					return {
						type: `continue`,
						retainSession: !0
					};
				}
			}
			if (T && T.resolvedLockCorrelationIds.length > 0) {
				let e = T.resolvedLockCorrelationIds.filter((e) => !ce.has(e));
				if (e.length > 0) {
					for (let t of e) ce.add(t);
					return {
						type: `continue`,
						retainSession: !0
					};
				}
			}
			if (l) return {
				type: `reload`,
				retainSession: !0
			};
			if (T && T.awaitedHookCorrelationIds.length > 0) {
				let e = T.awaitedHookCorrelationIds.filter((e) => !ce.has(e));
				if (e.length > 0) {
					for (let t of e) ce.add(t);
					return {
						type: `continue`,
						retainSession: !0
					};
				}
			}
			let E$2 = i0(u), D = E$2.filter((e) => e.runnableInline && !ue.has(e.correlationId)), te = !m && lf({
				nowMs: Date.now(),
				deadlineMs: rl,
				marginMs: ul
			}), ne = te ? Math.max(0, E() - D.length - le.size) : 0;
			cl$1 && e.items.some((e) => e.type !== `step` && e.type !== `attribute`) && (cl$1 = !1);
			let O = !1, k = await I({
				suspension: e,
				run: n,
				writer: q,
				onCommitted: (e) => {
					O ? ot.push(e) : _f(e);
				},
				eventCount: () => hl().eventCount,
				encryptionKey: await pi.value,
				compression: c,
				creatorMessageId: gt,
				inlineSlots: ne,
				requestId: C
			}), re = k.steps.every((e) => ag(e.stepName)), ie = cl$1 && te && re && k.steps.length > 0 && k.failedCount === 0 && k.waitCount === 0 && k.steps.every((e) => e.inline), ae = k.steps.filter((e) => e.inline), oe = !ie && cl$1 && te && k.failedCount === 0 && k.waitCount === 0 && ae.length > 0 && ae.length < k.steps.length && ae.every((e) => ag(e.stepName)), se = (e) => e.createdSteps.flatMap((e) => e.inline ? [] : [{
				correlationId: e.correlationId,
				stepName: e.stepName,
				stepCreatedEventId: e.event?.eventId,
				...e.event ? { stepCreatedAt: new Date(e.event.createdAt) } : {},
				input: e.input
			}]), M, P, F;
			if (w !== void 0 && te && re && !A$1() && q.supportsBatch && k.steps.length > 0 && k.failedCount === 0 && k.waitCount === 0 && k.steps.every((e) => e.inline) && k.events.length <= 16 && k.events.reduce((e, t) => e + H(t), 0) <= 524288 && ta$2(k.steps.slice(1).map((e) => e.correlationId)) && w) {
				let e = function(e, t) {
					de(J, `The event log is loaded to run ahead`);
					let n = /* @__PURE__ */ new Date(), r = uo(), i = ai(), a = e.map((e, t) => ({
						...e,
						runId: N$2,
						eventId: ef$1(r + t),
						createdAt: n,
						...i
					}));
					for (let t of e) t.correlationId && si.add(t.correlationId);
					let o = oo(t), s = Date.now(), c, l = (t) => {
						c = new Set(t.results.flatMap((e) => e.error === void 0 && e.event.eventType === `step_started` && e.event.correlationId ? [e.event.correlationId] : []));
						for (let e of t.events ?? []) _o(e, `skipped-slot report`);
						t.results.forEach((t, o) => {
							if (t.error === void 0 && t.event.eventType === `step_started` && t.event.correlationId && rs.add(t.event.correlationId), t.error !== void 0) throw new oh(`a speculative ${e[o]?.eventType} was refused (${t.status}: ${t.message})`);
							if (+new Date(t.event.createdAt) != +n) throw dh(d$1), new oh(`the World does not record an in-band write at its occurredAt`);
							if (ea$2(t.event, i.consumedThrough), X(t.event.eventId) !== r + o) {
								let e = a[o];
								e && ga.set(e.eventId, t.event.eventId), lo(`creation`);
							}
						});
					}, u = q.createBatchAhead(e.map((e) => ({
						event: e,
						occurredAt: n,
						...i,
						...e.eventType === `step_started` ? { computeInstanceId: t1$1() } : {}
					})), {
						...hl(),
						...C ? { requestId: C } : {}
					}, l).then((e) => {
						o(), a.forEach((e, t) => {
							ed.delete(r + t), U$1.delete(r + t);
						});
						{
							let t = [], n = !0;
							for (let r of e.results) r.error === void 0 && (t.push({
								event: r.event,
								...n ? {
									events: e.events,
									hasMore: e.hasMore
								} : {}
							}), n = !1);
							if (Z$2) au$1.push(...t);
							else {
								for (let e of a) y.delete(e);
								ot.push(...t);
							}
						}
						z$1();
					}, (e) => {
						o(), a.forEach((e, t) => {
							U$1.delete(r + t);
						}), as.batchFailed({
							starts: a.flatMap((e) => {
								if (e.eventType !== `step_started` || !e.correlationId) return [];
								let t = e.eventData;
								return [{
									stepId: e.correlationId,
									stepName: t?.stepName,
									attempt: t?.attempt
								}];
							}),
							answered: c,
							error: e
						}), W$1 === void 0 && (G.failureStops++, ho()), W$1 ??= e, z$1();
					}), f = /* @__PURE__ */ new Map();
					return a.forEach((e, t) => {
						ed.add(r + t), y.add(e), rd.add(e), U$1.set(r + t, {
							event: e,
							settled: u
						}), la(e), e.eventType === `step_started` && e.correlationId && f.set(e.correlationId, {
							event: e,
							postSentAtMs: s,
							completedAtMs: s
						});
					}), Y$2(J.events).merge(a), f;
				}(k.events, w);
				M = {
					createdSteps: [],
					failedStepCorrelationIds: /* @__PURE__ */ new Set(),
					createdWaits: [],
					serializationBlockerCount: k.serializationBlockerCount,
					serializationBlockers: k.serializationBlockers
				}, P = k.steps.map((t) => {
					let n = e.get(t.correlationId);
					return n ? {
						...t,
						started: n
					} : t;
				});
			} else if (ie) {
				O = !0, (F = k.commit().then((e) => {
					if (e.createdSteps.length < k.steps.length) throw new g(`A step_created of an inline step started ahead of its commit was not committed`, { status: 503 });
					return new Map(e.createdSteps.map((e) => [e.correlationId, e]));
				})).catch(() => {});
				let e = F.then(() => {}, () => {});
				et.add(e), e.then(() => et.delete(e)), M = {
					createdSteps: [],
					failedStepCorrelationIds: /* @__PURE__ */ new Set(),
					createdWaits: [],
					serializationBlockerCount: k.serializationBlockerCount,
					serializationBlockers: k.serializationBlockers
				}, P = k.steps;
			} else if (oe) {
				O = !0;
				let e = k.commitInChunks((e) => it(ud(n, se(e))));
				nt.add(e.queued), e.queued.then(() => nt.delete(e.queued)), it(e.first.then((e) => ud(n, se(e)))), it(e.rest), (F = e.first.then((e) => {
					let t = new Map(e.createdSteps.flatMap((e) => e.inline ? [[e.correlationId, e]] : []));
					if (ae.some((e) => !t.has(e.correlationId))) throw new g(`A step_started of an inline step started ahead of its commit was not committed`, { status: 503 });
					return t;
				})).catch(() => {}), M = {
					createdSteps: [],
					failedStepCorrelationIds: /* @__PURE__ */ new Set(),
					createdWaits: [],
					serializationBlockerCount: k.serializationBlockerCount,
					serializationBlockers: k.serializationBlockers
				}, P = ae;
			} else if (q.supportsBatch && k.events.length > 16 && k.failedCount === 0 && k.waitCount === 0) {
				let e = k.commitInChunks((e) => it(ud(n, se(e))));
				nt.add(e.queued), e.queued.then(() => nt.delete(e.queued)), M = await e.first, O = !0, P = M.createdSteps.filter((e) => e.inline), it(e.rest);
			} else await hd(k.events), M = await k.commit(), P = M.createdSteps.filter((e) => e.inline);
			if (M.failedStepCorrelationIds.size > 0) return {
				type: `reload`,
				retainSession: !1
			};
			let I$1 = M.serializationBlockerCount + (T?.serializationBlockerCount ?? 0), L = al$1({
				suspension: e,
				serializationBlockerCount: I$1,
				invocationContinuation: !0
			}), de$1 = L.retain;
			L.retain || hm$1.debug(`Retained VM not kept`, {
				workflowRunId: N$2,
				workflowVmRetentionReason: L.reason,
				...I$1 > 0 ? ol$1([...M.serializationBlockers, ...T?.serializationBlockers ?? []].slice(0, 5), I$1) : {}
			});
			let fe = mn(u), me = [];
			for (let e of M.createdSteps) e.inline || me.push({
				correlationId: e.correlationId,
				stepName: e.stepName,
				stepCreatedEventId: e.event?.eventId,
				...e.event ? { stepCreatedAt: new Date(e.event.createdAt) } : {},
				input: e.input
			});
			for (let e of E$2) fe.has(e.correlationId) && (pa.has(e.correlationId) || (hn(e.correlationId), me.push({
				correlationId: e.correlationId,
				stepName: e.stepName,
				resent: !0,
				stepCreatedEventId: e.createdEventId,
				...e.createdAt ? { stepCreatedAt: e.createdAt } : {},
				...e.inline || e.starts > 0 ? { stepAttempt: e.starts + 1 } : {}
			})));
			let he = te && P.length > 0 || !m && D.length > 0, _e;
			!he && me.length > 0 && (_e = u1(A$3)) && (A$3 = void 0);
			let tt = [];
			if (te) for (let e of P) {
				let t = e1(e.started), n = F;
				tt.push({
					correlationId: e.correlationId,
					stepName: e.stepName,
					input: e.input,
					attempt: 1,
					...t ? { started: t } : {},
					...e.startRefusal ? { startRefusal: e.startRefusal } : {},
					...n ? { startAfter: g_(n.then((t) => {
						let n = t.get(e.correlationId);
						if (n?.startRefusal) throw n.startRefusal;
						return e1(n?.started);
					})) } : {}
				});
			}
			if (!m) for (let e of D) {
				e.starts > 0 && hm$1.debug(`Re-running an open inline step`, {
					workflowRunId: N$2,
					correlationId: e.correlationId,
					starts: e.starts,
					messageId: s.messageId,
					deliveryCount: s.deliveryCount,
					attempt: s.attempt,
					requestId: C,
					loopIteration: rr$1
				});
				let t = u.find((t) => t.eventId === e.createdEventId), n = t?.eventType === `step_created` || t?.eventType === `step_started` ? t.eventData?.input : void 0;
				if (tt.push({
					correlationId: e.correlationId,
					stepName: e.stepName,
					createdEventId: e.createdEventId,
					...n === void 0 ? {} : { input: n },
					attempt: e.starts + 1,
					...e.firstStartedAt ? { firstStartedAt: e.firstStartedAt } : {},
					...e.lastStartedAt ? { lastStartedAt: e.lastStartedAt } : {}
				}), e.starts > 0) {
					let t = rg({
						events: u,
						stepId: e.correlationId,
						nowMs: Date.now()
					});
					t !== void 0 && (tt[tt.length - 1].lostLock = t);
				}
			}
			let R = ud(n, me, void 0, _e);
			if (tt.length > 0 && me.length > 0 ? it(R) : await R, tt.length > 0) {
				let t = mv({
					events: u,
					invocationStartedClean: fp === !0,
					runCreatedAtMs: dn(N$2) ?? (ec ? void 0 : +n.createdAt),
					runStartedReceivedAtMs: mp,
					replayMs: a,
					preStepBlockingMs: nm,
					preStepBlockingBeforeAttrMs: void 0,
					suspensionHasWaits: e.waitCount > 0,
					suspensionCreatedHooks: e.hookCount > 0,
					turbo: ec,
					retained: o
				});
				nm += T?.hookCreationMs ?? 0;
				let r = await td(n, tt, t, w);
				return r.type === `continue` ? {
					type: `continue`,
					retainSession: de$1
				} : r;
			}
			if (le.size > 0 || ge.length > 0) {
				let e = await ad(n);
				return e.type === `continue` ? {
					type: `continue`,
					retainSession: de$1
				} : e;
			}
			for (; et.size > 0;) await Promise.allSettled([...et]);
			if (rt !== void 0) throw rt;
			tr();
			let at = M.createdSteps.length > 0 || M.createdWaits.length > 0 || T !== void 0 && f.length > 0;
			if (U$1.size > 0 || Z$2) {
				if (await hs() === `repair`) return await lc(), {
					type: `continue`,
					retainSession: !1
				};
				tr();
			}
			return at && await cp(), de(J, `The event log is loaded on suspend`), J.events.some((e) => {
				let t = X(e.eventId);
				return t !== null && t > hf && !uf.has(t) && e.eventType !== `noop`;
			}) ? {
				type: `continue`,
				retainSession: !1
			} : await ml() || await pl(e.observedHookIds) ? {
				type: `continue`,
				retainSession: de$1
			} : (await gd(J.events), await dd(J.events), sd(d$1, N$2, {
				slot: Y$2(J.events).maxSlot() ?? 0,
				...l0(J.events),
				...s0(J.events).some((e) => e.kind === `lock`) && { waitsOnLock: !0 }
			}), {
				type: `return`,
				result: void 0
			});
		}
		async function td(e, t, n, r) {
			de(J, `The event log is loaded for inline steps`);
			let i = cl$1 || r !== void 0;
			ar();
			let a = A$3;
			A$3 = void 0;
			let o = await pi.value, s = !0;
			for (let c of t) {
				if (ue.has(c.correlationId)) continue;
				ue.add(c.correlationId);
				let t = s;
				s = !1;
				let l$5 = (async () => {
					let s = c.input ?? await od(c.createdEventId);
					return mg(N$2, c.correlationId, () => dg({
						stateContext: sa?.stateContext,
						world: d$1,
						createEvent: async (e, t) => {
							if (e.eventType === `step_retrying` && fe.set(c.correlationId, e.eventData.attempt ?? c.attempt), e.eventType === `step_completed` || e.eventType === `step_failed` || e.eventType === `step_retrying`) for (; nt.size > 0;) await Promise.all([...nt]);
							if (r && !ri.has(c.correlationId) && !(gr$1 && q.awaitedWritesInFlight > 0) && (e.eventType === `step_completed` || e.eventType === `step_failed`)) {
								if (!ta$2([c.correlationId])) for (G.depthCap++, ho(); !ta$2([c.correlationId]) && !Z$2 && W$1 === void 0 && !q.isStopped && U$1.size > 0;) await Promise.race([...U$1.values()].map((e) => e.settled));
								if (ta$2([c.correlationId])) return dc(e, t, r);
							}
							_e++;
							let n;
							try {
								n = await q.create(ef(e, gt), {
									...t,
									...hl(),
									resolveData: "skip-step-inputs"
								});
							} finally {
								_e--;
							}
							return ot.push(n), n;
						},
						onOwnRunWrite: () => ri.add(c.correlationId),
						workflowRunId: N$2,
						workflowDeploymentId: e.deploymentId,
						workflowName: b$1,
						workflowStartedAt: dp,
						rootRunId: oa(e.attributes, N$2),
						requestId: C,
						stepId: c.correlationId,
						stepName: c.stepName,
						encryptionKey: o,
						runSpecVersion: e.specVersion,
						attempt: c.attempt,
						...c.lostLock ? { lostLock: c.lostLock } : {},
						...c.firstStartedAt ? { firstStartedAt: c.firstStartedAt } : {},
						...c.lastStartedAt ? { lastStartedAt: c.lastStartedAt } : {},
						input: s,
						...c.started ? { started: c.started } : {},
						...c.startRefusal ? { startRefusal: c.startRefusal } : {},
						forceOptimisticStart: i && c.attempt === 1 && !q.drainDue,
						...hc ? { runReadyBarrier: hc } : {},
						...c.startAfter ? { startAfter: c.startAfter } : {},
						beforeBody: () => q.assertActive(),
						onBodyEntered: () => {
							as.bodyEntered(c.correlationId);
						},
						retryOutlivesMessage: (e) => pg({
							messageCreatedAt: /* @__PURE__ */ new Date(),
							retentionSeconds: fg(l(c.stepName)?.maxRetries ?? 3),
							retryAtMs: e
						}),
						...a ? { resumeTracking: a } : {},
						...t && n ? { latencyTracking: n } : {}
					}), `debug`);
				})().then((e) => {
					ge.push({
						spec: c,
						outcome: {
							status: `fulfilled`,
							value: e
						}
					});
				}, (e) => {
					ge.push({
						spec: c,
						outcome: {
							status: `rejected`,
							reason: e
						}
					});
				});
				le.set(c.correlationId, l$5.finally(() => {
					le.delete(c.correlationId), z$1();
				}));
			}
			return ad(e);
		}
		async function ad(e) {
			J && await dd(J.events), D.pause();
			try {
				for (; await nr$1(), !(ge.length > 0 || W$1 !== void 0 || dt$1.some((e) => !he(e)) || J && c0(J.events, Date.now(), void 0, ut).length > 0 || le.size === 0););
				for (; et.size > 0;) await Promise.allSettled([...et]);
				if (rt !== void 0) throw rt;
			} finally {
				D.resume();
			}
			if (tr(), W$1 !== void 0) throw W$1;
			let n = ge.splice(0);
			for (let e of n) ci$1.delete(e.spec.correlationId);
			let r = n.flatMap((e) => e.outcome.status === `rejected` ? [e.outcome.reason] : []);
			if (r.length > 0) throw r.find((e) => mf.is(e)) ?? r[0];
			let i = !1;
			for (let t of n) {
				let n = t.spec, r = t.outcome.value;
				if (r.type === `gone`) return ld(d$1, N$2), {
					type: `return`,
					result: void 0
				};
				if (r.type === `throttled`) {
					at = Math.max(at ?? 0, r.timeoutSeconds);
					continue;
				}
				if (r.type === `retry`) {
					fe.has(n.correlationId) || fe.set(n.correlationId, n.attempt), await ud(e, [{
						correlationId: n.correlationId,
						stepName: n.stepName,
						stepAttempt: n.attempt + 1,
						...n.createdEventId ? { stepCreatedEventId: n.createdEventId } : {},
						...n.input ? { input: n.input } : {}
					}], r.timeoutSeconds);
					continue;
				}
				r.type === `completed` && r.hasPendingOps && (sn = !0), de(J, `The event log is loaded after inline steps`);
				let a = r.result.event, o = ng({
					writtenAhead: a !== void 0 && rd.has(a),
					unconfirmed: a !== void 0 && y.has(a),
					slotHeld: a !== void 0 && Y$2(J.events).has(a.eventId)
				});
				Z$2 ? i = !0 : o === `committed` || (o === `displaced` ? (lo(`outcome`), i = !0) : id(Y$2(J.events), ep(r.result)).type === `reload` && (i = !0));
			}
			return at === void 0 ? sn && le.size === 0 ? (t.exit = `pending-stream-ops`, await am(), {
				type: `return`,
				result: void 0
			}) : i ? { type: `reload-full` } : {
				type: `continue`,
				retainSession: !0
			} : le.size > 0 ? ad(e) : {
				type: `return`,
				result: { timeoutSeconds: at }
			};
		}
		async function od(e) {
			if (e === void 0) throw new b(`An inline step has neither an input nor a creation event`);
			let t = await d$1.events.get(N$2, e, {
				resolveData: `all`,
				specVersion: 9
			}), n = t.eventType === `step_created` || t.eventType === `step_started` && r0(t) !== void 0 ? t.eventData?.input : void 0;
			if (n === void 0) throw new b(`Event "${e}" is not a step's creation`);
			return n;
		}
		async function ud(e, t, n, r) {
			if (t.length === 0) return;
			let i = await T$1();
			await o_(d$1, sr(b$1, o), t, (t, a) => a_({
				run: e,
				step: t,
				traceCarrier: i,
				delaySeconds: n,
				...a === 0 && r ? { hookResumeTiming: r } : {}
			}));
			for (let e of t) ao(e.correlationId);
		}
		async function dd(e, t = `all`) {
			await _d(of(function(e) {
				if (nn) return s0(e);
				let t = R$2?.correlationId, n = nf({
					events: e,
					messageId: gt,
					completedWaits: no,
					timerFor: t,
					redelivery: en !== 1
				});
				return s0(e).filter((e) => rf({
					wait: e.event,
					correlationId: e.correlationId,
					timerFor: t,
					ownedChains: n
				}));
			}(e).filter((e) => t === `all` || e.event !== void 0 && sf(e.event) !== gt), gt, R$2?.correlationId).filter((e) => !to$1.has(e.correlationId)));
		}
		async function hd(e) {
			let t = Date.now(), n = e.flatMap((e) => {
				if (e.eventType !== `wait_created` || !e.correlationId) return [];
				let n = +new Date(e.eventData.resumeAt);
				return n > t ? [{
					correlationId: e.correlationId,
					resumeAtMs: n
				}] : [];
			});
			n.length !== 0 && await _d(of([...s0([...J?.events ?? [], ...[...ma.values()].filter((e) => !J?.events.some((t) => t.eventId === e.eventId))]).filter((e) => sf(e.event) === gt), ...n], gt, void 0).filter((e) => !(`event` in e) && !to$1.has(e.correlationId)));
		}
		async function gd(e) {
			if (!tn) return;
			let t = Date.now() + ey() * 1e3;
			await _d(s0(e).filter((e) => e.resumeAtMs <= t && !to$1.has(e.correlationId)), { nearDue: !0 });
		}
		async function _d(e, t) {
			await um.sendAll(e, t);
		}
		async function tf(e) {
			let t = X(e.event.eventId);
			de(t !== null, `A rate_created has a slot id`);
			for (let n = 0;; n++) try {
				return await sp({
					eventType: `rate_acquired`,
					specVersion: 10,
					correlationId: e.correlationId,
					eventData: { createdSlot: t }
				}, { requestId: C });
			} catch (t) {
				let r = em[n];
				if (R.is(t) && r !== void 0 && tm() > 0 && Date.now() + r <= rl - ul) {
					hm$1.debug(`Rate limit slot not due yet by the World clock, retrying`, {
						workflowRunId: N$2,
						correlationId: e.correlationId,
						attempt: n + 1,
						backoffMs: r
					}), await new Promise((e) => setTimeout(e, r));
					continue;
				}
				return await ff(e, t);
			}
		}
		async function df(e) {
			let t = X(e.event.eventId);
			de(t !== null, `A lock_created has a slot id`), lt$1.delete(e.correlationId);
			try {
				return await sp({
					eventType: `lock_acquired`,
					specVersion: 11,
					correlationId: e.correlationId,
					eventData: {
						createdSlot: t,
						...n1$1(d$1) && { lockTicks: !0 }
					}
				}, { requestId: C });
			} catch (t) {
				if (R.is(t)) {
					if (t.retryAt === void 0 && t.lockTick !== void 0) {
						ct.set(e.correlationId, 1 / 0);
						return;
					}
					let n = t.retryAt?.getTime() ?? Date.now() + Math.max(1, t.retryAfter ?? 1) * 1e3;
					ct.set(e.correlationId, n), await pf({
						correlationId: e.correlationId,
						resumeAtMs: m_({
							anchorMs: e.resumeAtMs,
							retryAtMs: n,
							nowMs: Date.now()
						}),
						kind: `lock`
					});
					return;
				}
				if (j.is(t)) {
					F$1 = null, await Q();
					return;
				}
				if (uc(t)) {
					let e = new B(`experimental_lock() claim was refused by the World: ${t instanceof Error ? t.message : String(t)}`);
					throw e.cause = t, e;
				}
				throw t;
			}
		}
		async function ff(e, t) {
			if (R.is(t)) {
				let n = Math.max(1, t.retryAfter ?? 1) * 1e3;
				await pf({
					correlationId: e.correlationId,
					resumeAtMs: Math.max(e.resumeAtMs, Date.now() + n)
				});
			} else if (j.is(t)) F$1 = null, await Q();
			else throw t;
		}
		async function pf(e, t = {}) {
			await um.send(e, t);
		}
		async function tp(e) {
			await Promise.all(pt);
			let t = new Map(fa);
			if (J) {
				let e = mn(J.events);
				for (let n of i0(J.events)) {
					let r = n.correlationId;
					!e.has(r) || t.has(r) || pa.has(r) || (hn(r), t.set(r, {
						correlationId: r,
						stepName: n.stepName,
						resent: !0,
						stepCreatedEventId: n.createdEventId,
						...n.createdAt ? { stepCreatedAt: n.createdAt } : {},
						...n.inline || n.starts > 0 ? { stepAttempt: n.starts + 1 } : {}
					}));
				}
			}
			let n = Date.now(), r = [];
			for (let { retryAfter: i, ...a } of t.values()) {
				let t = {
					...a,
					stepCreatedEventId: a.stepCreatedEventId ?? ha.get(a.correlationId) ?? J?.events.find((e) => e.correlationId === a.correlationId && r0(e) !== void 0)?.eventId
				}, o = i === void 0 ? 0 : Math.max(0, Math.ceil((+i - n) / 1e3));
				o > 0 ? await ud(e, [t], o) : r.push(t);
			}
			await ud(e, r), await dd([...J?.events ?? [], ...[...ma.values()].filter((e) => !J?.events.some((t) => t.eventId === e.eventId))]);
		}
		function rp(e) {
			let t = dr.at(-1), n = dr.length > 0;
			dr.push(e.eventId);
			let r = dr.length, i = F(), a = dr.slice(-(i + 1)), o = {
				errorCode: c.REPLAY_DIVERGENCE,
				divergenceEventId: e.eventId,
				priorDivergenceEventId: t,
				divergenceEventIds: a,
				divergenceCount: r,
				maxRecoveryReplays: i,
				loopIteration: rr$1,
				deliveryAttempt: s.attempt,
				eventLogLength: J?.events.length,
				eventLogLastEventId: J?.events.at(-1)?.eventId,
				isRecoveryReplay: n,
				hasHookInput: L !== void 0,
				hasWaitContinuation: R$2 !== void 0
			};
			return r <= i ? (m.warn(`Workflow replay diverged; replaying again from a fresh load before declaring the event log corrupted`, {
				...o,
				errorMessage: e.message
			}), pr = new t$1(r, a), { type: `recover` }) : {
				type: `fail`,
				divergenceCount: r,
				divergenceEventIds: a,
				logFields: o,
				error: new ae(`Workflow replay diverged ${r} times after ${i} recovery replays; latest divergent event was ${e.eventId}; divergent event ids: ${a.join(`, `)}. Last divergence: ${e.message}`, { cause: e })
			};
		}
	}
	function lh(e, t = 0) {
		return de(lp !== void 0, `The ceiling is known`), new se(t + t1(e), lp, { eventCountIsLowerBound: up });
	}
	async function fh(e) {
		if (!j.is(e) && !P.is(e)) return !1;
		let t = await hh();
		return t.type === `unreadable` || t.type === `read` && !eo$1(t.status) ? !1 : (cd(d$1, N$2), hm$1.info(`Run already finished during replay, skipping`, {
			workflowRunId: N$2,
			...t.type === `read` ? { status: t.status } : { runExpired: !0 },
			message: e.message
		}), !0);
	}
	async function hh() {
		try {
			return {
				type: `read`,
				status: (await d$1.runs.get(N$2, { resolveData: `none` })).status
			};
		} catch (e) {
			if (P.is(e)) return { type: `expired` };
			if (!ea(e)) return { type: `unreadable` };
			throw m.warn(`Transient world error during replay; redelivering via queue instead of failing the run`, {
				errorName: e instanceof Error ? e.name : `UnknownError`,
				errorMessage: e instanceof Error ? e.message : String(e),
				deliveryAttempt: s.attempt
			}), e;
		}
	}
	async function ig(e, t, n, r = {}) {
		let i = await cc(e), a = `unwrapped` in i ? i.unwrapped : e;
		a instanceof Error && p?.recordException?.(a);
		let o = i.name || us(a), s = i.message, c$2 = i.stack || fs(a);
		if (c$2) {
			let e = ie(b$1)?.moduleSpecifier || b$1;
			c$2 = lt(c$2, e, t);
		}
		let u = ta$1(a), m, h, g;
		hm$1.error(`Error while running workflow`, {
			...r,
			workflowRunId: N$2,
			errorCode: u,
			errorName: o,
			errorMessage: s,
			errorStack: c$2,
			errorCause: r$1(a) || void 0
		}), types.isNativeError(a) && c$2 && f1(a, c$2);
		try {
			m = await pi.value;
			let e = m;
			h = await ac(a, {
				...rc(a),
				stack: c$2
			}, (t) => t_$1(t, N$2, e, globalThis, ($?.specVersion ?? 0) >= 5), (e) => hm$1.warn(`Run error could not be serialized, recording it as plain errors`, {
				workflowRunId: N$2,
				message: ds(e)
			})), g = await sp({
				eventType: `run_failed`,
				specVersion: 9,
				eventData: {
					error: h,
					errorCode: u
				}
			}, {
				requestId: C,
				...n === void 0 ? {} : {
					replayDivergenceCount: n.count,
					...e$1(n.eventIds)
				}
			});
		} catch (e) {
			if (j.is(e) || P.is(e)) {
				hm$1.info(`Tried failing workflow run, but run has already finished.`, {
					workflowRunId: N$2,
					message: e instanceof Error ? e.message : String(e)
				});
				return;
			}
			if (di$1(e)) {
				hm$1.error(`Fatal world contract error while recording workflow failure`, {
					workflowRunId: N$2,
					errorCode: c.WORLD_CONTRACT_ERROR,
					error: e instanceof Error ? e.message : String(e)
				});
				return;
			}
			throw e;
		}
		cd(d$1, N$2);
		let _ = g?.run?.status;
		(_ === void 0 || _ === `failed`) && (await g_$1(d$1, g?.run ?? $ ?? N$2, b$1, h, m, u), p?.setAttributes({
			...nr(`failed`),
			...as(u),
			...rs(o),
			...is(s),
			...tf$2(o)
		}));
	}
}
const i1 = {
	countsTowardMaxDeliveries: (e) => e.stepId === void 0,
	async writeMaxDeliveriesFailure(e, t, n, r, i) {
		let a = await Z(t, void 0, { specVersion: 9 }), o = new ap(e, t);
		o.adoptSnapshot(rp(t, a));
		try {
			let s = await o.create({
				eventType: `run_failed`,
				specVersion: 9,
				eventData: n
			}, {
				requestId: r,
				...na(a.events)
			});
			return await pc(e, t, s?.lockHandoffs, i), { run: s?.run };
		} catch (e) {
			if (mf.is(e)) return `superseded`;
			throw e;
		}
	},
	runDelivery: async function(e) {
		let t = {
			handoff: !1,
			lockTickArms: []
		}, n = await r1(e, t);
		return await n1(t.lockTickArms), (t.exit !== void 0 || t.handoff) && (e.span?.setAttributes({
			...t.exit === void 0 ? {} : ho(t.exit.split(`:`, 1)[0] ?? t.exit),
			...go(t.handoff)
		}), hm$1.debug(`Spec 9 delivery ended early`, {
			workflowRunId: e.message.runId,
			exit: t.exit,
			handoff: t.handoff,
			deliveryCount: e.metadata.deliveryCount,
			attempt: e.metadata.attempt,
			messageId: e.metadata.messageId,
			requestId: e.requestId
		})), t.handoff && n === void 0 ? { timeoutSeconds: 0 } : n;
	}
};
export { _p, a_, af, ag, cd, cf, ch, cm, dg, dh, ef, em, fg, gp, h_, hp, i1, ih, l_, lf, lm, m_, md, mf, mg, mh, nf, np, o_, of, oh, om, pd, pg, pp, rf, rg, sd, sf, sg, sh, sm, th, tm };
