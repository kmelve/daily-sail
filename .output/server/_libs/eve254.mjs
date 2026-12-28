import { X as X$1, _y, ag, c2, e, gy, hm, hy, lg, ly, my, ng$1 as ng, py, ry, si, u2 } from "./eve163.mjs";
import { sy, t1 } from "./eve195.mjs";
import { P as P$1, g, le, rt } from "./eve162.mjs";
const w = e(`@workflow/core//quickjsOversizedSnapshotRuns`, 1, () => /* @__PURE__ */ new Set()), T = e(`@workflow/core//quickjsRunsBelowSnapshotThreshold`, 1, () => /* @__PURE__ */ new Set()), E = e(`@workflow/core//quickjsRunsAtSnapshotThreshold`, 1, () => /* @__PURE__ */ new Set());
function D() {
	return performance.now();
}
function O(e) {
	return !Array.isArray(e) || e.length === 0 ? !1 : e.every((e) => e.eventType === `run_created` || e.eventType === `run_started`);
}
function k(e) {
	w.size >= 1024 && w.clear(), w.add(e);
}
function A(e) {
	E.delete(e);
}
function j(e, t) {
	t ? (E.delete(e), T.size >= 4096 && T.clear(), T.add(e)) : (T.delete(e), function(e) {
		T.delete(e), E.has(e) || (E.size >= 4096 && E.clear(), E.add(e));
	}(e));
}
function M(e, t) {
	if (t === void 0 || !Number.isSafeInteger(t) || t < 0 || e.length < t) return;
	let n = Math.min(e.length, t + 1);
	for (let t = 0; t < n; t++) {
		let n = e[t]?.eventId;
		if (typeof n != `string` || X$1(n) !== 1 + t) return;
	}
	return e.slice(t);
}
function N(e, t, n) {
	let r = t.hasMore === !0;
	return si(e, r, t.cursor, n), r || t.data.length > 0 && t.cursor != null && !n.has(t.cursor);
}
async function P(e, t, n, r) {
	let i = [], a = 0, h = !0, g = /* @__PURE__ */ new Set(), c = !0;
	for (; c;) {
		n !== null && g.add(n);
		let l = await e.events.list({
			runId: t,
			pagination: {
				sortOrder: `asc`,
				cursor: n ?? void 0,
				limit: 1e3
			},
			resolveData: "skip-step-inputs",
			...r === void 0 ? {} : { specVersion: r }
		});
		a++, i.push(...l.data), c = N(t, l, g), l.cursor == null ? l.data.length > 0 && (h = !1) : n = l.cursor;
	}
	return {
		events: i,
		cursor: n,
		pages: a,
		covered: h
	};
}
function F(e) {
	try {
		let t = e.memoryUsage?.().memoryUsedSize;
		return Number.isSafeInteger(t) && t >= 0 ? t : void 0;
	} catch {}
}
async function I(e) {
	let { suspension: t, run: n, encryptionKey: r, compression: i } = e, a = n.runId, h = t.items.filter((e) => e.type === `step` && !e.hasCreatedEvent), g = t.items.filter((e) => e.type === `wait` && !e.hasCreatedEvent), c = 0, l = [], x = await Promise.all(h.map(async (e) => {
		let n = { executions: [] };
		try {
			return {
				item: e,
				input: await ag({
					args: e.args,
					closureVars: e.closureVars,
					thisVal: e.thisVal
				}, a, r, t.globalThis, !1, i, n)
			};
		} catch (t) {
			if (!le.is(t)) throw t;
			return {
				item: e,
				error: t
			};
		} finally {
			c += n.totalExecutions ?? n.executions.length, l.push(...n.executions.slice(0, 5 - l.length).map((t) => ({
				source: `step_input`,
				correlationId: e.correlationId,
				...t
			})));
		}
	})), y = [], f = [], p = e.inlineSlots;
	for (let t of x) {
		if (`error` in t) continue;
		let r = p > 0;
		r && p--, f.push({
			correlationId: t.item.correlationId,
			stepName: t.item.stepName,
			inline: r,
			input: t.input
		}), r ? y.push({
			eventType: `step_started`,
			specVersion: 9,
			correlationId: t.item.correlationId,
			eventData: {
				stepName: t.item.stepName,
				workflowName: n.workflowName,
				input: t.input,
				inline: !0,
				attempt: 1
			}
		}) : y.push({
			eventType: `step_created`,
			specVersion: 9,
			correlationId: t.item.correlationId,
			eventData: {
				stepName: t.item.stepName,
				workflowName: n.workflowName,
				input: t.input,
				inline: !1,
				creatorMessageId: e.creatorMessageId
			}
		});
	}
	for (let t of g) y.push({
		eventType: `wait_created`,
		specVersion: 9,
		correlationId: t.correlationId,
		eventData: {
			resumeAt: t.resumeAt,
			creatorMessageId: e.creatorMessageId
		}
	});
	return {
		steps: f,
		waitCount: g.length,
		failedCount: x.length - f.length,
		serializationBlockerCount: c,
		serializationBlockers: l,
		events: y,
		commit: () => R(e, x, y, f, {
			serializationBlockerCount: c,
			serializationBlockers: l
		}),
		commitInChunks: (t) => function(e, t, n, r, i) {
			let a = Date.now(), h = (e, t) => ({
				...v(t, e, a, Date.now()),
				failedStepCorrelationIds: /* @__PURE__ */ new Set(),
				...r
			}), g, c = new Promise((e) => {
				g = e;
			}), l, x = new Promise((e) => {
				l = e;
			}), y = z(e, t, (e) => g(h(e, n)), l, i && ((e) => i(h(e, n)))).then(async (e) => {
				g(h(e, n));
				let t = new Set((await c).createdSteps.map((e) => e.correlationId));
				return h(e, n.filter((e) => !t.has(e.correlationId)));
			}), f = Promise.race([c, y.then(() => c)]);
			return f.catch(() => {}), y.catch(() => {}), y.then(l, l), {
				first: f,
				rest: y,
				queued: x
			};
		}(e, y, f, {
			serializationBlockerCount: c,
			serializationBlockers: l
		}, t)
	};
}
function v(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = [];
	for (let e of t.committed) (e.eventType === `step_created` || e.eventType === `step_started`) && e.correlationId ? i.set(e.correlationId, e) : e.eventType === `wait_created` && a.push(e);
	return {
		createdSteps: e.flatMap((e) => {
			let a = i.get(e.correlationId);
			if (!a) {
				let n = t.refusedStarts.get(e.correlationId);
				return n ? [{
					...e,
					startRefusal: n
				}] : [];
			}
			return [{
				...e,
				event: a,
				...a.eventType === `step_started` ? { started: {
					event: a,
					postSentAtMs: n,
					completedAtMs: r
				} } : {}
			}];
		}),
		createdWaits: a
	};
}
async function R(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Set(), h = Date.now(), g = await z(e, n), c = Date.now();
	for (let n of t) `error` in n && (await B(e, n.item, n.error), a.add(n.item.correlationId));
	return {
		...v(r, g, h, c),
		failedStepCorrelationIds: a,
		serializationBlockerCount: i.serializationBlockerCount,
		serializationBlockers: i.serializationBlockers
	};
}
async function z(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Map();
	if (t.length === 0) return {
		committed: [],
		refusedStarts: a
	};
	let { writer: h } = e;
	if (t.length > 1 && h.supportsBatch) {
		let c = [], l = t.filter((e) => e.eventType === `step_started`).length, x = V(t);
		for (let [t, y] of x.entries()) {
			let f = y.map((e) => e.eventType === `step_started` ? {
				event: e,
				computeInstanceId: t1()
			} : { event: e }), p = e.eventCount(), d = h.createBatch(f, {
				...e.requestId ? { requestId: e.requestId } : {},
				...p === void 0 ? {} : { eventCount: p }
			});
			t === x.length - 1 && r?.();
			let o = await d, { results: s } = o, _ = n === void 0, m = c.length, u = !0;
			for (let t of s) t.error === void 0 && (e.onCommitted?.({
				event: t.event,
				...u ? {
					events: o.events,
					hasMore: o.hasMore
				} : {}
			}), u = !1);
			s.forEach((t, n) => {
				if (t.error === void 0) {
					c.push(t.event);
					return;
				}
				hm.warn(`Suspension batch item was not committed`, {
					workflowRunId: e.run.runId,
					eventType: y[n]?.eventType,
					correlationId: y[n]?.correlationId,
					status: t.status,
					error: t.error
				});
				let r = `Suspension batch item failed with ${t.status}: ${t.message}`, i = y[n];
				if (i?.eventType === `step_started` && i.correlationId && (t.status === 429 || t.status === 410)) a.set(i.correlationId, t.status === 429 ? new rt(r) : new P$1(r));
				else {
					if (t.status === 429) throw new rt(r);
					if (t.status >= 500) throw new g(r, { status: t.status });
				}
			}), l -= y.filter((e) => e.eventType === `step_started`).length, _ ? i?.({
				committed: c.slice(m),
				refusedStarts: /* @__PURE__ */ new Map()
			}) : n && l === 0 && (n({
				committed: [...c],
				refusedStarts: new Map(a)
			}), n = void 0);
		}
		return {
			committed: c,
			refusedStarts: a
		};
	}
	let c = [];
	for (let n of t) {
		let t = e.eventCount(), r;
		try {
			r = await h.create(n, {
				...n.eventType === `step_started` ? { computeInstanceId: t1() } : {},
				...e.requestId ? { requestId: e.requestId } : {},
				...t === void 0 ? {} : { eventCount: t }
			});
		} catch (e) {
			if (n.eventType === `step_started` && n.correlationId && (rt.is(e) || P$1.is(e))) {
				a.set(n.correlationId, e);
				continue;
			}
			throw e;
		}
		e.onCommitted?.(r), r.event && c.push(r.event);
	}
	return {
		committed: c,
		refusedStarts: a
	};
}
async function B(e, t, n) {
	let { run: r, writer: i, encryptionKey: a, compression: h, suspension: c } = e;
	hm.warn(`Step arguments failed to serialize; failing the step so the workflow can observe the error`, {
		workflowRunId: r.runId,
		correlationId: t.correlationId,
		stepName: t.stepName,
		error: n.message
	});
	let l = await ag(sy(), r.runId, a, c.globalThis, !1, h);
	await i.create({
		eventType: `step_created`,
		specVersion: 9,
		correlationId: t.correlationId,
		eventData: {
			stepName: t.stepName,
			workflowName: r.workflowName,
			input: l,
			inline: !0,
			creatorMessageId: e.creatorMessageId
		}
	}), await i.create({
		eventType: `step_failed`,
		specVersion: 9,
		correlationId: t.correlationId,
		eventData: {
			stepName: t.stepName,
			workflowName: r.workflowName,
			attempt: 1,
			error: await lg(n, r.runId, a, [], c.globalThis, h)
		}
	});
}
function V(e) {
	let t = [], n = [], r = 0;
	for (let i of e) {
		let e = H(i);
		n.length > 0 && (n.length + 1 > 64 || r + e > 524288) && (t.push(n), n = [], r = 0), n.push(i), r += e;
	}
	return n.length > 0 && t.push(n), t;
}
function H(e) {
	let t = 1024, n = e.eventData;
	if (n) for (let e of Object.values(n)) ArrayBuffer.isView(e) && (t += e.byteLength);
	return t;
}
const U = e(`@workflow/core//quickjsSnapshotWarnings`, 1, () => /* @__PURE__ */ new Set());
function W(e, t) {
	U.has(e) || (U.add(e), t());
}
function G(e) {
	W(`snapshot-dictionary`, () => hm.warn(`QuickJS baseline dictionary preparation failed; falling back to full replay on restore or ordinary compression on save`, { error: e }));
}
const q = [
	87,
	81,
	83,
	70
];
function J() {
	return !ry() && py();
}
var Y = class extends Error {
	reason;
	constructor(e, t) {
		super(t), this.reason = e, this.name = `SnapshotRejectedError`;
	}
};
function X(e, t) {
	return JSON.stringify([
		e,
		t.eventsCursor ?? null,
		t.eventCount ?? null,
		t.rngDraws ?? null,
		t.lastUlid ?? null,
		t.serdeRootPtr ?? null,
		t.clockMs ?? null,
		t.engineVersion ?? null,
		t.formatVersion ?? null,
		t.baselineDigest ?? null
	]);
}
function Z(e) {
	let { rngDraws: t, serdeRootPtr: n, eventCount: r, baselineDigest: i } = e;
	if (t !== void 0 && (!Number.isSafeInteger(t) || t < 0 || t > 1e7)) return `rngDraws ${t} is outside [0, 10000000]`;
	if (n !== void 0 && (!Number.isSafeInteger(n) || n < 0 || n > 0xffffffff)) return `serdeRootPtr ${n} is not a 32-bit address`;
	if (r !== void 0 && (!Number.isSafeInteger(r) || r < 0)) return `eventCount ${r} is not a non-negative integer`;
	if (i !== void 0 && !/^[0-9a-f]{64}$/.test(i)) return `baselineDigest is not a SHA-256 hex digest`;
}
async function Q(e) {
	let t = e.metadata.baselineDigest;
	if (t !== void 0 && e.dictionary?.digest !== t) throw Error(`sealSnapshot: metadata.baselineDigest does not match the dictionary`);
	if (t !== void 0 && !J()) throw Error(`sealSnapshot: dictionary compression is unavailable or turned off (WORKFLOW_DISABLE_COMPRESSION)`);
	let n = new TextEncoder().encode(X(e.runId, e.metadata)), i = new Uint8Array(8 + n.length + e.heap.length);
	i.set(q, 0), new DataView(i.buffer).setUint32(4, n.length, !0), i.set(n, 8), i.set(e.heap, 8 + n.length);
	let h = t !== void 0 && e.dictionary ? await my(i, e.dictionary.bytes, { preferAsync: !0 }) : await gy(i, !0, void 0, { preferAsync: !0 });
	return await c2(h, e.encryptionKey);
}
async function $(e) {
	let { runId: r, stored: a, metadata: g, encryptionKey: c } = e, l = g.baselineDigest, f, p, d;
	if (c && !ng(a)) throw new Y(`unencrypted`, `snapshot is not encrypted but the run has an encryption key`);
	try {
		f = await u2(a, c);
	} catch (e) {
		throw new Y(`undecryptable`, `snapshot could not be decrypted: ${e?.message}`);
	}
	if (l !== void 0 && (p = py() ? e.dictionary ?? await e.getDictionary?.().catch(G) : void 0)?.digest !== l) throw new Y(`dictionary_unavailable`, `snapshot was compressed against a baseline heap this instance cannot produce`);
	try {
		if (l !== void 0 && p) {
			if (!(f instanceof Uint8Array)) throw Error(`snapshot payload is not binary`);
			d = hy(f, p.bytes, 33619968);
		} else d = await _y(f, void 0, { maxOutputBytes: 33619968 });
	} catch (e) {
		throw e instanceof ly ? new Y(`too_large`, `snapshot inflates past ${e.maxOutputBytes} bytes`) : new Y(`malformed`, `snapshot could not be decompressed: ${e?.message}`);
	}
	if (!(d instanceof Uint8Array) || d.length < 8) throw new Y(`malformed`, `snapshot frame is truncated`);
	for (let e = 0; e < q.length; e++) if (d[e] !== q[e]) throw new Y(`malformed`, `snapshot frame has an unknown header`);
	let o = new DataView(d.buffer, d.byteOffset, d.byteLength).getUint32(4, !0);
	if (8 + o > d.length) throw new Y(`malformed`, `snapshot frame is truncated`);
	if (new TextDecoder().decode(d.subarray(8, 8 + o)) !== X(r, g)) throw new Y(`metadata_mismatch`, `snapshot metadata does not match the metadata sealed with its bytes`);
	return d.subarray(8 + o);
}
export { $, A, D, E, F, G, H, I, J, M, O, P, Q, T, V, W, Y, Z, j, k, w };
