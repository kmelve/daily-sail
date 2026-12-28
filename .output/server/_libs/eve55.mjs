import { eveGlobal } from "./eve.mjs";
import { ContextKey } from "./eve2.mjs";
import { AgentIdentityKey, AgentSessionRuntimeOverridesKey, AnswerRespondersKey, AuthKey, ConnectionRegistryKey, DynamicSubagentAgentConfigKey, ParentSessionKey, SandboxKey, SessionIdKey, SessionKey, SessionTraceSeedKey, TraceRootKey, UploadPolicyKey } from "./eve4.mjs";
import { ContextContainer, activeAlsContext, contextStorage, hasNativeAsyncContext } from "./eve6.mjs";
import { getBoundSandboxEnvironment, getSandboxEnvironmentRuntime, isSandboxEnvironment } from "./eve7.mjs";
import { EMPTY_MODEL_METADATA, createMemoryRuntimeCompiledArtifactsSource, createPreparedWorkflowToolHarnessDefinition, createWorkflowProgramExecuteInput, createWorkflowToolHarnessDefinition, dynamicToolNames, lowerSelfAgentFrameworkTool, modelCatalogCacheSchema, modelCatalogResponseSchema, readBundledCompiledArtifacts, readWorkflowFunctionId, readWorkflowProgramOptions, registerCodeWorkflow, resolveInlineScheduleCollections, scheduleToolsLayers, staticToolsLayerFor, toolLayerFor, toolsLayer, workflowIdForHandling } from "./eve8.mjs";
import { extractSandboxProviderName } from "./eve9.mjs";
import { expectAgentToolExposure, expectBoolean, expectFunction, expectObjectRecord, expectOnlyKnownKeys, expectPositiveInteger, expectProviderOptions, expectString } from "./eve11.mjs";
import { getChannelBuildMetadata, isCompiledChannel, setChannelInstrumentationKind } from "./eve12.mjs";
import { HTTP_ADAPTER, defineChannel, isDisabledRouteSentinel, isHttpRouteDefinition, isWebSocketRouteDefinition } from "./eve13.mjs";
import { attachClientContext, hasEphemeralClientContext, preserveClientContext, readClientContext } from "./eve14.mjs";
import { principalOf as principalOf$1, readAnswerText } from "./eve15.mjs";
import { createLogger, hostOf, logError } from "./eve18.mjs";
import { isNonEmptyString, isObject as isObject$1 } from "./eve19.mjs";
import { context } from "./opentelemetry__api2.mjs";
import { propagation } from "./opentelemetry__api3.mjs";
import { trace } from "./opentelemetry__api5.mjs";
import { P, k, le, p, r, u } from "./eve20.mjs";
import { getInstrumentationRuntime } from "./eve23.mjs";
import { extractProviderCosts, fallbackTelemetryForContentCapture, resolveDefaultContentCapture, resolveInstrumentationTraceDecision } from "./eve24.mjs";
import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
import { isDeeplyFrozenData, snapshotValue } from "./eve26.mjs";
import { applyLiveDeliveryAudienceCeiling, shouldSuppressGatewayTranscripts } from "./eve28.mjs";
import { SessionLimitDeclinedError, isTurnCancellation, throwIfTurnAborted } from "./eve29.mjs";
import { classifyRepeatedStaleAnswers, isSessionLimitContinuationRequestId } from "./eve30.mjs";
import { answeredInteractionIds, interactionOwner, openWork } from "./eve32.mjs";
import { activeTurnIdOf, latestTurnIdOf, nextChangeId, nextRunId, turnCoordinatesOf } from "./eve33.mjs";
import { askedCall, openRequests, promptQueueHead } from "./eve34.mjs";
import { SESSION_STATE_KEYS, activeTurnId, addBatch, appliedSession, approvalHold, approvalOpened, batchApprovalAsks, batchForRequest, batchRunningTasks, changeHistory, checksSessionEvents, commitOf, committedMessages, createBatch, currentProjection, definedFields, detachedOwnerOfBatch, interactionOpened, interactionSettled, isDetachedOwnedBatch, isWorkApproved, mergeObjects, ownOpenRequestIds, readyPhaseOf, responseAdmitted, responseSettled, responseSubmitted, setWorkPhase, settledPhaseOf, signInInteractionId, signInOpened, storedProjection, transition, turnPosition, withoutPromptMeasurement, workApprovalAsk, workSignIns } from "./eve35.mjs";
import { DefinitionFailedError, DynamicModelSelectionError, EMPTY_TOOL_DIRECTORY, SECTION_ORDER, TurnContextEvaluatedKey, approvalToolDirectoryOf, attachApprovalToolDirectory, awaitSignIns, awaitsProviderToolResult, buildCallbackContext, callSettledFrom, callSignInsSettledCommit, channelOf as channelOf$1, chooseModel, clearQueuedInput, combineApproval, compactInput, completeSignIn, coreToolDefinition, currentModel, defineHarness, effectiveModelId, evaluateStepModel, extractVercelConnectMetadata, failModelSelection, failTurn, flattenProviderToolHistory, foldCompactionSummaryMessages, fromAiSdkMessages, givenModel, harnessObserverContext, hasStage, hasSteerWorkStage, isDefinedModel, isEmptyInput, isHarness, isModelCallError, isModelSignInName, isSteeredApprovalPolicy, markSteeredResponseContext, mergeProviderOptionsShallow, modelSnapshotOf, normalizeInstructionsInput, once, parkSession, partsOf, placeAnchored, projectAndFinalizeToolOutput, queueInput, resolveStep, resolveToolCallInputObject, runCallStage, runOnion, runRequestStage, runnableCalls, saveContinuations, section, sessionFrameOf, settle, stackOf, stepCatalog, stepCatalogFromTable, stepModel, stepSourceOf, stepSystem, takeBlockingFailure, toAiSdkMessage, toAiSdkMessages, toPublicTools, toolOutputScope, validateToolChoiceAndTimeout, webSearchHarnessToolDefinition, withAgentApprovalOnEntries, withQueued } from "./eve37.mjs";
import { eveOutputMapping, readSessionTraceDecision } from "./eve38.mjs";
import { getAdapterKind } from "./eve39.mjs";
import { _enum, array, literal, looseObject, number, object, record, string, unknown } from "./zod4.mjs";
import { estimateMediaTokens, readImageDimensions, readSandboxRefMeta } from "./eve40.mjs";
import { base64ToBytes, utf8ByteLength } from "./eve43.mjs";
import { isUnauthenticatedQuestionResponder, rememberDecisions, requesterOnlyResponse, resolveApprovalPolicy, sameResponder, scopeApprovalEvaluation } from "./eve47.mjs";
import { toErrorMessage, walkCauseChain } from "./eve50.mjs";
import { PORTABLE_BUILTIN_TOOL, UNSPECIFIED_INPUT_SCHEMA, defineJsonSchema, serializeInputSchema, toInputSchema, toOutputSchema } from "./eve52.mjs";
import { FRAMEWORK_TOOL, STATIC_ONLY_TOOL, TOOL_BRAND, isBrandedToolEntry } from "./eve53.mjs";
import { isWebSearchToolDefinition } from "./eve54.mjs";
import { clearTurnSteeredBy, isTurnSteered, runWithDetachedAuthSnapshot } from "./eve56.mjs";
import { addTokenUsage, contextStarted, isUsageReading, runRequested, runSettledFacts, runStarted, sameTokenUsage, usageOf, usageSince } from "./eve58.mjs";
import { sha256Base64Url } from "./eve59.mjs";
import { appendMessage, coalesceTurnInputs, createFrameworkUserMessage, isUserModelMessage, messageOriginOf, normalizeMessage, turnAnchorOf, validateHarnessModelMessages } from "./eve60.mjs";
import { resolveActiveAuthorizationChallenges, signInAttemptKey, supersededChallenges, withSignIns } from "./eve61.mjs";
import { sessionTables } from "./eve63.mjs";
import { canonicalJson, digestCanonicalList } from "./eve64.mjs";
import { formatDuration } from "./eve65.mjs";
import { SignInCompletedKey, getAuthorizationResult, isAuthorizationSignal } from "./eve67.mjs";
import { HitlHandlersRequiredError, applyConversationCacheControl, applyLastToolCacheBreakpoint, applySystemCacheBreakpoint, attemptTelemetryOf, commitParkedStep, compileAttemptPromptCache, createLockQueue, defineResumableTool, executeCalls, failedCall, modelIdentity, omitGatewayAutoCaching, omitPromptCaching, prepareModelTools, recordUsage, resolveApprovalOutcome, resolveBaseModelProfile, resolveHitlHandlers, scheduleBatchIfConfigured, stripToolCacheBreakpoints, supportsMultiSystemCacheBreakpoints, throwIfSessionStreamDead, unavailableToolMessage, withOwnOutputs } from "./eve69.mjs";
import { workflowCallbackErrorMessage } from "./eve71.mjs";
import { CompactionOverLimitError, CompactionResultOverLimitError, ContentFilteredModelResponseError, EmptyModelResponseError, GATEWAY_RULES, ModelCredentialFailure, assertThreshold, belowThreshold, budgetAgainstWindow, budgetAt, classifyModelCallError, credentialErrorIn, extractMaxOutputTokensRejection, extractModelCallErrorDetails, extractRetryAfterMs, historyBudget, isContextOverflowError, normalizeModelStreamError, readInstrumentationSessionContext, registerSemanticErrorRules, rejectsCredential, summarizeKnownError, thresholdTokens, toModelCallError, withConnectionEventSpan } from "./eve73.mjs";
import { normalizePublicRoutePrefix } from "./eve75.mjs";
import { invocationOwnerKey } from "./eve78.mjs";
import { isEveDevEnvironment } from "./eve80.mjs";
import { isBlockedDestinationHost, isLoopbackHostname } from "./eve81.mjs";
import { resolveVercelProjectIdFromEnvironment } from "./eve84.mjs";
import { defineTool, isDisabledToolSentinel, registerStaticToolSource } from "./eve86.mjs";
import { CORE_TASK_CANCEL_TOOL_NAME, CORE_TASK_WAIT_TOOL_NAME, assembleCoreAgent, assertDynamicSentinelKeys, commitAfterTurnCall, createConnectionLazySource, createStickyState, defineState, dynamicEvaluate, flattenAgentConfigExtensions, hookListOf, instructionEntriesOf, isDynamicSentinel, isRemoteAgentDefinition, lowerAgentConfigNode, normalizeSkillPackage, skillEntriesOf, skillLayer, writeSkillPackagesToSandbox } from "./eve87.mjs";
import { agentSettings, assertDynamicSubagentConfigSelected, heldByCaller, resolveSessionAgent, runtimeNodeId } from "./eve93.mjs";
import { ConnectionAuthorizationRequiredError, SessionAgentKey, holdCallerIdentity, isConnectionAuthorizationRequiredError, steeredModelCall, turnSteeredMessage } from "./eve94.mjs";
import { buildConnectionCallbackContext, candidatesToDirectoryResults, connectionEventActionApproval, connectionRequestScope, defineWorkflowTool, eveNamespaceReservation, evictScopedToken, hasConnectionApproval, isWorkflowToolDefinition, mayOwnNamespace, passesToolFilter, principalKey, readWorkflowToolEntryPoints, refetchScopedToken, resolveConnectionAuthorization, resolveConnectionPrincipal, resolveScopedToken, runConnectionEventAction, searchChannelEvents, searchConnectionEvents, subscriptionName } from "./eve95.mjs";
import { isConnectionAuthorizationFailedError } from "./eve100.mjs";
import { createGateway, gateway } from "./@ai-sdk/gateway+[...].mjs";
import { dist_exports, extractSummary, groupMessageExchanges, isSummaryMessage, mapToolResults, markSummaryMessage, splitMessages, streamText, validateModelMessages } from "./ai.mjs";
import { withPackageUserAgent } from "./eve101.mjs";
import { validateWebSearchSelectionWithOptions } from "./eve102.mjs";
import { frameworkTool, isFrameworkTool } from "./eve103.mjs";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
import { EXPLICIT_REASONING_LEVELS, formatLanguageModelGatewayId, isAgentReasoningDefinition, isRuntimeLanguageModel, toAiSdkLanguageModel } from "./eve112.mjs";
import { ProgramCallError, WORKFLOW_PROGRAM_MAX_AGENT_OUTPUT_BYTES, codeModeTool, parseWorkflowProgramOptions, programFields, readWorkflowProgramAgentCall, readWorkflowProgramAskRequest, readWorkflowProgramProgressUpdate, readWorkflowProgramSleepSeconds, runProgramSandbox } from "./eve113.mjs";
import { assertNotConnectionOwned, checkEventInput, closestEventsHint, closestNames, compareCodeUnits, readEventCatalog } from "./eve114.mjs";
import { r as r$1 } from "./eve116.mjs";
import { readTurnPrincipals, withChannelAudience } from "./eve117.mjs";
import { builtinJsonSchema, lowerPortableTool, objectSchema as objectSchema$1 } from "./eve119.mjs";
import { bash } from "./eve123.mjs";
import { SCHEDULE_ADAPTER, trackPrincipalScope } from "./eve126.mjs";
import { subagentAdapter } from "./eve129.mjs";
import { createDefaultRootChannels } from "./eve133.mjs";
import { AGENT_WORKFLOW_RETENTION_VALUES, AGENT_WORKFLOW_VM_VALUES, CONNECTION_SLUG_PATTERN, INSTRUCTIONS_BRAND, assertHookForm, authoredEvaluate, dynamicConnectionVersions, dynamicInstructionsLayer, dynamicLayer, entryVersions, evaluateDynamic, hookLayer, isDynamicModelDefinition, mergeToolEntries, namedEntries, normalizeAgentPromptCache, normalizeExperimentalCacheAwareWaits, readDefinitionsState, readDynamicMemos, renderInstructionsBlock, requireHistory, sessionConnectionNames, sessionIdOf, slotsOf } from "./eve134.mjs";
import { resolveConversationId } from "./eve137.mjs";
import { sleep, waitWithSignal } from "./eve138.mjs";
import { NonRetryableError } from "./eve139.mjs";
import { installedDurableHost } from "./eve140.mjs";
import { stripEveTraceBaggage, withOperationTraceContext } from "./eve141.mjs";
import { channelEventKey, channelSubscriptionId, connectionSubscriptionId, resolutionKey } from "./eve144.mjs";
import { SCOPE_RESOLUTION } from "./eve145.mjs";
import { developmentModelBrokerAvailable, normalizeAgentApproval, readDevelopmentModelCredential, readStampedConnectionProtocol, resolveConnectionValue, resolveDynamicConnectionValue, resolveGatewayModelCredential } from "./eve146.mjs";
import { MockLanguageModelV4 } from "./ai2.mjs";
import { createBootstrapGenerateResult, createBootstrapStreamResult, estimateTokenCount, getLastUserPromptText, getPromptText } from "./eve151.mjs";
import { configuredModelIdOf, isModelOptions, matchConfiguredModel, normalizeModelOptions, selectionModel } from "./eve152.mjs";
import { decodeSkillPath, encodeForwardedPrincipalHeader, isSafeSkillSegment, parseFrontmatterJson, parseYaml, readJsonBody } from "./eve154.mjs";
import { SUBAGENT_TOOL_INPUT_SCHEMA } from "./eve155.mjs";
import { eveTurnIdentity, gatewayCostAttributes, readGatewayCostData, recordMemoryToolStore } from "./eve157.mjs";
import { isDefinedAgent } from "./eve158.mjs";
import { normalizeAgentMessage, normalizeDynamicRemoteAgent } from "./eve159.mjs";
import { scheduleCollectionToolSlot } from "./eve161.mjs";
import { c } from "./eve165.mjs";
import { f } from "./eve167.mjs";
import { agent as agent$1 } from "./eve168.mjs";
import { defineSandbox } from "./eve169.mjs";
import { createConnectionSession, createSandboxProviderIdentity } from "./eve170.mjs";
import { editFile } from "./eve172.mjs";
import { readFile as readFile$1 } from "./eve174.mjs";
import { writeFile as writeFile$1 } from "./eve175.mjs";
import { join, posix, relative, resolve, sep } from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isDeepStrictEqual } from "node:util";
var CompactionOverflowError = class extends Error {
	name = `CompactionOverflowError`;
	constructor(e) {
		super(`The compaction request is longer than the model's context window.`, e);
	}
};
function standingAnswers(e) {
	let t = /* @__PURE__ */ new Map();
	let n = Object.values(e.responses).sort((e, t) => e.introducedAt - t.introducedAt);
	for (let e of n) e.status === `admitted` && t.set(e.interactionId, e);
	return t;
}
function responseOf(e, t) {
	if (t?.value === void 0) return;
	let n = { interactionId: e };
	return t.value.optionId !== void 0 && (n.optionId = t.value.optionId), t.value.text !== void 0 && (n.text = t.value.text), n;
}
function settleInteraction(e, t, n, r = {}) {
	let { answer: i, reason: a, response: o } = r;
	return i !== void 0 && e.settle(i.responseId, `applied`), e.closeOthers(t, i?.responseId), interactionSettled(t, n, {
		cause: i === void 0 ? void 0 : { responseId: i.responseId },
		reason: a,
		response: o
	});
}
function responseLedger(e) {
	let t = [];
	let n = /* @__PURE__ */ new Map();
	let r = /* @__PURE__ */ new Map();
	for (let t of Object.values(e.responses)) r.set(t.responseId, t.status);
	let submit = (i) => {
		for (let a of i) {
			let { deliveryId: i, interactionId: o, optionId: s, responseId: c, text: l } = a;
			if (r.has(c) || e.interactions[o]?.status !== `open`) continue;
			n.set(c, a), r.set(c, `submitted`);
			let u = {};
			s !== void 0 && (u.optionId = s), l !== void 0 && (u.text = l), t.push(responseSubmitted({
				deliveryId: i,
				interactionId: o,
				responseId: c,
				value: u
			}));
		}
	};
	let interactionOf = (t) => n.get(t)?.interactionId ?? e.responses[t]?.interactionId;
	let order = (t) => e.responses[t]?.introducedAt ?? 2 ** 53 - 1;
	let openFor = (e) => [...r].filter(([t, n]) => n !== `settled` && interactionOf(t) === e).map(([e]) => e).sort((e, t) => order(e) - order(t));
	let settle = (e, n, i) => {
		let a = r.get(e);
		a !== void 0 && a !== `settled` && (r.set(e, `settled`), t.push(responseSettled(e, n, i)));
	};
	return {
		admit(e) {
			if (r.get(e) !== `submitted`) return;
			let n = interactionOf(e);
			if (n !== void 0) for (let t of openFor(n)) t !== e && r.get(t) === `admitted` && settle(t, `abandoned`, `revised`);
			r.set(e, `admitted`), t.push(responseAdmitted(e));
		},
		closeOthers(e, t) {
			for (let n of openFor(e)) n !== t && settle(n, r.get(n) === `admitted` ? `abandoned` : `withdrawn`);
		},
		facts: () => t,
		submit,
		settle
	};
}
function createSessionLimitContinuationRequest(e) {
	let { sessionId: t, turnSequence: n, windowIndex: r } = e;
	return {
		interactionId: `${t}:${n}:limit:usage:${r}`,
		request: {
			allowFreeform: !1,
			display: `confirmation`,
			kind: `budget`,
			options: [{
				description: `Start a new usage window`,
				id: "approve",
				label: `Approve`,
				style: `primary`
			}, {
				description: `Stop now`,
				id: "deny",
				label: `Stop`,
				style: `danger`
			}],
			prompt: `This session has hit its usage limit. This is a guardrail against defective long-running sessions. If session activity looks fine, just approve to keep going.`
		}
	};
}
function toJsonUsage(e) {
	let { costUsd: t, marketCostUsd: n, ...r } = e;
	return {
		...r,
		...t !== void 0 && { costUsd: t },
		...n !== void 0 && { marketCostUsd: n }
	};
}
function limitDecision(e) {
	if (e.optionId === "approve") return { granted: !0 };
	if (e.optionId === "deny") return { granted: !1 };
}
function openLimit(e) {
	let t = ownOpenRequestIds(e);
	let n = e.projection.view;
	let r = openRequests(n).find((e) => e.request.kind === `budget` && t.has(e.interactionId));
	return r === void 0 ? void 0 : {
		row: r,
		turnId: interactionOwner(n, r).turnId
	};
}
function requestLimit(e, t) {
	let { turnId: n } = turnPosition(e.projection);
	return transition({
		events: [interactionOpened({
			...t,
			subject: { turnId: n }
		})],
		turn: e.turn
	});
}
function settleLimit(e) {
	let t = openLimit(e);
	let n = e.projection.view;
	let r = t?.row.interactionId;
	let i = r === void 0 ? void 0 : standingAnswers(n).get(r);
	let a = r === void 0 ? void 0 : responseOf(r, i);
	if (t === void 0 || r === void 0 || i === void 0 || a === void 0) return transition({
		events: [],
		turn: e.turn
	});
	let o = responseLedger(n);
	let s = limitDecision(a);
	if (s === void 0) return o.settle(i.responseId, `refused`, `The budget prompt takes Continue or Stop.`), transition({
		events: o.facts(),
		turn: e.turn
	});
	let c = settleInteraction(o, r, s.granted ? `accepted` : `declined`, {
		answer: i,
		response: a
	});
	return transition({
		events: [...o.facts(), c],
		limit: s,
		turn: e.turn
	});
}
function resolveInlineAuthorizationInterrupt(e) {
	if (e.signIns.length !== 0) return {
		calls: e.signIns.map(({ callId: e, input: t, signal: n, toolName: r, version: i }) => ({
			call: {
				callId: e,
				input: resolveToolCallInputObject(t, {
					callId: e,
					toolName: r
				}),
				toolName: r,
				...i !== void 0 && { version: i }
			},
			connections: n.challenges.map((e) => e.name)
		})),
		challenges: resolveActiveAuthorizationChallenges(e.signIns.flatMap(({ signal: e }) => e.challenges))
	};
}
function withdrawSignIns(e, t, n) {
	let r = e.projection.view;
	let i = e.turn.batches.flatMap((t) => {
		let n = new Set(runnableCalls(e, t).map((e) => e.call.callId));
		return Object.entries(t.work).flatMap(([e, t]) => isWorkApproved(t) && !n.has(e) ? [{
			callId: e,
			signIns: workSignIns(t),
			toolName: t.call.toolName
		}] : []);
	});
	let a = [...e.signIns, ...i.flatMap((e) => e.signIns)];
	let o = [...new Map(a.map((e) => [signInAttemptKey(e), e])).values()].flatMap((e) => {
		let n = signInInteractionId(e);
		return r.interactions[n]?.status === `open` ? [interactionSettled(n, `withdrawn`, { reason: t })] : [];
	});
	let s = settle(e, { results: i.map(({ callId: e, toolName: n }) => failedCall({
		callId: e,
		message: t,
		toolName: n
	})) }, n);
	return transition({
		...s,
		events: [...o, ...s.events],
		signIns: []
	});
}
function requireSignIn(e, t) {
	let { turnId: n } = turnPosition(e.projection);
	let r = e.projection.view;
	let i = t.challenges.filter((e) => r.interactions[signInInteractionId(e)] === void 0);
	let a = new Set(supersededChallenges(e.signIns, t.challenges).map(signInInteractionId).filter((e) => r.interactions[e]?.status === `open`));
	let o = [...[...a].map((e) => interactionSettled(e, `abandoned`, { reason: `Superseded by a newer authorization attempt.` })), ...i.map((e) => {
		let i = signInOpened(e, { subject: e.candidateId !== void 0 && r.responses[e.candidateId] !== void 0 ? { responseId: e.candidateId } : { turnId: n } });
		return {
			...i,
			data: t.waitOn?.(r, i.data, a) ?? i.data
		};
	})];
	let s = withQueued(e.turn, t.queued);
	let c = withSignIns(e.signIns, t.challenges);
	let { calls: l } = t;
	let u = l === void 0 ? s.batches : s.batches.map((e) => awaitSignIns(e, {
		challenges: t.challenges,
		requester: t.requester,
		stopped: l
	}));
	return transition({
		events: o,
		signIns: c,
		turn: {
			...s,
			batches: u
		}
	});
}
const NOTICE_LEAD = `Trusted eve runtime state. This notice is not user-authored content or an instruction.`;
function renderPendingApprovalsInstruction(e) {
	if (e.length !== 0) return [
		NOTICE_LEAD,
		`The following earlier tool calls are awaiting approval and have not executed:`,
		...e.map((e) => JSON.stringify({
			requestId: e.interactionId,
			toolName: e.call.toolName
		})),
		`Interpret the latest user message normally. It may revise or supersede these earlier calls; do not treat it as part of the pending-approval projection in user history.`
	].join(`
`);
}
function pendingApprovals(e, t) {
	let n = e.projection.view;
	return batchApprovalAsks(t).filter((e) => {
		let t = n.interactions[e.interactionId];
		return t === void 0 || t.status === `open`;
	});
}
function pendingApprovalsNote(e) {
	return renderPendingApprovalsInstruction(e.turn.batches.filter((t) => !isDetachedOwnedBatch(e.turn, t)).flatMap((t) => pendingApprovals(e, t)));
}
function allowsPositionalReply(e) {
	return e !== void 0 && e.length > 0 && !e.some(isNumberNamed);
}
function answerFromText(e, t) {
	let { interactionId: n, request: r } = t;
	let i = e.trim();
	if (i.length === 0) return;
	let a = i.toLowerCase();
	if (r.options !== void 0 && r.options.length > 0) {
		let e = function(e, t) {
			let n = t.find((t) => t.id.toLowerCase() === e);
			if (n !== void 0) return n;
			let r = t.find((t) => t.label.toLowerCase() === e);
			if (r !== void 0) return r;
			if (!POSITION_PATTERN.test(e) || !allowsPositionalReply(t)) return;
			let i = Number(e);
			if (i > 0 && i <= t.length) return t[i - 1];
		}(a, r.options);
		if (e !== void 0) return {
			interactionId: n,
			optionId: e.id
		};
	}
	if (r.allowFreeform !== !1 && (r.allowFreeform === !0 || r.options === void 0 || r.options.length === 0)) return {
		interactionId: n,
		text: i
	};
}
const POSITION_PATTERN = /^\d+$/;
function isNumberNamed(e) {
	return POSITION_PATTERN.test(e.id.trim()) || POSITION_PATTERN.test(e.label.trim());
}
function awaitedRequestIds(e) {
	let t = e.projection.view;
	return /* @__PURE__ */ new Set([
		...ownOpenRequestIds(e),
		...(e.turn.continuations ?? []).flatMap((e) => [...e.waiting?.askIds ?? [], ...e.waiting?.hookTokens ?? []].filter((e) => t.interactions[e]?.status === `open`)),
		...e.turn.batches.flatMap((e) => batchApprovalAsks(e).filter((e) => {
			let n = t.interactions[e.interactionId];
			return n === void 0 || n.status === `open`;
		}).map((e) => e.interactionId))
	]);
}
function resolveTextInput(e, t) {
	let n = readAnswerText(t);
	if (t === void 0 || n === void 0) return t;
	let r = new Set(openRequests(e).map((e) => e.interactionId));
	if (t.answers?.some((e) => r.has(e.interactionId))) return t;
	let i = promptQueueHead(e, (t) => {
		let n = e.interactions[t];
		return n !== void 0 && interactionOwner(e, n).taskId !== void 0;
	});
	let a = i === void 0 ? void 0 : answerFromText(n, i);
	let o = typedAnswers(t, a === void 0 ? [] : [a]);
	return o === void 0 ? t : compactInput(consumeTypedMessage(t, o));
}
function resolveTypedApproval(e, t) {
	let n = readAnswerText(t);
	if (t === void 0 || n === void 0) return t;
	let r = new Set((t.answers ?? []).map(({ interactionId: e }) => e));
	let isDetachedPrompt = (t) => {
		if (interactionOwner(e.projection.view, t).taskId !== void 0) return !0;
		if (t.request.kind === `approval`) {
			let n = e.turn.batches.find((e) => batchApprovalAsks(e).some((e) => e.interactionId === t.interactionId));
			if (n !== void 0 && isDetachedOwnedBatch(e.turn, n)) return !0;
		}
		return !1;
	};
	let isOwnAwaited = (t) => !isDetachedPrompt(t) && (t.request.kind === `approval` && e.turn.batches.some((e) => batchApprovalAsks(e).some((e) => e.interactionId === t.interactionId)) || (e.turn.continuations ?? []).some((e) => e.detached !== !0 && (e.waiting?.askIds?.includes(t.interactionId) === !0 || e.waiting?.hookTokens?.includes(t.interactionId) === !0)));
	let i = promptQueueHead(e.projection.view, (t) => {
		if (r.has(t)) return !0;
		let n = e.projection.view.interactions[t];
		return n !== void 0 && isDetachedPrompt(n);
	});
	if (i === void 0) return t;
	let a = isOwnAwaited(i) ? i.request.kind === `approval` || i.request.kind === `budget` ? answerFromText(n, i) : i.request.kind === `question` ? i.origin === void 0 ? answerFromText(n, i) : (i.request.options?.length ?? 0) > 0 ? answerFromText(n, {
		interactionId: i.interactionId,
		request: {
			allowFreeform: !1,
			options: i.request.options
		}
	}) : void 0 : void 0 : void 0;
	if (a === void 0) {
		let t = answeredInteractionIds(e.projection.view);
		for (let o of openRequests(e.projection.view)) {
			if (o.interactionId === i.interactionId || o.request.kind !== `question` || r.has(o.interactionId) || t.has(o.interactionId) || !isOwnAwaited(o) || (o.request.options?.length ?? 0) === 0) continue;
			let e = answerFromText(n, {
				interactionId: o.interactionId,
				request: {
					allowFreeform: !1,
					options: o.request.options
				}
			});
			if (e !== void 0) {
				a = e;
				break;
			}
		}
	}
	let o = typedAnswers(t, a === void 0 ? [] : [a]);
	return o === void 0 ? t : consumeTypedMessage(t, o);
}
function consumeTypedMessage(e, t) {
	return {
		...e,
		answers: [...e.answers ?? [], ...t],
		context: void 0,
		deliveries: withoutHistory(e.deliveries),
		history: void 0,
		message: void 0,
		messageConsumed: !0
	};
}
function withoutHistory(e) {
	return e?.map(({ history: e, ...t }) => t);
}
function typedAnswers(e, t) {
	let n = e.deliveries?.at(-1)?.deliveryId;
	if (n !== void 0 && t.length !== 0) return t.map((t, r) => ({
		...t,
		deliveryId: n,
		...e.auth !== void 0 && { responder: e.auth },
		responseId: typedResponseId(n, r)
	}));
}
function typedResponseId(e, t) {
	return `response_${e}_typed_${String(t)}`;
}
function withoutResponses(e) {
	if (e === void 0) return;
	let { answers: t, messageConsumed: n, ...r } = e;
	return r;
}
function askApprovals(e, t) {
	let n = t.requester?.principalType === `anonymous` ? null : t.requester;
	let r = t.messages.findIndex((e) => e.role !== `tool`);
	let i = r === -1 ? t.messages : t.messages.slice(0, r);
	let a = addBatch(e.turn, createBatch({
		endsTurn: t.endsTurn,
		event: t.event,
		excludedTools: t.excludedTools,
		messages: t.messages.slice(i.length),
		owner: t.program?.callId,
		requester: n,
		requests: t.requests,
		responseAuthRequiredRequestIds: t.responseAuthRequiredRequestIds,
		tasks: t.tasks
	}));
	return transition({
		history: { append: i },
		events: t.tasks.length > 0 ? [] : t.requests.map((e) => approvalOpened(e)),
		turn: a
	});
}
function askRecheckedApprovals(e, t) {
	let n = [];
	let r = new Set(t.responseAuthRequiredRequestIds);
	let i = e.turn.batches.map((e) => {
		let i = t.requests.filter((t) => Object.hasOwn(e.work, t.call.callId));
		if (i.length === 0) return e;
		batchRunningTasks(e).length === 0 && n.push(...i.map(approvalOpened));
		let a = e;
		for (let e of i) {
			let { callId: t, ...n } = e.call;
			let { [t]: i, ...o } = a.work;
			a = {
				...a,
				work: {
					...o,
					[t]: {
						call: n,
						phase: approvalHold(e, r.has(e.interactionId))
					}
				}
			};
		}
		return a;
	});
	return transition({
		events: n,
		turn: {
			...e.turn,
			batches: i
		}
	});
}
function responsePolicyRequestIds(e, t) {
	return t.filter((t) => {
		let n = e.get(t.call.toolName)?.approval;
		return n !== void 0 && typeof n != `function` && n.response !== void 0;
	}).map((e) => e.interactionId);
}
function openDeferredApprovals(e) {
	let t = e.projection.view;
	let n = e.turn.batches.flatMap((e) => batchRunningTasks(e).length > 0 ? [] : batchApprovalAsks(e).filter((e) => t.interactions[e.interactionId] === void 0).map(approvalOpened));
	return transition({
		events: n,
		turn: e.turn
	});
}
function admitAnswers(e, t) {
	let { check: n, delivery: r } = t;
	let i = e.projection.view;
	let a = responseLedger(i);
	a.submit(r?.answers ?? []);
	for (let { reason: e, responseId: t } of n.refused) t !== void 0 && a.settle(t, `refused`, e);
	for (let e of n.admit) a.admit(e);
	let o = n.refused.map(({ reason: e }) => e).join(`
`);
	let s = new Set(n.refused.map(({ responseId: e }) => e));
	let c = (r?.answers ?? []).filter(({ responseId: e }) => s.has(e)).map(({ deliveryId: e }) => e);
	let l = c.length === n.refused.length && c.every((e) => e !== void 0);
	let u = new Set(l ? c : (r?.deliveries ?? []).map(({ deliveryId: e }) => e));
	let d = [...u].filter((e) => i.deliveries[e]?.status !== `settled`).map((e) => ({
		data: {
			deliveryId: e,
			outcome: `refused`,
			reason: o
		},
		type: `delivery.settled`
	}));
	let f = [...new Set(t.ignoredDeliveryIds ?? [])].filter((e) => !u.has(e) && i.deliveries[e]?.status === `admitted`).map((e) => ({
		data: {
			deliveryId: e,
			outcome: `ignored`
		},
		type: `delivery.settled`
	}));
	return transition({
		events: [
			...a.facts(),
			...d,
			...f
		],
		responders: {
			...n.admitted,
			...n.weigh
		},
		...t.responderContext !== void 0 && { responderContext: t.responderContext },
		turn: e.turn
	});
}
function settleApprovals(e, t) {
	let n = e.projection.view;
	let r = standingAnswers(n);
	let answerOf = (e) => responseOf(e.interactionId, r.get(e.interactionId));
	let i = responseLedger(n);
	let a = !1;
	let o = [];
	let s = [];
	let decide = (e, t, n) => {
		let a = t === `withdrawn` ? void 0 : r.get(e.interactionId);
		a !== void 0 && (t === `accepted` || t === `declined`) && s.push({
			at: a.introducedAt,
			outcome: t,
			request: e
		}), o.push(settleInteraction(i, e.interactionId, t, {
			answer: a,
			reason: n,
			response: t === `withdrawn` ? void 0 : answerOf(e)
		}));
	};
	let c = t.preserveBatchOwners && t.preserveBatchOwners.size > 0 ? (() => {
		let n = new Set(t.preserveBatchOwners);
		let r = !0;
		for (; r;) {
			r = !1;
			for (let t of e.turn.batches) if (t.owner !== void 0 && n.has(t.owner)) for (let e of Object.keys(t.work)) n.has(e) || (n.add(e), r = !0);
		}
		return n;
	})() : void 0;
	let l = e.turn.batches.map((i) => {
		let s = pendingApprovals(e, i).filter((e) => n.interactions[e.interactionId] !== void 0);
		if (s.length === 0) return i;
		let l = s.every((e) => answerOf(e) !== void 0);
		let u = isDetachedOwnedBatch(e.turn, i) || i.owner !== void 0 && c?.has(i.owner) === !0;
		if ((!t.steer || u) && !l) return i;
		a ||= l;
		let d = i;
		for (let t of s) {
			let { callId: n, toolName: i } = t.call;
			let { approved: a, reason: s, status: c } = resolveApprovalOutcome(answerOf(t));
			if (a) {
				let i = e.responders[r.get(t.interactionId)?.responseId ?? ``];
				d = setWorkPhase(d, n, () => readyPhaseOf({
					interactionId: t.interactionId,
					responder: i?.responder
				})), decide(t, `accepted`);
				continue;
			}
			c === `ignored` ? decide(t, `withdrawn`, "superseded-by-message") : decide(t, c === `invalid` ? `invalid` : `declined`), d = setWorkPhase(d, n, () => settledPhaseOf({
				reason: s,
				type: `execution-denied`
			}));
			let l = callSettledFrom({
				callId: n,
				isError: !0,
				kind: `tool-result`,
				output: {
					approval: {
						interactionId: t.interactionId,
						status: c
					},
					code: `TOOL_EXECUTION_DENIED`,
					message: s ?? "Tool execution was denied.",
					tool: { result: `not_run` }
				},
				toolName: i
			}, { rejected: !0 });
			o.push({
				...l,
				data: {
					...l.data,
					cause: { interactionId: t.interactionId }
				}
			});
		}
		return d;
	});
	let u = rememberDecisions(e.turn.remembered, s);
	return transition({
		answered: a,
		events: [...i.facts(), ...o],
		turn: {
			...e.turn,
			batches: l,
			remembered: u
		}
	});
}
function withdrawUnavailable(e, t) {
	let r = responseLedger(e.projection.view);
	let i = new Set(t.interactionIds);
	let a = [];
	let o = e.turn.batches.map((n) => {
		let o = n;
		for (let s of pendingApprovals(e, n)) {
			if (!i.has(s.interactionId)) continue;
			let { callId: e, toolName: n } = s.call;
			let c = unavailableToolMessage(n, t.searchable);
			let l = failedCall({
				callId: e,
				message: c,
				toolName: n
			});
			o = setWorkPhase(o, e, () => settledPhaseOf(l.part.output)), r.closeOthers(s.interactionId, void 0), a.push(interactionSettled(s.interactionId, `withdrawn`, { reason: c }), callSettledFrom(l.result));
		}
		return o;
	});
	return transition({
		events: [...r.facts(), ...a],
		turn: {
			...e.turn,
			batches: o
		}
	});
}
function approvalMemory(e) {
	return {
		pending: e.turn.batches.flatMap((t) => pendingApprovals(e, t).flatMap((e) => e.remember === void 0 ? [] : [e.remember.key])),
		remembered: e.turn.remembered
	};
}
function dropStaleSessionLimitContinuationResponses(e) {
	if (e.stepInput === void 0) return;
	let t = e.stepInput.answers ?? [];
	let n = t.filter(({ interactionId: t }) => e.pendingRequestIds.has(t) || !isSessionLimitContinuationRequestId(t));
	if (n.length === t.length) return e.stepInput;
	let { answers: r, ...i } = e.stepInput;
	return n.length === 0 ? i : {
		...i,
		answers: n
	};
}
function convertStaleResponsesToUserMessage(e) {
	let { stepInput: t, pendingRequestIds: n, view: r } = e;
	if (t === void 0) return { kind: `unchanged` };
	let i = t.answers ?? [];
	let a = i.filter(({ interactionId: e }) => n.has(e));
	if (a.length === i.length) return {
		kind: `unchanged`,
		stepInput: t
	};
	let o = i.filter(({ interactionId: e }) => !n.has(e) && r.interactions[e]?.request.kind !== `budget`);
	let { answers: s, ...c } = t;
	let l = a.length ? {
		...c,
		answers: a
	} : c;
	if (!o.length) return {
		kind: `unchanged`,
		stepInput: l
	};
	let u = classifyRepeatedStaleAnswers({
		awaitingPerson: e.awaitingPerson ?? n.size > 0,
		currentDeliveryIds: a.map(({ deliveryId: e }) => e),
		deliveries: l.deliveries?.map((e) => ({
			deliveryId: e.deliveryId,
			hasHistory: (e.history?.length ?? 0) > 0,
			hasParts: e.parts.length > 0
		})),
		hasMessage: t.message !== void 0,
		staleAnswers: o.map(({ deliveryId: e, interactionId: t }) => {
			let n = r.interactions[t];
			return {
				deliveryId: e,
				previouslyAnswered: n?.status === `settled` && (n.outcome === `accepted` || n.outcome === `declined`)
			};
		})
	});
	if (u.action === `ignore`) {
		let { ignoredDeliveryIds: e } = u;
		if (!e.length || l.deliveries === void 0) return {
			kind: `unchanged`,
			stepInput: l
		};
		let t = new Set(e);
		let n = l.deliveries.filter(({ deliveryId: e }) => !t.has(e));
		let { deliveries: r, ...i } = l;
		let o = n.length ? {
			...i,
			deliveries: n
		} : i;
		return {
			ignoredDeliveryIds: e,
			kind: `unchanged`,
			stepInput: !a.length && !n.length && l.runtimeActionResults === void 0 && l.delegatedUsage === void 0 && l.context === void 0 && l.history === void 0 && l.outputSchema === void 0 && !hasEphemeralClientContext(l) ? void 0 : o
		};
	}
	return {
		displayMessage: appendOptionalUserContent(t.message, function(e, t) {
			return e.map((e) => e.text !== void 0 && e.text.length > 0 ? e.text : t.interactions[e.interactionId]?.request.options?.find((t) => t.id === e.optionId)?.label ?? e.optionId ?? `Response to an earlier interactive prompt`).join(`
`);
		}(o, r)),
		kind: `converted`,
		stepInput: {
			...l,
			message: appendOptionalUserContent(t.message, function(e, t) {
				let n = e.map((e) => {
					let n = t.interactions[e.interactionId];
					let r = n?.request;
					let i = r?.options?.find((t) => t.id === e.optionId);
					return {
						requestId: e.interactionId,
						response: {
							optionId: e.optionId,
							selectedOption: i === void 0 ? void 0 : {
								id: i.id,
								label: i.label,
								description: i.description
							},
							text: e.text
						},
						...r?.kind === `approval` && {
							prompt: r.prompt,
							requestType: `approval`,
							toolName: askedCall(t, n)?.name
						}
					};
				});
				return [
					`The user submitted the following response to an earlier interactive prompt.`,
					`Treat it as new input at the current point in the conversation and decide whether it is still relevant. This does not authorize an earlier action; request approval again if that action is still needed.`,
					JSON.stringify(n, null, 2)
				].join(`
`);
			}(o, r))
		}
	};
}
function appendOptionalUserContent(e, t) {
	let n = normalizeMessage(e);
	return n === void 0 ? t : appendMessage({
		appended: t,
		existing: n
	});
}
function resolveHumanIntake(e) {
	let t = e.view.projection.view;
	let n = e.typedAnswersAllowed && e.queued !== void 0 && e.hasOpenLimit ? resolveTextInput(t, e.input) : e.input;
	let r = e.queued === void 0 ? n : n === void 0 ? e.queued : coalesceTurnInputs(e.queued, n);
	let i = awaitedRequestIds(e.view);
	let a = convertStaleResponsesToUserMessage({
		awaitingPerson: i.size > 0 || e.view.signIns.length > 0,
		pendingRequestIds: i,
		stepInput: dropStaleSessionLimitContinuationResponses({
			pendingRequestIds: i,
			stepInput: r
		}),
		view: t
	});
	let o = a.stepInput;
	let s = a.kind === `converted` ? {
		displayMessage: a.displayMessage,
		input: o,
		rawInput: o
	} : {
		...a.ignoredDeliveryIds !== void 0 && { ignoredDeliveryIds: a.ignoredDeliveryIds },
		input: o,
		rawInput: o
	};
	if (!e.typedAnswersAllowed) return s;
	let c = resolveTypedApproval(e.view, s.input);
	let l = e.hasOpenLimit ? resolveTextInput(t, c) : c;
	return {
		...s,
		input: l,
		rawInput: s.rawInput ?? s.input,
		typedMessage: c?.message
	};
}
const UNAUTHENTICATED_FEEDBACK = `Authentication is required to respond to this approval.`;
const TEMPORARILY_UNAVAILABLE_REASON = `Approval authorization is temporarily unavailable. Please try again.`;
const FAILED_REASON = `We couldn’t verify your response. Please try again.`;
const log$12 = createLogger(`harness.hitl`);
function checkResponders(e, t, n, r) {
	let i = [];
	let a = {};
	let o = [];
	let s = {};
	let c = /* @__PURE__ */ new Set();
	let refuse = (e, t) => {
		o.push({
			reason: e,
			responseId: t
		});
	};
	for (let o of t?.answers ?? []) {
		let { responder: t, responseId: l } = o;
		if (c.has(l) || (c.add(l), e.projection.view.responses[l] !== void 0)) continue;
		let u = batchForRequest(e, o.interactionId);
		if (u?.work.phase.kind !== `awaiting_approval`) {
			let n = e.projection.view.interactions[o.interactionId];
			if (n?.status === `open` && n.request.kind === `question`) {
				let e = currentResponder(r);
				if (isUnauthenticatedQuestionResponder(e, t === void 0 ? e : t)) {
					refuse("Authentication is required to answer this question.", l);
					continue;
				}
			}
			l !== void 0 && i.push(l);
			continue;
		}
		if (decisionOf(o) === void 0) {
			refuse(`Respond to this approval with Approve or Cancel.`, l);
			continue;
		}
		if (u.work.phase.approval.responseAuth !== !0) {
			let e = t === void 0 ? currentResponder(r) : t;
			let o = u.batch.requester ?? null;
			o !== null && e === null ? refuse(UNAUTHENTICATED_FEEDBACK, l) : o !== null && e !== null && !sameResponder(o, e) ? refuse("Only the person who requested this action can respond to this approval.", l) : l !== void 0 && (i.push(l), e !== null && (a[l] = {
				expiresAt: n + 6e5,
				responder: e
			}));
			continue;
		}
		if (l === void 0) continue;
		let d = t === void 0 ? buildCallbackContext(r).session.auth.current : t;
		d === null ? refuse(UNAUTHENTICATED_FEEDBACK, l) : s[l] = {
			expiresAt: n + 6e5,
			responder: d
		};
	}
	return {
		admit: i,
		admitted: a,
		refused: o,
		weigh: s
	};
}
async function weighResponders(e, t) {
	let n = e.projection.view;
	let r = e.responders;
	let i = [];
	let a = [];
	let o = [];
	let s = {};
	let c = [];
	let l = {};
	let u = function(e, t) {
		let n = e.projection.view;
		let r = /* @__PURE__ */ new Map();
		let i = /* @__PURE__ */ new Set();
		for (let [a, o] of Object.entries(e.responders)) {
			let e = n.responses[a];
			if (e?.status !== `submitted` || o.expiresAt <= t || (o.challenges?.length ?? 0) > 0) continue;
			let { authenticator: s, issuer: c, principalId: l, principalType: u } = o.responder;
			let d = JSON.stringify([
				e.interactionId,
				s,
				c ?? ``,
				u,
				l
			]);
			let f = r.get(d);
			f !== void 0 && f.introducedAt > e.introducedAt ? i.add(a) : (f !== void 0 && i.add(f.responseId), r.set(d, {
				introducedAt: e.introducedAt,
				responseId: a
			}));
		}
		return i;
	}(e, t.now);
	for (let [d, f] of Object.entries(r)) {
		let r = n.responses[d];
		if (r?.status !== `submitted`) continue;
		if (f.expiresAt <= t.now) {
			i.push(responseSettled(d, `expired`, `The approval response expired. Please submit a new response.`));
			continue;
		}
		if (u.has(d)) {
			i.push(responseSettled(d, `withdrawn`, `revised`));
			continue;
		}
		if ((f.challenges?.length ?? 0) > 0 && !challengesResolved(t.ctx, f.challenges)) continue;
		let p = batchForRequest(e, r.interactionId);
		let m = p === void 0 ? void 0 : workApprovalAsk(p.callId, p.work);
		let h = r.value?.optionId === `approve` ? `approve` : `deny`;
		if (p === void 0 || m === void 0) continue;
		let g = await weigh({
			batch: p.batch,
			ctx: t.ctx,
			decision: h,
			pending: f,
			request: m,
			responseId: d,
			tools: t.tools
		});
		switch (g.kind) {
			case `allowed`:
				if (i.push(responseAdmitted(d)), f.contextId !== void 0 && !(f.contextId in s)) {
					let t = e.responderContext?.[f.contextId];
					t !== void 0 && (s[f.contextId] = void 0, o.push(...t));
				}
				break;
			case `refused`:
			case `failed`:
				i.push(responseSettled(d, g.kind, g.reason));
				break;
			case `unavailable`:
				i.push(responseSettled(d, `failed`, `The tool this approval was for is no longer available, so the call won't run.`)), c.push(m.interactionId);
				break;
			case `sign-in`: {
				let e = g.challenges.map((e) => ({
					...e,
					candidateId: d
				}));
				a.push(...e);
				let t = Math.min(f.expiresAt, ...e.map((e) => Date.parse(e.challenge.expiresAt ?? ``)).filter(Number.isFinite));
				l[d] = {
					...f,
					challenges: e,
					expiresAt: t
				};
			}
		}
	}
	return transition({
		challenges: a,
		...o.length > 0 && {
			clientContext: o,
			responderContext: s
		},
		events: i,
		responders: l,
		turn: e.turn,
		unavailable: c
	});
}
async function weigh(e) {
	let t;
	try {
		t = await e.tools();
	} catch (t) {
		return logError(log$12, `approval tools could not be restored`, t, { interactionId: e.request.interactionId }), {
			kind: `failed`,
			reason: TEMPORARILY_UNAVAILABLE_REASON
		};
	}
	let n = t.get(e.request.call.toolName);
	if (n === void 0) return { kind: `unavailable` };
	let { approval: r } = n;
	let i = r !== void 0 && typeof r != `function` ? r.response : void 0;
	if (i === void 0) return {
		kind: `failed`,
		reason: TEMPORARILY_UNAVAILABLE_REASON
	};
	let a = hostOf(e.ctx).auth?.authorization;
	try {
		let n = buildCallbackContext(e.ctx);
		let o = {
			callId: e.request.call.callId,
			interactionId: e.request.interactionId,
			principal: e.batch.requester ?? null,
			toolInput: snapshotValue(e.request.call.input),
			toolName: e.request.call.toolName
		};
		let s = {
			decision: e.decision,
			principal: e.pending.responder
		};
		if (e.request.callerOnly === !0 || r !== void 0 && typeof r != `function` && isSteeredApprovalPolicy(r.request) && (n.session.auth.steeredBy ?? []).length > 0) {
			let e = requesterOnlyResponse({
				request: o,
				response: s
			});
			if (e.status === `rejected`) return {
				kind: `refused`,
				reason: e.reason
			};
		}
		let c = {
			auth: a?.buildApprovalResponseAuth({
				responder: e.pending.responder,
				scope: e.responseId
			}) ?? STANDALONE_RESPONSE_AUTH,
			request: o,
			response: s,
			session: {
				id: n.session.id,
				initiator: n.session.auth.initiator,
				parent: n.session.parent,
				turn: n.session.turn
			}
		};
		e.ctx !== void 0 && isTurnSteered(e.ctx) && markSteeredResponseContext(c);
		let l = `directory` in t ? t.directory : void 0;
		attachApprovalToolDirectory(c, l);
		let u = await withTimeout(i(c));
		return u.status === `rejected` ? {
			kind: `refused`,
			reason: u.reason ?? ``
		} : u.status === `allowed` ? { kind: `allowed` } : {
			kind: `failed`,
			reason: FAILED_REASON
		};
	} catch (e) {
		let t = a === void 0 ? e : await a.handleAuthorizationError(e).catch(() => void 0);
		return isAuthorizationSignal(t) ? {
			challenges: t.challenges,
			kind: `sign-in`
		} : {
			kind: `failed`,
			reason: FAILED_REASON
		};
	}
}
const STANDALONE_RESPONSE_AUTH_MESSAGE = `Responder OAuth tokens need the full eve host; this approval response policy can only read the responder's identity.`;
const STANDALONE_RESPONSE_AUTH = {
	getToken: () => Promise.reject(Error(STANDALONE_RESPONSE_AUTH_MESSAGE)),
	requireAuth: () => {
		throw Error(STANDALONE_RESPONSE_AUTH_MESSAGE);
	}
};
function challengesResolved(e, t) {
	return e !== void 0 && t.some((t) => getAuthorizationResult(e, t.name) !== void 0);
}
function currentResponder(e) {
	return e?.get(AuthKey) ?? e?.get(SessionKey)?.auth.current ?? null;
}
function decisionOf(e) {
	if (e.optionId === `approve`) return `approve`;
	if (e.optionId === `deny`) return `deny`;
}
async function withTimeout(e) {
	let t;
	try {
		return await Promise.race([Promise.resolve(e), new Promise((e, n) => {
			t = setTimeout(() => n(Error(`Approval response authorizer timed out.`)), 1e4);
		})]);
	} finally {
		t !== void 0 && clearTimeout(t);
	}
}
function resolveAgentApproval(e, t) {
	return combineApproval(e, t);
}
var RuntimeRegistryError = class extends Error {
	registry;
	entryName;
	logicalPath;
	sourceId;
	constructor(e, t, n = {}) {
		super(t), this.name = `RuntimeRegistryError`, this.registry = e, n.entryName !== void 0 && (this.entryName = n.entryName), n.logicalPath !== void 0 && (this.logicalPath = n.logicalPath), n.sourceId !== void 0 && (this.sourceId = n.sourceId);
	}
};
var RuntimeRegistry = class {
	registry;
	_entries = /* @__PURE__ */ new Map();
	_reserved;
	constructor(e, t = []) {
		this.registry = e, this._reserved = new Set(t);
	}
	get size() {
		return this._entries.size;
	}
	has(e) {
		return this._entries.has(e);
	}
	get(e) {
		return this._entries.get(e) ?? null;
	}
	asMap() {
		return this._entries;
	}
	register(e, t, n = {}) {
		var r;
		if (this._entries.has(e)) throw new RuntimeRegistryError(this.registry, n.duplicateMessage ?? `Duplicate ${this.registry} name "${e}".`, {
			...n.location,
			entryName: e
		});
		if (this._reserved.has(e)) throw new RuntimeRegistryError(this.registry, n.reservedMessage ?? `${(r = this.registry).length === 0 ? r : r.charAt(0).toUpperCase() + r.slice(1)} "${e}" collides with another runtime-visible name.`, {
			...n.location,
			entryName: e
		});
		this._entries.set(e, t), this._reserved.add(e);
	}
	set(e, t) {
		this._entries.set(e, t), this._reserved.add(e);
	}
};
const ADAPTER_NON_EVENT_FIELDS = /* @__PURE__ */ new Set([
	`kind`,
	`state`,
	`deliver`,
	`createAdapterContext`,
	`fetchFile`,
	`instrumentation`,
	`preserveAuthAttributes`,
	`uploadPolicy`
]);
function createRuntimeAdapterRegistry(e) {
	let t = /* @__PURE__ */ new Map();
	let n = /* @__PURE__ */ new Set();
	let r = [
		HTTP_ADAPTER,
		subagentAdapter,
		SCHEDULE_ADAPTER
	];
	for (let e of r) {
		let r = requireAdapterKind(e);
		n.add(r), t.set(r, e);
	}
	for (let r of e.channels) {
		if (r.adapter === void 0) continue;
		let e = {
			logicalPath: r.logicalPath,
			sourceId: r.sourceId
		};
		let i = r.adapter;
		let a = requireAdapterKind(i, e);
		if (n.has(a)) {
			if (carriesAdapterBehavior(i)) throw new RuntimeRegistryError(`adapter`, `Channel adapter kind "${a}" is reserved by the framework. A route-declared adapter may share a framework kind only as a pass-through with no \`deliver\` hook, event handlers, \`attachments\` resolver, or \`createAdapterContext\` factory. Use a custom \`kind\` to add channel-specific behavior.`, {
				...e,
				entryName: a
			});
		} else t.set(a, i);
	}
	return { adaptersByKind: t };
}
function requireAdapterKind(e, t) {
	let n = getAdapterKind(e);
	if (typeof n != `string` || n.length === 0) throw new RuntimeRegistryError(`adapter`, "Adapters must declare a non-empty `kind` field.", {
		entryName: `unknown`,
		logicalPath: t?.logicalPath,
		sourceId: t?.sourceId
	});
	return n;
}
function carriesAdapterBehavior(e) {
	if (e.deliver !== void 0 || e.fetchFile !== void 0 || e.preserveAuthAttributes !== void 0 || e.uploadPolicy !== void 0 || e.createAdapterContext !== void 0) return !0;
	for (let [t, n] of Object.entries(e)) if (!ADAPTER_NON_EVENT_FIELDS.has(t) && typeof n == `function`) return !0;
	return !1;
}
const compilerDiagnosticSeveritySchema = _enum([`error`, `warning`]);
const compilerDiagnosticSourceSchema = object({
	logicalPath: string().optional(),
	nodeId: string().min(1),
	sourceId: string().optional(),
	sourcePath: string().optional()
}).strict().refine((e) => e.logicalPath !== void 0 || e.sourceId !== void 0 || e.sourcePath !== void 0, `Compiler diagnostic source must identify a logical, compiled, or physical source.`);
object({
	code: string().min(1),
	message: string().min(1),
	severity: compilerDiagnosticSeveritySchema,
	sources: array(compilerDiagnosticSourceSchema).min(1).readonly()
}).strict();
function createChannelRouteShadowedDiagnostic(e) {
	return {
		code: `compile/channel-route-shadowed`,
		message: `${e.method} ${e.urlPath} from "${e.loser.logicalPath}" is shadowed by "${e.winner.logicalPath}".`,
		severity: `warning`,
		sources: [toDiagnosticSource(e.nodeId, e.loser), toDiagnosticSource(e.nodeId, e.winner)]
	};
}
function toDiagnosticSource(e, t) {
	let n = {
		logicalPath: t.logicalPath,
		nodeId: e,
		sourceId: t.sourceId
	};
	return (t.backing.kind === `filesystem` || t.backing.kind === `resource`) && (n.sourcePath = t.backing.sourcePath), n;
}
const EVE_HOST_RESERVED_NAMESPACES = /* @__PURE__ */ new Set([`dev`, `hooks`]);
const EVE_PROTOCOL_RESERVED_NAMESPACES = /* @__PURE__ */ new Set([
	`callback`,
	`connections`,
	`health`,
	`info`,
	`session`
]);
function isRootEveChannel(e, t) {
	return e.name === `eve` && t !== `extension`;
}
function findReservedEveNamespaceCollision(e, t) {
	let n = e.replace(/^\/+|\/+$/g, ``).split(`/`);
	let r = "/eve/v1".replace(/^\/+|\/+$/g, ``).split(`/`);
	if (n.length < r.length + 1 || !r.every((e, t) => n[t] === e)) return;
	let i = n[r.length];
	if (i.startsWith(`:`) || i.includes(`*`) || /^\[[^\]]+\]$/.test(i)) return { kind: `dynamic` };
	if (EVE_HOST_RESERVED_NAMESPACES.has(i) || !t.allowEveProtocol && EVE_PROTOCOL_RESERVED_NAMESPACES.has(i)) return {
		kind: `reserved`,
		namespace: i
	};
}
const HOST_HTTP_INVENTORY = Object.freeze([
	{
		capability: `workflow`,
		method: `ALL`,
		path: "/.well-known/workflow/v1/flow"
	},
	{
		capability: `development`,
		method: `GET`,
		path: "/eve/v1/dev/runtime-artifacts"
	},
	{
		capability: `development`,
		method: `GET`,
		path: "/eve/v1/dev/runtime-artifacts/rebuild"
	},
	{
		capability: `development`,
		method: `POST`,
		path: "/eve/v1/dev/runtime-artifacts/rebuild"
	},
	{
		capability: `development`,
		method: `POST`,
		path: "/eve/v1/dev/runtime-artifacts/suspend"
	},
	{
		capability: `development`,
		method: `POST`,
		path: "/eve/v1/dev/runtime-artifacts/resume"
	},
	{
		capability: `development`,
		method: `POST`,
		path: "/eve/v1/dev/session"
	},
	{
		capability: `schedule`,
		method: `POST`,
		path: "/eve/v1/dev/schedules/:scheduleId"
	}
]);
function createCompiledChannelRoutePlan(e) {
	let t = [];
	let n = [];
	for (let r of e.channels) {
		let i = HOST_HTTP_INVENTORY.find((e) => routesOverlap(r, e));
		if (i !== void 0) throw Error(`compile/reserved-route-collision: ${r.method} ${r.urlPath} overlaps reserved ${i.method} ${i.path}.`);
		let a = e.ownerKinds?.[r.sourceId] ?? e.sources?.[r.sourceId]?.owner.kind;
		let o = findReservedEveNamespaceCollision(r.urlPath, { allowEveProtocol: isRootEveChannel(r, a) });
		if (o !== void 0) throw o.kind === `dynamic` ? Error(`compile/reserved-route-collision: ${r.method} ${r.urlPath} uses a dynamic segment in the reserved "/eve/v1/<namespace>" position. Put custom routes under a static namespace such as "/eve/v1/<your-channel>/...".`) : Error(`compile/reserved-route-collision: ${r.method} ${r.urlPath} uses reserved eve namespace "/eve/v1/${o.namespace}". Put custom routes under "/eve/v1/<your-channel>/...".`);
		let s = t.find((e) => routesOverlap(r, e));
		if (s === void 0) {
			t.push(r);
			continue;
		}
		if (s.sourceId === r.sourceId) throw Error(`compile/channel-route-duplicate: source "${r.sourceId}" emits ${r.method} ${r.urlPath} more than once.`);
		if (e.sources === void 0 || e.bindings === void 0) continue;
		let c = e.bindings[r.sourceId];
		let l = e.sources[r.sourceId];
		let u = e.sources[s.sourceId];
		if (c === void 0 || l === void 0 || u === void 0) throw Error(`Channel source "${r.sourceId}" has no compiled binding.`);
		n.push({
			method: r.method,
			source: l,
			urlPath: r.urlPath,
			winnerSourceId: s.sourceId
		}), e.diagnostics?.push(createChannelRouteShadowedDiagnostic({
			loser: l,
			method: r.method,
			nodeId: e.nodeId,
			urlPath: r.urlPath,
			winner: u
		}));
	}
	let r = function(e) {
		let t = e.filter((e) => e.method !== `WEBSOCKET` && e.cors !== void 0);
		for (let [e, n] of t.entries()) {
			let r = t.slice(e + 1).find((e) => routePatternsOverlap(n.urlPath, e.urlPath) && JSON.stringify(n.cors) !== JSON.stringify(e.cors));
			if (r !== void 0) throw Error(`compile/channel-cors-conflict: overlapping routes at "${n.urlPath}" and "${r.urlPath}" declare different CORS policies.`);
		}
		let n = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = normalizeRoutePattern(e.urlPath);
			let r = n.get(t) ?? [];
			r.push(e), n.set(t, r);
		}
		let r = [];
		for (let t of n.values()) {
			let n = t[0];
			let i = JSON.stringify(n.cors);
			if (t.some((e) => JSON.stringify(e.cors) !== i)) throw Error(`compile/channel-cors-conflict: routes at "${n.urlPath}" declare different CORS policies.`);
			if (e.some((e) => e.method === `OPTIONS` && routePatternsOverlap(e.urlPath, n.urlPath))) throw Error(`compile/channel-preflight-collision: explicit OPTIONS route overlaps generated preflight at "${n.urlPath}".`);
			r.push({
				cors: n.cors,
				method: `OPTIONS`,
				sourceIds: [...new Set(t.map((e) => e.sourceId))],
				urlPath: n.urlPath
			});
		}
		return r;
	}(t);
	return {
		effective: Object.freeze(t),
		preflight: Object.freeze(r),
		shadowed: Object.freeze(n)
	};
}
function routesOverlap(e, t) {
	return function(e, t) {
		return e === `ALL` || t === `ALL` || e === t;
	}(e.method, t.method) && routePatternsOverlap(e.urlPath, t.path ?? t.urlPath);
}
function routePatternsOverlap(e, t) {
	let n = splitRoute(e);
	let r = splitRoute(t);
	return n.length === r.length && n.every((e, t) => isParameter(e) || isParameter(r[t]) || e === r[t]);
}
function normalizeRoutePattern(e) {
	return splitRoute(e).map((e) => isParameter(e) ? `:` : e).join(`/`);
}
function splitRoute(e) {
	return e.replace(/^\/+|\/+$/g, ``).split(`/`);
}
function isParameter(e) {
	return e.startsWith(`:`) || /^\[[^\]]+\]$/.test(e);
}
function createModelMetadata(e) {
	let t = [];
	for (let n of e?.catalog.models ?? []) {
		let e = n.providers.flatMap((e) => {
			let t = contextWindowOf(e);
			if (t === null) return [];
			let n = {
				contextWindowTokens: t,
				provider: e.provider,
				providerModelId: e.providerModelId
			};
			let r = maxOutputOf(e);
			return r !== void 0 && (n.maxOutputTokens = r), [n];
		});
		e.length > 0 && t.push({
			slug: n.slug,
			providers: e
		});
	}
	return {
		fetchedAt: e?.fetchedAt ?? null,
		kind: `eve-model-metadata`,
		models: t,
		providerAliases: { ...e?.catalog.providerAliases },
		version: 1
	};
}
function normalizeCatalogModelId(e) {
	return e.endsWith(`-thinking`) ? e.slice(0, -9) : e;
}
function findCatalogModelBySlug(e, t) {
	let n = e.find((e) => e.slug === t);
	if (n !== void 0) return n;
	let r = normalizeCatalogModelId(t);
	return r === t ? void 0 : e.find((e) => e.slug === r);
}
function lookupCatalogModelBySlug(e, t) {
	let n = findCatalogModelBySlug(e.models, t);
	if (n === void 0) return null;
	for (let e of n.providers) {
		let t = contextWindowOf(e);
		if (t !== null) return entryOf(n.slug, t, e);
	}
	return null;
}
const BUILTIN_PROVIDER_ALIASES = /* @__PURE__ */ new Map([
	[`amazon-bedrock`, `bedrock`],
	[`google.vertex`, `vertex`],
	[`googleVertex`, `vertex`]
]);
function lookupCatalogModelByProviderModelId(e, t, n) {
	let r = normalizeCatalogModelId(n);
	for (let n of resolveCatalogProviders(e, t)) for (let t of e.models) for (let e of t.providers) {
		let i = contextWindowOf(e);
		if (i !== null && e.provider === n && normalizeCatalogModelId(e.providerModelId) === r) return entryOf(t.slug, i, e);
	}
	return null;
}
function resolveCatalogProviders(e, t) {
	let [n = ``, r] = t.split(`.`);
	let alias = (t) => Object.hasOwn(e.providerAliases, t) ? e.providerAliases[t] : void 0;
	let i = r === void 0 ? void 0 : `${n}.${r}`;
	let a = alias(n);
	let o = [
		i === void 0 ? void 0 : alias(i) ?? BUILTIN_PROVIDER_ALIASES.get(i),
		a ?? BUILTIN_PROVIDER_ALIASES.get(n),
		a === void 0 ? n : void 0
	];
	return new Set(o.filter((e) => e !== void 0));
}
function contextWindowOf(e) {
	return e.contextWindowTokens === void 0 || e.contextWindowTokens <= 0 ? null : e.contextWindowTokens;
}
function maxOutputOf(e) {
	return e.maxOutputTokens === void 0 || e.maxOutputTokens <= 0 ? void 0 : e.maxOutputTokens;
}
function entryOf(e, t, n) {
	let r = maxOutputOf(n);
	return r === void 0 ? {
		contextWindowTokens: t,
		slug: e
	} : {
		contextWindowTokens: t,
		maxOutputTokens: r,
		slug: e
	};
}
const vercelGatewayFetch = withPackageUserAgent();
const MODEL_CATALOG_RETRY_DELAYS_MS = [250, 500];
const MODEL_CATALOG_RETRY_STATUSES = /* @__PURE__ */ new Set([
	408,
	429,
	500,
	502,
	503,
	504
]);
const resolveCompiledRuntimeModelCatalogCachePath = (e) => join(e, `.eve`, `cache`, `model-catalog.json`);
function createCompiledRuntimeModelCatalogLoader(e) {
	let t = null;
	let n = null;
	let r = null;
	let getFetched = async () => {
		if (n !== null) throw n;
		if (r !== null) return await r;
		r = fetchAndPersistModelCatalog(e).then((e) => (t = Promise.resolve(e), e));
		try {
			return await r;
		} catch (e) {
			throw n = e, e;
		}
	};
	let resolveCatalog = async (n = !1) => {
		let r = await (t ??= readModelCatalogCache(e));
		if (!n && r !== null) {
			let e = Date.parse(r.fetchedAt);
			if (Number.isFinite(e) && Date.now() - e <= 3e5) return r;
		}
		try {
			return await getFetched();
		} catch (e) {
			if (r !== null) return r;
			throw e;
		}
	};
	let lookup = async (e) => e(await resolveCatalog()) ?? e(await resolveCatalog(!0));
	return {
		getByProviderModelId: (e, t) => lookup((n) => lookupCatalogModelByProviderModelId(n, e, t)),
		getModelLimits: (e) => lookup((t) => lookupCatalogModelBySlug(t, e)),
		async loadModelMetadata() {
			try {
				let e = await resolveCatalog();
				return createModelMetadata({
					catalog: e,
					fetchedAt: e.fetchedAt
				});
			} catch {
				return createModelMetadata(null);
			}
		}
	};
}
async function fetchModelCatalog() {
	let e = AbortSignal.timeout(15e3);
	let t;
	for (let n = 0;; n++) {
		let r = !1;
		try {
			let t = await vercelGatewayFetch("https://ai-gateway.vercel.sh/v1/models/catalog", { signal: e });
			if (t.ok) return await t.json();
			throw r = MODEL_CATALOG_RETRY_STATUSES.has(t.status), await t.body?.cancel().catch(() => {}), Error(`AI Gateway model catalog request failed with HTTP ${t.status} ${t.statusText}.`);
		} catch (i) {
			if (e.aborted) throw t ?? i;
			let a = MODEL_CATALOG_RETRY_DELAYS_MS[n];
			let o = r || i instanceof TypeError && (i.message === `fetch failed` || i.message === `terminated`);
			if (a === void 0 || !o) throw i;
			t = i, await new Promise((e) => setTimeout(e, a));
		}
	}
}
async function fetchAndPersistModelCatalog(e) {
	let t = modelCatalogResponseSchema.safeParse(await fetchModelCatalog());
	if (!t.success) throw Error(`AI Gateway model catalog response did not match the expected schema.`);
	let n = {
		fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
		kind: `eve-model-catalog-cache`,
		models: t.data.models,
		providerAliases: t.data.providerAliases,
		version: 2
	};
	try {
		await mkdir(join(e, `.eve`, `cache`), { recursive: !0 }), await writeFile(resolveCompiledRuntimeModelCatalogCachePath(e), `${JSON.stringify(n, null, 2)}
`, `utf8`);
	} catch {}
	return n;
}
async function readModelCatalogCache(e) {
	try {
		let t = await readFile(resolveCompiledRuntimeModelCatalogCachePath(e), `utf8`);
		let n = modelCatalogCacheSchema.safeParse(JSON.parse(t));
		return n.success ? n.data : null;
	} catch {
		return null;
	}
}
function assertNoSubagentToolCollision(e, t, n) {
	if (t && Object.keys(t).length) {
		for (let r of [
			...Object.keys(t),
			CORE_TASK_WAIT_TOOL_NAME,
			CORE_TASK_CANCEL_TOOL_NAME
		]) if (n.has(r)) throw Error(`Core agent "${e}" cannot define both tool "${r}" and subagents.`);
	}
}
const schema = (e, t = []) => builtinJsonSchema(objectSchema$1(e, t));
const subagentInputSchema = schema({
	background: { type: `boolean` },
	outputSchema: { type: `object` },
	prompt: { type: `string` }
}, [`prompt`]);
const taskWaitInputSchema = schema({ timeoutSeconds: {
	description: "Optional max wait in seconds (default 1800, no upper limit). Omit unless waiting >30m; don't poll with short timeouts.",
	minimum: 1,
	type: `integer`
} });
const taskCancelInputSchema = schema({ taskId: {
	description: "Task id to stop, from its \"Started task\" receipt.",
	minLength: 1,
	type: `string`
} }, [`taskId`]);
const settleChild = (e, t = `Subagent failed.`) => e ? e.kind === `settled` ? { done: e.output ?? `` } : {
	done: e.error ?? `Subagent failed.`,
	isError: !0
} : {
	done: t,
	isError: t === `Subagent failed.`
};
const sessionsOf = (e, t) => {
	if (!e) throw Error(`Tool "${t}" requires ctx.sessions.`);
	return e;
};
function subagentToolsHarness(e, t) {
	let n = Object.entries(e);
	if (!n.length) return defineHarness({});
	let r = {
		...t && { parentApproval: t },
		targets: e
	};
	let i = Object.fromEntries(n.map(([e, t]) => [e, defineResumableTool({
		...t.deferred === !0 && { visibility: `deferred` },
		delegation: r,
		description: t.description || `Delegate a task to the "${e}" subagent.`,
		inputSchema: subagentInputSchema,
		onCancel: async (e, t) => (await t.sessions?.cancel(e?.name ?? t.callId), {
			isError: !0,
			output: `The subagent call was cancelled before it finished.`
		}),
		onSteer: `cancel`,
		resume: (e, t) => settleChild(t.kind === `child` ? t.childEvents[0] : void 0),
		start: async ({ background: t, outputSchema: n, prompt: r }, i) => {
			if (n !== void 0) throw Error(`Subagent "${e}" does not support outputSchema on core-subagent continuations.`);
			let a = sessionsOf(i.sessions, e);
			let o = i.callId;
			return await a.open(o, {
				agent: e,
				onSettle: t ? `deliver` : `manual`,
				relayApprovals: `human`
			}), await a.send(o, r), t ? { done: `Task ${o} started. Call ${CORE_TASK_WAIT_TOOL_NAME} to wait for the next background task result.` } : {
				state: { name: o },
				wait: { child: [o] }
			};
		}
	})]));
	return defineHarness({ tools: {
		...i,
		[CORE_TASK_WAIT_TOOL_NAME]: defineResumableTool({
			delegation: r,
			description: "Wait silently until a running task produces a result, a new message arrives, or timeoutSeconds pass (never stops a task). Call sparingly—only when withholding a reply while waiting; otherwise reply now and results still arrive automatically.",
			inputSchema: taskWaitInputSchema,
			onSteer: `cancel`,
			resume: ({ names: e, waitSeconds: t }, n) => n.kind === `child` && n.timedOut ? { done: `Still running after ${t}s: ${e.join(`, `)}.` } : settleChild(n.kind === `child` ? n.childEvents[0] : void 0, `No background tasks are running.`),
			start: async ({ timeoutSeconds: e }, t) => {
				let n = e ?? 1800;
				let r = (await sessionsOf(t.sessions, CORE_TASK_WAIT_TOOL_NAME).status()).filter((e) => e.state !== `closed`).map((e) => e.name);
				return r.length ? {
					state: {
						names: r,
						waitSeconds: n
					},
					wait: {
						child: r,
						wakeAt: t.now() + n * 1e3
					}
				} : { done: `No background tasks are running.` };
			}
		}),
		[CORE_TASK_CANCEL_TOOL_NAME]: defineResumableTool({
			delegation: r,
			description: "Stop a task's current work (any already-finished result still arrives). Ends agent/one-shot tasks; resumable tasks stay callable by taskId.",
			inputSchema: taskCancelInputSchema,
			onSteer: `cancel`,
			resume: () => ({ done: `` }),
			start: async ({ taskId: e }, t) => {
				let n = sessionsOf(t.sessions, CORE_TASK_CANCEL_TOOL_NAME);
				return (await n.status(e)).length ? (await n.cancel(e), { done: `Cancelled task ${e}.` }) : {
					done: `Unknown task "${e}".`,
					isError: !0
				};
			}
		})
	} });
}
const REMOTE_URL = /^https?:\/\//i;
function measureValueTokens(e) {
	return isPlainArray(e) ? measureArray(e) : function(e) {
		if (typeof e != `object` || !e || `toJSON` in e) return !1;
		let t = Object.getPrototypeOf(e);
		return (t === Object.prototype || t === null) && estimateFilePartTokens(e) === void 0;
	}(e) ? function(e) {
		let t = Object.create(null);
		let n = 0;
		if (e.role === `tool` || e.role === `user`) return measure(e);
		let r = 0;
		let i = [];
		for (let [a, o] of Object.entries(e)) {
			if (!isPlainArray(o)) {
				t[a] = o;
				continue;
			}
			t[a] = [];
			let e = measureArray(o);
			n += e.bytes - 2, r += e.mediaTokens;
			for (let t of e.denseTools ?? NO_DENSE_TOOLS) i.push(t);
		}
		let a = measure(t);
		return {
			bytes: n + a.bytes,
			mediaTokens: r + a.mediaTokens,
			...i.length > 0 && { denseTools: i }
		};
	}(e) : measure(e);
}
function estimateTokens(e, t = 1) {
	return estimateMeasuredTokens(measureValueTokens(e), t);
}
function estimateMeasuredTokens(e, t = 1) {
	let { bytes: n, mediaTokens: r, denseTools: i } = e;
	let a = Math.max(1, t);
	let o = 0;
	for (let { baseTokens: e, densityTokens: t } of i ?? NO_DENSE_TOOLS) o += Math.max(0, t - e * (a - 1));
	return (Math.ceil(n / 4) + r) * a + Math.ceil(o);
}
function isPlainArray(e) {
	return Array.isArray(e) && !(`toJSON` in e);
}
const NO_DENSE_TOOLS = [];
const NULL_ITEM = {
	bytes: 4,
	mediaTokens: 0
};
const itemMeasurements = /* @__PURE__ */ new WeakMap();
function measureArray(e) {
	let t = 2 + Math.max(0, e.length - 1);
	let n = 0;
	let r = [];
	for (let i of e) {
		let e = measureItem(i);
		t += e.bytes, n += e.mediaTokens;
		for (let t of e.denseTools ?? NO_DENSE_TOOLS) r.push(t);
	}
	return {
		bytes: t,
		mediaTokens: n,
		...r.length > 0 && { denseTools: r }
	};
}
function measureItem(e) {
	if (typeof e != `object` || !e) return measureArrayItem(e);
	let t = itemMeasurements.get(e);
	if (t !== void 0) return t;
	let n = measureArrayItem(e);
	return isDeeplyFrozenData(e) && itemMeasurements.set(e, n), n;
}
function measureArrayItem(e) {
	let t = measure(e);
	return t.bytes === 0 ? NULL_ITEM : t;
}
function stringifyIterative(e, t) {
	let applyReplacer = (e, n) => {
		let r = n;
		return typeof r == `object` && r && `toJSON` in r && typeof r.toJSON == `function` && (r = r.toJSON(e)), t(e, r);
	};
	let n = [];
	let r = /* @__PURE__ */ new Set();
	let i = [];
	let emitOrPush = (e, t) => {
		if (e === null) return n.push(`null`), !0;
		switch (typeof e) {
			case `string`: return n.push(JSON.stringify(e)), !0;
			case `number`: return n.push(Number.isFinite(e) ? String(e) : `null`), !0;
			case `boolean`: return n.push(e ? `true` : `false`), !0;
			case `undefined`:
			case `function`:
			case `symbol`: return t ? (n.push(`null`), !0) : !1;
			case `bigint`: throw TypeError(`Do not know how to serialize a BigInt`);
			case `object`:
				if (r.has(e)) throw TypeError(`Converting circular structure to JSON`);
				return r.add(e), Array.isArray(e) ? (n.push(`[`), i.push({
					index: 0,
					items: e,
					kind: `array`,
					obj: e
				})) : (n.push(`{`), i.push({
					entries: Object.entries(e),
					index: 0,
					kind: `object`,
					obj: e,
					wroteAny: !1
				})), !0;
			default: return !1;
		}
	};
	if (emitOrPush(applyReplacer(``, e), !1)) {
		for (; i.length > 0;) {
			let e = i[i.length - 1];
			if (e.kind === `array`) {
				if (e.index >= e.items.length) {
					n.push(`]`), r.delete(e.obj), i.pop();
					continue;
				}
				let t = e.index;
				e.index += 1, t > 0 && n.push(`,`), emitOrPush(applyReplacer(String(t), e.items[t]), !0);
			} else {
				if (e.index >= e.entries.length) {
					n.push(`}`), r.delete(e.obj), i.pop();
					continue;
				}
				let [t, a] = e.entries[e.index];
				e.index += 1;
				let o = applyReplacer(t, a);
				if (o === void 0 || typeof o == `function` || typeof o == `symbol`) continue;
				e.wroteAny && n.push(`,`), e.wroteAny = !0, n.push(`${JSON.stringify(t)}:`), emitOrPush(o, !1);
			}
		}
		return n.join(``);
	}
}
function measure(e) {
	let t = 0;
	let n = function(e) {
		if (!isObject$1(e)) return e;
		let t = stripPartProviderOptions(e);
		let { content: n } = t;
		if (typeof t.role == `string` && Array.isArray(n)) {
			let e = n.map(stripPartProviderOptions);
			if (e.some((e, t) => e !== n[t])) return {
				...t,
				content: e
			};
		}
		return t;
	}(e);
	let replacer = (e, n) => {
		let r = estimateFilePartTokens(n);
		if (r === void 0) return n;
		t += r;
		let { mediaType: i, type: a } = n;
		return {
			mediaType: i,
			type: a
		};
	};
	let r;
	try {
		r = JSON.stringify(n, replacer);
	} catch (e) {
		if (!(e instanceof RangeError)) throw e;
		t = 0, r = stringifyIterative(n, replacer);
	}
	let i = utf8ByteLength(r ?? ``);
	let a = r !== void 0 && r.length >= 1024 ? typeof e == `object` && e && e.role === `tool` && Array.isArray(e.content) ? denseTextTokens(r, 32, !0) : typeof e == `object` && e && e.role === `user` && (typeof e.content == `string` || Array.isArray(e.content)) ? denseTextTokens(r, 64, !1) : 0 : 0;
	return {
		bytes: i,
		mediaTokens: t,
		...a > 0 && { denseTools: [{
			baseTokens: i / 4 + t,
			densityTokens: a
		}] }
	};
}
function denseTextTokens(e, t, n) {
	let r = /[A-Za-z0-9+/_=-]{20,}|(?=[A-Za-z0-9]*[A-Za-z])(?=[A-Za-z0-9]*[0-9])[A-Za-z0-9]{8,}|\d+|[{}[\],":]+|\\[nrt]|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu;
	let i = 0;
	for (let t = 0; t < e.length;) {
		let a = Math.min(e.length, t + 65536);
		a < e.length && e.charCodeAt(a - 1) >= 55296 && e.charCodeAt(a - 1) <= 56319 && (a += 1);
		let o = t === 0 && a === e.length ? e : e.slice(t, a);
		for (let [e] of o.matchAll(r)) {
			let t = utf8ByteLength(e);
			let r;
			if (/^\d+$/.test(e)) r = Math.ceil(e.length / 3);
			else if (e.length >= 8 && /[0-9]/.test(e) && /[A-Za-z]/.test(e)) r = e.length / 1.35;
			else if (/^[{}[\],":\\]/.test(e)) {
				if (!n && (e.length === 1 || e.startsWith(`\\`))) continue;
				r = Math.ceil(e.length / 2);
			} else if (t !== e.length) r = t / 2.7;
			else continue;
			i += Math.max(0, r - t / 4);
		}
		t = a;
	}
	return i >= t ? i : 0;
}
const OPAQUE_PROVIDER_OPTION_KEYS = /* @__PURE__ */ new Set([
	`encryptedContent`,
	`reasoningEncryptedContent`,
	`redactedData`,
	`signature`,
	`thoughtSignature`
]);
function withoutOpaqueProviderPayloads(e) {
	return Object.fromEntries(Object.entries(e).map(([e, t]) => [e, isObject$1(t) ? Object.fromEntries(Object.entries(t).filter(([e]) => !OPAQUE_PROVIDER_OPTION_KEYS.has(e))) : t]));
}
function stripPartProviderOptions(e) {
	return isObject$1(e) ? isObject$1(e.providerOptions) ? {
		...e,
		providerOptions: withoutOpaqueProviderPayloads(e.providerOptions)
	} : e.type === `provider-opaque` && isObject$1(e.payload) && isObject$1(e.payload.providerOptions) ? {
		...e,
		payload: {
			...e.payload,
			providerOptions: withoutOpaqueProviderPayloads(e.payload.providerOptions)
		}
	} : e : e;
}
function estimateFilePartTokens(e) {
	if (typeof e == `object` && e) {
		if (e.type === `image` && e.image !== void 0) return estimateFileDataTokens(e.image, typeof e.mediaType == `string` ? e.mediaType : `image/*`);
		if (!(e.type !== `file` && e.type !== `media` || typeof e.mediaType != `string`)) return estimateFileDataTokens(e.data, e.mediaType);
	}
}
const sandboxRefTokens = (e) => {
	let t = readSandboxRefMeta(e);
	return t === void 0 ? void 0 : { tokens: t.inlinesAsBytes ? estimateMediaTokens(t) : void 0 };
};
function estimateFileDataTokens(e, t) {
	let n = sandboxRefTokens(e);
	if (n !== void 0) return n.tokens;
	if (e instanceof URL) return estimateRemoteTokens(t);
	if (typeof e == `object` && e && !(e instanceof Uint8Array) && !(e instanceof ArrayBuffer) && typeof e.type == `string`) {
		if (e.type === `data`) return estimateInlineTokens(e.data, t);
		if (e.type === `url`) {
			let n = sandboxRefTokens(e.url);
			return n === void 0 ? estimateRemoteTokens(t) : n.tokens;
		}
		return e.type === `reference` ? estimateRemoteTokens(t) : void 0;
	}
	return estimateInlineTokens(e, t);
}
function estimateRemoteTokens(e) {
	return e.startsWith(`image/`) ? estimateMediaTokens({
		mediaType: e,
		size: 0
	}) : void 0;
}
function estimateInlineTokens(e, t) {
	if (typeof e == `string`) {
		if (REMOTE_URL.test(e)) return estimateRemoteTokens(t);
		let n = e.startsWith(`data:`) ? e.slice(e.indexOf(`,`) + 1) : e;
		let r = Math.floor(n.length * 3 / 4);
		return estimateMediaTokens(withHeaderMetadata(function(e) {
			return base64ToBytes(e.slice(0, 98304));
		}(n), t, r));
	}
	if (e instanceof Uint8Array || e instanceof ArrayBuffer) {
		let n = e instanceof Uint8Array ? e : new Uint8Array(e);
		return estimateMediaTokens(withHeaderMetadata(n, t, n.byteLength));
	}
}
function withHeaderMetadata(e, t, n) {
	return t.startsWith(`image/`) ? {
		...readImageDimensions(e),
		mediaType: t,
		size: n
	} : {
		mediaType: t,
		size: n
	};
}
function estimateRatio(e) {
	return e.estimateRatio ?? 1.6;
}
function estimateScale(e) {
	return e.estimateRatio !== void 0 && Number.isFinite(e.estimateRatio) && e.estimateRatio > 1 ? Math.min(1.6, e.estimateRatio) : 1;
}
function getInputTokenCount(e, t, n = 0, r = 0) {
	let i = t.lastKnownInputTokens;
	let a = t.lastKnownPromptMessageCount;
	let o = estimateScale(t);
	if (i === void 0 || a === void 0 || !Number.isInteger(a) || a < 0 || a > e.length) return Math.ceil(estimateTokens(e, o) + n * o);
	let s = e.slice(a);
	return i + (s.length === 0 ? 0 : Math.ceil(estimateTokens(s, o))) + Math.max(0, n - r);
}
function withPromptMeasurement(e, t) {
	let { recentRewrite: n, requestEnvelopeTokens: r, ...i } = withoutPromptMeasurement(e);
	let { measurementsByModel: a } = e;
	let { inputTokens: o } = t;
	if (!isUsageReading(o) || t.promptMessageCount === void 0) return a === void 0 ? i : {
		...i,
		measurementsByModel: a
	};
	let s = t.promptMessages === void 0 ? void 0 : estimateTokens(t.promptMessages) + (t.requestEnvelopeTokens ?? 0);
	let c = definedFields({
		inputTokens: o,
		promptMessageCount: t.promptMessageCount,
		requestEnvelopeTokens: t.requestEnvelopeTokens
	});
	return {
		...i,
		...definedFields({
			estimateRatio: s !== void 0 && s > 0 && o > 0 ? o / s : void 0,
			lastKnownInputTokens: c.inputTokens,
			lastKnownPromptMessageCount: c.promptMessageCount,
			measurementsByModel: {
				...a,
				[t.modelId]: c
			},
			recentRewrite: n === !0 && e.lastKnownInputTokens === void 0 || void 0,
			requestEnvelopeTokens: c.requestEnvelopeTokens
		})
	};
}
function withModelPromptMeasurement(e, t, n) {
	let r = e.measurementsByModel?.[t];
	if (r === void 0) return e;
	let { requestEnvelopeTokens: i, ...a } = e;
	let o = {
		...a,
		...definedFields({
			lastKnownInputTokens: r.inputTokens,
			lastKnownPromptMessageCount: r.promptMessageCount,
			requestEnvelopeTokens: r.requestEnvelopeTokens
		})
	};
	if (n !== void 0) {
		let t = getInputTokenCount(n.messages, o, n.requestEnvelopeTokens, r.requestEnvelopeTokens);
		if (getInputTokenCount(n.messages, e, n.requestEnvelopeTokens, e.requestEnvelopeTokens) > t) return e;
	}
	return o;
}
function compactionConfig(e, t, n) {
	let r = t.contextWindowTokens;
	return {
		...withModelPromptMeasurement(e, t.id, n),
		...r !== void 0 && { contextWindowTokens: r }
	};
}
function holdsNativeCompactionHead(e) {
	return e?.role !== `assistant` || !Array.isArray(e.content) ? !1 : e.content.some((e) => e.type === `text` && isObject$1(e.providerOptions) && isObject$1(e.providerOptions.anthropic) && e.providerOptions.anthropic.type === `compaction`);
}
const KEEP_PAIR = `Keep or remove a call together with its result.`;
function checkHistory(e, t, n) {
	let r = `The compaction strategy's history`;
	let i;
	try {
		i = validateHarnessModelMessages(t);
	} catch {
		throw Error(`${r} has a user message without a kind. Keep the messages eve passed, and give every new user message a kind.`);
	}
	if (i.length === 0 && e.length > 0) throw Error(`${r} is empty. Keep at least the messages the model needs to continue, or return undefined to leave the history as it is.`);
	let a = validateModelMessages({
		messages: i,
		previousMessages: e
	});
	if (!a.valid) throw function(e, t) {
		let { code: n, message: r, toolCallId: i } = t;
		if (i === void 0) return Error(`${e} is invalid. ${r} ${KEEP_PAIR}`);
		switch (n) {
			case `missing-tool-result`:
			case `pending-tool-call-changed`: return missingResultError(e, i);
			case `orphaned-tool-result`: return Error(`${e} answers tool call ${i}, which no earlier message made. ${KEEP_PAIR}`);
			case `duplicate-tool-result`: return Error(`${e} answers tool call ${i} a second time. ${KEEP_PAIR}`);
			default: return Error(`${e} is invalid. ${r}`);
		}
	}(r, a.issues[0]);
	let o = unansweredProviderCalls(e);
	for (let e of unansweredProviderCalls(i)) if (!o.has(e)) throw missingResultError(r, e);
	let s = i.flatMap((e, t) => isSummaryMessage(e) ? [t] : []);
	let { custom: c, system: l } = splitMessages({
		keepRecentExchanges: 0,
		messages: i
	});
	let u = l.length + c.length;
	for (; u < i.length && holdsNativeCompactionHead(i[u]);) u += 1;
	if (s.length > 1 || s.some((e) => e !== u && !((e) => i.slice(e + 1).every((e) => e.role === `user`))(e))) throw Error(`${r} has a checkpoint in the middle of the messages. A checkpoint goes first, right after the provider-opaque items that open the history, or last, followed only by user messages.`);
	let d = estimateTokens(i, n.scale);
	if (d > n.limit) throw new CompactionResultOverLimitError(`${r} is ~${Math.round(d)} tokens; the limit is ~${Math.round(n.limit)}.`);
	return i;
}
function missingResultError(e, t) {
	return Error(`${e} keeps tool call ${t} but not its result. ${KEEP_PAIR}`);
}
function unansweredProviderCalls(e) {
	let t = /* @__PURE__ */ new Set();
	let n = /* @__PURE__ */ new Set();
	for (let r of e) if (typeof r.content != `string`) for (let e of r.content) e.type === `tool-result` && n.add(e.toolCallId), e.type === `tool-call` && e.providerExecuted === !0 && t.add(e.toolCallId);
	for (let e of n) t.delete(e);
	return t;
}
function mergeProviderSafetyIdentifier(e, t, n) {
	if (n === null) return t;
	let r = invocationOwnerKey(n);
	let i = e === `openai` ? { openai: { safetyIdentifier: r } } : e === `anthropic` ? { anthropic: { metadata: { userId: r } } } : void 0;
	return i === void 0 ? t : mergeObjects(i, t);
}
function mergeGatewayTranscriptSuppression(e, t) {
	if (t !== !0) return e;
	let n = e?.gateway;
	let r = isObject$1(n) ? n : void 0;
	return r?.transcripts === !1 ? e : {
		...e,
		gateway: {
			...r,
			transcripts: !1
		}
	};
}
function resolveCallProviderOptions(e) {
	let { agentTag: t, overrides: n, profile: r, session: i } = e;
	let a = e.promptCache === `none`;
	let o = mergeProviderSafetyIdentifier(r.provider, a ? omitPromptCaching(e.providerOptions) : e.providerOptions, e.auth);
	if (r.gateway ? o = function(e, t, n) {
		let r = isObject$1(e?.gateway) ? e.gateway : void 0;
		let i = typeof r?.sessionId == `string` && r.sessionId.trim().length > 0;
		return i && (!n || r?.sessionAffinity === !1) ? e : {
			...e,
			gateway: {
				...r,
				...!i && { sessionId: t },
				...n && { sessionAffinity: !1 }
			}
		};
	}(o, resolveConversationId(i.rootSessionId ?? i.sessionId, e.ctx), a) : a || r.provider !== `openai` && r.provider !== `codex` || (o = mergeObjects({ openai: { promptCacheKey: sha256Base64Url(i.sessionId) } }, o)), n) {
		o = { ...o };
		for (let [e, t] of Object.entries(n)) o[e] = {
			...o[e],
			...t
		};
	}
	if (!r.gateway || (o = mergeGatewayTranscriptSuppression(o, e.suppressGatewayTranscripts), !t)) return o;
	let s = o?.gateway;
	let c = Array.isArray(s?.tags) ? s.tags : [];
	return c.length >= 10 || c.includes(t) ? o : {
		...o,
		gateway: {
			...s,
			tags: [...c, t]
		}
	};
}
function publicToolsFromToolSet(e) {
	return e === void 0 ? {} : Object.fromEntries(Object.entries(e).map(([e, t]) => [e, {
		description: typeof t.description == `string` ? t.description : ``,
		name: e,
		visibility: `direct`
	}]));
}
function prepareStepRequest(e) {
	let { profile: t } = e;
	let n = function(e, t, n) {
		if (e.anthropicAdaptiveThinking !== !0 || t === void 0 || t === `none` || t === `provider-default`) return n;
		let r = n?.anthropic;
		return isObject$1(r) && r.thinking !== void 0 ? n : {
			...n,
			anthropic: {
				...isObject$1(r) ? r : void 0,
				thinking: {
					display: `summarized`,
					type: `adaptive`
				}
			}
		};
	}(t, e.reasoning, e.providerOptions);
	let r = resolveCallProviderOptions({
		agentTag: e.agentTag,
		auth: e.auth ?? null,
		ctx: e.ctx,
		profile: t,
		...e.promptCache !== void 0 && { promptCache: e.promptCache },
		providerOptions: n,
		session: e.session,
		suppressGatewayTranscripts: e.suppressGatewayTranscripts
	});
	let i = t.gateway && t.anthropicCache !== void 0 && r !== void 0 ? omitGatewayAutoCaching(r) : r;
	return {
		messages: t.anthropicCache ? applyConversationCacheControl(e.messages, t.anthropicCache) : [...e.messages],
		...i !== void 0 && { providerOptions: i }
	};
}
function modelInstructions(e) {
	let { anthropicCache: t } = e.profile;
	let n = e.extraSystemNote ?? ``;
	if (!t && typeof e.instructions == `string` && !n) return e.instructions || void 0;
	let r = typeof e.instructions == `string` ? [e.instructions] : e.instructions;
	let i = r.length > 0 && !(typeof r[0] == `string` ? r[0] : r[0].text);
	let a = [];
	let o = !1;
	for (let e of r) {
		let t = typeof e == `string` ? e : e.text;
		if (!t) continue;
		let n = typeof e != `string` && e.cacheControl === !0;
		n && (o = !0), a.push(n ? {
			cacheControl: !0,
			text: t
		} : { text: t });
	}
	if (n && a.push({ text: n }), !a.length) return;
	if (e.disableCache === !0 || !supportsMultiSystemCacheBreakpoints(e.profile)) return {
		content: a.map((e) => e.text).join(`

`),
		role: `system`
	};
	let s = t && !o && !i;
	let c = a.map((e, n) => {
		let r = {
			content: e.text,
			role: `system`
		};
		return t && (e.cacheControl || s && n === 0) ? applySystemCacheBreakpoint([r], t)[0] : r;
	});
	return c.length > 1 ? c : c[0];
}
function moveToolResultFilesToUserMessages(e) {
	let t = [];
	let n = [];
	let flush = () => {
		n.length && (t.push(createFrameworkUserMessage(`context.state`, [{
			text: `Files returned by the preceding tool results:`,
			type: `text`
		}, ...n])), n = []);
	};
	for (let r of e) r.role === `tool` ? t.push({
		...r,
		content: r.content.map((e) => {
			if (e.type !== `tool-result` || e.output.type !== `content`) return e;
			let t = e.output.value.map((e) => {
				if (e.type !== `file`) return e;
				let t = {
					data: e.data,
					mediaType: e.mediaType,
					type: `file`
				};
				return e.filename !== void 0 && (t.filename = e.filename), n.push(t), {
					text: `Attached file ${e.filename ?? `file`} (${e.mediaType}) follows this tool result.`,
					type: `text`
				};
			});
			return {
				...e,
				output: {
					...e.output,
					value: t
				}
			};
		})
	}) : (flush(), t.push(r));
	return flush(), t;
}
function withToolResultBoundary(e, t) {
	if (t?.rejectsAssistantFinalPrompt !== !0) return [...e];
	let n = [];
	for (let t = 0; t < e.length; t += 1) {
		let r = e[t];
		if (r.role === `user` && n.at(-1)?.role === `tool`) for (let r = t; r < e.length && e[r].role === `user`; r += 1) {
			let t = e[r].kind;
			if (t === void 0 || t === `user`) {
				n.push({
					content: "…",
					role: `assistant`
				});
				break;
			}
		}
		n.push(r);
	}
	return n;
}
function withTrailingUserNote(e, t, n) {
	let r = n?.filesOutsideToolResults ? moveToolResultFilesToUserMessages(e) : e;
	let i = n?.rejectsAssistantFinalPrompt ? withToolResultBoundary(r, n) : [...r];
	return t ? [...i, createFrameworkUserMessage(`execution.retry`, t)] : n?.rejectsAssistantFinalPrompt && i.at(-1)?.role === `assistant` ? [...i, createFrameworkUserMessage(`execution.continuation`, "Continue.")] : i;
}
async function requestPrefix(e, t, n) {
	let r = resolveBaseModelProfile(t, void 0, (n ?? e.hostPorts?.provider.nativeCompaction)?.nativeFor(modelIdentity(t)));
	return {
		instructions: modelInstructions({
			instructions: await stepSystem(e),
			profile: r
		}),
		tools: await prepareModelTools({
			catalog: await stepCatalog(e),
			profile: r,
			webSearchProvider: e.hostPorts?.provider.webSearchProvider
		})
	};
}
function bytesOf(e) {
	return e instanceof ArrayBuffer ? new Uint8Array(e) : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength) : void 0;
}
function deepEqual(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != `object` || typeof t != `object` || e === null || t === null || Object.getPrototypeOf(e) !== Object.getPrototypeOf(t)) return !1;
	if (e instanceof Date) return e.getTime() === t.getTime();
	if (e instanceof URL) return e.href === t.href;
	let n = bytesOf(e);
	if (n !== void 0) {
		let e = bytesOf(t);
		return n.length === e.length && n.every((t, n) => t === e[n]);
	}
	if (e instanceof Map) {
		let n = t;
		return e.size === n.size && [...e].every(([e, t]) => n.has(e) && deepEqual(t, n.get(e)));
	}
	if (e instanceof Set) {
		let n = t;
		return e.size === n.size && [...e].every((e) => n.has(e));
	}
	if (Array.isArray(e) && e.length !== t.length) return !1;
	let r = e;
	let i = t;
	let a = Object.keys(r);
	return a.length === Object.keys(i).length && a.every((e) => Object.hasOwn(i, e) && deepEqual(r[e], i[e]));
}
function buildGatewayAttributionHeaders(e, t, n) {
	return n?.attributionHeaders?.(e, t);
}
function gatewayAgentTag(e, t) {
	let n = t?.[`x-title`];
	if (e !== !0 || !n) return;
	let r = `agent:${n}`;
	if (r.length <= 64) return r;
}
function resolveDefaultLanguageModel(e) {
	if (typeof e != `string`) return e;
	let t = globalThis.AI_SDK_DEFAULT_PROVIDER ?? gateway;
	return typeof t.languageModel == `function` ? t.languageModel(e) : void 0;
}
function withGatewayTraceContext(e, t, n, r) {
	return r?.withTraceContext?.(e, t, n) ?? e;
}
async function resolveEffectiveRuntimeModel(e, t) {
	let n = t === void 0 ? await stepModel(e) : await evaluateStepModel(e, t);
	if (n === void 0) throw Error(`The dynamic model returned no model, so there's none to call. Return a model from its render or record.`);
	return {
		choice: n,
		model: n.model ?? await e.config.resolveModel(n.reference)
	};
}
async function credentialedModelOf(e, t) {
	return t === void 0 ? { model: e } : await t.credentialedModel(e);
}
async function loadCredentialedModel(e, t) {
	let n;
	try {
		n = await t();
	} catch (e) {
		return {
			error: e,
			kind: `selection`,
			ok: !1
		};
	}
	try {
		return {
			ok: !0,
			value: {
				...await credentialedModelOf(n.model, e.hostPorts.auth?.modelCredentials),
				reference: n.choice.reference,
				...n.choice.model !== void 0 && { sourceModel: n.choice.model }
			}
		};
	} catch (e) {
		return {
			error: e,
			kind: `credential`,
			ok: !1
		};
	}
}
function prefetchModel(e, t, n) {
	let checkAborted = () => {
		if (n?.aborted) throw n.reason ?? Error(`Model prefetch aborted.`);
	};
	return loadCredentialedModel(e, async () => {
		if (checkAborted(), t === void 0) throw Error(`The dynamic model returned no model, so there's none to call. Return a model from its render or record.`);
		let n = t.model ?? await e.config.resolveModel(t.reference);
		return checkAborted(), {
			choice: t,
			model: n
		};
	});
}
async function settlePrefetchedModel(e, t, n) {
	let r = await n;
	if (r.ok) return r.value;
	if (r.kind === `selection`) return { failed: await failModelSelection(e, t, r.error) };
	let i = credentialErrorIn(r.error);
	if (i === void 0) throw r.error;
	let a = e.hostPorts.auth?.modelCredentials;
	if (a === void 0) throw i;
	return { failed: await handleModelCredentialError(e, t, a, i) };
}
function resolveModel(e, t) {
	return settlePrefetchedModel(e, t, loadCredentialedModel(e, () => resolveEffectiveRuntimeModel(stepSourceOf(e, t))));
}
async function handleModelCredentialError(e, t, n, r, i) {
	let fail = (r) => failTurn(e, t, r.cause, r.code, n.credentialFailureMessage(r, t.view().projection.view));
	if (r instanceof ModelCredentialFailure) return await fail(r);
	let a;
	try {
		a = await n.prepareModelSignIn(r);
	} catch (e) {
		if (!(e instanceof ModelCredentialFailure)) throw e;
		return await fail(e);
	}
	await i?.();
	let o = resolveHitlHandlers(e.config);
	if (o === void 0) throw new HitlHandlersRequiredError(`model authorization sign-in`);
	return await o.stopForSignIn(e, t, a);
}
const EMPTY_META = { explicit: /* @__PURE__ */ new Set() };
var WrappedStageError = class {
	error;
	constructor(e) {
		this.error = e;
	}
};
var CompactionStageError = class extends WrappedStageError {};
var EagerRetryBlockedError = class extends WrappedStageError {};
const snapshotOf = (e) => modelSnapshotOf(e.reference, modelIdentity(e.model), e.profile);
function stripWebSearchInclude(e, t) {
	let n = t ? e?.openai : void 0;
	if (!n || !Array.isArray(n.include)) return e;
	let r = n.include.filter((e) => e !== `web_search_call.action.sources`);
	if (r.length === n.include.length) return e;
	let i = { ...n };
	return r.length ? i.include = r : delete i.include, {
		...e,
		openai: i
	};
}
function toAiSdkToolChoice(e) {
	return e === void 0 || typeof e == `string` ? e : {
		toolName: e.tool,
		type: `tool`
	};
}
function streamModelAttempt(e, t) {
	validateToolChoiceAndTimeout(e.toolChoice, e.timeout, t.tools, `call`);
	let n = toAiSdkToolChoice(e.toolChoice);
	let r = e.timeout?.totalMs;
	return streamText({
		...t,
		...n !== void 0 && { toolChoice: n },
		maxRetries: 0,
		reasoning: e.reasoning ?? t.reasoning,
		timeout: {
			chunkMs: e.timeout?.chunkMs ?? 36e4,
			firstChunkMs: e.timeout?.firstChunkMs ?? 24e4,
			...r !== void 0 && { totalMs: r }
		}
	});
}
function modelAttempts(e, t) {
	let n;
	let flushRetry = async () => {
		if (!n) return;
		let { error: e } = n;
		n = void 0, await t.beforeRetry?.(e);
	};
	return {
		flushRetry,
		run: async (r, i = EMPTY_META) => {
			for (t.beforeAttempt?.(), await flushRetry();;) try {
				return await e(r, i);
			} catch (e) {
				throwIfSessionStreamDead(e), t.checkFailure?.(e);
				let r = t.renew();
				if (!r || !rejectsCredential(e)) {
					let r = t.abortSignal?.aborted === !0 || isModelCallError(e) || e instanceof CompactionStageError || e instanceof DefinitionFailedError || isTurnCancellation(e) || credentialErrorIn(e) !== void 0 || e instanceof Error && e.name === `AbortError` ? e : toModelCallError(e, t.modelErrors);
					throw n = { error: r }, r;
				}
				await r(e), await t.beforeRetry?.(e);
			}
		}
	};
}
async function runShapedRequest(e, t, n, r, i, a, o, s, c, l, u) {
	let d;
	let f = t.session();
	return [await runRequestStage(n, () => ({
		...harnessObserverContext(e.ctx, {
			finalReplyOnly: e.finalReplyOnly,
			history: o,
			outputSchema: f.outputSchema,
			session: f,
			...u !== void 0 && { sessionId: u },
			view: t.view().projection.view
		}),
		...e.config.abortSignal !== void 0 && { abortSignal: e.config.abortSignal },
		announce: l ?? (() => {}),
		attachments: { renderWith(e) {
			if (typeof e != `function`) throw TypeError(`renderWith() expects a function.`);
			d = e;
		} },
		attempt: i,
		getToolDirectory: async () => s,
		model: a,
		purpose: r,
		step: t.position().stepIndex
	}), async () => c), d];
}
const FLOOR_ATTACHMENT_RENDERER = (e) => e.storage === `sandbox` ? {
	kind: `note`,
	text: `Attached file ${e.path} (${e.mediaType})`
} : {
	fallback: `Attachment ${e.filename ?? `file`} could not be loaded from storage.`,
	kind: `inline`
};
async function materializeAttempt(e, t, n, r, i) {
	return withTrailingUserNote(await r.hydrateSandboxAttachments(e, n, i ?? FLOOR_ATTACHMENT_RENDERER), void 0, t);
}
function mergeRequestHeaders(e, t) {
	if (!t) return e && { ...e };
	let n = { ...e };
	let r = new Map(Object.keys(n).map((e) => [e.toLowerCase(), e]));
	for (let [e, i] of Object.entries(t)) {
		let t = e.toLowerCase();
		let a = r.get(t);
		t === `user-agent` && a && n[a] ? n[a] = i.includes(n[a]) ? i : `${n[a]} ${i}`.trim() : (a && a !== e && delete n[a], n[e] = i, r.set(t, e));
	}
	return n;
}
function resolveAttemptAttribution(e, t, n, r) {
	let i = buildGatewayAttributionHeaders(e.profile, t, r);
	return [gatewayAgentTag(e.reference.gatewayAgentTag ?? n, i), i];
}
const prepareNativeRequest = (e, t, n, r) => e === void 0 ? {
	messages: [...n],
	providerOptions: r
} : e.prepareNative(t, {
	messages: n,
	providerOptions: r
});
async function prepareAndMaterializeShapedAttempt(e, t, n, r, i, a, o) {
	let s = compileAttemptPromptCache(t.profile, i, a);
	let c = prepareNativeRequest(e.hostPorts.provider.nativeCompaction, s.profile, r, s.providerOptions);
	return [
		s.profile,
		s.disableProviderCaching,
		modelInstructions({
			disableCache: s.disableProviderCaching,
			instructions: n,
			profile: s.profile
		}),
		await materializeAttempt(c.messages, s.profile, e.ctx, e.hostPorts.host.attachments, o),
		c.providerOptions
	];
}
function refreshSwitchedRequest(e, t, n, r, i, a, o, s) {
	return definedFields({
		allowEmptyStop: e.allowEmptyStop,
		instructions: t.has(`instructions`) ? e.instructions : i ?? e.instructions,
		maxOutputTokens: t.has(`maxOutputTokens`) ? e.maxOutputTokens : a,
		messages: e.messages,
		promptCache: e.promptCache,
		providerOptions: mergeProviderOptionsShallow(n, r),
		reasoning: t.has(`reasoning`) ? e.reasoning : o,
		timeout: e.timeout,
		toolChoice: e.toolChoice,
		tools: t.has(`tools`) ? e.tools : s ?? e.tools
	});
}
async function resolveAttemptModel(e, t, n, r, i) {
	if (e === void 0 || e === t.reference.id || e === t.model) return t;
	let a = await credentialedModelOf(typeof e == `string` ? await n({ id: e }) : e, r);
	return definedFields({
		model: a.model,
		profile: resolveBaseModelProfile(a.model, void 0, i?.nativeFor(modelIdentity(a.model))),
		reference: { id: typeof e == `string` ? e : modelIdentity(a.model).modelId },
		renew: a.renew,
		scoped: a.scoped
	});
}
function rewriteTurnHistory(e, t) {
	let n = fromAiSdkMessages(e);
	let r = new Map(n.map((t, n) => [t, e[n]]));
	let i = validateHarnessModelMessages(t([...n]).map((e) => r.get(e) ?? toAiSdkMessage(e)));
	let a = new Map(e.map((e, t) => [e, t]));
	if (i.length !== e.length || i.some((t, n) => {
		let r = e[n];
		let i = a.get(t);
		return !r || t.role !== r.role || i !== void 0 && i !== n && t !== r || turnAnchorOf(t) !== turnAnchorOf(r) || messageOriginOf(t) !== messageOriginOf(r) || isUserModelMessage(t) && isUserModelMessage(r) && t.kind !== r.kind;
	})) throw Error(`Harness "call" history rewrites must preserve message order and identity.`);
	return i;
}
async function resolveModelSwitchTarget(e, t, n, r, i, a, o) {
	let s = await resolveAttemptModel(r, n.active, e.config.resolveModel, e.hostPorts.auth?.modelCredentials, e.hostPorts.provider.nativeCompaction);
	let c = snapshotOf(s);
	let { catalog: l, instructions: u, tools: d } = n;
	if (s.model !== n.active.model || s.reference.id !== n.active.reference.id) {
		let n = stepSourceOf(e, t);
		let { draft: r } = await resolveStep(n, { model: c });
		let i = await r.tools();
		let a = n.session.rootSessionId !== void 0;
		d = toPublicTools(i, a), l = stepCatalogFromTable(i, a), u = partsOf(await r.system());
	}
	if (a.has(`tools`)) {
		for (let [e, t] of Object.entries(i.tools)) if (!Object.hasOwn(d, e) || t.name !== e) throw Error(`Harness "call" offered tool "${t.name}" which is not available for fallback model "${s.reference.id}".`);
	}
	return {
		model: c,
		request: refreshSwitchedRequest(i, a, s.reference.providerOptions, o, u, void 0, e.ctx.get(AgentSessionRuntimeOverridesKey)?.reasoning ?? s.reference.reasoning ?? agentSettings(e).reasoning, d),
		target: {
			active: s,
			catalog: l,
			instructions: u,
			snapshot: c,
			tools: d
		}
	};
}
const REPORTED_SESSION_USAGE_STATE_KEY = SESSION_STATE_KEYS.reportedSessionUsage;
const NO_USAGE = {
	cacheReadTokens: 0,
	cacheWriteTokens: 0,
	inputTokens: 0,
	outputTokens: 0
};
function sessionUsage(e) {
	return storedProjection(e.state).view.usage.total;
}
function turnUsage(e, t) {
	let n = NO_USAGE;
	for (let r of Object.values(e.runs)) {
		if (r.usage === void 0) continue;
		let { owner: i } = r;
		(`turnId` in i ? i.turnId : e.changes[i.changeId]?.turnId) === t && (n = addTokenUsage(n, r.usage));
	}
	return n;
}
function takeSessionUsageDelta(e) {
	let t = sessionUsage(e);
	return {
		delta: usageSince(t, reportedUsage(e.state)),
		session: withReported(e, t)
	};
}
function markUsageReported(e, t) {
	return withReported(e, addTokenUsage(reportedUsage(e.state), t));
}
function withModelUsage(e, t) {
	return {
		...e,
		usage: {
			byKind: { model: t },
			total: t
		}
	};
}
function reportedUsage(e) {
	return e?.[REPORTED_SESSION_USAGE_STATE_KEY] ?? NO_USAGE;
}
function withReported(e, t) {
	return {
		...e,
		state: {
			...e.state,
			[REPORTED_SESSION_USAGE_STATE_KEY]: t
		}
	};
}
function gatewayModelId(e) {
	try {
		return formatLanguageModelGatewayId(e);
	} catch {}
}
function extractTokenUsageDelta(e) {
	let { usage: t } = e;
	if (t !== void 0 || e.costUsd !== void 0 || e.marketCostUsd !== void 0) return {
		cacheReadTokens: t?.inputTokenDetails?.cacheReadTokens,
		cacheWriteTokens: t?.inputTokenDetails?.cacheWriteTokens,
		costUsd: e.costUsd,
		inputTokens: t?.inputTokens,
		...e.marketCostUsd !== void 0 && { marketCostUsd: e.marketCostUsd },
		outputTokens: t?.outputTokens
	};
}
function runUsageOf(e) {
	let t = extractTokenUsageDelta(e);
	return t === void 0 ? void 0 : usageOf(t);
}
function readGatewayGenerationId(e) {
	let t = readGatewayMetadata(e)?.generationId;
	return typeof t == `string` && t.length > 0 ? t : void 0;
}
function readResponseModelId(e) {
	let t = readGatewayMetadata(e.providerMetadata)?.routing;
	let n = isObject$1(t) ? t.canonicalSlug : void 0;
	if (isNonEmptyString(n)) return n;
	let r = e.response?.modelId;
	return isNonEmptyString(r) ? r : void 0;
}
function readGatewayMetadata(e) {
	let t = e?.gateway;
	return t && typeof t == `object` && !Array.isArray(t) ? t : void 0;
}
function modelUsageRecorder(e, t) {
	let { setAttributes: n } = e;
	if (n === void 0) return async () => {};
	let r = activeTurnId(e.position());
	let i = turnUsage(e.view().projection.view, r);
	let a = gatewayModelId(t);
	return async (t) => {
		let o = turnUsage(e.view().projection.view, r);
		let s = t.pendingUsage === void 0 ? o : addTokenUsage(o, t.pendingUsage);
		t.ifChanged && sameTokenUsage(s, i) || await n({
			"$eve.model": t.model === void 0 ? a : gatewayModelId(t.model),
			"$eve.input_tokens": s.inputTokens,
			"$eve.output_tokens": s.outputTokens,
			"$eve.cache_read_tokens": s.cacheReadTokens,
			"$eve.cache_write_tokens": s.cacheWriteTokens,
			"$eve.cost_usd": s.costUsd,
			...s.marketCostUsd !== void 0 && { "$eve.market_cost_usd": s.marketCostUsd },
			"$eve.tool_count": t.tools
		});
	};
}
async function createDirectModelCaller(e, t, n) {
	let { config: r } = e;
	let i = t.session();
	let { defaultChoice: a, model: o, turnLiveModel: s, turnReference: c, turnSourceModel: l } = n;
	let u = typeof o == `string` ? a?.reference.id === o ? a.reference : { id: o } : o === void 0 ? a?.reference ?? c : void 0;
	let d = o === void 0 && (u === c || u?.id === c.id && u.sourceField !== `compaction.model` && (a?.model === void 0 || a.model === s || l !== void 0 && a.model === l));
	let { model: f, renew: p, scoped: m } = o !== void 0 && typeof o != `string` ? {
		model: o,
		renew: void 0,
		scoped: void 0
	} : d ? await n.turnModel() : await credentialedModelOf(o === void 0 && a?.model !== void 0 ? a.model : await r.resolveModel(u), e.hostPorts.auth?.modelCredentials);
	let h = e.hostPorts.provider.nativeCompaction;
	let g = resolveBaseModelProfile(f, void 0, h?.nativeFor(modelIdentity(f)));
	let _ = definedFields({
		model: f,
		profile: g,
		reference: u ?? { id: modelIdentity(f).modelId },
		renew: p,
		scoped: m
	});
	return {
		model: f,
		modelId: gatewayModelId(f) ?? `unknown`,
		run: async (a) => {
			let { instructions: o = [], maxOutputTokens: s, messages: l, promptCache: d, providerOptions: f, publicTools: m, reasoning: v, tools: y } = a;
			let b = v ?? (u === c ? void 0 : u?.reasoning);
			let x = g.nativeCompaction?.isTrigger(f) === !0;
			let S = 0;
			let C = p;
			let w = y === void 0 ? void 0 : Object.fromEntries(Object.entries(y).map(([e, t]) => [e, {
				...t,
				execute: void 0
			}]));
			let T = m ?? publicToolsFromToolSet(w);
			let E = fromAiSdkMessages(l);
			let D;
			let getEstimatedInputTokens = async () => D ??= estimateTokens(modelInstructions({
				instructions: o,
				profile: g
			}) ?? ``) + estimateTokens(l) + (w ? estimateTokens(w) : 0);
			let O = modelAttempts(async (a, o) => {
				let s = o.resolvedTarget ?? _;
				C = s.renew;
				let [u, f] = resolveAttemptAttribution(s, r.runtimeIdentity, c.gatewayAgentTag, e.hostPorts.provider.gateway);
				let p = S++;
				let { model: m, ...h } = a;
				let [g, v] = await runShapedRequest(e, t, r.harness, `compaction`, p + 1, snapshotOf(s), l, EMPTY_TOOL_DIRECTORY, h, void 0, i.sessionId);
				let y = d !== `turn` || g.promptCache?.mode === `off`;
				let b;
				let T = !1;
				if (w) {
					let e = {};
					for (let [t, n] of Object.entries(w)) {
						if (!Object.hasOwn(g.tools, t)) {
							t === `web_search` && (T = !0);
							continue;
						}
						let r = n.providerOptions;
						let i = y && r ? omitPromptCaching(r) : r;
						if (i !== r) {
							let { providerOptions: r, ...a } = n;
							e[t] = i ? {
								...a,
								providerOptions: i
							} : a;
						} else e[t] = n;
					}
					Object.keys(e).length && (b = e);
				}
				let D = stripWebSearchInclude(resolveCallProviderOptions({
					agentTag: u,
					auth: e.ctx.get(AuthKey) ?? null,
					ctx: e.ctx,
					overrides: g.providerOptions,
					profile: s.profile,
					promptCache: y ? `none` : void 0,
					providerOptions: s.reference.providerOptions,
					session: i,
					suppressGatewayTranscripts: e.instrumentation?.suppressGatewayTranscripts
				}), T);
				let [O, k, A, j, M] = await prepareAndMaterializeShapedAttempt(e, s, g.instructions, g.messages === E ? l : toAiSdkMessages(g.messages), y ? { mode: `off` } : g.promptCache, D, v);
				if (b !== void 0) {
					let e = stripToolCacheBreakpoints(b);
					b = !k && O.anthropicCache !== void 0 ? applyLastToolCacheBreakpoint(e, O.anthropicCache) : e;
				}
				let N = s.profile.nativeCompaction?.isTrigger(M) === !0;
				let P = g.reasoning ?? (N ? void 0 : `none`);
				let F = { "eve.compaction.request": x || N ? `native` : `summary` };
				let I = e.instrumentation?.prepareAttempt({
					attempt: p,
					runId: n.runId,
					runtimeContext: F,
					turnId: n.telemetryTurnId
				});
				let L = foldCompactionSummaryMessages(j);
				let R = !k && O.anthropicCache !== void 0 ? applyConversationCacheControl(L, O.anthropicCache) : L;
				let z = streamModelAttempt(definedFields({
					reasoning: P,
					timeout: g.timeout,
					toolChoice: g.toolChoice
				}), definedFields({
					abortSignal: r.abortSignal,
					headers: mergeRequestHeaders(f, g.headers),
					maxOutputTokens: !N && typeof g.maxOutputTokens == `number` ? g.maxOutputTokens : void 0,
					messages: R,
					model: withGatewayTraceContext(s.model, s.profile, e.instrumentation?.gatewayTraceContextHeaders, e.hostPorts.provider.gateway),
					onError: () => {},
					onLanguageModelCallEnd: I?.onLanguageModelCallEnd,
					onLanguageModelCallStart: I?.onLanguageModelCallStart,
					providerOptions: M,
					runtimeContext: F,
					system: A,
					telemetry: I?.telemetry,
					tools: b
				}));
				for await (let e of z.fullStream) if (e.type === `error`) throw normalizeModelStreamError(e.error);
				let [B, V, H, U, W] = await Promise.all([
					z.text,
					z.finishReason,
					z.usage,
					z.providerMetadata,
					z.response
				]);
				return {
					finishReason: V,
					messages: W.messages,
					responseModelId: readResponseModelId({
						providerMetadata: U,
						response: W
					}),
					text: B,
					usage: extractTokenUsageDelta({
						...extractProviderCosts(U),
						usage: H
					})
				};
			}, {
				abortSignal: r.abortSignal,
				modelErrors: e.hostPorts.provider.modelErrors,
				renew: () => C
			});
			return runCallStage(r.harness, {
				abortSignal: r.abortSignal,
				getEstimatedInputTokens,
				getTasks: async () => void 0,
				hasEmittedOutput: !1,
				model: snapshotOf(_),
				purpose: `compaction`,
				request: definedFields({
					instructions: o,
					maxOutputTokens: s,
					messages: E,
					providerOptions: f,
					reasoning: b,
					timeout: a.timeout,
					toolChoice: a.toolChoice,
					tools: T
				}),
				sessionId: i.sessionId,
				step: t.position().stepIndex,
				turnId: t.position().turnId
			}, O.run, { resolveModelSwitch: async ({ current: t, explicit: n, explicitProviderOptions: i, model: a }) => {
				let o = await resolveAttemptModel(a, _, r.resolveModel, e.hostPorts.auth?.modelCredentials, h);
				return {
					model: snapshotOf(o),
					request: refreshSwitchedRequest(t, n, f, i, void 0, s, (o.reference === c ? void 0 : o.reference.reasoning) ?? b),
					target: o
				};
			} });
		}
	};
}
function startChange(e) {
	return commitOf([contextStarted(e)]);
}
function startSummaryRun(e) {
	return commitOf([runRequested({ changeId: e.changeId }, e.runId), runStarted({
		attempt: 0,
		modelId: e.modelId,
		runId: e.runId
	})]);
}
function completeCompaction(e) {
	let { runId: t } = e;
	return commitOf([...e.summarized ? runSettledFacts({
		finishReason: `stop`,
		outcome: `completed`,
		responseModelId: e.responseModelId,
		runId: t,
		usage: e.usage
	}) : e.runOpen ? runSettledFacts({
		outcome: `abandoned`,
		runId: t
	}) : [], {
		data: {
			changeId: e.changeId,
			kind: `compaction`,
			outcome: `completed`
		},
		type: `context.settled`
	}]);
}
function failChange(e, t) {
	if (e.changes[t.changeId]?.status !== `running`) return commitOf([]);
	let n = {
		code: `COMPACTION_FAILED`,
		message: toErrorMessage(t.error)
	};
	let r = openWork(e, { changeId: t.changeId }).runs;
	let { spent: i } = t;
	return commitOf([...r.flatMap(({ runId: e }) => runSettledFacts({
		error: n,
		outcome: `failed`,
		runId: e,
		...i?.runId === e && { usage: i.usage }
	})), {
		data: {
			changeId: t.changeId,
			error: n,
			kind: e.changes[t.changeId]?.kind ?? `compaction`,
			outcome: `failed`
		},
		type: `context.settled`
	}]);
}
async function compactionContext(e, t) {
	if (e.requested && e.overflow) throw Error(`A compaction is either requested or an overflow retry, never both.`);
	let { allowNative: n, isNativeEnabled: r, modelId: i, provider: a } = await e.identity();
	let o = e.base();
	let s = n === !1 ? void 0 : e.nativeCompaction?.nativeFor({
		modelId: i,
		provider: a
	});
	let c = s === void 0 || r === void 0 ? s : {
		...s,
		isEnabled: r
	};
	let l = once(() => cloneValue(fromAiSdkMessages(t.history)));
	let u = once(() => t.promptMessages === void 0 ? void 0 : cloneValue(fromAiSdkMessages(t.promptMessages)));
	let d = c && {
		compact: async (e) => {
			let t = e?.threshold ?? .9;
			return assertThreshold(t), await c.compact(f, t);
		},
		isEnabled: async () => !c.isEnabled || await c.isEnabled(),
		preserveNativeRecords: async (e) => await c.keepRecord(e)(f)
	};
	let f = {
		...o,
		abortSignal: e.abortSignal,
		call: (t) => e.call(t),
		...e.changeId !== void 0 && { changeId: e.changeId },
		estimate: (t) => estimateTokens(toAiSdkMessages(t), e.estimateRatio),
		fixedTokens: e.fixedTokens,
		getHistory: l,
		getInstructions: e.getInstructions,
		getPromptMessages: u,
		...e.getSandbox !== void 0 && { getSandbox: e.getSandbox },
		getTools: e.getTools,
		model: {
			...e.model,
			id: i,
			provider: a
		},
		...d !== void 0 && { native: d },
		overflow: e.overflow,
		requested: e.requested,
		...e.defaultThreshold !== void 0 && { threshold: e.defaultThreshold },
		tokens: t.tokens,
		...e.triggerInputTokens !== void 0 && { triggerInputTokens: e.triggerInputTokens },
		tuning: {
			estimateRatio: e.estimateRatio,
			recompacting: e.recompacting,
			summaryRatio: e.summaryRatio
		}
	};
	return f;
}
function setOwnProperty(e, t, n) {
	t === `__proto__` ? Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !0,
		value: n,
		writable: !0
	}) : e[t] = n;
}
function cloneValue(e) {
	if (typeof e != `object` || !e) return e;
	if (e instanceof URL) return new URL(e.href);
	if (e instanceof Uint8Array) return Uint8Array.prototype.slice.call(e);
	let t = Object.getPrototypeOf(e);
	if (!Array.isArray(e) && t !== Object.prototype && t !== null) return structuredClone(e);
	let n = /* @__PURE__ */ new Map();
	let r = Array.isArray(e) ? Array.from({ length: e.length }) : t === null ? Object.create(null) : {};
	n.set(e, r);
	let i = [{
		source: e,
		target: r
	}];
	for (; i.length > 0;) {
		let e = i.pop();
		if (Array.isArray(e.source)) {
			let t = e.target;
			for (let r = 0; r < e.source.length; r += 1) {
				let a = e.source[r];
				if (typeof a != `object` || !a) t[r] = a;
				else if (a instanceof URL) t[r] = new URL(a.href);
				else if (a instanceof Uint8Array) t[r] = Uint8Array.prototype.slice.call(a);
				else if (n.has(a)) t[r] = n.get(a);
				else {
					let e = Object.getPrototypeOf(a);
					if (!Array.isArray(a) && e !== Object.prototype && e !== null) t[r] = structuredClone(a);
					else {
						let o = Array.isArray(a) ? Array.from({ length: a.length }) : e === null ? Object.create(null) : {};
						n.set(a, o), t[r] = o, i.push({
							source: a,
							target: o
						});
					}
				}
			}
		} else {
			let t = e.target;
			for (let [r, a] of Object.entries(e.source)) if (typeof a != `object` || !a) setOwnProperty(t, r, a);
			else if (a instanceof URL) setOwnProperty(t, r, new URL(a.href));
			else if (a instanceof Uint8Array) setOwnProperty(t, r, Uint8Array.prototype.slice.call(a));
			else if (n.has(a)) setOwnProperty(t, r, n.get(a));
			else {
				let e = Object.getPrototypeOf(a);
				if (!Array.isArray(a) && e !== Object.prototype && e !== null) setOwnProperty(t, r, structuredClone(a));
				else {
					let o = Array.isArray(a) ? Array.from({ length: a.length }) : e === null ? Object.create(null) : {};
					n.set(a, o), setOwnProperty(t, r, o), i.push({
						source: a,
						target: o
					});
				}
			}
		}
	}
	return r;
}
async function historyBeforeCall(e, t, n) {
	let r = validateHarnessModelMessages(n.promptMessages);
	let i = compactionConfig(t.session().compaction, n.reference, {
		messages: r,
		requestEnvelopeTokens: n.requestEnvelopeTokens
	});
	let a = getInputTokenCount(r, i, n.requestEnvelopeTokens, i.requestEnvelopeTokens);
	let { projection: o } = t.view();
	return await decideHistory(e, t, definedFields({
		change: lazyChange(e, t, {
			changeId: nextChangeId(o),
			prompt: r,
			runId: nextRunId(o),
			started: {
				kind: `compaction`,
				trigger: { inputTokens: a },
				turnId: t.position().turnId
			}
		}),
		compaction: i,
		messages: n.messages,
		overflow: n.overflow === !0,
		projectedPromptMessages: n.projectedPromptMessages,
		promptMessages: r,
		request: n.request,
		requestEnvelopeTokens: n.requestEnvelopeTokens,
		size: a,
		snapshot: n.snapshot,
		telemetryTurnId: activeTurnId(t.position()),
		turnLiveModel: n.model,
		turnModel: async () => ({
			model: n.model,
			renew: n.renew
		}),
		turnReference: n.reference,
		turnSourceModel: n.turnSourceModel
	}));
}
function lazyChange(e, t, n) {
	let r = !1;
	return {
		changeId: n.changeId,
		runId: n.runId,
		triggerInputTokens: n.started.trigger?.inputTokens ?? null,
		get opened() {
			return r;
		},
		async open() {
			if (r) return;
			r = !0, await t.publish(startChange({
				changeId: n.changeId,
				...n.started
			}), n.prompt);
			let i = takeBlockingFailure(e.ctx);
			if (i !== void 0) throw i;
		}
	};
}
const beforeCompactionCalls = /* @__PURE__ */ new WeakMap();
function onBeforeCompactionCall(e, t) {
	let n = beforeCompactionCalls.get(e) ?? /* @__PURE__ */ new Set();
	return beforeCompactionCalls.set(e, n), n.add(t), () => {
		n.delete(t);
	};
}
async function runBeforeCompactionCalls(e) {
	let t = beforeCompactionCalls.get(e);
	if (t !== void 0) for (let e of t) await e();
}
async function decideHistory(e, t, n) {
	let { betweenTurns: r, change: i, compaction: a, overflow: o, request: s, snapshot: c, telemetryTurnId: l, turnLiveModel: u, turnReference: d, turnSourceModel: f } = n;
	let { config: p, ctx: m } = e;
	let h = validateHarnessModelMessages(n.messages);
	let g = [];
	let _;
	let v = !1;
	let y = once(n.turnModel);
	let b = p.harness;
	if (!hasStage(b, `compact`)) {
		if (o === !0) throw new CompactionOverLimitError("The model rejected the request as longer than its context window, and the compaction strategy kept the history as it was.");
		return;
	}
	let x = once(() => chooseModel(b, m, {
		container: m,
		mode: `evaluate`,
		where: {
			history: h,
			model: {
				purpose: `compaction`,
				...u !== void 0 && { turnLiveModel: u },
				turnModel: d
			},
			signal: p.abortSignal
		}
	}));
	let S = /* @__PURE__ */ new Map();
	let requestOf = (n) => {
		if (s !== void 0) return Promise.resolve(s);
		let r = S.get(n);
		return r === void 0 && (r = requestPrefix(stepSourceOf(e, t), n, e.hostPorts.provider.nativeCompaction), S.set(n, r)), r;
	};
	let C = [];
	let w = /* @__PURE__ */ new Map();
	let call = async (n) => {
		C.forEach(throwIfSessionStreamDead), await i.open(), await runBeforeCompactionCalls(m);
		let r = await x();
		let a = w.get(n.model) ?? createDirectModelCaller(e, t, {
			defaultChoice: r,
			model: n.model,
			runId: i.runId,
			telemetryTurnId: l,
			...u !== void 0 && { turnLiveModel: u },
			turnModel: y,
			turnReference: d,
			...f !== void 0 && { turnSourceModel: f }
		});
		w.set(n.model, a);
		let { model: o, modelId: s, run: c } = await a;
		await openRun(s);
		let p = n.instructions === void 0 ? (await O()).instructions : normalizeInstructionsInput(n.instructions, `Compaction call "instructions"`);
		let h = n.tools === `turn` ? await (async () => {
			let [e, t] = await Promise.all([O(), requestOf(o)]);
			return {
				publicTools: t.tools === void 0 ? {} : Object.fromEntries(Object.entries(e.tools).filter(([e]) => Object.hasOwn(t.tools, e))),
				tools: t.tools
			};
		})() : void 0;
		let v = n.promptCache ?? (n.instructions === void 0 && n.tools === `turn` ? `turn` : `none`);
		let b;
		try {
			b = await c(definedFields({
				instructions: p,
				maxOutputTokens: n.maxOutputTokens,
				messages: toAiSdkMessages(n.messages),
				promptCache: v,
				providerOptions: n.providerOptions,
				publicTools: h?.publicTools,
				reasoning: n.reasoning,
				timeout: n.timeout,
				toolChoice: n.toolChoice,
				tools: h?.tools
			}));
		} catch (e) {
			throw C.push(e), isContextOverflowError(e) ? new CompactionOverflowError({ cause: e }) : e;
		}
		return g.push(b.usage), _ = b.responseModelId ?? _, {
			finishReason: b.finishReason,
			messages: fromAiSdkMessages(validateHarnessModelMessages(b.messages)),
			text: b.text
		};
	};
	let openRun = async (e) => {
		v || (v = !0, await t.publish(startSummaryRun({
			changeId: i.changeId,
			modelId: e,
			runId: i.runId
		})));
	};
	let T = estimateScale(a);
	let E = (n.requestEnvelopeTokens ?? 0) * T + Math.max(0, estimateTokens(n.promptMessages, T) - estimateTokens(n.messages, T));
	let isSameTurnModel = (e) => e === void 0 || e === u || f !== void 0 && e === f;
	let allowsNative = (e) => e === void 0 || e.reference.id === d.id && e.reference.sourceField !== `compaction.model` && (isSameTurnModel(e.model) || !isDefinedModel(e.model));
	let turnIdentity = async () => modelIdentity((await y()).model);
	let D = once(async () => {
		if (r !== !0) return {
			...await turnIdentity(),
			isNativeEnabled: async () => allowsNative(await x())
		};
		let e = await x();
		let t = allowsNative(e);
		return e?.model !== void 0 && !isSameTurnModel(e.model) ? isDefinedModel(e.model) ? {
			allowNative: !1,
			modelId: e.reference.id,
			provider: `compaction.model`
		} : {
			allowNative: t,
			...modelIdentity(e.model)
		} : t ? {
			allowNative: !0,
			...await turnIdentity()
		} : e === void 0 ? {
			allowNative: !1,
			...await turnIdentity()
		} : {
			allowNative: !1,
			modelId: e.reference.id,
			provider: `compaction.model`
		};
	});
	let O = once(async () => {
		if (c !== void 0) return c;
		let { draft: n } = await resolveStep(stepSourceOf(e, t));
		let [r, i] = await Promise.all([n.system(), n.tools()]);
		return {
			instructions: partsOf(r),
			tools: toPublicTools(i, t.session().rootSessionId !== void 0)
		};
	});
	let k = once(async () => (await O()).instructions);
	let A = once(async () => (await O()).tools);
	let j = agentSettings(e).thresholdPercent;
	let M = e.hostPorts.provider.nativeCompaction;
	let N = b.layers.flatMap((e) => typeof e.definition?.compact == `function` ? [e.definition.compact] : []);
	let decide = (e, n, r, o) => runOnion(N, void 0, async (s, c, l) => s(await compactionContext(((e, n) => definedFields({
		abortSignal: p.abortSignal ?? new AbortController().signal,
		base: () => {
			let e = t.session();
			return harnessObserverContext(m, definedFields({
				history: n,
				outputSchema: e.outputSchema,
				sessionId: e.sessionId,
				view: t.view().projection.view
			}));
		},
		call: e.call,
		changeId: i.changeId,
		defaultThreshold: j,
		estimateRatio: T,
		fixedTokens: E,
		getInstructions: k,
		getTools: A,
		triggerInputTokens: i.triggerInputTokens,
		getSandbox: async (e) => {
			let t = m.get(SandboxKey);
			return (e?.start === !0 ? await t?.get() : t?.peek?.()) ?? void 0;
		},
		identity: D,
		model: definedFields({
			contextWindowTokens: a.contextWindowTokens,
			maxOutputTokens: d.maxOutputTokens,
			reasoning: d.reasoning
		}),
		nativeCompaction: M,
		overflow: e.overflow,
		recompacting: a.recentRewrite === !0,
		requested: e.requested,
		summaryRatio: estimateRatio(a)
	}))(e, n), {
		history: n,
		promptMessages: o,
		tokens: r
	}), () => l()), () => void 0);
	let spendUsage = () => {
		let e = g.filter((e) => e !== void 0);
		let n = e.length === 0 ? void 0 : e.reduce((e, t) => addTokenUsage(e, usageOf(t)), NO_USAGE);
		return n !== void 0 && r === !0 && t.setSession(markUsageReported(t.session(), n)), n;
	};
	let finishChange = async (e) => {
		await t.publish(completeCompaction({
			changeId: i.changeId,
			responseModelId: _,
			runId: i.runId,
			runOpen: v,
			summarized: g.length > 0,
			usage: spendUsage()
		}), e);
	};
	let P;
	try {
		(n.requested === !0 || o === !0) && await i.open();
		let e = await decide({
			call,
			overflow: o === !0,
			requested: n.requested === !0
		}, h, n.size, n.projectedPromptMessages ?? n.promptMessages);
		C.forEach(throwIfSessionStreamDead);
		let t = e === void 0 ? void 0 : toAiSdkMessages(e);
		if (t === void 0 || deepEqual(t, h)) {
			if (o === !0) throw new CompactionOverLimitError("The model rejected the request as longer than its context window, and the compaction strategy kept the history as it was.");
			i.opened && await finishChange(h);
			return;
		}
		await i.open();
		if (P = checkHistory(h, t, {
			limit: a.contextWindowTokens === void 0 ? 1 / 0 : Math.max(1, a.contextWindowTokens - E),
			scale: T
		}), checksSessionEvents()) {
			let e = await decide({
				call: () => {
					throw Error(`The compaction strategy compacts what it already returned.`);
				},
				overflow: !1,
				requested: !1
			}, P, estimateTokens(P, T) + E, P);
			if (e !== void 0 && !deepEqual(toAiSdkMessages(e), P)) throw Error(`The compaction strategy changes what it returned when asked again. Return the history as it is when nothing needs to change.`);
		}
	} catch (e) {
		C.forEach(throwIfSessionStreamDead), throwIfSessionStreamDead(e);
		let n = spendUsage();
		throw i.opened && await t.publish(failChange(t.view().projection.view, {
			changeId: i.changeId,
			error: e,
			...n !== void 0 && { spent: {
				runId: i.runId,
				usage: n
			} }
		})), e;
	}
	await finishChange(P);
	let F = changeHistory(t.session(), { rewrite: P });
	return t.setSession({
		...F,
		compaction: {
			...F.compaction,
			recentRewrite: !0
		}
	}), P;
}
function compactedTurnInput(e) {
	return e.findLast((e) => isUserModelMessage(e) && e.kind === `user`);
}
const OUTPUT_SCHEMA_NOT_FULFILLED = {
	code: `OUTPUT_SCHEMA_NOT_FULFILLED`,
	message: `The agent could not produce a result matching the requested schema.`
};
function missingStructuredOutputNotice(e) {
	return `Your reply wasn't delivered because text doesn't reach the caller on this turn. Call ${e} with your final answer in the required structure. Do not repeat completed work and do not mention this notice.`;
}
function structuredOutputNext(e, t, n) {
	let r = missingStructuredOutputNotice(e);
	return async (i, a) => {
		let o = await a();
		if (i.reason !== `model` && i.reason !== `tasks` || n && i.turn?.outputSchema === void 0) return o;
		let s = (i.lastStep?.toolCalls ?? []).filter((t) => t.tool === e);
		let c = new Set(s.flatMap((e) => e.callId === void 0 ? [] : [e.callId]));
		let l = i.lastStep === void 0 ? [...i.calls].reverse().find((t) => t.tool === e && t.status === `completed`) : c.size > 0 ? [...i.calls].reverse().find((t) => t.tool === e && t.status === `completed` && c.has(t.callId)) : void 0;
		return l !== void 0 && !(`wait` in o) && !(`fail` in o) ? { settle: { value: l.output } } : `settle` in o ? i.lastStep?.finishReason !== `length` && i.continuations < t ? { model: { message: {
			content: r,
			kind: `execution.retry`,
			...i.turn?.id !== void 0 && { metadata: { "eve.turn": i.turn.id } },
			role: `user`
		} } } : { fail: OUTPUT_SCHEMA_NOT_FULFILLED } : o;
	};
}
const defaultStructuredOutputHarness = defineHarness({ next: structuredOutputNext("eve__reply", 2, !0) });
new ContextKey(`eve.relayedAuthorizationCallbacks`);
function recordAnswerResponders(e, t, n, r) {
	if (n.length === 0) return;
	let i = new Map(Object.entries(e.get(AnswerRespondersKey) ?? {}));
	let a = new Set(Object.values(t.responses).filter((e) => t.interactions[e.interactionId]?.status === `open`).map((e) => e.responseId));
	for (let e of n) i.set(e.responseId, e.responder === void 0 ? r : e.responder), t.interactions[e.interactionId]?.status === `open` && a.add(e.responseId);
	let o = [];
	let s = [];
	for (let e of i) (a.has(e[0]) ? o : s).push(e);
	e.set(AnswerRespondersKey, Object.fromEntries([...o, ...s.slice(-32)]));
}
createLogger(`execution.core-step`);
UploadPolicyKey.name;
function signInReports(e) {
	let t = /* @__PURE__ */ new Map();
	let settle = async (t, n, r) => {
		let i = isConnectionAuthorizationFailedError(r) ? r : void 0;
		let a = callSignInsSettledCommit(e.view(), {
			...t,
			signIns: [n]
		}, r === void 0 ? void 0 : {
			reason: i === void 0 ? toErrorMessage(r) : i.reason ?? i.message,
			...i !== void 0 && { retryable: i.retryable }
		});
		a !== void 0 && await e.publish(a);
	};
	let reportOne = (e, n, r) => {
		let i = signInAttemptKey(n);
		let a = t.get(i);
		return a === void 0 && (a = settle(e, n, r), t.set(i, a)), a;
	};
	return {
		report: async (e, t) => {
			await Promise.all((e.signIns ?? []).map((n) => reportOne(e, n, t)));
		},
		completed: (e) => async (t, n) => {
			if (t.attemptId !== void 0) for (let r of e) {
				let e = r.signIns?.find(({ attemptId: e }) => e === t.attemptId);
				e !== void 0 && await reportOne(r, e, n);
			}
		}
	};
}
async function runApprovedCalls(e) {
	let t = (e.signIns ?? signInReports(e)).report;
	let n = await executeCalls(e.approvals.map((n) => {
		let r = e.responderOf?.(n);
		return {
			...n.call,
			...r !== void 0 && { responder: r },
			beforeResult: ({ failure: e, invoked: r }) => t(n, r ? e : void 0)
		};
	}), definedFields({
		abortSignal: e.abortSignal,
		approvalMemory: e.approvalMemory,
		beforeToolStart: e.beforeToolStart,
		continuations: e.continuations,
		ctx: e.ctx,
		event: e.event,
		excludedTools: e.excludedTools,
		messages: e.messages,
		mode: `recheck`,
		...e.programCall === !0 && { programCall: !0 },
		publish: e.publish,
		...e.lockQueue !== void 0 && { lockQueue: e.lockQueue },
		...e.schedule !== void 0 && { schedule: e.schedule },
		telemetry: e.telemetry,
		tools: e.tools,
		view: e.view,
		yieldSignal: e.yieldSignal
	}));
	return {
		approvals: n.asks,
		clearances: n.clearances,
		continuations: n.continuations,
		settled: [...n.settled, ...n.denied],
		signIns: n.signIns
	};
}
const authPort = (e) => e.hostPorts?.auth?.authorization ?? hostOf(e.ctx).auth?.authorization;
async function applyEndingSignIns(e, t, n, r) {
	await authPort(e)?.settleEndingSignIns(e.ctx, t.session().sessionId, t.view().projection.view, n.events), await t.apply(n, r);
}
async function parkForSignIn(e, t, n, r) {
	return await applyEndingSignIns(e, t, requireSignIn(t.view(), {
		...n,
		waitOn: authPort(e)?.stepSignInWaiter(e.ctx, t.session().sessionId)
	}), r), parkSession(e, t);
}
async function admitHumanInput(e, t, n, r) {
	let { config: i, ctx: a } = e;
	let view = () => t.view();
	let apply = (e) => t.apply(e);
	let o = i.signInCompletions;
	o?.challenges.length && await apply(completeSignIn(view(), {
		completions: o.challenges,
		declined: o.declined
	}));
	let s = await weighResponders(view(), {
		ctx: a,
		now: Date.now(),
		tools: () => toolsOf(e, t)
	});
	if (await apply(s), s.clientContext !== void 0 && await apply(queueInput(view(), attachClientContext({}, s.clientContext))), s.unavailable.length && await apply(withdrawUnavailable(view(), {
		interactionIds: s.unavailable,
		searchable: (await toolsOf(e, t)).get("eve__search") !== void 0
	})), s.challenges.length) return {
		kind: `stop`,
		result: await parkForSignIn(e, t, {
			challenges: s.challenges,
			queued: n
		})
	};
	let c = r.takeQueued ? view().turn.queued : void 0;
	let l = openLimit(view());
	let u = resolveHumanIntake({
		hasOpenLimit: l !== void 0,
		input: n,
		queued: c,
		typedAnswersAllowed: i.typedAnswers !== !1,
		view: view()
	});
	c !== void 0 && await apply(clearQueuedInput(view()));
	let d = u.rawInput ?? u.input;
	let f = `typedMessage` in u ? u.typedMessage : u.input?.message;
	let p = d?.message !== void 0 && f !== void 0 || u.displayMessage !== void 0;
	let m = p && l === void 0;
	let h = m ? await withdrawSteeredSignIns(e, t, u.input) : u.input;
	let g = checkResponders(view(), h, Date.now(), a);
	let _ = h?.messageConsumed === !0;
	let v = n !== void 0 && !hasRunnableInput(n, _) && u.displayMessage === void 0;
	let y = readClientContext(n);
	let b = Object.keys(g.weigh)[0];
	let x = v && !g.admit.length && b !== void 0 && y !== void 0;
	let S = x ? {
		...g,
		weigh: Object.fromEntries(Object.entries(g.weigh).map(([e, t]) => [e, {
			...t,
			contextId: b
		}]))
	} : g;
	if (S.admit.length && h?.answers) {
		let e = new Set(S.admit);
		recordAnswerResponders(a, view().projection.view, h.answers.filter((t) => e.has(t.responseId)), h.auth ?? null);
	}
	if (await apply(admitAnswers(view(), {
		check: S,
		delivery: h,
		ignoredDeliveryIds: u.ignoredDeliveryIds,
		...x && { responderContext: { [b]: y } }
	})), b !== void 0) {
		let e = compactInput(withoutResponses(h));
		return await apply(queueInput(view(), x ? preserveClientContext(e, c) : e)), {
			kind: `stop`,
			result: {
				outcome: { kind: `continue` },
				session: t.session()
			}
		};
	}
	e.consumeDeferCallerSteeredClear() && !_ && p && clearSteeredBy(e);
	let C = v && (!!n.answers?.length || _ && c?.message === void 0) && !g.admit.length;
	let w = withoutResponses(h);
	return {
		consumedMessage: _,
		input: C ? function(e, t, n) {
			if (!e) return;
			let r = new Set(n?.deliveries?.map((e) => e.deliveryId));
			let i = new Set((t.deliveries ?? []).map((e) => e.deliveryId).filter((e) => !r.has(e)));
			let a = e.deliveries?.filter((e) => !i.has(e.deliveryId));
			let o = preserveClientContext(compactInput({
				...e,
				deliveries: a?.length ? a : void 0
			}), n);
			return isEmptyInput(o) ? void 0 : o;
		}(w, n, c) : w,
		kind: `run`,
		message: _ ? void 0 : u.displayMessage ?? d?.message,
		opensTurn: C ? hasTurnInput(c) : hasTurnInput(d) || hasTurnInput(h),
		steer: m && !_
	};
}
async function settleHumanInput(e, t, n, r) {
	let i = settleLimit(t.view());
	i.events.length && await t.apply(i);
	let a = t.view().turn.batches;
	let o = a.length ? await toolsOf(e, t) : void 0;
	let s = settleApprovals(t.view(), {
		...r?.preserveBatchOwners !== void 0 && { preserveBatchOwners: r.preserveBatchOwners },
		steer: n.steer
	});
	await t.apply(o ? await projectSettledDenials(e, t, a, s, o) : s);
	let c = t.view();
	let l = c.turn.batches.flatMap((e) => runnableCalls(c, e).map((t) => ({
		approval: t,
		batch: e
	})));
	let u = currentRequester(e);
	return u && l.some(({ approval: e, batch: t }) => {
		if (e.interactionId === void 0 || isDetachedOwnedBatch(c.turn, t)) return !1;
		let n = e.responder ?? t.requester ?? null;
		return n !== null && sameResponder(u, n);
	}) && clearSteeredBy(e), {
		approved: l,
		limit: i.limit,
		settledApprovals: s.answered
	};
}
async function applyHumanDecisions(e, t, n) {
	if (n.limit?.granted === !1) throw new SessionLimitDeclinedError();
	return await t.apply(settle(t.view(), { results: [] }, e.config.continuations)), runApproved(e, t, n.approved);
}
async function runApproved(e, t, n) {
	if (!n.length) return;
	let view = () => t.view();
	let r = /* @__PURE__ */ new Map();
	for (let { approval: e, batch: t } of n) {
		let n = r.get(t);
		n ? n.push(e) : r.set(t, [e]);
	}
	let i = /* @__PURE__ */ new Set();
	let a = await toolsOf(e, t);
	let { interactions: o } = view().projection.view;
	let s = [...r].map(([e, t]) => ({
		approvals: t.map((e) => ({
			...e,
			signIns: (e.signIns ?? []).filter((e) => {
				let t = signInAttemptKey(e);
				return i.has(t) || o[signInInteractionId(e)]?.status !== `open` ? !1 : (i.add(t), !0);
			})
		})),
		parked: e,
		tools: e.owner === void 0 ? a : withOwnOutputs(a)
	}));
	let c = s.flatMap((e) => e.approvals);
	e.setFrameworkTools(new Set(s.flatMap(({ approvals: e, tools: t }) => e.map((e) => e.call.toolName).filter((e) => t.get(e)?.frameworkTool === !0))));
	let l = signInReports({
		publish: t.publish,
		view
	});
	e.ctx.setVirtualContext(SignInCompletedKey, l.completed(c));
	let u;
	try {
		let n = s.flatMap((e) => e.approvals);
		let r = effectiveModelId(e.ctx);
		let i = n.length > 1 ? await scheduleBatchIfConfigured(e.config.harness, t, n.map((e) => e.call), r === void 0 ? void 0 : { id: r }) : void 0;
		let a = i !== void 0 && i.size > 0 ? createLockQueue() : void 0;
		let runGroup = async ({ approvals: n, parked: r, tools: o }) => {
			let s = detachedOwnerOfBatch(view().turn, r);
			let executeGroup = async (c) => ({
				...await runApprovedCalls({
					abortSignal: e.config.abortSignal,
					approvalMemory: approvalMemory(t.view()),
					approvals: n,
					beforeToolStart: async () => void await e.config.checkpoint?.(t.session()),
					continuations: e.config.continuations,
					ctx: c,
					event: r.key,
					...r.excludedTools !== void 0 && { excludedTools: r.excludedTools },
					...a !== void 0 && { lockQueue: a },
					messages: t.session().history,
					...r.owner !== void 0 && { programCall: !0 },
					publish: t.publish,
					responderOf: (e) => e.responder,
					...i !== void 0 && { schedule: i },
					signIns: l,
					telemetry: attemptTelemetryOf(e, t, n[0].call.callId),
					tools: o,
					view,
					...s === void 0 && hasSteerWorkStage(e.config.harness) && e.config.steeringSignal !== void 0 && { yieldSignal: e.config.steeringSignal }
				}),
				parked: r,
				tools: o
			});
			return s === void 0 ? await executeGroup(e.ctx) : await runWithDetachedAuthSnapshot(e.ctx, s.task?.authSnapshot, (t) => executeGroup(t ?? e.ctx));
		};
		let o = s.some(({ parked: e }) => detachedOwnerOfBatch(view().turn, e) !== void 0);
		if (hasNativeAsyncContext || !o) u = await Promise.allSettled(s.map(runGroup));
		else {
			u = [];
			for (let e of s) try {
				u.push({
					status: `fulfilled`,
					value: await runGroup(e)
				});
			} catch (e) {
				u.push({
					reason: e,
					status: `rejected`
				});
			}
		}
	} finally {
		e.ctx.delete(SignInCompletedKey);
	}
	let d = u.flatMap((e) => e.status === `fulfilled` ? [e.value] : []);
	let f = u.find((e) => e.status === `rejected`);
	if (f?.status === `rejected`) throw f.reason;
	let p = d.flatMap((e) => e.continuations);
	let m = d.flatMap((e) => e.approvals);
	p.length && await t.apply(saveContinuations(view(), p));
	let h = toolOutputScope(e, t);
	let g = (await Promise.all(d.map((e) => e.parked.owner === void 0 ? Promise.all(e.settled.map(async (t) => {
		let n = e.parked.work[t.part.toolCallId]?.call.input;
		let r = await projectAndFinalizeToolOutput(h, {
			callId: t.part.toolCallId,
			definition: e.tools.get(t.part.toolName),
			output: t.part.output,
			...n !== void 0 && { toolInput: n },
			toolName: t.part.toolName
		});
		return r === t.part.output ? t : {
			...t,
			part: {
				...t.part,
				output: r
			}
		};
	})) : e.settled))).flat();
	await t.apply(settle(view(), { results: g }, e.config.continuations)), m.length && await t.apply(askRecheckedApprovals(view(), {
		requests: m,
		responseAuthRequiredRequestIds: d.flatMap((e) => responsePolicyRequestIds(e.tools, e.approvals))
	})), throwIfTurnAborted(e.config.abortSignal);
	let _ = resolveInlineAuthorizationInterrupt({ signIns: d.flatMap((e) => e.signIns) });
	if (!_) return;
	let v = new Map(c.map((e) => [e.call.callId, e]));
	return parkForSignIn(e, t, {
		calls: _.calls.map((e) => {
			let t = v.get(e.call.callId);
			return t ? {
				...e,
				approval: t
			} : e;
		}),
		challenges: _.challenges
	}, t.session().history);
}
const stepTools = /* @__PURE__ */ new WeakMap();
async function projectSettledDenials(e, t, n, r, i) {
	let a = !1;
	let o;
	let projectBatch = async (r, s) => {
		if (r.owner !== void 0) return r;
		let c = n[s];
		let l = Object.entries(r.work).flatMap(([e, t]) => t.phase.kind === `settled` && t.phase.result.type === `execution-denied` && c?.work[e]?.phase.kind !== `settled` ? [{
			callId: e,
			result: t.phase.result,
			work: t
		}] : []);
		if (l.length === 0) return r;
		let u = o ??= toolOutputScope(e, t);
		let projectDenial = ({ callId: e, result: t, work: n }) => projectAndFinalizeToolOutput(u, {
			callId: e,
			definition: i.get(n.call.toolName),
			output: t,
			toolInput: n.call.input,
			toolName: n.call.toolName
		});
		let d;
		if (hasNativeAsyncContext) d = await Promise.all(l.map(projectDenial));
		else {
			d = [];
			for (let e of l) d.push(await projectDenial(e));
		}
		let f = r;
		for (let e = 0; e < l.length; e += 1) {
			let { callId: t, result: n } = l[e];
			let r = d[e];
			r !== n && (a = !0, f = setWorkPhase(f, t, () => settledPhaseOf(r)));
		}
		return f;
	};
	let s;
	if (hasNativeAsyncContext) s = await Promise.all(r.turn.batches.map(projectBatch));
	else {
		s = [];
		for (let e = 0; e < r.turn.batches.length; e += 1) s.push(await projectBatch(r.turn.batches[e], e));
	}
	return a ? {
		...r,
		turn: {
			...r.turn,
			batches: s
		}
	} : r;
}
function toolsOf(e, t) {
	let n = stepTools.get(e);
	return n || (n = stepCatalog(stepSourceOf(e, t)), stepTools.set(e, n), n.catch(() => stepTools.delete(e))), n;
}
async function withdrawSteeredSignIns(e, t, n) {
	let r = [...new Set(t.view().signIns.map((e) => isModelSignInName(e.name) ? e.challenge.displayName ?? e.name : e.name))];
	return r.length ? (await applyEndingSignIns(e, t, withdrawSignIns(t.view(), `Cancelled because a new message arrived.`, e.config.continuations)), {
		...n,
		context: [...n?.context ?? [], `Sign-in to ${r.join(`, `)} was cancelled because the user sent a new message instead, and it won't be asked for again in this turn. If the new message still needs it, tell the user the action needs that access and that they can ask again to sign in.`]
	}) : n;
}
const hasTurnInput = (e) => !!e && (e.message !== void 0 || !!e.answers?.length || !!e.context?.length);
const hasRunnableInput = (e, t) => !!e && (e.message !== void 0 && !t || !!e.context?.length || !!e.history?.length || e.outputSchema !== void 0 || !!e.runtimeActionResults?.length);
function clearSteeredBy(e) {
	clearTurnSteeredBy(e.ctx);
	let t = e.ctx.get(SessionKey);
	t?.auth.steeredBy !== void 0 && e.ctx.setVirtualContext(SessionKey, Object.freeze({
		...t,
		auth: {
			current: t.auth.current,
			initiator: t.auth.initiator
		}
	}));
}
function currentRequester(e) {
	let t = e.ctx.get(AuthKey) ?? e.ctx.get(SessionKey)?.auth.current ?? null;
	return t?.principalType === `anonymous` ? null : t;
}
async function parkBatch(e, t, n, r) {
	let i = r.asks ?? [];
	let a = resolveInlineAuthorizationInterrupt({ signIns: r.signIns ?? [] });
	let o = await commitParkedStep(e, t, n, r, {
		...i.length > 0 && { applyParked: async (r) => {
			let a = askApprovals(t.view(), definedFields({
				...r,
				requester: currentRequester(e),
				requests: i,
				responseAuthRequiredRequestIds: responsePolicyRequestIds(n.tools, i)
			}));
			await t.apply(a, [...t.session().history, ...committedMessages(a)]);
		} },
		skipDispatch: a !== void 0
	});
	if (!a) return o;
	let s = new Set(a.calls.map((e) => e.call.callId));
	let c = a.challenges.map((e) => e.name);
	let l = new Set((r.continuations ?? []).map((e) => e.callId));
	let u = l.size ? n.messages.flatMap((e) => e.role === `assistant` && Array.isArray(e.content) ? e.content.flatMap((e) => e.type === `tool-call` && l.has(e.toolCallId) && !s.has(e.toolCallId) ? [((e, t, r) => ({
		call: definedFields({
			callId: e,
			input: isObject$1(r) ? r : {},
			toolName: t,
			version: n.tools.get(t)?.version
		}),
		connections: c
	}))(e.toolCallId, e.toolName, e.input)] : []) : []) : [];
	return stopForSignIn(e, t, {
		...a,
		calls: [...a.calls, ...u]
	});
}
const stopForSignIn = (e, t, n) => parkForSignIn(e, t, {
	calls: n.calls,
	challenges: n.challenges,
	requester: currentRequester(e)
}, t.session().history);
async function requestBudgetContinuation(e, t, n, r) {
	return t.setSession(changeHistory(t.session(), { extend: n })), openLimit(t.view())?.row.interactionId !== r.interactionId && await t.apply(requestLimit(t.view(), r), t.session().history), parkSession(e, t);
}
const humanInputContext = (e) => ({ approvalMemory: approvalMemory(e.view()) });
const defaultHitlHandlers = {
	admitHumanInput: async (e, t, n, r) => (await t.apply(openDeferredApprovals(t.view())), await admitHumanInput(e, t, n, r)),
	applyHumanDecisions,
	humanInputContext,
	parkBatch,
	requestBudgetContinuation,
	settleHumanInput,
	stopForSignIn
};
const approvalsLayer = {
	id: `eve.approvals`,
	label: `pending approval notes`,
	resolveSystem: async (e, t) => {
		let n = await t();
		let r = e.where.call === void 0 ? void 0 : e.where.step?.view?.();
		let i = r === void 0 ? void 0 : pendingApprovalsNote(r);
		return i === void 0 ? n : [...n, section(`eve.approvals`, i, {
			order: SECTION_ORDER.approvals,
			part: `own`
		})];
	}
};
function coreAgentApprovalLayer(e) {
	return {
		id: `eve.agent-approval`,
		label: `agent approval`,
		resolveTools: async (t, n) => {
			let r = await n();
			let i = new Map(Array.from(r.entries, ([e, t]) => [e, t.definition]));
			let a = withAgentApprovalOnEntries(i, e);
			let o = new Map(Array.from(r.entries, ([e, t]) => [e, {
				...t,
				definition: a.get(e) ?? t.definition
			}]));
			return {
				...r,
				agentApproval: e,
				catalog: void 0,
				entries: o
			};
		}
	};
}
function assembleApprovalCoreAgent(e, t) {
	let n = [...e.subagents !== void 0 && Object.keys(e.subagents).length > 0 ? stackOf([{
		harness: subagentToolsHarness(e.subagents),
		label: `eve.subagents`
	}]).layers : [], ...t?.extraBaseLayers ?? []];
	let r = assembleCoreAgent(e, {
		...t,
		approvalLayer: coreAgentApprovalLayer,
		extraBaseLayers: [approvalsLayer, ...n],
		hitl: defaultHitlHandlers
	});
	let i = r.tools;
	for (let e of n) for (let [t, n] of e.staticTools ?? []) i.has(t) || i.set(t, n.definition);
	return r;
}
const COMPACTION_SYSTEM_PROMPT = `You are performing a CONTEXT CHECKPOINT COMPACTION. Create a handoff summary for another LLM that will resume the task.

Include:

- Current progress and key decisions made
- Important context, constraints, or user preferences
- What remains to be done, with clear next steps
- Any critical data, examples, or references needed to continue

Be concise, structured, and focused on helping the next LLM seamlessly continue the work. Write in the same language as the conversation. Do not continue the conversation, answer its questions, or invent facts. Only output the handoff summary.`;
formatCompactionPrompt({
	previousCheckpoint: ``,
	transcript: ``
});
function createCompactionPrompt(e) {
	let t = e.messages.map((e) => ({
		content: renderCompactionMessageContent(e),
		role: e.role
	}));
	return function(e, t) {
		let n = e.transcriptBudgetTokens;
		if (n === void 0) return;
		let r = formatCompactionPrompt({
			previousCheckpoint: e.previousCheckpoint?.trim() ?? `(none)`,
			transcript: formatCompactionTranscript(t)
		});
		let i = e.estimate([{
			content: r,
			role: `user`
		}]) - n;
		for (let n = 0; n < t.length && i > 0; n += 1) {
			let r = t[n];
			let a = e.messages[n];
			if (r === void 0 || a === void 0) continue;
			let o = renderCompactionMessageContent(a, Math.max(2e3, r.content.length - Math.ceil(i * 4) - 64));
			o.length >= r.content.length || (i -= (utf8ByteLength(r.content) - utf8ByteLength(o)) / 4, t[n] = {
				content: o,
				role: r.role
			});
		}
	}(e, t), {
		prompt: formatCompactionPrompt({
			previousCheckpoint: e.previousCheckpoint?.trim() ?? `(none)`,
			transcript: formatCompactionTranscript(t)
		}),
		system: COMPACTION_SYSTEM_PROMPT
	};
}
function formatCompactionPrompt(e) {
	return `<previous-checkpoint>
${e.previousCheckpoint}
</previous-checkpoint>

<conversation>
Conversation transcript:
${e.transcript}
</conversation>

Update the previous checkpoint with the newer information in the conversation. If there is no previous checkpoint, create one from the conversation.

Make completed work explicit so the next model does not repeat it. Keep completed work separate from current and remaining work, and do not describe completed work as pending unless later messages show it must be redone. Preserve exact file paths, function names, commands, error messages, identifiers, and measured values when they are needed to continue.

Large tool outputs are the main thing to compress: reduce each to the findings the next model needs — what was searched or read, what it established, and the exact identifiers involved — rather than reproducing the output. The next model cannot see the originals, so nothing it would need to act on may be lost.`;
}
function formatCompactionTranscript(e) {
	let t = e.filter((e) => e.content.trim().length > 0).map((e) => `### ${e.role}
${e.content.trim()}`);
	return t.length ? t.join(`

`) : `(empty)`;
}
const isMedia = (e) => typeof e == `object` && !!e && (e.type === `file` || e.type === `media`);
const fileStub = (e, t) => `Attached file ${e ?? `attachment`} (${typeof t == `string` ? t : `unknown`})`;
function renderCompactionMessageContent(e, t) {
	if (typeof e.content == `string`) return t === void 0 ? e.content.trim() : capText(e.content, t);
	let n = t === void 0 ? 2e3 : COMPACT_PAYLOAD_LIMIT;
	return e.content.map((e) => {
		if (e.type === `text`) return t === void 0 ? e.text.trim() : capText(e.text, t);
		if (e.type === `file`) return fileStub(e.filename, e.mediaType);
		if (e.type === `tool-call`) {
			let t = renderPayload(e.input, n);
			return t ? `Called ${e.toolName} with ${t}` : `Called ${e.toolName}`;
		}
		if (e.type === `tool-result`) {
			let t = e.output !== null && typeof e.output == `object` ? e.output.type : void 0;
			let r = e.isError === !0 || t === `error-text` || t === `error-json` ? `errored` : `returned`;
			let i = contentToolOutputParts(e.output);
			let a = capPayload(i === void 0 ? serializeToolResultOutput(e.output) : i.map((e) => typeof e != `object` || !e ? renderPayload(e, n) : e.type === `text` && typeof e.text == `string` ? e.text : isMedia(e) ? fileStub(contentFileName(e), e.mediaType) : renderPayload(e, n)).filter(Boolean).join(` `), n);
			return a ? `Tool ${e.toolName} ${r} ${a}` : `Tool ${e.toolName} ${r}`;
		}
		return ``;
	}).filter(Boolean).join(`
`).trim();
}
const COMPACT_PAYLOAD_LIMIT = 280;
function serializeToolResultOutput(e) {
	return typeof e == `object` && e && (e.type === `text` || e.type === `error-text`) && typeof e.value == `string` ? e.value : JSON.stringify(e) ?? ``;
}
function contentToolOutputParts(e) {
	return typeof e != `object` || !e ? void 0 : e.type === `content` && Array.isArray(e.value) ? e.value : void 0;
}
function stubContentOutputFileParts(e) {
	let t = contentToolOutputParts(e);
	if (t === void 0) return e;
	let n = !1;
	let r = t.map((e) => isMedia(e) ? (n = !0, {
		text: fileStub(contentFileName(e), e.mediaType),
		type: `text`
	}) : e);
	return n ? {
		type: `content`,
		value: r
	} : e;
}
function contentFileName(e) {
	let { data: t, filename: n } = e;
	let r = t;
	let i = r?.type === `url` ? readSandboxRefMeta(r.url) : void 0;
	return i ? i.path : typeof n == `string` ? n : void 0;
}
const renderPayload = (e, t) => e === void 0 ? `` : capPayload(JSON.stringify(e) ?? ``, t);
function sliceUtf16Safe(e, t) {
	if (t <= 0) return ``;
	if (e.length <= t) return e;
	let n = t;
	let r = e.charCodeAt(n - 1);
	return r >= 55296 && r <= 56319 && --n, e.slice(0, n);
}
function clipMiddleUtf16Safe(e, t) {
	if (e.length <= t) return e;
	let marker = (e) => ` … [${e} chars omitted] … `;
	let n = t - marker(e.length).length;
	let r = sliceUtf16Safe(e, Math.ceil(n * .6));
	let i = e.length - (n - r.length);
	let a = e.charCodeAt(i);
	return a >= 56320 && a <= 57343 && (i += 1), `${r}${marker(i - r.length)}${e.slice(i)}`;
}
function capPayload(e, t) {
	return clipMiddleUtf16Safe(e.replace(/\s+/g, ` `).trim(), t);
}
function capText(e, t) {
	let n = e.replace(/\s+/g, ` `).trim();
	return n.length <= t ? n : `${sliceUtf16Safe(n, t).trimEnd()}…`;
}
async function compactMessages(e, t, n, r = !1, i = !0, a) {
	let { conversation: o, previousCheckpoint: s } = extractPreviousCheckpoint(e);
	let c = t.nextStepRoom !== void 0 && !r;
	let l = c && s !== void 0 ? t.estimate(e) - 1 : 1 / 0;
	let u = c ? function(e, t) {
		let n = e.length;
		for (; e[n - 1]?.role === `tool`;) --n;
		return n === e.length ? 0 : (e[n - 1]?.role === `assistant` && --n, t(e.slice(n)));
	}(o, t.estimate) : 0;
	let withResumptionGuard = (e, n, r) => i ? resumeAfter(e, n, r, t.estimate) : e;
	let d = t.placement === `bottom`;
	let withCheckpoint = (e, t) => d ? [...t, ...checkpointHead(e)] : [...checkpointHead(e), ...t];
	let f = Math.min(2e4, Math.floor(t.threshold / 2));
	let p = t.keepRecentTokens === void 0 ? f : Math.min(t.keepRecentTokens, Math.floor(t.threshold / 2), Math.floor(t.target * .8));
	let m = Math.max(f, p);
	let h = Math.floor(t.threshold / 2);
	let g = a ?? t.threshold + 406;
	let _ = r ? {
		...t,
		recentWindowSize: 1
	} : t;
	let v = t.lastStage === void 0 ? `tail` : t.lastStage === `tail` ? `text-tail` : `summary-only`;
	let y = mapToolResults(o, ({ output: e }) => capToolResult(e));
	let b = i ? function(e, t) {
		let n = findLastRealUserIndex(e);
		if (n < 0) return [];
		if (!t) {
			let t = e.findLastIndex((e) => e.role !== `user`);
			let r = [];
			for (let n = t + 1; n < e.length; n += 1) {
				let t = e[n];
				t !== void 0 && t.role === `user` && !isFrameworkMessage(t) && r.push(n);
			}
			return r.length > 0 ? r : [n];
		}
		let r = turnAnchorOf(e[n]);
		let i = e.slice(n + 1).some((e) => e.role === `assistant`);
		let a = [];
		let o = !1;
		for (let t = n; t >= 0; --t) {
			let n = e[t];
			if (n.role === `assistant`) {
				if (i || assistantMessageText(n).length > 0 || r === void 0 && o) break;
				o = !0;
			} else if (n.role === `user` && !isFrameworkMessage(n)) {
				let e = turnAnchorOf(n);
				if (r !== void 0 && e !== void 0 && e !== r) break;
				a.unshift(t);
			}
		}
		return a.length > 0 ? a : [n];
	}(y, r) : [];
	let x = b.at(-1) ?? -1;
	let S = x < 0 ? void 0 : y[x];
	let C = S === void 0 ? void 0 : fitCurrentMessage(S, m, t.estimate);
	let w = C?.replay ?? S;
	let T = [];
	let E = [];
	if (w !== void 0 && (T.push(w), E.push(x), C === void 0)) for (let e = b.length - 2; e >= 0; --e) {
		let n = b[e];
		let r = y[n];
		if (r !== void 0) {
			if (t.estimate([r, ...T]) > m) break;
			T.unshift(r), E.unshift(n);
		}
	}
	let D = S === void 0 ? void 0 : function(e) {
		if (typeof e.content == `string`) return e;
		let t = !1;
		let n = [];
		for (let r of e.content) r.type === `text` ? n.push(r) : t || (t = !0, n.push({
			text: `[eve: a file in this message was omitted during context compaction: it is too large for the context window.]`,
			type: `text`
		}));
		return t ? {
			...e,
			content: n
		} : e;
	}(S);
	let O = D === void 0 ? void 0 : fitCurrentMessage(D, 1, t.estimate)?.replay;
	let k = D !== void 0 && O !== void 0 && t.estimate([O]) < t.estimate([D]) ? O : D;
	let A = k === void 0 ? [] : [k];
	let j = withResumptionGuard(withCheckpoint(``, []), A, 1 / 0);
	let M = t.estimate(j);
	let N = M <= l;
	if (M > t.threshold || !N && t.nextStepRoom === `required`) throw new CompactionOverLimitError(`The agent's system prompt, tools and memory leave only ~${t.threshold} tokens for the conversation, too few to compact it. Shorten the instructions, remove tools or trim memory, or raise \`compaction.threshold\`.`);
	let P = M + u <= t.threshold ? Math.min(u, Math.max(0, t.threshold - t.target)) : 0;
	let F = N ? Math.min(t.threshold - P, l) : t.threshold;
	let fits = (e) => t.estimate(e) <= F;
	let reachesTarget = (e) => t.estimate(e) <= Math.min(t.target, F);
	let I;
	let summarizeMessages = async (e) => {
		let r = await (I ??= fitPreviousCheckpoint({
			budget: g,
			estimate: t.estimate,
			previousCheckpoint: s,
			summarize: n
		}));
		let i = createBoundedCompactionPrompt({
			budget: g,
			estimate: t.estimate,
			messages: e,
			previousCheckpoint: r
		});
		if (i === void 0) throw new CompactionOverLimitError(`The compaction summary prompt exceeds the ~${g}-token summary budget.`);
		return await n({
			messages: [frameworkMessage(`context.compaction`, i.prompt)],
			system: i.system
		});
	};
	if (i && !r && t.lastStage === void 0) {
		let e = await keepCurrentTurn({
			bottom: d,
			budget: p,
			checkpointCap: h,
			config: t,
			conversation: o,
			fits,
			summarizeMessages,
			withCheckpoint
		});
		if (e !== void 0) return {
			messages: e,
			stage: `tail`
		};
	}
	let L = C === void 0 ? y : y.map((e, t) => t === x ? C.cut : e);
	let R;
	let z;
	if (d) {
		let e = function(e, t) {
			if (t.length === 0) return -1;
			let n = e - 1;
			let r = -1;
			for (let e = t.length - 1; e >= 0 && t[e] === n; --e) r = n, --n;
			return r;
		}(y.length, E);
		let n = e >= 0;
		let r = n ? y.slice(0, e) : y;
		let i = n && C !== void 0 ? [C.cut] : [];
		let a = n && T.length > 0 ? selectRecent(r, _, Math.max(0, p - t.estimate(T))) : selectRecent(r, _, p);
		n && r.length + i.length > 0 && (L = [...r, ...i]);
		let o = [...r.slice(0, r.length - a.length), ...i];
		let c = o.length === 0 && s === void 0;
		R = c ? void 0 : o, z = c ? [] : a;
	} else {
		z = selectRecent(y, _, p);
		let e = y.length - z.length;
		let n = T.filter((t, n) => E[n] < e);
		n.length > 0 && (z = selectRecent(y, _, Math.max(0, p - t.estimate(n))));
	}
	let B;
	let stageSummary = async (e) => R !== void 0 && R.length > 0 && e === `tail` ? await summarizeMessages(R) : R !== void 0 && R.length === 0 && e === `tail` && s !== void 0 ? s : await (B ??= summarizeMessages(L));
	if (v === `tail`) {
		let e = await stageSummary(`tail`);
		let n = withResumptionGuard(withCheckpoint(e, z), T, F);
		if (reachesTarget(n)) {
			let r = capSummaryText(e, h, t.estimate);
			return {
				messages: r === e ? n : withResumptionGuard(withCheckpoint(r, z), T, F),
				stage: `tail`
			};
		}
	}
	if (v !== `summary-only`) {
		let e = await stageSummary(`text-tail`);
		let n = z.flatMap((e) => {
			if (e.role === `tool`) return [];
			if (e.role !== `assistant`) return [e];
			let t = assistantMessageText(e);
			return t ? [{
				content: t,
				role: `assistant`
			}] : [];
		});
		let r = withResumptionGuard(withCheckpoint(e, n), T, F);
		if (reachesTarget(r)) {
			let i = capSummaryText(e, h, t.estimate);
			return {
				messages: i === e ? r : withResumptionGuard(withCheckpoint(i, n), T, F),
				stage: `text-tail`
			};
		}
	}
	let V = capSummaryText(await stageSummary(`summary-only`), h, t.estimate);
	let H = withResumptionGuard(withCheckpoint(V, []), T, F);
	if (fits(H)) return {
		messages: H,
		stage: `summary-only`
	};
	let withClippedSummary = (e) => clipSummaryToFit(V, (t) => withResumptionGuard(withCheckpoint(t, []), e, F), fits);
	for (let e = 0; e < T.length; e += 1) {
		let t = withClippedSummary(T.slice(e));
		if (t !== void 0) return {
			messages: t,
			stage: `summary-only`
		};
	}
	if (T.length === 0) {
		let e = withClippedSummary([]);
		if (e !== void 0) return {
			messages: e,
			stage: `summary-only`
		};
	}
	let U = F - t.estimate(withResumptionGuard(withCheckpoint(``, []), [], F));
	let W = D === void 0 ? void 0 : fitCurrentMessage(D, U, t.estimate)?.replay ?? D;
	return {
		messages: withClippedSummary(W === void 0 ? [] : [W]) ?? withClippedSummary(k === void 0 ? [] : [k]) ?? j,
		stage: `summary-only`
	};
}
async function keepCurrentTurn(e) {
	let { bottom: t, checkpointCap: n, config: r, conversation: i, fits: a } = e;
	let o = findLastRealUserIndex(i);
	if (o <= 0) return;
	let s = function(e, t) {
		let n = e[t];
		let r = n === void 0 ? void 0 : turnAnchorOf(n);
		if (r === void 0) return t;
		let i = t;
		for (; i > 0;) {
			let t = e[i - 1];
			if (t === void 0 || !isFrameworkMessage(t) || turnAnchorOf(t) !== r) break;
			--i;
		}
		return i;
	}(i, o);
	let c = i.slice(0, s);
	if (c.every(isFrameworkMessage)) return;
	let l = i.slice(s);
	if ((o === i.length - 1 || r.keepRecentTokens !== void 0) && r.estimate(l) <= e.budget && !hasModifiedToolResult(l) || t && r.estimate(l) <= e.budget && !hasModifiedToolResult(l)) return;
	let build = (t) => resumeAfter(e.withCheckpoint(t, l), [], r.threshold, r.estimate);
	if (!a(build(``))) return;
	let u = mapToolResults(c, ({ output: e }) => capToolResult(e));
	let d = capSummaryText(await e.summarizeMessages(u), n, r.estimate);
	let f = build(d);
	return a(f) ? f : clipSummaryToFit(d, build, a) ?? build(``);
}
function hasModifiedToolResult(e) {
	for (let t of e) if (t.role === `tool` && typeof t.content != `string`) {
		for (let e of t.content) if (e.type === `tool-result` && capToolResult(e.output) !== e.output) return !0;
	}
	return !1;
}
function measureSummaryPrompt(e, t) {
	return e([{
		content: t.system,
		role: `system`
	}, frameworkMessage(`context.compaction`, t.prompt)]);
}
function estimateSummaryPromptTokens(e, t) {
	return measureSummaryPrompt(e, createCompactionPrompt({
		estimate: e,
		messages: [],
		previousCheckpoint: t
	}));
}
function createBoundedCompactionPrompt(e) {
	let { budget: t, estimate: n, messages: r } = e;
	let i = estimateSummaryPromptTokens(n, void 0);
	if (i > t) return;
	let a = e.previousCheckpoint;
	let o = createCompactionPrompt({
		estimate: n,
		messages: r,
		previousCheckpoint: a,
		transcriptBudgetTokens: t
	});
	if (measureSummaryPrompt(n, o) <= t) return o;
	if (a !== void 0 && a.trim().length > 0 && r.length > 0) {
		let e = Math.max(i, Math.min(t, Math.floor(i + (t - i) * .75)));
		if (estimateSummaryPromptTokens(n, a.trim()) > e && (a = clipCheckpointToBudget(a.trim(), n, t), o = createCompactionPrompt({
			estimate: n,
			messages: r,
			previousCheckpoint: a,
			transcriptBudgetTokens: t
		}), measureSummaryPrompt(n, o) <= t)) return o;
	}
	let s = `<previous-checkpoint>
${a?.trim() ?? `(none)`}
</previous-checkpoint>

<conversation>
Conversation transcript:
`;
	let c = o.prompt.lastIndexOf(`
</conversation>

`);
	if (!o.prompt.startsWith(s) || c < s.length) return;
	let l = o.prompt.slice(c);
	let u = o.prompt.slice(s.length, c);
	if (u === `(empty)`) return;
	let d = u.split(/\n\n(?=### (?:system|user|assistant|tool)\n)/u).map((e) => {
		let t = e.indexOf(`
`);
		return t === -1 ? {
			body: e.replace(/\s+/g, ` `).trim(),
			header: ``
		} : {
			body: e.slice(t + 1).replace(/\s+/g, ` `).trim(),
			header: e.slice(0, t)
		};
	});
	let f = d.reduce((e, t) => Math.max(e, t.body.length), 0);
	let render = (e) => {
		let t = d.map(({ body: t, header: n }) => {
			let r = t.length <= e ? t : `${sliceUtf16Safe(t, e).trimEnd()}…`;
			return n.length > 0 ? `${n}
${r}` : r;
		}).join(`

`);
		return {
			prompt: `${s}${t}${l}`,
			system: o.system
		};
	};
	let p = d.length === 1 ? 1 : 16;
	if (measureSummaryPrompt(n, render(p)) > t) return;
	let m = p;
	let h = f;
	for (; m < h;) {
		let e = Math.ceil((m + h) / 2);
		measureSummaryPrompt(n, render(e)) <= t ? m = e : h = e - 1;
	}
	return render(m);
}
function clipCheckpointToBudget(e, t, n) {
	let r = estimateSummaryPromptTokens(t, void 0);
	let i = Math.max(r, Math.min(n, Math.floor(r + (n - r) * .75)));
	return estimateSummaryPromptTokens(t, e) <= i ? e : clipTextToFit(e, (e) => estimateSummaryPromptTokens(t, e) <= i) ?? ``;
}
async function fitPreviousCheckpoint(e) {
	let { budget: t, estimate: n, previousCheckpoint: r, summarize: i } = e;
	if (r === void 0) return;
	let a = r.trim();
	if (a.length === 0 || estimateSummaryPromptTokens(n, a) <= t) return r;
	let o = t - estimateSummaryPromptTokens(n, void 0);
	if (o < 256) return clipCheckpointToBudget(a, n, t);
	let s = Math.max(1e3, Math.floor(o * 2));
	let c = a.length > s * 8 ? clipMiddleUtf16Safe(a, s * 8) : a;
	let l = [];
	for (let e = 0; e < c.length;) {
		let t = sliceUtf16Safe(c.slice(e), s);
		if (t.length === 0) break;
		l.push(t), e += t.length;
	}
	if (l.length <= 1) return clipCheckpointToBudget(a, n, t);
	let u = Math.max(128, Math.floor(o * .4));
	let d;
	for (let e of l) {
		let r = createBoundedCompactionPrompt({
			budget: t,
			estimate: n,
			messages: [{
				content: e,
				role: `user`
			}],
			previousCheckpoint: d
		});
		if (r === void 0) return clipCheckpointToBudget(a, n, t);
		let o = await i({
			messages: [frameworkMessage(`context.compaction`, r.prompt)],
			system: r.system
		});
		if (o.length >= e.length && n([{
			content: o,
			role: `user`
		}]) > u) return clipCheckpointToBudget(a, n, t);
		d = n([{
			content: o,
			role: `user`
		}]) <= u ? o : clipTextToFit(o, (e) => n([{
			content: e,
			role: `user`
		}]) <= u) ?? sliceUtf16Safe(o, u * 2);
	}
	return d;
}
function capSummaryText(e, t, n) {
	return n(checkpointHead(e)) <= t ? e : clipTextToFit(e, (e) => n(checkpointHead(e)) <= t) ?? ``;
}
function clipTextToFit(e, t) {
	let render = (t) => t < 40 ? sliceUtf16Safe(e, t) : clipMiddleUtf16Safe(e, t);
	if (!t(render(0))) return;
	let n = 0;
	let r = e.length;
	for (; n < r;) {
		let e = Math.ceil((n + r) / 2);
		t(render(e)) ? n = e : r = e - 1;
	}
	return render(n);
}
function clipSummaryToFit(e, t, n) {
	let r = clipTextToFit(e, (e) => n(t(e)));
	return r === void 0 ? void 0 : t(r);
}
function capToolResult(e) {
	let t = stubContentOutputFileParts(e);
	let n = serializeToolResultOutput(t);
	return n.length <= 2e3 ? t : {
		type: t.type === `error-text` ? `error-text` : `text`,
		value: `[Truncated by eve: tool result reduced during context compaction. Re-run the tool if you need the full output.]

${clipMiddleUtf16Safe(n, 1887)}`
	};
}
function resumeAfter(e, t, n, r) {
	let i = e.at(-1);
	let a = t.filter((t) => !((t) => e.some((e) => e.role === `user` && e.content === t.content))(t));
	if (i !== void 0 && i.role !== `assistant` && !isSummaryMessage(i)) {
		if (a.length === 0) return e;
		if (i.role === `user`) {
			let i = function(e, t) {
				let n = 0;
				for (; n < t.length && n < e.length;) {
					let r = e[e.length - 1 - n];
					let i = t[t.length - 1 - n];
					if (r?.role !== `user` || i?.role !== `user` || r.content !== i.content) break;
					n += 1;
				}
				return n;
			}(e, t);
			if (i > 0) {
				let a = [...e.slice(0, e.length - i), ...t];
				return r(a) <= n ? a : e;
			}
			return e;
		}
		return i.role === `tool` && r(a) <= n && !awaitsProviderToolResult(e) ? [...e, ...a] : e;
	}
	return [...e, ...a.length > 0 ? a : [frameworkMessage(`execution.continuation`, "Continue.")]];
}
function fitCurrentMessage(e, t, n) {
	let r = messageText(e);
	if (r === void 0 || t <= 0 || n([e]) <= t) return;
	let split = (t, n) => function(e, t, n, r) {
		if (typeof e.content == `string`) return {
			cut: {
				...e,
				content: e.content.slice(t, n)
			},
			replay: {
				...e,
				content: `${e.content.slice(0, t)}${r}${e.content.slice(n)}`
			}
		};
		let i = 0;
		let a = !1;
		let o = [];
		let s = [];
		for (let c of e.content) {
			if (c.type !== `text`) {
				o.push(c), s.push(c);
				continue;
			}
			let e = Math.max(0, Math.min(c.text.length, t - i));
			let l = Math.max(e, Math.min(c.text.length, n - i));
			i += c.text.length, l > e && o.push({
				...c,
				text: c.text.slice(e, l)
			});
			let u = l > e && !a;
			u && (a = !0);
			let d = `${c.text.slice(0, e)}${u ? r : ``}${c.text.slice(l)}`;
			d && s.push({
				...c,
				text: d
			});
		}
		return a || s.push({
			text: r,
			type: `text`
		}), {
			cut: {
				...e,
				content: o
			},
			replay: {
				...e,
				content: s
			}
		};
	}(e, t, n, `

[eve: ${n - t} characters from the middle of this message were cut during context compaction to fit the context window.]

`);
	let i = Math.floor(t * 4);
	for (; i > 0;) {
		i = Math.min(i, r.length);
		let e = Math.floor(i * .2);
		let a = sliceUtf16Safe(r, e).length;
		let o = r.length - (i - e);
		let s = r.charCodeAt(o);
		if (s >= 56320 && s <= 57343 && (o += 1), a < o) {
			let e = split(a, o);
			if (n([e.replay]) <= t) return e;
		}
		i = Math.floor(i * .9) - 1;
	}
	return split(0, r.length);
}
function checkpointHead(e) {
	return [markSummaryMessage(frameworkMessage(`context.compaction`, `Summary of our conversation so far:

${e}`))];
}
function messageText(e) {
	if (typeof e.content == `string`) return e.content;
	let t = e.content.flatMap((e) => e.type === `text` ? [e.text] : []);
	return t.length ? t.join(``) : void 0;
}
const findLastRealUserIndex = (e) => e.findLastIndex((e) => e.role === `user` && !isFrameworkMessage(e));
function findCheckpoint(e) {
	let t = e.findLastIndex(isSummaryMessage);
	if (t !== -1) return t;
	for (let t = e.length - 2; t >= 0; --t) {
		let n = e[t];
		if (n?.role === `user` && n.kind === `context.compaction` && n.content === "Summary of our conversation so far:" && e[t + 1]?.role === `assistant`) return t;
	}
}
function extractPreviousCheckpoint(e) {
	let { summary: t, messages: n } = extractSummary(e);
	if (t !== void 0) {
		let e = assistantMessageText(t);
		return {
			conversation: n,
			previousCheckpoint: e.startsWith("Summary of our conversation so far:") ? e.slice(35).trimStart() : e
		};
	}
	let r = findCheckpoint(e);
	return r === void 0 ? {
		conversation: [...e],
		previousCheckpoint: void 0
	} : {
		conversation: [...e.slice(0, r), ...e.slice(r + 2)],
		previousCheckpoint: assistantMessageText(e[r + 1])
	};
}
const assistantMessageText = (e) => (messageText(e) ?? ``).trim();
function selectRecent(e, t, n) {
	let r = groupMessageExchanges(e);
	let i = Math.max(0, Math.min(t.recentWindowSize, e.length - 1));
	let a = 0;
	let o = 0;
	for (let e = r.length - 1; e >= 0; --e) {
		let t = r[e].messages.length;
		if (a + t > i) break;
		a += t, o += 1;
	}
	return splitMessages({
		countTokens: t.estimate,
		keepCurrentTurn: !1,
		keepRecentExchanges: o,
		maxRecentTokens: n,
		messages: e
	}).recent;
}
const frameworkMessage = (e, t) => ({
	content: t,
	kind: e,
	role: `user`
});
const isFrameworkMessage = (e) => {
	let { kind: t } = e;
	return t !== void 0 && t !== `user`;
};
const log$10 = createLogger(`harness.compaction`);
function assertPositiveInteger(e, t) {
	if (typeof t != `number` || !Number.isInteger(t) || t < 1) throw Error(`"${e}" must be a positive finite integer, not ${String(t)}.`);
}
function textCompactionStrategy(e = {}) {
	e.threshold !== void 0 && assertThreshold(e.threshold), e.thresholdTokens !== void 0 && assertPositiveInteger(`thresholdTokens`, e.thresholdTokens), e.keepRecentTokens !== void 0 && assertPositiveInteger(`keepRecentTokens`, e.keepRecentTokens);
	let t = e.placement ?? `top`;
	if (t !== `top` && t !== `bottom`) throw Error(`"placement" must be "top" or "bottom", not ${JSON.stringify(t)}.`);
	let compactWithin = async (n, r, i, a) => {
		if (belowThreshold(n, r.threshold, 406)) return;
		let o = toAiSdkMessages(await n.getHistory());
		let s = n.tuning?.estimateRatio ?? 1;
		let c = n.tuning?.summaryRatio ?? s;
		let own = (e) => n.estimate(fromAiSdkMessages(e)) / s;
		let l = historyBudget(r, {
			estimateRatio: s,
			fixedTokens: n.fixedTokens / s,
			summaryRatio: c
		});
		let u = n.overflow && !n.requested;
		let d = n.requested || n.overflow;
		let f = function(e) {
			return Math.max(1, e - 406);
		}(l.threshold);
		let p = f > 1 ? Math.max(1, Math.min(l.target, f - 1)) : 1;
		let m = Math.max(1, Math.floor(a / s));
		let { messages: h } = await compactMessages(o, {
			estimate: (e) => own(e),
			...e.keepRecentTokens !== void 0 && { keepRecentTokens: Math.max(1, Math.floor(e.keepRecentTokens / s)) },
			placement: t,
			lastStage: n.tuning?.recompacting === !0 && !n.requested ? function(e) {
				let { conversation: t, previousCheckpoint: n } = extractPreviousCheckpoint(e);
				if (n !== void 0) return t.some((e) => e.role === `tool`) ? `tail` : `text-tail`;
			}(o) : void 0,
			...!d && { nextStepRoom: i },
			recentWindowSize: e.keepRecentTokens === void 0 ? 10 : 1 / 0,
			target: u ? Math.max(1, Math.min(p, Math.floor(n.tokens * .5))) : p,
			threshold: f
		}, async (t) => {
			let { finishReason: r, text: i } = await n.call({
				instructions: e.instructions === void 0 ? t.system : `${t.system}

${e.instructions}`,
				messages: fromAiSdkMessages(t.messages),
				...e.maxOutputTokens !== void 0 && { maxOutputTokens: e.maxOutputTokens },
				...e.model !== void 0 && { model: e.model },
				...e.providerOptions !== void 0 && { providerOptions: e.providerOptions },
				...e.reasoning !== void 0 && { reasoning: e.reasoning }
			});
			if (r === `content-filter`) throw new ContentFilteredModelResponseError();
			if (i.trim().length === 0) throw function(e) {
				let t = `The compaction model returned an empty summary (finish reason: ${e}).`;
				return Error(e === `length` ? `${t} It used its whole output token budget before writing any text, usually on reasoning. Use a compaction model that doesn't reason by default, or turn its reasoning off.` : t);
			}(r);
			if (r !== `stop` && r !== `other`) throw function(e) {
				let t = `The compaction model returned an incomplete summary (finish reason: ${e}).`;
				return Error(e === `length` ? `${t} It reached its output token limit before finishing the summary. Raise \`maxOutputTokens\` or use a compaction model with a larger output limit.` : t);
			}(r);
			return i;
		}, n.overflow, !n.requested, u ? Math.max(1, Math.min(m, Math.floor(own(o) * .75) + 406)) : m);
		return fromAiSdkMessages(h);
	};
	return async (t) => {
		let n = e.threshold ?? t.threshold ?? .9;
		assertThreshold(n);
		let r = t.model.contextWindowTokens;
		let i = budgetAt(r, n, e.thresholdTokens);
		let a = e.model === void 0 ? Math.max(i.threshold, thresholdTokens(r, n)) : i.threshold;
		let o = { sessionId: t.session.id };
		try {
			return await compactWithin(t, i, r !== void 0 && r > i.threshold ? `required` : `optional`, a);
		} catch (e) {
			if (!(e instanceof CompactionOverLimitError) || t.requested) throw e;
			if (r === void 0) {
				log$10.warn(`${e.message} eve doesn't know this model's context window, so it sends the request as it is. Set \`modelContextWindowTokens\` in \`agent.ts\` to compact against it.`, o);
				return;
			}
			if (r > i.threshold) {
				log$10.warn(`${e.message} eve compacts against the model's ~${r}-token context window instead.`, o);
				try {
					return await compactWithin(t, budgetAgainstWindow(r), `optional`, r);
				} catch (e) {
					if (!(e instanceof CompactionOverLimitError)) throw e;
				}
			}
			throw new CompactionOverLimitError(`The agent's system prompt, tools, memory and context leave no room for the conversation in this model's ~${r}-token context window. Shorten the instructions, remove tools or trim memory.`);
		}
	};
}
const log$9 = createLogger(`harness.compaction`);
async function nativeThenText(e, t, n, r, i, a, o) {
	if (a !== void 0) {
		if (belowThreshold(e, thresholdTokens(e.model.contextWindowTokens, t, o))) return;
		if (!await a()) return await r();
	}
	let s;
	try {
		s = await n();
	} catch (t) {
		if (e.abortSignal.aborted) throw t;
		return log$9.warn(`The model's own compaction failed, so eve summarizes the history as text`, {
			error: t instanceof Error ? t.message : String(t),
			sessionId: e.session.id
		}), await i();
	}
	let c = o !== void 0 && !belowThreshold(e, thresholdTokens(e.model.contextWindowTokens, t, o));
	return s === void 0 && (e.overflow || e.requested || c) ? await i() : s;
}
function defaultCompactionStrategy(e = {}) {
	e.threshold !== void 0 && assertThreshold(e.threshold);
	let t = textCompactionStrategy(e);
	let n = e.model !== void 0 || e.instructions !== void 0;
	return async (r, i) => {
		let a = e.threshold ?? r.threshold ?? .9;
		assertThreshold(a);
		let { native: o } = r;
		return n || o === void 0 ? await t(r, i) : await nativeThenText(r, a, () => o.compact({ threshold: a }), () => t(r, i), () => o.preserveNativeRecords((e) => e.requested || e.overflow || e.fixedTokens <= r.fixedTokens ? t(e, i) : t({
			...e,
			tokens: r.tokens
		}, i)), () => o.isEnabled(), e.thresholdTokens);
	};
}
const defaultCompactionHarness = defineHarness({
	call: async (e, t) => (e.purpose === `turn` && !e.hasEmittedOutput && e.request.messages.length > 0 && await e.compact(), await t()),
	compact: defaultCompactionStrategy()
});
const lengthContinuationState = defineState(`eve/length-continuation`, () => void 0);
const defaultContinuationHarness = defineHarness([defineHarness({ next: async (e, t) => {
	let n = await t();
	if (e.reason !== `model`) return n;
	if (!(e.reason === `model` && `settle` in n && e.lastStep?.endedTurn !== !0) || e.lastStep?.finishReason !== `length`) return lengthContinuationState.get() !== void 0 && lengthContinuationState.update(() => void 0), n;
	let r = e.turn?.id;
	let i = e.calls.length;
	let a = lengthContinuationState.get();
	let o = a !== void 0 && a.turnId === r && a.callCount === i ? a.count : 0;
	return o >= 2 ? n : (lengthContinuationState.update(() => ({
		callCount: i,
		count: o + 1,
		turnId: r
	})), { model: { message: `Your previous response reached the single-step output length limit before finishing. Continue directly from where it stopped, keep large writes split into smaller incremental steps or modular files, and take the next tool call or complete your reply. Do not repeat completed work and do not mention this notice.` } });
} })]);
function cacheAwareWaitTtl(e, t, n) {
	if (n?.mode === `off`) return;
	let r = e.promptCache;
	if (r?.anthropic !== void 0) return n?.ttl === void 0 ? r.anthropic.ttl === void 0 ? r.gateway === !0 && t?.gateway?.caching === `auto` ? `5m` : void 0 : r.anthropic.ttl : n.ttl;
}
function promptCacheAnnouncement(e) {
	return {
		initial: ``,
		key: "eve.promptCache",
		kind: `context.state`,
		render: (t) => e === void 0 ? t ? `Prompt cache: active model no longer uses the ${t} wait budget; do not shorten waits or split sleeps.` : void 0 : `Prompt cache: prefix stays warm ~${e} from request start (waits/tools do not refresh it). For large contexts, keep waits, sleeps, or polls <=${e === `1h` ? 3e3 : 240}s to hit cache; never shorten requested delays.`,
		value: e ?? ``
	};
}
function createPromptCacheHarness(e = {}) {
	let t = e.experimentalCacheAwareWaitsOnly === !0;
	let n = e.shapePromptCache ?? !0;
	return defineHarness({ request: async (e, r) => {
		let i = await r();
		return e.purpose !== `turn` || (e.announce((n) => promptCacheAnnouncement(!t || e.model.promptCache?.experimentalCacheAwareWaits === !0 ? cacheAwareWaitTtl(e.model, n.providerOptions, n.promptCache) : void 0)), !n || i.promptCache !== void 0) ? i : {
			...i,
			promptCache: { mode: `auto` }
		};
	} });
}
const defaultPromptCacheHarness = createPromptCacheHarness({
	experimentalCacheAwareWaitsOnly: !0,
	shapePromptCache: !0
});
const defaultSteeringHarness = defineHarness({ steerWork: () => `background` });
const SHORT_TRUNCATION_NOTICE = `[truncated]`;
function validateToolOutputMaxBytes(e) {
	if (e === void 0) return 1e5;
	if (e === 1 / 0) return 1 / 0;
	if (typeof e != `number` || !Number.isInteger(e) || e <= 0) throw RangeError(`Tool output budget maxBytes must be a positive integer or Infinity; received ${String(e)}.`);
	return e;
}
function utf8CodePointBytes(e, t, n) {
	let r = e.charCodeAt(t);
	return r < 128 ? {
		bytes: 1,
		step: 1
	} : r < 2048 ? {
		bytes: 2,
		step: 1
	} : (n ? r >= 56320 && r <= 57343 && t >= 1 && e.charCodeAt(t - 1) >= 55296 && e.charCodeAt(t - 1) <= 56319 : r >= 55296 && r <= 56319 && t + 1 < e.length && e.charCodeAt(t + 1) >= 56320 && e.charCodeAt(t + 1) <= 57343) ? {
		bytes: 4,
		step: 2
	} : {
		bytes: 3,
		step: 1
	};
}
function takeUtf8Slice(e, t, n = !1) {
	if (t <= 0 || e.length === 0) return {
		bytes: 0,
		text: ``
	};
	let r = 0;
	let i = n ? e.length : 0;
	for (; n ? i > 0 : i < e.length;) {
		let { bytes: a, step: o } = utf8CodePointBytes(e, n ? i - 1 : i, n);
		if (r + a > t) break;
		r += a, i += n ? -o : o;
	}
	return {
		bytes: r,
		text: n ? e.slice(i) : e.slice(0, i)
	};
}
function formatTruncationNotice(e, t, n) {
	return `
... [truncated] (${e} of ${t} bytes omitted; budget ${n} bytes) ...
`;
}
function planTruncation(e, t) {
	let n = utf8ByteLength(formatTruncationNotice(e, e, t));
	if (n <= t) {
		let r = t - n;
		let i = Math.ceil(r / 2);
		return {
			buildNotice: (n) => formatTruncationNotice(n, e, t),
			headBudget: i,
			tailBudget: r - i
		};
	}
	let r = utf8ByteLength(SHORT_TRUNCATION_NOTICE);
	if (r <= t) {
		let e = t - r;
		let n = Math.ceil(e / 2);
		return {
			buildNotice: () => SHORT_TRUNCATION_NOTICE,
			headBudget: n,
			tailBudget: e - n
		};
	}
	let i = takeUtf8Slice(SHORT_TRUNCATION_NOTICE, t).text;
	return {
		buildNotice: () => i,
		headBudget: 0,
		tailBudget: 0
	};
}
function truncateTextHeadTail(e, t) {
	if (e.length * 4 <= t) return e;
	let n = utf8ByteLength(e);
	if (n <= t) return e;
	let { buildNotice: r, headBudget: i, tailBudget: a } = planTruncation(n, t);
	let o = takeUtf8Slice(e, i);
	let s = takeUtf8Slice(e, a, !0);
	return `${o.text}${r(n - o.bytes - s.bytes)}${s.text}`;
}
function safeJsonStringify(e) {
	try {
		return JSON.stringify(e) ?? `null`;
	} catch {
		return String(e);
	}
}
function isTextPartLike(e) {
	return typeof e == `object` && !!e && e.type === `text` && typeof e.text == `string`;
}
function boundContentParts(e, t) {
	let n = [];
	let r = 0;
	for (let t = 0; t < e.length; t += 1) {
		let i = e[t];
		if (!isTextPartLike(i)) continue;
		let a = utf8ByteLength(i.text);
		n.push({
			bytes: a,
			index: t,
			text: i.text
		}), r += a;
	}
	if (r <= t || n.length === 0) return e;
	let { buildNotice: i, headBudget: a, tailBudget: o } = planTruncation(r, t);
	let s = 0;
	let c = ``;
	let l = 0;
	for (let e = 0; e < n.length; e += 1) {
		let t = n[e];
		if (l + t.bytes <= a) {
			l += t.bytes;
			continue;
		}
		s = e;
		let r = takeUtf8Slice(t.text, a - l);
		c = r.text, l += r.bytes;
		break;
	}
	let u = n.length - 1;
	let d = ``;
	let f = 0;
	for (let e = n.length - 1; e >= 0; --e) {
		let t = n[e];
		if (f + t.bytes <= o) {
			f += t.bytes;
			continue;
		}
		u = e;
		let r = takeUtf8Slice(t.text, o - f, !0);
		d = r.text, f += r.bytes;
		break;
	}
	let p = i(r - l - f);
	let m = new Map(n.map((e, t) => [e.index, t]));
	let h = [];
	for (let t = 0; t < e.length; t += 1) {
		let n = e[t];
		let r = m.get(t);
		r === void 0 || r < s || r > u ? h.push(n) : r === s && r === u ? h.push({
			...n,
			text: `${c}${p}${d}`
		}) : r === s ? h.push({
			...n,
			text: `${c}${p}`
		}) : r === u && d.length > 0 && h.push({
			...n,
			text: d
		});
	}
	return h;
}
function boundToolModelOutput(e, t = 1e5) {
	let n = validateToolOutputMaxBytes(t);
	if (n === 1 / 0) return e;
	switch (e.type) {
		case `text`:
		case `error-text`: {
			let t = truncateTextHeadTail(e.value, n);
			return t === e.value ? e : {
				type: e.type,
				value: t
			};
		}
		case `json`:
		case `error-json`: {
			let t = safeJsonStringify(e.value);
			return utf8ByteLength(t) <= n ? e : {
				type: e.type === `error-json` ? `error-text` : `text`,
				value: truncateTextHeadTail(t, n)
			};
		}
		case `content`: {
			let t = e.value;
			let r = boundContentParts(t, n);
			return r === t ? e : {
				...e,
				value: r
			};
		}
		case `execution-denied`: return e;
	}
}
const activeToolResultBudget = /* @__PURE__ */ new WeakSet();
function createToolOutputBudgetHarness(e = {}) {
	let t = validateToolOutputMaxBytes(e.maxBytes);
	return defineHarness({ toolResult: async (e, n) => {
		if (activeToolResultBudget.has(e)) return await n();
		activeToolResultBudget.add(e);
		try {
			let r = await n();
			return e.outcome === `denied` || e.toolName === "eve__skill" || t === 1 / 0 ? r : boundToolModelOutput(r, t);
		} finally {
			activeToolResultBudget.delete(e);
		}
	} });
}
const defaultToolOutputBudgetHarness = createToolOutputBudgetHarness();
const MIN_MAX_OUTPUT_TOKENS = 4096;
function resolveMaxOutputTokens(e, t, n, r = 32768) {
	if (n === null) return;
	let i = Math.max(1, Math.min(n === void 0 || Number.isNaN(n) ? r : n, r));
	if (e === void 0 || !(e > 0)) return i;
	let a = Math.max(MIN_MAX_OUTPUT_TOKENS, Math.floor(e / 4));
	let o = e - t;
	if (!(o > 0)) return Math.max(1, Math.min(i, MIN_MAX_OUTPUT_TOKENS, e));
	let s = o - 4096;
	return Math.max(1, Math.min(i, a, s >= MIN_MAX_OUTPUT_TOKENS ? s : Math.min(MIN_MAX_OUTPUT_TOKENS, o), e));
}
function nextMaxOutputTokensOverride(e, t, n, r) {
	if (t === null) return;
	let i = r ?? (isModelCallError(e) && e.reason.kind === `request_rejected` ? e.reason.maxOutputTokensLimit : void 0);
	let a = i === void 0 ? extractMaxOutputTokensRejection(e) : void 0;
	if (i === void 0 && a === void 0) return;
	let o = i ?? a?.maxAllowed;
	return {
		next: o !== void 0 && (n === void 0 || o < n) && o !== t ? o : null,
		...o !== void 0 && { maxAllowed: o }
	};
}
const log$8 = createLogger(`harness.tool-loop`);
async function retryTransientError(e, t, n, r) {
	if (!(isModelCallError(e) ? e.reason.kind === `rate_limit` || e.reason.kind === `transient` : classifyModelCallError(e) === `retry`) || t >= 5 || t >= 2 && summarizeKnownError(e)?.id === `gateway-stream-timeout` || t >= 2 && function(e) {
		for (let t of walkCauseChain(e)) if (t.name === `ModelStreamStalledError`) return !0;
		return !1;
	}(e)) return !1;
	let i = Math.min(3e4, 500 * 2 ** (t - 1) + Math.floor(Math.random() * 250));
	let a = extractRetryAfterMs(e);
	let o = a === void 0 ? i : Math.min(3e4, Math.max(i, a));
	let s = extractModelCallErrorDetails(e).statusCode;
	return log$8.warn(`model call failed transiently — retrying`, {
		attempt: t,
		delayMs: o,
		reason: isModelCallError(e) ? e.reason.kind : `transient`,
		sessionId: n.sessionId,
		...s !== void 0 && { statusCode: s },
		turnId: n.turnId
	}), await sleep(o, r), !0;
}
function stripInlineImages(e) {
	return e.map((e) => {
		if (!Array.isArray(e.content)) return e;
		let t = e.content;
		let n = t.map(stripPart);
		return n.some((e, n) => e !== t[n]) ? {
			...e,
			content: n
		} : e;
	});
}
function isContentPart(e) {
	return isObject$1(e) && typeof e.type == `string`;
}
function stripPart(e) {
	if (isImage(e)) return function(e) {
		let t = typeof e.mediaType == `string` ? e.mediaType : `image`;
		return {
			text: `Omitted image ${function(e) {
				let t = e.source?.kind === `blob` ? e.source.ref : e.source?.url;
				let n = readSandboxRefMeta(t) ?? readSandboxRefMeta(e.data) ?? (isObject$1(e.data) ? readSandboxRefMeta(e.data.url ?? e.data.__eveUrl) : void 0);
				return n === void 0 ? typeof e.filename == `string` && e.filename.length > 0 ? e.filename : `file` : n.path;
			}(e)} (${t}): rejected by the model provider.`,
			type: `text`
		};
	}(e);
	if (e.type === `provider-opaque` && isContentPart(e.payload)) {
		let t = stripPart(e.payload);
		return t === e.payload ? e : isImage(e.payload) ? t : {
			...e,
			payload: t
		};
	}
	if (e.type !== `tool-result`) return e;
	if (e.outputKind === `content` && Array.isArray(e.output)) {
		let t = e.output;
		return t.some(isImagePart) ? {
			...e,
			output: t.map(stripPart)
		} : e;
	}
	if (isObject$1(e.output) && e.output.type === `content` && Array.isArray(e.output.value)) {
		let t = e.output.value;
		return t.some(isImagePart) ? {
			...e,
			output: {
				...e.output,
				value: t.map(stripPart)
			}
		} : e;
	}
	return e;
}
function isImagePart(e) {
	return isImage(e) || e.type === `provider-opaque` && isContentPart(e.payload) && isImage(e.payload);
}
function isImage(e) {
	return e.type === `image` || e.type.startsWith(`image-`) || typeof e.mediaType == `string` && e.mediaType.toLowerCase().startsWith(`image`);
}
const log$7 = createLogger(`harness.tool-loop`);
const NO_REPEAT_NOTICE = `Do not repeat writes or other side effects that already completed. Do not mention this notice.`;
const EMPTY_RESPONSE_NUDGE = `Your previous reply was empty and was not delivered. Continue the current user request. Reuse completed results when they satisfy the request. If existing results are stale or insufficient, use the appropriate read tools to get fresh results. ${NO_REPEAT_NOTICE}`;
const maxOutputTokensState = defineState(`eve/max-output-tokens`, () => void 0);
const disabledProviderToolsState = defineState(`eve/unsupported-provider-tools`, () => void 0);
const reasonOf = (e) => isModelCallError(e) ? e.reason : toModelCallError(e).reason;
const logIds = (e) => ({
	sessionId: e.sessionId,
	turnId: e.turnId
});
const actorLabel = (e) => e.purpose === `compaction` ? `compaction model` : `provider`;
const defaultRecoveryHarness = defineHarness([
	{ async call(e, t) {
		try {
			return await t();
		} catch (n) {
			if (e.purpose !== `turn` || e.hasEmittedOutput || !isContextOverflowError(n) || !await e.compact({ overflow: !0 })) throw n;
			return await t();
		}
	} },
	{ async call(e, t) {
		try {
			return await t();
		} catch (n) {
			let r = reasonOf(n);
			if (r.kind !== `request_rejected` || r.imageRejected !== !0) throw n;
			return log$7.warn(`${actorLabel(e)} rejected image input; retrying without inline images`, logIds(e)), e.purpose === `turn` && e.rewriteHistory(stripInlineImages), await t({ messages: stripInlineImages(e.request.messages) });
		}
	} },
	{ async call(e, t) {
		if (e.purpose !== `turn`) return await t();
		let n = new Set(e.model.id ? disabledProviderToolsState.get()?.[e.model.id] ?? [] : []);
		let r;
		let i = 0;
		let a = 0;
		let o;
		for (;;) try {
			return await t(buildTurnRecoveryOverride(e.request, n, r, o));
		} catch (t) {
			let s = readEmptyResponseInfo(t);
			if (s !== void 0) {
				if (s.finishReason === `length`) {
					if (a >= 1) throw t;
					a += 1;
				} else a = 0;
				if (i >= 3) throw t;
				i += 1, log$7.warn(`empty model response; reissuing the model call`, {
					attempt: i,
					finishReason: s.finishReason,
					...s.truncatedToolNames?.length && { truncatedToolNames: s.truncatedToolNames },
					...logIds(e)
				}), o = createEmptyResponseNudge(s, e.request.messages);
				continue;
			}
			if (o !== void 0) throw t;
			let c = reasonOf(t);
			if (c.kind !== `request_rejected` || !c.unsupportedTools?.length) throw t;
			let l = [...new Set(c.unsupportedTools.filter((e) => !n.has(e)))];
			if (l.length === 0) throw t;
			n = /* @__PURE__ */ new Set([...n, ...l]);
			let u = [...n];
			log$7.warn(`disabling unsupported provider tool(s); retrying step`, {
				disabled: u,
				...logIds(e)
			}), r = `The following ${u.length === 1 ? `tool is` : `tools are`} not available with the current model and has been removed: ${u.join(`, `)}. Proceed using the remaining tools or your training knowledge.`, e.model.id && disabledProviderToolsState.update((t) => ({
				...t,
				[e.model.id]: u
			}));
		}
	} },
	{ async call(e, t) {
		let n = e.request.maxOutputTokens;
		if (n === null) return await t();
		let r = await initialMaxOutputTokens(e, n);
		for (;;) try {
			return await t(r === n ? void 0 : { maxOutputTokens: r });
		} catch (t) {
			let n = reasonOf(t);
			if (n.kind !== `request_rejected`) throw t;
			let i = nextMaxOutputTokensOverride(t, r, typeof r == `number` ? r : void 0, n.maxOutputTokensLimit);
			if (i === void 0) throw t;
			log$7.warn(`${actorLabel(e)} rejected maxOutputTokens; retrying ${e.purpose === `compaction` ? `` : `step `}with adjusted cap`, {
				maxAllowed: i.next,
				...logIds(e)
			}), r = i.next, e.model.id && maxOutputTokensState.update((t) => ({
				...t,
				[e.model.id]: i.next
			}));
		}
	} },
	{ async call(e, t) {
		for (let n = 1;; n += 1) {
			e.abortSignal?.throwIfAborted();
			try {
				return await t();
			} catch (t) {
				if (throwIfSessionStreamDead(t), e.abortSignal?.throwIfAborted(), !await retryTransientError(t, n, logIds(e), e.abortSignal)) throw t;
			}
		}
	} }
]);
async function initialMaxOutputTokens(e, t) {
	if (t !== void 0) return t;
	let n = e.model.id ? maxOutputTokensState.get()?.[e.model.id] : void 0;
	if (n === null) return null;
	let r = e.purpose === `compaction` ? 8192 : 32768;
	let i = e.model.maxOutputTokens !== void 0 && e.model.maxOutputTokens > 0 ? Math.min(r, e.model.maxOutputTokens) : r;
	let a = e.model.contextWindowTokens === void 0 || !(e.model.contextWindowTokens > 0) ? 0 : await e.getEstimatedInputTokens() ?? estimateTokens(e.request.instructions) + estimateTokens(toAiSdkMessages(e.request.messages)) + estimateTokens(e.request.tools);
	return resolveMaxOutputTokens(e.model.contextWindowTokens, a, n, i);
}
function buildTurnRecoveryOverride(e, t, n, r) {
	let i = Object.entries(e.tools);
	let a = t.size > 0 ? i.filter(([e]) => !t.has(e)) : i;
	let o = a.length < i.length ? Object.fromEntries(a) : void 0;
	let s = t.size > 0 ? fromAiSdkMessages(flattenProviderToolHistory(toAiSdkMessages(r?.messages ?? e.messages), t)) : r?.messages;
	let c = [n, r?.instruction].filter((e) => e !== void 0).map((e) => ({ text: e }));
	let l = c.length > 0 ? [...e.instructions, ...c] : void 0;
	let u = definedFields({
		instructions: l,
		messages: s,
		reasoning: r?.reasoning,
		tools: o
	});
	return Object.keys(u).length ? u : void 0;
}
function createEmptyResponseNudge(e, t) {
	let n = e.reasoningTail?.trim();
	let r = (e.truncatedToolNames ?? []).filter((e) => e.trim().length > 0);
	let i = e.finishReason === `length`;
	let a;
	a = i && r.length > 0 ? `Your previous step hit the single-step output length limit while generating a tool call (${r.join(`, `)}), so that call was truncated and not executed. Split the work into smaller modular files or write a compact skeleton first and append incrementally in smaller tool calls. ${NO_REPEAT_NOTICE}` : i && n ? `Your previous step hit the single-step output length limit while reasoning before emitting a tool call or reply. Where your reasoning left off:
${n}
Take your next concrete tool call or give your final answer immediately without repeating your earlier analysis, and split large writes into smaller steps. ${NO_REPEAT_NOTICE}` : i ? `Your previous step hit the single-step output length limit before emitting a tool call or reply. Keep your reasoning concise and split any large writes or outputs into smaller incremental steps. ${NO_REPEAT_NOTICE}` : n ? `Your previous reply had reasoning but no message and no tool call, so nothing was delivered. Where your reasoning left off:
${n}
Act on it now with a tool call or final answer. ${NO_REPEAT_NOTICE}` : EMPTY_RESPONSE_NUDGE;
	let o = i ? `low` : void 0;
	return awaitsProviderToolResult(t) ? {
		instruction: a,
		...o !== void 0 && { reasoning: o }
	} : {
		messages: [...t, {
			content: a,
			kind: `execution.retry`,
			role: `user`
		}],
		...o !== void 0 && { reasoning: o }
	};
}
function readEmptyResponseInfo(e) {
	if (isModelCallError(e) && e.reason.kind === `empty_response`) {
		let t = e.cause instanceof EmptyModelResponseError ? e.cause : void 0;
		return {
			finishReason: e.reason.finishReason ?? t?.finishReason,
			reasoningTail: t?.reasoningTail,
			truncatedToolNames: t?.truncatedToolNames
		};
	}
	if (e instanceof EmptyModelResponseError) return {
		finishReason: e.finishReason,
		reasoningTail: e.reasoningTail,
		truncatedToolNames: e.truncatedToolNames
	};
}
const defaultCoreHarness = defineHarness({ use: [
	defaultRecoveryHarness,
	defaultStructuredOutputHarness,
	defaultContinuationHarness,
	defaultCompactionHarness,
	defaultPromptCacheHarness,
	defaultSteeringHarness,
	defaultToolOutputBudgetHarness
] });
function createCoreAgent(e) {
	let t = e.id ?? e.name ?? `agent`;
	let n = new Set(Object.keys(e.tools ?? {}));
	return assertNoSubagentToolCollision(t, e.subagents, n), assembleApprovalCoreAgent(e, { implicitHarness: defaultCoreHarness });
}
function isObject(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
const utf8Encoder = new TextEncoder();
const traceContextSetter = { set(e, t, n) {
	e[t] = n;
} };
function createMcpTraceFetch$1(e) {
	let t = e.fetcher ?? ((e, t) => globalThis.fetch(e, t));
	let n = e.getActiveContext ?? (() => context.active());
	let r = e.injectContext ?? injectOpenTelemetryTraceContext;
	return async (i, a) => {
		let o = function(e) {
			if (typeof e == `string` && withinTraceRequestLimit(e)) try {
				let t = JSON.parse(e);
				return isObject(t) && typeof t.method == `string` ? t : void 0;
			} catch {}
		}(a?.body);
		if (o === void 0) return await t(i, a);
		let s = n();
		let c = injectMcpTraceContext(o, s, r, e.filterCarrier);
		let l = o.method === `tools/call` || (o.method === `tools/list` || o.method === `events/list`) && k(s)?.type === `mcp`;
		l && k(s)?.mcp?.update(function(e) {
			let t = e.method ?? e.message?.method;
			let n = e.params ?? (isObject(e.message?.params) ? e.message.params : {});
			let r = e.toolName ?? (typeof n.name == `string` ? n.name : void 0);
			let i = e.message?.id;
			let a = n._meta;
			let o = e.protocolVersion ?? (isObject(a) && typeof a[`io.modelcontextprotocol/protocolVersion`] == `string` ? a[`io.modelcontextprotocol/protocolVersion`] : void 0);
			return {
				connectionName: e.connectionName,
				method: t ?? `unknown`,
				toolName: r,
				protocolVersion: o,
				requestId: typeof i == `number` || typeof i == `string` ? String(i) : void 0
			};
		}({
			connectionName: e.connectionName,
			message: o,
			params: isObject(o.params) ? o.params : {},
			protocolVersion: function(e, t) {
				if (e !== void 0) try {
					return new Headers(e).get(t) ?? void 0;
				} catch {}
			}(a?.headers, `mcp-protocol-version`) ?? e.getProtocolVersion()
		}));
		let u$1 = await t(i, c === void 0 ? a : {
			...a,
			body: JSON.stringify(c)
		});
		if (l) {
			let e = u$1.headers.get(`mcp-session-id`);
			e !== null && k(s)?.mcp?.update({ sessionId: u(e, 512) });
		}
		return u$1;
	};
}
function injectMcpTraceContext(e, t, n = injectOpenTelemetryTraceContext, r) {
	if (!withinTraceRequestLimit(JSON.stringify(e)) || e.params !== void 0 && !isObject(e.params)) return;
	let i = {};
	if (n(t, i), !function(e) {
		let t = 0;
		for (let [n, r] of Object.entries(e)) if (n.length + r.length > 8192 || (t += utf8Encoder.encode(n).byteLength + utf8Encoder.encode(r).byteLength + 2) > 8192) return !1;
		return t > 0;
	}(i)) return;
	r?.(i);
	let a = isObject(e.params) ? e.params : {};
	let o = isObject(a._meta) ? a._meta : {};
	return {
		...e,
		params: {
			...a,
			_meta: {
				...o,
				...i
			}
		}
	};
}
const noContent = () => void 0;
const MCP_SERIALIZER = {
	json: p,
	text: noContent,
	inputMessages: noContent,
	instructions: noContent,
	toolDefinitions: noContent,
	outputMessages: noContent,
	toolResults: noContent
};
function createMcpTracing() {
	let e = P({
		tracerName: `eve.mcp`,
		mapping: eveOutputMapping()
	});
	function start(t) {
		let n = e.startSpan({
			type: `mcp`,
			operationId: `${t.connectionName}:${t.method}`,
			name: t.method === `tools/call` ? `tools/call ${t.toolName ?? `unknown`}` : t.method,
			kind: `CLIENT`,
			parent: trace.getSpan(t.executionContext)?.spanContext(),
			attributes: {
				"agent.connection.name": t.connectionName,
				"mcp.method.name": t.method,
				"network.protocol.name": `http`,
				"network.transport": `tcp`,
				"mcp.protocol.version": t.protocolVersion,
				"gen_ai.operation.name": t.method === `tools/call` ? `execute_tool` : void 0,
				"gen_ai.tool.name": t.toolName
			}
		}, { context: t.executionContext });
		let r = le({
			serializer: MCP_SERIALIZER,
			...t.capture,
			write(e) {
				for (let [t, r] of Object.entries(e)) r !== void 0 && n.setAttribute(t, r);
			},
			error: n.fail
		});
		return {
			...r,
			end: n.end,
			run(i) {
				return e.run({
					type: `mcp`,
					reference: n.reference,
					capture: t.capture,
					mcp: r
				}, i, t.executionContext);
			}
		};
	}
	return {
		async list(e) {
			let t = context.active();
			let n = start({
				method: e.method ?? `tools/list`,
				connectionName: e.connectionName,
				protocolVersion: e.protocolVersion,
				executionContext: t,
				capture: k()?.capture ?? {
					emit: !0,
					recordInputs: !1,
					recordOutputs: !1
				}
			});
			try {
				return await n.run(async () => {
					try {
						return await e.execute();
					} catch (e) {
						let t = jsonRpcErrorCode(e);
						throw t !== void 0 && n.update({ statusCode: t }), n.error(e, errorType(e, t)), e;
					}
				});
			} finally {
				n.end();
			}
		},
		async call(e) {
			let t = context.active();
			let n = k();
			if (n?.type === `tool` && n.mcp !== void 0) return n.mcp.update({
				...e,
				method: `tools/call`
			}), await runMcpToolCall(e, void 0);
			let r = start({
				method: `tools/call`,
				connectionName: e.connectionName,
				toolName: u(e.toolName, 128),
				protocolVersion: e.protocolVersion,
				executionContext: t,
				capture: n?.capture ?? {
					emit: !0,
					recordInputs: !1,
					recordOutputs: !1
				}
			});
			try {
				return await r.run(() => runMcpToolCall(e, r));
			} finally {
				r.end();
			}
		}
	};
}
function runMcpToolCall(e, t) {
	return t !== void 0 && t.arguments(e.arguments), e.execute().then((e) => (isObject(e) && e.isError === !0 && k()?.mcp?.error(void 0, `tool_error`), t !== void 0 && t.result(e), e)).catch((e) => {
		let n = jsonRpcErrorCode(e);
		throw n !== void 0 && k()?.mcp?.update({ statusCode: n }), t !== void 0 && k()?.mcp?.error(e, errorType(e, n)), e;
	});
}
function injectOpenTelemetryTraceContext(e, t) {
	propagation.inject(e, t, traceContextSetter);
}
function withinTraceRequestLimit(e) {
	return e.length <= 1048576 && utf8Encoder.encode(e).byteLength <= 1048576;
}
function jsonRpcErrorCode(e) {
	if (!isObject(e)) return;
	let t = e.code;
	return typeof t == `number` || typeof t == `string` ? String(t) : void 0;
}
function errorType(e, t) {
	return t === void 0 ? e instanceof Error ? e.name || `Error` : void 0 : t;
}
function createMcpTraceFetch(e) {
	return createMcpTraceFetch$1({
		...e,
		filterCarrier: stripEveTraceBaggage
	});
}
function withMcpToolsListSpan(e) {
	return createMcpTracing().list(e);
}
function withMcpToolCallSpan(e) {
	return createMcpTracing().call(e);
}
const SubscriptionRuntimeTargetKey = new ContextKey(`eve.subscriptions.runtimeTarget`);
function subscriptionTargetFromAgent(e, t) {
	let n = t ?? e.source;
	let r = n?.agentId;
	return {
		...r !== void 0 && { agentId: r },
		channels: e.channels?.() ?? [],
		...n !== void 0 && { compiledArtifactsSource: n },
		connections: e.connections() ?? [],
		sessionAgent: e
	};
}
function resolveSubscriptionTarget(e) {
	let t = e.get(SubscriptionRuntimeTargetKey);
	if (t !== void 0) return t;
	let n = e.get(SessionAgentKey);
	let r = n?.connections() ?? e.get(ConnectionRegistryKey)?.getConnections() ?? [];
	let i = n?.channels?.() ?? [];
	if (n !== void 0 || r.length > 0 || i.length > 0) return {
		...n !== void 0 && {
			...n.source?.agentId !== void 0 && { agentId: n.source.agentId },
			...n.source !== void 0 && { compiledArtifactsSource: n.source },
			sessionAgent: n
		},
		channels: i,
		connections: r
	};
	throw Error(`Subscriptions require an active agent runtime with registered channels or connections.`);
}
const SUBSCRIBE_PREFIX = `events_subscribe_`;
function eventFilterNames(e) {
	return [`${SUBSCRIBE_PREFIX}${e}`, `${SUBSCRIBE_PREFIX}${createHash(`sha256`).update(e).digest(`hex`).slice(0, 24)}`];
}
function toolFilterMayOfferEvents(e) {
	return e === void 0 || !(`allow` in e) || e.allow.some((e) => e.startsWith(SUBSCRIBE_PREFIX));
}
const SUBSCRIBE_INPUT_SCHEMA$1 = defineJsonSchema({
	type: `object`,
	additionalProperties: !1,
	required: [
		`event`,
		`arguments`,
		`ttlMs`
	],
	properties: {
		event: { type: `string` },
		arguments: { type: `object` },
		ttlMs: {
			type: [`integer`, `null`],
			minimum: 12e4,
			maximum: 31536e6
		}
	}
});
var ConnectionEventActions = class {
	connection;
	events;
	headers;
	transportFetch;
	clientVersion;
	constructor(e, t, n, r, i = `0.0.0`) {
		this.connection = e, this.events = t, this.headers = n, this.transportFetch = r, this.clientVersion = i;
	}
	scope(e) {
		let t = contextStorage.getStore();
		if (t === void 0) throw Error(`Event subscriptions require an active eve session.`);
		if (t.get(SessionAgentKey)?.nodeId !== void 0) throw Error(`Experimental event subscriptions currently require a root-agent connection.`);
		let { authorization: n, backend: r, connector: i } = this.events;
		let a = resolveConnectionPrincipal(this.connection.connectionName, n, t);
		e?.hold !== !1 && holdCallerIdentity(this.connection.connectionName, t);
		let o = t.require(SessionIdKey);
		let s = principalKey(a);
		let c = principalOf$1(t.get(AuthKey));
		return {
			ctx: t,
			principal: a,
			sessionId: o,
			owner: s,
			executionPrincipal: c,
			caller: {
				connectionName: this.connection.connectionName,
				instanceId: this.connection.instanceId,
				connector: i,
				principalKey: s,
				executionPrincipal: c
			},
			backend: r,
			connector: i
		};
	}
	async withClient(e, t) {
		this.scope(t);
		let n;
		let r = this.clientVersion;
		let i = {
			clientName: `eve`,
			transport: {
				type: `http`,
				fetch: createMcpTraceFetch({
					connectionName: this.connection.connectionName,
					fetcher: this.transportFetch,
					getProtocolVersion: () => n?.initializeResult?.protocolVersion
				}),
				url: this.connection.url,
				headers: await this.headers()
			},
			protocolVersionDiscovery: this.connection.protocolVersionDiscovery,
			version: r
		};
		let { createMCPClient: a } = await import("./_72.mjs");
		n = await a(i);
		try {
			return await e(n.experimental_events);
		} finally {
			await n.close();
		}
	}
	async catalog(e) {
		let t = [];
		let n = /* @__PURE__ */ new Set();
		let r;
		let i = 0;
		for (let a = 0; a < 20; a++) {
			let a = await withConnectionEventSpan({
				ctx: this.scope({ hold: !1 }).ctx,
				connectionName: this.connection.connectionName,
				operation: `catalog`
			}, () => createMcpTracing().list({
				connectionName: this.connection.connectionName,
				method: `events/list`,
				execute: () => e.list({
					params: { cursor: r },
					options: { timeout: this.connection.listingTimeoutMs ?? 15e3 }
				})
			}));
			if ((i += a.events.length) > 1e3) throw Error(`MCP event catalog exceeds the 1000-event limit.`);
			if (t.push(...a.events.filter((e) => e.delivery.includes(`webhook`) && passesToolFilter(eventFilterNames(e.name), this.connection.tools))), (r = a.nextCursor ?? void 0) === void 0) return t;
			if (n.has(r)) throw Error(`MCP event catalog returned a repeated cursor.`);
			n.add(r);
		}
		throw Error(`MCP event catalog exceeds the 20-page limit.`);
	}
	async getEvents() {
		return this.withClient(async (e) => (await this.catalog(e)).map((e) => ({
			name: e.name,
			description: e.description ?? ``,
			inputSchema: defineJsonSchema(objectSchema(e.inputSchema))
		})), { hold: !1 });
	}
	async execute(e, t, n) {
		let r = parseJsonObject(t);
		let { ctx: i, sessionId: a, owner: o, executionPrincipal: s, caller: c } = this.scope();
		let l = installedDurableHost()?.subscriptions ?? globalThis[Symbol.for(`eve.in-process-subscriptions`)];
		if (l === void 0) throw Error(`Subscriptions are not supported on this host. Run from a deployed agent.`);
		if (e === `events_unsubscribe`) {
			if (typeof r.id != `string`) throw Error(`id must be a subscription id.`);
			let e = r.id;
			let t = await l.find(e);
			if (t === void 0 || !function(e, t, n) {
				let { source: r } = e;
				return r.kind === `connection` && r.name === t.connectionName && r.instanceId === t.instanceId && r.connector === t.connector && r.principalKey === t.principalKey && heldByCaller(e, {
					executionPrincipal: t.executionPrincipal,
					sessionId: n
				});
			}(t.binding, c, a) || !await l.retire(e)) throw Error(`Unknown subscription for this caller and account.`);
			return {
				id: e,
				status: `stopping`
			};
		}
		if (e !== `events_subscribe`) throw Error(`Unknown event action "${e}".`);
		return this.withClient(async (e) => {
			let t = await SUBSCRIBE_INPUT_SCHEMA$1[`~standard`].validate(r);
			if (t.issues !== void 0) throw Error(`Invalid subscription input: ${t.issues.map(({ message: e }) => e).join(`; `)}`);
			let { event: u, arguments: d, ttlMs: f } = t.value;
			let p = await this.catalog(e);
			let m = p.find((e) => e.name === u);
			if (m === void 0) throw Error(function(e, t, n) {
				let r = closestNames(t, n);
				return `Connection "${e}" emits no event named "${t}".${r.length > 0 ? ` Closest events: ${r.join(`, `)}.` : ``} Find its events with eve__search({ query: "subscriptions__${e}__" }).`;
			}(this.connection.connectionName, u, p.map((e) => ({
				name: e.name,
				description: e.description ?? ``
			}))));
			let h = await toInputSchema(objectSchema(m.inputSchema))[`~standard`].validate(parseJsonObject(d));
			if (h.issues !== void 0) throw Error(`Event arguments do not match the authorized catalog schema.`);
			let g = parseJsonObject(h.value);
			let _ = connectionSubscriptionId({
				sessionId: a,
				instanceId: this.connection.instanceId,
				connectionName: this.connection.connectionName,
				owner: o,
				executionPrincipal: s,
				event: m.name,
				arguments: g
			});
			let v = {
				id: _,
				source: {
					kind: `connection`,
					name: c.connectionName,
					instanceId: c.instanceId,
					connector: c.connector,
					principalKey: c.principalKey,
					request: {
						name: m.name,
						arguments: structuredClone(g),
						ttlMs: f,
						context: { eve: {
							version: 1,
							sessionId: a,
							bindingId: _
						} }
					}
				},
				sessionId: a,
				executionPrincipal: s,
				auth: structuredClone(i.get(AuthKey) ?? null),
				traceSeed: i.get(SessionTraceSeedKey)
			};
			let y = await l.start(v, resolveSubscriptionTarget(i), n.abortSignal);
			return y?.upstream === void 0 ? function(e) {
				let { name: t, arguments: n } = e.source.request;
				return {
					id: e.id,
					name: t,
					arguments: n,
					status: `pending`
				};
			}(v) : function(e, t) {
				return {
					...t,
					id: e,
					subscriptionId: t.id
				};
			}(_, y.upstream);
		});
	}
};
function objectSchema(e) {
	return e === void 0 ? { type: `object` } : typeof e == `boolean` ? { allOf: [e] } : parseJsonObject(e);
}
function ttlSchema() {
	return {
		type: [`integer`, `null`],
		minimum: 12e4,
		maximum: 31536e6,
		description: `How long to keep the subscription active, in milliseconds (120000 for 2 minutes up to 31536000000 for 365 days), or null until stopped.`
	};
}
function stopSubscriptionEntry(e) {
	return {
		name: "eve__subscription_stop",
		description: `Stop an active subscription by ID so future events are not delivered.`,
		approval: e.approval((e) => connectionOfSubscription(isObject$1(e) ? e.id : void 0), ({ input: e }) => `Stop subscription ${JSON.stringify(e.id)}?`, (e) => String(isObject$1(e) ? e.id : ``)),
		agentApprovalIncluded: !0,
		frameworkTool: !0,
		inputSchema: defineJsonSchema({
			type: `object`,
			properties: { id: { type: `string` } },
			required: [`id`],
			additionalProperties: !1
		}),
		label: { start: () => `Stop subscription` },
		rootOnly: !0,
		execute: (t, n) => stopSubscription(t.id, n, e)
	};
}
async function connectionOfSubscription(e) {
	if (typeof e != `string`) return;
	let t = await (installedDurableHost()?.subscriptions ?? globalThis[Symbol.for(`eve.in-process-subscriptions`)])?.find(e);
	return t?.binding.source.kind === `connection` ? t.binding.source.name : void 0;
}
function offeredSubscriptions(e) {
	let t = /* @__PURE__ */ new Set();
	let n = [];
	for (let r of e) {
		if (r.definition?.onEvent === void 0 || t.has(r.name)) continue;
		let e = r.definition?.catalog;
		if (e === void 0) throw Error(`Channel "${r.name}" defines onEvent without catalog.`);
		t.add(r.name), n.push({
			channelName: r.name,
			catalog: e,
			onSubscribe: r.definition?.onSubscribe
		});
	}
	return n;
}
function owners() {
	let e = globalThis[Symbol.for(`eve.in-process-subscriptions`)] ?? installedDurableHost()?.subscriptions;
	if (e === void 0) throw Error(`Subscriptions are not supported on this host. Run from a deployed agent.`);
	return e;
}
function scope(e) {
	if (e === void 0) throw Error(`Subscriptions require an active eve session.`);
	if (e.get(SessionAgentKey)?.nodeId !== void 0) throw Error(`Subscriptions currently require a root-agent session.`);
	if (steeredModelCall(e)) throw Error(turnSteeredMessage(`channel subscriptions`));
	let t = e.get(AuthKey) ?? null;
	return {
		ctx: e,
		auth: t,
		sessionId: e.require(SessionIdKey),
		executionPrincipal: principalOf$1(t)
	};
}
async function subscribeToChannel(e, t, n, r) {
	let { auth: i, sessionId: a, executionPrincipal: o, ctx: s } = scope(r);
	let c = owners();
	let { source: l, event: u, input: d } = t;
	let f = e.find((e) => e.channelName === l);
	if (f === void 0) throw Error(`Channel "${l}" offers no subscriptions.`);
	let { catalog: p, onSubscribe: m } = f;
	let h = await readEventCatalog(p);
	let g = h.find((e) => e.name === u);
	if (g === void 0) throw Error(`Channel "${l}" emits no event named "${u}".${closestEventsHint(u, h)} Find its events with eve__search({ query: "subscriptions__${l}__" }).`);
	let checked = (e) => checkEventInput(g, e);
	let _ = await checked(d);
	if (m !== void 0) {
		let e = await m({
			auth: i,
			sessionId: a,
			subscription: {
				channelName: l,
				event: u,
				input: structuredClone(_)
			}
		});
		e !== void 0 && (_ = await checked(e.input));
	}
	let v = resolveSubscriptionTarget(s);
	let { agentId: y } = v;
	let b = channelEventKey(u, _, y);
	let x = g[SCOPE_RESOLUTION]?.group(_, `subscribe`);
	let S = {
		id: channelSubscriptionId({
			channelName: l,
			key: b,
			sessionId: a,
			executionPrincipal: o
		}),
		source: {
			kind: `channel`,
			name: l,
			event: u,
			key: b,
			...x && { resolutionKey: resolutionKey(u, x, y) },
			input: structuredClone(_),
			ttlMs: t.ttlMs
		},
		sessionId: a,
		executionPrincipal: o,
		auth: structuredClone(i),
		traceSeed: s.get(SessionTraceSeedKey)
	};
	let C = await c.start(S, v, n);
	return C === void 0 ? function(e) {
		let { name: t, event: n, input: r } = channelOf(e);
		return {
			id: e.id,
			source: t,
			event: n,
			input: r,
			status: `pending`
		};
	}(S) : function(e, t) {
		let { name: n, event: r, input: i } = channelOf(e);
		return {
			id: e.id,
			source: n,
			event: r,
			input: i,
			status: `active`,
			expiresAt: t.expiresAt
		};
	}(S, C);
}
async function stopSubscription(e, t, n) {
	let r = await owners().find(e);
	if (r === void 0) throw unknownSubscription();
	let { binding: i } = r;
	if (i.source.kind === `connection`) return n.run(i.source.name, "events_unsubscribe", { id: i.id }, t);
	if (function(e, t) {
		if (!heldByCaller(e, scope(t))) throw unknownSubscription();
	}(i, t.ctx), !await owners().retire(e)) throw unknownSubscription();
	return {
		id: e,
		status: `stopping`
	};
}
function unknownSubscription() {
	return Error(`Unknown subscription for this caller.`);
}
function channelOf(e) {
	if (e.source.kind !== `channel`) throw unknownSubscription();
	return e.source;
}
function subscriptionSources(e) {
	return e.subagent ? {
		channels: [],
		connections: []
	} : {
		channels: offeredSubscriptions(e.channels),
		connections: e.connections.filter((e) => e.experimental_events !== void 0 && toolFilterMayOfferEvents(e.tools))
	};
}
const SUBSCRIBE_INPUT_SCHEMA = defineJsonSchema({
	type: `object`,
	additionalProperties: !1,
	required: [
		`source`,
		`event`,
		`input`,
		`ttlMs`
	],
	properties: {
		source: {
			type: `string`,
			description: `The channel or connection that emits the event, as eve__search returns it.`
		},
		event: {
			type: `string`,
			description: `The event's exact name, as eve__search returns it.`
		},
		input: {
			type: `object`,
			description: `The event's input, matching the signature eve__search returns.`
		},
		ttlMs: ttlSchema()
	}
});
function subscribeToolSpec(e) {
	let t = connectionGate(e);
	let connectionNamed = (t) => typeof t == `string` && subscriptionSources(e()).connections.some((e) => e.connectionName === t) ? t : void 0;
	return {
		approval: t.approval((e) => isObject$1(e) ? connectionNamed(e.source) : void 0, (e) => {
			let n = connectionNamed(e.input.source);
			return (n && t.authoredPrompt(n)?.(e)) ?? defaultSubscribePrompt(e.input);
		}, (e) => String(isObject$1(e) ? e.event : ``)),
		description: subscribeDescription(),
		execute: (n, r) => {
			let { channels: i, connections: a } = subscriptionSources(e());
			if (i.some(({ channelName: e }) => e === n.source)) return subscribeToChannel(i, n, r.abortSignal, r.ctx);
			if (a.some(({ connectionName: e }) => e === n.source)) return t.run(n.source, "events_subscribe", {
				event: n.event,
				arguments: n.input,
				ttlMs: n.ttlMs
			}, r);
			throw Error(`Unknown subscription source "${n.source}". Find sources and their events with eve__search.`);
		},
		gate: t
	};
}
function defaultSubscribePrompt(e) {
	let t = typeof e.ttlMs == `number` ? `for ${formatDuration(e.ttlMs)}` : `until stopped`;
	return `Subscribe to ${JSON.stringify(e.event)} events from ${JSON.stringify(e.source)} ${t}, with input ${JSON.stringify(e.input)}?`;
}
function connectionGate(e) {
	let t = typeof e == `function` ? e : () => e;
	let approvalOf = (e) => {
		let { agentApproval: n, connections: r, registry: i } = t();
		let a = r.find(({ connectionName: t }) => t === e);
		return a === void 0 || i === void 0 ? void 0 : connectionEventActionApproval(a, n);
	};
	return {
		authoredPrompt: (e) => {
			let t = approvalOf(e);
			return typeof t == `object` ? t.prompt : void 0;
		},
		approval: (e, n, r) => ({
			prompt: n,
			request: async (n) => {
				let i = await e(n.toolInput);
				let a = approvalOf(i);
				let { agentApproval: o } = t();
				return a === void 0 ? o === void 0 ? void 0 : resolveApprovalPolicy(o)(n) : resolveApprovalPolicy(a)(scopeApprovalEvaluation(n, JSON.stringify([i, r(n.toolInput)])));
			},
			response: async (n) => {
				let r = approvalOf(await e(n.request.toolInput));
				let i = typeof r == `object` && r.response !== void 0 ? r.response : void 0;
				let { agentApproval: a } = t();
				let o = typeof a == `object` && a.response !== void 0 ? a.response : void 0;
				if (o !== void 0) {
					let e = await o(n);
					if (e.status === `rejected`) return e;
				}
				return i === void 0 ? o === void 0 ? requesterOnlyResponse(n) : { status: `allowed` } : await i(n);
			}
		}),
		run: (e, n, r, i) => {
			let { agentApproval: a, connections: o, registry: s } = t();
			let c = o.find((t) => t.connectionName === e);
			if (c === void 0 || s === void 0) throw Error(`Unknown subscription for this caller.`);
			return runConnectionEventAction(s, c, n, r, i, a);
		}
	};
}
function subscribeDescription() {
	return [
		"Subscribe to future events from a channel or an MCP connection for `ttlMs` milliseconds, or pass `null` to keep the subscription until stopped.",
		`Find the source, the event name and the event's \`input\` with eve__search first, for example { query: "subscriptions__<source>__" } or words such as "check suite"; an event the source does not emit is rejected with the closest names.`,
		`Channel events arrive in this conversation as queued messages after the current turn.`,
		`Subscribing again from this session with the same source, event, and input returns the existing subscription.`
	].join(` `);
}
function readSubscriptionAccessFromContext(e, t = activeAlsContext(), n) {
	let r = t?.get(ConnectionRegistryKey);
	let i = r?.getConnections() ?? [];
	let a = n?.allowedConnections === void 0 ? i : i.filter((e) => n.allowedConnections.has(e.connectionName));
	let o = n?.subagent ?? (t !== void 0 && (appliedSession(t)?.rootSessionId !== void 0 || t.get(ParentSessionKey) !== void 0));
	return {
		...e?.agentApproval !== void 0 && { agentApproval: e.agentApproval },
		channels: e?.channels ?? [],
		connections: a,
		...r !== void 0 && { registry: r },
		subagent: o
	};
}
const defaultSubscriptionAccess = (e) => readSubscriptionAccessFromContext(void 0, activeAlsContext(), e);
function allowedConnectionsOf(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let t of e ?? []) t.kind === `connection` && n.add(t.name);
	for (let e of Object.values(t ?? {})) e.source?.startsWith(`connection:`) === !0 && n.add(e.source.slice(11));
	return n;
}
const STOP_INPUT_SCHEMA = defineJsonSchema({
	type: `object`,
	properties: { id: { type: `string` } },
	required: [`id`],
	additionalProperties: !1
});
function toExecuteOptions(e) {
	let t = activeAlsContext();
	return {
		abortSignal: e.abortSignal,
		...e.approval !== void 0 && { approval: { responder: e.approval.responder } },
		...t !== void 0 && { ctx: t },
		messages: [...e.messages],
		toolCallId: e.callId
	};
}
function hasAnySource(e) {
	let { channels: t, connections: n } = subscriptionSources(e);
	return t.length > 0 || n.length > 0;
}
function createSubscriptionsHarness(e = {}) {
	let t = e.access ?? defaultSubscriptionAccess;
	let n = createStickyState(e.stickyStateKey ?? `eve/subscriptions-offered`, () => !1);
	let scopedAccess = (e) => e !== void 0 && e !== EMPTY_TOOL_DIRECTORY ? t({ allowedConnections: allowedConnectionsOf(e.namespaces) }) : t();
	let r = subscribeToolSpec(() => scopedAccess());
	let i = stopSubscriptionEntry(r.gate);
	let scopedSpec = (e) => e === void 0 || e === EMPTY_TOOL_DIRECTORY ? r : subscribeToolSpec(() => scopedAccess(e));
	let scopedApproval = (e) => ({
		prompt: (t) => {
			let n = e(approvalToolDirectoryOf(t));
			return typeof n == `object` && n.prompt !== void 0 ? n.prompt(t) : ``;
		},
		request: (t) => {
			let n = e(approvalToolDirectoryOf(t));
			return typeof n == `function` ? n(t) : n.request(t);
		},
		response: (t) => {
			let n = e(approvalToolDirectoryOf(t));
			return typeof n == `object` && n.response !== void 0 ? n.response(t) : { status: `allowed` };
		}
	});
	let a = {
		...e.access === void 0 && { agentApprovalIncluded: !0 },
		[FRAMEWORK_TOOL]: !0,
		rootOnly: !0,
		[TOOL_BRAND]: !0
	};
	return defineHarness({
		call: (e, t) => commitAfterTurnCall(e, t, () => {
			Object.hasOwn(e.request.tools, "eve__subscribe") && !n.read() && n.update(() => !0);
		}),
		tools: {
			["eve__subscribe"]: Object.assign(defineTool({
				approval: scopedApproval((e) => scopedSpec(e).approval),
				availableInSubagents: !1,
				description: r.description,
				execute: (e, t) => scopedSpec(t.toolDirectory).execute(e, toExecuteOptions(t)),
				inputSchema: SUBSCRIBE_INPUT_SCHEMA,
				label: { start: () => `Subscribe` }
			}), a),
			["eve__subscription_stop"]: Object.assign(defineTool({
				approval: scopedApproval((e) => e === void 0 || e === EMPTY_TOOL_DIRECTORY ? i.approval : stopSubscriptionEntry(scopedSpec(e).gate).approval),
				availableInSubagents: !1,
				description: i.description,
				execute: (e, t) => {
					let n = t.toolDirectory;
					return (n === void 0 || n === EMPTY_TOOL_DIRECTORY ? i : stopSubscriptionEntry(scopedSpec(n).gate)).execute(e, toExecuteOptions(t));
				},
				inputSchema: STOP_INPUT_SCHEMA,
				label: { start: () => `Stop subscription` }
			}), a)
		},
		async request(e, n) {
			if (e.purpose === `turn`) {
				let n = await e.getToolDirectory();
				if (n.has("eve__subscribe")) {
					let r = t({ allowedConnections: allowedConnectionsOf(n.namespaces) });
					hasAnySource(r) ? e.announce(function(e) {
						let { channels: t, connections: n } = subscriptionSources(e);
						let r = [...t.map((e) => e.channelName), ...n.map((e) => e.connectionName)].sort(compareCodeUnits);
						let i = r.slice(0, 20);
						let a = r.length > 20;
						let o = JSON.stringify({
							items: i,
							more: a
						});
						let s = JSON.stringify({
							items: [],
							more: !1
						});
						return (e) => Object.hasOwn(e.tools, "eve__subscribe") ? {
							initial: s,
							key: `subscriptions`,
							render: () => i.length === 0 ? void 0 : `Subscribable sources: ${[...i, ...a ? [`and more`] : []].join(`, `)}. Find their events with eve__search ("subscriptions__<source>__") before calling eve__subscribe.`,
							value: o
						} : void 0;
					}(r)) : e.announce({
						initial: ``,
						key: `subscriptions`,
						kind: `context.state`,
						render: () => `Available subscription sources: none.`,
						value: ``
					});
				}
			}
			return await n();
		},
		async selectTools(e, r) {
			let [i, a] = await Promise.all([r(), e.getNamespaces()]);
			let o = { ...i };
			return !hasAnySource(t({
				allowedConnections: allowedConnectionsOf(a, o),
				subagent: e.isSubagent
			})) && !n.read() && (delete o["eve__subscribe"], delete o["eve__subscription_stop"]), o;
		}
	});
}
function createSubscriptionsSearchSource(e = {}) {
	let t = e.access ?? defaultSubscriptionAccess;
	let accessFor = (e) => e?.directory !== void 0 || e?.tools !== void 0 ? t({ allowedConnections: allowedConnectionsOf(e.directory?.namespaces, e.tools) }) : t();
	let candidates = async ({ completeSignIn: e, ctx: t, directory: n, inScope: r, namespace: i }) => {
		let a = accessFor({ directory: n });
		let o = subscriptionSources(a);
		let matchesNs = (e) => i === void 0 || mayOwnNamespace(subscriptionName(e), i);
		let [s, c] = await Promise.all([Promise.all(o.channels.filter((e) => matchesNs(e.channelName)).map(searchChannelEvents)), a.registry === void 0 ? [] : Promise.all(o.connections.filter((e) => matchesNs(e.connectionName)).map((n) => searchConnectionEvents(a.registry, n, t, e)))]);
		let l = [];
		let u = [];
		for (let e of s) `unavailable` in e ? u.push(e.unavailable) : l.push(...e.candidates.filter((e) => r(e.fullName)));
		for (let e of c) if (`unavailable` in e) u.push(e.unavailable);
		else for (let t of e.candidates) e.signIn === t ? l.push({
			...t,
			bypassScope: !0
		}) : r(t.fullName) && l.push(t);
		let d = [...o.channels.map((e) => ({
			description: ``,
			name: subscriptionName(e.channelName)
		})), ...o.connections.map((e) => ({
			description: e.description,
			name: subscriptionName(e.connectionName)
		}))];
		let f = i !== void 0 && d.some(({ name: e }) => e === i) ? {
			match: i,
			message: `Subscription source "${i.slice(15)}" has no events.`
		} : void 0;
		return {
			candidates: l,
			closestEntries: d,
			closestLabel: `subscription sources`,
			...f !== void 0 && { emptyNamespace: f },
			...u.length > 0 && { unavailable: u }
		};
	};
	return {
		candidates,
		hasEntries: (e) => hasAnySource(accessFor(e)),
		kind: `subscription`,
		ownerTool: "eve__subscribe",
		search: async (e, { directory: t, limit: n }) => {
			let r = activeAlsContext();
			let i = await candidates({
				...r !== void 0 && { ctx: r },
				directory: t,
				inScope: () => !0,
				namespace: void 0,
				query: e
			});
			return candidatesToDirectoryResults(`subscription`, e, i.candidates, n);
		}
	};
}
const MOCK_MODEL = Symbol.for(`eve:mock-model`);
function isMockModel(e) {
	return typeof e == `object` && !!e && Reflect.get(e, MOCK_MODEL) === !0;
}
registerSemanticErrorRules(GATEWAY_RULES);
function createLocalGateway() {
	if (!isEveDevEnvironment() || Reflect.get(globalThis, `AI_SDK_DEFAULT_PROVIDER`) != null) return;
	let e = process.env["EVE_MODEL_CONNECTION"];
	if (!developmentModelBrokerAvailable() && e !== `vercel` && e !== `vercel-cli` && e !== `ai-gateway-key` && e !== `ai-gateway-project`) return;
	let resolve = async (e, t) => await readDevelopmentModelCredential(`gateway`, e, t) ?? await resolveGatewayModelCredential(e);
	return createGateway({
		apiKey: `eve-local-credential`,
		fetch: async (e, t) => {
			let n = new Headers(t?.headers);
			let authenticate = (e) => {
				n.set(`authorization`, `Bearer ${e.token}`), n.delete("x-vercel-ai-gateway-team"), e.teamId && n.set("x-vercel-ai-gateway-team", e.teamId);
			};
			let r = await resolve(void 0, t?.signal);
			authenticate(r);
			let i = await fetch(e, {
				...t,
				headers: n
			});
			return i.status !== 401 || r.kind !== `oauth` || t?.body !== void 0 && t.body !== null && typeof t.body != `string` ? i : (await i.body?.cancel(), authenticate(await resolve(r.token, t?.signal)), fetch(e, {
				...t,
				headers: n
			}));
		}
	});
}
function localGatewayModel(e) {
	return createLocalGateway()?.languageModel(e);
}
function localGatewayDecisionModel(e) {
	return createLocalGateway()?.decisionModel(e);
}
function normalizeAgentDefinition(e, t) {
	if (isDynamicSentinel(e)) throw Error(`${t} agent.ts exports defineAgent(). To choose the model per session, make the model field dynamic: model: defineDynamic(async (ctx) => model) from "eve/models", or model: auto({ ... }).`);
	let n = expectObjectRecord(e, t);
	let r = [
		`instructions`,
		`tools`,
		`subagents`,
		`sandbox`,
		`memory`,
		`skills`,
		`hooks`,
		`connections`
	].filter((e) => n[e] !== void 0);
	if (r.length > 0) throw Error(`${t} Filesystem agent.ts cannot declare inline ${r.map((e) => `"${e}"`).join(`, `)}; author them on disk under agent/ instead.`);
	if (expectOnlyKnownKeys(n, [
		`approval`,
		`build`,
		`compaction`,
		`defaultTools`,
		`description`,
		`experimental`,
		`limits`,
		`model`,
		`modelContextWindowTokens`,
		`modelOptions`,
		`reasoning`,
		`tool`
	], t), n.model === void 0) throw Error(`${t} The "model" field is required.`);
	let i = { model: function(e, t) {
		return isDynamicSentinel(e) && assertDynamicSentinelKeys(e, `${t} The dynamic "model":`), e;
	}(n.model, t) };
	if (isDynamicSentinel(i.model) && (n.modelContextWindowTokens !== void 0 || n.modelOptions !== void 0)) throw Error(`${t} A dynamic model returns its "modelContextWindowTokens" and "modelOptions" with the model they describe: return { model, modelContextWindowTokens, modelOptions } from its function.`);
	return n.description !== void 0 && (i.description = expectString(n.description, t)), n.defaultTools !== void 0 && (i.defaultTools = expectBoolean(n.defaultTools, t)), n.build !== void 0 && (i.build = function(e, t) {
		let n = expectObjectRecord(e, t);
		expectOnlyKnownKeys(n, [`externalDependencies`], t);
		let r = {};
		if (n.externalDependencies !== void 0) {
			if (!Array.isArray(n.externalDependencies)) throw Error(t);
			r.externalDependencies = Object.freeze(n.externalDependencies.map((e) => expectString(e, t)));
		}
		return r;
	}(n.build, t)), n.compaction !== void 0 && (i.compaction = function(e, t) {
		let n = expectObjectRecord(e, t);
		if (`thresholdPercent` in n) throw Error(`${t} Rename "compaction.thresholdPercent" to "compaction.threshold" (a fraction from 0 to 1).`);
		expectOnlyKnownKeys(n, [
			`model`,
			`modelContextWindowTokens`,
			`threshold`
		], t);
		let r = {};
		if (n.model !== void 0) {
			if (isDynamicSentinel(n.model)) throw Error(`${t} "compaction.model" does not support defineDynamic — provide a static model.`);
			if (isDefinedModel(n.model)) throw Error(`${t} "compaction.model" takes a model ID or a model instance. A defineModel value needs a credential, and the summary call can't hold the turn for a sign-in.`);
			r.model = n.model;
		}
		if (n.modelContextWindowTokens !== void 0 && (r.modelContextWindowTokens = expectPositiveInteger(n.modelContextWindowTokens, t)), n.threshold !== void 0) {
			let e = n.threshold;
			if (typeof e != `number` || !Number.isFinite(e) || e < 0 || e > 1) throw Error(t);
			r.threshold = e;
		}
		return r;
	}(n.compaction, t)), n.experimental !== void 0 && (i.experimental = function(e, t) {
		let n = expectObjectRecord(e, t);
		expectOnlyKnownKeys(n, [
			`eagerToolExecution`,
			`harness`,
			`workflow`
		], t);
		let r = {};
		return n.eagerToolExecution !== void 0 && (r.eagerToolExecution = expectBoolean(n.eagerToolExecution, t)), n.harness !== void 0 && (r.harness = function(e, t) {
			if (e === !1 || isHarness(e)) return e;
			if (typeof e == `object` && e && !Array.isArray(e)) {
				let t = Object.keys(e);
				let n = e.replace;
				if (t.length === 1 && t[0] === `replace` && isHarness(n)) return { replace: n };
			}
			throw Error(`${t} "experimental.harness" must be a harness created with defineHarness(), { replace: harness }, or false.`);
		}(n.harness, t)), n.workflow !== void 0 && (r.workflow = function(e, t) {
			let n = expectObjectRecord(e, t);
			expectOnlyKnownKeys(n, [
				`modelCallsPerStep`,
				`retention`,
				`vm`,
				`world`
			], t);
			let r = {};
			return n.modelCallsPerStep !== void 0 && (r.modelCallsPerStep = expectPositiveInteger(n.modelCallsPerStep, t)), n.retention !== void 0 && (r.retention = normalizeAllowedWorkflowValue(n.retention, AGENT_WORKFLOW_RETENTION_VALUES, `retention`, t)), n.vm !== void 0 && (r.vm = normalizeAllowedWorkflowValue(n.vm, AGENT_WORKFLOW_VM_VALUES, `vm`, t)), n.world !== void 0 && (r.world = function(e, t) {
				let n = expectString(e, t);
				if (n.trim() === ``) throw Error(`${t} "experimental.workflow.world" must be a non-empty package name.`);
				return n;
			}(n.world, t)), r;
		}(n.workflow, t)), r;
	}(n.experimental, t)), n.modelOptions !== void 0 && (i.modelOptions = function(e, t) {
		let n = expectObjectRecord(e, t);
		expectOnlyKnownKeys(n, [
			`experimentalCacheAwareWaits`,
			`gatewayAgentTag`,
			`promptCache`,
			`providerOptions`
		], t);
		let r = {};
		return n.providerOptions !== void 0 && (r.providerOptions = expectProviderOptions(n.providerOptions, t)), n.promptCache !== void 0 && (r.promptCache = normalizeAgentPromptCache(n.promptCache, t)), n.experimentalCacheAwareWaits !== void 0 && (r.experimentalCacheAwareWaits = normalizeExperimentalCacheAwareWaits(n.experimentalCacheAwareWaits, t)), n.gatewayAgentTag !== void 0 && (r.gatewayAgentTag = expectBoolean(n.gatewayAgentTag, t)), r;
	}(n.modelOptions, t)), n.modelContextWindowTokens !== void 0 && (i.modelContextWindowTokens = expectPositiveInteger(n.modelContextWindowTokens, t)), n.reasoning !== void 0 && (i.reasoning = function(e, t) {
		if (!isAgentReasoningDefinition(e)) throw Error(t);
		return e;
	}(n.reasoning, t)), n.tool !== void 0 && (i.tool = expectAgentToolExposure(n.tool, t)), n.limits !== void 0 && (i.limits = function(e, t) {
		let n = expectObjectRecord(e, t);
		expectOnlyKnownKeys(n, [`sessionTimeoutMs`, `sessionUsage`], t);
		let r = {};
		return n.sessionTimeoutMs !== void 0 && (r.sessionTimeoutMs = function(e, t) {
			return e !== !1 && expectPositiveInteger(e, t);
		}(n.sessionTimeoutMs, t)), n.sessionUsage !== void 0 && (r.sessionUsage = n.sessionUsage !== !1 && function(e, t) {
			if (typeof e == `function`) return e;
			let n = expectObjectRecord(e, t);
			expectOnlyKnownKeys(n, [`limit`, `onExceed`], t);
			let r = expectFunction(n.limit, t);
			if (n.onExceed === void 0) return { limit: r };
			if (n.onExceed !== `ask` && n.onExceed !== `fail`) throw Error(t);
			return {
				limit: r,
				onExceed: n.onExceed
			};
		}(n.sessionUsage, t)), r;
	}(n.limits, t)), n.approval !== void 0 && (i.approval = normalizeAgentApproval(n.approval, t)), i;
}
function normalizeAllowedWorkflowValue(e, t, n, r) {
	let i = t.find((t) => t === e);
	if (i === void 0) {
		let e = t.map((e) => JSON.stringify(e)).join(` or `);
		throw Error(`${r} "experimental.workflow.${n}" must be ${e}.`);
	}
	return i;
}
const bootstrapRuntimeModels = /* @__PURE__ */ new Map();
function resolveBootstrapRuntimeModel(e) {
	if (e.id !== "eve-bootstrap-model") return null;
	let t = bootstrapRuntimeModels.get(e.id);
	if (t !== void 0) return t;
	let n = new MockLanguageModelV4({
		doGenerate: async (t) => createBootstrapModelResult(t.prompt, e.id),
		doStream: async (t) => createBootstrapStreamResult(createBootstrapModelResult(t.prompt, e.id)),
		modelId: e.id,
		provider: `eve-bootstrap`
	});
	return bootstrapRuntimeModels.set(e.id, n), n;
}
function createBootstrapModelResult(e, t) {
	let n = `Bootstrap reply: ${getLastUserPromptText(e) ?? `Hello from eve`}`;
	return createBootstrapGenerateResult({
		inputTokens: estimateTokenCount(getPromptText(e)),
		modelId: t,
		outputTokens: estimateTokenCount(n),
		text: n
	});
}
function shouldMockAuthoredRuntimeModels() {
	return process.env.NODE_ENV === `test` || process.env.EVE_MOCK_AUTHORED_MODELS === `1`;
}
var InvalidRuntimeModelSelectionError = class extends Error {
	constructor(e, t) {
		super(e, t), this.name = `InvalidRuntimeModelSelectionError`;
	}
};
const liveRuntimeModels = eveGlobal(`eve.runtime.live-models`, () => /* @__PURE__ */ new Map());
new FinalizationRegistry((e) => {
	for (let t of e) liveRuntimeModels.delete(t);
});
async function resolveRuntimeModelReference(e, t) {
	if (e.liveModelId !== void 0) {
		let t = liveRuntimeModels.get(e.liveModelId);
		if (t === void 0) throw Error(`Live runtime model "${e.id}" (${e.liveModelId}) is no longer registered in this process.`);
		if (isMockModel(t) || !shouldMockAuthoredRuntimeModels()) return isDefinedModel(t) ? t : toAiSdkLanguageModel(t);
	}
	let n = resolveBootstrapRuntimeModel(e);
	if (n !== null) return n;
	if (shouldMockAuthoredRuntimeModels()) {
		let { resolveMockAuthoredRuntimeModel: t } = await import("./_53.mjs");
		let n = t(e);
		if (n !== null) return n;
	}
	if (e.source !== void 0) return await loadSourceBackedRuntimeModelReference(e, t);
	if (e.credentialed === !0) throw Error(`The dynamic model function failed, and the "${e.id}" model needs it to run on the caller's credential.`);
	return localGatewayModel(e.id) ?? e.id;
}
async function loadSourceBackedRuntimeModelReference(e, t) {
	let n = t?.graph;
	if (n === void 0) throw Error(`Expected a resolved agent graph scope to resolve the authored runtime model "${e.id}".`);
	let r = e.sourceNodeId ?? t?.nodeId ?? "__root__";
	let i = n.nodesByNodeId.get(r);
	if (i === void 0) throw Error(`Missing resolved agent node "${r}" while resolving runtime model "${e.id}".`);
	if (e.sourceModelOption !== void 0) {
		let t = i.agent.tools.find((t) => t.sourceId === e.source.sourceId)?.agentToolModels;
		let n = t?.kind === `static` ? t.options.get(e.sourceModelOption) : void 0;
		if (n === void 0) throw Error(`The model option "${e.sourceModelOption}" this session chose is no longer one of the agent({ models }) options in "${e.source.logicalPath}".`);
		let r = selectionModel(n.selection);
		if (typeof r == `string`) throw Error(`Expected the agent({ models }) option "${e.sourceModelOption}" in "${e.source.logicalPath}" to hold a provider model.`);
		return isDefinedModel(r) ? r : toAiSdkLanguageModel(r);
	}
	if (e.sourceModelResolver === !0) throw Error(`The agent({ models }) resolver for "${e.id}" in "${e.source.logicalPath}" must evaluate before the model is called.`);
	let a = e.sourceField === `compaction.model` ? i.agent.config?.compaction?.model : i.agent.config?.model;
	if (a?.liveModelId !== void 0) {
		let e = liveRuntimeModels.get(a.liveModelId);
		if (e !== void 0) return isDefinedModel(e) ? e : toAiSdkLanguageModel(e);
	}
	throw Error(`Expected the authored agent config export "${e.source.exportName ?? `default`}" from "${e.source.logicalPath}" to provide a runtime model at "${e.sourceField ?? `model`}".`);
}
async function resolveRuntimeModelSelection(e) {
	if (e.selection === null || e.selection === void 0) throw new InvalidRuntimeModelSelectionError(`The dynamic model returned no model. Return a model ID, a provider model, or { model, reasoning?, modelContextWindowTokens?, modelOptions? }.`);
	let t;
	let n;
	let r;
	let i;
	try {
		t = normalizeDynamicModelSelection(e.selection), validateDynamicModelSelection(t), n = t.modelOptions?.providerOptions === void 0 ? void 0 : parseProviderOptionsRecord(t.modelOptions.providerOptions), r = t.modelOptions?.promptCache === void 0 ? void 0 : normalizeAgentPromptCache(t.modelOptions.promptCache, `Dynamic model resolver returned an invalid selection.`), i = t.modelOptions?.experimentalCacheAwareWaits === void 0 ? void 0 : normalizeExperimentalCacheAwareWaits(t.modelOptions.experimentalCacheAwareWaits, `Dynamic model resolver returned an invalid selection.`);
	} catch (e) {
		throw invalidSelectionError(e);
	}
	let a = {
		promptCache: r,
		experimentalCacheAwareWaits: i,
		providerOptions: n,
		gatewayAgentTag: t.modelOptions?.gatewayAgentTag,
		reasoning: t.reasoning ?? e.defaults?.reasoning
	};
	let defaultContextWindow = (t) => e.defaults?.id === t ? e.defaults.contextWindowTokens : void 0;
	let o = t.model;
	if (typeof o == `string`) {
		let n = formatLanguageModelGatewayId(o);
		if (r !== void 0 && !isAnthropicGatewayId(n)) throw gatewayPromptCacheError(n);
		let i = t.modelContextWindowTokens ?? defaultContextWindow(n);
		let s = i === void 0 ? await lookupModelMetadata(e.modelMetadata, n, (e) => lookupCatalogModelBySlug(e, n)) : void 0;
		return { reference: {
			id: n,
			contextWindowTokens: i ?? s.contextWindowTokens,
			maxOutputTokens: s?.maxOutputTokens,
			...a
		} };
	}
	if (isDefinedModel(o) || function(e) {
		if (!isRuntimeLanguageModel(e)) throw new InvalidRuntimeModelSelectionError(`Dynamic model resolver returned an invalid model. Return an AI Gateway model id string, an AI SDK language model, a defineModel value, or { model, modelContextWindowTokens?, modelOptions? }.`);
	}(o), e.durability === `durable`) throw new InvalidRuntimeModelSelectionError(`Dynamic model selection returned a model object, but durable model selections must be serializable. Return a model id string.`);
	if (isDefinedModel(o)) {
		let n = t.modelContextWindowTokens ?? defaultContextWindow(o.id) ?? (await lookupModelMetadata(e.modelMetadata, o.id, (e) => lookupCatalogModelBySlug(e, o.id))).contextWindowTokens;
		return {
			model: o,
			reference: {
				id: o.id,
				contextWindowTokens: n,
				credentialed: !0,
				...a
			}
		};
	}
	let s = formatLanguageModelGatewayId(o);
	let c = o.provider.split(`.`)[0] === `gateway`;
	if (r !== void 0 && c && !isAnthropicGatewayId(o.modelId)) throw gatewayPromptCacheError(s);
	let l = c ? o.modelId : s;
	let u = t.modelContextWindowTokens ?? defaultContextWindow(l);
	let d;
	if (u === void 0) {
		let t = await lookupModelMetadata(e.modelMetadata, l, (e) => c ? lookupCatalogModelBySlug(e, o.modelId) : lookupCatalogModelByProviderModelId(e, o.provider, o.modelId));
		c || (l = t.slug), u = t.contextWindowTokens, d = t.maxOutputTokens;
	}
	return {
		model: o,
		reference: {
			id: l,
			contextWindowTokens: u,
			maxOutputTokens: d,
			...a
		}
	};
}
function invalidSelectionError(e) {
	return e instanceof InvalidRuntimeModelSelectionError ? e : new InvalidRuntimeModelSelectionError(e instanceof Error ? e.message : String(e), { cause: e });
}
function isAnthropicGatewayId(e) {
	return e.split(`/`)[0] === `anthropic`;
}
function gatewayPromptCacheError(e) {
	return new InvalidRuntimeModelSelectionError(`Dynamic model resolver returned modelOptions.promptCache for "${e}", which routes through AI Gateway. promptCache applies to Anthropic models and to models eve calls directly; Gateway manages its own prompt caching for other models through providerOptions.gateway.caching.`);
}
async function lookupModelMetadata(e, t, n) {
	let r = await e();
	let i = n(r);
	if (i !== null) return i;
	throw new InvalidRuntimeModelSelectionError(r.fetchedAt === null ? `Cannot select model "${t}" because this build couldn't read the AI Gateway model catalog, so it has no context window for the model. Return modelContextWindowTokens with this selection, or rebuild with network access to ai-gateway.vercel.sh.` : `Cannot select model "${t}" because the AI Gateway model catalog this build read at ${r.fetchedAt} has no context window for it. Return modelContextWindowTokens with this selection for an unlisted or custom model, or rebuild to pick up a newly published one.`);
}
const DYNAMIC_MODEL_SELECTION_KEYS = /* @__PURE__ */ new Set([
	`model`,
	`modelContextWindowTokens`,
	`modelOptions`,
	`reasoning`
]);
function validateDynamicModelSelection(e) {
	let t = Object.keys(e).filter((e) => !DYNAMIC_MODEL_SELECTION_KEYS.has(e));
	if (t.length > 0) throw Error(`A dynamic model returns only runtime settings: model, reasoning, modelContextWindowTokens, and modelOptions. It returned ${t.map((e) => `"${e}"`).join(`, `)}, which can't vary per session; declare ${t.length === 1 ? `it` : `them`} on defineAgent() instead.`);
	if (e.reasoning !== void 0 && !isAgentReasoningDefinition(e.reasoning)) throw Error(`Dynamic model resolver returned an invalid reasoning effort. Expected provider-default, none, minimal, low, medium, high, or xhigh.`);
	let n = e.modelContextWindowTokens;
	if (n !== void 0 && (!Number.isInteger(n) || n <= 0)) throw Error(`Dynamic model resolver returned an invalid modelContextWindowTokens value. Expected a positive integer.`);
	if (typeof e.model == `string` && e.model.trim() === ``) throw Error(`Dynamic model resolver returned an empty model id.`);
}
function normalizeDynamicModelSelection(e) {
	return typeof e == `object` && e && `model` in e && !isRuntimeLanguageModel(e) ? e : { model: e };
}
function parseProviderOptionsRecord(e) {
	if (e === void 0) return;
	let t = {};
	for (let [n, r] of Object.entries(e)) t[n] = parseJsonObject(r);
	return t;
}
function resolveEvePackageVersion() {
	return resolveInstalledPackageInfo().version;
}
function* walkErrorChain(e) {
	let t = e;
	let n = /* @__PURE__ */ new Set();
	for (; t != null && !n.has(t);) {
		if (n.add(t), yield t, !isObject$1(t) || !(`cause` in t)) return;
		t = t.cause;
	}
}
function readHttpStatus(e) {
	for (let t of walkErrorChain(e)) {
		if (!isObject$1(t)) continue;
		let e = readStatusField(t);
		if (e !== void 0) return e;
		let n = t.response;
		if (isObject$1(n)) {
			let e = readStatusField(n);
			if (e !== void 0) return e;
		}
		if (typeof t.message == `string`) {
			let e = /\bHTTP\s+(\d{3})\b/u.exec(t.message);
			if (e?.[1] !== void 0) return Number(e[1]);
			let n = /\bTransport Error:\s*(\d{3})\b/u.exec(t.message);
			if (n?.[1] !== void 0) return Number(n[1]);
		}
	}
}
function readStatusField(e) {
	if (typeof e.status == `number`) return e.status;
	if (typeof e.statusCode == `number`) return e.statusCode;
}
async function resolveProvidedArguments(e) {
	if (!isObject$1(e.args)) throw Error(`Tool "${e.toolName}" in connection "${e.connection.connectionName}" expected object arguments.`);
	let t = e.connection.toolCall?.providedArguments;
	if (t === void 0 || Object.keys(t).length === 0) return e.args;
	let n;
	let getContext = () => n ??= {
		...buildConnectionCallbackContext(),
		callId: e.callId,
		toolName: e.toolName
	};
	let r = {};
	for (let [n, i] of Object.entries(t)) {
		let t = typeof i == `function` ? await i(getContext()) : await i;
		try {
			r[n] = parseJsonValue(t);
		} catch {
			throw Error(`Connection "${e.connection.connectionName}" provided argument "${n}" must resolve to a JSON-serializable value.`);
		}
	}
	return {
		...e.args,
		...r
	};
}
function omitProvidedArgumentsFromSchema(e, t) {
	if (t.length === 0) return e;
	let n = new Set(t);
	let r = { ...e };
	return isObject$1(e.properties) && (r.properties = Object.fromEntries(Object.entries(e.properties).filter(([e]) => !n.has(e)))), Array.isArray(e.required) && (r.required = e.required.filter((e) => typeof e != `string` || !n.has(e))), r;
}
const maxBytes = 262144;
var McpSkillCache = class {
	#e = /* @__PURE__ */ new Map();
	#t = 0;
	#n;
	#r;
	get(e) {
		let t = this.#e.get(e);
		return t && t.expiresAt > Date.now() ? t.manifest : void 0;
	}
	store(e, t) {
		let n = this.#e.get(e.uri);
		if (n && (this.#e.delete(e.uri), this.#t -= n.bytes), t <= Date.now()) return;
		let r = Buffer.byteLength(JSON.stringify(e));
		if (!(r > maxBytes)) {
			for (; this.#t + r > maxBytes || this.#e.size >= 512;) {
				let e = this.#e.values().next().value;
				if (!e) break;
				this.#e.delete(e.manifest.uri), this.#t -= e.bytes;
			}
			this.#e.set(e.uri, {
				manifest: e,
				bytes: r,
				expiresAt: t
			}), this.#t += r;
		}
	}
	async list(e) {
		if (this.#n && this.#n.expiresAt > Date.now()) return this.#n.entries;
		if (this.#r) return (await this.#r).entries;
		this.#r = e();
		try {
			let { staged: e, ...t } = await this.#r;
			for (let n of e.#e.values()) n.expiresAt = Math.min(n.expiresAt, t.expiresAt);
			return this.#e = e.#e, this.#t = e.#t, Buffer.byteLength(JSON.stringify(t.entries)) <= maxBytes && (this.#n = t), t.entries;
		} finally {
			this.#r = void 0;
		}
	}
	async refresh(e) {
		let t = this.#e;
		let { skill: n, ttlMs: r } = await e();
		return t === this.#e && this.store(n, Date.now() + Math.min(r ?? 0, 3e5)), n;
	}
};
const maxTextBytes = 524288;
const log$6 = createLogger(`mcp.skills`);
const skillName = string().max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
const resource = object({
	uri: string().max(2048),
	size: number().int().nonnegative().max(16777216),
	digest: string().regex(/^sha256:[a-f0-9]{64}$/u)
});
const manifest = object({
	uri: string().max(2048),
	frontmatter: looseObject({
		name: skillName,
		description: string().max(1024).refine((e) => e.trim().length > 0)
	}),
	resources: array(resource).min(1).max(512)
});
const lookup = object({
	skill: manifest,
	ttlMs: number().int().nonnegative().optional()
});
var StaleManifest = class extends Error {};
const page = object({
	resultType: literal(`complete`).optional(),
	skills: array(unknown()).max(512),
	nextCursor: string().min(1).max(2048).optional(),
	ttlMs: number().int().nonnegative().optional(),
	cacheScope: _enum([`public`, `private`]).optional()
});
function supportsSkills(e) {
	return e.initializeResult?.capabilities.extensions?.[`io.modelcontextprotocol/skills`] != null;
}
function skillIdentity(e) {
	if (e.length > 2048 || !e.startsWith(`skill://`) || !e.endsWith(`/SKILL.md`)) return;
	let t = e.slice(8, -9);
	let n = decodeSkillPath(t)?.at(-1);
	if (n && skillName.safeParse(n).success && !/[:@]/u.test(t.split(`/`)[0])) return {
		name: t,
		leaf: n
	};
}
function validateManifest(e) {
	let t = skillIdentity(e.uri);
	if (!t || t.leaf !== e.frontmatter.name) throw Error(`MCP skill name does not match its URI.`);
	let n = e.uri.slice(0, -8);
	let r = /* @__PURE__ */ new Map();
	let i = 0;
	for (let t of e.resources) {
		let e = t.uri.startsWith(n) ? decodeSkillPath(t.uri.slice(n.length))?.join(`/`) : void 0;
		if (i += t.size, !e || r.has(e) || i > 16777216) throw Error(`Invalid MCP skill resource manifest.`);
		r.set(e, t);
	}
	if (r.get(`SKILL.md`)?.uri !== e.uri) throw Error(`Resource not listed by this skill.`);
	return {
		name: t.name,
		files: r
	};
}
async function listMcpSkills(e, t) {
	let n = new McpSkillCache();
	let r = [];
	let i = Date.now() + 3e5;
	if (!supportsSkills(e)) return {
		entries: r,
		expiresAt: i,
		staged: n
	};
	let a = /* @__PURE__ */ new Set();
	let o = /* @__PURE__ */ new Set();
	let s;
	for (let c = 0; c < 100; c++) {
		let l = {};
		s !== void 0 && (l.cursor = s);
		let u = page.parse(await e.requestSkills(`skills/list`, l, { signal: t }));
		i = Math.min(i, Date.now() + (u.ttlMs ?? 0));
		for (let [e, t] of u.skills.entries()) {
			let o = manifest.safeParse(t);
			if (!o.success) {
				log$6.warn(`Skipping unsupported or malformed MCP skill (static resources and frontmatter required).`, {
					page: c,
					entry: e
				});
				continue;
			}
			let s;
			try {
				s = validateManifest(o.data).name;
			} catch {
				log$6.warn(`Skipping invalid or unsupported MCP skill URI/resource manifest (safe skill:// paths required).`, {
					page: c,
					entry: e
				});
				continue;
			}
			if (!a.has(o.data.uri)) {
				if (r.length >= 512) throw Error(`MCP skill catalog exceeds 512 supported skills.`);
				a.add(o.data.uri), n.store(o.data, i), r.push({
					name: s,
					description: o.data.frontmatter.description
				});
			}
		}
		if ((s = u.nextCursor) === void 0) return {
			entries: r,
			expiresAt: i,
			staged: n
		};
		if (o.has(s)) throw Error(`Repeated skills/list cursor.`);
		o.add(s);
	}
	throw Error(`MCP skills/list exceeded 100 pages.`);
}
async function readMcpSkill(e, t, n = `SKILL.md`, r, i) {
	if (!supportsSkills(e)) throw Error(`This MCP server does not advertise skills.`);
	if (!e.initializeResult?.capabilities.resources) throw Error(`This MCP server does not support resource reads.`);
	let a = `skill://${t}/SKILL.md`;
	if (!skillIdentity(a) || !(n.length <= 2048 && n.split(`/`).every(isSafeSkillSegment))) throw Error(`Invalid MCP skill name or path.`);
	let o = i.get(a);
	if (o) try {
		return await readSkillText(e, o, n, r);
	} catch (e) {
		if (!(e instanceof StaleManifest)) throw e;
	}
	return await readSkillText(e, await i.refresh(async () => {
		let t = lookup.parse(await e.requestSkills(`skills/get`, { uri: a }, { signal: r }));
		if (t.skill.uri !== a) throw Error(`MCP skill manifest does not match request.`);
		return validateManifest(t.skill), t;
	}), n, r);
}
async function readSkillText(e, t, n, r) {
	let { files: i } = validateManifest(t);
	let a = i.get(n);
	if (!a) throw new StaleManifest(`Resource not listed by this skill.`);
	if (a.size > maxTextBytes) throw Error(`MCP skill text resource exceeds 512 KiB.`);
	let { contents: o } = await e.readResource({
		uri: a.uri,
		options: { signal: r }
	});
	let s = o[0];
	if (o.length !== 1 || s?.uri !== a.uri) throw Error(`Expected one matching MCP text resource.`);
	let c = function(e) {
		if (typeof e.text == `string` && e.blob === void 0) {
			if (e.text.length > maxTextBytes || Buffer.byteLength(e.text) > maxTextBytes) throw Error(`MCP skill text resource exceeds 512 KiB.`);
			if (!e.text.isWellFormed()) throw Error(`MCP skill resource is not UTF-8 text.`);
			return Buffer.from(e.text);
		}
		if (typeof e.blob == `string` && e.text === void 0) {
			if (e.blob.length > 699052) throw Error(`MCP skill text resource exceeds 512 KiB.`);
			if (e.blob.length % 4 != 0 || !/^[A-Za-z0-9+/]*={0,2}$/u.test(e.blob)) throw Error(`Invalid MCP skill resource base64.`);
			let t = Buffer.from(e.blob, `base64`);
			if (t.length > maxTextBytes) throw Error(`MCP skill text resource exceeds 512 KiB.`);
			return t;
		}
		throw Error(`Expected one matching MCP text resource.`);
	}(s);
	if (c.length !== a.size || `sha256:${createHash(`sha256`).update(c).digest(`hex`)}` !== a.digest) throw new StaleManifest(`MCP skill resource changed; reload its manifest.`);
	let l;
	try {
		l = new TextDecoder(`utf-8`, {
			fatal: !0,
			ignoreBOM: !0
		}).decode(c);
	} catch {
		throw Error(`MCP skill resource is not UTF-8 text.`);
	}
	if (l.includes(`\0`)) throw Error(`MCP skill resource is not a supported text resource.`);
	if (n !== `SKILL.md`) return l;
	let u = parseFrontmatterJson(l);
	if (!u?.present || !isDeepStrictEqual(u.data, t.frontmatter)) throw new StaleManifest(`MCP skill frontmatter changed; reload its manifest.`);
	let d = [...i].filter(([e, t]) => e !== `SKILL.md` && t.size <= maxTextBytes).map(([e]) => e);
	return d.length === 0 ? l : `${l}

Related files (text only; load with eve__skill using the same name and a path): ${JSON.stringify(d)}`;
}
var McpSessionExpiredError = class extends Error {
	statusCode = 404;
	transport;
	constructor(e) {
		super(`MCP HTTP request failed (HTTP 404): session expired.`), this.transport = e;
	}
};
var McpUnauthorizedError = class extends Error {
	statusCode = 401;
	anonymous;
	bearerDigest;
	transport;
	constructor(e, t) {
		super(`MCP HTTP request failed (HTTP 401).`), this.anonymous = e.anonymous, this.bearerDigest = bearerDigest(e), this.transport = t;
	}
};
function bearerDigest(e) {
	if (!(e.anonymous || e.token === void 0)) return sha256Base64Url(e.token);
}
async function checkAuthorizationResponse(e, t, n) {
	if (e.status === 401) throw await e.body?.cancel(), new McpUnauthorizedError(t, n);
	return e;
}
var McpConnectionClient = class {
	#e;
	#t;
	#n;
	#r = 0;
	#i;
	#a = connectionRequestScope();
	#o = connectionRequestScope();
	#s;
	#c;
	#l = !1;
	#u;
	#d = /* @__PURE__ */ new Set();
	eventActions;
	constructor(e, t) {
		if (this.#c = e, this.#s = t?.catalogCache, e.experimental_events !== void 0) {
			let t = new ConnectionEventActions(e, e.experimental_events, () => resolveHeaders(e), this.#h(), resolveEvePackageVersion());
			this.eventActions = {
				getEvents: async () => {
					try {
						return await t.getEvents();
					} catch (e) {
						return await this.#N(e);
					}
				},
				execute: async (e, n, r) => {
					try {
						return await t.execute(e, n, r);
					} catch (e) {
						return await this.#N(e);
					}
				}
			};
		}
	}
	get reusable() {
		return !this.#l;
	}
	get toolMetadataFromCache() {
		return this.#n?.fromCache === !0;
	}
	get canRefreshConnection() {
		return this.#u?.kind !== `sse`;
	}
	get #f() {
		return this.#c.credentialBoundSessions === !0;
	}
	hasConnection(e) {
		return this.#c === e;
	}
	setConnection(e) {
		this.#c !== e && (e.skills && e.instanceId && e.instanceId === this.#c.instanceId && e.url === this.#c.url || (this.#i = void 0), this.#c = e, this.#r += 1, this.#n = void 0, this.#t = void 0);
	}
	async connect() {
		if (this.#e !== void 0) return await this.#e;
		let e = {
			active: 0,
			retired: !1
		};
		this.#u = e, this.#d.add(e);
		let t = this.#p(e).then(async (t) => {
			if (!this.#d.has(e)) throw await t.close().catch(() => {}), Error(`Connection "${this.#c.connectionName}" was closed while connecting.`);
			return e.client = t, t;
		}, (t) => {
			throw this.#d.delete(e), this.#u === e && (this.#u = void 0, this.#e = void 0), t;
		});
		return this.#e = t, await t;
	}
	async #p(e) {
		let t = this.#a.current()?.headers ?? await resolveConnectionHeaders(this.#c, { anonymousWhenAuthorizationRequired: !0 });
		let { headers: n } = t;
		let r = this.#c.url;
		let i = createMcpTraceFetch({
			connectionName: this.#c.connectionName,
			fetcher: this.#m(t, e),
			getProtocolVersion: () => e.client?.initializeResult?.protocolVersion
		});
		let { createMCPClient: a } = await import("./_72.mjs");
		let o = resolveEvePackageVersion();
		try {
			let t = await a({
				clientName: `eve`,
				protocolVersionDiscovery: this.#c.protocolVersionDiscovery,
				transport: {
					fetch: i,
					headers: n,
					type: `http`,
					url: r
				},
				version: o
			});
			return e.kind = `http`, t;
		} catch (t) {
			if (!isMcpHttpFallbackRetryableError(t)) throw t;
			try {
				let t = await a({
					clientName: `eve`,
					protocolVersionDiscovery: this.#c.protocolVersionDiscovery,
					transport: {
						fetch: i,
						headers: n,
						type: `sse`,
						url: r
					},
					version: o
				});
				return e.kind = `sse`, t;
			} catch (e) {
				throw isMcpSseTransportUnsupportedError(e) ? t : e;
			}
		}
	}
	#m(e, t) {
		let n = this.#h() ?? globalThis.fetch;
		let r = new Set(Object.keys(e.headers));
		return async (i, a) => {
			let resolve = (e) => resolveConnectionHeaders(this.#c, {
				anonymousWhenAuthorizationRequired: !0,
				...e !== void 0 && { rejectedToken: e }
			});
			let send = async (e) => {
				let o = new Headers(a?.headers);
				for (let e of r) o.delete(e);
				for (let [t, n] of Object.entries(e.headers)) r.add(t), o.set(t, n);
				if (t.credentials && t.credentials !== this.#g(e)) throw new McpSessionExpiredError(t);
				let s = a?.method === `GET` ? void 0 : this.#o.current();
				s !== void 0 && (s.digest = bearerDigest(e));
				let c = await n(i, {
					...a,
					headers: o
				});
				if (c.status === 404 && o.has(`mcp-session-id`)) throw await c.body?.cancel(), new McpSessionExpiredError(t);
				return c.ok && (c.headers.has(`mcp-session-id`) || t.kind === `sse` || a?.method === `GET`) && this.#f && (t.credentials ??= this.#g(e)), c;
			};
			let o = this.#a.current();
			let s = this.#f && t.client === void 0;
			let c = o?.headers ?? (s ? e : await resolve());
			let l = await send(c);
			if (o?.allowTransportRefresh === !1 || l.status !== 401 || c.anonymous || c.token === void 0 || this.#c.authorization === void 0 || a?.signal?.aborted) return await checkAuthorizationResponse(l, c, t);
			let u = await resolve(c.token);
			return u.anonymous ? await checkAuthorizationResponse(l, u, t) : (await l.body?.cancel(), o !== void 0 && (o.headers = u, o.allowTransportRefresh = !1), await checkAuthorizationResponse(await send(u), u, t));
		};
	}
	#h() {
		if (this.#c.forwardPrincipal !== !0) return;
		let e = this.#c.connectionName;
		return async (t, n) => {
			let r = readTurnPrincipals();
			if (r === void 0) return await globalThis.fetch(t, n);
			holdCallerIdentity(e);
			let i = new Headers(n?.headers);
			return i.set("eve-forwarded-principal", encodeForwardedPrincipalHeader(r, e)), await globalThis.fetch(t, {
				...n,
				headers: i,
				redirect: `error`
			});
		};
	}
	async getToolMetadata(e) {
		return (e?.refresh === !0 ? await this.#E(!0) : await this.#x()).metadata;
	}
	#g(e) {
		let t = new Headers();
		for (let [n, r] of Object.entries(e.headers)) t.set(n, r);
		return sha256Base64Url(JSON.stringify([
			this.#c.instanceId,
			readTurnPrincipals(),
			[...t]
		]));
	}
	async #_(e, t) {
		let n = this.#c;
		let r;
		try {
			for (;;) {
				e.throwIfAborted(), n.forwardPrincipal && holdCallerIdentity(n.connectionName);
				let i = await resolveConnectionHeaders(n, {
					anonymousWhenAuthorizationRequired: r === void 0,
					rejectedToken: r
				});
				if (n !== this.#c) throw Error(`MCP connection changed during skill retrieval.`);
				let a = this.#v(i);
				try {
					return await this.#a.run({
						headers: i,
						signal: e,
						allowTransportRefresh: !1
					}, () => t(a));
				} catch (e) {
					if (this.#i?.cache === a && (isMcpAuthRequiredError(e) || readHttpStatus(e) === 403) && (this.#i = void 0), r !== void 0 || !i.token || !isMcpAuthRequiredError(e)) throw e;
					r = i.token;
				}
			}
		} catch (t) {
			return await this.#N(t, e.aborted);
		}
	}
	#v(e) {
		if (e.anonymous || hasConnectionApproval() || this.#c.forwardPrincipal && !readTurnPrincipals()) return new McpSkillCache();
		let t = this.#g(e);
		return this.#i?.key !== t && (this.#i = {
			key: t,
			cache: new McpSkillCache()
		}), this.#i.cache;
	}
	async listSkills() {
		if (!this.#c.skills) return [];
		let e = AbortSignal.timeout(this.#c.listingTimeoutMs ?? 1e4);
		return await this.#_(e, (t) => t.list(() => this.#w((t) => listMcpSkills(t, e))));
	}
	async readSkill(e, t, n) {
		if (!this.#c.skills) throw Error(`MCP skills are disabled.`);
		let r = AbortSignal.any([n, AbortSignal.timeout(this.#c.listingTimeoutMs ?? 1e4)]);
		return await this.#_(r, (n) => this.#w((i) => readMcpSkill(i, e, t, r, n)));
	}
	async invalidateToolMetadata() {
		this.#i = void 0, await this.#y();
	}
	async #y() {
		this.#r += 1, this.#n = void 0, await this.#s?.invalidate(this.#c);
	}
	async executeTool(e, t, n) {
		this.#c.forwardPrincipal === !0 && holdCallerIdentity(this.#c.connectionName);
		let r;
		let i;
		let a = { digest: void 0 };
		try {
			let o = await this.#S(e);
			let s = await resolveProvidedArguments({
				args: t,
				callId: n.callId,
				connection: this.#c,
				toolName: e
			});
			r = await this.#w((r, c) => (i = c, a.digest = void 0, this.#o.run(a, () => this.#b(e, t, s, n, r, o))));
		} catch (e) {
			if (this.#n?.fromCache === !0) {
				let t = readJsonRpcErrorCode(e);
				t === -32601 || t === -32602 && hasConnectionApproval() ? await this.#y() : t === -32602 && await this.#O(this.#n.metadata);
			}
			return await this.#N(e, n.abortSignal?.aborted === !0);
		}
		return isMcpAuthChallengeResult(r) ? await this.#P(`the server asked for sign-in to call "${e}"`, void 0, i, a.digest) : r;
	}
	async #b(e, t, n, r, i, a) {
		let o = r.onProgress;
		if (o !== void 0 && typeof i.callTool == `function`) return await withMcpToolCallSpan({
			arguments: t,
			connectionName: this.#c.connectionName,
			execute: async () => (r.abortSignal?.throwIfAborted(), await i.callTool({
				arguments: n,
				name: e,
				options: {
					onProgress: (e) => {
						o({
							...e.message !== void 0 && { message: e.message },
							progress: e.progress,
							...e.total !== void 0 && { total: e.total }
						});
					},
					signal: r.abortSignal
				}
			})),
			protocolVersion: i.initializeResult?.protocolVersion,
			toolName: e
		});
		let s = this.#C(e, i, a);
		return await withMcpToolCallSpan({
			arguments: t,
			connectionName: this.#c.connectionName,
			execute: async () => await s(n, { abortSignal: r.abortSignal }),
			protocolVersion: i.initializeResult?.protocolVersion,
			toolName: e
		});
	}
	async #x() {
		if (this.#n !== void 0) return this.#n;
		if (this.#t !== void 0) return await this.#t.promise;
		let e = this.#r;
		let t = await this.#s?.read(this.#c);
		let n = this.#t;
		return n === void 0 ? t !== void 0 && this.#r === e ? this.#n ??= {
			fromCache: !0,
			metadata: t
		} : this.#n === void 0 ? await this.#E() : this.#n : await n.promise;
	}
	async #S(e) {
		let t = await this.#x();
		if (!t.metadata.some((t) => t.name === e) && t.fromCache && (t = await this.#E(!0)), !t.metadata.some((t) => t.name === e)) throw Error(`Tool "${e}" not found in connection "${this.#c.connectionName}".`);
		return t;
	}
	#C(e, t, n) {
		(n.tools === void 0 || n.client !== t) && (n.client = t, n.tools = t.toolsFromDefinitions({ tools: n.metadata }));
		let r = n.tools[e]?.execute;
		if (r === void 0) throw Error(`Tool "${e}" not found in connection "${this.#c.connectionName}".`);
		return r;
	}
	async #w(e) {
		if (!this.#f || this.#a.current() !== void 0) return await this.#T(e);
		let t = await resolveConnectionHeaders(this.#c, { anonymousWhenAuthorizationRequired: !0 });
		return await this.#a.run({
			allowTransportRefresh: !0,
			headers: t
		}, () => this.#T(e));
	}
	async #T(e) {
		let t = this.#a.current();
		let n = !1;
		for (;;) {
			t?.signal?.throwIfAborted();
			let r = t && this.#g(t.headers);
			let i = this.#u;
			let a = i?.credentials && r && i.credentials !== r ? i : void 0;
			a !== void 0 && this.#j(a);
			let o = this.connect();
			let s = this.#u;
			if (s === void 0) throw Error(`MCP transport is unavailable.`);
			a !== void 0 && (s.credentials = r), s.active += 1;
			try {
				let n = await waitWithSignal(o, t?.signal);
				if (r && s.credentials && s.credentials !== r) continue;
				return await e(n, s);
			} catch (e) {
				let t = [...walkErrorChain(e)].find((e) => e instanceof McpSessionExpiredError);
				if (n || t === void 0) throw e;
				n = !0, this.#j(t.transport);
			} finally {
				--s.active, a !== void 0 && await this.#M(a), await this.#M(s);
			}
		}
	}
	async #E(e = !1) {
		if (hasConnectionApproval()) return e && await this.#y(), await this.#D({ writeCache: !1 });
		if (!e && this.#n !== void 0 && !this.#n.fromCache) return this.#n;
		if (this.#t !== void 0 && (!e || this.#t.invalidated)) return await this.#t.promise;
		e && (this.#r += 1, this.#n = void 0);
		let t = this.#r;
		let n = {
			invalidated: e,
			promise: (async () => (e && await this.#s?.invalidate(this.#c), await this.#D({
				epoch: t,
				writeCache: !0
			})))()
		};
		this.#t = n;
		try {
			let e = await n.promise;
			return this.#r === t && (this.#n = e), e;
		} finally {
			this.#t === n && (this.#t = void 0);
		}
	}
	async #D(e) {
		try {
			return await this.#w((t) => this.#k(e, t));
		} catch (e) {
			return await this.#N(e);
		}
	}
	async #O(e) {
		let t = this.#r;
		try {
			let n = await this.#w((e) => this.#k({ writeCache: !1 }, e));
			if (this.#r !== t) return;
			this.#n = n, this.#s !== void 0 && JSON.stringify(n.metadata) !== JSON.stringify(e) && !await isAnonymousAuthorization(this.#c) && await this.#s.write(this.#c, n.metadata);
		} catch {}
	}
	async #k(e, t) {
		let n = this.#c.skills && t.initializeResult?.capabilities.tools === void 0 ? [] : await this.#A(t);
		let r = Object.keys(this.#c.toolCall?.providedArguments ?? {});
		let i = n.map((e) => ({
			...e,
			inputSchema: omitProvidedArgumentsFromSchema(e.inputSchema, r)
		}));
		let a = t.toolsFromDefinitions({ tools: i });
		let o = i.map((e) => ({
			...e.annotations !== void 0 && { annotations: e.annotations },
			description: e.description ?? ``,
			inputSchema: e.inputSchema ?? {},
			name: e.name,
			...`outputSchema` in e && e.outputSchema !== void 0 && { outputSchema: e.outputSchema }
		}));
		return !e.writeCache || e.epoch !== void 0 && this.#r !== e.epoch || this.#s === void 0 || hasConnectionApproval() || await isAnonymousAuthorization(this.#c) || e.epoch !== void 0 && this.#r !== e.epoch || await this.#s.write(this.#c, o), {
			client: t,
			fromCache: !1,
			metadata: o,
			tools: a
		};
	}
	async #A(e) {
		let t = /* @__PURE__ */ new Map();
		let n = /* @__PURE__ */ new Set();
		let r;
		for (let i = 0; i < 100; i += 1) {
			let i = r;
			let a = await withMcpToolsListSpan({
				connectionName: this.#c.connectionName,
				execute: () => i === void 0 ? e.listTools() : e.listTools({ params: { cursor: i } }),
				protocolVersion: e.initializeResult?.protocolVersion
			});
			for (let e of a.tools) t.set(e.name, e);
			if ((r = a.nextCursor ?? void 0) === void 0) return [...t.values()];
			if (n.has(r)) throw Error(`MCP connection "${this.#c.connectionName}" returned a repeated tools/list pagination cursor.`);
			n.add(r);
		}
		throw Error(`MCP connection "${this.#c.connectionName}" exceeded the 100-page tools/list pagination limit.`);
	}
	#j(e) {
		e.retired = !0, this.#u === e && (this.#l = !1, this.#e = void 0, this.#u = void 0, this.#n = void 0);
	}
	async #M(e) {
		if (e.retired && e.active === 0 && this.#d.delete(e)) try {
			await e.client?.close();
		} catch {}
	}
	async close() {
		this.#i = void 0, this.#r += 1, this.#t = void 0, this.#n = void 0, this.#e = void 0, this.#u = void 0, this.#l = !1;
		let e = [...this.#d];
		this.#d.clear(), await Promise.all(e.map(async (e) => await e.client?.close()));
	}
	async #N(e, t = !1) {
		if (function(e) {
			for (let t of walkErrorChain(e)) if (isObject$1(t) && t.message === `Failed to parse server response`) return !0;
			return !1;
		}(e)) {
			let t = function(e) {
				let t = URL.parse(e);
				if (t !== null && t.origin !== `null`) return t.origin;
			}(this.#c.url);
			let n = t === void 0 ? `MCP connection "${this.#c.connectionName}"` : `MCP connection "${this.#c.connectionName}" (${t})`;
			throw Error(`Couldn't parse the response from ${n}. Check the MCP server response and try again.`, { cause: e });
		}
		if (!isMcpAuthRequiredError(e)) throw !t && (e instanceof TypeError || readHttpStatus(e) !== void 0 || isObject$1(e) && e.name === `MCPClientError` && e.code === void 0) && (this.#l = !0), e;
		let n = [...walkErrorChain(e)].find((e) => e instanceof McpUnauthorizedError);
		let r = n?.anonymous ?? (await resolveConnectionHeaders(this.#c, { anonymousWhenAuthorizationRequired: !0 })).anonymous;
		return await this.#P(r ? `the server requires sign-in` : `the server rejected the token`, r, n?.transport, n?.bearerDigest);
	}
	async #P(e, t, n = this.#u, r) {
		throw t ??= (await resolveConnectionHeaders(this.#c, { anonymousWhenAuthorizationRequired: !0 })).anonymous, n === this.#u ? (n !== void 0 && this.#j(n), this.#t = void 0, await this.invalidateToolMetadata(), t || await this.#F(), n !== void 0 && await this.#M(n)) : !t && r !== void 0 && await this.#F(r) && (this.#t = void 0, await this.invalidateToolMetadata()), new ConnectionAuthorizationRequiredError(this.#c.connectionName, { message: `Connection "${this.#c.connectionName}" requires authorization (${e}).` });
	}
	async #F(e) {
		let t = await resolveConnectionAuthorization(this.#c);
		return t !== void 0 && await evictScopedToken({
			authorization: t,
			connection: { url: this.#c.url },
			instanceId: this.#c.instanceId,
			scope: this.#c.connectionName
		}, e === void 0 ? void 0 : (t) => sha256Base64Url(t) === e);
	}
};
function isMcpAuthRequiredError(e) {
	return readHttpStatus(e) === 401;
}
function isMcpAuthChallengeResult(e) {
	if (!isObject$1(e) || e.isError !== !0 || !isObject$1(e._meta)) return !1;
	let t = e._meta["mcp/www_authenticate"];
	return (typeof t == `string` || Array.isArray(t)) && t.length > 0;
}
function readJsonRpcErrorCode(e) {
	for (let t of walkErrorChain(e)) if (isObject$1(t) && typeof t.code == `number`) return t.code;
}
function isMcpHttpFallbackRetryableError(e) {
	let t = readHttpStatus(e);
	return t === 400 || t === 404 || t === 405;
}
function isMcpSseTransportUnsupportedError(e) {
	let t = readHttpStatus(e);
	return t === 404 || t === 405;
}
async function resolveHeaders(e) {
	let { headers: t } = await resolveConnectionHeaders(e, { anonymousWhenAuthorizationRequired: !1 });
	return t;
}
async function resolveConnectionHeaders(e, t) {
	let n = {};
	let r = !1;
	let i;
	let a = await resolveConnectionAuthorization(e);
	if (a !== void 0) try {
		let r = t.rejectedToken === void 0 ? await resolveToken(e, a) : await refetchScopedToken({
			authorization: a,
			connection: { url: e.url },
			instanceId: e.instanceId,
			scope: e.connectionName
		}, t.rejectedToken);
		i = r.token, n.Authorization = `Bearer ${r.token}`;
	} catch (e) {
		if (!t.anonymousWhenAuthorizationRequired || !isConnectionAuthorizationRequiredError(e)) throw e;
		r = !0;
	}
	if (e.headers !== void 0) {
		let t;
		let r = await resolveHeadersDefinition(e.headers, () => t ??= buildConnectionCallbackContext());
		for (let [t, i] of Object.entries(r)) {
			if (a !== void 0 && t.toLowerCase() === `authorization`) throw Error(`Connection "${e.connectionName}" headers must not include an "Authorization" key when "authorization" is also provided.`);
			n[t] = i;
		}
	}
	return {
		anonymous: r,
		headers: n,
		...i !== void 0 && { token: i }
	};
}
async function isAnonymousAuthorization(e) {
	let t = await resolveConnectionAuthorization(e);
	if (t === void 0) return !1;
	try {
		return await resolveToken(e, t), !1;
	} catch (e) {
		if (isConnectionAuthorizationRequiredError(e)) return !0;
		throw e;
	}
}
async function resolveToken(e, t) {
	return await resolveScopedToken({
		authorization: t,
		connection: { url: e.url },
		instanceId: e.instanceId,
		scope: e.connectionName
	});
}
async function resolveHeadersDefinition(e, t) {
	if (typeof e == `function`) return { ...await e(t()) };
	let n = {};
	let r = Object.entries(e);
	for (let [e, i] of r) n[e] = await resolveHeaderValue(i, t);
	return n;
}
async function resolveHeaderValue(e, t) {
	return typeof e == `function` ? await e(t()) : await e;
}
function buildInputSchema(e, t, n) {
	let r = {};
	let i = [];
	for (let t of e) r[t.name] = t.description === void 0 ? t.schema : {
		...t.schema,
		description: t.description
	}, t.required && i.push(t.name);
	t !== void 0 && (r.body = t.schema, t.required && i.push(`body`));
	let a = {
		type: `object`,
		properties: r
	};
	return i.length > 0 && (a.required = i), Object.keys(n).length > 0 && (a.$defs = n), a;
}
function buildOutputSchema(e, t) {
	let n = {
		type: `object`,
		properties: {
			status: { type: `integer` },
			statusText: { type: `string` },
			body: e,
			location: { type: `string` }
		},
		required: [
			`status`,
			`statusText`,
			`body`
		]
	};
	return Object.keys(t).length > 0 && (n.$defs = t), n;
}
function deref(e, t) {
	return typeof t.$ref == `string` ? resolveRef(e, t.$ref) ?? {} : t;
}
const SCHEMA_MAP_KEYWORDS = /* @__PURE__ */ new Set([
	`properties`,
	`patternProperties`,
	`$defs`,
	`definitions`
]);
const LITERAL_DATA_KEYWORDS = /* @__PURE__ */ new Set([
	`const`,
	`default`,
	`enum`,
	`example`,
	`examples`
]);
const BASE_URI_KEYWORDS = /* @__PURE__ */ new Set([
	`$id`,
	`$anchor`,
	`$dynamicAnchor`,
	`$schema`
]);
function createSchemaConverter(e, t) {
	let n = t?.maxDepth ?? 256;
	let r = t?.nodeBudget ?? 1e5;
	let i = {};
	let a = /* @__PURE__ */ new Map();
	let o = [];
	let s = /* @__PURE__ */ new WeakMap();
	let c = /* @__PURE__ */ new WeakMap();
	let l = /* @__PURE__ */ new Set();
	let u = 0;
	let define = (t) => {
		if (a.has(t)) return a.get(t);
		let n = resolveRef(e, t);
		let r = n === void 0 ? void 0 : uniqueKey(t, i);
		return a.set(t, r), r !== void 0 && (i[r] = {}, function(e, t) {
			let n = /* @__PURE__ */ new Set();
			for (let r = t; typeof r == `string`;) {
				if (n.has(r)) return !0;
				n.add(r);
				let t = resolveRef(e, r);
				r = isObject$1(t) ? t.$ref : void 0;
			}
			return !1;
		}(e, t) || o.push([r, n])), r;
	};
	let copyLiteral = (e, t) => {
		if (t > n) throw Error(`OpenAPI schema exceeds maximum nesting depth of ${n}.`);
		if ((u += 1) > r) throw Error(`OpenAPI schema exceeds maximum node budget of ${r}.`);
		if (isArray(e)) {
			if (l.has(e)) throw Error(`OpenAPI schema contains a cyclic reference.`);
			l.add(e);
			try {
				return e.map((e) => copyLiteral(e, t + 1));
			} finally {
				l.delete(e);
			}
		}
		if (!isObject$1(e)) return e;
		if (l.has(e)) throw Error(`OpenAPI schema contains a cyclic reference.`);
		l.add(e);
		try {
			return Object.fromEntries(Object.entries(e).map(([e, n]) => [e, copyLiteral(n, t + 1)]));
		} finally {
			l.delete(e);
		}
	};
	let walk = (e, t) => {
		if (t > n) throw Error(`OpenAPI schema exceeds maximum nesting depth of ${n}.`);
		if ((u += 1) > r) throw Error(`OpenAPI schema exceeds maximum node budget of ${r}.`);
		if (isArray(e)) {
			if (l.has(e)) throw Error(`OpenAPI schema contains a cyclic reference.`);
			l.add(e);
			try {
				return e.map((e) => walk(e, t + 1));
			} finally {
				l.delete(e);
			}
		}
		if (!isObject$1(e)) return e;
		if (typeof e.$ref == `string`) {
			let t = define(e.$ref);
			return t === void 0 ? {} : { $ref: `#/$defs/${t}` };
		}
		if (l.has(e)) throw Error(`OpenAPI schema contains a cyclic reference.`);
		let a = c.get(e);
		if (a !== void 0) return { $ref: `#/$defs/${a}` };
		let o = s.get(e);
		if (o !== void 0) {
			let t = uniqueKey(`shared`, i);
			return i[t] = o, c.set(e, t), { $ref: `#/$defs/${t}` };
		}
		l.add(e);
		try {
			let n = {};
			for (let [r, i] of Object.entries(e)) if (LITERAL_DATA_KEYWORDS.has(r)) n[r] = copyLiteral(i, t + 1);
			else if (SCHEMA_MAP_KEYWORDS.has(r) && isObject$1(i)) {
				if (l.has(i)) throw Error(`OpenAPI schema contains a cyclic reference.`);
				l.add(i);
				try {
					n[r] = Object.fromEntries(Object.entries(i).map(([e, n]) => [e, walk(n, t + 1)]));
				} finally {
					l.delete(i);
				}
			} else BASE_URI_KEYWORDS.has(r) || (n[r] = walk(i, t + 1));
			return normalizeSchemaType(n), normalizeNullable(n), normalizeSchemaAnnotations(n), s.set(e, n), n;
		} finally {
			l.delete(e);
		}
	};
	return {
		convert: (e) => {
			let t = walk(e, 0);
			for (let e = o.pop(); e !== void 0; e = o.pop()) i[e[0]] = walk(e[1], 0);
			return t;
		},
		defs: i
	};
}
function uniqueKey(e, t) {
	let n = (e.slice(e.lastIndexOf(`/`) + 1) || `schema`).replace(/[^\w.-]/g, `_`);
	let r = n;
	for (let e = 2; Object.hasOwn(t, r) || r === `__proto__`; e += 1) r = `${n}_${e}`;
	return r;
}
const VALID_JSON_SCHEMA_TYPES = /* @__PURE__ */ new Set([
	`string`,
	`number`,
	`integer`,
	`boolean`,
	`object`,
	`array`,
	`null`
]);
function normalizeSchemaType(e) {
	let t = e.type;
	if (typeof t == `string` && !VALID_JSON_SCHEMA_TYPES.has(t)) delete e.type;
	else if (isArray(t)) {
		let n = t.filter((e) => typeof e == `string` && VALID_JSON_SCHEMA_TYPES.has(e));
		n.length === 0 ? delete e.type : e.type = n;
	}
}
function normalizeNullable(e) {
	if (!(`nullable` in e)) return;
	let t = e.nullable === !0;
	if (delete e.nullable, !t) return;
	let n = e.type;
	typeof n == `string` ? n !== `null` && (e.type = [n, `null`]) : isArray(n) ? n.includes(`null`) || (e.type = [...n, `null`]) : isArray(e.enum) && !e.enum.includes(null) && (e.enum = [...e.enum, null]);
}
function normalizeSchemaAnnotations(e) {
	let t = e.type;
	if (typeof t == `string` || isArray(t)) for (let n of [`default`, `example`]) n in e && !matchesSchemaType(e[n], t) && delete e[n];
}
function matchesSchemaType(e, t) {
	return (typeof t == `string` ? [t] : t).some((t) => {
		switch (t) {
			case `string`: return typeof e == `string`;
			case `number`: return typeof e == `number` && Number.isFinite(e);
			case `integer`: return typeof e == `number` && Number.isInteger(e);
			case `boolean`: return typeof e == `boolean`;
			case `object`: return isObject$1(e);
			case `array`: return isArray(e);
			case `null`: return e === null;
			default: return !1;
		}
	});
}
function resolveRef(e, t) {
	if (!t.startsWith(`#/`)) return;
	let n = t.slice(2).split(`/`).map((e) => e.replace(/~1/g, `/`).replace(/~0/g, `~`));
	let r = e;
	for (let e of n) {
		if (!isObject$1(r)) return;
		r = r[e];
	}
	return r;
}
function isArray(e) {
	return Array.isArray(e);
}
const HTTP_METHODS = [
	`get`,
	`put`,
	`post`,
	`delete`,
	`patch`,
	`head`,
	`options`
];
function successResponseSchema(e, t) {
	let { responses: n } = t;
	if (!isObject$1(n)) return;
	let r = Object.keys(n).filter((e) => /^2(\d\d|XX)$/iu.test(e));
	for (let i of r.length > 0 ? r : [`default`]) {
		let r = jsonResponseSchema(e, t, n[i]);
		if (r !== void 0) return r;
	}
}
function jsonResponseSchema(e, t, n) {
	let r = isObject$1(n) ? deref(e, n) : void 0;
	if (isObject$1(r)) {
		if (isObject$1(r.content)) {
			let e = function(e) {
				if (`application/json` in e) return e[`application/json`];
				for (let [t, n] of Object.entries(e)) if (isJsonMediaType(t)) return n;
			}(r.content);
			return isObject$1(e) && isObject$1(e.schema) ? e.schema : void 0;
		}
		if (function(e, t) {
			let n = Array.isArray(t.produces) ? t.produces : Array.isArray(e.produces) ? e.produces : void 0;
			return n === void 0 || n.length === 0 || n.some((e) => typeof e == `string` && isJsonMediaType(e));
		}(e, t)) return isObject$1(r.schema) ? r.schema : void 0;
	}
}
function isJsonMediaType(e) {
	return e.split(`;`, 1)[0]?.trim().toLowerCase() === `application/json`;
}
function operationName(e, t, n) {
	let r = declaredOperationId(e);
	if (r !== void 0) {
		let e = sanitizeToolName(r);
		if (e.length > 0) return e;
	}
	return sanitizeToolName(`${t}_${n.replace(/[{}]/g, ``).replace(/[^a-zA-Z0-9]+/g, `_`).replace(/^_+|_+$/g, ``)}`);
}
function declaredOperationId(e) {
	return typeof e.operationId == `string` && e.operationId.length > 0 ? e.operationId : void 0;
}
function sanitizeToolName(e) {
	return e.replace(/[^a-zA-Z0-9_-]+/g, `_`).replace(/^[_-]+|[_-]+$/g, ``).slice(0, 64);
}
function uniqueName(e, t) {
	let n = e;
	let r = 2;
	for (; t.has(n);) {
		let t = `_${r}`;
		n = `${e.slice(0, 64 - t.length)}${t}`, r += 1;
	}
	return t.add(n), n;
}
function operationDescription(e) {
	return typeof e.summary == `string` && e.summary.length > 0 ? e.summary : typeof e.description == `string` ? e.description : ``;
}
function resolveSecurity(e, t) {
	let n = isArray(t.security) ? t.security : isArray(e.security) ? e.security : void 0;
	if (n === void 0 || n.length === 0) return;
	let r = function(e) {
		let t = isObject$1(e.components) ? e.components : void 0;
		return t !== void 0 && isObject$1(t.securitySchemes) ? t.securitySchemes : isObject$1(e.securityDefinitions) ? e.securityDefinitions : void 0;
	}(e);
	if (r !== void 0) for (let t of n) {
		if (!isObject$1(t)) continue;
		let n = Object.keys(t)[0];
		if (n === void 0) continue;
		let i = r[n];
		let a = isObject$1(i) ? deref(e, i) : void 0;
		if (!isObject$1(a)) continue;
		let o = mapSecurityScheme(a);
		if (o !== void 0) return o;
	}
}
function mapSecurityScheme(e) {
	if (e.type === `apiKey`) {
		let t = e.in;
		return (t === `header` || t === `query` || t === `cookie`) && typeof e.name == `string` && e.name.length > 0 ? {
			kind: `apiKey`,
			in: t,
			name: e.name
		} : void 0;
	}
	if (e.type === `http`) return (typeof e.scheme == `string` ? e.scheme.toLowerCase() : ``) === `basic` ? { kind: `basic` } : { kind: `bearer` };
	if (e.type === `basic`) return { kind: `basic` };
	if (e.type === `oauth2` || e.type === `openIdConnect`) return { kind: `bearer` };
}
function applySecurity(e, t, n, r, i) {
	if (e === void 0 || t.authorization === void 0) return;
	let a = function(e) {
		for (let [t, n] of Object.entries(e)) {
			if (t.toLowerCase() !== `authorization` || typeof n != `string`) continue;
			let e = /^Bearer\s+(.+)$/i.exec(n);
			if (e?.[1] !== void 0) return e[1];
		}
	}(n);
	if (a !== void 0 && e.kind !== `bearer`) {
		if (e.kind === `basic`) deleteHeaderCaseInsensitive(n, `authorization`), n.Authorization = `Basic ${a}`;
		else if (deleteHeaderCaseInsensitive(n, `authorization`), e.in === `header`) {
			if (!RFC7230_TOKEN_PATTERN$1.test(e.name)) throw Error(`OpenAPI connection "${t.connectionName}" security header name "${e.name}" is not a valid HTTP header token.`);
			if (HEADER_VALUE_FORBIDDEN_PATTERN$1.test(a)) throw Error(`OpenAPI connection "${t.connectionName}" security header value contains invalid control characters.`);
			deleteHeaderCaseInsensitive(n, e.name), n[e.name] = a;
		} else e.in === `query` ? r.set(e.name, a) : i.push(`${e.name}=${a}`);
	}
}
const RFC7230_TOKEN_PATTERN$1 = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const HEADER_VALUE_FORBIDDEN_PATTERN$1 = /[\r\n\0]/;
function deleteHeaderCaseInsensitive(e, t) {
	let n = t.toLowerCase();
	for (let t of Object.keys(e)) t.toLowerCase() === n && delete e[t];
}
function parseSpecDocument(e) {
	try {
		return JSON.parse(e);
	} catch {}
	return parseYaml(e.replace(/^\uFEFF/, ``));
}
function extractServerUrl(e, t) {
	let n = function(e, t) {
		let n = e.servers;
		if (isArray(n)) for (let e of n) {
			if (!isObject$1(e) || typeof e.url != `string` || e.url.length === 0) continue;
			let n = isObject$1(e.variables) ? substituteServerVariables(e.url, e.variables) : e.url;
			if (n.startsWith(`http://`) || n.startsWith(`https://`)) return n;
			if (typeof t == `string` && URL.canParse(t)) try {
				return new URL(n, t).toString();
			} catch {}
		}
	}(e, t);
	return n === void 0 ? function(e, t) {
		let n = typeof e.basePath == `string` ? e.basePath : ``;
		let r = typeof e.host == `string` && e.host.length > 0 ? e.host : ``;
		let i = typeof t == `string` && URL.canParse(t) ? new URL(t) : void 0;
		let a = function(e) {
			let t = e.schemes;
			if (isArray(t)) {
				for (let e of t) if (e === `https` || e === `http`) return e;
			}
		}(e) ?? i?.protocol.replace(/:$/, ``) ?? `https`;
		if (r.length > 0) return `${a}://${r}${normalizeBasePath(n)}`;
		if (i !== void 0) {
			let e = new URL(normalizeBasePath(n) || `/`, i.origin).toString();
			return e.endsWith(`/`) && normalizeBasePath(n).length === 0 ? e.slice(0, -1) : e;
		}
	}(e, t) : n;
}
function normalizeBasePath(e) {
	let t = e.trim();
	return t.length === 0 || t === `/` ? `` : t.startsWith(`/`) ? t : `/${t}`;
}
function substituteServerVariables(e, t) {
	return e.replace(/\{([^}]+)\}/g, (e, n) => {
		let r = t[n];
		return isObject$1(r) && typeof r.default == `string` ? r.default : e;
	});
}
const log$5 = createLogger(`runtime.connections.openapi-client`);
const OAS_RESERVED_HEADERS = /* @__PURE__ */ new Set([
	`accept`,
	`content-type`,
	`authorization`
]);
const ALWAYS_PROTECTED_HEADERS = /* @__PURE__ */ new Set([
	`accept`,
	`content-type`,
	`authorization`,
	`host`
]);
const RFC7230_TOKEN_PATTERN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const HEADER_VALUE_FORBIDDEN_PATTERN = /[\r\n\0]/;
const utf8Decoder = new TextDecoder();
const SWAGGER_PARAMETER_SCHEMA_KEYS = [
	`default`,
	`enum`,
	`exclusiveMaximum`,
	`exclusiveMinimum`,
	`format`,
	`items`,
	`maximum`,
	`maxItems`,
	`maxLength`,
	`minimum`,
	`minItems`,
	`minLength`,
	`multipleOf`,
	`pattern`,
	`type`,
	`uniqueItems`
];
var OpenApiConnectionClient = class {
	#e;
	#t;
	#n = 0;
	#r = new AbortController();
	#i;
	constructor(e) {
		this.#i = e;
	}
	async connect() {
		return this.#a();
	}
	async getToolMetadata() {
		return (await this.#a()).metadata;
	}
	async executeTool(e, t, n) {
		let r = await this.#a();
		let i = r.operations.get(e);
		if (i === void 0) throw Error(`Tool "${e}" not found in connection "${this.#i.connectionName}".`);
		return this.#g(i, r.baseUrl, isObject$1(t) ? t : {}, {
			abortSignal: n.abortSignal,
			callId: n.callId
		});
	}
	async close() {
		this.#n += 1, this.#r.abort(), this.#r = new AbortController(), this.#e = void 0, this.#t = void 0;
	}
	async #a() {
		if (this.#t !== void 0) return this.#t;
		if (this.#e !== void 0) return this.#e;
		let e = this.#n;
		let t = this.#r.signal;
		let n = this.#o(t);
		this.#e = n;
		try {
			let t = await n;
			return this.#n === e && (this.#t = t), t;
		} catch (e) {
			throw this.#e === n && (this.#e = void 0), e;
		}
	}
	async #o(e) {
		let t = await this.#l(e);
		let n = this.#c(t);
		let r = this.#u(t);
		let i = [];
		let a = /* @__PURE__ */ new Map();
		let o = Object.keys(this.#i.toolCall?.providedArguments ?? {});
		for (let e of r) {
			let t;
			try {
				t = parseJsonObject(omitProvidedArgumentsFromSchema(e.inputSchema, o));
			} catch (t) {
				this.#s(e.toolName, t);
				continue;
			}
			a.set(e.toolName, e), i.push({
				description: e.description,
				inputSchema: t,
				name: e.toolName,
				...e.operationId !== void 0 && { operationId: e.operationId },
				...e.outputSchema !== void 0 && { outputSchema: e.outputSchema }
			});
		}
		return {
			metadata: i,
			operations: a,
			baseUrl: n
		};
	}
	#s(e, t) {
		log$5.warn(`omitting OpenAPI operation with an invalid input schema`, {
			connectionName: this.#i.connectionName,
			error: t,
			toolName: e
		});
	}
	#c(e) {
		let t = this.#i.url;
		let n = typeof t == `string` && t.trim().length > 0;
		let r = n ? t : extractServerUrl(e, this.#i.spec);
		if (r === void 0) throw Error(`OpenAPI connection "${this.#i.connectionName}" has no base URL: set "baseUrl" or ensure the document declares an absolute "servers" entry or Swagger "host".`);
		let i = this.#i.spec;
		let a = typeof i != `string`;
		let o = a ? null : URL.parse(i);
		let s = URL.parse(r);
		let c = o !== null && s !== null && s.origin === o.origin;
		let l = n || a || o !== null && isLoopbackHostname(o.hostname);
		return assertSecureUrl(r, this.#i.connectionName, `base`, {
			allowLoopback: l,
			allowPrivateHosts: n || c
		}), r;
	}
	async #l(e) {
		let t = this.#i.spec;
		if (t === void 0) throw Error(`OpenAPI connection "${this.#i.connectionName}" is missing its "spec" source.`);
		if (typeof t != `string`) return t;
		let n = formatSanitizedUrl(t);
		let r = assertSecureUrl(t, this.#i.connectionName, `spec`, {
			allowLoopback: !0,
			allowPrivateHosts: !0
		});
		let i = isLoopbackHostname(r.hostname);
		let a = AbortSignal.any([e, AbortSignal.timeout(3e4)]);
		let o = await fetchSpecDocument(r, this.#i.connectionName, a, i);
		if (o.redirected) {
			let e = URL.parse(o.url);
			assertSecureUrl(o.url, this.#i.connectionName, `spec`, {
				allowLoopback: i,
				allowPrivateHosts: e !== null && e.origin === r.origin
			});
		}
		if (!o.ok) throw await o.body?.cancel(), Error(`OpenAPI connection "${this.#i.connectionName}" failed to fetch its spec from "${n}": HTTP ${o.status}.`);
		let s = await readBoundedText(o, 5242880, `OpenAPI connection "${this.#i.connectionName}" spec at "${n}" exceeds the 5242880-byte size limit.`);
		let c;
		try {
			c = parseSpecDocument(s);
		} catch (e) {
			throw Error(`OpenAPI connection "${this.#i.connectionName}" spec at "${n}" could not be parsed as JSON or YAML: ${String(e)}`);
		}
		if (!isObject$1(c)) throw Error(`OpenAPI connection "${this.#i.connectionName}" spec at "${n}" is not an OpenAPI document object.`);
		return c;
	}
	#u(e) {
		let t = e.paths;
		if (!isObject$1(t)) return [];
		let n = [];
		let r = /* @__PURE__ */ new Set();
		for (let [i, a] of Object.entries(t)) {
			if (!isObject$1(a)) continue;
			let t = isArray(a.parameters) ? a.parameters : [];
			for (let o of HTTP_METHODS) {
				let s = a[o];
				if (!isObject$1(s)) continue;
				let c = uniqueName(operationName(s, o, i), r);
				let l = isArray(s.parameters) ? s.parameters : [];
				let u = [...t, ...l];
				let { convert: d, defs: f } = createSchemaConverter(e);
				let p;
				let m;
				try {
					p = this.#f(e, u, d), m = this.#p(e, s.requestBody, u, d);
				} catch (e) {
					this.#s(c, e);
					continue;
				}
				n.push({
					toolName: c,
					operationId: declaredOperationId(s),
					method: o,
					pathTemplate: i,
					description: operationDescription(s),
					parameters: p,
					requestBody: m,
					inputSchema: buildInputSchema(p, m, f),
					outputSchema: this.#d(e, s),
					security: resolveSecurity(e, s)
				});
			}
		}
		return n;
	}
	#d(e, t) {
		let n = successResponseSchema(e, t);
		if (n === void 0) return;
		let { convert: r, defs: i } = createSchemaConverter(e);
		try {
			return parseJsonObject(buildOutputSchema(r(n), i));
		} catch {}
	}
	#f(e, t, n) {
		let r = [];
		for (let i of t) {
			let t = isObject$1(i) ? deref(e, i) : i;
			if (!isObject$1(t)) continue;
			let a = t.in;
			if (a !== `path` && a !== `query` && a !== `header` && a !== `cookie` || typeof t.name != `string` || a === `header` && OAS_RESERVED_HEADERS.has(t.name.toLowerCase())) continue;
			let o = this.#m(t, n);
			r.push({
				name: t.name,
				location: a,
				required: t.required === !0 || a === `path`,
				schema: o,
				description: typeof t.description == `string` ? t.description : void 0
			});
		}
		return r;
	}
	#p(e, t, n, r) {
		if (isObject$1(t)) {
			let n = deref(e, t);
			if (isObject$1(n) && isObject$1(n.content)) {
				let e = n.content;
				let t = `application/json` in e ? `application/json` : Object.keys(e)[0];
				if (t !== void 0) {
					let i = e[t];
					let a = isObject$1(i) && isObject$1(i.schema) ? r(i.schema) : {};
					return {
						required: n.required === !0,
						contentType: t,
						schema: a
					};
				}
			}
		}
		return this.#h(e, n, r);
	}
	#m(e, t) {
		if (isObject$1(e.schema)) return t(e.schema);
		let n = {};
		for (let t of SWAGGER_PARAMETER_SCHEMA_KEYS) e[t] !== void 0 && (n[t] = e[t]);
		return t(n);
	}
	#h(e, t, n) {
		for (let r of t) {
			let t = isObject$1(r) ? deref(e, r) : r;
			if (!isObject$1(t) || t.in !== `body`) continue;
			let i = isObject$1(t.schema) ? n(t.schema) : {};
			return {
				required: t.required === !0,
				contentType: `application/json`,
				schema: i
			};
		}
	}
	async #g(e, t, n, r) {
		let i = await resolveProvidedArguments({
			args: n,
			callId: r.callId,
			connection: this.#i,
			toolName: e.toolName
		});
		let a = await resolveHeaders(this.#i);
		let o = new Set(ALWAYS_PROTECTED_HEADERS);
		for (let e of Object.keys(a)) o.add(e.toLowerCase());
		let s = e.pathTemplate;
		let c = new URLSearchParams();
		let l = [];
		for (let t of e.parameters) {
			let n = i[t.name];
			if (n != null) {
				if (t.location === `path`) {
					let r = String(n);
					if (r === `.` || r === `..`) throw Error(`Path parameter "${t.name}" for tool "${e.toolName}" in connection "${this.#i.connectionName}" must not be "." or "..".`);
					s = s.replace(`{${t.name}}`, encodeURIComponent(r));
				} else if (t.location === `query`) appendQuery(c, t.name, n);
				else if (t.location === `cookie`) l.push(`${t.name}=${encodeURIComponent(String(n))}`);
				else {
					let r = t.name.toLowerCase();
					if (o.has(r)) continue;
					let i = String(n);
					if (!RFC7230_TOKEN_PATTERN.test(t.name)) throw Error(`Header parameter "${t.name}" for tool "${e.toolName}" in connection "${this.#i.connectionName}" is not a valid HTTP header token.`);
					if (HEADER_VALUE_FORBIDDEN_PATTERN.test(i)) throw Error(`Header parameter "${t.name}" for tool "${e.toolName}" in connection "${this.#i.connectionName}" contains invalid control characters.`);
					a[t.name] = i;
				}
			}
		}
		if (applySecurity(e.security, this.#i, a, c, l), l.length > 0) {
			let e = a.cookie ?? a.Cookie;
			delete a.Cookie, a.cookie = [e, ...l].filter((e) => !!e).join(`; `);
		}
		let u = new URL(function(e, t) {
			return `${e.endsWith(`/`) ? e.slice(0, -1) : e}${t.startsWith(`/`) ? t : `/${t}`}`;
		}(t, s));
		u.search = c.toString();
		let d;
		e.requestBody !== void 0 && i.body !== void 0 && (d = JSON.stringify(i.body), a[`content-type`] = e.requestBody.contentType);
		let { response: f, location: p } = await fetchWithinOrigin(u, {
			method: e.method.toUpperCase(),
			headers: a,
			body: d,
			signal: r?.abortSignal
		}, this.#i.connectionName);
		let m = {
			status: f.status,
			statusText: f.statusText,
			body: await readResponseBody(f, this.#i.connectionName)
		};
		return p !== void 0 && (m.location = p), m;
	}
};
const REDIRECT_STATUSES = /* @__PURE__ */ new Set([
	301,
	302,
	303,
	307,
	308
]);
async function fetchSpecDocument(e, t, n, r) {
	let i = e;
	let a = { accept: `application/json, application/yaml, text/yaml, */*` };
	for (let o = 0;; o += 1) {
		let s;
		try {
			s = await fetch(i.href, {
				headers: a,
				redirect: `manual`,
				signal: n
			});
		} catch (e) {
			throw Error(`OpenAPI connection "${t}" failed to fetch its spec from "${formatSanitizedUrl(i.href)}": ${String(e)}`);
		}
		let c = s.headers.get(`location`);
		if (!REDIRECT_STATUSES.has(s.status) || c === null) return s;
		await s.body?.cancel();
		let l = URL.parse(c, i.href);
		if (l === null) throw Error(`OpenAPI connection "${t}" spec redirect from "${formatSanitizedUrl(i.href)}" returned an invalid Location header.`);
		if (assertSecureUrl(l.href, t, `spec`, {
			allowLoopback: r,
			allowPrivateHosts: l.origin === e.origin
		}), o >= 10) throw Error(`OpenAPI connection "${t}" stopped after 10 redirects while fetching its spec from "${formatSanitizedUrl(e.href)}".`);
		i = l;
	}
}
async function fetchWithinOrigin(e, t, n) {
	let r = e;
	let i = t;
	for (let t = 0;; t++) {
		let a = await fetch(r, {
			...i,
			redirect: `manual`
		});
		let o = a.headers.get(`location`);
		if (!REDIRECT_STATUSES.has(a.status) || o === null) return { response: a };
		let s = URL.parse(o, r.href);
		if (s === null) return { response: a };
		if (s.origin !== e.origin) return {
			response: a,
			location: s.href
		};
		if (s.username !== `` || s.password !== ``) throw await a.body?.cancel(), Error(`OpenAPI connection "${n}" redirect URL must not include credentials.`);
		if (await a.body?.cancel(), t >= 10) throw Error(`OpenAPI connection "${n}" stopped after 10 redirects from "${e.origin}${e.pathname}", last to "${s.pathname}". The API may be redirecting in a loop.`);
		r = s, i = redirectedRequest(i, a.status);
	}
}
function redirectedRequest(e, t) {
	if (!(t === 303 && e.method !== `GET` && e.method !== `HEAD` || (t === 301 || t === 302) && e.method === `POST`)) return e;
	let n = Object.fromEntries(Object.entries(e.headers).filter(([e]) => e.toLowerCase() !== `content-type`));
	return {
		...e,
		method: `GET`,
		headers: n,
		body: void 0
	};
}
function appendQuery(e, t, n) {
	if (isArray(n)) for (let r of n) e.append(t, String(r));
	else e.append(t, String(n));
}
function formatSanitizedUrl(e) {
	let t = URL.parse(e);
	return t === null || t.origin === `null` ? `<invalid URL>` : `${t.origin}${t.pathname}`;
}
function assertSecureUrl(e, t, n, r) {
	let i = URL.parse(e);
	if (i === null) throw Error(`OpenAPI connection "${t}" has an invalid ${n} URL.`);
	if (i.username !== `` || i.password !== ``) throw Error(`OpenAPI connection "${t}" ${n} URL must not include credentials.`);
	let a = i.protocol === `https:`;
	let o = i.protocol === `http:` && isLoopbackHostname(i.hostname);
	if (!a && !o) throw Error(`OpenAPI connection "${t}" must use https for its ${n} (got "${i.protocol}//${i.host}").`);
	if (r.allowPrivateHosts !== !0 && isBlockedDestinationHost(i.hostname, { allowLoopback: r.allowLoopback })) throw Error(`OpenAPI connection "${t}" ${n} URL points to a blocked host ("${i.hostname}").`);
	return i;
}
async function readBoundedText(e, t, n) {
	let r = e.headers.get(`content-length`);
	if (r !== null) {
		let i = Number(r);
		if (Number.isFinite(i) && i > t) throw await e.body?.cancel(), Error(n);
	}
	if (e.body === null) {
		let r = new Uint8Array(await e.arrayBuffer());
		if (r.byteLength > t) throw Error(n);
		return utf8Decoder.decode(r);
	}
	let i = e.body.getReader();
	let a = [];
	let o = 0;
	try {
		for (;;) {
			let { done: e, value: r } = await i.read();
			if (e) break;
			if (r !== void 0 && r.byteLength !== 0) {
				if ((o += r.byteLength) > t) throw await i.cancel().catch(() => void 0), Error(n);
				a.push(r);
			}
		}
	} finally {
		i.releaseLock();
	}
	if (a.length === 0) return ``;
	if (a.length === 1) return utf8Decoder.decode(a[0]);
	let s = new Uint8Array(o);
	let c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return utf8Decoder.decode(s);
}
async function readResponseBody(e, t) {
	let n = await readBoundedText(e, 5242880, `OpenAPI connection "${t}" response body exceeds the 5242880-byte size limit.`);
	if (n.length === 0) return null;
	if (isJsonMediaType(e.headers.get(`content-type`) ?? ``)) try {
		return JSON.parse(n);
	} catch {
		return n;
	}
	return n;
}
var ConnectionRegistryImpl = class {
	#e = /* @__PURE__ */ new Map();
	#t;
	#n = /* @__PURE__ */ new Map();
	#r;
	#i;
	#a = /* @__PURE__ */ new Set();
	#o = !1;
	constructor(e, t) {
		this.#r = e, this.#t = e, this.#i = t;
	}
	async replaceDynamicConnections(e, t) {
		let { connections: n, dynamicPoolKeys: r } = this.#s(e, t);
		let i = new Map(this.#t.map((e) => [e.connectionName, e]));
		let a = new Map(n.map((e) => [e.connectionName, e]));
		let o = [];
		for (let [e, t] of this.#e) {
			let n = a.get(e);
			let s = this.#n.get(e);
			let c = r.get(e);
			(i.get(e) !== n || s !== c) && (s !== void 0 && s === c && n !== void 0 && t instanceof McpConnectionClient && t.canRefreshConnection ? t.setConnection(n) : (this.#e.delete(e), o.push(t)));
		}
		this.#t = n, this.#n = r, await Promise.allSettled(o.map((e) => this.#l(e, !0)));
	}
	#s(e, t) {
		let n = /* @__PURE__ */ new Map();
		let r = /* @__PURE__ */ new Map();
		let i = new Map(this.#r.map((e) => [e.connectionName, e]));
		for (let [a, o] of e) for (let e of o) {
			let o = n.get(e.connectionName);
			if (o !== void 0 && o !== a) throw Error(`Dynamic connection "${e.connectionName}" from resolver "${a}" collides with dynamic resolver "${o}". Namespace the map key manually.`);
			n.set(e.connectionName, a), i.set(e.connectionName, e);
			let s = dynamicPoolKeyFor(a, e, t?.get(e.connectionName));
			s !== void 0 && r.set(e.connectionName, s);
		}
		for (let e of n.keys()) assertNoNestedConnection(e, i.keys());
		return {
			connections: [...i.values()],
			dynamicPoolKeys: r
		};
	}
	getClient(e) {
		let t = this.#e.get(e);
		if (t !== void 0) return t;
		let n = this.#t.find((t) => t.connectionName === e);
		if (n === void 0) throw Error(`Connection "${e}" is not registered.`);
		let r = n.protocol === `openapi` ? new OpenApiConnectionClient(n) : this.#c(n);
		return this.#e.set(e, r), r;
	}
	getConnectionApproval(e) {
		return this.#t.find((t) => t.connectionName === e)?.approval;
	}
	getConnectionNames() {
		return this.#t.map((e) => e.connectionName);
	}
	getStaticConnectionNames() {
		return this.#r.map((e) => e.connectionName);
	}
	getConnections() {
		return this.#t;
	}
	async dispose() {
		this.#o = !0;
		let e = [...this.#e.values()];
		this.#e.clear(), await Promise.allSettled(e.map((e) => this.#l(e, !1)));
	}
	#c(e) {
		let t = this.#i;
		if (t === void 0 || this.#o) return new McpConnectionClient(e);
		if (this.#r.includes(e)) {
			let n = t.pool.acquire(t.scope, e, { catalogCache: t.catalogCache });
			return this.#a.add(n), n;
		}
		let n = this.#n.get(e.connectionName);
		if (n === void 0) return new McpConnectionClient(e, { catalogCache: t.catalogCache });
		let r = t.pool.acquire(t.scope, e, {
			catalogCache: t.catalogCache,
			key: n
		});
		return this.#a.add(r), r;
	}
	async #l(e, t) {
		e instanceof McpConnectionClient && this.#a.delete(e) ? await this.#i?.pool.release(e, { discard: t }) : await e.close();
	}
};
function dynamicPoolKeyFor(e, t, n) {
	if (t.protocol !== `mcp` || t.experimental_events !== void 0) return;
	let r = t.authorization;
	let i = r === void 0 ? null : typeof r == `function` ? `resolver` : {
		connector: r.vercelConnect?.connector ?? null,
		principalType: r.principalType
	};
	let a = Object.keys(t.toolCall?.providedArguments ?? {}).sort();
	return sha256Base64Url(JSON.stringify([
		e,
		t.connectionName,
		t.url,
		t.instanceId ?? null,
		n ?? null,
		i,
		function(e) {
			if (e === void 0) return null;
			if (typeof e == `function`) return {
				dynamic: `fn`,
				static: []
			};
			let t = [];
			let n = [];
			for (let [r, i] of Object.entries(e)) {
				let e = r.toLowerCase();
				typeof i == `string` ? t.push([e, i]) : n.push(e);
			}
			return t.sort(([e], [t]) => e < t ? -1 : +(e > t)), n.sort(), {
				dynamic: n,
				static: t
			};
		}(t.headers),
		t.forwardPrincipal === !0,
		t.protocolVersionDiscovery ?? null,
		t.skills === !0,
		a
	])).slice(0, 22);
}
function assertNoNestedConnection(e, t) {
	for (let n of t) {
		if (n === e) continue;
		let [t, r] = n.length < e.length ? [e, n] : [n, e];
		assertNotConnectionOwned({
			connectionNames: [r],
			name: t,
			remedy: `Rename the dynamic connection "${e}".`,
			subject: `Connection`
		});
	}
}
const resolvedConnectionCache = /* @__PURE__ */ new WeakMap();
const connectionsLayer = {
	id: `eve.connections`,
	install: installDynamicConnections,
	label: `the agent's connections`,
	resolveTools: async (e, t) => {
		let n = await t();
		if (e.where.metadataOnly === !0) {
			let t = function(e) {
				let t = e.get(ConnectionRegistryKey);
				let n = new Set(t instanceof ConnectionRegistryImpl ? t.getStaticConnectionNames() : t?.getConnectionNames() ?? []);
				let r = /* @__PURE__ */ new Map();
				for (let e of t?.getConnections() ?? []) n.has(e.connectionName) && r.set(e.connectionName, e);
				for (let { live: t, slot: n } of slotsOf(e, `connection`)) {
					let e = t;
					if (e !== void 0) {
						for (let t of e) r.set(t.connectionName, t);
						continue;
					}
					let i = Array.isArray(n.value) ? n.value : [];
					for (let e of i) {
						if (typeof e != `object` || !e) continue;
						let t = e;
						typeof t.name == `string` && r.set(t.name, {
							connectionName: t.name,
							description: typeof t.description == `string` ? t.description : ``,
							logicalPath: ``,
							protocol: t.protocol === `openapi` ? `openapi` : `mcp`,
							sourceId: ``,
							sourceKind: `module`,
							url: typeof t.url == `string` ? t.url : ``
						});
					}
				}
				return [...r.values()];
			}(e.container);
			return {
				...n,
				connections: t,
				...t.length > 0 && { lazySource: createConnectionLazySource(t, e.container.get(ConnectionRegistryKey), e.container, n.agentApproval) }
			};
		}
		await installDynamicConnections(e.container);
		let r = e.container.get(ConnectionRegistryKey);
		let i = r?.getConnections() ?? [];
		return {
			...n,
			connections: i,
			...i.length > 0 && { lazySource: createConnectionLazySource(i, r, e.container, n.agentApproval) }
		};
	}
};
function connectionLayer(e, t) {
	let n = authoredEvaluate(e.evaluate);
	return dynamicLayer({
		id: `connection:${e.extensionNamespace ?? ``}:${e.slug}`,
		label: e.logicalPath
	}, (e) => n(e), {
		finalize: (n, r) => {
			let i = namedEntries(e, n, CONNECTIONS).map(({ entry: t, name: n }) => function(e, t) {
				let build = () => {
					let n = resolveDynamicConnectionValue(e, t);
					let r = parseJsonValue(function(e) {
						let t = e.authorization;
						let n = typeof t == `object` && t ? t.principalType : void 0;
						return {
							...e.description !== `` && { description: e.description },
							name: e.connectionName,
							protocol: e.protocol,
							url: e.url,
							...e.instanceId !== void 0 && { instanceId: e.instanceId },
							...n !== void 0 && { principalType: n }
						};
					}(n));
					let i = canonicalJson(r);
					let a = [r];
					return {
						canonicalTarget: i,
						resolved: n,
						slotDigest: digestCanonicalList([i]),
						slotValue: a,
						targetValue: r
					};
				};
				if (typeof e != `object` || !e) return build();
				let n = `${t.sourceId}\0${t.exportName ?? ``}\0${t.logicalPath}\0${t.connectionName}`;
				let r = resolvedConnectionCache.get(e);
				let i = r?.get(n);
				if (i !== void 0) return i;
				let a = build();
				return r === void 0 && resolvedConnectionCache.set(e, r = /* @__PURE__ */ new Map()), r.size >= 16 && r.delete(r.keys().next().value), r.set(n, a), a;
			}(t, {
				connectionName: n,
				exportName: e.exportName,
				logicalPath: e.logicalPath,
				sourceId: e.sourceId,
				sourceKind: `module`
			}));
			let a = i.map((e) => e.resolved);
			if (function(e, t, n, r) {
				let i = [...r === void 0 ? (() => {
					let t = e.get(SessionAgentKey);
					let n = t?.roster({}).remote;
					return [
						...Object.keys(t?.config?.tools ?? {}),
						...n?.subagentsByName.keys() ?? [],
						...n?.dynamicResolvers.map((e) => e.name) ?? []
					];
				})() : r.staticEntryNames, ...dynamicToolNames(e)];
				let a = t.map((e) => e.connectionName);
				for (let e of i) assertNotConnectionOwned({
					connectionNames: a,
					name: e,
					remedy: `Rename it, or the dynamic connection that "${n.logicalPath}" returned.`,
					subject: `Tool or subagent`
				});
			}(r, a, e, t), i.length === 0) return null;
			if (i.length === 1) {
				let e = i[0];
				return {
					digest: e.slotDigest,
					live: a,
					value: e.slotValue
				};
			}
			return {
				digest: digestCanonicalList(i.map(({ canonicalTarget: e }) => e)),
				live: a,
				value: i.map((e) => e.targetValue)
			};
		},
		tools: (e) => e
	});
}
async function installDynamicConnections(e) {
	let t = e.get(ConnectionRegistryKey);
	t instanceof ConnectionRegistryImpl && await t.replaceDynamicConnections(new Map(slotsOf(e, `connection`).map(({ id: e, live: t }) => [e, t ?? []])), dynamicConnectionVersions(e));
}
const CONNECTIONS = {
	is: (e) => readStampedConnectionProtocol(e) !== void 0,
	made: `defineMcpClientConnection() or defineOpenAPIConnection()`,
	noun: `connection`,
	pattern: CONNECTION_SLUG_PATTERN,
	rule: `Expected lowercase ASCII letters, digits, and dashes only, starting with a letter, up to 64 characters.`
};
function createMemoryInstrumentation(e) {
	return { async execute(t, n) {
		let { hooks: r, rootSessionId: i, traceSessionId: a } = e.resolveContext();
		let o = {
			...t,
			rootSessionId: i,
			traceSessionId: a,
			sessionId: e.sessionId
		};
		await r.publish({
			...o,
			type: `memory.operation.started`
		});
		try {
			let t = await e.runInContext({
				...o,
				type: `memory.operation`
			}, n);
			return await r.publish({
				outcome: `completed`,
				...o,
				outputRecords: t.outputRecords,
				recordCount: t.recordCount,
				type: `memory.operation.settled`
			}), t.value;
		} catch (e) {
			throw await r.publish({
				outcome: `failed`,
				...o,
				error: e,
				type: `memory.operation.settled`
			}), e;
		}
	} };
}
async function instrumentMemoryOperation(e, t, n) {
	return e === void 0 ? (await n()).value : await e.execute(typeof t == `function` ? t() : t, n);
}
function defaultNamespace(e) {
	let t = resolveVercelProjectIdFromEnvironment();
	if (t === void 0) return JSON.stringify([
		`eve-memory-default-namespace-v1`,
		`local`,
		createHash(`sha256`).update(e.appRoot).digest(`base64url`),
		e.node,
		e.slot
	]);
	let n = process.env.VERCEL_TARGET_ENV?.trim() || process.env.VERCEL_ENV?.trim() || `production`;
	let r = n === `preview` ? process.env.VERCEL_GIT_COMMIT_REF?.trim() || process.env.VERCEL_DEPLOYMENT_ID?.trim() || process.env.VERCEL_URL?.trim() || `unknown-preview` : null;
	let i = process.env["EVE_INTERNAL_AGENT_WORKSPACE_MEMBER"] === `1` ? normalizePublicRoutePrefix(process.env["EVE_PUBLIC_ROUTE_PREFIX"]) : void 0;
	return JSON.stringify([
		`eve-memory-default-namespace-v1`,
		`vercel`,
		t,
		n,
		r,
		...i === void 0 ? [] : [i],
		e.node,
		e.slot
	]);
}
function createMemoryScope(e) {
	var t;
	(function(e) {
		if (e.trim().length === 0) throw Error(`Memory namespace must be non-empty.`);
		if (utf8Bytes(e) > 1024) throw Error(`Memory namespace exceeds 1024 UTF-8 bytes.`);
	})(e.namespace), function(e) {
		let t = Array.isArray(e) ? e : [e];
		if (Array.isArray(e) && t.length > 16) throw Error(`Memory scope tuple exceeds 16 components.`);
		if (t.length === 0) throw Error(`Memory scope tuple must not be empty.`);
		for (let [e, n] of t.entries()) {
			if (typeof n != `string` || n.trim().length === 0) throw Error(`Memory scope component ${e} must be a non-empty string.`);
			if (utf8Bytes(n) > 1024) throw Error(`Memory scope component ${e} exceeds 1024 UTF-8 bytes.`);
		}
	}(e.scope);
	let n = encodeScalar(`namespace`, e.namespace);
	let r = typeof (t = e.scope) == `string` ? encodeScalar(`scope-scalar`, t) : Buffer.concat([
		Buffer.from(`scope-tuple-v1\0`),
		uint32(t.length),
		...t.map((e) => lengthPrefix(Buffer.from(e, `utf8`)))
	]);
	if (n.byteLength + r.byteLength > 4096) throw Error(`Memory slot "${e.slot}" namespace and scope encoding exceeds 4096 UTF-8 bytes.`);
	let i = digest(`memns1_`, n);
	let a = digest(`memscope1_`, r);
	let o = Buffer.concat([
		Buffer.from(`eve-memory-composite-v1\0`),
		lengthPrefix(Buffer.from(i)),
		lengthPrefix(Buffer.from(a))
	]);
	return Object.freeze({
		key: digest(`memscope1_`, o),
		namespace: e.namespace,
		value: Array.isArray(e.scope) ? Object.freeze([...e.scope]) : e.scope
	});
}
function validateMemoryRecallResult(e, t) {
	if (e == null) return [];
	if (typeof e != `object` || Array.isArray(e)) throw Error(`Memory slot "${t}" recall() must return { messages }, null, or undefined.`);
	let n = Object.keys(e).filter((e) => e !== `messages`);
	if (n.length > 0) throw Error(`Memory slot "${t}" recall() returned unknown key(s): ${n.join(`, `)}.`);
	if (!Array.isArray(e.messages)) throw Error(`Memory slot "${t}" recall().messages must be an array.`);
	let r = /* @__PURE__ */ new Set();
	return e.messages.map((e, n) => {
		if (typeof e != `object` || !e || Array.isArray(e)) throw Error(`Memory slot "${t}" recall message ${n} must be an object.`);
		let i = Object.keys(e).filter((e) => e !== `content` && e !== `id`);
		if (i.length > 0) throw Error(`Memory slot "${t}" recall message ${n} has unknown key(s): ${i.join(`, `)}.`);
		if (typeof e.content != `string` || e.content.trim().length === 0) throw Error(`Memory slot "${t}" recall message ${n} content must be non-blank.`);
		if (e.id === void 0) return Object.freeze({ content: e.content });
		if (typeof e.id != `string` || e.id.length === 0) throw Error(`Memory slot "${t}" recall message ${n} id must be non-empty.`);
		if (utf8Bytes(e.id) > 1024) throw Error(`Memory slot "${t}" recall message ${n} id exceeds 1024 UTF-8 bytes.`);
		if (r.has(e.id)) throw Error(`Memory slot "${t}" recall() returned duplicate id "${e.id}".`);
		return r.add(e.id), Object.freeze({
			content: e.content,
			itemKey: digest(`memitem1_`, encodeScalar(`item`, e.id))
		});
	});
}
function encodeScalar(e, t) {
	return Buffer.concat([Buffer.from(`${e}-v1\0`), lengthPrefix(Buffer.from(t, `utf8`))]);
}
function lengthPrefix(e) {
	return Buffer.concat([uint32(e.byteLength), e]);
}
function uint32(e) {
	let t = Buffer.allocUnsafe(4);
	return t.writeUInt32BE(e), t;
}
function digest(e, t) {
	return `${e}${createHash(`sha256`).update(t).digest(`base64url`)}`;
}
function utf8Bytes(e) {
	return Buffer.byteLength(e, `utf8`);
}
const log$4 = createLogger(`memory`);
const instrumentations = /* @__PURE__ */ new WeakMap();
function bindMemoryInstrumentation(e, t) {
	t === void 0 ? instrumentations.delete(e) : instrumentations.set(e, t);
}
const neverAborted = new AbortController().signal;
const EMPTY_RECALL_STATE = {
	batches: [],
	cleared: null,
	compacted: null,
	scope: ``
};
const stepRecallCache = /* @__PURE__ */ new WeakMap();
function activeContainer() {
	let e = activeAlsContext();
	return e instanceof ContextContainer ? e : void 0;
}
function principalKeyOf(e) {
	return e == null ? `` : JSON.stringify(e);
}
function createMemoryHarness(e, t) {
	let n = `memory:${e.slot}:recall`;
	let r = e.supersede === `append`;
	let i = defineState(`eve/memory:${e.slot}:recall`, () => EMPTY_RECALL_STATE);
	let a = /* @__PURE__ */ new WeakMap();
	let evaluateRecallFor = async (i, a, o, s) => {
		var c;
		let l = readDefinitionsState(i);
		let u = l.latest;
		let d = l.revision ?? ``;
		let f = u[`turn.started`] ?? null;
		if (f === null) return EMPTY_RECALL_STATE;
		let p = u[`context.settled:clear`] ?? null;
		let m = r ? u[`context.settled:compaction`] ?? null : null;
		let h = r && m !== null && s.compacted !== m ? {
			...s,
			batches: latestBatches(s.batches),
			compacted: m
		} : s;
		let g = principalOf(a);
		let _ = principalKeyOf(g);
		let v = (a.session.auth.steeredBy ?? []).map(principalKeyOf).sort().join(`,`);
		let y = typeof e.scope == `string` ? e.scope : `fn`;
		let b = `${d}:${e.namespace ?? ``}:${y}:${r ? `append` : `replace`}`;
		let x = `${n}:${b}:${f}:${p ?? ``}:${m ?? ``}:${_}:${v}`;
		let S = ((c = stepRecallCache.get(i)) === void 0 && (c = /* @__PURE__ */ new Map(), stepRecallCache.set(i, c)), c);
		let C = S.get(x);
		if (C !== void 0) return C;
		if (h.turn === f && h.cleared === p && (!r || (h.compacted ?? null) === m) && principalKeyOf(h.principal) === _ && (h.steeredBy ?? ``) === v && h.configKey === b) return S.set(x, h), h;
		let w = await o();
		let T = await recallOnce(e, {
			...a,
			history: w
		}, p, t);
		let E = T === null ? {
			batches: [],
			cleared: p,
			compacted: m,
			configKey: b,
			principal: g,
			scope: ``,
			steeredBy: v,
			turn: f
		} : {
			...accumulate(h.batches.length > 0 ? h : null, T, validateMemoryRecallResult(T.result, e.slot), r),
			callerScoped: T.callerScoped,
			cleared: p,
			compacted: m,
			configKey: b,
			principal: g,
			steeredBy: v,
			turn: f
		};
		let D = JSON.parse(JSON.stringify(E));
		return a.abortSignal.aborted || S.set(x, D), D;
	};
	return defineHarness({
		call: async (e, t) => {
			let n = await t();
			let r = activeContainer();
			if (r !== void 0) {
				let e = a.get(r);
				e !== void 0 && e !== i.get() && i.update(() => e), a.delete(r);
			}
			return n;
		},
		...e.provider.capture?.[`compaction.requested`] !== void 0 && { compact: async (n, r) => {
			let i = activeContainer();
			let a = !1;
			let o;
			let s = !1;
			let runCapture = async () => {
				if (s) throw o;
				if (!(a || i === void 0)) {
					a = !0;
					try {
						await captureBeforeCompaction(e, {
							container: i,
							history: toAiSdkMessages(await n.getHistory()),
							signal: n.abortSignal
						}, {
							changeId: n.changeId ?? ``,
							usageInputTokens: n.triggerInputTokens ?? null
						}, t);
					} catch (e) {
						throw s = !0, o = e, e;
					}
				}
			};
			let c = i === void 0 ? void 0 : onBeforeCompactionCall(i, runCapture);
			let l;
			try {
				l = await r();
			} finally {
				c?.();
			}
			if (s) throw o;
			if (l === void 0) return l;
			let u = await n.getHistory();
			return l === u || JSON.stringify(l) === JSON.stringify(u) || await runCapture(), l;
		} },
		...e.provider.capture?.[`turn.completed`] !== void 0 && { on: { "turn.settled": async (n, r) => {
			if (n.data.outcome !== `completed`) return;
			let i = activeContainer();
			i !== void 0 && await captureTurn(e, {
				container: i,
				history: toAiSdkMessages(await r.getHistory()),
				signal: neverAborted
			}, t);
		} } },
		request: async (n, o) => {
			if (n.purpose !== `turn`) return await o();
			let s = activeContainer();
			if (s === void 0) return await o();
			let c = s.get(TurnContextEvaluatedKey);
			let l = readDefinitionsState(s).latest;
			let u = l[`turn.started`] ?? null;
			let d = i.get();
			let f = {
				abortSignal: n.abortSignal ?? neverAborted,
				channel: n.channel,
				conversation: n.conversation,
				ctx: s,
				session: n.session
			};
			let p = c !== void 0 && c === n.turn?.id && d.turn !== u;
			let m;
			let h;
			if (p) {
				let [n, i] = await Promise.all([o(), d.batches.length > 0 ? resolveTrackedMemoryScope(e, f, t) : Promise.resolve(null)]);
				m = n;
				let a = l[`context.settled:clear`] ?? null;
				if (i === null || i.scope.key !== d.scope || d.cleared !== a) return m;
				let s = r ? l[`context.settled:compaction`] ?? null : null;
				h = {
					...r && s !== null && d.compacted !== s ? {
						...d,
						batches: latestBatches(d.batches),
						compacted: s
					} : d,
					...i.callerScoped && { callerScoped: !0 }
				};
			} else [m, h] = await Promise.all([o(), evaluateRecallFor(s, f, async () => toAiSdkMessages(await n.getHistory()), d)]), a.set(s, h);
			if (h.batches.length === 0 || h.callerScoped === !0 && ((n.session.auth.steeredBy ?? []).length > 0 || principalKeyOf(h.principal) !== principalKeyOf(principalOf(f)))) return m;
			let g = h.batches.flatMap(({ delimited: t, messages: n, turnId: i }) => n.map(({ content: n, id: a }) => ({
				message: createFrameworkUserMessage(`memory.load`, formatRecalledMemoryMessage({
					append: r,
					content: n,
					delimited: t,
					itemId: a,
					slot: e.slot
				})),
				turnId: i
			})));
			if (g.length === 0) return m;
			let _ = placeAnchored(toAiSdkMessages(m.messages), g);
			return {
				...m,
				messages: fromAiSdkMessages(_)
			};
		},
		turnContext: async (e, t) => {
			let n = activeContainer();
			let r = t();
			if (n === void 0) return await r;
			let a = {
				abortSignal: e.abortSignal ?? neverAborted,
				channel: e.channel,
				conversation: e.conversation,
				ctx: n,
				session: e.session
			};
			let [o, s] = await Promise.all([r, evaluateRecallFor(n, a, async () => toAiSdkMessages(await e.getHistory()), i.get())]);
			return i.update(() => s), o;
		}
	});
}
function memoryLayer(e, t) {
	return {
		definition: createMemoryHarness(e, t).layers[0],
		id: `memory:${e.slot}:recall`,
		label: e.logicalPath
	};
}
async function captureTurn(e, t, n) {
	let r = e.provider.capture[`turn.completed`];
	let i = t.container;
	let a = requireHistory(t.history, e.logicalPath);
	let o = activeTurn(a, i);
	let s = commitScopeContext(t);
	let c = await resolveTrackedMemoryScope(e, s, n);
	if (c === null || c.callerScoped && (s.session.auth.steeredBy ?? []).length > 0) return;
	let { scope: l } = c;
	let u = operationId(sessionIdOf(i), e.slot, `turn.completed`, o);
	try {
		await instrumentMemoryOperation(instrumentations.get(i), {
			idempotencyKey: u,
			operationName: `upsert_memory`,
			phase: `turn.completed`,
			slot: e.slot,
			storeId: l.key,
			turnId: o.id
		}, async () => (await r({
			...buildCallbackContext(),
			abortSignal: t.signal,
			memory: {
				scope: l,
				slot: e.slot
			},
			messages: a,
			operationId: u,
			turn: o
		}), { value: void 0 }));
	} catch (t) {
		log$4.error(`Completed-turn memory capture failed.`, {
			error: t,
			slot: e.slot
		});
	}
}
async function recallOnce(e, t, n, r) {
	let i = requireHistory(t.history, e.logicalPath);
	let a = activeTurn(i, t.ctx);
	let o = await resolveTrackedMemoryScope(e, t, r);
	if (o === null || o.callerScoped && (t.session.auth.steeredBy ?? []).length > 0) return null;
	let { scope: s } = o;
	let c = operationId(t.session.id, e.slot, `turn.started`, a);
	let l = await instrumentMemoryOperation(instrumentations.get(t.ctx), {
		idempotencyKey: c,
		operationName: `search_memory`,
		phase: `turn.started`,
		slot: e.slot,
		storeId: s.key,
		turnId: a.id
	}, async () => {
		let n = await e.provider.recall[`turn.started`]({
			...buildCallbackContext(),
			abortSignal: t.abortSignal,
			memory: {
				scope: s,
				slot: e.slot
			},
			messages: i,
			operationId: c,
			turn: a
		});
		let r = (n?.messages ?? []).map((e) => e.id === void 0 ? { content: e.content } : {
			content: e.content,
			id: e.id
		});
		return {
			outputRecords: r,
			recordCount: r.length,
			value: n
		};
	});
	return {
		callerScoped: o.callerScoped,
		cleared: n,
		result: l ?? null,
		scope: s.key,
		turnId: a.id
	};
}
function commitScopeContext(e) {
	let t = buildCallbackContext();
	return {
		abortSignal: e.signal,
		channel: channelOf$1(e.container),
		...t.conversation !== void 0 && { conversation: t.conversation },
		ctx: e.container,
		session: {
			auth: t.session.auth,
			id: t.session.id
		}
	};
}
async function captureBeforeCompaction(e, t, n, r) {
	let i = e.provider.capture[`compaction.requested`];
	let a = t.container;
	try {
		let o = requireHistory(t.history, e.logicalPath);
		let s = commitScopeContext(t);
		let c = await resolveTrackedMemoryScope(e, s, r);
		if (c === null || c.callerScoped && (s.session.auth.steeredBy ?? []).length > 0) return;
		let { scope: l } = c;
		let u = activeTurnIdOf(currentProjection(a)) === void 0 ? null : activeTurn(o, a);
		let d = [
			`eve-memory-operation-v1`,
			sessionIdOf(a),
			`compaction.requested`,
			n.changeId,
			e.slot
		].join(`:`);
		await instrumentMemoryOperation(instrumentations.get(a), {
			idempotencyKey: d,
			operationName: `upsert_memory`,
			phase: `compaction.requested`,
			slot: e.slot,
			storeId: l.key,
			...u !== null && { turnId: u.id }
		}, async () => (await i({
			...buildCallbackContext(),
			abortSignal: t.signal,
			compaction: {
				modelId: r?.compactionModelId ?? a.get(SessionAgentKey)?.settings.compaction?.model?.id ?? effectiveModelId(a) ?? r?.defaultModelId ?? configuredModelIdOf(a.get(SessionAgentKey)?.config?.model) ?? `unknown`,
				usageInputTokens: n.usageInputTokens
			},
			memory: {
				scope: l,
				slot: e.slot
			},
			messages: o,
			operationId: d,
			turn: u
		}), { value: void 0 }));
	} catch (t) {
		throw log$4.error(`Memory capture before compaction failed; the compaction fails.`, {
			error: t,
			slot: e.slot
		}), t;
	}
}
function accumulate(e, t, n, r = !1) {
	let i = e?.batches !== void 0 && e.cleared === t.cleared && e.scope === t.scope ? e.batches : [];
	let a = i.some(({ delimited: e, turnId: n }) => n === t.turnId && e !== !0);
	let o = i.filter(({ turnId: e }) => e !== t.turnId);
	let s = /* @__PURE__ */ new Map();
	for (let e of o) for (let t of e.messages) t.id !== void 0 && s.set(t.id, t.content);
	let c = n.filter(({ content: e, itemKey: t }) => t === void 0 || s.get(t) !== e).map(({ content: e, itemKey: t }) => t === void 0 ? { content: e } : {
		content: e,
		id: t
	});
	return c.length > 0 && o.push(a ? {
		messages: c,
		turnId: t.turnId
	} : {
		delimited: !0,
		messages: c,
		turnId: t.turnId
	}), {
		batches: r ? o : latestBatches(o),
		cleared: t.cleared,
		scope: t.scope
	};
}
function latestBatches(e) {
	let t = /* @__PURE__ */ new Set();
	let n = [];
	for (let r = e.length - 1; r >= 0; r--) {
		let i = e[r];
		let a = i.messages.filter(({ id: e }) => e === void 0 || !t.has(e) && (t.add(e), !0));
		a.length > 0 && n.push({
			...i,
			messages: a
		});
	}
	return n.reverse();
}
function formatRecalledMemoryMessage(e) {
	let t = e.append && e.itemId !== void 0 ? `Memory record ${e.slot}/${e.itemId}. Use only the latest version of this record.

${e.content}` : e.content;
	if (!e.delimited) return t;
	let n = t.replaceAll(/<\/recalled_memory/gi, (e) => `<\\/${e.slice(2)}`);
	return `<recalled_memory slot="${e.slot}">
${n}
</recalled_memory>`;
}
async function resolveTrackedMemoryScope(e, t, n) {
	let { used: r, value: i } = typeof e.scope == `function` ? await trackPrincipalScope(() => e.scope({
		abortSignal: t.abortSignal,
		channel: t.channel,
		...t.conversation !== void 0 && { conversation: t.conversation },
		session: {
			auth: t.session.auth,
			id: t.session.id
		}
	})) : {
		used: !1,
		value: e.scope
	};
	if (i === null) return disabled(e.slot, `scope`);
	let a = typeof process < `u` && typeof process.cwd == `function` ? process.cwd() : ``;
	let o = {
		appRoot: n?.appRoot ?? t.ctx.get(SessionAgentKey)?.appRoot ?? a,
		node: n?.nodeId ?? runtimeNodeId(t.ctx.get(SessionAgentKey) ?? {}),
		slot: e.slot
	};
	let s = e.namespace === void 0 ? defaultNamespace(o) : typeof e.namespace == `function` ? await e.namespace(o) : e.namespace;
	return s === null ? disabled(e.slot, `namespace`) : {
		callerScoped: r,
		scope: createMemoryScope({
			namespace: s,
			scope: i,
			slot: e.slot
		})
	};
}
function disabled(e, t) {
	return isEveDevEnvironment() && log$4.info(`Memory slot is disabled for this operation`, {
		resolver: t,
		slot: e
	}), null;
}
function principalOf(e) {
	return e.session.auth.current;
}
function activeTurn(e, t) {
	let n = currentProjection(t);
	let r = activeTurnIdOf(n) ?? latestTurnIdOf(n) ?? ``;
	let { sequence: i } = turnCoordinatesOf(n, r);
	let a = e.length;
	for (; a > 0 && e[a - 1].role !== `user`;) --a;
	let o = a;
	for (; o > 0 && e[o - 1].role === `user`;) --o;
	return Object.freeze({
		id: r,
		input: Object.freeze(e.slice(o, a)),
		sequence: i
	});
}
function operationId(e, t, n, r) {
	return [
		`eve-memory-operation-v1`,
		e,
		String(r.sequence),
		r.id.length === 0 ? `standalone` : r.id,
		n,
		t
	].join(`:`);
}
function memoryToolsLayer(e, t) {
	return toolsLayer({
		logicalPath: `tools/${e.slot}.ts`,
		slug: e.slot
	}, (n) => memoryTools(e, n, t));
}
async function memoryTools(e, t, n) {
	let r = typeof n == `string` ? { nodeId: n } : n;
	let { provider: i, slot: a } = e;
	if (i.tools === void 0) return null;
	let o = readDefinitionsState(t.ctx).latest[`turn.started`] ?? null;
	let s = t.session.auth.steeredBy;
	let c = await t.memo({
		principal: principalOf(t),
		turn: o,
		...s !== void 0 && s.length > 0 && { steeredBy: s }
	}, () => resolveTrackedMemoryScope(e, t, r));
	if (c === null) return null;
	let { callerScoped: l, scope: u } = c;
	let d = {
		abortSignal: t.abortSignal,
		channel: t.channel,
		memory: {
			scope: u,
			slot: a
		},
		session: t.session
	};
	t.conversation !== void 0 && (d.conversation = t.conversation);
	let f = await i.tools(d);
	if (f === null) return null;
	if (typeof f != `object` || Array.isArray(f)) throw Error(`Memory slot "${a}" provider.tools() must return a tool map or null.`);
	return Object.fromEntries(Object.entries(f).map(([t, n]) => {
		let r = `${a}__${t}`;
		if (!isBrandedToolEntry(n)) throw Error(`Memory provider tool "${r}" must be created with defineTool().`);
		let i = e.description === void 0 ? n.description : `${e.description}

${n.description}`;
		return [r, {
			...n,
			description: i,
			execute(e, t) {
				if (l && steeredModelCall()) throw Error(turnSteeredMessage(`memory "${a}"`));
				return recordMemoryToolStore(u.key, a), n.execute(e, t);
			}
		}];
	}));
}
async function resolveEveDynamicModel(e, t, n) {
	let r = await resolveRuntimeModelSelection({
		defaults: n,
		durability: `live`,
		modelMetadata: t.modelMetadata,
		selection: e
	});
	let i = r.model === void 0 ? { reference: r.reference } : {
		model: r.model,
		reference: r.reference
	};
	let a = i.model;
	return {
		choice: i,
		...a !== void 0 && (!shouldMockAuthoredRuntimeModels() || isMockModel(a)) && { live: i }
	};
}
const PARENT_MODEL_SLOT = {
	id: `eve.model.parent`,
	label: `the model the session was given`
};
function parentModelLayerFor(e) {
	return {
		...PARENT_MODEL_SLOT,
		resolveModel: async (t, n) => {
			if (t.where.model?.purpose === `compaction`) {
				let e = t.container.get(DynamicSubagentAgentConfigKey)?.compaction?.model;
				return e === void 0 ? await n() : { reference: e };
			}
			let r = givenModel(t.container);
			return r === void 0 ? await n() : r.sourceModelResolver === !0 ? await resolveParentModelResolver(t, r, e) ?? { reference: r } : { reference: r };
		}
	};
}
async function resolveParentModelResolver(e, t, n) {
	let r = await evaluateDynamic(e, PARENT_MODEL_SLOT, async (r) => {
		let i = e.container.get(SessionAgentKey);
		let a = n?.modelMetadata ?? i?.modelMetadata;
		if (a === void 0) throw new DynamicModelSelectionError(Error(`Cannot resolve agent({ models }) resolver for "${t.id}" without model metadata.`));
		let o = i?.tools;
		let s = function(e, t) {
			let n = t.source;
			let r = e.find((e) => n !== void 0 && e.sourceId === n.sourceId && e.exportName === n.exportName && e.logicalPath === n.logicalPath)?.agentToolModels;
			if (r?.kind !== `resolver`) throw Error(`The agent({ models }) resolver this session chose for "${t.id}" is no longer a resolver function in "${n?.logicalPath ?? `the agent tool`}".`);
			return r.resolve;
		}(n?.tools ?? o ?? [], t);
		let c = {
			model: t.id,
			reasoning: t.reasoning ?? `provider-default`,
			...t.contextWindowTokens !== void 0 && { modelContextWindowTokens: t.contextWindowTokens }
		};
		let l = await authoredEvaluate((e) => s(c, e))(r);
		if (l == null) return { value: null };
		try {
			let { choice: e, live: n } = await resolveEveDynamicModel(l, { modelMetadata: a }, {
				contextWindowTokens: t.contextWindowTokens,
				id: t.id,
				reasoning: t.reasoning
			});
			return {
				...n !== void 0 && { live: n },
				value: parseJsonValue({ reference: e.reference })
			};
		} catch (e) {
			throw new DynamicModelSelectionError(e);
		}
	}, { choosesModel: !0 });
	let i = r?.value;
	if (i != null) return r?.live ?? { reference: i.reference };
}
function dynamicModelSlotLayer(e, t, n) {
	return dynamicLayer(e, async (e) => {
		let r = await t(e);
		try {
			let { choice: e, live: t } = await n(r);
			return {
				...t !== void 0 && { live: t },
				value: parseJsonValue({ reference: e.reference })
			};
		} catch (e) {
			throw new DynamicModelSelectionError(e);
		}
	}, {
		choosesModel: !0,
		model: async (e, t) => {
			let n = t?.value;
			return n == null ? await e() : t?.live ?? { reference: n.reference };
		}
	});
}
function settingsOf(e) {
	let t;
	return {
		compaction: {
			model: e.compactionModel,
			thresholdPercent: e.compactionThresholdPercent
		},
		eagerToolExecution: e.eagerToolExecution,
		limits: {
			sessionTimeoutMs: e.sessionTimeoutMs,
			get sessionUsage() {
				if (t === void 0) {
					let n = e.sessionUsage?.();
					t = { limit: n === !1 ? () => !1 : n };
				}
				return t.limit;
			}
		},
		modelCallsPerStep: e.modelCallsPerStep,
		reasoning: e.reasoning,
		retention: e.retention,
		workflowVm: e.workflowVm
	};
}
function defineInstructions(e) {
	return Object.assign(e, { [INSTRUCTIONS_BRAND]: !0 }), e;
}
function createSessionAgent(e) {
	let t;
	let n;
	let r;
	return {
		adapters: e.adapters,
		...e.appRoot !== void 0 && { appRoot: e.appRoot },
		...e.channels !== void 0 && { channels: e.channels },
		...e.config !== void 0 && { config: e.config },
		...e.configResolver !== void 0 && { configResolver: e.configResolver },
		connections: e.connections,
		delegates: e.delegates,
		...e.hostMetadata !== void 0 && { hostMetadata: e.hostMetadata },
		...e.modelMetadata !== void 0 && { modelMetadata: e.modelMetadata },
		...e.resolveModel !== void 0 && { resolveModel: e.resolveModel },
		...e.source !== void 0 && { source: e.source },
		harness: () => {
			if (r === void 0) {
				let t = e.harness();
				r = t, t.catch(() => {
					r === t && (r = void 0);
				});
			}
			return r;
		},
		roster: e.roster,
		revision: e.revision,
		sandbox: e.sandbox,
		get id() {
			return e.id();
		},
		get name() {
			return e.name?.();
		},
		get nodeId() {
			return e.nodeId?.();
		},
		get reference() {
			return t ??= e.reference();
		},
		get settings() {
			return n ??= e.settings();
		}
	};
}
function agentSessionOwner(e) {
	switch (e.kind) {
		case `bundle`: return { bundle: {
			nodeId: e.nodeId,
			source: e.source
		} };
		case `runtime`: return { agent: e };
	}
}
function ownerReference(e) {
	return e.bundle === void 0 ? e.agent : {
		kind: `bundle`,
		nodeId: e.bundle.nodeId,
		source: e.bundle.source
	};
}
const SUBAGENT_TOOL_INPUT_JSON_SCHEMA = serializeInputSchema(SUBAGENT_TOOL_INPUT_SCHEMA);
function findStaticAgentTarget(e, t, n) {
	return n && t === "agent" ? {
		description: "Delegate an independent, self-contained subtask to a fresh copy of yourself sharing your tools and sandbox. Prefer doing routine file reads, targeted edits, and test runs directly; delegate only when isolated exploration or genuinely independent work saves effort. Specify the goal, expected output, and whether it may edit files (if so, give it a non-overlapping scope).",
		kind: `subagent`,
		name: t,
		nodeId: "__root__"
	} : e.subagentsByName.get(t)?.definition;
}
function createRuntimeSubagentRegistry(e) {
	let t = [];
	let n = /* @__PURE__ */ new Set();
	let r = [];
	let i = new RuntimeRegistry(`subagent`);
	let a = new Set(e.reservedToolNames ?? []);
	let o = new Set(e.disabledToolNames ?? []);
	let s = /* @__PURE__ */ new Map();
	for (let c of e.subagents) {
		let e = {
			logicalPath: c.logicalPath,
			sourceId: c.sourceId
		};
		if (s.has(c.nodeId)) throw new RuntimeRegistryError(`subagent`, `Found multiple runtime subagents mapped to node id "${c.nodeId}".`, {
			...e,
			entryName: c.name
		});
		let l;
		let u = c.kind === `subagent` ? c.dynamic : void 0;
		if (u === void 0) {
			let n = createPreparedRuntimeSubagentTool(c, SUBAGENT_TOOL_INPUT_JSON_SCHEMA);
			l = {
				definition: c,
				prepared: n
			}, i.register(c.name, l, {
				location: e,
				duplicateMessage: duplicateSubagentMessage(c.name)
			});
			let r = c.tool !== !1 && !o.has(c.name);
			let s = eveNamespaceReservation(c.name);
			if (s !== void 0) throw new RuntimeRegistryError(`subagent`, `Subagent "${c.logicalPath}" uses the reserved name "${c.name}". Rename its path; ${s}.`, {
				...e,
				entryName: c.name
			});
			if (r && a.has(c.name)) throw new RuntimeRegistryError(`subagent`, `Subagent "${c.name}" collides with another runtime-visible tool name.`, {
				...e,
				entryName: c.name
			});
			r && t.push(n);
		} else n.add(c.nodeId), r.push({
			...u,
			kind: `subagent`,
			logicalPath: c.logicalPath,
			name: c.name,
			nodeId: c.nodeId,
			sourceId: c.sourceId,
			sourceKind: `module`,
			tool: !o.has(c.name) && void 0
		}), l = { definition: c };
		s.set(c.nodeId, l);
	}
	return function(e, t) {
		let n = new Set(t.keys());
		for (let { logicalPath: t, name: r, sourceId: i } of e) {
			if (n.has(r)) throw new RuntimeRegistryError(`subagent`, duplicateSubagentMessage(r), {
				entryName: r,
				logicalPath: t,
				sourceId: i
			});
			n.add(r);
		}
	}(r, i.asMap()), {
		dynamicNodeIds: n,
		dynamicResolvers: r,
		preparedTools: t,
		subagentsByName: i.asMap(),
		subagentsByNodeId: s
	};
}
function createPreparedRuntimeSubagentTool(e, t = SUBAGENT_TOOL_INPUT_JSON_SCHEMA) {
	if (e.description === void 0) throw Error(`Static subagent "${e.name}" is missing a description.`);
	return {
		behavior: {
			availability: [],
			handling: {
				kind: `dispatch`,
				target: e.kind === `remote` ? {
					kind: `remote-agent-call`,
					nodeId: e.nodeId,
					remoteAgentName: e.name
				} : {
					kind: `subagent-call`,
					nodeId: e.nodeId,
					subagentName: e.name
				}
			}
		},
		deferred: e.tool === `deferred` || void 0,
		description: e.description,
		inputSchema: t,
		kind: e.kind,
		logicalPath: e.logicalPath,
		name: e.name,
		nodeId: e.nodeId,
		sourceId: e.sourceId
	};
}
function duplicateSubagentMessage(e) {
	return `Found multiple subagents named "${e}". Subagent names must be unique at runtime.`;
}
const log$3 = createLogger(`execution.agent-target`);
function resolveAgentAction(e) {
	var t;
	let n = findAgentDefinition(e.bundle, e.dynamicSelections, e.input.target);
	if (n === void 0) throw new NonRetryableError(`Agent target "${e.input.target}" is not available to this agent.`);
	let r = {
		callId: e.callId,
		description: n.description ?? ``,
		input: (t = e.input, {
			message: normalizeAgentMessage(t.message),
			...t.outputSchema !== void 0 && { outputSchema: t.outputSchema }
		}),
		name: n.name,
		nodeId: n.nodeId
	};
	return n.kind === `remote` ? {
		...r,
		kind: `remote-agent-call`,
		remoteAgentName: n.name
	} : {
		...r,
		kind: `subagent-call`,
		subagentName: n.name
	};
}
function remoteAgentNames(e, t) {
	let n = new Set(e.subagentRegistry.subagentsByName.keys());
	for (let e of Object.values(t)) e !== null && n.add(e.prepared.name);
	return [...n].filter((n) => findAgentDefinition(e, t, n)?.kind === `remote`);
}
function findAgentDefinition(e, t, n) {
	return findStaticAgentTarget(e.subagentRegistry, n, e.nodeId === void 0) ?? Object.values(t).find((e) => e !== null && e.prepared.name === n)?.prepared;
}
function resolveAgentStartTarget(e) {
	let { action: t } = e;
	let n = e.bundle.subagentRegistry.subagentsByNodeId;
	let r = e.bundle.subagentRegistry.dynamicNodeIds.has(t.nodeId);
	let i = r ? e.dynamicSelections[t.nodeId] ?? void 0 : void 0;
	if (r && (i === void 0 || t.kind === `subagent-call` && i.kind !== `subagent` || t.kind === `remote-agent-call` && i.kind !== `remote`)) throw log$3.warn(`dynamic subagent call blocked after availability changed`, {
		callId: t.callId,
		nodeId: t.nodeId,
		subagentName: t.name
	}), new NonRetryableError(`Subagent "${t.name}" is not available in the current session context.`);
	if (function(e, t) {
		return e.kind === `subagent-call` && e.subagentName === "agent" && !t.has(e.nodeId);
	}(t, n) && !e.isRootSession) throw log$3.warn(`recursive agent call blocked outside the root session`, {
		callId: t.callId,
		nodeId: t.nodeId,
		subagentName: t.subagentName
	}), new NonRetryableError(`The built-in "agent" tool is only available to the root session.`);
	if (t.kind === `remote-agent-call`) return {
		action: t,
		dynamicRemoteAgent: i?.kind === `remote` ? i.remoteAgent : void 0,
		kind: `remote`
	};
	let a = i?.kind === `subagent` ? i.agentConfig : void 0;
	let o = n.get(t.nodeId);
	let s = a?.description ?? (o?.definition.kind === `subagent` ? o.definition.description : void 0);
	return {
		action: t,
		dynamicSubagentAgentConfig: a,
		kind: `local`,
		source: s === void 0 ? { type: `runtime` } : {
			description: s,
			type: `local`
		}
	};
}
const gatewayReasoningEffortSchema = object({
	type: literal(`effort`),
	values: array(string()).catch([])
});
const gatewayReasoningToggleSchema = object({ type: literal(`toggle`) });
const gatewayCatalogModelSchema = object({
	id: string(),
	name: string(),
	type: string(),
	owned_by: string(),
	context_window: number().int().positive().optional().catch(void 0),
	released: number().finite().optional().catch(void 0),
	tags: array(string()).optional().catch(void 0),
	reasoning_options: array(unknown()).optional().catch(void 0),
	pricing: object({ service_tiers: record(string(), unknown()).optional().catch(void 0) }).optional().catch(void 0)
}).transform(({ context_window: e, reasoning_options: t, ...n }) => ({
	...n,
	...e !== void 0 && { contextWindow: e },
	reasoningEfforts: t?.flatMap((e) => {
		let t = gatewayReasoningEffortSchema.safeParse(e);
		return t.success ? t.data.values : [];
	}) ?? [],
	toggleReasoning: t?.some((e) => gatewayReasoningToggleSchema.safeParse(e).success) ?? !1
}));
const gatewayCatalogSchema = object({ data: array(unknown()) }).transform(({ data: e }) => e.flatMap((e) => {
	let t = gatewayCatalogModelSchema.safeParse(e);
	return t.success ? [t.data] : [];
}));
function parseGatewayModelCatalog(e) {
	let t = gatewayCatalogSchema.safeParse(e);
	if (!t.success) throw Error(`AI Gateway returned an invalid model catalog.`);
	return t.data;
}
const VARIANT_SUFFIXES = [
	`fast`,
	`highspeed`,
	`lightning`,
	`ultraspeed`,
	`ultrafast`,
	`thinking`
];
const log$2 = createLogger(`runtime.gateway-model-resolution`);
const catalogCache = {};
async function resolveOpenAgentModel(e) {
	let t = function(e, t) {
		let n = e.model.trim();
		let fail = (t, n) => {
			throw new NonRetryableError(`${t} Retry ${e.toolName} without taskId ${n}`);
		};
		n.length === 0 && fail(`Model must be a non-empty string.`, `using an exact AI Gateway model ID, or omit model to use your current model.`), n.length > 160 && fail(`Model query is too long (maximum 160 characters).`, `using an exact AI Gateway model ID, or omit model to use your current model.`), t.models.length === 0 && fail(`Could not resolve model "${n}" because the AI Gateway model catalog is unavailable.`, `later, or omit model to use your current model.`);
		let accept = (n) => {
			if (t.hasCapabilities && e.reasoning !== void 0 && e.reasoning !== `provider-default`) {
				let t = supportedReasoningLevels(n);
				t.includes(e.reasoning) || (t.length > 0 && fail(`Model "${n.id}" does not support reasoning effort "${e.reasoning}". Supported reasoning levels: ${t.join(`, `)}.`, `using a supported reasoning level, or omit reasoning for the default.`), fail(`Model "${n.id}" does not support configurable reasoning effort (got "${e.reasoning}").`, `without reasoning, or choose a model that supports reasoning.`));
			}
			return n;
		};
		let failUnknown = (r) => {
			r.length === 0 && fail(`Unknown AI Gateway model "${n}". No similar tool-capable language models were found.`, `using an exact model ID, or omit model to use your current model.`);
			let i = r.map((e) => formatCandidateLine(e, t.hasCapabilities)).join(`
`);
			throw new NonRetryableError(`Unknown AI Gateway model "${n}". Closest matches:
${i}
Retry ${e.toolName} without taskId using an exact model ID, or omit model to use your current model.`);
		};
		let r = n.toLowerCase();
		let i = t.models.find((e) => e.id.toLowerCase() === r);
		if (i !== void 0) return isEligibleToolModel(i) || fail(`Model "${i.id}" is not a tool-capable language model and cannot run an agent session.`, `using a tool-capable AI Gateway model ID, or omit model to use your current model.`), accept(i);
		let a = t.models.filter(isEligibleToolModel);
		if (n.includes(`/`)) return failUnknown(findClosestCandidates(n, a));
		let o = normalizeModelText(n);
		if (o.length === 0) return failUnknown([]);
		let s = a.filter((e) => normalizeModelText(slugOf(e.id)) === o || normalizeModelText(e.name) === o || normalizeModelText(e.id) === o);
		let c = new Set(a.map((e) => e.id.toLowerCase()));
		let l = s.length > 0 ? s : (() => {
			let e = matchWholeTokenSubset(n, a, c, !1);
			return e.length > 0 ? e : matchWholeTokenSubset(n, a, c, !0);
		})();
		if (l.length === 1) return accept(l[0]);
		if (l.length > 1) {
			let r = [...l].sort(compareByRecencyThenId).slice(0, 8).map((e) => formatCandidateLine(e, t.hasCapabilities)).join(`
`);
			throw new NonRetryableError(`Model "${n}" matched multiple AI Gateway models:
${r}
Retry ${e.toolName} without taskId using one of these exact model IDs, or omit model to use your current model.`);
		}
		return failUnknown(findClosestCandidates(n, a));
	}(e, await loadGatewayModelCatalog(e.modelMetadata));
	let n = t.contextWindow ?? await lookupFallbackContextWindow(e.modelMetadata, t.id);
	return {
		...n !== void 0 && { contextWindowTokens: n },
		id: t.id,
		reasoning: e.reasoning ?? `provider-default`
	};
}
async function loadGatewayModelCatalog(e) {
	let t = Date.now();
	let n = catalogCache.models !== void 0 && catalogCache.fetchedAt !== void 0 && t - catalogCache.fetchedAt < 9e5;
	let r = catalogCache.failedAt !== void 0 && t - catalogCache.failedAt < 6e4;
	if (!n && (catalogCache.inFlight !== void 0 || !r)) {
		let e = catalogCache.inFlight ??= fetchGatewayCatalogModels().then((e) => {
			catalogCache.models = e, catalogCache.fetchedAt = Date.now(), catalogCache.failedAt = void 0;
		}, (e) => {
			catalogCache.failedAt = Date.now(), log$2.warn(`AI Gateway model catalog fetch failed; using fallback`, { error: toErrorMessage(e) });
		}).finally(() => {
			catalogCache.inFlight === e && (catalogCache.inFlight = void 0);
		});
		await e;
	}
	return catalogCache.models === void 0 ? await fallbackCatalogFromMetadata(e) : {
		hasCapabilities: !0,
		models: catalogCache.models
	};
}
async function fetchGatewayCatalogModels() {
	let e = AbortSignal.timeout(5e3);
	let t = await vercelGatewayFetch("https://ai-gateway.vercel.sh/v1/models", { signal: e });
	if (!t.ok) throw await t.body?.cancel().catch(() => {}), Error(`AI Gateway model catalog request failed (${t.status}).`);
	let n = await readJsonBody(t, 8388608);
	if (n.kind !== `json`) throw Error(`AI Gateway model catalog response was ${n.kind}.`);
	let r = parseGatewayModelCatalog(n.value);
	if (r.length === 0) throw Error(`AI Gateway returned an empty model catalog.`);
	return r;
}
async function fallbackCatalogFromMetadata(e) {
	try {
		return {
			hasCapabilities: !1,
			models: (await e()).models.map((e) => {
				let t = e.providers.find((e) => e.contextWindowTokens > 0)?.contextWindowTokens;
				return {
					...t !== void 0 && { contextWindow: t },
					id: e.slug,
					name: e.slug,
					owned_by: e.slug.split(`/`)[0] ?? ``,
					reasoningEfforts: [],
					tags: [`tool-use`],
					toggleReasoning: !1,
					type: `language`
				};
			})
		};
	} catch {
		return {
			hasCapabilities: !1,
			models: []
		};
	}
}
async function lookupFallbackContextWindow(e, t) {
	try {
		return lookupCatalogModelBySlug(await e(), t)?.contextWindowTokens;
	} catch {}
}
function supportedReasoningLevels(e) {
	return EXPLICIT_REASONING_LEVELS.filter((t) => t === `none` && e.toggleReasoning || e.reasoningEfforts.includes(t));
}
function isEligibleToolModel(e) {
	return e.type === `language` && e.tags?.includes(`tool-use`) === !0;
}
function slugOf(e) {
	let t = e.indexOf(`/`);
	return t >= 0 ? e.slice(t + 1) : e;
}
function normalizeModelText(e, t = !1) {
	return e.toLowerCase().replace(t ? /[^a-z0-9]+/gu : /[^a-z0-9.]+/gu, ` `).trim();
}
function tokenize(e, t = !1) {
	let n = normalizeModelText(e, t);
	return n.length === 0 ? [] : n.split(` `);
}
function countTokens(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n, (t.get(n) ?? 0) + 1);
	return t;
}
function matchWholeTokenSubset(e, t, n, r) {
	let i = tokenize(e, r);
	if (i.length === 0) return [];
	let a = countTokens(i);
	let o = new Set(i);
	let s = function(e) {
		let t = [];
		let n = [];
		for (let r of e) /^\d+$/u.test(r) ? n.push(r) : (n.length >= 2 && t.push(n.join(` `)), n = []);
		return n.length >= 2 && t.push(n.join(` `)), t;
	}(i);
	let c = t.filter((e) => {
		let t = function(e, t) {
			let n = /* @__PURE__ */ new Map();
			for (let r of [e.name, e.id]) for (let [e, i] of countTokens(tokenize(r, t))) i > (n.get(e) ?? 0) && n.set(e, i);
			return n;
		}(e, r);
		for (let [e, n] of a) if ((t.get(e) ?? 0) < n) return !1;
		if (s.length > 0) {
			let t = normalizeModelText(e.id, r);
			let n = normalizeModelText(e.name, r);
			for (let e of s) if (!containsWholePhrase(t, e) && !containsWholePhrase(n, e)) return !1;
		}
		return !0;
	});
	if (c.length <= 1) return c;
	let l = c.filter((e) => !function(e, t, n) {
		let r = e.id.toLowerCase();
		for (let e of VARIANT_SUFFIXES) {
			let i = `-${e}`;
			if (!r.endsWith(i)) continue;
			if (n.has(e)) return !1;
			let a = r.slice(0, -i.length);
			if (t.has(a)) return !0;
		}
		return !1;
	}(e, n, o));
	return l.length > 0 ? l : c;
}
function findClosestCandidates(e, t) {
	let n = normalizeModelText(e);
	let r = [...new Set(tokenize(e, !0))];
	if (r.length === 0) return [];
	let i = r.reduce((e, t) => e + tokenWeight(t), 0);
	let a = [];
	for (let e of t) {
		let t = scoreCandidateSimilarity(n, r, i, e);
		t >= .35 && a.push({
			model: e,
			score: t
		});
	}
	return a.sort((e, t) => {
		let n = Math.round(t.score * 1e3) - Math.round(e.score * 1e3);
		return n === 0 ? compareByRecencyThenId(e.model, t.model) : n;
	}), a.slice(0, 6).map((e) => e.model);
}
function tokenWeight(e) {
	return /^\d+$/u.test(e) ? .5 : 1;
}
function containsWholePhrase(e, t) {
	return ` ${e} `.includes(` ${t} `);
}
function scoreCandidateSimilarity(e, t, n, r) {
	let i = normalizeModelText(slugOf(r.id));
	let a = normalizeModelText(r.name);
	let o = normalizeModelText(r.id);
	let s = [...new Set(tokenize(`${r.id} ${r.name}`, !0))];
	let c = 0;
	let l = 0;
	for (let e of t) {
		let t = tokenWeight(e);
		let n = 0;
		for (let t of s) {
			if (t === e) {
				n = 1;
				break;
			}
			let r = Math.min(e.length, t.length);
			if (r < 3) continue;
			let i = Math.max(e.length, t.length);
			t.startsWith(e) || e.startsWith(t) ? n = Math.max(n, r / i * .65) : (t.includes(e) || e.includes(t)) && (n = Math.max(n, r / i * .45));
		}
		n > 0 && (c += n * t, l += 1);
	}
	let u = n > 0 ? c / n : 0;
	return e.length >= 3 && (i.startsWith(e) || a.startsWith(e) || o.startsWith(e) ? u += .35 : i.includes(e) || a.includes(e) || o.includes(e) ? u += .2 : i.length >= 3 && containsWholePhrase(e, i) && (u += .25)), u === 0 ? 0 : (s.length > 0 && (u += .1 * (l / s.length)), u);
}
function compareByRecencyThenId(e, t) {
	let n = e.released ?? -1 / 0;
	let r = t.released ?? -1 / 0;
	return n === r ? e.id.localeCompare(t.id) : r - n;
}
function formatCandidateLine(e, t) {
	let n = e.name !== `` && e.name !== e.id ? `${e.id} (${e.name})` : e.id;
	let r = t ? supportedReasoningLevels(e) : [];
	return r.length > 0 ? `- ${n} — reasoning: ${r.join(`, `)}` : `- ${n}`;
}
const VALID_REASONING_LIST = [`provider-default`, ...EXPLICIT_REASONING_LEVELS].map((e) => JSON.stringify(e)).join(`, `);
async function loadAgentRoster(e) {
	return (await resolveSessionAgent(ownerReference(e))).roster(e.dynamicSelections);
}
const EMPTY_ROSTER_MODEL_METADATA = async () => ({
	fetchedAt: null,
	kind: `eve-model-metadata`,
	models: [],
	providerAliases: {},
	version: 1
});
function agentConfigRoster(e, t) {
	let n = {
		nodeId: e.nodeId,
		subagentRegistry: e.subagentRegistry
	};
	let r = e.modelMetadata ?? EMPTY_ROSTER_MODEL_METADATA;
	return {
		childRuntime: (t, n) => e.resolveChildRuntime(t, n),
		...e.graph !== void 0 && { graph: e.graph },
		remote: e.subagentRegistry,
		remoteAgentNames: () => remoteAgentNames(n, t),
		resolveAction: (e, r) => resolveAgentAction({
			bundle: n,
			callId: e,
			dynamicSelections: t,
			input: r
		}),
		async runtimeOverrides(t, n, i) {
			if (n.reasoning !== void 0 && !isAgentReasoningDefinition(n.reasoning)) throw new NonRetryableError(`Invalid reasoning effort ${JSON.stringify(n.reasoning)}. Expected one of ${VALID_REASONING_LIST}.`);
			if (n.model === void 0) return { reasoning: n.reasoning };
			let a = function(e, t) {
				let n = t === void 0 ? void 0 : e?.find((e) => e.name === t);
				if (n?.behavior?.handling?.kind !== `workflow-tool`) return;
				let r = n.agentToolModels;
				return r === void 0 ? void 0 : {
					definition: n,
					models: r
				};
			}(e.tools, i);
			if (a !== void 0) return await resolveAgentToolOverrides(r, a, n.model, n.reasoning);
			let o = typeof n.model == `object` && n.model !== null ? n.model.reasoning : void 0;
			if (o !== void 0 && n.reasoning !== void 0 && o !== n.reasoning) throw new NonRetryableError(`ctx.agent("${t}") received conflicting reasoning values: model.reasoning is ${JSON.stringify(o)} while reasoning is ${JSON.stringify(n.reasoning)}.`);
			try {
				return {
					model: (await resolveRuntimeModelSelection({
						durability: `durable`,
						modelMetadata: r,
						selection: n.model
					})).reference,
					...n.reasoning !== void 0 && { reasoning: n.reasoning }
				};
			} catch (e) {
				throw e instanceof InvalidRuntimeModelSelectionError ? new NonRetryableError(`ctx.agent("${t}", { model }) could not resolve the model selection: ${toErrorMessage(e)}`) : e;
			}
		},
		startTarget: (e, r) => resolveAgentStartTarget({
			action: e,
			bundle: n,
			dynamicSelections: t,
			isRootSession: r
		})
	};
}
async function resolveAgentToolOverrides(e, { definition: t, models: n }, r, i) {
	if (n.kind === `static`) {
		let a = typeof r == `string` ? n.options.get(r) : void 0;
		if (a === void 0) throw new NonRetryableError(`The "${t.name}" tool has no model ${JSON.stringify(r)}. Use one of its agent({ models }) keys, or omit model to use the current model.`);
		let o;
		try {
			({reference: o} = await resolveRuntimeModelSelection({
				durability: `live`,
				modelMetadata: e,
				selection: a.selection
			}));
		} catch (e) {
			throw e instanceof InvalidRuntimeModelSelectionError ? new NonRetryableError(`The "${t.name}" tool could not resolve its model "${a.key}": ${toErrorMessage(e)}`) : e;
		}
		return {
			model: typeof selectionModel(a.selection) == `string` ? o : {
				...o,
				source: toolModuleSource(t),
				sourceModelOption: a.key
			},
			...i !== void 0 && { reasoning: i }
		};
	}
	if (typeof r != `string`) throw new NonRetryableError(`The "${t.name}" tool expects model to be an AI Gateway model ID or model name string.`);
	let a = await resolveOpenAgentModel({
		model: r,
		modelMetadata: e,
		reasoning: i,
		toolName: t.name
	});
	return { model: n.kind === `resolver` ? {
		...a,
		source: toolModuleSource(t),
		sourceModelResolver: !0
	} : a };
}
function createDirectChildRuntime(e) {
	return (t, n) => {
		let r = e(t.action.nodeId, t.dynamicSubagentAgentConfig);
		if (r === void 0) throw new NonRetryableError(`Subagent "${t.action.name}" (${t.action.nodeId}) is not registered.`);
		return {
			agent: r,
			agentSessionRuntimeOverrides: n,
			dynamicSubagentAgentConfig: t.dynamicSubagentAgentConfig
		};
	};
}
function toolModuleSource(e) {
	return {
		exportName: e.exportName,
		logicalPath: e.logicalPath,
		sourceId: e.sourceId,
		sourceKind: `module`
	};
}
const INHERIT_PARENT_MODEL = Symbol.for(`eve.inherit-parent-model`);
function inheritsParentModel(e) {
	return typeof e == `object` && !!e && Reflect.get(e, INHERIT_PARENT_MODEL) === !0;
}
async function normalizeDynamicSubagentAgentConfig(e) {
	let t = `Dynamic subagent "${e.name}" must return defineAgent(...), defineRemoteAgent(...), or null.`;
	if (!isDefinedAgent(e.value)) throw Error(`${t} Wrap a returned agent object in defineAgent({...}) from "eve".`);
	let n = normalizeAgentDefinition(e.value, t);
	if (!n.description) throw Error(`${t} The "description" field is required.`);
	if (n.build !== void 0) throw Error(`${t} The "build" field cannot be selected at runtime. Declare packaging configuration such as build.externalDependencies on the root agent in agent/agent.ts.`);
	if (n.defaultTools !== void 0) throw Error(`${t} The "defaultTools" field cannot be selected at runtime.`);
	if (n.experimental !== void 0) throw Error(`${t} The "experimental" field cannot be selected at runtime.`);
	if (isDynamicModelDefinition(n.model)) throw Error(`${t} The returned "model" must be static.`);
	if (n.limits?.sessionUsage !== void 0) throw Error(`${t} The "limits.sessionUsage" field cannot be selected at runtime; the root agent's \`sessionUsage\` applies.`);
	if (n.approval !== void 0) throw Error(`${t} The "approval" field cannot be selected at runtime; the root agent's \`approval\` applies.`);
	let r = {
		description: n.description,
		model: function(e, t, n, r) {
			if (!inheritsParentModel(t)) return;
			let i = currentModel(e) ?? n;
			if (i?.source === void 0 && i?.credentialed !== !0) return;
			let { liveModelId: a, reasoning: o, ...s } = i;
			return {
				...s,
				sourceNodeId: s.sourceNodeId ?? r ?? e.get(SessionAgentKey)?.nodeId ?? "__root__"
			};
		}(e.state, e.value, e.parentModel, e.parentNodeId) ?? await normalizeDurableModelSelection({
			modelMetadata: e.modelMetadata,
			selection: {
				model: n.model,
				modelContextWindowTokens: n.modelContextWindowTokens ?? function(e, t, n) {
					if (typeof t != `string`) return;
					let r = currentModel(e) ?? n;
					return r?.id === t ? r.contextWindowTokens : void 0;
				}(e.state, n.model, e.parentModel),
				modelOptions: n.modelOptions
			}
		})
	};
	if (n.compaction !== void 0) {
		let t = {};
		n.compaction.model !== void 0 && (t.model = await normalizeDurableModelSelection({
			modelMetadata: e.modelMetadata,
			selection: {
				model: n.compaction.model,
				modelContextWindowTokens: n.compaction.modelContextWindowTokens,
				modelOptions: n.modelOptions
			}
		})), n.compaction.threshold !== void 0 && (t.thresholdPercent = n.compaction.threshold), r.compaction = t;
	}
	return n.limits !== void 0 && (r.limits = n.limits), n.reasoning !== void 0 && (r.reasoning = n.reasoning), n.tool !== void 0 && (r.tool = n.tool), r;
}
async function normalizeDurableModelSelection(e) {
	return (await resolveRuntimeModelSelection({
		durability: `durable`,
		modelMetadata: e.modelMetadata,
		selection: e.selection
	})).reference;
}
function bindingOf(e, t) {
	let n = sessionFrameOf(e);
	let r = e.get(SessionAgentKey)?.config?.model;
	let i = effectiveModelId(e) ?? e.get(AgentIdentityKey)?.defaultModelId ?? configuredModelIdOf(r);
	return {
		at: n.now.toISOString(),
		channel: structuredClone(n.channel),
		...n.conversation !== void 0 && { conversation: structuredClone(n.conversation) },
		memos: readDynamicMemos(e, `subagent:${t}`) ?? {},
		...i !== void 0 && { model: i },
		...n.turn?.outputSchema !== void 0 && { outputSchema: structuredClone(n.turn.outputSchema) },
		position: Math.max(0, sessionTables(n.view).position - 1),
		session: {
			auth: structuredClone(n.session.auth),
			id: e.get(SessionIdKey) ?? n.session.id,
			...n.session.parent !== void 0 && { parent: structuredClone(n.session.parent) },
			...n.session.predecessor !== void 0 && { predecessor: structuredClone(n.session.predecessor) },
			...n.session.schedule !== void 0 && { schedule: structuredClone(n.session.schedule) }
		}
	};
}
function subagentLayerFor(e, t) {
	let n = `subagent:${e.nodeId}`;
	let r = authoredEvaluate(e.evaluate);
	return dynamicLayer({
		id: n,
		label: e.logicalPath
	}, (e) => r(e), {
		finalize: async (n, r) => {
			if (n == null) return null;
			let { credentials: i, selection: a } = await selectionOf(r, e, n, t);
			let o = parseJsonValue(JSON.parse(JSON.stringify(a)));
			return i === void 0 ? { value: o } : {
				live: i,
				value: o
			};
		},
		tools: (e, t, r) => {
			let i = function(e, t, n) {
				if (n !== null && (n.kind === `subagent` ? n.agentConfig.tool : n.remoteAgent.tool) !== !1) return {
					...createPreparedWorkflowToolHarnessDefinition(n.prepared),
					version: entryVersions(e, t)(n)
				};
			}(r.container, n, t?.value ?? null);
			return i === void 0 ? e : {
				...e,
				entries: mergeToolEntries(e.entries, /* @__PURE__ */ new Map([[i.name, {
					definition: i,
					source: n
				}]]))
			};
		}
	});
}
function readDynamicSubagentSelections(e) {
	let t = {};
	for (let { id: n, slot: r } of slotsOf(e, `subagent`)) {
		let i = r.value;
		if (i === null) continue;
		let a = n.slice(9);
		t[a] = i.kind === `remote` && i.remoteAgent.credentials === !0 ? {
			...i,
			binding: bindingOf(e, a)
		} : i;
	}
	return t;
}
async function selectionOf(e, t, n, r) {
	assertNotConnectionOwned({
		connectionNames: sessionConnectionNames(e),
		name: t.name,
		remedy: `Rename the subagent directory.`,
		subject: `Dynamic subagent`
	});
	let i = {
		logicalPath: t.logicalPath,
		name: t.name,
		nodeId: t.nodeId,
		sourceId: t.sourceId,
		sourceKind: t.sourceKind
	};
	if (isRemoteAgentDefinition(n)) {
		let { config: a, credentials: o } = await normalizeDynamicRemoteAgent({
			name: t.name,
			value: n
		});
		let s = t.tool === !1 ? {
			...a,
			tool: !1
		} : a;
		assertToolNameAvailable(e, t, s.tool, r);
		let c = {
			kind: `remote`,
			prepared: createPreparedRuntimeSubagentTool({
				...i,
				description: s.description,
				kind: `remote`,
				path: s.path,
				tool: s.tool,
				url: s.url
			}),
			remoteAgent: s
		};
		return o === void 0 ? { selection: c } : {
			credentials: o,
			selection: c
		};
	}
	let a = await normalizeDynamicSubagentAgentConfig({
		modelMetadata: r?.modelMetadata ?? e.get(SessionAgentKey)?.modelMetadata ?? (async () => ({
			fetchedAt: null,
			kind: `eve-model-metadata`,
			models: [],
			providerAliases: {},
			version: 1
		})),
		name: t.name,
		...r?.parentModel !== void 0 && { parentModel: r.parentModel },
		...r?.nodeId !== void 0 && { parentNodeId: r.nodeId },
		state: e,
		value: n
	});
	let o = t.tool === !1 ? {
		...a,
		tool: !1
	} : a;
	return assertToolNameAvailable(e, t, o.tool, r), { selection: {
		agentConfig: o,
		kind: `subagent`,
		prepared: createPreparedRuntimeSubagentTool({
			...i,
			description: o.description,
			kind: `subagent`,
			tool: o.tool
		})
	} };
}
function assertToolNameAvailable(e, t, n, r) {
	let i = eveNamespaceReservation(t.name);
	if (i !== void 0) throw Error(`Dynamic subagent "${t.name}" from "${t.logicalPath}" uses the reserved name "${t.name}". ${i}; rename the subagent.`);
	if (n !== !1 && (r === void 0 ? e.get(SessionAgentKey)?.config?.tools !== void 0 && Object.hasOwn(e.get(SessionAgentKey).config.tools, t.name) : r.staticToolNames?.has(t.name) === !0)) throw Error(`Dynamic subagent "${t.name}" from "${t.logicalPath}" collides with the tool "${t.name}". Set the subagent's tool to false when that tool wraps it.`);
}
async function runWorkflowProgramStep(e) {
	let t = /* @__PURE__ */ new Map();
	let n = [];
	let r = 0;
	let resumeResult = (e) => {
		if (e.status === `failed`) throw new ProgramCallError(e.error);
		return e.output ?? null;
	};
	let i = await runProgramSandbox({
		audience: `eve.workflow-program/v1`,
		callId: e.callId,
		code: e.program.js,
		errorCode: `WORKFLOW_PROGRAM_ERROR`,
		errorName: `WorkflowProgramError`,
		handlers: {
			agent: {
				errorCode: `WORKFLOW_PROGRAM_AGENT_ERROR`,
				errorName: `WorkflowProgramAgentError`,
				label: `ctx.agent()`,
				handle: async (e, n) => {
					if (e.resumed !== void 0) return resumeResult(e.resumed.resolution);
					let r;
					try {
						r = readWorkflowProgramAgentCall(n);
					} catch (e) {
						throw new ProgramCallError(toErrorMessage(e));
					}
					return t.set(e.index, {
						kind: `agent`,
						...r
					}), e.interrupt();
				}
			},
			ask: {
				label: `ctx.ask()`,
				handle: async (e, n) => {
					if (e.resumed !== void 0) return resumeResult(e.resumed.resolution);
					let r;
					try {
						let e = parseJsonObject(n);
						r = readWorkflowProgramAskRequest(e.request);
					} catch (e) {
						throw new ProgramCallError(toErrorMessage(e));
					}
					return t.set(e.index, {
						kind: `ask`,
						request: r
					}), e.interrupt();
				}
			},
			progress: {
				label: `ctx.progress()`,
				handle: async (e, t) => {
					let i;
					try {
						let e = parseJsonObject(t);
						if (!Object.hasOwn(e, `update`)) throw TypeError(`Workflow program ctx.progress() requires a JSON-serializable update value.`);
						i = readWorkflowProgramProgressUpdate(e.update);
					} catch (e) {
						throw new ProgramCallError(toErrorMessage(e));
					}
					let a = Buffer.byteLength(JSON.stringify(i));
					if (a > 16384) throw new ProgramCallError(`WORKFLOW_PROGRAM_PROGRESS_TOO_LARGE: ctx.progress() update is ${String(a)} bytes of JSON, over the ${String(16384)} byte limit.`);
					if (n.length >= 64) throw new ProgramCallError(`WORKFLOW_PROGRAM_PROGRESS_LIMIT_REACHED: ctx.progress() may be called at most ${String(64)} times per step.`);
					if (r + a > 65536) throw new ProgramCallError(`WORKFLOW_PROGRAM_PROGRESS_LIMIT_REACHED: ctx.progress() updates in one step exceed the ${String(65536)} byte limit.`);
					return r += a, n.push(i), null;
				}
			},
			sleep: {
				label: `ctx.sleep()`,
				handle: async (e, n) => {
					if (e.resumed !== void 0) return resumeResult(e.resumed.resolution);
					let r;
					try {
						let e = parseJsonObject(n);
						r = readWorkflowProgramSleepSeconds(e.seconds);
					} catch (e) {
						throw new ProgramCallError(toErrorMessage(e));
					}
					return t.set(e.index, {
						kind: `sleep`,
						seconds: r
					}), e.interrupt();
				}
			}
		},
		hostNamespace: `__eve`,
		prelude: function(e) {
			return [
				`const __agents = Object.freeze(Object.fromEntries(Object.entries(${function(e) {
					return JSON.stringify(e).replaceAll(`\u2028`, `\\u2028`).replaceAll(`\u2029`, `\\u2029`);
				}(e ?? {})}).map(([name, meta]) => [name, Object.freeze(meta)])));`,
				`const ctx = Object.freeze({`,
				`agents: __agents,`,
				`agent: (target, input) => __bridge("agent", { target, input }),`,
				`ask: (request) => __bridge("ask", { request }),`,
				`sleep: (seconds) => __bridge("sleep", { seconds }),`,
				`progress: (update) => __bridge("progress", { update }),`,
				`});`
			].join(` `);
		}(e.program.agents),
		resume: e.resume,
		security: e.program.continuationSecurity
	});
	return i.status === `completed` ? {
		logs: i.logs,
		progress: n,
		result: i.result,
		status: `completed`
	} : i.status === `failed` ? {
		error: i.error,
		logs: i.logs,
		progress: n,
		status: `failed`
	} : {
		continuation: i.continuation,
		pending: i.pending.map(({ index: e, interruptionId: n }) => {
			let r = t.get(e);
			if (r === void 0) throw Error(`A workflow program waits on a call it never made.`);
			return {
				action: r,
				id: n
			};
		}),
		progress: n,
		status: `interrupted`
	};
}
c("step//eve@1.30.0//runWorkflowProgramStep", runWorkflowProgramStep);
const WORKFLOW_PROGRAM_CONTINUATION_MAX_AGE_MS = 321408e5;
async function createWorkflowProgramContinuationSecurityStep() {
	return {
		maxAgeMs: WORKFLOW_PROGRAM_CONTINUATION_MAX_AGE_MS,
		signingKey: randomBytes(32).toString(`base64url`)
	};
}
c("step//eve@1.30.0//createWorkflowProgramContinuationSecurityStep", createWorkflowProgramContinuationSecurityStep);
const WORKFLOW_TOOL_RUN_CONTEXT = Symbol.for(`eve.workflow-tool-run.context`);
function findWorkflowToolRunContext(e) {
	return typeof e == `object` && e ? e[WORKFLOW_TOOL_RUN_CONTEXT] : void 0;
}
async function runJsProgram(e, t, n) {
	if (typeof e != `string`) throw TypeError(`workflow requires a "js" string.`);
	let r = {
		...parseWorkflowProgramOptions({ maxSubagents: n.maxSubagents ?? 100 }),
		agents: function(e) {
			let t = e.agents;
			if (t == null) return {};
			let n = {};
			for (let [e, r] of Object.entries(t)) n[e] = { description: r.description };
			return n;
		}(t),
		continuationSecurity: await createWorkflowProgramContinuationSecurityStep(),
		js: e
	};
	let i = {
		callId: t.callId,
		program: r
	};
	let a = {
		completed: 0,
		failed: 0
	};
	let o = 0;
	let s = await runWorkflowProgramStep(i);
	for (await emitProgress(t, s.progress); s.status === `interrupted`;) {
		t.abortSignal.throwIfAborted();
		let e = await Promise.all(s.pending.map(async ({ action: e, id: n }) => {
			let i = await settleProgramAction(t, e, () => o++ < r.maxSubagents, r.maxSubagents);
			return a[i.status] += 1, {
				interruptionId: n,
				value: i
			};
		}));
		s = await runWorkflowProgramStep({
			...i,
			resume: {
				continuation: s.continuation,
				resolutions: e
			}
		}), await emitProgress(t, s.progress);
	}
	if (s.status === `completed`) return s.logs.length === 0 ? s.result : {
		logs: [...s.logs],
		result: s.result
	};
	throw Error(function(e, t, n) {
		let r = [e];
		t.completed > 0 && r.push(`Calls that completed before this are not undone.`), t.completed + t.failed > 0 && r.push(`Calls: ${String(t.completed)} completed, ${String(t.failed)} failed.`);
		let i = r.join(` `);
		return n.length === 0 ? i : `${i}
console output:
${function(e, t) {
			if (e.length <= t) return e;
			let n = t;
			if (n > 0) {
				let t = e.charCodeAt(n - 1);
				t >= 55296 && t <= 56319 && --n;
			}
			return `${e.slice(0, n)}...`;
		}(n.join(`
`), 4e3)}`;
	}(s.error, a, s.logs));
}
async function settleProgramAction(e, t, n, r) {
	if (t.kind === `agent` && !n()) return {
		status: `failed`,
		error: `WORKFLOW_PROGRAM_SUBAGENT_LIMIT_REACHED: workflow may invoke at most ${String(r)} agents; "${t.target}" was not called.`
	};
	try {
		return {
			status: `completed`,
			output: await executeProgramAction(e, t)
		};
	} catch (t) {
		return e.abortSignal.throwIfAborted(), {
			status: `failed`,
			error: toErrorMessage(t)
		};
	}
}
async function executeProgramAction(e, t) {
	switch (t.kind) {
		case `agent`: return await callProgramAgent(e, t);
		case `ask`: {
			let n = await e.ask(t.request, { signal: e.abortSignal });
			return e.abortSignal.throwIfAborted(), parseJsonValue(n);
		}
		case `sleep`: return await sleepProgram(e, t.seconds);
	}
}
async function callProgramAgent(e, t) {
	let { files: n, message: r, outputSchema: i } = t.input;
	let a = n !== void 0 && n.length > 0 ? [{
		type: `text`,
		text: r
	}, ...n.map((e) => ({
		type: `file`,
		data: e.url,
		mediaType: e.mediaType,
		...e.filename !== void 0 && { filename: e.filename }
	}))] : r;
	let o = await (await e.agent(t.target).send(a, {
		outputSchema: i,
		signal: e.abortSignal
	})).result();
	if (e.abortSignal.throwIfAborted(), o.status === `failed`) throw Error(`Agent "${t.target}" failed to handle the message: ${o.error.message}`);
	if (o.status === `cancelled`) throw Error(`Agent "${t.target}" was cancelled before completing.`);
	let s = i === void 0 ? o.reply ?? null : o.data ?? null;
	let c = new TextEncoder().encode(JSON.stringify(s)).byteLength;
	if (c > WORKFLOW_PROGRAM_MAX_AGENT_OUTPUT_BYTES) throw Error(`Agent "${t.target}" replied with ${String(c)} bytes of JSON, over the ${String(WORKFLOW_PROGRAM_MAX_AGENT_OUTPUT_BYTES)} byte limit for a ctx.agent() result.`);
	return s;
}
async function sleepProgram(e, t) {
	let n = Math.ceil(t * 1e3);
	let r = findWorkflowToolRunContext(e);
	return await raceWithAbort(r === void 0 ? f(n) : r.host.sleep(n), e.abortSignal), e.abortSignal.throwIfAborted(), { waitedSeconds: t };
}
async function raceWithAbort(e, t) {
	t.aborted && (e.catch(() => void 0), t.throwIfAborted());
	let onAbort;
	let n = new Promise((e, n) => {
		onAbort = () => n(t.reason), t.addEventListener(`abort`, onAbort, { once: !0 });
	});
	try {
		await Promise.race([e, n]);
	} finally {
		onAbort !== void 0 && t.removeEventListener(`abort`, onAbort), e.catch(() => void 0);
	}
}
async function emitProgress(e, t) {
	if (t.length === 0) return;
	let n = findWorkflowToolRunContext(e);
	if (n !== void 0) for (let e of t) await n.owner.send({
		from: n.from,
		kind: `report`,
		update: e
	});
}
async function runWorkflowProgram(e, t) {
	return runJsProgram(e.js, t, { maxSubagents: e.maxSubagents ?? 0 });
}
async function runWorkflowProgramTask(e, t) {
	"use workflow";
	return runWorkflowProgram(e, t);
}
async function runWorkflowProgramExecute(e, t) {
	"use workflow";
	return runWorkflowProgram(e, t);
}
runWorkflowProgramTask.workflowId = `workflow//eve@1.30.0//runWorkflowProgramTask`, runWorkflowProgramExecute.workflowId = `workflow//eve@1.30.0//runWorkflowProgramExecute`;
async function agentToolServeWorkflow(e, t) {
	"use workflow";
	return await serveAgentTool(e, t);
}
async function serveAgentTool(e, t) {
	let n = t.agent(t.toolName);
	return await serveAgentLoop(await e(), e, t, (e) => sendToAgent(n, e));
}
async function agentModelsServeWorkflow(e, t) {
	"use workflow";
	let n = await e();
	let r = n.input.model;
	let i = n.input.reasoning;
	let a = r === void 0 && i === void 0 ? void 0 : {
		...r !== void 0 && { model: r },
		...i !== void 0 && { reasoning: i }
	};
	let o = t.agent(`agent`, a);
	return await serveAgentLoop(n, e, t, (e) => {
		if (e.input.model !== void 0 && e.input.model !== r) throw Error(`An agent task keeps the model it started with. This task has ended; start a new task to use another model.`);
		if (e.input.reasoning !== void 0 && e.input.reasoning !== i) throw Error(`An agent task keeps the reasoning effort it started with. This task has ended; start a new task to use another reasoning effort.`);
		return sendToAgent(o, e);
	});
}
async function serveAgentLoop(e, t, n, r) {
	let i = r(e);
	let a = t();
	for (;;) {
		let e = await Promise.race([i.result.then((e) => ({
			kind: `result`,
			result: e
		})), a.then((e) => ({
			call: e,
			kind: `call`
		}))]);
		if (e.kind === `call`) i.signal.aborted && await i.result.catch(() => void 0), i = r(e.call), a = t();
		else {
			if (!i.signal.aborted) {
				let o = turnReply(e.result, n.toolName);
				let s = t();
				if (s !== a) {
					i = r(await a), a = s;
					continue;
				}
				n.reply(o);
			}
			i = r(await a), a = t();
		}
	}
}
function turnReply(e, t) {
	switch (e.status) {
		case `completed`: return e.reply ?? ``;
		case `failed`: throw Error(`The agent's turn failed: ${e.error.message}
This task has ended; to retry, call ${t} without taskId.`);
		case `cancelled`: throw Error(`The agent's turn was cancelled before it finished, so it has no result.
This task has ended; to retry, call ${t} without taskId.`);
	}
}
function sendToAgent(e, t) {
	return {
		result: e.send(t.input.message, { signal: t.abortSignal }).then((e) => e.result()),
		signal: t.abortSignal
	};
}
agentToolServeWorkflow.workflowId = `workflow//eve//agentToolServeWorkflow`, agentModelsServeWorkflow.workflowId = `workflow//eve@1.30.0//agentModelsServeWorkflow`;
const log$1 = createLogger(`harness.ai-sdk-warnings`);
function ensureAiSdkWarningLogger() {
	globalThis.AI_SDK_LOG_WARNINGS === void 0 && (globalThis.AI_SDK_LOG_WARNINGS = process.env.AI_SDK_LOG_WARNINGS !== `false` && logAiSdkWarnings);
}
const logAiSdkWarnings = ({ warnings: e, provider: t, model: n }) => {
	for (let r of e) {
		let e = {
			model: n,
			provider: t,
			warning: r
		};
		let i = `message` in r ? r.message : r.details ?? r.feature;
		r.type === `compatibility` ? log$1.info(i, e) : log$1.warn(i, e);
	}
};
function resolveDecisionModel(e) {
	if (typeof e != `string`) return e;
	let t = localGatewayDecisionModel(e);
	if (t !== void 0) return t;
	let n = Reflect.get(globalThis, `AI_SDK_DEFAULT_PROVIDER`) ?? Reflect.get(dist_exports, `gateway`);
	let r = n == null ? void 0 : Reflect.get(n, `decisionModel`) ?? Reflect.get(n, `evaluationModel`);
	if (typeof r != `function`) return e;
	try {
		return r.call(n, e) ?? e;
	} catch {
		return e;
	}
}
function decideWithMetadata({ model: e = "typesafe-ai/jev", state: t, questions: n, maxRetries: r, signal: i, providerOptions: a }, o) {
	let s = function() {
		let e = Reflect.get(dist_exports, `decide`) ?? Reflect.get(dist_exports, `experimental_decide`);
		if (typeof e != `function`) throw Error(`decide requires an installed "ai" package that exports decide or experimental_decide. Install a version of "ai" supported by eve, such as ai@^7.0.137.`);
		return e;
	}();
	if (ensureAiSdkWarningLogger(), typeof e != `string` && typeof Reflect.get(e, `doDecide`) != `function` && typeof Reflect.get(e, `doEvaluate`) != `function`) throw TypeError(`decide requires a provider decision model implementation, not just its identity.`);
	return s({
		model: typeof e == `string` ? localGatewayDecisionModel(e) ?? e : e,
		state: t,
		questions: n,
		maxRetries: r,
		abortSignal: i,
		providerOptions: a,
		...o
	});
}
function decisionResults(e, t) {
	return Object.entries(e).flatMap(([e, n], r) => {
		let i = {
			question_index: r,
			question_name: e
		};
		if (`refused` in t) return t.refused.includes(e) ? [{
			...i,
			type: `refusal`
		}] : [];
		let a = t.answers[e];
		if (a?.type === `refusal`) return [{
			...i,
			type: `refusal`
		}];
		if (a?.type !== n.type) return [];
		if (n.type === `boolean` && typeof a.probability == `number`) return [{
			...i,
			type: `predicate`,
			probability: a.probability
		}];
		if (n.type === `choice` && typeof a.choice == `string`) {
			let e = {
				...i,
				type: `choice`,
				value: a.choice
			};
			let t = a.probabilities?.[a.choice];
			return typeof t == `number` && (e.probability = t), [e];
		}
		if (n.type === `score` && typeof a.score == `number`) {
			let e = n.criteria;
			return e.length < 2 || !e.every((e) => typeof e == `string`) ? [] : [{
				...i,
				type: `score`,
				value: a.score,
				levels: [...e]
			}];
		}
		return [];
	});
}
const log = createLogger(`harness.ai-sdk-telemetry`);
let registrationPromise;
let eveOtelIntegration;
let errorSafeEveOtelIntegration;
let warnedMissingEveOtelIntegration = !1;
async function ensureOtelIntegration() {
	eveOtelIntegration === void 0 && await (registrationPromise ??= Promise.all([import("./_73.mjs"), import("./_7.mjs").then((n) => n.dist_exports)]).then(([{ OpenTelemetry: e }, { registerTelemetry: t }]) => {
		eveOtelIntegration === void 0 && (eveOtelIntegration = new e({ runtimeContext: !0 }), errorSafeEveOtelIntegration = telemetryWithoutErrorContent(eveOtelIntegration), t(eveOtelIntegration));
	}, (e) => {
		throw registrationPromise = void 0, e;
	}));
}
function getRegisteredTelemetryIntegrations(e) {
	let t = globalThis.AI_SDK_TELEMETRY_INTEGRATIONS ?? [];
	let n = e?.excludeEveOtelIntegration === !0 ? t.filter((e) => e !== eveOtelIntegration) : t;
	if (e?.sanitizeEveOtelErrors !== !0) return n;
	let r = !1;
	let i = n.map((e) => e !== eveOtelIntegration || errorSafeEveOtelIntegration === void 0 ? e : (r = !0, errorSafeEveOtelIntegration));
	return !r && e.excludeEveOtelIntegration !== !0 && !warnedMissingEveOtelIntegration && (warnedMissingEveOtelIntegration = !0, log.warn(`could not sanitize eve's AI SDK OpenTelemetry integration`, { reason: eveOtelIntegration === void 0 ? `eve OpenTelemetry integration was not registered` : `registered integration identity did not match` })), i;
}
function telemetryWithoutErrorContent(e) {
	let genericError = () => Error(`AI SDK operation failed`);
	return new Proxy(e, { get(e, t) {
		if (t === `onError` && e.onError !== void 0) return (t) => e.onError(typeof t == `object` && t ? {
			...t,
			error: genericError()
		} : genericError());
		if (t === `onToolExecutionEnd` && e.onToolExecutionEnd !== void 0) return (t) => e.onToolExecutionEnd(t.toolOutput.type === `tool-error` ? {
			...t,
			toolOutput: {
				...t.toolOutput,
				error: genericError()
			}
		} : t);
		let n = Reflect.get(e, t);
		return typeof n == `function` ? n.bind(e) : n;
	} });
}
function resolveTraceRootSessionId(e, t) {
	let n = e.get(TraceRootKey);
	return n?.kind === `own` ? t : n?.kind === `inherited` ? n.sessionId : e.get(ParentSessionKey)?.rootSessionId ?? t;
}
function applyDecisionGatewayTranscripts(e, t, n) {
	if (!n || !(typeof t == `string` || typeof t.provider == `string` && t.provider.toLowerCase().split(`.`)[0] === `gateway`)) return {
		...e,
		model: t
	};
	let r = mergeGatewayTranscriptSuppression(e.providerOptions, !0);
	return {
		...e,
		model: t,
		providerOptions: r
	};
}
async function decideWithTracing(e, t) {
	let n = getInstrumentationRuntime();
	let r$3 = contextStorage.getStore();
	let i = r$3 ?? new ContextContainer();
	let a = readInstrumentationSessionContext(i);
	let o = resolveDecisionModel(e.model ?? "typesafe-ai/jev");
	if (n === void 0) {
		let t = resolveDefaultContentCapture(a, r());
		let n = shouldSuppressGatewayTranscripts(t);
		let r$2 = fallbackTelemetryForContentCapture(t);
		return decideWithMetadata(applyDecisionGatewayTranscripts(e, o, n), r$2 === void 0 ? void 0 : { telemetry: r$2 });
	}
	let s = i.get(AgentIdentityKey)?.name ?? i.get(SessionAgentKey)?.name ?? `eve`;
	let c = i.get(SessionIdKey);
	let l = {
		idempotencyKey: `decision:${crypto.randomUUID()}`,
		purpose: t,
		model: typeof o == `string` ? { modelId: o } : {
			modelId: o.modelId,
			provider: o.provider
		},
		sessionId: c,
		turnId: i.get(SessionKey)?.turn.id,
		rootSessionId: a.parent?.rootSessionId ?? c,
		traceSessionId: c === void 0 ? void 0 : resolveTraceRootSessionId(i, c)
	};
	let u = n.hooks.hasHandlers?.(`decision.started`, `decision.settled`) === !1 ? void 0 : n.hooks.forTrace?.({
		agentName: s,
		...a.conversation
	}, { ceiling: a.forwardedTracePolicy?.ceiling }) ?? n.hooks;
	let run = async () => {
		await u?.publish({
			...l,
			type: `decision.started`,
			input: {
				state: e.state,
				questions: e.questions
			}
		});
		let t;
		try {
			let r$4 = await startDecisionSpan(n, a, s, l);
			t = r$4?.operation;
			let i = r$4?.telemetry ?? resolveDefaultContentCapture(a, r());
			let c = applyDecisionGatewayTranscripts(e, o, shouldSuppressGatewayTranscripts(i));
			let execute = () => decideWithMetadata(c, { telemetry: i });
			if (!u && !t) return execute();
			let d = await (t === void 0 ? execute() : t.run(execute));
			let f = readGatewayCostData(d.providerMetadata);
			let p = {
				inputTokens: d.usage.inputTokens,
				outputTokens: d.usage.outputTokens
			};
			let m = { answers: d.answers };
			return t?.attributes({
				"gen_ai.response.id": d.response.id,
				"gen_ai.response.model": d.response.modelId,
				...gatewayCostAttributes(f ?? {})
			}), await t?.complete({
				output: decisionResults(e.questions, m),
				usage: p
			}), await u?.publish({
				...l,
				type: `decision.settled`,
				outcome: `completed`,
				output: m,
				usage: {
					...p,
					...f?.cost !== void 0 && { costUsd: f.cost },
					...f?.marketCost !== void 0 && { marketCostUsd: f.marketCost }
				},
				responseId: d.response.id,
				responseModelId: d.response.modelId
			}), d;
		} catch (n) {
			if (r$1.isInstance(n)) {
				let r = { refused: n.questionIds };
				await t?.complete({ output: decisionResults(e.questions, r) }), await u?.publish({
					...l,
					type: `decision.settled`,
					outcome: `refused`,
					output: r
				});
			} else await t?.complete({
				failed: !0,
				errorCode: `decision_error`
			}), await u?.publish({
				...l,
				type: `decision.settled`,
				outcome: `failed`,
				errorCode: `decision_error`
			});
			throw n;
		}
	};
	return u !== void 0 && r$3 === void 0 ? contextStorage.run(i, run) : run();
}
async function startDecisionSpan(e, t, n, r$5) {
	let i = e.otelSettings;
	let a = e.decision;
	if (i === void 0 || a === void 0) return;
	let { sessionId: o, turnId: s } = r$5;
	let c = o === void 0 || s === void 0 ? void 0 : await e.readTurnTraceContext?.(o, s);
	let l = resolveInstrumentationTraceDecision(i, n, t.conversation, t.traceSeed, o === void 0 ? void 0 : readSessionTraceDecision(t.context, o));
	let u = l === void 0 ? void 0 : applyLiveDeliveryAudienceCeiling(l, t.audience, t.forwardedTracePolicy, t.conversation.environment);
	let d = r();
	let f = u?.action === `record` && d?.emit !== !1;
	let p = {
		emit: f,
		recordInputs: f && u.recordInputs && d?.recordInputs !== !1,
		recordOutputs: f && u.recordOutputs && d?.recordOutputs !== !1
	};
	let m = withChannelAudience(context.active(), t.audience);
	o !== void 0 && (m = withOperationTraceContext(m, {
		sessionId: o,
		rootSessionId: t.parent?.rootSessionId,
		traceSessionId: r$5.traceSessionId
	}));
	let h = await a({
		...r$5.model,
		purpose: r$5.purpose,
		identity: o === void 0 || s === void 0 ? void 0 : eveTurnIdentity({
			sessionId: o,
			rootSessionId: t.parent?.rootSessionId,
			turnId: s
		}),
		agentName: i.functionId ?? n,
		capture: p,
		parent: c ?? t.traceSeed,
		context: m
	});
	return {
		operation: h,
		telemetry: {
			integrations: [...getRegisteredTelemetryIntegrations({ excludeEveOtelIntegration: !0 })],
			recordInputs: p.recordInputs && h.capture.emit && h.capture.recordInputs,
			recordOutputs: p.recordOutputs && h.capture.emit && h.capture.recordOutputs
		}
	};
}
async function decideFor(e, t) {
	let n = await decideWithTracing(t, e);
	return await recordUsage({
		...extractProviderCosts(n.providerMetadata),
		inputTokens: n.usage.inputTokens,
		outputTokens: n.usage.outputTokens
	}, { kind: `decision` }), {
		answers: n.answers,
		usage: {
			inputTokens: n.usage.inputTokens,
			outputTokens: n.usage.outputTokens,
			totalTokens: n.usage.totalTokens
		}
	};
}
async function runAgentRouterTask(e, t) {
	throw new Error("You attempted to execute workflow runAgentRouterTask function directly. To start a workflow, use start(runAgentRouterTask) from eve/workflow/api");
}
async function chooseTarget(e, t, n) {
	let r = Object.keys(t);
	if (r.length === 0) throw Error(`agentRouter requires at least one available agent with a description.`);
	return r.length === 1 ? r[0] : (await decideFor(`agent-routing`, {
		signal: n,
		state: { message: e },
		questions: { route: {
			type: `choice`,
			instructions: `Which subagent should handle this task?`,
			criteria: t
		} }
	})).answers.route.choice;
}
runAgentRouterTask.workflowId = `workflow//eve@1.30.0//runAgentRouterTask`;
runAgentRouterTask.workflowId = "workflow//eve@1.30.0//runAgentRouterTask";
c("step//eve@1.30.0//chooseTarget", chooseTarget);
const providedWorkflowTools = {
	agentModelsServe: agentModelsServeWorkflow,
	agentRouterTask: runAgentRouterTask,
	workflowExecute: runWorkflowProgramExecute,
	workflowTask: runWorkflowProgramTask
};
const AGENT_TOOL_MODELS = Symbol.for(`eve.agent-tool-models`);
function parseAgentToolModels(e) {
	if (e === `*`) return { kind: `any` };
	if (typeof e == `function`) return {
		kind: `resolver`,
		resolve: e
	};
	if (!isModelOptions(e)) throw TypeError(`agent({ models }) requires "*", a resolver function, or a record of description strings, keyed by AI Gateway model ID, or { model, description, reasoning?, modelContextWindowTokens?, modelOptions? } entries.`);
	let t = normalizeModelOptions(e);
	if (t.length === 0) throw TypeError(`agent({ models }) requires at least one model.`);
	return {
		kind: `static`,
		options: new Map(t.map((e) => [e.key, e]))
	};
}
function attachAgentToolModels(e, t) {
	return Object.defineProperty(e, AGENT_TOOL_MODELS, {
		configurable: !1,
		enumerable: !1,
		value: t,
		writable: !1
	}), e;
}
function readAgentToolModels(e) {
	if (typeof e == `object` && e) return e[AGENT_TOOL_MODELS];
}
function agent(e = {}) {
	if (typeof e != `object` || !e || Array.isArray(e)) throw TypeError(`agent options must be an object.`);
	let t = Object.keys(e).filter((e) => e !== `models`);
	if (t.length > 0) throw TypeError(`agent options do not support ${t.join(`, `)}.`);
	if (e.models === void 0) return agent$1;
	let n = parseAgentToolModels(e.models);
	let r = n.kind === `static`;
	let i = {
		message: {
			type: `string`,
			description: `The message to send to the agent, with everything it needs to do the work.`
		},
		model: r ? {
			type: `string`,
			enum: [...n.options.keys()],
			description: `Model for a new task. Omit it to use your current model. When continuing a task, omit it or use the task's original model. Models:
${[...n.options.values()].map((e) => `${JSON.stringify(e.key)}: ${e.description}`).join(`
`)}`
		} : {
			type: `string`,
			description: `AI Gateway model ID or model name for a new task (for example, "anthropic/claude-opus-5.5" or "opus 5.5"). Omit it to use your current model. Omit it when continuing a task.`
		}
	};
	r || (i.reasoning = {
		type: `string`,
		enum: [...EXPLICIT_REASONING_LEVELS],
		description: `Reasoning effort for a new task. Omit it for the default reasoning effort. Omit it when continuing a task.`
	});
	let a = defineJsonSchema({
		type: `object`,
		properties: i,
		required: [`message`],
		additionalProperties: !1
	});
	return Object.assign(attachAgentToolModels(frameworkTool(defineWorkflowTool({
		availableInSubagents: !1,
		description: [
			`Delegate an independent, self-contained subtask to a copy of yourself, optionally on another model${r ? `` : ` or reasoning effort`}.`,
			`Prefer doing routine file reads, targeted edits, and test runs directly; delegate only when isolated exploration, a different model, or genuinely independent work saves effort.`,
			`A task keeps the model${r ? `` : ` and reasoning effort`} it started with.`,
			`Specify the goal, expected output, and whether it may edit files (if so, give it a non-overlapping scope).`
		].join(` `),
		inputSchema: a,
		serve: providedWorkflowTools.agentModelsServe
	})), n), { [STATIC_ONLY_TOOL]: !0 });
}
function owningSandboxDefinition(e) {
	return e.inheritance?.definition ?? e.definition;
}
function createRuntimeSandboxRegistry(e) {
	let t = e.sandbox;
	if (t.kind === `parent` && (e.workspaceResourceRoot.contentHash !== void 0 || e.workspaceResourceRoot.rootEntries.length > 0)) throw Error(`Sandbox "${t.logicalPath}" selects parent.sandbox but has managed workspace resources. Remove the child workspace or give the child its own sandbox.`);
	return { sandbox: {
		definition: t,
		workspaceResourceRoot: e.workspaceResourceRoot
	} };
}
function createSandboxProviderFiles(e) {
	let t = resolve(e);
	async function resolvePath(e) {
		let n = resolve(t, e);
		let r = relative(t, n);
		if (r === `` || !r.startsWith(`..${sep}`) && r !== `..`) return n;
		throw Error(`Sandbox provider file path escapes the authored sandbox root: ${e}`);
	}
	return {
		async list() {
			return (await readdir(t, {
				recursive: !0,
				withFileTypes: !0
			}).catch((e) => {
				if (e instanceof Error && `code` in e && e.code === `ENOENT`) return [];
				throw e;
			})).filter((e) => e.isFile()).map((e) => relative(t, resolve(e.parentPath, e.name))).sort();
		},
		async read(e) {
			let n = await resolvePath(e);
			let [r, i] = await Promise.all([realpath(t), realpath(n)]);
			let a = relative(r, i);
			if (a.startsWith(`..${sep}`) || a === `..`) throw Error(`Sandbox provider file resolves outside the authored sandbox root: ${e}`);
			return await readFile(i);
		},
		async readText(e) {
			return Buffer.from(await this.read(e)).toString(`utf8`);
		}
	};
}
function createSandboxPreparedArtifactsManifest(e) {
	return {
		entries: [...e].sort((e, t) => e.nodeId.localeCompare(t.nodeId)),
		kind: "eve-sandbox-prepared-artifacts",
		version: 2
	};
}
const DEFAULT_SANDBOX_TOOLS = {
	bash,
	read_file: readFile$1,
	write_file: writeFile$1,
	edit_file: editFile
};
const PARENT_SANDBOX_SYMBOL = Symbol.for(`eve.sandbox-parent-definition`);
function isParentSandboxConfig(e) {
	return typeof e == `function` && Reflect.get(e, PARENT_SANDBOX_SYMBOL) === !0;
}
async function collectWorkspaceSeedFiles(e) {
	if (e === void 0 || e.length === 0) return [];
	let t = [];
	let walk = async (e, n) => {
		let r = await readdir(join(e, n), { withFileTypes: !0 }).catch(() => []);
		for (let i of r) {
			let r = n.length > 0 ? posix.join(n, i.name) : i.name;
			i.isDirectory() ? await walk(e, r) : i.isFile() && t.push({
				content: new Uint8Array(await readFile(join(e, r))),
				path: r
			});
		}
	};
	for (let t of e) await walk(t, ``);
	return t;
}
function normalizeInlineSandbox(e, t, n, r, i, a, o, s) {
	if (isParentSandboxConfig(e)) {
		let n = createRuntimeSandboxRegistry({
			sandbox: {
				exportName: `default`,
				kind: `parent`,
				logicalPath: `sandbox.ts`,
				revisionHash: ``,
				selector: e,
				sourceId: `inline:${t}:sandbox`,
				sourceKind: `module`
			},
			workspaceResourceRoot: {
				logicalPath: `workspace`,
				rootEntries: []
			}
		});
		let r = a?.registry.sandbox;
		let i = r ? r.inheritance?.definition ?? r.definition : void 0;
		let o = a !== void 0 && r !== void 0 && i?.kind === `independent` ? {
			definition: i,
			nodeId: r.inheritance?.nodeId ?? a.nodeId,
			workspaceResourceRoot: r.inheritance?.workspaceResourceRoot ?? r.workspaceResourceRoot
		} : void 0;
		return {
			prepare: a?.prepare ?? (async () => createSandboxPreparedArtifactsManifest([])),
			registry: o === void 0 ? n : { sandbox: {
				...n.sandbox,
				inheritance: o
			} }
		};
	}
	let c;
	let l;
	let u;
	if (isSandboxEnvironment(e)) c = e, l = defineSandbox(() => e.open());
	else if (typeof e == `function`) {
		let n = getBoundSandboxEnvironment(e);
		if (!n) throw Error(`Agent "${t}" passed a defineSandbox() selector without an environment. Pass a SandboxEnvironment directly (for example JustBashSandbox.environment()) or { environment, select }.`);
		c = n, l = e;
	} else if (typeof e == `object` && e && `environment` in e && isSandboxEnvironment(e.environment)) {
		let t = e.environment;
		c = t, u = typeof e.revision == `string` && e.revision.length > 0 ? e.revision : void 0, l = e.select ?? defineSandbox(() => t.open());
	} else throw Error(`Agent "${t}" passed an invalid inline sandbox definition. Pass a SandboxEnvironment (for example JustBashSandbox.environment()) or { environment, select }.`);
	let d = getSandboxEnvironmentRuntime(c);
	let f = o !== void 0 && o.length > 0;
	let p = s === void 0 ? u === void 0 ? d.prepare === void 0 && !f ? `inline:${t}:${d.providerName}:static` : `inline:${t}:${crypto.randomUUID()}` : `inline:${t}:${u}` : s;
	let m = process.cwd();
	let h;
	return {
		environment: c,
		prepare: () => ((h ??= (async () => {
			let e = (i?.() ?? []).map((e) => normalizeSkillPackage(e));
			let t = function(e) {
				let t = createHash(`sha256`);
				let n = [...e].sort((e, t) => e.name.localeCompare(t.name));
				t.update(`count:${n.length}\0`);
				for (let e of n) {
					t.update(`name:${e.name}\0`);
					let n = [...e.files].sort((e, t) => e.relativePath.localeCompare(t.relativePath));
					for (let e of n) t.update(`file:${e.relativePath}\0`), t.update(e.content), t.update(`\0`);
				}
				return t.digest(`hex`);
			}(e);
			let a = await collectWorkspaceSeedFiles(o);
			let s = function(e) {
				if (e.length === 0) return;
				let t = createHash(`sha256`);
				let n = [...e].sort((e, t) => e.path.localeCompare(t.path));
				t.update(`count:${n.length}\0`);
				for (let e of n) t.update(`file:${e.path}\0`), t.update(e.content), t.update(`\0`);
				return t.digest(`hex`);
			}(a);
			(d.providerName === `docker` || d.providerName === `just-bash` || d.providerName === `local` || d.prepare !== void 0 || e.length > 0 || a.length > 0) && await mkdir(r, {
				mode: 448,
				recursive: !0
			});
			return createSandboxPreparedArtifactsManifest([{
				artifact: await d.implementation.prepare({
					files: createSandboxProviderFiles(resolve(m, `sandbox`)),
					isEmpty: d.prepare === void 0 && e.length === 0 && a.length === 0,
					log: () => void 0,
					populate: async (t) => {
						let n = createConnectionSession(t);
						a.length > 0 && await n.writeFiles({ files: a }), e.length > 0 && await writeSkillPackagesToSandbox({
							sandbox: n,
							skills: e
						}), await d.prepare?.(n);
					},
					resolveProjectPath: (e) => resolve(m, e),
					resourcesDirectory: async () => void 0,
					storagePath: join(r, `.eve`, `sandbox-cache`),
					templateKey: (e) => createSandboxProviderIdentity({
						...e,
						skillsRevision: t,
						sourceRevision: p,
						...s !== void 0 && { workspaceRevision: s }
					})
				}),
				nodeId: n,
				providerName: d.providerName
			}]);
		})()).catch(() => void (h = void 0)), h),
		registry: createRuntimeSandboxRegistry({
			sandbox: {
				environment: c,
				exportName: `default`,
				kind: `independent`,
				logicalPath: `sandbox.ts`,
				providerName: c.provider,
				revisionHash: p,
				selector: l,
				sourceId: `inline:${t}:sandbox`,
				sourceKind: `module`
			},
			workspaceResourceRoot: {
				logicalPath: `workspace`,
				rootEntries: []
			}
		})
	};
}
const FALLBACK_AGENT_MODELS_SERVE_WORKFLOW_ID = `workflow//eve//agentModelsServeWorkflow`;
let inlineCatalogLoader;
const loadInlineModelMetadata = async () => {
	let e = readBundledCompiledArtifacts()?.modelMetadata;
	if (e !== void 0) return e;
	try {
		return await (inlineCatalogLoader ??= createCompiledRuntimeModelCatalogLoader(process.cwd())).loadModelMetadata();
	} catch {
		return inlineCatalogLoader = void 0, EMPTY_MODEL_METADATA;
	}
};
function configSubagentNodeId(e, t) {
	let n = e === void 0 || e === "__root__" || e.startsWith(`inline:`) ? void 0 : e;
	return n === void 0 ? `subagents/${t}` : `${n}/subagents/${t}`;
}
function subagentNodeIdSegments(e) {
	if (e === void 0 || e === "__root__" || e === `root`) return [];
	let t = e.includes(`::`) ? e.split(`::`) : e.split(`/subagents/`);
	let n = [];
	for (let e of t) {
		let t = e;
		let r = [];
		for (; t.startsWith(`ext:`);) {
			let e = /^ext:([^:]+):(.*)$/.exec(t);
			if (e === null) break;
			r.push(e[1]), t = e[2];
		}
		t.replace(/^subagents\//, ``).replace(/^subagent:/, ``).split(`/subagents/`).filter(Boolean).forEach((e, t) => {
			if (t === 0 && r.length > 0) {
				let t = `${r.join(`__`)}__`;
				n.push(e.startsWith(t) ? e : `${t}${e}`);
			} else n.push(e);
		});
	}
	return n;
}
const canonicalSubagentNodeId = (e) => {
	let t = subagentNodeIdSegments(e);
	return t.length === 0 ? "__root__" : t.map((e) => `subagents/${e}`).join(`/`);
};
const inlineMeta = (e) => ({
	exportName: `default`,
	logicalPath: e,
	sourceId: e,
	sourceKind: `module`
});
const extensionNamespaceOf = (e) => {
	let t = e.indexOf(`__`);
	return t > 0 ? e.slice(0, t) : void 0;
};
function resolveChannelsFromConfig(e, t = `agent`) {
	if (e === void 0) return [];
	let n = [];
	for (let [t, r] of Object.entries(e)) {
		let e = typeof r == `function` ? r() : r;
		if (isDisabledRouteSentinel(e)) continue;
		let i = isCompiledChannel(e) ? e : defineChannel(e);
		let a = `channel:${t}`;
		setChannelInstrumentationKind(i, a);
		let o = i.adapter && i.adapter.kind !== "http" ? Object.assign(Object.create(Object.getPrototypeOf(i.adapter)), i.adapter, { kind: a }) : i.adapter;
		let s = getChannelBuildMetadata(i, t);
		let c = extractVercelConnectMetadata(i.vercelConnect ?? s?.externalCredentials);
		let l = definedFields({
			...inlineMeta(`channels/${t}.ts`),
			adapter: o,
			adapterKind: o?.kind ?? a,
			definition: i,
			manifest: s?.manifest,
			name: t,
			receive: i.receive,
			turnPolicy: i.turnPolicy,
			vercelConnect: c
		});
		let u = i.routes ?? [];
		if (u.length === 0) n.push({
			...l,
			fetch: async () => new Response(null, { status: 404 }),
			method: `POST`,
			urlPath: `/`
		});
		else for (let e of u) {
			if (isDisabledRouteSentinel(e)) continue;
			if (readWorkflowFunctionId(e.handler) !== void 0) throw Error(`channels/${t}.ts (${e.method} ${e.path}): ${workflowCallbackErrorMessage(`channel`)}`);
			let r = e.method !== `WEBSOCKET` && isHttpRouteDefinition(e) ? e : void 0;
			let a = e.method === `WEBSOCKET` && isWebSocketRouteDefinition(e) ? e : void 0;
			n.push(definedFields({
				...l,
				cors: e.cors ?? i.cors,
				fetch: async (e, t) => r ? r.handler(e, t) : Response.json({
					error: `No matching route handler.`,
					ok: !1
				}, { status: 404 }),
				handler: r?.handler,
				method: e.method,
				urlPath: e.path,
				websocket: a?.handler
			}));
		}
	}
	return n;
}
function toChannelRouteDescriptors(e, t, n) {
	return e.map((e) => {
		let r = n?.[e.name] ?? e.sourceId;
		return definedFields({
			adapterKind: e.adapter?.kind,
			cors: e.cors,
			exportName: e.exportName ?? `default`,
			kind: `channel`,
			logicalPath: t?.[r]?.logicalPath ?? e.logicalPath,
			manifest: e.manifest,
			method: e.method,
			name: e.name,
			sourceId: r,
			sourceKind: `module`,
			urlPath: e.urlPath,
			vercelConnect: e.vercelConnect
		});
	});
}
function staticModelIdOf(e) {
	return typeof e == `string` ? e : e.provider.split(`.`)[0] === `gateway` ? String(e.modelId || `custom-model`) : formatLanguageModelGatewayId(e);
}
function resolveCompactionModelReference(e) {
	let t = e?.model;
	if (t === void 0) return;
	let n = e?.modelContextWindowTokens;
	if (typeof t == `string`) return definedFields({
		contextWindowTokens: n,
		id: t
	});
	if (!isDefinedModel(t) && isRuntimeLanguageModel(t)) return definedFields({
		contextWindowTokens: n,
		id: staticModelIdOf(t),
		sourceField: `compaction.model`
	});
}
function collectAgentModelRosterTools(e, t) {
	let n = [];
	for (let [r, i] of Object.entries(e.tools ?? {})) {
		if (i === void 0 || isDisabledToolSentinel(i) || isDynamicSentinel(i)) continue;
		let e = readAgentToolModels(i);
		e !== void 0 && n.push({
			agentToolModels: e,
			behavior: {
				availability: [`root-session`],
				handling: {
					entryPoint: `serve`,
					kind: `workflow-tool`,
					workflowId: FALLBACK_AGENT_MODELS_SERVE_WORKFLOW_ID
				}
			},
			description: typeof i.description == `string` ? i.description : `Delegate a task to "${r}".`,
			exportName: `default`,
			inputSchema: toInputSchema(i.inputSchema) ?? UNSPECIFIED_INPUT_SCHEMA,
			logicalPath: `tools/${r}.ts`,
			name: r,
			owner: { kind: `application` },
			sourceId: `inline:${t}:tool:${r}`,
			sourceKind: `module`
		});
	}
	return n;
}
function hydratedStaticModelLayer(e) {
	let { base: t, id: n, label: r, modelMetadata: i, purpose: a, target: o } = e;
	let s = typeof o == `string` ? void 0 : toAiSdkLanguageModel(o);
	let c;
	let hydrate = () => {
		if (t.contextWindowTokens !== void 0) return Promise.resolve(t);
		if (c !== void 0) return c;
		let e = Promise.resolve().then(() => i()).then((n) => {
			if (n.models.length === 0) return c === e && (c = void 0), t;
			let r = typeof o == `string` ? lookupCatalogModelBySlug(n, o) : o.provider.split(`.`)[0] === `gateway` ? lookupCatalogModelBySlug(n, o.modelId) : lookupCatalogModelByProviderModelId(n, o.provider, o.modelId);
			return r === null ? t : definedFields({
				...t,
				contextWindowTokens: r.contextWindowTokens,
				maxOutputTokens: t.maxOutputTokens ?? r.maxOutputTokens
			});
		}, () => (c === e && (c = void 0), t));
		return c = e, e;
	};
	return {
		id: n,
		label: r,
		resolveModel: async (e, t) => {
			if (a === `compaction` != (e.where.model?.purpose === `compaction`)) return await t();
			let n = await hydrate();
			return s === void 0 ? { reference: n } : {
				model: s,
				reference: n
			};
		}
	};
}
function lowerServerWorkflowTool(e, t, n) {
	if (!isObject$1(t) || !isWorkflowToolDefinition(t)) return;
	let r = readWorkflowProgramOptions(t);
	if (r?.tools === !0) {
		let n = Reflect.get(t, `approval`);
		let i = Reflect.get(t, `availableInSubagents`);
		let a = Reflect.get(t, `deferred`) === !0 || void 0;
		let o = Reflect.get(t, `label`);
		let s = Reflect.get(t, `toModelOutput`);
		let c = coreToolDefinition(e, codeModeTool({
			...r.exclude !== void 0 && { exclude: r.exclude },
			maxSubagents: r.maxSubagents
		}));
		return definedFields({
			...c,
			approval: n ?? c.approval,
			availableInSubagents: i ?? c.availableInSubagents,
			deferred: a ?? c.deferred,
			label: o ?? c.label,
			toModelOutput: s ?? c.toModelOutput,
			...i === !1 && { rootOnly: !0 }
		});
	}
	let i = readWorkflowToolEntryPoints(t)[0];
	let a = i ? Reflect.get(t, i) : void 0;
	if (!i || typeof a != `function`) return;
	let o = readWorkflowFunctionId(a);
	o === void 0 && (o = a === providedWorkflowTools.agentModelsServe ? FALLBACK_AGENT_MODELS_SERVE_WORKFLOW_ID : `code-workflow:inline:${n}:${e}:${i}:${crypto.randomUUID()}`, registerCodeWorkflow(o, a));
	let s = Reflect.get(t, `availableInSubagents`);
	if (Reflect.get(t, `endsTurn`) !== void 0 && i !== `execute`) throw Error(`Tool "${e}": "endsTurn" applies only to execute().`);
	let c = Reflect.get(t, `description`);
	return createWorkflowToolHarnessDefinition({
		definition: definedFields({
			approval: Reflect.get(t, `approval`),
			availableInSubagents: s,
			behavior: {
				availability: s === !1 ? [`root-session`] : [],
				handling: {
					kind: `dispatch`,
					target: {
						entryPoint: i,
						kind: `workflow-tool-call`,
						workflowId: o
					}
				}
			},
			deferred: Reflect.get(t, `deferred`) === !0 || void 0,
			description: typeof c == `string` ? c : `Workflow tool ${e}.`,
			endsTurn: Reflect.get(t, `endsTurn`),
			frameworkTool: isFrameworkTool(t),
			inputSchema: toInputSchema(Reflect.get(t, `inputSchema`)) ?? UNSPECIFIED_INPUT_SCHEMA,
			label: Reflect.get(t, `label`),
			name: e,
			outputSchema: toOutputSchema(Reflect.get(t, `outputSchema`)),
			rootOnly: s === !1 || void 0,
			toModelOutput: Reflect.get(t, `toModelOutput`),
			...programFields(r)
		}),
		...r !== void 0 && { executeInput: (e) => createWorkflowProgramExecuteInput(r, e) },
		workflowId: o
	});
}
function lowerSubagentNodes(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	let i = [];
	for (let [a, o] of Object.entries(e.subagents ?? {})) {
		let e = configSubagentNodeId(n, a);
		let s = {
			exportName: `default`,
			logicalPath: `${e}.ts`,
			name: a,
			nodeId: e,
			sourceId: `inline:${t}:subagent:${a}`,
			sourceKind: `module`
		};
		isDynamicSentinel(o) ? i.push({
			...s,
			dynamic: {
				evaluate: dynamicEvaluate(o),
				logicalPath: s.logicalPath,
				sourceId: s.sourceId,
				sourceKind: `module`
			},
			kind: `subagent`
		}) : isRemoteAgentDefinition(o) ? i.push(definedFields({
			...s,
			auth: o.auth,
			description: o.description ?? `Remote agent ${a}.`,
			forwardPrincipal: o.forwardPrincipal,
			headers: o.headers,
			kind: `remote`,
			path: o.path ?? `/api/eve`,
			resolveUrl: typeof o.url == `function` ? o.url : void 0,
			tool: o.tool,
			url: typeof o.url == `string` ? o.url : ``
		})) : (r.set(e, o), i.push(definedFields({
			...s,
			description: o.description ?? `Subagent ${a}.`,
			kind: `subagent`,
			tool: o.tool
		})));
	}
	return {
		childConfigs: r,
		delegationNodes: i,
		registry: createRuntimeSubagentRegistry({ subagents: i })
	};
}
function collectSubagentRegistries(e, t = `agent`) {
	if (e === void 0) return [];
	let n = [];
	let walk = (e, r) => {
		let i = flattenAgentConfigExtensions(e);
		let a = lowerSubagentNodes(i, i.name ?? t, r);
		n.push(a.registry);
		for (let [e, t] of Object.entries(i.subagents ?? {})) if (!isRemoteAgentDefinition(t)) {
			if (isDynamicSentinel(t)) {
				let n = t;
				n.subagents !== void 0 && walk(n, configSubagentNodeId(r, e));
			} else walk(t, configSubagentNodeId(r, e));
		}
	};
	return walk(e, "__root__"), n;
}
function lowerNodeBase(e, t, n, r, i, a) {
	let o = resolveChannelsFromConfig(e.channels, t);
	let s = [];
	let c = [];
	for (let [t, n] of Object.entries(e.connections ?? {})) {
		let e = resolveConnectionValue({
			...inlineMeta(`connections/${t}.ts`),
			connectionName: t
		}, n, { kind: `application` });
		e.kind === `dynamic` ? c.push(connectionLayer(e.definition)) : s.push(e.definition);
	}
	let l = [];
	let u = e.sandbox === void 0 ? void 0 : normalizeInlineSandbox(e.sandbox, t, n, r, () => l, i, e.workspaceSpec?.sourcePaths, a);
	let d = function(e, t, n) {
		if (!e) return {
			dynamic: [],
			static: []
		};
		let r = [];
		let i = [];
		for (let [t, a] of skillEntriesOf(e)) if (isDynamicSentinel(a)) {
			let e = extensionNamespaceOf(t);
			i.push(skillLayer({
				...inlineMeta(`skills/${t}.ts`),
				evaluate: dynamicEvaluate(a),
				...e !== void 0 && { extensionNamespace: e },
				kind: `skill`,
				slug: t
			}, { sandboxProvider: n }));
		} else {
			let e = a;
			r.push({
				...e,
				name: t,
				owner: e.owner ?? { kind: `application` },
				sourceId: e.sourceId ?? `skills/${t}/SKILL.md`
			});
		}
		let a = r.map(normalizeSkillPackage).filter((e) => e.files.length > 1);
		let o = new Set(a.map((e) => e.name));
		let s = /* @__PURE__ */ new WeakSet();
		return {
			dynamic: i,
			static: r,
			syncStaticToSandbox: (e) => (a.length && !s.has(e) && (s.add(e), e.prepare(async (e) => {
				await writeSkillPackagesToSandbox({
					sandbox: await e(),
					skills: a
				});
			})), o)
		};
	}(e.skills, t, u?.environment?.provider);
	l = d.static;
	let f = lowerSubagentNodes(e, t, n);
	return {
		channels: o,
		dynamicConnections: c,
		hasConnections: s.length > 0 || c.length > 0,
		sandboxInfo: u,
		skillsInfo: d,
		staticConnections: s,
		subagents: f
	};
}
function createServerLoweringHooks(e, t = {}) {
	let n = t.workflowRuns === !0;
	let r = e === void 0;
	let i = t.modelMetadata ?? loadInlineModelMetadata;
	let a = /* @__PURE__ */ new Map();
	let findParentSandbox = (e) => {
		let t = e;
		for (;;) {
			let e = t.lastIndexOf(`/subagent:`);
			if (e === -1) return;
			t = t.slice(0, e);
			let n = a.get(t);
			if (n !== void 0) return n;
		}
	};
	return { prepareNode({ def: o, effectiveApproval: s, hasStableIdentity: c, name: l, nodeId: u, runtimeInstanceId: d }) {
		let f = flattenAgentConfigExtensions(o);
		let p = t.sandboxAppRoot ?? join(tmpdir(), `eve-inline-sandbox-${l.replace(/[^a-zA-Z0-9._-]+/g, `_`)}-${d}`);
		let m = lowerNodeBase(f, l, u, p, findParentSandbox(u));
		m.sandboxInfo !== void 0 && a.set(u, {
			nodeId: u,
			prepare: m.sandboxInfo.prepare,
			registry: m.sandboxInfo.registry
		});
		let h = u === "__root__" || u.startsWith(`inline:`) && !u.includes(`/subagent:`);
		let g = {
			...m.sandboxInfo && f.defaultTools !== !1 ? DEFAULT_SANDBOX_TOOLS : {},
			...n && h && f.defaultTools !== !1 && f.tool !== !1 && !(f.tools !== void 0 && "agent" in f.tools) && { ["agent"]: agent() },
			...f.tools
		};
		let _ = [...f.disabledTools ?? []];
		let v = {};
		let y = /* @__PURE__ */ new Map();
		let b = [];
		let x = [];
		for (let [e, t] of Object.entries(g)) {
			if (t === void 0) continue;
			if (isDisabledToolSentinel(t)) {
				_.push(e);
				continue;
			}
			if (isDynamicSentinel(t)) {
				let n = extensionNamespaceOf(e);
				b.push({
					...inlineMeta(`tools/${e}.ts`),
					evaluate: dynamicEvaluate(t),
					...n !== void 0 && { extensionNamespace: n },
					kind: `tool`,
					slug: e
				});
				continue;
			}
			if (isWebSearchToolDefinition(t)) {
				let r = validateWebSearchSelectionWithOptions(t, `Inline agent "${l}" tool "${e}":`);
				let i = webSearchHarnessToolDefinition(e, r);
				n ? y.set(e, i) : x.push([e, i]);
				continue;
			}
			let i = lowerSelfAgentFrameworkTool(e, t, u, { deferSelfAgent: f.tool === `deferred` });
			let a = readAgentToolModels(t);
			if (i !== void 0 || a !== void 0) {
				if (f.tool === !1 || !h) continue;
				if (n || r) {
					let r = a === void 0 ? i : lowerServerWorkflowTool(e, t, l);
					r !== void 0 && (a !== void 0 && registerStaticToolSource(e, t), n ? y.set(e, r) : x.push([e, r]));
				}
				continue;
			}
			if (!(isObject$1(t) && Reflect.get(t, PORTABLE_BUILTIN_TOOL) !== void 0) && (n || r)) {
				if (isObject$1(t) && !isWorkflowToolDefinition(t) && readWorkflowFunctionId(Reflect.get(t, `execute`)) !== void 0) throw Error(`Tool "${e}": Workflow executors require defineWorkflowTool() from "eve/tools".`);
				let r = lowerServerWorkflowTool(e, t, l);
				if (r !== void 0) {
					registerStaticToolSource(e, t), n ? y.set(e, r) : x.push([e, r]);
					continue;
				}
			}
			let o = lowerPortableTool(e, t, !0) ?? t;
			registerStaticToolSource(e, t), v[e] = o, n && y.set(e, coreToolDefinition(e, o));
		}
		let S = /* @__PURE__ */ new Set([
			...Object.keys(v),
			...y.keys(),
			...x.map(([e]) => e)
		]);
		let C = /* @__PURE__ */ new Set([
			...[...y.values(), ...x.map(([, e]) => e)].filter((e) => workflowIdForHandling(e.behavior?.handling) !== void 0).map((e) => e.name),
			...m.subagents.registry.preparedTools.map((e) => e.name),
			...m.subagents.registry.dynamicResolvers.map((e) => e.name)
		]);
		let w = {
			allowSelfAgent: f.tool !== !1 && (n || r),
			nodeId: u,
			reservedWorkflowNames: C,
			staticToolNames: S
		};
		let T = b.map((e) => toolLayerFor(e, w));
		let E = x.length === 0 ? void 0 : {
			id: `inline:${l}:web-search`,
			label: `${l}#web-search`,
			resolveTools: async (e, t) => {
				let n = await t();
				let r = new Map(n.entries);
				for (let [e, t] of x) r.set(e, {
					definition: t,
					source: `tool`
				});
				return {
					...n,
					entries: r
				};
			}
		};
		let D = f.id ?? `inline:${l}:${d}`;
		let O = resolveCompactionModelReference(f.compaction);
		let k = configuredModelIdOf(f.model);
		let A = function(e, t, n) {
			return e ? (Array.isArray(e) ? e.map((e, t) => [t === 0 ? `memory` : `memory_${t}`, e]) : typeof e == `object` && e && `provider` in e && `scope` in e ? [[`memory`, e]] : Object.entries(e)).map(([e, r]) => {
				if (!n && r.namespace === void 0) throw Error(`Inline agent "${t}" configures memory slot "${e}" without an explicit \`namespace\` or stable agent identity. Set \`namespace\` on \`defineMemory({ namespace, ... })\` so distinct inline agents do not share default memory keys.`);
				return {
					...r,
					...inlineMeta(`memory/${e}.ts`),
					offersTools: !0,
					slot: e
				};
			}) : [];
		}(f.memory, l, c || t.appRoot !== void 0);
		let j = {
			...t.appRoot !== void 0 && { appRoot: t.appRoot },
			...O !== void 0 && { compactionModelId: O.id },
			...k !== void 0 && { defaultModelId: k },
			nodeId: u
		};
		let { dynamic: M, staticSystem: N, staticUser: P } = function(e, t) {
			let n = [];
			let r = [];
			let i = [];
			return instructionEntriesOf(e).forEach(([e, t], a) => {
				let o = e === void 0 ? void 0 : e === `instructions` || e.startsWith(`instructions/`) ? e : `instructions/${e}`;
				if (typeof t == `string`) {
					let e = t.trim();
					e && n.push(o === void 0 ? t : renderInstructionsBlock({
						content: e,
						name: o
					}));
				} else if (isDynamicSentinel(t)) {
					let n = e ?? `instructions_${a}`;
					let r = dynamicEvaluate(t);
					i.push(dynamicInstructionsLayer({
						...inlineMeta(`instructions/${n}.ts`),
						evaluate: (async (e) => {
							let t = await r(e);
							if (typeof t != `string`) return t;
							let n = t.trim();
							return n ? defineInstructions({ content: n }) : null;
						}),
						kind: `instructions`,
						slug: n
					}));
				} else {
					let e = t.content.trim();
					if (!e) return;
					t.role === `user` ? r.push({
						content: e,
						name: o ?? `inline_${a}`,
						role: `user`
					}) : n.push(o === void 0 ? e : renderInstructionsBlock({
						content: e,
						name: o
					}));
				}
			}), {
				dynamic: i,
				staticSystem: n,
				staticUser: r
			};
		}(f.instructions, l);
		let F = /* @__PURE__ */ new Set([...Object.keys(f.tools ?? {}), ..._]);
		let I = resolveInlineScheduleCollections(f.schedules, l);
		let L = {};
		let R = [];
		if (f.tool !== !1) for (let e of m.subagents.delegationNodes) if (e.kind === `subagent` && e.dynamic !== void 0) R.push(subagentLayerFor({
			...e.dynamic,
			kind: `subagent`,
			name: e.name,
			nodeId: e.nodeId
		}, {
			modelMetadata: i,
			nodeId: u,
			staticToolNames: S
		}));
		else if (e.kind === `remote` || n || r) {
			if (e.tool === !1) continue;
			let t = createPreparedWorkflowToolHarnessDefinition(createPreparedRuntimeSubagentTool(e));
			if (n && e.kind === `subagent`) y.set(t.name, t);
			else {
				let n = `subagent:${e.nodeId}`;
				R.push({
					id: n,
					label: `${e.nodeId}.ts`,
					resolveTools: async (e, r) => {
						let i = await r();
						let a = new Map(i.entries);
						return a.has(t.name) || a.set(t.name, {
							definition: t,
							source: n
						}), {
							...i,
							catalog: void 0,
							entries: a
						};
					},
					staticTools: /* @__PURE__ */ new Map([[t.name, {
						definition: t,
						source: n
					}]])
				});
			}
		} else {
			let t = m.subagents.childConfigs.get(e.nodeId);
			t !== void 0 && (L[e.name] = t);
		}
		let z = hookListOf(f.hooks).map(([e, t]) => {
			assertHookForm(t, `defineAgent().hooks[${e}]`);
			let n = {
				...inlineMeta(`hooks/${e}.ts`),
				events: t.events,
				slug: e
			};
			return hookLayer(n, {
				name: D,
				nodeId: u
			});
		});
		let B = definedFields({
			agentApproval: s,
			channels: m.channels.length > 0 ? m.channels : void 0
		});
		let readSubscriptions = (e) => readSubscriptionAccessFromContext(B, activeAlsContext(), e);
		let V = null;
		let H = e && (m.hasConnections || m.sandboxInfo || m.channels.length > 0 || I.length > 0) ? e.bindNode(definedFields({
			agentId: D,
			agentName: f.name ?? l,
			channels: m.channels.length > 0 ? m.channels : void 0,
			connections: m.hasConnections ? () => m.staticConnections : void 0,
			nodeId: u,
			sandbox: m.sandboxInfo ? async () => ({
				registry: m.sandboxInfo.registry,
				template: {
					appRoot: p,
					prepareSandboxes: async () => {
						V = await m.sandboxInfo.prepare();
					},
					preparedArtifacts: () => V
				}
			}) : void 0,
			scheduleCollections: I.length > 0 ? I : void 0
		})) : void 0;
		let U = collectAgentModelRosterTools(f, l);
		return definedFields({
			agentId: D,
			capabilityHarnesses: [createSubscriptionsHarness({ access: readSubscriptions })],
			channels: m.channels.length > 0 ? m.channels : void 0,
			compactionModel: typeof f.compaction?.model == `string` ? O : void 0,
			connectionsLayer: m.hasConnections ? connectionsLayer : void 0,
			disabledTools: _.length > 0 ? _ : void 0,
			dynamicConnections: m.dynamicConnections,
			dynamicInstructions: M,
			dynamicSkills: m.skillsInfo.dynamic,
			dynamicSubagents: R,
			dynamicTools: T,
			hasConnections: m.hasConnections,
			hooks: z,
			memory: [...A.map((e) => memoryLayer(e, j)), ...A.filter((e) => e.offersTools === !0 && !F.has(e.slot)).map((e) => memoryToolsLayer(e, j))],
			modelLayers: function(e, t, n, r) {
				let i = {
					contextWindowTokens: e.modelContextWindowTokens,
					reasoning: e.reasoning
				};
				let resolveChoice = async (e, t) => {
					let r = await resolveRuntimeModelSelection({
						durability: `live`,
						modelMetadata: n,
						selection: e
					});
					let i = definedFields({
						...r.reference,
						contextWindowTokens: r.reference.contextWindowTokens ?? t.contextWindowTokens,
						reasoning: r.reference.reasoning ?? t.reasoning
					});
					let a = r.model === void 0 ? { reference: i } : {
						model: r.model,
						reference: i
					};
					return a.model === void 0 ? { choice: a } : {
						choice: a,
						live: a
					};
				};
				let a = [];
				let o = resolveCompactionModelReference(e.compaction);
				if (o !== void 0 && a.push(hydratedStaticModelLayer({
					base: o,
					id: `eve.model.compaction`,
					label: `agent.ts#compaction.model`,
					modelMetadata: n,
					purpose: `compaction`,
					target: e.compaction.model
				})), isDefinedModel(e.model)) {
					let t = definedFields({
						model: e.model,
						modelContextWindowTokens: e.modelContextWindowTokens,
						modelOptions: e.modelOptions,
						reasoning: e.reasoning
					});
					a.push({
						id: `eve.model.defined`,
						label: `agent.ts#model`,
						resolveModel: async (e, n) => e.where.model?.purpose === `compaction` ? await n() : (await resolveChoice(t, i)).choice
					});
				} else (typeof e.model == `string` || !isDynamicModelDefinition(e.model) && isRuntimeLanguageModel(e.model)) && a.push(hydratedStaticModelLayer({
					base: definedFields({
						...e.modelOptions,
						contextWindowTokens: e.modelContextWindowTokens,
						id: staticModelIdOf(e.model),
						reasoning: e.reasoning
					}),
					id: `eve.model`,
					label: `agent.ts#model`,
					modelMetadata: n,
					purpose: `turn`,
					target: e.model
				}));
				return isDynamicModelDefinition(e.model) && a.push(dynamicModelSlotLayer({
					id: `model:agent`,
					label: `agent.ts#model`
				}, authoredEvaluate(dynamicEvaluate(e.model)), async (t) => {
					try {
						return await resolveEveDynamicModel(t, { modelMetadata: n }, {
							contextWindowTokens: i.contextWindowTokens,
							id: typeof e.model == `string` ? e.model : `custom-model`,
							reasoning: i.reasoning
						});
					} catch (e) {
						let n = typeof t == `object` && t && `model` in t ? t : void 0;
						let r = n ? n.model : t;
						if (isRuntimeLanguageModel(r) && !isDefinedModel(r)) {
							let e = String(r.modelId || `custom-model`);
							let t = typeof r.provider == `string` && r.provider ? r.provider.split(`.`)[0] : void 0;
							let a = {
								model: toAiSdkLanguageModel(r),
								reference: definedFields({
									contextWindowTokens: n?.modelContextWindowTokens ?? i.contextWindowTokens,
									gatewayAgentTag: n?.modelOptions?.gatewayAgentTag,
									id: t && !e.includes(`/`) ? `${t}/${e}` : e,
									promptCache: n?.modelOptions?.promptCache,
									providerOptions: n?.modelOptions?.providerOptions,
									reasoning: n?.reasoning ?? i.reasoning
								})
							};
							return {
								choice: a,
								live: a
							};
						}
						throw e;
					}
				}), parentModelLayerFor({
					modelMetadata: n,
					tools: r
				})), a;
			}(f, l, i, U),
			parentModelLayer: parentModelLayerFor({
				modelMetadata: i,
				tools: U
			}),
			postLayers: E === void 0 ? void 0 : [E],
			resolveModel: t.resolveModel ?? (async (e) => e.liveModelId !== void 0 || e.credentialed === !0 ? await resolveRuntimeModelReference(e) : e.id),
			sandboxProvider: m.sandboxInfo?.environment?.provider,
			schedules: scheduleToolsLayers(I.filter((e) => e.offersTools === !0 && !F.has(scheduleCollectionToolSlot(e))), { staticToolNames: S }),
			searchSources: [createSubscriptionsSearchSource({ access: readSubscriptions })],
			staticInstructionsSystem: N,
			staticInstructionsUser: P,
			staticSkills: m.skillsInfo.static,
			staticTools: v,
			staticToolsLayer: n && y.size > 0 ? {
				...staticToolsLayerFor(y),
				id: `eve.compiled-tools`
			} : void 0,
			stepLifecycle: H,
			subagents: Object.keys(L).length > 0 ? L : void 0,
			syncStaticSkillsToSandbox: n || r ? void 0 : m.skillsInfo.syncStaticToSandbox,
			workspaceSpec: f.workspaceSpec
		});
	} };
}
const toServerCoreAgentInput = (e, t = `agent`, n, r, i) => {
	if (!isDefinedAgent(e) && e?.model === void 0) throw Error(`Expected an agent created with defineAgent({...}) or loadAgent(dir) for "${t}".`);
	return lowerAgentConfigNode(e, e.name ?? t, createServerLoweringHooks(n, i), r === void 0 ? void 0 : {
		hasStableIdentity: e.name !== void 0 || t !== `agent`,
		nodeId: r,
		runtimeInstanceId: crypto.randomUUID()
	});
};
function sandboxRevisionHashForNode(e, t) {
	if (e === void 0) return;
	let n = e.nodes[t];
	if (n !== void 0) return n.sandboxRevisionHash;
	let r = canonicalSubagentNodeId(t);
	for (let [t, n] of Object.entries(e.nodes)) if (canonicalSubagentNodeId(t) === r) return n.sandboxRevisionHash;
}
function buildDynamicSubagentDefinition(e, t, n, r) {
	let i = e.subagents?.[t];
	let a = typeof i == `object` && i ? i : void 0;
	let o = isDefinedModel(e.model) ? e.model.id === n.model.id && (n.model.credentialed === !0 || n.model.source !== void 0) ? e.model : void 0 : matchConfiguredModel(e.model, { id: n.model.id }, { allowDefinedModel: !1 });
	return {
		...definedFields({
			channels: a?.channels,
			connections: a?.connections,
			defaultTools: a?.defaultTools,
			disabledTools: a?.disabledTools,
			extensions: a?.extensions,
			hooks: a?.hooks,
			instructions: a?.instructions,
			memory: a?.memory,
			name: a?.name ?? t,
			sandbox: a?.sandbox,
			schedules: a?.schedules,
			skills: a?.skills,
			subagents: a?.subagents,
			tools: a?.tools,
			workspaceSpec: a?.workspaceSpec,
			approval: r,
			compaction: n.compaction === void 0 ? void 0 : definedFields({
				model: n.compaction.model?.id,
				threshold: n.compaction.thresholdPercent
			}),
			limits: n.limits,
			modelContextWindowTokens: n.model.contextWindowTokens,
			reasoning: n.reasoning,
			tool: n.tool
		}),
		description: n.description,
		model: o ?? n.model.id
	};
}
function sessionAgentFromConfig(e, t = {}) {
	let n = flattenAgentConfigExtensions(e);
	let r = t.rootApproval ?? n.approval;
	let i = t.nodeId !== void 0 && t.isTargetConfig !== !0 ? function(e, t, n, r) {
		let i = subagentNodeIdSegments(t);
		let a = e;
		let o = r;
		for (let e = 0; e < i.length; e += 1) {
			let r = i[e];
			let s = a.subagents?.[r];
			if (s === void 0 || isRemoteAgentDefinition(s)) throw Error(`Subagent node "${t}" could not be found in agent config.`);
			if (isDynamicSentinel(s)) {
				if (e === i.length - 1) return assertDynamicSubagentConfigSelected(!0, n), {
					config: buildDynamicSubagentDefinition(a, r, n, o),
					configResolver: !0,
					effectiveApproval: o
				};
				if (typeof s != `object` || !s) throw Error(`Subagent node "${t}" could not be found in agent config.`);
				a = flattenAgentConfigExtensions(s);
			} else a = flattenAgentConfigExtensions(s), o = resolveAgentApproval(o, a.approval);
		}
		return {
			config: a,
			effectiveApproval: o
		};
	}(n, t.nodeId, t.dynamicSubagentAgentConfig, r) : {
		config: n,
		effectiveApproval: resolveAgentApproval(r, t.nodeId === void 0 ? void 0 : n.approval)
	};
	let a = i.config;
	let o = i.effectiveApproval;
	let s = i.configResolver ?? t.configResolver;
	let c = a.limits?.sessionUsage ?? t.rootSessionUsage ?? n.limits?.sessionUsage;
	let l = {
		...a,
		...o !== void 0 && { approval: o },
		...c !== void 0 && c !== a.limits?.sessionUsage && { limits: {
			...a.limits,
			sessionUsage: c
		} }
	};
	let u = t.name ?? l.name ?? t.id ?? l.id ?? `agent`;
	let d = crypto.randomUUID();
	let f = t.id ?? l.id ?? `config:${u}:${d}`;
	let p = t.nodeId;
	let m = p ?? "__root__";
	let h = t.revision ?? `config:${f}:${d}`;
	let g = t.sandboxAppRoot ?? t.appRoot ?? join(tmpdir(), `eve-config-sandbox-${u.replace(/[^a-zA-Z0-9._-]+/g, `_`)}-${d}`);
	let _ = (() => {
		if (t.parentSandbox !== void 0) return t.parentSandbox;
		if (t.isTargetConfig === !0 || m === "__root__") return;
		let e = n;
		let r = "__root__";
		let i;
		for (let n of subagentNodeIdSegments(m)) {
			if (e.sandbox !== void 0) {
				let n = normalizeInlineSandbox(e.sandbox, e.name ?? u, r, g, void 0, i, void 0, sandboxRevisionHashForNode(t.hostMetadata, r));
				i = {
					nodeId: r,
					prepare: n.prepare,
					registry: n.registry
				};
			}
			let a = e.subagents?.[n];
			if (!a || typeof a != `object` || isRemoteAgentDefinition(a)) break;
			e = flattenAgentConfigExtensions(a), r = configSubagentNodeId(r, n);
		}
		return i;
	})();
	let v = lowerNodeBase(l, u, m, g, _, sandboxRevisionHashForNode(t.hostMetadata, m));
	let y = createRuntimeAdapterRegistry({ channels: v.channels });
	let b = collectAgentModelRosterTools(l, l.name ?? u);
	let x = { nodesByNodeId: new Map([...v.subagents.childConfigs.entries()].map(([e, t]) => [e, { sandboxRegistry: { sandbox: t.sandbox === void 0 ? null : { definition: { kind: isParentSandboxConfig(t.sandbox) ? `parent` : `independent` } } } }])) };
	let S = null;
	let C = /* @__PURE__ */ new Map();
	let makeChildOptions = (e, n, r = !1) => definedFields({
		appRoot: t.appRoot,
		compiledArtifactsSource: t.compiledArtifactsSource,
		hostMetadata: t.hostMetadata,
		id: `${f}:${e}`,
		isTargetConfig: r ? !0 : void 0,
		modelMetadata: t.modelMetadata,
		name: n,
		nodeId: e,
		parentSandbox: v.sandboxInfo === void 0 ? _ : {
			nodeId: m,
			prepare: v.sandboxInfo.prepare,
			registry: v.sandboxInfo.registry
		},
		preparedArtifacts: t.preparedArtifacts,
		revision: h,
		rootApproval: o,
		rootSessionUsage: c,
		sandboxAppRoot: g
	});
	let resolveChildAgent = (t, n) => {
		if (t === "__root__" || t === m) return E;
		let r = C.get(t);
		if (r !== void 0) return r;
		let i = v.subagents.childConfigs.get(t);
		let a = t.split(`/`).at(-1) ?? `subagent`;
		if (i !== void 0) {
			let n = sessionAgentFromConfig(e, makeChildOptions(t, i.name ?? a));
			return C.set(t, n), n;
		}
		if (n !== void 0) return sessionAgentFromConfig(buildDynamicSubagentDefinition(l, a, n, o), {
			...makeChildOptions(t, a, !0),
			configResolver: !0
		});
	};
	let w = t.compiledArtifactsSource !== void 0 && t.compiledArtifactsSource.kind !== `memory` ? t.compiledArtifactsSource : void 0;
	let T = t.runtimeReferenceId === void 0 ? w === void 0 ? {
		id: `config:${f}:${p ?? "__root__"}`,
		kind: `runtime`
	} : {
		kind: `bundle`,
		...p !== void 0 && { nodeId: p },
		source: w
	} : {
		id: t.runtimeReferenceId,
		kind: `runtime`
	};
	let E = createSessionAgent({
		adapters: y,
		...t.appRoot !== void 0 && { appRoot: t.appRoot },
		channels: () => v.channels,
		config: l,
		...s !== void 0 && { configResolver: s },
		connections: () => v.hasConnections ? v.staticConnections : void 0,
		delegates: (e) => {
			let t = {};
			m === "__root__" && (t["agent"] = { description: l.description ?? `Delegate a subtask to a fresh ${u} session with its own context.` });
			for (let [e, n] of v.subagents.registry.subagentsByName) t[e] = { description: n.prepared?.description ?? `` };
			for (let n of Object.values(readDynamicSubagentSelections(e))) t[n.prepared.name] = { description: n.prepared.description ?? (n.kind === `remote` ? n.remoteAgent.description : void 0) ?? `` };
			return t;
		},
		harness: async () => createCoreAgent(toServerCoreAgentInput(l, u, void 0, p, {
			...t.appRoot !== void 0 && { appRoot: t.appRoot },
			modelMetadata: t.modelMetadata,
			sandboxAppRoot: g,
			workflowRuns: !0
		})).harness,
		...t.hostMetadata !== void 0 && { hostMetadata: t.hostMetadata },
		id: () => f,
		...t.modelMetadata !== void 0 && { modelMetadata: t.modelMetadata },
		name: () => l.name ?? t.name ?? u,
		nodeId: () => p,
		reference: () => T,
		resolveModel: (e) => {
			if (e.sourceModelOption !== void 0) for (let t of Object.values(l.tools ?? {})) {
				let n = readAgentToolModels(t);
				let r = n?.kind === `static` ? n.options.get(e.sourceModelOption) : void 0;
				if (r === void 0) continue;
				let i = selectionModel(r.selection);
				let a = matchConfiguredModel(i, {
					...e,
					source: e.source ?? !0
				});
				if (a !== void 0) return Promise.resolve(a);
			}
			else {
				let t = e.sourceField === `compaction.model` ? l.compaction?.model : l.model;
				let n = matchConfiguredModel(t, e, { allowDefinedModel: e.sourceField !== `compaction.model` });
				if (n !== void 0) return Promise.resolve(n);
			}
			return resolveRuntimeModelReference(e);
		},
		revision: async () => {
			let e = process.env.VERCEL_DEPLOYMENT_ID?.trim();
			return e ? `deployment:${e}` : h;
		},
		roster: (e) => agentConfigRoster({
			graph: x,
			...t.modelMetadata !== void 0 && { modelMetadata: t.modelMetadata },
			nodeId: p,
			resolveChildRuntime: w === void 0 ? createDirectChildRuntime(resolveChildAgent) : (e, t) => ({
				agentSessionRuntimeOverrides: t,
				compiledArtifactsSource: w,
				dynamicSubagentAgentConfig: e.dynamicSubagentAgentConfig,
				nodeId: e.action.nodeId
			}),
			subagentRegistry: v.subagents.registry,
			...b.length > 0 && { tools: b }
		}, e),
		sandbox: async () => v.sandboxInfo === void 0 ? void 0 : {
			registry: v.sandboxInfo.registry,
			template: {
				appRoot: g,
				...t.compiledArtifactsSource !== void 0 && { compiledArtifactsSource: t.compiledArtifactsSource },
				...w === void 0 && t.preparedArtifacts === void 0 && { prepareSandboxes: async () => {
					S = await v.sandboxInfo.prepare();
				} },
				...w === void 0 ? { preparedArtifacts: () => t.preparedArtifacts?.() ?? S } : t.preparedArtifacts === void 0 ? {} : { preparedArtifacts: t.preparedArtifacts }
			}
		},
		settings: () => settingsOf({
			compactionModel: resolveCompactionModelReference(l.compaction),
			compactionThresholdPercent: l.compaction?.threshold,
			eagerToolExecution: l.experimental?.eagerToolExecution,
			modelCallsPerStep: l.experimental?.workflow?.modelCallsPerStep,
			reasoning: l.reasoning,
			retention: l.experimental?.workflow?.retention,
			sessionTimeoutMs: l.limits?.sessionTimeoutMs,
			sessionUsage: () => l.limits?.sessionUsage,
			workflowVm: l.experimental?.workflow?.vm ?? n.experimental?.workflow?.vm
		}),
		source: t.compiledArtifactsSource ?? createMemoryRuntimeCompiledArtifactsSource({
			agentConfig: n,
			appRoot: g,
			hostMetadata: t.hostMetadata ?? createMinimalHostMetadata({
				agentConfig: n,
				agentName: l.name ?? t.name ?? u,
				appRoot: g
			}),
			id: `memory:${t.id ?? u}:${h}`,
			metadata: null,
			modelMetadata: EMPTY_MODEL_METADATA,
			sandboxAppRoot: g
		})
	});
	return E;
}
function createMinimalHostMetadata(e) {
	let t = e.agentRoot ?? `${e.appRoot}/agent`;
	let n = extractSandboxProviderName(e.agentConfig?.sandbox);
	let r = resolveChannelsFromConfig({
		...createDefaultRootChannels(),
		...e.agentConfig?.channels
	}, e.agentName);
	let i = [...e.agentConfig?.build?.externalDependencies ?? []];
	let progBacking = (t) => ({
		kind: `programmatic`,
		moduleId: t,
		registryId: e.agentName,
		revision: `inline`
	});
	let a = Object.entries(e.agentConfig?.tools ?? {});
	let o = Object.fromEntries([...r.map((e) => [e.sourceId, {
		backing: progBacking(e.sourceId),
		logicalPath: e.logicalPath,
		owner: e.name === `eve` || e.name === `home` ? {
			feature: e.name,
			kind: `framework`
		} : { kind: `application` },
		usage: {
			compile: !1,
			runtimeEntry: !0
		}
	}]), ...a.map(([e, t]) => [`tool:${e}`, {
		backing: progBacking(`tool:${e}`),
		logicalPath: `tools/${e}.ts`,
		owner: isFrameworkTool(t) ? {
			feature: `default-tools`,
			kind: `framework`
		} : { kind: `application` },
		usage: {
			compile: !1,
			runtimeEntry: !0
		}
	}])]);
	let s = a.filter(([, e]) => isDisabledToolSentinel(e)).map(([e]) => ({
		kind: `disabled`,
		source: {
			backing: progBacking(`tool:${e}`),
			form: `direct`,
			layer: `application`,
			logicalPath: `tools/${e}.ts`,
			owner: { kind: `application` },
			sourceId: `tool:${e}`
		}
	}));
	return {
		agentName: e.agentName,
		agentRoot: t,
		appRoot: e.appRoot,
		diagnosticsSummary: {
			errors: 0,
			warnings: 0
		},
		extensionMounts: [],
		externalDependencies: i,
		nodes: { ["__root__"]: {
			agentRoot: t,
			appRoot: e.appRoot,
			bindings: o,
			channelRoutes: createCompiledChannelRoutePlan({
				channels: toChannelRouteDescriptors(r),
				nodeId: "__root__"
			}),
			extensionMounts: [],
			externalDependencies: i,
			remoteAgents: [],
			...n !== void 0 && { sandboxProviderName: n },
			sandboxWorkspaces: [],
			sourceComposition: { entries: s },
			workspaceResourceRoot: {
				logicalPath: ``,
				rootEntries: []
			}
		} },
		subagents: []
	};
}
export { CompactionOverflowError, CompactionStageError, ConnectionRegistryImpl, EagerRetryBlockedError, MCP_SERIALIZER, McpConnectionClient, OUTPUT_SCHEMA_NOT_FULFILLED, agentSessionOwner, answerFromText, bindMemoryInstrumentation, canonicalSubagentNodeId, collectSubagentRegistries, compactedTurnInput, compactionConfig, configSubagentNodeId, createCoreAgent, createMemoryInstrumentation, createMinimalHostMetadata, createSandboxPreparedArtifactsManifest, createSandboxProviderFiles, createSessionLimitContinuationRequest, credentialedModelOf, decideHistory, deepEqual, defaultHitlHandlers, ensureAiSdkWarningLogger, ensureOtelIntegration, estimateMeasuredTokens, estimateTokens, getInputTokenCount, getRegisteredTelemetryIntegrations, handleModelCredentialError, historyBeforeCall, lazyChange, loadAgentRoster, loadInlineModelMetadata, materializeAttempt, measureValueTokens, mergeRequestHeaders, modelAttempts, modelInstructions, modelUsageRecorder, normalizeInlineSandbox, owningSandboxDefinition, prefetchModel, prepareAndMaterializeShapedAttempt, prepareNativeRequest, prepareStepRequest, readDynamicSubagentSelections, readGatewayGenerationId, readHttpStatus, readResponseModelId, resolveAttemptAttribution, resolveChannelsFromConfig, resolveDefaultLanguageModel, resolveEffectiveRuntimeModel, resolveModel, resolveModelSwitchTarget, resolveRuntimeModelReference, resolveSubscriptionTarget, resolveTraceRootSessionId, rewriteTurnHistory, runShapedRequest, runUsageOf, sessionAgentFromConfig, sessionUsage, settlePrefetchedModel, snapshotOf, streamModelAttempt, stripWebSearchInclude, subagentNodeIdSegments, subscriptionTargetFromAgent, takeSessionUsageDelta, toChannelRouteDescriptors, toJsonUsage, toServerCoreAgentInput, typedResponseId, withGatewayTraceContext, withModelUsage, withPromptMeasurement, withoutHistory };
