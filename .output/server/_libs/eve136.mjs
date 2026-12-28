import { I, c } from "./eve167.mjs";
import { A, C, F, P, j, tt } from "./eve162.mjs";
import { buildSessionAttributes, buildSubagentRootAttributes, deriveSessionTitle, readParentLineage, resolveSessionStreamVersion } from "./eve179.mjs";
import { durableRunEnded, installDurableHost, readInProcessRemoteBinding, registerDefaultSessionRuntimeFactory } from "./eve140.mjs";
import { StrandedSessionOwnerError, assertRunnableSessionInbox, assertRunnableSessionOwner, findSessionHookHolder, resumeSignInCallback, strandedIfDeploymentDeleted } from "./eve203.mjs";
import { AcceptedSessionIdentityError, requireSessionId, resolveSessionInbox, resumeSessionInbox } from "./eve205.mjs";
import { resolveWorkflowCallbackBaseUrl } from "./eve75.mjs";
import { resolveWorkflowVmForStart, start } from "./eve202.mjs";
import { workflowEntryReference } from "./eve182.mjs";
import { X, ot } from "./eve166.mjs";
import { W } from "./eve163.mjs";
import { logicalSessionInboxToken, logicalSessionToken, sessionCommandHookToken, sessionInboxHookToken } from "./eve3.mjs";
import { workflowStorage } from "./eve129.mjs";
import { isObject } from "./eve19.mjs";
import { context } from "./opentelemetry__api2.mjs";
import { trace } from "./opentelemetry__api5.mjs";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
import { createLogger, logError } from "./eve18.mjs";
import { formatCapabilityError } from "./eve207.mjs";
import { agentLimits, assertDynamicSubagentConfigSelected, resolveSessionAgent, runtimeNodeId, sourceRef, subscriptionHookToken, subscriptionKeyHookToken } from "./eve93.mjs";
import { normalizeEveAttributes, sessionAddressAttributes, sessionMembersAttribute, validateToolStubTargets } from "./eve176.mjs";
import { readSessionActiveTurn, readSessionEventHistory, readSessionEventStream, readSessionRecordHistory, readSessionRecords, readSessionStreamTailIndex, readSessionStreamTailInfo, readSessionStreamVersion, streamSessionEvents } from "./eve208.mjs";
import { SessionNotActiveError, createChannelDeliveryMetadata, validateDeliveryIdempotencyKey } from "./eve45.mjs";
import { AgentIdentityKey, AgentSessionRuntimeOverridesKey, AuthKey, CapabilitiesKey, ChannelDeliveryKey, ChannelInstrumentationKey, ChannelRequestIdKey, ContinuationHookTokensKey, ContinuationTokenKey, ConversationIdKey, DynamicSubagentAgentConfigKey, EarlierRemoteCallerKey, InitiatorAuthKey, OccurrenceIdKey, OtelTraceEnabledKey, ParentSessionKey, ParentTraceContextKey, ScheduleIdKey, ScheduleInstanceKey, SessionCallbackKey, SessionIdKey, SessionPredecessorKey, SessionTitleKey, SessionTraceSeedKey, SteeredByKey, ToolStubsKey, TraceRootKey } from "./eve4.mjs";
import { resolveKey } from "./eve2.mjs";
import { ContextContainer, contextStorage } from "./eve6.mjs";
import { mountedStateKeyName } from "./eve87.mjs";
import { loadHostMetadata, resolveSessionAgentFromSource } from "./eve8.mjs";
import { SessionAgentKey, readAgentReference, writeAgentReference } from "./eve94.mjs";
import { configuredModelIdOf } from "./eve152.mjs";
import { buildChannelInstrumentationProjection, buildConversationContext } from "./eve76.mjs";
import { ChannelKey } from "./eve95.mjs";
import { readConversationId } from "./eve137.mjs";
import { ConversationContextKey, resolveConversationContext } from "./eve49.mjs";
import { resolveInstrumentationEnvironment } from "./eve80.mjs";
import { formatTraceContentCeiling, intersectInstrumentationDecisions, isSampledTrace, readForwardedTraceAssertion, readInstrumentationDecision, resolveTracePolicy, resolveTracePolicyDecision, traceContentCeilingToDecision } from "./eve28.mjs";
import { g } from "./eve22.mjs";
import { getInstrumentationRuntime } from "./eve23.mjs";
import { walkCauseChain } from "./eve50.mjs";
import { buildInvocationAttributes, scopeRuntimeContinuations, unscopeContinuationToken } from "./eve78.mjs";
import { isAgentTraceContext } from "./eve143.mjs";
import { controlAdmitted, controlSettled, defined, deliveryApplied, fact, sessionEndedFacts } from "./eve58.mjs";
import { describeFilePart, toImportedHistoryMessages } from "./eve72.mjs";
import { checksSessionEvents, commitOf, eventsOf, projectionFor } from "./eve35.mjs";
import { createStreamChecker } from "./eve107.mjs";
import { fitLineBytes } from "./eve62.mjs";
import { cascade, linesOf } from "./eve57.mjs";
import { isRunExpired, isRunInactive } from "./eve139.mjs";
import { l_, og } from "./eve195.mjs";
import { emptySessionView, foldReceivedEvent } from "./eve16.mjs";
import { buildOutOfBandDataLineBytes } from "./eve113.mjs";
import { SessionStrandedError, describeStrandedSession } from "./eve46.mjs";
import { eveGlobal } from "./eve.mjs";
const log$4 = createLogger(`context.serialize`);
var IncompatibleStateLayoutError = class extends Error {
	constructor(e) {
		super(`Incompatible context state layout${e === void 0 ? `` : ` for key "${e}"`}. This deployment cannot read the saved state. Continue this session on its original deployment or start a new session.`), this.name = `IncompatibleStateLayoutError`;
	}
};
function assertCompatibleStateLayout(e, t) {
	if (e[`eve.stateLayout`] !== void 0 && e[`eve.stateLayout`] !== 1 || t?.allowUnstampedMounts !== !0 && e[`eve.stateLayout`] === void 0 && Object.keys(e).some((t) => e[t] !== void 0 && t.startsWith(`eve:mount.`))) throw new IncompatibleStateLayoutError();
}
function serializeCoreEntries(e, t) {
	let n = {};
	for (let [r, i] of e.entries()) if (t?.has(r.name) !== !0) try {
		n[r.name] = r.codec ? r.codec.serialize(i) : i;
	} catch (e) {
		throw logError(log$4, `failed to serialize context key`, e, { key: r.name }), e;
	}
	return Object.keys(n).some((e) => e.startsWith(`eve:mount.`)) && (n["eve.stateLayout"] = 1), n;
}
async function deserializeValidatedCoreEntries(e, t, n) {
	let r = t ?? new ContextContainer();
	for (let [t, i] of Object.entries(e)) {
		if (i === void 0 || t === `eve.stateLayout` || n?.has(t) === !0) continue;
		let e = resolveKey(t);
		if (e === void 0) log$4.warn(`dropping unknown context key during deserialization`, { key: t });
		else try {
			r.set(e, e.codec ? await e.codec.deserialize(i, r) : i);
		} catch (e) {
			throw logError(log$4, `failed to deserialize context key`, e, { key: t }), e;
		}
	}
	return r;
}
function admitDeliveries(e, t = {}) {
	let { start: n } = t;
	return commitOf([...n === void 0 ? [] : [fact(`session.started`, n)], ...e.flatMap(({ ignored: e, recorded: t, ...n }) => [...t === !0 ? [] : [fact(`delivery.admitted`, n)], ...e === void 0 ? [] : [fact(`delivery.settled`, {
		deliveryId: n.deliveryId,
		outcome: `ignored`,
		reason: e.reason
	})]])]);
}
function admitControl(e, t, n = {}) {
	return commitOf([controlAdmitted(e, t), ...n.applied === !0 ? [deliveryApplied(e.deliveryId)] : []]);
}
function settleControl(e) {
	return commitOf(controlSettled(e));
}
function failInterruptedControl(e, t, n) {
	return commitOf([...n.recorded ? [] : [controlAdmitted(e, t)], fact(`delivery.settled`, {
		deliveryId: e.deliveryId,
		outcome: `failed`,
		reason: `${t}-interrupted`
	})]);
}
function settleDelivery(e, t, n) {
	return commitOf([fact(`delivery.settled`, {
		deliveryId: e,
		outcome: t,
		reason: n
	})]);
}
function endSession(e, t) {
	return commitOf(sessionEndedFacts(e, t));
}
const STABLE_ID_BASE = "eve";
const sessionTimeoutWorkflowReference = { workflowId: `workflow//${STABLE_ID_BASE}//sessionTimeoutWorkflow` };
const workflowToolRunWorkflowReference = { workflowId: `workflow//${STABLE_ID_BASE}//workflowToolRunWorkflow` };
const subscriptionWorkflowReference = { workflowId: `workflow//${STABLE_ID_BASE}//subscriptionWorkflow` };
const subscriptionDeliveryWorkflowReference = { workflowId: `workflow//${STABLE_ID_BASE}//subscriptionDeliveryWorkflow` };
const subscriptionKeyWorkflowReference = { workflowId: `workflow//${STABLE_ID_BASE}//subscriptionKeyWorkflow` };
async function prewarmWorkflowSession(e, t) {
	if (t === void 0 || t.length === 0 || t === `latest`) return { status: `unsupported` };
	let n = await W();
	if (n.capabilities?.deploymentAffinity !== !0) return { status: `unsupported` };
	let r;
	try {
		r = await X(sessionInboxHookToken(sessionCommandHookToken(e)));
	} catch (e) {
		if (A.is(e)) return { status: `no_active_session` };
		throw e;
	}
	let i = await n.runs.get(r.runId, { resolveData: `none` });
	return i.status !== `running` && i.status !== `pending` ? { status: `no_active_session` } : i.deploymentId === t ? { status: `ready` } : i.attributes["$eve.prewarm"] === `1` ? (await resumeSessionInbox({ sessionId: e }, {
		kind: `session-prewarm`,
		expectedOwnerRunId: r.runId,
		targetDeploymentId: t
	}), { status: `accepted` }) : { status: `unsupported` };
}
function namespaceOf(e) {
	return `eve.child.${e}`;
}
async function recordRemoteChildBinding(e, t) {
	await workflowStorage.writeRunNamespaceValue(e, namespaceOf(t.childSessionId), t);
}
async function readRemoteChildBinding(e, t) {
	let n = readInProcessRemoteBinding(e, t);
	if (n !== void 0) return n;
	let r = await workflowStorage.readFirstRunNamespaceValue(e, namespaceOf(t));
	return r === void 0 ? void 0 : function(e, t) {
		if (!isObject(e)) return;
		let { callId: n, dynamicBinding: r, earlierProtocol: i, name: a, resolverId: o, streamPath: s, url: c } = e;
		if (typeof n != `string` || typeof a != `string` || typeof s != `string` || typeof c != `string`) return;
		let l = {
			callId: n,
			childSessionId: t,
			name: a,
			streamPath: s,
			url: c
		};
		return typeof o == `string` && (l.resolverId = o), r !== void 0 && (l.dynamicBinding = r), typeof i == `number` && (l.earlierProtocol = i), l;
	}(r, t);
}
function assertStartClaims(e) {
	if (e.capabilities?.atomicStartHook?.active !== !0) throw Error(`The configured Workflow world does not support atomic start hooks, which eve needs to start a session. Use the local world, Vercel Workflow, or @workflow/world-postgres 5.1.1 or later.`);
}
function pinRunId(e, t) {
	let n = e.createRunId?.(t) ?? function() {
		let e = Date.now();
		if (e > lastTime) lastTime = e, lastRandom = Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)), (e) => e & 31);
		else for (let e = 15; e >= 0; e--) {
			if (lastRandom[e] < 31) {
				lastRandom[e] += 1;
				break;
			}
			lastRandom[e] = 0;
		}
		let t = ``;
		for (let e = lastTime, n = 0; n < 10; n++, e = Math.floor(e / 32)) t = ULID_ALPHABET[e % 32] + t;
		return t + lastRandom.map((e) => ULID_ALPHABET[e]).join(``);
	}();
	let r = new Proxy(e, { get(e, t) {
		if (t === `createRunId`) return () => n;
		let r = Reflect.get(e, t, e);
		return typeof r == `function` ? r.bind(e) : r;
	} });
	return {
		runId: `wrun_${n}`,
		world: r
	};
}
const ULID_ALPHABET = `0123456789ABCDEFGHJKMNPQRSTVWXYZ`;
let lastTime = -1;
let lastRandom = [];
const AGENT_FIELDS$1 = /* @__PURE__ */ new Set(["eve.bundle", "eve.sessionAgent"]);
async function adoptLegacyStateLayout(e, t) {
	let n = t.hostMetadata?.extensionMounts ?? (t.source === void 0 ? [] : (await loadHostMetadata({ compiledArtifactsSource: t.source })).extensionMounts);
	let r = {};
	for (let [t, i] of Object.entries(e)) {
		if (i === void 0) continue;
		if (AGENT_FIELDS$1.has(t) || resolveKey(t) !== void 0) {
			r[t] = i;
			continue;
		}
		let e = n.flatMap((e) => {
			let n = `${legacyPackageStateNamespace(e.packageName)}.`;
			if (!t.startsWith(n)) return [];
			let r = mountedStateKeyName(e.mountId, t.slice(n.length));
			return resolveKey(r) === void 0 ? [] : [r];
		});
		if (e.length > 1 || e.length === 0 && t.startsWith(`eve.`)) throw new IncompatibleStateLayoutError(t);
		r[e[0] ?? t] = i;
	}
	return r;
}
function legacyPackageStateNamespace(e) {
	return e.replace(/^@/, ``).replace(/[^a-zA-Z0-9._-]+/g, `-`).replace(/^-+|-+$/g, ``) || `extension`;
}
const AGENT_FIELDS = /* @__PURE__ */ new Set(["eve.bundle", "eve.sessionAgent"]);
function serializeContext(e) {
	let t = serializeCoreEntries(e, AGENT_FIELDS);
	let n;
	for (let [t, r] of e.entries()) if (t.name === SessionAgentKey.name) {
		n = r;
		break;
	}
	if (n !== void 0) {
		let [e, r] = writeAgentReference(n.reference);
		t[e] = r, t["eve.stateLayout"] = 1;
	}
	return t;
}
async function deserializeContext(e) {
	let t = e;
	let n = new ContextContainer();
	assertCompatibleStateLayout(t);
	let r = readAgentReference(t);
	if (r !== void 0) {
		let e = t[DynamicSubagentAgentConfigKey.name];
		let i = typeof e == `object` && e ? e : void 0;
		let a = await resolveSessionAgent(r, i === void 0 ? void 0 : { dynamicSubagentAgentConfig: i });
		(a.hostMetadata !== void 0 || a.source !== void 0) && t["eve.stateLayout"] === void 0 && (t = await adoptLegacyStateLayout(t, a)), n.set(SessionAgentKey, a);
		let o = configuredModelIdOf(a.config?.model);
		n.setVirtualContext(AgentIdentityKey, {
			...o !== void 0 && { defaultModelId: o },
			id: a.id,
			...a.name !== void 0 && { name: a.name },
			...a.nodeId !== void 0 && { nodeId: a.nodeId }
		});
	}
	return await deserializeValidatedCoreEntries(t, n, AGENT_FIELDS);
}
function setChannelContext(e, t, n = {}) {
	let r = e.get(ChannelInstrumentationKey);
	let i = buildChannelInstrumentationProjection({
		adapter: t,
		channelName: n.channelName,
		existingKind: r?.kind
	});
	e.set(ChannelKey, t), e.set(ChannelInstrumentationKey, {
		...i,
		metadata: t.instrumentation?.metadata === void 0 && r !== void 0 ? r.metadata : i.metadata
	});
}
function buildRunContext(e) {
	let { agent: t, run: n } = e;
	let r = new ContextContainer();
	let i = n.auth;
	let a = readConversationId(n.conversationId);
	a !== void 0 && r.set(ConversationIdKey, a), r.set(SessionAgentKey, t);
	let o = configuredModelIdOf(t.config?.model);
	if (r.setVirtualContext(AgentIdentityKey, {
		...o !== void 0 && { defaultModelId: o },
		id: t.id,
		...t.name !== void 0 && { name: t.name },
		...t.nodeId !== void 0 && { nodeId: t.nodeId }
	}), setChannelContext(r, n.adapter, { channelName: n.channelName }), r.set(ConversationContextKey, buildConversationContext(n, resolveInstrumentationEnvironment())), n.parent === void 0 || n.traceRoot?.kind === `own`) {
		let e = deriveSessionTitle(n.title ?? n.input.message);
		e !== void 0 && r.set(SessionTitleKey, e);
	}
	if (n.channelMetadata !== void 0) {
		let e = r.get(ChannelInstrumentationKey);
		r.set(ChannelInstrumentationKey, {
			channelType: e?.channelType ?? n.channelMetadata.channelType,
			kind: e?.kind ?? n.channelMetadata.kind,
			metadata: n.channelMetadata.metadata
		});
	}
	n.continuationToken !== void 0 && (r.set(ContinuationTokenKey, n.continuationToken), r.set(ContinuationHookTokensKey, [n.continuationToken]));
	let s = n.schedule?.occurrenceId ?? contextStorage.getStore()?.get(OccurrenceIdKey);
	s !== void 0 && r.set(OccurrenceIdKey, s), r.set(AuthKey, i), n.steeredBy !== void 0 && n.steeredBy.length > 0 && r.set(SteeredByKey, n.steeredBy), n.toolStubs !== void 0 && r.set(ToolStubsKey, n.toolStubs), (n.initiatorAuth !== void 0 || n.input.message !== void 0) && r.set(InitiatorAuthKey, n.initiatorAuth ?? i), e.dynamicSubagentAgentConfig !== void 0 && r.set(DynamicSubagentAgentConfigKey, e.dynamicSubagentAgentConfig), e.agentSessionRuntimeOverrides !== void 0 && r.set(AgentSessionRuntimeOverridesKey, e.agentSessionRuntimeOverrides), n.capabilities !== void 0 && r.set(CapabilitiesKey, n.capabilities), n.requestId !== void 0 && r.set(ChannelRequestIdKey, n.requestId);
	let c = n.schedule?.instance ?? contextStorage.getStore()?.get(ScheduleInstanceKey);
	c !== void 0 && r.set(ScheduleInstanceKey, c);
	let l = n.schedule?.definition ?? contextStorage.getStore()?.get(ScheduleIdKey);
	return l !== void 0 && r.set(ScheduleIdKey, l), n.delivery !== void 0 && r.set(ChannelDeliveryKey, n.delivery), n.callback !== void 0 && r.set(SessionCallbackKey, n.callback), n.callback !== void 0 && n.earlierCallerProtocol !== void 0 && r.set(EarlierRemoteCallerKey, n.earlierCallerProtocol), n.parent !== void 0 && r.set(ParentSessionKey, n.parent), n.traceRoot !== void 0 && r.set(TraceRootKey, n.traceRoot), n.parentTraceContext !== void 0 && r.set(ParentTraceContextKey, n.parentTraceContext), r;
}
const log$3 = createLogger(`instrumentation.session-init`);
function initializeSessionInstrumentation(e) {
	let t = getInstrumentationRuntime();
	let n = e.ctx.get(ParentTraceContextKey);
	let r = readForwardedTraceAssertion(n?.forwardedTracePolicy);
	let i = e.ctx.get(ConversationContextKey);
	let a = resolveConversationContext(i, {
		channelKind: e.ctx.get(ChannelInstrumentationKey)?.kind,
		environment: resolveInstrumentationEnvironment(),
		forwardedTracePolicy: r,
		principalType: e.ctx.get(AuthKey)?.principalType
	}, { forwardedOverridesStored: !0 });
	let o = function(e) {
		let localDecision = () => resolveTracePolicy(e.runtime?.otelSettings?.tracePolicy, {
			agentName: e.agentName,
			...e.conversation
		});
		if (e.parentTraceContext !== void 0) {
			let t = e.forwardedTracePolicy ? traceContentCeilingToDecision(e.forwardedTracePolicy.ceiling) : void 0;
			let n = readInstrumentationDecision(e.parentTraceContext.decision);
			let r = isSampledTrace(e.parentTraceContext) ? t ? n === void 0 ? t : intersectInstrumentationDecisions(t, n) : n ?? resolveTracePolicyDecision(isSampledTrace(e.parentTraceContext), e.conversation) : { action: `drop` };
			let i = `isRemote` in e.parentTraceContext && e.parentTraceContext.isRemote === !0;
			let a = e.forwardedTracePolicy || i ? intersectInstrumentationDecisions(r, localDecision()) : r;
			let o = e.runtime?.idGenerator ?? new g();
			return {
				decision: a,
				...e.forwardedTracePolicy === void 0 ? void 0 : { forwardedTracePolicy: e.forwardedTracePolicy },
				spanId: o.allocateSpanId(),
				traceFlags: a.action === `drop` ? 0 : e.parentTraceContext.traceFlags,
				traceId: i ? o.generateTraceId() : e.parentTraceContext.traceId
			};
		}
		if (e.runtime?.prepareSessionTrace === void 0 || e.runtime.idGenerator === void 0) return;
		let t = localDecision();
		let n = e.runtime.idGenerator.generateTraceId();
		let r = t.action === `record`;
		return {
			decision: t,
			spanId: e.runtime.idGenerator.allocateSpanId(),
			traceFlags: +!!r,
			traceId: n
		};
	}({
		agentName: e.agentName,
		conversation: a,
		channelType: e.ctx.get(ChannelInstrumentationKey)?.channelType,
		forwardedTracePolicy: r,
		parentTraceContext: n,
		runtime: t
	});
	if (o !== void 0 && (e.ctx.set(SessionTraceSeedKey, o), r !== void 0 && log$3.info(`resolved forwarded trace policy`, {
		ceilingEffective: o.decision?.action === `record` ? formatTraceContentCeiling(o.decision) : `drop`,
		ceilingIn: formatTraceContentCeiling(r.ceiling),
		originAudience: r.originAudience
	}), r !== void 0 && n !== void 0)) {
		let t = {
			...n,
			decision: o.decision,
			traceFlags: o.traceFlags
		};
		delete t.forwardedTracePolicy, e.ctx.set(ParentTraceContextKey, t);
	}
	return e.ctx.set(OtelTraceEnabledKey, t?.prepareSessionTrace !== void 0), o?.decision ?? resolveTracePolicy(t?.otelSettings?.tracePolicy, {
		agentName: e.agentName,
		...a
	});
}
async function prepareInitialEntry(e, t, n) {
	validateDeliveryIdempotencyKey(t.idempotencyKey), t.input.message !== void 0 && t.delivery === void 0 && (t = {
		...t,
		delivery: createChannelDeliveryMetadata({
			channelKind: t.adapter.kind,
			channelName: t.channelName ?? t.adapter.kind,
			requestId: t.requestId
		})
	});
	let r = t.continuationConflictCommand;
	r !== void 0 && r.delivery === void 0 && (t = {
		...t,
		continuationConflictCommand: {
			...r,
			delivery: t.delivery
		}
	});
	let i = e.agent ?? await resolveSessionAgentFromSource({
		compiledArtifactsSource: e.compiledArtifactsSource,
		...e.dynamicSubagentAgentConfig !== void 0 && { dynamicSubagentAgentConfig: e.dynamicSubagentAgentConfig },
		nodeId: e.nodeId
	});
	assertDynamicSubagentConfigSelected(i.configResolver, e.dynamicSubagentAgentConfig), i.config !== void 0 && t.toolStubs !== void 0 && t.toolStubs.rootSessionId === void 0 && t.parent === void 0 && t.adapter.kind !== `subagent` && validateToolStubTargets(t.toolStubs.rules, i.config);
	let a = buildRunContext({
		agent: i,
		agentSessionRuntimeOverrides: e.agentSessionRuntimeOverrides,
		dynamicSubagentAgentConfig: e.dynamicSubagentAgentConfig,
		run: t
	});
	n !== void 0 && a.set(SessionPredecessorKey, n);
	let o = initializeSessionInstrumentation({
		agentName: i.id,
		ctx: a
	});
	let s = agentLimits(i, a)?.sessionTimeoutMs;
	let c = i.settings.retention ?? (o.action === `record` && o.recordInputs && o.recordOutputs ? void 0 : 0);
	let l = serializeContext(a);
	let u = {
		idempotencyKey: t.idempotencyKey,
		kind: `initial`,
		input: t.input,
		serializedContext: l
	};
	return t.continuationConflictCommand !== void 0 && (u.continuationConflictCommand = t.continuationConflictCommand), s !== void 0 && (u.sessionTimeoutMs = s), c !== void 0 && (u.retention = c), {
		agent: i,
		entry: u,
		input: t,
		serializedContext: l
	};
}
function identifyCommand(e) {
	if (e.kind !== `send` || e.delivery !== void 0) return e;
	let t = e.caller === void 0 ? e.schedule === void 0 ? `http` : `schedule` : `subagent`;
	return {
		...e,
		delivery: createChannelDeliveryMetadata({
			channelKind: t,
			channelName: t,
			requestId: e.requestId
		})
	};
}
function activeCommandResult(e, t) {
	return e.kind === `reset` ? {
		previousSessionId: t,
		status: `reset`
	} : e.kind === `send` && e.delivery !== void 0 ? {
		sessionId: t,
		status: `accepted`,
		deliveryId: e.delivery.deliveryId
	} : {
		sessionId: t,
		status: `accepted`
	};
}
function inactiveCommandResult(e) {
	return e.kind === `send` ? { status: `session_not_active` } : e.kind === `cancel` ? { status: `no_active_turn` } : { status: `no_active_session` };
}
function userPartsOf(e) {
	return typeof e == `string` ? [{
		kind: `text`,
		text: e
	}] : e.map((e) => e.type === `text` ? {
		kind: `text`,
		text: e.text
	} : {
		kind: `file`,
		...describeFilePart(e.data, e.mediaType, e.filename)
	});
}
function deliveryMetadataOf(e) {
	return isObject(e) ? e : void 0;
}
function deliverySourceOf(e, t) {
	let n = e.channelKind ?? t?.fallbackChannel;
	if (n !== void 0) return defined({
		channel: n,
		channelName: e.channelName,
		hook: e.hook,
		scheduleId: t?.scheduleId
	});
}
function planAdmission(e) {
	let { delivery: t } = e;
	let n = [];
	let r = [];
	let i = principalOf(t.auth);
	let a = t.reply;
	for (let { input: o, payload: s } of e.payloads) {
		let c = t.payloads.indexOf(s);
		let l = t.deliveryMetadata?.find((e) => e.payloadIndex === c);
		if (l === void 0) throw Error(`Session delivery has no identity. Assign delivery metadata at dispatch before admission.`);
		let u = l.deliveryId;
		let d = deliveryMetadataOf(s.metadata);
		let f = deliverySourceOf(l, {
			fallbackChannel: e.channelKind,
			scheduleId: t.schedule?.definition
		});
		let p = e.status?.(u);
		if (o === void 0) {
			p !== `settled` && n.push(defined({
				deliveryId: u,
				ignored: {},
				metadata: d,
				principal: i,
				recorded: p !== void 0,
				source: f
			}));
			continue;
		}
		p === void 0 && n.push(defined({
			deliveryId: u,
			metadata: d,
			principal: i,
			reply: a,
			source: f
		}));
		let m = defined({
			deliveryId: u,
			history: (o.history?.length ?? 0) > 0 ? toImportedHistoryMessages(o.history) : void 0,
			parts: o.message === void 0 || a ? [] : userPartsOf(o.message)
		});
		let { answers: h, ...g } = o;
		r.push(h === void 0 || h.length === 0 ? {
			...g,
			deliveries: [m]
		} : {
			...g,
			answers: h.map((e, t) => defined({
				interactionId: e.interactionId,
				optionId: e.optionId,
				text: e.text,
				deliveryId: u,
				responseId: `response_${u}_${String(t)}`
			})),
			deliveries: [m]
		});
	}
	return {
		deliveries: n,
		inputs: r
	};
}
function principalOf(e) {
	if (e != null) return defined({
		id: e.principalId,
		issuer: e.issuer,
		type: e.principalType
	});
}
var SessionHooksReleaseTimeoutError = class extends Error {
	name = `SessionHooksReleaseTimeoutError`;
	constructor(e) {
		super(`Timed out waiting for session "${e}" to release its inboxes.`);
	}
};
async function waitForSessionHooksRelease(e, t) {
	await Promise.all([...new Set(e)].map((e) => waitForHookRelease(sessionInboxHookToken(e), t)));
}
async function waitForHookRelease(e, t) {
	let n = Date.now() + 3e4;
	for (;;) {
		if (!await servesSession(e, t)) return;
		if (Date.now() >= n) throw new SessionHooksReleaseTimeoutError(t.sessionId);
		await new Promise((e) => setTimeout(e, 20));
	}
}
async function servesSession(e, t) {
	let n = await findSessionHookHolder(e);
	if (n === void 0) return !1;
	try {
		return requireSessionId(await n.metadata) === t.sessionId;
	} catch {}
	return n.runId === t.ownerRunId;
}
async function createLineCommitter() {
	let e = checksSessionEvents() ? (await import("./_54.mjs")).schemaViolation : void 0;
	let t;
	return {
		commit(n, r, i, a = (/* @__PURE__ */ new Date()).toISOString()) {
			e !== void 0 && (t ??= createStreamChecker({
				seed: n,
				validate: e
			}));
			let o = [];
			for (let e of linesOf(cascade(n, eventsOf(r)), a)) {
				let t = fitLineBytes(e);
				t !== void 0 && o.push({
					bytes: t.bytes,
					line: t.line,
					position: i + o.length
				});
			}
			for (let { line: e, position: n } of o) {
				let r = t?.check(e, n) ?? [];
				if (r.length !== 0) throw t = void 0, Error(`Session event contract: ${r.map((e) => `${e.rule} at ${e.position}:${e.index ?? `progress`}: ${e.message}`).join(`; `)}`);
			}
			return o;
		},
		reset() {
			t = void 0;
		}
	};
}
const log$2 = createLogger(`execution.session-inbox`);
function strandedEndPolicy(e) {
	return `stranded-${e}`;
}
async function endStrandedSession(e, t, n, r) {
	if (n === `reset` && r === void 0) throw Error(`A stranded reset requires its control delivery identity.`);
	let i = typeof t == `string` ? await resolveStrandedSessionId(e) : t.sessionId;
	let { ownerRunId: a } = e;
	let o = await W();
	await assertStillServesSession(i, a);
	let s = await listOwnedSessionTokens(o, a);
	return await publishTerminalEvent(i, n, r), await cancelRuns(o, [a, i], `Session ended: its deployment was retired`), await waitForSessionHooksRelease([
		sessionCommandHookToken(i),
		logicalSessionToken(t),
		...s
	], {
		ownerRunId: a,
		sessionId: i
	}), log$2.warn(`Reset stranded session`, {
		currentEveVersion: resolveInstalledPackageInfo().version,
		previousEveVersion: e.eveVersion ?? `unknown`,
		previousSessionId: i,
		trigger: n
	}), i;
}
async function assertStillServesSession(e, t) {
	let n = await findSessionHookHolder(sessionInboxHookToken(sessionCommandHookToken(e)));
	if (n !== void 0 && n.runId !== t) throw Error(`Session "${e}" changed owners while it was being reset. Nothing was ended; retry the request.`);
}
async function publishTerminalEvent(e, t, n) {
	let r = await readRecordedView(e);
	if (r === void 0) return;
	let i = l_(e).getWritable().getWriter();
	let a = (async () => {
		let e = endSession({ view: r }, {
			cause: n === void 0 ? { policy: strandedEndPolicy(t) } : void 0,
			control: n === void 0 ? void 0 : {
				deliveryId: n.deliveryId,
				principal: principalOf(n.auth)
			},
			error: {
				code: `session_stranded`,
				message: `This session is no longer available.`
			},
			outcome: `failed`
		});
		let a = (await createLineCommitter()).commit(r, e, r.position);
		for (let { bytes: e } of a) await i.write(e);
		return await i.close(), !0;
	})();
	a.catch(() => {});
	let o;
	let s = new Promise((e) => {
		o = setTimeout(() => e(!1), 5e3);
	});
	try {
		await Promise.race([a, s]) || log$2.warn(`Timed out finishing the stranded session stream`, { sessionId: e });
	} catch (t) {
		log$2.warn(`Could not finish the stranded session stream`, {
			error: t,
			sessionId: e
		});
	} finally {
		clearTimeout(o), i.releaseLock();
	}
}
async function readRecordedView(e) {
	let t = emptySessionView();
	let n = new AbortController();
	let r = (async () => {
		for await (let r of streamSessionEvents(e, {
			follow: !1,
			signal: n.signal
		})) foldReceivedEvent(t, r);
	})();
	r.catch(() => {});
	let i;
	let a = new Promise((e) => {
		i = setTimeout(() => e(!1), 3e4);
	});
	let o;
	try {
		o = !await Promise.race([r.then(() => !0), a]);
	} catch (t) {
		log$2.warn(`Could not read the stranded session history`, {
			error: t,
			sessionId: e
		});
		return;
	} finally {
		clearTimeout(i);
	}
	if (o) n.abort(), log$2.warn(`Timed out reading the stranded session history`, { sessionId: e });
	else return t;
}
async function cancelRuns(e, t, n) {
	for (let r of new Set(t)) try {
		await og(e, r, { cancelReason: n });
	} catch (e) {
		if (!isRunInactive(e)) throw e;
	}
}
async function resolveStrandedSessionId(e) {
	let { attributes: t, runId: n } = e.ownerRun;
	let r = t["$eve.session"];
	if (r !== void 0) return r;
	if (e.hook !== void 0) try {
		return requireSessionId(await e.hook.metadata);
	} catch {}
	if (t["$eve.type"] !== void 0) return n;
	throw Error(`Cannot reset stranded session owner run "${n}": it does not record which session it serves. Cancel the run directly.`);
}
async function listOwnedSessionTokens(e, t) {
	let n = [];
	let r;
	for (let i = 0; i < 10; i++) {
		let i = await e.hooks.list({
			pagination: {
				cursor: r,
				limit: 100
			},
			resolveData: `none`,
			runId: t
		});
		for (let e of i.data) {
			let t = logicalSessionInboxToken(e.token);
			t !== void 0 && n.push(t);
		}
		if (!i.hasMore || i.cursor === null) break;
		r = i.cursor;
	}
	return n;
}
const EVE_PACKAGE_INFO = resolveInstalledPackageInfo();
const log$1 = createLogger(`execution.workflow-runtime`);
function sessionHandle(e, t, n) {
	let r;
	return {
		get events() {
			return r ??= readSessionEventStream(e);
		},
		sessionId: e,
		...t !== void 0 && { deliveryId: t },
		...n !== void 0 && { claimedContinuation: n }
	};
}
function createWorkflowRuntime(e) {
	installWorkflowHost();
	let t = e?.compiledArtifactsSource?.agentId;
	let startSession = async (n, r, i = 0) => {
		if (e === void 0) throw Error(`Creating a workflow session requires a compiledArtifactsSource or agent config.`);
		let a = await prepareInitialEntry(e, n, r);
		n = a.input;
		let { agent: o, serializedContext: s } = a;
		let c = a.entry.retention;
		let l = readParentLineage(s);
		let u = {
			...a.entry,
			ownerDeploymentId: await resolveCurrentWorkflowDeploymentId()
		};
		let d = {
			...l.sessionId === void 0 ? buildSessionAttributes({ serializedContext: s }) : buildSubagentRootAttributes({
				identity: { nodeId: runtimeNodeId(o) },
				parentCallId: l.callId,
				parentSessionId: l.sessionId,
				parentTurnId: l.turnId,
				rootSessionId: l.rootSessionId ?? l.sessionId,
				serializedContext: s
			}),
			["$eve.direct_reply"]: `1`,
			["$eve.prewarm"]: `1`,
			["$eve.stream_version"]: "27",
			["$eve.session_readers"]: sessionMembersAttribute(n),
			...l.sessionId === void 0 && sessionAddressAttributes(t === void 0 || n.continuationToken === void 0 ? n.continuationToken : unscopeContinuationToken(n.continuationToken, t)),
			...t !== void 0 && { ["$eve.session_agent"]: t },
			...n.externalInvocation === void 0 ? {} : buildInvocationAttributes(n.externalInvocation)
		};
		let { continuationToken: f } = n;
		assertStartClaims(await W());
		let p = f !== void 0 && f !== ``;
		let m = {
			...u,
			startClaim: p ? `continuation` : `inbox`
		};
		let h;
		try {
			let e = {
				allowReservedAttributes: !0,
				attributes: normalizeEveAttributes(d)
			};
			c !== void 0 && (e.experimental_retention = c);
			let t = resolveWorkflowVmForStart(o.settings.workflowVm);
			t !== void 0 && (e.runtime = t), h = await startWorkflowOnDeployment(workflowEntryReference, [m], m.ownerDeploymentId, e, (e) => ({
				token: sessionInboxHookToken(p ? f : sessionCommandHookToken(e)),
				metadata: { ["sessionId"]: e }
			}));
		} catch (e) {
			if (p && C.is(e)) return await joinContinuationOwner(n, r, i);
			throw log$1.error(`failed to start workflow run`, { error: formatCapabilityError(e, [n.continuationToken]) }), e;
		}
		return sessionHandle(h.runId, n.delivery?.deliveryId, p ? !0 : void 0);
	};
	let joinContinuationOwner = async (e, t, n) => {
		let r = e.continuationToken;
		let i = e.continuationConflictCommand;
		let a;
		if (i === void 0) a = (await resolveContinuation(r))?.sessionId;
		else {
			let t = await dispatchContinuation({
				command: i,
				continuationToken: r,
				successor: e
			});
			t.status === `accepted` && (a = t.sessionId);
		}
		if (a !== void 0) return sessionHandle(a, e.delivery?.deliveryId, !1);
		if (n + 1 >= 3) throw new SessionNotActiveError({ retryable: !0 });
		return await startSession(e, t, n + 1);
	};
	let dispatchContinuation = async (e) => {
		let { continuationToken: t, successor: n } = e;
		let r = identifyCommand(e.command);
		try {
			return await dispatchWorkflowCommand(t, r);
		} catch (e) {
			if (!(e instanceof StrandedSessionOwnerError)) throw e;
			if (r.kind !== `send` || n === void 0) return await settleStrandedCommand(t, r, e);
			if ((r.payload.answers?.length ?? 0) > 0) throw sessionStrandedError(e, `Its pending requests can no longer be answered; send a new message to start a fresh session.`);
			let i = await endStrandedSession(e, t, `message`);
			return {
				sessionId: (await startSession({
					...n,
					delivery: r.delivery
				}, { sessionId: i })).sessionId,
				deliveryId: r.delivery?.deliveryId,
				status: `accepted`
			};
		}
	};
	let n = {
		async createSession(e) {
			return await startSession(e);
		},
		dispatchContinuation,
		async dispatchSession(e) {
			return await dispatchWorkflowSessionCommand(e);
		},
		async getEventStream(e, t) {
			return t?.follow === !1 || await resolveFollowMode(e) === `history` ? readSessionEventHistory(e, t?.startIndex, t?.signal) : readSessionEventStream(e, t?.startIndex, t?.signal);
		},
		async getLineStream(e, t) {
			if (t?.follow === !1) return readSessionRecordHistory(e, t.startIndex, t.tailIndex);
			let n = readSessionRecords(e, t?.startIndex);
			let r;
			try {
				r = await resolveFollowMode(e);
			} catch (e) {
				throw await n.cancel().catch(() => {}), e;
			}
			return r === `history` ? (await n.cancel().catch(() => {}), readSessionRecordHistory(e, t?.startIndex, t?.tailIndex)) : n;
		},
		async getStreamTailIndex(e) {
			return await readSessionStreamTailIndex(e);
		},
		async getStreamTailInfo(e) {
			return await readSessionStreamTailInfo(e);
		},
		async getStreamVersion(e) {
			return await readSessionStreamVersion(e);
		},
		async getTurnState(e) {
			return await readSessionActiveTurn(e);
		},
		async readChildBinding(e, t) {
			return await readRemoteChildBinding(e, t);
		},
		async hasRunnableOwner(e) {
			let t = sessionInboxHookToken(sessionCommandHookToken(e));
			let n = await findSessionHookHolder(t);
			if (n === void 0) return !1;
			try {
				return await assertRunnableSessionOwner(n), !0;
			} catch (e) {
				if (e instanceof StrandedSessionOwnerError) return !1;
				throw e;
			}
		},
		async prewarmSession(e) {
			return await prewarmWorkflowSession(e, await resolveCurrentPrewarmDeploymentId());
		},
		resolveContinuation
	};
	return t === void 0 ? n : scopeRuntimeContinuations(n, t);
}
async function dispatchWorkflowCommand(e, t) {
	if (t.kind === `prewarm`) return typeof e == `string` ? { status: `unsupported` } : await prewarmWorkflowSession(e.sessionId, t.targetDeploymentId);
	if (t.kind === `emit-data`) {
		let n = await emitWorkflowDataDirect(e, t);
		if (n !== void 0) return n;
	}
	let n;
	let r;
	let i;
	try {
		let a = await resumeSessionInbox(e, t);
		r = a.inbox, i = a.startAddress, n = {
			runId: a.ownerRunId,
			sessionId: await a.sessionId
		};
	} catch (n) {
		if (n instanceof StrandedSessionOwnerError) throw n;
		if (isInactiveCommandTarget(n)) return inactiveCommandResult(t);
		let r = logicalSessionToken(e);
		throw log$1.error(`failed to dispatch session command`, {
			command: t.kind,
			error: formatCapabilityError(n, [r, sessionInboxHookToken(r)])
		}), n;
	}
	t.kind === `reset` && await finishWorkflowReset(n, logicalSessionToken(e), i);
	let a = activeCommandResult(t, n.sessionId);
	return a.status === `accepted` ? {
		...a,
		inbox: r
	} : a;
}
async function finishWorkflowReset(e, t, n) {
	let r = sessionCommandHookToken(e.sessionId);
	let i = [r, t];
	n !== void 0 && i.push(n);
	let a = {
		ownerRunId: e.runId,
		sessionId: e.sessionId
	};
	try {
		await waitForSessionHooksRelease(i, a);
		return;
	} catch (t) {
		if (!(t instanceof SessionHooksReleaseTimeoutError)) throw t;
		let n = await findSessionHookHolder(sessionInboxHookToken(r));
		if (n !== void 0 && n.runId !== e.runId) throw t;
	}
	log$1.warn(`Session reset timed out; cancelling its workflow run`, a);
	try {
		await workflowHost.cancelRun(e.runId, `Session reset timed out waiting for command inbox release`);
	} catch (e) {
		if (!isRunInactive(e)) throw e;
	}
	await waitForSessionHooksRelease(i, a);
}
async function settleStrandedCommand(e, t, n) {
	switch (t.kind) {
		case `reset`: return {
			previousSessionId: await endStrandedSession(n, e, `reset`, t),
			status: `reset`
		};
		case `send`:
		case `clear`: throw sessionStrandedError(n);
		default: return inactiveCommandResult(t);
	}
}
function isEndedRunStatus(e) {
	return e === `completed` || e === `failed` || e === `cancelled`;
}
async function resolveFollowMode(e) {
	try {
		let [, t] = await Promise.all([assertRunnableSessionInbox(sessionInboxHookToken(sessionCommandHookToken(e))), readReadableWorkflowRun(e)]);
		return isEndedRunStatus(t.status) ? `history` : `live`;
	} catch (e) {
		throw e instanceof StrandedSessionOwnerError ? sessionStrandedError(e) : e;
	}
}
function sessionStrandedError(e, t) {
	let n = e.eveVersion === void 0 ? {} : { eveVersion: e.eveVersion };
	return new SessionStrandedError(n, describeStrandedSession(n, t));
}
async function dispatchWorkflowSessionCommand(e) {
	let t = {
		sessionId: e.sessionId,
		inbox: e.inbox
	};
	let n = identifyCommand(e.command);
	try {
		return await dispatchWorkflowCommand(t, n);
	} catch (e) {
		if (!(e instanceof StrandedSessionOwnerError)) throw e;
		return await settleStrandedCommand(t, n, e);
	}
}
function defaultSessionStreamName(e) {
	return `${e.replace(`wrun_`, `strm_`)}_user`;
}
function streamErrorStatus(e) {
	for (let t of walkCauseChain(e)) if (F.is(t)) return t.status;
}
function isInactiveStreamWriteError(e) {
	if (isInactiveCommandTarget(e)) return !0;
	let t = streamErrorStatus(e);
	return t === 404 || t === 409 || t === 410 || isRunExpired(e);
}
async function emitWorkflowDataDirect(e, t) {
	if (typeof e == `string`) return;
	let { sessionId: n } = e;
	let r = await findSessionHookHolder(sessionInboxHookToken(logicalSessionToken(e)));
	if (r !== void 0) {
		if (await assertRunnableSessionOwner(r), function(e) {
			let t = contextStorage.getStore();
			return t !== void 0 && t.get(SessionIdKey) === e && projectionFor(t, void 0).view.session.status === `ended`;
		}(n)) return inactiveCommandResult(t);
		try {
			requireSessionId(await r.metadata);
			let { streams: e } = await W();
			if (typeof e.getInfo != `function`) return;
			let i;
			try {
				i = await e.getInfo(n, defaultSessionStreamName(n));
			} catch (e) {
				if (streamErrorStatus(e) === 404) return;
				throw e;
			}
			if (i.done) return inactiveCommandResult(t);
			if (i.tailIndex < 0) return;
			let a = [];
			let o = l_(n).getWritable({ ops: a }).getWriter();
			try {
				await o.write(buildOutOfBandDataLineBytes(t.data));
			} finally {
				o.releaseLock();
			}
			return await Promise.all(a), activeCommandResult(t, n);
		} catch (e) {
			if (e instanceof StrandedSessionOwnerError) throw e;
			let n = await strandedIfDeploymentDeleted(e, r);
			if (n !== e) throw n;
			if (isInactiveStreamWriteError(e)) return inactiveCommandResult(t);
			throw e;
		}
	}
}
function isInactiveCommandTarget(e) {
	if (e instanceof AcceptedSessionIdentityError) return !1;
	if (A.is(e)) return !0;
	for (let t of walkCauseChain(e)) if (tt.is(t) || P.is(t) || j.is(t)) return !0;
	return !1;
}
async function resolveContinuation(e, t) {
	let n;
	try {
		n = await resolveSessionInbox(e);
	} catch (n) {
		if (A.is(n)) return;
		let r = n;
		if (n instanceof StrandedSessionOwnerError) {
			if (t?.runnable === !0) throw sessionStrandedError(n);
			try {
				return { sessionId: await resolveStrandedSessionId(n) };
			} catch (e) {
				r = e;
			}
		}
		throw log$1.error(`failed to resolve session by continuation token`, { error: formatCapabilityError(r, [e]) }), r;
	}
	if (t?.runnable !== !0) return n;
	try {
		await assertRunnableSessionInbox(sessionInboxHookToken(sessionCommandHookToken(n.sessionId)));
	} catch (e) {
		throw e instanceof StrandedSessionOwnerError ? sessionStrandedError(e) : e;
	}
	return n;
}
async function hasRunEnded(e) {
	return await durableRunEnded(workflowHost, e);
}
async function startWorkflowOnCurrentDeployment(e, t, n) {
	return await startWorkflowOnDeployment(e, t, await resolveCurrentWorkflowDeploymentId(), n);
}
async function startWorkflowOnDeployment(e, t, n, r, i) {
	return await withWorkflowStartContext(async () => {
		if (n.length === 0 || n === `latest`) throw Error(`Workflow starts require an exact deployment id.`);
		let a = {
			...r,
			allowReservedAttributes: !0,
			attributes: {
				...r?.attributes,
				["$eve.version"]: EVE_PACKAGE_INFO.version
			},
			deploymentId: n
		};
		if (i === void 0) return await start(e, t, a);
		let o = pinRunId(await W(), a);
		let s = await start(e, t, {
			...a,
			hook: i(o.runId),
			world: o.world
		});
		if (s.runId !== o.runId) throw await s.cancel().catch(() => {}), Error(`Workflow started run "${s.runId}" instead of the pinned "${o.runId}", so its claimed hook names the wrong run.`);
		return s;
	});
}
async function resolveCurrentWorkflowDeploymentId() {
	let e = process.env.VERCEL_DEPLOYMENT_ID?.trim() || (await (await W()).getDeploymentId()).trim();
	if (e.length === 0 || e === `latest`) throw Error(`Workflow runtime could not resolve an exact deployment id.`);
	return e;
}
async function resolveCurrentPrewarmDeploymentId() {
	let e = process.env.VERCEL_DEPLOYMENT_ID?.trim();
	if (e !== void 0 && e.length > 0) return e;
	let t = await W();
	if (t.capabilities?.deploymentAffinity === !0) return (await t.getDeploymentId?.())?.trim() || void 0;
}
async function withWorkflowStartContext(e) {
	let t = context.active();
	let n = isAgentTraceContext(t) ? trace.deleteSpan(t) : t;
	return await context.with(n, e);
}
registerDefaultSessionRuntimeFactory((e) => e?.compiledArtifactsSource === void 0 ? createWorkflowRuntime() : createWorkflowRuntime({
	compiledArtifactsSource: e.compiledArtifactsSource,
	nodeId: e.nodeId
}));
const log = createLogger(`runtime.subscriptions`);
const installed = () => eveGlobal(`eve.subscription-key-index`, () => ({}));
function getSubscriptionKeyIndex() {
	return installed().index;
}
async function indexedActiveKeys(e) {
	let t = getSubscriptionKeyIndex();
	if (t !== void 0) try {
		return await t.isReady() ? await t.filterActive(e) : void 0;
	} catch (e) {
		logError(log, `The subscription key index failed; looking each key up in Workflow`, e);
	}
}
async function findOwnerHook(e) {
	try {
		return await X(subscriptionHookToken(e));
	} catch (e) {
		if (A.is(e)) return;
		throw e;
	}
}
async function resumeOwner(e, t) {
	try {
		return await ot(subscriptionHookToken(e), t), !0;
	} catch (e) {
		if (A.is(e)) return !1;
		throw e;
	}
}
async function resumeKey(e, t, n) {
	try {
		let r = await X(subscriptionKeyHookToken(e, t));
		return r === void 0 ? void 0 : (await ot(r, typeof n == `function` ? await n() : n), r.runId);
	} catch (e) {
		if (A.is(e)) return;
		throw e;
	}
}
async function readFirstPublished(e, t, n) {
	let r = l_(e).getReadable({ namespace: t }).getReader();
	let i = AbortSignal.any([AbortSignal.timeout(9e4), ...n === void 0 ? [] : [n]]);
	let a = new Promise((e) => {
		let abort = () => e({ abandoned: !0 });
		i.aborted ? abort() : i.addEventListener(`abort`, abort, { once: !0 });
	});
	try {
		let e = await Promise.race([r.read(), a]);
		return `abandoned` in e ? { kind: `abandoned` } : e.value === void 0 ? { kind: `ended` } : {
			kind: `value`,
			value: e.value
		};
	} finally {
		await r.cancel().catch(() => {});
	}
}
async function readPublishedOutcome(e, t, n) {
	let r = await readFirstPublished(e, t, n);
	if (r.kind === `ended`) throw Error(`Event handler ended before subscribing.`);
	return r.kind === `value` ? r.value : void 0;
}
async function readPublishedOutcomeNow(e, t) {
	let n = l_(e).getReadable({ namespace: t });
	let r = await n.getTailIndex();
	return await n.cancel().catch(() => {}), r < 0 ? void 0 : readPublishedOutcome(e, t);
}
async function bindingContext(e, t) {
	let n = new ContextContainer({ localDevRequest: void 0 });
	return t.sessionAgent !== void 0 && n.set(SessionAgentKey, t.sessionAgent), n.set(AuthKey, e.auth), e.traceSeed !== void 0 && n.set(SessionTraceSeedKey, e.traceSeed), n.set(SessionIdKey, e.sessionId), serializeContext(n);
}
async function startSubscriptionOwner(e, t, n) {
	let i = await readPublishedOutcome((await startWorkflowOnCurrentDeployment(subscriptionWorkflowReference, [{
		binding: e,
		serializedContext: await bindingContext(e, t)
	}])).runId, "eve.subscription.outcome", n);
	if (i !== void 0 && `ownerRunId` in i && (i = await readPublishedOutcome(i.ownerRunId, "eve.subscription.outcome", n)), i !== void 0 && `ownerRunId` in i) throw Error(`Subscription ownership did not resolve.`);
	if (i !== void 0) {
		if (`error` in i) throw Object.assign(Error(i.error), { status: i.status });
		return i.opened;
	}
}
async function findSubscriptionOwner(e) {
	let t = await findOwnerHook(e);
	if (t === void 0) return;
	let n = await readPublishedOutcomeNow(t.runId, "eve.subscription.outcome");
	if (n === void 0 || `opened` in n) return {
		binding: await t.metadata,
		opened: n?.opened
	};
}
function retireSubscriptionOwner(e) {
	return resumeOwner(e, { kind: `retire` });
}
async function eventFrom(e, t) {
	return {
		...e,
		origin: {
			deploymentId: await resolveCurrentWorkflowDeploymentId(),
			compiledArtifactsSource: t
		}
	};
}
async function emitSubscriptionEvent(e, t, n, r) {
	if (t.length === 0) return !1;
	let i = {
		kind: `channel`,
		name: e
	};
	let a = new Map(t.map((e) => [subscriptionKeyHookToken(i, e), e]));
	let o = await indexedActiveKeys([...a.keys()]);
	let s = o === void 0 ? [...a.values()] : o.flatMap((e) => a.get(e) ?? []);
	if (s.length === 0) return !1;
	let c;
	let message = async () => ({
		kind: `emit`,
		event: await (c ??= eventFrom(n, r))
	});
	return (await Promise.all(s.map((e) => resumeKey(i, e, message)))).some((e) => e !== void 0);
}
async function deliverSubscriptionEvent(e, t, n, r) {
	let i = await findOwnerHook(e);
	if (i === void 0) return !1;
	let a = sourceRef((await i.metadata).source);
	return a.kind !== t.kind || a.name !== t.name ? !1 : resumeOwner(e, {
		kind: `delivery`,
		event: await eventFrom(n, r)
	});
}
async function readReadableWorkflowRun(e) {
	let t = await (await W()).runs.get(e, { resolveData: `none` });
	if (t.expiredAt !== void 0 && t.expiredAt.getTime() <= Date.now()) throw new P(`Session history is no longer available.`, e, t.status, t.expiredAt);
	return t;
}
const workflowLineStore = {
	readable: (e, t) => l_(e).getReadable({ startIndex: t }),
	async tail(e) {
		return (await workflowLineStore.tailInfo(e)).tailIndex;
	},
	async tailInfo(e) {
		let t = l_(e).getReadable();
		try {
			let [n, r] = await Promise.all([workflowLineStore.streamVersion(e), t.getTailIndex()]);
			return {
				streamVersion: n,
				tailIndex: r
			};
		} finally {
			await t.cancel().catch(() => {});
		}
	},
	async assertReadable(e) {
		await readReadableWorkflowRun(e);
	},
	async streamVersion(e) {
		return resolveSessionStreamVersion((await readReadableWorkflowRun(e)).attributes);
	}
};
const workflowHost = {
	name: `workflow`,
	deliver: async (e, t) => {
		`hook` in e ? await ot(e.hook, t) : `session` in e ? await resumeSessionInbox(e.session, t) : await resumeSignInCallback(e.signIn, t);
	},
	runStatus: async (e) => await l_(e).status,
	cancelRun: async (e, t) => {
		await og(await W(), e, { cancelReason: t });
	},
	lineStore: workflowLineStore,
	createRuntime: (e) => createWorkflowRuntime(e),
	subscriptions: {
		start: (e, t, n) => startSubscriptionOwner(e, t, n),
		find: (e) => findSubscriptionOwner(e),
		retire: (e) => retireSubscriptionOwner(e),
		emit: (e, t, n, r) => {
			if (r === void 0) throw Error(`Workflow subscription emission requires compiledArtifactsSource.`);
			return emitSubscriptionEvent(e, t, n, r);
		},
		deliver: (e, t, n, r) => {
			if (r === void 0) throw Error(`Workflow subscription delivery requires compiledArtifactsSource.`);
			return deliverSubscriptionEvent(e, t, n, r);
		}
	},
	callbackBaseUrl() {
		try {
			let { url: e } = I();
			return typeof e == `string` ? resolveWorkflowCallbackBaseUrl(e) : void 0;
		} catch (e) {
			if (e instanceof Error && e.name === `NotInWorkflowOrStepContextError`) return;
			throw e;
		}
	},
	stepAttempt() {
		try {
			return c().attempt;
		} catch (e) {
			if (e instanceof Error && e.name === `NotInStepContextError`) return;
			throw e;
		}
	}
};
function installWorkflowHost() {
	installDurableHost(workflowHost);
}
export { IncompatibleStateLayoutError, admitControl, admitDeliveries, bindingContext, createLineCommitter, createWorkflowRuntime, deliverSubscriptionEvent, deliveryMetadataOf, deliverySourceOf, deserializeContext, dispatchWorkflowSessionCommand, emitSubscriptionEvent, endSession, endStrandedSession, failInterruptedControl, findSubscriptionOwner, getSubscriptionKeyIndex, hasRunEnded, installWorkflowHost, planAdmission, principalOf, readFirstPublished, recordRemoteChildBinding, resolveContinuation, resumeKey, resumeOwner, retireSubscriptionOwner, serializeContext, sessionTimeoutWorkflowReference, setChannelContext, settleControl, settleDelivery, startSubscriptionOwner, startWorkflowOnCurrentDeployment, startWorkflowOnDeployment, subscriptionDeliveryWorkflowReference, subscriptionKeyWorkflowReference, userPartsOf, workflowHost, workflowToolRunWorkflowReference };
