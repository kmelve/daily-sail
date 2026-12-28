import { asSchema } from "./@ai-sdk/gateway+[...].mjs";
import { acceptAnswers, approvedClearance, askInteractions, attachApprovalToolDirectory, buildToolSetWithProviderTools, callProgress, cancelOwnedBatchDescendants, checkToolCallInput, continuationsOfKind, createPresentedRuntimeActionRequestFromToolCall, decideApproval, detachContinuation, earliestWakeAt, endContinuation, findContinuation, hasStage, interruptCalls, invokeTool, isAsyncIterable, isInvalidToolCall, isNoSuchToolError, isRunnableTool, parkDetachedStep, parkSession, projectContinuationOutput, projectToolLabel, projectToolSettlement, requestCall, resolveToolCallInputObject, runInReadOnlyState, saveContinuations, settleCall, settleContinuationCall, settleProjectedContinuationCall, skipProjectionOutputs, startCall, stepCatalog, stepSourceOf, suspendStep, toJsonValue as toJsonValue$1, wakeTaskWaiterOrDeliverResult, withToolOutputSerializationError, withdrawInteractions } from "./eve37.mjs";
import { batchContinuations, changeHistory, commitOf, definedFields, detachedOwnerOfCall, transition } from "./eve35.mjs";
import { callRun, runTurn } from "./eve32.mjs";
import { DurableJournalLimitError, TOOL_BRAND, isDelegateRegistration, readResumableContinuationState, registrationOf, registrations, settleResumableStart, withRegistration } from "./eve53.mjs";
import { isObject } from "./eve19.mjs";
import { resolveModelSchema, toModelSchema } from "./eve52.mjs";
import { StepToolProvenanceKey, attachStepToolProvenance } from "./eve115.mjs";
import { toError, toErrorMessage } from "./eve50.mjs";
import { parseJsonValue } from "./eve25.mjs";
import { authorizationPendingAsJsonObject, isAuthorizationPendingModelOutput, isAuthorizationSignal, modelFacingAuthorizationOutput } from "./eve67.mjs";
import { taskRequestKindsFor, throwIfTurnAborted } from "./eve29.mjs";
import { contextScopeValue, contextStorage, hasNativeAsyncContext, rootContextOf, withContextScopeValue } from "./eve6.mjs";
import { createLogger, logError } from "./eve18.mjs";
import { delegatedUsageFact, fact, runRequested, runSettledFacts, runStarted, runUsageRecorded, usageOf } from "./eve58.mjs";
import { withModelCall } from "./eve109.mjs";
import { displayTitle } from "./eve89.mjs";
import { snapshotValue } from "./eve26.mjs";
import { anchorToTurn, createFrameworkUserMessage } from "./eve60.mjs";
import { AuthKey, InitiatorAuthKey, SessionKey, SteeredByKey } from "./eve4.mjs";
import { runWithDetachedAuthSnapshot } from "./eve56.mjs";
import { taintSteeredBy } from "./eve15.mjs";
import { activeTurnIdOf } from "./eve33.mjs";
function toJsonValue(e) {
	return isAuthorizationSignal(e) ? parseJsonValue(authorizationPendingAsJsonObject({ connections: e.challenges.map((e) => e.name) })) : isAuthorizationPendingModelOutput(e) ? parseJsonValue(authorizationPendingAsJsonObject(e)) : parseJsonValue(e === void 0 ? null : e);
}
function createRuntimeToolResultFromValue(e) {
	let t = e.isError === !0 && e.output instanceof Error ? e.output : void 0;
	let n = {
		callId: e.callId,
		kind: `tool-result`,
		output: toolResultOutputToJsonValue({
			output: {
				type: e.isError === !0 ? `error-json` : `json`,
				value: t === void 0 ? e.output : t.message
			},
			toolCallId: e.callId,
			toolName: e.toolName
		}),
		toolName: e.toolName
	};
	return e.isError === !0 ? t === void 0 ? {
		...n,
		isError: !0
	} : {
		...n,
		errorName: t.name,
		isError: !0
	} : n;
}
function createRuntimeToolResultFromStepResult(e) {
	return createRuntimeToolResultFromValue({
		callId: e.toolCallId,
		output: e.output,
		toolName: e.toolName
	});
}
function createRuntimeToolResultFromToolError(e) {
	return createRuntimeToolResultFromValue({
		callId: e.toolCallId,
		isError: !0,
		output: toError(e.error),
		toolName: e.toolName
	});
}
function createToolResultMessagePartFromToolError(e) {
	return {
		type: `tool-result`,
		toolCallId: e.toolCallId,
		toolName: e.toolName,
		output: {
			type: `error-text`,
			value: toError(e.error).message
		}
	};
}
function createRuntimeToolResultFromMessagePart(e, t) {
	return createRuntimeToolResultFromValue({
		callId: e.toolCallId,
		output: toolResultOutputToJsonValue({
			output: e.output,
			toolCallId: e.toolCallId,
			toolName: t
		}),
		toolName: t,
		isError: isToolResultError(e.output)
	});
}
function toolResultOutputToJsonValue(e) {
	return withToolOutputSerializationError({
		boundary: `action.result`,
		toolCallId: e.toolCallId,
		toolName: e.toolName
	}, () => {
		switch (e.output.type) {
			case `text`:
			case `error-text`: return e.output.value;
			case `json`:
			case `error-json`: return toJsonValue(e.output.value);
			case `execution-denied`: return {
				code: `TOOL_EXECUTION_DENIED`,
				message: e.output.reason ?? `Tool execution was denied.`
			};
			case `content`: return toJsonValue(e.output.value);
		}
	});
}
function isToolResultError(e) {
	return e.type === `error-json` || e.type === `error-text` || e.type === `execution-denied`;
}
function resolveApprovalOutcome(e) {
	if (e === void 0) return {
		approved: !1,
		reason: `Ignored because the user continued without responding.`,
		status: `ignored`
	};
	if (e.optionId === `approve`) return {
		approved: !0,
		reason: void 0,
		status: `approved`
	};
	if (e.optionId === `cancel` || e.optionId === `deny`) {
		let t = e.text?.trim();
		return {
			approved: !1,
			reason: t ? `The person asked to approve this call declined it, so it did not run. The person who denied it wrote: ${JSON.stringify(t)}` : "The person asked to approve this call declined it, so it did not run.",
			status: `denied`
		};
	}
	return {
		approved: !1,
		reason: `Invalid approval response.`,
		status: `invalid`
	};
}
function unavailableToolMessage(e, t) {
	return `The tool "${e}" is no longer available, so the call didn't run. If the task still needs it, ${t ? `find an available tool with eve__search and make a new call` : `make a new call with an available tool`}.`;
}
function changedSinceOffered(e, t) {
	return t !== void 0 && e.version !== t.version;
}
function changedToolMessage(e) {
	return `The tool "${e}" changed since it was offered, so the call didn't run. If the task still needs it, request it again.`;
}
function failedCall(e) {
	let { callId: t, message: n, toolName: r } = e;
	return {
		part: {
			output: {
				type: `error-text`,
				value: n instanceof Error ? n.message : n
			},
			toolCallId: t,
			toolName: r,
			type: `tool-result`
		},
		result: createRuntimeToolResultFromValue({
			callId: t,
			isError: !0,
			output: n,
			toolName: r
		})
	};
}
function interruptedCallResult(e, t) {
	switch (e?.outcome) {
		case `completed`: return `This call completed, but its result was lost when the step running it was interrupted.`;
		case `failed`: return `This call failed before the step running it was interrupted.`;
		case `rejected`: return `This call was rejected.`;
		default: return e?.started === !0 ? `The step running this call was interrupted. The call may or may not have taken effect.` : t?.approved === !0 ? `This call was approved, but the step was interrupted before it started.` : `This call did not run.`;
	}
}
function interruptedAttemptNote(e) {
	let t = [...e.values()].filter((e) => e.started && e.name !== ``);
	if (t.length === 0) return;
	let n = t.slice(0, 20).map((e) => {
		let t = e.input === void 0 ? `` : ` ${truncateNotedInput(JSON.stringify(e.input))}`;
		return `- ${e.name}${t}: ${interruptedCallResult(e)}`;
	});
	return t.length > 20 && n.push(`- ${t.length - 20} more calls.`), createFrameworkUserMessage(`execution.retry`, [
		`An infrastructure failure interrupted your previous attempt at this step before its results were saved. It made these tool calls:`,
		...n,
		`Before repeating a call that changes anything outside this conversation, check whether it already took effect.`
	].join(`
`));
}
function truncateNotedInput(e) {
	return e.length <= 500 ? e : `${e.slice(0, 500)}… (truncated)`;
}
const PRE_GEMINI_3_MODEL = /(^|\/)gemini-(?:[12](?:[.-]|$)|pro(?:-vision)?$|robotics-er-1\.5(?:[.-]|$))/i;
const ADAPTIVE_CLAUDE_MODEL = /(?:^|\/)claude-[a-z]+-(?:4[.-](?:[6-9]|[1-9]\d)(?!\d)|[5-9](?:[.-]|$)|\d{2,}(?:[.-]|$))/i;
function lowerCaseOrEmpty(e) {
	return typeof e == `string` ? e.toLowerCase() : ``;
}
function modelIdentity(e) {
	return typeof e == `string` ? {
		provider: `gateway`,
		modelId: e
	} : {
		provider: typeof e.provider == `string` ? e.provider : ``,
		modelId: typeof e.modelId == `string` ? e.modelId : ``
	};
}
function resolveBaseModelProfile(e, t, n) {
	let r = typeof e == `string` ? `gateway` : lowerCaseOrEmpty(e.provider);
	let i = typeof e == `string` ? e : lowerCaseOrEmpty(e.modelId);
	let a = r.split(`.`)[0];
	let o = a === `gateway`;
	let s = o ? i.split(`/`)[0] : a;
	let c = o ? s === `anthropic` : t?.anthropic !== void 0 || r.includes(`anthropic`) || r.includes(`bedrock`) && i.includes(`anthropic`);
	return {
		anthropicAdaptiveThinking: o && c && ADAPTIVE_CLAUDE_MODEL.test(i),
		anthropicCache: o ? c && t?.anthropic?.ttl === `1h` ? { ttl: `1h` } : void 0 : c ? { ttl: t?.anthropic?.ttl ?? `5m` } : void 0,
		filesOutsideToolResults: !o && (r.endsWith(`.chat`) || r.includes(`openai-compatible`)),
		gateway: o,
		googleSearchDropsTools: PRE_GEMINI_3_MODEL.test(i),
		nativeCompaction: n,
		provider: s,
		rejectsAssistantFinalPrompt: c
	};
}
const ANTHROPIC_CACHE_MARKERS = (() => {
	let e = Object.freeze;
	let m = (t) => e({
		anthropic: e({ cacheControl: e({
			type: `ephemeral`,
			...t && { ttl: t }
		}) }),
		bedrock: e({ cachePoint: e({
			type: `default`,
			...t && { ttl: t }
		}) })
	});
	return e({
		"1h": m(`1h`),
		"5m": m()
	});
})();
function mergeGatewayAutoCaching(e, t) {
	let n = e?.gateway !== void 0 && typeof e.gateway == `object` && e.gateway !== null ? e.gateway : void 0;
	let r = n?.caching ?? `auto`;
	let i = {
		...n,
		caching: r
	};
	return r === `auto` && t === `anthropic` && (i.cacheAnchorMessageIndex = n?.cacheAnchorMessageIndex ?? 0), {
		...e,
		gateway: i
	};
}
function omitGatewayAutoCaching(e) {
	let t = e.gateway;
	if (!isObject(t)) return { ...e };
	let { caching: n, ...r } = t;
	return {
		...e,
		gateway: n === `auto` ? r : t
	};
}
function compileAttemptPromptCache(e, t, n) {
	if (!t) return {
		disableProviderCaching: !1,
		profile: e,
		providerOptions: n
	};
	if (t.mode === `off`) return {
		disableProviderCaching: !0,
		profile: e.anthropicCache ? {
			...e,
			anthropicCache: void 0
		} : e,
		providerOptions: omitPromptCaching(n)
	};
	let r = t.ttl ?? e.anthropicCache?.ttl;
	let i = e.provider !== `anthropic` && !e.anthropicCache ? void 0 : e.gateway ? r === `1h` ? { ttl: `1h` } : void 0 : { ttl: r ?? `5m` };
	let a = i?.ttl === e.anthropicCache?.ttl ? e : {
		...e,
		anthropicCache: i
	};
	return {
		disableProviderCaching: !1,
		profile: a,
		providerOptions: effectiveStepProviderOptions(a, n)
	};
}
function effectiveStepProviderOptions(e, t) {
	return e.gateway ? e.anthropicCache === void 0 ? mergeGatewayAutoCaching(t, e.provider) : t && omitGatewayAutoCaching(t) : t;
}
const OPENAI_CACHE_KEYS = [
	`promptCacheKey`,
	`promptCacheOptions`,
	`promptCacheRetention`
];
const VERTEX_CACHE_KEYS = [
	`cacheControl`,
	`cache_control`,
	`cachedContent`
];
const PROMPT_CACHE_OPTION_KEYS = {
	anthropic: [`cacheControl`, `cache_control`],
	azure: OPENAI_CACHE_KEYS,
	bedrock: [`cachePoint`],
	gateway: [
		`cacheAnchorMessageIndex`,
		`cacheTtl`,
		`cache_ttl`
	],
	google: [`cachedContent`],
	googleVertex: VERTEX_CACHE_KEYS,
	openai: OPENAI_CACHE_KEYS,
	vertex: VERTEX_CACHE_KEYS
};
function omitPromptCaching(e) {
	if (e === void 0) return;
	let t = !1;
	let n = {};
	for (let [r, i] of Object.entries(e)) {
		let e = Object.hasOwn(PROMPT_CACHE_OPTION_KEYS, r) ? PROMPT_CACHE_OPTION_KEYS[r] : void 0;
		if (e === void 0 || !isObject(i)) {
			n[r] = i;
			continue;
		}
		let a = Object.entries(i);
		let o = a.filter(([t, n]) => !e.includes(t) && (r !== `gateway` || t !== `caching` || n !== `auto`));
		o.length === a.length ? n[r] = i : (t = !0, o.length > 0 && (n[r] = Object.fromEntries(o)));
	}
	return t ? Object.keys(n).length === 0 ? void 0 : n : e;
}
function withAnthropicCache(e, t) {
	let n = isObject(e.providerOptions) ? e.providerOptions : void 0;
	return {
		...e,
		providerOptions: {
			...n,
			...ANTHROPIC_CACHE_MARKERS[t.ttl]
		}
	};
}
const stripToolCacheBreakpoints = (e) => Object.fromEntries(Object.entries(e).map(([e, t]) => {
	let { providerOptions: n, ...r } = t;
	let i = isObject(n) ? omitPromptCaching(n) : n;
	return [e, i === n ? t : i ? {
		...r,
		providerOptions: i
	} : r];
}));
function applyLastToolCacheBreakpoint(e, t) {
	let n = Object.entries(e);
	let r = -1;
	for (let e = n.length - 1; e >= 0; e--) if (n[e]?.[1]?.type !== `provider`) {
		r = e;
		break;
	}
	return r === -1 ? e : Object.fromEntries(n.map(([e, n], i) => [e, i === r ? withAnthropicCache(n, t) : n]));
}
function supportsMultiSystemCacheBreakpoints(e) {
	return e.anthropicCache !== void 0 || e.gateway && e.provider === `anthropic`;
}
function applySystemCacheBreakpoint(e, t) {
	if (e.length === 0) return [];
	let n = [...e];
	return n[n.length - 1] = withAnthropicCache(n[n.length - 1], t), n;
}
function applyConversationCacheControl(e, t) {
	if (e.length === 0) return [];
	let n = [...e];
	let r = -1;
	for (let e = n.length - 1; e >= 0; e--) if (!isNonCacheableAssistantMessage(n[e])) {
		r = e;
		break;
	}
	if (r === -1) return n;
	n[r] = withAnthropicCache(n[r], t);
	for (let e = r - 1; e >= 0; e--) if (n[e].role === `assistant` && !isNonCacheableAssistantMessage(n[e])) {
		n[e] = withAnthropicCache(n[e], t);
		break;
	}
	return n;
}
function isNonCacheableAssistantMessage(e) {
	return e.role !== `assistant` || !Array.isArray(e.content) || e.content.length === 0 ? !1 : e.content.every((e) => e.type === `reasoning` || e.type === `text` && e.text.length === 0);
}
var HitlHandlersRequiredError = class extends Error {
	constructor(e) {
		super(`HITL handlers are required for ${e}. Use createCoreAgent() or createCoreSession(), or pass hitl: defaultHitlHandlers.`), this.name = `HitlHandlersRequiredError`;
	}
};
const resolveHitlHandlers = (e) => e.hitl ?? e.harness.hitl ?? e.continuations?.find((e) => e.hitl !== void 0)?.hitl;
async function parkOrDispatchBatch(e, t, n, r) {
	let i = !!r.asks?.length;
	if (!i && !r.signIns?.length) return await commitParkedStep(e, t, n, r);
	let a = resolveHitlHandlers(e.config);
	if (!a) throw new HitlHandlersRequiredError(i ? `tool approvals` : `authorization sign-in`);
	return await a.parkBatch(e, t, n, r);
}
async function commitParkedStep(e, t, n, r, i) {
	let a = i?.skipDispatch === !0;
	n.extendHistory && t.setSession(changeHistory(t.session(), { extend: n.extendHistory }));
	let o = definedFields({
		endsTurn: n.endsTurn === !0 || void 0,
		event: n.event,
		excludedTools: n.excludedTools,
		messages: n.messages,
		program: n.program,
		tasks: []
	});
	return await (i?.applyParked ? i.applyParked(o) : t.apply(suspendStep(t.view(), o))), !a && r.continuations?.length && await t.apply(saveContinuations(t.view(), r.continuations)), parkSession(e, t);
}
function attemptTelemetryOf(e, t, n) {
	let r = t.view().projection.view;
	let i = r.calls[n];
	let a = i ? r.runs[callRun(r, i) ?? ``] : void 0;
	return a?.attempt === void 0 ? void 0 : e.instrumentation?.prepareAttempt({
		attempt: a.attempt,
		isFrameworkTool: e.isFrameworkTool,
		runId: a.runId,
		stepIndex: a.step,
		turnId: runTurn(r, a.runId)
	}).telemetry;
}
const withOwnOutputs = (e) => {
	let t = { get(t) {
		let n = e.get(t);
		if (!n?.toModelOutput) return n;
		let { toModelOutput: r, ...i } = n;
		return i;
	} };
	return `directory` in e && Object.defineProperty(t, "directory", {
		enumerable: !0,
		get: () => e.directory
	}), t;
};
async function prepareModelTools(e) {
	let { catalog: t, profile: n, selectedTools: r } = e;
	let i = r === void 0 ? t.advertised : new Map([...t.advertised].filter(([e]) => e === "eve__reply" || Object.hasOwn(r, e)));
	let a = r === void 0 ? t.describe : (e) => {
		let n = r[e.name]?.description;
		return n !== void 0 && n !== e.description ? n : t.describe(e);
	};
	let o = await buildToolSetWithProviderTools({
		describe: a,
		disabledProviderTools: e.disabledProviderTools,
		profile: n,
		tools: i,
		...e.webSearchProvider !== void 0 && { webSearchProvider: e.webSearchProvider }
	});
	let s = e.applyCacheBreakpoint !== !1 && n.anthropicCache ? applyLastToolCacheBreakpoint(o, n.anthropicCache) : o;
	for (let e of Object.values(s)) e.inputSchema = toModelSchema(e.inputSchema, `input`), e.outputSchema !== void 0 && (e.outputSchema = toModelSchema(e.outputSchema, `output`));
	return s;
}
function repairDeferredToolCall(e) {
	return async ({ toolCall: t, tools: n, error: r }) => {
		let { toolName: i, providerExecuted: a } = t;
		if (!isNoSuchToolError(r) || a === !0 || !e.routes?.size || Object.hasOwn(n, i) || !e.deferred.has(i)) return null;
		let o;
		try {
			o = t.input.trim() === `` ? {} : JSON.parse(t.input);
		} catch {
			return null;
		}
		if (!isObject(o)) return null;
		for (let [r, a] of e.routes) {
			if (!Object.hasOwn(n, r)) continue;
			let s = a.repair ? a.repair(i, o) : {
				input: o,
				name: i
			};
			if (s !== void 0 && e.resolve({
				input: s,
				toolName: r
			})?.call.toolName === i) return {
				...t,
				input: JSON.stringify(s),
				toolName: r
			};
		}
		return null;
	};
}
function endsTurnTools(e, t) {
	return new Map([...e.entries].flatMap(([e, n]) => n.endsTurn === void 0 || n.endsTurn === !1 || !t && e !== "eve__reply" ? [] : [[e, n.endsTurn]]));
}
function frameworkToolNames(e) {
	return new Set([...e.advertised.values(), ...e.entries.values()].flatMap((e) => e.frameworkTool === !0 ? [e.name] : []));
}
var SessionStreamWriteError = class extends Error {
	constructor(e) {
		super(`A session stream write failed: ${e instanceof Error ? e.message : String(e)}`, { cause: e }), this.name = e instanceof Error && e.name === `AbortError` ? `AbortError` : `SessionStreamWriteError`;
	}
};
function findSessionStreamWriteError(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n = e; typeof n == `object` && n;) {
		if (n instanceof SessionStreamWriteError) return n;
		if (t.has(n)) return;
		t.add(n), n = n.cause;
	}
}
function throwIfSessionStreamDead(e) {
	let t = findSessionStreamWriteError(e);
	if (t !== void 0) throw t;
}
function requestRun(e, t) {
	return commitOf([runRequested(e, t)]);
}
function startRun(e) {
	return commitOf([runStarted(e)]);
}
function retryRun(e) {
	let { usage: t, ...n } = e;
	return commitOf([fact(`model.retried`, n), ...t === void 0 ? [] : [runUsageRecorded(e.runId, t)]]);
}
function recordRunUsage(e, t) {
	return commitOf([runUsageRecorded(e, t)]);
}
function settleRun(e, t) {
	return commitOf([...t === void 0 ? [] : [fact(`content.completed`, t)], ...runSettledFacts(e)]);
}
function recordUsage$1(e) {
	return commitOf([fact(`usage.recorded`, {
		kind: e.kind,
		...e.callId !== void 0 && { owner: { callId: e.callId } },
		usage: e.usage
	})]);
}
function recordLateSpend(e) {
	return commitOf(e.map((e) => delegatedUsageFact(void 0, e)));
}
function taskSpend(e, t) {
	let n = t.settling.filter((e) => e.type === `call.settled`);
	let r = n.find((e) => e.data.callId === t.sourceCallId) ?? n[0];
	let i = r === void 0 ? {
		...delegatedUsageFact(void 0, t.spend),
		scope: { taskId: t.taskId }
	} : delegatedUsageFact(r.data.callId, t.spend);
	return transition({
		events: [i],
		turn: e.turn
	});
}
function lateTaskSpend(e, t) {
	return transition({
		events: t === void 0 ? [] : [delegatedUsageFact(void 0, t)],
		turn: e.turn
	});
}
const USAGE_CALL = Symbol.for(`eve.usageCall`);
const USAGE_IN_EFFECT = Symbol.for(`eve.usageInEffect`);
const sinks = /* @__PURE__ */ new WeakMap();
const log$1 = createLogger(`harness.usage-sink`);
function activeSink() {
	let e = contextStorage.getStore();
	return e === void 0 ? void 0 : sinks.get(rootContextOf(e));
}
async function withUsageSink(e, t, n) {
	let r = {
		pending: [],
		publish: t
	};
	let i = sinks.get(e);
	sinks.set(e, r);
	let a;
	try {
		a = await n();
	} finally {
		i === void 0 ? sinks.delete(e) : sinks.set(e, i);
	}
	return await Promise.all(r.pending), a;
}
function withUsageCall(e, t, n) {
	let r = activeSink();
	if (r === void 0) return t();
	let i = n === void 0 || n === r.publish ? { callId: e } : {
		callId: e,
		publish: n
	};
	return withContextScopeValue(USAGE_CALL, i, t);
}
function withUsageInEffect(e) {
	return activeSink() === void 0 ? e() : withContextScopeValue(USAGE_IN_EFFECT, !0, e);
}
async function recordUsage(e, t = {}) {
	let n = activeSink();
	if (n === void 0) return;
	let r = contextScopeValue(USAGE_IN_EFFECT) === !0;
	let i = r ? void 0 : contextScopeValue(USAGE_CALL);
	let a = i?.callId;
	let o = i?.publish ?? n.publish;
	let s = usageOf(e);
	let c = o(recordUsage$1({
		callId: a,
		kind: t.kind ?? `auxiliary`,
		usage: s
	}));
	if (!r) return await c;
	n.pending.push(c.catch((e) => log$1.error(`recording usage failed`, { error: e })));
}
function createLockQueue() {
	let e = /* @__PURE__ */ new Map();
	return { async run(t, n) {
		if (!t) return await n();
		let r = e.get(t) ?? Promise.resolve();
		let i = Promise.withResolvers();
		let a = r.then(() => i.promise);
		e.set(t, a), await r;
		try {
			return await n();
		} finally {
			i.resolve(), e.get(t) === a && e.delete(t);
		}
	} };
}
function hasToolScheduleHook(e) {
	return hasStage(e, `scheduleToolCalls`);
}
function hasLengthAdmissionHook(e) {
	return hasStage(e, `admitLengthCalls`);
}
function deepFreeze(e) {
	if (e && typeof e == `object` && !Object.isFrozen(e)) {
		Object.freeze(e);
		for (let t of Object.values(e)) deepFreeze(t);
	}
	return e;
}
function buildToolScheduleContext(e, t) {
	let n = e.session().state;
	let { stepIndex: r, turnId: i } = e.position();
	return {
		model: t,
		session: {
			id: e.session().sessionId,
			...i !== void 0 && { turnId: i }
		},
		state: n && typeof n == `object` ? deepFreeze(structuredClone(n)) : Object.freeze({}),
		step: r
	};
}
function applyScheduleLayer(e, t, n) {
	if (!n) return;
	let r = Array.isArray(n) ? n : void 0;
	for (let i = 0; i < t.length; i += 1) {
		let a = t[i].toolCallId;
		let o = r ? r[i] : n[a];
		if (!o) continue;
		let s = e.get(a);
		e.set(a, s ? definedFields({
			eager: o.eager ?? s.eager,
			lock: o.lock ?? s.lock
		}) : o);
	}
}
async function resolveToolCallSchedule(e, t, n) {
	return await resolveSingleToolCallDirective(e, t, n);
}
async function scheduleBatchIfConfigured(e, t, n, r) {
	if (e && n.length && hasToolScheduleHook(e)) return await resolveSingleToolCallDirective(e, buildToolScheduleContext(t, r), n.map((e) => ({
		input: e.input,
		toolCallId: e.toolCallId ?? e.callId ?? ``,
		toolName: e.toolName
	})));
}
function resolveSingleToolCallDirective(e, t, n) {
	if (!n.length || !hasToolScheduleHook(e)) return;
	let r = e.layers.map((e) => e.definition?.scheduleToolCalls).filter((e) => !!e);
	if (!r.length) return;
	let i = /* @__PURE__ */ new Map();
	let run = (e) => runInReadOnlyState(() => e(t, n), `scheduleToolCalls`);
	for (let e = r.length - 1; e >= 0; --e) {
		let t = run(r[e]);
		if (t && typeof t == `object` && `then` in t && typeof t.then == `function`) return (async () => {
			applyScheduleLayer(i, n, await t);
			for (let t = e - 1; t >= 0; --t) applyScheduleLayer(i, n, await run(r[t]));
			return i.size ? i : void 0;
		})();
		applyScheduleLayer(i, n, t);
	}
	return i.size ? i : void 0;
}
async function resolveAdmittedLengthCalls(e, t, n) {
	if (!n.length || !hasLengthAdmissionHook(e)) return /* @__PURE__ */ new Set();
	let r = e.layers.map((e) => e.definition?.admitLengthCalls).find(Boolean);
	if (!r) return /* @__PURE__ */ new Set();
	let i = await runInReadOnlyState(() => r(t, n), `admitLengthCalls`);
	let a = new Set(n.map((e) => e.toolCallId));
	return i === !0 ? a : Array.isArray(i) ? new Set(i.filter((e) => typeof e == `string` && a.has(e))) : /* @__PURE__ */ new Set();
}
const log = createLogger(`harness.tool-loop`);
function callTarget(e, t) {
	let { definition: n, event: r } = t;
	if (n !== void 0) {
		if (r !== void 0 && e !== void 0) {
			let n = {
				...t,
				event: r
			};
			for (let t of e) {
				let e = t.start?.(n);
				if (e !== void 0) return {
					continuation: e,
					driver: t,
					kind: `continuation`
				};
			}
		}
		if (registrationOf(n)?.kind === `durable`) return {
			kind: `unsupported`,
			message: `Tool "${t.toolName}" is a resumable tool and requires a host that registers the "builtin-durable" continuation driver.`
		};
		if (typeof n.workflowId == `string`) return {
			kind: `unsupported`,
			message: `Tool "${t.toolName}" is a workflow tool and requires a host that registers the "workflow-tool" continuation driver.`
		};
		if (isRunnableTool(n)) return { kind: `inline` };
	}
}
async function executeToolCall(e, t, n) {
	let { callId: r, toolName: i } = e;
	let a = n === `recheck` ? snapshotValue(e.input) : e.input;
	let { definition: o } = t;
	let s = [];
	let c = [];
	let deniedOutcome = async (e, n) => {
		await t.beforeResult?.({
			failure: n?.failure,
			invoked: !1
		});
		let a = await settleFailedCall({
			callId: r,
			toolName: i
		}, e, t.publish, c);
		return n?.denied === !0 ? {
			...a,
			denied: !0
		} : a;
	};
	if (n === `recheck` && changedSinceOffered(e, o)) return deniedOutcome(changedToolMessage(i), { denied: !0 });
	let l = (t.view?.())?.turn?.detached;
	let u = {
		callId: r,
		ctx: t.ctx,
		definition: o,
		...l && { detached: l },
		event: t.event,
		...t.excludedTools !== void 0 && { excludedTools: t.excludedTools },
		input: a,
		...t.programCall === !0 && { programCall: !0 },
		toolName: i
	};
	if (o === void 0 || n === `recheck` && !isRunnableTool(o) && callTarget(t.continuations, u) === void 0) return deniedOutcome(unavailableToolMessage(i, t.searchable === !0), { denied: !0 });
	let d;
	let f;
	try {
		if (throwIfTurnAborted(t.abortSignal), (n === `recheck` && isRunnableTool(o) ? await resolveModelSchema(o.inputSchema, `input`)?.validate?.(a) : void 0)?.success === !1) {
			let e = `The approved input is no longer valid for tool "${i}". Request a new tool call and approval.`;
			return deniedOutcome(e, { failure: e });
		}
		let e = await decideApproval(o, {
			abortSignal: t.abortSignal,
			approvalMemory: t.approvalMemory,
			callId: r,
			input: a,
			recheck: n === `recheck`,
			toolDirectory: t.toolDirectory
		});
		let l = n === `recheck` && t.view !== void 0 ? approvedClearance(t.view().projection.view, r) : void 0;
		if (e.awaitsPerson === !0 && l === void 0) return n === `recheck` && await t.beforeResult?.({
			failure: void 0,
			invoked: !1
		}), awaitingApprovalOutcome(e, s, c);
		if (e.denied) {
			await t.beforeResult?.({
				failure: e.reason ?? "Tool execution was denied.",
				invoked: !1
			});
			let n = await publishDenial({
				callId: r,
				input: a,
				toolName: i
			}, {
				publish: t.publish,
				reason: e.reason
			});
			return {
				denied: !0,
				settled: [...s, ...n.settled],
				toolResults: c
			};
		}
		let p = l ?? e.clearance;
		if (p === void 0) throw Error(`Call "${r}" has no clearance to run.`);
		if ((f = callTarget(t.continuations, {
			...u,
			...p.clearedBy !== void 0 && { clearedBy: p.clearedBy }
		}))?.kind === `unsupported`) return await deniedOutcome(f.message, { failure: f.message });
		if ((f?.kind !== `continuation` || f.driver.startInline === void 0 || f.continuation.onSteer === `keep` && (o.registration?.kind !== `durable` || o.registration.detaches !== !0)) && (f?.kind !== `inline` || !isRunnableTool(o))) return {
			clearance: p,
			...f?.kind === `continuation` && { continuation: f.continuation },
			settled: s,
			toolResults: c
		};
		d = p;
	} catch (e) {
		return throwIfSessionStreamDead(e), t.abortSignal?.aborted === !0 ? (throwIfTurnAborted(t.abortSignal), {
			settled: [interruptedResult(r, i)],
			toolResults: c
		}) : await failToolCall({
			callId: r,
			toolName: i
		}, e, t, !1, c);
	}
	return await runClearedToolCall({
		...e,
		input: a
	}, {
		...t,
		definition: o,
		...f?.kind === `continuation` && f.driver.startInline && { inlineStart: async (e) => await f.driver.startInline(f.continuation, o, {
			abortSignal: t.abortSignal,
			ctx: t.ctx,
			messages: e.messages,
			onProgress: e.onProgress,
			...t.responder !== void 0 && { responder: t.responder },
			toolDirectory: t.toolDirectory,
			...t.yieldSignal !== void 0 && { yieldSignal: t.yieldSignal }
		}) ?? {
			continuation: f.continuation,
			kind: `continuation`
		} }
	}, n, d);
}
async function runClearedToolCall(e, t, n, r) {
	let { callId: i, toolName: a, input: o } = e;
	let { definition: s } = t;
	let c = [];
	let l = [];
	let u = !1;
	let d = !1;
	let f;
	let p = !1;
	let m = !1;
	let h = !1;
	let g;
	let _ = n === `evaluate` ? t.abortSignal : void 0;
	try {
		let e;
		let n = !1;
		let v = ``;
		let y;
		let b = toolTelemetry(t.telemetry, {
			callId: t.modelCallId ?? `approved:${i}`,
			messages: [...t.messages],
			toolCall: {
				input: o,
				toolCallId: i,
				toolName: a,
				type: `tool-call`
			}
		});
		t.beforeExecute?.(), t.onStarted?.(), u = !0, await t.publish(startCall(r));
		try {
			await t.beforeToolStart?.();
		} catch (e) {
			throw new SessionStreamWriteError(e);
		}
		throwIfTurnAborted(t.abortSignal), await b.started();
		let x = 0;
		let S = [...t.messages];
		let C = t.ctx.get(StepToolProvenanceKey);
		C !== void 0 && attachStepToolProvenance(S, {
			providerToolResults: [...C.providerToolResults],
			unfoldedMessages: C.unfoldedMessages
		});
		let w = !0;
		let T;
		let E;
		let flushPendingProgress = () => E === void 0 ? E = (async () => {
			try {
				for (; T !== void 0 && _?.aborted !== !0;) {
					let e = T;
					T = void 0, await t.publish(e).catch(() => {});
				}
			} finally {
				T = void 0, E = void 0;
			}
		})() : E;
		let D = definedFields({
			abortSignal: t.abortSignal,
			approval: t.responder === void 0 ? void 0 : { responder: t.responder },
			ctx: t.ctx,
			excludedTools: t.excludedTools,
			messages: S,
			onProgress: (e) => {
				if (!w || _?.aborted === !0) return;
				let t = withoutSignInSecrets(e);
				T = callProgress(i, t, projectToolLabel(s, `delta`, o, t)), flushPendingProgress();
			},
			toolCallId: i,
			toolDirectory: t.toolDirectory
		});
		try {
			await b.execute(async () => {
				let a = performance.now();
				try {
					let run = async () => {
						d = !0;
						try {
							if (t.inlineStart) {
								let r = t.inlineStart({
									messages: S,
									onProgress: async (e) => {
										if (!w || _?.aborted === !0) return;
										let n = withoutSignInSecrets(e);
										await t.publish(callProgress(i, n, projectToolLabel(s, `delta`, o, n)));
									}
								});
								t.trackExecution?.(r), r.catch(() => {});
								let a = await raceAbort(r, _);
								if (a.kind === `continuation`) {
									f = a.continuation, h = !0;
									return;
								}
								a.kind === `detach` ? (f = a.continuation, p = !0, e = a.receipt) : e = a.output, a.kind === `done` && a.isError && (n = !0, m = !0, v = typeof e == `string` ? e : JSON.stringify(e));
								return;
							}
							let a = invokeTool(s, o, D, r);
							if (isAsyncIterable(a)) for await (let n of untilAborted(a, _)) {
								e = n;
								let r = withoutSignInSecrets(n);
								await t.publish(callProgress(i, r, projectToolLabel(s, `delta`, o, r)));
							}
							else {
								let n = Promise.resolve(a);
								t.trackExecution?.(n), e = await raceAbort(n, _);
							}
						} finally {
							w = !1, _?.aborted === !0 ? T = void 0 : E !== void 0 && await raceAbort(E, _).catch(() => {});
						}
					};
					await withUsageCall(i, () => withModelCall(run), t.publish);
				} finally {
					x = performance.now() - a;
				}
			});
		} catch (r) {
			await b.ended({
				error: r,
				input: o,
				toolCallId: i,
				toolName: a,
				type: `tool-error`
			}, x), throwIfSessionStreamDead(r), throwIfTurnAborted(t.abortSignal), logError(log, `tool execution failed`, r, {
				toolName: a,
				toolCallId: i
			}), n = !0, y = toError(r), e = y.message, v = modelFacingError(r);
		}
		if (h) return {
			clearance: r,
			continuation: f,
			settled: c,
			toolResults: l
		};
		if (n || await b.ended({
			input: o,
			output: withoutSignInSecrets(e),
			toolCallId: i,
			toolName: a,
			type: `tool-result`
		}, x), !n && isAuthorizationSignal(e)) {
			let t = {
				callId: i,
				input: o,
				signal: e,
				toolName: a
			};
			return {
				settled: c,
				signIn: s.version === void 0 ? t : {
					...t,
					version: s.version
				},
				toolResults: l
			};
		}
		l.push({
			input: o,
			output: e,
			toolCallId: i,
			toolName: a,
			type: `tool-result`
		});
		let O = p ? {
			type: `text`,
			value: String(e)
		} : await projectToolSettlement({
			callId: i,
			ctx: t.ctx,
			definition: s,
			isError: n,
			output: n && !m ? v : e,
			projectErrorOutput: m,
			toolInput: o,
			toolName: a
		});
		p && skipProjectionOutputs.add(O);
		let k = !n && O.type === `text` ? s.skillLoad?.(o) : void 0;
		return g = { part: {
			output: O,
			...k !== void 0 && { skillLoad: k },
			toolCallId: i,
			toolName: a,
			type: `tool-result`
		} }, c.push(g), await t.beforeResult?.({
			failure: n ? y : void 0,
			invoked: d
		}), await t.publish(settleCall(createRuntimeToolResultFromValue({
			callId: i,
			isError: n,
			output: y ?? e,
			toolName: a
		}), { label: n ? void 0 : projectToolLabel(s, `complete`, o, e) })), {
			...f && {
				clearance: r,
				continuation: f
			},
			settled: c,
			toolResults: l
		};
	} catch (e) {
		return throwIfSessionStreamDead(e), t.abortSignal?.aborted === !0 ? (u || throwIfTurnAborted(t.abortSignal), g === void 0 ? {
			settled: [interruptedResult(i, a)],
			toolResults: l
		} : {
			settled: [g],
			toolResults: l
		}) : await failToolCall({
			callId: i,
			toolName: a
		}, e, t, d, l);
	}
}
async function raceAbort(e, t) {
	if (t === void 0) return await e;
	e.catch(() => {}), t.aborted && t.throwIfAborted();
	let onAbort;
	let n = new Promise((e, n) => {
		onAbort = () => n(t.reason), t.addEventListener(`abort`, onAbort, { once: !0 });
	});
	try {
		return await Promise.race([e, n]);
	} finally {
		t.removeEventListener(`abort`, onAbort);
	}
}
async function* untilAborted(e, t) {
	let n = e[Symbol.asyncIterator]();
	let r = !1;
	try {
		for (;;) {
			let e = await raceAbort(n.next(), t);
			if (e.done === !0) {
				r = !0;
				return;
			}
			yield e.value;
		}
	} finally {
		!r && n.return !== void 0 && await raceAbort(Promise.resolve(n.return()), t);
	}
}
function modelFacingError(e) {
	return e == null ? `unknown error` : typeof e == `string` ? e : e instanceof Error ? e.toString() : JSON.stringify(e);
}
function withoutSignInSecrets(e) {
	return isAuthorizationSignal(e) ? modelFacingAuthorizationOutput(e) : e;
}
function interruptedResult(e, t) {
	return { part: {
		output: {
			type: `error-text`,
			value: "The turn was cancelled while this approved tool call was running. It may have partially run; it was not retried."
		},
		toolCallId: e,
		toolName: t,
		type: `tool-result`
	} };
}
function toolTelemetry(e, t) {
	let n = e === void 0 || e.isEnabled === !1 ? [] : [e.integrations ?? []].flat();
	let r = e?.recordInputs === !1;
	let i = e?.recordOutputs === !1;
	let recorded = (e) => {
		if (!r && !i) return e;
		let t = { ...e };
		return r && (t.input = void 0), i ? (t.output = void 0, t.error = void 0) : t.error != null && (t.error = Error(`AI SDK operation failed`)), t;
	};
	let a = {
		...t,
		messages: r ? [] : t.messages,
		toolCall: r ? {
			...t.toolCall,
			input: void 0
		} : t.toolCall,
		functionId: e?.functionId,
		recordInputs: e?.recordInputs,
		recordOutputs: e?.recordOutputs,
		toolContext: void 0
	};
	let notify = async (e) => {
		await Promise.allSettled(n.map(async (t) => await e(t)));
	};
	return {
		started: () => notify((e) => e.onToolExecutionStart?.(a)),
		execute: async (e) => {
			let wrapped = e;
			for (let e of n) {
				if (e.executeTool === void 0) continue;
				let n = wrapped;
				wrapped = () => e.executeTool({
					...a,
					execute: n,
					toolCallId: t.toolCall.toolCallId
				});
			}
			await wrapped();
		},
		ended: (e, t) => notify((n) => n.onToolExecutionEnd?.({
			...a,
			toolExecutionMs: t,
			toolOutput: recorded(e)
		}))
	};
}
var BatchResultBudgetError = class extends Error {
	actualBytes;
	limitBytes;
	constructor(e, t) {
		super(`Tool batch results exceeded ${String(t)} bytes (${String(e)}).`), this.name = `BatchResultBudgetError`, this.actualBytes = e, this.limitBytes = t;
	}
};
const batchTextEncoder = new TextEncoder();
function awaitingApprovalOutcome(e, t = [], n = []) {
	return {
		awaitsApproval: !0,
		...e.callerOnly === !0 && { callerOnly: !0 },
		remember: e.remember,
		settled: t,
		toolResults: n
	};
}
async function settleFailedCall(e, t, n, r = []) {
	let i = failedCall({
		...e,
		message: toError(t)
	});
	return await n(settleCall(i.result)), {
		settled: [{ part: i.part }],
		toolResults: r
	};
}
async function failToolCall(e, t, n, r, i) {
	let a = toError(t);
	return logError(log, `tool call failed`, t, {
		toolCallId: e.callId,
		toolName: e.toolName
	}), await n.beforeResult?.({
		failure: a,
		invoked: r
	}), await settleFailedCall(e, a, n.publish, i);
}
async function drainCancelledCalls(e) {
	let t = Promise.withResolvers();
	let n = setTimeout(t.resolve, 5e3);
	try {
		await Promise.race([Promise.allSettled(e), t.promise]);
	} finally {
		clearTimeout(n);
	}
}
async function executeCalls(e, t) {
	let n = t.maxResultBytes;
	let r = n === void 0 ? void 0 : new AbortController();
	let i = r === void 0 ? void 0 : () => r.abort(t.abortSignal?.reason);
	r !== void 0 && t.abortSignal !== void 0 && (t.abortSignal.aborted ? r.abort(t.abortSignal.reason) : t.abortSignal.addEventListener(`abort`, i, { once: !0 }));
	let a = r?.signal ?? t.abortSignal;
	let o = t.tools.get("eve__search") !== void 0;
	let s = /* @__PURE__ */ new Set();
	let trackExecution = (e) => {
		s.add(e);
		let remove = () => s.delete(e);
		e.then(remove, remove);
	};
	let c = [];
	let cancelAbandonedContinuations = async () => {
		if (c.length === 0) return;
		let e = `directory` in t.tools ? t.tools.directory : void 0;
		await Promise.allSettled(c.map(({ continuation: n, definition: r, driver: i }) => i.cancelInline?.(n, r, {
			ctx: t.ctx,
			toolDirectory: e
		})));
	};
	let l = 0;
	let u;
	let d = t.lockQueue ?? t.eager?.lockQueue ?? (t.schedule !== void 0 && t.schedule.size > 0 ? createLockQueue() : void 0);
	let f = /* @__PURE__ */ new Map();
	if (d !== void 0) {
		let n = /* @__PURE__ */ new Map();
		for (let r of e) {
			let e = t.schedule?.get(r.callId)?.lock;
			if (e === void 0 || e === ``) continue;
			let i = n.get(e) ?? Promise.resolve();
			let a = Promise.withResolvers();
			n.set(e, a.promise), f.set(r.callId, {
				prior: i,
				release: () => a.resolve()
			});
		}
	}
	let runCall = async (e) => {
		let { callId: n, input: r, toolName: i } = e;
		let s = t.tools.get(i);
		let l = t.mode === `evaluate` ? t.eager?.take(n) : void 0;
		let p = f.get(n);
		let releaseBarrier = () => p?.release();
		try {
			let f;
			let m = `directory` in t.tools ? t.tools.directory : void 0;
			if (l !== void 0 && isRunnableTool(s)) {
				let r = await l.promise;
				if (r.kind === `executed`) f = r.outcome;
				else if (r.kind === `decided`) f = r.decision.awaitsPerson === !0 ? awaitingApprovalOutcome(r.decision) : {
					denied: !0,
					settled: (await publishDenial(e, {
						publish: t.publish,
						reason: r.decision.reason
					})).settled,
					toolResults: []
				};
				else if (r.kind === `error`) throw r.error;
				else r.kind === `aborted` && (throwIfTurnAborted(a), f = {
					settled: [interruptedResult(n, i)],
					toolResults: []
				});
			}
			if (f === void 0) {
				let executeFallback = () => {
					if (u !== void 0) throw u;
					return t.shouldStop?.() ? Promise.resolve({
						settled: [],
						toolResults: []
					}) : executeToolCall(e, {
						...t,
						abortSignal: a,
						...definedFields({
							beforeResult: e.beforeResult,
							definition: s,
							responder: e.responder,
							searchable: o,
							toolDirectory: m,
							trackExecution
						})
					}, t.mode);
				};
				let r = t.schedule?.get(n)?.lock;
				if (d && r) {
					await p?.prior;
					let e = d.run(r, executeFallback);
					releaseBarrier(), f = await e;
				} else releaseBarrier(), f = await executeFallback();
			} else releaseBarrier();
			if (f.continuation !== void 0 && s !== void 0) {
				let e = t.continuations?.find((e) => e.kind === f.continuation.kind);
				e?.cancelInline !== void 0 && c.push({
					continuation: f.continuation,
					definition: s,
					driver: e
				});
			}
			return {
				ask: f.awaitsApproval === !0 ? approvalAsk({
					input: r,
					toolCallId: n,
					toolName: i
				}, s, f, m) : void 0,
				callId: n,
				outcome: f
			};
		} catch (e) {
			if (releaseBarrier(), throwIfSessionStreamDead(e), throwIfTurnAborted(a), t.mode === `recheck`) throw e;
			return {
				callId: n,
				outcome: await settleFailedCall({
					callId: n,
					toolName: i
				}, e, t.publish)
			};
		}
	};
	let checkBudget = (e) => n === void 0 || u !== void 0 ? u === void 0 : (l += function(e) {
		let t = 0;
		for (let n of e.settled ?? []) try {
			t += batchTextEncoder.encode(JSON.stringify(n.part.output)).byteLength;
		} catch {}
		if ((e.settled?.length ?? 0) === 0) for (let n of e.toolResults ?? []) try {
			t += batchTextEncoder.encode(JSON.stringify(n.output)).byteLength;
		} catch {}
		return t;
	}(e.outcome)) > n ? (u = new BatchResultBudgetError(l, n), r?.abort(u), !1) : !0;
	let p = hasNativeAsyncContext ? t.maxConcurrency && t.maxConcurrency > 0 ? Math.floor(t.maxConcurrency) : e.length : 1;
	let runBatch = async () => {
		if (t.shouldStop?.()) return [];
		let n = [];
		if (e.length <= 1 || p >= e.length) {
			let t = await Promise.allSettled(e.map((e) => runCall(e).then((e) => {
				if (!checkBudget(e)) throw u;
				return e;
			})));
			return u === void 0 ? t : [];
		}
		let r = 0;
		return await Promise.all(Array.from({ length: Math.min(p, e.length) }, async () => {
			for (; !a?.aborted && !t.shouldStop?.() && u === void 0 && r < e.length;) {
				let t = r++;
				let i = await runCall(e[t]).then((e) => checkBudget(e) ? {
					status: `fulfilled`,
					value: e
				} : {
					reason: u,
					status: `rejected`
				}, (e) => ({
					reason: e,
					status: `rejected`
				}));
				if (u !== void 0) {
					n.length = 0;
					break;
				}
				n[t] = i;
			}
		})), u === void 0 ? n.filter(Boolean) : [];
	};
	let m;
	try {
		m = await runBatch();
	} finally {
		i !== void 0 && t.abortSignal?.removeEventListener(`abort`, i);
	}
	if (u !== void 0) throw s.size > 0 && await drainCancelledCalls(s), await cancelAbandonedContinuations(), u;
	let h = m.flatMap((e) => e.status === `fulfilled` ? [e.value] : []);
	let g = m.find((e) => e.status === `rejected`);
	let _ = t.abortSignal?.aborted === !0;
	if (_ && s.size > 0 && await drainCancelledCalls(s), g?.status === `rejected` && (t.mode === `evaluate` || !_)) throw await cancelAbandonedContinuations(), g.reason;
	_ && t.mode === `evaluate` && (await cancelAbandonedContinuations(), throwIfTurnAborted(t.abortSignal));
	let v = [];
	let y = {};
	let b = [];
	let x = [];
	let S = [];
	let C = [];
	let w = [];
	for (let { ask: e, callId: t, outcome: n } of h) e && v.push(e), n.clearance && (y[t] = n.clearance), n.continuation && b.push(n.continuation), (n.denied ? x : S).push(...n.settled), n.signIn && C.push(n.signIn), w.push(...n.toolResults);
	return {
		asks: v,
		clearances: y,
		continuations: b,
		denied: x,
		settled: S,
		signIns: C,
		toolResults: w
	};
}
const NO_INLINE_CALLS = {
	approvals: [],
	continuations: [],
	parts: [],
	signIns: [],
	toolResults: []
};
async function executeInlineCalls(e) {
	let t = await executeCalls(e.toolCalls.filter((t) => t.providerExecuted !== !0 && !isInvalidToolCall(t) && !e.excludedCallIds.has(t.toolCallId) && e.tools.get(t.toolName) !== void 0).map((e) => ({
		callId: e.toolCallId,
		input: e.input,
		toolName: e.toolName
	})), {
		...e,
		mode: `evaluate`
	});
	return {
		approvals: t.asks,
		continuations: t.continuations,
		parts: [...t.settled, ...t.denied].map((e) => e.part),
		policyApprovals: t.clearances,
		signIns: t.signIns,
		toolResults: t.toolResults
	};
}
async function publishDenial(e, t) {
	let n = {
		output: {
			reason: t.reason,
			type: `execution-denied`
		},
		toolCallId: e.callId,
		toolName: e.toolName,
		type: `tool-result`
	};
	return await t.publish(settleCall({
		callId: e.callId,
		isError: !0,
		kind: `tool-result`,
		output: {
			code: `TOOL_EXECUTION_DENIED`,
			message: t.reason ?? "Tool execution was denied.",
			tool: { result: `not_run` }
		},
		toolName: e.toolName
	}, { rejected: !0 })), {
		settled: [{ part: n }],
		toolResults: []
	};
}
function approvalRequest(e, t, n) {
	let { toolCallId: r, toolName: i } = e;
	let a = resolveToolCallInputObject(e.input, {
		callId: r,
		toolName: i
	});
	let o = projectToolLabel(t, `start`, a) ?? displayTitle(i);
	let s = function(e, t, n) {
		let r = t?.approval;
		if (r === void 0 || typeof r == `function`) return;
		let i = typeof e.input == `object` && e.input !== null && !Array.isArray(e.input) ? e.input : {};
		let a = r.prompt?.(attachApprovalToolDirectory({
			callId: e.toolCallId,
			input: snapshotValue(i),
			toolName: e.toolName
		}, n));
		if (a !== void 0 && typeof a != `string`) throw Error(`Tool "${e.toolName}" approval prompt must return a string.`);
		return a;
	}(e, t, n);
	return {
		call: {
			callId: r,
			input: a,
			toolName: i,
			...t?.version !== void 0 && { version: t.version }
		},
		interactionId: crypto.randomUUID(),
		request: {
			allowFreeform: !1,
			display: `confirmation`,
			kind: `approval`,
			options: [{
				id: `approve`,
				label: `Approve`,
				style: `primary`
			}, {
				id: `deny`,
				label: `Deny`,
				style: `danger`
			}],
			prompt: s ?? `Approve ${o}?`
		}
	};
}
function approvalAsk(e, t, n, r) {
	return {
		...approvalRequest(e, t, r),
		...n.callerOnly === !0 && { callerOnly: !0 },
		remember: n.remember
	};
}
const BUILTIN_DURABLE_CONTINUATION_KIND = "builtin-durable";
var DurableBatchTimeoutError = class extends Error {
	code = `DURABLE_BATCH_TIMEOUT`;
	timeoutMs;
	constructor(e) {
		super(`Program timed out after ${String(e)} ms.`), this.name = `DurableBatchTimeoutError`, this.timeoutMs = e;
	}
};
const durableChildCallId = (e, t, n) => `${e}/${encodeURIComponent(t)}/${encodeURIComponent(n)}`;
const isDurableChildCall = (e, t) => {
	let n = t.startsWith(`${e}/`) ? t.indexOf(`/`, e.length + 1) : -1;
	return n >= 0 && t.indexOf(`/`, n + 1) === -1;
};
const durableContinuationsOf = (e) => batchContinuations(e.batches).filter((e) => e.kind === BUILTIN_DURABLE_CONTINUATION_KIND);
const readDurableState = (e) => readResumableContinuationState(e);
const fail = (e, t, n) => ({
	code: e,
	message: t,
	ok: !1,
	...n && { outcome: n }
});
const NOT_RUN = fail(`INTERRUPTED`, `This call did not run.`, `interrupted`);
function outcomeFromPart(e, t) {
	if (e.type === `execution-denied`) return fail(`DENIED`, e.reason ?? "Tool execution was denied.", `rejected`);
	if (e.type === `error-text` || e.type === `error-json`) {
		let t = e.value;
		let n = typeof t == `string` ? t : isObject(t) && typeof t.message == `string` ? t.message : JSON.stringify(t);
		return fail(`TOOL_ERROR`, n, `failed`);
	}
	return {
		ok: !0,
		value: t === void 0 ? e.type === `text` || e.type === `json` ? e.value : toJsonValue$1(e.value) : toJsonValue$1(t)
	};
}
function outcomeFromInterrupted(e, t) {
	if (e?.outcome === `completed` && e.output !== void 0) return {
		ok: !0,
		value: e.output
	};
	let n = e?.outcome;
	return n === `failed` || n === `rejected` ? fail(n === `rejected` ? `DENIED` : `TOOL_ERROR`, e?.error ?? interruptedCallResult(e), n) : fail(`INTERRUPTED`, interruptedCallResult(e, t), `abandoned`);
}
function resumeDurableBatch(e, t, n) {
	let r = readDurableState(e);
	let i = r?.pendingBatch;
	if (!r || !i) return e;
	let a = [];
	let o = i.calls.map((e, r) => {
		let o = Object.hasOwn(i.settled, String(r)) ? i.settled[String(r)] : void 0;
		let s = t.work[e.callId];
		let c = s?.phase.kind === `settled` ? void 0 : n?.(e.callId);
		let l = o ?? (s?.phase.kind === `settled` ? outcomeFromPart(s.phase.result) : c && (c.call !== void 0 || c.approved !== void 0) ? outcomeFromInterrupted(c.call, { approved: c.approved }) : fail(`INTERRUPTED`, c?.message ?? `This call did not run.`, `interrupted`));
		return !o && l.ok && a.push(r), l;
	});
	let { pendingBatch: s, recovered: c, ...l } = r;
	let { waiting: u, ...d } = e;
	let f = d.task !== void 0 && d.task.waitingOn !== void 0 ? (() => {
		let { waitingOn: e, ...t } = d.task;
		return t;
	})() : d.task;
	let p = {
		batchId: i.batchId,
		calls: i.calls,
		outcomes: o,
		...a.length > 0 && { unvalidatedIndices: a }
	};
	return {
		...d,
		...f !== void 0 && { task: f },
		state: {
			...l,
			pendingBatchOutcomes: p
		}
	};
}
function recoverDurableInterrupted(e, t, n) {
	let r = readDurableState(e);
	let i = r ? [...t].filter(([t]) => isDurableChildCall(e.callId, t)) : [];
	if (!r || !i.length || n?.fullProjection && !i.some(([, e]) => e.started && e.outcome === void 0) && i.every(([e, t]) => r.recovered?.[e]?.started === t.started && r.recovered?.[e]?.outcome === t.outcome)) return e;
	let a = Object.fromEntries(i.map(([e, { error: t, name: n, outcome: r, output: i, started: a }]) => [e, {
		name: n,
		started: a,
		...t !== void 0 && { error: t },
		...r !== void 0 && { outcome: r },
		...i !== void 0 && { output: i }
	}]));
	return {
		...e,
		state: {
			...r,
			recovered: {
				...r.recovered,
				...a
			}
		}
	};
}
async function startParent(e, t, n, r, i) {
	if (!r || t.view().projection.view.calls[n]?.status !== `requested`) return;
	let a = approvedClearance(t.view().projection.view, n) ?? (await decideApproval(r, {
		abortSignal: e.config.abortSignal,
		callId: n,
		input: i
	})).clearance;
	a && await t.publish(startCall(a));
}
async function loadCatalog(e, t) {
	let n = e.catalog ?? await stepCatalog(stepSourceOf(e.runtime, e.store));
	let r = !e.catalog && t.size > 0 ? n.narrow(t) : n;
	return e.runtime.setFrameworkTools(frameworkToolNames(r)), r;
}
const durableBatchHooks = {
	collectPendingCalls: function(e, t) {
		let { pendingBatch: n, pendingBatchOutcomes: r } = t;
		if (r) return r.calls.map((e, t) => ({
			...e,
			outcome: r.outcomes[t]
		}));
		if (!n) return [];
		let i = e.view().projection.view.calls;
		return n.calls.map((e, t) => {
			let r = i[e.callId];
			return {
				...e,
				outcome: n.settled[String(t)] ?? (r?.status === `settled` ? outcomeFromInterrupted({
					...r.error && { error: r.error.message },
					name: r.capability.name,
					outcome: r.outcome,
					...r.output !== void 0 && { output: r.output },
					started: !0
				}) : fail(`INTERRUPTED`, "The durable tool call was cancelled before it completed.", `abandoned`))
			};
		});
	},
	contextHelpers: function(e) {
		let t = new Set(e.state.excludedTools ?? []);
		let n;
		return {
			runOpenTool: async (r, i) => {
				if (t.has(r)) throw Error(`"${r}" is not available in this call.`);
				let a = n ??= await loadCatalog(e, t);
				let o = a.get(r);
				if (o && isRunnableTool(o)) {
					if (o.approval !== void 0) throw Error(`"${r}" requires approval and cannot run inline.`);
					return { value: toJsonValue$1(await o.execute(i ?? {}, {
						abortSignal: e.runtime.config.abortSignal,
						ctx: e.runtime.ctx,
						messages: [],
						toolCallId: e.callId,
						toolDirectory: a.directory
					})) };
				}
			},
			toolPolicy: (r) => t.has(r) ? `excluded` : (n ?? e.catalog)?.get(r)?.approval !== void 0 && isRunnableTool((n ?? e.catalog).get(r)) ? `gated` : `open`
		};
	},
	recoverInterrupted: recoverDurableInterrupted,
	resumeBatch: resumeDurableBatch,
	runCallToolsBatch: async function(e, t) {
		let { callId: n, definition: r, runtime: i, store: a } = e;
		let o = e.state;
		let s = `batch:${o.round ?? 0}`;
		let c = t.callTools;
		let l = t.options;
		let u = r && registrationOf(r);
		let d = u?.kind === `durable` ? u.admission : void 0;
		let { abortSignal: f, steeringSignal: p } = i.config;
		let yielded = () => e.yieldSignal?.aborted === !0;
		let steered = () => e.detached !== !0 && e.yieldSignal === void 0 && e.onSteer === `cancel` && p?.aborted === !0;
		let m = new Set(o.excludedTools ?? []);
		let validateOut = async (e, t, n) => {
			if (!n.ok) return n;
			let r = e.callable.get(t.name) ?? e.get(t.name);
			let i = r?.outputSchema ?? await d?.resolveOutputSchema?.(e, t.name, r, n.value);
			let a = i ? await asSchema(toModelSchema(i, `output`)).validate?.(n.value) : void 0;
			return !a || a.success ? n : fail(`INVALID_OUTPUT`, `InvalidToolOutput: "${t.name}" returned a value that doesn't match its output schema: ${toErrorMessage(a.error)}`);
		};
		if (yielded()) return o.pendingBatchOutcomes || await e.persist(void 0), {
			kind: `parked`,
			stepResult: {
				outcome: {
					kind: `continue`,
					checkpoint: !0
				},
				session: a.session()
			}
		};
		if (o.pendingBatchOutcomes) {
			let { outcomes: t } = o.pendingBatchOutcomes;
			if (o.pendingBatchOutcomes.unvalidatedIndices?.length) {
				let n = await loadCatalog(e, m);
				let r = new Set(o.pendingBatchOutcomes.unvalidatedIndices);
				t = await Promise.all(o.pendingBatchOutcomes.calls.map((e, i) => r.has(i) ? validateOut(n, c[i] ?? {
					...e,
					kind: `call`
				}, t[i]) : t[i]));
			}
			return await e.persist(void 0, {
				pendingBatch: void 0,
				pendingBatchOutcomes: void 0,
				recovered: void 0
			}), {
				event: {
					kind: `tools`,
					outcomes: t
				},
				kind: `event`
			};
		}
		let h = /* @__PURE__ */ new Set();
		for (let e of c) {
			if (h.has(e.id)) throw Error(`Duplicate request id "${e.id}" in durable tool batch "${s}".`);
			h.add(e.id);
		}
		if (!c.length) return {
			event: {
				kind: `tools`,
				outcomes: []
			},
			kind: `event`
		};
		let g = new Set(o.admittedAgentCalls ?? []);
		let _ = await loadCatalog(e, m);
		await startParent(i, a, n, r, o.input);
		let v = o.event ?? a.position();
		let y = /* @__PURE__ */ new Map();
		let b = [];
		let x = /* @__PURE__ */ new Map();
		let callsView = () => a.view().projection.view.calls;
		let S = [];
		for (let e = 0; e < c.length; e += 1) {
			let t = c[e];
			let r = durableChildCallId(n, s, t.id);
			let i = o.recovered && Object.hasOwn(o.recovered, r) ? o.recovered[r] : void 0;
			if (i && (i.started || i.outcome !== void 0)) {
				y.set(e, await validateOut(_, t, outcomeFromInterrupted({
					...i,
					outcome: i.outcome
				})));
				continue;
			}
			let u = d?.checkEntry?.(_, t.name, t.input);
			let f;
			let p = t.input;
			let m = !1;
			let h = t.outputSchema;
			if (u !== void 0) {
				if (`issue` in u) {
					y.set(e, fail(u.code ?? `INVALID_TOOL`, u.issue));
					continue;
				}
				({entry: f, input: p} = u), m = u.isAgent === !0, h = u.outputSchema ?? t.outputSchema;
			} else if (t.name === "eve__search") {
				y.set(e, fail(`INVALID_TOOL`, `"${t.name}" cannot be called directly; use ctx.toolDirectory.`));
				continue;
			} else {
				if (!(f = _.callable.get(t.name) ?? _.get(t.name))) {
					y.set(e, fail(`NOT_FOUND`, `No tool named "${t.name}".`));
					continue;
				}
				if (f.endsTurn !== void 0 && f.endsTurn !== !1) {
					y.set(e, fail(`UNAVAILABLE`, `"${t.name}" ends the turn and cannot be called here.`));
					continue;
				}
			}
			let v = await checkToolCallInput(f, p, r);
			if (v.kind !== `valid`) {
				y.set(e, fail(`INVALID_INPUT`, v.kind === `threw` ? toErrorMessage(v.error) : d?.formatInputIssue?.(_, f, v.message) ?? v.message));
				continue;
			}
			let C = isDelegateRegistration(registrationOf(f));
			if (C && h !== void 0) {
				y.set(e, fail(`INVALID_INPUT`, `Tool "${t.name}" does not support outputSchema on core-subagent continuations.`));
				continue;
			}
			let w = h ? {
				...v.value,
				outputSchema: h
			} : v.value;
			let T = m || C && w.op === void 0;
			let E = callsView()[r];
			if (steered()) E?.status === `requested` && S.push(r), y.set(e, NOT_RUN);
			else {
				if (!E) {
					if (T && l?.maxSubagents !== void 0 && g.size >= l.maxSubagents) {
						y.set(e, fail(`AGENT_LIMIT_REACHED`, `EXECUTE_AGENT_LIMIT_REACHED: a program may call agents at most ${String(l.maxSubagents)} times; "${t.name}" was not called.`));
						continue;
					}
					let { action: i, hidden: o, presentationLabel: s } = createPresentedRuntimeActionRequestFromToolCall({
						toolCall: {
							input: w,
							toolCallId: r,
							toolName: t.name,
							type: `tool-call`
						},
						tools: _
					});
					await a.publish(requestCall({
						action: i,
						hidden: o,
						label: s,
						owner: { callId: n }
					}));
				}
				T && g.add(r), x.set(t.name, f), b.push({
					callId: r,
					entry: f,
					index: e,
					input: w,
					toolName: t.name
				});
			}
		}
		let C = c.map((e) => ({
			callId: durableChildCallId(n, s, e.id),
			id: e.id,
			input: e.input,
			name: e.name
		}));
		let snapshotBatch = () => ({
			batchId: s,
			calls: C,
			settled: Object.fromEntries([...y].map(([e, t]) => [String(e), t]))
		});
		let w = g.size > 0 ? { admittedAgentCalls: [...g] } : {};
		b.length > 0 ? await e.persist(void 0, {
			...w,
			pendingBatch: snapshotBatch()
		}) : g.size > 0 && await e.persist(void 0, w);
		let T = l?.timeoutMs;
		let E;
		let D;
		let O = !1;
		let onOuterAbort = () => E?.abort(f?.reason);
		if (T !== void 0 && b.length > 0) {
			if (T <= 0) throw new DurableBatchTimeoutError(0);
			E = new AbortController(), f?.aborted ? E.abort(f.reason) : f?.addEventListener(`abort`, onOuterAbort, { once: !0 }), (D = setTimeout(() => (O = !0, E?.abort(new DurableBatchTimeoutError(T))), T)).unref?.();
		}
		let k;
		try {
			let t = E?.signal ?? f;
			let r = scheduleBatchIfConfigured(i.config.harness, a, b);
			let s;
			try {
				s = t ? await raceAbort(r, t) : await r;
			} catch (n) {
				if (t?.aborted || O) throw n;
				for (let e of b) await settleFailedCall(e, n, a.publish);
				throw await e.persist(void 0, { pendingBatch: void 0 }), n;
			}
			b.length > 0 && (k = await executeCalls(b, {
				abortSignal: t,
				approvalMemory: resolveHitlHandlers(i.config)?.humanInputContext(a).approvalMemory,
				beforeToolStart: async () => void await i.config.checkpoint?.(a.session()),
				continuations: i.config.continuations,
				ctx: i.ctx,
				event: v,
				...o.excludedTools && { excludedTools: o.excludedTools },
				maxConcurrency: l?.maxConcurrency && l.maxConcurrency > 0 ? Math.min(32, Math.floor(l.maxConcurrency)) : 32,
				maxResultBytes: 16777216,
				messages: a.session().history,
				mode: `evaluate`,
				programCall: !0,
				publish: a.publish,
				...s && { schedule: s },
				...e.detached !== !0 && e.yieldSignal === void 0 && e.onSteer === `cancel` && p && { shouldStop: steered },
				telemetry: attemptTelemetryOf(i, a, n),
				tools: withOwnOutputs({
					directory: _.directory,
					get: (e) => x.get(e) ?? _.get(e)
				}),
				...e.detached !== !0 && e.yieldSignal !== void 0 && { yieldSignal: e.yieldSignal }
			}));
		} catch (e) {
			throw e instanceof BatchResultBudgetError ? new DurableJournalLimitError(e.actualBytes, e.limitBytes) : O && !f?.aborted ? new DurableBatchTimeoutError(T) : e;
		} finally {
			D && clearTimeout(D), E && f?.removeEventListener(`abort`, onOuterAbort);
		}
		if (throwIfTurnAborted(f), O) throw new DurableBatchTimeoutError(T);
		let A = k ? k.continuations.filter((e) => e.detached === !0) : [];
		let j = k ? k.continuations.filter((e) => e.detached !== !0) : [];
		A.length > 0 && await a.apply(saveContinuations(a.view(), A));
		let M = new Set(k ? [
			...k.asks.map((e) => e.call.callId),
			...k.signIns.map((e) => e.callId),
			...j.map((e) => e.callId)
		] : []);
		if (k) {
			let e = new Map(k.toolResults.map((e) => [e.toolCallId, e.output]));
			let t = new Map(b.map((e) => [e.callId, e.index]));
			await Promise.all([...k.settled, ...k.denied].map(async ({ part: n }) => {
				let r = t.get(n.toolCallId);
				r !== void 0 && y.set(r, await validateOut(_, c[r], outcomeFromPart(n.output, e.get(n.toolCallId))));
			}));
		}
		if (steered()) {
			let e = callsView();
			for (let t of b) !y.has(t.index) && !M.has(t.callId) && e[t.callId]?.status === `requested` && S.push(t.callId);
		}
		if (S.length && await a.publish(interruptCalls(S, "superseded-by-message")), !M.size || !k) {
			let t = c.map((e, t) => y.get(t) ?? NOT_RUN);
			return yielded() ? (await e.persist(void 0, {
				pendingBatch: void 0,
				pendingBatchOutcomes: {
					batchId: s,
					calls: C,
					outcomes: t
				},
				recovered: void 0
			}), {
				kind: `parked`,
				stepResult: {
					outcome: {
						kind: `continue`,
						checkpoint: !0
					},
					session: a.session()
				}
			}) : (await e.persist(void 0, {
				pendingBatch: void 0,
				recovered: void 0
			}), {
				event: {
					kind: `tools`,
					outcomes: t
				},
				kind: `event`
			});
		}
		let N = b.filter((e) => M.has(e.callId)).map((e) => ({
			input: e.input,
			toolCallId: e.callId,
			toolName: e.toolName,
			type: `tool-call`
		}));
		await e.persist({ hookTokens: [`batch:${n}`] }, {
			pendingBatch: snapshotBatch(),
			recovered: void 0
		});
		let P = await parkOrDispatchBatch(i, a, {
			event: v,
			...o.excludedTools && { excludedTools: o.excludedTools },
			messages: [{
				content: N,
				role: `assistant`
			}],
			program: { callId: n },
			tools: _
		}, {
			asks: k.asks,
			clearances: k.clearances,
			continuations: j,
			signIns: k.signIns
		});
		let F = e.detached === !0 && P.outcome.kind === `waiting` ? parkDetachedStep(i, a, P.outcome.wakeAt) : P;
		return {
			kind: `parked`,
			stepResult: F.outcome.kind === `continue` ? {
				...F,
				outcome: {
					kind: `continue`,
					checkpoint: !0
				}
			} : F
		};
	},
	startParent
};
function isAuthContext(e) {
	return isObject(e) && isObject(e.attributes) && typeof e.authenticator == `string` && typeof e.principalId == `string` && typeof e.principalType == `string`;
}
function readAuthContexts(e) {
	let t = [];
	for (let n of e ?? []) isAuthContext(n) && t.push(n);
	return t;
}
function authContextToJson(e) {
	let t = {};
	for (let [n, r] of Object.entries(e.attributes)) t[n] = Array.isArray(r) ? [...r] : r;
	return {
		attributes: t,
		authenticator: e.authenticator,
		...e.issuer !== void 0 && { issuer: e.issuer },
		principalId: e.principalId,
		principalType: e.principalType,
		...e.subject !== void 0 && { subject: e.subject }
	};
}
function readSnapshotRecord(e) {
	if (isObject(e) && `current` in e && `initiator` in e) return {
		current: e.current ?? null,
		initiator: e.initiator ?? null,
		...Array.isArray(e.steeredBy) && { steeredBy: e.steeredBy }
	};
}
function taintSnapshot(e, t) {
	let n = readAuthContexts(e.steeredBy);
	let r = isAuthContext(e.current) ? e.current : null;
	let i = taintSteeredBy(n, r, t);
	if (i !== n) return {
		nextSnapshot: {
			...e,
			steeredBy: i.map(authContextToJson)
		},
		nextSteered: i
	};
}
function taintContinuationsForQuestionResponder(e, t, n) {
	if (n == null || t.length === 0) return { updates: [] };
	let r = /* @__PURE__ */ new Map();
	let i = detachedOwnerOfCall(e);
	let a;
	let o;
	for (let s of t) {
		let t = (e.detached ?? []).find((e) => e.callId === s || e.task?.taskId === s) ?? i.get(s);
		if (t !== void 0) {
			let e = r.get(t.callId) ?? t;
			if (e.task?.authSnapshot !== void 0) {
				let t = taintSnapshot(e.task.authSnapshot, n);
				if (t !== void 0) {
					let n = {
						...e,
						task: {
							...e.task,
							authSnapshot: t.nextSnapshot
						}
					};
					r.set(n.callId, n), a = n, o = t.nextSteered;
				}
			}
			continue;
		}
		let c = /* @__PURE__ */ new Set();
		let l = s;
		for (; l !== void 0 && !c.has(l);) {
			c.add(l);
			let t = e.batches.find((e) => Object.hasOwn(e.work, l));
			if (t === void 0) break;
			let i = t.work[l];
			if (i?.phase.kind === `running_driver`) {
				let e = r.get(l) ?? {
					callId: l,
					...i.phase.driver
				};
				if (isObject(e.state) && isObject(e.state.authSnapshot)) {
					let t = readSnapshotRecord(e.state.authSnapshot);
					if (t !== void 0) {
						let i = taintSnapshot(t, n);
						if (i !== void 0) {
							let t = {
								...e.state,
								authSnapshot: {
									current: i.nextSnapshot.current,
									initiator: i.nextSnapshot.initiator,
									...i.nextSnapshot.steeredBy !== void 0 && { steeredBy: [...i.nextSnapshot.steeredBy] }
								}
							};
							r.set(l, {
								...e,
								state: t
							});
						}
					}
				}
			}
			l = t.owner;
		}
	}
	return {
		...a !== void 0 && { detachedOwner: a },
		...o !== void 0 && { nextSteered: o },
		updates: [...r.values()]
	};
}
const KIND$1 = "builtin-durable";
const textEncoder = new TextEncoder();
function assertJournalLimit(e, t) {
	let n = JSON.stringify(e);
	if (n.length * 3 <= t) return;
	let r = textEncoder.encode(n).byteLength;
	if (r > t) throw new DurableJournalLimitError(r, t);
}
const tablesOf = (e) => e.view().projection.view;
function standingAnswer(e, t) {
	return Object.values(tablesOf(e).responses).filter((e) => e.interactionId === t && e.status === `admitted`).sort((e, t) => e.introducedAt - t.introducedAt).at(-1);
}
const answerOf = (e) => ({
	...e.value?.optionId !== void 0 && { optionId: e.value.optionId },
	...e.value?.text !== void 0 && { text: e.value.text }
});
function inspectHooked(e, t) {
	let n = tablesOf(e);
	return continuationsOfKind(e, t).map((t) => {
		let r = t.waiting?.hookTokens?.filter((e) => n.interactions[e] !== void 0);
		if ([...t.waiting?.askIds ?? [], ...r ?? []].some((t) => n.interactions[t]?.status !== `open` || standingAnswer(e, t) !== void 0) !== !0) return t;
		let { waiting: i, ...a } = t;
		return a;
	});
}
const openAsks = (e, t) => e.apply(askInteractions(e.view(), t));
const settleAsks = (e, t, n) => e.apply(acceptAnswers(e.view(), t, n));
const asksAbout = (e, t) => Object.values(tablesOf(e).interactions).filter((e) => e.status === `open` && `callId` in e.subject && e.subject.callId === t);
const withdrawAsks = (e, t, n) => e.apply(withdrawInteractions(e.view(), t.map((e) => e.interactionId), n));
const isSimpleWakeWait = (e) => `wakeAt` in e && !(`child` in e) && !(`tasks` in e);
function continuationWaitOf(e) {
	if (e) {
		if (isSimpleWakeWait(e)) {
			if (!Number.isFinite(e.wakeAt)) throw TypeError(`wakeAt must be finite: ${e.wakeAt}`);
			return { wakeAt: e.wakeAt };
		}
		if (`tasks` in e) {
			if (e.wakeAt !== void 0) {
				if (!Number.isFinite(e.wakeAt)) throw TypeError(`wakeAt must be finite: ${e.wakeAt}`);
				return { wakeAt: e.wakeAt };
			}
			return { hookTokens: [`detached-task-done`] };
		}
		return `hook` in e ? { hookTokens: [e.hook] } : void 0;
	}
}
function readSettledTaskEntries(e) {
	return Array.isArray(e) ? e.filter((e) => isObject(e) && typeof e.id == `string` && typeof e.block == `string` && (e.status === `completed` || e.status === `failed`)) : [];
}
function boundTasksOf(e, t, n, r) {
	let snapshot = () => {
		let e = (t.view().turn.detached ?? []).filter((e) => e.task?.status !== `idle` && e.task?.status !== `cancelled`);
		let n = e.map((e) => e.task?.taskId ?? e.callId);
		let r = taskRequestKindsFor(t.view().projection.view, n);
		let i = [];
		let a = [];
		for (let e of n) {
			let t = r.get(e);
			t !== void 0 && t.length > 0 ? i.push({
				id: e,
				waitingOn: t
			}) : a.push(e);
		}
		let o = earliestWakeAt(e);
		return {
			awaiting: i,
			...o !== void 0 && { earliestWakeAt: o },
			working: a
		};
	};
	return {
		async cancel(n) {
			let r = (t.view().turn.detached ?? []).filter((e) => e.task?.status !== `cancelled`).find((e) => (e.task?.taskId ?? e.callId) === n);
			if (r !== void 0) {
				let n = r.task?.resumable === !0 && r.task.taskKind !== `agent`;
				let i = r.task?.toolName ?? r.kind;
				if (r.task?.status === `idle`) return {
					resumable: n,
					status: `already_finished`,
					tool: i
				};
				let a = e.config.continuations?.find((e) => e.kind === r.kind);
				a && await a.cancel(e, t, r.callId);
				let o = snapshot();
				return o.working.length === 0 && o.awaiting.length === 0 && await wakeTaskWaiterOrDeliverResult(t), {
					resumable: n,
					status: `cancelled`,
					tool: i
				};
			}
			let i = t.view().projection.view.tasks[n];
			if (i !== void 0) return {
				resumable: !1,
				status: `already_finished`,
				tool: i.name
			};
		},
		deliverResultsAfterSettle(e) {
			for (let t of e) n.push(t);
		},
		...r !== void 0 && { settled: r },
		snapshot
	};
}
function flushAfterSettle(e, t) {
	if (t.length === 0) return;
	let n = activeTurnIdOf(e.view().projection);
	let r = createFrameworkUserMessage(`task.result`, t.join(`
`));
	e.setSession(changeHistory(e.session(), { append: [n === void 0 ? r : anchorToTurn(r, n)] }));
}
async function checkpointSession(e, t) {
	try {
		await e.config.checkpoint?.(t.session());
	} catch (e) {
		throw new SessionStreamWriteError(e);
	}
}
async function checkpointStart(e, t, n, r, i, a) {
	if (!r || tablesOf(t).calls[n]?.status !== `requested`) return;
	let o = approvedClearance(tablesOf(t), n) ?? (await decideApproval(r, {
		abortSignal: a,
		callId: n,
		input: i
	})).clearance;
	o !== void 0 && (await t.apply(startCall(o)), await checkpointSession(e, t));
}
function authSnapshotOf(e) {
	if (e === void 0) return;
	let t = e.get(AuthKey) ?? null;
	let n = e.get(InitiatorAuthKey) ?? t;
	let r = e.get(SteeredByKey);
	return {
		current: t,
		initiator: n,
		...r?.length && { steeredBy: [...r] }
	};
}
function packAuthSnapshot(e) {
	if (e !== void 0) return {
		current: e.current,
		initiator: e.initiator,
		...e.steeredBy !== void 0 && { steeredBy: [...e.steeredBy] }
	};
}
function readAuthSnapshot(e) {
	if (isObject(e) && `current` in e && `initiator` in e) return {
		current: e.current ?? null,
		initiator: e.initiator ?? null,
		...Array.isArray(e.steeredBy) && { steeredBy: e.steeredBy }
	};
}
async function withDetachedAuthSnapshot(e, t, n, r) {
	return !t || e === void 0 ? await r(e) : await runWithDetachedAuthSnapshot(e, n, r);
}
async function taintDetachedOwnerForQuestionResponder(e) {
	let { callId: t, responder: n, runtime: r, store: i } = e;
	let a = taintContinuationsForQuestionResponder(i.view().turn, [t], n);
	if (a.updates.length !== 0) {
		if (await i.apply(saveContinuations(i.view(), a.updates)), a.detachedOwner !== void 0 && a.nextSteered !== void 0 && r.ctx) {
			r.ctx.set(SteeredByKey, [...a.nextSteered]);
			let e = r.ctx.get(SessionKey);
			e !== void 0 && r.ctx.setVirtualContext(SessionKey, {
				...e,
				auth: {
					...e.auth,
					steeredBy: [...a.nextSteered]
				}
			});
		}
		return a.detachedOwner ?? a.updates.find((e) => e.callId === t);
	}
}
function waitingOnOfWait(e) {
	if (e) {
		if (`ask` in e) return `person`;
		if (`child` in e) return `child`;
		if (`hook` in e) return `hook`;
		if (`wakeAt` in e) return `timer`;
	}
}
function waitingOnOfContinuationWait(e) {
	if (e) {
		if (e.askIds?.length) return `person`;
		if (e.hookTokens?.length) return `hook`;
		if (e.wakeAt !== void 0) return `timer`;
	}
}
function packResumableContinuation(e, t, n, r, i, a, o) {
	let s = `detach` in r || void 0;
	let c = `detach` in r ? r.detach.wait : r.wait;
	let l = `detach` in r ? r.detach.state : r.state;
	let { authSnapshot: u, pending: d, started: f, ...p } = n;
	let m = continuationWaitOf(c) ?? o?.preservedWaiting;
	let h = c && !isSimpleWakeWait(c) ? c : o?.preservedPending;
	let g = o?.started ?? !0;
	let _ = {
		...p,
		...!s && u !== void 0 && { authSnapshot: u },
		...h !== void 0 && { pending: h },
		...g && { started: !0 },
		state: l
	};
	assertJournalLimit(_, i);
	let v;
	if (`detach` in r) {
		let t = (isObject(u) ? readAuthSnapshot(u) : void 0) ?? authSnapshotOf(a);
		let i = r.detach.waitingOn ?? waitingOnOfWait(c) ?? waitingOnOfContinuationWait(m);
		v = {
			...t !== void 0 && { authSnapshot: t },
			holdsTurn: r.detach.holdsTurn ?? !0,
			...r.detach.keepTaskOpen === !0 && { keepTaskOpen: !0 },
			status: `working`,
			taskId: r.detach.taskId ?? e,
			taskKind: r.detach.taskKind ?? `tool`,
			toolName: n.toolName,
			...i !== void 0 && { waitingOn: i }
		};
	}
	return {
		callId: e,
		...!s && o?.canBackground && { canBackground: !0 },
		...s && { detached: s },
		kind: KIND$1,
		onSteer: s ? `keep` : t,
		...!s && o?.startedAtMs !== void 0 && { startedAtMs: o.startedAtMs },
		state: _,
		...v !== void 0 && { task: v },
		version: 1,
		...m && { waiting: m }
	};
}
const dropPending = ({ pending: e, ...t }) => t;
const KIND = "builtin-durable";
const AUTHORED_TOOL_KIND = Symbol.for(`eve.authored-source-kind`);
function brandResumableTool(e, t) {
	let { admission: n, builtinId: r, canBackground: i, delegation: a, detaches: o, execute: s, onCancel: c, onDetach: l, onDiscardPending: u, onSteer: d, program: f, resume: p, start: m, visibility: h, ...g } = e;
	let _ = m !== void 0 && p !== void 0 ? {
		...i !== void 0 && { canBackground: i },
		...o && { detaches: o },
		...c && { onCancel: c },
		...l && { onDetach: l },
		...u && { onDiscardPending: u },
		resume: p,
		start: m
	} : void 0;
	let v = {
		...n && { admission: n },
		...t?.batch && { batch: !0 },
		...r !== void 0 && { builtinId: r },
		...i !== void 0 && { canBackground: i },
		...a && { delegation: a },
		...o && { detaches: o },
		...s !== void 0 && { execute: s },
		kind: `durable`,
		onSteer: d ?? `cancel`,
		...f && { program: f },
		..._ && { spec: _ },
		...t?.tasks && { tasks: !0 }
	};
	let y = {
		...g,
		execute: s ?? (() => {
			throw Error(`Resumable tools require the eve runtime.`);
		}),
		...h === `deferred` && { deferred: !0 },
		[TOOL_BRAND]: !0
	};
	return Object.defineProperty(y, AUTHORED_TOOL_KIND, {
		enumerable: !1,
		value: `defineTool`
	}), typeof g.description == `string` && Object.defineProperty(y, Symbol.for(`eve.definition-source-key`), {
		configurable: !0,
		value: `tool:${g.description}`
	}), Object.assign(y, withRegistration(v));
}
const resumableSpecOf = (e, t, n) => {
	let r = n && registrationOf(n);
	if (!n || r?.kind === `durable` && !r.external) return r?.kind === `durable` && r.spec ? r.spec : Object.hasOwn(e, t) ? e[t] : void 0;
};
const isCancelProjection = (e) => isObject(e) && `output` in e && (e.isError === void 0 || typeof e.isError == `boolean`);
const DRIVER_OPTION_KEYS = /* @__PURE__ */ new Set([
	`definitions`,
	`extendContext`,
	`maxJournalBytes`,
	`now`,
	`onWait`,
	`pendingCancelCalls`
]);
function isSpecMap(e) {
	let t = Object.entries(e);
	return t.length === 0 ? !1 : t.some(([e]) => !DRIVER_OPTION_KEYS.has(e)) ? !0 : t.some(([, e]) => isObject(e) && typeof e.start == `function` && typeof e.resume == `function`);
}
function staticDurableDefinition(e, t) {
	if (e !== void 0) {
		for (let n of registrations(e)) if (n.name === t && n.registration.kind === `durable` && !n.registration.external) return n.definition;
	}
}
async function cancelResumableContinuation(e, t, n, r) {
	await cancelOwnedBatchDescendants(t, n, r, "The durable tool call was cancelled before it completed.");
	let i = findContinuation(n, r, KIND);
	let a = i && readResumableContinuationState(i);
	let o = n.view().turn.batches.find((e) => r in e.work)?.work[r];
	let s = a?.toolName ?? o?.call.toolName;
	let { def: c } = await e.loadDef(t, n, s, a?.input ?? o?.call.input ?? null, a);
	i && !i.detached && a && await durableBatchHooks.startParent(t, n, r, c, a.input);
	let l = c && registrationOf(c);
	let u = s ? resumableSpecOf(e.specs, s, c) : void 0;
	let d = i?.onSteer === `cancel` || l?.kind === `durable` && l.onSteer === `cancel`;
	await withdrawAsks(n, asksAbout(n, r), d ? "superseded-by-message" : "The durable tool call was cancelled before it completed.");
	let f = [];
	let p = a?.pending?.tasks === !0 ? readSettledTaskEntries(a.pending.settled) : void 0;
	let m = {
		pendingBatchCalls: a && e.pendingCancelCalls?.(n, a),
		steeringSignal: t.config.steeringSignal,
		tasks: boundTasksOf(t, n, f, p)
	};
	let h = i?.detached ? i : detachedOwnerOfCall(n.view().turn).get(r);
	let g = u?.onCancel && a ? await withDetachedAuthSnapshot(t.ctx, h !== void 0, h?.task?.authSnapshot, (i) => Promise.resolve(u.onCancel(a.state, e.ctxOf(r, i, AbortSignal.timeout(5e3), void 0, m, {
		runtime: i ? {
			...t,
			ctx: i
		} : t,
		store: n
	})))) : void 0;
	if (i?.detached) return void await n.apply(endContinuation(n.view(), r, `cancelled`));
	let settle = async (e, i, a) => {
		await settleProjectedContinuationCall(t, n, r, s, c, e, i, a), flushAfterSettle(n, f);
	};
	if (g !== void 0) return isCancelProjection(g) ? await settle(g.output, g.isError === !0, g.usage) : await settle(g, !1);
	if (d) return await settle({ interrupted: !0 }, !1);
	await settleContinuationCall(t, n, r, s, {
		type: `error-text`,
		value: "The durable tool call was cancelled before it completed."
	});
}
async function detachResumableContinuation(e, t, n, r) {
	let i = findContinuation(n, r, KIND);
	let a = i && readResumableContinuationState(i);
	if (!i || i.detached || !a) return;
	let { catalog: o, def: s } = await e.loadDef(t, n, a.toolName, a.input, a);
	let c = resumableSpecOf(e.specs, a.toolName, s);
	if (!c?.onDetach) {
		await cancelResumableContinuation(e, t, n, r);
		return;
	}
	await checkpointStart(t, n, r, s, a.input, t.config.abortSignal);
	let l = asksAbout(n, r);
	l.length > 0 && await withdrawAsks(n, l, `asker-ended`);
	let u = e.ctxOf(r, t.ctx, t.config.abortSignal, o?.directory, void 0, {
		runtime: t,
		store: n
	});
	let d = await Promise.resolve(c.onDetach(a.state, u));
	let f = n.view().turn.batches.some((e) => e.owner === r);
	let p = d.wait === void 0 && f ? i.waiting ?? { hookTokens: [`batch:${r}`] } : void 0;
	let m = d.wait === void 0 && !f && a.pending !== void 0 && `callTools` in a.pending ? a.pending : void 0;
	let h = packResumableContinuation(r, `keep`, a, { detach: d }, e.maxBytes, t.ctx, {
		...m !== void 0 && { preservedPending: m },
		...p !== void 0 && { preservedWaiting: p },
		started: a.started === !0
	});
	let g = await projectContinuationOutput(t, n, r, a.toolName, s, d.receipt, !1);
	await n.apply(detachContinuation(n.view(), {
		continuation: h,
		receipt: {
			part: {
				output: g,
				toolCallId: r,
				toolName: a.toolName,
				type: `tool-result`
			},
			result: {
				callId: r,
				kind: `tool-result`,
				output: d.receipt,
				toolName: a.toolName
			}
		}
	}, t.config.continuations));
}
function startResumableContinuation(e, t) {
	let { callId: n, ctx: r, definition: i, event: a, excludedTools: o, input: s, toolName: c } = t;
	let l = i && registrationOf(i);
	if (l?.kind !== `durable` || l.external) return;
	let u = l.spec;
	if (Object.hasOwn(e.specs, c) ? u && u.start !== e.specs[c].start : !u) return;
	let d = Object.hasOwn(e.specs, c) ? e.specs[c] : u;
	let f = d?.onDetach !== void 0 && (d.canBackground === !0 || l?.kind === `durable` && l.canBackground === !0);
	let p = packAuthSnapshot(authSnapshotOf(r));
	let m = {
		...p !== void 0 && { authSnapshot: p },
		...l.builtinId !== void 0 && { builtinId: l.builtinId },
		...l.program !== void 0 && { builtinMeta: {
			...l.program.exclude !== void 0 && { exclude: [...l.program.exclude] },
			maxSubagents: l.program.maxSubagents
		} },
		...a && { event: a },
		...o?.length && { excludedTools: o },
		input: s ?? null,
		state: null,
		toolName: c,
		...a?.turnId && { turnId: a.turnId }
	};
	return {
		callId: n,
		...f && { canBackground: !0 },
		kind: KIND,
		onSteer: l.onSteer ?? `cancel`,
		startedAtMs: e.now(),
		state: m,
		version: 1
	};
}
async function startInlineResumableContinuation(e, t, n, r) {
	let i = readResumableContinuationState(t);
	let a = n && registrationOf(n);
	let o = i && !(a?.kind === `durable` && (a.batch || a.delegation || a.tasks)) ? resumableSpecOf(e.specs, i.toolName, n) : void 0;
	if (!i || !o) return {
		continuation: t,
		kind: `continuation`
	};
	let s = !t.detached && o.onDetach !== void 0 && (t.canBackground === !0 || o.canBackground === !0 || a?.kind === `durable` && a.canBackground === !0);
	let c = i.authSnapshot === void 0 ? (() => {
		let e = packAuthSnapshot(authSnapshotOf(r.ctx));
		return e === void 0 ? i : {
			...i,
			authSnapshot: e
		};
	})() : i;
	let l = e.ctxOf(t.callId, r.ctx, r.abortSignal, r.toolDirectory, s && r.yieldSignal !== void 0 ? { yieldSignal: r.yieldSignal } : void 0, void 0, {
		...r.messages !== void 0 && { messages: r.messages },
		...r.onProgress !== void 0 && { onProgress: r.onProgress },
		...r.responder !== void 0 && { responder: r.responder },
		toolName: i.toolName
	});
	let u;
	try {
		u = await o.start(c.input, l);
	} finally {
		settleResumableStart(l);
	}
	if (`done` in u) return {
		...u.isError && { isError: !0 },
		kind: `done`,
		output: u.done
	};
	if (r.abortSignal?.aborted) {
		if (o.onCancel) {
			let n = `detach` in u ? u.detach.state : u.state;
			await Promise.resolve(o.onCancel(n, e.ctxOf(t.callId, r.ctx, AbortSignal.timeout(5e3), r.toolDirectory))).catch(() => {});
		}
		return {
			isError: !0,
			kind: `done`,
			output: "The durable tool call was cancelled before it completed."
		};
	}
	let d = packResumableContinuation(t.callId, t.onSteer ?? `cancel`, c, u, e.maxBytes, r.ctx, {
		...s && { canBackground: !0 },
		startedAtMs: t.startedAtMs ?? e.now()
	});
	return `detach` in u ? {
		continuation: d,
		kind: `detach`,
		receipt: u.detach.receipt
	} : {
		continuation: d,
		kind: `continuation`
	};
}
async function cancelInlineResumableContinuation(e, t, n, r) {
	let i = readResumableContinuationState(t);
	let a = i ? resumableSpecOf(e.specs, i.toolName, n) : void 0;
	i && a?.onCancel && await Promise.resolve(a.onCancel(i.state, e.ctxOf(t.callId, r.ctx, AbortSignal.timeout(5e3), r.toolDirectory))).catch(() => {});
}
const defineResumableTool = (e, t) => brandResumableTool(e, t);
const defineBatchResumableTool = (e) => defineResumableTool(e, { batch: !0 });
export { HitlHandlersRequiredError, NO_INLINE_CALLS, SessionStreamWriteError, answerOf, applyConversationCacheControl, applyLastToolCacheBreakpoint, applySystemCacheBreakpoint, asksAbout, assertJournalLimit, attemptTelemetryOf, boundTasksOf, buildToolScheduleContext, cancelInlineResumableContinuation, cancelResumableContinuation, checkpointSession, checkpointStart, commitParkedStep, compileAttemptPromptCache, continuationWaitOf, createLockQueue, createRuntimeToolResultFromMessagePart, createRuntimeToolResultFromStepResult, createRuntimeToolResultFromToolError, createRuntimeToolResultFromValue, createToolResultMessagePartFromToolError, defineBatchResumableTool, defineResumableTool, detachResumableContinuation, dropPending, durableBatchHooks, durableContinuationsOf, endsTurnTools, executeCalls, executeInlineCalls, failedCall, findSessionStreamWriteError, flushAfterSettle, frameworkToolNames, hasLengthAdmissionHook, hasToolScheduleHook, inspectHooked, interruptedAttemptNote, interruptedCallResult, isDurableChildCall, isSimpleWakeWait, isSpecMap, isToolResultError, lateTaskSpend, modelIdentity, omitGatewayAutoCaching, omitPromptCaching, openAsks, packResumableContinuation, parkOrDispatchBatch, prepareModelTools, raceAbort, readSettledTaskEntries, recordLateSpend, recordRunUsage, recordUsage, repairDeferredToolCall, requestRun, resolveAdmittedLengthCalls, resolveApprovalOutcome, resolveBaseModelProfile, resolveHitlHandlers, resolveSingleToolCallDirective, resolveToolCallSchedule, resumableSpecOf, retryRun, runClearedToolCall, scheduleBatchIfConfigured, settleAsks, settleFailedCall, settleRun, standingAnswer, startInlineResumableContinuation, startResumableContinuation, startRun, staticDurableDefinition, stripToolCacheBreakpoints, supportsMultiSystemCacheBreakpoints, tablesOf, taintContinuationsForQuestionResponder, taintDetachedOwnerForQuestionResponder, taskSpend, throwIfSessionStreamDead, truncateNotedInput, unavailableToolMessage, waitingOnOfContinuationWait, withDetachedAuthSnapshot, withOwnOutputs, withUsageInEffect, withUsageSink, withdrawAsks };
