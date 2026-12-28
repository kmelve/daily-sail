import { _enum, _instanceof, discriminatedUnion, literal, object, string } from "./zod4.mjs";
import { f as f$1, l } from "./eve147.mjs";
import { A, P as P$1, b, g as g$1, m, tt as tt$1, w } from "./eve162.mjs";
import { P$1 as P$2, T as T$1, _n, au$1 as au, ce$1, cg, cl$1 as cl, cu, dn, em, eo$2 as eo, fm, hm, ic$1 as ic, ll$1 as ll, lu, lu$1, mh, n2, nd$1 as nd, ne as ne$1, no$1 as no, ot as ot$1, ou, r2, sg, sr, st as st$1, su, tr, uu$1 as uu } from "./eve163.mjs";
const N = [25, 100];
function P(e, t) {
	if (t?.(e)) return !1;
	let n = e ?? {}, r = n.status ?? n.statusCode;
	if (typeof r == `number`) return r >= 500 || r === 408 || r === 429;
	let i = e?.name;
	return i !== `BadRequestError` && i !== `UnauthorizedError` && i !== `ForbiddenError`;
}
async function F(e, t) {
	let n;
	for (let r = 0; r <= N.length; r++) try {
		await e();
		return;
	} catch (e) {
		if (n = e, !P(e, t)) break;
		let i = N[r];
		i !== void 0 && await new Promise((e) => setTimeout(e, i));
	}
	throw A.is(n) ? new b(`The hook resume was committed, but its workflow wake could not be published`, { cause: n }) : n;
}
async function I(e, t, n) {
	let r = n.claimedFrom;
	if (!r || r.runId === t) return `skipped`;
	if (r.workflowName === void 0) return hm.warn(`Force-claimed a hook from a run whose workflow name is unknown; not waking it`, {
		workflowRunId: t,
		victimRunId: r.runId
	}), `skipped`;
	try {
		return await F(() => e.queue(sr(r.workflowName), {
			runId: r.runId,
			...r.runSpecVersion !== void 0 && { runSpecVersion: r.runSpecVersion }
		}, {
			...r.deploymentId !== void 0 && { deploymentId: r.deploymentId },
			specVersion: r.runSpecVersion ?? 1,
			...(r.runSpecVersion ?? 1) < 9 && { idempotencyKey: `hook-force-claim-${n.hookId}` }
		}), e.isDeploymentUnavailableError?.bind(e)), `published`;
	} catch (e) {
		return hm.error(`Force-claimed a hook token but could not wake the run it was taken from; it will read the disposal on its next invocation`, {
			workflowRunId: t,
			victimRunId: r.runId,
			error: e instanceof Error ? e.message : String(e)
		}), `failed`;
	}
}
function L(e, t = Date.now()) {
	let n = [];
	if (!e) return n;
	for (let r of e) {
		if (r.eventType !== `hook_created` || r.eventData?.forceClaimedFrom === void 0) continue;
		let e = new Date(r.createdAt).getTime();
		(Number.isNaN(e) || t - e < 864e5) && n.push(r);
	}
	return n;
}
async function R(e, t, n, r = {}) {
	let { alreadyWoken: i } = r, a = L(n, r.nowMs).filter((e) => {
		let n = e.eventData.forceClaimedFrom;
		return n.runId !== t && n.workflowName !== void 0 && !i?.has(e.correlationId);
	});
	a.length !== 0 && await Promise.all(a.map(async (n) => {
		i?.add(n.correlationId);
		let r = n.eventData.forceClaimedFrom, a = await I(e, t, {
			hookId: n.correlationId,
			claimedFrom: r
		});
		hm.debug(`Republished the wake of a force-claimed hook victim`, {
			workflowRunId: t,
			hookId: n.correlationId,
			victimRunId: r.runId,
			victimWake: a
		});
	}));
}
function z(e, t = 8) {
	return Math.min(11, e ?? t);
}
const B = object({
	type: literal(`hook_resume`),
	version: literal(1),
	hookId: string(),
	token: string(),
	payload: _instanceof(Uint8Array)
}), ce = discriminatedUnion(`status`, [object({ status: literal(`accepted`) }), object({
	status: literal(`rejected`),
	code: _enum([`HOOK_NOT_FOUND`, `INVALID_INPUT`])
})]);
async function V(e, t, n, r) {
	let a = B.safeParse(r);
	if (!a.success || !n) throw new g$1(`Invalid invocation input`, {
		status: 400,
		code: `INVALID_INPUT`
	});
	let o = a.data, v = Buffer.from(await crypto.subtle.digest(`SHA-256`, o.payload)).toString(`hex`), A$1;
	try {
		let n = await e.hooks.get(o.hookId);
		if (n.runId !== t || n.token !== o.token) throw new A(o.token);
		let r = await e.runs.get(t, { resolveData: `none` });
		if (A$1 = r.specVersion, eo(r.status)) throw new A(o.token);
	} catch (r) {
		if (!H(r)) throw r;
		let i = await e.runs.get(t, { resolveData: `none` });
		if (A$1 = i.specVersion, i.expiredAt || eo(i.status) && ce$1(i.attributes).mode === `none`) throw new g$1(`Invocation data has expired under the run retention policy`, {
			status: 410,
			code: `INVOCATION_DATA_EXPIRED`
		});
		if (!e.capabilities?.hookResumeDedup || !await le(e, t, o.hookId, n)) throw r;
	}
	return await e.events.create(t, {
		eventType: `hook_received`,
		correlationId: o.hookId,
		specVersion: z(A$1),
		eventData: {
			token: o.token,
			payload: o.payload
		}
	}, {
		inBand: !1,
		...e.capabilities?.hookResumeDedup ? {
			resumeId: n,
			resumePayloadDigest: v
		} : {}
	}), { status: `accepted` };
}
function H(e) {
	return A.is(e) || P$1.is(e) || tt$1.is(e);
}
async function le(e, t, n, r) {
	let i = null;
	do {
		let a = await e.events.listByCorrelationId({
			runId: t,
			correlationId: n,
			resolveData: `none`,
			pagination: {
				limit: 100,
				...i ? { cursor: i } : {}
			}
		});
		if (a.data.some((e) => e.eventType === `hook_received` && e.resumeId === r)) return !0;
		i = a.hasMore ? a.cursor : null;
	} while (i);
	return !1;
}
var T = class {
	revision = 0;
	listeners = /* @__PURE__ */ new Set();
	notify() {
		this.revision++;
		for (let e of this.listeners) e();
	}
	async waitForActivity(e, t = 100) {
		return this.revision !== e || (await new Promise((e) => {
			let n = () => {
				clearTimeout(r), this.listeners.delete(n), e();
			}, r = setTimeout(n, t);
			this.listeners.add(n);
		}), this.revision !== e);
	}
};
function f(e) {
	return (t) => {
		let n = /* @__PURE__ */ new Map();
		return async (r, i) => {
			if (ll.safeParse(r).success) return t(r, i);
			let a = cl.safeParse(r);
			if (!e.capabilities?.invoke || !a.success || a.data.stepId) return t(r, i);
			let o = a.data, u = n.get(o.runId);
			u || (u = {
				activity: new T(),
				admission: Promise.resolve(),
				references: 0
			}, n.set(o.runId, u));
			let c = u;
			c.references++;
			try {
				if (o.invoke) {
					if (!o.requestId) throw new b(`Invocation requestId is required`);
					let t = o.requestId, n = c.admission.then(() => em(`workflow.invoke.receive`, async (n) => {
						n?.setAttributes({
							...tr(o.runId),
							"workflow.invocation.id": t
						});
						let r = await V(e, o.runId, t, o.input);
						return r.status === `accepted` && c.activity.notify(), r;
					}));
					return c.admission = n.catch(() => {}), await n;
				}
				if (c.execution) return await c.execution;
				let n = t(r, i, c.activity);
				c.execution = n;
				try {
					return await n;
				} finally {
					c.execution === n && (c.execution = void 0);
				}
			} finally {
				c.references--, c.references === 0 && n.get(o.runId) === c && n.delete(o.runId);
			}
		};
	};
}
const g = Symbol.for(`@vercel/request-context`);
function K(e) {
	g in globalThis && import("./_63.mjs").then((e) => /* @__PURE__ */ f$1(e.default, 1)).then(({ waitUntil: t }) => {
		t(e);
	});
}
function ue(e, t) {
	K(e.catch((e) => {
		if (e?.name !== `AbortError` && e?.name !== `ResponseAborted`) try {
			t(e);
		} catch {}
	}));
}
async function q(e) {
	let t = e();
	return K(t.catch(() => {})), t;
}
var J = /* @__PURE__ */ l({ resumeHook: () => ot });
const de = ne$1();
async function ne(e) {
	let t = await crypto.subtle.digest(`SHA-256`, e), n = new Uint8Array(t), r = ``;
	for (let e of n) r += e.toString(16).padStart(2, `0`);
	return r;
}
const tt = nd.omit({
	metadata: !0,
	resumeCapabilities: !0
});
async function nt(e, t) {
	if (e.resumeContext) return {
		resumeContext: e.resumeContext,
		source: `hook`
	};
	let n = await (t ?? await P$2()).runs.get(e.runId, { resolveData: `none` });
	return {
		resumeContext: function(e) {
			let t = e.executionContext?.workflowCoreVersion, n = e.executionContext?.traceCarrier, r = e.executionContext?.hookResumeInputVersion, i = e.executionContext?.nodeVersion;
			return {
				deploymentId: e.deploymentId,
				workflowName: e.workflowName,
				runSpecVersion: e.specVersion,
				workflowCoreVersion: typeof t == `string` ? t : void 0,
				nodeVersion: typeof i == `string` ? i : void 0,
				traceCarrier: n && typeof n == `object` ? n : void 0,
				encryptionPublicKey: e.encryptionPublicKey,
				hookResumeInputVersion: typeof r == `number` ? r : void 0
			};
		}(n),
		source: `run_fallback`,
		run: n
	};
}
async function rt(e, t, n) {
	let r = await n.getEncryptionKeyForRun?.(e.runId, { deploymentId: t.resumeContext.deploymentId });
	return r ? await dn(r) : void 0;
}
function Y(e) {
	let t = e.metadata, n, r, i = async () => {
		let n = await P$2(), i = await nt(e), a = await n.getEncryptionKeyForRun?.(e.runId, { deploymentId: i.resumeContext.deploymentId });
		return r = a ? await r2(a) : void 0, await sg(t, e.runId, r);
	};
	return Object.defineProperty(e, "metadata", {
		get: () => n ??= t === void 0 ? Promise.resolve(void 0) : i(),
		enumerable: !1,
		configurable: !0
	}), {
		hook: e,
		metadataEncryptionKey: () => r
	};
}
function re(e) {
	return function(e) {
		let t = Object.getOwnPropertyDescriptor(e, `metadata`);
		return t !== void 0 && typeof t.get == `function`;
	}(e) ? e : Y(e).hook;
}
async function X(e) {
	return Y(await (await P$2()).hooks.getByToken(e)).hook;
}
async function at(e, t, n, r = !1) {
	try {
		let i = await e.hooks.getByToken(t);
		return n?.setAttributes(cu(r ? `redirected` : `found`)), i;
	} catch (e) {
		throw Z(n, e), e;
	}
}
function Z(e, t) {
	A.is(t) && e?.setAttributes(cu(`not_found`));
}
async function ot(e, t, n) {
	return $(e, t, n, !1, Date.now());
}
const Q = /* @__PURE__ */ new WeakMap();
async function st(e, t, n) {
	return $(t, n, void 0, !1, Date.now(), !1, e);
}
async function $(e, t, n, r, i, a = !1, o) {
	return ct(e, t, n, r, i, a, o);
}
async function ct(e, t, n, r, a, o, u) {
	return await q(() => em(`hook.resume`, async (A$2) => {
		let c = u ?? await P$2(), d = typeof e == `string` ? e : e.token, W = e, p = r, m = n, x = 0, G = 0, U = de(), s = { resolvedFallback: !1 }, y = (e) => {
			if (t instanceof Request && t.body !== null && t.bodyUsed) throw A$2?.setAttributes({ "workflow.hook.resume_redirect_unresendable": !0 }), new b(`Hook token "${d}" changed owner while this webhook request was being delivered; a request body can be sent only once and it was not delivered anywhere — retry the request, which will reach the token's new owner`, { cause: e });
		};
		for (;;) try {
			return await lt(c, A$2, W, t, m, p, a, U, o, x > 0, s);
		} catch (e) {
			if (typeof e == `object` && e && Q.get(e) === `not-webhook`) throw e;
			if (x >= 3) throw w.is(e) ? (A$2?.setAttributes({ "workflow.hook.resume_redirects_exhausted": !0 }), new b(`Hook token "${d}" changed owner ${x} times while this resume was in flight; nothing was delivered — retry the resume`, { cause: e })) : e;
			if (w.is(e)) {
				y(e), x++, A$2?.setAttributes({
					"workflow.hook.resume_redirects": x,
					"workflow.hook.resume_redirect_to_run": e.claimedByRunId
				}), W = d, p = !0, m = void 0, G = 0;
				continue;
			}
			if (A.is(e) && x > 0 && typeof W == `string` && G < 5) {
				y(e), G++, await new Promise((e) => setTimeout(e, 50));
				continue;
			}
			if (A.is(e) && Q.get(e) !== `lookup`) {
				let t = typeof W == `string` ? void 0 : W.hookId, n;
				try {
					n = await c.hooks.getByToken(d);
				} catch (e) {
					Z(A$2, e), A.is(e) || hm.warn(`Hook resume: re-resolving the token after a not-found failed; surfacing the original error`, {
						token: d,
						error: e instanceof Error ? e.message : String(e)
					});
				}
				if (n?.claimedFrom !== void 0 && n.hookId !== t && (t === void 0 || n.claimedFrom.hookId === t) && !(o && n.isWebhook === !1)) {
					y(e), x++, A$2?.setAttributes({
						...cu(`redirected`),
						"workflow.hook.resume_redirects": x,
						"workflow.hook.resume_redirect_to_run": n.runId
					}), W = n, p = !0, m = void 0;
					continue;
				}
			}
			throw e;
		}
	}));
}
async function lt(e, t, n, r, o, A$3, c, d, p, x = !1, b$1 = { resolvedFallback: !1 }) {
	try {
		let h = typeof n == `string`, C;
		if (h) try {
			C = await at(e, n, t, x);
		} catch (e) {
			throw A.is(e) && Q.set(e, `lookup`), e;
		}
		else if (C = A$3 ? n : tt.parse(n), !A$3) {
			let e = Object.getOwnPropertyDescriptor(n, `metadata`);
			e && Object.defineProperty(C, "metadata", {
				...e,
				configurable: !0
			});
		}
		if (p && C.isWebhook === !1) {
			let e = new A(C.token);
			throw Q.set(e, `not-webhook`), e;
		}
		let w$1 = h || A$3, l = await nt(C, e), { resumeContext: k } = l;
		if (t?.setAttributes({
			...au(C.token),
			...ou(C.hookId),
			...tr(C.runId),
			"workflow.hook.resume_context_source": l.source
		}), l.run && eo(l.run.status)) throw new A(C.token);
		let _ = ot$1(k.workflowCoreVersion, k.nodeVersion), j, N = o ? void 0 : mh(k.encryptionPublicKey);
		if (N) j = n2(N);
		else {
			let t = o ?? await rt(C, l, e);
			_.supportedFormats.has(T$1.ENCRYPTED) || (t = void 0), j = t;
		}
		let P = (k.runSpecVersion ?? 0) >= 5 && st$1(_), I = [], L = [], R = ic(C.specVersion), B = await cg(r, C.runId, j, I, globalThis, R, _.framedByteStreams, P, void 0, L, !1);
		await Promise.all(I.map((e) => e.catch((e) => {
			if (e !== void 0) throw e;
		}))), ue(Promise.all(L), (e) => {
			e !== void 0 && hm.warn(`Background readback of hook payload failed`, {
				workflowRunId: C.runId,
				hookId: C.hookId,
				error: e instanceof Error ? e.message : String(e)
			});
		});
		let V = lu.getStore();
		if (V?.ownRunWrites && C.runId === V.workflowMetadata.workflowRunId && V.ownRunWrites.count++, e.capabilities?.invoke === !0 && !R && B instanceof Uint8Array) {
			if (!e.invoke) throw new b(`World advertises invoke without implementing it`);
			t?.setAttributes({ "workflow.hook.resume_strategy": `invoke` });
			let n = ce.parse(await e.invoke(C.runId, {
				type: `hook_resume`,
				version: 1,
				hookId: C.hookId,
				token: C.token,
				payload: B
			}, { idempotencyKey: d }));
			if (n.status === `rejected`) throw n.code === `HOOK_NOT_FOUND` ? new A(C.token) : new b(`Executor rejected the hook invocation input`);
			return t?.setAttributes(lu$1(!0)), re(C);
		}
		t?.setAttributes({ ..._n(k.workflowName) });
		let H = await fm(k.traceCarrier);
		H && t?.addLink?.(H);
		let le = sr(k.workflowName), T = {
			deploymentId: k.deploymentId,
			specVersion: k.runSpecVersion ?? 1
		}, f = !w$1 && C.resumeContext !== void 0 && e.capabilities?.resolvedHookResume === !0, g = (f || (w$1 ? C.resumeCapabilities?.hookResumeDedupVersion ?? 0 : 0) >= 1 || e.capabilities?.hookResumeDedup === !0) && !R && B instanceof Uint8Array;
		t?.setAttributes({
			"workflow.hook.resume_strategy": `sequential`,
			"workflow.hook.resume_route": b$1.resolvedFallback ? `resolved_fallback` : f && g ? `resolved` : `lookup`
		});
		let K = g ? d : void 0, q = g ? await ne(B) : void 0;
		K && t?.setAttributes({ "workflow.hook.resume_id": K });
		let J = (e) => A.is(e) || P$1.is(e), de = !R && (k.runSpecVersion ?? 0) >= 9 ? { workflowName: k.workflowName } : {}, Y = (t, n) => e.events.create(C.runId, {
			eventType: `hook_received`,
			specVersion: z(k.runSpecVersion),
			correlationId: C.hookId,
			eventData: {
				...R ? {} : { token: C.token },
				...de,
				payload: B
			}
		}, {
			v1Compat: R,
			inBand: !1,
			...t && K && q ? {
				resumeId: K,
				resumePayloadDigest: q
			} : {},
			...n ? { requireHookResumeDedup: !0 } : {}
		}), X;
		try {
			X = (await Y(g, f && g))?.event?.eventId;
		} catch (n) {
			if (g$1.is(n) && n.code === `HOOK_RESUME_RETRY_REFUSED`) throw n;
			let a = A.is(n) ? 404 : g$1.is(n) && (n.status === 400 || n.status === 404) ? n.status : void 0;
			if (f && g && a !== void 0) {
				b$1.resolvedFallback = !0, t?.setAttributes({
					"workflow.hook.resume_route": `resolved_fallback`,
					"workflow.hook.resolved_refusal_status": a
				});
				let o;
				try {
					o = await at(e, C.token, t, x);
				} catch (e) {
					throw A.is(e) && Q.set(e, `lookup`), e;
				}
				if (o.hookId !== C.hookId || o.runId !== C.runId) {
					if (o.claimedFrom?.hookId === C.hookId) throw new w(C.token, o.runId, o.hookId);
					let e = new A(C.token);
					throw Q.set(e, `lookup`), e;
				}
				if (!o.resumeContext || [
					`deploymentId`,
					`workflowName`,
					`runSpecVersion`,
					`workflowCoreVersion`,
					`nodeVersion`,
					`encryptionPublicKey`
				].some((e) => o.resumeContext?.[e] !== k[e])) {
					if (r instanceof Request && r.bodyUsed) throw new b(`Hook delivery was refused before writing, but its encoding context changed after the request body was consumed; retry the request`, { cause: n });
					return lt(e, t, o, r, void 0, !0, c, d, p, x, b$1);
				}
				C = o;
				let u = (o.resumeCapabilities?.hookResumeDedupVersion ?? 0) >= 1 || e.capabilities?.hookResumeDedup === !0;
				try {
					X = (await Y(u, !1))?.event?.eventId;
				} catch (e) {
					throw J(e) ? new A(C.token) : e;
				}
			} else throw w.is(n) ? n : J(n) ? new A(C.token) : n;
		}
		t?.setAttributes(lu$1(!0));
		let Z = Date.now();
		return await F(() => e.queue(le, {
			runId: C.runId,
			...k.runSpecVersion !== void 0 && { runSpecVersion: k.runSpecVersion },
			traceCarrier: k.traceCarrier ?? void 0,
			...X !== void 0 && { wakeEventId: X },
			hookResumeTiming: {
				resumeRequestedAtMs: c,
				queuePublishRequestedAtMs: Z,
				strategy: `sequential`
			}
		}, {
			...T,
			...K && T.specVersion < 9 && { idempotencyKey: `hook-${K}` }
		}), e.isDeploymentUnavailableError?.bind(e)), t?.setAttributes(uu(!0)), re(C);
	} catch (e) {
		throw t?.setAttributes({
			...au(typeof n == `string` ? n : n.token),
			...su(!1)
		}), e;
	}
}
async function ut(e, t) {
	let n = Date.now(), { hook: r, metadataEncryptionKey: a } = Y(await (await P$2()).hooks.getByToken(e));
	if (r.isWebhook === !1) throw new A(e);
	let o = await r.metadata, u, A$4;
	if (o && typeof o == `object` && `respondWith` in o) {
		if (o.respondWith === `manual`) {
			let { readable: e, writable: n } = new TransformStream();
			A$4 = e, t[no] = n;
		} else if (o.respondWith instanceof Response) u = o.respondWith;
		else throw new b(`Invalid \`respondWith\` value: ${o.respondWith}`, { slug: m.WEBHOOK_INVALID_RESPOND_WITH_VALUE });
	} else u = new Response(null, { status: 202 });
	if (await $(r, t, a(), !0, n, !0), A$4) {
		let e = A$4.getReader(), t = await e.read();
		t.value && (u = t.value), e.cancel();
	}
	if (!u) throw new b(`Workflow run did not send a response`, { slug: m.WEBHOOK_RESPONSE_NOT_SENT });
	return u;
}
export { F, I, J, K, R, X, f, ot, q, st, ue, ut, z };
