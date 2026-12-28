import { SessionTraceSeedKey } from "./eve4.mjs";
import { contextStorage } from "./eve6.mjs";
import { isObject } from "./eve19.mjs";
import { ROOT_CONTEXT, context, createContextKey } from "./opentelemetry__api2.mjs";
import { propagation } from "./opentelemetry__api3.mjs";
import { trace } from "./opentelemetry__api5.mjs";
import { k } from "./eve20.mjs";
import { z } from "./eve22.mjs";
import { extractProviderCosts, instrumentationEventForTraceDecision, parseNonNegativeUsd, readGatewayRouting, withoutInstrumentationContent } from "./eve24.mjs";
import { normalizeChannelAudience } from "./eve27.mjs";
import { applyLiveDeliveryAudienceCeiling, isSampledTrace, readInstrumentationDecision, resolveForwardedTraceSeed, resolveTracePolicyDecision } from "./eve28.mjs";
import { ConversationContextKey } from "./eve49.mjs";
import { withChannelAudience } from "./eve117.mjs";
import { resolveConversationId } from "./eve137.mjs";
import { stripEveTraceBaggage } from "./eve141.mjs";
function checkpointContent(e) {
	if (e !== void 0) try {
		return JSON.parse(e);
	} catch {}
}
function eveTurnIdentity(e) {
	return {
		conversationId: resolveConversationId(e.rootSessionId ?? e.sessionId),
		runId: e.sessionId,
		turnId: e.turnId
	};
}
function createEveTracing(e) {
	return z({
		telemetry: e.telemetry,
		checkpointer: {
			get: (t) => e.stateStore.get(`checkpoint`, t),
			set: (t, n) => e.stateStore.set(`checkpoint`, t, n),
			delete: (t) => e.stateStore.delete(`checkpoint`, t)
		}
	});
}
function createEveCapturePolicy(e) {
	return {
		async projectEvent(t) {
			let n = `scope` in t ? t.scope.sessionId : t.sessionId;
			let r = n === void 0 ? void 0 : await e.stateStore.get(`session`, n);
			let i = function(e, t) {
				return `delivery` in e ? normalizeChannelAudience(e.delivery?.channelAudience) : `scope` in e && e.scope.channelAudience !== void 0 ? normalizeChannelAudience(e.scope.channelAudience) : e.type === `session.started` ? normalizeChannelAudience(e.channelAudience) : normalizeChannelAudience(t);
			}(t, r?.channelAudience);
			let a = `traceSeed` in t ? t.traceSeed : void 0;
			let o = contextStorage.getStore()?.get(SessionTraceSeedKey);
			let s = resolveForwardedTraceSeed(o);
			let c = resolveForwardedTraceSeed(a, s?.forwardedTracePolicy);
			let decisionForTrace = (t) => t === void 0 ? void 0 : resolveTracePolicyDecision(isSampledTrace(t), {
				audience: i,
				environment: e.environment
			});
			let l = c?.decision ?? s?.decision ?? readInstrumentationDecision(r?.decision) ?? decisionForTrace(a) ?? decisionForTrace(o) ?? decisionForTrace(r?.context);
			if (l === void 0) return withoutInstrumentationContent(t);
			let u = c === void 0 || !(`traceSeed` in t) || t.traceSeed === void 0 ? t : {
				...t,
				traceSeed: {
					...t.traceSeed,
					decision: c.decision,
					traceFlags: c.traceFlags
				}
			};
			return instrumentationEventForTraceDecision(u, applyLiveDeliveryAudienceCeiling(l.action === `drop` ? l : {
				...l,
				recordInputs: e.recordInputs && l.recordInputs,
				recordOutputs: e.recordOutputs && l.recordOutputs
			}, i, c?.forwardedTracePolicy ?? s?.forwardedTracePolicy, e.environment), {
				audience: i,
				environment: e.environment
			}, { applyAudienceCeiling: !1 });
		},
		async forOperation(t) {
			let n = await e.stateStore.get(`session`, t.sessionId);
			let r = contextStorage.getStore();
			let i = resolveForwardedTraceSeed(r?.get(SessionTraceSeedKey));
			let a = i?.decision ?? n?.decision;
			let o = a === void 0 ? void 0 : applyLiveDeliveryAudienceCeiling(a, normalizeChannelAudience(t.channelAudience ?? r?.get(ConversationContextKey)?.audience ?? n?.channelAudience), i?.forwardedTracePolicy, e.environment);
			return {
				recordInputs: e.recordInputs && o?.action === `record` && o.recordInputs,
				recordOutputs: e.recordOutputs && o?.action === `record` && o.recordOutputs
			};
		}
	};
}
function recordMemoryToolStore(e, t) {
	k()?.memory?.store({
		storeId: e,
		slot: t
	});
}
function createAgentMemoryInstrumentation(e) {
	let t = createEveCapturePolicy({
		stateStore: e.stateStore,
		environment: e.environment,
		recordInputs: e.recordInputs === !0,
		recordOutputs: e.recordOutputs === !0
	});
	return { async runInContext(n, r) {
		let i = await e.stateStore.get(`session`, n.sessionId);
		let a = n.turnId === void 0 ? void 0 : await e.stateStore.get(`turn`, JSON.stringify([n.sessionId, n.turnId]));
		let o = k();
		let s = o?.reference ?? a?.context ?? i?.context;
		if (s === void 0) return await r();
		let c = o === void 0 ? withChannelAudience(trace.setSpan(ROOT_CONTEXT, trace.wrapSpanContext(s)), i?.channelAudience) : context.active();
		let l = {
			emit: !!(s.traceFlags & 1),
			...await t.forOperation({ sessionId: n.sessionId })
		};
		let u = {
			identity: eveTurnIdentity({
				...n,
				turnId: n.turnId ?? ``
			}),
			parent: s,
			context: c,
			capture: l,
			phase: n.phase,
			slot: n.slot,
			storeId: n.storeId,
			describe(e) {
				return {
					recordCount: e.recordCount,
					records: e.outputRecords
				};
			}
		};
		let d = e.tracing.memory;
		return n.operationName === `search_memory` ? await d.search(u, r) : await d.write(u, r);
	} };
}
const SUPPRESS_TRACING_KEY = createContextKey(`OpenTelemetry SDK Context Key SUPPRESS_TRACING`);
const traceContextSetter = { set(e, t, n) {
	e[t] = n;
} };
function createGatewayTraceContextHeaders() {
	let e = context.active();
	if (e.getValue(SUPPRESS_TRACING_KEY) === !0 || trace.getSpan(e) === void 0) return;
	let t = {};
	return propagation.inject(e, t, traceContextSetter), stripEveTraceBaggage(t), Object.keys(t).length === 0 ? void 0 : t;
}
function gatewayCostAttributes(e) {
	return {
		"gen_ai.usage.cost": e.cost,
		"gen_ai.usage.gateway_cost": e.gatewayCost,
		"gen_ai.usage.input_cost": e.inputCost,
		"gen_ai.usage.market_cost": e.marketCost,
		"gen_ai.usage.output_cost": e.outputCost,
		"gen_ai.generation.id": e.generationId
	};
}
function readGatewayCostData(e) {
	if (e === void 0) return;
	let t = extractProviderCosts(e);
	let n = isObject(e.gateway) ? e.gateway : void 0;
	if (n === void 0 && t.costUsd === void 0) return;
	let r = n ?? {};
	return {
		cost: t.costUsd,
		gatewayCost: parseNonNegativeUsd(r.gatewayCost),
		inputCost: parseNonNegativeUsd(r.inputInferenceCost),
		marketCost: t.marketCostUsd,
		outputCost: parseNonNegativeUsd(r.outputInferenceCost),
		generationId: typeof r.generationId == `string` && r.generationId.length > 0 ? r.generationId : void 0
	};
}
function gatewayRoutingAttributes(e) {
	let t = e?.gateway;
	let n = readGatewayRouting(isObject(t) ? t.routing : void 0);
	if (n !== void 0) return {
		"vercel.ai_gateway.client_session_id": n.clientSessionId,
		"vercel.ai_gateway.client_session_id_source": n.clientSessionIdSource,
		"vercel.ai_gateway.affinity.outcome": n.affinity?.outcome,
		"vercel.ai_gateway.affinity.pinned_provider": n.affinity?.pinnedProvider,
		"vercel.ai_gateway.affinity.displaced_provider": n.affinity?.displacedProvider
	};
}
export { checkpointContent, createAgentMemoryInstrumentation, createEveCapturePolicy, createEveTracing, createGatewayTraceContextHeaders, eveTurnIdentity, gatewayCostAttributes, gatewayRoutingAttributes, readGatewayCostData, recordMemoryToolStore };
