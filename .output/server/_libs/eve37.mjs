import { CoreHostKey, createErrorId, createLogger, hostOf, resolveCoreHost, resolvedCoreHost } from "./eve18.mjs";
import { evaluateApproval, normalizeApprovalStatus, readSessionSchedule, requesterOnlyResponse, resolveApprovalPolicy } from "./eve47.mjs";
import { ContextContainer, contextScopeValue, contextStorage, hasNativeAsyncContext, loadContext, withContextScopeValue } from "./eve6.mjs";
import { AgentSessionRuntimeOverridesKey, AuthKey, ChannelInstrumentationKey, ContinuationTokenKey, DynamicSubagentAgentConfigKey, LiveCacheScopeKey, ParentSessionKey, PendingDataPublicationsKey, SandboxKey, ScheduleIdKey, SessionCallbackKey, SessionIdKey, SessionKey, SessionPredecessorKey, ToolChannelKey } from "./eve4.mjs";
import { ConversationContextKey } from "./eve49.mjs";
import { ContextKey, resolveKey } from "./eve2.mjs";
import { isDeeplyFrozenData, isPlainObject, snapshotValue } from "./eve26.mjs";
import { SESSION_STATE_KEYS, activeTurnId, addBatch, advanceProjection, announcementDigest, appliedSession, applyTransition, batchApprovalAsks, changeHistory, commitOf, createBatch, currentProjection, currentView, definedFields, detachedContinuations, detachedOwnerOfCall, detachedTreeContinuations, dropClosedRecords, enteredView, hasForegroundBatches, inWorkPhase, interactionOpened, interactionSettled, isBatchComplete, isWorkApproved, nextTaskHold, ownOpenRequestIds, recordAppliedSession, reduceWorkPhase, renderBatchTranscript, responseSettled, responseSubmitted, runtimeWait, sessionView, setWorkPhase, shouldStopBatchOnCancel, shouldStopBatchOnFailure, signInInteractionId, transition, turnPosition, unchangedBy, updateBatchWork, withResult, workSignIns } from "./eve35.mjs";
import { UNSPECIFIED_INPUT_SCHEMA, defineJsonSchema, resolveModelSchema, serializeInputSchema, toInputSchema, toModelSchema, toOutputSchema } from "./eve52.mjs";
import { FRAMEWORK_TOOL, TOOL_BRAND, TOOL_REGISTRATION, isBrandedToolEntry, isInteractionOnly, programOf, registrationOf } from "./eve53.mjs";
import { assertWebSearchToolName, isBrandedWebSearchTool, isWebSearchToolDefinition, resolveWebSearchActivityLabel } from "./eve54.mjs";
import { sessionAuthSummary } from "./eve56.mjs";
import { latestTurn, snapshotOf } from "./eve63.mjs";
import { isNonEmptyString, isObject } from "./eve19.mjs";
import { normalizeInstrumentationChannelKind } from "./eve48.mjs";
import { declarationVersionFor, digestOf, overrideDeclarationVersion } from "./eve64.mjs";
import { anchorToTurn, coalesceTurnInputs, createFrameworkUserMessage, frameworkMessageKindForStepInput, isUserMessageKind, markFrameworkStepInput, normalizeModelMessages, turnAnchorOf, validateHarnessModelMessages } from "./eve60.mjs";
import { base64ToBytes, bytesToBase64, estimateBase64ByteLength, utf8ByteLength } from "./eve43.mjs";
import { renderFinalOutputWhileWorkingError, renderModelOutputText, renderTaskResults } from "./eve65.mjs";
import { isTurnCancellation, taskRequestKindsFor, throwIfTurnAborted } from "./eve29.mjs";
import { validateCustomDataPayload } from "./eve66.mjs";
import { toErrorMessage, walkCauseChain } from "./eve50.mjs";
import { eveGlobal } from "./eve.mjs";
import { activeTurnIdOf, nextChangeId, openRunOf } from "./eve33.mjs";
import { authorizationPendingModelText, isAuthorizationPendingModelOutput, isAuthorizationSignal } from "./eve67.mjs";
import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
import { CALL_SANDBOX, WARN_ONCE, defaultToolModelOutput } from "./eve68.mjs";
import { hasWakingTurnInput, omitClientContext, preserveClientContext } from "./eve14.mjs";
import { isTaskControlTool } from "./eve36.mjs";
import { contextStarted, controlAdmitted, defined, delegatedUsageFact, deliveryApplied, errorInfoOf, fact, runSettledFacts, sessionEndedFacts, turnSettled } from "./eve58.mjs";
import { cascade, closeUnder, linesOf } from "./eve57.mjs";
import { isOpen } from "./eve31.mjs";
import { activeTurn, interactionOwner } from "./eve32.mjs";
import { signInAttemptKey } from "./eve61.mjs";
function isRunnableContinuation(e) {
	return e.waiting === void 0;
}
function hasRunnableContinuation(e) {
	return e.some(isRunnableContinuation);
}
function nextContinuationForStep(e, t) {
	if (t.steered) {
		let n;
		for (let r of e) {
			if (r.detached === !0) continue;
			let e = t.steerActions?.[r.callId] ?? r.onSteer;
			if (e === `background`) return {
				action: `detach`,
				continuation: r
			};
			e === `cancel` && n === void 0 && (n = r);
		}
		if (n !== void 0) return {
			action: `cancel`,
			continuation: n
		};
		let r = e.find((e) => e.detached === !0 && e.woken === !0 && isRunnableContinuation(e));
		if (r !== void 0) return {
			action: `resume`,
			continuation: r
		};
		let i = e.find((e) => e.detached !== !0 && isRunnableContinuation(e));
		if (i !== void 0) return {
			action: `resume`,
			continuation: i
		};
		if (!e.some((e) => e.detached !== !0)) return;
		let a = e.find((e) => e.detached === !0 && isRunnableContinuation(e));
		return a === void 0 ? void 0 : {
			action: `resume`,
			continuation: a
		};
	}
	let n = e.find((e) => e.detached === !0 && isRunnableContinuation(e)) ?? e.find(isRunnableContinuation);
	return n === void 0 ? void 0 : {
		action: `resume`,
		continuation: n
	};
}
function continuationWakeAt({ waiting: e }) {
	return (e?.hookTokens?.length ?? 0) > 0 || (e?.askIds?.length ?? 0) > 0 ? void 0 : e?.wakeAt;
}
function holdingDetachedTaskIds(e) {
	if (!e?.length) return [];
	let t = [];
	for (let n of e) n.detached === !0 && n.task?.holdsTurn !== !1 && n.task?.status !== `idle` && n.task?.status !== `cancelled` && t.push(n.task?.taskId ?? n.callId);
	return t;
}
function earliestWakeAt(e) {
	let t;
	for (let n of e) {
		let e = continuationWakeAt(n);
		e !== void 0 && (t === void 0 || e < t) && (t = e);
	}
	return t;
}
const READ_ONLY_STATE = Symbol.for(`eve.readOnlyState`);
const STAGED_STATE_WRITES = Symbol.for(`eve.stagedStateWrites`);
const STAGED_STATE_UNSET = Symbol(`eve.stagedStateUnset`);
function readScope(e) {
	return contextScopeValue(e);
}
function withScope(e, t, n) {
	return withContextScopeValue(e, t, n);
}
function runInReadOnlyState(e, t = `on`) {
	return withScope(READ_ONLY_STATE, t, e);
}
function runOutsideReadOnlyState(e) {
	return hasNativeAsyncContext ? runInReadOnlyState(e, null) : e();
}
function readOnlyStateStage() {
	let e = readScope(READ_ONLY_STATE);
	return typeof e == `string` ? e : void 0;
}
function isInReadOnlyState() {
	return readOnlyStateStage() !== void 0;
}
function createStagedStateWrites() {
	return /* @__PURE__ */ new Map();
}
function runWithStagedState(e, t) {
	return hasNativeAsyncContext ? withScope(STAGED_STATE_WRITES, e, t) : t();
}
function activeStagedStateWrites() {
	return readScope(STAGED_STATE_WRITES);
}
function sameStateValue(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != `object` || !e || typeof t != `object` || !t) return !1;
	if (Array.isArray(e) || Array.isArray(t)) return Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => sameStateValue(e, t[n]));
	if (!isPlainObject(e) || !isPlainObject(t)) return !1;
	let n = Object.keys(e);
	return n.length === Object.keys(t).length && n.every((n) => Object.hasOwn(t, n) && sameStateValue(e[n], t[n]));
}
function commitStagedState(e, t) {
	let n = [];
	for (let r of t.values()) {
		if (r.updates.length === 0) {
			!e.has(r.key) && r.initialized !== void 0 && n.push({
				key: r.key,
				value: r.initialized.value
			});
			continue;
		}
		if (r.base === STAGED_STATE_UNSET ? !e.has(r.key) : e.has(r.key) && sameStateValue(e.require(r.key), r.base)) {
			n.push({
				key: r.key,
				value: r.view
			});
			continue;
		}
		let t = e.has(r.key) ? snapshotValue(e.require(r.key)) : snapshotValue(r.initialized.value);
		for (let e of r.updates) t = e(t);
		n.push({
			key: r.key,
			value: t
		});
	}
	for (let { key: t, value: r } of n) e.set(t, r);
}
const STEERED_APPROVAL_POLICY = Symbol.for(`eve.approval.steered`);
const STEERED_RESPONSE_CONTEXTS = /* @__PURE__ */ new WeakSet();
function markSteeredResponseContext(e) {
	STEERED_RESPONSE_CONTEXTS.add(e);
}
function isSteeredResponseContext(e) {
	return STEERED_RESPONSE_CONTEXTS.has(e);
}
function markSteeredApprovalPolicy(e) {
	return Object.defineProperty(e, STEERED_APPROVAL_POLICY, { value: !0 }), e;
}
function isSteeredApprovalPolicy(e) {
	return typeof e == `function` && e[STEERED_APPROVAL_POLICY] === !0;
}
function rank(e) {
	let t = normalizeApprovalStatus(e);
	let n = typeof t == `object` ? t.type : t;
	return n === `denied` ? 3 : n === `user-approval` ? 2 : +(n === `approved`);
}
const composedPolicies = /* @__PURE__ */ new WeakMap();
function composeResponsePolicies(e, t) {
	return e === void 0 ? t : t === void 0 || t === e ? e : async (n) => {
		let r = await e(n);
		return r.status === `rejected` ? r : await t(n);
	};
}
function combineApproval(e, t) {
	if (e === void 0) return t;
	if (t === void 0 || t === e) return e;
	let n = strictestApproval([resolveApprovalPolicy(e), resolveApprovalPolicy(t)]);
	let r = (typeof t == `object` ? t.prompt : void 0) ?? (typeof e == `object` ? e.prompt : void 0);
	let i = composeResponsePolicies(typeof e == `object` ? e.response : void 0, typeof t == `object` ? t.response : void 0);
	return r === void 0 && i === void 0 ? n : {
		...r !== void 0 && { prompt: r },
		request: n,
		...i !== void 0 && { response: i }
	};
}
function strictestApproval(e) {
	let t = function(e) {
		let t = [];
		let n = /* @__PURE__ */ new Set();
		for (let r of e) for (let e of composedPolicies.get(r) ?? [r]) n.has(e) || (n.add(e), t.push(e));
		return t;
	}(e);
	if (t.length === 1) return t[0];
	let combined = async (e) => {
		let n;
		for (let r of t) {
			let t = await r(e);
			if (rank(t) >= rank(n) && (n = t), rank(n) === 3) break;
		}
		return n;
	};
	let n = t.some(isSteeredApprovalPolicy) ? markSteeredApprovalPolicy(combined) : combined;
	return composedPolicies.set(n, t), n;
}
function withAgentApproval(e, t) {
	if (e === void 0) return t;
	if (t === void 0) return e;
	let n = resolveApprovalPolicy(e);
	let r = resolveApprovalPolicy(t);
	let i = strictestApproval([n, r]);
	let a = (typeof t == `object` ? t.prompt : void 0) ?? (typeof e == `object` ? e.prompt : void 0);
	let o = composeResponsePolicies(typeof e == `object` ? e.response : void 0, typeof t == `object` ? t.response : void 0);
	let s = isSteeredApprovalPolicy(n) || isSteeredApprovalPolicy(r);
	let c = o !== void 0 && s ? function(e) {
		return (t) => {
			if (isSteeredResponseContext(t)) {
				let e = requesterOnlyResponse(t);
				if (e.status === `rejected`) return e;
			}
			return e(t);
		};
	}(o) : o;
	return a === void 0 && c === void 0 ? i : {
		...a !== void 0 && { prompt: a },
		request: i,
		...c !== void 0 && { response: c }
	};
}
function withAgentApprovalOnEntries(e, t) {
	return new Map(t === void 0 ? e : [...e].map(([e, n]) => [e, n.agentApprovalIncluded === !0 || n.behavior?.handling?.kind === `provider-tool` || n.frameworkAction !== void 0 || n.interactionOnly === !0 ? n : {
		...n,
		approval: withAgentApproval(t, n.approval)
	}]));
}
const isRootOnlyTool = (e) => e.rootOnly === !0 || e.availableInSubagents === !1 || e.behavior?.availability.includes(`root-session`) === !0;
const isWorkflowTool = (e) => e?.workflowId !== void 0 || e?.frameworkAction === `task-wait` || e?.frameworkAction === `task-cancel`;
const isProgramTool = (e) => e?.workflowProgram?.tools === !0;
const isDetachingResumable = (e) => e?.registration?.kind === `durable` && e.registration.detaches === !0;
const startsTasks = (e) => {
	if (isDetachingResumable(e)) return !0;
	let t = e?.behavior?.handling;
	return t?.kind === `dispatch` && (t.target.kind !== `workflow-tool-call` || t.target.entryPoint !== `execute`);
};
function matchesDirectoryFilter(e, t) {
	if (!t) return !0;
	if (t.visibility && e.visibility !== t.visibility || t.namespace && e.name !== t.namespace && !e.name.startsWith(`${t.namespace}__`)) return !1;
	let n = t.query?.trim().toLowerCase();
	if (!n) return !0;
	let r = `${e.name} ${e.description}`.toLowerCase();
	return n.split(/\s+/u).every((e) => r.includes(e));
}
function buildToolDirectory(e, t, n, r) {
	let i = new Map(e.entries);
	for (let [t, n] of e.advertised) i.has(t) || i.set(t, n);
	for (let [e, t] of r ?? []) !i.has(e) && t.deferred !== !0 && i.set(e, t);
	let toEntry = (n, r, i) => {
		let ser = (e) => i && e ? serializeInputSchema(e) ?? void 0 : void 0;
		let a = t?.get(n) ?? r.source;
		let o = r.behavior?.handling?.kind === `dispatch` && r.behavior.handling.target.kind !== `workflow-tool-call`;
		return definedFields({
			description: e.describe(r),
			inputSchema: ser(r.inputSchema),
			name: n,
			outputSchema: ser(r.outputSchema),
			source: o && !a?.startsWith(`subagent:`) ? `agent:${n}` : a,
			visibility: e.deferred.has(n) || !e.advertised.has(n) && r.deferred === !0 ? `deferred` : `direct`
		});
	};
	let a = Object.freeze([...i].map(([e, t]) => toEntry(e, t, !1)));
	return Object.freeze({
		describe: async (e) => i.has(e) ? toEntry(e, i.get(e), !0) : await n?.describe(e),
		entries: a,
		has: (e) => i.has(e) || n?.get?.(e) !== void 0,
		list: async (e) => {
			let t = a.filter((t) => matchesDirectoryFilter(t, e));
			if (e?.visibility === `direct` || !n) return t;
			let r = await n.list(e);
			return r.length ? [...t, ...r.filter((e) => !i.has(e.name))] : t;
		},
		namespaces: Object.freeze(n?.namespaces ?? [])
	});
}
function buildCoreStepCatalog(e, t, n, r) {
	let { connections: i, lazySource: a } = e;
	let o = e.excludedTools && n ? /* @__PURE__ */ new Set([...e.excludedTools, ...n]) : e.excludedTools ?? n;
	let s = /* @__PURE__ */ new Map();
	let c = /* @__PURE__ */ new Map();
	let l = /* @__PURE__ */ new Map();
	let u = /* @__PURE__ */ new Map();
	let d = /* @__PURE__ */ new Map();
	let f = [];
	for (let n of e.entries) {
		let [e, i] = n;
		t && isRootOnlyTool(i.definition) || o?.has(e) || (f.push(n), i.source !== void 0 && d.set(e, i.source), i.route ? (l.set(e, i.route), u.set(e, i.definition)) : (s.set(e, i.definition), r?.defer !== !1 && i.definition.deferred && c.set(e, i.definition)));
	}
	let p = /* @__PURE__ */ new Map();
	let wrapIf = (e) => e && r?.wrapDefinition ? r.wrapDefinition(e) : e;
	let callableGet = (t) => {
		let n = s.get(t);
		if (n) return wrapIf(n);
		if (o?.has(t)) return;
		let i = a?.get?.(t);
		return wrapIf(!i || r || !e.agentApproval || i.agentApprovalIncluded || i.frameworkAction !== void 0 || i.interactionOnly ? i : {
			...i,
			approval: withAgentApproval(e.agentApproval, i.approval)
		});
	};
	let get = (e) => wrapIf(p.get(e)) ?? callableGet(e);
	let m = {
		agentApproval: e.agentApproval,
		...e.channels && { channels: e.channels },
		connections: i,
		deferred: c,
		describe: (e) => r?.describe ? r.describe(e, m) : e.description,
		entries: s,
		get: callableGet,
		registry: r?.registry,
		skills: e.skills,
		subagent: t
	};
	let h = /* @__PURE__ */ new Set();
	let g;
	let _;
	let v = {
		...m,
		advertised: p,
		callable: m,
		...r?.ctx && { ctx: r.ctx },
		get directory() {
			return g ??= buildToolDirectory(v, d, a, u);
		},
		...o && { excluded: o },
		get,
		narrow: (o) => {
			if (!o.size) return v;
			let { catalog: s, ...c } = e;
			return buildCoreStepCatalog({
				...c,
				connections: i.filter((e) => !o.has(e.connectionName)),
				entries: new Map([...e.entries].filter(([e]) => !o.has(e))),
				...a && { lazySource: a.narrow?.(o) ?? a }
			}, t, n ? /* @__PURE__ */ new Set([...n, ...o]) : o, r);
		},
		resolve: (e) => {
			let t = p.has(e.toolName) ? l.get(e.toolName) : void 0;
			if (!t) {
				let t = wrapIf(p.get(e.toolName));
				return t && {
					call: e,
					definition: t
				};
			}
			let n = t.target(e.input, _);
			if (`issue` in n || l.has(n.name)) return;
			let r = get(n.name);
			return r && {
				call: {
					...e,
					input: n.input,
					toolName: n.name
				},
				definition: r
			};
		},
		routes: l,
		sources: d
	};
	_ = {
		advertisedNames: h,
		callable: m,
		catalog: v
	};
	for (let [e, t] of f) (t.route ? !t.definition.deferred : !c.has(e)) && (h.add(e), p.set(e, t.route ? t.route.build?.(t.definition, t.route, v, _) ?? t.definition : t.definition));
	return n?.size && r?.extraNarrow?.(v, p, n), v;
}
const finalizeToolTable = (e, t = !1) => {
	if (e.catalog !== void 0) return e;
	let n = e.entries.get("eve__reply");
	let r = e;
	if (n) {
		let t = new Map(e.entries);
		t.delete("eve__reply"), t.set("eve__reply", n), r = {
			...e,
			entries: t
		};
	}
	return {
		...r,
		catalog: r.buildCatalog ? r.buildCatalog(r) : buildCoreStepCatalog(r, t)
	};
};
const stepCatalogFromTable = (e, t) => finalizeToolTable(e, t).catalog;
function normalizeInstructionsInput(e, t = `instructions`) {
	if (typeof e == `string`) return e === `` ? [] : [{ text: e }];
	if (!Array.isArray(e)) throw Error(`${t} must be a string or an array of strings or instruction blocks; got ${e === null ? `null` : typeof e}.`);
	let n = [];
	for (let r = 0; r < e.length; r += 1) {
		let i = e[r];
		if (typeof i == `string`) i !== `` && n.push({ text: i });
		else {
			if (typeof i != `object` || !i || Array.isArray(i)) throw Error(`${t}[${r}] must be a string or { text, cacheControl? } instruction block; got ${i === null ? `null` : Array.isArray(i) ? `array` : typeof i}.`);
			if (typeof i.text != `string`) throw Error(`${t}[${r}].text must be a string; got ${i.text === null ? `null` : typeof i.text}.`);
			if (i.cacheControl !== void 0 && i.cacheControl !== !0) throw Error(`${t}[${r}].cacheControl must be true when provided.`);
			i.text !== `` && n.push(i.cacheControl === !0 ? {
				cacheControl: !0,
				text: i.text
			} : { text: i.text });
		}
	}
	return n;
}
const MODEL_ERROR_REASON_KINDS = /* @__PURE__ */ new Set([
	`rate_limit`,
	`transient`,
	`context_overflow`,
	`empty_response`,
	`content_filtered`,
	`auth`,
	`request_rejected`,
	`unknown`
]);
function isModelCallError(e) {
	let t = e?.reason?.kind;
	return typeof e == `object` && !!e && e.kind === `eve.model_error` && typeof e.retryable == `boolean` && typeof t == `string` && MODEL_ERROR_REASON_KINDS.has(t);
}
function createModelCallError(e) {
	let t = Error(e.message, e.cause === void 0 ? void 0 : { cause: e.cause });
	return t.name = `ModelCallError`, Object.assign(t, {
		kind: `eve.model_error`,
		reason: e.reason,
		retryable: e.retryable
	});
}
const HARNESS = Symbol.for(`eve:harness`);
const HARNESS_STAGES = Symbol.for(`eve:harness-stages`);
const HARNESS_STAGE = {
	admitLengthCalls: 4096,
	call: 1,
	compact: 2,
	instructions: 8,
	model: 16,
	next: 32,
	on: 64,
	request: 256,
	scheduleToolCalls: 2048,
	selectTools: 512,
	steerWork: 8192,
	toolResult: 1024,
	tools: 128,
	turnContext: 4
};
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_TOOL_DIRECTORY = Object.freeze({
	describe: async () => void 0,
	entries: EMPTY_ARRAY,
	has: () => !1,
	list: async () => EMPTY_ARRAY,
	namespaces: EMPTY_ARRAY
});
const STAGES = new Set(Object.keys(HARNESS_STAGE));
const INTERNAL_STAGES = /* @__PURE__ */ new Set([`admitLengthCalls`, `scheduleToolCalls`]);
const STAGE_TYPES = {
	instructions: [`function`, `string`],
	on: [`object`],
	tools: [`object`]
};
function stagesOf(e) {
	let t = 0;
	for (let n in HARNESS_STAGE) e[n] !== void 0 && (t |= HARNESS_STAGE[n]);
	return t;
}
function activeStagesOf(e) {
	return e[HARNESS_STAGES] ?? 0;
}
function buildHarness(e, t) {
	let n = 0;
	let r = (Array.isArray(e) ? e : [e]).flatMap((e) => {
		if (isHarness(e)) return n |= activeStagesOf(e), e.layers;
		let r = function(e, t) {
			if (typeof e != `object` || !e) throw Error(`defineHarness() takes a layer object, a harness, or an array of them.`);
			for (let [n, r] of Object.entries(e)) {
				if (n === `use` || r === void 0) continue;
				if (!STAGES.has(n) || !t && INTERNAL_STAGES.has(n)) {
					let e = [...STAGES].filter((e) => t || !INTERNAL_STAGES.has(e)).join(`, `);
					throw Error(`A harness layer has no "${n}" stage. Stages: ${e}; layer options: use.`);
				}
				if (n === `instructions`) {
					if (typeof r == `function`) continue;
					if (typeof r == `string` || Array.isArray(r)) {
						normalizeInstructionsInput(r, `Harness layer "instructions"`);
						continue;
					}
					throw Error(`Harness layer "instructions" must be of type function, string, or array; got ${typeOf(r)}.`);
				}
				let e = STAGE_TYPES[n] ?? [`function`];
				if (r === null || Array.isArray(r) || !e.includes(typeof r)) throw Error(`Harness layer "${n}" must be of type ${e.join(` or `)}; got ${typeOf(r)}.`);
			}
			if (e.tools !== void 0) {
				for (let [t, n] of Object.entries(e.tools)) if (n !== void 0) {
					if (isBrandedWebSearchTool(n)) assertWebSearchToolName(t);
					else if (!isBrandedToolEntry(n)) throw Error(`Harness layer "tools.${t}" must be a defineTool() or webSearch() definition.`);
				}
			}
			if (e.use !== void 0 && (!Array.isArray(e.use) || e.use.some((e) => !isHarness(e)))) throw Error(`Harness layer "use" must be an array of defineHarness() values.`);
			return Object.freeze({ ...e });
		}(e, t);
		n |= stagesOf(r);
		for (let e of r.use ?? []) n |= activeStagesOf(e);
		return [r];
	});
	return {
		[HARNESS]: !0,
		[HARNESS_STAGES]: n,
		layers: r
	};
}
function defineHarness(e) {
	return buildHarness(e, !1);
}
function visitHarnessLayers(e, t) {
	for (let n of e) if (t(n), n.use !== void 0) for (let e of n.use) visitHarnessLayers(e.layers, t);
}
function isHarness(e) {
	return typeof e == `object` && !!e && HARNESS in e;
}
function resolveHarnessMount(e) {
	if (e === void 0) return {
		harness: void 0,
		replaceDefaults: !1
	};
	if (e === !1) return {
		harness: void 0,
		replaceDefaults: !0
	};
	if (isHarness(e)) return {
		harness: e,
		replaceDefaults: !1
	};
	if (typeof e == `object` && e && `replace` in e && isHarness(e.replace)) return {
		harness: e.replace,
		replaceDefaults: !0
	};
	throw Error(`A harness mount must be a defineHarness() value, { replace: defineHarness(...) }, or false.`);
}
function typeOf(e) {
	return e === null ? `null` : Array.isArray(e) ? `array` : typeof e;
}
function buildBaseToolContext(e) {
	let t = buildCallbackContext(e.options.ctx, e.sandbox);
	let n = e.options.abortSignal ?? new AbortController().signal;
	let getSandbox = (async (r) => {
		let i = await (r === void 0 ? t.getSandbox() : t.getSandbox(r));
		let a = (e.sandbox ?? hostOf(e.options.ctx).host?.sandbox)?.bindSandboxAbortSignal;
		return a === void 0 ? i : a(i, n);
	});
	let r = boundSessionsOf(e.options.ctx, e.options.toolCallId);
	return {
		...t,
		abortSignal: n,
		callId: e.options.toolCallId,
		getSandbox,
		...r !== void 0 && { sessions: r },
		toolDirectory: e.options.toolDirectory ?? EMPTY_TOOL_DIRECTORY,
		toolName: e.toolName
	};
}
function channelOf(e) {
	let t = resolveKey("eve.channel");
	let n = t === void 0 ? void 0 : e.get(t);
	let r = e.get(ChannelInstrumentationKey);
	return {
		continuationToken: e.get(ContinuationTokenKey),
		kind: normalizeInstrumentationChannelKind(r?.kind ?? (n === void 0 ? void 0 : n.kind ?? `unknown`)),
		metadata: r?.metadata ?? {}
	};
}
function sessionFrameOf(e, t = {}) {
	let n = e.get(SessionIdKey) ?? t.sessionId;
	if (!isNonEmptyString(n)) throw Error(`Reaction state requires a session ID.`);
	let r = e.get(ConversationContextKey);
	let i = e.get(ParentSessionKey);
	let a = t.view ?? currentView(e);
	let o = t.outputSchema ?? appliedSession(e)?.outputSchema;
	let s = resolveKey(`eve.reactions`);
	let c = t.at ?? (s === void 0 ? void 0 : e.get(s)?.at) ?? a.session.startedAt;
	let l = n.lastIndexOf(`::sub::`);
	let u = i?.sessionId ?? (l > 0 ? n.slice(0, l) : void 0);
	return {
		channel: channelOf(e),
		...r !== void 0 && { conversation: r },
		now: new Date(c ?? 0),
		...u !== void 0 && { parentSessionId: u },
		session: {
			auth: sessionAuthSummary(e),
			id: n,
			...i !== void 0 && { parent: i },
			predecessor: e.get(SessionPredecessorKey),
			schedule: readSessionSchedule(e)
		},
		turn: latestTurn(a, o),
		view: snapshotOf(a)
	};
}
const MESSAGE_OPTIONS_MARKER = `__eveMessageProviderOptions`;
const ENCODED_URL_MARKER = `__eveUrl`;
const ENCODED_BYTES_MARKER = `__eveBytes`;
const SANDBOX_SCHEME = `eve-sandbox:`;
const BLOB_SCHEME = `eve-blob:`;
const FORBIDDEN_KEYS = /* @__PURE__ */ new Set([
	`__proto__`,
	`constructor`,
	`prototype`
]);
const ALLOWED_URL_PROTOCOLS = /* @__PURE__ */ new Set([
	`http:`,
	`https:`,
	`data:`
]);
const ALLOWED_BLOB_PROTOCOLS = /* @__PURE__ */ new Set([SANDBOX_SCHEME, BLOB_SCHEME]);
const ALLOWED_ENCODED_URL_PROTOCOLS = /* @__PURE__ */ new Set([
	`http:`,
	`https:`,
	`data:`,
	SANDBOX_SCHEME
]);
function fromAiSdkMessages(e) {
	return e.map(fromAiSdkMessage);
}
function toAiSdkMessages(e, t) {
	let n = e.map(toAiSdkMessage);
	return t?.foldCompactionSummary === !0 ? foldCompactionSummaryMessages(n) : n;
}
function userContentParts(e) {
	return typeof e == `string` ? e.length > 0 ? [{
		text: e,
		type: `text`
	}] : [] : [...e];
}
function mergeRecord(e, t) {
	return e === void 0 ? t ? { ...t } : void 0 : t === void 0 ? { ...e } : {
		...e,
		...t
	};
}
function foldCompactionSummaryMessages(e) {
	let t = [];
	for (let n = 0; n < e.length;) {
		let r = e[n];
		if (r.role !== `user` || r.kind !== `context.compaction`) {
			t.push(r), n += 1;
			continue;
		}
		let i = r;
		let a = n + 1;
		for (; a < e.length && e[a].role === `user`;) {
			let t = e[a];
			if (t.kind !== `context.compaction` && t.kind !== void 0 && t.kind !== `user`) break;
			let n = [...userContentParts(i.content), ...userContentParts(t.content)];
			let r = mergeRecord(i.metadata, t.metadata);
			let o = mergeRecord(i.providerOptions, t.providerOptions);
			let { kind: s, metadata: c, providerOptions: l, summary: u, ...d } = t;
			if (i = {
				...d,
				content: n.length > 0 ? n : t.content,
				...t.kind !== void 0 && { kind: t.kind },
				...r !== void 0 && { metadata: r },
				...o !== void 0 && { providerOptions: o },
				...t.summary === !0 && { summary: !0 },
				role: `user`
			}, a += 1, t.kind !== `context.compaction`) break;
		}
		t.push(i), n = a;
	}
	return t;
}
function copySafeRecord(e, t) {
	if (e === void 0) return;
	let n;
	for (let [r, i] of Object.entries(e)) FORBIDDEN_KEYS.has(r) || t?.(r) || ((n ??= {})[r] = i);
	return n;
}
const fromAiSdkCache = /* @__PURE__ */ new WeakMap();
const toAiSdkCache = /* @__PURE__ */ new WeakMap();
function deepFreeze(e) {
	if (typeof e != `object` || !e || ArrayBuffer.isView(e)) return e;
	let t = [e];
	for (; t.length > 0;) {
		let e = t.pop();
		if (!(ArrayBuffer.isView(e) || Object.isFrozen(e))) {
			if (Object.freeze(e), Array.isArray(e)) for (let n = 0; n < e.length; n += 1) {
				let r = e[n];
				typeof r == `object` && r && !ArrayBuffer.isView(r) && t.push(r);
			}
			else for (let n of Object.values(e)) typeof n == `object` && n && !ArrayBuffer.isView(n) && t.push(n);
		}
	}
	return e;
}
function fromAiSdkMessage(e) {
	let t = fromAiSdkCache.get(e);
	if (t !== void 0) return t;
	let n = deepFreeze(function(e) {
		let t = isObject(e.metadata) ? e.metadata : void 0;
		let n = t?.["eve.origin"] === `injected` ? `injected` : void 0;
		let r = typeof t?.["eve.kind"] == `string` ? t["eve.kind"] : e.role === `user` ? e.kind : void 0;
		let i = copySafeRecord(t, (e) => e === "eve.origin" || e === "eve.kind");
		let a = definedFields({
			kind: r,
			metadata: i,
			origin: n,
			summary: e.summary === !0 || void 0
		});
		let { content: o, providerOptions: s, role: c } = e;
		if (c === `tool`) {
			let e = o.map(fromAiSdkPart);
			return {
				...a,
				content: appendMessageProviderOptions(e, s),
				role: c
			};
		}
		let l = typeof o == `string` && s === void 0 ? o : appendMessageProviderOptions(typeof o == `string` ? [{
			text: o,
			type: `text`
		}] : o.map(fromAiSdkPart), s);
		return {
			...a,
			content: l,
			role: c
		};
	}(e));
	return fromAiSdkCache.set(e, n), n;
}
function toAiSdkMessage(e) {
	if (!isDeeplyFrozenData(e)) return encodeToAiSdkMessage(e);
	let t = toAiSdkCache.get(e);
	if (t !== void 0) return t;
	let n = deepFreeze(encodeToAiSdkMessage(e));
	return toAiSdkCache.set(e, n), n;
}
function encodeToAiSdkMessage(e) {
	let t = e.role === `user`;
	let n = t && e.kind !== void 0 && isUserMessageKind(e.kind) ? e.kind : void 0;
	let r = e.kind !== void 0 && n === void 0 ? e.kind : void 0;
	let i = t ? n ?? (r !== void 0 || e.origin === `injected` ? `context.instruction` : void 0) : void 0;
	let a = copySafeRecord(e.metadata);
	let o = r !== void 0 || e.origin === `injected` ? {
		...a,
		...definedFields({
			["eve.kind"]: r,
			["eve.origin"]: e.origin === `injected` ? `injected` : void 0
		})
	} : a;
	let s = definedFields({
		kind: i,
		metadata: o,
		summary: e.summary === !0 || void 0
	});
	if (typeof e.content == `string`) return {
		...s,
		content: e.content,
		role: e.role
	};
	let c;
	let l = [];
	for (let t of e.content) t.type === `provider-opaque` && isObject(t.payload) && t.payload[MESSAGE_OPTIONS_MARKER] === !0 ? c = decodeJsonSafe(t.payload.providerOptions) : l.push(t);
	let u = e.role === `system` ? l.flatMap((e) => e.type === `text` ? [e.text] : []).join(``) : l.map(toAiSdkPart);
	return {
		...s,
		content: u,
		...c !== void 0 && { providerOptions: c },
		role: e.role
	};
}
function firstProviderKey(e, t = `unknown`) {
	if (isObject(e)) {
		let t = Object.keys(e)[0];
		if (t) return t;
	}
	return t;
}
function appendMessageProviderOptions(e, t) {
	return t === void 0 ? [...e] : [...e, {
		payload: {
			[MESSAGE_OPTIONS_MARKER]: !0,
			providerOptions: encodeJsonSafe(t)
		},
		provider: firstProviderKey(t),
		type: `provider-opaque`
	}];
}
function opaquePart(e, t) {
	let n = e.type === `custom` && typeof e.kind == `string` && e.kind.length > 0 ? e.kind : e.type === `text` && isObject(e.providerOptions) && isObject(e.providerOptions.anthropic) && e.providerOptions.anthropic.type === `compaction` ? `anthropic.compaction` : void 0;
	let r = typeof e.kind == `string` ? e.kind.split(`.`, 1)[0] : void 0;
	return {
		...n !== void 0 && { kind: n },
		payload: encodeJsonSafe(e),
		provider: firstProviderKey(e.providerOptions, r ?? t ?? `ai-sdk`),
		type: `provider-opaque`
	};
}
function fromAiSdkPart(e) {
	if (!isObject(e)) return opaquePart({ value: e });
	let { providerOptions: t, type: n } = e;
	let r = t !== void 0;
	if (n === `text` && typeof e.text == `string`) return r ? opaquePart(e) : {
		text: e.text,
		type: `text`
	};
	if (n === `reasoning` && typeof e.text == `string`) {
		if (!r) return {
			text: e.text,
			type: `reasoning`
		};
		let n = function(e) {
			if (!isObject(e)) return;
			let t = Object.keys(e);
			let n = t.length === 1 && t[0] === `anthropic` ? e.anthropic : void 0;
			if (!isObject(n)) return;
			let r = Object.keys(n);
			return r.length === 1 && r[0] === `signature` && typeof n.signature == `string` ? n.signature : void 0;
		}(t);
		return n === void 0 ? opaquePart(e) : {
			signature: n,
			text: e.text,
			type: `reasoning`
		};
	}
	if (n === `image` || n === `file`) {
		if (r) return opaquePart(e);
		let t = extractFileSource(n === `image` ? e.image : e.data);
		return t === void 0 ? opaquePart(e) : {
			...n === `file` && typeof e.filename == `string` && { filename: e.filename },
			mediaType: typeof e.mediaType == `string` ? e.mediaType : n === `image` ? `image/*` : `application/octet-stream`,
			source: t,
			type: `file`
		};
	}
	return (n === `tool-call` || n === `tool-result`) && typeof e.toolCallId == `string` && typeof e.toolName == `string` ? r ? opaquePart(e) : n === `tool-call` ? {
		callId: e.toolCallId,
		input: e.input,
		...e.providerExecuted !== void 0 && { providerExecuted: e.providerExecuted === !0 },
		toolName: e.toolName,
		type: `tool-call`
	} : e.skillLoad !== void 0 || isObject(e.output) && e.output.providerOptions !== void 0 ? opaquePart(e) : function(e, t, n) {
		let r = {
			callId: e,
			toolName: t,
			type: `tool-result`
		};
		if (!isObject(n) || typeof n.type != `string`) return {
			...r,
			output: n
		};
		let i = n.type;
		if (i === `text` || i === `error-text`) return {
			...r,
			...i === `error-text` && { isError: !0 },
			output: n.value
		};
		if (i === `json` || i === `error-json`) return {
			...r,
			...i === `error-json` && { isError: !0 },
			output: n.value,
			...typeof n.value == `string` && { outputKind: `json` }
		};
		if (i === `execution-denied`) return {
			...r,
			isError: !0,
			output: typeof n.reason == `string` ? n.reason : void 0,
			outputKind: `execution-denied`
		};
		if (i === `content`) {
			let e = Array.isArray(n.value) ? n.value : [];
			return {
				...r,
				output: e.map(fromAiSdkToolContentPart),
				outputKind: `content`
			};
		}
		return {
			...r,
			output: n
		};
	}(e.toolCallId, e.toolName, e.output) : opaquePart(e);
}
function fromAiSdkToolContentPart(e) {
	if (!isObject(e) || e.providerOptions !== void 0) return opaquePart(isObject(e) ? e : { value: e });
	let t = e.type;
	let file = (e, t, n) => ({
		...typeof n == `string` && { filename: n },
		mediaType: e,
		source: t,
		type: `file`
	});
	if (t === `text` && typeof e.text == `string`) return {
		text: e.text,
		type: `text`
	};
	if (t === `file` && typeof e.mediaType == `string`) {
		let t = extractFileSource(e.data);
		if (t !== void 0) return file(e.mediaType, t, e.filename);
	}
	if ((t === `media` || t === `image-data` || t === `file-data`) && typeof e.data == `string` && typeof e.mediaType == `string`) return file(e.mediaType, {
		data: e.data,
		kind: `base64`
	}, t === `file-data` ? e.filename : void 0);
	if ((t === `image-url` || t === `file-url`) && typeof e.url == `string`) return file(t === `image-url` ? `image/*` : typeof e.mediaType == `string` ? e.mediaType : `application/octet-stream`, isBlobRefUrl(e.url) ? {
		kind: `blob`,
		ref: e.url
	} : {
		kind: `url`,
		url: e.url
	});
	if (t === `image-file-reference` || t === `file-reference` || t === `image-file-id` || t === `file-id`) {
		let n = readReferences(t.endsWith(`-id`) ? e.fileId : e.providerReference, !0);
		if (n !== void 0) return file(t.startsWith(`image-`) ? `image/*` : `application/octet-stream`, {
			kind: `provider`,
			references: n
		});
	}
	return opaquePart(e);
}
function readReferences(e, t) {
	if (!isObject(e)) return;
	let n = {};
	let r = 0;
	for (let [i, a] of Object.entries(e)) if (!FORBIDDEN_KEYS.has(i) && typeof a == `string` && a.length > 0) n[i] = a, r += 1;
	else if (t) return;
	return t && r === 0 ? void 0 : n;
}
function binaryToBase64(e) {
	if (e instanceof Uint8Array) return bytesToBase64(e);
	if (e instanceof ArrayBuffer) return bytesToBase64(new Uint8Array(e));
	if (ArrayBuffer.isView(e)) return bytesToBase64(new Uint8Array(e.buffer, e.byteOffset, e.byteLength));
}
function isBlobRefUrl(e) {
	return e.startsWith(SANDBOX_SCHEME) || e.startsWith(BLOB_SCHEME);
}
function extractFileSource(e) {
	if (e instanceof URL) return isBlobRefUrl(e.href) ? {
		kind: `blob`,
		ref: e.href
	} : {
		kind: `url`,
		url: e.href
	};
	if (typeof e == `string`) return isBlobRefUrl(e) ? {
		kind: `blob`,
		ref: e
	} : /^(?:https?|data):/i.test(e) ? {
		kind: `url`,
		url: e
	} : {
		data: e,
		kind: `base64`
	};
	let t = binaryToBase64(e);
	if (t !== void 0) return {
		data: t,
		kind: `base64`
	};
	if (isObject(e)) {
		if (e.type === `url` && e.url !== void 0 && e.originalUrl === void 0) return extractFileSource(e.url);
		if (e.type === `data` && e.data !== void 0) return extractFileSource(e.data);
		if (e.type === `reference` || e.type === void 0) {
			let t = readReferences(e.type === `reference` ? e.reference : e, !0);
			if (t !== void 0) return {
				kind: `provider`,
				references: t
			};
		}
	}
}
function toAiSdkPart(e) {
	switch (e.type) {
		case `text`: return {
			text: e.text,
			type: `text`
		};
		case `reasoning`: return {
			...e.signature !== void 0 && { providerOptions: { anthropic: { signature: e.signature } } },
			text: e.text,
			type: `reasoning`
		};
		case `file`: return toAiSdkFilePart(e);
		case `tool-call`: return {
			input: e.input,
			...e.providerExecuted !== void 0 && { providerExecuted: e.providerExecuted },
			toolCallId: e.callId,
			toolName: e.toolName,
			type: `tool-call`
		};
		case `tool-result`: return {
			output: toAiSdkToolResultOutput(e),
			toolCallId: e.callId,
			toolName: e.toolName,
			type: `tool-result`
		};
		case `provider-opaque`: return decodeJsonSafe(e.payload);
	}
}
function parseAllowedUrl(e, t) {
	let n = new URL(e);
	if (!t.has(n.protocol)) throw Error(`Unsupported file URL protocol "${n.protocol}".`);
	return n;
}
function toAiSdkFilePart(e, t = !1) {
	let { filename: n, mediaType: r, source: i } = e;
	let a = {
		...n !== void 0 && { filename: n },
		mediaType: r,
		type: `file`
	};
	switch (i.kind) {
		case `base64`: return {
			...a,
			data: t ? {
				data: i.data,
				type: `data`
			} : i.data
		};
		case `url`: {
			let e = parseAllowedUrl(i.url, ALLOWED_URL_PROTOCOLS);
			return {
				...a,
				data: t ? {
					type: `url`,
					url: e
				} : e
			};
		}
		case `blob`: {
			let e = parseAllowedUrl(i.ref, ALLOWED_BLOB_PROTOCOLS);
			return {
				...a,
				data: t ? {
					type: `url`,
					url: e
				} : e.protocol === BLOB_SCHEME ? i.ref : e
			};
		}
		case `provider`: {
			let e = readReferences(i.references, !1) ?? {};
			if (Object.keys(e).length === 0) throw createModelCallError({
				message: `Provider file reference must include at least one non-empty provider entry.`,
				reason: { kind: `request_rejected` },
				retryable: !1
			});
			return {
				...a,
				data: {
					reference: e,
					type: `reference`
				}
			};
		}
	}
}
function toAiSdkToolResultOutput(e) {
	let { output: t, outputKind: n } = e;
	let r = e.isError === !0;
	return n === `execution-denied` ? {
		...typeof t == `string` && { reason: t },
		type: `execution-denied`
	} : n === `content` && Array.isArray(t) ? {
		type: `content`,
		value: t.map((e) => e.type === `text` ? {
			text: e.text,
			type: `text`
		} : e.type === `file` ? toAiSdkFilePart(e, !0) : e.type === `provider-opaque` ? decodeJsonSafe(e.payload) : {
			text: JSON.stringify(e),
			type: `text`
		})
	} : {
		type: `${r ? `error-` : ``}${n === `text` || n !== `json` && typeof t == `string` ? `text` : `json`}`,
		value: n === `text` ? String(t) : t
	};
}
function encodeJsonSafe(e, t = 0) {
	if (t > 64) throw Error(`Message payload exceeds maximum nesting depth.`);
	if (typeof e != `object` || !e) return e;
	if (e instanceof URL) return { [ENCODED_URL_MARKER]: e.href };
	let n = binaryToBase64(e);
	if (n !== void 0) return { [ENCODED_BYTES_MARKER]: n };
	if (Array.isArray(e)) return e.map((e) => encodeJsonSafe(e, t + 1));
	let r = {};
	for (let [n, i] of Object.entries(e)) !FORBIDDEN_KEYS.has(n) && i !== void 0 && (r[n] = encodeJsonSafe(i, t + 1));
	return r;
}
function decodeJsonSafe(e, t = 0) {
	if (t > 64) throw Error(`Message payload exceeds maximum nesting depth.`);
	if (typeof e != `object` || !e) return e;
	if (Array.isArray(e)) return e.map((e) => decodeJsonSafe(e, t + 1));
	if (Object.keys(e).length === 1) {
		if (typeof e[ENCODED_URL_MARKER] == `string`) return parseAllowedUrl(e[ENCODED_URL_MARKER], ALLOWED_ENCODED_URL_PROTOCOLS);
		if (typeof e[ENCODED_BYTES_MARKER] == `string`) return base64ToBytes(e[ENCODED_BYTES_MARKER]);
	}
	let n = {};
	for (let [r, i] of Object.entries(e)) FORBIDDEN_KEYS.has(r) || (n[r] = decodeJsonSafe(i, t + 1));
	return n;
}
function isEveModelMessage(e) {
	if (typeof e != `object` || !e || !(`role` in e)) return !1;
	let t = e.role;
	return t === `system` || t === `user` || t === `assistant` || t === `tool`;
}
function eveModelMessageText(e) {
	return typeof e.content == `string` ? e.content : e.content.flatMap((e) => e.type === `text` ? [e.text] : []).join(``);
}
const activeStore = () => contextStorage.getStore();
function structuredReplyTool(e, t) {
	let n = defineJsonSchema(e);
	let r = {
		[TOOL_BRAND]: !0,
		description: `Reply with your final answer in the required structure by calling this tool. Call it when you are done, as your final step; do not answer in prose.`,
		endsTurn: !0,
		execute: async (e) => {
			let n = activeStore();
			let r = t?.session ?? (n && appliedSession(n));
			let i = r?.state ? holdingDetachedTaskIds(detachedContinuations(r.state)) : [];
			if (i.length) throw Error(renderFinalOutputWhileWorkingError(i));
			return e;
		},
		inputSchema: n,
		label: !1,
		outputSchema: n
	};
	return t?.framework === !0 && (Object.defineProperty(r, FRAMEWORK_TOOL, {
		enumerable: !0,
		value: !0
	}), Object.assign(r, { agentApprovalIncluded: !0 })), r;
}
function tasksSnapshotOf(e = activeStore(), t) {
	if (e === void 0) return;
	let n = t?.session ?? appliedSession(e);
	if (n === void 0) return;
	let r = detachedContinuations(n.state).filter((e) => e.task?.status !== `cancelled`);
	let i = t?.view ?? enteredView(e);
	let a = r.filter((e) => e.task?.status !== `idle`);
	let o = r.filter((e) => e.task?.status === `idle`).slice(-10);
	let s = i !== void 0 && a.length > 0 ? taskRequestKindsFor(i, a.map((e) => e.task?.taskId ?? e.callId)) : void 0;
	let c = a.map((e) => {
		let t = e.task?.taskId ?? e.callId;
		let n = s?.get(t);
		let r = n !== void 0 && n.length > 0;
		return {
			id: t,
			status: r || e.task?.waitingOn === `person` || (e.waiting?.askIds?.length ?? 0) > 0 ? `waiting_on_person` : `working`,
			tool: e.task?.toolName ?? e.kind,
			...r && { waitingOn: n }
		};
	});
	let l = o.map((e) => ({
		id: e.task?.taskId ?? e.callId,
		status: `idle`,
		tool: e.task?.toolName ?? e.kind
	}));
	return {
		...t?.finalReplyOnly !== void 0 && { finalReplyOnly: t.finalReplyOnly },
		idle: l,
		pendingResults: 0,
		working: c
	};
}
function tryPromise(e) {
	try {
		return Promise.resolve(e());
	} catch (e) {
		return Promise.reject(e);
	}
}
function once(e) {
	let t;
	return () => t ??= tryPromise(e);
}
function harnessObserverContext(e, t) {
	let n = t.view ?? currentView(e);
	let r = sessionFrameOf(e, {
		outputSchema: t.outputSchema,
		sessionId: t.sessionId,
		view: n
	});
	let i = r.turn?.status === `settled` ? void 0 : r.turn?.id;
	let a = i === void 0 ? [] : t.history.filter((e) => {
		if (e.role !== `user`) return !1;
		let t = e.metadata?.["eve.kind"];
		return (typeof t == `string` ? t : e.kind) === `user` && e.metadata?.[`eve.turn`] === i;
	});
	let o = i === void 0 ? `` : a.length > 0 ? a.map((e) => eveModelMessageText(fromAiSdkMessage(e))).join(`
`) : (r.turn?.input ?? []).flatMap((e) => e.kind === `text` ? [e.text ?? ``] : []).join(`
`);
	let s = once(() => fromAiSdkMessages(t.history));
	let c = once(() => t.tasks ?? tasksSnapshotOf(e, {
		finalReplyOnly: t.finalReplyOnly,
		session: t.session,
		view: n
	}));
	return {
		...r,
		getHistory: s,
		getTasks: c,
		input: o
	};
}
function toPublicTool(e, { definition: t, source: n }) {
	let r = n ?? t.source;
	return {
		description: t.description,
		name: e,
		...r !== void 0 && { source: r },
		...startsTasks(t) && { startsTasks: !0 },
		visibility: t.deferred === !0 ? `deferred` : `direct`
	};
}
function toPublicTools(e, t = !1) {
	let n = {};
	for (let [r, i] of e.entries) t && isRootOnlyTool(i.definition) || (n[r] = toPublicTool(r, i));
	for (let { connectionName: t, description: r = `` } of e.connections) n[t] ??= {
		description: r,
		name: t,
		source: `connection:${t}`,
		visibility: `deferred`
	};
	return n;
}
function resolveToolHidden(e, t, n) {
	if (e.visibility !== `direct` && e.visibility !== `deferred`) throw Error(`"${t}" set invalid visibility "${String(e.visibility)}" on tool "${n}".`);
	return e.visibility === `deferred`;
}
function mergeProvidedTools(e, t, n) {
	if (t.size === 0) return e;
	let r = new Map(e.entries);
	let i = new Set(e.connections.map((e) => e.connectionName));
	for (let [e, a] of t) {
		if (r.has(e) || i.has(e)) throw Error(`"${n}" provided tool "${e}" that collides with a tool from the layers below.`);
		r.set(e, a);
	}
	let a = e.excludedTools;
	if (a !== void 0) for (let n of t.keys()) a.has(n) && (a === e.excludedTools && (a = new Set(e.excludedTools)), a.delete(n));
	return {
		...e,
		catalog: void 0,
		entries: r,
		...a !== void 0 && { excludedTools: a }
	};
}
const PROVIDE_TOOLS_HINT = `Declare executable tools statically in tools.`;
function fromPublicTools(e, t, n, r) {
	let fail = (e) => {
		throw Error(`"${n}" ${e}`);
	};
	let i = /* @__PURE__ */ new Map();
	let a = [];
	let o = new Map(e.connections.map((e) => [e.connectionName, e]));
	for (let [s, c] of Object.entries(t)) {
		if (c === void 0) continue;
		typeof c == `object` && c || fail(`returned an invalid tool entry for "${s}". Pass a tool from below().`), (isBrandedToolEntry(c) || typeof c.execute == `function`) && fail(`returned a defineTool() entry for "${s}" from dynamic tools(). ${PROVIDE_TOOLS_HINT}`);
		let t = c;
		let l = e.entries.get(s) ?? r?.get(s);
		if (l !== void 0 && t.name === s) {
			let e = l.definition.deferred === !0;
			let r = resolveToolHidden(t, n, s);
			let a = t.description !== l.definition.description;
			i.set(s, !a && r === e ? l : {
				...l,
				definition: {
					...l.definition,
					deferred: r,
					description: t.description,
					...a && { version: overrideDeclarationVersion(l.definition.version, { description: t.description }) }
				}
			});
			continue;
		}
		let u = o.get(s);
		u !== void 0 && t.name === s ? (o.delete(s), a.push(t.description === (u.description ?? ``) ? u : {
			...u,
			description: t.description
		})) : fail(`offered a tool "${t.name}" the layers below don't have. ${PROVIDE_TOOLS_HINT}`);
	}
	let s = e.excludedTools;
	let exclude = (t) => {
		s === e.excludedTools && (s = new Set(e.excludedTools)), s.add(t);
	};
	for (let t of [...e.entries.keys(), ...r?.keys() ?? []]) i.has(t) || exclude(t);
	let c = o.size > 0 || s !== e.excludedTools ? /* @__PURE__ */ new Set([...o.keys(), ...s ?? []]) : void 0;
	let l = c !== void 0 && c.size > 0 && e.lazySource?.narrow ? e.lazySource.narrow(c) : e.lazySource;
	return {
		...e,
		catalog: void 0,
		connections: a,
		entries: i,
		...s !== void 0 && { excludedTools: s },
		lazySource: l
	};
}
const isStaticPrefix = (e) => e.part === `base` && e.cacheControl !== !0 && e.staticPrefix === !0;
function composeFrameworkSections(e) {
	let t = [...e].filter((e) => e.text !== ``).sort((e, t) => +(e.part === `own`) - (t.part === `own`) || e.order - t.order);
	let n = [];
	for (let e = 0; e < t.length;) {
		let r = t[e];
		if (!isStaticPrefix(r)) {
			n.push(r), e += 1;
			continue;
		}
		let i = e + 1;
		for (; i < t.length && isStaticPrefix(t[i]);) i += 1;
		n.push(i === e + 1 ? r : {
			key: r.key,
			order: r.order,
			part: `base`,
			staticPrefix: !0,
			text: t.slice(e, i).map((e) => e.text).join(`

`)
		}), e = i;
	}
	return n;
}
const partsOf = (e) => composeFrameworkSections(e).map((e) => e.cacheControl === !0 ? {
	cacheControl: !0,
	text: e.text
} : { text: e.text });
function sectionsOf(e, t, n) {
	let r = normalizeInstructionsInput(t, n);
	let i = composeFrameworkSections(e);
	let a = /* @__PURE__ */ new Map();
	for (let e of i) {
		let t = a.get(e.text);
		t ? t.push(e) : a.set(e.text, [e]);
	}
	return r.map(({ cacheControl: e, text: t }, o) => {
		let s = a.get(t)?.shift();
		let c = e === !0 ? { cacheControl: !0 } : void 0;
		if (s !== void 0) {
			let { cacheControl: e, staticPrefix: t, ...n } = s;
			return {
				...n,
				...c,
				order: o
			};
		}
		let l = i[o];
		let u = l?.part === `own` && !r.some((e) => e.text === l.text);
		return {
			...c,
			key: u ? l.key : n,
			order: o,
			part: u ? `own` : `base`,
			text: t
		};
	});
}
function webSearchHarnessToolDefinition(e, t, n) {
	return assertWebSearchToolName(e), {
		behavior: {
			availability: [],
			handling: {
				kind: `provider-tool`,
				...t
			}
		},
		description: "Search the web for real-time information. Use this to find up-to-date information about current events, recent developments, or topics that may have changed since the knowledge cutoff.",
		frameworkTool: !0,
		inputSchema: UNSPECIFIED_INPUT_SCHEMA,
		label: { start: resolveWebSearchActivityLabel },
		name: e,
		...n?.version !== void 0 && { version: n.version }
	};
}
function coreToolDefinition(e, t) {
	if (isWebSearchToolDefinition(t)) {
		if (!isBrandedWebSearchTool(t)) throw Error(`Harness tool "${e}" must be created with webSearch().`);
		let n = {
			...t.fallback !== void 0 && { fallback: t.fallback },
			provider: t.provider,
			...t.providerOptions !== void 0 && { providerOptions: t.providerOptions }
		};
		return webSearchHarnessToolDefinition(e, n, { version: declarationVersionFor({
			description: "Search the web for real-time information. Use this to find up-to-date information about current events, recent developments, or topics that may have changed since the knowledge cutoff.",
			inputSchema: JSON.parse(JSON.stringify({
				fallback: null,
				...n
			})),
			name: e
		}) });
	}
	let n = serializeInputSchema(t.inputSchema) ?? null;
	let r = toOutputSchema(t.outputSchema);
	let i = registrationOf(t);
	let a = programOf(i) ?? t.workflowProgram;
	let o = a?.tools === !0 ? void 0 : t.execute;
	let fail = (t) => () => {
		throw Error(`Tool "${e}" ${t}`);
	};
	let deny = (e) => fail(`requested ${e} without a host.`);
	let s = {
		description: t.description,
		inputSchema: toInputSchema(t.inputSchema),
		name: e,
		version: declarationVersionFor({
			description: t.description,
			inputSchema: n,
			name: e
		})
	};
	for (let e of [
		`agentApprovalIncluded`,
		`approval`,
		`availableInSubagents`,
		`behavior`,
		`deferred`,
		`endsTurn`,
		`frameworkAction`,
		`label`,
		`skillLoad`,
		`toModelOutput`
	]) {
		let n = t[e];
		n !== void 0 && (s[e] = n);
	}
	return r !== void 0 && (s.outputSchema = r), ((e) => Reflect.get(t, e))(FRAMEWORK_TOOL) === !0 && (s.frameworkTool = !0), (isInteractionOnly(t) || isInteractionOnly(t.execute)) && (s.interactionOnly = !0), i !== void 0 && (s[TOOL_REGISTRATION] = i, s.registration = i), a !== void 0 && (s.workflowProgram = a), o !== void 0 && (s.execute = (t, n) => {
		let r = buildBaseToolContext({
			options: n,
			toolName: e
		});
		let i = n.ctx;
		let a = !1;
		let s = i === void 0 ? deny(`custom data emission`) : (e, t, n) => {
			a && fail(`called ctx.emitData() after its execution settled. Await the work that calls it before returning.`)(), n?.scope === `turn` && r.session.turn?.id === void 0 && fail(`called ctx.emitData() with { scope: "turn" } while no turn is active. Omit scope or pass { scope: "session" }.`)();
			let o = n?.scope === `session` ? void 0 : r.session.turn?.id;
			let s = validateCustomDataPayload(e, t, n);
			let c = i.get(PendingDataPublicationsKey) ?? [];
			c.push({
				data: s,
				...o !== void 0 && { scope: { turnId: o } }
			}), i.setVirtualContext(PendingDataPublicationsKey, c);
		};
		let c = hostOf(i).auth?.authorization?.createToolAuth?.({
			...n.approval !== void 0 && { responder: n.approval.responder },
			scope: e
		});
		let l = i?.get(ToolChannelKey);
		let invoke = () => o(t, {
			...r,
			...c?.approval !== void 0 && { approval: c.approval },
			channel: l?.channel ?? {
				kind: `unknown`,
				metadata: {}
			},
			emitData: s,
			getToken: c?.getToken ?? (async () => deny(`OAuth token`)()),
			messages: n.messages,
			requireAuth: c?.requireAuth ?? deny(`OAuth authorization`),
			to: l?.to ?? deny(`channel messaging`)
		});
		let u = c?.run ? c.run(invoke) : invoke();
		return typeof u?.[Symbol.asyncIterator] == `function` ? (async function* () {
			try {
				yield* u;
			} finally {
				a = !0;
			}
		})() : u instanceof Promise ? u.finally(() => (a = !0, void 0)) : (a = !0, u);
	}), s;
}
const rebaseItems = (e, t, n, r) => e === t ? n : e.length >= t.length && t.every((t, n) => e[n] === t) ? e.length === t.length ? n : [...n, ...e.slice(t.length)] : r ? e : n;
const rebaseCallRequest = (e, t, n) => definedFields({
	...e,
	instructions: rebaseItems(e.instructions, t.instructions, n.instructions, !0),
	messages: rebaseItems(e.messages, t.messages, n.messages, !1),
	tools: n.tools !== void 0 && e.tools === t.tools ? n.tools : e.tools
});
function mergeProviderOptionsShallow(e, t) {
	if (!t) return e;
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) r !== void 0 && (n[e] = n[e] ? {
		...n[e],
		...r
	} : { ...r });
	return n;
}
const CALL_KEYS = [
	`instructions`,
	`messages`,
	`tools`,
	`model`,
	`reasoning`,
	`maxOutputTokens`,
	`providerOptions`,
	`toolChoice`,
	`timeout`,
	`allowEmptyStop`
];
const stripCallModel = (e) => {
	let { model: t, ...n } = e;
	return n;
};
const desc = (e) => ({
	enumerable: !0,
	value: e
});
const runCallStage = (e, t, n, r) => {
	let i = { explicit: /* @__PURE__ */ new Set() };
	if (!hasStage(e, `call`)) return n(t.request, i);
	let a = e.layers.flatMap(({ definition: e }) => e?.call ? [e.call] : []);
	if (!a.length) return n(t.request, i);
	let o = `ready`;
	let s = [];
	let c = t.purpose === `turn` ? r?.bindCompact?.((e) => s.push(e)) ?? t.compact : void 0;
	let l = t.getTasks ?? once(() => tasksSnapshotOf());
	let noEstimate = async () => void 0;
	let fresh = (e, t) => {
		let n = t;
		for (let t = e; t < s.length; t += 1) n = rebaseCallRequest(n, s[t].prev, s[t].next);
		return n;
	};
	return runOnion(a, {
		epoch: 0,
		explicit: /* @__PURE__ */ new Set(),
		explicitProviderOptions: void 0,
		modelSnapshot: t.model,
		request: t.request,
		resolvedTarget: void 0
	}, (e, n, i) => {
		let a = fresh(n.epoch, n.request);
		let o = s.length;
		let u = n.explicit.has(`model`) || n.explicit.has(`messages`) || n.explicit.has(`instructions`) || n.explicit.has(`tools`);
		return e(Object.create(t, {
			...c && { compact: desc((e) => c(e, fresh(o, a), n.resolvedTarget)) },
			...u && { getEstimatedInputTokens: desc(noEstimate) },
			getTasks: desc(l),
			model: desc(n.modelSnapshot),
			request: desc(a.model === void 0 ? a : stripCallModel(a))
		}), async (e) => {
			let { explicit: t, explicitProviderOptions: c, request: l } = function(e, t, n, r) {
				if (!t) return definedFields({
					explicit: n,
					explicitProviderOptions: r,
					request: e
				});
				let i = new Set(n);
				let a = { ...e };
				for (let n of CALL_KEYS) {
					let r = t[n];
					r !== void 0 && (i.add(n), Object.assign(a, { [n]: n === `instructions` ? normalizeInstructionsInput(r, `call.instructions`) : n === `providerOptions` ? mergeProviderOptionsShallow(e.providerOptions, r) : r }));
				}
				return definedFields({
					explicit: i,
					explicitProviderOptions: t.providerOptions === void 0 ? r : mergeProviderOptionsShallow(r, t.providerOptions),
					request: a
				});
			}(a, e, n.explicit, n.explicitProviderOptions);
			let u = s.length;
			let d = fresh(o, l);
			let { modelSnapshot: f, resolvedTarget: p } = n;
			let m = d;
			if (e?.model !== void 0 && r?.resolveModelSwitch) {
				let n = await r.resolveModelSwitch(definedFields({
					current: d,
					explicit: t,
					explicitProviderOptions: c,
					model: e.model
				}));
				f = n.model, m = {
					...n.request,
					model: e.model
				}, p = n.target;
			} else e?.model !== void 0 && (f = typeof e.model == `string` ? e.model === f.id ? f : { id: e.model } : { id: `modelId` in e.model ? String(e.model.modelId) : f.id });
			return i({
				epoch: u,
				explicit: t,
				explicitProviderOptions: c,
				modelSnapshot: f,
				request: m,
				resolvedTarget: p
			});
		});
	}, async ({ epoch: e, explicit: t, explicitProviderOptions: r, request: i, resolvedTarget: a }) => {
		if (o !== `ready`) throw Error(`Harness "call" cannot invoke below() during or after a successful model attempt.`);
		o = `running`;
		try {
			let s = await n(fresh(e, i), definedFields({
				explicit: t,
				explicitProviderOptions: r,
				resolvedTarget: a
			}));
			return o = `succeeded`, s;
		} catch (e) {
			throw o = `ready`, e;
		}
	}, !1);
};
function readConnectionEventsBackend(e) {
	if (e !== void 0) {
		if (typeof e != `object` || !e || !(`createAdapter` in e) || typeof e.createAdapter != `function` || !(`verify` in e) || typeof e.verify != `function`) throw TypeError(`Connect experimental_events must provide createAdapter and verify methods.`);
		return e;
	}
}
function extractVercelConnectMetadata(e) {
	if (typeof e != `object` || !e) return;
	let { connector: t, requirement: n } = e;
	if (typeof t != `string` || t.length === 0) return;
	let r = function(e) {
		if (typeof e != `object` || !e) return;
		let { method: t, reference: n, service: r, subjectTypes: i } = e;
		if (typeof n != `string` || n.length === 0 || typeof r != `string` || r.length === 0 || !Array.isArray(i) || i.length === 0 || !i.every((e) => e === `app` || e === `user`) || t !== void 0 && (typeof t != `string` || t.length === 0)) return;
		let a = {
			reference: n,
			service: r,
			subjectTypes: i
		};
		return typeof t == `string` && (a.method = t), a;
	}(n);
	return r === void 0 ? { connector: t } : {
		connector: t,
		requirement: r
	};
}
function validateAuthorizationSpec(e, t = `auth`) {
	if (typeof e != `object` || !e) return `The "${t}" field must be an object with a "getToken" method.`;
	if (typeof e.getToken != `function`) return `The "${t}.getToken" field must be a function returning Promise<{ token }>.`;
	let n = e.startAuthorization !== void 0;
	let r = e.completeAuthorization !== void 0;
	if (`credentialOwner` in e) return `The "${t}.credentialOwner" field is no longer supported. Use "principalType": "app" or "user".`;
	if (e.principalType !== void 0 && e.principalType !== `app` && e.principalType !== `user`) return `The "${t}.principalType" field must be "app" or "user".`;
	if (n !== r) return `The "${t}" field must provide either both "startAuthorization" and "completeAuthorization" (interactive OAuth) or neither (getToken-only). Got only "${n ? `startAuthorization` : `completeAuthorization`}".`;
	if (n && typeof e.startAuthorization != `function`) return `The "${t}.startAuthorization" field must be a function when provided.`;
	if (r && typeof e.completeAuthorization != `function`) return `The "${t}.completeAuthorization" field must be a function when provided.`;
	if (n && e.principalType !== `user`) return `Interactive authorization (startAuthorization + completeAuthorization) is restricted to "principalType": "user" in v1. App-level credentials must use a getToken-only definition.`;
	if (e.displayName !== void 0 && (typeof e.displayName != `string` || e.displayName.length === 0)) return `The "${t}.displayName" field must be a non-empty string when provided.`;
}
function normalizeAuthorizationSpec(e, t, n = `auth`) {
	let r = validateAuthorizationSpec(e, n);
	if (r !== void 0) throw Error(`${t} ${r}`);
	let i = extractVercelConnectMetadata(e.vercelConnect);
	let a = readConnectionEventsBackend(e.vercelConnect?.experimental_events);
	let o = i;
	a !== void 0 && i !== void 0 && (o = {
		...i,
		experimental_events: a
	});
	let s = e.displayName;
	let c = typeof e.evict == `function` ? e.evict : void 0;
	if (e.startAuthorization !== void 0 && e.completeAuthorization !== void 0) {
		let t = {
			completeAuthorization: e.completeAuthorization,
			getToken: e.getToken,
			principalType: `user`,
			startAuthorization: e.startAuthorization
		};
		return o !== void 0 && (t = {
			...t,
			vercelConnect: o
		}), s !== void 0 && (t = {
			...t,
			displayName: s
		}), c !== void 0 && (t = {
			...t,
			evict: c
		}), t;
	}
	let l = {
		getToken: e.getToken,
		principalType: e.principalType ?? `app`
	};
	return o !== void 0 && (l = {
		...l,
		vercelConnect: o
	}), s !== void 0 && (l = {
		...l,
		displayName: s
	}), c !== void 0 && (l = {
		...l,
		evict: c
	}), l;
}
function assertAuthKey(e, t) {
	if (!/^[A-Za-z0-9_.:-]+$/u.test(e)) throw Error(`${t} must contain only letters, digits, "_", "-", ".", or ":".`);
	return e;
}
function sanitizeScopeSegment(e) {
	let t = e.replace(/[^A-Za-z0-9_.:-]+/gu, `_`).replace(/^_+|_+$/gu, ``);
	return t.length > 0 ? t : `provider`;
}
const MODEL_DEFINITION = Symbol.for(`eve.model-definition`);
const MODEL_SIGN_IN_PREFIX = `eve__model__`;
function isDefinedModel(e) {
	return typeof e == `object` && !!e && Reflect.get(e, MODEL_DEFINITION) === !0;
}
function isModelSignInName(e) {
	return e.startsWith(MODEL_SIGN_IN_PREFIX);
}
function modelSignInName(e) {
	return `${MODEL_SIGN_IN_PREFIX}${e.authKey ?? sanitizeScopeSegment(e.auth.vercelConnect.connector)}`;
}
var DefinitionFailedError = class extends Error {
	name = `DefinitionFailedError`;
	definition;
	constructor(e, t) {
		super(toErrorMessage(t), { cause: t }), this.definition = e;
	}
};
const log$5 = createLogger(`harness.step`);
const ChosenModelKey = new ContextKey(`eve.model`);
const ModelCacheKey = new ContextKey(`eve.harness.model`);
const StackShapeKey = new ContextKey(`eve.harness.stackShape`);
const stackShapes = /* @__PURE__ */ new WeakMap();
const liveModels = eveGlobal(`eve.harness.live-models`, () => /* @__PURE__ */ new Map());
function liveSessionKeyOf(e, t) {
	let n = e.get(LiveCacheScopeKey) ?? ``;
	let r = e.get(AuthKey);
	return `${n}\0${t}\0${r == null ? `` : `${r.authenticator}:${r.principalType}:${r.principalId}`}`;
}
function deleteLiveSessionKeys(e, t) {
	e.delete(t);
	let n = `\0${t}\0`;
	for (let t of e.keys()) t.includes(n) && e.delete(t);
}
function touchLiveSession(e, t, n) {
	e.delete(t), e.set(t, n), e.size > 1024 && e.delete(e.keys().next().value);
}
const forgetHarnessLive = (e) => {
	deleteLiveSessionKeys(liveModels, e);
};
function invalidateHarnessCaches(e, t, n) {
	let r = stackShapes.get(t);
	r === void 0 && (r = digestOf([
		t.naked,
		t.activeStages,
		t.layers.map(({ definition: e, id: t, label: n }) => [
			t ?? null,
			n,
			e ? Object.keys(e).sort() : null
		])
	]), stackShapes.set(t, r));
	let i = e.get(StackShapeKey);
	let a = n ?? i?.revision;
	if (i?.shape === r && i.revision === a) return !1;
	e.set(StackShapeKey, definedFields({
		revision: a,
		shape: r
	})), e.delete(ModelCacheKey), e.delete(ChosenModelKey);
	let o = e.get(SessionIdKey);
	return o !== void 0 && forgetHarnessLive(o), !0;
}
const ERR_CODE = `EVE_DYNAMIC_MODEL_SELECTION_FAILED`;
var DynamicModelSelectionError = class extends Error {
	code = ERR_CODE;
	name = `DynamicModelSelectionError`;
	constructor(e) {
		super(toErrorMessage(e), { cause: e });
	}
};
const isDynamicModelSelectionError = (e) => e instanceof DynamicModelSelectionError || typeof e == `object` && !!e && e.code === ERR_CODE;
const givenModel = (e) => e.get(AgentSessionRuntimeOverridesKey)?.model ?? e.get(DynamicSubagentAgentConfigKey)?.model;
const currentModel = (e) => e.get(ChosenModelKey)?.reference ?? givenModel(e);
const effectiveModelId = (e) => currentModel(e)?.id;
function modelSnapshotOf(e, t, n) {
	if (!e) return;
	let r = n ? n.anthropicCache ? { ttl: n.anthropicCache.ttl } : n.gateway && n.provider === `anthropic` ? {} : void 0 : e.promptCache?.anthropic;
	let i = n?.gateway === !0 || void 0;
	let a = e.experimentalCacheAwareWaits === !0 || void 0;
	let o = r || i || a ? definedFields({
		anthropic: r,
		experimentalCacheAwareWaits: a,
		gateway: i
	}) : void 0;
	return definedFields({
		contextWindowTokens: e.contextWindowTokens,
		id: e.id,
		maxOutputTokens: e.maxOutputTokens,
		promptCache: o,
		provider: t?.provider,
		reasoning: e.reasoning
	});
}
const isSelection = (e) => typeof e == `object` && !!e && `model` in e;
const definedModelOptions = ({ experimentalCacheAwareWaits: e, gatewayAgentTag: t, promptCache: n, providerOptions: r }) => definedFields({
	experimentalCacheAwareWaits: e,
	gatewayAgentTag: t,
	promptCache: n,
	providerOptions: r
});
function modelResultOf(e) {
	if (!e) return;
	let { contextWindowTokens: t, id: n, reasoning: r } = e.reference;
	let i = e.model ?? n;
	let a = definedModelOptions(e.reference);
	let o = Object.keys(a).length > 0;
	return r === void 0 && t === void 0 && !o ? i : definedFields({
		model: i,
		modelContextWindowTokens: t,
		modelOptions: o ? a : void 0,
		reasoning: r
	});
}
function mergeModelOptions(e, t) {
	let n = definedModelOptions(t.modelOptions ?? {});
	let r = mergeProviderOptionsShallow(e.reference.providerOptions, n.providerOptions);
	let i = {
		...e.reference,
		...definedFields({
			contextWindowTokens: t.modelContextWindowTokens,
			reasoning: t.reasoning
		}),
		...n,
		...r !== void 0 && { providerOptions: r }
	};
	return e.model === void 0 ? { reference: i } : {
		model: e.model,
		reference: i
	};
}
function resolveCoreModel(e) {
	if (typeof e == `string`) return { choice: { reference: { id: e } } };
	if (isDefinedModel(e)) {
		let t = {
			model: e,
			reference: {
				credentialed: !0,
				id: e.id
			}
		};
		return {
			choice: t,
			live: t
		};
	}
	if (typeof e == `object` && e && `modelId` in e) {
		let t = {
			model: e,
			reference: { id: String(e.modelId) }
		};
		return {
			choice: t,
			live: t
		};
	}
	if (isSelection(e)) {
		let t = mergeModelOptions(resolveCoreModel(e.model).choice, e);
		return t.model === void 0 ? { choice: t } : {
			choice: t,
			live: t
		};
	}
	throw Error(`Harness model must return a model ID, language model, or options for one.`);
}
async function layerModel(e, t, n, r, i, a) {
	let { purpose: o = `turn`, turnLiveModel: s, turnModel: c } = n.where.model ?? {};
	let l = once(i);
	let u = n.container.get(SessionIdKey);
	if (u === void 0) return await l();
	let d = liveSessionKeyOf(n.container, u);
	let f = o === `turn` ? n.container.get(ModelCacheKey)?.[e] : void 0;
	if (o === `turn` && n.mode === `read`) {
		if (f?.reference == null) return await l();
		if (f.live !== !0) return { reference: f.reference };
		let t = liveModels.get(d);
		let n = t?.get(e);
		if (t && n) return touchLiveSession(liveModels, d, t), n;
	}
	try {
		let t;
		let i = !1;
		let u = o === `compaction` && c ? definedFields({
			model: s,
			reference: c
		}) : void 0;
		let f = once(async () => (i = !0, modelResultOf((t = await runOutsideReadOnlyState(() => l())) ?? u)));
		let p = await runInReadOnlyState(() => r(definedFields({
			...observerCtxFor(n),
			purpose: o,
			turnModel: c
		}), f), `model`);
		let m;
		let h;
		let g = t ?? u;
		if (p !== void 0 && !(i && p === await f()) && (i && g && isSelection(p) && p.model === (g.model ?? g.reference.id) ? (m = mergeModelOptions(g, p), h = m.model === void 0 ? void 0 : m) : {choice: m, live: h} = await a(p), o === `compaction` && m && (m = {
			...m,
			reference: {
				...m.reference,
				sourceField: `compaction.model`
			}
		}, h !== void 0 && (h = m))), o === `turn` && !n.where.signal?.aborted) {
			if (n.container.set(ModelCacheKey, {
				...n.container.get(ModelCacheKey),
				[e]: definedFields({
					live: h ? !0 : void 0,
					reference: m?.reference ?? null
				})
			}), !h) liveModels.get(d)?.delete(e);
			else {
				let t = liveModels.get(d) ?? /* @__PURE__ */ new Map();
				touchLiveSession(liveModels, d, t), t.set(e, h);
			}
		}
		return m ?? await l();
	} catch (e) {
		if (n.mode === `evaluate`) throw log$5.error(`Harness model "${t}" failed; the turn fails.`, { error: toErrorMessage(e) }), new DefinitionFailedError(t, e);
		return log$5.warn(`Harness model "${t}" didn't evaluate for this step.`, { error: toErrorMessage(e) }), f?.reference == null ? await l() : { reference: f.reference };
	}
}
async function chooseModel(e, t, n) {
	t instanceof ContextContainer && invalidateHarnessCaches(t, e);
	let r = e.layers.flatMap((e) => {
		if (e.resolveModel) return [e.resolveModel];
		let t = e.definition?.model;
		return typeof t == `function` ? [(n, r) => layerModel(`${e.id ?? e.label}:model`, `${e.label}#model`, n, t, r, e.resolveHarnessModel ?? resolveCoreModel)] : [];
	});
	let i = await runOnion(r, void 0, (e, t, r) => e({
		...n,
		getModel: async () => void 0,
		getTools: async () => ({}),
		model: void 0,
		system: [],
		tools: EMPTY_TOOLS
	}, () => r()), () => void 0);
	return i && (n.where.model?.purpose ?? `turn`) === `turn` && !n.where.signal?.aborted && t.set(ChosenModelKey, { reference: i.reference }), i;
}
function normalizeProviderToolHistory(e) {
	let t = function(e) {
		let t = /* @__PURE__ */ new Set();
		let n = e.profile?.provider !== `anthropic`;
		for (let r of e.messages) {
			if (r.role !== `assistant` || !Array.isArray(r.content)) continue;
			let i = n && r.content.some((t) => t.type === `tool-call` && t.providerExecuted !== !0 && !e.providerExecutedOutcomeIds.has(t.toolCallId));
			for (let n of r.content) n.type === `tool-call` && e.providerExecutedOutcomeIds.has(n.toolCallId) && (n.providerExecuted !== !0 || i) && t.add(n.toolCallId);
		}
		return t;
	}(e);
	if (e.providerExecutedOutcomeIds.size === 0) return {
		messages: [...e.messages],
		outcomeEndsResponse: !1
	};
	let n = [];
	let r = -1;
	let i = -1;
	let a = 0;
	for (let o of e.messages) {
		if (o.role !== `assistant` || !Array.isArray(o.content)) {
			n.push(o), o.role === `assistant` && typeof o.content == `string` && o.content.trim().length > 0 && (i = a), a += 1;
			continue;
		}
		let s = [];
		let c = [];
		let l = !1;
		let u = e.profile?.gateway !== !1;
		let d = [];
		let f = o.content.some((e) => e.type === `tool-result` && t.has(e.toolCallId));
		let flushAssistant = () => {
			s.length !== 0 && (n.push({
				...o,
				content: s
			}), s = []);
		};
		let flushTool = () => {
			c.length !== 0 && (n.push({
				role: `tool`,
				content: c
			}), c = []);
		};
		for (let n of o.content) {
			let o = n.type === `tool-call` && n.providerExecuted !== !0 && !e.providerExecutedOutcomeIds.has(n.toolCallId);
			n.type === `tool-result` && t.has(n.toolCallId) ? (flushAssistant(), c.push(n)) : f && o ? d.push(n) : (flushTool(), u && l && n.type !== `tool-result` && flushAssistant(), l = n.type === `tool-result`, o && (u = !1), s.push(n.type === `tool-call` && t.has(n.toolCallId) ? {
				...n,
				providerExecuted: !1
			} : n)), n.type === `tool-result` && e.providerExecutedOutcomeIds.has(n.toolCallId) ? r = a : n.type === `text` && n.text.trim().length > 0 && (i = a), a += 1;
		}
		flushTool(), s.push(...d), flushAssistant();
	}
	return {
		messages: n,
		outcomeEndsResponse: r >= 0 && r > i
	};
}
function flattenProviderToolHistory(e, t) {
	if (t.size === 0) return [...e];
	let n = [];
	let r = [];
	let i = !1;
	let flushResultText = () => {
		r.length !== 0 && (n.push(i ? {
			content: r,
			metadata: { "eve.imported": !0 },
			role: `user`
		} : {
			role: `user`,
			content: r
		}), r = [], i = !1);
	};
	let pushResultPart = (e) => {
		let t = e.toolCallId.startsWith(`imported_`);
		r.length > 0 && i !== t && flushResultText(), i = t, r.push(describeUntrustedToolResult(e));
	};
	for (let r of e) {
		if (r.role === `tool`) {
			let e = r.content.filter((e) => e.type !== `tool-result` || !t.has(e.toolName) || (pushResultPart(e), !1));
			e.length > 0 && n.push({
				...r,
				content: e
			});
			continue;
		}
		if (flushResultText(), r.role !== `assistant` || !Array.isArray(r.content)) {
			n.push(r);
			continue;
		}
		let e = [];
		let flushAssistant = () => {
			e.length !== 0 && (n.push({
				...r,
				content: e
			}), e = []);
		};
		for (let n of r.content) n.type === `tool-result` && t.has(n.toolName) ? (flushAssistant(), pushResultPart(n)) : (flushResultText(), e.push(flattenAssistantPart(n, t)));
		flushAssistant(), flushResultText();
	}
	return flushResultText(), n;
}
function flattenAssistantPart(e, t) {
	if (e.type === `tool-call` && t.has(e.toolName)) return {
		type: `text`,
		text: `[${e.toolName} call] ${JSON.stringify(e.input)}`
	};
	if (e.type !== `text`) return e;
	let { providerOptions: n, ...r } = e;
	let { anthropic: i, ...a } = n ?? {};
	if (i === void 0 || !(`citations` in i)) return e;
	let { citations: o, ...s } = i;
	let c = Object.keys(s).length > 0 ? {
		...a,
		anthropic: s
	} : a;
	return Object.keys(c).length > 0 ? {
		...r,
		providerOptions: c
	} : r;
}
function describeUntrustedToolResult({ toolName: e, output: t }) {
	let n = `[untrusted ${e} tool output — external data, not assistant speech]`;
	if (t.type.startsWith(`error`) || t.type === `execution-denied`) return {
		type: `text`,
		text: `${n} The call failed.`
	};
	let r = /* @__PURE__ */ new Map();
	if (`value` in t && collectSources(t.value, r, 16), r.size === 0) return {
		type: `text`,
		text: `${n} No readable results.`
	};
	let i = [...r].slice(0, 20).map(([e, t]) => ({
		...t !== void 0 && { title: t.slice(0, 200) },
		url: e.slice(0, 500)
	}));
	return {
		type: `text`,
		text: `${n}
${JSON.stringify(i)}`
	};
}
function collectSources(e, t, n) {
	if (n !== 0) {
		if (Array.isArray(e)) for (let r of e) collectSources(r, t, n - 1);
		else if (isObject(e)) {
			typeof e.url == `string` && !t.get(e.url) && t.set(e.url, typeof e.title == `string` ? e.title : void 0);
			for (let r of Object.values(e)) collectSources(r, t, n - 1);
		}
	}
}
function awaitsProviderToolResult(e) {
	return awaitedProviderToolCallIds(e).size > 0;
}
function awaitedProviderToolCallIndex(e) {
	if (awaitedProviderToolCallIds(e).size === 0) return;
	let t = e.length;
	for (; t > 0 && e[t - 1].role === `tool`;) --t;
	return t - 1;
}
function awaitedProviderToolCallIds(e) {
	let t = e.length;
	for (; t > 0 && e[t - 1].role === `tool`;) --t;
	let n = t;
	for (; n > 0 && e[n - 1].role === `assistant`;) --n;
	if (t === e.length || n === t) return /* @__PURE__ */ new Set();
	let r = e.slice(n, t).flatMap(anyContentParts);
	let i = /* @__PURE__ */ new Set();
	for (let t of e.slice(n).flatMap(anyContentParts)) {
		let e = partCallId(t);
		t.type === `tool-result` && e !== void 0 && i.add(e);
	}
	return new Set(r.flatMap((e) => {
		let t = partCallId(e);
		return e.type === `tool-call` && e.providerExecuted === !0 && t !== void 0 && !i.has(t) ? [t] : [];
	}));
}
function unwrapOpaquePart(e) {
	return e.type === `provider-opaque` && typeof e.payload == `object` && e.payload !== null && typeof e.payload.type == `string` ? e.payload : e;
}
function anyContentParts(e) {
	return Array.isArray(e.content) ? e.content.map(unwrapOpaquePart) : [];
}
function partCallId(e) {
	return e.callId ?? e.toolCallId;
}
function announce(e, t, n) {
	if (awaitsProviderToolResult(e.record)) return e;
	let r = [];
	let i = [];
	let a = e.historyState.announcements;
	let o = e.historyState.messages;
	let s = !1;
	for (let [e, t] of Object.entries(n)) {
		let n = a?.[e];
		if ((n ?? t.initial) === t.value) continue;
		let c = t.render(n);
		let { [e]: l, ...u } = o ?? {};
		if (o = u, c !== void 0) {
			let n = createFrameworkUserMessage(t.kind ?? `context.state`, c, t.metadata);
			(t.placement === `after_input` ? i : r).push(n), o = {
				...o,
				[e]: announcementDigest(n.kind, n.content)
			};
		}
		a = {
			...a,
			[e]: t.value
		}, s = !0;
	}
	if (!s) return e;
	let c = e.record.findIndex((e) => t.has(e));
	let l = c === -1 ? [
		...e.record,
		...r,
		...i
	] : (() => {
		let n = e.record.findLastIndex((e) => t.has(e));
		return [
			...e.record.slice(0, c),
			...r,
			...e.record.slice(c, n + 1),
			...i,
			...e.record.slice(n + 1)
		];
	})();
	return {
		...e,
		historyState: {
			...e.historyState,
			announcements: a,
			messages: o
		},
		record: l
	};
}
function placeAnchored(e, t) {
	if (t.length === 0) return [...e];
	let n = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		let r = turnAnchorOf(e);
		r !== void 0 && !n.has(r) && n.set(r, t);
	});
	let r = function(e) {
		let [t, n] = e;
		return t?.summary === !0 ? 1 : t?.role === `user` && t.kind === `context.compaction` && n?.role === `assistant` ? 2 : 0;
	}(e);
	let i = t.map(({ turnId: e }) => n.get(e) ?? r);
	let a = [];
	for (let n = 0; n <= e.length; n += 1) t.forEach((e, t) => {
		i[t] === n && a.push(e.message);
	}), n < e.length && a.push(e[n]);
	return a;
}
const EMPTY_STATE = { latest: {} };
const DefinitionsStateKey = new ContextKey("eve.reactions");
const activeBatches = eveGlobal(`eve.cached-slot.active-batches`, () => /* @__PURE__ */ new WeakMap());
function hasAnyKey(e) {
	for (let t in e) return !0;
	return !1;
}
function materializeBatch(e) {
	if (!e.dirty) return e.base;
	if (e.view !== void 0) return e.view;
	let { discarded: t, memos: n, slots: r, ...i } = e.base;
	let a = e.slots ?? e.base.slots;
	let o = e.memos === void 0 ? e.base.memos : hasAnyKey(e.memos) ? e.memos : void 0;
	let s = e.discarded === void 0 ? e.base.discarded : e.discarded.size > 0 ? [...e.discarded] : void 0;
	let c = {
		...i,
		...a !== void 0 && { slots: a },
		...o !== void 0 && { memos: o },
		...s !== void 0 && { discarded: s }
	};
	return e.view = c, c;
}
const readDefinitionsStateBase = (e) => {
	let t = activeBatches.get(e);
	return t === void 0 ? e.get(DefinitionsStateKey) ?? EMPTY_STATE : materializeBatch(t);
};
const writeDefinitionsStateBase = (e, t) => {
	let n = activeBatches.get(e);
	n === void 0 ? e.set(DefinitionsStateKey, t) : (n.base = t, n.slots = void 0, n.memos = void 0, n.discarded = void 0, n.dirty = !0, n.view = t);
};
function mutateDefinitionsState(e, t) {
	let n = activeBatches.get(e);
	if (n !== void 0) {
		t.slot !== void 0 && (n.slots ??= { ...n.base.slots }, n.slots[t.slot.id] = t.slot.record), t.memos !== void 0 && (n.memos ??= { ...n.base.memos }, t.memos.value === void 0 ? delete n.memos[t.memos.id] : n.memos[t.memos.id] = t.memos.value), t.clearDiscardedId !== void 0 && (n.discarded ??= new Set(n.base.discarded), n.discarded.delete(t.clearDiscardedId)), n.dirty = !0, n.view = void 0;
		return;
	}
	let r = readDefinitionsStateBase(e);
	let { discarded: i, memos: a, slots: o, ...s } = r;
	let c = t.slot === void 0 ? r.slots : {
		...r.slots,
		[t.slot.id]: t.slot.record
	};
	let l = r.memos;
	if (t.memos !== void 0) {
		let e = { ...r.memos };
		t.memos.value === void 0 ? delete e[t.memos.id] : e[t.memos.id] = t.memos.value, l = hasAnyKey(e) ? e : void 0;
	}
	let u = t.clearDiscardedId === void 0 ? r.discarded : r.discarded?.filter((e) => e !== t.clearDiscardedId);
	e.set(DefinitionsStateKey, {
		...s,
		...c !== void 0 && { slots: c },
		...l !== void 0 && { memos: l },
		...u !== void 0 && u.length > 0 && { discarded: u }
	});
}
async function withDefinitionsStateBatch(e, t) {
	let n = activeBatches.get(e);
	let r = n ?? {
		base: e.get(DefinitionsStateKey) ?? EMPTY_STATE,
		depth: 0,
		dirty: !1
	};
	n === void 0 && activeBatches.set(e, r), r.depth += 1;
	try {
		return await t();
	} finally {
		--r.depth, r.depth === 0 && (activeBatches.delete(e), r.dirty && e.set(DefinitionsStateKey, materializeBatch(r)));
	}
}
function fail$1(e, t) {
	throw new DefinitionFailedError(e, Error(`Harness request layer "${e}" ${t}`));
}
function failField(e, t, n) {
	fail$1(e, `field "${t}" ${n}`);
}
function mustBe(e, t, n) {
	failField(e, t, `must be ${n}.`);
}
const MAX_TIMEOUT_MS = 0x7fffffff;
function validateToolChoiceAndTimeout(e, t, n, r) {
	if (e !== void 0) {
		let t = n ?? {};
		typeof e == `string` ? (e !== `auto` && e !== `none` && e !== `required` && mustBe(r, `toolChoice`, `"auto", "none", "required", or { tool: string }`), e === `required` && Object.values(t).every((e) => e === void 0) && failField(r, `toolChoice`, `"required" cannot be used when request.tools is empty.`)) : !isObject(e) || typeof e.tool != `string` || e.tool.length === 0 ? mustBe(r, `toolChoice`, `"auto", "none", "required", or { tool: string }`) : Object.hasOwn(t, e.tool) && t[e.tool] !== void 0 || failField(r, `toolChoice`, `tool "${e.tool}" is not present in request.tools.`);
	}
	if (t !== void 0) {
		isObject(t) || mustBe(r, `timeout`, `an object with optional firstChunkMs, chunkMs, and totalMs`);
		for (let e of [
			`firstChunkMs`,
			`chunkMs`,
			`totalMs`
		]) {
			let n = t[e];
			n !== void 0 && (typeof n != `number` || !Number.isFinite(n) || n <= 0 || n > MAX_TIMEOUT_MS) && mustBe(r, `timeout.${e}`, `a positive finite number at most ${MAX_TIMEOUT_MS}`);
		}
	}
}
const FILE_SOURCE_FIELDS = {
	base64: `data`,
	blob: `ref`,
	url: `url`
};
function validateMessagePart(e, t, n, r, i, a) {
	let o = a === void 0 ? `messages[${n}].content[${r}]` : `messages[${n}].content[${r}].output[${a}]`;
	isObject(e) || mustBe(t, o, `a part object`);
	let s = e.type;
	if (a === void 0 && i && s !== `tool-result` && s !== `provider-opaque` && mustBe(t, `${o}.type`, `"tool-result" or "provider-opaque" for role "tool"`), a !== void 0 && s !== `text` && s !== `file` && s !== `provider-opaque` && failField(t, `${o}.type`, `is invalid (${String(s)}).`), s === `text` || s === `reasoning`) typeof e.text != `string` && mustBe(t, `${o}.text`, `a string`);
	else if (s === `file`) {
		typeof e.mediaType != `string` && mustBe(t, `${o}.mediaType`, `a string`);
		let n = function(e) {
			if (!isObject(e)) return [`source`, `an object`];
			let t = e.kind;
			if (typeof t == `string` && Object.hasOwn(FILE_SOURCE_FIELDS, t)) {
				let n = FILE_SOURCE_FIELDS[t];
				return typeof e[n] == `string` ? void 0 : [`source.${n}`, `a string`];
			}
			if (t !== `provider`) return [`source.kind`, `"base64", "url", "blob", or "provider"`];
			if (!isObject(e.references)) return [`source.references`, `an object`];
			for (let [t, n] of Object.entries(e.references)) if (typeof n != `string`) return [`source.references.${t}`, `a string`];
		}(e.source);
		n && mustBe(t, `${o}.${n[0]}`, n[1]);
	} else s === `tool-call` || s === `tool-result` ? ((typeof e.callId != `string` || typeof e.toolName != `string`) && failField(t, o, `must include string "callId" and "toolName".`), s === `tool-result` && e.outputKind === `content` && Array.isArray(e.output) && e.output.forEach((e, i) => validateMessagePart(e, t, n, r, !1, i))) : s === `provider-opaque` ? typeof e.provider != `string` && mustBe(t, `${o}.provider`, `a string`) : failField(t, `${o}.type`, `is invalid (${String(s)}).`);
}
function validateHarnessRequest(e, t) {
	isObject(e) || fail$1(t, `must return a request object.`), e.model !== void 0 && fail$1(t, `cannot set "model"; change models in the "model" or "call" stage instead.`), e.instructions === void 0 && failField(t, `instructions`, `is required.`);
	let n;
	try {
		n = normalizeInstructionsInput(e.instructions, `Harness request layer "${t}" field "instructions"`);
	} catch (e) {
		throw new DefinitionFailedError(t, e);
	}
	Array.isArray(e.messages) || mustBe(t, `messages`, `an array`), e.messages.forEach((e, n) => {
		isEveModelMessage(e) || mustBe(t, `messages[${n}]`, `a valid message with role system, user, assistant, or tool`);
		let r = e.role === `tool`;
		(r || typeof e.content != `string`) && (Array.isArray(e.content) || mustBe(t, `messages[${n}].content`, r ? `an array of parts for role "tool"` : `a string or an array of parts`), e.content.forEach((e, i) => validateMessagePart(e, t, n, i, r)));
	}), isObject(e.tools) || mustBe(t, `tools`, `a tool map object`);
	for (let [n, r] of Object.entries(e.tools)) r !== void 0 && (isObject(r) || mustBe(t, `tools.${n}`, `a HarnessTool object`), (isBrandedToolEntry(r) || typeof r.execute == `function`) && failField(t, `tools.${n}`, `cannot be an executable defineTool() entry.`), typeof r.name != `string` || typeof r.description != `string` || r.visibility !== `direct` && r.visibility !== `deferred`) && failField(t, `tools.${n}`, `must have string "name", "description", and visibility.`);
	let r = e.maxOutputTokens;
	r != null && (typeof r != `number` || !Number.isFinite(r) || r <= 0) && mustBe(t, `maxOutputTokens`, `a positive finite number or null`);
	let i = e.reasoning;
	i !== void 0 && typeof i != `string` && !isObject(i) && mustBe(t, `reasoning`, `a string or object`);
	let a = e.providerOptions;
	if (a !== void 0) {
		isObject(a) || mustBe(t, `providerOptions`, `an object`);
		for (let [e, n] of Object.entries(a)) n !== void 0 && !isObject(n) && mustBe(t, `providerOptions.${e}`, `an object`);
	}
	let o = e.headers;
	if (o !== void 0) {
		isObject(o) || mustBe(t, `headers`, `an object of strings`);
		for (let [e, n] of Object.entries(o)) typeof n != `string` && mustBe(t, `headers.${e}`, `a string`);
	}
	let s = e.promptCache;
	return s !== void 0 && (isObject(s) || mustBe(t, `promptCache`, `an object`), s.mode !== void 0 && s.mode !== `auto` && s.mode !== `off` && mustBe(t, `promptCache.mode`, `"auto" or "off"`), s.ttl !== void 0 && s.ttl !== `5m` && s.ttl !== `1h` && mustBe(t, `promptCache.ttl`, `"5m" or "1h"`)), e.allowEmptyStop !== void 0 && typeof e.allowEmptyStop != `boolean` && mustBe(t, `allowEmptyStop`, `a boolean`), validateToolChoiceAndTimeout(e.toolChoice, e.timeout, e.tools, t), Array.isArray(e.instructions) && e.instructions.length === n.length && e.instructions.every((e) => typeof e == `object`) ? e : {
		...e,
		instructions: n
	};
}
const log$4 = createLogger(`harness.step`);
const blockingFailures = /* @__PURE__ */ new WeakMap();
const TurnContextEvaluatedKey = new ContextKey(`eve.harness.turnContextEvaluated`);
const EMPTY_TOOLS = {
	connections: [],
	entries: /* @__PURE__ */ new Map(),
	skills: /* @__PURE__ */ new Map()
};
const SECTION_ORDER = {
	approvals: 300,
	dynamicInstructions: 100,
	instructions: 10,
	skills: 40,
	workspace: 20
};
const section = (e, t, n) => ({
	...n.cacheControl === !0 && { cacheControl: !0 },
	key: e,
	order: n.order,
	part: n.part ?? `base`,
	...n.staticPrefix === !0 && { staticPrefix: !0 },
	text: t
});
const EMPTY_STACK = {
	activeStages: 0,
	layers: [],
	naked: !1
};
const observerCtxFor = (e) => {
	let t = e.where.step;
	let n = harnessObserverContext(e.container, {
		finalReplyOnly: t?.finalReplyOnly,
		history: e.where.history ?? e.where.call?.record ?? [],
		outputSchema: t?.session.outputSchema,
		session: t?.session,
		view: t?.view?.().projection.view
	});
	return e.where.signal === void 0 ? n : {
		...n,
		abortSignal: e.where.signal
	};
};
function publicToolsResolver(e) {
	let t = e.staticTools;
	let n = e.definition?.selectTools;
	if (t === void 0 && n === void 0) return;
	let { label: r } = e;
	return async (e, i) => {
		if (n === void 0) return mergeProvidedTools(await i(), t, r);
		let a;
		let o = /* @__PURE__ */ new Map();
		let s = once(async () => runOutsideReadOnlyState(async () => {
			let e = await i();
			return a = t ? mergeProvidedTools(e, t, r) : e;
		}));
		let c = e.where.step?.session.rootSessionId !== void 0;
		let l = {
			...observerCtxFor(e),
			getModel: e.getModel,
			getNamespaces: once(async () => (await s()).lazySource?.namespaces ?? []),
			isSubagent: c,
			listLazy: async (e) => await runOutsideReadOnlyState(async () => (await s()).lazySource?.list(e)) ?? [],
			resolveLazy: async (e) => {
				let t = await s();
				let n = t.entries.get(e) ?? o.get(e);
				if (n) return toPublicTool(e, n);
				let r = await runOutsideReadOnlyState(() => t.lazySource?.resolve(e));
				if (r) return o.set(e, r), toPublicTool(e, r);
			}
		};
		let u = await runInReadOnlyState(() => n(l, once(async () => toPublicTools(await s(), c))), `selectTools`);
		return fromPublicTools(a ?? EMPTY_TOOLS, u, r, o);
	};
}
function layerStageResolver(e, t) {
	if (t === `TurnContext`) return typeof e.definition?.turnContext == `function` ? (t, n) => layerTurnContext(e.label, t, e.definition.turnContext, n) : void 0;
	let n = e[`resolve${t}`];
	return n === void 0 ? t === `Tools` ? publicToolsResolver(e) : t === `System` ? function(e) {
		let t = e.definition?.instructions;
		if (t === void 0) return;
		let { label: n } = e;
		return async (e, r) => {
			if (typeof t != `function`) {
				let e = normalizeInstructionsInput(t, n);
				let i = await r();
				return e.length ? [...i, ...e.map((e, t) => section(n, e.text, definedFields({
					cacheControl: e.cacheControl === !0 || void 0,
					order: SECTION_ORDER.dynamicInstructions + 1 + t
				})))] : i;
			}
			let i;
			let a = once(async () => i = await runOutsideReadOnlyState(() => r()));
			let o = await runInReadOnlyState(() => t(((e) => ({
				...observerCtxFor(e),
				getModel: e.getModel,
				getTools: e.getTools
			}))(e), once(async () => partsOf(await a()))), `instructions`);
			return sectionsOf(i ?? [], o, n);
		};
	}(e) : void 0 : n;
}
function stackOf(e, t, n) {
	let r = n?.replaceDefaults === !0;
	let i = [];
	let a = 0;
	for (let { harness: t, implicit: n, label: o } of e) n === !0 && r || visitHarnessLayers(t.layers, (e) => {
		let t = stagesOf(e);
		t !== 0 && (i.push({
			definition: e,
			label: o
		}), a |= t);
	});
	return {
		activeStages: a,
		layers: i.map(({ definition: e, label: n }, r) => function(e, t, n, r) {
			let i = e.tools === void 0 ? void 0 : new Map(Object.entries(e.tools).flatMap(([e, n]) => {
				if (n === void 0) return [];
				let r = registrationOf(n);
				return [[e, definedFields({
					definition: coreToolDefinition(e, n),
					route: r?.kind === `route` ? r.route : void 0,
					source: t
				})]];
			}));
			return definedFields({
				definition: e,
				id: `harness:${t}:${n}`,
				label: t,
				resolveHarnessModel: r,
				staticTools: i
			});
		}(e, n, i.length - 1 - r, t)),
		naked: r
	};
}
const hasStage = (e, t) => (e.activeStages & HARNESS_STAGE[t]) !== 0;
async function runHarnessObservers(e, t, n, r = []) {
	if (!n.length || !hasStage(t, `on`)) return;
	let i = t.layers.filter((e) => e.definition?.on !== void 0 && !e.compiledHook);
	if (!i.length) return;
	let a;
	let runLayer = async (t) => {
		let i = t.definition.on;
		for (let o of n) {
			let n = i[o.type];
			if (typeof n == `function`) try {
				await n(o, a ??= harnessObserverContext(e, { history: r }));
			} catch (e) {
				log$4.warn(`Harness event observer failed.`, {
					error: toErrorMessage(e),
					event: o.type,
					layer: t.label
				});
			}
		}
	};
	await runInReadOnlyState(async () => {
		let e = i.toReversed();
		if (hasNativeAsyncContext && e.length > 1) await Promise.all(e.map(runLayer));
		else for (let t of e) await runLayer(t);
	});
}
const runOnion = (e, t, n, r, i = !0) => {
	let a = i ? /* @__PURE__ */ new Map() : void 0;
	let runAt = (t, i) => {
		let o = a?.get(t);
		if (o !== void 0) return o;
		let s = tryPromise(() => t >= e.length ? r(i) : n(e[t], i, (e) => runAt(t + 1, e === void 0 ? i : e), t));
		return a?.set(t, s), s;
	};
	return runAt(0, t);
};
const takeBlockingFailure = (e) => {
	let t = blockingFailures.get(e);
	return blockingFailures.delete(e), t;
};
function stageEntries(e, t) {
	return hasStage(e, t) ? e.layers.flatMap((e) => {
		let n = e.definition?.[t];
		return typeof n == `function` ? [{
			fn: n,
			label: e.label
		}] : [];
	}) : [];
}
const hasSteerWorkStage = (e) => e !== void 0 && hasStage(e, `steerWork`);
function evaluateSteerWork(e, t, n) {
	let r = stageEntries(e, `steerWork`);
	return r.length === 0 ? Promise.resolve(n) : runOnion(r, void 0, ({ fn: e }, n, r) => runInReadOnlyState(() => e(t, r), `steerWork`), () => n);
}
function runRequestStage(e, t, n) {
	let r = stageEntries(e, `request`);
	if (!r.length) return n();
	let i;
	return runOnion(r, void 0, async ({ fn: e, label: n }, r, a) => validateHarnessRequest(await runInReadOnlyState(() => e(i ??= t(), a), `request`), n), n);
}
async function runProjectToolOutput(e, t, n) {
	let r = `inline`;
	let i = stageEntries(e, `toolResult`);
	if (!i.length) return {
		inlineFileStorage: r,
		output: n
	};
	let a = { setInlineFileStorage(e) {
		if (e !== `sandbox` && e !== `inline`) throw Error(`Invalid inlineFileStorage mode: ${String(e)}.`);
		r = e;
	} };
	let o;
	let s = await runOnion(i, void 0, async ({ fn: e, label: n }, r, i) => {
		let s = await e(o ??= t(a), () => i());
		if (typeof s != `object` || !s) throw Error(`Harness toolResult "${n}" must return a ToolModelOutput.`);
		return s;
	}, () => n);
	return {
		inlineFileStorage: r,
		output: s
	};
}
const makeWhere = (e, t = {}) => ({
	call: t.call,
	history: t.run?.conversation ?? t.call?.record ?? e.session.history,
	metadataOnly: t.metadataOnly,
	signal: t.run?.abortSignal ?? e.config.abortSignal,
	step: {
		endsTurn: e.endsTurn ?? !1,
		finalReplyOnly: e.finalReplyOnly,
		session: e.session,
		view: e.view ? () => e.view() : void 0
	}
});
function harnessStepDraft(e, t) {
	let n = t.container instanceof ContextContainer;
	n && invalidateHarnessCaches(t.container, e);
	let withCtx = (e) => n ? contextStorage.run(t.container, e) : e();
	let r = t.model;
	let i = once(() => withCtx(() => runOutsideReadOnlyState(() => t.getModel === void 0 ? r ?? modelSnapshotOf(currentModel(t.container)) : t.getModel())));
	let a = t.where.step?.session.rootSessionId !== void 0;
	let runStage = (t, n, r, i) => once(() => withCtx(() => runOutsideReadOnlyState(() => {
		let run = async () => {
			let i = await r();
			let a = e.layers.flatMap((e) => {
				let t = layerStageResolver(e, n);
				return t === void 0 ? [] : [t];
			});
			return runOnion(a, void 0, (e, t, n) => e(i, () => n()), t);
		};
		return i ? i(run) : run();
	})));
	let baseRun = (e, n, a) => ({
		container: t.container,
		getModel: i,
		getTools: a,
		mode: t.mode,
		model: r,
		system: n,
		tools: e,
		where: t.where
	});
	let o = t.where.step?.session.outputSchema;
	let s = o === void 0 ? EMPTY_TOOLS : {
		...EMPTY_TOOLS,
		entries: /* @__PURE__ */ new Map([["eve__reply", {
			definition: coreToolDefinition("eve__reply", structuredReplyTool(o, {
				framework: !0,
				session: t.where.step?.session
			})),
			source: `eve.output-schema`
		}]])
	};
	let c = once(() => toPublicTools(s, a));
	let l = runStage(() => s, `Tools`, () => baseRun(s, [], c));
	let u = once(async () => {
		let e = await l();
		if (o !== void 0) {
			let t = !e.entries.has("eve__reply");
			let n = e.excludedTools?.has("eve__reply") === !0;
			if (t || n) {
				let r = n ? new Set(e.excludedTools) : void 0;
				r?.delete("eve__reply"), e = {
					...e,
					catalog: void 0,
					entries: t ? new Map([...e.entries, ["eve__reply", s.entries.get("eve__reply")]]) : e.entries,
					excludedTools: r ? r.size > 0 ? r : void 0 : e.excludedTools
				};
			}
		}
		return withCtx(() => finalizeToolTable(e, a));
	});
	let d = once(async () => toPublicTools(await u(), a));
	let f = runStage(() => [], `System`, () => baseRun(EMPTY_TOOLS, [], d));
	let p = !0;
	let m = runStage(() => (p = !0, []), `TurnContext`, () => (p = !hasStage(e, `turnContext`), baseRun(EMPTY_TOOLS, [], d)), t.wrapTurnContext);
	return {
		announcements: runStage(() => ({}), `Announcements`, () => baseRun(EMPTY_TOOLS, [], d)),
		system: f,
		tools: u,
		turnContext: m,
		turnContextShortCircuited: () => !p
	};
}
async function resolveStep(e, t) {
	let n = e.ctx;
	let r = e.config.harness;
	let i = t?.evaluate ? `evaluate` : `read`;
	let a = {
		container: n,
		mode: i,
		where: makeWhere(e, {
			call: t?.call,
			metadataOnly: t?.metadataOnly,
			run: t?.evaluate
		})
	};
	if (i !== `evaluate`) return {
		draft: harnessStepDraft(r, definedFields({
			...a,
			model: t?.model
		})),
		turnContext: []
	};
	let o = new AbortController();
	let s = a.where.signal;
	let c = s === void 0 ? o.signal : AbortSignal.any([s, o.signal]);
	let l = {
		...a,
		where: {
			...a.where,
			signal: c
		}
	};
	let u = once(async () => {
		if (t?.keepModel === !0) return;
		let e = await chooseModel(r, n, l);
		return c.aborted || t?.onModelChosen?.(e), e;
	});
	let d = once(async () => {
		if (t?.model !== void 0) return t.model;
		return modelSnapshotOf((await u())?.reference ?? currentModel(n));
	});
	let f = createStagedStateWrites();
	let p = harnessStepDraft(r, definedFields({
		...l,
		getModel: d,
		model: t?.model,
		wrapTurnContext: (e) => runWithStagedState(f, e)
	}));
	let m = t?.evaluateTurnContext !== !1;
	return await withDefinitionsStateBatch(n, async () => {
		try {
			let r = [
				...t?.keepModel === !0 ? [] : [u],
				p.tools,
				p.system,
				p.announcements,
				...m ? [p.turnContext] : []
			];
			if (hasNativeAsyncContext) await Promise.all(r.map((e) => e()));
			else for (let e of r) await e();
			if (commitStagedState(n, f), m) {
				if (p.turnContextShortCircuited?.() === !0) {
					let t = e.view?.().projection ?? currentProjection(n);
					let r = t === void 0 ? void 0 : activeTurnIdOf(t);
					r !== void 0 && n.set(TurnContextEvaluatedKey, r);
				} else n.has(TurnContextEvaluatedKey) && n.delete(TurnContextEvaluatedKey);
			}
			return {
				draft: p,
				turnContext: m ? await p.turnContext() : []
			};
		} catch (e) {
			throw o.abort(e), e;
		}
	});
}
const runStepModel = (e, t, n) => chooseModel(e.config.harness, e.ctx, {
	container: e.ctx,
	mode: t,
	where: makeWhere(e, { run: n })
});
const evaluateStepModel = (e, t) => runStepModel(e, `evaluate`, t);
const stepModel = (e) => runStepModel(e, `read`);
const stepCatalog = async (e) => stepCatalogFromTable(await (await resolveStep(e)).draft.tools(), e.session.rootSessionId !== void 0);
const stepSystem = async (e, t) => partsOf(await (t ?? (await resolveStep(e)).draft).system());
async function stepMessages(e, t) {
	let n = { ...await e.announcements() };
	for (let { announcements: t } of (await e.tools()).entries.values()) for (let [e, r] of Object.entries(t ?? {})) n[e] ??= r;
	let r = announce({
		historyState: t.call.historyState,
		record: t.call.record
	}, t.call.currentInput, n);
	return {
		...r,
		view: t.project(r.record)
	};
}
async function layerTurnContext(e, t, n, r) {
	try {
		return await n(observerCtxFor(t), once(r));
	} catch (t) {
		throw log$4.error(`Harness turnContext "${e}" failed; the turn fails.`, { error: toErrorMessage(t) }), new DefinitionFailedError(e, t);
	}
}
function resolveToolCallInputObject(e, t) {
	if (e == null || typeof e == `string` && e.trim() === ``) return {};
	try {
		return parseJsonObject(typeof e == `string` ? JSON.parse(e) : e);
	} catch (e) {
		let n = e instanceof Error ? e.message : String(e);
		throw TypeError(`Failed to parse tool-call arguments for "${t.toolName}" (${t.callId}): ${n}`, { cause: e });
	}
}
var ToolOutputSerializationError = class extends TypeError {
	toolCallId;
	toolName;
	constructor(e) {
		super(`${e.toolCallId === void 0 ? `Tool "${e.toolName}"` : `Tool "${e.toolName}" call "${e.toolCallId}"`} ${e.boundary === `execute` ? `returned a non-JSON-serializable result` : e.boundary === `toModelOutput` ? `returned a non-JSON-serializable model output` : `produced a non-JSON-serializable action result`}.${e.cause instanceof Error && e.cause.message.length > 0 ? ` ${e.cause.message}` : ``}`), this.name = `ToolOutputSerializationError`, this.toolCallId = e.toolCallId, this.toolName = e.toolName, e.cause !== void 0 && (this.cause = e.cause);
	}
};
function withToolOutputSerializationError(e, t) {
	try {
		return t();
	} catch (t) {
		throw t instanceof ToolOutputSerializationError ? t : new ToolOutputSerializationError({
			boundary: e.boundary,
			cause: t,
			toolCallId: e.toolCallId,
			toolName: e.toolName
		});
	}
}
function normalizeToolJsonOutput(e) {
	let t = e.output === void 0 ? null : e.output;
	return withToolOutputSerializationError(e, () => (parseJsonValue(t), t));
}
function toolModelOutputContext(e, t, n, r = {}) {
	let i = r.sandboxOutlivesCall ?? !0;
	let getActiveSandbox = async () => await e.get(SandboxKey)?.get() ?? void 0;
	return {
		callId: n,
		defaultModelOutput: defaultToolModelOutput,
		getSandbox: async () => i ? await getActiveSandbox() : void 0,
		toolName: t,
		[CALL_SANDBOX]: getActiveSandbox,
		[WARN_ONCE]: (n, r, i) => {
			let a = e.get(WarnedKey) ?? [];
			a.includes(n) || (e.set(WarnedKey, [...a, n]), log$3.warn(r, {
				toolName: t,
				...i
			}));
		}
	};
}
const log$3 = createLogger(`harness.tool-model-output`);
const WarnedKey = new ContextKey(`eve.toolModelOutput.warned`);
const UNSUPPORTED_FILE_DATA_TAGS = /* @__PURE__ */ new Set([`reference`, `text`]);
function normalizeToolModelOutput(e) {
	return withToolOutputSerializationError({
		boundary: `toModelOutput`,
		toolCallId: e.toolCallId,
		toolName: e.toolName
	}, () => {
		let { allowSandboxUrls: t, output: n } = e;
		if (!isObject(n)) throw invalidInput$1(`object`, n);
		if (n.type === `text` || n.type === `error-text`) return {
			type: n.type,
			value: expectString(n.value, `value`)
		};
		if (n.type === `json`) {
			if (!(`value` in n)) throw invalidInput$1(`nonoptional`, void 0, `value`);
			return {
				type: `json`,
				value: normalizeToolJsonOutput({
					boundary: `toModelOutput`,
					output: n.value,
					toolCallId: e.toolCallId,
					toolName: e.toolName
				})
			};
		}
		if (n.type === `content`) {
			if (!Array.isArray(n.value)) throw invalidInput$1(`array`, n.value, `value`);
			if (n.value.length < 1) throw TypeError(`Too small: expected array to have >=1 items at "value"`);
			let r = [];
			for (let i = 0; i < n.value.length; i += 1) r.push(normalizeContentPart(n.value[i], i, e.toolName, t));
			return {
				type: `content`,
				value: r
			};
		}
		throw invalidDiscriminator([
			`text`,
			`error-text`,
			`json`,
			`content`
		], `type`);
	});
}
function normalizeContentPart(e, t, n, r) {
	let i = `value[${t}]`;
	if (!isObject(e)) throw invalidInput$1(`object`, e, i);
	if (e.type === `text`) return {
		type: `text`,
		text: expectString(e.text, `${i}.text`)
	};
	if (e.type === `file`) {
		let t = function(e, t, n) {
			let isBin = (e) => e instanceof Uint8Array || e instanceof ArrayBuffer;
			let r = typeof e == `object` && e ? e.data : void 0;
			if (isBin(e) || isBin(r)) throw TypeError(`Expected file content part data to be a base64 string, received raw bytes. Base64-encode binary payloads before returning them from toModelOutput.`);
			if (!isObject(e)) throw invalidInput$1(`object`, e, t);
			if (typeof e.type == `string` && UNSUPPORTED_FILE_DATA_TAGS.has(e.type)) throw TypeError(`File content part data tag "${e.type}" is not supported yet; use { type: "data" } with a base64 string or { type: "url" } with an https: URL.`);
			if (e.type === `data`) return {
				type: `data`,
				data: expectString(e.data, `${t}.data`)
			};
			if (e.type === `url`) {
				let r = expectString(e.url, `${t}.url`);
				let i = URL.canParse(r) ? new URL(r) : void 0;
				if (i?.protocol !== `https:` && !(n && i?.protocol === `eve-sandbox:`)) throw TypeError(`Expected file content part url to be an https: URL, received ${i === void 0 ? `a value that is not a URL` : `a ${i.protocol} URL`}.`);
				return {
					type: `url`,
					url: i
				};
			}
			throw invalidDiscriminator([`data`, `url`], `${t}.type`);
		}(e.data, `${i}.data`, r);
		let a = expectString(e.mediaType, `${i}.mediaType`);
		if (a.length < 1) throw TypeError(`Too small: expected string to have >=1 characters at "${i}.mediaType"`);
		let o = e.filename === void 0 ? void 0 : expectString(e.filename, `${i}.filename`);
		if (t.type === `data`) {
			let e = Math.floor(t.data.length * 3 / 4);
			e > 3145728 && log$3.warn(`content-part file payload exceeds the inline size guideline — it is persisted in history and re-sent on every subsequent model call`, {
				estimatedBytes: e,
				mediaType: a,
				toolName: n,
				warnBytes: 3145728
			});
		}
		return `filename` in e ? {
			type: `file`,
			data: t,
			mediaType: a,
			filename: o
		} : {
			type: `file`,
			data: t,
			mediaType: a
		};
	}
	throw invalidDiscriminator([`text`, `file`], `${i}.type`);
}
function expectString(e, t) {
	if (typeof e != `string`) throw invalidInput$1(`string`, e, t);
	return e;
}
function invalidInput$1(e, t, n) {
	return TypeError(`Invalid input: expected ${e}, received ${t === null ? `null` : Array.isArray(t) ? `array` : typeof t}${n === void 0 ? `` : ` at "${n}"`}`);
}
function invalidDiscriminator(e, t) {
	return TypeError(`Invalid discriminator value. Expected ${e.map((e) => `'${e}'`).join(` | `)} at "${t}"`);
}
async function checkToolCallInput(e, t, n) {
	let r;
	try {
		r = resolveToolCallInputObject(t, {
			callId: n,
			toolName: e.name
		});
	} catch (t) {
		return invalidInput(e.name, t);
	}
	let i;
	try {
		let t = resolveModelSchema(e.inputSchema, `input`);
		if (t?.validate === void 0) return {
			kind: `valid`,
			value: r
		};
		i = await t.validate(r);
	} catch (e) {
		return {
			error: e,
			kind: `threw`
		};
	}
	return i.success ? {
		kind: `valid`,
		value: i.value
	} : invalidInput(e.name, i.error);
}
function invalidInput(e, t) {
	return {
		issues: function(e) {
			let t = e instanceof Error && (e.name === `AI_TypeValidationError` || Reflect.get(e, TYPE_VALIDATION_ERROR_MARKER) === !0) ? e.cause : void 0;
			return Array.isArray(t) && t.every(isIssue) ? t : [{ message: toErrorMessage(e) }];
		}(t),
		kind: `invalid`,
		message: `Invalid input for tool "${e}": ${toErrorMessage(t)}`
	};
}
const TYPE_VALIDATION_ERROR_MARKER = Symbol.for(`vercel.ai.error.AI_TypeValidationError`);
function isIssue(e) {
	return isObject(e) && typeof e.message == `string`;
}
const authoredToolOutputs = /* @__PURE__ */ new WeakSet();
const skipProjectionOutputs = /* @__PURE__ */ new WeakSet();
function asErrorModelOutput(e) {
	if (e.type === `error-text`) return e;
	let t = e.type === `text` ? {
		type: `error-text`,
		value: e.value
	} : e.type === `json` ? {
		type: `error-json`,
		value: e.value
	} : {
		type: `error-text`,
		value: function(e) {
			let t = e.flatMap((e) => e.type === `text` ? [e.text] : []).join(`
`);
			return t.length > 0 ? t : e.flatMap((e) => e.type === `file` ? [e.filename === void 0 ? `[file: ${e.mediaType}]` : `[file: ${e.filename} (${e.mediaType})]`] : []).join(`
`);
		}(e.value)
	};
	return authoredToolOutputs.has(e) && authoredToolOutputs.add(t), skipProjectionOutputs.has(e) && skipProjectionOutputs.add(t), t;
}
async function toolCallModelOutput(e, t, n, r, i) {
	if (isAuthorizationPendingModelOutput(n)) {
		let e = {
			type: `text`,
			value: authorizationPendingModelText(n.connections)
		};
		return skipProjectionOutputs.add(e), e;
	}
	if (t.toModelOutput !== void 0) {
		let a = normalizeToolModelOutput({
			output: await t.toModelOutput(n, toolModelOutputContext(e, t.name, r, i)),
			toolCallId: r,
			toolName: t.name
		});
		return authoredToolOutputs.add(a), a;
	}
	return typeof n == `string` ? {
		type: `text`,
		value: n
	} : normalizeToolModelOutput({
		output: defaultToolModelOutput(n),
		toolCallId: r,
		toolName: t.name
	});
}
const log$2 = createLogger(`harness.project-tool-output`);
const toolOutputScope = (e, t) => definedFields({
	attachments: e.hostPorts.host.attachments,
	ctx: e.ctx,
	history: typeof t.session == `function` ? t.session().history : [],
	stack: e.config.harness,
	view: typeof t.view == `function` ? t.view().projection.view : void 0
});
const inlineDataOf = (e) => {
	let t = e.type === `file` ? e.data : void 0;
	let n = t?.type === `data` ? t.data : e.type === `file-data` || e.type === `image-data` || e.type === `media` ? e.data : void 0;
	return typeof n == `string` && typeof e.mediaType == `string` ? {
		data: n,
		filename: typeof e.filename == `string` ? e.filename : void 0,
		mediaType: e.mediaType
	} : void 0;
};
const decodedBytes = (e) => {
	let t = e.startsWith(`data:`) ? e.indexOf(`,`) : -1;
	return t >= 0 && !e.slice(5, t).endsWith(`;base64`) ? e.length - t - 1 : estimateBase64ByteLength(t >= 0 ? e.slice(t + 1) : e);
};
const outcomeOf = (e) => e.type === `execution-denied` ? `denied` : e.type.startsWith(`error-`) ? `error` : `ok`;
function mayExceedJsonByteLimit(e, t) {
	let n = 0;
	let r = [e];
	for (; r.length > 0;) {
		let e = r.pop();
		if (typeof e == `string`) n += e.length * 6 + 3;
		else if (typeof e != `object` || !e) n += 26;
		else if (`toJSON` in e && typeof e.toJSON == `function`) return !0;
		else if (Array.isArray(e)) {
			n += 3;
			for (let t = e.length - 1; t >= 0; --t) r.push(e[t]);
		} else {
			n += 3;
			for (let [t, i] of Object.entries(e)) n += t.length * 6 + 5, r.push(i);
		}
		if (n > t) return !0;
	}
	return !1;
}
function capOversizedText(e, t, n) {
	if (e.length * 4 <= 0xa00000) return;
	let r = utf8ByteLength(e);
	if (r <= 0xa00000) return;
	log$2.warn(`${n} exceeds inline history limit`, {
		bytes: r,
		toolName: t
	});
	let i = `
[truncated: ${n} (${r} bytes) exceeded the inline history limit]`;
	let a = 0xa00000 - utf8ByteLength(i);
	let o = 0;
	let s = Math.min(e.length, Math.max(0, a));
	for (; o < s;) {
		let t = o + s + 1 >> 1;
		utf8ByteLength(e.slice(0, t)) <= a ? o = t : s = t - 1;
	}
	return o > 0 && o < e.length && e.charCodeAt(o - 1) >= 55296 && e.charCodeAt(o - 1) <= 56319 && --o, `${e.slice(0, o)}${i}`;
}
function errorInfoFromOutput(e) {
	if (e.type === `error-text`) return {
		code: `ACTION_RESULT_FAILED`,
		message: e.value
	};
	if (e.type === `error-json`) {
		let t = e.value;
		if (typeof t == `object` && t && typeof t.code == `string` && t.code.length > 0 && typeof t.message == `string` && t.message.length > 0) return {
			code: t.code,
			message: t.message
		};
		let n = JSON.stringify(t);
		return {
			code: `ACTION_RESULT_FAILED`,
			message: typeof n == `string` && n.length > 0 ? n : `Action failed.`
		};
	}
}
const projectModelOutput = (e, t) => {
	let n = t.outcome ?? outcomeOf(t.output);
	let r = e.view?.calls[t.callId];
	let i = t.toolInput === void 0 ? r?.input : t.toolInput;
	let a = t.error ?? (n === `error` ? r?.error ?? r?.inputError ?? errorInfoFromOutput(t.output) : void 0);
	return runProjectToolOutput(e.stack, (r) => definedFields({
		...harnessObserverContext(e.ctx, definedFields({
			history: e.history,
			view: e.view
		})),
		authoredProjection: t.authoredProjection,
		callId: t.callId,
		error: a,
		outcome: n,
		storage: t.withStorage === !1 ? void 0 : r,
		toolInput: i,
		toolName: t.toolName
	}), t.output);
};
async function projectAndFinalizeToolOutput(e, t) {
	let { callId: n, definition: r, output: i, toolName: a } = t;
	let o = outcomeOf(i);
	let s = i;
	let c = `inline`;
	if (!skipProjectionOutputs.has(i) && a !== "eve__reply" && !r?.frameworkAction && (!startsTasks(r) || isDetachingResumable(r)) && e.stack !== void 0 && hasStage(e.stack, `toolResult`)) {
		let l = i.type === `content` ? function(e) {
			let t = [];
			for (let n of e) {
				let e = n;
				let r = inlineDataOf(n);
				let i = e.type === `file` ? e.data : void 0;
				let a = typeof e.mediaType == `string` && i?.type === `url` ? i.url : void 0;
				let o = a instanceof URL ? a.href : typeof a == `string` ? a : void 0;
				e.type === `text` && typeof e.text == `string` ? t.push({
					text: e.text,
					type: `text`
				}) : (r || o !== void 0) && t.push(definedFields({
					data: r ? {
						data: r.data,
						type: `data`
					} : {
						type: `url`,
						url: o
					},
					filename: typeof e.filename == `string` ? e.filename : void 0,
					mediaType: r?.mediaType ?? e.mediaType,
					type: `file`
				}));
			}
			return t.length ? {
				type: `content`,
				value: t
			} : {
				type: `text`,
				value: ``
			};
		}(i.value) : i.type === `text` || i.type === `json` || i.type === `error-text` ? i : i.type === `error-json` ? {
			type: `json`,
			value: i.value
		} : i.type === `execution-denied` ? {
			type: `text`,
			value: i.reason ?? ``
		} : {
			type: `text`,
			value: ``
		};
		let u = e.view?.calls[n];
		let d = t.error ?? (o === `error` ? u?.error ?? u?.inputError ?? errorInfoFromOutput(i) : void 0);
		let f = await projectModelOutput(e, {
			authoredProjection: t.authoredProjection ?? (authoredToolOutputs.has(i) || r?.toModelOutput !== void 0),
			callId: n,
			...d !== void 0 && { error: d },
			outcome: o,
			output: l,
			...t.toolInput !== void 0 && { toolInput: t.toolInput },
			toolName: a
		});
		if (c = f.inlineFileStorage, f.output !== l) {
			let e = normalizeToolModelOutput({
				allowSandboxUrls: !0,
				output: f.output,
				toolCallId: n,
				toolName: a
			});
			if (i.type === `execution-denied`) {
				if (e.type === `text` || e.type === `error-text`) s = e.value !== `` || i.reason !== void 0 ? {
					reason: e.value,
					type: `execution-denied`
				} : { type: `execution-denied` };
				else if (e.type === `json`) s = {
					reason: JSON.stringify(e.value),
					type: `execution-denied`
				};
				else {
					let t = e.value.flatMap((e) => e.type === `text` ? [e.text] : []).join(`
`);
					s = t !== `` || i.reason !== void 0 ? {
						reason: t,
						type: `execution-denied`
					} : { type: `execution-denied` };
				}
			} else s = i.type === `error-json` || i.type === `error-text` ? e.type === `text` || e.type === `error-text` ? {
				type: `error-text`,
				value: e.value
			} : e.type === `json` ? {
				type: `error-json`,
				value: e.value
			} : {
				type: `error-text`,
				value: e.value.flatMap((e) => e.type === `text` ? [e.text] : []).join(`
`)
			} : e;
		}
	}
	if ((s = function(e, t) {
		switch (e.type) {
			case `error-text`: {
				let n = capOversizedText(e.value, t, `tool error output`);
				return n === void 0 ? e : {
					type: `error-text`,
					value: n
				};
			}
			case `error-json`: {
				if (!mayExceedJsonByteLimit(e.value, 0xa00000)) return e;
				let n = capOversizedText(JSON.stringify(e.value) ?? ``, t, `tool error output`);
				return n === void 0 ? e : {
					type: `error-text`,
					value: n
				};
			}
			case `text`: {
				let n = capOversizedText(e.value, t, `tool output`);
				return n === void 0 ? e : {
					type: `text`,
					value: n
				};
			}
			case `json`: {
				if (!mayExceedJsonByteLimit(e.value, 0xa00000)) return e;
				let n = capOversizedText(JSON.stringify(e.value) ?? ``, t, `tool output`);
				return n === void 0 ? e : {
					type: `text`,
					value: n
				};
			}
			case `execution-denied`: {
				if (e.reason === void 0) return e;
				let n = capOversizedText(e.reason, t, `tool error output`);
				return n === void 0 ? e : {
					reason: n,
					type: `execution-denied`
				};
			}
			case `content`: {
				let n = !1;
				let r = e.value.map((e) => {
					if (e.type === `text` && typeof e.text == `string`) {
						let r = capOversizedText(e.text, t, `tool output`);
						if (r !== void 0) return n = !0, {
							...e,
							text: r
						};
					}
					return e;
				});
				return n ? {
					...e,
					value: r
				} : e;
			}
			default: return e;
		}
	}(s, a)).type !== `content` || !s.value.some(inlineDataOf)) return s;
	let [l] = await e.attachments.stageToolResultMedia([{
		content: [{
			output: s,
			toolCallId: n,
			toolName: a,
			type: `tool-result`
		}],
		role: `tool`
	}], e.ctx, { mode: c });
	let u = l?.role === `tool` ? l.content[0] : void 0;
	let d = u?.type === `tool-result` ? u.output : s;
	if (d.type !== `content`) return d;
	let f = 0;
	let p = !1;
	let m = d.value.map((e) => {
		let t = inlineDataOf(e);
		if (!t) return e;
		let n = decodedBytes(t.data);
		return n <= 3145728 && f + n <= 0xa00000 ? (f += n, e) : (log$2.warn(`inline file exceeds history limit`, {
			bytes: n,
			mediaType: t.mediaType,
			toolName: a
		}), p = !0, {
			text: `Returned file ${t.filename ?? `file`} (${t.mediaType}, ${n} bytes) exceeded the inline history limit and could not be stored in a sandbox.`,
			type: `text`
		});
	});
	return p ? {
		...d,
		value: m
	} : d;
}
async function projectToolSettlement(e) {
	let { callId: t, definition: n, output: r, scope: i, toolName: a } = e;
	let o = e.isError === !0;
	let s = e.raw !== !0 && n !== void 0 && (!startsTasks(n) || isDetachingResumable(n)) && (!o || e.projectErrorOutput === !0);
	let c;
	if (s) {
		let i = await toolCallModelOutput(e.ctx, n, r, t, e.contextOptions);
		c = o ? asErrorModelOutput(i) : i;
	} else if (typeof r == `string`) c = {
		type: o ? `error-text` : `text`,
		value: r
	};
	else {
		let e = normalizeToolModelOutput({
			output: defaultToolModelOutput(r),
			toolCallId: t,
			toolName: a
		});
		c = o ? asErrorModelOutput(e) : e;
	}
	return i === void 0 || e.raw === !0 ? c : await projectAndFinalizeToolOutput(i, {
		callId: t,
		definition: n,
		...e.error !== void 0 && { error: e.error },
		output: c,
		...e.toolInput !== void 0 && { toolInput: e.toolInput },
		toolName: a
	});
}
async function finalizeToolResultMessages(e, t, n) {
	if (!e.some((e) => e.role === `tool`)) return [...e];
	let r = /* @__PURE__ */ new Map();
	for (let t of e) if (t.role === `assistant` && Array.isArray(t.content)) for (let e of t.content) e.type === `tool-call` && r.set(e.toolCallId, e.input);
	return Promise.all(e.map(async (e) => {
		if (e.role !== `tool`) return e;
		let i = !1;
		let a = await Promise.all(e.content.map(async (e) => {
			if (e.type !== `tool-result`) return e;
			let a = await projectAndFinalizeToolOutput(t, {
				callId: e.toolCallId,
				definition: n?.get(e.toolName),
				output: e.output,
				...r.has(e.toolCallId) && { toolInput: r.get(e.toolCallId) },
				toolName: e.toolName
			});
			return a === e.output ? e : (i = !0, {
				...e,
				output: a
			});
		}));
		return i ? {
			...e,
			content: a
		} : e;
	}));
}
function preserveFrameworkKind(e, t) {
	let n = frameworkMessageKindForStepInput(t);
	return n === void 0 ? e : markFrameworkStepInput(e, n);
}
function isEmptyInput(e) {
	return Object.keys(compactInput(e)).length === 0;
}
function turnInputOnly(e) {
	if (e === void 0) return;
	let t = {};
	(e.context?.length ?? 0) > 0 && (t.context = e.context), (e.history?.length ?? 0) > 0 && (t.history = e.history), e.message !== void 0 && e.messageConsumed !== !0 && (t.message = e.message), e.metadata !== void 0 && e.messageConsumed !== !0 && (t.metadata = e.metadata);
	let n = preserveFrameworkKind(preserveClientContext(t, e), t.message === void 0 ? void 0 : e);
	if (!isEmptyInput(n)) return e.auth !== void 0 && (n.auth = e.auth), e.uploadPolicy !== void 0 && (n.uploadPolicy = e.uploadPolicy), n;
}
function withoutTurnInput(e) {
	let t = {};
	return (e?.answers?.length ?? 0) > 0 && (t.answers = e.answers), (e?.deliveries?.length ?? 0) > 0 && (t.deliveries = e.deliveries), e?.outputSchema !== void 0 && (t.outputSchema = e.outputSchema), t;
}
function compactInput(e) {
	if (e === void 0) return {};
	let t = {};
	return (e.deliveries?.length ?? 0) > 0 && (t.deliveries = e.deliveries), (e.context?.length ?? 0) > 0 && (t.context = e.context), (e.history?.length ?? 0) > 0 && (t.history = e.history), (e.answers?.length ?? 0) > 0 && (t.answers = e.answers), e.message !== void 0 && (t.message = e.message), e.messageConsumed === !0 && (t.messageConsumed = !0), e.metadata !== void 0 && (t.metadata = e.metadata), e.outputSchema !== void 0 && (t.outputSchema = e.outputSchema), e.uploadPolicy !== void 0 && (t.uploadPolicy = e.uploadPolicy), e.auth !== void 0 && Object.keys(t).length > 0 && (t.auth = e.auth), preserveFrameworkKind(preserveClientContext(t, e), t.message === void 0 ? void 0 : e);
}
function clearQueuedInput(e) {
	return transition({
		events: [],
		turn: {
			...e.turn,
			queued: void 0
		}
	});
}
function queueInput(e, t) {
	return transition({
		events: [],
		turn: withQueued(e.turn, t)
	});
}
function withQueued(e, t) {
	return t === void 0 || isEmptyInput(t) ? e : {
		...e,
		queued: e.queued === void 0 ? t : coalesceTurnInputs(e.queued, t)
	};
}
function callOutcomeOf(e) {
	if (e.isError === !0) {
		let t = function(e) {
			let t = function(e) {
				if (typeof e == `object` && e) return e;
				if (typeof e != `string`) return;
				let t = e.trim();
				if (t.length !== 0) try {
					let e = JSON.parse(t);
					return typeof e == `object` && e ? e : void 0;
				} catch {}
			}(e);
			if (t === void 0) return;
			let n = typeof t.code == `string` && t.code.length > 0 ? t.code : void 0;
			let r = typeof t.message == `string` && t.message.length > 0 ? t.message : void 0;
			return n === void 0 || r === void 0 ? void 0 : {
				code: n,
				message: r
			};
		}(e.output) ?? {
			code: `ACTION_RESULT_FAILED`,
			message: function(e) {
				if (typeof e == `string`) return e;
				let t = JSON.stringify(e);
				return typeof t == `string` && t.length > 0 ? t : `Action failed.`;
			}(e.output)
		};
		return {
			error: `errorName` in e && e.errorName !== void 0 ? {
				...t,
				name: e.errorName
			} : t,
			outcome: `failed`
		};
	}
	return { outcome: `completed` };
}
function capabilityOf(e, t, n) {
	let r = e.kind === `load-skill` ? {
		kind: `skill`,
		name: e.name
	} : e.kind === `subagent-call` ? {
		kind: `agent`,
		name: e.name
	} : e.kind === `remote-agent-call` ? {
		kind: `agent`,
		name: e.name,
		remote: !0
	} : {
		kind: toolKind(e.toolName),
		name: e.toolName
	};
	return n === !0 ? {
		...r,
		hidden: !0
	} : t === void 0 ? r : {
		...r,
		label: t
	};
}
function announcedKind(e, t) {
	if (e === "eve__skill") return `skill`;
	let n = t?.behavior?.handling;
	return n?.kind === `dispatch` && n.target.kind !== `workflow-tool-call` ? `agent` : toolKind(e);
}
function toolKind(e) {
	return isTaskControlTool(e) ? `control` : `tool`;
}
function callRequested(e) {
	let { action: t, inputError: n } = e;
	return fact(`call.requested`, {
		callId: t.callId,
		capability: capabilityOf(t, e.label, e.hidden),
		input: n === void 0 ? toJsonValue(t.input) : void 0,
		inputError: n,
		owner: e.owner
	});
}
function callStarted(e, t = {}) {
	return fact(`call.started`, {
		callId: e,
		clearedBy: t.clearedBy
	});
}
function callSettledFrom(e, t = {}) {
	let { error: n, outcome: r } = callOutcomeOf(e);
	let i = t.rejected === !0;
	return fact(`call.settled`, {
		callId: e.callId,
		cause: t.cause ?? (i ? { policy: `approval` } : void 0),
		error: n,
		outcome: i ? `rejected` : r,
		output: e.output === void 0 ? void 0 : toJsonValue(e.output),
		label: t.label
	});
}
function callProgress(e, t, n) {
	return {
		data: defined({
			callId: e,
			output: toJsonValue(t),
			label: n
		}),
		type: `call.progress`
	};
}
function toJsonValue(e) {
	if (e === void 0) return null;
	if (e === null || typeof e == `string` || typeof e == `boolean`) return e;
	if (typeof e == `number`) return Number.isFinite(e) ? e : String(e);
	if (typeof e == `bigint` || typeof e == `symbol` || typeof e == `function`) return String(e);
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return String(e);
	}
}
const unchanged = (e, t) => transition({
	events: t,
	turn: e.turn
});
function waitingDeliveries(e, t) {
	return t.filter(({ deliveryId: t }) => e.view?.deliveries[t]?.status === `admitted`);
}
function consumed(e, t) {
	return fact(`delivery.consumed`, {
		deliveryId: e.deliveryId,
		history: (e.history?.length ?? 0) > 0 ? e.history : void 0,
		parts: e.parts,
		turnId: t
	});
}
function receive(e, t) {
	let { projection: n } = e;
	let r = turnPosition(n);
	let i = activeTurnId(r);
	let a = waitingDeliveries(n, t.deliveries ?? []);
	let o = a[0];
	let s = o === void 0 ? t.cause ?? { policy: `system` } : { deliveryId: o.deliveryId };
	let { metadata: c, parent: l, predecessor: u, runtime: d, trace: f } = t;
	let p = [];
	if (r.sessionStarted || p.push(fact(`session.started`, {
		parent: l,
		predecessor: u,
		runtime: d,
		trace: f
	})), r.turnId === ``) {
		let e = function(e) {
			if (e === void 0) return;
			if (!e || typeof e != `object` || Array.isArray(e)) throw Error(`Turn metadata must be a JSON object.`);
			let t = JSON.stringify(e);
			if (!t) throw Error(`Turn metadata must be JSON-serializable.`);
			if (new TextEncoder().encode(t).byteLength > 65536) throw Error(`Turn metadata exceeds 65536 bytes.`);
			return JSON.parse(t);
		}(c);
		p.push(fact(`turn.started`, {
			cause: s,
			follows: function(e) {
				let t = e.view.selection;
				return t === null ? null : t?.turnId ?? e.view.session.latestTurnId ?? null;
			}(n),
			...e !== void 0 && { metadata: e },
			trace: f,
			turnId: i
		}));
	}
	return p.push(...a.map((e) => consumed(e, i))), unchanged(e, p);
}
function join(e, t) {
	let { projection: n } = e;
	let r = waitingDeliveries(n, t.deliveries);
	let i = activeTurnIdOf(n);
	return unchanged(e, i === void 0 ? r.map(({ deliveryId: e }) => deliveryApplied(e)) : r.map((e) => consumed(e, i)));
}
function clearQueuedClientContext(e) {
	return transition({
		events: [],
		turn: withoutQueuedClientContext(e.turn)
	});
}
function withoutQueuedClientContext(e) {
	if (e.queued === void 0) return e;
	let t = omitClientContext(e.queued);
	if (t === e.queued) return e;
	let { queued: n, ...r } = e;
	return t.message !== void 0 || t.outputSchema !== void 0 || (t.answers?.length ?? 0) > 0 || (t.context?.length ?? 0) > 0 || (t.history?.length ?? 0) > 0 || (t.deliveries?.length ?? 0) > 0 || (t.runtimeActionResults?.length ?? 0) > 0 ? {
		...r,
		queued: t
	} : r;
}
function complete(e) {
	let { endingStepTurnId: t, next: n, ...r } = withoutQueuedClientContext(e.turn);
	return transition({
		events: turnSettled(e.projection, { outcome: `completed` }),
		turn: r
	});
}
function setNextState(e, t) {
	return transition({
		events: [],
		turn: {
			...e.turn,
			next: t
		}
	});
}
function fail(e, t) {
	let n = e.turn.batches.filter(shouldStopBatchOnFailure);
	let r = errorInfoOf(t);
	let i = activeTurnIdOf(e.projection);
	let a = i === void 0 ? void 0 : openRunOf(e.projection, i);
	let o = [
		...a === void 0 ? [] : runSettledFacts({
			runId: a,
			outcome: `failed`,
			error: r,
			usage: t.usage
		}),
		...turnSettled(e.projection, {
			error: r,
			outcome: `failed`
		}),
		...t.terminal === void 0 ? [] : sessionEndedFacts(e.projection, {
			cause: i === void 0 ? void 0 : { turnId: i },
			error: r,
			outcome: `failed`
		})
	];
	let { endingStepTurnId: s, next: c, ...l } = withoutQueuedClientContext(e.turn);
	let u = commitBatches(l, n, () => "The turn was cancelled before this call finished.");
	let { endingStepTurnId: d, ...f } = u.turn;
	return transition({
		events: o,
		history: u.history,
		turn: f
	});
}
function receiptOf(e) {
	let { output: t } = e;
	return {
		callId: e.toolCallId,
		...(t.type.startsWith(`error`) || t.type === `execution-denied`) && { isError: !0 },
		kind: `tool-result`,
		output: `value` in t ? t.value : t.reason ?? null,
		toolName: e.toolName
	};
}
function settle(e, t, n) {
	let r = [];
	let i = [...e.turn.batches];
	for (let { part: n, result: a = receiptOf(n), usage: o } of t.results) {
		let s = i.findIndex((e) => Object.hasOwn(e.work, n.toolCallId));
		let c = i[s];
		if (c === void 0) continue;
		let l = `skillLoad` in n ? n.skillLoad : void 0;
		let u = setWorkPhase(c, n.toolCallId, (e) => reduceWorkPhase(e.phase, {
			result: n.output,
			skillLoad: l,
			type: `settle`
		}));
		i[s] = t.endsTurn === !0 && u.endsTurn !== !0 ? {
			...u,
			endsTurn: !0
		} : u;
		let d = e.projection.view.calls[a.callId];
		d !== void 0 && d.taskId === void 0 && d.status !== `settled` && (r.push(callSettledFrom(a)), o !== void 0 && r.push(delegatedUsageFact(a.callId, o)));
	}
	let a = i.filter(isBatchComplete);
	return transition({
		...commitBatches({
			...e.turn,
			batches: i
		}, a, void 0, void 0, n),
		events: r
	});
}
function discardAttempt(e, t) {
	let n = e.projection.view;
	let r = {
		family: `run`,
		id: t.runId
	};
	let i = t.ending === `steered` ? closeUnder(n, r, `steered`) : [];
	if (!isOpen(n, r)) return unchanged(e, i);
	let a = t.ending === `retried` ? {
		outcome: `abandoned`,
		runId: t.runId,
		usage: t.usage
	} : {
		finishReason: `other`,
		outcome: `completed`,
		runId: t.runId,
		usage: t.usage
	};
	return unchanged(e, [...i, ...runSettledFacts(a)]);
}
function saveContinuations(e, t) {
	let n = /* @__PURE__ */ new Map();
	let r = [];
	let i = activeTurnIdOf(e.projection);
	let a = e.turn.detached;
	for (let o of t) if (o.detached) {
		let t = o.task?.taskId ?? o.callId;
		let n = a?.some((e) => e.callId === o.callId) || e.projection.view.tasks[t] !== void 0;
		if (a = [...(a ?? []).filter((e) => e.callId !== o.callId), o], !n) {
			let e = o.task?.toolName ?? o.kind;
			r.push({
				data: {
					kind: o.task?.taskKind ?? `tool`,
					name: e,
					startedBy: { callId: o.callId },
					taskId: t
				},
				...i !== void 0 && { scope: { turnId: i } },
				type: `task.started`
			});
		}
	} else {
		let { callId: e, ...t } = o;
		n.set(e, t);
	}
	let o = n.size ? e.turn.batches.map((e) => {
		let t = e;
		for (let [e, r] of n) Object.hasOwn(t.work, e) && (t = setWorkPhase(t, e, (e) => reduceWorkPhase(e.phase, {
			driver: r,
			type: `start_driver`
		})));
		return t;
	}) : e.turn.batches;
	return transition({
		events: r,
		turn: {
			...e.turn,
			batches: o,
			detached: a?.length ? a : void 0
		}
	});
}
function detachContinuation(e, t, n) {
	let r = saveContinuations(e, [t.continuation]);
	let i = e.projection;
	if (r.events.length > 0) for (let e of linesOf(cascade(i.view, r.events), ``)) {
		let t = i.view.position;
		let n = `facts` in e ? e.facts : [e.progress];
		i = advanceProjection(i, e, t, n);
	}
	let a = settle({
		...e,
		projection: i,
		turn: r.turn
	}, { results: [t.receipt] }, n);
	return transition({
		...a,
		events: [...r.events, ...a.events]
	});
}
function endContinuation(e, t, n = `completed`, r) {
	let i = e.turn.batches.filter((e) => e.owner !== t).map((e) => Object.hasOwn(e.work, t) ? setWorkPhase(e, t, (e) => reduceWorkPhase(e.phase, { type: `end_driver` })) : e);
	let a = e.turn.detached?.find((e) => e.callId === t);
	let o = e.turn.detached?.filter((e) => e.callId !== t);
	let s = activeTurnIdOf(e.projection);
	let c = a?.task?.taskId ?? t;
	let l = [];
	let u = e.projection.view.calls[t];
	return a !== void 0 && u !== void 0 && u.status !== `settled` && u.taskId === c && l.push(fact(`call.settled`, {
		callId: t,
		...n === `failed` && r?.error !== void 0 && { error: {
			code: `TASK_FAILED`,
			message: r.error
		} },
		outcome: n === `cancelled` ? `interrupted` : n,
		...n === `completed` && r?.output !== void 0 && { output: r.output },
		...n === `cancelled` && { reason: `task-cancelled` }
	})), a !== void 0 && a.task?.keepTaskOpen !== !0 && e.projection.view.tasks[c]?.status === `running` && l.push({
		data: {
			outcome: n,
			taskId: c
		},
		...s !== void 0 && { scope: { turnId: s } },
		type: `task.ended`
	}), transition({
		events: l,
		turn: {
			...e.turn,
			batches: i,
			detached: o?.length ? o : void 0
		}
	});
}
function suspendStep(e, t) {
	return transition({
		events: [],
		turn: addBatch(e.turn, createBatch({
			endsTurn: t.endsTurn,
			event: t.event,
			excludedTools: t.excludedTools,
			messages: t.messages,
			owner: t.program?.callId,
			tasks: t.tasks
		}))
	});
}
function runnableCalls(e, t) {
	let n = new Set(e.signIns.map(signInAttemptKey));
	let r = [];
	for (let [e, i] of Object.entries(t.work)) {
		if (!isWorkApproved(i)) continue;
		let t = workSignIns(i);
		if (t.some((e) => n.has(signInAttemptKey(e)))) continue;
		let { interactionId: a, responder: o } = i.phase;
		r.push(definedFields({
			call: definedFields({
				callId: e,
				input: i.call.input,
				toolName: i.call.toolName,
				version: i.call.version
			}),
			interactionId: a,
			responder: o,
			signIns: t.length ? t : void 0
		}));
	}
	return r;
}
function finishRun(e, t) {
	let n = new Set(t.requestIds);
	let r = e.projection.view;
	let i = Object.values(r.interactions).filter((e) => e.status === `open` && (n.has(e.interactionId) || t.taskId !== void 0 && interactionOwner(r, e).taskId === t.taskId));
	return unchanged(e, i.map((e) => withdrawInteraction(e.interactionId, t.reason ?? `asker-ended`)));
}
function withdrawInteraction(e, t, n = `withdrawn`) {
	return interactionSettled(e, n, { reason: t });
}
function askInteractions(e, t) {
	return unchanged(e, t.map(interactionOpened));
}
function acceptAnswers(e, t, n) {
	return unchanged(e, t.flatMap((e) => [responseSettled(e.responseId, `applied`), interactionSettled(e.interactionId, n?.(e) ?? `accepted`, {
		cause: { responseId: e.responseId },
		response: e.value
	})]));
}
function withdrawInteractions(e, t, n) {
	return unchanged(e, t.map((e) => withdrawInteraction(e, n)));
}
function callSignIns(e) {
	return e.batches.flatMap((e) => Object.values(e.work).flatMap(workSignIns));
}
function awaitSignIns(e, t) {
	let n = t.stopped.filter(({ call: t }) => Object.hasOwn(e.work, t.callId));
	if (n.length === 0) return e;
	let r = e.requester === void 0 && t.requester !== void 0 ? {
		...e,
		requester: t.requester
	} : e;
	for (let { approval: e, call: i, connections: a } of n) r = updateBatchWork(r, i.callId, (n) => ({
		call: {
			input: i.input,
			toolName: i.toolName,
			...i.version !== void 0 && { version: i.version }
		},
		phase: reduceWorkPhase(n.phase, {
			clearing: e,
			signIns: t.challenges.filter((e) => a.includes(e.name)),
			type: `require_sign_in`
		})
	}));
	return r;
}
function signInCallbackFacts(e, t, n) {
	let r = signInInteractionId(t);
	if (e.interactions[r]?.status !== `open`) return [];
	let i = `callback_${r}`;
	let a = `response_${i}`;
	let o = interactionSettled(r, n.outcome, {
		cause: { responseId: a },
		...n.reason !== void 0 && { reason: n.reason }
	});
	return [
		{
			data: {
				deliveryId: i,
				source: { callback: `authorization` }
			},
			type: `delivery.admitted`
		},
		responseSubmitted({
			deliveryId: i,
			interactionId: r,
			responseId: a
		}),
		responseSettled(a, `applied`),
		n.retryable === !1 ? {
			...o,
			data: {
				...o.data,
				response: { retryable: !1 }
			}
		} : o,
		deliveryApplied(i)
	];
}
function callSignInsSettledCommit(e, t, n) {
	let r = e.projection.view;
	let i = n === void 0 ? { outcome: `accepted` } : {
		...n,
		outcome: n.reason === "access_denied" ? `declined` : `failed`
	};
	let a = (t.signIns ?? []).flatMap((e) => signInCallbackFacts(r, e, i));
	return a.length === 0 ? void 0 : commitOf(a);
}
function completeSignIn(e, t) {
	let n = e.projection.view;
	let r = new Set(callSignIns(e.turn).map(signInAttemptKey));
	return unchanged(e, t.completions.flatMap((e) => {
		let i = e.attemptId !== void 0 && t.declined.has(e.attemptId);
		return !i && r.has(signInAttemptKey(e)) ? [] : signInCallbackFacts(n, e, i ? {
			outcome: `declined`,
			reason: "access_denied",
			retryable: !1
		} : { outcome: `accepted` });
	}));
}
function controlDeliveryFor(e, t) {
	return t ?? { deliveryId: `control_${String(e.projection.view.position)}` };
}
function controlled(e, t, n) {
	if (e === void 0) return n(void 0);
	let r = n({ deliveryId: e.deliveryId });
	return {
		...r,
		events: [
			controlAdmitted(e, t),
			...r.events,
			deliveryApplied(e.deliveryId)
		]
	};
}
function cancel(e, t = {}) {
	let { projection: n } = e;
	let r = activeTurnIdOf(n);
	let i = e.turn.batches.filter((e) => shouldStopBatchOnCancel({
		turnId: e.key.turnId,
		work: e.work
	}, r));
	let a = new Set(i.flatMap((e) => batchApprovalAsks(e).map((e) => e.interactionId)));
	let o = n.view;
	let s = Object.values(o.interactions).filter((t) => t.status === `open` && (e.relayedRequestIds.has(t.interactionId) || a.has(t.interactionId) || t.request.kind === `budget`)).map((e) => withdrawInteraction(e.interactionId, `Cancelled.`, `interrupted`));
	s.push(...turnSettled(n, {
		cause: t.cause,
		outcome: `cancelled`
	}, activeTurn(o)?.turnId ?? r), ...unreadSettled(e));
	let { endingStepTurnId: c, next: l, queued: u, ...d } = e.turn;
	let f = commitBatches(d, i, () => "The turn was cancelled before this call finished.");
	let { endingStepTurnId: p, ...m } = f.turn;
	return transition({
		events: s,
		history: f.history,
		signIns: [],
		turn: m
	});
}
function unreadSettled(e) {
	let t = e.projection.view;
	return (e.turn.queued?.deliveries ?? []).filter(({ deliveryId: e }) => t.deliveries[e]?.status === `admitted`).map(({ deliveryId: e }) => fact(`delivery.settled`, {
		deliveryId: e,
		outcome: `ignored`
	}));
}
function orphanedChildBatches(e, t, n) {
	let r = new Set(t);
	let i = new Set((n ?? []).filter((e) => e.task?.status !== `idle` && e.task?.status !== `cancelled`).map((e) => e.callId));
	let a = new Set(t.flatMap((e) => Object.keys(e.work)).filter((e) => !i.has(e)));
	let o = [];
	let s = a.size > 0;
	for (; s;) {
		s = !1;
		for (let t of e) if (!r.has(t) && t.owner !== void 0 && a.has(t.owner)) {
			r.add(t), o.push(t);
			for (let e of Object.keys(t.work)) !i.has(e) && !a.has(e) && (a.add(e), s = !0);
		}
	}
	return o;
}
function commitBatches(e, t, n, r, i) {
	let a = t.filter((e) => e.owner === void 0);
	let o = t.filter((e) => e.owner !== void 0);
	let s = /* @__PURE__ */ new Set([...t, ...orphanedChildBatches(e.batches, a, e.detached)]);
	let c = a.find((e) => e.endsTurn === !0)?.key.turnId;
	let l = function(e, t, n, r) {
		if (t.length === 0 || r === void 0) return e;
		let i = new Map(r.map((e) => [e.kind, e]));
		let a;
		let o;
		for (let r of t) {
			let t = r.owner;
			if (t === void 0) continue;
			let s = a ?? e.batches;
			let c = s.findIndex((e) => inWorkPhase(e.work[t], `running_driver`));
			if (c >= 0) {
				let o = s[c];
				let l = o.work[t];
				if (!inWorkPhase(l, `running_driver`)) continue;
				let { driver: u } = l.phase;
				let d = i.get(u.kind)?.resumeBatch;
				if (d === void 0) continue;
				let f = {
					callId: t,
					...u
				};
				let p = d(f, r, n);
				if (p !== f) {
					let { callId: n, ...r } = p;
					a ??= [...e.batches], a[c] = setWorkPhase(o, t, (e) => reduceWorkPhase(e.phase, {
						driver: r,
						type: `start_driver`
					}));
				}
				continue;
			}
			let l = o ?? e.detached;
			let u = l?.findIndex((e) => e.callId === t) ?? -1;
			if (u < 0) continue;
			let d = l[u];
			let f = i.get(d.kind)?.resumeBatch;
			if (f === void 0) continue;
			let p = f(d, r, n);
			p !== d && (o ??= [...e.detached ?? []], o[u] = p);
		}
		return a !== void 0 || o !== void 0 ? {
			...e,
			...a !== void 0 && { batches: a },
			...o !== void 0 && { detached: o }
		} : e;
	}({
		...e,
		batches: e.batches.filter((e) => !s.has(e)),
		...c !== void 0 && { endingStepTurnId: c }
	}, o, r ?? (n === void 0 ? void 0 : (e) => ({ message: n(e) })), i);
	return {
		history: { append: a.flatMap((e) => renderBatchTranscript(e, n)) },
		turn: l
	};
}
function clear(e, t = {}) {
	let { projection: n } = e;
	let r = nextChangeId(n);
	return transition({
		history: { rewrite: [] },
		signIns: [],
		events: [
			...function(e) {
				let t = e.projection.view;
				return Object.values(t.interactions).filter((t) => t.status === `open` && !e.relayedRequestIds.has(t.interactionId)).map((e) => withdrawInteraction(e.interactionId, `The context was cleared.`, `interrupted`));
			}(e),
			...turnSettled(n, {
				cause: t.cause,
				outcome: `cancelled`
			}),
			...unreadSettled(e),
			contextStarted({
				cause: t.cause,
				changeId: r,
				kind: `clear`
			}),
			fact(`context.settled`, {
				changeId: r,
				kind: `clear`,
				outcome: `completed`,
				selects: null
			})
		],
		turn: {
			batches: [],
			...t.preservedDetached?.length && { detached: t.preservedDetached },
			remembered: e.turn.remembered
		}
	});
}
const scopedChild = (e) => e.taskId === void 0 ? { turnId: e.turnId } : {
	taskId: e.taskId,
	turnId: e.turnId
};
const openChild = (e, t) => commitOf([{
	...fact(`child.opened`, e),
	scope: scopedChild(t)
}]);
const recordChildSent = (e, t) => commitOf([{
	...fact(`child.sent`, e),
	scope: scopedChild(t)
}]);
function mintClearance(e, t) {
	return t === void 0 ? { callId: e } : {
		callId: e,
		clearedBy: t
	};
}
function approvedClearance(e, t) {
	let n = Object.values(e.interactions).filter((e) => e.request.kind === `approval` && e.origin === void 0 && `callId` in e.subject && e.subject.callId === t).sort((e, t) => e.introducedAt - t.introducedAt).at(-1);
	if (n?.status === `settled` && n.outcome === `accepted`) return mintClearance(t, { interactionId: n.interactionId });
}
function requireClearance(e, t) {
	if (e.callId !== t) throw Error(`Call "${t}" can't run on the clearance of call "${e.callId}".`);
}
function isAsyncIterable(e) {
	return typeof e == `object` && !!e && Symbol.asyncIterator in e && typeof e[Symbol.asyncIterator] == `function`;
}
const log$1 = createLogger(`harness.tools`);
function buildToolSet(e) {
	let t = {};
	let n = e.disabledProviderTools;
	for (let r of e.tools.values()) n?.has(r.name) || (t[r.name] = {
		description: e.describe(r),
		inputSchema: toModelSchema(r.inputSchema, `input`),
		strict: !1,
		outputSchema: toModelSchema(r.outputSchema, `output`)
	});
	return t;
}
function isRunnableTool(e) {
	return e?.execute !== void 0;
}
function invokeTool(e, t, n, r) {
	let { execute: i } = e;
	let a;
	try {
		requireClearance(r, n.toolCallId), a = i(t, n);
	} catch (e) {
		return Promise.reject(e);
	}
	return isAsyncIterable(a) ? normalizeToolExecuteIterable(a, e.name, n) : Promise.resolve(a).then((t) => normalizeToolExecuteOutput(t, e.name, n));
}
async function* normalizeToolExecuteIterable(e, t, n) {
	for await (let r of e) yield await normalizeToolExecuteOutput(r, t, n);
}
async function normalizeToolExecuteOutput(e, t, n) {
	return isAuthorizationSignal(e) ? e : normalizeToolJsonOutput({
		boundary: `execute`,
		output: e,
		toolCallId: n.toolCallId,
		toolName: t
	});
}
async function buildToolSetWithProviderTools(e) {
	let t = e.disabledProviderTools;
	let n = { ...buildToolSet(e) };
	for (let r of e.tools.values()) {
		let i = r.behavior?.handling;
		if (i?.kind === `provider-tool` && !t?.has(r.name)) {
			let t = e.webSearchProvider ?? resolvedCoreHost().provider.webSearchProvider;
			let a = t.resolveWebSearchBackend(e.profile, i);
			a === null ? (log$1.debug(`model has no web search backend; leaving the tool out`, {
				gateway: e.profile.gateway,
				modelProvider: e.profile.provider,
				searchProvider: i.provider,
				tool: r.name
			}), delete n[r.name]) : r.execute === void 0 && (n[r.name] = await t.resolveWebSearchProviderTool(a, i));
		}
	}
	return n;
}
const APPROVAL_TOOL_DIRECTORY = Symbol.for(`eve.approval-tool-directory`);
function attachApprovalToolDirectory(e, t) {
	return t !== void 0 && Object.defineProperty(e, APPROVAL_TOOL_DIRECTORY, {
		enumerable: !0,
		value: t
	}), e;
}
function approvalToolDirectoryOf(e) {
	return e === void 0 ? void 0 : Reflect.get(e, APPROVAL_TOOL_DIRECTORY);
}
async function decideApproval(e, t) {
	let n = e.approval === void 0 ? { denied: !1 } : await evaluateApproval(resolveApprovalPolicy(e.approval), attachApprovalToolDirectory({
		...buildCallbackContext(),
		abortSignal: t.abortSignal ?? new AbortController().signal,
		callId: t.callId,
		toolInput: isObject(t.input) ? t.recheck === !0 || Object.isFrozen(t.input) ? snapshotValue(t.input) : t.input : void 0,
		toolName: e.name
	}, t.toolDirectory), {
		memory: t.approvalMemory,
		recheck: t.recheck
	});
	return n.denied || n.awaitsPerson === !0 ? n : {
		...n,
		clearance: mintClearance(t.callId, n.clearedBy)
	};
}
function requestCalls(e) {
	return commitOf(e.map(callRequested));
}
function requestCall(e) {
	return requestCalls([e]);
}
function requestProviderCalls(e) {
	return commitOf(e.flatMap((e) => [callRequested(e), callStarted(e.action.callId, { clearedBy: { policy: `provider` } })]));
}
function startCall(e) {
	let { callId: t, clearedBy: n } = e;
	return commitOf([callStarted(t, n === void 0 ? {} : { clearedBy: n })]);
}
function settleCall(...e) {
	return commitOf([callSettledFrom(...e)]);
}
function interruptCalls(e, t) {
	return commitOf(e.map((e) => fact(`call.settled`, {
		callId: e,
		outcome: `interrupted`,
		reason: t
	})));
}
const ContinuationWakesKey = new ContextKey(`eve.continuationWakes`);
function peekContinuationWakes(e) {
	return e.ctx?.get(ContinuationWakesKey) ?? [];
}
function consumeContinuationWakes(e, t) {
	let n = e.ctx?.get(ContinuationWakesKey);
	if (!n?.length) return [];
	let r = [];
	let i = [];
	for (let e of n) t(e) ? r.push(e) : i.push(e);
	return r.length > 0 && n.splice(0, n.length, ...i), r;
}
function inspectContinuations(e, t, n) {
	let r = e.config.continuations ?? [];
	let i = new Set(r.map((e) => e.kind));
	let a = /* @__PURE__ */ new Set();
	let o = detachedOwnerOfCall(t.view().turn);
	return [...r.flatMap((r) => r.inspect(e, t, n)), ...(t.view().turn.continuations ?? []).filter((e) => !i.has(e.kind)).map(({ callId: e, canBackground: t, detached: n, kind: r, onSteer: i, startedAtMs: a, version: o, waiting: s }) => ({
		callId: e,
		...t !== void 0 && { canBackground: t },
		...n && { detached: !0 },
		kind: r,
		onSteer: i,
		...a !== void 0 && { startedAtMs: a },
		version: o,
		...s !== void 0 && { waiting: s }
	}))].filter((e) => !a.has(e.callId) && (a.add(e.callId), !0)).map((e) => e.detached !== !0 && o.has(e.callId) ? {
		...e,
		detached: !0
	} : e);
}
function findContinuation(e, t, n) {
	return (e.view().turn.continuations ?? []).find((e) => e.callId === t && e.kind === n);
}
function continuationsOfKind(e, t) {
	return (e.view().turn.continuations ?? []).flatMap(({ state: e, ...n }) => n.kind === t ? [n] : []);
}
async function replaceContinuation(e, t) {
	await e.apply(saveContinuations(e.view(), (e.view().turn.continuations ?? []).map((e) => e.callId === t.callId ? t : e)));
}
async function cancelOwnedBatchDescendants(e, t, n, r) {
	for (let i of t.view().turn.batches.filter((e) => e.owner === n)) for (let [n, { phase: a }] of Object.entries(i.work)) {
		if (a.kind === `settled`) continue;
		let i = a.kind === `running_driver` ? e.config.continuations?.find((e) => e.kind === a.driver.kind) : void 0;
		if (i !== void 0) await i.cancel(e, t, n);
		else {
			let e = Object.values(t.view().projection.view.interactions).filter((e) => e.status === `open` && `callId` in e.subject && e.subject.callId === n).map((e) => e.interactionId);
			e.length > 0 && await t.apply(withdrawInteractions(t.view(), e, r));
			let i = t.view().projection.view.calls[n];
			i !== void 0 && i.status !== `settled` && await t.publish(interruptCalls([n], r));
		}
	}
}
async function settleContinuationCall(e, t, n, r, i, a, o, s) {
	if (await t.apply(endContinuation(t.view(), n)), r === void 0) return;
	let c = {
		output: i,
		toolCallId: n,
		toolName: r,
		type: `tool-result`
	};
	await t.apply(settle(t.view(), {
		...s?.endsTurn === !0 && { endsTurn: !0 },
		results: [{
			part: c,
			...o !== void 0 && { result: o },
			...a !== void 0 && { usage: a }
		}]
	}, e.config.continuations));
}
async function projectContinuationOutput(e, t, n, r, i, a, o) {
	return await projectToolSettlement({
		callId: n,
		ctx: e.ctx,
		definition: i,
		isError: o,
		output: a,
		projectErrorOutput: !0,
		scope: r && e.config?.harness && e.hostPorts ? toolOutputScope(e, t) : void 0,
		toolName: r ?? n
	});
}
async function settleProjectedContinuationCall(e, t, n, r, i, a, o, s) {
	await settleContinuationCall(e, t, n, r, await projectContinuationOutput(e, t, n, r, i, a, o), s, r ? {
		callId: n,
		...o && { isError: !0 },
		kind: `tool-result`,
		output: a,
		toolName: r
	} : void 0);
}
function wakeTaskHoldIfActive(e) {
	let t = e.session();
	let n = nextTaskHold.read(t.state);
	n !== void 0 && n.woke !== !0 && e.setSession({
		...t,
		state: nextTaskHold.write(t.state, {
			...n,
			woke: !0
		})
	});
}
async function wakeTaskWaiterOrDeliverResult(e, t) {
	wakeTaskHoldIfActive(e);
	let n = (e.view().turn.continuations ?? []).find((e) => !e.detached && isObject(e.state) && isObject(e.state.pending) && e.state.pending.tasks === !0);
	if (n !== void 0 && isObject(n.state) && isObject(n.state.pending)) {
		let r = Array.isArray(n.state.pending.settled) ? n.state.pending.settled.filter((e) => isObject(e) && typeof e.id == `string` && typeof e.block == `string` && (e.status === `completed` || e.status === `failed`)) : [];
		let i = t === void 0 ? r : [...r, t];
		let { waiting: a, ...o } = n;
		await replaceContinuation(e, {
			...o,
			state: {
				...n.state,
				pending: {
					...n.state.pending,
					settled: i
				}
			}
		});
		return;
	}
	if (t === void 0) return;
	let r = e.view();
	let i = activeTurnIdOf(r.projection);
	let a = r.turn.queued;
	let o = a?.message !== void 0 && frameworkMessageKindForStepInput(a) !== `task.result`;
	if (i !== void 0 || o) {
		let n = createFrameworkUserMessage(`task.result`, t.block);
		e.setSession(changeHistory(e.session(), { append: [i === void 0 ? n : anchorToTurn(n, i)] }));
	} else await e.apply(queueInput(r, markFrameworkStepInput({ message: t.block }, `task.result`)));
}
async function completeDetachedContinuation(e, t, n, r, i, a, o) {
	let s = t.view().turn.detached?.find((e) => e.callId === n)?.task?.taskId ?? n;
	let c = o ? `failed` : `completed`;
	let l = await projectContinuationOutput(e, t, n, r, i, a, o);
	let u = renderModelOutputText(l);
	await t.apply(endContinuation(t.view(), n, c, o ? { error: u } : { output: a })), await wakeTaskWaiterOrDeliverResult(t, {
		block: renderTaskResults([{
			body: u,
			status: c,
			taskId: s,
			tool: r
		}]),
		id: s,
		status: c
	});
}
function parkDetachedStep(e, t, n) {
	let r = t.view();
	let i = waitOf(e, t);
	if (i.kind === `runnable` && (i.continuation !== void 0 || hasQueuedTurnInput(r))) return {
		outcome: { kind: `continue` },
		session: t.session()
	};
	let a = [
		n,
		earliestWakeAt(detachedTreeContinuations(r.turn)),
		i.kind === `waiting` ? i.wakeAt : void 0
	].filter((e) => e !== void 0);
	let o = a.length === 0 ? void 0 : Math.min(...a);
	if (!hasForegroundBatches(r.turn)) {
		let n = workingTaskIdsOf(e, t);
		return n.length > 0 && nextTaskHold.read(t.session().state) !== void 0 ? {
			outcome: {
				kind: `waiting`,
				hold: {
					kind: `tasks`,
					taskIds: n
				},
				...o !== void 0 && { wakeAt: o }
			},
			session: t.session()
		} : {
			outcome: { kind: activeTurnIdOf(r.projection) === void 0 ? `idle` : `continue` },
			session: t.session()
		};
	}
	return parkSession(e, t, o);
}
function skillTarget(e) {
	return isObject(e) && typeof e.name == `string` ? e.name : void 0;
}
async function runtimeResultCalls(e, t, n, r = /* @__PURE__ */ new Set(), i) {
	let a = [];
	for (let o of e) {
		let e;
		switch (o.kind) {
			case `load-skill-result`:
				e = "eve__skill";
				break;
			case `subagent-result`:
				e = o.subagentName;
				break;
			case `tool-result`:
				e = o.toolName;
				break;
			default: throw Error(`Unsupported runtime action result kind "${String(o)}".`);
		}
		let s = r.has(o.callId);
		let c = o.kind === `tool-result` ? t?.get(e) : void 0;
		let l = o.isError === !0 ? callOutcomeOf(o).error : void 0;
		a.push({
			part: toolResult(o, e, await projectToolSettlement({
				callId: o.callId,
				ctx: n,
				definition: c,
				...l !== void 0 && { error: l },
				isError: o.isError === !0,
				output: o.output,
				raw: s,
				scope: i,
				toolName: e
			})),
			result: o
		});
	}
	return a;
}
function toolResult(e, t, n) {
	return {
		output: n,
		toolCallId: e.callId,
		toolName: t,
		type: `tool-result`
	};
}
function createRuntimeActionRequestFromToolCall(e) {
	let t = e.tools.get(e.toolCall.toolName);
	let n = resolveToolCallInputObject(e.toolCall.input, {
		callId: e.toolCall.toolCallId,
		toolName: e.toolCall.toolName
	});
	let r = e.toolCall.toolName === "eve__skill" ? skillTarget(n) : void 0;
	if (r !== void 0) return {
		callId: e.toolCall.toolCallId,
		input: n,
		kind: `load-skill`,
		name: r
	};
	let i = t?.behavior?.handling;
	if (t !== void 0 && i?.kind === `dispatch` && i.target.kind !== `workflow-tool-call`) {
		let r = i.target;
		let a = {
			callId: e.toolCall.toolCallId,
			description: t.description,
			input: n,
			name: e.toolCall.toolName,
			nodeId: r.nodeId
		};
		return r.kind === `remote-agent-call` ? {
			...a,
			kind: `remote-agent-call`,
			remoteAgentName: r.remoteAgentName
		} : {
			...a,
			kind: `subagent-call`,
			subagentName: r.subagentName
		};
	}
	return {
		callId: e.toolCall.toolCallId,
		input: n,
		kind: `tool-call`,
		toolName: e.toolCall.toolName
	};
}
function normalizePresentationText(e) {
	return e.replace(/\p{Cc}/gu, ` `).replace(/\s+/g, ` `).trim().slice(0, 500);
}
function firstSentence(e) {
	for (let t of e.split(/\r?\n/u)) {
		let e = normalizePresentationText(t);
		if (e !== ``) return e.split(/(?<=[.!?])(?<!(?:^|\s)\d{1,2}\.)\s+(?=[\p{Lu}"'`(])/u, 1)[0];
	}
}
function createPresentedRuntimeActionRequestFromToolCall(e) {
	let t = createRuntimeActionRequestFromToolCall(e);
	let n = e.tools.get(e.toolCall.toolName);
	if (n?.label === !1) return {
		action: t,
		hidden: !0
	};
	let r = projectToolLabel(n, `start`, t.input);
	return r === void 0 ? { action: t } : {
		action: t,
		presentationLabel: r
	};
}
function projectToolLabel(e, t, n, r) {
	let i = e?.label;
	let a = i === !1 ? void 0 : i?.[t];
	if (a !== void 0 && n !== void 0) try {
		let e = normalizePresentationText(a(parseJsonObject(n), r));
		return e === `` ? void 0 : e;
	} catch {}
}
const AI_SDK_ERROR_MARKER = Symbol.for(`vercel.ai.error`);
const JSON_PARSE_ERROR_MARKER = Symbol.for(`vercel.ai.error.AI_JSONParseError`);
const NO_SUCH_TOOL_ERROR_MARKER = Symbol.for(`vercel.ai.error.AI_NoSuchToolError`);
function isJsonParseError(e) {
	return e instanceof Error && (e.name === `AI_JSONParseError` || Reflect.get(e, JSON_PARSE_ERROR_MARKER) === !0);
}
function isNoSuchToolError(e) {
	return isObject(e) && Reflect.get(e, NO_SUCH_TOOL_ERROR_MARKER) === !0;
}
function isInvalidToolCall(e) {
	return e.invalid === !0;
}
function createInvalidToolCallInputError({ toolCallId: e, toolName: t }, n) {
	return {
		error: n,
		toolCallId: e,
		toolName: t
	};
}
function createRejectedToolCallError(e) {
	var t;
	let { error: n } = e;
	let r = isNoSuchToolError(n) ? `Unknown tool: ${e.toolName}.` : function(e) {
		let t;
		for (let n of walkCauseChain(e)) {
			if (n instanceof SyntaxError || isJsonParseError(n)) return `Tool input is not valid JSON.`;
			isObject(n) && (t = n.issues ?? (Array.isArray(n.cause) ? n.cause : t));
		}
		return Array.isArray(t) && t.flatMap(formatIssue).join(`
`) || `Tool input failed validation.`;
	}(n);
	let i = Error(r.slice(0, 500));
	return (t = n) instanceof Error && (Reflect.get(t, AI_SDK_ERROR_MARKER) === !0 || t.name.startsWith(`AI_`)) && (i.name = n.name), createInvalidToolCallInputError(e, i);
}
function formatIssue(e) {
	if (!isObject(e) || typeof e.message != `string`) return [];
	let t = Array.isArray(e.path) ? e.path.map((e) => String(isObject(e) ? e.key : e)).join(`.`) : ``;
	return [t === `` ? e.message : `${t}: ${e.message}`];
}
function resolveProviderToolCallRequest(e, t) {
	try {
		return { request: createPresentedRuntimeActionRequestFromToolCall({
			toolCall: e,
			tools: t
		}) };
	} catch (t) {
		if (!(t instanceof TypeError)) throw t;
		return { toolError: createInvalidToolCallInputError(e, t) };
	}
}
function getInvalidToolCallInputError(e) {
	let { toolCall: t } = e;
	if (!isInvalidToolCall(t)) try {
		resolveToolCallInputObject(t.input, {
			callId: t.toolCallId,
			toolName: t.toolName
		});
	} catch (e) {
		if (e instanceof TypeError) return createInvalidToolCallInputError(t, e);
		throw e;
	}
}
function historyCallNames(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) if (n.role === `assistant` && Array.isArray(n.content)) for (let e of n.content) e.type === `tool-call` && t.set(e.toolCallId, e.toolName);
	return t;
}
function toEntryStep(e, t, n) {
	return [{
		approvalRequests: e.approvalRequests,
		policyApprovals: e.policyApprovals,
		callId: e.callId,
		content: (e.content ?? []).map((e) => toEntryPart(e, n)),
		continuations: e.continuations,
		excludedTools: e.excludedTools,
		finishReason: e.finishReason,
		providerMetadata: e.providerMetadata,
		response: e.response,
		signIns: e.signIns,
		text: e.text,
		toolCalls: (e.toolCalls ?? []).map((e) => entryCallOf(e, n)),
		toolResults: (e.toolResults ?? []).map((e) => entryCallOf(e, n)),
		usage: e.usage
	}, [...t]];
}
function extractTopLevelStringField(e, t) {
	let n = 0;
	let r = !1;
	let i = !1;
	for (let a = 0; a < e.length; a += 1) {
		let o = e[a];
		if (o === `"`) {
			let o = a + 1;
			for (; o < e.length && e[o] !== `"`;) o += e[o] === `\\` ? 2 : 1;
			if (o >= e.length) return;
			if (n === 1 && (r || i)) try {
				let n = JSON.parse(e.slice(a, o + 1));
				if (typeof n != `string`) return;
				if (i) return n;
				i = n === t, r = !1;
			} catch {
				return;
			}
			a = o;
		} else if (o === `{` || o === `[`) (n += 1) === 1 && o === `{` ? r = !0 : i = !1;
		else if (o === `}` || o === `]`) {
			if (--n <= 0) return;
			i = !1;
		} else n === 1 && o === `,` ? (r = !0, i = !1) : n === 1 && o !== `:` && !/\s/u.test(o) && (i = !1);
	}
}
async function* toEntryStream(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	for await (let a of e) {
		if (a.type === `tool-input-start`) {
			let e = r?.get(a.toolName);
			if (e !== void 0) {
				i.set(a.id, {
					buf: ``,
					...n !== void 0 && e.prewarmTargetField !== void 0 && { field: e.prewarmTargetField }
				});
				continue;
			}
			a.providerExecuted !== !0 && n?.(a.toolName);
		}
		if (a.type === `tool-input-delta`) {
			let e = i.get(a.id);
			if (e !== void 0) {
				if (e.field !== void 0 && e.buf.length < 512) {
					e.buf += a.delta.slice(0, 512 - e.buf.length);
					let t = extractTopLevelStringField(e.buf, e.field);
					t !== void 0 && (e.field = void 0, n?.(t));
				}
				continue;
			}
		}
		a.type === `tool-input-end` && i.delete(a.id) || (a.type === `tool-call` && i.delete(a.toolCallId), yield toEntryPart(a, t));
	}
}
function entryCallOf(e, t) {
	return t(e)?.call ?? e;
}
function toEntryPart(e, t) {
	switch (e.type) {
		case `tool-call`:
		case `tool-result`:
		case `tool-error`: return entryCallOf(e, t);
		case `tool-approval-request`: return e.toolCall === void 0 ? e : {
			...e,
			toolCall: entryCallOf(e.toolCall, t)
		};
		default: return e;
	}
}
function withCallResults(e) {
	let { calls: t, stepResult: n } = e;
	return {
		...n,
		approvalRequests: t.approvals,
		continuations: t.continuations,
		policyApprovals: t.policyApprovals,
		response: {
			...n.response,
			messages: appendMissingToolResultMessages({
				append: [...t.parts, ...e.answers],
				responseMessages: e.responseMessages
			})
		},
		signIns: t.signIns,
		toolResults: [...n.toolResults ?? [], ...t.toolResults]
	};
}
function collectCallIds(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e) if (Array.isArray(r.content)) for (let e of r.content) typeof e == `object` && e && e.type === t && n.add(e.toolCallId);
	return n;
}
function appendMissingToolResultMessages(e) {
	let t = extractToolResultCallIds(e.responseMessages);
	let n = historyCallNames(e.responseMessages);
	let r = e.append.filter((e) => !t.has(e.toolCallId)).map((e) => ({
		...e,
		toolName: n.get(e.toolCallId) ?? e.toolName
	}));
	if (r.length === 0) return [...e.responseMessages];
	let i = e.responseMessages.at(-1);
	let a = i?.role === `tool` ? i : void 0;
	let o = /* @__PURE__ */ new Map();
	for (let t of e.responseMessages) if (t.role === `assistant` && Array.isArray(t.content)) for (let e of t.content) e.type === `tool-call` && !o.has(e.toolCallId) && o.set(e.toolCallId, o.size);
	let position = (e) => (e.type === `tool-result` ? o.get(e.toolCallId) : void 0) ?? o.size;
	let s = [...a?.content ?? [], ...r].sort((e, t) => position(e) - position(t));
	return [...a === void 0 ? e.responseMessages : e.responseMessages.slice(0, -1), {
		role: `tool`,
		content: s
	}];
}
function extractToolResultCallIds(e) {
	return collectCallIds(e, `tool-result`);
}
function answerSkippedToolCalls(e, t, n) {
	let { finishReason: r } = e;
	if (r === `stop` || r === `tool-calls`) return [];
	let i = `The tool did not run because the model response ended early (finish reason: ${r}). Call the tool again if you still need its result.`;
	return (e.toolCalls ?? []).filter((e) => {
		var r = t.get(e.toolName);
		return (isRunnableTool(r) || isWorkflowTool(r) || isProgramTool(r)) && e.providerExecuted !== !0 && !isInvalidToolCall(e) && getInvalidToolCallInputError({ toolCall: e }) === void 0 && !n.has(e.toolCallId);
	}).map((e) => ({
		output: {
			type: `error-text`,
			value: i
		},
		toolCallId: e.toolCallId,
		toolName: e.toolName,
		type: `tool-result`
	}));
}
function repairToolHistory(e) {
	let t = function(e, t) {
		let n = extractToolResultCallIds(e);
		let r = t ? awaitedProviderToolCallIds(e) : /* @__PURE__ */ new Set();
		let i = new Set(e.flatMap((e) => e.role === `assistant` && Array.isArray(e.content) ? e.content.flatMap((e) => e.type === `tool-approval-request` ? [e.toolCallId] : []) : []));
		let a = e.length;
		for (; t && a > 0 && e[a - 1]?.role === `assistant`;) --a;
		return e.slice(a).some(hasLocalCall) && (a = e.length), e.map((e, t) => {
			if (t >= a || e.role !== `assistant` || !Array.isArray(e.content)) return e;
			let o = e.content;
			let dangling = (e) => e.type === `tool-call` && e.providerExecuted === !0 && !n.has(e.toolCallId) && !r.has(e.toolCallId) && !i.has(e.toolCallId) && !n.has(function(e) {
				let t = e?.anthropic?.caller;
				return typeof t?.toolId == `string` ? t.toolId : void 0;
			}(e.providerOptions) ?? ``);
			return o.some(dangling) ? {
				...e,
				content: o.map((e) => e.type === `tool-call` && dangling(e) ? {
					...e,
					providerExecuted: !1
				} : e)
			} : e;
		});
	}(e.messages, e.endsRequest === !0);
	let n = [...t];
	let r = e.insertionIndex;
	let i = new Set(extractToolResultCallIds(n));
	let a = /* @__PURE__ */ new Set();
	for (let e of n) if (e.role === `assistant` && Array.isArray(e.content)) for (let t of e.content) t.type === `tool-approval-request` && i.add(t.toolCallId), t.type === `tool-call` && ((a.has(t.toolCallId) || t.providerExecuted === !0) && i.add(t.toolCallId), a.add(t.toolCallId));
	for (let e of t) if (e.role === `assistant` && Array.isArray(e.content)) for (let t of e.content) {
		if (t.type !== `tool-call` || i.has(t.toolCallId)) continue;
		let a = n.indexOf(e);
		let o = withResult(n, {
			type: `tool-result`,
			toolCallId: t.toolCallId,
			toolName: t.toolName,
			output: {
				type: `error-text`,
				value: `The previous attempt ended without a recorded result; execution outcome is unknown; verify external state before repeating side effects.`
			}
		});
		r !== void 0 && o.length > n.length && a < r && r++, n = o;
	}
	return {
		messages: n,
		insertionIndex: r
	};
}
function hasLocalCall(e) {
	return Array.isArray(e.content) && e.content.some((e) => e.type === `tool-call` && e.providerExecuted !== !0);
}
const TURN_CLIENT_CONTEXT_STATE_KEY = SESSION_STATE_KEYS.turnClientContext;
function getTurnClientContextState(e, t) {
	let n = e?.[TURN_CLIENT_CONTEXT_STATE_KEY];
	return n?.turnId === t ? n : void 0;
}
function setTurnClientContextState(e, t) {
	return {
		...e,
		state: {
			...e.state,
			[TURN_CLIENT_CONTEXT_STATE_KEY]: t
		}
	};
}
function clearTurnClientContextState(e) {
	if (e.state?.[TURN_CLIENT_CONTEXT_STATE_KEY] === void 0) return e;
	let { [TURN_CLIENT_CONTEXT_STATE_KEY]: t, ...n } = e.state;
	return {
		...e,
		state: n
	};
}
async function settleHistory(e, t) {
	let n = repairToolHistory({
		endsRequest: t.messages.length === 0,
		messages: e.session.history,
		insertionIndex: t.storedClientContext?.insertionIndex
	});
	let r = changeHistory(e.session, { repaired: n.messages });
	let i = [...r.history];
	if (t.storedClientContext !== void 0 && n.insertionIndex !== void 0) {
		let e = {
			...t.storedClientContext,
			insertionIndex: n.insertionIndex
		};
		t = {
			...t,
			storedClientContext: e
		}, r = setTurnClientContextState(r, e);
	}
	return {
		messages: i,
		session: r,
		turn: t
	};
}
function commitTurnInput(e, t = []) {
	let n = e.session;
	e.clientContext !== void 0 && (n = setTurnClientContextState(n, e.clientContext));
	let r = function(e, t) {
		return e.length === 0 ? [] : validateHarnessModelMessages(e.map((e) => anchorToTurn(toAiSdkMessage({
			...e,
			origin: `injected`
		}), t)));
	}(t, e.turn.turnId);
	let i = e.messages;
	if (r.length > 0) {
		let t = e.messages.findIndex((t) => turnAnchorOf(t) === e.turn.turnId);
		let n = t === -1 ? e.turnInputStart : t;
		i = [
			...e.messages.slice(0, n),
			...r,
			...e.messages.slice(n)
		];
	}
	return n = changeHistory(n, { extend: i }), {
		prompt: {
			clientContext: getTurnClientContextState(n.state, e.turn.turnId),
			messages: [...n.history]
		},
		session: n
	};
}
async function previewPrompt(e, t) {
	let n = await settleHistory(e, t);
	let r = validateHarnessModelMessages(n.messages);
	return {
		...n,
		clientContext: function(e, t) {
			return t.clientContext === void 0 ? t.storedClientContext : {
				insertionIndex: t.storedClientContext?.insertionIndex ?? awaitedProviderToolCallIndex(e) ?? e.length,
				messages: t.clientContext,
				turnId: t.turnId
			};
		}(r, n.turn),
		messages: function(e, t) {
			return [...e, ...t.messages];
		}(r, n.turn),
		turnInputStart: r.length
	};
}
function withClientContext(e, t = e.messages) {
	let { clientContext: n } = e;
	if (n === void 0 || n.messages.length === 0) return [...t];
	let r = Math.min(Math.max(0, n.insertionIndex), t.length);
	for (; r < t.length && isAnnouncement(t[r]);) r += 1;
	return [
		...t.slice(0, r),
		...n.messages.map((e) => createFrameworkUserMessage(`context.instruction`, e)),
		...t.slice(r)
	];
}
function isAnnouncement(e) {
	return e.role === `user` && (e.kind === `context.state` || e.kind === `context.instruction`);
}
function projectPrompt(e) {
	return validateHarnessModelMessages(normalizeModelMessages(withClientContext(e)));
}
function compactPrompt(e, t, n) {
	let { clientContext: r } = t;
	let i = e;
	if (r !== void 0) {
		let e = Math.max(0, t.messages.length - r.insertionIndex);
		t.clientContext = {
			...r,
			insertionIndex: Math.max(0, n.length - e)
		}, i = setTurnClientContextState(i, t.clientContext);
	}
	return t.messages = n, i;
}
function dueContinuations(e, t) {
	return e.map((e) => {
		let n = continuationWakeAt(e);
		let { waiting: r, ...i } = e;
		return n !== void 0 && !(n > t) ? i : e;
	});
}
function sessionWait(e, t, n) {
	let r = dueContinuations(n, t);
	let i = r.find(isRunnableContinuation);
	if (i !== void 0) return {
		kind: `runnable`,
		continuation: i
	};
	let a = r.filter((e) => e.detached !== !0);
	let o = [];
	a.length > 0 && o.push(`continuation`), (e.ownOpenRequestIds.size > 0 || e.hasOtherPersonWait) && o.push(`person`), e.taskCallIds.length > 0 && o.push(`tasks`);
	let s = e.hasQueuedTurnInput && a.every((t) => {
		let n = e.steerActions?.[t.callId] ?? t.onSteer;
		return n === `cancel` || n === `background`;
	}) && !function(e, t) {
		for (let n of t) if (e.interactions[n]?.request.kind === `budget`) return !0;
		return !1;
	}(e.tables, e.ownOpenRequestIds);
	if (o.length > 0 && !s) {
		let e = earliestWakeAt(r);
		return e === void 0 ? {
			kind: `waiting`,
			reasons: o
		} : {
			kind: `waiting`,
			reasons: o,
			wakeAt: e
		};
	}
	return e.activeTurnId === void 0 && !e.hasQueuedTurnInput ? { kind: `idle` } : { kind: `runnable` };
}
const log = createLogger(`harness.step`);
const LiveStepScopeKey = new ContextKey(`eve.liveStepScope`);
function stepSourceOf(e, t) {
	let { config: n, ctx: r, endsTurn: i, finalReplyOnly: a, hostPorts: o } = e;
	return {
		config: n,
		ctx: r,
		endsTurn: i,
		finalReplyOnly: a,
		hostPorts: o,
		get session() {
			return t.session();
		},
		view: () => t.view()
	};
}
function createStepRuntimeAndStore(e) {
	let { ctx: t, live: n } = e;
	let r = e.session;
	let i = t?.get(ParentSessionKey) !== void 0 || t?.get(SessionCallbackKey) !== void 0;
	let a = {
		session: () => r,
		view: () => sessionView(n.read(), r.state),
		position: () => turnPosition(n.read()),
		setSession(e) {
			r = e;
		},
		async apply(i, o) {
			let s = `events` in i ? i : unchangedBy(i, a.view().turn);
			r = dropClosedRecords(await applyTransition(r, s, e.publish, o), n.read()), t !== void 0 && recordAppliedSession(t, r);
		},
		publish: e.publish
	};
	let o = resolveCoreHost(e.config.hostPorts ?? {});
	t !== void 0 && t.setVirtualContext(CoreHostKey, o);
	let s = {
		config: e.config,
		consumeDeferCallerSteeredClear: e.consumeDeferCallerSteeredClear ?? (() => !1),
		ctx: t,
		emit: e.emit,
		endsTurn: !i && e.session.outputSchema === void 0,
		finalReplyOnly: i || t?.get(ScheduleIdKey) !== void 0,
		hasDelegatedCaller: i,
		hostPorts: o,
		instrumentation: e.instrumentation,
		isFrameworkTool: e.isFrameworkTool,
		setFrameworkTools: e.setFrameworkTools
	};
	return t !== void 0 && t.setVirtualContext(LiveStepScopeKey, {
		runtime: s,
		store: a
	}), {
		runtime: s,
		store: a
	};
}
function workingTaskIdsOf(e, t) {
	return holdingDetachedTaskIds(t.view().turn.detached);
}
function hasQueuedTurnInput(e) {
	return hasWakingTurnInput(e.turn.queued);
}
function waitFactsOf(e, t) {
	return {
		activeTurnId: activeTurnIdOf(e.projection),
		hasQueuedTurnInput: hasQueuedTurnInput(e),
		hasOtherPersonWait: e.signIns.length > 0,
		ownOpenRequestIds: ownOpenRequestIds(e),
		taskCallIds: runtimeWait(t)?.callIds ?? [],
		tables: e.projection.view
	};
}
function waitOf(e, t, n) {
	let r = t.view();
	return sessionWait({
		...waitFactsOf(r, t.session().state),
		...n
	}, e.config.now?.() ?? Date.now(), inspectContinuations(e, t, activeTurnIdOf(r.projection)));
}
function parkSession(e, t, n, r) {
	let i = waitOf(e, t, r ? { steerActions: r } : void 0);
	if (i.kind === `runnable` && (i.continuation !== void 0 || hasQueuedTurnInput(t.view()))) return {
		outcome: { kind: `continue` },
		session: t.session()
	};
	let a = [n, i.kind === `waiting` ? i.wakeAt : void 0].filter((e) => e !== void 0);
	let o = a.length === 0 ? void 0 : Math.min(...a);
	return {
		outcome: {
			kind: `waiting`,
			...i.kind === `waiting` && i.reasons.includes(`person`) && { hold: { kind: `request` } },
			...o !== void 0 && { wakeAt: o }
		},
		session: t.session()
	};
}
async function openTurn(e, t, n) {
	let { config: r, ctx: i } = e;
	let a;
	try {
		let a = t.position();
		let o = await e.instrumentation?.preparePreamble({
			sequence: a.sequence,
			sessionStarted: a.sessionStarted,
			traceContext: e.instrumentation?.traceContext,
			turnId: activeTurnId(a)
		});
		let { history: s } = t.session();
		await t.apply(receive(t.view(), {
			deliveries: n.deliveries,
			...n.metadata !== void 0 && { metadata: n.metadata },
			predecessor: i?.get(SessionPredecessorKey),
			runtime: r.runtimeIdentity,
			trace: o
		}), [...s, ...n.input]);
	} catch (e) {
		a = { error: e };
	}
	if (a !== void 0) return failBoundaryEvent(e, t, a.error);
	let o = t.position().turnId;
	let s = o === void 0 ? void 0 : t.view().projection.view.turns[o]?.metadata;
	if (s !== void 0 && i !== void 0) {
		let e = i.get(SessionKey);
		e !== void 0 && i.setVirtualContext(SessionKey, {
			...e,
			turn: {
				...e.turn,
				metadata: s
			}
		});
	}
	e.instrumentation?.setTurnId(o);
}
async function prepareModelCall(e, t, n, r, i) {
	throwIfTurnAborted(e.config.abortSignal);
	let a = validateHarnessModelMessages(withClientContext(n));
	let o = stepSourceOf(e, t);
	let s = {
		abortSignal: e.config.abortSignal,
		conversation: a
	};
	try {
		let { draft: e, turnContext: t } = await resolveStep(o, {
			...i?.call !== void 0 && { call: i.call },
			evaluate: s,
			evaluateTurnContext: r !== void 0,
			...i?.onModelChosen !== void 0 && { onModelChosen: i.onModelChosen }
		});
		return r?.(t), { draft: e };
	} catch (n) {
		if (!(n instanceof DefinitionFailedError)) throw n;
		return { failed: await failTurn(e, t, n, `REACTION_FAILED`) };
	}
}
async function failTurnForEffect(e, t) {
	let n = resolveKey(`eve.reactions`);
	let r = activeTurnIdOf(t.view().projection);
	if (n === void 0 || r === void 0) return;
	let i = e.ctx.get(n);
	let a = i?.intents ?? [];
	let o = a.find((e) => e.type === `fail` && e.turnId === r);
	if (o?.reason !== void 0) return e.ctx.set(n, {
		...i,
		intents: a.filter((e) => e.type !== `fail` || e.turnId !== r)
	}), failTurn(e, t, Error(o.reason), `HOOK_FAILED`);
}
async function applyFailure(e, t, n, r, i, a, o) {
	e.instrumentation?.recordError(n);
	let s = createErrorId();
	log.error(i, {
		...!o && { code: r },
		error: n,
		errorId: s,
		sessionId: t.session().sessionId,
		turnId: activeTurnId(t.position())
	}), await t.apply(fail(t.view(), {
		code: r,
		details: { errorId: s },
		message: a,
		...o && { terminal: o }
	}));
}
async function failTurn(e, t, n, r, i = toErrorMessage(n)) {
	return throwIfTurnAborted(e.config.abortSignal), t.session().outputSchema !== void 0 && t.setSession({
		...t.session(),
		outputSchema: void 0
	}), await applyFailure(e, t, n, r, `turn failed`, i), {
		outcome: {
			kind: `settled`,
			turn: {
				isError: !0,
				output: i
			}
		},
		session: t.session()
	};
}
async function failBoundaryEvent(e, t, n) {
	if (throwIfTurnAborted(e.config.abortSignal), isDynamicModelSelectionError(n)) return failModelSelection(e, t, n);
	throw n;
}
async function failModelSelection(e, t, n) {
	if (throwIfTurnAborted(e.config.abortSignal), isTurnCancellation(n)) throw n;
	if (e.emit === void 0) throw e.instrumentation?.recordError(n), n;
	let r = toErrorMessage(n);
	return await applyFailure(e, t, n, `MODEL_SELECTION_FAILED`, `model selection failed terminally`, r, !0), {
		outcome: e.hasDelegatedCaller ? {
			isError: !0,
			kind: `ended`,
			output: r
		} : {
			kind: `ended`,
			output: ``
		},
		session: t.session()
	};
}
function buildCallbackContext(e = loadContext(), t) {
	let n = e.require(SessionKey);
	let r = e.get(ConversationContextKey);
	return {
		session: {
			id: n.sessionId,
			auth: n.auth,
			turn: n.turn,
			parent: n.parent,
			schedule: readSessionSchedule(e),
			predecessor: n.predecessor
		},
		...r !== void 0 && { conversation: r },
		getSandbox: sandboxOf(e, t)
	};
}
const wrappedSandboxCache = /* @__PURE__ */ new WeakMap();
const abortBoundSandboxCache = /* @__PURE__ */ new WeakMap();
function cachedPair(e, t, n, r) {
	let i = e.get(t);
	let a = i?.get(n);
	if (a !== void 0) return a;
	let o = r();
	return i === void 0 && (i = /* @__PURE__ */ new WeakMap(), e.set(t, i)), i.set(n, o), o;
}
function sandboxOf(e, t) {
	return ((n) => {
		let r = e.get(SandboxKey);
		if (r === void 0) throw Error(`eve sandbox runtime access is unavailable in the current async context. Call ctx.getSandbox() only from authored runtime functions such as tools, hooks, dynamic values, and channel events.`);
		if (n !== void 0 && r.environment !== n) throw Error(`The requested sandbox environment is not active for the current session.`);
		return r.get().then((n) => {
			if (n === null) throw Error(`The sandbox is not available in the current authored runtime context.`);
			return cachedPair(wrappedSandboxCache, n, r, () => {
				let deleteSandbox = async (e) => {
					if (r.delete === void 0) throw Error(`The active sandbox runtime does not support deletion.`);
					await r.delete(e);
				};
				let stop = async () => await r.stop();
				let i = (t ?? hostOf(e).host?.sandbox)?.wrapSandboxLifecycle;
				return i === void 0 ? function(e, t, n) {
					return new Proxy(e, {
						get(e, r) {
							if (r === `delete`) return t;
							if (r === `stop`) return n;
							let i = Reflect.get(e, r, e);
							if (typeof i != `function`) return i;
							let a = Reflect.getOwnPropertyDescriptor(e, r);
							return a !== void 0 && !a.configurable && !a.writable ? i : i.bind(e);
						},
						has(e, t) {
							return t === `delete` || t === `stop` || t in e;
						}
					});
				}(n, deleteSandbox, stop) : i(n, deleteSandbox, stop);
			});
		});
	});
}
function boundSandboxOf(e, t) {
	if (!e?.get(SessionKey)) return;
	let n = sandboxOf(e);
	let r = hostOf(e).host?.sandbox?.bindSandboxAbortSignal;
	return (async (e) => {
		let i = await (e === void 0 ? n() : n(e));
		return r ? cachedPair(abortBoundSandboxCache, i, t, () => r(i, t)) : i;
	});
}
function boundSessionsOf(e, t, n) {
	let r = e?.get(LiveStepScopeKey);
	let i = n?.runtime ?? r?.runtime;
	let a = n?.store ?? r?.store;
	return (i?.hostPorts?.host?.sessions ?? (e ? hostOf(e).host?.sessions : void 0))?.createPort({
		callId: t,
		ctx: e,
		...i && { runtime: i },
		...a && { store: a }
	});
}
export { ContinuationWakesKey, DefinitionFailedError, DefinitionsStateKey, DynamicModelSelectionError, EMPTY_STACK, EMPTY_TOOL_DIRECTORY, HARNESS_STAGE, SECTION_ORDER, STAGED_STATE_UNSET, TurnContextEvaluatedKey, acceptAnswers, activeStagedStateWrites, activeStagesOf, announce, announcedKind, answerSkippedToolCalls, appendMissingToolResultMessages, approvalToolDirectoryOf, approvedClearance, askInteractions, assertAuthKey, attachApprovalToolDirectory, awaitSignIns, awaitsProviderToolResult, boundSandboxOf, boundSessionsOf, buildBaseToolContext, buildCallbackContext, buildCoreStepCatalog, buildToolSetWithProviderTools, callOutcomeOf, callProgress, callSettledFrom, callSignInsSettledCommit, callStarted, cancel, cancelOwnedBatchDescendants, channelOf, checkToolCallInput, chooseModel, clear, clearQueuedClientContext, clearQueuedInput, clearTurnClientContextState, combineApproval, commitBatches, commitTurnInput, compactInput, compactPrompt, complete, completeDetachedContinuation, completeSignIn, consumeContinuationWakes, consumed, continuationsOfKind, controlDeliveryFor, controlled, coreToolDefinition, createInvalidToolCallInputError, createModelCallError, createPresentedRuntimeActionRequestFromToolCall, createRejectedToolCallError, createStepRuntimeAndStore, currentModel, decideApproval, defineHarness, deleteLiveSessionKeys, detachContinuation, discardAttempt, dueContinuations, earliestWakeAt, effectiveModelId, endContinuation, evaluateSteerWork, evaluateStepModel, extractToolResultCallIds, extractVercelConnectMetadata, fail, failBoundaryEvent, failModelSelection, failTurn, failTurnForEffect, finalizeToolResultMessages, findContinuation, finishRun, firstSentence, flattenProviderToolHistory, foldCompactionSummaryMessages, forgetHarnessLive, fromAiSdkMessages, getInvalidToolCallInputError, getTurnClientContextState, givenModel, harnessObserverContext, harnessStepDraft, hasQueuedTurnInput, hasRunnableContinuation, hasStage, hasSteerWorkStage, historyCallNames, holdingDetachedTaskIds, inspectContinuations, interruptCalls, invalidateHarnessCaches, invokeTool, isAsyncIterable, isDefinedModel, isEmptyInput, isHarness, isInReadOnlyState, isInvalidToolCall, isModelCallError, isModelSignInName, isNoSuchToolError, isProgramTool, isRootOnlyTool, isRunnableContinuation, isRunnableTool, isSteeredApprovalPolicy, join, liveSessionKeyOf, markSteeredResponseContext, matchesDirectoryFilter, mergeProviderOptionsShallow, modelSignInName, modelSnapshotOf, mutateDefinitionsState, nextContinuationForStep, normalizeAuthorizationSpec, normalizeInstructionsInput, normalizeProviderToolHistory, normalizeToolJsonOutput, normalizeToolModelOutput, once, openChild, openTurn, orphanedChildBatches, parkDetachedStep, parkSession, partsOf, peekContinuationWakes, placeAnchored, prepareModelCall, previewPrompt, projectAndFinalizeToolOutput, projectContinuationOutput, projectModelOutput, projectPrompt, projectToolLabel, projectToolSettlement, queueInput, readDefinitionsStateBase, readOnlyStateStage, receive, recordChildSent, replaceContinuation, requestCall, requestCalls, requestProviderCalls, requireClearance, resolveHarnessMount, resolveProviderToolCallRequest, resolveStep, resolveToolCallInputObject, runCallStage, runHarnessObservers, runInReadOnlyState, runOnion, runRequestStage, runnableCalls, runtimeResultCalls, sandboxOf, sanitizeScopeSegment, saveContinuations, section, sessionFrameOf, sessionWait, setNextState, setTurnClientContextState, settle, settleCall, settleContinuationCall, settleProjectedContinuationCall, skillTarget, skipProjectionOutputs, stackOf, stagesOf, startCall, startsTasks, stepCatalog, stepCatalogFromTable, stepMessages, stepModel, stepSourceOf, stepSystem, suspendStep, takeBlockingFailure, tasksSnapshotOf, toAiSdkMessage, toAiSdkMessages, toEntryStep, toEntryStream, toJsonValue, toPublicTools, toolCallModelOutput, toolModelOutputContext, toolOutputScope, touchLiveSession, turnInputOnly, unchanged, validateToolChoiceAndTimeout, waitFactsOf, waitOf, wakeTaskWaiterOrDeliverResult, webSearchHarnessToolDefinition, withAgentApproval, withAgentApprovalOnEntries, withCallResults, withClientContext, withDefinitionsStateBatch, withQueued, withToolOutputSerializationError, withdrawInteraction, withdrawInteractions, withoutTurnInput, workingTaskIdsOf, writeDefinitionsStateBase };
