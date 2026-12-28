import { A, B as B$1, P, de as de$1, g, j, le as le$1, oe, rt as rt$1, se as se$1 } from "./eve162.mjs";
import { E$1 as E, O, S as S$1, T as T$1, W as W$1, X as X$1, _, _2, _i, _y, aa$2 as aa$1, ag, au, c2, ca as ca$1, ca$2, da as da$1, di$2 as di$1, ds, dt$1, e as e$1, ea$2 as ea$1, ec, em, eo as eo$1, fa, fi, ft, g as g$1, g1, gi, h2, hi, hm, ie, la as la$1, lg, lh, ln as ln$1, ma, mi, n_, na$2 as na$1, ne, nf$1 as nf, nn as nn$1, nn$1 as nn$2, oa$2 as oa$1, pa, pi, r2, sa as sa$1, sa$2, sn as sn$1, sr as sr$1, t_, ta$1 as ta$2, ta$2 as ta$1, tn as tn$1, tr as tr$1, u2, ua$1, ue as ue$1, ui as ui$1, up, uv, v, y$1 as y } from "./eve163.mjs";
import { J as J$1, Z as Z$1, an as an$1, cn, ct as ct$1, dn as dn$1, ie as ie$1, lt as lt$1, on as on$1, re, sn as sn$2, un as un$1 } from "./eve198.mjs";
import { dc, fv, fy, g_, h_, n1, nv, o1, p1, sy, t0, ty, uc } from "./eve195.mjs";
import { I as I$1, R as R$1, ue as ue$2 } from "./eve166.mjs";
import { createHash } from "node:crypto";
import { $ as $$1, A as A$1, D, F, G as G$1, J as J$2, M, O as O$1, P as P$1, Q as Q$1, T as T$2, V as V$1, W as W$2, Y as Y$1, Z as Z$2, j as j$1, k, w as w$1 } from "./eve254.mjs";
import { f } from "./eve147.mjs";
import { B as B$2, H as H$1, V as V$2, t } from "./eve200.mjs";
const n = [
	{ name: `encoding` },
	{ name: `headers` },
	{ name: `url` },
	{
		name: `structured-clone`,
		initFn: `qjs_ext_structured_clone_init`
	}
], r$1 = {
	"quickjs.wasm": `5444a33a3abf9aadf00fe54ee345911aef39bce9fa2abf5b272ba4154eee17a4`,
	"encoding.so": `d501aa2a8410ee07c196103f0d169b226ec61c922883713510fd723fe14036c3`,
	"headers.so": `42c847104d6aa8d4666fa41bb74d324c2ee9a4d15c2492fca013b1631232b011`,
	"url.so": `af780a79f1fb131b5e6fa1d6fedc481e265420cf2f254fe966255230f4c1bc62`,
	"structured-clone.so": `0ac5a36c0545c659ba6f9f8de5af11862df84546d151d0f15ec5184c95fd6cb3`
};
function i() {
	let { createRequire: e } = process.getBuiltinModule(`node:module`), { readFile: t } = process.getBuiltinModule(`node:fs/promises`), n, r = `quickjs-wasi`;
	try {
		(n = e(import.meta.url)).resolve(r);
	} catch {
		n = e(`${process.cwd()}/package.json`);
		try {
			n = e(n.resolve(`workflow`));
		} catch {}
		n = e(n.resolve(`@workflow/core`));
	}
	return (e) => t(n.resolve(`${r}/${e}`));
}
async function a(t = i()) {
	let n = await Promise.all(Object.entries(r$1).map(async ([n, r]) => {
		let i = await t(n);
		if (createHash(`sha256`).update(i).digest(`hex`) !== r) throw Error(`QuickJS asset ${n} does not match the installed engine`);
		return [n, i];
	}));
	return Object.fromEntries(n);
}
var S = class {
	slotTracking = !0;
	knownMaxSlot;
	fedMaxSlot;
	unfed = /* @__PURE__ */ new Map();
	speculative = /* @__PURE__ */ new Map();
	onDisplaced;
	cursor;
	cursorPosition;
	constructor(e, t, n, r) {
		this.cursor = t, this.cursorPosition = t === null ? 0 : n, e.length === 0 && r !== void 0 && (this.knownMaxSlot = r, this.fedMaxSlot = r), this.markFed(e);
	}
	resetForFullReplay(e, t, n) {
		this.slotTracking = !0, this.knownMaxSlot = void 0, this.fedMaxSlot = void 0, this.unfed.clear(), this.speculative.clear(), this.markFed(e), n ? this.setPosition(t, e.length) : (this.cursor = t, this.cursorPosition = void 0);
	}
	get eventsThroughCursor() {
		return this.cursorPosition;
	}
	setPosition(e, t) {
		this.cursor = e, this.cursorPosition = t;
	}
	get logCursor() {
		return this.cursor;
	}
	get bufferedCount() {
		return this.unfed.size;
	}
	get highestKnownSlot() {
		return this.knownMaxSlot === void 0 ? this.fedMaxSlot : this.fedMaxSlot === void 0 ? this.knownMaxSlot : Math.max(this.knownMaxSlot, this.fedMaxSlot);
	}
	get tracking() {
		return this.slotTracking;
	}
	get behind() {
		if (!this.slotTracking) return !0;
		if (this.knownMaxSlot === void 0) return !1;
		let e = this.fedMaxSlot ?? 0;
		return this.knownMaxSlot > e;
	}
	snapshotParams() {
		return this.slotTracking && this.knownMaxSlot !== void 0 ? { eventCount: this.knownMaxSlot } : {};
	}
	advanceCursor(e, t) {
		e === null ? t !== 0 && (this.cursorPosition = void 0) : (this.cursor = e, this.cursorPosition = this.cursorPosition === void 0 || t === void 0 ? void 0 : this.cursorPosition + t);
	}
	markFed(e) {
		for (let t of e) {
			let e = this.slotOf(t);
			e !== void 0 && (this.unfed.delete(e), this.fedMaxSlot === void 0 || e > this.fedMaxSlot) && (this.fedMaxSlot = e);
		}
	}
	absorb(e, t = {}) {
		let n = 0;
		e.event && (t.deliverEvent === !0 ? this.queue(e.event) && n++ : this.slotOf(e.event));
		let r = e.events ?? [];
		if (r.length === 0) return {
			queued: n,
			truncated: !1
		};
		if (e.hasMore === !0) return {
			queued: n,
			truncated: !0
		};
		for (let e of r) this.queue(e) && n++;
		return {
			queued: n,
			truncated: !1
		};
	}
	absorbDelta(e, t) {
		if (!this.slotTracking || this.cursor !== e || t.hasMore) return !1;
		for (let e of t.events) this.queue(e);
		return this.queueIsDense() ? (this.advanceCursor(t.cursor, t.events.length), !0) : !1;
	}
	takeContiguous() {
		if (!this.slotTracking) return [];
		let e = [], t = this.fedMaxSlot === void 0 ? 1 : this.fedMaxSlot + 1;
		for (;;) {
			let n = this.unfed.get(t);
			if (n === void 0) break;
			this.unfed.delete(t), e.push(n), t++;
		}
		return e.length > 0 && (this.fedMaxSlot = t - 1), e;
	}
	queueSpeculative(e) {
		if (!this.slotTracking) return !1;
		let t = this.highestKnownSlot, n = [];
		for (let r of e) {
			let e = typeof r.eventId == `string` ? X$1(r.eventId) : null;
			if (e === null || t !== void 0 && e <= t || this.unfed.has(e) || this.speculative.has(e)) return !1;
			n.push([e, r]);
		}
		for (let [e, t] of n) this.speculative.set(e, t), this.unfed.set(e, t);
		return !0;
	}
	get fedThroughSlot() {
		return this.fedMaxSlot;
	}
	get speculativeCount() {
		return this.speculative.size;
	}
	screen(e) {
		let t = this.slotOf(e);
		t !== void 0 && this.matchSpeculative(e, t);
	}
	matchSpeculative(e, t) {
		let n = this.speculative.get(t);
		if (n !== void 0 && n !== e) return n.eventType === e.eventType && n.correlationId === e.correlationId ? (this.speculative.delete(t), this.unfed.get(t) === n && this.unfed.set(t, e), `own`) : (this.onDisplaced?.(e, n), `other`);
	}
	queueIsDense() {
		if (this.speculative.size > 0) return !1;
		if (this.knownMaxSlot === void 0) return this.unfed.size === 0;
		let e = this.fedMaxSlot ?? 0;
		return this.unfed.size === this.knownMaxSlot - e;
	}
	queue(e) {
		let t = this.slotOf(e);
		return t === void 0 || this.matchSpeculative(e, t) !== void 0 || this.fedMaxSlot !== void 0 && t <= this.fedMaxSlot || this.unfed.has(t) ? !1 : (this.unfed.set(t, e), !0);
	}
	slotOf(e) {
		if (!this.slotTracking) return;
		let t = typeof e.eventId == `string` ? X$1(e.eventId) : null;
		if (t === null) this.slotTracking = !1, this.knownMaxSlot = void 0, this.unfed.clear(), this.speculative.clear();
		else return (this.knownMaxSlot === void 0 || t > this.knownMaxSlot) && (this.knownMaxSlot = t), t;
	}
};
const C = (e) => `lock_release:${e}`;
async function w(i) {
	let { world: l, runId: b, workflowRun: x, encryptionKey: S, pendingOperations: w, createEvent: E } = i, D = i.skipStepCreation, O = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Map(), A$2 = /* @__PURE__ */ new Map(), j$3 = /* @__PURE__ */ new Set(), M = i.creatorMessageId, N = i.wfdiag, P$3 = /* @__PURE__ */ new Set(), F = !1, I = !1, L = !1, R = [], z = /* @__PURE__ */ new Set(), B = /* @__PURE__ */ new Map(), V = w.filter((e) => e.type === `hook` && !e.hasCreatedEvent).length === 1 ? i.deltaCursor : void 0, H = (e, t) => {
		if (!fy(e) && !uc(e)) return;
		let n = e instanceof Error ? e.message : String(e), r = new B$1(/spec[ -]?(version )?11/i.test(n) ? `${on$1(x.specVersion)} (The World refused it: ${n})` : `experimental_lock() ${t} was refused by the World: ${n}`);
		throw r.cause = e, r;
	}, re = async (s) => {
		if (hm.debug(`QuickJS runtime: processing hook op`, {
			workflowRunId: b,
			correlationId: s.correlationId,
			token: s.token,
			tokenType: typeof s.token,
			isWebhook: s.isWebhook,
			isSystem: s.isSystem,
			hasCreatedEvent: s.hasCreatedEvent,
			abortRequested: s.abortRequested
		}), !s.hasCreatedEvent) {
			try {
				let U = s.metadata === void 0 ? void 0 : await c2(s.metadata, S), W = await E({
					eventType: `hook_created`,
					specVersion: i.eventSpecVersion,
					correlationId: s.correlationId,
					eventData: {
						token: s.token,
						tokenRetentionUntil: s.tokenRetentionUntil === void 0 ? void 0 : new Date(s.tokenRetentionUntil),
						metadata: U,
						isWebhook: s.isWebhook,
						...s.isSystem ? { isSystem: !0 } : {},
						...s.force ? { force: !0 } : {}
					}
				}, V === void 0 ? void 0 : { sinceCursor: V });
				if (W.hook?.claimedFrom) {
					let t = await I$1(l, b, W.hook);
					hm.info(`Hook token force-claimed from another run`, {
						workflowRunId: b,
						hookId: s.correlationId,
						victimRunId: W.hook.claimedFrom.runId,
						victimWake: t
					});
				}
				W.event?.eventType === `hook_conflict` && (I = !0, i.requeueOnHookConflict && await eo$1(l, sr$1(x.workflowName, i.namespace), {
					runId: b,
					traceCarrier: await i.nextTraceCarrier(),
					requestedAt: /* @__PURE__ */ new Date()
				}, {
					specVersion: x.specVersion ?? 1,
					idempotencyKey: `hook_conflict_${s.correlationId}`
				}));
			} catch (e) {
				if (!j.is(e)) throw e;
			}
			s.hasGetConflictAwaiter && (F = !0);
		}
		if (s.abortRequested) {
			let n = s.abortPayload instanceof Uint8Array ? await c2(s.abortPayload, S) : void 0;
			try {
				await E({
					eventType: `hook_received`,
					specVersion: i.eventSpecVersion,
					correlationId: s.correlationId,
					eventData: {
						token: s.token,
						payload: n
					}
				});
			} catch (e) {
				if (!j.is(e)) throw e;
			}
			if (s.token.startsWith(`abrt_`) && n) {
				let t = `strm_${s.token.slice(5)}_system_abort`;
				ds(b, t, n);
				try {
					await l.streams.write(b, t, ec(n)), await l.streams.close(b, t);
				} catch {
					hm.debug(`QuickJS runtime: failed to write abort stream packet`, {
						workflowRunId: b,
						correlationId: s.correlationId
					});
				}
			}
			N(`abort_recorded`, {
				correlationId: s.correlationId,
				token: s.token
			});
		}
	}, u = async (e) => {
		try {
			await E({
				eventType: `hook_disposed`,
				specVersion: i.eventSpecVersion,
				correlationId: e.correlationId,
				...e.token === void 0 ? {} : { eventData: { token: e.token } }
			});
		} catch (e) {
			if (j.is(e) || A.is(e)) return;
			throw e;
		}
	}, o = /* @__PURE__ */ new Map();
	for (let e of w) {
		let t;
		if (e.type === `hook` && (!e.hasCreatedEvent || e.abortRequested) ? t = e.token : e.type === `hook_dispose` && !e.hasCreatedEvent && (t = e.token ?? `__cid:${e.correlationId}`), t === void 0) continue;
		let n = o.get(t);
		n ? n.push(e) : o.set(t, [e]);
	}
	let G = async (e) => {
		for (let t of e) t.type === `hook` ? await re(t) : await u(t);
	}, K = [];
	for (let e of o.values()) {
		let t = G(e);
		K.push(t), R.push(t);
	}
	let q = (e, t) => ({
		eventType: `step_created`,
		specVersion: i.eventSpecVersion,
		correlationId: e.correlationId,
		eventData: {
			stepName: e.stepId,
			input: t,
			...i.stampCreations && {
				workflowName: x.workflowName,
				inline: !1
			},
			...M ? { creatorMessageId: M } : {}
		}
	}), J = (e) => ({
		eventType: `wait_created`,
		specVersion: i.eventSpecVersion,
		correlationId: e.correlationId,
		eventData: {
			resumeAt: new Date(e.resumeAt),
			...M ? { creatorMessageId: M } : {}
		}
	}), Y = (e) => e.type === `step` && !e.hasCreatedEvent && !D?.has(e.correlationId), X = (e) => e.type === `wait` && !e.hasCreatedEvent && !i.writtenOpIds?.has(e.correlationId), Z = i.creationBatches && !w.some((e) => e.type === `attribute` && !e.hasCreatedEvent && !i.writtenOpIds?.has(e.correlationId)) && w.filter((e) => X(e) || Y(e) && !e.serializationError).length > 1 ? i.creationBatches : void 0, Q = [], $ = /* @__PURE__ */ new Set();
	for (let n of w) if (Z && Y(n) && !n.serializationError) {
		let e = n;
		Q.push(c2(e.input, S).then((t) => ({
			event: q(e, t),
			step: e,
			input: t
		})));
	} else if (Z && X(n)) i.writtenOpIds?.add(n.correlationId), Q.push(Promise.resolve({ event: J(n) }));
	else if (Y(n)) {
		let r = n;
		R.push((async () => {
			if (r.serializationError) {
				if (!i.finalizeUnserializableSteps) return;
				hm.warn(`Step arguments failed to serialize; failing the step so the workflow can observe the error`, {
					workflowRunId: b,
					correlationId: r.correlationId,
					stepName: r.stepId,
					error: r.serializationError.message
				});
				try {
					await E({
						eventType: `step_created`,
						specVersion: i.eventSpecVersion,
						correlationId: r.correlationId,
						eventData: {
							stepName: r.stepId,
							...i.stampCreations && {
								workflowName: x.workflowName,
								inline: !0
							},
							...M ? { creatorMessageId: M } : {},
							input: await ag(sy(), b, S, globalThis, !1, (x.specVersion ?? 0) >= 5)
						}
					});
				} catch (e) {
					if (P.is(e)) return;
					if (!j.is(e)) throw e;
				}
				try {
					await E({
						eventType: `step_failed`,
						specVersion: i.eventSpecVersion,
						correlationId: r.correlationId,
						eventData: {
							stepName: r.stepId,
							...i.stampCreations && {
								workflowName: x.workflowName,
								attempt: 1
							},
							error: await lg(r.serializationError, b, S, [], globalThis, (x.specVersion ?? 0) >= 5)
						}
					});
				} catch (e) {
					if (!j.is(e) && !P.is(e)) throw e;
				}
				P$3.add(r.correlationId), N(`step_serialization_failed`, {
					stepId: r.stepId,
					correlationId: r.correlationId
				});
				return;
			}
			let n = await c2(r.input, S);
			try {
				let e = await E(q(r, n));
				e.event && (O.set(r.correlationId, e.event.eventId), k.set(r.correlationId, new Date(e.event.createdAt))), n instanceof Uint8Array && A$2.set(r.correlationId, n);
			} catch (e) {
				if (j.is(e)) {
					j$3.add(r.correlationId);
					return;
				}
				throw e;
			}
		})());
	} else if (n.type === `attribute` && !n.hasCreatedEvent && !i.writtenOpIds?.has(n.correlationId)) {
		let e = n;
		i.writtenOpIds?.add(n.correlationId), R.push((async () => {
			try {
				await E({
					eventType: `attr_set`,
					specVersion: i.eventSpecVersion,
					correlationId: e.correlationId,
					eventData: {
						changes: e.changes,
						writer: { type: `workflow` },
						...e.allowReservedAttributes ? { allowReservedAttributes: !0 } : {}
					}
				}), L = !0;
			} catch (e) {
				if (j.is(e)) {
					L = !0;
					return;
				}
				throw e;
			}
		})());
	} else if (n.type === `rate` && !n.hasCreatedEvent && !i.writtenOpIds?.has(n.correlationId)) {
		let e = n;
		i.writtenOpIds?.add(n.correlationId), R.push((async () => {
			try {
				let t = (await E({
					eventType: `rate_created`,
					specVersion: 10,
					correlationId: e.correlationId,
					eventData: {
						key: e.key,
						limit: e.limit,
						periodMs: e.periodMs,
						...e.burst !== void 0 && { burst: e.burst },
						expiresAt: new Date(e.expiresAt),
						...e.allowReservedKey === !0 && { allowReservedKey: !0 },
						...M ? { creatorMessageId: M } : {}
					}
				})).event?.eventType;
				(t === `rate_acquired` || t === `rate_failed`) && z.add(e.correlationId);
			} catch (e) {
				if (j.is(e)) return;
				if (fy(e)) {
					let t = e instanceof Error ? e.message : String(e), n = new B$1(/spec[ -]?(version )?10/i.test(t) ? `${sn$2(x.specVersion)} (The World refused it: ${t})` : `experimental_rateLimit() failed World validation: ${t}`);
					throw n.cause = e, n;
				}
				throw e;
			}
		})());
	} else if (n.type === `lock` && !n.hasCreatedEvent && !i.writtenOpIds?.has(n.correlationId)) {
		let t = n;
		i.writtenOpIds?.add(n.correlationId), R.push((async () => {
			try {
				let e = (await E({
					eventType: `lock_created`,
					specVersion: 11,
					correlationId: t.correlationId,
					eventData: {
						key: t.key,
						concurrency: t.concurrency,
						leaseTtlMs: t.leaseTtlMs,
						...t.allowReservedKey === !0 && { allowReservedKey: !0 },
						...M ? { creatorMessageId: M } : {},
						...n1(i.world) && { lockTicks: !0 }
					}
				})).event;
				e?.eventType === `lock_created` && B.set(t.correlationId, e.eventData.retryAt === void 0 ? 1 / 0 : new Date(e.eventData.retryAt).getTime());
			} catch (n) {
				if (j.is(n)) {
					hm.info(`Lock call already recorded, continuing`, {
						workflowRunId: b,
						correlationId: t.correlationId,
						message: n.message
					});
					return;
				}
				throw H(n, `call`), n;
			}
		})());
	} else if (n.type === `lock_release` && !n.hasCreatedEvent && !i.writtenOpIds?.has(C(n.correlationId))) {
		let t = n;
		i.writtenOpIds?.add(C(n.correlationId)), R.push((async () => {
			try {
				await E({
					eventType: `lock_released`,
					specVersion: 11,
					correlationId: t.correlationId,
					eventData: {
						fencingToken: t.fencingToken,
						...t.acquiredSlot !== void 0 && { acquiredSlot: t.acquiredSlot }
					}
				});
			} catch (n) {
				if (j.is(n)) {
					hm.info(`Lock release already recorded, continuing`, {
						workflowRunId: b,
						correlationId: t.correlationId,
						message: n.message
					});
					return;
				}
				if (await dc(l, b, n)) {
					hm.info("experimental_lock() release came after the run ended, so its lock was already released", {
						workflowRunId: b,
						correlationId: t.correlationId,
						message: n instanceof Error ? n.message : String(n)
					});
					return;
				}
				throw H(n, `release`), n;
			}
		})());
	} else if (n.type === `wait` && !n.hasCreatedEvent && !i.writtenOpIds?.has(n.correlationId)) {
		let e = n;
		i.writtenOpIds?.add(n.correlationId), R.push((async () => {
			try {
				await E(J(e));
			} catch (e) {
				if (j.is(e)) return;
				throw e;
			}
		})());
	}
	return Z && Q.length > 0 && R.push((async () => {
		let e = await Promise.all(Q);
		await T({
			runId: b,
			batches: Z,
			creations: e,
			hooksSettled: Promise.allSettled(K).then(() => {}),
			onStepCreated: (e, t, n, r) => {
				O.set(e.correlationId, t), k.set(e.correlationId, n), r instanceof Uint8Array && A$2.set(e.correlationId, r), $.add(e.correlationId);
			},
			onStepConflict: (e) => {
				j$3.add(e.correlationId);
			}
		});
	})()), await Promise.all(R), {
		createdAttributeEvent: L,
		resolvedRateCorrelationIds: z,
		waitingLockRetryAtMs: B,
		createdGetConflictHook: F,
		createdHookConflict: I,
		failedSerializationStepCids: P$3,
		createdStepEventIds: O,
		createdStepCreatedAts: k,
		createdStepInputs: A$2,
		reportedStepCids: $,
		conflictedStepCids: j$3
	};
}
async function T(t) {
	let { batches: n, creations: r } = t, i = [], U, W = 0;
	for (let s of V$1(r.map((e) => e.event))) {
		let c = r.slice(W, W + s.length), d;
		W += s.length;
		try {
			d = await n.write(s);
		} catch (e) {
			U = { error: e };
			break;
		}
		let a = [];
		if (d.results.forEach((n, r) => {
			let i = c[r];
			if (!i) return;
			if (n.error === void 0) {
				if (i.step) {
					let e = new Date(n.event.createdAt);
					t.onStepCreated(i.step, n.event.eventId, e, i.input), a.push({
						step: i.step,
						eventId: n.event.eventId,
						createdAt: e,
						input: i.input instanceof Uint8Array ? i.input : void 0
					});
				}
				return;
			}
			if (n.status === 409) {
				i.step && t.onStepConflict(i.step);
				return;
			}
			if (U) return;
			hm.warn(`QuickJS runtime: creation batch item refused`, {
				workflowRunId: t.runId,
				eventType: i.event.eventType,
				correlationId: i.event.correlationId,
				status: n.status,
				error: n.error
			});
			let W = `Creation batch item failed with ${n.status}: ${n.message}`;
			U = { error: n.status === 429 ? new rt$1(W) : n.status === 410 ? new P(W) : new g(W, { status: n.status }) };
		}), a.length > 0) {
			let e = t.hooksSettled.then(() => n.onStepsCreated(a));
			e.catch(() => {}), i.push(e);
		}
		if (U) break;
	}
	if (U) throw await Promise.allSettled(i), U.error;
	await Promise.all(i);
}
const I = new TextDecoder();
function L(e, t) {
	let n = 0, r = 0;
	for (; t.value < e.length;) {
		let i = e[t.value++];
		if (n |= (i & 127) << r, !(i & 128)) break;
		r += 7;
	}
	return n;
}
async function R(e, t, n, r, i, a) {
	let o;
	o = e.wasm instanceof WebAssembly.Module ? e.wasm : await WebAssembly.compile(e.wasm);
	let s = function(e) {
		let t = WebAssembly.Module.customSections(e, `dylink.0`);
		if (t.length === 0) return null;
		let n = new Uint8Array(t[0]), r = { value: 0 }, i = {
			memorySize: 0,
			memoryAlignment: 0,
			tableSize: 0,
			tableAlignment: 0,
			needed: []
		};
		for (; r.value < n.length;) {
			let e = L(n, r), t = L(n, r), a = r.value + t;
			if (e === 1) i.memorySize = L(n, r), i.memoryAlignment = L(n, r), i.tableSize = L(n, r), i.tableAlignment = L(n, r);
			else if (e === 2) {
				let e = L(n, r);
				for (let t = 0; t < e; t++) {
					let e = L(n, r), t = new TextDecoder().decode(n.slice(r.value, r.value + e));
					r.value += e, i.needed.push(t);
				}
			}
			r.value = a;
		}
		return i;
	}(o);
	if (!s) throw Error(`Extension "${e.name}" is not a WASM shared library (missing dylink.0 section)`);
	let c = t.memory, l = t.__indirect_function_table, u = t.__stack_pointer, d = t.malloc, f, p;
	if (!c) throw Error(`Main module does not export memory`);
	if (!l) throw Error(`Main module does not export __indirect_function_table`);
	if (!d) throw Error(`Main module does not export malloc`);
	if (a) f = a.memoryBase, p = a.tableBase;
	else if (s.memorySize > 0) {
		if ((f = d(s.memorySize)) === 0) throw Error(`Failed to allocate ${s.memorySize} bytes for extension "${e.name}"`);
		new Uint8Array(c.buffer, f, s.memorySize).fill(0);
	} else f = 0;
	a ? (p = a.tableBase) + s.tableSize > l.length && l.grow(p + s.tableSize - l.length) : (p = l.length, s.tableSize > 0 && l.grow(s.tableSize));
	let m = WebAssembly.Module.imports(o), h = {
		env: {},
		"GOT.mem": {},
		"GOT.func": {}
	};
	if (m.some((e) => e.module === `wasi_snapshot_preview1`)) {
		let t = e.wasi && i ? e.wasi(i) : void 0;
		h.wasi_snapshot_preview1 = {
			...n,
			...t,
			...r
		};
	}
	let g = new Set(WebAssembly.Module.exports(o).filter((e) => e.kind === `function`).map((e) => e.name)), _ = /* @__PURE__ */ new Set();
	for (let n of m) if (n.module === `env`) {
		if (n.name === `memory` && n.kind === `memory`) h.env.memory = c;
		else if (n.name === `__indirect_function_table` && n.kind === `table`) h.env.__indirect_function_table = l;
		else if (n.name === `__memory_base` && n.kind === `global`) h.env.__memory_base = new WebAssembly.Global({
			value: `i32`,
			mutable: !1
		}, f);
		else if (n.name === `__table_base` && n.kind === `global`) h.env.__table_base = new WebAssembly.Global({
			value: `i32`,
			mutable: !1
		}, p);
		else if (n.name === `__stack_pointer` && n.kind === `global`) h.env.__stack_pointer = u;
		else if (n.kind === `function`) {
			let r = t[n.name];
			r && typeof r == `function` ? h.env[n.name] = r : (_.add(n.name), h.env[n.name] = () => {
				throw Error(`Extension "${e.name}" called unresolved symbol: env.${n.name}`);
			});
		} else if (n.kind === `global`) {
			let e = t[n.name];
			e instanceof WebAssembly.Global ? h.env[n.name] = e : h.env[n.name] = new WebAssembly.Global({
				value: `i32`,
				mutable: !0
			}, 0);
		}
	} else if (n.module === `GOT.mem` && n.kind === `global`) h[`GOT.mem`][n.name] = new WebAssembly.Global({
		value: `i32`,
		mutable: !0
	}, 0);
	else if (n.module === `GOT.func` && n.kind === `global`) {
		let e = t[n.name];
		if (e && typeof e == `function`) {
			let t = l.length;
			l.grow(1), l.set(t, e), h[`GOT.func`][n.name] = new WebAssembly.Global({
				value: `i32`,
				mutable: !0
			}, t);
		} else h[`GOT.func`][n.name] = new WebAssembly.Global({
			value: `i32`,
			mutable: !0
		}, 0);
	}
	let v = [..._].filter((e) => g.has(e)), y = {};
	for (let t of v) {
		let n = { target: null };
		y[t] = n, h.env[t] = (...r) => {
			if (!n.target) throw Error(`Extension "${e.name}" called unresolved symbol during init: env.${t}`);
			return n.target(...r);
		};
	}
	let b = await WebAssembly.instantiate(o, h), x = b.exports;
	for (let e of v) {
		let t = x[e];
		typeof t == `function` && (y[e].target = t);
	}
	typeof x.__wasm_apply_data_relocs == `function` && x.__wasm_apply_data_relocs(), typeof x.__wasm_call_ctors == `function` && x.__wasm_call_ctors();
	let S = e.initFn ?? `qjs_ext_${e.name.replace(/-/g, `_`)}_init`, C = {
		name: e.name,
		module: o,
		instance: b,
		dylink: s,
		memoryBase: f,
		tableBase: p,
		initFn: S
	};
	return C.versions = function(e, t) {
		let n = `qjs_ext_${e.name.replace(/-/g, `_`)}_versions`, r = e.instance.exports[n];
		if (typeof r != `function`) return;
		let i = r();
		if (i !== 0) return function(e, t) {
			let n = new Uint8Array(e.buffer), r = t;
			for (; n[r] !== 0;) r++;
			if (r === t) return {};
			let i = I.decode(n.slice(t, r)), a = {};
			for (let e of i.split(`
`)) {
				let t = e.indexOf(`=`);
				t > 0 && (a[e.slice(0, t)] = e.slice(t + 1));
			}
			return a;
		}(t, i);
	}(C, c), C;
}
function se(e, t) {
	let n = e.instance.exports[e.initFn];
	if (typeof n != `function`) throw Error(`Extension "${e.name}" does not export init function "${e.initFn}"`);
	let r = n(t.qjs_get_context_ptr(), t.qjs_get_runtime_ptr());
	if (r !== 0) throw Error(`Extension "${e.name}" init function returned error code ${r}`);
}
async function z(e, t, n, r, i, a) {
	let o = [];
	for (let s of t) {
		let t = e.find((e) => e.name === s.name);
		if (!t) throw Error(`Extension "${s.name}" required by snapshot but not provided`);
		let c = await R(t, n, r, i, a, {
			memoryBase: s.memoryBase,
			tableBase: s.tableBase
		});
		c.initFn = s.initFn, o.push(c);
	}
	return o;
}
var B = function(e, t, n) {
	if (t != null) {
		if (typeof t != `object` && typeof t != `function`) throw TypeError(`Object expected.`);
		var r, i;
		if (n) {
			if (!Symbol.asyncDispose) throw TypeError(`Symbol.asyncDispose is not defined.`);
			r = t[Symbol.asyncDispose];
		}
		if (r === void 0) {
			if (!Symbol.dispose) throw TypeError(`Symbol.dispose is not defined.`);
			r = t[Symbol.dispose], n && (i = r);
		}
		if (typeof r != `function`) throw TypeError(`Object not disposable.`);
		i && (r = function() {
			try {
				i.call(this);
			} catch (e) {
				return Promise.reject(e);
			}
		}), e.stack.push({
			value: t,
			dispose: r,
			async: n
		});
	} else n && e.stack.push({ async: !0 });
	return t;
}, V = (function(e) {
	return function(t) {
		function n(n) {
			t.error = t.hasError ? new e(n, t.error, `An error was suppressed during disposal.`) : n, t.hasError = !0;
		}
		var r, i = 0;
		function a() {
			for (; r = t.stack.pop();) try {
				if (!r.async && i === 1) return i = 0, t.stack.push(r), Promise.resolve().then(a);
				if (r.dispose) {
					var e = r.dispose.call(r.value);
					if (r.async) return i |= 2, Promise.resolve(e).then(a, function(e) {
						return n(e), a();
					});
				} else i |= 1;
			} catch (e) {
				n(e);
			}
			if (i === 1) return t.hasError ? Promise.reject(t.error) : Promise.resolve();
			if (t.hasError) throw t.error;
		}
		return a();
	};
})(typeof SuppressedError == `function` ? SuppressedError : function(e, t, n) {
	var r = Error(n);
	return r.name = `SuppressedError`, r.error = e, r.suppressed = t, r;
});
const H = 0x514a5353, ce = [
	Uint8ClampedArray,
	Int8Array,
	Uint8Array,
	Int16Array,
	Uint16Array,
	Int32Array,
	Uint32Array,
	BigInt64Array,
	BigUint64Array,
	globalThis.Float16Array ?? Uint16Array,
	Float32Array,
	Float64Array
];
var le = class e {
	exports;
	module;
	instance;
	encoder = new TextEncoder();
	decoder = new TextDecoder();
	disposed = !1;
	asyncFailure;
	hostSettlementDepth = 0;
	promiseWaiters = /* @__PURE__ */ new Set();
	hostCallbacks = /* @__PURE__ */ new Map();
	nextInternalId = 1;
	interruptHandler = null;
	unhandledRejectionHandler = null;
	moduleNormalizeHandler = null;
	moduleLoadHandler = null;
	timezoneOffsetHandler = null;
	_global = null;
	_versions = null;
	_undefined = null;
	_null = null;
	_true = null;
	_false = null;
	_ownedHandles = /* @__PURE__ */ new Set();
	_activeScope = null;
	loadedExtensions = [];
	constructor(e) {
		this.module = e, this.instance = null, this.exports = null;
	}
	setInstance(e) {
		this.instance = e, this.exports = e.exports;
	}
	get versions() {
		if (this.assertNotDisposed(), !this._versions) {
			let e = {
				"quickjs-wasi": `3.10.0`,
				quickjs: this.readCString(this.exports.qjs_get_quickjs_version())
			};
			for (let t of this.loadedExtensions) t.versions && Object.assign(e, t.versions);
			this._versions = e;
		}
		return this._versions;
	}
	get global() {
		return this._global ||= new K(this, this.exports.qjs_get_global(), !0), this._global;
	}
	get undefined() {
		return this._undefined ||= new K(this, this.exports.qjs_get_undefined(), !0), this._undefined;
	}
	get null() {
		return this._null ||= new K(this, this.exports.qjs_get_null(), !0), this._null;
	}
	get true() {
		return this._true ||= new K(this, this.exports.qjs_get_true(), !0), this._true;
	}
	get false() {
		return this._false ||= new K(this, this.exports.qjs_get_false(), !0), this._false;
	}
	static async create(t) {
		let n = e.normalizeOptions(t), r = await e.resolveModule(n.wasm), i = new e(r), { instance: a, wasiBuiltins: o, wasiUserOverrides: s, memoryProxy: c } = await e.instantiate(r, i, n.wasi);
		if (i.setInstance(a), i.exports._initialize(), (n.intrinsics === void 0 ? i.exports.qjs_init() : i.exports.qjs_init2(n.intrinsics)) !== 0) throw Error(`Failed to initialize QuickJS runtime`);
		if (n.extensions) {
			let e = a.exports;
			for (let t of n.extensions) {
				let n = await R(t, e, o, s, c);
				i.loadedExtensions.push(n), se(n, e);
			}
		}
		return e.applyLimits(i, n), i;
	}
	static async restore(t, n) {
		let r = e.normalizeOptions(n), i = await e.resolveModule(r.wasm), a = new e(i), { instance: o, wasiBuiltins: s, wasiUserOverrides: c, memoryProxy: l } = await e.instantiate(i, a, r.wasi);
		a.setInstance(o);
		let u = o.exports, d = a.exports.memory, f = d.buffer.byteLength / 65536, p = Math.ceil(t.memory.byteLength / 65536);
		return p > f && d.grow(p - f), t.extensions.length > 0 && (a.loadedExtensions = await z(r.extensions ?? [], t.extensions, u, s, c, l)), new Uint8Array(d.buffer).set(t.memory), a.exports.qjs_set_runtime_and_context(t.runtimePtr, t.contextPtr), a.exports.__stack_pointer.value = t.stackPointer, e.applyLimits(a, r), a;
	}
	static serializeSnapshot(e) {
		let t = new TextEncoder(), n = 4, r = [], i = [];
		for (let a of e.extensions) {
			let e = t.encode(a.name), o = t.encode(a.initFn);
			r.push(e), i.push(o), n += 4 + e.length + 4 + 4 + 4 + o.length;
		}
		let a = 24 + n + e.memory.byteLength, o = new ArrayBuffer(a), s = new DataView(o), c = new Uint8Array(o);
		s.setUint32(0, H, !1), s.setUint8(4, 2), s.setUint32(8, e.memory.byteLength, !0), s.setUint32(12, e.stackPointer, !0), s.setUint32(16, e.runtimePtr, !0), s.setUint32(20, e.contextPtr, !0);
		let l = 24;
		s.setUint32(l, e.extensions.length, !0), l += 4;
		for (let t = 0; t < e.extensions.length; t++) {
			let n = e.extensions[t], a = r[t], o = i[t];
			s.setUint32(l, a.length, !0), l += 4, c.set(a, l), l += a.length, s.setUint32(l, n.memoryBase, !0), l += 4, s.setUint32(l, n.tableBase, !0), l += 4, s.setUint32(l, o.length, !0), l += 4, c.set(o, l), l += o.length;
		}
		return c.set(e.memory, l), c;
	}
	static deserializeSnapshot(e) {
		if (e.length < 24) throw Error(`Invalid snapshot: too small`);
		let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = t.getUint32(0, !1);
		if (n !== H) throw Error(`Invalid snapshot: bad magic (expected 0x${H.toString(16)}, got 0x${n.toString(16)})`);
		let r = t.getUint8(4);
		if (r !== 2 && r !== 1) throw Error(`Unsupported snapshot version: ${r} (expected 2)`);
		let i = t.getUint32(8, !0), a = t.getUint32(12, !0), o = t.getUint32(16, !0), s = t.getUint32(20, !0), c = [], l = 24;
		if (r >= 2) {
			let n = t.getUint32(24, !0), r = 28, i = new TextDecoder();
			for (let a = 0; a < n; a++) {
				let n = t.getUint32(r, !0);
				r += 4;
				let a = i.decode(e.slice(r, r + n));
				r += n;
				let o = t.getUint32(r, !0);
				r += 4;
				let s = t.getUint32(r, !0);
				r += 4;
				let l = t.getUint32(r, !0);
				r += 4;
				let u = i.decode(e.slice(r, r + l));
				r += l, c.push({
					name: a,
					memoryBase: o,
					tableBase: s,
					initFn: u
				});
			}
			l = r;
		}
		let u = l + i;
		if (e.length < u) throw Error(`Invalid snapshot: expected ${u} bytes, got ${e.length}`);
		return {
			memory: e.slice(l, l + i),
			stackPointer: a,
			runtimePtr: o,
			contextPtr: s,
			extensions: c
		};
	}
	static normalizeOptions(e) {
		if (!e) return { wasm: void 0 };
		if (e instanceof WebAssembly.Module) return { wasm: e };
		if (typeof e == `object` && (`wasm` in e || `wasi` in e || `memoryLimit` in e || `maxStackSize` in e || `interruptHandler` in e || `onUnhandledRejection` in e || `moduleLoader` in e || `intrinsics` in e || `extensions` in e || `timezoneOffset` in e)) {
			if (e.maxStackSize !== void 0 && (!Number.isInteger(e.maxStackSize) || e.maxStackSize < 0 || e.maxStackSize > 524288)) throw RangeError(`maxStackSize must be an integer between 0 and 524288`);
			return e;
		}
		return { wasm: e };
	}
	static applyLimits(e, t) {
		t.memoryLimit !== void 0 && e.exports.qjs_set_memory_limit(t.memoryLimit), t.maxStackSize !== void 0 && e.exports.qjs_set_max_stack_size(t.maxStackSize), t.interruptHandler && (e.interruptHandler = t.interruptHandler, e.exports.qjs_set_interrupt_handler(1)), t.onUnhandledRejection && (e.unhandledRejectionHandler = t.onUnhandledRejection, e.exports.qjs_set_promise_rejection_handler(1)), t.moduleLoader && (e.moduleLoadHandler = t.moduleLoader.load, e.moduleNormalizeHandler = t.moduleLoader.normalize ?? null, e.exports.qjs_set_module_loader(1));
		let n = t.timezoneOffset;
		if (typeof n == `function`) e.timezoneOffsetHandler = (e) => -n(e) * 60;
		else if (typeof n == `number`) {
			let t = -n * 60;
			e.timezoneOffsetHandler = () => t;
		} else e.timezoneOffsetHandler = (e) => -(/* @__PURE__ */ new Date(e * 1e3)).getTimezoneOffset() * 60;
	}
	static async resolveModule(e) {
		if (e instanceof WebAssembly.Module) return e;
		if (e) return WebAssembly.compile(e);
		throw TypeError("QuickJS: `wasm` option is required. Provide WASM bytes or a compiled `WebAssembly.Module`. The binary is shipped at `quickjs-wasi/quickjs.wasm` and can be loaded via your environment's preferred mechanism (e.g. `fetch()`, `node:fs/promises`, or a bundler import like Vite's `?url`).");
	}
	static async instantiate(e, t, n) {
		let r = null, i = new Proxy({}, { get(e, t) {
			return r[t];
		} }), a = function(e) {
			return {
				clock_time_get(t, n, r) {
					let i = e(), a = new DataView(i.buffer);
					if (t === 0 || t === 1) {
						let e = BigInt(Date.now()) * 1000000n;
						return a.setBigUint64(r, e, !0), 0;
					}
					return 52;
				},
				fd_write(t, n, r, i) {
					let a = e(), o = new DataView(a.buffer), s = new Uint8Array(a.buffer), c = 0;
					if (t !== 1 && t !== 2) return 8;
					for (let e = 0; e < r; e++) {
						let r = o.getUint32(n + e * 8, !0), i = o.getUint32(n + e * 8 + 4, !0), a = s.slice(r, r + i), l = new TextDecoder().decode(a);
						t === 1 ? typeof process < `u` && process.stdout ? process.stdout.write(l) : console.log(l) : typeof process < `u` && process.stderr ? process.stderr.write(l) : console.error(l), c += i;
					}
					return o.setUint32(i, c, !0), 0;
				},
				fd_close(e) {
					return 52;
				},
				fd_fdstat_get(t, n) {
					let r = e(), i = new DataView(r.buffer);
					return t === 1 || t === 2 ? (i.setUint8(n, 2), i.setUint16(n + 2, 0, !0), i.setBigUint64(n + 8, 0n, !0), i.setBigUint64(n + 16, 0n, !0), 0) : 8;
				},
				fd_seek(e, t, n, r) {
					return 52;
				},
				random_get(t, n) {
					let r = e(), i = new Uint8Array(r.buffer, t, n);
					if (typeof crypto < `u` && crypto.getRandomValues) crypto.getRandomValues(i);
					else for (let e = 0; e < n; e++) i[e] = Math.floor(Math.random() * 256);
					return 0;
				}
			};
		}(() => r), o = n ? n(i) : void 0, s = {
			...a,
			...o
		}, c = (e, n, r, i, a) => t.handleHostCall(e, n, r, i, a), l = () => t.interruptHandler ? +!!t.interruptHandler() : 0, u = (e, n, r) => {
			if (!t.unhandledRejectionHandler) {
				t.exports.qjs_free_value(e), t.exports.qjs_free_value(n);
				return;
			}
			let i = new K(t, e), a = new K(t, n);
			try {
				t.unhandledRejectionHandler(i, a, r !== 0);
			} finally {
				i.dispose(), a.dispose();
			}
		}, d = (e, t) => {
			if (typeof e == `string`) return e;
			let n = typeof e == `object` && e && typeof e.then == `function` ? `a Promise` : `type ${typeof e}`;
			throw TypeError(`moduleLoader.${t} must synchronously return a string (got ${n}). Async module loading is not supported. Pre-fetch module sources instead (see the "ES Modules" section of the quickjs-wasi README).`);
		}, f = await WebAssembly.instantiate(e, {
			env: {
				host_call: c,
				host_interrupt: l,
				host_promise_rejection: u,
				host_module_normalize: (e, n) => {
					if (!t.moduleNormalizeHandler) {
						let e = t.readCString(n);
						return t.writeString(e).ptr;
					}
					let r = t.readCString(e), i = t.readCString(n);
					try {
						let e = d(t.moduleNormalizeHandler(r, i), `normalize`);
						return t.writeString(e).ptr;
					} catch (e) {
						return t.throwHostException(e);
					}
				},
				host_module_load: (e, n) => {
					if (!t.moduleLoadHandler) return 0;
					let r = t.readCString(e);
					try {
						let e = d(t.moduleLoadHandler(r), `load`), { ptr: i, len: a } = t.writeString(e);
						return new Uint32Array(t.exports.memory.buffer, n, 1)[0] = a, i;
					} catch (e) {
						return t.throwHostException(e);
					}
				},
				host_get_timezone_offset: (e, n) => {
					let r = Number(BigInt(e) << 32n | BigInt(n >>> 0));
					return t.timezoneOffsetHandler ? t.timezoneOffsetHandler(r) : 0;
				}
			},
			wasi_snapshot_preview1: s
		});
		return r = f.exports.memory, {
			instance: f,
			wasiBuiltins: a,
			wasiUserOverrides: o,
			memoryProxy: i
		};
	}
	handleHostCall(e, t, n, r, i) {
		let a = this.decoder.decode(new Uint8Array(this.exports.memory.buffer, e, t)), o = this.hostCallbacks.get(a);
		if (!o) return this.throwHostException(`Host callback "${a}" is not registered: it was unregistered, its ephemeral function handle was disposed, or it was never re-registered after a snapshot restore.`);
		let s = new K(this, n, !1, !0), c = [];
		if (r > 0 && i !== 0) {
			let e = new DataView(this.exports.memory.buffer);
			for (let t = 0; t < r; t++) {
				let n = e.getUint32(i + t * 4, !0);
				c.push(new K(this, n, !1, !0));
			}
		}
		try {
			let e = o.call(s, ...c);
			return this.exports.qjs_dup_value(e.ptr);
		} catch (e) {
			return this.throwHostException(e);
		}
	}
	exceptionToHandle(e) {
		if (e instanceof G && e.handle.vm === this && !e.handle.disposed) return e.handle.dup();
		try {
			return this.newError(e instanceof Error ? e : String(e));
		} catch (e) {
			if (!(e instanceof G) || e.handle.vm !== this) throw e;
			return e.handle;
		}
	}
	isInterrupt(e) {
		return e instanceof G && e.handle.vm === this && !e.handle.disposed && this.exports.qjs_is_uncatchable_error(e.handle.ptr) !== 0;
	}
	throwHostException(e) {
		let t = {
			stack: [],
			error: void 0,
			hasError: !1
		};
		try {
			let n = B(t, this.exceptionToHandle(e), !1);
			return B(t, new K(this, this.exports.qjs_throw(n.ptr)), !1), 0;
		} catch (e) {
			t.error = e, t.hasError = !0;
		} finally {
			V(t);
		}
	}
	writeString(e) {
		let t = function(e) {
			if (e.isWellFormed()) return et.encode(e);
			let t = [];
			for (let n = 0; n < e.length; n++) {
				let r = e.charCodeAt(n);
				if (r < 128) t.push(r);
				else if (r < 2048) t.push(192 | r >> 6, 128 | r & 63);
				else if (r >= 55296 && r <= 56319 && n + 1 < e.length) {
					let i = e.charCodeAt(n + 1);
					if (i >= 56320 && i <= 57343) {
						let e = 65536 + (r - 55296 << 10) + (i - 56320);
						t.push(240 | e >> 18, 128 | e >> 12 & 63, 128 | e >> 6 & 63, 128 | e & 63), n++;
						continue;
					}
					t.push(224 | r >> 12, 128 | r >> 6 & 63, 128 | r & 63);
				} else t.push(224 | r >> 12, 128 | r >> 6 & 63, 128 | r & 63);
			}
			return new Uint8Array(t);
		}(e), n = this.exports.wasm_malloc(t.length + 1);
		if (n === 0) throw Error(`wasm_malloc failed`);
		let r = new Uint8Array(this.exports.memory.buffer);
		return r.set(t, n), r[n + t.length] = 0, {
			ptr: n,
			len: t.length
		};
	}
	readCString(e) {
		let t = new Uint8Array(this.exports.memory.buffer), n = e;
		for (; t[n] !== 0;) n++;
		return this.decoder.decode(t.slice(e, n));
	}
	throwIfException(e) {
		return this.exports.qjs_is_exception(e.ptr) !== 0 && (e.dispose(), this.throwPendingException()), e;
	}
	throwPendingException() {
		let e = this.getException();
		throw this._activeScope?.delete(e), this._ownedHandles.add(e), e._onDispose = () => this._ownedHandles.delete(e), new G(e);
	}
	evalCode(e, t = `<eval>`, n = 0) {
		this.assertNotDisposed();
		let r = this.writeString(e), i = this.writeString(t), a = this.exports.qjs_eval(r.ptr, r.len, i.ptr, n);
		return this.exports.wasm_free(r.ptr), this.exports.wasm_free(i.ptr), this.throwIfException(new K(this, a));
	}
	compile(e, t = `<compile>`, n = 0, r = 0) {
		this.assertNotDisposed();
		let i = this.writeString(e), a = this.writeString(t), o = this.exports.wasm_malloc(4), s = this.exports.qjs_compile(i.ptr, i.len, a.ptr, n, r, o);
		if (this.exports.wasm_free(i.ptr), this.exports.wasm_free(a.ptr), s === 0) {
			this.exports.wasm_free(o);
			let e = this.getException();
			throw Error(`Compilation error: ${e.toString()}`);
		}
		let c = new Uint32Array(this.exports.memory.buffer, o, 1)[0];
		this.exports.wasm_free(o);
		let l = new Uint8Array(this.exports.memory.buffer, s, c).slice();
		return this.exports.wasm_free(s), l;
	}
	evalBytecode(e) {
		this.assertNotDisposed();
		let t = this.exports.wasm_malloc(e.byteLength);
		new Uint8Array(this.exports.memory.buffer, t, e.byteLength).set(e);
		let n = this.exports.qjs_eval_bytecode(t, e.byteLength);
		return this.exports.wasm_free(t), this.throwIfException(new K(this, n));
	}
	hasPendingJob() {
		return this.assertNotDisposed(), this.exports.qjs_is_job_pending() !== 0;
	}
	executePendingJob() {
		this.assertNotDisposed();
		let e = this.exports.qjs_execute_pending_job();
		return e < 0 && this.throwPendingException(), e > 0;
	}
	executePendingJobs(e) {
		this.assertNotDisposed();
		let t = e ?? 1 / 0, n = 0;
		for (; n < t && this.exports.qjs_is_job_pending();) this.exports.qjs_execute_pending_job() < 0 && this.throwPendingException(), n++;
		return n;
	}
	runGC() {
		this.assertNotDisposed(), this.exports.qjs_run_gc();
	}
	get gcThreshold() {
		return this.assertNotDisposed(), this.exports.qjs_get_gc_threshold();
	}
	set gcThreshold(e) {
		this.assertNotDisposed(), this.exports.qjs_set_gc_threshold(e);
	}
	getMemoryUsage() {
		this.assertNotDisposed();
		let e = this.exports.wasm_malloc(216);
		this.exports.qjs_compute_memory_usage(e);
		let t = new BigInt64Array(this.exports.memory.buffer, e, 27), n = {
			mallocSize: Number(t[0]),
			mallocLimit: Number(t[1]),
			memoryUsedSize: Number(t[2]),
			mallocCount: Number(t[3]),
			memoryUsedCount: Number(t[4]),
			atomCount: Number(t[5]),
			atomSize: Number(t[6]),
			strCount: Number(t[7]),
			strSize: Number(t[8]),
			objCount: Number(t[9]),
			objSize: Number(t[10]),
			propCount: Number(t[11]),
			propSize: Number(t[12]),
			shapeCount: Number(t[13]),
			shapeSize: Number(t[14]),
			jsFuncCount: Number(t[15]),
			jsFuncSize: Number(t[16]),
			jsFuncCodeSize: Number(t[17]),
			jsFuncPc2lineCount: Number(t[18]),
			jsFuncPc2lineSize: Number(t[19]),
			cFuncCount: Number(t[20]),
			arrayCount: Number(t[21]),
			fastArrayCount: Number(t[22]),
			fastArrayElements: Number(t[23]),
			binaryObjectCount: Number(t[24]),
			binaryObjectSize: Number(t[25]),
			allocatedSize: Number(t[26])
		};
		return this.exports.wasm_free(e), n;
	}
	getAllocatedSize() {
		return this.assertNotDisposed(), this.exports.qjs_get_allocated_size() >>> 0;
	}
	getGlobal() {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_get_global());
	}
	newString(e) {
		this.assertNotDisposed();
		let { ptr: t, len: n } = this.writeString(e);
		try {
			return this.throwIfException(new K(this, this.exports.qjs_new_string(t, n)));
		} finally {
			this.exports.wasm_free(t);
		}
	}
	newNumber(e) {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_new_number(e));
	}
	newBigInt(e) {
		if (this.assertNotDisposed(), e >= U && e <= ue) {
			let t = Number(e & 4294967295n), n = Number(e >> 32n & 4294967295n);
			return this.throwIfException(new K(this, this.exports.qjs_new_big_int64(t, n)));
		}
		let t = function(e) {
			let t = e < 0n ? ~e : e, n = t === 0n ? 0 : t.toString(2).length, r = Math.floor(n / 8) + 1, i = (e < 0n ? (1n << BigInt(r * 8)) + e : e).toString(16).padStart(r * 2, `0`), a = new Uint8Array(r);
			for (let e = 0; e < r; e++) {
				let t = (r - 1 - e) * 2;
				a[e] = parseInt(i.slice(t, t + 2), 16);
			}
			return a;
		}(e), n = this.exports.wasm_malloc(t.length);
		if (n === 0) throw Error(`wasm_malloc failed`);
		new Uint8Array(this.exports.memory.buffer).set(t, n);
		let r = this.exports.qjs_new_big_int_bytes(n, t.length);
		return this.exports.wasm_free(n), this.throwIfException(new K(this, r));
	}
	newObject() {
		return this.assertNotDisposed(), this.throwIfException(new K(this, this.exports.qjs_new_object()));
	}
	newArray() {
		return this.assertNotDisposed(), this.throwIfException(new K(this, this.exports.qjs_new_array()));
	}
	newSymbolFor(e) {
		this.assertNotDisposed();
		let { ptr: t, len: n } = this.writeString(e);
		try {
			return this.throwIfException(new K(this, this.exports.qjs_new_symbol(t, n, 1)));
		} finally {
			this.exports.wasm_free(t);
		}
	}
	newArrayBuffer(e) {
		this.assertNotDisposed();
		let t = e instanceof ArrayBuffer ? new Uint8Array(e) : e, n = this.exports.wasm_malloc(t.length);
		if (n === 0) throw Error(`wasm_malloc failed`);
		try {
			return new Uint8Array(this.exports.memory.buffer).set(t, n), this.throwIfException(new K(this, this.exports.qjs_new_array_buffer(n, t.length)));
		} finally {
			this.exports.wasm_free(n);
		}
	}
	newUint8Array(e) {
		this.assertNotDisposed();
		let t = this.exports.wasm_malloc(e.length);
		if (t === 0) throw Error(`wasm_malloc failed`);
		try {
			return new Uint8Array(this.exports.memory.buffer).set(e, t), this.throwIfException(new K(this, this.exports.qjs_new_uint8_array(t, e.length)));
		} finally {
			this.exports.wasm_free(t);
		}
	}
	getUndefined() {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_get_undefined());
	}
	getNull() {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_get_null());
	}
	getTrue() {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_get_true());
	}
	getFalse() {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_get_false());
	}
	newFunction(e, t) {
		if (this.assertNotDisposed(), this.hostCallbacks.has(e)) throw Error(`Host callback with name "${e}" is already registered`);
		return this.newInternalFunction(e, t);
	}
	withScope(e) {
		this.assertNotDisposed();
		let t = this._activeScope, n = /* @__PURE__ */ new Set();
		this._activeScope = n;
		let r = { escape: (e) => (n.delete(e), t?.add(e), e) };
		try {
			return e(r);
		} finally {
			this._activeScope = t;
			for (let e of n) e.dispose();
		}
	}
	exportHandle(e) {
		if (this.assertNotDisposed(), e.vm !== this) throw Error(`exportHandle: handle belongs to a different VM`);
		if (e.disposed) throw Error(`exportHandle: handle is disposed`);
		if (e._isBorrowed) throw Error(`exportHandle: cannot export a borrowed handle (host-callback this/argument); its box is freed when the callback returns. dup() it and export the duplicate.`);
		return e.ptr;
	}
	importHandle(e) {
		if (this.assertNotDisposed(), !Number.isInteger(e) || e <= 0 || e >= this.exports.memory.buffer.byteLength) throw Error(`importHandle: invalid token ${e}`);
		return new K(this, this.exports.qjs_dup_value(e));
	}
	newEphemeralFunction(e) {
		this.assertNotDisposed();
		let t = `__ephemeral:${this.nextInternalId++}`, n = this.newInternalFunction(t, e);
		return n._onDispose = () => {
			this.hostCallbacks.delete(t);
		}, n;
	}
	unregisterHostCallback(e) {
		return this.hostCallbacks.delete(e);
	}
	newInternalFunction(e, t) {
		let { ptr: n, len: r } = this.writeString(e);
		try {
			let i = this.throwIfException(new K(this, this.exports.qjs_new_host_function(n, r, 0)));
			return this.hostCallbacks.set(e, t), i;
		} finally {
			this.exports.wasm_free(n);
		}
	}
	newPromise() {
		this.assertNotDisposed();
		let e = this.exports.wasm_malloc(8);
		if (!e) throw Error(`Failed to allocate promise output buffer`);
		let t, n, r;
		try {
			t = this.throwIfException(new K(this, this.exports.qjs_new_promise(e, e + 4)));
			let i = new DataView(this.exports.memory.buffer);
			n = i.getUint32(e, !0), r = i.getUint32(e + 4, !0);
		} finally {
			this.exports.wasm_free(e);
		}
		let i = new K(this, n), a = new K(this, r), o = this;
		o._activeScope?.delete(i), o._activeScope?.delete(a), o._ownedHandles.add(i), o._ownedHandles.add(a);
		let s = !1, c = (e, t) => {
			if (!s) {
				s = !0;
				try {
					o.callFunction(e, o.undefined, t).dispose();
				} finally {
					o._ownedHandles.delete(i), o._ownedHandles.delete(a), i.dispose(), a.dispose();
				}
			}
		}, l = null;
		return {
			handle: t,
			get settled() {
				if (!l) {
					o.assertNotDisposed();
					let e = `__settle:${o.nextInternalId++}`;
					l = o.observePromise((n) => {
						let r = {
							stack: [],
							error: void 0,
							hasError: !1
						};
						try {
							let i = B(r, o.newInternalFunction(e, () => (n(), o.undefined)), !1);
							o.promiseThenRaw(t, i, i).dispose();
						} catch (e) {
							r.error = e, r.hasError = !0;
						} finally {
							V(r);
						}
					}, () => o.hostCallbacks.delete(e));
				}
				return l;
			},
			resolve(e) {
				c(i, e);
			},
			reject(e) {
				c(a, e);
			}
		};
	}
	resolvePromise(e) {
		this.assertNotDisposed();
		let t = this.exports.qjs_is_promise(e.ptr), n = t ? this.exports.qjs_promise_state(e.ptr) : 1;
		if (n !== 0) {
			let r = t ? new K(this, this.exports.qjs_promise_result(e.ptr)) : e.dup();
			this._activeScope?.delete(r);
			let i = n === 2 ? { error: r } : { value: r };
			return this.hostSettlementDepth ? this.observePromise((e) => e(i), void 0, (e) => (`value` in e ? e.value : e.error).dispose()) : Promise.resolve(i);
		}
		let r = this.nextInternalId++, i = `__onFulfilled:${r}`, a = `__onRejected:${r}`, o = () => {
			this.hostCallbacks.delete(i), this.hostCallbacks.delete(a);
		};
		try {
			return this.observePromise((t) => {
				let n, r;
				try {
					n = this.newInternalFunction(i, (...e) => {
						let n = e[0]?.dup() ?? this.undefined;
						return this._activeScope?.delete(n), t({ value: n }), this.undefined;
					}), r = this.newInternalFunction(a, (...e) => {
						let n = e[0]?.dup() ?? this.undefined;
						return this._activeScope?.delete(n), t({ error: n }), this.undefined;
					}), this.promiseThenRaw(e, n, r).dispose();
				} finally {
					n?.dispose(), r?.dispose();
				}
			}, o, (e) => (`value` in e ? e.value : e.error).dispose());
		} catch (e) {
			return Promise.reject(e);
		}
	}
	observePromise(e, t = () => {}, n) {
		let r, i, a, o = new Promise((e, t) => {
			r = e, i = t;
		}), s = (e) => {
			this.promiseWaiters.delete(s), t(), a && n?.(a.value), a = void 0, o.catch(() => {}), i(e);
		};
		this.promiseWaiters.add(s);
		try {
			e((e) => {
				a = { value: e };
				let n = () => {
					this.promiseWaiters.delete(s) && (t(), a = void 0, r(e));
				};
				this.hostSettlementDepth ? queueMicrotask(n) : n();
			});
		} catch (e) {
			this.promiseWaiters.delete(s), t();
			let r = a;
			throw r && n?.(r.value), e;
		}
		return o;
	}
	promiseThenRaw(e, t, n) {
		return this.throwIfException(new K(this, this.exports.qjs_promise_then(e.ptr, t.ptr, n.ptr)));
	}
	markPromiseHandled(e) {
		this.assertNotDisposed(), this.exports.qjs_promise_mark_as_handled(e.ptr);
	}
	callFunction(e, t, ...n) {
		return this.throwIfException(this.callFunctionRaw(e, t, ...n));
	}
	construct(e, ...t) {
		this.assertNotDisposed();
		let n = t.length, r = 0;
		if (n > 0) {
			r = this.exports.wasm_malloc(n * 4);
			let e = new DataView(this.exports.memory.buffer);
			for (let i = 0; i < n; i++) e.setUint32(r + i * 4, t[i].ptr, !0);
		}
		let i = this.exports.qjs_call_constructor(e.ptr, n, r);
		return r && this.exports.wasm_free(r), this.throwIfException(new K(this, i));
	}
	callFunctionRaw(e, t, ...n) {
		this.assertNotDisposed();
		let r = n.length, i = 0;
		if (r > 0) {
			i = this.exports.wasm_malloc(r * 4);
			let e = new DataView(this.exports.memory.buffer);
			for (let t = 0; t < r; t++) e.setUint32(i + t * 4, n[t].ptr, !0);
		}
		let a = this.exports.qjs_call(e.ptr, t.ptr, r, i);
		return i && this.exports.wasm_free(i), new K(this, a);
	}
	setProp(e, t, n) {
		this.assertNotDisposed();
		let r;
		if (typeof t == `string`) {
			if (W(t)) {
				let r = {
					stack: [],
					error: void 0,
					hasError: !1
				};
				try {
					let i = B(r, this.newString(t), !1);
					this.setProp(e, i, n);
					return;
				} catch (e) {
					r.error = e, r.hasError = !0;
				} finally {
					V(r);
				}
			}
			let { ptr: i } = this.writeString(t);
			try {
				r = this.exports.qjs_set_prop_string(e.ptr, i, n.ptr);
			} finally {
				this.exports.wasm_free(i);
			}
		} else r = this.exports.qjs_set_prop_value(e.ptr, t.ptr, n.ptr);
		r < 0 && this.throwPendingException();
	}
	defineProp(e, t, n, r) {
		this.assertNotDisposed();
		let i = 0, a;
		if (r?.configurable && (i |= 1), r?.writable && (i |= 2), r?.enumerable && (i |= 4), typeof t == `string`) {
			if (W(t)) {
				let i = {
					stack: [],
					error: void 0,
					hasError: !1
				};
				try {
					let a = B(i, this.newString(t), !1);
					this.defineProp(e, a, n, r);
					return;
				} catch (e) {
					i.error = e, i.hasError = !0;
				} finally {
					V(i);
				}
			}
			let { ptr: o } = this.writeString(t);
			try {
				a = this.exports.qjs_define_prop_string(e.ptr, o, n.ptr, i);
			} finally {
				this.exports.wasm_free(o);
			}
		} else a = this.exports.qjs_define_prop_value(e.ptr, t.ptr, n.ptr, i);
		a < 0 && this.throwPendingException();
	}
	getProp(e, t) {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_get_prop_value(e.ptr, t.ptr));
	}
	getException() {
		return this.assertNotDisposed(), new K(this, this.exports.qjs_get_exception());
	}
	newError(e) {
		this.assertNotDisposed();
		let t = this.exports.qjs_new_error(), n = this.throwIfException(new K(this, t));
		try {
			let t = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let r = B(t, this.newString(typeof e == `string` ? e : e.message), !1);
				if (n.setProp(`message`, r), typeof e != `string` && e.name) {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let r = B(t, this.newString(e.name), !1);
						n.setProp(`name`, r);
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						V(t);
					}
				}
				if (typeof e != `string` && e.stack) {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let r = B(t, this.newString(e.stack), !1);
						n.setProp(`stack`, r);
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						V(t);
					}
				}
				return n;
			} catch (e) {
				t.error = e, t.hasError = !0;
			} finally {
				V(t);
			}
		} catch (e) {
			throw n.dispose(), e;
		}
	}
	typeof(e) {
		this.assertNotDisposed();
		let t = this.exports;
		return t.qjs_is_undefined(e.ptr) ? `undefined` : t.qjs_is_null(e.ptr) ? `object` : t.qjs_is_bool(e.ptr) ? `boolean` : t.qjs_is_number(e.ptr) ? `number` : t.qjs_is_big_int(e.ptr) ? `bigint` : t.qjs_is_string(e.ptr) ? `string` : t.qjs_is_symbol(e.ptr) ? `symbol` : t.qjs_is_function(e.ptr) ? `function` : t.qjs_is_object(e.ptr) ? `object` : `unknown`;
	}
	dump(e) {
		return this.assertNotDisposed(), this._dump(e, /* @__PURE__ */ new Map());
	}
	_dump(e, t) {
		let n = this.exports;
		if (n.qjs_is_undefined(e.ptr)) return;
		if (n.qjs_is_null(e.ptr)) return null;
		if (n.qjs_is_bool(e.ptr)) return n.qjs_get_bool(e.ptr) !== 0;
		if (n.qjs_is_number(e.ptr)) return n.qjs_get_float64(e.ptr);
		if (n.qjs_is_string(e.ptr)) return e.toString();
		if (n.qjs_is_big_int(e.ptr)) return e.toBigInt();
		if (n.qjs_is_symbol(e.ptr)) {
			let t = n.wasm_malloc(4), r = n.qjs_get_symbol_description(e.ptr, t), i = new DataView(n.memory.buffer).getUint32(t, !0);
			if (n.wasm_free(t), r === 1) {
				let e = new K(this, i), t = e.toString();
				return e.dispose(), Symbol.for(t);
			}
			r === 2 && new K(this, i).dispose();
			return;
		}
		if (n.qjs_is_array_buffer(e.ptr)) return e.toArrayBuffer();
		if (n.qjs_is_exception(e.ptr)) {
			let e = this.getException(), t = e.toString();
			return e.dispose(), Error(t);
		}
		if (n.qjs_is_function(e.ptr)) return;
		if (n.qjs_is_object(e.ptr)) {
			let r = n.qjs_get_value_ptr(e.ptr);
			if (r) {
				let e = t.get(r);
				if (e !== void 0) return e;
			}
		}
		let r = n.qjs_get_typed_array_type(e.ptr);
		if (r >= 0) return new ce[r](e.toArrayBuffer());
		if (e.isDataView) return new DataView(e.toArrayBuffer());
		if (n.qjs_is_array(e.ptr)) {
			let r = e.getProp(`length`), i = n.qjs_get_float64(r.ptr);
			r.dispose();
			let a = [], o = n.qjs_get_value_ptr(e.ptr);
			o && t.set(o, a);
			for (let r = 0; r < i; r++) {
				let i = n.qjs_get_prop_uint32(e.ptr, r), o = new K(this, i);
				a.push(this._dump(o, t)), o.dispose();
			}
			return a;
		}
		if (n.qjs_is_error(e.ptr)) {
			let t = e.getProp(`name`), n = e.getProp(`message`), r = e.getProp(`stack`), i = t.isUndefined ? `Error` : t.toString(), a = n.isUndefined ? `` : n.toString(), o = r.isUndefined ? void 0 : r.toString();
			t.dispose(), n.dispose(), r.dispose();
			let s = Error(a);
			return s.name = i, o !== void 0 && (s.stack = o), s;
		}
		if (n.qjs_is_object(e.ptr)) {
			let r = n.qjs_get_own_property_names(e.ptr), i = new K(this, r);
			if (n.qjs_is_exception(i.ptr) !== 0) return i.dispose(), {};
			let a = i.getProp(`length`), o = n.qjs_get_float64(a.ptr);
			a.dispose();
			let s = {}, c = n.qjs_get_value_ptr(e.ptr);
			c && t.set(c, s);
			for (let r = 0; r < o; r++) {
				let a = n.qjs_get_prop_uint32(i.ptr, r), o = new K(this, a), c = o.toString();
				o.dispose();
				let l = e.getProp(c);
				s[c] = this._dump(l, t), l.dispose();
			}
			return i.dispose(), s;
		}
	}
	hostToHandle(e) {
		if (this.assertNotDisposed(), e === void 0) return this.undefined;
		if (e === null) return this.null;
		if (e === !0) return this.true;
		if (e === !1) return this.false;
		if (typeof e == `number`) return this.newNumber(e);
		if (typeof e == `string`) return this.newString(e);
		if (typeof e == `bigint`) return this.newBigInt(e);
		if (typeof e == `symbol`) {
			let t = Symbol.keyFor(e);
			if (t !== void 0) return this.newSymbolFor(t);
			throw Error(`Cannot convert local symbol to QuickJS handle. Use Symbol.for() for cross-boundary symbols.`);
		}
		if (e instanceof Promise) {
			let t = this.newPromise(), n = (e, n) => {
				if (!this.disposed) {
					this.hostSettlementDepth++;
					try {
						let r = {
							stack: [],
							error: void 0,
							hasError: !1
						};
						try {
							let i;
							try {
								i = this.hostToHandle(e);
							} catch (e) {
								let n = {
									stack: [],
									error: void 0,
									hasError: !1
								};
								try {
									if (this.disposed) return;
									let r = B(n, this.exceptionToHandle(e), !1);
									t.reject(r), this.executePendingJobs();
									return;
								} catch (e) {
									n.error = e, n.hasError = !0;
								} finally {
									V(n);
								}
							}
							let a = B(r, i, !1);
							n ? t.reject(a) : t.resolve(a), this.executePendingJobs();
						} catch (e) {
							r.error = e, r.hasError = !0;
						} finally {
							V(r);
						}
					} catch (e) {
						if (this.disposed) return;
						if (this.isInterrupt(e)) {
							e.dispose();
							return;
						}
						this.asyncFailure = { error: e }, this.dispose();
					} finally {
						this.hostSettlementDepth--;
					}
				}
			};
			return e.then((e) => n(e, !1), (e) => n(e, !0)), t.handle;
		}
		if (e instanceof Error) return this.newError(e);
		if (e instanceof ArrayBuffer) return this.newArrayBuffer(e);
		if (e instanceof Uint8Array) return this.newUint8Array(e);
		if (ArrayBuffer.isView(e)) return this.newArrayBuffer(new Uint8Array(e.buffer, e.byteOffset, e.byteLength));
		if (Array.isArray(e)) {
			let t = this.newArray();
			try {
				for (let n = 0; n < e.length; n++) {
					let r = this.hostToHandle(e[n]);
					try {
						this.exports.qjs_set_prop_uint32(t.ptr, n, r.ptr) < 0 && this.throwPendingException();
					} finally {
						r.dispose();
					}
				}
				return t;
			} catch (e) {
				throw t.dispose(), e;
			}
		}
		if (typeof e == `object` && e) {
			let t = this.newObject();
			try {
				for (let [n, r] of Object.entries(e)) {
					let e = this.hostToHandle(r);
					try {
						t.setProp(n, e);
					} finally {
						e.dispose();
					}
				}
				return t;
			} catch (e) {
				throw t.dispose(), e;
			}
		}
		return this.undefined;
	}
	snapshot() {
		return this.assertNotDisposed(), this.snapshotWithMemory(new Uint8Array(this.exports.memory.buffer).slice());
	}
	snapshotBytes() {
		return this.assertNotDisposed(), e.serializeSnapshot(this.snapshotWithMemory(new Uint8Array(this.exports.memory.buffer)));
	}
	getLinearMemorySize() {
		return this.assertNotDisposed(), this.exports.memory.buffer.byteLength;
	}
	snapshotWithMemory(e) {
		return {
			memory: e,
			stackPointer: this.exports.__stack_pointer.value,
			runtimePtr: this.exports.qjs_get_runtime_ptr(),
			contextPtr: this.exports.qjs_get_context_ptr(),
			extensions: this.loadedExtensions.map((e) => ({
				name: e.name,
				memoryBase: e.memoryBase,
				tableBase: e.tableBase,
				initFn: e.initFn
			}))
		};
	}
	registerHostCallback(e, t) {
		this.hostCallbacks.set(e, t);
	}
	dispose() {
		if (!this.disposed) {
			if (this.disposed = !0, this.promiseWaiters.size) {
				let e = this.asyncFailure ? this.asyncFailure.error : /* @__PURE__ */ Error(`QuickJS instance has been disposed`);
				for (let t of this.promiseWaiters) t(e);
				this.promiseWaiters.clear();
			}
			this._global = null, this._undefined = null, this._null = null, this._true = null, this._false = null, this._ownedHandles.clear(), this.hostCallbacks.clear(), this._activeScope = null, this.exports = null, this.instance = null, this.module = null;
		}
	}
	[Symbol.dispose]() {
		this.dispose();
	}
	assertNotDisposed() {
		if (this.disposed) throw this.asyncFailure ? this.asyncFailure.error : Error(`QuickJS instance has been disposed`);
	}
	_getExports() {
		return this.exports;
	}
	_getMemory() {
		return this.exports.memory;
	}
	_writeString(e) {
		return this.writeString(e);
	}
	_readCString(e) {
		return this.readCString(e);
	}
};
const U = -(2n ** 63n), ue = 2n ** 63n - 1n;
function W(e) {
	return e.includes(`\0`) || !e.isWellFormed();
}
const de = new TextDecoder(), et = new TextEncoder();
function tt(e) {
	let t = !1;
	for (let n = e.indexOf(237); n !== -1 && n < e.length - 1; n = e.indexOf(237, n + 1)) {
		let r = e[n + 1];
		if (r >= 160 && r <= 191) {
			t = !0;
			break;
		}
	}
	if (!t) return de.decode(e);
	let n = ``, r = 0;
	for (; r < e.length;) {
		let t = e[r];
		if (t < 128) n += String.fromCharCode(t), r += 1;
		else if (t < 224) n += String.fromCharCode((t & 31) << 6 | e[r + 1] & 63), r += 2;
		else if (t < 240) n += String.fromCharCode((t & 15) << 12 | (e[r + 1] & 63) << 6 | e[r + 2] & 63), r += 3;
		else {
			let i = (t & 7) << 18 | (e[r + 1] & 63) << 12 | (e[r + 2] & 63) << 6 | e[r + 3] & 63;
			n += String.fromCodePoint(i), r += 4;
		}
	}
	return n;
}
var G = class extends Error {
	handle;
	#e;
	#t;
	#n;
	constructor(e) {
		let t = {
			stack: [],
			error: void 0,
			hasError: !1
		};
		try {
			super(), this.handle = e, delete this.stack;
			let n = B(t, e.getProp(`message`), !1);
			this.#e = e.getProp(`name`).consume((e) => e.isUndefined ? `Error` : e.toString()), this.#t = n.isUndefined ? e.toString() : n.toString(), this.#n = e.getProp(`stack`).consume((e) => e.isUndefined ? void 0 : e.toString());
		} catch (e) {
			t.error = e, t.hasError = !0;
		} finally {
			V(t);
		}
	}
	get name() {
		return this.#e;
	}
	set name(e) {
		this.#e = e;
	}
	get message() {
		return this.#t;
	}
	set message(e) {
		this.#t = e;
	}
	get stack() {
		return this.#n;
	}
	set stack(e) {
		this.#n = e;
	}
	dispose() {
		this.handle.dispose();
	}
	[Symbol.dispose]() {
		this.handle.dispose();
	}
}, K = class e {
	vm;
	ptr;
	disposed_ = !1;
	singleton;
	borrowed;
	_onDispose;
	constructor(e, t, n = !1, r = !1) {
		this.vm = e, this.ptr = t, this.singleton = n, this.borrowed = r, !n && !r && e._activeScope?.add(this);
	}
	get _isBorrowed() {
		return this.borrowed;
	}
	get disposed() {
		return this.disposed_;
	}
	get isUndefined() {
		return this.vm._getExports().qjs_is_undefined(this.ptr) !== 0;
	}
	get isNull() {
		return this.vm._getExports().qjs_is_null(this.ptr) !== 0;
	}
	get isBool() {
		return this.vm._getExports().qjs_is_bool(this.ptr) !== 0;
	}
	get isNumber() {
		return this.vm._getExports().qjs_is_number(this.ptr) !== 0;
	}
	get isString() {
		return this.vm._getExports().qjs_is_string(this.ptr) !== 0;
	}
	get isSymbol() {
		return this.vm._getExports().qjs_is_symbol(this.ptr) !== 0;
	}
	get isBigInt() {
		return this.vm._getExports().qjs_is_big_int(this.ptr) !== 0;
	}
	get isObject() {
		return this.vm._getExports().qjs_is_object(this.ptr) !== 0;
	}
	get isArray() {
		return this.vm._getExports().qjs_is_array(this.ptr) !== 0;
	}
	get isFunction() {
		return this.vm._getExports().qjs_is_function(this.ptr) !== 0;
	}
	get isError() {
		return this.vm._getExports().qjs_is_error(this.ptr) !== 0;
	}
	get isPromise() {
		return this.vm._getExports().qjs_is_promise(this.ptr) !== 0;
	}
	get isArrayBuffer() {
		return this.vm._getExports().qjs_is_array_buffer(this.ptr) !== 0;
	}
	get isProxy() {
		return this.vm._getExports().qjs_is_proxy(this.ptr) !== 0;
	}
	get isMap() {
		return this.vm._getExports().qjs_is_map(this.ptr) !== 0;
	}
	get isSet() {
		return this.vm._getExports().qjs_is_set(this.ptr) !== 0;
	}
	get isDate() {
		return this.vm._getExports().qjs_is_date(this.ptr) !== 0;
	}
	get isRegExp() {
		return this.vm._getExports().qjs_is_regexp(this.ptr) !== 0;
	}
	get isWeakRef() {
		return this.vm._getExports().qjs_is_weak_ref(this.ptr) !== 0;
	}
	get isWeakMap() {
		return this.vm._getExports().qjs_is_weak_map(this.ptr) !== 0;
	}
	get isWeakSet() {
		return this.vm._getExports().qjs_is_weak_set(this.ptr) !== 0;
	}
	get isDataView() {
		return this.vm._getExports().qjs_is_data_view(this.ptr) !== 0;
	}
	get identity() {
		return this.vm._getExports().qjs_get_value_ptr(this.ptr);
	}
	toBoolean() {
		return this.vm._getExports().qjs_get_bool(this.ptr) !== 0;
	}
	get classId() {
		return this.vm._getExports().qjs_get_class_id(this.ptr);
	}
	get className() {
		let t = new e(this.vm, this.vm._getExports().qjs_get_class_name(this.ptr));
		if (this.vm._getExports().qjs_is_exception(t.ptr) !== 0) throw t.dispose(), new G(this.vm.getException());
		try {
			return t.isUndefined ? void 0 : t.toString();
		} finally {
			t.dispose();
		}
	}
	get promiseState() {
		return this.vm._getExports().qjs_promise_state(this.ptr);
	}
	get typeof() {
		return this.vm.typeof(this);
	}
	get length() {
		let e = this.getProp(`length`), t = e.toNumber();
		return e.dispose(), t;
	}
	get constructorName() {
		let e = this.getProp(`constructor`);
		if (e.isUndefined || e.isNull) {
			e.dispose();
			return;
		}
		let t = e.getProp(`name`);
		if (e.dispose(), t.isUndefined || t.isNull) {
			t.dispose();
			return;
		}
		let n = t.toString();
		return t.dispose(), n;
	}
	keys() {
		let t = this.vm._getExports(), n = t.qjs_get_own_property_names(this.ptr), r = new e(this.vm, n);
		if (t.qjs_is_exception(r.ptr) !== 0) return r.dispose(), [];
		let i = r.getProp(`length`), a = t.qjs_get_float64(i.ptr);
		i.dispose();
		let o = [];
		for (let n = 0; n < a; n++) {
			let i = t.qjs_get_prop_uint32(r.ptr, n), a = new e(this.vm, i);
			o.push(a.toString()), a.dispose();
		}
		return r.dispose(), o;
	}
	getOwnPropertyNames() {
		let t = this.vm._getExports(), n = t.qjs_get_own_property_names_all(this.ptr), r = new e(this.vm, n);
		if (t.qjs_is_exception(r.ptr) !== 0) return r.dispose(), [];
		let i = r.getProp(`length`), a = t.qjs_get_float64(i.ptr);
		i.dispose();
		let o = [];
		for (let n = 0; n < a; n++) {
			let i = t.qjs_get_prop_uint32(r.ptr, n), a = new e(this.vm, i);
			o.push(a.toString()), a.dispose();
		}
		return r.dispose(), o;
	}
	getOwnPropertyKeys() {
		let t = this.vm._getExports(), n = t.qjs_get_own_property_keys(this.ptr), r = new e(this.vm, n);
		if (t.qjs_is_exception(r.ptr) !== 0) return r.dispose(), [];
		let i = r.getProp(`length`), a = t.qjs_get_float64(i.ptr);
		i.dispose();
		let o = [];
		for (let n = 0; n < a; n++) {
			let i = t.qjs_get_prop_uint32(r.ptr, n), a = new e(this.vm, i);
			a.isSymbol ? o.push(a) : (o.push(a.toString()), a.dispose());
		}
		return r.dispose(), o;
	}
	getOwnPropertyDescriptor(t) {
		let n = {
			stack: [],
			error: void 0,
			hasError: !1
		};
		try {
			let r = this.vm._getExports(), i, a;
			typeof t == `string` ? (i = this.vm.newString(t), a = i.ptr) : a = t.ptr;
			let o = r.qjs_get_own_property_descriptor(this.ptr, a);
			if (i?.dispose(), o === 0) return;
			let s = B(n, new e(this.vm, o), !1);
			if (r.qjs_is_exception(s.ptr) !== 0) throw new G(this.vm.getException());
			let c = s.getProp(`enumerable`).consume((e) => r.qjs_get_bool(e.ptr) !== 0), l = s.getProp(`configurable`).consume((e) => r.qjs_get_bool(e.ptr) !== 0);
			return s.hasOwnProperty(`value`) ? {
				value: s.getProp(`value`),
				writable: s.getProp(`writable`).consume((e) => r.qjs_get_bool(e.ptr) !== 0),
				enumerable: c,
				configurable: l
			} : {
				get: s.getProp(`get`),
				set: s.getProp(`set`),
				enumerable: c,
				configurable: l
			};
		} catch (e) {
			n.error = e, n.hasError = !0;
		} finally {
			V(n);
		}
	}
	hasOwnProperty(e) {
		if (W(e)) {
			let t = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let n = B(t, this.vm.newString(e), !1);
				return this.vm._getExports().qjs_has_own_property_value(this.ptr, n.ptr) === 1;
			} catch (e) {
				t.error = e, t.hasError = !0;
			} finally {
				V(t);
			}
		}
		let { ptr: t } = this.vm._writeString(e), n = this.vm._getExports().qjs_has_own_property(this.ptr, t);
		return this.vm._getExports().wasm_free(t), n === 1;
	}
	propertyIsEnumerable(e) {
		if (W(e)) {
			let t = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let n = B(t, this.vm.newString(e), !1);
				return this.vm._getExports().qjs_property_is_enumerable_value(this.ptr, n.ptr) === 1;
			} catch (e) {
				t.error = e, t.hasError = !0;
			} finally {
				V(t);
			}
		}
		let { ptr: t } = this.vm._writeString(e), n = this.vm._getExports().qjs_property_is_enumerable(this.ptr, t);
		return this.vm._getExports().wasm_free(t), n === 1;
	}
	getPrototypeOf() {
		let t = this.vm._getExports().qjs_get_prototype_of(this.ptr);
		return new e(this.vm, t);
	}
	getProxyTarget() {
		let t = this.vm._getExports().qjs_get_proxy_target(this.ptr), n = new e(this.vm, t);
		if (this.vm._getExports().qjs_is_exception(n.ptr) !== 0) throw n.dispose(), new G(this.vm.getException());
		return n;
	}
	getProxyHandler() {
		let t = this.vm._getExports().qjs_get_proxy_handler(this.ptr), n = new e(this.vm, t);
		if (this.vm._getExports().qjs_is_exception(n.ptr) !== 0) throw n.dispose(), new G(this.vm.getException());
		return n;
	}
	getProp(t) {
		if (W(t)) {
			let e = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let n = B(e, this.vm.newString(t), !1);
				return this.vm.getProp(this, n);
			} catch (t) {
				e.error = t, e.hasError = !0;
			} finally {
				V(e);
			}
		}
		let { ptr: n } = this.vm._writeString(t), r = this.vm._getExports().qjs_get_prop_string(this.ptr, n);
		return this.vm._getExports().wasm_free(n), new e(this.vm, r);
	}
	setProp(e, t) {
		this.vm.setProp(this, e, t);
	}
	defineProp(e, t, n) {
		this.vm.defineProp(this, e, t, n);
	}
	toNumber() {
		return this.vm._getExports().qjs_get_float64(this.ptr);
	}
	toBigInt() {
		let e = this.vm._getExports();
		if (e.qjs_is_big_int(this.ptr)) {
			let t = e.wasm_malloc(4), n = e.qjs_get_big_int_bytes(this.ptr, t), r = new DataView(e.memory.buffer).getUint32(t, !0);
			if (e.wasm_free(t), n === 0) throw new G(this.vm.getException());
			let i = new Uint8Array(e.memory.buffer, n, r).slice();
			return e.wasm_free(n), function(e) {
				if (e.length === 0) return 0n;
				let t = ``;
				for (let n = e.length - 1; n >= 0; n--) t += e[n].toString(16).padStart(2, `0`);
				let n = BigInt(`0x` + t);
				return e[e.length - 1] & 128 ? n - (1n << BigInt(e.length * 8)) : n;
			}(i);
		}
		let t = e.wasm_malloc(4), n = e.wasm_malloc(4);
		if (e.qjs_get_big_int64(this.ptr, t, n) !== 0) throw e.wasm_free(t), e.wasm_free(n), Error(`Failed to convert value to BigInt`);
		let r = new DataView(e.memory.buffer), i = r.getUint32(t, !0), a = r.getInt32(n, !0);
		return e.wasm_free(t), e.wasm_free(n), BigInt(a) << 32n | BigInt(i);
	}
	toArrayBuffer() {
		let e = this.vm._getExports(), t = e.wasm_malloc(8);
		try {
			let n = e.qjs_get_bytes(this.ptr, t, t + 4) >>> 0, r = new DataView(e.memory.buffer);
			switch (r.getUint32(t + 4, !0)) {
				case 1: throw Error(`Value is not an ArrayBuffer, typed array or DataView`);
				case 2: throw Error(`Cannot read a detached ArrayBuffer`);
				case 3: throw Error(`Typed array or DataView is out of bounds`);
			}
			let i = r.getUint32(t, !0);
			return e.memory.buffer.slice(n, n + i);
		} finally {
			e.wasm_free(t);
		}
	}
	toUint8Array() {
		return new Uint8Array(this.toArrayBuffer());
	}
	toString() {
		let e = this.vm._getExports(), t = e.wasm_malloc(4);
		if (t === 0) throw Error(`wasm_malloc failed`);
		try {
			let n = e.qjs_get_string_len(this.ptr, t);
			if (n === 0) return `<null>`;
			let r = new DataView(e.memory.buffer).getUint32(t, !0), i = tt(new Uint8Array(e.memory.buffer, n, r));
			return e.qjs_free_cstring(n), i;
		} finally {
			e.wasm_free(t);
		}
	}
	consume(e) {
		try {
			return e(this);
		} finally {
			this.dispose();
		}
	}
	dup() {
		return new e(this.vm, this.vm._getExports().qjs_dup_value(this.ptr));
	}
	dispose() {
		if (!(this.singleton || this.borrowed) && !this.disposed_) {
			this.disposed_ = !0, this._onDispose?.(), this._onDispose = void 0;
			let e = this.vm._getExports();
			e && e.qjs_free_value(this.ptr);
		}
	}
	[Symbol.dispose]() {
		this.dispose();
	}
}, nt = /* @__PURE__ */ f(re(), 1), rt = class {
	context;
	rebuilding;
	rebuildingGeneration = -1;
	generation = 0;
	ingestedBytes = 0;
	get estimatedBytes() {
		return this.context ? this.ingestedBytes + this.context.stats.recoveryBytes : 0;
	}
	constructor(e) {
		e || (this.context = new uv());
	}
	ingest(e, t) {
		if (this.generation++, this.context) try {
			this.context.ingest(E(e).payload, g1(), t), this.ingestedBytes += e.byteLength;
		} catch {
			this.context = void 0, this.ingestedBytes = 0;
		}
	}
	forInput(e, t) {
		if (this.context) return this.context;
		if (!new TextDecoder().decode(e).includes(`StateRefV1`) || !new uv().needsRecovery(E(e).payload)) return;
		let n = this.generation;
		return this.rebuilding && this.rebuildingGeneration !== n ? this.rebuilding.then(() => this.forInput(e, t)) : (this.rebuilding ||= (this.rebuildingGeneration = n, t().then((e) => (n === this.generation && (this.context = e), e)).finally(() => {
			this.rebuilding = void 0;
		})), this.rebuilding);
	}
}, it = function(e, t, n) {
	if (t != null) {
		if (typeof t != `object` && typeof t != `function`) throw TypeError(`Object expected.`);
		var r, i;
		if (n) {
			if (!Symbol.asyncDispose) throw TypeError(`Symbol.asyncDispose is not defined.`);
			r = t[Symbol.asyncDispose];
		}
		if (r === void 0) {
			if (!Symbol.dispose) throw TypeError(`Symbol.dispose is not defined.`);
			r = t[Symbol.dispose], n && (i = r);
		}
		if (typeof r != `function`) throw TypeError(`Object not disposable.`);
		i && (r = function() {
			try {
				i.call(this);
			} catch (e) {
				return Promise.reject(e);
			}
		}), e.stack.push({
			value: t,
			dispose: r,
			async: n
		});
	} else n && e.stack.push({ async: !0 });
	return t;
}, at = (function(e) {
	return function(t) {
		function n(n) {
			t.error = t.hasError ? new e(n, t.error, `An error was suppressed during disposal.`) : n, t.hasError = !0;
		}
		var r, i = 0;
		function a() {
			for (; r = t.stack.pop();) try {
				if (!r.async && i === 1) return i = 0, t.stack.push(r), Promise.resolve().then(a);
				if (r.dispose) {
					var e = r.dispose.call(r.value);
					if (r.async) return i |= 2, Promise.resolve(e).then(a, function(e) {
						return n(e), a();
					});
				} else i |= 1;
			} catch (e) {
				n(e);
			}
			if (i === 1) return t.hasError ? Promise.reject(t.error) : Promise.resolve();
			if (t.hasError) throw t.error;
		}
		return a();
	};
})(typeof SuppressedError == `function` ? SuppressedError : function(e, t, n) {
	var r = Error(n);
	return r.name = `SuppressedError`, r.error = e, r.suppressed = t, r;
});
const ot = new TextEncoder(), st = new TextDecoder(), ct = typeof Uint8Array.fromBase64 == `function` && typeof Uint8Array.prototype.toBase64 == `function`, lt = typeof Buffer == `function`;
function q(e) {
	if (e.length === 0) return `.`;
	if (ct) return e.toBase64?.();
	if (lt) return Buffer.from(e.buffer, e.byteOffset, e.byteLength).toString(`base64`);
	let t = ``;
	for (let n = 0; n < e.length; n++) t += String.fromCharCode(e[n]);
	return btoa(t);
}
function ut(e) {
	if (e === `.`) return /* @__PURE__ */ new Uint8Array();
	if (ct) return Uint8Array.fromBase64?.(e);
	if (lt) return new Uint8Array(Buffer.from(e, `base64`));
	let t = atob(e), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
	return n;
}
const dt = /* @__PURE__ */ `WORKFLOW_ABORT_STREAM_NAME.WORKFLOW_ABORT_HOOK_TOKEN.BODY_INIT.WORKFLOW_STREAM_NAME.WORKFLOW_STREAM_TYPE.WORKFLOW_STREAM_FRAMING.WORKFLOW_STREAM_SERVER_RUN_ID.WORKFLOW_STREAM_SERVER_DEPLOYMENT_ID.WEBHOOK_RESPONSE_WRITABLE.WORKFLOW_USE_STEP.workflow-serialize.workflow-deserialize.workflow-class-registry.@workflow/errors//FatalError.@workflow/errors//HookConflictError.@workflow/errors//HookForceClaimedError.@workflow/errors//LockConcurrencyTooHighError.@workflow/errors//LockFailedError.@workflow/errors//LockLostError.@workflow/errors//LockWaitlistFullError.@workflow/errors//RateLimitMaxWaitError.@workflow/errors//RetryableError.@workflow/errors//RuntimeDecryptionError.@workflow/errors//StreamError.@workflow/errors//WorkflowStartError.@workflow/core//LockSlot`.split(`.`), en = `(() => ({
  state: (()=>{"use strict";var stateGuest=(()=>{var x=Object.defineProperty;var de=Object.getOwnPropertyDescriptor;var ye=Object.getOwnPropertyNames;var he=Object.prototype.hasOwnProperty;var ge=(t,e)=>{for(var r in e)x(t,r,{get:e[r],enumerable:!0})},be=(t,e,r,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of ye(e))!he.call(t,o)&&o!==r&&x(t,o,{get:()=>e[o],enumerable:!(n=de(e,o))||n.enumerable});return t};var we=t=>be(x({},"__esModule",{value:!0}),t);var Ge={};ge(Ge,{createGuestState:()=>Qe});var O=class{constructor(e,r){this.flat=e;this.recordTag=r;this.length=e.length}flat;recordTag;length;refs;records;pinned(e,r,n){let o=this.recordValues().get(Q(e,r));if(o===void 0)return;let s=this.references(),a=l=>s[l]>1,i=new WeakSet,c=new Map,f=l=>{let p=this.flat[l];if(p===null||typeof p!="object")return!1;let y=c.get(l);if(y!==void 0)return y;c.set(l,!0);let k=L(this.flat[l]).map(f).includes(!0)||a(l);return c.set(l,k),k},d=(l,p)=>{if(p===null||typeof p!="object")return!1;if(!c.has(l)){c.set(l,!0);let g=u(l,p);c.set(l,g||a(l))}let y=c.get(l)===!0;return y&&i.add(p),y},u=(l,p)=>{let y=ke(this.flat[l],p);return y===void 0?L(this.flat[l]).map(f).includes(!0):y.map(([g,k])=>d(g,k)).includes(!0)};return d(o,n),i}references(){if(this.refs!==void 0)return this.refs;let e=new Uint32Array(this.length);for(let r=0;r<this.length;r++)for(let n of L(this.flat[r]))n<this.length&&e[n]++;return this.refs=e,e}recordValues(){if(this.records!==void 0)return this.records;let e=new Map;for(let r=0;r<this.length;r++){let n=this.flat[r];if(!Array.isArray(n)||n[0]!==this.recordTag||typeof n[1]!="number")continue;let o=this.flat[n[1]];if(!G(o))continue;let s=c=>typeof o[c]=="number"?this.flat[o[c]]:void 0,a=s("logId"),i=s("version");s("kind")!=="full"||typeof a!="string"||typeof i!="string"||typeof o.value!="number"||e.set(Q(a,i),o.value)}return this.records=e,e}};function Q(t,e){return JSON.stringify([t,e])}function me(t){return Array.isArray(t)&&typeof t[0]!="string"&&t[0]!==-7}function G(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)}function ke(t,e){let r=e;if(Array.isArray(t)&&t[0]==="null"){let n=[];for(let o=1;o<t.length;o+=2)n.push([t[o+1],r[t[o]]]);return n}if(me(t))return t.flatMap((n,o)=>typeof n=="number"&&n>=0?[[n,r[o]]]:[]);if(G(t))return Object.keys(t).map(n=>[t[n],r[n]])}function L(t){if(t===null||typeof t!="object")return[];if(!Array.isArray(t))return _(Object.values(t));let e=t[0];return typeof e=="string"?e==="Map"||e==="Set"?_(t.slice(1)):e==="null"?_(t.filter((r,n)=>n>=2&&n%2===0)):typeof t[1]=="number"?_([t[1]]):[]:_(e===-7?t.filter((r,n)=>n>=3&&n%2===1):t)}function _(t){return t.filter(e=>typeof e=="number"&&e>=0)}function v(t,e,r){let n=Symbol.for(\`\${t}/v\${e}\`),o=globalThis,s=o[n];if(s!==void 0)return s;let a=r();return o[n]=a,a}var Se=/[\\ud800-\\udfff]/,ot=typeof String.prototype.isWellFormed=="function"?t=>t.isWellFormed():t=>!Se.test(t);function $(t){return!(!Number.isInteger(t)||t<0||t>4294967294)}function q(t){return!(!Number.isInteger(t)||t<0||t>4294967295)}function Oe(t){return Uint8Array.fromBase64(t).buffer}function Ae(t){return Uint8Array.from(Buffer.from(t,"base64")).buffer}function _e(t){let e=atob(t),r=e.length,n=new Uint8Array(r);for(let o=0;o<r;o++)n[o]=e.charCodeAt(o);return n.buffer}var je=typeof Uint8Array.fromBase64=="function",Ie=typeof process=="object"&&process.versions?.node!==void 0;var Z=je?Oe:Ie?Ae:_e;function te(t,e){if(!e)return t;let r={};for(let n of Object.keys(t))r[n]=e[n]??t[n];return r}var Re=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,"byteLength")?.get,ee=typeof SharedArrayBuffer>"u"?void 0:Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype,"byteLength")?.get,Ee={fromPrimitive:t=>t,fromISOString:t=>new Date(t),fromStringValue:(t,e)=>t==="URL"?new URL(e):t==="URLSearchParams"?new URLSearchParams(e):Temporal[t.slice(9)].from(e),fromArrayBuffer:t=>t,fromRegExpInfo:(t,e)=>new RegExp(t,e),fromViewInfo:(t,e,r,n)=>{try{Re.call(e)}catch(s){if(!ee)throw s;ee.call(e)}let o=globalThis[t];return r!==void 0?new o(e,r,n):new o(e)},box:t=>Object(t),createArray:t=>new Array(t),createSparseArray:t=>{let e=[];return e[4294967294]=void 0,delete e[4294967294],e.length=t,e},createObject:()=>({}),createNullPrototypeObject:()=>Object.create(null),createSet:()=>new Set,createMap:()=>new Map,set:(t,e,r)=>{t[e]=r},addValue:(t,e)=>{t.add(e)},addEntry:(t,e,r)=>{t.set(e,r)}},ne=Object.freeze(Ee);function m(){throw new Error("Invalid input")}function K(t,e,r){let n=te(ne,r?.operations);if(typeof t=="number")return c(t,!0);(!Array.isArray(t)||t.length===0)&&m();let o=t,s=Array(o.length),a=null;function i(f){return(!$(f)||f>=o.length)&&m(),o[f]}function c(f,d=!1){if(f===-1)return n.fromPrimitive(void 0);if(f===-3)return n.fromPrimitive(NaN);if(f===-4)return n.fromPrimitive(1/0);if(f===-5)return n.fromPrimitive(-1/0);if(f===-6)return n.fromPrimitive(-0);if((d||typeof f!="number")&&m(),f in s)return s[f];f>=o.length&&m();let u=o[f];if(!u||typeof u!="object")s[f]=n.fromPrimitive(u);else if(Array.isArray(u))if(typeof u[0]=="string"){let l=u[0],p=e&&Object.hasOwn(e,l)?e[l]:void 0;if(p){let y=u[1];if(typeof y!="number"&&(y=o.push(u[1])-1),Object.hasOwn(s,y))return s[f]=p(s[y]);if(a??=new Set,a.has(y))throw new Error("Invalid circular reference");return a.add(y),s[f]=p(c(y)),a.delete(y),s[f]}switch(l){case"Date":s[f]=n.fromISOString(u[1]);break;case"Set":let y=n.createSet();s[f]=y;for(let h=1;h<u.length;h+=1)n.addValue(y,c(u[h]));break;case"Map":let g=n.createMap();s[f]=g;for(let h=1;h<u.length;h+=2)n.addEntry(g,c(u[h]),c(u[h+1]));break;case"RegExp":s[f]=n.fromRegExpInfo(u[1],u[2]);break;case"Object":{let h=u[1];if(!(h===-3||h===-4||h===-5||h===-6)){let A=i(h),pe=Array.isArray(A)&&A[0]==="BigInt";(A===void 0||typeof A=="object")&&!pe&&m()}s[f]=n.box(c(h));break}case"BigInt":s[f]=n.fromPrimitive(BigInt(u[1]));break;case"null":let k=n.createNullPrototypeObject();s[f]=k;for(let h=1;h<u.length;h+=2){let S=u[h];if(typeof S!="string")throw new Error("Cannot parse an object with a non-string key");if(S==="__proto__")throw new Error("Cannot parse an object with a \`__proto__\` property");n.set(k,S,c(u[h+1]))}break;case"Int8Array":case"Uint8Array":case"Uint8ClampedArray":case"Int16Array":case"Uint16Array":case"Float16Array":case"Int32Array":case"Uint32Array":case"Float32Array":case"Float64Array":case"BigInt64Array":case"BigUint64Array":case"DataView":{let h=u[1],S=i(h);(!Array.isArray(S)||S[0]!=="ArrayBuffer")&&m();let A=c(h);s[f]=n.fromViewInfo(l,A,u[2],u[3]);break}case"ArrayBuffer":{let h=u[1];if(typeof h!="string")throw new Error("Invalid ArrayBuffer encoding");s[f]=n.fromArrayBuffer(Z(h));break}case"URL":case"URLSearchParams":case"Temporal.Duration":case"Temporal.Instant":case"Temporal.PlainDate":case"Temporal.PlainTime":case"Temporal.PlainDateTime":case"Temporal.PlainMonthDay":case"Temporal.PlainYearMonth":case"Temporal.ZonedDateTime":{s[f]=n.fromStringValue(l,u[1]);break}default:throw new Error(\`Unknown type \${l}\`)}}else if(u[0]===-7){let l=u[1];q(l)||m();let p=n.createSparseArray(l);s[f]=p;for(let y=2;y<u.length;y+=2){let g=u[y];(!$(g)||g>=l)&&m(),n.set(p,g,c(u[y+1]))}}else{let l=n.createArray(u.length);s[f]=l;for(let p=0;p<u.length;p+=1){let y=u[p];y!==-2&&n.set(l,p,c(y))}}else{let l=n.createObject();s[f]=l;for(let p of Object.keys(u)){if(p==="__proto__")throw new Error("Cannot parse an object with a \`__proto__\` property");n.set(l,p,c(u[p]))}}return s[f]}return c(0)}function b(t){if(typeof t!="object"||t===null||Array.isArray(t))return!1;let e=Object.getPrototypeOf(t);return e===null||Object.getPrototypeOf(e)===null}function H(t,e){return Object.getPrototypeOf(t)===null==(Object.getPrototypeOf(e)===null)}function I(t,e){if(Object.is(t,e))return!0;if(t instanceof Date&&e instanceof Date)return t.getTime()===e.getTime();if(t instanceof Uint8Array&&e instanceof Uint8Array)return t.length===e.length&&t.every((r,n)=>r===e[n]);if(Array.isArray(t)&&Array.isArray(e)){if(t.length!==e.length)return!1;for(let r=0;r<t.length;r++)if(r in t!=r in e||!I(t[r],e[r]))return!1;return!0}if(b(t)&&b(e)){let r=Object.keys(t),n=Object.keys(e);return H(t,e)&&r.length===n.length&&r.every((o,s)=>n[s]===o&&I(t[o],e[o]))}return!1}function D(t,e,r=[],n=[]){if(Object.is(t,e))return n;if(Array.isArray(t)&&Array.isArray(e)){if(U(t)||U(e))return n.push({op:"set",path:r,value:e}),n;if(e.length>=t.length&&t.every((o,s)=>I(o,e[s])))e.length>t.length&&n.push({op:"append",path:r,items:e.slice(t.length)});else if(e.length===t.length)for(let o=0;o<e.length;o++)D(t[o],e[o],[...r,o],n);else n.push({op:"set",path:r,value:e});return n}if(b(t)&&b(e)&&H(t,e)){let o=Object.keys(t),s=Object.keys(e);for(let i of o)Object.hasOwn(e,i)||n.push({op:"del",path:[...r,i]});for(let i of s)Object.hasOwn(t,i)?D(t[i],e[i],[...r,i],n):n.push({op:"set",path:[...r,i],value:e[i]});return[...o.filter(i=>Object.hasOwn(e,i)),...s.filter(i=>!Object.hasOwn(t,i))].some((i,c)=>i!==s[c])&&n.push({op:"order",path:r,keys:s}),n}return I(t,e)||n.push({op:"set",path:r,value:e}),n}function U(t){for(let e=0;e<t.length;e++)if(!(e in t))return!0;return!1}function re(t,e,r){return z(t,e,new Map,r)}function z(t,e,r,n){if(Object.is(t,e))return t;if(e===null||typeof e!="object")return e;let o=r.get(e);if(o!==void 0)return o;let s=n?.has(e)===!0;if(Object.isFrozen(e)){let a=!s&&I(t,e)?t:e;return r.set(e,a),a}if(Array.isArray(t)&&Array.isArray(e)){if(U(t)||U(e))return e;r.set(e,e);let a=!s&&t.length===e.length;for(let i=0;i<e.length;i++){if(i>=t.length)continue;let c=z(t[i],e[i],r,n);e[i]=c,Object.is(c,t[i])||(a=!1)}return a&&r.set(e,t),a?t:e}if(b(t)&&b(e)&&H(t,e)){r.set(e,e);let a=Object.keys(t),i=Object.keys(e),c=!s&&a.length===i.length&&a.every((f,d)=>i[d]===f);for(let f of i){if(!Object.hasOwn(t,f)){c=!1;continue}let d=z(t[f],e[f],r,n);C(e,f,d),Object.is(d,t[f])||(c=!1)}return c&&r.set(e,t),c?t:e}return!s&&I(t,e)?t:e}function N(t){try{return JSON.stringify(t)?.length??0}catch{return Number.MAX_SAFE_INTEGER}}function ve(t,e){return Object.hasOwn(t,e)?t[e]:void 0}function C(t,e,r){!Object.hasOwn(t,e)&&e in t?Object.defineProperty(t,e,{value:r,enumerable:!0,writable:!0,configurable:!0}):t[e]=r}function oe(t){let e=Object.getPrototypeOf(t)===null?Object.create(null):{};for(let r of Object.keys(t))C(e,r,t[r]);return e}function j(t,e,r,n,o){if(r===e.length)return n(t);let s=e[r];if(Array.isArray(t)){let i=o.has(t)?t:t.slice();return o.add(i),i[Number(s)]=j(t[Number(s)],e,r+1,n,o),i}if(!b(t))throw new Error("State change does not match its base");let a=o.has(t)?t:oe(t);return o.add(a),C(a,String(s),j(ve(t,String(s)),e,r+1,n,o)),a}function se(t,e){let r=new WeakSet,n=t;for(let o of e)if(o.op==="set")n=j(n,o.path,0,()=>o.value,r);else if(o.op==="append")n=j(n,o.path,0,s=>{if(!Array.isArray(s))throw new Error("State append does not match its base");if(r.has(s)){for(let i of o.items)s.push(i);return s}let a=[...s,...o.items];return r.add(a),a},r);else if(o.op==="order")n=j(n,o.path,0,s=>{if(!b(s)||o.keys.length!==Object.keys(s).length||!o.keys.every(i=>Object.hasOwn(s,i)))throw new Error("State key order does not match its base");let a=Object.getPrototypeOf(s)===null?Object.create(null):{};for(let i of o.keys)C(a,i,s[i]);return r.add(a),a},r);else{let s=o.path.slice(0,-1),a=o.path[o.path.length-1];n=j(n,s,0,i=>{if(!b(i))throw new Error("State delete does not match its base");let c=r.has(i)?i:oe(i);return r.add(c),delete c[String(a)],c},r)}return n}var R="StateRefV1",Ue="StateSrcV1",Ne=64*1024,Ce=1e3,ie=128,Be=1e4,Fe=256,We=64,W=256,Ve=1e5,xe=4,E=class extends Error{name="WorkflowStateMissingError"};var Le=new Map;function $e(t,e){if(!Array.isArray(e))return;let r=t;for(let n of e){if(typeof r=="string"||r===void 0||typeof n!="string"&&typeof n!="number")return;r=r.get(n)}return typeof r=="string"?r:void 0}function ae(t){return JSON.stringify(t).length}var T=class{constructor(e,r){this.id=e;this.path=r}id;path},X=Symbol.for("@workflow/core//state-refs-opaque"),Ke=new Set(["null","Object","DataView","Float16Array","Temporal.Duration","Temporal.Instant","Temporal.PlainDate","Temporal.PlainTime","Temporal.PlainDateTime","Temporal.PlainMonthDay","Temporal.PlainYearMonth","Temporal.ZonedDateTime"]);function fe(t){let e=globalThis.atob(t==="."?"":t),r=new Uint8Array(e.length);for(let n=0;n<e.length;n++)r[n]=e.charCodeAt(n);return r.buffer}var w=t=>e=>new t(fe(e)),ue={ArrayBuffer:fe,BigInt:t=>BigInt(t),BigInt64Array:w(BigInt64Array),BigUint64Array:w(BigUint64Array),DataViewBytes:w(DataView),Date:t=>new Date(t),Float32Array:w(Float32Array),Float64Array:w(Float64Array),Int8Array:w(Int8Array),Int16Array:w(Int16Array),Int32Array:w(Int32Array),Map:t=>new Map(t),RegExp:t=>new RegExp(t.source,t.flags),Set:t=>new Set(t),URL:t=>new URL(t),URLSearchParams:t=>new URLSearchParams(t==="."?"":t),Uint8Array:w(Uint8Array),Uint8ClampedArray:w(Uint8ClampedArray),Uint16Array:w(Uint16Array),Uint32Array:w(Uint32Array)};function ce(t){if(!(!t||typeof t!="object"||Object.isFrozen(t))&&!ArrayBuffer.isView(t)){Object.freeze(t);for(let e of Object.keys(t))ce(t[e])}}function ze(t){return Array.isArray(t)?t.slice():Object.getPrototypeOf(t)===null?Object.assign(Object.create(null),t):{...t}}function He(t){try{return JSON.stringify(t)?.length??0}catch{return 0}}function M(t,e){if(typeof t!="string"||t.length===0||t.length>Fe)throw new Error(\`Invalid \${e}\`);return t}function P(t){if(ArrayBuffer.isView(t))return!0;switch(Object.prototype.toString.call(t)){case"[object Date]":return B(()=>Date.prototype.getTime.call(t));case"[object Map]":return B(()=>Map.prototype.has.call(t,void 0));case"[object Set]":return B(()=>Set.prototype.has.call(t,void 0));case"[object ArrayBuffer]":return B(()=>Reflect.apply(Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,"byteLength")?.get,t,[]));default:return!1}}function B(t){try{return t(),!0}catch{return!1}}function le(t,e,r){let n=Object.prototype.toString.call(t);if(n!=="[object Map]"&&n!=="[object Set]"||(r.get(t)??-1)>=e)return!0;if(e>W)return!1;let o=!0,s=a=>{if(o){if(a===null||typeof a!="object"){(typeof a=="function"||typeof a=="symbol")&&(o=!1);return}if(!F.has(a)){if(P(a)){le(a,e+1,r)||(o=!1);return}Y(a,e+1,r)||(o=!1)}}};return n==="[object Map]"?Map.prototype.forEach.call(t,(a,i)=>{s(i),s(a)}):Set.prototype.forEach.call(t,a=>s(a)),o&&r.set(t,e),o}var F=v("@workflow/core//frozen-state",1,()=>new WeakSet);function Y(t,e=0,r){if(t===null||typeof t!="object")return!1;if(F.has(t))return!0;if(e>W||!Object.isFrozen(t)||!Array.isArray(t)&&!b(t))return!1;r??=new Map;for(let o of Object.keys(t)){let s=Object.getOwnPropertyDescriptor(t,o);if(s===void 0||!("value"in s))return!1}let n=Array.isArray(t)?t:Object.keys(t).map(o=>t[o]);for(let o of n){if(o===null||typeof o!="object"){if(typeof o=="function"||typeof o=="symbol")return!1;continue}if(!F.has(o)){if(P(o)){if(!le(o,e+1,r))return!1;continue}if(!Y(o,e+1,r))return!1}}return F.add(t),!0}function Xe(t){let e=[],r=Object.prototype.toString.call(t);if(r==="[object Map]"||r==="[object Set]")try{return r==="[object Map]"?Map.prototype.forEach.call(t,(n,o)=>{e.push(o,n)}):Set.prototype.forEach.call(t,n=>{e.push(n)}),e}catch{}for(let n of Object.keys(t))e.push(t[n]);return e}function Ye(){return globalThis.crypto.randomUUID()}var V=class t{constructor(e=Ye){this.allocateId=e}allocateId;versions=new Map;versionOf=new WeakMap;owners=new WeakMap;recentInputs=[];order=new Map;latestOfLog=new Map;reading;inside=new WeakSet;standalone=!1;writesSourceRefs=!0;writesRecords=!0;forStep(){let e=new t(this.allocateId);return e.parent=this,e.registrations=this.registrations,e.sources=this.sources,e.strings=this.strings,e.recentInputs=[...this.recentInputs],e.standalone=this.standalone,e.writesSourceRefs=this.writesSourceRefs,e.writesRecords=this.writesRecords,Object.assign(e.stats,this.stats),e}version(e){return this.versions.get(e)??this.parent?.version(e)}versionOfValue(e){return this.versionOf.get(e)??this.parent?.versionOfValue(e)}ownerOf(e){return this.owners.get(e)??this.parent?.ownerOf(e)}rank(e){return this.order.get(e)??this.parent?.rank(e)??0}latestVersionOf(e){let r=this.latestOfLog.get(e);return(r===void 0?void 0:this.versions.get(r))??this.parent?.latestVersionOf(e)}static standalone(){let e=new t;return e.standalone=!0,e}sources=new Map;strings=new Map;parent;registrations={count:0};stats={refs:0,patches:0,full:0,sourceRefs:0,recoveryFetches:0,recoveryBytes:0,recoveryMs:0,collectedReplayContexts:0};readFlattened(e,r){let n=this.reading;this.reading=e instanceof O?e:Array.isArray(e)?new O(e,R):void 0;try{return r()}finally{this.reading=n}}beginWrite(){this.inside=new WeakSet}reduce=e=>this.reduceValue(e,!0);reduceInput=e=>this.reduceValue(e,!1);reduceValue(e,r){return e===null||typeof e!="object"?!1:this.inside.has(e)?(this.markInside(e),!1):this.standalone||!this.writesRecords||!Y(e)?!1:this.reduceTracked(e,r)}markInside(e){if(P(e))return;let r=Array.isArray(e)?e:Object.keys(e).map(n=>e[n]);for(let n of r)n!==null&&typeof n=="object"&&!this.isKnown(n)&&this.inside.add(n)}isKnown(e){let r=this.versionOfValue(e);return r!==void 0&&this.version(r)!==void 0}markOps(e){for(let r of e){let n=r.op==="set"?[r.value]:r.op==="append"?r.items:[];for(let o of n)o!==null&&typeof o=="object"&&!this.isKnown(o)&&this.inside.add(o)}}findBase(e){let r=new Map,n=[e];for(;n.length>0;){let s=n.pop();if(s===null||typeof s!="object"||s!==e&&this.versionOfValue(s)!==void 0)continue;let a=s===e?void 0:this.ownerOf(s);if(a!==void 0){r.set(a,(r.get(a)??0)+1);continue}if(!P(s))if(Array.isArray(s))for(let i of s)n.push(i);else for(let i of Object.keys(s))n.push(s[i])}if(r.size===0)return this.closestInput(e);let o;for(let[s,a]of r){if(this.version(s)===void 0)continue;let i=o===void 0?-1:r.get(o);(a>i||a===i&&this.rank(s)>this.rank(o))&&(o=s)}return o}closestInput(e){let r,n=Number.POSITIVE_INFINITY;for(let o of this.recentInputs){let s=this.version(o);if(s===void 0)continue;let a=D(s.value,e);if(a.some(c=>c.op==="set"&&c.path.length===0))continue;let i=N(a);i<n&&(r=o,n=i)}return r}register(e,r){this.versions.set(e,r),this.order.set(e,++this.registrations.count),this.latestOfLog.set(r.logId,e);let{value:n}=r;if(n===null||typeof n!="object")return;this.versionOf.set(n,e);let o=[n];for(;o.length>0;){let s=o.pop();if(s===null||typeof s!="object")continue;let a=this.ownerOf(s)!==void 0;if(this.owners.set(s,e),!(a||P(s)))if(Array.isArray(s))for(let i of s)o.push(i);else for(let i of Object.keys(s))o.push(s[i])}}shareWithPrevious(e,r,n){let o=this.latestVersionOf(e)?.value;if(o===null||typeof o!="object"||n===null||typeof n!="object")return n;let s=this.reading?.pinned(e,r,n);return s===void 0?n:re(o,n,s)}reduceSourceRef=e=>e instanceof T?[e.id,e.path]:!1;reviveSourceRef=([e,r])=>new T(M(e,"state source id"),r);revive=e=>this.reviveRecord(e,!0);reviveInput=e=>this.reviveRecord(e,!1);reviveRecord(e,r){switch(e.kind){case"source":return this.reviveSource(e);case"ref":case"patch":case"full":return this.reviveTracked(e,r);default:throw new Error("Unknown workflow state record")}}reduceTracked(e,r){let n=this.versionOfValue(e),o=n===void 0?void 0:this.version(n);if(n!==void 0&&o!==void 0)return this.stats.refs++,{kind:"ref",logId:o.logId,version:n};let s=this.findBase(e),a=s===void 0?void 0:this.version(s);if(s!==void 0&&a!==void 0){let i=D(a.value,e);if(i.length===0)return r&&this.versionOf.set(e,s),this.stats.refs++,{kind:"ref",logId:a.logId,version:s};let c=a.bytesSinceFull+N(i),f=a.recordsSinceFull+1,d=this.snapshotRule(e,c,a.measured),{measured:u}=d,l=d.snapshot||f>=Ce,p=i.some(y=>y.op==="set"&&y.path.length===0);if(!l&&!p){let y=this.allocateId();return r&&this.register(y,{logId:a.logId,value:e,bytesSinceFull:c,recordsSinceFull:f,measured:u}),this.stats.patches++,this.markOps(i),{kind:"patch",logId:a.logId,base:s,version:y,ops:this.withSourceRefs(i)}}return this.writeFull(e,a.logId,r,u)}return this.writeFull(e,this.allocateId(),r,void 0)}writeFull(e,r,n,o){let s=this.allocateId();return n&&this.register(s,{logId:r,value:e,bytesSinceFull:0,recordsSinceFull:0,measured:o&&{bytes:o.bytes,at:0}}),this.stats.full++,this.markInside(e),{kind:"full",logId:r,version:s,value:ze(e)}}snapshotRule(e,r,n){if(r<=Ne)return{snapshot:!1,measured:n};if(n!==void 0&&r>=n.at){let s=n.bytes-(r-n.at);if(2*r<=s)return{snapshot:!1,measured:n}}let o=He(e);return{snapshot:2*r>o,measured:{bytes:o,at:r}}}reviveTracked(e,r){let n=M(e.logId,"workflow state log"),o=M(e.version,"workflow state version"),s=this.version(o);if(e.kind==="ref"){if(s?.logId!==n)throw new E(\`Missing workflow state version \${n}:\${o}\`);return r||(this.recentInputs=[o,...this.recentInputs.filter(u=>u!==o)].slice(0,xe)),s.value}if(s!==void 0)return s.value;let a,i,c=0,f=0,d;if(e.kind==="full")i=e.value,this.assertKnownTypes(i),d=this.placeholders.size>0&&this.holdsPlaceholder(i),a=d?i:this.shareWithPrevious(n,o,i);else{let u=typeof e.base=="string"?this.version(e.base):void 0;if(u?.logId!==n)throw new E(\`Missing workflow state base \${n}:\${String(e.base)}\`);if(!Array.isArray(e.ops))throw new Error("Invalid workflow state change");let l=this.resolveSourceRefs(e.ops);this.assertKnownTypes(l),i=l,a=se(u.value,l),c=u.bytesSinceFull+N(l),f=u.recordsSinceFull+1,d=this.placeholders.size>0&&this.holdsPlaceholder(i)}return d||(ce(a),r&&this.register(o,{logId:n,value:a,bytesSinceFull:c,recordsSinceFull:f})),a}addSource(e,r){if(M(e,"state source id"),this.sources.has(e))return;let n=[],o=new Map,s=ae(e),a=(i,c)=>{if(n.length>We)return;if(typeof i=="string")return i.length<ie?void 0:(s+c<i.length&&this.strings.size<Be&&!this.strings.has(i)&&this.strings.set(i,{id:e,path:n.slice()}),i);if(i===null||typeof i!="object")return;let f=n.length,d=o.get(i);if(d?.has(f))return d.get(f);d===void 0&&(d=new Map,o.set(i,d));let u,l=(p,y)=>{n.push(p);let g=a(y,c+1+(typeof p=="number"?String(p).length:ae(p)));n.pop(),g!==void 0&&(u??=new Map,u.set(p,g))};if(Array.isArray(i))for(let p=0;p<i.length;p++)l(p,i[p]);else if(b(i))for(let p of Object.keys(i))l(p,i[p]);return d.set(f,u),u};this.sources.set(e,a(r,2)??Le)}reviveSource(e){let r=M(e.id,"state source id");return this.addSource(r,e.value),e.value}withSourceRefs(e){if(!this.writesSourceRefs||this.strings.size===0)return[...e];let r=n=>{if(typeof n=="string"){let o=n.length>=ie?this.strings.get(n):void 0;return o===void 0?n:(this.stats.sourceRefs++,new T(o.id,o.path))}if(Array.isArray(n))return n.map(r);if(b(n)){let o=Object.getPrototypeOf(n)===null?Object.create(null):{};for(let s of Object.keys(n))o[s]=r(n[s]);return o}return n};return e.map(r)}resolveSourceRefs(e){if(e instanceof T){let r=this.sources.get(e.id);if(r===void 0)throw new E(\`Missing workflow state source \${e.id}\`);let n=$e(r,e.path);if(n===void 0)throw new E("Missing workflow state source field");return n}if(Array.isArray(e))return e.map(r=>this.resolveSourceRefs(r));if(e?.[X]===!0)return e;if(b(e)){let r=Object.getPrototypeOf(e)===null?Object.create(null):{};for(let n of Object.keys(e))r[n]=this.resolveSourceRefs(e[n]);return r}return e}allowPlaceholders=!1;placeholders=new Set;placeholderFor(e){if(e.kind==="source"||e.kind==="full")return e.value;let r=\`<state \${String(e.version)}>\`;return this.placeholders.add(r),r}holdsPlaceholder(e){let r=new Map,n=Ve,o=(s,a)=>{if(typeof s=="string")return this.placeholders.has(s);if(a>W||s===null||typeof s!="object"||(r.get(s)??1/0)<=a)return!1;if(r.set(s,a),--n<0)return!0;for(let i of Xe(s))if(o(i,a+1))return!0;return!1};return o(e,0)}assertKnownTypes(e){if(this.allowPlaceholders)return;let r=new Map,n=(o,s)=>{if(s>W||o===null||typeof o!="object"||(r.get(o)??1/0)<=s)return;if(r.set(o,s),o[X]===!0)throw new Error("Workflow state holds a value that cannot be recovered without running workflow code");let a=Object.prototype.toString.call(o);if(a==="[object Map]")Map.prototype.forEach.call(o,(i,c)=>{n(c,s+1),n(i,s+1)});else if(a==="[object Set]")Set.prototype.forEach.call(o,i=>n(i,s+1));else for(let i of Object.keys(o))n(o[i],s+1)};n(e,0)}ingest(e,r={},n){let o=new TextDecoder().decode(e);if(n===void 0&&!o.includes(R))return;let s=()=>({[X]:!0}),a=d=>typeof d!="string"?void 0:d===R?this.revive:d===Ue?this.reviveSourceRef:Object.hasOwn(r,d)?r[d]:Object.hasOwn(ue,d)?ue[d]:Ke.has(d)?void 0:s,i=new Proxy({},{get:(d,u)=>a(u),has:(d,u)=>a(u)!==void 0,getOwnPropertyDescriptor:(d,u)=>{let l=a(u);return l===void 0?void 0:{value:l,enumerable:!0,configurable:!0}}}),c=JSON.parse(o),f=this.readFlattened(c,()=>K(c,i));n!==void 0&&this.addSource(n,f)}needsRecovery(e){if(!new TextDecoder().decode(e).includes(R))return!1;let n=new t;for(let[o,s]of this.versions)n.versions.set(o,s);for(let[o,s]of this.sources)n.sources.set(o,s);try{return n.ingest(e),!1}catch{return!0}}},At=v("@workflow/core//state-ref-contexts",1,()=>({globals:new WeakMap,data:new WeakMap}));function Qe(){let t=0,e=new V(()=>\`input-\${++t}\`),r=JSON.parse;return{begin:()=>e.beginWrite(),reduce:e.reduceInput,reduceSource:e.reduceSourceRef,sourceRef:e.reviveSourceRef,revive:e.revive,fullReader:n=>{let o=new O(r(n),R);return s=>e.readFlattened(o,()=>e.revive(s))},source:(n,o)=>e.addSource(n,o)}}return we(Ge);})();

return stateGuest})().createGuestState(),
  intrinsics: (() => {
  const descriptor = (object, key) =>
    Object.getOwnPropertyDescriptor(object, key);
  const getter = (object, key) => {
    const d = descriptor(object, key);
    return d && d.get;
  };
  const TypedArray = Object.getPrototypeOf(Int8Array.prototype);
  const maybeProto = (Cls) => (Cls ? Cls.prototype : undefined);
  const g = globalThis;

  return {
    // --- reading (stringify) ---
    dateGetTime: Date.prototype.getTime,
    dateToISOString: Date.prototype.toISOString,
    regExpSource: getter(RegExp.prototype, 'source'),
    regExpFlags: getter(RegExp.prototype, 'flags'),
    numberValueOf: Number.prototype.valueOf,
    stringValueOf: String.prototype.valueOf,
    booleanValueOf: Boolean.prototype.valueOf,
    bigIntValueOf: BigInt.prototype.valueOf,
    setForEach: Set.prototype.forEach,
    mapForEach: Map.prototype.forEach,
    headersForEach: g.Headers ? g.Headers.prototype.forEach : undefined,
    urlHref: g.URL ? getter(g.URL.prototype, 'href') : undefined,
    urlSearchParamsToString: g.URLSearchParams
      ? g.URLSearchParams.prototype.toString
      : undefined,
    urlSearchParamsSize: g.URLSearchParams
      ? getter(g.URLSearchParams.prototype, 'size')
      : undefined,
    viewBuffer: getter(TypedArray, 'buffer'),
    viewByteOffset: getter(TypedArray, 'byteOffset'),
    viewByteLength: getter(TypedArray, 'byteLength'),
    viewLength: getter(TypedArray, 'length'),
    dataViewBuffer: getter(DataView.prototype, 'buffer'),
    dataViewByteOffset: getter(DataView.prototype, 'byteOffset'),
    dataViewByteLength: getter(DataView.prototype, 'byteLength'),
    arrayBufferByteLength: getter(ArrayBuffer.prototype, 'byteLength'),
    // QuickJS-NG >= 0.16 implements the Error.prototype.stack accessor
    // proposal: an engine-captured stack lives in an internal slot behind
    // this native getter rather than in an own data property. Undefined
    // on engines that still store it as an own data property.
    errorStack: getter(Error.prototype, 'stack'),
    objectPrototype: Object.prototype,
    errorPrototype: Error.prototype,
    domExceptionPrototype: maybeProto(g.DOMException),
    headersPrototype: maybeProto(g.Headers),
    requestPrototype: maybeProto(g.Request),
    responsePrototype: maybeProto(g.Response),
    readableStreamPrototype: maybeProto(g.ReadableStream),
    writableStreamPrototype: maybeProto(g.WritableStream),
    urlPrototype: maybeProto(g.URL),
    urlSearchParamsPrototype: maybeProto(g.URLSearchParams),

    // --- building (parse) ---
    Date, RegExp, Set, Map, Array, Object, DataView,
    Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array,
    Int32Array, Uint32Array, Float32Array, Float64Array,
    BigInt64Array, BigUint64Array,
    Float16Array: g.Float16Array,
    Error,
    AggregateError: g.AggregateError,
    EvalError, RangeError, ReferenceError, SyntaxError, TypeError, URIError,
    DOMException: g.DOMException,
    Headers: g.Headers,
    Request: g.Request,
    Response: g.Response,
    ReadableStream: g.ReadableStream,
    WritableStream: g.WritableStream,
    URL: g.URL,
    URLSearchParams: g.URLSearchParams,
    setAdd: Set.prototype.add,
    mapSet: Map.prototype.set,
    objectCreate: Object.create,
    defineProperty: Object.defineProperty,
    dateNow: Date.now,
    objectFreeze: Object.freeze,
    functionBind: Function.prototype.bind,
    makeSparseArray: (length) => {
      const array = [];
      array[4294967294] = undefined;
      delete array[4294967294];
      array.length = length;
      return array;
    },
    // Builds the closure-vars thunk a revived step proxy carries. Must be a
    // guest closure (the proxy stores and later calls it from guest code).
    makeThunk: (vars) => () => vars,
  };
})(),
  samples: ({
  Number: new Number(0),
  String: new String(''),
  Boolean: new Boolean(false),
  BigInt: Object(0n),
  Date: new Date(0),
  RegExp: /x/,
  Array: [],
  Set: new Set(),
  Map: new Map(),
  ArrayBuffer: new ArrayBuffer(0),
  DataView: new DataView(new ArrayBuffer(0)),
  Int8Array: new Int8Array(0),
  Uint8Array: new Uint8Array(0),
  Uint8ClampedArray: new Uint8ClampedArray(0),
  Int16Array: new Int16Array(0),
  Uint16Array: new Uint16Array(0),
  Int32Array: new Int32Array(0),
  Uint32Array: new Uint32Array(0),
  Float32Array: new Float32Array(0),
  Float64Array: new Float64Array(0),
  BigInt64Array: new BigInt64Array(0),
  BigUint64Array: new BigUint64Array(0),
  ...(typeof Float16Array === 'function'
    ? { Float16Array: new Float16Array(0) }
    : {}),
}),
  symbols: {
${dt.map((e) => `    ${JSON.stringify(e)}: Symbol.for(${JSON.stringify(e)})`).join(`,
`)}
  },
}))()`;
function tn(e) {
	return e.evalCode(en);
}
function nn(e, t) {
	return e.importHandle(t);
}
function rn(e, t) {
	return e.exportHandle(t);
}
function an(e, t, n = new rt(!1)) {
	let r = [], i = (e) => (r.push(e), e), a = (e) => e instanceof K, o = i(t ?? tn(e)), s = /* @__PURE__ */ new Map();
	{
		let e = o.getProp(`samples`);
		try {
			for (let t of e.getOwnPropertyNames()) {
				let n = e.getProp(t);
				s.set(n.classId, t), n.dispose();
			}
		} finally {
			e.dispose();
		}
	}
	let c = i(o.getProp(`intrinsics`)), l = (e) => i(c.getProp(e)), u = (e) => {
		let t = l(e);
		return t.isUndefined ? void 0 : t;
	}, d = {
		dateGetTime: l(`dateGetTime`),
		dateToISOString: l(`dateToISOString`),
		regExpSource: l(`regExpSource`),
		regExpFlags: l(`regExpFlags`),
		numberValueOf: l(`numberValueOf`),
		stringValueOf: l(`stringValueOf`),
		booleanValueOf: l(`booleanValueOf`),
		bigIntValueOf: l(`bigIntValueOf`),
		setForEach: l(`setForEach`),
		mapForEach: l(`mapForEach`),
		headersForEach: u(`headersForEach`),
		urlHref: u(`urlHref`),
		urlSearchParamsToString: u(`urlSearchParamsToString`),
		urlSearchParamsSize: u(`urlSearchParamsSize`),
		viewBuffer: l(`viewBuffer`),
		viewByteOffset: l(`viewByteOffset`),
		viewByteLength: l(`viewByteLength`),
		viewLength: l(`viewLength`),
		dataViewBuffer: l(`dataViewBuffer`),
		dataViewByteOffset: l(`dataViewByteOffset`),
		dataViewByteLength: l(`dataViewByteLength`),
		arrayBufferByteLength: l(`arrayBufferByteLength`),
		errorStack: u(`errorStack`),
		objectPrototype: l(`objectPrototype`),
		errorPrototype: l(`errorPrototype`),
		domExceptionPrototype: u(`domExceptionPrototype`),
		headersPrototype: u(`headersPrototype`),
		requestPrototype: u(`requestPrototype`),
		responsePrototype: u(`responsePrototype`),
		readableStreamPrototype: u(`readableStreamPrototype`),
		writableStreamPrototype: u(`writableStreamPrototype`),
		urlPrototype: u(`urlPrototype`),
		urlSearchParamsPrototype: u(`urlSearchParamsPrototype`),
		Date: l(`Date`),
		RegExp: l(`RegExp`),
		Set: l(`Set`),
		Map: l(`Map`),
		Array: l(`Array`),
		Object: l(`Object`),
		Error: l(`Error`),
		AggregateError: u(`AggregateError`),
		DOMException: u(`DOMException`),
		Headers: u(`Headers`),
		ReadableStream: u(`ReadableStream`),
		WritableStream: u(`WritableStream`),
		URL: u(`URL`),
		URLSearchParams: u(`URLSearchParams`),
		setAdd: l(`setAdd`),
		mapSet: l(`mapSet`),
		objectCreate: l(`objectCreate`),
		defineProperty: l(`defineProperty`),
		dateNow: l(`dateNow`),
		objectFreeze: l(`objectFreeze`),
		functionBind: l(`functionBind`),
		makeSparseArray: l(`makeSparseArray`),
		makeThunk: l(`makeThunk`)
	}, f = /* @__PURE__ */ new Map();
	for (let e of [
		`EvalError`,
		`RangeError`,
		`ReferenceError`,
		`SyntaxError`,
		`TypeError`,
		`URIError`
	]) f.set(e, l(e));
	let p = /* @__PURE__ */ new Map();
	for (let e of [
		`Int8Array`,
		`Uint8Array`,
		`Uint8ClampedArray`,
		`Int16Array`,
		`Uint16Array`,
		`Int32Array`,
		`Uint32Array`,
		`Float32Array`,
		`Float64Array`,
		`BigInt64Array`,
		`BigUint64Array`,
		`DataView`
	]) p.set(e, l(e));
	{
		let e = u(`Float16Array`);
		e && p.set(`Float16Array`, e);
	}
	let m = /* @__PURE__ */ new Map();
	{
		let e = {
			stack: [],
			error: void 0,
			hasError: !1
		};
		try {
			let t = it(e, o.getProp(`symbols`), !1);
			for (let e of dt) m.set(e, i(t.getProp(e)));
		} catch (t) {
			e.error = t, e.hasError = !0;
		} finally {
			at(e);
		}
	}
	let h = (e) => {
		let t = m.get(e);
		if (!t) throw Error(`unknown captured symbol: ${e}`);
		return t;
	}, g = (t, n, ...r) => e.callFunction(t, n, ...r), _ = (t, ...n) => e.callFunction(t, e.undefined, ...n), v = (e, t) => e.hasOwnProperty(t), y = (e, t) => {
		let n = e.getOwnPropertyDescriptor(t);
		if (n) return n.get?.dispose(), n.set?.dispose(), n.value;
	}, b = (e, t) => {
		let n, r = !1, i = e;
		for (let e = 0; e < 32; e++) {
			let e = y(i, t);
			if (e) return r && i.dispose(), e;
			let a = i.getPrototypeOf();
			if (r && i.dispose(), a.isNull || a.isUndefined) {
				a.dispose();
				return;
			}
			i = a, r = !0, n = a;
		}
		r && n && n.dispose();
	}, x = (e, t) => {
		let n = b(e, t);
		if (!n) return;
		let r = n.isString ? n.toString() : void 0;
		return n.dispose(), r;
	}, S = (e) => {
		let t = y(e, `stack`);
		if (t) {
			let e = t.isString ? t.toString() : void 0;
			return t.dispose(), e;
		}
		if (d.errorStack && e.isError) {
			let t = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let n = it(t, g(d.errorStack, e), !1);
				if (n.isString) return n.toString();
			} catch (e) {
				t.error = e, t.hasError = !0;
			} finally {
				at(t);
			}
		}
		return x(e, `stack`);
	}, C = (e, t) => {
		let n = y(e, t);
		if (!n) return;
		let r = n.isString ? n.toString() : void 0;
		return n.dispose(), r;
	}, T = (e, t) => {
		if (!t) return !1;
		let n = e.getPrototypeOf();
		for (let e = 0; e < 32; e++) {
			if (n.isNull || n.isUndefined) return n.dispose(), !1;
			if (n.identity === t.identity) return n.dispose(), !0;
			let e = n.getPrototypeOf();
			n.dispose(), n = e;
		}
		return n.dispose(), !1;
	}, D = (t, n, r) => {
		let i = e.newObject();
		try {
			if (i.setProp(`value`, r), i.setProp(`writable`, e.true), i.setProp(`enumerable`, e.true), i.setProp(`configurable`, e.true), typeof n == `string`) {
				let r = e.newString(n);
				try {
					g(d.defineProperty, e.undefined, t, r, i).dispose();
				} finally {
					r.dispose();
				}
			} else g(d.defineProperty, e.undefined, t, n, i).dispose();
		} finally {
			i.dispose();
		}
	}, te = (t) => {
		if (C(t, `kind`) !== `start`) return e.undefined;
		let n = e.newObject(), r = e.newString(`start`);
		return n.setProp(`kind`, r), r.dispose(), n;
	}, ne = (t, n, r) => {
		let i = [], a = e.newEphemeralFunction((t, n) => (i.push(r === 1 ? t.dup() : [n.dup(), t.dup()]), e.undefined));
		try {
			g(t, n, a).dispose();
		} finally {
			a.dispose();
		}
		return i;
	}, O = (e) => e.toUint8Array(), A = (e) => e.isProxy ? `Object` : s.get(e.classId) ?? `Object`, j = /* @__PURE__ */ new Map(), ie = (e) => {
		let t = j.get(e);
		return t || (t = { pointer: e }, j.set(e, t)), t;
	}, ae = (e) => {
		if (!e.isUndefined) return e.isNull ? null : e.isBool ? e.toBoolean() : e.isNumber ? e.toNumber() : e.isBigInt ? e.toBigInt() : e.toString();
	}, M = nn$1, oe = {
		identify: (e) => {
			if (!a(e)) return M.identify(e);
			let t = e.identity;
			return t === 0 || e.isString ? ae(e) : ie(t);
		},
		typeOf: (e) => {
			if (!a(e)) return M.typeOf(e);
			if (e.isNull) return `null`;
			let t = e.typeof;
			if (t === `function` && F(e, `@workflow/core//LockSlot`) !== void 0) {
				let e = /* @__PURE__ */ Error(`A lock slot from experimental_lock() cannot leave its workflow run`);
				throw e.name = `LockSlotNotSerializableError`, e;
			}
			return t;
		},
		toPrimitive: (e) => a(e) ? ae(e) : e,
		tagOf: (e) => a(e) ? A(e) : M.tagOf(e),
		isThenable: (e) => a(e) ? e.isPromise : M.isThenable(e),
		toPromise: async (t) => {
			if (!a(t)) return M.toPromise(t);
			let n = await e.resolvePromise(t);
			if (`error` in n) throw n.error;
			return n.value;
		},
		unbox: (e) => {
			if (!a(e)) return M.unbox(e);
			switch (A(e)) {
				case `Number`: return g(d.numberValueOf, e);
				case `String`: return g(d.stringValueOf, e);
				case `Boolean`: return g(d.booleanValueOf, e);
				default: return g(d.bigIntValueOf, e);
			}
		},
		toISOString: (e) => a(e) ? Number.isNaN(g(d.dateGetTime, e).consume((e) => e.toNumber())) ? `` : g(d.dateToISOString, e).consume((e) => e.toString()) : M.toISOString(e),
		toStringValue: (e) => {
			if (!a(e)) return M.toStringValue(e);
			throw Error(`no captured string conversion for ${A(e)} in the VM`);
		},
		regExpInfo: (e) => a(e) ? {
			source: g(d.regExpSource, e).consume((e) => e.toString()),
			flags: g(d.regExpFlags, e).consume((e) => e.toString())
		} : M.regExpInfo(e),
		valuesOf: (e) => a(e) ? ne(d.setForEach, e, 1) : M.valuesOf(e),
		entriesOf: (e) => a(e) ? ne(d.mapForEach, e, 2) : M.entriesOf(e),
		viewInfo: (t) => {
			if (!a(t)) return M.viewInfo(t);
			let n = t.isDataView, r = g(n ? d.dataViewBuffer : d.viewBuffer, t), i = {
				buffer: r,
				byteOffset: g(n ? d.dataViewByteOffset : d.viewByteOffset, t).consume((e) => e.toNumber()),
				byteLength: g(n ? d.dataViewByteLength : d.viewByteLength, t).consume((e) => e.toNumber()),
				bufferByteLength: g(d.arrayBufferByteLength, r).consume((e) => e.toNumber()),
				length: 0
			};
			return n || (i.length = g(d.viewLength, t).consume((e) => e.toNumber())), i.byteLength === i.bufferByteLength ? i : {
				buffer: e.newArrayBuffer(t.toArrayBuffer()),
				byteOffset: 0,
				byteLength: i.byteLength,
				bufferByteLength: i.byteLength,
				length: i.length
			};
		},
		toArrayBuffer: (e) => a(e) ? e.toArrayBuffer() : M.toArrayBuffer(e),
		lengthOf: (e) => a(e) ? y(e, `length`)?.consume((e) => e.toNumber()) ?? 0 : M.lengthOf(e),
		hasOwn: (e, t) => a(e) ? v(e, String(t)) : M.hasOwn(e, t),
		indicesOf: (e) => a(e) ? ft(e.keys()) : M.indicesOf(e),
		shapeOf: (e) => {
			if (!a(e)) return M.shapeOf(e);
			if (e.isProxy) return { kind: `not-plain` };
			let t = e.getPrototypeOf();
			try {
				if (!(t.isNull || t.identity === d.objectPrototype.identity)) return { kind: `not-plain` };
				let n = [];
				for (let t of e.getOwnPropertyKeys()) if (typeof t != `string`) {
					let n = e.getOwnPropertyDescriptor(t)?.enumerable ?? !1;
					if (t.dispose(), n) return { kind: `symbol-keys` };
				} else e.propertyIsEnumerable(t) && n.push(t);
				return {
					kind: t.isNull ? `null-proto` : `plain`,
					keys: n
				};
			} finally {
				t.dispose();
			}
		},
		get: (e, t) => {
			if (!a(e)) return M.get(e, t);
			let n = e.getOwnPropertyDescriptor(String(t));
			if (n) {
				if (n.get) {
					let t = g(n.get, e);
					return n.get.dispose(), n.set?.dispose(), t;
				}
				return n.set?.dispose(), n.value;
			}
		}
	}, N = (e) => {
		let t = { message: x(e, `message`) ?? `` }, n = S(e);
		return n !== void 0 && (t.stack = n), v(e, `cause`) && (t.cause = y(e, `cause`) ?? void 0), t;
	}, P = (e) => (t) => !a(t) || !t.isError || x(t, `name`) !== e ? !1 : N(t), F = (e, t) => {
		let n = y(e, h(t));
		if (!n) return;
		let r = n.isString ? n.toString() : void 0;
		return n.dispose(), r;
	}, I = (e) => {
		let t = y(e, `signal`);
		if (t) {
			if (t.typeof === `object` && !t.isNull) return t;
			t.dispose();
		}
	}, L = (e) => {
		let t = I(e), n = t ?? e, r = F(e, `WORKFLOW_ABORT_STREAM_NAME`) ?? F(n, `WORKFLOW_ABORT_STREAM_NAME`), i = F(e, `WORKFLOW_ABORT_HOOK_TOKEN`) ?? F(n, `WORKFLOW_ABORT_HOOK_TOKEN`);
		if (!r) throw t?.dispose(), Error(`AbortController/AbortSignal stream name is not set`);
		let a = y(n, `aborted`)?.consume((e) => e.toBoolean()) ?? !1, o = a ? y(n, `reason`) : void 0;
		return t && n !== e && t.dispose(), {
			streamName: r,
			hookToken: i,
			aborted: a,
			reason: a ? o : void 0
		};
	}, R = {
		AbortController: (e) => !a(e) || e.typeof !== `object` || e.isNull || !v(e, `signal`) || !(F(e, `WORKFLOW_ABORT_STREAM_NAME`) !== void 0 || I(e)?.consume((e) => F(e, `WORKFLOW_ABORT_STREAM_NAME`) !== void 0)) ? !1 : L(e),
		AbortSignal: (e) => !a(e) || e.typeof !== `object` || e.isNull || F(e, `WORKFLOW_ABORT_STREAM_NAME`) === void 0 ? !1 : L(e),
		Class: (e) => {
			if (!a(e) || e.typeof !== `function`) return !1;
			let t = C(e, `classId`);
			return t !== void 0 && { classId: t };
		},
		Instance: (e) => {
			if (!a(e) || e.typeof !== `object` || e.isNull) return !1;
			let t = b(e, `constructor`);
			if (!t || t.typeof !== `function`) return t?.dispose(), !1;
			try {
				let n = b(t, h(`workflow-serialize`));
				if (!n || n.typeof !== `function`) return n?.dispose(), !1;
				try {
					let r = x(t, `classId`);
					if (r === void 0) {
						let e = x(t, `name`) ?? `<anonymous>`;
						throw Error(`Class "${e}" with Symbol(workflow-serialize) must have a static "classId" property.`);
					}
					return {
						classId: r,
						data: g(n, t, e)
					};
				} finally {
					n.dispose();
				}
			} finally {
				t.dispose();
			}
		},
		StepFunction: (t) => {
			if (!a(t) || t.typeof !== `function`) return !1;
			let n = C(t, `stepId`);
			if (n === void 0) return !1;
			let r = { stepId: n }, i = y(t, `__closureVarsFn`);
			if (i) {
				if (i.typeof === `function`) {
					let t = g(i, e.undefined);
					t.isUndefined ? t.dispose() : r.closureVars = t;
				}
				i.dispose();
			}
			v(t, `__boundThis`) && (r.boundThis = y(t, `__boundThis`));
			let o = y(t, `__boundArgs`);
			if (o) {
				let e = y(o, `length`)?.consume((e) => e.toNumber()) ?? 0;
				o.isArray && e > 0 ? r.boundArgs = o : o.dispose();
			}
			return r;
		},
		ArrayBuffer: (e) => !a(e) || A(e) !== `ArrayBuffer` ? !1 : q(e.toUint8Array()),
		BigInt: (e) => !a(e) || !e.isBigInt ? !1 : e.toBigInt().toString(),
		BigInt64Array: (e) => a(e) && A(e) === `BigInt64Array` ? q(O(e)) : !1,
		BigUint64Array: (e) => a(e) && A(e) === `BigUint64Array` ? q(O(e)) : !1,
		DataViewBytes: (e) => a(e) && A(e) === `DataView` ? q(O(e)) : !1,
		Date: (e) => {
			if (!a(e) || A(e) !== `Date`) return !1;
			let t = g(d.dateGetTime, e).consume((e) => e.toNumber());
			return Number.isNaN(t) ? `.` : g(d.dateToISOString, e).consume((e) => e.toString());
		},
		DOMException: (e) => {
			if (!a(e) || !a(e) || !d.domExceptionPrototype || !T(e, d.domExceptionPrototype)) return !1;
			let t = N(e);
			return {
				message: t.message,
				name: x(e, `name`),
				stack: t.stack,
				...Object.hasOwn(t, `cause`) ? { cause: t.cause } : {}
			};
		},
		AggregateError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `AggregateError`) return !1;
			let t = N(e);
			return {
				message: t.message,
				stack: t.stack,
				errors: y(e, `errors`),
				...Object.hasOwn(t, `cause`) ? { cause: t.cause } : {}
			};
		},
		EvalError: P(`EvalError`),
		FatalError: P(`FatalError`),
		HookConflictError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `HookConflictError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				token: y(e, `token`)
			}, r = y(e, `conflictingRunId`);
			return r && !r.isUndefined ? n.conflictingRunId = r : r?.dispose(), C(e, `kind`) === `start` && (n.kind = `start`), Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		HookForceClaimedError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `HookForceClaimedError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				token: y(e, `token`),
				claimedByRunId: y(e, `claimedByRunId`)
			}, r = y(e, `claimedByHookId`);
			return r && !r.isUndefined ? n.claimedByHookId = r : r?.dispose(), Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		RateLimitMaxWaitError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `RateLimitMaxWaitError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				key: y(e, `key`)
			}, r = y(e, `wouldAcquireAt`);
			return r && !r.isUndefined ? n.wouldAcquireAt = r : r?.dispose(), Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		LockWaitlistFullError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `LockWaitlistFullError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				key: y(e, `key`)
			};
			return Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		LockLostError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `LockLostError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				key: y(e, `key`),
				fencingToken: y(e, `fencingToken`),
				leaseExpiresAt: y(e, `leaseExpiresAt`)
			};
			return Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		LockConcurrencyTooHighError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `LockConcurrencyTooHighError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				key: y(e, `key`),
				concurrency: y(e, `concurrency`)
			}, r = y(e, `maxConcurrency`);
			return r && !r.isUndefined ? n.maxConcurrency = r : r?.dispose(), Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		LockFailedError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `LockFailedError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				key: y(e, `key`),
				reason: y(e, `reason`)
			};
			return Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		WorkflowStartError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `WorkflowStartError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack,
				runId: y(e, `runId`),
				stage: y(e, `stage`)
			};
			return Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		RangeError: P(`RangeError`),
		ReferenceError: P(`ReferenceError`),
		RetryableError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `RetryableError`) return !1;
			let t = N(e), n = _(d.dateNow).consume((e) => e.toNumber()) + 1e3, r = y(e, `retryAfter`);
			if (r) {
				if (A(r) === `Date`) {
					let e = g(d.dateGetTime, r).consume((e) => e.toNumber());
					Number.isNaN(e) || (n = e);
				} else if (r.isString || r.isNumber) {
					let e = new Date(r.isString ? r.toString() : r.toNumber()).getTime();
					Number.isNaN(e) || (n = e);
				}
				r.dispose();
			}
			let i = {
				message: t.message,
				stack: t.stack,
				retryAfter: n
			};
			return Object.hasOwn(t, `cause`) && (i.cause = t.cause), i;
		},
		RuntimeDecryptionError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `RuntimeDecryptionError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack
			}, r = y(e, `context`);
			return r && !r.isUndefined ? n.context = r : r?.dispose(), Object.hasOwn(t, `cause`) && (n.cause = t.cause), n;
		},
		StreamError: (e) => {
			if (!a(e) || !e.isError || x(e, `name`) !== `StreamError`) return !1;
			let t = N(e), n = {
				message: t.message,
				stack: t.stack
			};
			Object.hasOwn(t, `cause`) && (n.cause = t.cause);
			let r = y(e, `status`);
			r && !r.isUndefined ? n.status = r : r?.dispose();
			let i = y(e, `url`);
			return i && !i.isUndefined ? n.url = i : i?.dispose(), n;
		},
		SyntaxError: P(`SyntaxError`),
		TypeError: P(`TypeError`),
		URIError: P(`URIError`),
		Error: (e) => {
			if (!a(e) || !e.isError) return !1;
			let t = N(e);
			return {
				name: x(e, `name`) ?? `Error`,
				message: t.message,
				stack: t.stack,
				...Object.hasOwn(t, `cause`) ? { cause: t.cause } : {}
			};
		},
		Float32Array: (e) => a(e) && A(e) === `Float32Array` ? q(O(e)) : !1,
		Float64Array: (e) => a(e) && A(e) === `Float64Array` ? q(O(e)) : !1,
		Int8Array: (e) => a(e) && A(e) === `Int8Array` ? q(O(e)) : !1,
		Int16Array: (e) => a(e) && A(e) === `Int16Array` ? q(O(e)) : !1,
		Int32Array: (e) => a(e) && A(e) === `Int32Array` ? q(O(e)) : !1,
		Map: (e) => a(e) && A(e) === `Map` ? ne(d.mapForEach, e, 2) : !1,
		RegExp: (e) => !a(e) || A(e) !== `RegExp` ? !1 : {
			source: g(d.regExpSource, e).consume((e) => e.toString()),
			flags: g(d.regExpFlags, e).consume((e) => e.toString())
		},
		Headers: (t) => {
			if (!a(t) || !d.headersPrototype || !T(t, d.headersPrototype) || !d.headersForEach) return !1;
			let n = [], r = e.newEphemeralFunction((t, r) => (n.push([r.toString(), t.toString()]), e.undefined));
			try {
				g(d.headersForEach, t, r).dispose();
			} finally {
				r.dispose();
			}
			return n;
		},
		Request: (e) => {
			if (!a(e) || e.typeof !== `object` || e.isNull || !(d.requestPrototype && T(e, d.requestPrototype) || y(e, `json`)?.consume((e) => e.typeof === `function`))) return !1;
			let t = y(e, `method`);
			if (!t || !t.isString) return t?.dispose(), !1;
			let n = {
				method: t,
				url: y(e, `url`),
				headers: y(e, `headers`),
				body: y(e, `body`),
				duplex: y(e, `duplex`)
			}, r = y(e, h(`WEBHOOK_RESPONSE_WRITABLE`));
			return r && !r.isUndefined ? n.responseWritable = r : r?.dispose(), n;
		},
		Response: (e) => {
			if (!a(e) || e.typeof !== `object` || e.isNull || !(d.responsePrototype && T(e, d.responsePrototype) || b(e, `clone`)?.consume((e) => e.typeof === `function`))) return !1;
			let t = y(e, `status`);
			return !t || !t.isNumber ? (t?.dispose(), !1) : {
				type: y(e, `type`),
				url: y(e, `url`),
				status: t,
				statusText: y(e, `statusText`),
				headers: y(e, `headers`),
				body: y(e, `body`),
				redirected: y(e, `redirected`)
			};
		},
		ReadableStream: (e) => {
			if (!a(e) || e.typeof !== `object` || e.isNull || !d.readableStreamPrototype || !T(e, d.readableStreamPrototype)) return !1;
			let t = y(e, h(`BODY_INIT`));
			if (t && !t.isUndefined) return { bodyInit: t };
			t?.dispose();
			let n = F(e, `WORKFLOW_STREAM_NAME`);
			if (n) {
				let t = { name: n }, r = F(e, `WORKFLOW_STREAM_TYPE`);
				r && (t.type = r);
				let i = F(e, `WORKFLOW_STREAM_FRAMING`);
				return i && (t.framing = i), t;
			}
			return { name: `__empty` };
		},
		WritableStream: (e) => {
			if (!a(e) || e.typeof !== `object` || e.isNull || !d.writableStreamPrototype || !T(e, d.writableStreamPrototype)) return !1;
			let t = { name: F(e, `WORKFLOW_STREAM_NAME`) || `__empty` }, n = F(e, `WORKFLOW_STREAM_SERVER_RUN_ID`);
			n && (t.runId = n);
			let r = F(e, `WORKFLOW_STREAM_SERVER_DEPLOYMENT_ID`);
			return r && (t.deploymentId = r), t;
		},
		Set: (e) => a(e) && A(e) === `Set` ? ne(d.setForEach, e, 1) : !1,
		URL: (e) => !a(e) || !d.urlPrototype || !T(e, d.urlPrototype) || !d.urlHref ? !1 : g(d.urlHref, e).consume((e) => e.toString()),
		WorkflowFunction: (e) => {
			if (!a(e) || e.typeof !== `function`) return !1;
			let t = C(e, `workflowId`);
			return t !== void 0 && { workflowId: t };
		},
		URLSearchParams: (e) => !a(e) || !d.urlSearchParamsPrototype || !T(e, d.urlSearchParamsPrototype) || !d.urlSearchParamsToString ? !1 : (d.urlSearchParamsSize ? g(d.urlSearchParamsSize, e).consume((e) => e.toNumber()) : NaN) === 0 ? `.` : g(d.urlSearchParamsToString, e).consume((e) => e.toString()),
		Uint8Array: (e) => a(e) && A(e) === `Uint8Array` ? q(O(e)) : !1,
		Uint8ClampedArray: (e) => a(e) && A(e) === `Uint8ClampedArray` ? q(O(e)) : !1,
		Uint16Array: (e) => a(e) && A(e) === `Uint16Array` ? q(O(e)) : !1,
		Uint32Array: (e) => a(e) && A(e) === `Uint32Array` ? q(O(e)) : !1
	}, se = {
		fromPrimitive: (t) => typeof t == `bigint` ? e.newBigInt(t) : e.hostToHandle(t),
		fromISOString: (t) => {
			let n = t === `` ? e.newNumber(NaN) : e.newString(t);
			try {
				return e.construct(d.Date, n);
			} finally {
				n.dispose();
			}
		},
		fromStringValue: (e, t) => {
			throw Error(`${e} cannot be revived in the VM`);
		},
		fromArrayBuffer: (t) => e.newArrayBuffer(t),
		fromRegExpInfo: (t, n) => {
			let r = e.newString(t);
			try {
				if (!n) return e.construct(d.RegExp, r);
				let t = e.newString(n);
				try {
					return e.construct(d.RegExp, r, t);
				} finally {
					t.dispose();
				}
			} finally {
				r.dispose();
			}
		},
		fromViewInfo: (t, n, r, i) => {
			let a = p.get(t);
			if (!a) throw Error(`${t} is not available in the VM`);
			if (r === void 0) return e.construct(a, n);
			let o = e.newNumber(r), s = e.newNumber(i ?? 0);
			try {
				return e.construct(a, n, o, s);
			} finally {
				o.dispose(), s.dispose();
			}
		},
		box: (t) => e.construct(d.Object, t),
		createArray: (t) => {
			let n = e.newNumber(t);
			try {
				return e.construct(d.Array, n);
			} finally {
				n.dispose();
			}
		},
		createSparseArray: (t) => {
			let n = e.newNumber(t);
			try {
				return _(d.makeSparseArray, n);
			} finally {
				n.dispose();
			}
		},
		createObject: () => e.newObject(),
		createNullPrototypeObject: () => g(d.objectCreate, e.undefined, e.null),
		createSet: () => e.construct(d.Set),
		createMap: () => e.construct(d.Map),
		set: (e, t, n) => D(e, String(t), n),
		addValue: (e, t) => {
			g(d.setAdd, e, t).dispose();
		},
		addEntry: (e, t, n) => {
			g(d.mapSet, e, t, n).dispose();
		}
	}, z = (t) => {
		let n = y(e.global, h(t));
		if (!n || n.typeof !== `function`) n?.dispose();
		else return n;
	}, B = (t, n, r = {}) => {
		let i = y(n, `message`) ?? e.undefined, a = e.construct(t, i, ...r.extraCtorArgs ?? []);
		if (i !== e.undefined && i.dispose(), r.name !== void 0) {
			let t = ((t) => e.newString(t))(r.name);
			D(a, `name`, t), t.dispose();
		}
		let o = y(n, `stack`);
		if (o && !o.isUndefined && D(a, `stack`, o), o?.dispose(), v(n, `cause`)) {
			let t = y(n, `cause`) ?? e.undefined;
			D(a, `cause`, t), t !== e.undefined && t.dispose();
		}
		return a;
	}, V = (e) => (t) => {
		let n = f.get(e);
		return n ? B(n, t) : B(d.Error, t, { name: e });
	}, H = (t, n, r) => {
		let i = z(`@workflow/errors//${n}`);
		if (!i) {
			let i = B(d.Error, t, { name: n });
			for (let e of r) {
				let n = y(t, e);
				n && !n.isUndefined && D(i, e, n), n?.dispose();
			}
			if (n === `LockLostError`) {
				let t = e.newString(`lease_expired`);
				D(i, `reason`, t), t.dispose();
			}
			return i;
		}
		let a = r.map((n) => y(t, n) ?? e.undefined), o = e.construct(i, ...a);
		for (let t of a) t !== e.undefined && t.dispose();
		for (let e of [`message`, `stack`]) {
			let n = y(t, e);
			n && !n.isUndefined && D(o, e, n), n?.dispose();
		}
		if (v(t, `cause`)) {
			let n = y(t, `cause`) ?? e.undefined;
			D(o, `cause`, n), n !== e.undefined && n.dispose();
		}
		return i.dispose(), o;
	}, ce = (t) => {
		let n = y(e.global, `__WorkflowAbortSignal`);
		if (!n || n.typeof !== `function`) throw n?.dispose(), Error(`WorkflowAbortSignal is not registered in the VM (bootstrap not evaluated)`);
		try {
			let r = y(t, `streamName`) ?? e.undefined, i = y(t, `hookToken`) ?? e.undefined, a = e.construct(n, r, i);
			r !== e.undefined && r.dispose(), i !== e.undefined && i.dispose();
			let o = y(t, `aborted`);
			if (o?.toBoolean()) {
				let n = b(a, `_setAborted`);
				if (n) {
					let r = y(t, `reason`) ?? e.undefined;
					g(n, a, r).dispose(), r !== e.undefined && r.dispose(), n.dispose();
				}
			}
			return o?.dispose(), a;
		} finally {
			n.dispose();
		}
	}, le = {
		AbortController: (t) => {
			let n = e.newObject(), r = y(t, `streamName`) ?? e.undefined;
			D(n, h(`WORKFLOW_ABORT_STREAM_NAME`), r), r !== e.undefined && r.dispose();
			let i = y(t, `hookToken`) ?? e.undefined;
			D(n, h(`WORKFLOW_ABORT_HOOK_TOKEN`), i), i !== e.undefined && i.dispose();
			let a = ce(t);
			D(n, `signal`, a), a.dispose();
			let o = e.evalCode(`(function(){})`);
			return D(n, `abort`, o), o.dispose(), n;
		},
		AbortSignal: (e) => ce(e),
		Class: (e) => {
			let t = C(e, `classId`), n = ue(t);
			if (!n) throw Error(`Class "${t}" not found. Make sure the class is registered with registerSerializationClass.`);
			return n;
		},
		Instance: (t) => {
			let n = C(t, `classId`), r = ue(n);
			if (!r) throw Error(`Class "${n}" not found. Make sure the class is registered with registerSerializationClass.`);
			try {
				let i = b(r, h(`workflow-deserialize`));
				if (!i || i.typeof !== `function`) throw i?.dispose(), Error(`Class "${n}" does not have a static Symbol(workflow-deserialize) method.`);
				try {
					let n = y(t, `data`) ?? e.undefined, a = g(i, r, n);
					return n !== e.undefined && n.dispose(), a;
				} finally {
					i.dispose();
				}
			} finally {
				r.dispose();
			}
		},
		StepFunction: (t) => {
			let n = y(e.global, h(`WORKFLOW_USE_STEP`));
			if (!n || n.typeof !== `function`) throw n?.dispose(), Error(`WORKFLOW_USE_STEP not found on global object. Step functions cannot be deserialized outside workflow context.`);
			try {
				let r = y(t, `stepId`) ?? e.undefined, i = y(t, `closureVars`), a;
				if (i && !i.isUndefined) {
					let e = _(d.makeThunk, i);
					a = _(n, r, e), e.dispose();
				} else a = _(n, r);
				if (i?.dispose(), r !== e.undefined && r.dispose(), v(t, `boundThis`)) {
					let n = y(a, `bind`) ?? b(a, `bind`), r = y(t, `boundThis`) ?? e.undefined, i = y(t, `boundArgs`), o = [r], s = [];
					if (i && i.isArray) {
						let t = y(i, `length`)?.consume((e) => e.toNumber()) ?? 0;
						for (let n = 0; n < t; n++) {
							let t = y(i, String(n)) ?? e.undefined;
							o.push(t), t !== e.undefined && s.push(t);
						}
					}
					if (i?.dispose(), n) {
						let e = g(n, a, ...o);
						n.dispose(), a.dispose(), a = e;
					}
					r !== e.undefined && r.dispose();
					for (let e of s) e.dispose();
				}
				return a;
			} finally {
				n.dispose();
			}
		},
		ArrayBuffer: (t) => e.newArrayBuffer(ut(a(t) ? t.toString() : t).buffer),
		BigInt: (t) => e.newBigInt(BigInt(a(t) ? t.toString() : t)),
		BigInt64Array: (e) => U(`BigInt64Array`, e),
		BigUint64Array: (e) => U(`BigUint64Array`, e),
		DataViewBytes: (e) => U(`DataView`, e),
		Date: (t) => {
			let n = a(t) ? t.toString() : t, r = n === `.` ? e.newNumber(NaN) : e.newString(n);
			try {
				return e.construct(d.Date, r);
			} finally {
				r.dispose(), a(t) && t.dispose();
			}
		},
		DOMException: (t) => {
			if (d.DOMException) {
				let n = y(t, `message`) ?? e.undefined, r = y(t, `name`) ?? e.undefined, i = e.construct(d.DOMException, n, r);
				n !== e.undefined && n.dispose(), r !== e.undefined && r.dispose();
				let a = y(t, `stack`);
				if (a && !a.isUndefined && D(i, `stack`, a), a?.dispose(), v(t, `cause`)) {
					let n = y(t, `cause`) ?? e.undefined;
					D(i, `cause`, n), n !== e.undefined && n.dispose();
				}
				return i;
			}
			return B(d.Error, t, { name: C(t, `name`) ?? `DOMException` });
		},
		AggregateError: (t) => {
			let n = y(t, `errors`), r = n && !n.isUndefined ? n : e.evalCode(`([])`), i = y(t, `message`) ?? e.undefined, a = d.AggregateError ?? d.Error, o = a === d.AggregateError ? e.construct(a, r, i) : B(d.Error, t, { name: `AggregateError` });
			if (a === d.AggregateError) {
				let n = y(t, `stack`);
				if (n && !n.isUndefined && D(o, `stack`, n), n?.dispose(), v(t, `cause`)) {
					let n = y(t, `cause`) ?? e.undefined;
					D(o, `cause`, n), n !== e.undefined && n.dispose();
				}
			}
			return i !== e.undefined && i.dispose(), r.dispose(), o;
		},
		EvalError: V(`EvalError`),
		FatalError: (e) => {
			let t = z(`@workflow/errors//FatalError`), n = t ? B(t, e) : B(d.Error, e, { name: `FatalError` });
			return t?.dispose(), n;
		},
		HookConflictError: (t) => {
			let n = z(`@workflow/errors//HookConflictError`), r;
			if (n) {
				let i = y(t, `token`) ?? e.undefined, a = y(t, `conflictingRunId`) ?? e.undefined, o = te(t);
				r = e.construct(n, i, a, o), i !== e.undefined && i.dispose(), a !== e.undefined && a.dispose(), o !== e.undefined && o.dispose();
				let s = y(t, `stack`);
				if (s && !s.isUndefined && D(r, `stack`, s), s?.dispose(), v(t, `cause`)) {
					let n = y(t, `cause`) ?? e.undefined;
					D(r, `cause`, n), n !== e.undefined && n.dispose();
				}
				n.dispose();
			} else {
				r = B(d.Error, t, { name: `HookConflictError` });
				let e = y(t, `token`);
				e && (D(r, `token`, e), e.dispose());
				let n = y(t, `conflictingRunId`);
				n && !n.isUndefined && D(r, `conflictingRunId`, n), n?.dispose();
				let i = y(t, `kind`);
				i && !i.isUndefined && D(r, `kind`, i), i?.dispose();
			}
			return r;
		},
		HookForceClaimedError: (t) => {
			let n = z(`@workflow/errors//HookForceClaimedError`), r;
			if (n) {
				let i = y(t, `token`) ?? e.undefined, a = y(t, `claimedByRunId`) ?? e.undefined, o = y(t, `claimedByHookId`) ?? e.undefined;
				r = e.construct(n, i, a, o), i !== e.undefined && i.dispose(), a !== e.undefined && a.dispose(), o !== e.undefined && o.dispose();
				let s = y(t, `stack`);
				if (s && !s.isUndefined && D(r, `stack`, s), s?.dispose(), v(t, `cause`)) {
					let n = y(t, `cause`) ?? e.undefined;
					D(r, `cause`, n), n !== e.undefined && n.dispose();
				}
				n.dispose();
			} else {
				r = B(d.Error, t, { name: `HookForceClaimedError` });
				for (let e of [
					`token`,
					`claimedByRunId`,
					`claimedByHookId`
				]) {
					let n = y(t, e);
					n && !n.isUndefined && D(r, e, n), n?.dispose();
				}
			}
			return r;
		},
		RateLimitMaxWaitError: (t) => {
			let n = z(`@workflow/errors//RateLimitMaxWaitError`), r;
			if (n) {
				let i = y(t, `key`) ?? e.undefined, a = y(t, `wouldAcquireAt`) ?? e.undefined;
				r = e.construct(n, i, a), i !== e.undefined && i.dispose(), a !== e.undefined && a.dispose();
				for (let e of [`message`, `stack`]) {
					let n = y(t, e);
					n && !n.isUndefined && D(r, e, n), n?.dispose();
				}
				if (v(t, `cause`)) {
					let n = y(t, `cause`) ?? e.undefined;
					D(r, `cause`, n), n !== e.undefined && n.dispose();
				}
				n.dispose();
			} else {
				r = B(d.Error, t, { name: `RateLimitMaxWaitError` });
				for (let e of [`key`, `wouldAcquireAt`]) {
					let n = y(t, e);
					n && !n.isUndefined && D(r, e, n), n?.dispose();
				}
			}
			return r;
		},
		LockWaitlistFullError: (e) => H(e, `LockWaitlistFullError`, [`key`]),
		LockLostError: (e) => H(e, `LockLostError`, [
			`key`,
			`fencingToken`,
			`leaseExpiresAt`
		]),
		LockConcurrencyTooHighError: (e) => H(e, `LockConcurrencyTooHighError`, [
			`key`,
			`concurrency`,
			`maxConcurrency`
		]),
		LockFailedError: (e) => H(e, `LockFailedError`, [`key`, `reason`]),
		WorkflowStartError: (t) => {
			let n = z(`@workflow/errors//WorkflowStartError`), r;
			if (n) {
				let i = y(t, `runId`) ?? e.undefined, a = y(t, `stage`) ?? e.undefined, o = v(t, `cause`) ? y(t, `cause`) ?? e.undefined : e.undefined;
				r = e.construct(n, i, a, o), i !== e.undefined && i.dispose(), a !== e.undefined && a.dispose(), o !== e.undefined && o.dispose();
				let s = y(t, `message`);
				s && !s.isUndefined && D(r, `message`, s), s?.dispose();
				let c = y(t, `stack`);
				c && !c.isUndefined && D(r, `stack`, c), c?.dispose(), n.dispose();
			} else {
				r = B(d.Error, t, { name: `WorkflowStartError` });
				for (let e of [`runId`, `stage`]) {
					let n = y(t, e);
					n && !n.isUndefined && D(r, e, n), n?.dispose();
				}
			}
			return r;
		},
		RangeError: V(`RangeError`),
		ReferenceError: V(`ReferenceError`),
		RetryableError: (t) => {
			let n = y(t, `retryAfter`)?.consume((e) => e.isNumber ? e.toNumber() : NaN) ?? NaN, r = e.newNumber(n), i = e.construct(d.Date, r);
			r.dispose();
			let a = z(`@workflow/errors//RetryableError`), o;
			if (a) {
				let n = e.newObject();
				n.setProp(`retryAfter`, i);
				let r = y(t, `message`) ?? e.undefined;
				o = e.construct(a, r, n), r !== e.undefined && r.dispose(), n.dispose();
				let s = y(t, `stack`);
				if (s && !s.isUndefined && D(o, `stack`, s), s?.dispose(), v(t, `cause`)) {
					let n = y(t, `cause`) ?? e.undefined;
					D(o, `cause`, n), n !== e.undefined && n.dispose();
				}
				a.dispose();
			} else o = B(d.Error, t, { name: `RetryableError` }), D(o, `retryAfter`, i);
			return i.dispose(), o;
		},
		RuntimeDecryptionError: (t) => {
			let n = z(`@workflow/errors//RuntimeDecryptionError`), r;
			if (n) {
				let i = e.newObject(), a = y(t, `context`);
				if (a && !a.isUndefined && i.setProp(`context`, a), a?.dispose(), v(t, `cause`)) {
					let n = y(t, `cause`) ?? e.undefined;
					i.setProp(`cause`, n), n !== e.undefined && n.dispose();
				}
				let o = y(t, `message`) ?? e.undefined;
				r = e.construct(n, o, i), o !== e.undefined && o.dispose(), i.dispose();
				let s = y(t, `stack`);
				s && !s.isUndefined && D(r, `stack`, s), s?.dispose(), n.dispose();
			} else {
				r = B(d.Error, t, { name: `RuntimeDecryptionError` });
				let e = y(t, `context`);
				e && !e.isUndefined && D(r, `context`, e), e?.dispose();
			}
			return r;
		},
		StreamError: (t) => {
			let n = z(`@workflow/errors//StreamError`), r;
			if (n) {
				let i = e.newObject();
				for (let n of [
					`cause`,
					`status`,
					`url`
				]) {
					if (!v(t, n)) continue;
					let r = y(t, n) ?? e.undefined;
					i.setProp(n, r), r !== e.undefined && r.dispose();
				}
				let a = y(t, `message`) ?? e.undefined;
				r = e.construct(n, a, i), a !== e.undefined && a.dispose(), i.dispose();
				let o = y(t, `stack`);
				o && !o.isUndefined && D(r, `stack`, o), o?.dispose(), n.dispose();
			} else {
				r = B(d.Error, t, { name: `StreamError` });
				for (let e of [`status`, `url`]) {
					let n = y(t, e);
					n && !n.isUndefined && D(r, e, n), n?.dispose();
				}
			}
			return r;
		},
		SyntaxError: V(`SyntaxError`),
		TypeError: V(`TypeError`),
		URIError: V(`URIError`),
		Error: (e) => B(d.Error, e, { name: C(e, `name`) ?? `Error` }),
		Float32Array: (e) => U(`Float32Array`, e),
		Float64Array: (e) => U(`Float64Array`, e),
		Int8Array: (e) => U(`Int8Array`, e),
		Int16Array: (e) => U(`Int16Array`, e),
		Int32Array: (e) => U(`Int32Array`, e),
		Map: (t) => {
			let n = e.construct(d.Map), r = y(t, `length`)?.consume((e) => e.toNumber()) ?? 0;
			for (let i = 0; i < r; i++) {
				let r = y(t, String(i));
				if (!r) continue;
				let a = y(r, `0`) ?? e.undefined, o = y(r, `1`) ?? e.undefined;
				g(d.mapSet, n, a, o).dispose(), a !== e.undefined && a.dispose(), o !== e.undefined && o.dispose(), r.dispose();
			}
			return n;
		},
		RegExp: (t) => {
			let n = y(t, `source`) ?? e.undefined, r = y(t, `flags`) ?? e.undefined, i = e.construct(d.RegExp, n, r);
			return n !== e.undefined && n.dispose(), r !== e.undefined && r.dispose(), i;
		},
		Set: (t) => {
			let n = e.construct(d.Set), r = y(t, `length`)?.consume((e) => e.toNumber()) ?? 0;
			for (let i = 0; i < r; i++) {
				let r = y(t, String(i)) ?? e.undefined;
				g(d.setAdd, n, r).dispose(), r !== e.undefined && r.dispose();
			}
			return n;
		},
		URL: (t) => {
			if (!d.URL) throw Error(`URL is not available in the VM`);
			let n = a(t) ? t : e.newString(t);
			try {
				return e.construct(d.URL, n);
			} finally {
				a(t) || n.dispose();
			}
		},
		WorkflowFunction: (t) => {
			let n = y(t, `workflowId`) ?? e.undefined, r = e.evalCode(`(function(workflowId) {
          var f = function() {
            throw new Error('Workflow functions cannot be called directly. Use start() to invoke them.');
          };
          f.workflowId = workflowId;
          return f;
        })`);
			try {
				return _(r, n);
			} finally {
				r.dispose(), n !== e.undefined && n.dispose();
			}
		},
		URLSearchParams: (t) => {
			if (!d.URLSearchParams) throw Error(`URLSearchParams is not available in the VM`);
			let n = a(t) ? t.toString() : t, r = e.newString(n === `.` ? `` : n);
			try {
				return e.construct(d.URLSearchParams, r);
			} finally {
				r.dispose(), a(t) && t.dispose();
			}
		},
		Uint8Array: (e) => U(`Uint8Array`, e),
		Uint8ClampedArray: (e) => U(`Uint8ClampedArray`, e),
		Uint16Array: (e) => U(`Uint16Array`, e),
		Uint32Array: (e) => U(`Uint32Array`, e),
		Headers: (t) => {
			if (!d.Headers) throw Error(`Headers is not available in the VM`);
			return e.construct(d.Headers, t);
		},
		Request: (e) => {
			if (d.requestPrototype) for (let t of [
				`json`,
				`text`,
				`arrayBuffer`
			]) {
				let n = y(d.requestPrototype, t);
				n && n.typeof === `function` && D(e, t, n), n?.dispose();
			}
			let t = y(e, `responseWritable`);
			return t && !t.isUndefined && D(e, h(`WEBHOOK_RESPONSE_WRITABLE`), t), t?.dispose(), e.dup();
		},
		Response: (t) => {
			if (d.responsePrototype) for (let e of [
				`json`,
				`text`,
				`arrayBuffer`,
				`bytes`,
				`clone`
			]) {
				let n = y(d.responsePrototype, e);
				n && n.typeof === `function` && D(t, e, n), n?.dispose();
			}
			let n = y(t, `body`) ?? e.undefined;
			D(t, `_body`, n), n !== e.undefined && n.dispose();
			let r = y(t, `status`)?.consume((e) => e.toNumber()) ?? 0, i = r >= 200 && r < 300 ? e.true : e.false;
			return D(t, `ok`, i), D(t, `bodyUsed`, e.false), t.dup();
		},
		ReadableStream: (t) => {
			let n = d.readableStreamPrototype ?? e.null, r = g(d.objectCreate, e.undefined, n), i = y(t, `bodyInit`);
			if (i && !i.isUndefined) return D(r, h(`BODY_INIT`), i), i.dispose(), r;
			i?.dispose();
			let a = y(t, `name`);
			if (a && !a.isUndefined) {
				D(r, h(`WORKFLOW_STREAM_NAME`), a);
				let e = y(t, `type`);
				e && !e.isUndefined && D(r, h(`WORKFLOW_STREAM_TYPE`), e), e?.dispose();
				let n = y(t, `framing`);
				n && !n.isUndefined && D(r, h(`WORKFLOW_STREAM_FRAMING`), n), n?.dispose();
			}
			return a?.dispose(), r;
		},
		WritableStream: (t) => {
			let n = d.writableStreamPrototype ?? e.null, r = g(d.objectCreate, e.undefined, n), i = y(t, `name`);
			i && !i.isUndefined && D(r, h(`WORKFLOW_STREAM_NAME`), i), i?.dispose();
			let a = y(t, `runId`);
			a?.isString && D(r, h(`WORKFLOW_STREAM_SERVER_RUN_ID`), a), a?.dispose();
			let o = y(t, `deploymentId`);
			return o?.isString && D(r, h(`WORKFLOW_STREAM_SERVER_DEPLOYMENT_ID`), o), o?.dispose(), r;
		}
	};
	function U(t, n) {
		let r = p.get(t);
		if (!r) throw Error(`${t} is not available in the VM`);
		let i = ut(a(n) ? n.toString() : n), o = e.newArrayBuffer(i.buffer.slice(i.byteOffset, i.byteOffset + i.byteLength));
		try {
			return e.construct(r, o);
		} finally {
			o.dispose();
		}
	}
	function ue(t) {
		if (t === void 0) return;
		let n = y(e.global, h(`workflow-class-registry`));
		if (!n || n.isUndefined) n?.dispose();
		else try {
			let r = b(n, `get`);
			if (!r) return;
			try {
				let i = e.newString(t), a = g(r, n, i);
				if (i.dispose(), a.isUndefined || a.typeof !== `function`) {
					a.dispose();
					return;
				}
				return a;
			} finally {
				r.dispose();
			}
		} finally {
			n.dispose();
		}
	}
	let W = i(y(o, `state`) ?? e.undefined.dup()), de = (t) => W.isUndefined ? e.undefined : i(W.getProp(t)), et = de(`begin`), tt = de(`reduce`), G = de(`reduceSource`), nt = de(`revive`), ct = W.isUndefined ? e.undefined : i(y(W, `fullReader`) ?? e.undefined.dup()), lt = de(`sourceRef`), en = de(`source`), nn = (e) => (t) => {
		if (!a(t) || t.typeof !== `object` || t.isNull || t.isProxy) return !1;
		let n = _(e, t);
		return n.typeof !== `boolean` && n;
	}, rn = {
		...R,
		StateRefV1: nn(tt),
		StateSrcV1: nn(G)
	};
	return {
		inlineState: n,
		reducerKeys: Object.keys(R),
		reviverKeys: Object.keys(le),
		installProcessEnv(t) {
			let n = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let r = {};
				for (let [e, n] of Object.entries(t)) typeof n == `string` && (r[e] = n);
				let i = it(n, e.hostToHandle(r), !1);
				g(d.objectFreeze, e.undefined, i).dispose();
				let a = it(n, e.newObject(), !1);
				D(a, `env`, i), e.setProp(e.global, `process`, a);
			} catch (e) {
				n.error = e, n.hasError = !0;
			} finally {
				at(n);
			}
		},
		serialize(t, n = !1) {
			try {
				let r = e.withScope(() => {
					let r = n && !W.isUndefined;
					return r && (_(et), v(t, `stateRefs`) || D(t, `stateRefs`, e.newNumber(1))), ot.encode(ln$1(t, r ? rn : R, { operations: oe }));
				}), i = ot.encode(T$1.DEVALUE_V1), a = new Uint8Array(i.length + r.length);
				return a.set(i, 0), a.set(r, i.length), a;
			} finally {
				j.clear();
			}
		},
		deserialize(t, r) {
			if (t.length < 4) throw Error(`Data too short to contain format prefix`);
			let i = st.decode(t.subarray(0, 4));
			if (i !== T$1.DEVALUE_V1) throw Error(`Unsupported serialization format: ${i}`);
			let a = st.decode(t.subarray(4));
			if (r) {
				let e = a.length >= 128 && JSON.parse(a);
				Array.isArray(e) && e.some((e) => typeof e == `string` && e.length >= 128) || (r = void 0);
			}
			return (r || a.includes(`"StateRefV1"`)) && n.ingest(t, r), e.withScope((t) => {
				let n, i = W.isUndefined || !a.includes(`"StateRefV1"`) ? le : {
					...le,
					StateRefV1: (t) => y(t, `kind`)?.toString() === `full` ? ct.isUndefined ? _(nt, t, e.newString(a)) : (n ??= _(ct, e.newString(a)), _(n, t)) : _(nt, t),
					StateSrcV1: (e) => _(lt, e)
				}, o = sn$1(a, i, { operations: se });
				return r && !W.isUndefined && _(en, e.newString(r), o), t.escape(o);
			});
		},
		dispose() {
			for (let e of r.reverse()) e.dispose();
			r.length = 0, j.clear();
		}
	};
}
var J = function(e, t, n) {
	if (t != null) {
		if (typeof t != `object` && typeof t != `function`) throw TypeError(`Object expected.`);
		var r, i;
		if (n) {
			if (!Symbol.asyncDispose) throw TypeError(`Symbol.asyncDispose is not defined.`);
			r = t[Symbol.asyncDispose];
		}
		if (r === void 0) {
			if (!Symbol.dispose) throw TypeError(`Symbol.dispose is not defined.`);
			r = t[Symbol.dispose], n && (i = r);
		}
		if (typeof r != `function`) throw TypeError(`Object not disposable.`);
		i && (r = function() {
			try {
				i.call(this);
			} catch (e) {
				return Promise.reject(e);
			}
		}), e.stack.push({
			value: t,
			dispose: r,
			async: n
		});
	} else n && e.stack.push({ async: !0 });
	return t;
}, Y = (function(e) {
	return function(t) {
		function n(n) {
			t.error = t.hasError ? new e(n, t.error, `An error was suppressed during disposal.`) : n, t.hasError = !0;
		}
		var r, i = 0;
		function a() {
			for (; r = t.stack.pop();) try {
				if (!r.async && i === 1) return i = 0, t.stack.push(r), Promise.resolve().then(a);
				if (r.dispose) {
					var e = r.dispose.call(r.value);
					if (r.async) return i |= 2, Promise.resolve(e).then(a, function(e) {
						return n(e), a();
					});
				} else i |= 1;
			} catch (e) {
				n(e);
			}
			if (i === 1) return t.hasError ? Promise.reject(t.error) : Promise.resolve();
			if (t.hasError) throw t.error;
		}
		return a();
	};
})(typeof SuppressedError == `function` ? SuppressedError : function(e, t, n) {
	var r = Error(n);
	return r.name = `SuppressedError`, r.error = e, r.suppressed = t, r;
});
async function on(e, t) {
	return await _y(await u2(e, t));
}
const sn = `
// Symbol.dispose / Symbol.asyncDispose polyfills for QuickJS
if (typeof Symbol.dispose === "undefined") {
  Symbol.dispose = Symbol.for("Symbol.dispose");
}
if (typeof Symbol.asyncDispose === "undefined") {
  Symbol.asyncDispose = Symbol.for("Symbol.asyncDispose");
}

globalThis.__private_workflows = new Map();
globalThis.__resolvers = {};
globalThis.__pending = new Map();

// ---- Pending-op bookkeeping ----
// Every primitive call (step, sleep, hook, attribute, AbortController)
// records an op in __pending, a Map keyed by __pendingKey and iterated in
// insertion (creation) order. Ops must not outlive their usefulness: a VM
// whose heap is persisted by snapshotting carries every retained op (and
// the raw step arguments it references) for the rest of the run, and event
// lookups used to scan every op the run ever created, making replay
// quadratic.
//
// An op is RELEASED (deleted) once nothing can ever read it again: a step,
// wait or attribute that is durably created and whose promise has settled,
// or a hook once this run's own disposal is durably recorded.
// __releasedCids lists released ids until the host drains it at the next
// collection, so it can evict their cached serialized bytes.
globalThis.__releasedCids = [];
// A hook and its hook_dispose op share a correlationId, as do a lock call
// and the release of its slot; every other op owns its id.
globalThis.__pendingKey = function(correlationId, type) {
  return type === "hook_dispose" || type === "lock_release" ? type + ":" + correlationId : correlationId;
};
// The key an op's resolver is registered under: its correlation id, but for
// a lock release, which has its own (the call's resolver is gone by then,
// and a lock_released must not read as a re-scan of the call's terminal).
globalThis.__resolverKey = function(correlationId, type) {
  return type === "lock_release" ? "lock_release:" + correlationId : correlationId;
};
globalThis.__pushPending = function(op) {
  globalThis.__pending.set(globalThis.__pendingKey(op.correlationId, op.type), op);
  return op;
};
globalThis.__pendingList = function() {
  return Array.from(globalThis.__pending.values());
};
globalThis.__findPending = function(correlationId, type) {
  var op = globalThis.__pending.get(globalThis.__pendingKey(correlationId, type));
  return op && (type === undefined || op.type === type) ? op : undefined;
};
globalThis.__releasePending = function(op) {
  if (!globalThis.__pending.delete(globalThis.__pendingKey(op.correlationId, op.type))) return;
  globalThis.__releasedCids.push(op.correlationId);
};
// Releases a step, wait or attribute op once it is durably created and its
// promise has settled: it is excluded from every collection from then on,
// and no later event can reach it (its resolver is gone, and re-scanned
// terminals are dropped: see isConsumedTerminal on the host).
globalThis.__releaseIfSettled = function(op) {
  if (
    op.hasCreatedEvent &&
    (op.type === "step" || op.type === "wait" || op.type === "rate" || op.type === "lock" || op.type === "lock_release" || op.type === "attribute") &&
    !globalThis.__resolvers[globalThis.__resolverKey(op.correlationId, op.type)]
  ) {
    globalThis.__releasePending(op);
  }
};
globalThis.__markCreated = function(correlationId, type) {
  var op = globalThis.__findPending(correlationId, type);
  if (!op) return false;
  op.hasCreatedEvent = true;
  globalThis.__releaseIfSettled(op);
  return true;
};
// This run's own disposal of a hook is durably recorded: the hook can no
// longer be awaited, created, or conflicted, so release both of its ops and
// its lifecycle state (the hook object's closures keep their own reference
// to it). Payloads buffered before the disposal stay in
// __hookPayloadBuffer, so the hook can still drain them.
globalThis.__releaseDisposedHook = function(correlationId) {
  var dispose = globalThis.__findPending(correlationId, "hook_dispose");
  if (dispose) globalThis.__releasePending(dispose);
  var hook = globalThis.__findPending(correlationId, "hook");
  // An AbortController's hook keeps its op: abort() finds it by
  // correlationId to request the abort later.
  if (
    hook &&
    !hook.isAbortSignal &&
    !hook.abortRequested &&
    !globalThis.__resolvers[correlationId]
  ) {
    globalThis.__releasePending(hook);
  }
  if (globalThis.__hooks) delete globalThis.__hooks[correlationId];
  var buf = globalThis.__hookPayloadBuffer[correlationId];
  if (buf && buf.length === 0) delete globalThis.__hookPayloadBuffer[correlationId];
};
globalThis.__workflowResult = undefined;
globalThis.__workflowError = undefined;
// Buffer for hook_received payloads that arrive before the hook is awaited.
// Keyed by correlationId → array of payloads (preserves delivery order).
// This mirrors the event-replay runtime's payloadsQueue in hook.ts.
globalThis.__hookPayloadBuffer = {};
// A buffered payload that failed to decrypt or deserialize: the failure is
// held at the payload's place in the buffer and only rejects the await that
// takes it, so a payload nothing reads (a start Hook the workflow never opens)
// cannot fail the run. Mirrors the node:vm engine's buffered outcome.
globalThis.__HydrationFailure = function(error) { this.error = error; };

// Buffer for step/wait/attr terminal outcomes that arrive before this VM
// has constructed the corresponding awaiting promise. In fresh-VM replay
// the multi-pass event scan makes this unreachable (awaits are
// reconstructed before their terminals are re-scanned), but the live
// continuation path (continueWithEvents) scans each delta exactly once —
// a concurrent invocation's terminal arriving before this VM reaches the
// await would otherwise be dropped on the floor and the await would
// never settle (the feed's seen-set means it is never re-delivered).
// Mirrors __hookPayloadBuffer, which exists for exactly this reason on
// the hook path. Keyed by correlationId → single terminal (steps, waits
// and attrs settle exactly once).
globalThis.__terminalBuffer = {};

// Registers a resolver for an awaited primitive, first draining any
// buffered terminal recorded for the correlationId. Entries are prepared
// host-side: bytes are decrypted AND deserialized into VM values by the
// host serde before buffering (the VM has no in-guest deserializer on
// the host-serde engine), so draining only forwards the stored value.
globalThis.__registerResolver = function(correlationId, resolve, reject) {
  var buffered = globalThis.__terminalBuffer[correlationId];
  if (buffered) {
    delete globalThis.__terminalBuffer[correlationId];
    if (buffered.at !== undefined) globalThis.__deliveryTime(buffered.at);
    if (buffered.kind === "resolve_value") {
      resolve(buffered.value);
    } else if (buffered.kind === "reject_value") {
      reject(buffered.value);
    } else if (buffered.kind === "reject_error") {
      var e = new Error(buffered.message);
      e.name = "FatalError";
      e.fatal = true;
      if (buffered.stack) e.stack = buffered.stack;
      reject(e);
    } else {
      resolve(undefined);
    }
    return;
  }
  globalThis.__resolvers[correlationId] = { resolve: resolve, reject: reject };
};

// Stubs for Web APIs that the workflow bundle may reference but are not
// available in QuickJS. Native C extensions (encoding, headers, url,
// structured-clone) provide the real implementations; these are minimal
// stubs for APIs that don't have native extensions yet. (btoa/atob and
// the Uint8Array base64/hex methods are built into quickjs-wasi >= 3.)

if (typeof ReadableStream === "undefined") {
  // Minimal ReadableStream that stores body data for Response.json()/text()
  globalThis.ReadableStream = function() {};
  globalThis.ReadableStream.prototype.__bodyData = null;
  // Reading a body as a stream is not supported in workflow functions; match
  // the node:vm engine's error instead of failing with "not a function".
  var streamNotSupported = function() {
    throw new Error("This API is not available inside a workflow function. Workflow functions run in a deterministic VM; move the call to a step function for full Node.js access.");
  };
  ["cancel", "getReader", "pipeThrough", "pipeTo", "tee", "values"].forEach(function(name) {
    globalThis.ReadableStream.prototype[name] = streamNotSupported;
  });
  globalThis.ReadableStream.prototype[Symbol.asyncIterator] = streamNotSupported;
}

if (typeof WritableStream === "undefined") {
  globalThis.WritableStream = function() {};
}

if (typeof TransformStream === "undefined") {
  globalThis.TransformStream = function() {};
}

if (typeof console === "undefined") {
  globalThis.console = { log: function(){}, error: function(){}, warn: function(){}, info: function(){} };
}
// Stub exports/module for CJS bundle format
globalThis.exports = {};
globalThis.module = { exports: globalThis.exports };
// NOTE: TextEncoder/TextDecoder are provided by the native encoding extension.

// ---- Deterministic \`crypto\` (parity with the node:vm engine) ----
// getRandomValues / randomUUID draw from Math.random, which the host
// replaces with the run's seeded PRNG before any user code runs — so the
// values replay deterministically and match the node engine, whose
// implementations draw from the same seeded sequence (see vm/index.ts).
// Every crypto.subtle method throws with the same guidance as the node
// engine's non-replayable methods; unlike node, \`digest\` is also
// unavailable here (no native hash in the VM yet).
(function() {
  function getRandomValues(array) {
    for (var i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
    return array;
  }
  // Mirrors vm/uuid.ts createRandomUUID: identical draw pattern from the
  // seeded PRNG, so both engines produce the same UUID at the same point
  // in a replay.
  function randomUUID() {
    var chars = "0123456789abcdef";
    var uuid = "";
    for (var i = 0; i < 36; i++) {
      if (i === 8 || i === 13 || i === 18 || i === 23) {
        uuid += "-";
      } else if (i === 14) {
        uuid += "4";
      } else if (i === 19) {
        uuid += chars[Math.floor(Math.random() * 4) + 8];
      } else {
        uuid += chars[Math.floor(Math.random() * 16)];
      }
    }
    return uuid;
  }
  function subtleThrow(name) {
    return function() {
      var err = new Error("\`crypto.subtle." + name + "()\` is not available inside a workflow function. Move it to a step function where full Node.js crypto is available.");
      err.name = "WorkflowRuntimeError";
      throw err;
    };
  }
  var subtle = {};
  ["encrypt","decrypt","sign","verify","digest","generateKey","deriveKey","deriveBits","importKey","exportKey","wrapKey","unwrapKey"].forEach(function(m) {
    subtle[m] = subtleThrow(m);
  });
  globalThis.crypto = {
    getRandomValues: getRandomValues,
    randomUUID: randomUUID,
    subtle: subtle,
  };
})();

// ---- Loud Intl / locale guards ----
// QuickJS has no ICU: \`Intl\` is absent and toLocaleString-family methods
// silently ignore their locale argument. Silent divergence from the node
// engine would write different values into a durable event log with no
// error anywhere — so make the gap loud instead: Intl constructors throw,
// and toLocale* methods throw ONLY when called with an explicit locale
// (the no-argument forms keep QuickJS's default behavior).
(function() {
  function intlThrow(name) {
    return function() {
      var err = new Error("\`Intl." + name + "\` is not available in the QuickJS workflow engine (no ICU). Perform locale-sensitive formatting in a step function, or use WORKFLOW_VM=node.");
      err.name = "WorkflowRuntimeError";
      throw err;
    };
  }
  if (typeof Intl === "undefined") {
    var intl = {};
    ["Collator","DateTimeFormat","DisplayNames","DurationFormat","ListFormat","Locale","NumberFormat","PluralRules","RelativeTimeFormat","Segmenter"].forEach(function(n) {
      intl[n] = intlThrow(n);
    });
    intl.getCanonicalLocales = intlThrow("getCanonicalLocales");
    globalThis.Intl = intl;
  }
  function guardLocale(proto, method) {
    var original = proto[method];
    if (typeof original !== "function") return;
    proto[method] = function(locales) {
      if (locales !== undefined) {
        var err = new Error("\`" + method + "(locales, ...)\` with an explicit locale is not supported in the QuickJS workflow engine (no ICU) — it would silently ignore the locale. Format in a step function, or call without arguments for the engine default.");
        err.name = "WorkflowRuntimeError";
        throw err;
      }
      return original.call(this);
    };
  }
  guardLocale(Number.prototype, "toLocaleString");
  guardLocale(Date.prototype, "toLocaleString");
  guardLocale(Date.prototype, "toLocaleDateString");
  guardLocale(Date.prototype, "toLocaleTimeString");
  guardLocale(String.prototype, "toLocaleLowerCase");
  guardLocale(String.prototype, "toLocaleUpperCase");
  // localeCompare's locales argument is the SECOND parameter.
  (function() {
    var original = String.prototype.localeCompare;
    String.prototype.localeCompare = function(that, locales) {
      if (locales !== undefined) {
        var err = new Error("\`localeCompare(that, locales, ...)\` with an explicit locale is not supported in the QuickJS workflow engine (no ICU). Compare in a step function, or call without a locale.");
        err.name = "WorkflowRuntimeError";
        throw err;
      }
      return original.call(this, that);
    };
  })();
})();

// ---- experimental_lock() lease rule (see workflow/lock-lease.ts) ----
// The slots the workflow holds, by lock call id, from the call's resolution
// with its slot until the workflow calls the slot's release(). Once the lease
// of one has passed on the workflow's clock, nothing more runs under it: a
// new step, a sleep, a hook (created or awaited), a rate limit call or
// another lock call rejects (or, for createHook, throws) LockLostError at its
// call site, before it draws an id, so it writes no event. The clock is the
// VM's own Date.now(), captured here before workflow code can replace it;
// the host moves it to the times of logged events, so every replay decides
// the same at the same point.
globalThis.__lockLeases = new Map();
var __lockLeaseNow = Date.now;
globalThis.__lockLeaseLost = function() {
  var leases = globalThis.__lockLeases;
  if (!leases || leases.size === 0) return undefined;
  var now = __lockLeaseNow();
  var found;
  leases.forEach(function(lease) {
    if (found === undefined && now >= lease.leaseExpiresAtMs) found = lease;
  });
  if (found === undefined) return undefined;
  var at = new Date(found.leaseExpiresAtMs);
  var LostCls = globalThis[Symbol.for('@workflow/errors//LockLostError')];
  if (typeof LostCls === 'function') return new LostCls(found.key, found.fencingToken, at);
  var err = new Error('Lock ' + JSON.stringify(found.key) + ': its lease expired at ' + at.toISOString() + ' while held. A step that was already running could finish, but nothing more can run under it');
  err.name = 'LockLostError';
  err.key = found.key;
  err.fencingToken = found.fencingToken;
  err.leaseExpiresAt = at;
  err.reason = 'lease_expired';
  return err;
};

globalThis[Symbol.for("WORKFLOW_USE_STEP")] = function(stepId, closureVarsFn) {
  var fn = function() {
    var lost = globalThis.__lockLeaseLost();
    if (lost) return Promise.reject(lost);
    var args = Array.prototype.slice.call(arguments);
    var correlationId = "step_" + globalThis.__generateUlid();
    // Capture 'this' for method invocations (e.g., MyClass.method())
    var thisVal = (this !== undefined && this !== null && this !== globalThis) ? this : undefined;
    // The RAW input value. Serialization happens on the host, which reads
    // this through a handle when it collects the pending op — no
    // serializer code runs inside the VM.
    var input = {
      args: args,
      closureVars: closureVarsFn ? closureVarsFn() : undefined,
      thisVal: thisVal,
    };
    globalThis.__pushPending({
      type: "step",
      correlationId: correlationId,
      stepId: stepId,
      input: input,
      hasCreatedEvent: false,
    });
    return new Promise(function(resolve, reject) {
      globalThis.__registerResolver(correlationId, resolve, reject);
    });
  };
  // Set stepId on the proxy so the StepFunction reducer can detect and
  // serialize step function references (e.g. when passed as arguments).
  fn.stepId = stepId;
  if (closureVarsFn) fn.__closureVarsFn = closureVarsFn;
  // Override .bind so a bound step proxy (e.g. the SWC plugin's
  // useStep(...).bind(this) for lexical-this arrow steps) keeps its
  // stepId and records the bound receiver / prefilled args — the native
  // bind drops own properties, which would make the StepFunction
  // reducer fail to recognize the proxy when it crosses a serialization
  // boundary. Mirrors the node:vm engine's override in step.ts.
  fn.bind = function(thisArg) {
    var partialArgs = Array.prototype.slice.call(arguments, 1);
    var bound = Function.prototype.bind.apply(this, [thisArg].concat(partialArgs));
    bound.stepId = stepId;
    if (closureVarsFn) bound.__closureVarsFn = closureVarsFn;
    bound.__boundThis = thisArg;
    if (partialArgs.length > 0) bound.__boundArgs = partialArgs;
    return bound;
  };
  return fn;
};

// Parses an "ms" library style duration string into milliseconds.
// Supports the same units as the replay runtime (which uses the "ms"
// package): ms / s / m / h / d / w / y, with verbose aliases
// (seconds, minutes, ...).
globalThis.__parseDurationMs = function(str) {
  str = String(str);
  if (str.length > 100) return undefined;
  var match = str.match(
    /^(-?(?:\\d+)?\\.?\\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i
  );
  if (!match) return undefined;
  var n = parseFloat(match[1]);
  var type = (match[2] || "ms").toLowerCase();
  var s = 1000, m = 60 * s, h = 60 * m, d = 24 * h, w = 7 * d, y = 365.25 * d;
  switch (type) {
    case "years": case "year": case "yrs": case "yr": case "y": return n * y;
    case "weeks": case "week": case "w": return n * w;
    case "days": case "day": case "d": return n * d;
    case "hours": case "hour": case "hrs": case "hr": case "h": return n * h;
    case "minutes": case "minute": case "mins": case "min": case "m": return n * m;
    case "seconds": case "second": case "secs": case "sec": case "s": return n * s;
    case "milliseconds": case "millisecond": case "msecs": case "msec": case "ms": return n;
    default: return undefined;
  }
};

globalThis[Symbol.for("WORKFLOW_SLEEP")] = function(param) {
  var lost = globalThis.__lockLeaseLost();
  if (lost) return Promise.reject(lost);
  var correlationId = "wait_" + globalThis.__generateUlid();
  var resumeAt;
  if (typeof param === "number") {
    resumeAt = new Date(Date.now() + param).toISOString();
  } else if (typeof param === "string") {
    var ms = globalThis.__parseDurationMs(param);
    if (typeof ms === "number" && isFinite(ms)) {
      resumeAt = new Date(Date.now() + ms).toISOString();
    } else {
      // Not a duration string — try as an absolute date string.
      var date = new Date(param);
      if (isNaN(date.getTime())) {
        throw new Error("Invalid sleep parameter: " + param);
      }
      resumeAt = date.toISOString();
    }
  } else if (param instanceof Date) {
    if (isNaN(param.getTime())) {
      throw new Error("Invalid sleep parameter: " + param);
    }
    resumeAt = param.toISOString();
  } else {
    throw new Error("Invalid sleep parameter: " + param);
  }
  globalThis.__pushPending({
    type: "wait",
    correlationId: correlationId,
    resumeAt: resumeAt,
    hasCreatedEvent: false,
  });
  return new Promise(function(resolve, reject) {
    globalThis.__registerResolver(correlationId, resolve, reject);
  });
};

// experimental_rateLimit(): one call is one rate_<ulid> id. The call is
// checked on the host (__resolveRateLimitCall), the same way the node:vm
// engine checks it, before an id is drawn, so a refused call leaves the run's
// id sequence as if it were never made. The deadline comes from the
// workflow's clock, so every replay asks for the same one. The call settles
// on the event the World committed for it (see processEvents): rate_acquired
// resolves, rate_failed rejects with RateLimitMaxWaitError, and a waiting
// rate_created leaves it pending until its slot.
globalThis.__resolveRateLimitCall = function() {
  return JSON.stringify({ error: { name: "Error", message: "experimental_rateLimit() cannot be called at module scope." } });
};
var __rateJsonParse = JSON.parse;
globalThis[Symbol.for("WORKFLOW_RATE_LIMIT")] = function(options) {
  // The host reads the workflow clock for the deadline itself, so the call
  // is not a clock read of workflow code: the deadline is written once, on
  // the call's rate_created, and nothing the workflow decides depends on it.
  var call = __rateJsonParse(globalThis.__resolveRateLimitCall(options));
  if (call.error) {
    var Ctor = call.error.name === "TypeError" ? TypeError : call.error.name === "RangeError" ? RangeError : Error;
    return Promise.reject(new Ctor(call.error.message));
  }
  var lostLease = globalThis.__lockLeaseLost();
  if (lostLease) return Promise.reject(lostLease);
  var correlationId = "rate_" + globalThis.__generateUlid();
  var op = {
    type: "rate",
    correlationId: correlationId,
    key: call.key,
    limit: call.limit,
    periodMs: call.periodMs,
    expiresAt: call.expiresAt,
    hasCreatedEvent: false,
  };
  if (call.burst !== undefined) op.burst = call.burst;
  if (call.allowReservedKey === true) op.allowReservedKey = true;
  globalThis.__pushPending(op);
  return new Promise(function(resolve, reject) {
    globalThis.__registerResolver(correlationId, resolve, reject);
  });
};
// A logged rate event under a call's id names another key than the call the
// workflow is making: the code changed under the run. Fails the run, as a
// replay divergence does on the node:vm engine, rather than rejecting a
// promise the workflow could catch.
globalThis.__rateDivergence = function(message) {
  if (globalThis.__workflowError !== undefined || globalThis.__workflowDone) return;
  var err = new Error("Replay divergence: " + message);
  err.name = "ReplayDivergenceError";
  globalThis.__workflowError = { message: err.message, stack: err.stack || "", name: err.name, value: err };
};

// experimental_lock(): one call is one lock_<ulid> id. The call is checked on
// the host (__resolveLockCall) the way the node:vm engine checks it, before
// an id is drawn. It settles on the event the World committed for it (see
// processEvents): lock_acquired resolves with the held slot, lock_failed
// rejects, and a waiting lock_created leaves it pending until the slot is
// handed to it. The slot's release() writes lock_released under the same id,
// with its own op and resolver ("lock_release:<id>").
globalThis.__resolveLockCall = function() {
  return JSON.stringify({ error: { name: "Error", message: "experimental_lock() cannot be called at module scope." } });
};
// Calls holding a slot, from their lock_acquired until their lock_released
// is consumed: the call's terminal is the lock_released, so its id is not
// closed while it holds (see reflected() in REPLAY_HELPERS_JS).
globalThis.__locksHeld = {};
globalThis.__lockRelease = function(correlationId, key, fencingToken, acquiredSlot) {
  var op = {
    type: "lock_release",
    correlationId: correlationId,
    key: key,
    fencingToken: fencingToken,
    hasCreatedEvent: false,
  };
  if (typeof acquiredSlot === "number") op.acquiredSlot = acquiredSlot;
  globalThis.__pushPending(op);
  return new Promise(function(resolve, reject) {
    globalThis.__registerResolver(globalThis.__resolverKey(correlationId, "lock_release"), resolve, reject);
  });
};
globalThis.__lockSlot = function(correlationId, call, held) {
  var released;
  var releaseOnce = function() {
    // Released from here on: the lease rule no longer reads this slot.
    globalThis.__lockLeases.delete(correlationId);
    if (!released) released = globalThis.__lockRelease(correlationId, call.key, held.fencingToken, held.acquiredSlot);
    return released;
  };
  // Branded, so a slot that would leave the run fails with an error that
  // names it (see LOCK_SLOT_BRAND on the host).
  Object.defineProperty(releaseOnce, Symbol.for("@workflow/core//LockSlot"), { value: "release" });
  var slot = {
    key: call.key,
    concurrency: call.concurrency,
    fencingToken: held.fencingToken,
    leaseExpiresAt: new Date(held.leaseExpiresAt),
    release: releaseOnce,
  };
  // await using looks the disposer up on Symbol.asyncDispose, and code
  // compiled for runtimes without it on Symbol.for("Symbol.asyncDispose").
  var dispose = function() {
    return releaseOnce().then(function() {});
  };
  var forSymbol = Symbol.for("Symbol.asyncDispose");
  Object.defineProperty(slot, forSymbol, { value: dispose });
  if (typeof Symbol.asyncDispose === "symbol" && Symbol.asyncDispose !== forSymbol) {
    Object.defineProperty(slot, Symbol.asyncDispose, { value: dispose });
  }
  return slot;
};
globalThis[Symbol.for("WORKFLOW_LOCK")] = function(key, options) {
  var call = __rateJsonParse(globalThis.__resolveLockCall(key, options));
  if (call.error) {
    var Ctor = call.error.name === "TypeError" ? TypeError : call.error.name === "RangeError" ? RangeError : Error;
    return Promise.reject(new Ctor(call.error.message));
  }
  var lostLease = globalThis.__lockLeaseLost();
  if (lostLease) return Promise.reject(lostLease);
  var correlationId = "lock_" + globalThis.__generateUlid();
  var op = {
    type: "lock",
    correlationId: correlationId,
    key: call.key,
    concurrency: call.concurrency,
    leaseTtlMs: call.leaseTtlMs,
    hasCreatedEvent: false,
  };
  if (call.allowReservedKey === true) op.allowReservedKey = true;
  globalThis.__pushPending(op);
  return new Promise(function(resolve, reject) {
    globalThis.__registerResolver(
      correlationId,
      function(held) {
        // Held from the moment the workflow gets the slot.
        globalThis.__lockLeases.set(correlationId, {
          key: call.key,
          fencingToken: held.fencingToken,
          leaseExpiresAtMs: new Date(held.leaseExpiresAt).getTime(),
        });
        resolve(globalThis.__lockSlot(correlationId, call, held));
      },
      reject
    );
  });
};

// Response/Request polyfills — .json()/.text()/.arrayBuffer() are useStep
// proxies that execute on the host side. The proxies are assigned directly
// to the prototypes so that 'this' (the Response/Request instance) is
// serialized as thisVal by WORKFLOW_USE_STEP, matching the event-replay
// runtime's approach (commit dcb0761).
if (typeof Response === "undefined") {
  var __BODY_INIT = Symbol.for("BODY_INIT");

  globalThis.Response = function(body, init) {
    init = init || {};
    this.status = init.status || 200;
    this.statusText = init.statusText || "";
    this.headers = new globalThis.Headers(init.headers || []);
    this.type = "default";
    this.url = "";
    this.redirected = false;
    if (body !== null && body !== undefined) {
      this.body = Object.create(globalThis.ReadableStream.prototype);
      this.body[__BODY_INIT] = body;
    } else {
      this.body = null;
    }
  };
  Object.defineProperty(globalThis.Response.prototype, "ok", {
    get: function() { return this.status >= 200 && this.status < 300; }
  });
  Object.defineProperty(globalThis.Response.prototype, "bodyUsed", {
    get: function() { return false; }
  });
  // Assign useStep proxies directly — 'this' binding provides the
  // Response instance, which gets serialized as thisVal by the proxy.
  Object.defineProperties(globalThis.Response.prototype, {
    arrayBuffer: { value: globalThis[Symbol.for("WORKFLOW_USE_STEP")]("__builtin_response_array_buffer"), writable: true, configurable: true },
    json: { value: globalThis[Symbol.for("WORKFLOW_USE_STEP")]("__builtin_response_json"), writable: true, configurable: true },
    text: { value: globalThis[Symbol.for("WORKFLOW_USE_STEP")]("__builtin_response_text"), writable: true, configurable: true },
  });
  globalThis.Response.prototype.bytes = function() {
    return this.arrayBuffer().then(function(buf) { return new Uint8Array(buf); });
  };
  globalThis.Response.prototype.clone = function() {
    var r = Object.create(globalThis.Response.prototype);
    r.status = this.status; r.statusText = this.statusText;
    r.headers = this.headers; r.type = this.type;
    r.url = this.url; r.redirected = this.redirected; r.body = this.body;
    return r;
  };
  globalThis.Response.json = function(data, init) {
    var body = JSON.stringify(data);
    var headers = new globalThis.Headers(init ? init.headers : []);
    if (!headers.has("content-type")) { headers.set("content-type", "application/json"); }
    return new globalThis.Response(body, { status: (init && init.status) || 200, statusText: (init && init.statusText) || "", headers: headers });
  };
}
if (typeof Request === "undefined") {
  globalThis.Request = function(input, init) {
    init = init || {};
    if (typeof input === "string") { this.url = input; }
    else if (input && typeof input === "object") {
      this.url = input.url || ""; this.method = input.method;
      this.headers = input.headers; this.body = input.body;
    }
    if (init.method) this.method = init.method.toUpperCase();
    if (!this.method) this.method = "GET";
    if (init.headers) this.headers = new globalThis.Headers(init.headers);
    if (!this.headers) this.headers = new globalThis.Headers();
    if (init.body !== undefined) this.body = init.body;
    if (!this.body) this.body = null;
    this.duplex = init.duplex || "half";
  };
  Object.defineProperty(globalThis.Request.prototype, "bodyUsed", {
    get: function() { return false; }
  });
  Object.defineProperties(globalThis.Request.prototype, {
    arrayBuffer: { value: globalThis[Symbol.for("WORKFLOW_USE_STEP")]("__builtin_response_array_buffer"), writable: true, configurable: true },
    json: { value: globalThis[Symbol.for("WORKFLOW_USE_STEP")]("__builtin_response_json"), writable: true, configurable: true },
    text: { value: globalThis[Symbol.for("WORKFLOW_USE_STEP")]("__builtin_response_text"), writable: true, configurable: true },
  });
}

// The error createHook throws when it opens the start Hook with options only
// a write could apply. Same text as startHookOptionsError in workflow/hook.ts.
globalThis.__startHookOptionsError = function(rejected) {
  return "\`createHook()\` was called with this run's start token and " +
    rejected.map(function(name) { return "\`" + name + "\`"; }).join(", ") +
    ", but the start Hook was already created by \`start()\`, so they cannot apply. Set \`metadata\` and \`minRetention\` on \`start(workflow, args, { hook })\` instead; \`isWebhook\` and \`experimental_force\` are not available for a start Hook.";
};
// Resolves createHook's minRetention and its deprecated alias
// experimental_minRetention. Mirrors resolveMinRetention in
// min-retention-option.ts, message included.
globalThis.__resolveMinRetention = function(options) {
  var a = options.minRetention;
  var b = options.experimental_minRetention;
  if (a !== undefined && b !== undefined && a !== b) {
    var aTime = a && typeof a.getTime === "function" ? a.getTime() : undefined;
    var bTime = b && typeof b.getTime === "function" ? b.getTime() : undefined;
    if (aTime === undefined || aTime !== bTime) {
      throw new Error("\`createHook()\` was called with both \`minRetention\` and \`experimental_minRetention\` set to different values. \`experimental_minRetention\` is a deprecated alias for \`minRetention\`; pass only \`minRetention\`.");
    }
  }
  return {
    value: a !== undefined ? a : b,
    name: a === undefined && b !== undefined ? "experimental_minRetention" : "minRetention",
  };
};
// Hook correlation ids are minted from the run's ULID sequence, skipping the
// one id a run must never mint: its start Hook's (see __startHook). A redraw is
// a pure function of the sequence, so every replay makes it. Mirrors
// mintHookCorrelationId in start-hook-binding.ts.
globalThis.__mintHookCorrelationId = function() {
  var id = "hook_" + globalThis.__generateUlid();
  var startHook = globalThis.__startHook;
  while (startHook && id === startHook.hookId) {
    id = "hook_" + globalThis.__generateUlid();
  }
  return id;
};

// createHook — returns a Hook object that is both a Thenable and AsyncIterable.
// Each await/yield creates a new promise keyed by the same correlationId.
// The promise is resolved when a hook_received event arrives.
globalThis[Symbol.for("WORKFLOW_CREATE_HOOK")] = function(options) {
  options = options || {};
  // The run's start Hook (start(workflow, args, { hook })), injected by the
  // host as __startHook, was created by the run's admission: the first
  // createHook with its token opens it (no hook_created, no suspension).
  // Mirrors workflow/hook.ts.
  var startHook = globalThis.__startHook;
  var bindsStartHook = !!startHook && !startHook.bound &&
    typeof options.token === "string" && options.token === startHook.token;
  if (bindsStartHook) {
    var rejectedStartHookOptions = [];
    if (options.metadata !== undefined) rejectedStartHookOptions.push("metadata");
    if (options.minRetention !== undefined) rejectedStartHookOptions.push("minRetention");
    if (options.experimental_minRetention !== undefined) rejectedStartHookOptions.push("experimental_minRetention");
    if (options.isWebhook === true) rejectedStartHookOptions.push("isWebhook");
    if (options.experimental_force === true) rejectedStartHookOptions.push("experimental_force");
    if (rejectedStartHookOptions.length > 0) {
      throw new Error(globalThis.__startHookOptionsError(rejectedStartHookOptions));
    }
  }
  var resolvedRetention = globalThis.__resolveMinRetention(options);
  if (options.isWebhook === true && resolvedRetention.value !== undefined) {
    throw new Error('Webhook hooks do not support \`' + resolvedRetention.name + '\`. Use a non-webhook \`createHook()\` with \`resumeHook()\`.');
  }
  if (resolvedRetention.value !== undefined && globalThis.__worldCapabilities?.hookRetention?.active !== true) {
    var unsupportedRetentionError = new Error('The configured World does not support \`' + resolvedRetention.name + '\` for Hooks.');
    unsupportedRetentionError.name = "FatalError";
    unsupportedRetentionError.fatal = true;
    throw unsupportedRetentionError;
  }
  if (options.experimental_force === true) {
    if (options.token === undefined || options.token === null) {
      throw new Error('\`createHook()\` was called with \`experimental_force: true\` but no \`token\`. Force-claiming only applies to an explicit token another run may hold.');
    }
    if (options.isWebhook === true) {
      throw new Error('Webhook hooks do not support \`experimental_force\`. Use a non-webhook \`createHook()\` with an explicit token.');
    }
    if (globalThis.__worldCapabilities?.hookForceClaim !== true) {
      var unsupportedForceError = new Error('The configured World does not support \`experimental_force\` for Hooks.');
      unsupportedForceError.name = "FatalError";
      unsupportedForceError.fatal = true;
      throw unsupportedForceError;
    }
  }
  // The SDK's own hooks (an AbortController's, a child run's completion)
  // are not the workflow's protected work (see workflow/hook.ts).
  var systemHook = options.isSystem === true;
  if (!systemHook) {
    var lostLease = globalThis.__lockLeaseLost();
    if (lostLease) throw lostLease;
  }
  var token = options.token || globalThis.__generateNanoid();
  var correlationId;
  if (bindsStartHook) {
    // Still draw one ULID, so later ids do not depend on whether this bound.
    globalThis.__generateUlid();
    correlationId = startHook.hookId;
    startHook.bound = true;
  } else {
    correlationId = globalThis.__mintHookCorrelationId();
  }
  var isDisposed = false;
  var hasCreatedEvent = false;
  var tokenRetentionUntil;
  if (resolvedRetention.value !== undefined) {
    var minRetention = resolvedRetention.value;
    if (typeof minRetention === "number") {
      if (minRetention < 0 || !isFinite(minRetention)) {
        throw new Error("Invalid duration: " + minRetention + ". Expected a non-negative finite number of milliseconds.");
      }
      tokenRetentionUntil = Date.now() + minRetention;
    } else if (typeof minRetention === "string") {
      var retentionMs = globalThis.__parseDurationMs(minRetention);
      if (typeof retentionMs !== "number" || retentionMs < 0 || !isFinite(retentionMs)) {
        throw new Error('Invalid duration: "' + minRetention + '". Expected a valid duration string like "1s", "1m", "1h", etc.');
      }
      tokenRetentionUntil = Date.now() + retentionMs;
    } else if (minRetention instanceof Date || (minRetention && typeof minRetention.getTime === "function")) {
      // Accept Date-like objects (anything with getTime), matching
      // parseDurationToDate: values that crossed the serde boundary may
      // not be realm-native Date instances.
      tokenRetentionUntil = minRetention.getTime();
    } else {
      throw new Error("Invalid duration parameter. Expected a duration string, number (milliseconds), or Date object.");
    }
  }

  // Register in pending operations. Metadata stays a RAW value; the host
  // serializes it through a handle when it collects the pending op.
  // The start Hook's creation is run_created itself, so its op is created
  // from the start and nothing writes hook_created for it.
  var pendingOp = bindsStartHook ? {
    type: "hook",
    correlationId: correlationId,
    token: token,
    tokenRetentionUntil: startHook.tokenRetentionUntil,
    isWebhook: false,
    force: false,
    metadata: undefined,
    hasCreatedEvent: true,
    startHook: true,
  } : {
    type: "hook",
    correlationId: correlationId,
    token: token,
    tokenRetentionUntil: tokenRetentionUntil,
    isWebhook: !!options.isWebhook,
    force: options.experimental_force === true,
    metadata: options.metadata,
    hasCreatedEvent: false,
  };
  // SDK-internal hooks (e.g. the child-run completion hook); see
  // SystemHookOptions on the host.
  if (options.isSystem === true && !options.isWebhook) pendingOp.isSystem = true;
  globalThis.__pushPending(pendingOp);

  // Per-hook lifecycle state backing hook.getConflict(): resolves null
  // once creation is confirmed (hook_created), or resolves with the
  // conflicting Run handle / rejects with HookConflictError on
  // hook_conflict. State transitions are driven by the host during event
  // processing (see processEvents).
  // The hook's own closures hold this object directly: the host releases
  // the __hooks entry once the hook's disposal is durably recorded (see
  // __releaseDisposedHook), and a later getConflict() must still answer.
  globalThis.__hooks = globalThis.__hooks || {};
  var hookState = globalThis.__hooks[correlationId] = {
    token: token,
    created: bindsStartHook,
    conflict: null,
    // Set by the host on a hook_disposed{forceClaimedBy}: another run took
    // the token. Buffered payloads (delivered before the takeover) are still
    // drained; every await after them rejects with this error. For the start
    // Hook the takeover may precede this call (__startHookForceClaimed).
    forceClaimed: bindsStartHook ? (globalThis.__startHookForceClaimed || null) : null,
    force: options.experimental_force === true,
    getConflictResolvers: [],
  };

  function createHookPromise() {
    // A rejected registration can never receive a payload. The conflict
    // event may have been delivered on an earlier turn of this live VM.
    if (hookState.conflict) {
      return Promise.reject(hookState.conflict.error);
    }
    // Check the payload buffer first — if a hook_received event arrived
    // before this hook was awaited, the payload was buffered in the VM
    // heap. Drain it immediately (matching event-replay payloadsQueue).
    var buf = globalThis.__hookPayloadBuffer[correlationId];
    if (buf && buf.length > 0) {
      var next = buf.shift();
      if (globalThis.__deliveryTime) {
        globalThis.__deliveryTime(next.at);
        next = next.value;
      }
      return next instanceof globalThis.__HydrationFailure
        ? Promise.reject(next.error)
        : Promise.resolve(next);
    }
    if (hookState.forceClaimed) {
      return Promise.reject(hookState.forceClaimed);
    }
    // As in workflow/hook.ts, share the next receipt across pending awaits.
    // Delivery or release removes the entry, so a later await starts fresh.
    var pending = globalThis.__resolvers[correlationId];
    if (!pending) {
      pending = globalThis.__resolvers[correlationId] = Promise.withResolvers();
    }
    return pending.promise;
  }

  function disposeHook() {
    if (isDisposed) return;
    isDisposed = true;
    // A conflicted hook was never created (the world rejected its claim
    // — the token belongs to another run), so there is no entity to
    // dispose. Mirrors the node:vm engine, where hook_conflict removes
    // the invocation-queue item before dispose can mark it. Emitting a
    // hook_disposed here would be rejected by the world's
    // hook-existence validation.
    // A force-claimed hook is already disposed — the takeover journaled
    // its hook_disposed — so there is nothing left to dispose either.
    if (!hookState.conflict && !hookState.forceClaimed) {
      // Signal to the entrypoint to create a hook_disposed event. The
      // token is carried so the entrypoint can order same-token hook
      // operations sequentially (a dispose must release the token before
      // a later same-token hook's creation is validated).
      globalThis.__pushPending({
        type: "hook_dispose",
        correlationId: correlationId,
        token: token,
        hasCreatedEvent: false,
      });
    }
    // If there's a pending resolver, resolve it with undefined to break the iterator
    if (globalThis.__resolvers[correlationId]) {
      globalThis.__resolvers[correlationId].resolve(undefined);
      delete globalThis.__resolvers[correlationId];
    }
  }

  function getConflict() {
    var state = hookState;
    if (state.conflict) {
      return state.conflict.run
        ? Promise.resolve(state.conflict.run)
        : Promise.reject(state.conflict.error);
    }
    if (state.created) {
      return Promise.resolve(null);
    }
    // Creation not yet confirmed by the event log — park the awaiter and
    // flag the pending op so the entrypoint re-invokes the workflow right
    // after writing hook_created (nothing external resumes a getConflict
    // awaiter; confirmation only comes from replaying the new event).
    pendingOp.hasGetConflictAwaiter = true;
    return new Promise(function(resolve, reject) {
      state.getConflictResolvers.push({ resolve: resolve, reject: reject });
    });
  }

  var hook = {
    token: token,
    then: function(onFulfilled, onRejected) {
      if (!systemHook) {
        var lost = globalThis.__lockLeaseLost();
        if (lost) return Promise.reject(lost).then(onFulfilled, onRejected);
      }
      return createHookPromise().then(onFulfilled, onRejected);
    },
    getConflict: getConflict,
    dispose: disposeHook,
  };

  // Symbol.dispose for explicit resource management
  hook[Symbol.dispose] = disposeHook;

  // SDK-internal (the child-run completion dispatcher): stop waiting for the
  // next payload without disposing the hook, so one landing later is
  // buffered for the next then() instead. See workflow/hook.ts.
  hook[Symbol.for("WORKFLOW_HOOK_RELEASE_AWAITER")] = function() {
    delete globalThis.__resolvers[correlationId];
  };

  // AsyncIterable — yields payloads until disposed
  hook[Symbol.asyncIterator] = function() {
    return {
      next: function() {
        if (isDisposed) {
          return Promise.resolve({ done: true, value: undefined });
        }
        if (!systemHook) {
          var lost = globalThis.__lockLeaseLost();
          if (lost) return Promise.reject(lost);
        }
        return createHookPromise().then(function(value) {
          // If disposed while waiting, signal done
          if (isDisposed) return { done: true, value: undefined };
          return { done: false, value: value };
        });
      },
      return: function() {
        disposeHook();
        return Promise.resolve({ done: true, value: undefined });
      },
    };
  };

  return hook;
};

// setAttributes — attaches plaintext metadata to the current run.
// Per-change validation happens in library code (normalizeAttributeChanges) before
// this dispatcher is invoked, so "changes" is already normalized. The
// returned promise resolves when the matching attr_set event is
// observed during event processing — mirroring the node:vm engine's
// createSetAttributes (attribute-dispatcher.ts).
// Baseline hydrate placeholder; module-scope calls draw a ULID and disable snapshots.
globalThis.__validateAttributeWrite = function() {};
globalThis[Symbol.for("WORKFLOW_SET_ATTRIBUTES")] = function(changes, options) {
  var correlationId = "attr_" + globalThis.__generateUlid();
  var allowReservedAttributes = !!(options && options.allowReservedAttributes);
  var validationError = globalThis.__validateAttributeWrite(correlationId, changes, allowReservedAttributes);
  if (validationError !== undefined) {
    var error = new Error(validationError);
    error.name = "FatalError";
    error.fatal = true;
    return Promise.reject(error);
  }
  globalThis.__pushPending({
    type: "attribute",
    correlationId: correlationId,
    changes: changes,
    allowReservedAttributes: allowReservedAttributes,
    hasCreatedEvent: false,
  });
  return new Promise(function(resolve, reject) {
    globalThis.__registerResolver(correlationId, resolve, reject);
  });
};

// ---- AbortController / AbortSignal (hook-backed) ----
// Port of workflow/abort-controller.ts to the VM pending-op model:
// the controller registers a system hook; abort() flips the signal
// synchronously and marks the pending op so the host records the abort
// (hook_received event + stream packet). On replay, the recorded
// hook_received event calls _setAborted during event processing and the
// workflow's own abort() call becomes a no-op.
var __ABORT_STREAM_NAME = Symbol.for("WORKFLOW_ABORT_STREAM_NAME");
var __ABORT_HOOK_TOKEN = Symbol.for("WORKFLOW_ABORT_HOOK_TOKEN");
var __ABORT_HOOK_CID = Symbol.for("WORKFLOW_ABORT_HOOK_CID");

function __makeAbortError() {
  if (typeof DOMException !== "undefined") {
    return new DOMException("The operation was aborted.", "AbortError");
  }
  var e = new Error("The operation was aborted.");
  e.name = "AbortError";
  return e;
}

function WorkflowAbortSignal(streamName, hookToken) {
  this.aborted = false;
  this.reason = undefined;
  this[__ABORT_STREAM_NAME] = streamName;
  this[__ABORT_HOOK_TOKEN] = hookToken;
  this.__listeners = [];
  this.__onabort = null;
}
Object.defineProperty(WorkflowAbortSignal.prototype, "onabort", {
  get: function() { return this.__onabort; },
  set: function(handler) {
    this.__onabort = handler;
    if (handler && this.aborted) handler.call(this);
  },
});
WorkflowAbortSignal.prototype._setAborted = function(reason) {
  if (this.aborted) return;
  this.aborted = true;
  this.reason = reason;
  if (this.__onabort) this.__onabort.call(this);
  var listeners = this.__listeners;
  this.__listeners = [];
  for (var i = 0; i < listeners.length; i++) listeners[i]();
};
WorkflowAbortSignal.prototype.addEventListener = function(type, listener) {
  if (type !== "abort") return;
  if (this.aborted) {
    // Fire synchronously (not on a microtask) for deterministic replay —
    // matches the node:vm engine's WorkflowAbortSignal.
    listener();
    return;
  }
  this.__listeners.push(listener);
};
WorkflowAbortSignal.prototype.removeEventListener = function(type, listener) {
  if (type !== "abort") return;
  this.__listeners = this.__listeners.filter(function(l) { return l !== listener; });
};
WorkflowAbortSignal.prototype.throwIfAborted = function() {
  if (this.aborted) {
    throw this.reason !== undefined && this.reason !== null
      ? this.reason
      : __makeAbortError();
  }
};
// Expose for the host serde's revivers (they look the class up lazily,
// through a handle, at revive time).
globalThis.__WorkflowAbortSignal = WorkflowAbortSignal;

// Registry of live abort signals keyed by their hook correlationId. The
// host delivers hook_received events for these ids as _setAborted calls.
globalThis.__abortSignals = {};

globalThis.AbortController = function WorkflowAbortController() {
  var id = globalThis.__generateUlid();
  var streamName = "strm_" + id + "_system_abort";
  var hookToken = "abrt_" + id;
  this[__ABORT_STREAM_NAME] = streamName;
  this[__ABORT_HOOK_TOKEN] = hookToken;
  this.signal = new WorkflowAbortSignal(streamName, hookToken);
  var correlationId = globalThis.__mintHookCorrelationId();
  this[__ABORT_HOOK_CID] = correlationId;
  // Register an internal system hook. Its token is unique by construction.
  globalThis.__pushPending({
    type: "hook",
    correlationId: correlationId,
    token: hookToken,
    isWebhook: false,
    isSystem: true,
    isAbortSignal: true,
    hasCreatedEvent: false,
  });
  globalThis.__abortSignals[correlationId] = this.signal;
};
globalThis.AbortController.prototype.abort = function(reason) {
  if (this.signal.aborted) return; // already aborted (e.g. from replay)
  this.signal._setAborted(reason);
  // Mark the pending hook op so the host records the abort. The payload
  // stays a RAW value; the host serializes it through a handle with full
  // type fidelity (Errors, DOMException, custom values).
  var item = globalThis.__findPending(this[__ABORT_HOOK_CID], "hook");
  if (item) {
    item.abortRequested = true;
    item.abortPayload = {
      aborted: true,
      reason: reason,
    };
  }
};

var __abortSignalStatics = {
  abort: function(reason) {
    var s = new WorkflowAbortSignal("", "");
    s._setAborted(reason !== undefined ? reason : __makeAbortError());
    return s;
  },
  any: function(signals) {
    var composite = new WorkflowAbortSignal("", "");
    var arr = Array.from(signals);
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].aborted) {
        composite._setAborted(arr[i].reason);
        return composite;
      }
    }
    var listeners = [];
    var cleanup = function() {
      for (var j = 0; j < listeners.length; j++) {
        if (listeners[j].signal.removeEventListener) {
          listeners[j].signal.removeEventListener("abort", listeners[j].listener);
        }
      }
      listeners.length = 0;
    };
    arr.forEach(function(signal) {
      if (!signal.addEventListener) return;
      var listener = function() {
        if (!composite.aborted) {
          composite._setAborted(signal.reason);
          cleanup();
        }
      };
      listeners.push({ signal: signal, listener: listener });
      signal.addEventListener("abort", listener);
    });
    return composite;
  },
  timeout: function() {
    throw new Error(
      "AbortSignal.timeout() is not supported in workflow functions. " +
        "Use sleep() with an AbortController instead. " +
        "See: /docs/errors/abort-signal-timeout-in-workflow"
    );
  },
};
// Like the native AbortSignal (and the node:vm engine's), the global is a
// function that throws when called or constructed, whose prototype is the
// prototype of every signal the VM hands out, so \`instanceof AbortSignal\`
// works for workflow signals and is false for any other value.
globalThis.AbortSignal = function AbortSignal() {
  throw new TypeError("Illegal constructor");
};
Object.defineProperty(globalThis.AbortSignal, "prototype", {
  value: WorkflowAbortSignal.prototype,
  writable: false,
  enumerable: false,
  configurable: false,
});
globalThis.AbortSignal.abort = __abortSignalStatics.abort;
globalThis.AbortSignal.any = __abortSignalStatics.any;
globalThis.AbortSignal.timeout = __abortSignalStatics.timeout;

// WORKFLOW_GET_STREAM_ID — generates a stream ID for a workflow run.
// Replicates getWorkflowRunStreamId() from util.ts inside the QuickJS VM.
// Uses the built-in btoa() for base64url encoding.
globalThis[Symbol.for("WORKFLOW_GET_STREAM_ID")] = function(namespace) {
  var runId = globalThis[Symbol.for("WORKFLOW_CONTEXT")]
    ? globalThis[Symbol.for("WORKFLOW_CONTEXT")].workflowRunId
    : "";
  var streamId = runId.replace("wrun_", "strm_") + "_user";
  if (!namespace) return streamId;
  // base64url: btoa then replace + with -, / with _, strip =
  var b64 = btoa(namespace).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
  return streamId + "_" + b64;
};
`, r = `
globalThis.__replayHelpers = (function() {
  // Captured at install (before any workflow code on a fresh VM), so a
  // workflow that patches JSON.parse cannot change how replay reads values.
  var parse = JSON.parse;
  
  function hasResolver(p) {
    var key = p.type === "lock_release" ? "lock_release:" + p.correlationId : p.correlationId;
    return !!globalThis.__resolvers[key];
  }
  function projectPending(terminal) {
    var ops = terminal ? drainOperations() : globalThis.__pendingList().filter(function(p){
      return hasResolver(p) || !p.hasCreatedEvent || p.abortRequested;
    });
    var rawFields = [];
    // Ops whose cached bytes are dead weight: released ops (already gone
    // from __pending; their ids come from __releasedCids, drained here),
    // and ops still in __pending that are never collected again by either
    // the suspension or the drain filter: created hooks that are not
    // currently awaited and have no abort in flight. Surface their cids
    // so the host can evict them (see the byte-cache eviction below).
    // (Map#forEach visits values.)
    var settled = globalThis.__releasedCids;
    globalThis.__releasedCids = [];
    globalThis.__pending.forEach(function(p){
      if (p.hasCreatedEvent && !hasResolver(p) && !p.abortRequested) {
        settled.push(p.correlationId);
      }
    });
    var projected = ops.map(function(p){
      var q = {};
      for (var k in p) {
        if (k === 'input' || k === 'metadata' || k === 'abortPayload') continue;
        q[k] = p[k];
      }
      var raw = {};
      ['input', 'metadata', 'abortPayload'].forEach(function(f){
        if (p[f] !== undefined) {
          raw[f] = rawFields.length;
          rawFields.push(p[f]);
        }
      });
      q.__rawIndices = raw;
      return q;
    });
    return { rawFields: rawFields, metadata: { settled: settled, ops: projected } };
  }
  function drainOperations(){
    var pending = globalThis.__pendingList();
    var lastHookCreation = new Map();
    var retainedHooks = new Set();
    pending.forEach(function(p, index){
      if (p.type === "hook" && p.tokenRetentionUntil !== undefined) {
        retainedHooks.add(p.correlationId);
      }
      if (p.type === "hook" && p.isSystem && !p.abortRequested && !p.disposed) {
        p.disposed = true;
      }
      if (p.type === "hook" && !p.hasCreatedEvent && !p.disposed) {
        lastHookCreation.set(p.token, index);
      }
    });
    return pending.filter(function(p, index){
      if (p.type === "hook_dispose") {
        var last = lastHookCreation.get(p.token);
        return !p.hasCreatedEvent && (retainedHooks.has(p.correlationId) ||
          (last !== undefined && index < last));
      }
      if (p.abortRequested) return true;
      if (p.hasCreatedEvent) return false;
      // A finished run has nobody to wait for a slot, so the drain reserves
      // none (as the node:vm engine's terminal drain does).
      if (p.type === "rate") return false;
      // Likewise no lock slot: the World reclaims a finished run's lock
      // calls, so the drain asks for none and gives none back.
      if (p.type === "lock" || p.type === "lock_release") return false;
      // Skip system hooks that were disposed before ever being created.
      if (p.type === "hook" && p.disposed) return false;
      return true;
    });
  }
  var reTerminal = /^(step|wait|rate|lock|attr|hook)_([0-9A-HJKMNP-TV-Z]{26})$/;
  function reflected(cid, lastUlid) {
    var m = reTerminal.exec(cid);
    if (!m) return false;
    var drawn = lastUlid !== null && m[2] <= lastUlid;
    if (m[1] === "lock") {
      // A lock call's terminal is its lock_released (or lock_failed): a call
      // holding a slot is not closed, though its own resolver is gone.
      if (globalThis.__locksHeld && globalThis.__locksHeld[cid]) return false;
      if (drawn) {
        return !globalThis.__resolvers[cid] &&
          !globalThis.__resolvers["lock_release:" + cid];
      }
      var buffered = globalThis.__terminalBuffer[cid];
      return !!buffered && !buffered.held;
    }
    if (m[1] !== "hook") {
      return drawn ? !globalThis.__resolvers[cid] : !!globalThis.__terminalBuffer[cid];
    }
    if (!drawn || (globalThis.__abortSignals && globalThis.__abortSignals[cid])) return false;
    var startHook = globalThis.__startHook;
    if (startHook && cid === startHook.hookId && !startHook.bound) return false;
    var state = globalThis.__hooks && globalThis.__hooks[cid];
    return !state || !!state.forceClaimed;
  }
  return {
    projectPending: projectPending,
    state: function() {
      if (globalThis.__workflowDone === true) return 1;
      if (globalThis.__workflowError !== undefined) return 2;
      if (Object.keys(globalThis.__resolvers).length > 0 ||
          globalThis.__pendingList().some(function(p){ return !p.hasCreatedEvent; })) return 3;
      return 0;
    },
    errorInfo: function(e) {
      return {message: e.message, stack: e.stack, name: e.name};
    },
    openHooks: function() {
      var list = globalThis.__pendingList();
      var disposed = {};
      list.forEach(function(p){
        if (p.type === "hook_dispose") disposed[p.correlationId] = true;
      });
      return list.filter(function(p){ return p.type === "hook"; }).map(function(p){
        return {
          correlationId: p.correlationId,
          token: String(p.token),
          isSystem: p.isSystem === true,
          disposed: disposed[p.correlationId] === true,
          observed: !!globalThis.__resolvers[p.correlationId]
        };
      });
    },
    isSettled: function() {
      return globalThis.__workflowDone === true || globalThis.__workflowError !== undefined;
    },
    hasResolver: function(cid) {
      return !!globalThis.__resolvers[cid];
    },
    // A step's creation, attempts and outcome all claim one resolver.
    // Only a live resolver can take this path: otherwise marking the op
    // created could release it before an early event is checked.
    claimLiveStep: function(cid, stepName) {
      var op = globalThis.__findPending(cid, "step");
      if (!op || !globalThis.__resolvers[cid]) return false;
      if (stepName !== undefined && op.stepId !== stepName) return false;
      op.hasCreatedEvent = true;
      return true;
    },
    // Check while the op still exists: a terminal can release it as soon
    // as it resolves. A missing op can still be drawn later in this batch.
    claim: function(cid, family, identity, creation) {
      var op = globalThis.__findPending(cid);
      if (!op && family === "hook" && globalThis.__startHook && globalThis.__startHook.hookId === cid) {
        op = { type: "hook", token: globalThis.__startHook.token };
      }
      if (!op) return false;
      if (op.type !== family) return "operation is a " + op.type;
      if (identity !== undefined) {
        if (family === "step" && op.stepId !== identity) return "stepName mismatch";
        if (family === "hook" && op.token !== identity) return "hook token mismatch";
        if (family === "wait") {
          // The recorded wait wins over a duration recomputed on replay.
          if (creation) op.resumeAt = identity;
          else if (op.resumeAt !== identity) return "resumeAt mismatch";
        }
      }
      return true;
    },
    markCreated: function(cid, opType) {
      return globalThis.__markCreated(cid, opType);
    },
    resolveAndMark: function(cid, value) {
      var r = globalThis.__resolvers[cid];
      if (r) {
        delete globalThis.__resolvers[cid];
        r.resolve(value);
      }
      return globalThis.__markCreated(cid);
    },
    resolveJsonAndMark: function(cid, jsonStr) {
      var r = globalThis.__resolvers[cid];
      if (r) {
        delete globalThis.__resolvers[cid];
        r.resolve(parse(jsonStr));
      }
      return globalThis.__markCreated(cid);
    },
    rejectAndMark: function(cid, err) {
      var r = globalThis.__resolvers[cid];
      if (r) {
        delete globalThis.__resolvers[cid];
        r.reject(err);
      }
      return globalThis.__markCreated(cid);
    },
    rejectLegacyErrorAndMark: function(cid, msg, stack) {
      var e = new Error(msg);
      e.name = "FatalError";
      e.fatal = true;
      if (stack) e.stack = stack;
      var r = globalThis.__resolvers[cid];
      if (r) {
        delete globalThis.__resolvers[cid];
        r.reject(e);
      }
      return globalThis.__markCreated(cid);
    },
    bufferValueAndMark: function(cid, kind, value) {
      globalThis.__terminalBuffer[cid] = { kind: kind, value: value, at: globalThis.__deliveryTime?.() };
      return globalThis.__markCreated(cid);
    },
    bufferJsonAndMark: function(cid, jsonStr) {
      globalThis.__terminalBuffer[cid] = { kind: "resolve_value", value: parse(jsonStr), at: globalThis.__deliveryTime?.() };
      return globalThis.__markCreated(cid);
    },
    bufferLegacyErrorAndMark: function(cid, msg, stack) {
      globalThis.__terminalBuffer[cid] = { kind: "reject_error", message: msg, stack: stack, at: globalThis.__deliveryTime?.() };
      return globalThis.__markCreated(cid);
    },
    resolveUndefinedOrBuffer: function(cid, shouldBuffer, timed) {
      var r = globalThis.__resolvers[cid];
      if (r) {
        delete globalThis.__resolvers[cid];
        r.resolve();
        return 1 | (globalThis.__markCreated(cid) ? 2 : 0);
      }
      if (shouldBuffer) {
        globalThis.__terminalBuffer[cid] = { kind: "resolve_undefined", at: timed ? globalThis.__deliveryTime?.() : undefined };
      }
      return globalThis.__markCreated(cid) ? 2 : 0;
    },
    // 1 = abort delivery, 2 = has resolver, 3 = no resolver (buffer).
    // A skipped event returns 4 (already processed) or 5 (duplicate resume
    // attempt), plus 8 when its op was marked created: until then a re-scan
    // must still reach it.
    hookCheckState: function(cid, eventId, resumeId) {
      var buf = globalThis.__hookPayloadBuffer;
      if (eventId && buf.__processedEventIds && buf.__processedEventIds[eventId]) {
        return 4 | (globalThis.__markCreated(cid) ? 8 : 0);
      }
      if (resumeId !== undefined) {
        var seen = (globalThis.__hookSeenResumeIds = globalThis.__hookSeenResumeIds || {});
        if (seen[resumeId] === true) {
          if (eventId) {
            (buf.__processedEventIds = buf.__processedEventIds || {})[eventId] = true;
          }
          return 5 | (globalThis.__markCreated(cid) ? 8 : 0);
        }
        seen[resumeId] = true;
      }
      if (globalThis.__abortSignals && globalThis.__abortSignals[cid]) {
        return 1;
      }
      return globalThis.__resolvers[cid] ? 2 : 3;
    },
    deliverAbort: function(cid, eventId, hasPayload, payload) {
      globalThis.__abortSignals[cid]._setAborted(
        hasPayload && payload && typeof payload === "object" ? payload.reason : undefined
      );
      var p = globalThis.__findPending(cid, "hook");
      if (p) p.abortRequested = false;
      if (eventId) {
        var buf = globalThis.__hookPayloadBuffer;
        (buf.__processedEventIds = buf.__processedEventIds || {})[eventId] = true;
      }
      return globalThis.__markCreated(cid);
    },
    deliverHook: function(cid, eventId, hasResolver, mode, payload, errName, errMsg) {
      var val;
      var err;
      if (mode === 0) {
        val = payload;
      } else if (mode === 1) {
        val = parse(payload);
      } else if (mode === 3) {
        err = new Error(errMsg);
        err.name = errName;
      }
      var buf = globalThis.__hookPayloadBuffer;
      if (hasResolver) {
        var r = globalThis.__resolvers[cid];
        if (r) {
          delete globalThis.__resolvers[cid];
          if (mode === 3) r.reject(err); else r.resolve(val);
        }
        if (eventId) {
          (buf.__processedEventIds = buf.__processedEventIds || {})[eventId] = true;
        }
      } else {
        var value = mode === 3 ? new globalThis.__HydrationFailure(err) : val;
        (buf[cid] = buf[cid] || []).push(globalThis.__deliveryTime
          ? { at: globalThis.__deliveryTime(), value: value } : value);
        if (eventId) {
          (buf.__processedEventIds = buf.__processedEventIds || {})[eventId] = true;
        }
      }
      return globalThis.__markCreated(cid);
    },
    deliverRate: function(cid, type, key, acquireAtIso, createdSlot, shouldBuffer) {
      var op = globalThis.__findPending(cid, "rate");
      if (op && key !== undefined && op.key !== key) {
        globalThis.__rateDivergence(
          type + " for " + cid + " is for rate limit key " + JSON.stringify(key) +
          ", but the current call is for " + JSON.stringify(op.key)
        );
        return 1 | (globalThis.__markCreated(cid, "rate") ? 2 : 0);
      }
      if (type === "rate_created") {
        if (op && acquireAtIso !== undefined) {
          op.resumeAt = acquireAtIso;
          op.createdSlot = createdSlot;
        }
        return globalThis.__markCreated(cid, "rate") ? 2 : 0;
      }
      var settle;
      if (type === "rate_acquired") {
        settle = { kind: "resolve_undefined" };
      } else {
        var ErrCls = globalThis[Symbol.for('@workflow/errors//RateLimitMaxWaitError')];
        var callKey = key !== undefined ? key : (op ? op.key : "");
        var err;
        if (typeof ErrCls === 'function') {
          err = new ErrCls(callKey, acquireAtIso !== undefined ? new Date(acquireAtIso) : undefined);
        } else {
          err = new Error('Rate limit ' + JSON.stringify(callKey) + " has no slot within the call's maxWait");
          err.name = 'RateLimitMaxWaitError';
          err.key = callKey;
          if (acquireAtIso !== undefined) err.wouldAcquireAt = new Date(acquireAtIso);
        }
        settle = { kind: "reject_value", value: err };
      }
      var resolver = globalThis.__resolvers[cid];
      if (resolver) {
        delete globalThis.__resolvers[cid];
        if (settle.kind === "resolve_undefined") resolver.resolve(); else resolver.reject(settle.value);
        return 1 | (globalThis.__markCreated(cid, "rate") ? 2 : 0);
      }
      if (shouldBuffer) {
        settle.at = globalThis.__deliveryTime?.();
        globalThis.__terminalBuffer[cid] = settle;
      }
      return globalThis.__markCreated(cid, "rate") ? 2 : 0;
    },
    // experimental_lock(): settles a lock call on its lock_created,
    // lock_acquired or lock_failed. dataJson is the event's fields as JSON.
    // 1 = settled or diverged (drain), plus 2 when its op was marked created.
    deliverLock: function(cid, type, dataJson, shouldBuffer) {
      var d = parse(dataJson);
      var key = d.key;
      var op = globalThis.__findPending(cid, "lock");
      if (op && key !== null && op.key !== key) {
        globalThis.__rateDivergence(type + " for " + cid + " is for lock key " + JSON.stringify(key) + ", but the current call is for " + JSON.stringify(op.key));
        return 1 | (globalThis.__markCreated(cid, "lock") ? 2 : 0);
      }
      if (type === "lock_created") {
        if (op) {
          if (d.retryAt !== null) op.retryAt = d.retryAt;
          op.createdSlot = d.createdSlot;
        }
        return globalThis.__markCreated(cid, "lock") ? 2 : 0;
      }
      var callKey = key !== null ? key : (op ? op.key : "");
      var settle;
      if (type === "lock_acquired") {
        if (d.fencingToken === null || d.leaseExpiresAt === null) {
          globalThis.__rateDivergence("lock_acquired for " + cid + " carries no fencing token or lease");
          return 1 | (globalThis.__markCreated(cid, "lock") ? 2 : 0);
        }
        settle = { kind: "resolve_value", value: { fencingToken: d.fencingToken, leaseExpiresAt: d.leaseExpiresAt, acquiredSlot: d.acquiredSlot }, held: true };
      } else {
        var reason = d.reason;
        var err;
        if (reason === "waitlist_full") {
          var FullCls = globalThis[Symbol.for('@workflow/errors//LockWaitlistFullError')];
          if (typeof FullCls === 'function') {
            err = new FullCls(callKey);
          } else {
            err = new Error('Lock ' + JSON.stringify(callKey) + ' has too many calls waiting for it already');
            err.name = 'LockWaitlistFullError';
            err.key = callKey;
          }
        } else if (reason === "concurrency_too_high") {
          // The concurrency the call asked for, and the World's maximum.
          var asked = op ? op.concurrency : d.concurrency;
          var most = d.maxConcurrency;
          var HighCls = globalThis[Symbol.for('@workflow/errors//LockConcurrencyTooHighError')];
          if (typeof HighCls === 'function') {
            err = most === null ? new HighCls(callKey, asked) : new HighCls(callKey, asked, most);
          } else {
            err = new Error(most === null
              ? 'Lock ' + JSON.stringify(callKey) + ' asked for concurrency ' + asked + ', which is more than this World accepts'
              : 'Lock ' + JSON.stringify(callKey) + ' asked for concurrency ' + asked + ', but this World accepts at most ' + most);
            err.name = 'LockConcurrencyTooHighError';
            err.key = callKey;
            err.concurrency = asked;
            if (most !== null) err.maxConcurrency = most;
          }
        } else {
          // Every other reason the call ended before it held a slot
          // (expired, reclaimed, released, withdrawn, or one this SDK does
          // not know): the World's own, carried on a LockFailedError (see
          // lockFailedError on the host).
          var FailedCls = globalThis[Symbol.for('@workflow/errors//LockFailedError')];
          if (typeof FailedCls === 'function') {
            err = new FailedCls(callKey, reason);
          } else {
            err = new Error('Lock ' + JSON.stringify(callKey) + ' failed before it was held (' + reason + ')');
            err.name = 'LockFailedError';
            err.key = callKey;
            err.reason = reason;
          }
        }
        settle = { kind: "reject_value", value: err };
      }
      var resolver = globalThis.__resolvers[cid];
      if (resolver) {
        delete globalThis.__resolvers[cid];
        if (settle.held) globalThis.__locksHeld[cid] = true;
        if (settle.kind === "resolve_value") resolver.resolve(settle.value); else resolver.reject(settle.value);
        return 1 | (globalThis.__markCreated(cid, "lock") ? 2 : 0);
      }
      if (shouldBuffer) {
        // No resolver yet, so buffer (see step_completed on the host).
        if (settle.held) globalThis.__locksHeld[cid] = true;
        settle.at = globalThis.__deliveryTime?.();
        globalThis.__terminalBuffer[cid] = settle;
      }
      return globalThis.__markCreated(cid, "lock") ? 2 : 0;
    },
    // The release of a held slot, on its own resolver ("lock_release:<id>").
    // 1 = settled or diverged (drain), plus 2 when its op was marked created.
    deliverLockReleased: function(cid, token, released, leaseExpired) {
      var rkey = "lock_release:" + cid;
      var op = globalThis.__findPending(cid, "lock_release");
      var bits = 0;
      if (op && op.fencingToken !== token) {
        globalThis.__rateDivergence("lock_released for " + cid + " gives back token " + token + ", but the call holds " + op.fencingToken);
        bits = 1;
      } else if (globalThis.__resolvers[cid]) {
        globalThis.__rateDivergence("Unexpected event type for lock call " + cid + ' "lock_released"');
        bits = 1;
      } else {
        var resolver = globalThis.__resolvers[rkey];
        if (resolver) {
          delete globalThis.__resolvers[rkey];
          delete globalThis.__locksHeld[cid];
          resolver.resolve({ released: released, leaseExpired: leaseExpired });
          bits = 1;
        }
      }
      return bits | (globalThis.__markCreated(cid, "lock_release") ? 2 : 0);
    },
    deliverHookConflict: function(cid, token, conflictingRunId, forceRefused) {
      var ErrCls = globalThis[Symbol.for('@workflow/errors//HookConflictError')];
      var err;
      var hookState = globalThis.__hooks && globalThis.__hooks[cid];
      var forced = !!(hookState && hookState.force) && !forceRefused;
      if (forced) {
        var FatalCls = globalThis[Symbol.for('@workflow/errors//FatalError')];
        var forcedMessage = 'createHook({ experimental_force: true }) for token "' + token + '" was answered with a hook_conflict: the configured World does not support force-claiming hook tokens' + (conflictingRunId ? ' (run "' + conflictingRunId + '" holds it)' : '') + '.';
        if (typeof FatalCls === 'function') {
          err = new FatalCls(forcedMessage);
        } else {
          err = new Error(forcedMessage);
          err.name = 'FatalError';
          err.fatal = true;
        }
      } else if (typeof ErrCls === 'function') {
        err = new ErrCls(token, conflictingRunId || undefined);
      } else {
        err = new Error('Hook token "' + token + '" is already in use by another workflow');
        err.name = 'HookConflictError';
        err.token = token;
        if (conflictingRunId) err.conflictingRunId = conflictingRunId;
      }
      var run = null;
      if (conflictingRunId && !forced) {
        var reg = globalThis[Symbol.for('workflow-class-registry')];
        var RunCls = reg && reg.get('class//workflow//Run');
        var des = RunCls && RunCls[Symbol.for('workflow-deserialize')];
        if (typeof des === 'function') {
          run = des.call(RunCls, { runId: conflictingRunId });
        }
      }
      var settled = false;
      var state = globalThis.__hooks && globalThis.__hooks[cid];
      if (state && !state.conflict) {
        state.conflict = { error: err, run: run };
        var gc = state.getConflictResolvers;
        state.getConflictResolvers = [];
        for (var i = 0; i < gc.length; i++) {
          if (run) { gc[i].resolve(run); } else { gc[i].reject(err); }
          settled = true;
        }
      }
      if (globalThis.__resolvers[cid]) {
        globalThis.__resolvers[cid].reject(err);
        delete globalThis.__resolvers[cid];
        settled = true;
      }
      globalThis.__markCreated(cid);
      return settled;
    },
    deliverHookCreated: function(cid, hasRetention, retentionMs) {
      var hook = globalThis.__findPending(cid, "hook");
      if (hook) hook.tokenRetentionUntil = hasRetention ? retentionMs : undefined;
      var state = globalThis.__hooks && globalThis.__hooks[cid];
      var settled = false;
      if (state) {
        state.created = true;
        var gc = state.getConflictResolvers;
        state.getConflictResolvers = [];
        for (var i = 0; i < gc.length; i++) gc[i].resolve(null);
        settled = gc.length > 0;
      }
      var marked = globalThis.__markCreated(cid);
      return (settled ? 1 : 0) | (state && marked ? 2 : 0);
    },
    deliverHookForceClaimed: function(cid, fallbackToken, claimedByRunId, claimedByHookId) {
      var state = globalThis.__hooks && globalThis.__hooks[cid];
      var token = state ? state.token : fallbackToken;
      var ErrCls = globalThis[Symbol.for('@workflow/errors//HookForceClaimedError')];
      var err;
      if (typeof ErrCls === 'function') {
        err = new ErrCls(token, claimedByRunId, claimedByHookId || undefined);
      } else {
        err = new Error('Hook token "' + token + '" was force-claimed by another workflow (run "' + claimedByRunId + '")');
        err.name = 'HookForceClaimedError';
        err.token = token;
        err.claimedByRunId = claimedByRunId;
        if (claimedByHookId) err.claimedByHookId = claimedByHookId;
      }
      var settled = false;
      if (state) {
        state.forceClaimed = err;
        var gc = state.getConflictResolvers;
        state.getConflictResolvers = [];
        for (var i = 0; i < gc.length; i++) { gc[i].resolve(null); settled = true; }
      } else if (
        globalThis.__startHook &&
        globalThis.__startHook.hookId === cid &&
        !globalThis.__startHook.bound
      ) {
        globalThis.__startHookForceClaimed = err;
      }
      if (globalThis.__resolvers[cid]) {
        globalThis.__resolvers[cid].reject(err);
        delete globalThis.__resolvers[cid];
        settled = true;
      }
      globalThis.__markCreated(cid);
      globalThis.__markCreated(cid, "hook_dispose");
      return settled;
    },
    deliverHookDisposedOwn: function(cid) {
      if (globalThis.__markCreated(cid, "hook_dispose")) {
        globalThis.__releaseDisposedHook(cid);
        return true;
      }
      return false;
    },
    beginTerminalInert: function(cidsJson, lastUlid) {
      var cids = parse(cidsJson);
      var record = globalThis.__unreflectedTerminals;
      if (record) for (var k in record) if (reflected(k, lastUlid)) delete record[k];
      var out = [];
      for (var i = 0; i < cids.length; i++) {
        if ((record && record[cids[i]]) || reflected(cids[i], lastUlid)) out.push(cids[i]);
      }
      return out;
    },
    endTerminalInert: function(cidsJson, lastUlid) {
      var cids = parse(cidsJson);
      for (var i = 0; i < cids.length; i++) {
        if (reflected(cids[i], lastUlid)) continue;
        (globalThis.__unreflectedTerminals = globalThis.__unreflectedTerminals || {})[cids[i]] = true;
      }
    }
  };
})();
`, ln = cr(r), un = `${r}
globalThis.__replayHelpers.sourceHash = "${ln}";`, dn = new TextDecoder(), er = 268435456, tr = globalThis.WebAssembly, nr = e$1(`@workflow/core//quickjsCompiledAssets@3.10.0`, 1, () => ({ promise: void 0 }));
async function rr(e) {
	if (!e) return a();
	try {
		return await a(e);
	} catch (e) {
		try {
			let t = await a();
			return hm.warn(`QuickJS route assets unavailable; using verified files from installed quickjs-wasi`, { routeError: e }), t;
		} catch (t) {
			throw AggregateError([e, t], `Could not load QuickJS from the flow route (${String(e)}) or installed quickjs-wasi (${String(t)})`);
		}
	}
}
function ir(e) {
	if (!nr.promise) {
		let t = un$1();
		if (t) return nr.promise = Promise.resolve({
			wasm: t.quickjs,
			extensions: n.map((e) => {
				let n = t.extensions[e.name];
				if (!n) throw Error(`setPrecompiledQuickJSModules() is missing the "${e.name}" QuickJS extension`);
				return {
					...e,
					wasm: n
				};
			})
		}), nr.promise;
		nr.promise = (async () => {
			let t = await rr(e), [n$1, ...r] = await Promise.all([tr.compile(t[`quickjs.wasm`]), ...n.map((e) => tr.compile(t[`${e.name}.so`]))]);
			return {
				wasm: n$1,
				extensions: n.map((e, t) => ({
					...e,
					wasm: r[t]
				}))
			};
		})().catch((e) => {
			throw nr.promise = void 0, new cn(e);
		});
	}
	return nr.promise;
}
function ar(e) {
	return (t) => ({ clock_time_get(n, r, i) {
		let a = BigInt(Math.round(e())) * 1000000n;
		return new DataView(t.buffer).setBigUint64(i, a, !0), 0;
	} });
}
async function or(e, t) {
	let n = await ir(), r = await le.create({
		wasm: n.wasm,
		memoryLimit: er,
		interruptHandler: io(t),
		extensions: n.extensions,
		wasi: ar(e)
	});
	return r.evalCode(sn, `bootstrap.js`).dispose(), r.evalCode(un, `replay-helpers.js`).dispose(), r;
}
const X = e$1(`@workflow/core//quickjsBaselines@3.10.0`, 4, () => ({
	byKey: /* @__PURE__ */ new Map(),
	prebuilt: /* @__PURE__ */ new Map()
}));
function cr(e) {
	return createHash(`sha256`).update(e).digest(`hex`);
}
function lr() {
	return cr([
		"3.10.0",
		"5.13.2",
		sn,
		un
	].join(`
`)).slice(0, 32);
}
function dr(e, t) {
	if (e && e.v === 2 && !X.prebuilt.has(e.codeDigest)) {
		if (X.prebuilt.size >= 4) {
			let e = X.prebuilt.keys().next().value;
			e !== void 0 && X.prebuilt.delete(e);
		}
		X.prebuilt.set(e.codeDigest, {
			header: e,
			loadAsset: t
		});
	}
}
function ei(e) {
	return le.deserializeSnapshot(Buffer.from(e.buffer, e.byteOffset, e.byteLength));
}
function ti() {
	return globalThis.process?.getBuiltinModule?.(`node:zlib`);
}
async function ni(e) {
	let { header: t, loadAsset: n } = e;
	if (t.engineId !== lr()) {
		hm.debug(`QuickJS prebuilt baseline was built by a different engine; hydrating instead`, { prebuiltEngineId: t.engineId });
		return;
	}
	if (t.ineligible !== void 0) return {
		state: `ineligible`,
		reason: t.ineligible
	};
	if (!n || t.digest === void 0 || t.serdeRootPtr === void 0) return;
	let r = ti();
	if (typeof r?.zstdDecompressSync != `function`) return;
	let i = Date.now(), a = await n("quickjs-baseline.bin");
	if (cr(a) !== t.assetDigest) {
		hm.warn(`QuickJS prebuilt baseline is corrupt (digest mismatch); hydrating instead`);
		return;
	}
	let o = r.zstdDecompressSync(a, { maxOutputLength: er * 2 });
	return hm.debug(`QuickJS prebuilt baseline loaded`, {
		loadMs: Date.now() - i,
		storedBytes: a.byteLength,
		heapBytes: o.byteLength
	}), {
		state: `ready`,
		bytes: o,
		snapshot: ei(o),
		serdeRootPtr: t.serdeRootPtr,
		digest: t.digest
	};
}
async function ii(e, t, n) {
	let r = await si(e, t, n);
	if (r.state === `ready`) return r.digest ??= cr(r.bytes), {
		bytes: r.bytes,
		digest: r.digest
	};
}
function ai(e, t) {
	if (t instanceof G) try {
		let n = e.dump(t.handle);
		return n && typeof n == `object` ? {
			name: typeof n.name == `string` ? n.name : void 0,
			message: String(n.message ?? t.message),
			stack: typeof n.stack == `string` ? n.stack : void 0
		} : { message: String(n ?? t.message) };
	} finally {
		t.handle.dispose();
	}
	return t instanceof Error ? {
		name: t.name,
		message: t.message,
		stack: t.stack
	} : { message: String(t) };
}
async function oi(e, t, n) {
	let r = Date.now(), i = 0, a = 0, o = { start: Date.now() }, s = await ir(n), c = await le.create({
		wasm: s.wasm,
		memoryLimit: er,
		interruptHandler: io(o),
		extensions: s.extensions,
		timezoneOffset: () => (a++, 0),
		wasi: ((e) => ({
			clock_time_get(t, n, r) {
				return i++, new DataView(e.buffer).setBigUint64(r, 0n, !0), 0;
			},
			random_get(t, n) {
				return new Uint8Array(e.buffer, t, n).fill(90), 0;
			}
		}))
	});
	try {
		c.evalCode(sn, `bootstrap.js`).dispose(), c.evalCode(un, `replay-helpers.js`).dispose();
		let n = 0;
		{
			let e = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let t = J(e, c.newFunction(`random`, () => (n++, c.newNumber(Math.random()))), !1);
				J(e, c.global.getProp(`Math`), !1).setProp(`random`, t);
				let r = J(e, c.newFunction(`__generateNanoid`, () => (n++, c.newString(`baseline-placeholder`))), !1);
				c.setProp(c.global, `__generateNanoid`, r);
				let i = J(e, c.newFunction(`__generateUlid`, () => (n++, c.newString(`00000000000000000000000000`))), !1);
				c.setProp(c.global, `__generateUlid`, i);
			} catch (t) {
				e.error = t, e.hasError = !0;
			} finally {
				Y(e);
			}
		}
		let o = tn(c);
		a = i = 0;
		try {
			c.evalCode(e, "workflow-bundle.js").dispose();
		} catch (e) {
			let t = ai(c, e);
			return {
				state: `ineligible`,
				reason: `module scope threw during hydrate: ${t.message}`,
				error: t
			};
		}
		if (n > 0 || i > 0 || a > 0) return hm.info(`QuickJS baseline snapshot disabled for this bundle: module scope consumed nondeterministic inputs; every invocation will evaluate the bundle fresh`, {
			workflowId: t,
			draws: n,
			clockReads: i,
			timezoneReads: a
		}), {
			state: `ineligible`,
			reason: `module scope consumed ${n} PRNG draw(s), ${i} clock read(s) and ${a} timezone lookup(s)`
		};
		let s = rn(c, o), l = c.snapshotBytes();
		return hm.debug(`QuickJS baseline snapshot prepared`, {
			workflowId: t,
			hydrateMs: Date.now() - r
		}), {
			state: `ready`,
			bytes: l,
			snapshot: ei(l),
			serdeRootPtr: s
		};
	} finally {
		c.dispose();
	}
}
function si(e, t, n) {
	let r = X.byKey.get(e);
	if (!r) {
		if (X.byKey.size >= 4) {
			let e = X.byKey.keys().next().value;
			e !== void 0 && X.byKey.delete(e);
		}
		r = (async () => {
			if (X.prebuilt.size > 0) {
				let n = X.prebuilt.get(cr(e));
				if (n) try {
					let e = await ni(n);
					if (e) return e;
				} catch (e) {
					hm.warn(`QuickJS prebuilt baseline could not be loaded; hydrating instead`, {
						workflowId: t,
						error: e
					});
				}
			}
			return oi(e, t, n);
		})().then((e) => (hm.info(`QuickJS baseline source`, { source: e.state === `ineligible` ? `ineligible` : e.digest ? `prebuilt` : `hydrated` }), e)), X.byKey.set(e, r), r.catch(() => X.byKey.delete(e));
	}
	return r;
}
async function ci(e, t, n) {
	let r = await ir(), i = ei(e);
	return le.restore(i, {
		wasm: r.wasm,
		memoryLimit: er,
		interruptHandler: io(n),
		extensions: r.extensions,
		wasi: ar(t)
	});
}
async function li(e) {
	let { workflowCode: t, workflowId: n, workflowRun: r, events: i } = e, a = r.startedAt ? +r.startedAt : Date.now(), s = [
		r.runId,
		r.workflowName,
		r.deploymentId
	].join(`:`), u = (0, nt.default)(s), d = e.existingSnapshot?.metadata.rngDraws ?? 0;
	for (let e = 0; e < d; e++) u();
	let h = d, g = () => (h++, u()), _ = ie$1(g), v = dn$1(r.runId) ?? (+r.createdAt || a), C = r.executionContext?.quickjsClock === `delivery`, w = v, E = (e, t) => {
		t === `read` && (w = e, C) || Number.isFinite(e) && (v = Math.max(v, e));
	}, T = 0, D = () => (T++, v), ee = { start: Date.now() }, te = e.startHook === void 0 ? _2({
		events: i,
		workflowRun: r,
		runInput: e.runInput
	}) : e.startHook ?? void 0, ne$1 = dn$1(r.runId) ?? (+r.createdAt || a), O$3 = ne(() => g()), k = e.existingSnapshot?.metadata.lastUlid, re = k === void 0 ? () => k = O$3(ne$1) : () => k = function(e) {
		let t = `0123456789ABCDEFGHJKMNPQRSTVWXYZ`, n = e.slice(0, 10), r = e.slice(10).split(``);
		for (let i = r.length - 1; i >= 0; i--) {
			let a = t.indexOf(r[i]);
			if (a === -1) throw Error(`Incorrectly encoded ULID: ${e}`);
			if (a === 31) r[i] = t[0];
			else return r[i] = t[a + 1], n + r.join(``);
		}
		throw Error(`Cannot increment ULID random part beyond maximum: ${e}`);
	}(k), ie = r.specVersion, M = /* @__PURE__ */ new Set();
	for (let e of i) e.eventType === `attr_set` && e.correlationId !== void 0 && M.add(e.correlationId);
	let oe = [
		{
			name: `random`,
			fn: (e) => () => e.newNumber(g()),
			install: (e, t) => {
				let n = {
					stack: [],
					error: void 0,
					hasError: !1
				};
				try {
					J(n, e.global.getProp(`Math`), !1).setProp(`random`, t);
				} catch (e) {
					n.error = e, n.hasError = !0;
				} finally {
					Y(n);
				}
			}
		},
		{
			name: `__generateNanoid`,
			fn: (e) => () => e.newString(_()),
			install: (e, t) => {
				e.setProp(e.global, `__generateNanoid`, t);
			}
		},
		{
			name: `__generateUlid`,
			fn: (e) => () => e.newString(re()),
			install: (e, t) => {
				e.setProp(e.global, `__generateUlid`, t);
			}
		},
		{
			name: `__validateAttributeWrite`,
			fn: (e) => (t, n, r) => {
				if (M.has(t.toString())) return e.undefined;
				try {
					ue$1({
						changes: e.dump(n),
						writer: { type: `workflow` },
						...r.toBoolean() ? { allowReservedAttributes: !0 } : {}
					});
				} catch (t) {
					if (!(t instanceof y)) throw t;
					return e.newString(t.message);
				}
				return e.undefined;
			},
			install: (e, t) => {
				e.setProp(e.global, `__validateAttributeWrite`, t);
			}
		},
		{
			name: `__resolveRateLimitCall`,
			fn: (e) => (t) => {
				let n = (t) => e.newString(JSON.stringify(t));
				if ((ie ?? 0) < 9) return n({ error: {
					name: `Error`,
					message: sn$2(ie)
				} });
				try {
					let r = Z$1(e.dump(t), v);
					return n({
						...r,
						expiresAt: r.expiresAt.toISOString()
					});
				} catch (e) {
					let t = e;
					return n({ error: {
						name: t.name,
						message: t.message
					} });
				}
			},
			install: (e, t) => {
				e.setProp(e.global, `__resolveRateLimitCall`, t);
			}
		},
		{
			name: `__resolveLockCall`,
			fn: (e) => (t, n) => {
				let r = (t) => e.newString(JSON.stringify(t));
				if ((ie ?? 0) < 9) return r({ error: {
					name: `Error`,
					message: on$1(ie)
				} });
				try {
					return r(an$1(e.dump(t), e.dump(n)));
				} catch (e) {
					let t = e;
					return r({ error: {
						name: t.name,
						message: t.message
					} });
				}
			},
			install: (e, t) => {
				e.setProp(e.global, `__resolveLockCall`, t);
			}
		}
	];
	if (C && oe.push({
		name: `__deliveryTime`,
		fn: (e) => (t) => t ? (E(e.dump(t)), e.undefined) : e.newNumber(w),
		install: (e, t) => e.setProp(e.global, `__deliveryTime`, t)
	}), e.existingSnapshot) {
		let t = e.existingSnapshot.metadata;
		if (t.serdeRootPtr === void 0) throw Error(`QuickJS snapshot restore requires metadata.serdeRootPtr (snapshot predates host-side serde)`);
		t.clockMs !== void 0 && E(t.clockMs);
		let n = performance.now();
		await ir(e.loadAsset);
		let r = Math.round(performance.now() - n), a = performance.now(), o = await ci(e.existingSnapshot.data, D, ee);
		try {
			let n = nn(o, t.serdeRootPtr), s = an(o, n, e.existingSnapshot.inlineState ?? new rt(!0));
			for (let e of oe) o.registerHostCallback(e.name, e.fn(o));
			if (te && !o.dump(o.evalCode(`typeof globalThis.__mintHookCorrelationId === "function" && !!globalThis.__startHook`))) throw Error(`QuickJS snapshot predates start Hook binding for this run`);
			s.installProcessEnv(process.env);
			let c = Math.round(performance.now() - a), l = performance.now();
			{
				let t = {
					stack: [],
					error: void 0,
					hasError: !1
				};
				try {
					let n = J(t, ea(o), !1), r = aa(o, n, i, k, !1), a = new Uint8Array(i.length), c = 100, l;
					do {
						l = await na(o, s, n, i, a, E, () => k, r, e.encryptionKey);
						let t;
						do
							(t = o.executePendingJobs()) > 0 && (l = !0);
						while (t > 0);
					} while (l && --c > 0);
					oa(o, n, r, k, e.requireEventClaims);
				} catch (e) {
					t.error = e, t.hasError = !0;
				} finally {
					Y(t);
				}
			}
			let u = Math.round(performance.now() - l);
			return di(o, s, ee, E, () => ({
				rngDraws: h,
				lastUlid: k,
				clockMs: v,
				engineVersion: "3.10.0"
			}), () => rn(o, n), M, () => k, () => T, e.requireEventClaims, e.encryptionKey, {
				wasmCompileMs: r,
				baseline: `snapshot`,
				baselineMs: 0,
				vmBootMs: c,
				replayMs: u,
				eventsReplayed: i.length
			});
		} catch (e) {
			try {
				o.dispose();
			} catch {}
			throw e;
		}
	}
	let N = performance.now();
	await ir(e.loadAsset);
	let F = Math.round(performance.now() - N), I, L, R = `disabled`, se = 0;
	if (O()) {
		let e = X.byKey.has(t), r = performance.now();
		try {
			let i = await si(t, n);
			se = Math.round(performance.now() - r), i.state === `ready` ? (I = i.snapshot, L = i.serdeRootPtr, R = e ? `cached` : `hydrated`) : R = `ineligible`;
		} catch (e) {
			se = Math.round(performance.now() - r), R = `ineligible`, hm.warn(`QuickJS baseline snapshot hydrate failed; falling back to fresh evaluation for this invocation`, {
				workflowId: n,
				error: e
			});
		}
	}
	let z = performance.now(), B;
	if (I) {
		let e = await ir();
		B = await le.restore(I, {
			wasm: e.wasm,
			memoryLimit: er,
			interruptHandler: io(ee),
			extensions: e.extensions,
			wasi: ar(D)
		});
	} else B = await or(D, ee);
	let V = I && L !== void 0 ? nn(B, L) : tn(B), H = an(B, V);
	try {
		B.evalCode(`globalThis.__worldCapabilities = ${JSON.stringify(e.worldCapabilities)};`).dispose(), te && B.evalCode(`globalThis.__startHook = ${JSON.stringify({
			token: te.token,
			hookId: te.hookId,
			tokenRetentionUntil: te.tokenRetentionUntil?.getTime(),
			bound: !1
		})};`).dispose();
		for (let e of oe) {
			let t = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let n = J(t, B.newFunction(e.name, e.fn(B)), !1);
				e.install(B, n);
			} catch (e) {
				t.error = e, t.hasError = !0;
			} finally {
				Y(t);
			}
		}
		if (H.installProcessEnv(process.env), !I) try {
			B.evalCode(t, n || `workflow.js`).dispose();
		} catch (e) {
			return ui(ro(B, e, `Workflow evaluation failed`));
		}
		let a = i.find(nf), o = a && `eventData` in a ? a.eventData?.input : void 0, s = o ?? e.runInput?.input;
		if (s instanceof Uint8Array) {
			let t = await on(s, e.encryptionKey);
			hm.debug(`QuickJS runtime: run input format`, {
				prefix: new TextDecoder().decode(t.subarray(0, 4)),
				byteLength: t.byteLength,
				source: o ? a?.eventType : `queueMessage.runInput`
			});
			let n = H.deserialize(t, `run`);
			B.setProp(B.global, `__wdk_input`, n), n.dispose();
		} else if (s === void 0 && i.length > 0) throw Error(`Cannot start workflow run "${r.runId}": no run_created event found and no runInput in the queue payload, but other events are present (likely a read-after-write race during start()).`);
		{
			let t = {
				workflowName: r.workflowName,
				workflowRunId: r.runId,
				workflowStartedAt: r.startedAt ? /* @__PURE__ */ new Date(+r.startedAt) : /* @__PURE__ */ new Date(),
				url: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : `http://localhost:${e.port ?? 3e3}`,
				features: { encryption: !!e.encryptionKey }
			};
			B.evalCode(`globalThis[Symbol.for("WORKFLOW_CONTEXT")] = ${JSON.stringify(t)};globalThis[Symbol.for("WORKFLOW_CONTEXT")].workflowStartedAt = new Date(${JSON.stringify(t.workflowStartedAt.toISOString())});`).dispose();
		}
		try {
			B.evalCode(`
      var __wfn = globalThis.__private_workflows.get(${JSON.stringify(n)});
      if (!__wfn) {
        var __wfnErr = new Error("Workflow \\"" + ${JSON.stringify(n)} + "\\" is not registered in the current deployment.");
        __wfnErr.name = "WorkflowNotRegisteredError";
        throw __wfnErr;
      }
      var __args = globalThis.__wdk_input !== undefined
        ? globalThis.__wdk_input
        : [];
      delete globalThis.__wdk_input;
      if (!Array.isArray(__args)) __args = [__args];
      __wfn.apply(null, __args).then(
        function(result) {
          // Store the RAW result; the host serializes it through a handle.
          // A separate done flag distinguishes "completed with undefined"
          // from "not completed".
          globalThis.__workflowDone = true;
          globalThis.__workflowResult = result;
        },
        function(error) {
          // Preserve display info on the host-side failed object
          // (matches the legacy host-visible shape) AND keep the RAW
          // thrown value so the host can serialize the original
          // type-identity, cause chain, or non-Error throws verbatim
          // through the standard error pipeline.
          globalThis.__workflowError = {
            message: error && error.message != null ? String(error.message) : String(error),
            stack: error && error.stack ? error.stack : "",
            name: error && error.name ? error.name : (error instanceof Error ? "Error" : typeof error),
            value: error,
          };
        }
      );
    `).dispose();
		} catch (e) {
			return ui(ro(B, e, `Failed to start workflow`));
		}
		let c = Math.round(performance.now() - z), l = performance.now();
		{
			let t = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let n = J(t, ea(B), !1), a = aa(B, n, i, k, !0), o = new Uint8Array(i.length), s = 100, c;
				do {
					let t;
					do
						t = B.executePendingJobs();
					while (t > 0);
					c = await na(B, H, n, i, o, E, () => k, a, e.encryptionKey);
					do
						(t = B.executePendingJobs()) > 0 && (c = !0);
					while (t > 0);
				} while (c && --s > 0);
				oa(B, n, a, k, e.requireEventClaims), c && s === 0 && hm.warn(`QuickJS runtime: event drain loop hit its iteration bound before reaching a fixed point`, {
					workflowRunId: r.runId,
					eventCount: i.length
				});
			} catch (e) {
				t.error = e, t.hasError = !0;
			} finally {
				Y(t);
			}
		}
		let u = Math.round(performance.now() - l);
		return di(B, H, ee, E, () => ({
			rngDraws: h,
			lastUlid: k,
			clockMs: v,
			engineVersion: "3.10.0"
		}), () => rn(B, V), M, () => k, () => T, e.requireEventClaims, e.encryptionKey, {
			wasmCompileMs: F,
			baseline: R,
			baselineMs: se,
			vmBootMs: c,
			replayMs: u,
			eventsReplayed: i.length
		});
	} catch (e) {
		try {
			B.dispose();
		} catch {}
		throw e;
	}
}
function ui(e) {
	return {
		linearMemoryBytes: 0,
		result: e,
		continueWithEvents: () => {
			throw Error(`QuickJS workflow session is settled — continueWithEvents is only valid while suspended`);
		},
		snapshot: () => {
			throw Error(`QuickJS workflow session is settled — snapshot is only valid while suspended`);
		},
		memoryUsage: () => {
			throw Error(`QuickJS workflow session is settled — memoryUsage is only valid while suspended`);
		},
		clockReads: () => 0,
		openHooks: () => {
			throw Error(`QuickJS workflow session is settled — openHooks is only valid while suspended`);
		},
		dispose: () => {}
	};
}
function di(e, t, n, r, i, a, o, s, c, l, u, d) {
	let f = to(e, t, { keepAliveOnSuspend: !0 }), p = !!f.suspended, m = {
		inlineState: t.inlineState,
		parkLive() {
			if (!p) throw Error(`Cannot park a settled QuickJS session`);
			return u = void 0, i();
		},
		async resumeLive(e, r) {
			if (!p) throw Error(`Cannot resume a settled QuickJS session`);
			n.start = Date.now(), u = e, t.installProcessEnv(process.env), m.phases = void 0, await m.continueWithEvents(r);
		},
		get linearMemoryBytes() {
			return p ? e.getLinearMemorySize() : 0;
		},
		result: f,
		...d ? { phases: d } : {},
		async continueWithEvents(i) {
			if (!p) throw Error(`QuickJS workflow session is not alive — continueWithEvents is only valid while suspended`);
			n.start = Date.now();
			for (let e of i) e.eventType === `attr_set` && e.correlationId !== void 0 && o.add(e.correlationId);
			{
				let n = {
					stack: [],
					error: void 0,
					hasError: !1
				};
				try {
					let a = J(n, ea(e), !1), o = aa(e, a, i, s(), !1), c = new Uint8Array(i.length), d = 100, f;
					do {
						let n;
						do
							n = e.executePendingJobs();
						while (n > 0);
						f = await na(e, t, a, i, c, r, s, o, u);
						do
							(n = e.executePendingJobs()) > 0 && (f = !0);
						while (n > 0);
					} while (f && --d > 0);
					oa(e, a, o, s(), l);
				} catch (e) {
					n.error = e, n.hasError = !0;
				} finally {
					Y(n);
				}
			}
			let a = to(e, t, { keepAliveOnSuspend: !0 });
			return a.suspended || (p = !1), m.result = a, a;
		},
		snapshot() {
			if (!p) throw Error(`QuickJS workflow session is not alive — snapshot is only valid while suspended`);
			let t = {
				...i(),
				serdeRootPtr: a()
			};
			return {
				data: e.snapshotBytes(),
				...t
			};
		},
		memoryUsage() {
			if (!p) throw Error(`QuickJS workflow session is not alive — memoryUsage is only valid while suspended`);
			return e.getMemoryUsage();
		},
		clockReads() {
			return c();
		},
		openHooks() {
			let t = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				if (!p) throw Error(`QuickJS workflow session is not alive — openHooks is only valid while suspended`);
				let n = J(t, J(t, e.global.getProp(`__replayHelpers`), !1).getProp(`openHooks`), !1), r = J(t, e.callFunction(n, e.undefined), !1);
				return e.dump(r);
			} catch (e) {
				t.error = e, t.hasError = !0;
			} finally {
				Y(t);
			}
		},
		dispose() {
			if (p) {
				p = !1;
				try {
					e.dispose();
				} catch {}
			}
		}
	};
	return m;
}
function ea(e) {
	let t = e.global.getProp(`__replayHelpers`);
	(function(e) {
		let t = {
			stack: [],
			error: void 0,
			hasError: !1
		};
		try {
			if (e.isUndefined) return !1;
			let n = J(t, e.getProp(`sourceHash`), !1);
			return n.isString && n.toString() === ln;
		} catch (e) {
			t.error = e, t.hasError = !0;
		} finally {
			Y(t);
		}
	})(t) || (t.dispose(), e.evalCode(un, `replay-helpers.js`).dispose(), t = e.global.getProp(`__replayHelpers`));
	let n = [t], r = (e) => {
		let r = t.getProp(e);
		return n.push(r), r;
	}, i = (t) => {
		let r = e.newString(t);
		return n.push(r), r;
	}, a = (t) => {
		let r = e.newNumber(t);
		return n.push(r), r;
	};
	try {
		return {
			claim: r(`claim`),
			claimLiveStep: r(`claimLiveStep`),
			isSettled: r(`isSettled`),
			hasResolver: r(`hasResolver`),
			markCreated: r(`markCreated`),
			resolveAndMark: r(`resolveAndMark`),
			resolveJsonAndMark: r(`resolveJsonAndMark`),
			rejectAndMark: r(`rejectAndMark`),
			rejectLegacyErrorAndMark: r(`rejectLegacyErrorAndMark`),
			bufferValueAndMark: r(`bufferValueAndMark`),
			bufferJsonAndMark: r(`bufferJsonAndMark`),
			bufferLegacyErrorAndMark: r(`bufferLegacyErrorAndMark`),
			resolveUndefinedOrBuffer: r(`resolveUndefinedOrBuffer`),
			hookCheckState: r(`hookCheckState`),
			deliverAbort: r(`deliverAbort`),
			deliverHook: r(`deliverHook`),
			deliverRate: r(`deliverRate`),
			deliverLock: r(`deliverLock`),
			deliverLockReleased: r(`deliverLockReleased`),
			deliverHookConflict: r(`deliverHookConflict`),
			deliverHookCreated: r(`deliverHookCreated`),
			deliverHookForceClaimed: r(`deliverHookForceClaimed`),
			deliverHookDisposedOwn: r(`deliverHookDisposedOwn`),
			beginTerminalInert: r(`beginTerminalInert`),
			endTerminalInert: r(`endTerminalInert`),
			hookDisposeStr: i(`hook_dispose`),
			resolveValueStr: i(`resolve_value`),
			rejectValueStr: i(`reject_value`),
			modeValueHandle: a(0),
			modeJsonHandle: a(1),
			modeUndefinedHandle: a(2),
			modeErrorHandle: a(3),
			[Symbol.dispose]() {
				for (let e = n.length - 1; e >= 0; e--) n[e].dispose();
			}
		};
	} catch (e) {
		for (let e = n.length - 1; e >= 0; e--) n[e].dispose();
		throw e;
	}
}
function Z(e, t, ...n) {
	let r = {
		stack: [],
		error: void 0,
		hasError: !1
	};
	try {
		return J(r, e.callFunction(t, e.undefined, ...n), !1).toBoolean();
	} catch (e) {
		r.error = e, r.hasError = !0;
	} finally {
		Y(r);
	}
}
function Q(e, t, ...n) {
	let r = {
		stack: [],
		error: void 0,
		hasError: !1
	};
	try {
		let i = J(r, e.callFunction(t, e.undefined, ...n), !1);
		return e.dump(i);
	} catch (e) {
		r.error = e, r.hasError = !0;
	} finally {
		Y(r);
	}
}
function ta(e, t) {
	return Z(e, t.isSettled);
}
function $(e) {
	let t;
	do
		t = e.executePendingJobs();
	while (t > 0);
}
async function na(e, t, n, r, i, o, s, c, l) {
	let u = !1, f = !1, p = ta(e, n), m = !!process.env.DEBUG, h = !c.scanned, g, _;
	c.scanned = !0;
	for (let v = 0; v < r.length; v++) {
		let y = {
			stack: [],
			error: void 0,
			hasError: !1
		};
		try {
			if (i[v] === 1) continue;
			let b = r[v];
			u && (f = !0, u = !1, p = ta(e, n));
			let x = b.correlationId, S = J(y, x ? e.newString(x) : void 0, !1);
			if (x && c.unclaimed && c.unclaimed.get(x)?.every((t) => ia(e, n, t, S)) && c.unclaimed.delete(x), p) {
				if (S && !dt$1(b)) {
					let t = Z(e, n.markCreated, S);
					if (b.eventType === `hook_disposed`) {
						let r = Z(e, n.markCreated, S, n.hookDisposeStr);
						t && r && (i[v] = 1);
					} else t && (i[v] = 1);
				} else i[v] = 1;
				continue;
			}
			if (dt$1(b)) {
				i[v] = 1;
				continue;
			}
			if (o(+b.createdAt, `read`), !x || !S) {
				if (!ia(e, n, b, void 0)) throw ra(b);
				i[v] = 1;
				continue;
			}
			let C = c.firstTerminalIndex.get(x);
			if (c.closedBefore.has(x) || C !== void 0 && v > C) {
				let t = Z(e, n.markCreated, S);
				if (b.eventType === `hook_disposed`) {
					let r = Z(e, n.markCreated, S, n.hookDisposeStr);
					t && r && (i[v] = 1);
				} else t && (i[v] = 1);
				continue;
			}
			let w = `eventData` in b ? b.eventData : void 0, E = h && b.eventType.startsWith(`step_`), T = typeof w?.stepName == `string` ? w.stepName : void 0;
			if ((!E || x !== g || T !== void 0 && T !== _) && (g = void 0, E && !c.unclaimed?.has(x))) {
				let t = {
					stack: [],
					error: void 0,
					hasError: !1
				};
				try {
					let r = J(t, T === void 0 ? void 0 : e.newString(T), !1);
					Z(e, n.claimLiveStep, S, r ?? e.undefined) && (g = x, _ = T);
				} catch (e) {
					t.error = e, t.hasError = !0;
				} finally {
					Y(t);
				}
			}
			if (h && g === void 0 && !ia(e, n, b, S)) {
				c.unclaimed ??= /* @__PURE__ */ new Map();
				let e = c.unclaimed.get(x);
				e ? e.push(b) : c.unclaimed.set(x, [b]);
			}
			switch (b.eventType) {
				case `step_completed`: {
					let r = g !== void 0 || Z(e, n.hasResolver, S);
					g = void 0;
					let a = w?.result ?? w?.output;
					if (r) {
						o(+b.createdAt, `deliver`);
						let r;
						if (a instanceof Uint8Array) {
							let i = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								m && hm.debug(`QuickJS runtime: step result raw`, {
									correlationId: x,
									rawPrefix: dn.decode(a.subarray(0, 4)),
									rawByteLength: a.byteLength,
									isBuffer: Buffer.isBuffer(a)
								});
								let o = await on(a, l);
								m && hm.debug(`QuickJS runtime: step result decrypted`, {
									correlationId: x,
									prefix: dn.decode(o.subarray(0, 4)),
									byteLength: o.byteLength
								});
								let s = J(i, t.deserialize(o), !1);
								r = Z(e, n.resolveAndMark, S, s);
							} catch (e) {
								i.error = e, i.hasError = !0;
							} finally {
								Y(i);
							}
						} else if (m && hm.debug(`QuickJS runtime: step result non-binary`, {
							correlationId: x,
							type: typeof a,
							isNull: a === null,
							isUndefined: a === void 0,
							constructor: a?.constructor?.name
						}), a === void 0) r = Z(e, n.resolveAndMark, S, e.undefined);
						else {
							let t = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let i = J(t, e.newString(JSON.stringify(a)), !1);
								r = Z(e, n.resolveJsonAndMark, S, i);
							} catch (e) {
								t.error = e, t.hasError = !0;
							} finally {
								Y(t);
							}
						}
						u = !0, $(e), r && (i[v] = 1);
					} else if (ca(x, s())) Z(e, n.markCreated, S), i[v] = 1;
					else {
						let r;
						if (a instanceof Uint8Array) {
							let i = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let o = await on(a, l), s = J(i, t.deserialize(o), !1);
								r = Z(e, n.bufferValueAndMark, S, n.resolveValueStr, s);
							} catch (e) {
								i.error = e, i.hasError = !0;
							} finally {
								Y(i);
							}
						} else if (a === void 0) r = Z(e, n.bufferValueAndMark, S, n.resolveValueStr, e.undefined);
						else {
							let t = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let i = J(t, e.newString(JSON.stringify(a)), !1);
								r = Z(e, n.bufferJsonAndMark, S, i);
							} catch (e) {
								t.error = e, t.hasError = !0;
							} finally {
								Y(t);
							}
						}
						r && (i[v] = 1);
					}
					break;
				}
				case `step_failed`: {
					let r = g !== void 0 || Z(e, n.hasResolver, S);
					if (g = void 0, r) {
						o(+b.createdAt, `deliver`);
						let r, a = w?.error;
						if (a instanceof Uint8Array) {
							let i = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let o = await on(a, l), s = J(i, t.deserialize(o), !1);
								r = Z(e, n.rejectAndMark, S, s);
							} catch (e) {
								i.error = e, i.hasError = !0;
							} finally {
								Y(i);
							}
						} else {
							let t = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let i = typeof a == `object` && !!a, o = i ? a.message ?? `Step failed` : typeof a == `string` ? a : `Step failed`, s = (i ? a.stack : void 0) ?? w?.stack, c = J(t, e.newString(o), !1), l = J(t, s ? e.newString(String(s)) : void 0, !1);
								r = Z(e, n.rejectLegacyErrorAndMark, S, c, l ?? e.undefined);
							} catch (e) {
								t.error = e, t.hasError = !0;
							} finally {
								Y(t);
							}
						}
						u = !0, $(e), r && (i[v] = 1);
					} else if (ca(x, s())) Z(e, n.markCreated, S), i[v] = 1;
					else {
						let r, a = w?.error;
						if (a instanceof Uint8Array) {
							let i = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let o = await on(a, l), s = J(i, t.deserialize(o), !1);
								r = Z(e, n.bufferValueAndMark, S, n.rejectValueStr, s);
							} catch (e) {
								i.error = e, i.hasError = !0;
							} finally {
								Y(i);
							}
						} else {
							let t = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let i = typeof a == `object` && !!a, o = i ? a.message ?? `Step failed` : typeof a == `string` ? a : `Step failed`, s = (i ? a.stack : void 0) ?? w?.stack, c = J(t, e.newString(o), !1), l = J(t, s ? e.newString(String(s)) : void 0, !1);
								r = Z(e, n.bufferLegacyErrorAndMark, S, c, l ?? e.undefined);
							} catch (e) {
								t.error = e, t.hasError = !0;
							} finally {
								Y(t);
							}
						}
						r && (i[v] = 1);
					}
					break;
				}
				case `wait_completed`: {
					let t = ca(x, s()), r = Q(e, n.resolveUndefinedOrBuffer, S, t ? e.false : e.true, e.true);
					r & 1 ? (o(+b.createdAt, `deliver`), u = !0, $(e), r & 2 && (i[v] = 1)) : (r & 2 || t) && (i[v] = 1);
					break;
				}
				case `rate_created`:
				case `rate_acquired`:
				case `rate_failed`: {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let r = w?.key, a = w?.acquireAt, c = a === void 0 ? void 0 : new Date(a).toISOString(), l = b.eventType === `rate_created` && b.eventId ? X$1(b.eventId) : null, f = ca(x, s()), p = J(t, e.newString(b.eventType), !1), m = J(t, r === void 0 ? void 0 : e.newString(r), !1), h = J(t, c === void 0 ? void 0 : e.newString(c), !1), g = J(t, l === null ? void 0 : e.newNumber(l), !1), _ = Q(e, n.deliverRate, S, p, m ?? e.undefined, h ?? e.undefined, g ?? e.null, f ? e.false : e.true);
						_ & 1 ? (o(+b.createdAt, `deliver`), u = !0, $(e), _ & 2 && (i[v] = 1)) : b.eventType !== `rate_created` && (_ & 2 || f) && (i[v] = 1);
						break;
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						Y(t);
					}
				}
				case `lock_created`:
				case `lock_acquired`:
				case `lock_failed`: {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let r = w?.retryAt, a = w?.leaseExpiresAt, c = ca(x, s()), l = J(t, e.newString(b.eventType), !1), f = J(t, e.newString(JSON.stringify({
							key: w?.key ?? null,
							retryAt: r === void 0 ? null : new Date(r).toISOString(),
							createdSlot: b.eventType === `lock_created` && b.eventId ? X$1(b.eventId) : null,
							fencingToken: w?.fencingToken ?? null,
							leaseExpiresAt: a === void 0 ? null : new Date(a).toISOString(),
							acquiredSlot: b.eventType === `lock_acquired` && b.eventId ? X$1(b.eventId) : null,
							reason: w?.reason ?? null,
							concurrency: w?.concurrency ?? null,
							maxConcurrency: w?.maxConcurrency ?? null
						})), !1), p = Q(e, n.deliverLock, S, l, f, c ? e.false : e.true);
						p & 1 ? (o(+b.createdAt, `deliver`), u = !0, $(e), p & 2 && (i[v] = 1)) : b.eventType !== `lock_created` && (p & 2 || c) && (i[v] = 1);
						break;
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						Y(t);
					}
				}
				case `lock_released`: {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let r = J(t, typeof w?.fencingToken == `number` ? e.newNumber(w.fencingToken) : void 0, !1), a = Q(e, n.deliverLockReleased, S, r ?? e.null, w?.released === !1 ? e.false : e.true, w?.leaseExpired === !0 ? e.true : e.false);
						a & 1 && (o(+b.createdAt, `deliver`), u = !0, $(e)), a & 2 && (i[v] = 1);
						break;
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						Y(t);
					}
				}
				case `attr_set`: {
					if (w?.writer?.type !== `workflow`) {
						i[v] = 1;
						break;
					}
					let t = ca(x, s()), r = Q(e, n.resolveUndefinedOrBuffer, S, t ? e.false : e.true);
					r & 1 ? (u = !0, $(e), r & 2 && (i[v] = 1)) : (r & 2 || t) && (i[v] = 1);
					break;
				}
				case `hook_received`: {
					let r = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let a = b.resumeId ?? w?.resumeId, s = J(r, b.eventId ? e.newString(b.eventId) : void 0, !1), c = J(r, typeof a == `string` ? e.newString(a) : void 0, !1), d = Q(e, n.hookCheckState, S, s ?? e.undefined, c ?? e.undefined);
						if (d >= 4) {
							m && ((d & 7) == 5 ? hm.debug(`QuickJS runtime: duplicate hook_received for the same resume attempt, dropping`, {
								correlationId: x,
								eventId: b.eventId,
								resumeId: a
							}) : hm.debug(`QuickJS runtime: hook_received already processed`, {
								correlationId: x,
								eventId: b.eventId
							})), b.eventId && d & 8 && (i[v] = 1);
							break;
						}
						if ((d === 1 || d === 2) && o(+b.createdAt, `deliver`), d === 1) {
							let r = w?.payload, a;
							if (r instanceof Uint8Array) {
								let i = {
									stack: [],
									error: void 0,
									hasError: !1
								};
								try {
									let o = await on(r, l), c = J(i, t.deserialize(o), !1);
									a = Z(e, n.deliverAbort, S, s ?? e.undefined, e.true, c);
								} catch (e) {
									i.error = e, i.hasError = !0;
								} finally {
									Y(i);
								}
							} else a = Z(e, n.deliverAbort, S, s ?? e.undefined, e.false, e.undefined);
							u = !0, $(e), b.eventId && a && (i[v] = 1);
							break;
						}
						let f = d === 2, p = w?.payload ?? w?.result, h;
						if (m && hm.debug(`QuickJS runtime: processing hook_received`, {
							correlationId: x,
							eventId: b.eventId,
							hasResolver: f,
							payloadType: typeof p,
							payloadIsUint8Array: p instanceof Uint8Array,
							payloadKeys: p && typeof p == `object` ? Object.keys(p) : void 0
						}), p instanceof Uint8Array) {
							let r, i, a;
							try {
								let e = await on(p, l);
								r = t.deserialize(e, b.eventId ? `hook:${b.eventId}` : void 0);
							} catch (e) {
								i = e instanceof Error ? e.name : `Error`, a = e instanceof Error ? e.message : String(e);
							}
							if (r) try {
								h = Z(e, n.deliverHook, S, s ?? e.undefined, f ? e.true : e.false, n.modeValueHandle, r, e.undefined, e.undefined);
							} finally {
								r.dispose();
							}
							else {
								let t = {
									stack: [],
									error: void 0,
									hasError: !1
								};
								try {
									let r = J(t, e.newString(i ?? `Error`), !1), o = J(t, e.newString(a ?? `Hydration error`), !1);
									h = Z(e, n.deliverHook, S, s ?? e.undefined, f ? e.true : e.false, n.modeErrorHandle, e.undefined, r, o);
								} catch (e) {
									t.error = e, t.hasError = !0;
								} finally {
									Y(t);
								}
							}
						} else if (p === void 0) h = Z(e, n.deliverHook, S, s ?? e.undefined, f ? e.true : e.false, n.modeUndefinedHandle, e.undefined, e.undefined, e.undefined);
						else {
							let t = {
								stack: [],
								error: void 0,
								hasError: !1
							};
							try {
								let r = J(t, e.newString(JSON.stringify(p)), !1);
								h = Z(e, n.deliverHook, S, s ?? e.undefined, f ? e.true : e.false, n.modeJsonHandle, r, e.undefined, e.undefined);
							} catch (e) {
								t.error = e, t.hasError = !0;
							} finally {
								Y(t);
							}
						}
						f && (u = !0, $(e)), b.eventId && h && (i[v] = 1);
						break;
					} catch (e) {
						r.error = e, r.hasError = !0;
					} finally {
						Y(r);
					}
				}
				case `hook_conflict`: {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						o(+b.createdAt, `deliver`);
						let r = w?.token ?? `unknown`, i = w?.conflictingRunId, a = w?.forceRefusedReason, s = J(t, e.newString(r), !1), c = J(t, i ? e.newString(i) : void 0, !1);
						Z(e, n.deliverHookConflict, S, s, c ?? e.null, a === void 0 ? e.false : e.true) && (u = !0, $(e));
						break;
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						Y(t);
					}
				}
				case `step_created`:
				case `step_started`:
				case `step_retrying`:
				case `wait_created`:
					(g !== void 0 || Z(e, n.markCreated, S)) && (i[v] = 1);
					break;
				case `hook_created`: {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						o(+b.createdAt, `deliver`);
						let r = w?.tokenRetentionUntil?.valueOf(), a = r !== void 0, s = J(t, typeof r == `number` ? e.newNumber(r) : typeof r == `string` ? e.newString(r) : void 0, !1), c = Q(e, n.deliverHookCreated, S, a ? e.true : e.false, s ?? e.undefined);
						c & 1 && (u = !0, $(e)), c & 2 && (i[v] = 1);
						break;
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						Y(t);
					}
				}
				case `hook_disposed`: {
					let t = w?.forceClaimedBy;
					if (t && typeof t.runId == `string`) {
						let r = {
							stack: [],
							error: void 0,
							hasError: !1
						};
						try {
							let i = J(r, e.newString(w?.token ?? ``), !1), a = J(r, e.newString(t.runId), !1), o = J(r, t.hookId ? e.newString(t.hookId) : void 0, !1);
							Z(e, n.deliverHookForceClaimed, S, i, a, o ?? e.null) && (u = !0, $(e));
						} catch (e) {
							r.error = e, r.hasError = !0;
						} finally {
							Y(r);
						}
					} else Z(e, n.deliverHookDisposedOwn, S) && (i[v] = 1);
				}
			}
		} catch (e) {
			y.error = e, y.hasError = !0;
		} finally {
			Y(y);
		}
	}
	return f || u;
}
function ra(e) {
	return new oe(`Replay could not consume event: eventType=${e.eventType}, correlationId=${e.correlationId}, eventId=${e.eventId}.`, { eventId: e.eventId });
}
function ia(e, t, n, r) {
	let i = {
		stack: [],
		error: void 0,
		hasError: !1
	};
	try {
		let a = n.correlationId, o = n.eventType, s = `eventData` in n ? n.eventData : void 0, c, l;
		if (o.startsWith(`step_`)) c = `step`, l = s?.stepName;
		else if (o.startsWith(`hook_`)) c = `hook`, l = s?.token;
		else if (o.startsWith(`wait_`)) {
			if (c = `wait`, s?.resumeAt !== void 0) {
				let e = new Date(s.resumeAt);
				l = Number.isFinite(+e) ? e.toISOString() : `invalid date`;
			}
		} else if (o === `attr_set` && n.eventData?.writer?.type === `workflow`) c = `attribute`;
		else return !0;
		if (!r) return !1;
		let u = J(i, e.newString(c), !1), d = J(i, typeof l == `string` ? e.newString(l) : void 0, !1), f = J(i, e.callFunction(t.claim, e.undefined, r, u, d ?? e.undefined, o === `wait_created` ? e.true : e.false), !1);
		if (f.isString) throw new oe(`Replay divergence: ${o} for ${a}: ${f.toString()}`, { eventId: n.eventId });
		return f.toBoolean();
	} catch (e) {
		i.error = e, i.hasError = !0;
	} finally {
		Y(i);
	}
}
function aa(e, t, n, r, i) {
	let o = {
		stack: [],
		error: void 0,
		hasError: !1
	};
	try {
		let c = /* @__PURE__ */ new Map(), l = i ? void 0 : /* @__PURE__ */ new Set();
		for (let e = 0; e < n.length; e++) {
			let t = n[e], r = t.correlationId;
			if (!r || dt$1(t) || (l?.add(r), c.has(r))) continue;
			let i = nn$2(t);
			i !== void 0 && tn$1.has(i.eventClass) && c.set(r, e);
		}
		if (!l || l.size === 0) return {
			firstTerminalIndex: c,
			closedBefore: /* @__PURE__ */ new Set()
		};
		let d = J(o, e.newString(JSON.stringify([...l])), !1), f = J(o, r === void 0 ? void 0 : e.newString(r), !1), p = J(o, e.callFunction(t.beginTerminalInert, e.undefined, d, f ?? e.null), !1), m = e.dump(p);
		return {
			firstTerminalIndex: c,
			closedBefore: new Set(m)
		};
	} catch (e) {
		o.error = e, o.hasError = !0;
	} finally {
		Y(o);
	}
}
function oa(e, t, n, r, i) {
	let a = {
		stack: [],
		error: void 0,
		hasError: !1
	};
	try {
		if (i && n.unclaimed?.size) {
			let r = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				if (J(r, e.global.getProp(`__workflowError`), !1).isUndefined) for (let [r, i] of n.unclaimed) {
					let n = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let a = J(n, e.newString(r), !1);
						for (let n of i) if (!ia(e, t, n, a)) throw ra(n);
					} catch (e) {
						n.error = e, n.hasError = !0;
					} finally {
						Y(n);
					}
				}
			} catch (e) {
				r.error = e, r.hasError = !0;
			} finally {
				Y(r);
			}
		}
		if (n.firstTerminalIndex.size === 0) return;
		let o = J(a, e.newString(JSON.stringify([...n.firstTerminalIndex.keys()])), !1), s = J(a, r === void 0 ? void 0 : e.newString(r), !1);
		e.callFunction(t.endTerminalInert, e.undefined, o, s ?? e.null).dispose();
	} catch (e) {
		a.error = e, a.hasError = !0;
	} finally {
		Y(a);
	}
}
const sa = /^(?:step|wait|rate|lock|attr)_([0-9A-HJKMNP-TV-Z]{26})$/;
function ca(e, t) {
	if (t === void 0) return !1;
	let n = sa.exec(e);
	return n !== null && n[1] <= t;
}
const la = /* @__PURE__ */ new WeakMap();
function ua(e) {
	let t = la.get(e);
	return t || (t = /* @__PURE__ */ new Map(), la.set(e, t)), t;
}
const da = [
	`input`,
	`metadata`,
	`abortPayload`
];
function eo(e, t, n, r) {
	let i = {
		stack: [],
		error: void 0,
		hasError: !1
	};
	try {
		let a = ua(e), o = J(i, n.getProp(`projectPending`), !1), s = J(i, e.callFunction(o, e.undefined, r ? e.true : e.false), !1), c = J(i, s.getProp(`metadata`), !1), l = e.dump(c), u = l.ops;
		if (l.settled.length > 0) for (let e of l.settled) for (let t of da) a.delete(`${e}:${t}`);
		let d = J(i, s.getProp(`rawFields`), !1);
		for (let e of u) {
			let n = e.__rawIndices ?? {};
			delete e.__rawIndices;
			for (let r of da) {
				let i = n[r];
				if (i === void 0) continue;
				let o = `${e.correlationId}:${r}`, s = a.get(o);
				if (!s) {
					let n = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let c = J(n, d.getProp(String(i)), !1);
						try {
							s = t.serialize(c, e.type === `step` && r === `input`);
						} catch (t) {
							if (e.type === `step` && r === `input`) {
								let { message: n, hint: r } = h2(`step arguments`, t);
								e.serializationError = new le$1(n, {
									hint: r,
									cause: t
								});
								continue;
							}
							throw t;
						}
						a.set(o, s);
					} catch (e) {
						n.error = e, n.hasError = !0;
					} finally {
						Y(n);
					}
				}
				e[r] = s;
			}
		}
		return u;
	} catch (e) {
		i.error = e, i.hasError = !0;
	} finally {
		Y(i);
	}
}
function to(e, t, n = {}) {
	let r = {
		stack: [],
		error: void 0,
		hasError: !1
	};
	try {
		let i = J(r, e.global.getProp(`__replayHelpers`), !1), a = Q(e, J(r, i.getProp(`state`), !1));
		if (a === 1) {
			let n = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let r = J(n, e.global.getProp(`__workflowResult`), !1), a;
				try {
					a = t.serialize(r);
				} catch (e) {
					if (e instanceof Error && e.name === `LockSlotNotSerializableError`) {
						let { message: t, hint: n } = h2(`workflow return value`, e);
						throw new le$1(t, {
							hint: n,
							cause: e
						});
					}
					throw e;
				}
				let o = eo(e, t, i, !0);
				return e.dispose(), { completed: {
					result: a,
					...o.length > 0 ? { drainOperations: o } : {}
				} };
			} catch (e) {
				n.error = e, n.hasError = !0;
			} finally {
				Y(n);
			}
		}
		if (a === 2) {
			let n = {
				stack: [],
				error: void 0,
				hasError: !1
			};
			try {
				let r = J(n, e.global.getProp(`__workflowError`), !1), a = r.isString ? r.toString() : (() => {
					let t = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let n = J(t, i.getProp(`errorInfo`), !1), a = J(t, e.callFunction(n, e.undefined, r), !1);
						return e.dump(a);
					} catch (e) {
						t.error = e, t.hasError = !0;
					} finally {
						Y(t);
					}
				})(), o;
				if (!r.isString) {
					let n = {
						stack: [],
						error: void 0,
						hasError: !1
					};
					try {
						let i = J(n, r.getProp(`value`), !1);
						typeof a != `string` && no(e, i, a);
						try {
							o = t.serialize(i);
						} catch (e) {
							hm.warn(`QuickJS runtime: failed to serialize thrown workflow error`, { message: e instanceof Error ? e.message : String(e) });
						}
					} catch (e) {
						n.error = e, n.hasError = !0;
					} finally {
						Y(n);
					}
				}
				let s = typeof a == `string` ? { message: a } : {
					message: a.message,
					stack: a.stack || void 0,
					name: a.name || void 0,
					valueBytes: o
				};
				hm.error(`QuickJS runtime: workflow failed in VM`, {
					errorMessage: s.message,
					errorName: s.name,
					errorStack: s.stack
				});
				let c = eo(e, t, i, !0);
				return e.dispose(), { failed: {
					...s,
					...c.length > 0 ? { drainOperations: c } : {}
				} };
			} catch (e) {
				n.error = e, n.hasError = !0;
			} finally {
				Y(n);
			}
		}
		if (a === 3) {
			let r = eo(e, t, i, !1);
			return n.keepAliveOnSuspend || e.dispose(), { suspended: { pendingOperations: r } };
		}
		return e.dispose(), { failed: { message: `Workflow ended in unknown state` } };
	} catch (e) {
		r.error = e, r.hasError = !0;
	} finally {
		Y(r);
	}
}
function no(e, t, n) {
	let r = J$1(n.name, n.message);
	if (r !== void 0) try {
		let i = {
			stack: [],
			error: void 0,
			hasError: !1
		};
		try {
			let a = J(i, e.newString(r), !1);
			e.setProp(t, `message`, a);
			let o = J(i, t.getProp(`message`), !1);
			o.isString && o.toString() === r && (n.message = r);
		} catch (e) {
			i.error = e, i.hasError = !0;
		} finally {
			Y(i);
		}
	} catch {}
}
function ro(e, t, n) {
	let r = n, i, a;
	if (t instanceof G) {
		let o = e.dump(t.handle);
		t.handle.dispose(), r = o?.message ?? t.message ?? n, i = o?.stack ?? t.stack, a = o?.name ?? t.name;
	} else t instanceof Error && (r = t.message ?? n, i = t.stack, a = t.name);
	return e.dispose(), { failed: {
		message: J$1(a, r) ?? r,
		stack: i,
		name: a
	} };
}
function io(e) {
	let t = S$1();
	return () => Date.now() - e.start > t;
}
async function x(e) {
	let { world: t, runId: n, workflowRun: r, step: i, delaySeconds: a, namespace: o, nextTraceCarrier: y, purpose: c, wfdiag: l } = e, u = await y();
	await eo$1(t, sr$1(r.workflowName, o), {
		runId: n,
		stepId: i.correlationId,
		stepName: i.stepId,
		traceCarrier: u,
		requestedAt: /* @__PURE__ */ new Date(),
		runContext: sa$1(r)
	}, {
		idempotencyKey: c === `dispatch` ? ca$1(i.correlationId, i.stepId) : `${i.correlationId}:${c}`,
		...a && a > 0 ? { delaySeconds: a } : {}
	}), l(`step_queued`, {
		stepId: i.stepId,
		correlationId: i.correlationId,
		purpose: c,
		delaySeconds: a ?? 0
	});
}
async function e(e) {
	dr(e.quickjsBaseline, e.loadAsset);
	let { workflowCode: E, workflowName: S$2, workflowRun: w$2, preloadedEvents: T, preloadedEventsComplete: ua, preloadedCursor: da, runInput: eo, parentSpan: _$1, maxEventsLimit: D$1, deliveryAttempt: to, ownerMessageId: no, requestId: ro, namespace: O$2, waitContinuation: io } = e, ao = (e) => io?.correlationId === e ? io.attempt + 1 : 0, k$1 = e.nextTraceCarrier ?? (() => up()), A = await W$1(), j$2 = w$2.runId, oo = D(), so = ct$1(E), co = `inv_${Math.random().toString(36).slice(2, 10)}`, M$1 = (e, t) => {
		try {
			hm.debug(`QUICKJS_VM_DIAG`, {
				checkpoint: e,
				runId: j$2,
				invocationId: co,
				tElapsedMs: Math.round(D() - oo),
				...t
			});
		} catch {}
	};
	_$1?.setAttributes({ ...ui$1(`quickjs`) }), M$1(`enter`, {
		workflowName: S$2,
		deliveryAttempt: to,
		hasPreloadedEvents: Array.isArray(T) && T.length > 0,
		preloadedEventCount: T?.length ?? 0,
		hasRunInput: !!eo
	});
	let N = S$2, lo = await A.getEncryptionKeyForRun?.(w$2), P$2 = lo ? await r2(lo) : void 0, F$1 = A.experimental_snapshots, I = F$1 ? _(w$2, (e) => W$2(`snapshot-threshold:${e}`, () => hm.warn(`QuickJS runtime: invalid snapshot threshold, snapshotting disabled`, {
		workflowRunId: j$2,
		message: e
	}))) : 0, uo = I;
	I > 0 && !P$2 && !v() && (g$1(w$2) && W$2(`snapshot-unencrypted`, () => hm.warn(`QuickJS runtime: VM snapshotting is configured but this run has no encryption key; snapshots are disabled. Set WORKFLOW_SNAPSHOT_ALLOW_UNENCRYPTED=1 to store them unencrypted.`, { workflowRunId: j$2 })), I = 0);
	let L = null, R, es = !1, ts = D(), ns = ua === !0 && Array.isArray(T) && T.length < I;
	if (F$1 && !e.replayRecoveryReporter && I > 0 && !O$1(T) && !ns && !T$2.has(j$2)) try {
		let t = await F$1.load(j$2);
		if (t) {
			let n = t.metadata.formatVersion, r = Z$2(t.metadata);
			n !== 6 || t.metadata.rngDraws === void 0 || t.metadata.serdeRootPtr === void 0 || t.metadata.engineVersion !== `3.10.0` ? (R = `format_mismatch`, hm.warn(`QuickJS runtime: snapshot format/engine mismatch, falling back to full replay`, {
				workflowRunId: j$2,
				snapshotVersion: n,
				expectedVersion: 6,
				snapshotEngine: t.metadata.engineVersion,
				expectedEngine: "3.10.0"
			})) : r ? (R = `out_of_bounds`, hm.warn(`QuickJS runtime: snapshot metadata out of bounds, falling back to full replay`, {
				workflowRunId: j$2,
				message: r
			})) : L = {
				data: await $$1({
					runId: j$2,
					stored: t.data,
					metadata: t.metadata,
					encryptionKey: P$2,
					getDictionary: async () => O() ? ii(so, N, e.loadAsset) : void 0
				}),
				metadata: t.metadata
			}, es = !0;
		}
	} catch (e) {
		R = e instanceof Y$1 ? e.reason : `load_failed`, hm.warn(`QuickJS runtime: snapshot load failed, falling back to full replay`, {
			workflowRunId: j$2,
			reason: R,
			message: e?.message
		});
	}
	M$1(`snapshot_load`, {
		threshold: I,
		restored: !!L,
		eventsCursor: L?.metadata.eventsCursor ?? null
	});
	let z, rs = 0, is = L?.metadata.eventsCursor ?? null, as = !0, os = null, ss = L && ua && T && da ? M(T, L.metadata.eventCount) : void 0, cs = ss !== void 0 || !L && (ua === !0 && Array.isArray(T) && T.length > 0 || O$1(T));
	if (cs && T) z = ss ?? T, os = da ?? null;
	else {
		let e = await P$1(A, j$2, is);
		rs += e.pages, z = e.events, os = e.cursor, as = e.covered;
	}
	let ls = Math.round(D() - ts);
	await R$1(A, j$2, z);
	let us = as ? cs && T ? T.length : (L?.metadata.eventCount ?? 0) + z.length : void 0, B = new S(z, os, us), V = (t, n) => e.replayRecoveryReporter ? e.replayRecoveryReporter.withEventCreate(n, (e) => A.events.create(j$2, t, e)) : A.events.create(j$2, t, n), ds = async (e, t) => {
		let n = await V(e, {
			resolveData: "skip-step-inputs",
			...t,
			...B.snapshotParams()
		});
		if (typeof t?.sinceCursor == `string` && n.events !== void 0) {
			B.absorb({ event: n.event });
			let r = B.absorbDelta(t.sinceCursor, {
				events: n.events,
				cursor: n.cursor ?? null,
				hasMore: n.hasMore ?? !1
			});
			return M$1(`inline_delta_absorbed`, {
				eventType: e.eventType,
				events: n.events.length,
				hasMore: n.hasMore ?? !1,
				cursorAdvanced: r
			}), n;
		}
		return B.absorb(n, { deliverEvent: e.eventType === `wait_completed` }).truncated && hm.debug(`QuickJS runtime: dropped a truncated skipped-slot report`, {
			workflowRunId: j$2,
			eventType: e.eventType,
			eventId: n.event?.eventId,
			offered: n.events?.length ?? 0
		}), n;
	}, H = L?.metadata.eventCount ?? 0;
	if (D$1 !== void 0 && H + z.length >= D$1) throw new se$1(H + z.length, D$1);
	t0({
		runId: j$2,
		workflowName: S$2,
		eventCount: H + z.length,
		limit: D$1,
		isQuickJS: !0
	}), nv({
		runId: j$2,
		workflowName: S$2,
		events: z,
		partial: L !== null,
		eventCount: () => H + z.length
	}), fv({
		runId: j$2,
		workflowName: S$2,
		events: z
	}), _$1?.setAttributes({
		...fi(cs),
		...pi(z.length),
		...mi(rs)
	}), M$1(`events_fetched`, {
		eventCount: z.length,
		eventsFetchedPages: rs,
		usePreloaded: cs,
		eventTypes: z.reduce((e, t) => (e[t.eventType] = (e[t.eventType] ?? 0) + 1, e), {})
	});
	let ec = Date.now(), tc = new Set(z.filter((e) => e.eventType === `wait_completed`).map((e) => e.correlationId));
	for (let e of z) if (e.eventType === `wait_created` && e.correlationId && !tc.has(e.correlationId)) {
		let t = (`eventData` in e ? e.eventData : void 0)?.resumeAt;
		if (t && ec >= new Date(t).getTime()) try {
			let t = await ds({
				eventType: `wait_completed`,
				specVersion: 8,
				correlationId: e.correlationId
			});
			!B.tracking && t.event && z.push(t.event);
		} catch (e) {
			if (j.is(e)) continue;
			throw e;
		}
	}
	z.push(...B.takeContiguous());
	let nc = process.env.VERCEL_URL === void 0 ? await p1() : void 0;
	hm.debug(`QuickJS runtime: invoking VM`, {
		workflowRunId: j$2,
		workflowId: N,
		eventCount: z.length
	});
	let U, rc = 0, ic = D();
	try {
		U = await li({
			requireEventClaims: !0,
			loadAsset: e.loadAsset,
			workflowCode: so,
			workflowId: N,
			workflowRun: w$2,
			events: z,
			existingSnapshot: L,
			worldCapabilities: A.capabilities,
			encryptionKey: P$2,
			port: nc,
			runInput: eo
		}), rc = D() - ic;
	} catch (t) {
		if (!L || cn.is(t) || oe.is(t)) throw t;
		hm.warn(`QuickJS runtime: snapshot restore failed, falling back to full replay`, {
			workflowRunId: j$2,
			message: t?.message
		}), M$1(`snapshot_restore_failed`, { message: t?.message }), R = `restore_failed`, L = null, H = 0;
		let r = await P$1(A, j$2, null);
		rs += r.pages, z = r.events, B.markFed(z), r.covered ? B.setPosition(r.cursor, z.length) : B.advanceCursor(r.cursor), U = await li({
			requireEventClaims: !0,
			loadAsset: e.loadAsset,
			workflowCode: so,
			workflowId: N,
			workflowRun: w$2,
			events: z,
			worldCapabilities: A.capabilities,
			encryptionKey: P$2,
			port: nc,
			runInput: eo
		});
	}
	let W = U.result;
	e.replayRecoveryReporter?.activate();
	let ac = Math.round(ls + rc);
	L && hm.info(`QuickJS runtime: restored VM snapshot`, {
		workflowRunId: j$2,
		deltaEvents: z.length,
		loadMs: ls,
		restoreMs: ac
	}), U.phases && _$1?.setAttributes({
		...la$1(U.phases.wasmCompileMs),
		...ua$1(U.phases.baseline),
		...da$1(U.phases.baselineMs),
		...fa(U.phases.vmBootMs),
		...pa(U.phases.replayMs),
		...ma(U.phases.eventsReplayed)
	}), I > 0 && _$1?.setAttributes({
		..._i(!!L),
		...L ? {
			...ea$1(z.length),
			...na$1(ls),
			...ta$1(ac)
		} : {},
		...R ? aa$1(R) : {}
	}), hm.debug(`QuickJS runtime: VM returned`, {
		workflowRunId: j$2,
		completed: !!W.completed,
		suspended: !!W.suspended,
		failed: !!W.failed,
		pendingOpsCount: W.suspended?.pendingOperations?.length
	}), M$1(`vm_returned`, {
		outcome: W.completed ? `completed` : W.suspended ? `suspended` : W.failed ? `failed` : `unknown`,
		pendingOpsCount: W.suspended?.pendingOperations?.length ?? 0,
		pendingOpSummary: W.suspended?.pendingOperations?.map((e) => ({
			type: e.type,
			correlationId: e.correlationId,
			hasCreatedEvent: e.hasCreatedEvent,
			...e.type === `step` ? { stepId: e.stepId } : {}
		})),
		failureMessage: W.failed?.message,
		failureName: W.failed?.name
	});
	let G = /* @__PURE__ */ new Set();
	for (let e of z) e.eventId && G.add(e.eventId);
	let oc = [], sc = z.length, cc = /* @__PURE__ */ new Set(), K = /* @__PURE__ */ new Set(), lc = /* @__PURE__ */ new Set(), uc = /* @__PURE__ */ new Set(), q = /* @__PURE__ */ new Map(), dc = (e) => {
		for (let t of e) if (t.correlationId !== void 0) {
			if (t.eventType === `step_started`) {
				let e = `eventData` in t && t.eventData && `ownerMessageId` in t.eventData && typeof t.eventData.ownerMessageId == `string` ? t.eventData.ownerMessageId : void 0, n = q.get(t.correlationId);
				q.set(t.correlationId, {
					owner: e,
					startedAtMs: t.createdAt ? +new Date(t.createdAt) : void 0,
					sawRetrying: n?.sawRetrying ?? !1
				});
			} else if (t.eventType === `step_retrying`) {
				let e = q.get(t.correlationId);
				q.set(t.correlationId, {
					...e ?? {},
					sawRetrying: !0
				});
			}
		}
	};
	dc(z);
	let J = /* @__PURE__ */ new Set(), el = B$2(), Y = new o1(), tl = w$2.startedAt ? +w$2.startedAt : Date.now(), nl = w$2.attributes?.$rootRunId ?? j$2, rl = 0, il = !1, X = !1, Z, Q, al = async () => {
		let e = [], t = B.logCursor, n = 0, r = !1, i = !0;
		for (; i;) {
			let a = await A.events.list({
				runId: j$2,
				pagination: {
					sortOrder: `asc`,
					cursor: t ?? void 0,
					limit: 1e3
				},
				resolveData: "skip-step-inputs"
			});
			for (let t of a.data) t.eventId && G.has(t.eventId) || (t.eventId && G.add(t.eventId), e.push(t), oc.push(t));
			a.cursor ? (t = a.cursor, n += a.data.length) : a.data.length > 0 && (r = !0), i = a.data.length > 0 && a.cursor != null;
		}
		return B.advanceCursor(t, r ? void 0 : n), B.markFed(e), dc(e), e;
	}, ol = () => {
		let e = B.takeContiguous();
		for (let t of e) t.eventId && !G.has(t.eventId) && oc.push(t), t.eventId && G.add(t.eventId);
		return dc(e), e;
	};
	try {
		let e = 0;
		for (; W.suspended && !il && !Y.isExhausted();) {
			if (e++, D$1 !== void 0 && H + G.size >= D$1) throw new se$1(H + G.size, D$1);
			oc.length > 0 && nv({
				runId: j$2,
				workflowName: S$2,
				events: oc.splice(0),
				partial: !0,
				eventCount: () => H + G.size
			});
			let n = W.suspended.pendingOperations, r = n.filter((e) => e.type === `step` && !e.hasCreatedEvent && !cc.has(e.correlationId) && !K.has(e.correlationId)), i = r.filter((e) => !e.serializationError), a = el <= 0 ? [] : i.slice(0, el), o = new Set(a.map((e) => e.correlationId)), y = n.map((e) => e.type === `hook` && e.abortRequested && lc.has(e.correlationId) ? {
				...e,
				abortRequested: !1
			} : e);
			for (let e of n) e.type === `hook` && e.abortRequested && lc.add(e.correlationId);
			let c = i.slice(a.length), l = await w({
				eventSpecVersion: 8,
				stampCreations: !1,
				requeueOnHookConflict: !0,
				world: A,
				runId: j$2,
				workflowRun: w$2,
				encryptionKey: P$2,
				namespace: O$2,
				nextTraceCarrier: k$1,
				createEvent: ds,
				...B.tracking && typeof B.logCursor == `string` ? { deltaCursor: B.logCursor } : {},
				pendingOperations: y,
				skipStepCreation: o,
				finalizeUnserializableSteps: !0,
				wfdiag: M$1
			});
			if ((l.createdAttributeEvent || l.createdGetConflictHook) && (X = !0), l.failedSerializationStepCids.size > 0) {
				X = !0;
				for (let e of l.failedSerializationStepCids) cc.add(e);
			}
			await Promise.all(c.map((e) => (K.add(e.correlationId), x({
				world: A,
				runId: j$2,
				workflowRun: w$2,
				step: e,
				namespace: O$2,
				nextTraceCarrier: k$1,
				purpose: `dispatch`,
				wfdiag: M$1
			}))));
			let u = [];
			for (let e of n) {
				if (e.type !== `wait`) continue;
				let t = e;
				uc.has(t.correlationId) || new Date(t.resumeAt).getTime() - Date.now() > 0 || (uc.add(t.correlationId), u.push((async () => {
					try {
						await ds({
							eventType: `wait_completed`,
							specVersion: 8,
							correlationId: t.correlationId
						});
					} catch (e) {
						if (j.is(e)) return;
						throw e;
					}
				})()));
			}
			u.length > 0 && await Promise.all(u);
			{
				let t = ol(), n = t.length > 0 ? t : await al();
				if (n.length > 0) {
					X = !1, sc += n.length, W = await U.continueWithEvents(n), M$1(`inline_iteration`, {
						iteration: e,
						phase: `feed`,
						fedEvents: n.length,
						fedFrom: t.length > 0 ? `write-response` : `list`,
						outcome: W.completed ? `completed` : W.failed ? `failed` : `suspended`
					});
					continue;
				}
			}
			let ee = n.filter((e) => e.type === `step`), te = Date.now(), g;
			for (let e of ee) {
				if (!e.hasCreatedEvent || cc.has(e.correlationId) || K.has(e.correlationId)) continue;
				let t$1 = q.get(e.correlationId), n = t$1 !== void 0 && t$1.owner !== void 0 && !t$1.sawRetrying, r = 0;
				if (n && t$1.startedAtMs !== void 0) {
					let e = t();
					r = Math.min(e, Math.max(0, Math.ceil((t$1.startedAtMs + e * 1e3 - te) / 1e3)));
				}
				n && t$1.owner !== no && r > 0 ? (K.add(e.correlationId), await x({
					world: A,
					runId: j$2,
					workflowRun: w$2,
					step: e,
					delaySeconds: r,
					namespace: O$2,
					nextTraceCarrier: k$1,
					purpose: `backstop:${t$1.startedAtMs}`,
					wfdiag: M$1
				})) : (K.add(e.correlationId), await x({
					world: A,
					runId: j$2,
					workflowRun: w$2,
					step: e,
					namespace: O$2,
					nextTraceCarrier: k$1,
					purpose: `dispatch`,
					wfdiag: M$1
				}));
			}
			if (a.length === 0) break;
			for (let e of n) {
				if (e.type !== `wait`) continue;
				let t = e;
				if (J.has(t.correlationId) || uc.has(t.correlationId)) continue;
				let n = new Date(t.resumeAt).getTime() - Date.now(), r = Math.max(1, Math.ceil(n / 1e3));
				(!g || r < g.seconds) && (g = {
					correlationId: t.correlationId,
					seconds: r
				});
			}
			if (g) {
				J.add(g.correlationId);
				let e = ao(g.correlationId);
				await eo$1(A, sr$1(w$2.workflowName, O$2), {
					runId: j$2,
					traceCarrier: await k$1(),
					requestedAt: /* @__PURE__ */ new Date(),
					runSpecVersion: w$2.specVersion ?? 1,
					waitContinuation: {
						correlationId: g.correlationId,
						attempt: e
					}
				}, ty(g.seconds, g.correlationId, Date.now(), e)), M$1(`wait_continuation_scheduled`, {
					correlationId: g.correlationId,
					delaySeconds: g.seconds,
					attempt: e
				});
			}
			let ne = n.some((e) => e.type === `wait` && !uc.has(e.correlationId)), f = ee.length === 1 && r.length === 1 && a.length === 1 && !ne && B.tracking && typeof B.logCursor == `string` ? B.logCursor : void 0, p;
			Y.pause();
			try {
				p = await Promise.all(a.map((e) => H$1(j$2, e.correlationId, () => (async () => V$2({
					world: A,
					workflowRunId: j$2,
					workflowDeploymentId: w$2.deploymentId,
					workflowName: w$2.workflowName,
					workflowStartedAt: tl,
					requestId: ro,
					rootRunId: nl,
					stepId: e.correlationId,
					stepName: e.stepId,
					encryptionKey: P$2,
					runSpecVersion: w$2.specVersion,
					lazyStepInput: await c2(e.input, P$2),
					stateContext: e.input ? await U.inlineState?.forInput(e.input, () => au(j$2, P$2, e.input)) : void 0,
					ownerMessageId: no,
					authoritativeAttempt: 1,
					...f === void 0 ? {} : { inlineDeltaSinceCursor: f }
				}))(), { logLevel: `debug` })));
			} finally {
				Y.resume();
			}
			rl += a.length;
			for (let t = 0; t < a.length; t++) {
				let n = a[t], r = p[t];
				if (cc.add(n.correlationId), r.type === `completed` && r.inlineDelta !== void 0 && f !== void 0) {
					let t = B.absorbDelta(f, r.inlineDelta);
					M$1(`inline_delta_absorbed`, {
						iteration: e,
						correlationId: n.correlationId,
						events: r.inlineDelta.events.length,
						hasMore: r.inlineDelta.hasMore,
						cursorAdvanced: t
					});
				}
				r.type === `throttled` ? Q = Math.max(Q ?? 0, r.timeoutSeconds) : r.type === `retry` ? (K.add(n.correlationId), await x({
					world: A,
					runId: j$2,
					workflowRun: w$2,
					step: n,
					delaySeconds: r.timeoutSeconds,
					namespace: O$2,
					nextTraceCarrier: k$1,
					purpose: `retry:1`,
					wfdiag: M$1
				})) : r.type === `gone` && (il = !0);
			}
			if (M$1(`inline_steps_executed`, {
				iteration: e,
				count: a.length,
				outcomes: p.map((e) => e.type)
			}), Q !== void 0) break;
			let re = ol(), m = re.length > 0 ? re : await al();
			if (m.length === 0) {
				X = !0;
				break;
			}
			sc += m.length, W = await U.continueWithEvents(m), M$1(`inline_iteration`, {
				iteration: e,
				phase: `steps`,
				fedEvents: m.length,
				outcome: W.completed ? `completed` : W.failed ? `failed` : `suspended`,
				budgetExhausted: Y.isExhausted()
			});
		}
		I > 0 && W.suspended && j$1(j$2, !L && H + G.size < I);
		let n = B.logCursor, r = B.eventsThroughCursor;
		if (I > 0 && W.suspended && !il && sc >= I && n !== null && r !== void 0 && B.bufferedCount === 0 && !w$1.has(j$2)) try {
			(Z = {
				...U.snapshot(),
				eventsCursor: n,
				eventsThroughCursor: r,
				heapBytes: F(U)
			}).data.byteLength > 33554432 && (k(j$2), hm.warn(`QuickJS runtime: snapshot exceeds the size ceiling, skipping persist for the rest of this run`, {
				workflowRunId: j$2,
				plaintextBytes: Z.data.byteLength,
				maxBytes: 33554432
			}), Z = void 0);
		} catch (e) {
			hm.warn(`QuickJS runtime: snapshot capture failed`, {
				workflowRunId: j$2,
				message: e?.message
			});
		}
	} finally {
		U.dispose();
	}
	if (Z && F$1) {
		let t = Z, n = {
			eventsCursor: t.eventsCursor,
			createdAt: /* @__PURE__ */ new Date(),
			eventCount: t.eventsThroughCursor,
			rngDraws: t.rngDraws,
			lastUlid: t.lastUlid,
			serdeRootPtr: t.serdeRootPtr,
			clockMs: t.clockMs,
			engineVersion: t.engineVersion,
			formatVersion: 6,
			heapBytes: t.heapBytes
		};
		es = !0, ue$2(em(`workflow.quickjs.snapshot.save`, async (r) => {
			await new Promise((e) => setImmediate(e));
			let i = D(), a = O() && J$2() ? await ii(so, N, e.loadAsset).catch(G$1) : void 0;
			a && (n.baselineDigest = a.digest), n.plaintextBytes = t.data.byteLength;
			let o = await Q$1({
				runId: j$2,
				heap: t.data,
				metadata: n,
				encryptionKey: P$2,
				dictionary: a
			});
			await F$1.save(j$2, o, n);
			let y = await A.runs.get(j$2, { resolveData: `none` }).then((e) => e.status).catch(() => void 0), c = y === `completed` || y === `failed` || y === `cancelled`;
			c && await F$1.delete(j$2);
			let u = Math.round(D() - i);
			r?.setAttributes({
				...tr$1(j$2),
				...oa$1(u),
				...sa$2(t.data.byteLength),
				...ca$2(o.byteLength)
			}), M$1(`snapshot_saved`, {
				plaintextBytes: t.data.byteLength,
				storedBytes: o.byteLength,
				eventsCursor: t.eventsCursor,
				eventsProcessedSinceSnapshot: sc,
				rngDraws: t.rngDraws,
				durationMs: u,
				deletedForFinishedRun: c
			});
		}), (e) => {
			hm.warn(`QuickJS runtime: snapshot save failed`, {
				workflowRunId: j$2,
				message: e?.message
			});
		});
	}
	_$1?.setAttributes({ ...gi(rl) });
	let $ = () => {
		A$1(j$2), T$2.delete(j$2), F$1 && (es || uo > 0 && H + G.size >= uo) && ue$2(Promise.resolve().then(() => F$1.delete(j$2)), (e) => {
			hm.debug(`QuickJS runtime: snapshot delete failed`, {
				workflowRunId: j$2,
				message: e?.message
			});
		});
	};
	if (W.completed) {
		if (hm.info(`QuickJS runtime: workflow completed`, { workflowRunId: j$2 }), _$1?.setAttributes({ ...di$1(`completed`) }), W.completed.drainOperations?.length) try {
			await w({
				eventSpecVersion: 8,
				stampCreations: !1,
				requeueOnHookConflict: !0,
				world: A,
				runId: j$2,
				workflowRun: w$2,
				encryptionKey: P$2,
				namespace: O$2,
				nextTraceCarrier: k$1,
				createEvent: V,
				pendingOperations: W.completed.drainOperations,
				wfdiag: M$1
			});
		} catch (e) {
			hm.warn(`QuickJS runtime: terminal drain failed`, {
				workflowRunId: j$2,
				message: e?.message
			});
		}
		try {
			await V({
				eventType: `run_completed`,
				specVersion: 8,
				eventData: { output: await c2(W.completed.result, P$2) }
			}), M$1(`exit_completed`, { result: `run_completed_written` }), $();
		} catch (e) {
			if (j.is(e) || P.is(e)) {
				hm.warn(`Workflow already finished, skipping run_completed`, { workflowRunId: j$2 }), M$1(`exit_completed`, { result: `already_finished` }), $();
				return;
			}
			throw M$1(`exit_completed_error`, {
				errorName: e?.name,
				errorMessage: e?.message
			}), e;
		}
		await h_(A, w$2, S$2);
	} else if (W.suspended) {
		let { pendingOperations: e } = W.suspended;
		if (hm.info(`QuickJS runtime: workflow suspended`, {
			workflowRunId: j$2,
			inlineStepsExecuted: rl,
			pendingSteps: e.filter((e) => e.type === `step`).length,
			pendingWaits: e.filter((e) => e.type === `wait`).length,
			pendingOps: e.map((e) => ({
				type: e.type,
				correlationId: e.correlationId,
				hasCreatedEvent: e.hasCreatedEvent,
				...e.type === `step` ? { stepId: e.stepId } : {}
			}))
		}), _$1?.setAttributes({
			...di$1(`suspended`),
			...hi(e.length)
		}), il) {
			$(), M$1(`exit_suspended`, { action: `run_gone` });
			return;
		}
		if (Q !== void 0) {
			M$1(`exit_suspended`, {
				action: `throttled_step_deferred_replay`,
				timeoutSeconds: Q
			}), await eo$1(A, sr$1(w$2.workflowName, O$2), {
				runId: j$2,
				traceCarrier: await k$1(),
				requestedAt: /* @__PURE__ */ new Date(),
				runSpecVersion: w$2.specVersion ?? 1
			}, { delaySeconds: Q });
			return;
		}
		let t = async () => {
			await eo$1(A, sr$1(w$2.workflowName, O$2), {
				runId: j$2,
				traceCarrier: await k$1(),
				requestedAt: /* @__PURE__ */ new Date(),
				runSpecVersion: w$2.specVersion ?? 1
			});
		};
		if (Y.isExhausted()) {
			M$1(`exit_suspended`, { action: `budget_exhausted_requeue` }), await t();
			return;
		}
		let n, r = !1;
		for (let t of e) {
			if (t.type !== `wait`) continue;
			let e = t, i = new Date(e.resumeAt).getTime() - Date.now();
			if (i <= 0) r = !0;
			else if (!J.has(e.correlationId)) {
				let t = Math.max(1, Math.ceil(i / 1e3));
				(!n || t < n.seconds) && (n = {
					seconds: t,
					correlationId: e.correlationId
				});
			}
		}
		if (r) {
			M$1(`exit_suspended`, { action: `wait_elapsed_requeue` }), await t();
			return;
		}
		if (X) {
			M$1(`exit_suspended`, { action: `unread_self_write_requeue` }), await t();
			return;
		}
		if (n) {
			M$1(`exit_suspended`, {
				action: `schedule_wait_timeout`,
				timeoutSeconds: n.seconds,
				waitCorrelationId: n.correlationId
			}), J.add(n.correlationId);
			let e = ao(n.correlationId);
			await eo$1(A, sr$1(w$2.workflowName, O$2), {
				runId: j$2,
				traceCarrier: await k$1(),
				requestedAt: /* @__PURE__ */ new Date(),
				runSpecVersion: w$2.specVersion ?? 1,
				waitContinuation: {
					correlationId: n.correlationId,
					attempt: e
				}
			}, ty(n.seconds, n.correlationId, Date.now(), e));
			return;
		}
		M$1(`exit_suspended`, {
			action: `awaiting_external`,
			pendingOpsCount: e.length
		});
	} else if (W.failed) {
		let e = W.failed.stack;
		if (e) {
			let t = ie(S$2)?.moduleSpecifier || S$2;
			e = lt$1(e, t, E), e = lt$1(e, "workflow-bundle.js", E);
		}
		let t = W.failed.name === `WorkflowNotRegisteredError` ? new de$1(S$2) : W.failed.name === `Error` ? Error(W.failed.message) : Object.assign(Error(W.failed.message), { name: W.failed.name }), n = ta$2(t), o;
		if (hm.error(`QuickJS runtime: workflow failed`, {
			workflowRunId: j$2,
			errorName: W.failed.name,
			errorMessage: W.failed.message,
			errorStack: e,
			errorCode: n
		}), _$1?.setAttributes({ ...di$1(`failed`) }), W.failed.drainOperations?.length) try {
			await w({
				eventSpecVersion: 8,
				stampCreations: !1,
				requeueOnHookConflict: !0,
				world: A,
				runId: j$2,
				workflowRun: w$2,
				encryptionKey: P$2,
				namespace: O$2,
				nextTraceCarrier: k$1,
				createEvent: V,
				pendingOperations: W.failed.drainOperations,
				wfdiag: M$1
			});
		} catch (e) {
			hm.warn(`QuickJS runtime: terminal drain failed`, {
				workflowRunId: j$2,
				message: e?.message
			});
		}
		if (W.failed.valueBytes) try {
			let e = await n_(W.failed.valueBytes, j$2, void 0);
			if (e && typeof e == `object` && `stack` in e && typeof e.stack == `string`) {
				let t = ie(S$2)?.moduleSpecifier || S$2;
				e.stack = lt$1(lt$1(e.stack, t, E), "workflow-bundle.js", E);
			}
			let t = /* @__PURE__ */ new WeakSet(), n = e?.cause;
			for (; n && typeof n == `object` && !t.has(n);) {
				t.add(n);
				let e = n.stack;
				if (typeof e == `string`) {
					let t = ie(S$2)?.moduleSpecifier || S$2;
					n.stack = lt$1(lt$1(e, t, E), "workflow-bundle.js", E);
				}
				n = n.cause;
			}
			o = await t_(e, j$2, P$2);
		} catch (e) {
			hm.warn(`QuickJS runtime: failed to remap workflow error stack, passing VM bytes through`, {
				workflowRunId: j$2,
				message: e?.message
			}), o = await lh(W.failed.valueBytes, P$2);
		}
		else {
			e && (t.stack = e);
			try {
				o = await t_(t, j$2, P$2);
			} catch (e) {
				hm.warn(`QuickJS runtime: failed to dehydrate run error, falling back to bare Error`, {
					workflowRunId: j$2,
					message: e?.message
				}), o = await t_(Object.assign(Error(W.failed.message), { name: W.failed.name }), j$2, P$2);
			}
		}
		try {
			await V({
				eventType: `run_failed`,
				specVersion: 8,
				eventData: {
					error: o,
					errorCode: n
				}
			}), $();
		} catch (e) {
			if (j.is(e) || P.is(e)) {
				hm.warn(`Workflow already finished, skipping run_failed`, { workflowRunId: j$2 }), M$1(`exit_failed`, { result: `already_finished` }), $();
				return;
			}
			throw M$1(`exit_failed_error`, {
				errorName: e?.name,
				errorMessage: e?.message
			}), e;
		}
		await g_(A, w$2, S$2, o, P$2, n), M$1(`exit_failed`, { result: `run_failed_written` });
	}
}
export { e };
