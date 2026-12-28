import { contextStorage, loadContext } from "./eve6.mjs";
import { ContextKey } from "./eve2.mjs";
import { parseJsonValue } from "./eve25.mjs";
import { isDeeplyFrozenData } from "./eve26.mjs";
import { AuthKey, InitiatorAuthKey } from "./eve4.mjs";
import { applyAudienceCeiling, applyLiveDeliveryAudienceCeiling, defaultContentCapture, intersectInstrumentationDecisions, isSampledTrace, readInstrumentationDecision, resolveTracePolicy, resolveTracePolicyDecision, shouldCaptureInstrumentationContent, traceContentCeilingToDecision } from "./eve28.mjs";
import { n } from "./eve20.mjs";
import { isObject, readNonEmptyString } from "./eve19.mjs";
import { createLogger, formatError } from "./eve18.mjs";
const traceSteps = /* @__PURE__ */ new WeakMap();
const turnScopes = /* @__PURE__ */ new WeakSet();
function instrumentationScope(e, t) {
	let n = e.rootSessionId === void 0 ? {
		...e,
		rootSessionId: e.sessionId
	} : e;
	return t !== void 0 && traceSteps.set(n, t), n;
}
function traceStepIndex(e) {
	return traceSteps.get(e);
}
function turnScope(e) {
	let t = instrumentationScope({
		...e,
		attempt: 0,
		runId: e.turnId
	});
	return turnScopes.add(t), t;
}
function isTurnScope(e) {
	return turnScopes.has(e);
}
function copyScopeMarks(e, t) {
	let n = traceSteps.get(e);
	n !== void 0 && traceSteps.set(t, n), turnScopes.has(e) && turnScopes.add(t);
}
const SERIALIZED_INSTRUMENTATION_STATE_KEYS = {
	activeChannelDeliveries: `eve.activeChannelDeliveries`,
	providerState: `eve.harness.instrumentationState`
};
function preserveSerializedInstrumentationState(e, t) {
	let n = e;
	for (let e of Object.values(SERIALIZED_INSTRUMENTATION_STATE_KEYS)) {
		let r = t[e];
		r !== void 0 && (n = {
			...n,
			[e]: r
		});
	}
	return n;
}
const InstrumentationStateKey = new ContextKey(SERIALIZED_INSTRUMENTATION_STATE_KEYS.providerState, { codec: {
	deserialize: function(e) {
		if (typeof e != `object` || !e || Array.isArray(e)) return {};
		let t = {};
		for (let [n, r] of Object.entries(e)) {
			if (typeof r != `object` || !r || Array.isArray(r)) continue;
			let e = r;
			let i = typeof e.attemptId == `string` ? e.attemptId : void 0;
			let a = typeof e.sessionId == `string` ? e.sessionId : void 0;
			let o = typeof e.turnId == `string` ? e.turnId : void 0;
			let s = {};
			e.abandoned === !0 && (s.abandoned = !0), i !== void 0 && (s.attemptId = i), a !== void 0 && (s.sessionId = a), o !== void 0 && (s.turnId = o), e.value !== void 0 && (s.value = cloneAndFreezeJson(e.value)), t[n] = s;
		}
		return t;
	},
	serialize: (e) => e
} });
function instrumentationStateSlot(e, t, n = {}) {
	let r = stateKey(e, t);
	let i = !0;
	return {
		get: () => i ? contextStorage.getStore()?.get(InstrumentationStateKey)?.[r]?.value : void 0,
		revoke: () => {
			i = !1;
		},
		set: (e) => {
			if (!i) return;
			let t = e === void 0 ? void 0 : cloneAndFreezeJson(parseJsonValue(e));
			writeInstrumentationState((e) => {
				if (t === void 0) return writeSlot(e, r, void 0);
				let i = e[r];
				let a = { value: t };
				return i?.abandoned === !0 && (a.abandoned = !0), assignOwner(a, n), writeSlot(e, r, a);
			});
		}
	};
}
function abandonInstrumentationState(e, t, n = {}) {
	let r = stateKey(e, t);
	writeInstrumentationState((e) => {
		let t = e[r];
		let i = {
			attemptId: n.attemptId ?? t?.attemptId,
			sessionId: n.sessionId ?? t?.sessionId,
			turnId: n.turnId ?? t?.turnId
		};
		let a = { abandoned: !0 };
		return assignOwner(a, i), t?.value !== void 0 && (a.value = t.value), writeSlot(e, r, a);
	});
}
function isInstrumentationStateAbandoned(e, t) {
	return contextStorage.getStore()?.get(InstrumentationStateKey)?.[stateKey(e, t)]?.abandoned === !0;
}
function releaseAllInstrumentationState(e) {
	let t = `\0${e}`;
	releaseMatchingInstrumentationState((e) => e.endsWith(t));
}
function releaseAllInstrumentationAttemptState(e) {
	releaseMatchingInstrumentationState((t, n) => n.attemptId === e);
}
function releaseAllInstrumentationTurnState(e, t) {
	releaseMatchingInstrumentationState((n, r) => r.sessionId === e && (t === void 0 || r.turnId === t));
}
function releaseMatchingInstrumentationState(e) {
	let t = contextStorage.getStore()?.get(InstrumentationStateKey);
	t !== void 0 && Object.entries(t).some(([t, n]) => e(t, n)) && writeInstrumentationState((t) => {
		let n = { ...t };
		for (let [r, i] of Object.entries(t)) e(r, i) && delete n[r];
		return n;
	});
}
function writeSlot(e, t, n) {
	if (n === void 0) {
		let n = { ...e };
		return delete n[t], n;
	}
	return {
		...e,
		[t]: n
	};
}
function writeInstrumentationState(e) {
	{
		let t = InstrumentationStateKey, n = e;
		contextStorage.getStore() !== void 0 && loadContext().set(t, (e) => n(e ?? {}));
	}
}
function assignOwner(e, t) {
	t.attemptId !== void 0 && (e.attemptId = t.attemptId), t.sessionId !== void 0 && (e.sessionId = t.sessionId), t.turnId !== void 0 && (e.turnId = t.turnId);
}
function stateKey(e, t) {
	return `${e}\0${t}`;
}
function cloneAndFreezeJson(e) {
	if (isDeeplyFrozenData(e)) return e;
	if (Array.isArray(e)) return Object.freeze(e.map((e) => cloneAndFreezeJson(e)));
	if (typeof e != `object` || !e) return e;
	let t = {};
	for (let [n, r] of Object.entries(e)) t[n] = cloneAndFreezeJson(r);
	return Object.freeze(t);
}
function summarizeInstrumentationPrincipal(e, t) {
	if (e !== void 0) return e === null ? { type: `none` } : instrumentationPrincipal(e.principalType, shouldCaptureInstrumentationContent(t) ? e.principalId : void 0);
}
function instrumentationPrincipal(e, t) {
	let n$1 = isInstrumentationPrincipalType(e) && e !== `none` ? e : `other`;
	let r = n(t);
	return r === void 0 ? { type: n$1 } : {
		id: r,
		type: n$1
	};
}
function applyPrincipalTraceDecision(e, t) {
	if (e !== void 0) return e.type !== `none` && t?.action === `record` && t.recordInputs && t.recordOutputs ? e : { type: e.type };
}
function readInstrumentationPrincipals(e, t, n = resolveTracePolicyDecision(!0, t)) {
	return {
		currentPrincipal: applyPrincipalTraceDecision(summarizeInstrumentationPrincipal(e.get(AuthKey), t), n),
		initiatorPrincipal: applyPrincipalTraceDecision(summarizeInstrumentationPrincipal(e.get(InitiatorAuthKey), t), n)
	};
}
function readGatewayRouting(e) {
	if (!isObject(e)) return;
	let t = pickStrings(isObject(e.affinity) ? e.affinity : void 0, [
		`displacedProvider`,
		`outcome`,
		`pinnedProvider`
	]);
	let n = { ...pickStrings(e, [
		`clientSessionId`,
		`clientSessionIdSource`,
		`finalProvider`
	]) };
	return t !== void 0 && (n.affinity = t), Object.keys(n).length === 0 ? void 0 : n;
}
function pickStrings(e, t) {
	if (e === void 0) return;
	let n = {};
	for (let r of t) {
		let t = readNonEmptyString(e[r]);
		t !== void 0 && (n[r] = t);
	}
	return Object.keys(n).length === 0 ? void 0 : n;
}
const DECIMAL_NUMBER_RE = /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/u;
function parseNonNegativeUsd(e) {
	if (typeof e == `number`) return Number.isFinite(e) && e >= 0 ? e : void 0;
	if (typeof e == `string`) {
		let t = e.trim();
		if (!DECIMAL_NUMBER_RE.test(t)) return;
		let n = Number(t);
		return Number.isFinite(n) && n >= 0 ? n : void 0;
	}
}
function extractProviderCosts(e) {
	if (e === void 0) return {};
	let t = isObject(e.gateway) ? e.gateway : void 0;
	let n = t === void 0 ? void 0 : parseNonNegativeUsd(t.cost);
	let r = t === void 0 ? void 0 : parseNonNegativeUsd(t.marketCost);
	let i = n;
	if (i === void 0) {
		let t = isObject(e.openrouter) ? e.openrouter : void 0;
		let n = t !== void 0 && isObject(t.usage) ? t.usage : void 0;
		i = n === void 0 ? void 0 : parseNonNegativeUsd(n.cost);
	}
	return {
		...i !== void 0 && { costUsd: i },
		...r !== void 0 && { marketCostUsd: r }
	};
}
const SAFE_MODEL_ERROR_TYPES = /* @__PURE__ */ new Set([
	`AI_APICallError`,
	`AI_LoadAPIKeyError`,
	`AI_RetryError`,
	`ContentFilteredModelResponseError`,
	`EmptyModelResponseError`,
	`GatewayAuthenticationError`,
	`GatewayInternalServerError`,
	`GatewayInvalidRequestError`,
	`GatewayModelNotFoundError`,
	`GatewayRateLimitError`,
	`GatewayTimeoutError`,
	`ModelCredentialFailure`,
	`ModelStreamStalledError`
]);
function resolveDefaultContentCapture(e, t) {
	let inheritedAllows = (e) => t?.emit !== !1 && e !== !1;
	let n = defaultContentCapture(e.conversation, e.forwardedTracePolicy?.ceiling);
	let r = n.recordInputs && inheritedAllows(t?.recordInputs);
	let i = n.recordOutputs && inheritedAllows(t?.recordOutputs);
	if (e.traceSeed !== void 0 && (r || i)) {
		let t = e.traceSeed.decision ?? resolveTracePolicyDecision(isSampledTrace(e.traceSeed), e.conversation);
		let n = applyLiveDeliveryAudienceCeiling(t, e.audience, e.forwardedTracePolicy, e.conversation.environment);
		if (n.action === `drop`) return {
			recordInputs: !1,
			recordOutputs: !1
		};
		r &&= n.recordInputs, i &&= n.recordOutputs;
	}
	return {
		recordInputs: r,
		recordOutputs: i
	};
}
function fallbackTelemetryForContentCapture(e) {
	if (!(e.recordInputs && e.recordOutputs)) return {
		recordInputs: e.recordInputs,
		recordOutputs: e.recordOutputs
	};
}
function resolveInstrumentationTraceDecision(e, t, n, r, i) {
	if (e !== void 0) return r?.decision === void 0 ? i === void 0 ? r === void 0 ? resolveTracePolicy(e.tracePolicy, {
		agentName: t,
		...n
	}) : resolveTracePolicyDecision(isSampledTrace(r), n) : i : readInstrumentationDecision(r.decision);
}
function instrumentationEventForTraceDecision(e, t, n, r = {}) {
	let i = r.applyAudienceCeiling === !1 ? t : applyAudienceCeiling(t, n);
	return i.action === `drop` ? withoutInstrumentationContent(e) : withInstrumentationDecision(e, i);
}
function withoutInstrumentationContent(e) {
	return withInstrumentationDecision(e, {
		action: `record`,
		recordInputs: !1,
		recordOutputs: !1
	});
}
function withInstrumentationDecision(e, t) {
	switch (e.type) {
		case `session.started`: return t.recordInputs ? e : Object.freeze({
			...e,
			title: void 0
		});
		case `call.requested`: return t.recordInputs ? e : Object.freeze({
			...e,
			input: void 0,
			capability: Object.freeze({
				...e.capability,
				label: void 0
			})
		});
		case `decision.started`:
		case `delivery.consumed`:
		case `model.call.started`: return t.recordInputs ? e : Object.freeze({
			...e,
			input: void 0
		});
		case `interaction.opened`: return t.recordOutputs ? e : Object.freeze({
			...e,
			request: void 0
		});
		case `interaction.settled`: return Object.freeze({
			...e,
			error: t.recordOutputs ? e.error : void 0,
			answer: t.recordInputs ? e.answer : void 0,
			responder: applyPrincipalTraceDecision(e.responder, t)
		});
		case `decision.settled`: return t.recordOutputs || e.outcome === `failed` ? e : Object.freeze({
			...e,
			output: void 0
		});
		case `call.settled`: return t.recordOutputs ? e : Object.freeze({
			...e,
			error: void 0,
			output: void 0
		});
		case `model.call.settled`:
			if (e.outcome === `failed`) {
				if (t.recordOutputs) return e;
				let n = e.error instanceof Error ? e.error.name : e.errorType;
				let r = n !== void 0 && SAFE_MODEL_ERROR_TYPES.has(n) ? n : void 0;
				return Object.freeze({
					...e,
					error: void 0,
					errorType: r
				});
			}
			return t.recordOutputs ? e : Object.freeze({
				...e,
				content: void 0,
				providerMetadata: e.providerMetadata === void 0 ? void 0 : structuralProviderMetadata(e.providerMetadata)
			});
		case `memory.operation.settled`: return e.outcome === `failed` ? t.recordOutputs ? e : Object.freeze({
			...e,
			error: void 0
		}) : t.recordInputs ? e : Object.freeze({
			...e,
			outputRecords: void 0
		});
		case `model.retried`:
		case `model.settled`:
		case `session.ended`:
		case `turn.settled`: return t.recordOutputs ? e : Object.freeze({
			...e,
			error: void 0
		});
		default: return e;
	}
}
function structuralProviderMetadata(e) {
	let t = {};
	let n = e.gateway;
	if (typeof n == `object` && n && !Array.isArray(n)) {
		let e = {};
		for (let t of [`cost`, `marketCost`]) parseNonNegativeUsd(n[t]) !== void 0 && (e[t] = n[t]);
		(typeof n.generationId == `string` || typeof n.generationId == `number`) && (e.generationId = n.generationId);
		let r = readGatewayRouting(n.routing);
		r !== void 0 && (e.routing = r), Object.keys(e).length > 0 && (t.gateway = Object.freeze(e));
	}
	let r = e.openrouter;
	if (typeof r == `object` && r && !Array.isArray(r)) {
		let e = r.usage;
		if (typeof e == `object` && e && !Array.isArray(e)) {
			let n = e.cost;
			parseNonNegativeUsd(n) !== void 0 && (t.openrouter = Object.freeze({ usage: Object.freeze({ cost: n }) }));
		}
	}
	return Object.freeze(t);
}
const log = createLogger(`harness.instrumentation-dispatch`);
function createInstrumentationDispatcher(e, t) {
	let n = t.handlerTimeoutMs ?? 5e3;
	let r = Array.isArray(e) ? {
		parallel: [],
		serialAfter: [],
		serialBefore: e.map((e, t) => ({
			...e,
			name: e.name ?? `provider-${String(t)}`
		}))
	} : {
		parallel: e.parallel ?? [],
		serialAfter: e.serialAfter ?? [],
		serialBefore: e.serialBefore ?? []
	};
	let i = [
		...r.serialBefore,
		...r.parallel,
		...r.serialAfter
	];
	let hasHandlers = (...e) => i.some(({ events: t }) => e.some((e) => t?.[e] !== void 0));
	let a = /* @__PURE__ */ new Set();
	function forTrace(e, t) {
		let o = /* @__PURE__ */ new WeakMap();
		let s = t?.ceiling === void 0 ? void 0 : traceContentCeilingToDecision(t.ceiling);
		let c = new Map(i.map((t) => {
			let n = resolveTracePolicy(t.tracePolicy, e, (e) => {
				a.has(t) || (a.add(t), log.warn(`instrumentation provider trace policy failed`, {
					error: formatError(e),
					provider: t.name
				}));
			});
			return [t, s === void 0 ? n : intersectInstrumentationDecisions(n, s)];
		}));
		let l = [...c.values()].some((e) => e.action === `record` && e.recordInputs);
		let u = [...c.values()].some((e) => e.action === `record` && e.recordOutputs);
		return {
			hasHandlers,
			capturesContent: l || u,
			capturesInputs: l,
			capturesOutputs: u,
			forTrace,
			publish: async (e) => {
				let t = function(e, t, n) {
					let r = t.get(n);
					if (r !== void 0) return r;
					let i = snapshotPlainValue(e, t);
					return `scope` in n && `scope` in i && copyScopeMarks(n.scope, i.scope), t.set(n, i), i;
				}(withInstrumentationDecision(e, {
					action: `record`,
					recordInputs: l,
					recordOutputs: u
				}), o, e);
				let i = /* @__PURE__ */ new Map();
				let visibleEvent = (e) => {
					let n = c.get(e);
					if (n === void 0 || n.action === `drop`) return withoutInstrumentationContent(t);
					if (n.recordInputs && t.type === `decision.started` && Array.isArray(t.input?.state) && t.input.state.some((e) => e?.type === `file`)) return snapshotPlainValue(t, /* @__PURE__ */ new WeakMap(), !0);
					if (n.recordInputs && n.recordOutputs) return t;
					let r = `${String(n.recordInputs)}:${String(n.recordOutputs)}`;
					let a = i.get(r);
					return a === void 0 && (a = withInstrumentationDecision(t, n), i.set(r, a)), a;
				};
				let admitted = (e) => c.get(e)?.action === `record`;
				try {
					try {
						for (let e of r.serialBefore) admitted(e) && await dispatchToProvider(e, t, n, () => visibleEvent(e));
						let e = r.parallel.filter(admitted);
						if (e.length === 1) {
							let r = e[0];
							await dispatchToProvider(r, t, n, () => visibleEvent(r));
						} else if (e.length > 1) {
							let r = (await Promise.allSettled(e.map((e) => dispatchToProvider(e, t, n, () => visibleEvent(e))))).find((e) => e.status === `rejected`);
							if (r !== void 0) throw r.reason;
						}
					} finally {
						for (let e of r.serialAfter) admitted(e) && await dispatchToProvider(e, t, n, () => visibleEvent(e));
					}
				} finally {
					releaseTerminalState(t);
				}
			}
		};
	}
	let o = !1;
	return {
		hasHandlers,
		capturesContent: !1,
		forTrace,
		async publish(e) {
			o || (o = !0, log.debug(`instrumentation event published without trace binding`, { eventType: e.type }));
		}
	};
}
function snapshotPlainValue(e, t, n = !1) {
	if (Array.isArray(e)) {
		let r = t.get(e);
		if (r !== void 0) return r;
		let i = [];
		t.set(e, i);
		for (let r of e) i.push(snapshotPlainValue(r, t, n));
		return Object.freeze(i);
	}
	if (typeof e != `object` || !e) return e;
	let r;
	try {
		r = Object.getPrototypeOf(e);
	} catch {
		return e;
	}
	if (r !== Object.prototype && r !== null) {
		if (!n) return e;
		if (e instanceof Uint8Array) return new Uint8Array(e);
		if (e instanceof ArrayBuffer) return e.slice(0);
		if (e instanceof URL) return new URL(e.href);
	}
	let i = t.get(e);
	if (i !== void 0) return i;
	let a = {};
	t.set(e, a);
	for (let [r, i] of Object.entries(e)) a[r] = snapshotPlainValue(i, t, n);
	return Object.freeze(a);
}
async function dispatchToProvider(e, t, n, r) {
	let i = t.type.endsWith(`.started`) || t.type === `delivery.consumed` || t.type === `call.requested` || t.type === `interaction.opened`;
	if (`scope` in t && isTurnScope(t.scope) && e.receivesTurnScopes !== !0) return;
	let a = t.type === `delivery.consumed` || t.type === `delivery.settled` && t.outcome === `ignored` || t.type === `delivery.settled` && t.outcome === `handled` || t.type === `delivery.settled` && t.outcome === `failed` || t.type === `decision.started` || t.type === `decision.settled` || t.type === `memory.operation.started` || t.type === `memory.operation.settled` ? {
		sessionId: t.sessionId,
		turnId: t.turnId
	} : `scope` in t ? t.type.startsWith(`call.`) || t.type.startsWith(`interaction.`) ? {
		sessionId: t.scope.sessionId,
		turnId: t.scope.turnId
	} : t.type.startsWith(`model.call.`) || t.type.startsWith(`model.`) ? { attemptId: attemptIdempotencyKey(t.scope) } : {} : {};
	let o = e.name;
	let s = e.stateNamespace ?? o;
	if (isInstrumentationStateAbandoned(s, t.idempotencyKey)) return;
	let c = e.events?.[t.type];
	if (c === void 0) return;
	let l = instrumentationStateSlot(s, t.idempotencyKey, a);
	try {
		await withTimeout(async () => {
			let t = r();
			await c(e.projectEvent === void 0 ? t : await e.projectEvent(t), { state: l });
		}, n, () => {
			l.revoke(), i && abandonInstrumentationState(s, t.idempotencyKey, a);
		}) || log.warn(`instrumentation provider timed out`, {
			boundary: t.type,
			provider: o,
			timeoutMs: n
		});
	} catch (e) {
		log.warn(`instrumentation provider failed`, {
			boundary: t.type,
			error: formatError(e),
			provider: o
		});
	} finally {
		l.revoke();
	}
}
async function withTimeout(e, t, n) {
	let r;
	try {
		return await Promise.race([Promise.resolve(e()).then(() => !0), new Promise((e) => {
			r = setTimeout(() => {
				n(), e(!1);
			}, t);
		})]);
	} finally {
		clearTimeout(r);
	}
}
function releaseTerminalState(e) {
	var t;
	((t = e.type).endsWith(`.completed`) || t.endsWith(`.failed`) || t.endsWith(`.cancelled`) || t.endsWith(`.settled`) || t === `session.ended` || t === `model.retried`) && releaseAllInstrumentationState(e.idempotencyKey), (e.type === `model.settled` || e.type === `model.retried`) && releaseAllInstrumentationAttemptState(attemptIdempotencyKey(e.scope)), e.type === `session.ended` && releaseAllInstrumentationTurnState(e.sessionId), e.type === `turn.settled` && e.outcome !== `completed` && releaseAllInstrumentationTurnState(e.sessionId, e.turnId);
}
function sessionIdempotencyKey(e) {
	return `session:${e}`;
}
function turnIdempotencyKey(e, t) {
	return `turn:${e}:${t}`;
}
function attemptIdempotencyKey(e) {
	return `model-run:${e.sessionId}:${e.runId}:${e.attempt}`;
}
function modelCallIdempotencyKey(e, t, n) {
	return `model:${e.sessionId}:${e.runId}:${e.attempt}:${String(t)}:${String(n)}`;
}
function toolCallIdempotencyKey(e, t, n) {
	return `tool:${e.sessionId}:${e.runId}:${e.attempt}:${t}:${String(n)}`;
}
function inputIdempotencyKey(e, t, n) {
	return `input:${e}:${t}:${n}`;
}
function channelDeliveryIdempotencyKey(e, t) {
	return `channel-delivery:${e}:${t}`;
}
function actionIdempotencyKey(e, t, n) {
	return `action:${e}:${t}:${n}`;
}
const INSTRUMENTATION_PRINCIPAL_TYPES = [
	`anonymous`,
	`app`,
	`local-dev`,
	`none`,
	`other`,
	`runtime`,
	`service`,
	`unknown`,
	`user`
];
function isInstrumentationPrincipalType(e) {
	return INSTRUMENTATION_PRINCIPAL_TYPES.some((t) => t === e);
}
function createInstrumentationHooks(e, t = {}) {
	return createInstrumentationDispatcher(e, t);
}
export { actionIdempotencyKey, applyPrincipalTraceDecision, attemptIdempotencyKey, channelDeliveryIdempotencyKey, createInstrumentationHooks, extractProviderCosts, fallbackTelemetryForContentCapture, inputIdempotencyKey, instrumentationEventForTraceDecision, instrumentationPrincipal, instrumentationScope, modelCallIdempotencyKey, parseNonNegativeUsd, preserveSerializedInstrumentationState, readGatewayRouting, readInstrumentationPrincipals, resolveDefaultContentCapture, resolveInstrumentationTraceDecision, sessionIdempotencyKey, snapshotPlainValue, structuralProviderMetadata, toolCallIdempotencyKey, traceStepIndex, turnIdempotencyKey, turnScope, withoutInstrumentationContent };
