import { B } from "./eve162.mjs";
import { _, b, v, y } from "./eve164.mjs";
import { z } from "./eve166.mjs";
import { C$1 as C, G, L as L$1, P$1 as P, R$1 as R, W$1 as W, a2, aa$1 as aa, co, du, lo, lu, oh, tm, uf, w, z$1 } from "./eve163.mjs";
function O(e) {
	_(`createHook()`, `https://workflow-sdk.dev/docs/api-reference/workflow/create-hook`, O);
}
async function N(e, s = {}) {
	let a = lu.getStore(), i = a?.workflowMetadata?.workflowRunId;
	if (!i) throw new B(`setAttributes() must be called from a 'use workflow' or 'use step' function. Calling it from plain host code is not supported.`);
	let r = {
		type: `step`,
		stepId: a.stepMetadata.stepId,
		attempt: a.stepMetadata.attempt
	}, n = b(e, s, r);
	n.length !== 0 && (a.runReadyBarrier && await a.runReadyBarrier, await (await P()).events.create(i, {
		eventType: `attr_set`,
		specVersion: z(a.runSpecVersion),
		eventData: {
			changes: n,
			writer: r,
			...s.allowReservedAttributes === !0 ? { allowReservedAttributes: !0 } : {}
		}
	}, { inBand: !1 }));
}
async function f(e) {
	let t = globalThis[aa];
	return t || _(`sleep()`, `https://workflow-sdk.dev/docs/api-reference/workflow/sleep`, f), t(e);
}
function c() {
	let e = lu.getStore();
	return e || v(`getStepMetadata()`, `https://workflow-sdk.dev/docs/api-reference/workflow/get-step-metadata`, c), e.stepMetadata;
}
function I() {
	let e = lu.getStore();
	return e || y(`getWorkflowMetadata()`, `https://workflow-sdk.dev/docs/api-reference/workflow/get-workflow-metadata`, I), e.workflowMetadata;
}
function L(e = {}) {
	let t = lu.getStore();
	t || y(`getWritable()`, `https://workflow-sdk.dev/docs/api-reference/workflow/get-writable`, L);
	let { namespace: s } = e, i = t.workflowMetadata.workflowRunId, r = du(i, s);
	t.writables ??= /* @__PURE__ */ new Map();
	let o = t.writables, n = o.get(r);
	if (n) return n.writable;
	let u = W();
	u.deferReleaseSettlement = t.streamStates !== void 0;
	let _ = uf(tm(globalThis, t.ops, i, t.encryptionKey, !0, t.runReadyBarrier), t.encryptionKey), v = new C(i, r, t.runReadyBarrier);
	t.streamStates ??= [], t.streamStates.push(u), t.ops.push(u.promise), G(_.readable, v, u).catch(() => {});
	let b = co(_.writable, u);
	return lo(b, u), Object.defineProperty(b, L$1, {
		value: r,
		writable: !1
	}), Object.defineProperty(b, R, {
		value: i,
		writable: !1
	}), t.workflowDeploymentId && Object.defineProperty(b, z$1, {
		value: t.workflowDeploymentId,
		writable: !1
	}), a2(t.encryptionKey) && Object.defineProperty(b, w, {
		value: oh(t.encryptionKey.keyPair.publicKey),
		writable: !1
	}), o.set(r, {
		writable: b,
		state: u
	}), b;
}
export { I, L, N, O, c, f };
