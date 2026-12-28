import { emptySessionView, foldReceivedEvent, isProgressType } from "./eve16.mjs";
import { openInteractions } from "./eve32.mjs";
import { interaction } from "./eve90.mjs";
import { SessionNotActiveError, createChannelDeliveryMetadata, validateDeliveryIdempotencyKey } from "./eve45.mjs";
import { validateCustomDataPayload } from "./eve66.mjs";
import { prepareSessionHistory, serializeFilePartsInMessage } from "./eve72.mjs";
import { AuthKey, ContinuationHookTokensKey, ContinuationTokenKey, InitiatorAuthKey, SessionIdKey, SteeredByKey } from "./eve4.mjs";
import { parseAnswers } from "./eve91.mjs";
import { attachClientContext, readClientContext } from "./eve14.mjs";
import { IDLE_ACTIVE_TURN } from "./eve92.mjs";
function deliveryStatus(e, t, n) {
	switch (e) {
		case void 0: return n === `failed` ? `failed` : `working`;
		case `awaiting-input`: return `awaiting-input`;
		case `failed`:
		case `refused`: return `failed`;
		case `ignored`:
		case `applied`: return `completed`;
		case `handled`: return t === `cancelled` ? `cancelled` : t === `failed` ? `failed` : `completed`;
		default: return `failed`;
	}
}
function turnSummary(e) {
	let t = new ResponseSegment({ deliveryId: e });
	let n;
	let r;
	let i = !1;
	let a = /* @__PURE__ */ new Map();
	let o = /* @__PURE__ */ new Map();
	let s = /* @__PURE__ */ new Map();
	let c = /* @__PURE__ */ new Map();
	let l;
	let u = /* @__PURE__ */ new Map();
	let d;
	let f;
	let p;
	let m;
	return {
		observe: function(h) {
			h.type === `session.ended` && (i = !0), h.type === `delivery.consumed` && h.data.deliveryId === e && (r = h.data.turnId), h.type === `delivery.settled` && h.data.deliveryId === e && (n = h.data), h.type === `turn.settled` && a.set(h.data.turnId, h.data.outcome), t.observe(h) && (d = t.boundary);
			let g = failureOf(h);
			if (f = g ?? f, g !== void 0 && (h.type === `turn.settled` && c.set(h.data.turnId, g), h.type === `session.ended` && (l = g)), h.type === `content.completed` && (u.set(h.data.partId, {
				kind: h.data.kind,
				value: h.data.value
			}), h.data.kind === `result` && (m = h.data.value, h.scope?.turnId !== void 0 && s.set(h.scope.turnId, m))), h.type === `turn.settled`) {
				let e = (h.data.reply ?? []).flatMap((e) => {
					let t = u.get(e);
					return t?.kind === `text` && typeof t.value == `string` ? [t.value] : [];
				});
				p = e.length === 0 ? void 0 : e.join(`
`), o.set(h.data.turnId, p);
				for (let e of h.data.reply ?? []) {
					let t = u.get(e);
					t?.kind === `result` && s.set(h.data.turnId, t.value);
				}
			}
		},
		result: function() {
			let u = n?.turnId ?? r;
			let h = e === void 0 ? function(e, t) {
				return t === void 0 ? e?.type === `turn.settled` || e?.type === `session.ended` ? e.data.outcome : e?.type === `turn.paused` ? `awaiting-input` : `working` : `failed`;
			}(d, f) : deliveryStatus(n?.outcome, a.get(u ?? ``), l === void 0 ? void 0 : `failed`);
			if (e !== void 0) {
				let e = n?.outcome === `handled` || n?.outcome === `awaiting-input`;
				p = e && u !== void 0 ? o.get(u) : void 0, m = e && u !== void 0 ? s.get(u) : void 0, f = h === `failed` ? c.get(u ?? ``) ?? l : void 0, h === `failed` && f === void 0 && (f = {
					code: n?.outcome === `refused` ? `DELIVERY_REFUSED` : `DELIVERY_FAILED`,
					message: n?.reason ?? (n?.outcome === `refused` ? `The delivery was refused.` : `The delivery failed.`)
				});
			}
			return {
				boundary: d,
				failure: f,
				interactions: t.interactions,
				message: p,
				result: m,
				sessionEnded: i,
				status: h,
				outcome: n?.outcome
			};
		}
	};
}
function failureOf(e) {
	if (e.type === `turn.settled` && e.data.outcome === `failed`) return e.data.error ?? {
		code: `TURN_FAILED`,
		message: `The turn failed.`
	};
	if (e.type === `session.ended` && e.data.outcome === `failed`) return e.data.error ?? {
		code: `SESSION_FAILED`,
		message: `The session failed.`
	};
}
function endsTurn(e) {
	return e.type === `turn.settled` || e.type === `session.ended` || e.type === `turn.paused` && e.data.awaiting.some((e) => `interactionId` in e);
}
var ResponseSegment = class {
	#e = emptySessionView();
	#t;
	#n;
	constructor(e = {}) {
		this.#t = e.deliveryId;
	}
	get interactions() {
		return openInteractions(this.#e).flatMap((e) => interaction(this.#e, e.interactionId) ?? []);
	}
	get boundary() {
		return this.#n;
	}
	observe(e) {
		foldReceivedEvent(this.#e, e), (this.#t === void 0 ? endsTurn(e) : e.type === `session.ended` || e.type === `delivery.settled` && e.data.deliveryId === this.#t) && (this.#n = e);
		let t = `meta` in e ? e.meta : void 0;
		let n = typeof t == `object` && t && `endOfLine` in t ? t.endOfLine : void 0;
		return this.#n !== void 0 && n !== !1;
	}
};
function throwIfAborted(e) {
	if (e === void 0) return;
	let t = e.throwIfAborted;
	if (typeof t == `function`) {
		t.call(e);
		return;
	}
	if (!e.aborted) return;
	if (e.reason !== void 0) throw e.reason;
	let n = Error(`The operation was aborted.`);
	throw n.name = `AbortError`, n;
}
const sendReceipts = /* @__PURE__ */ new WeakMap();
var StreamDelivery = class {
	sessionId;
	deliveryId;
	inbox;
	#e;
	#t;
	constructor(e) {
		this.sessionId = e.sessionId, this.inbox = e.inbox, this.deliveryId = e.deliveryId, e.receipt !== void 0 && sendReceipts.set(this, e.receipt), this.#e = e.createStream;
	}
	async *stream(e) {
		throwIfAborted(e?.signal);
		for await (let t of this.#e(e)) throwIfAborted(e?.signal), yield t;
		throwIfAborted(e?.signal);
	}
	async result(e) {
		if (throwIfAborted(e?.signal), this.#t !== void 0) return this.#t;
		let t = turnSummary(this.deliveryId);
		for await (let n of this.stream(e)) t.observe(n);
		let n = t.result();
		if (n.status === `working` || n.outcome === void 0) throw Error(`The stream ended before the accepted delivery settled.`);
		let r = {
			data: n.result,
			deliveryId: this.deliveryId,
			interactions: n.interactions,
			outcome: n.outcome,
			reply: n.message,
			sessionEnded: n.sessionEnded,
			sessionId: this.sessionId
		};
		let i = n.status === `failed` ? {
			...r,
			status: `failed`,
			error: n.failure ?? {
				code: `DELIVERY_FAILED`,
				message: `The delivery failed.`
			}
		} : {
			...r,
			status: n.status
		};
		return this.#t = i, i;
	}
};
async function* deliveryEvents(e, t, n, r) {
	let i = new ResponseSegment({ deliveryId: t });
	let a = !1;
	let o = [];
	for await (let n of e) {
		if (!a) {
			if (n.type === `session.ended`) throw Error(`The session ended before admitting the accepted delivery.`);
			if (o[0]?.meta.position.line !== n.meta.position.line) {
				for (let e of o) r?.(e);
				o = [];
			}
			if (o.push(n), n.type !== `delivery.admitted` || n.data.deliveryId !== t) continue;
			a = !0;
		}
		let e = o.length > 0 ? o : [n];
		o = [];
		for (let t of e) {
			let e = i.observe(t);
			if (yield t, e) return;
		}
	}
	if (!n?.aborted) throw Error(`The stream ended before the accepted delivery settled.`);
}
const RESOLVED_DELIVERY = Symbol.for(`eve.channel.resolvedDelivery`);
function getAttachedCommandDelivery(e) {
	return e[RESOLVED_DELIVERY];
}
function commandDelivery(e, t, n, r = {}) {
	if (t.status !== `accepted` && t.status !== `reset`) throw new SessionNotActiveError();
	let i = t[RESOLVED_DELIVERY];
	if (i !== void 0) return i;
	let a = t.status === `reset` ? t.previousSessionId : t.sessionId;
	let { onEvent: o, ...s } = r;
	return new StreamDelivery({
		inbox: `inbox` in t ? t.inbox : void 0,
		sessionId: a,
		deliveryId: n,
		createStream: async function* (t) {
			let r = await e.getEventStream(a, {
				...s,
				signal: t?.signal
			});
			if (o === void 0) yield* deliveryEvents(r, n, t?.signal);
			else for await (let e of deliveryEvents(r, n, t?.signal, o)) o(e), yield e;
		}
	});
}
function storedTurnPolicy(e) {
	return typeof e == `string` ? { turnPolicy: e } : e.mode !== `steer` || e.principal === void 0 || e.principal === `match` ? { turnPolicy: e.mode } : {
		turnPolicy: `steer`,
		principalPolicy: e.principal
	};
}
function controlCommand(e, t) {
	let n = crypto.randomUUID();
	return t?.auth === void 0 ? {
		...e,
		deliveryId: n
	} : {
		...e,
		auth: t.auth,
		deliveryId: n
	};
}
function toChannelLocalContinuationToken(e) {
	let t = e.indexOf(`:`);
	return t < 0 ? e : e.slice(t + 1);
}
function internalSession(e) {
	return e;
}
const SESSION_SEND_OPTION_KEYS = [
	`auth`,
	`context`,
	`history`,
	`idempotencyKey`,
	`metadata`,
	`outputSchema`,
	`title`,
	`turnPolicy`
];
function toSessionSendOptions(e) {
	validateDeliveryIdempotencyKey(e.idempotencyKey);
	let t = {};
	for (let n of SESSION_SEND_OPTION_KEYS) e[n] !== void 0 && (t[n] = e[n]);
	return t;
}
function createSession(e, t, n = {}) {
	let r = 0;
	let observeEvent = (e) => {
		if (e.meta?.endOfLine !== !0 || isProgressType(e.type)) return;
		let t = e.meta.position.line + 1;
		t > r && (r = t);
	};
	let deliveryOptions = (e, t = {}) => ({
		...t,
		onEvent: observeEvent,
		...e && r > 0 && { startIndex: r }
	});
	let i = n.preserveAuthAttributes?.length ? { preserveAuthAttributes: n.preserveAuthAttributes } : void 0;
	return {
		id: e,
		async send(r, a) {
			validateDeliveryIdempotencyKey(a.idempotencyKey);
			let o = a.idempotencyKey === void 0 && a.deliveryId === void 0;
			let s = deliveryOptions(o);
			let c = createDelivery(n, a.deliveryId);
			let l = sessionCallbackToTurnCaller(a.callback);
			let u = prepareSessionHistory(a.history);
			let d = attachClientContext({ message: serializeFilePartsInMessage(r) }, readClientContext(a));
			a.context !== void 0 && (d.context = a.context), u !== void 0 && (d.history = u), a.metadata !== void 0 && (d.metadata = a.metadata), a.outputSchema !== void 0 && (d.outputSchema = a.outputSchema);
			let f = {
				idempotencyKey: a.idempotencyKey,
				auth: a.auth,
				delivery: c,
				kind: `send`,
				payload: d,
				...i,
				requestId: n.requestId,
				...storedTurnPolicy(a.turnPolicy ?? n.turnPolicy ?? "steer"),
				title: a.title
			};
			return commandDelivery(t, await t.dispatchSession({
				command: l === void 0 ? f : {
					...f,
					caller: l
				},
				sessionId: e,
				inbox: a.inbox
			}), c.deliveryId, s);
		},
		async reply(r, i) {
			if (validateDeliveryIdempotencyKey(i.idempotencyKey), typeof r != `string` || r.trim().length === 0) throw Error(`reply() requires nonempty text.`);
			let a = deliveryOptions(i.idempotencyKey === void 0);
			let o = createDelivery(n);
			return commandDelivery(t, await t.dispatchSession({
				command: {
					idempotencyKey: i.idempotencyKey,
					auth: i.auth,
					delivery: o,
					kind: `send`,
					payload: { message: r },
					reply: !0,
					requestId: n.requestId,
					turnPolicy: `queue`
				},
				sessionId: e
			}), o.deliveryId, a);
		},
		async respond(r, a) {
			if (validateDeliveryIdempotencyKey(a.idempotencyKey), r.length === 0) throw Error(`respond() requires at least one answer.`);
			let o = parseAnswers(r);
			let s = a.idempotencyKey === void 0 && a.deliveryId === void 0;
			let c = deliveryOptions(s);
			let l = sessionCallbackToTurnCaller(a.callback);
			let u = createDelivery(n, a.deliveryId);
			let d = attachClientContext({ answers: o }, readClientContext(a));
			a.context !== void 0 && (d.context = a.context), a.outputSchema !== void 0 && (d.outputSchema = a.outputSchema);
			let f = {
				idempotencyKey: a.idempotencyKey,
				auth: a.auth,
				delivery: u,
				kind: `send`,
				payload: d,
				...i,
				requestId: n.requestId
			};
			return commandDelivery(t, await t.dispatchSession({
				command: l === void 0 ? f : {
					...f,
					caller: l
				},
				sessionId: e,
				inbox: a.inbox
			}), u.deliveryId, c);
		},
		async cancel(n) {
			let r = deliveryOptions(!0);
			let i = controlCommand({
				kind: `cancel`,
				turnId: n?.turnId
			}, n);
			return commandDelivery(t, await t.dispatchSession({
				command: i,
				sessionId: e
			}), i.deliveryId, r);
		},
		async prewarm() {
			return await t.dispatchSession({
				command: {
					kind: `prewarm`,
					targetDeploymentId: n.acceptedDeploymentId
				},
				sessionId: e
			});
		},
		async compact(n) {
			let r = deliveryOptions(!0);
			let i = controlCommand({ kind: `compact` }, n);
			return commandDelivery(t, await t.dispatchSession({
				command: i,
				sessionId: e
			}), i.deliveryId, r);
		},
		async clear(n) {
			let r = deliveryOptions(!0);
			let i = controlCommand({ kind: `clear` }, n);
			return commandDelivery(t, await t.dispatchSession({
				command: i,
				sessionId: e
			}), i.deliveryId, r);
		},
		async end(n) {
			let r = deliveryOptions(!0, { follow: !1 });
			let i = controlCommand({
				kind: `reset`,
				reason: n?.reason
			}, n);
			return commandDelivery(t, await t.dispatchSession({
				command: i,
				sessionId: e
			}), i.deliveryId, r);
		},
		emitData(n, r, i) {
			return emitSessionData(t, e, n, r, i);
		},
		async getTurnState() {
			return t.getTurnState === void 0 ? IDLE_ACTIVE_TURN : await t.getTurnState(e);
		},
		stream(n) {
			return { [Symbol.asyncIterator]() {
				let r;
				return {
					async next() {
						r ??= t.getEventStream(e, n).then((e) => e.getReader());
						let i = await (await r).read();
						return i.done ? {
							done: !0,
							value: void 0
						} : (observeEvent(i.value), i);
					},
					async return() {
						return await (await r?.catch(() => void 0))?.cancel(), {
							done: !0,
							value: void 0
						};
					}
				};
			} };
		},
		async getLineStream(n) {
			return t.getLineStream(e, n);
		},
		async getStreamTailIndex() {
			return t.getStreamTailIndex(e);
		},
		...t.getStreamTailInfo !== void 0 && { getStreamTailInfo: () => t.getStreamTailInfo(e) },
		async getStreamVersion() {
			return await t.getStreamVersion?.(e);
		},
		async hasRunnableOwner() {
			return await t.hasRunnableOwner?.(e) ?? !0;
		},
		async getChildBinding(n) {
			return await t.readChildBinding?.(e, n);
		}
	};
}
function createAttachSessionFn(e, t = {}) {
	return (n) => createSession(n, e, t);
}
function createDelivery(e, t) {
	let n = createChannelDeliveryMetadata({
		channelKind: `http`,
		channelName: `http`,
		...e
	});
	return t === void 0 ? n : {
		...n,
		deliveryId: t
	};
}
function buildChannelContext(e) {
	return {
		session: {
			get id() {
				return e.get(SessionIdKey) ?? ``;
			},
			get auth() {
				let t = e.get(SteeredByKey);
				return {
					current: e.get(AuthKey) ?? null,
					initiator: e.get(InitiatorAuthKey) ?? null,
					...t !== void 0 && t.length > 0 && { steeredBy: t }
				};
			}
		},
		get continuation() {
			let t = e.get(ContinuationTokenKey);
			if (t !== void 0 && t.length !== 0) return {
				token: toChannelLocalContinuationToken(t),
				alias(n) {
					if (n.length === 0) throw Error(`A session alias requires a nonempty token.`);
					let r = function(e, t) {
						let n = e.indexOf(`:`);
						if (n <= 0) throw Error(`Cannot set session continuation token without an existing namespaced continuation token. Start the session with a placeholder continuationToken.`);
						return `${e.slice(0, n + 1)}${t}`;
					}(t, n);
					t !== r && (e.set(ContinuationHookTokensKey, (e) => {
						let n = e ?? [t];
						return n.includes(r) ? n : [...n, r];
					}), e.set(ContinuationTokenKey, r));
				}
			};
		}
	};
}
function sessionCallbackToTurnCaller(e) {
	return e === void 0 ? void 0 : {
		callId: e.callId,
		replyTo: {
			kind: `callback`,
			token: e.token,
			url: e.url
		},
		subagentName: e.subagentName
	};
}
async function emitSessionData(e, t, n, r, i) {
	let a = validateCustomDataPayload(n, r, i);
	if ((await e.dispatchSession({
		command: {
			kind: `emit-data`,
			data: a
		},
		sessionId: t
	})).status !== `accepted`) throw new SessionNotActiveError();
}
export { buildChannelContext, commandDelivery, controlCommand, createAttachSessionFn, createSession, getAttachedCommandDelivery, internalSession, sessionCallbackToTurnCaller, storedTurnPolicy, toSessionSendOptions };
