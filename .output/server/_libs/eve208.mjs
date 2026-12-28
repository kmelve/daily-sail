import { sessionLineStore } from "./eve140.mjs";
import { createEventReader } from "./eve57.mjs";
import { createV26HistoryReader, isV26Line } from "./eve183.mjs";
import { isStoredLine } from "./eve62.mjs";
import { isFactType } from "./eve16.mjs";
import { IDLE_ACTIVE_TURN, foldSteeredBy, nonEmptyLabel, normalizePrincipal, orderWaitKinds, waitKindOfInteraction } from "./eve92.mjs";
import { isRunExpired, isRunInactive } from "./eve139.mjs";
function parseNdjsonStream(e, parse = (e) => e) {
	let t = new TextDecoder();
	let n = ``;
	let r;
	let i = !1;
	return new ReadableStream({
		start() {
			r = e().getReader();
		},
		async pull(e) {
			try {
				for (;;) {
					let { value: a, done: o } = await r.read();
					if (i) return;
					if (o) {
						n += t.decode();
						let r = n.trim();
						r.length > 0 && e.enqueue(parse(JSON.parse(r))), e.close();
						return;
					}
					n += t.decode(a, { stream: !0 });
					let s = !1;
					for (let t = n.indexOf(`
`); t !== -1; t = n.indexOf(`
`)) {
						let r = n.slice(0, t).trim();
						n = n.slice(t + 1), r.length > 0 && (e.enqueue(parse(JSON.parse(r))), s = !0);
					}
					if (s) return;
				}
			} catch (t) {
				if (i) return;
				e.error(t), await r.cancel(t).catch(() => {});
			}
		},
		async cancel(e) {
			i = !0, await r?.cancel(e);
		}
	});
}
function factTurnId(e) {
	if (e.scope?.turnId !== void 0) return e.scope.turnId;
	switch (e.type) {
		case `turn.started`:
		case `turn.paused`:
		case `turn.settled`:
		case `delivery.consumed`: return e.data.turnId;
		case `model.requested`:
		case `call.requested`: return `turnId` in e.data.owner ? e.data.owner.turnId : void 0;
		case `interaction.opened`: return `turnId` in e.data.subject ? e.data.subject.turnId : void 0;
	}
}
function foldActiveTurnTail(e, t) {
	let { startIndex: n } = t;
	let r = !1;
	let i = !1;
	let a = /* @__PURE__ */ new Map();
	let o = /* @__PURE__ */ new Map();
	let s = /* @__PURE__ */ new Set();
	let c;
	let l = !1;
	let u;
	let d = [];
	let f = /* @__PURE__ */ new Map();
	let p = /* @__PURE__ */ new Set();
	let m = /* @__PURE__ */ new Set();
	let h = /* @__PURE__ */ new Set();
	let g = /* @__PURE__ */ new Map();
	let _ = /* @__PURE__ */ new Map();
	let v = /* @__PURE__ */ new Set();
	let y = /* @__PURE__ */ new Set();
	let resetTurnState = () => {
		c = void 0, l = !1, u = void 0, d = [], f.clear(), p.clear(), m.clear(), h.clear(), g.clear(), _.clear(), v.clear(), y.clear();
	};
	let observeTurn = (e) => {
		e === void 0 || s.has(e) || c === void 0 && (c = e);
	};
	let belongsToCurrentTurn = (e) => e !== void 0 && s.has(e) ? !1 : (observeTurn(e), e === void 0 || c === e);
	let hasOpenApproval = () => {
		for (let [e, t] of f) if (t === `approval` && !h.has(e)) return !0;
		return !1;
	};
	for (let t of e) if (`progress` in t && t.progress !== null && typeof t.progress == `object`) {
		if (r) break;
		let e = t.progress.scope;
		let n = e?.turnId;
		if (typeof n == `string` && !s.has(n)) {
			observeTurn(n);
			let t = e?.runId;
			typeof t == `string` && c === n && y.add(t);
		}
	} else if (`facts` in t && Array.isArray(t.facts)) {
		for (let e of t.facts) {
			if (typeof e != `object` || !e) continue;
			let t = e;
			if (isFactType(t.type) && t.data !== null && typeof t.data == `object`) {
				if (r) break;
				switch (t.type) {
					case `session.ended`:
						i = r = !0, resetTurnState();
						break;
					case `delivery.admitted`:
						a.set(t.data.deliveryId, normalizePrincipal(t.data.principal));
						break;
					case `response.submitted`:
						o.set(t.data.responseId, {
							deliveryId: t.data.deliveryId,
							interactionId: t.data.interactionId
						});
						break;
					case `response.admitted`: {
						let e = o.get(t.data.responseId);
						e !== void 0 && (h.add(e.interactionId), m.delete(e.interactionId), p.has(e.interactionId) && d.push({
							deliveryId: e.deliveryId,
							kind: `question-answer`
						}));
						break;
					}
					case `turn.started`:
						i = !0, resetTurnState(), c = t.data.turnId, l = !0, u = `deliveryId` in t.data.cause ? t.data.cause.deliveryId : void 0;
						break;
					case `turn.settled`:
						i = !0, s.add(t.data.turnId), (c === void 0 || c === t.data.turnId) && resetTurnState();
						break;
					case `turn.paused`:
						if (observeTurn(t.data.turnId), c === t.data.turnId) for (let e of t.data.awaiting) h.has(e.interactionId) || m.add(e.interactionId);
						break;
					case `delivery.consumed`:
						if (observeTurn(t.data.turnId), c === t.data.turnId) {
							let e = t.data.parts.length > 0;
							d.push({
								canClear: e && !hasOpenApproval(),
								deliveryId: t.data.deliveryId,
								hasParts: e,
								kind: `delivery`
							});
						}
						break;
					case `interaction.opened`: {
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						let e = waitKindOfInteraction(t.data.request.kind);
						f.set(t.data.interactionId, e), t.data.request.kind === `question` && p.add(t.data.interactionId);
						break;
					}
					case `interaction.settled`:
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						f.delete(t.data.interactionId), m.delete(t.data.interactionId), h.delete(t.data.interactionId);
						break;
					case `call.requested`: {
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						let e = nonEmptyLabel(t.data.capability.label);
						g.set(t.data.callId, {
							...t.data.capability.kind === `control` && { isControl: !0 },
							...e !== void 0 && { label: e },
							status: `requested`
						});
						break;
					}
					case `call.started`: {
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						let e = g.get(t.data.callId);
						g.set(t.data.callId, {
							...e?.isControl === !0 && { isControl: !0 },
							...e?.label !== void 0 && { label: e.label },
							status: `running`,
							...t.data.taskId !== void 0 && { taskId: t.data.taskId }
						});
						break;
					}
					case `call.settled`: {
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						let e = g.get(t.data.callId);
						let n = nonEmptyLabel(t.data.label) ?? e?.label;
						if (g.set(t.data.callId, {
							...e?.isControl === !0 && { isControl: !0 },
							...n !== void 0 && { label: n },
							status: `settled`,
							...e?.taskId !== void 0 && { taskId: e.taskId }
						}), e?.taskId !== void 0 && n !== void 0) {
							let t = _.get(e.taskId);
							t !== void 0 && t.label === void 0 && _.set(e.taskId, {
								...t,
								label: n
							});
						}
						break;
					}
					case `task.started`: {
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						let e = g.get(t.data.startedBy.callId);
						if (e !== void 0 && e.taskId === void 0 && g.set(t.data.startedBy.callId, {
							...e,
							taskId: t.data.taskId
						}), !v.has(t.data.taskId)) {
							let n = nonEmptyLabel(e?.label);
							_.set(t.data.taskId, {
								id: t.data.taskId,
								...n !== void 0 && { label: n },
								tool: t.data.name
							});
						}
						break;
					}
					case `task.ended`:
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						v.add(t.data.taskId), _.delete(t.data.taskId);
						break;
					case `model.requested`:
					case `model.started`:
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						y.add(t.data.runId);
						break;
					case `model.settled`:
						if (!belongsToCurrentTurn(factTurnId(t))) break;
						y.delete(t.data.runId);
						break;
					default: observeTurn(factTurnId(t));
				}
			}
		}
		if (r) break;
	}
	if (r) return {
		needsStepBack: !1,
		snapshot: IDLE_ACTIVE_TURN
	};
	if (c === void 0) return {
		needsStepBack: !i && n > 0,
		snapshot: IDLE_ACTIVE_TURN
	};
	let b = l && u !== void 0 && !a.has(u) && n > 0;
	let x = !1;
	for (let e of m) if (!f.has(e) && !h.has(e)) {
		x = !0;
		break;
	}
	let S = !1;
	let C = [];
	for (let e of d) if (e.kind === `delivery`) {
		if (e.deliveryId === u || !e.hasParts) continue;
		!a.has(e.deliveryId) && n > 0 && (S = !0), C.push({
			canClear: e.canClear,
			kind: `message`,
			principal: a.get(e.deliveryId)
		});
	} else !a.has(e.deliveryId) && n > 0 && (S = !0), C.push({
		kind: `question-answer`,
		principal: a.get(e.deliveryId)
	});
	let w = !l || b || S;
	let T = (w || x) && n > 0;
	let E = w ? void 0 : u === void 0 ? null : a.get(u) ?? null;
	let D = E === void 0 ? void 0 : foldSteeredBy(C, E);
	let O = /* @__PURE__ */ new Set();
	let k = !1;
	for (let [e, t] of f) h.has(e) || (k = !0, t !== void 0 && O.add(t));
	x && (k = !0);
	let A = [..._.values()];
	A.length > 0 && O.add(`tasks`);
	let j = !1;
	for (let e of g.values()) if (e.status !== `settled` && e.taskId === void 0 && e.isControl !== !0) {
		j = !0;
		break;
	}
	let M = orderWaitKinds(O);
	let N = k || A.length > 0 && y.size === 0 && !j ? `paused` : `running`;
	return {
		needsStepBack: T,
		snapshot: {
			...E !== void 0 && { caller: E },
			status: N,
			...D !== void 0 && { steeredBy: D },
			...w && { truncated: !0 },
			turnId: c,
			...M !== void 0 && { waitingOn: M },
			...A.length > 0 && { workingTasks: A }
		}
	};
}
async function readActiveTurnFromStream(e) {
	let t = await e.getTailInfo();
	if (t.closed === !0 || t.tailIndex < 0) return IDLE_ACTIVE_TURN;
	let n = Math.max(0, t.tailIndex - 64);
	let r = foldActiveTurnTail(await e.readLines(n, t.tailIndex), { startIndex: n });
	if (!r.needsStepBack || n === 0) return r.snapshot;
	let i = Math.max(0, t.tailIndex - 512);
	return foldActiveTurnTail(await e.readLines(i, t.tailIndex), { startIndex: i }).snapshot;
}
function readSessionRecords(e, t) {
	return parseNdjsonStream(() => sessionLineStore(e).readable(e, t));
}
function readSessionEventStream(e, t, n) {
	return sessionEventReadable(e, {
		startIndex: t,
		signal: n
	});
}
function readSessionEventHistory(e, t, n) {
	return sessionEventReadable(e, {
		follow: !1,
		startIndex: t,
		signal: n
	});
}
function sessionEventReadable(e, { signal: t, ...n }) {
	let r = new AbortController();
	let i = t === void 0 ? r.signal : AbortSignal.any([t, r.signal]);
	let a = streamSessionEvents(e, {
		...n,
		signal: i
	});
	return new ReadableStream({
		async pull(e) {
			let t = await a.next();
			r.signal.aborted || (t.done ? e.close() : e.enqueue(t.value));
		},
		async cancel() {
			r.abort(), await a.return(void 0);
		}
	});
}
function readSessionRecordHistory(e, t, n) {
	let r = t ?? 0;
	let i = r >= 0 ? readSessionRecords(e, r) : void 0;
	let a;
	let o = 0;
	let s = -1;
	let c = !1;
	let l = !1;
	return new ReadableStream({
		async start() {
			try {
				s = await (n ?? readSessionStreamTailIndex(e)), c = !0;
			} catch (e) {
				throw c = !0, i?.cancel().catch(() => {}), e;
			}
			l ? i?.cancel().catch(() => {}) : (o = r < 0 ? Math.max(0, s + 1 + r) : r) <= s ? a = (i ?? readSessionRecords(e, o)).getReader() : i?.cancel().catch(() => {});
		},
		async pull(e) {
			if (a === void 0 || o > s) {
				e.close(), await a?.cancel().catch(() => {});
				return;
			}
			let { done: t, value: n } = await a.read();
			t ? e.close() : (e.enqueue(n), o += 1);
		},
		async cancel() {
			l = !0, a === void 0 ? c || await i?.cancel().catch(() => {}) : await a.cancel().catch(() => {});
		}
	});
}
async function readSessionStreamTailIndex(e) {
	return await sessionLineStore(e).tail(e);
}
async function readSessionStreamTailInfo(e) {
	let t = sessionLineStore(e);
	if (t.tailInfo !== void 0) return await t.tailInfo(e);
	let [n, r] = await Promise.all([t.tail(e), t.streamVersion?.(e)]);
	return {
		streamVersion: r,
		tailIndex: n
	};
}
async function readSessionStreamVersion(e) {
	return await sessionLineStore(e).streamVersion?.(e);
}
async function readSessionActiveTurn(e) {
	try {
		return await readActiveTurnFromStream({
			getTailInfo: () => readSessionStreamTailInfo(e),
			async readLines(t, n) {
				if (t > n) return [];
				let r;
				let i;
				let a = [];
				let o = readSessionRecords(e, t).getReader();
				try {
					let e = t;
					for (; e <= n;) {
						let { done: t, value: n } = await o.read();
						if (t) break;
						let s = isV26Line(n);
						r === void 0 && s && (r = createV26HistoryReader());
						let c = r === void 0 ? isStoredLine(n) ? n : void 0 : r.read(n, e);
						if (c !== void 0) a.push(c), i = void 0;
						else if (s) {
							let e = n;
							let t = e.type;
							t === `turn.completed` || t === `turn.cancelled` || t === `turn.failed` || t === `session.completed` || t === `session.failed` ? i = void 0 : typeof e.data?.turnId == `string` && t !== `session.started` && t !== `session.waiting` && t !== `context.cleared` && (i = e.data.turnId);
						}
						e += 1;
					}
				} finally {
					await o.cancel().catch(() => {}), o.releaseLock();
				}
				return a.length === 0 && i !== void 0 && a.push({ progress: {
					data: {
						delta: ``,
						partId: `v26_tail`
					},
					scope: { turnId: i },
					type: `content.delta`
				} }), a;
			}
		});
	} catch (e) {
		if (isRunInactive(e) || isRunExpired(e)) return IDLE_ACTIVE_TURN;
		throw e;
	}
}
async function* streamSessionLines(e, t = {}) {
	let { follow: n = !0, signal: r } = t;
	let i = t.startIndex ?? 0;
	if (r?.aborted) return;
	let a;
	let o = i;
	if (!n || i < 0) {
		if (a = await readSessionStreamTailIndex(e), r?.aborted) return;
		i < 0 && (o = Math.max(0, a + 1 + i));
	}
	if (!n && a !== void 0 && o > a) return;
	let s = readSessionRecords(e, o).getReader();
	let cancel = () => void s.cancel(r?.reason).catch(() => {});
	r?.addEventListener(`abort`, cancel, { once: !0 });
	try {
		let e = o;
		for (; !r?.aborted;) {
			let { done: t, value: r } = await s.read();
			if (t || (yield {
				line: isStoredLine(r) ? r : void 0,
				position: e,
				record: r
			}, !n && a !== void 0 && e >= a)) return;
			e += 1;
		}
	} finally {
		r?.removeEventListener(`abort`, cancel), await s.cancel().catch(() => {}), s.releaseLock();
	}
}
async function* streamSessionEvents(e, t = {}) {
	let n = createEventReader();
	let r;
	for await (let { line: i, position: a, record: o } of streamSessionLines(e, t)) {
		r === void 0 && isV26Line(o) && (r = createV26HistoryReader(), a > 0 && await readV26Prefix(r, e, a, t.signal));
		let s = r === void 0 ? i : r.read(o, a);
		s !== void 0 && (yield* n.read(s, a));
	}
}
async function readV26Prefix(e, t, n, r) {
	for await (let { position: i, record: a } of streamSessionLines(t, {
		follow: !1,
		signal: r,
		startIndex: 0
	})) {
		if (i >= n) return;
		e.read(a, i);
	}
}
export { readSessionActiveTurn, readSessionEventHistory, readSessionEventStream, readSessionRecordHistory, readSessionRecords, readSessionStreamTailIndex, readSessionStreamTailInfo, readSessionStreamVersion, streamSessionEvents, streamSessionLines };
