import { A, E, _c, _n, _v, ac$1 as ac, al, am as am$1, am$1 as am, c$1 as c, cc, cf, cg, dc, el, em, ey, fc, gc, h2, hc, hm, il, ip, lc$1 as lc, lg, li, lu, mc, mm, nl, nu, ny, oc$1 as oc, of, ol, oo, pc, r as r$1, rl, rp, sc, sf, sg, sl, tf, tl$1 as tl, tr, ty, uc, ug } from "./eve163.mjs";
import { l, t as t$1 } from "./eve165.mjs";
import { _s, ac as ac$1, ay, cc as cc$1, cy, d1, ds, f1, fs, hv, iy, ny as ny$1, p1, rc, ry, sc as sc$1, t1, us, uy, y } from "./eve195.mjs";
import { ue } from "./eve166.mjs";
import { t as t$2 } from "./eve198.mjs";
import { types } from "node:util";
import { B as B$1, P, R, V as V$1, b, j, le, rt } from "./eve162.mjs";
import de from "node:assert/strict";
function t() {
	return c(`WORKFLOW_INLINE_OWNERSHIP_LEASE_SECONDS`, 860, {
		integer: !0,
		min: 1,
		max: 900
	});
}
function n() {
	return c(`WORKFLOW_PRECONDITION_MAX_INPROCESS_RESTARTS`, 3, { integer: !0 });
}
function r() {
	return c(`WORKFLOW_PRECONDITION_MAX_REINVOCATIONS`, 5, { integer: !0 });
}
function z() {
	return c(`WORKFLOW_PRECONDITION_REINVOKE_DELAY_SECONDS`, 2, { integer: !0 });
}
function B() {
	let e = E();
	return e === 0 ? 3 : e;
}
async function V(e) {
	let { world: t, workflowRunId: n, workflowName: r, workflowStartedAt: D, stepId: A$1, stepName: M } = e, z = !!process.env.VERCEL_URL, B = (e.runSpecVersion ?? 0) >= 5, V = e.replayRecoveryReporter ?? t$2.inert(), H = async (e, r) => V.withEventCreate(li(r), (r) => t.events.create(n, e, r)), ri = {
		computeInstanceId: t1(),
		...e.requestId ? { requestId: e.requestId } : {}
	}, U = `step.execute ${r$1(M)}`;
	return em(U, {}, async (_) => {
		if (_?.setAttributes({
			...ac(M),
			..._n(r),
			...tr(n),
			...oc(A$1)
		}), de(!(e.lazyStepInput !== void 0 && e.preclaimedStart), `executeStep: lazyStepInput and preclaimedStart are mutually exclusive`), e.preclaimedStart && e.preclaimedStart.owned === !1) return hm.debug(`Pre-claimed step start lost, skipping`, {
			stepName: M,
			stepId: A$1,
			workflowRunId: n
		}), _?.setAttributes({
			...gc(!0),
			..._c(`running`)
		}), { type: `skipped` };
		let O = oo(t, n), L = l(M);
		if (!L || typeof L != `function`) {
			let t = `Step "${M}" is not registered in the current deployment. This usually indicates a build or bundling issue that caused the step to not be included in the deployment.`;
			if (hm.error(`Step function not registered, failing step`, {
				workflowRunId: n,
				stepName: M,
				stepId: A$1
			}), e.lazyStepInput !== void 0) try {
				e.runReadyBarrier && await e.runReadyBarrier.catch(() => {}), await H({
					eventType: `step_started`,
					specVersion: 8,
					correlationId: A$1,
					eventData: {
						stepName: M,
						workflowName: r,
						input: e.lazyStepInput,
						...e.ownerMessageId === void 0 ? {} : { ownerMessageId: e.ownerMessageId }
					}
				}, ri);
			} catch (e) {
				if (j.is(e)) return { type: `skipped` };
				if (P.is(e)) return { type: `gone` };
				throw e;
			}
			try {
				await H({
					eventType: `step_failed`,
					specVersion: 8,
					correlationId: A$1,
					eventData: {
						stepName: M,
						error: await lg(new B$1(t), n, await O(), [], globalThis, B)
					}
				});
			} catch (e) {
				if (j.is(e)) return { type: `skipped` };
				throw e;
			}
			return _?.setAttributes({
				...cc(`failed`),
				...il(!0)
			}), { type: `failed` };
		}
		let N = L.maxRetries ?? 3;
		if (_?.setAttributes({ ...lc(N) }), e.authoritativeAttempt !== void 0 && e.authoritativeAttempt > N + 1) {
			let t = `Step "${M}" exceeded max retries (${N} ${t$1(`retry`, `retries`, N)})`;
			mm.error(`Step exceeded max retries`, {
				workflowRunId: n,
				stepName: M,
				stepId: A$1,
				attempt: e.authoritativeAttempt,
				maxRetries: N
			});
			try {
				await H({
					eventType: `step_failed`,
					specVersion: 8,
					correlationId: A$1,
					eventData: {
						stepName: M,
						error: await lg(new B$1(t), n, await O(), [], globalThis, B)
					}
				});
			} catch (e) {
				if (j.is(e)) return hm.info(`Tried failing step for exceeded retries, but step has already finished.`, {
					workflowRunId: n,
					stepId: A$1,
					stepName: M,
					message: e instanceof Error ? e.message : String(e)
				}), { type: `skipped` };
				if (P.is(e)) return { type: `gone` };
				throw e;
			}
			return _?.setAttributes({
				...cc(`failed`),
				...al(!0)
			}), { type: `failed` };
		}
		let V = (e) => {
			if (rt.is(e)) {
				let t = Math.max(1, typeof e.retryAfter == `number` ? e.retryAfter : 1);
				return hm.info(`Throttled on step_started, deferring`, { retryAfterSeconds: t }), {
					type: `throttled`,
					timeoutSeconds: t
				};
			}
			if (P.is(e)) return hm.info(`Workflow run "${n}" has already completed, skipping step "${A$1}": ${e.message}`), { type: `gone` };
			if (j.is(e)) return hm.debug(`Step in terminal state, skipping`, {
				stepName: M,
				stepId: A$1,
				workflowRunId: n,
				error: e instanceof Error ? e.message : String(e)
			}), _?.setAttributes({
				...gc(!0),
				..._c(`completed`)
			}), { type: `skipped` };
			if (R.is(e)) {
				let t = Math.max(1, e.retryAfter ?? 1);
				return hm.debug(`Step retryAfter timestamp not yet reached`, {
					stepName: M,
					stepId: A$1,
					timeoutSeconds: t
				}), {
					type: `retry`,
					timeoutSeconds: t
				};
			}
		}, U = e.preclaimedStart === void 0 && e.lazyStepInput !== void 0 && e.suppressOptimisticStart !== !0 && (function() {
			let e = process.env.WORKFLOW_OPTIMISTIC_INLINE_START;
			return e === void 0 || e === `` ? !1 : e === `1` || e.toLowerCase() === `true`;
		}() || e.forceOptimisticStart === !0 && !A());
		e.preclaimedStart ? _?.setAttributes(hc(`batch_preclaimed`)) : e.lazyStepInput !== void 0 && _?.setAttributes(hc(U ? `optimistic` : `awaited`));
		let W, ii = ri, G, K, q, ai = async () => {
			if (!q) return;
			let e = await q;
			if (e.ok) return;
			let t = V(e.err);
			if (!t) throw e.err;
			return t;
		};
		if (e.preclaimedStart?.owned) W = e.preclaimedStart.step, G = e.preclaimedStart.batchPostSentAtMs, K = e.preclaimedStart.claimCompletedAtMs, e.onStartSettled?.();
		else if (U) {
			q = (e.runReadyBarrier ?? Promise.resolve()).then(() => (G = Date.now(), H({
				eventType: `step_started`,
				specVersion: 8,
				correlationId: A$1,
				eventData: {
					stepName: M,
					workflowName: r,
					input: e.lazyStepInput,
					...e.ownerMessageId === void 0 ? {} : { ownerMessageId: e.ownerMessageId }
				}
			}, ii))).then(() => ({ ok: !0 }), (e) => ({
				ok: !1,
				err: e
			})), e.onStartSettled && q.then(e.onStartSettled);
			let t = /* @__PURE__ */ new Date();
			W = {
				runId: n,
				stepId: A$1,
				stepName: M,
				status: `running`,
				input: e.lazyStepInput,
				attempt: 1,
				startedAt: t,
				createdAt: t,
				updatedAt: t
			};
		} else try {
			let t = e.ownerMessageId === void 0 ? {} : { ownerMessageId: e.ownerMessageId };
			e.runReadyBarrier && await e.runReadyBarrier.catch(() => {}), G = Date.now();
			let i = await H({
				eventType: `step_started`,
				specVersion: 8,
				correlationId: A$1,
				eventData: e.lazyStepInput === void 0 ? {
					stepName: M,
					...t
				} : {
					stepName: M,
					workflowName: r,
					input: e.lazyStepInput,
					...t
				}
			}, ii);
			if (K = Date.now(), e.onStartSettled?.(), !i.step) throw new b(`step_started for step "${A$1}" of run "${n}" returned no step entity`);
			W = i.step;
		} catch (t) {
			e.onStartSettled?.();
			let n = V(t);
			if (n) return n;
			throw t;
		}
		hm.debug(`Step execution details`, {
			stepName: M,
			stepId: W.stepId,
			status: W.status,
			attempt: W.attempt
		}), _?.setAttributes({ ...cc(W.status) });
		let J;
		if (W.attempt > N + 1 && W.error) {
			let e = W.attempt - 1, t = `Step "${M}" exceeded max retries (${e} ${t$1(`retry`, `retries`, e)})`;
			mm.error(`Step exceeded max retries`, {
				workflowRunId: n,
				stepName: M,
				retryCount: e
			});
			let r = new B$1(t);
			if (W.error != null) try {
				r.cause = await ug(W.error, n, await O());
			} catch {}
			try {
				await H({
					eventType: `step_failed`,
					specVersion: 8,
					correlationId: A$1,
					eventData: {
						stepName: M,
						error: await lg(r, n, await O(), [], globalThis, B)
					}
				});
			} catch (e) {
				if (j.is(e)) return hm.info(`Tried failing step, but step has already finished.`, {
					workflowRunId: n,
					stepId: A$1,
					stepName: M,
					message: e.message
				}), { type: `skipped` };
				throw e;
			}
			return _?.setAttributes({
				...cc(`failed`),
				...al(!0)
			}), { type: `failed` };
		}
		let Y = [], X = [], Z = [], Q = !0, $, oi = () => {
			if (!$ || $.rsfs !== void 0) return;
			let t = e.latencyTracking?.rsfsAnchorMs;
			t !== void 0 && G !== void 0 && ($.rsfs = Math.max(0, G - t), _ && _.setAttributes({ ...fc($.rsfs) }));
		}, si;
		try {
			let E = W.attempt;
			if (!W.startedAt) throw new b(`Step "${A$1}" has no "startedAt" timestamp`);
			let ee = W.startedAt, f = e.encryptionKey ?? await O(), p = e.stateContext ?? _v(W.input), m = await em(`step.hydrate`, {}, async (t) => {
				let r = Date.now(), E = await sg(W.input, n, f, X, globalThis, {}, e.workflowDeploymentId, Z, U ? e.runReadyBarrier : void 0, p);
				p = _v(E) ?? p;
				let o = Date.now() - r;
				return t?.setAttributes({
					...ey(p),
					...el(E.args.length),
					...of(o)
				}), E;
			});
			if (cy(m)) {
				let { message: e, hint: t } = h2(`step arguments`, void 0);
				throw new le(e, { hint: t });
			}
			let h = m.args, g = m.thisVal ?? null, v = y(z ? `https://${process.env.VERCEL_URL}` : `http://localhost:${await p1() ?? 3e3}`), y$1, b$1 = !1, x = Date.now();
			($ = hv({
				tracking: e.latencyTracking,
				stepCodeStartedAtMs: x,
				attempt: E,
				lazyStepStart: e.lazyStepInput !== void 0,
				optimisticStart: U,
				preclaimedStart: e.preclaimedStart !== void 0,
				stepStartPostSentAtMs: G
			})) && _?.setAttributes({
				...$.ttfs === void 0 ? {} : uc($.ttfs),
				...$.stso === void 0 ? {} : dc($.stso),
				...$.rsfs === void 0 ? {} : fc($.rsfs),
				...$.finalSchedulingReplay === void 0 ? {} : pc($.finalSchedulingReplay),
				...mc($.optimizations ?? [])
			});
			let ae = () => {
				let t = e.resumeTracking;
				if (!t || t.reported) return;
				let n = d1({
					tracking: t,
					attempt: E,
					stepClaimStartedAtMs: G,
					stepClaimCompletedAtMs: K,
					stepCodeStartedAtMs: Date.now()
				});
				n && (t.reported = !0, _?.setAttributes(n));
			}, S = `ok`, C = performance.now();
			try {
				J = await em(`step.execute`, {}, async () => await lu.run({
					stepMetadata: {
						stepName: M,
						stepId: A$1,
						stepStartedAt: /* @__PURE__ */ new Date(+ee),
						attempt: E,
						maxAttempts: N + 1
					},
					workflowMetadata: {
						workflowName: r,
						workflowRunId: n,
						workflowStartedAt: /* @__PURE__ */ new Date(+D),
						url: v,
						features: { encryption: !!f }
					},
					workflowDeploymentId: e.workflowDeploymentId,
					rootRunId: e.rootRunId,
					ops: X,
					preCompletionOps: Y,
					streamStates: Z,
					closureVars: m.closureVars,
					encryptionKey: f,
					runReadyBarrier: U ? e.runReadyBarrier?.then(() => {}, () => {}) : void 0,
					runSpecVersion: e.runSpecVersion
				}, () => (ae(), t.telemetry?.recordStepExecution?.(A$1), L.apply(g, h))));
			} catch (e) {
				S = `error`, y$1 = e, b$1 = !0;
			} finally {
				iy(Z), am(performance.now() - C, S);
			}
			let oe = Date.now() - x;
			if (am$1(...h, g, m.closureVars), b$1) throw await ry(Z).catch((e) => {
				hm.warn(`Failed to drain released streams after step error`, {
					workflowRunId: n,
					stepId: A$1,
					error: e instanceof Error ? e.message : String(e)
				});
			}), y$1;
			if (_?.setAttributes({ ...sf(oe) }), J = await em(`step.dehydrate`, {}, async (t) => {
				let r = Date.now(), i = ty(p), E = await cg(J, n, f, X, globalThis, !1, !1, B, U ? e.runReadyBarrier : void 0, X, !0, p), k = Date.now() - r;
				return t?.setAttributes({
					...ny(p, i),
					...cf(k),
					...tl(typeof E)
				}), E;
			}), X.length > 0) {
				let e = ay(X, Z, (e) => {
					hm.warn(`Step body handled a stream write failure; completing the step`, {
						workflowRunId: n,
						stepId: A$1,
						error: e instanceof Error ? e.message : String(e)
					});
				}), t = Promise.all(e);
				ue(t, (e) => {
					hm.warn(`Background flush of step stream ops failed`, {
						workflowRunId: n,
						stepId: A$1,
						error: e instanceof Error ? e.message : String(e)
					});
				}), Q = !1;
				let r = Promise.race([t.then(() => {
					Q = !0;
				}, (e) => {
					if (ny$1(e)) Q = !0;
					else throw e;
				}), new Promise((e) => setTimeout(e, 500))]);
				r.catch(() => {}), await ry(Z), await r;
			}
			if (U) {
				let e = await ai();
				if (e) return e;
				oi();
			}
			Y.length > 0 && await Promise.all(Y).catch(() => {});
		} catch (e) {
			if (sc$1(e), nu.is(e)) throw e;
			if (U) {
				let e = await ai();
				if (e) return e;
				oi();
			}
			Y.length > 0 && await Promise.all(Y).catch(() => {});
			let t = _s(e), r = await cc$1(t), i = r.stack || fs(t) || ``, o = `unwrapped` in r ? _s(r.unwrapped) : t, k = {
				...rc(o),
				stack: i
			}, P$1 = async (e, t) => {
				let r = await O();
				return ac$1(e, t, (e) => lg(e, n, r, [], globalThis, B), (e) => mm.warn(`Step error could not be serialized, recording it as plain errors`, {
					workflowRunId: n,
					stepName: M,
					message: ds(e)
				}));
			};
			o instanceof Error && _?.recordException?.(o);
			let l = B$1.is(o);
			if (_?.setAttributes({
				...nl(us(o)),
				...rl(r.message),
				...tf(us(o)),
				...ip(l ? `fatal` : V$1.is(o) ? `retryable` : `transient`),
				...rp(!l)
			}), P.is(e)) return mm.info(`Workflow run already completed, skipping step`, {
				workflowRunId: n,
				stepId: A$1,
				message: e.message
			}), { type: `gone` };
			if (l) {
				mm.error(`Encountered FatalError while executing step, bubbling up to parent workflow`, {
					workflowRunId: n,
					stepName: M,
					errorStack: i
				}), types.isNativeError(o) && i && f1(o, i);
				try {
					await H({
						eventType: `step_failed`,
						specVersion: 8,
						correlationId: A$1,
						eventData: {
							stepName: M,
							error: await P$1(o, k),
							...$
						}
					}, { afterStepBody: !0 });
				} catch (e) {
					if (j.is(e)) return hm.info(`Tried failing step, but step has already finished.`, {
						workflowRunId: n,
						stepId: A$1,
						stepName: M,
						message: e.message
					}), { type: `skipped` };
					throw e;
				}
				return _?.setAttributes({
					...cc(`failed`),
					...il(!0)
				}), { type: `failed` };
			}
			let u = W.attempt;
			if (_?.setAttributes({
				...sc(u),
				...lc(N)
			}), u >= N + 1) {
				let e = W.attempt - 1;
				mm.error(`Max retries reached, bubbling error to parent workflow`, {
					workflowRunId: n,
					stepName: M,
					attempt: W.attempt,
					retryCount: e,
					errorStack: i
				});
				let t = `Step "${M}" failed after ${N} ${t$1(`retry`, `retries`, N)}: ${r.message}`, E = new B$1(t);
				E.cause = o, i && (E.stack = i);
				try {
					await H({
						eventType: `step_failed`,
						specVersion: 8,
						correlationId: A$1,
						eventData: {
							stepName: M,
							error: await P$1(E, {
								name: E.name,
								message: t,
								stack: i
							}),
							...$
						}
					}, { afterStepBody: !0 });
				} catch (e) {
					if (j.is(e)) return hm.info(`Tried failing step, but step has already finished.`, {
						workflowRunId: n,
						stepId: A$1,
						stepName: M,
						message: e.message
					}), { type: `skipped` };
					throw e;
				}
				return _?.setAttributes({
					...cc(`failed`),
					...al(!0)
				}), { type: `failed` };
			}
			V$1.is(o) ? mm.info(`Encountered RetryableError, step will be retried`, {
				workflowRunId: n,
				stepName: M,
				attempt: u,
				message: o.message
			}) : mm.info(`Encountered Error, step will be retried`, {
				workflowRunId: n,
				stepName: M,
				attempt: u,
				errorStack: i
			}), types.isNativeError(o) && i && f1(o, i);
			try {
				await H({
					eventType: `step_retrying`,
					specVersion: 8,
					correlationId: A$1,
					eventData: {
						stepName: M,
						error: await P$1(o, k),
						...V$1.is(o) && { retryAfter: o.retryAfter }
					}
				});
			} catch (e) {
				if (j.is(e)) return hm.info(`Tried retrying step, but step has already finished.`, {
					workflowRunId: n,
					stepId: A$1,
					stepName: M,
					message: e.message
				}), { type: `skipped` };
				throw e;
			}
			let d = Math.max(1, V$1.is(o) ? Math.ceil((+o.retryAfter.getTime() - Date.now()) / 1e3) : 1);
			return _?.setAttributes({
				...ol(d),
				...sl(!0)
			}), {
				type: `retry`,
				timeoutSeconds: d
			};
		}
		try {
			si = await H({
				eventType: `step_completed`,
				specVersion: 8,
				correlationId: A$1,
				eventData: {
					stepName: M,
					workflowName: r,
					result: J,
					...$
				}
			}, e.inlineDeltaSinceCursor === void 0 ? void 0 : { sinceCursor: e.inlineDeltaSinceCursor });
		} catch (e) {
			if (j.is(e)) return hm.info(`Tried completing step, but step has already finished.`, {
				workflowRunId: n,
				stepId: A$1,
				stepName: M,
				message: e.message
			}), { type: `skipped` };
			if (P.is(e)) return mm.info(`Workflow run already completed, skipping step`, {
				workflowRunId: n,
				stepId: A$1,
				message: e.message
			}), { type: `gone` };
			throw e;
		}
		let ci = function(e, t) {
			if (t && e.events && e.cursor !== void 0) return {
				events: e.events,
				cursor: e.cursor,
				hasMore: e.hasMore ?? !1
			};
		}(si, e.inlineDeltaSinceCursor !== void 0);
		return _?.setAttributes({
			...cc(`completed`),
			...tl(typeof J)
		}), X.length > 0 && mm.debug(`Step has pending ops`, {
			workflowRunId: n,
			stepName: M,
			opsCount: X.length
		}), {
			type: `completed`,
			hasPendingOps: !Q,
			inlineDelta: ci
		};
	});
}
function H(e, t, n, r = {}) {
	return uy(e, t, n, async (e) => e?.settled.type === `retry` && r.carryFoldedRetry && e.state.publishedAfter && !e.state.carried ? (e.state.carried = !0, await e.state.publishedAfter, e.settled) : { type: `skipped` }, r.logLevel, (e) => e.type === `skipped`, {
		publishedAfter: r.retryPublishedUnderDispatchKeyAfter,
		carried: !1
	});
}
export { B, H, V, n, r, t, z };
