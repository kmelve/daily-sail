import { ContextKey } from "./eve2.mjs";
import { logicalSessionToken, sessionCommandHookToken, sessionInboxHookToken } from "./eve3.mjs";
import { AgentSessionRuntimeOverridesKey, AnswerRespondersKey, AuthKey, CapabilitiesKey, ChannelDeliveryKey, ChannelInstrumentationKey, ConnectionRegistryKey, ContinuationTokenKey, ConversationIdKey, EarlierRemoteCallerKey, HandleEventKey, HistoryStateKey, InitiatorAuthKey, LiveCacheScopeKey, LocalDevRequestKey, OccurrenceIdKey, ParentSessionKey, PendingDataPublicationsKey, SandboxKey, SandboxTerminalCleanupKey, ScheduleIdKey, ScheduleInstanceKey, SessionCallbackKey, SessionIdKey, SessionInboxKey, SessionKey, SessionPredecessorKey, SessionTitleKey, SessionTraceSeedKey, SteeredByKey, TaskOutputObserverKey, ToolChannelKey, ToolStubsKey, TraceRootKey, TurnDeliveryIdsKey, UploadPolicyKey } from "./eve4.mjs";
import { readEnv } from "./eve5.mjs";
import { ContextContainer, activeAlsContext, contextStorage, hasNativeAsyncContext } from "./eve6.mjs";
import { getRuntimeCompiledArtifactsCacheKey, resolveSessionAgentFromSource } from "./eve8.mjs";
import { callAdapterEventHandler, createAdapterEventDispatcher, defaultDeliverResult } from "./eve13.mjs";
import { attachClientContext, hasEphemeralClientContext, hasWakingTurnInput, readClientContext } from "./eve14.mjs";
import { continueTurnAuth, principalOf, readAnswerText, resolvePostDeliverPrincipal, resolvePreDeliverPrincipal, taintSteeredBy } from "./eve15.mjs";
import { FACT_CATALOG, copyView, foldReceivedEvent, isFactType, isProgressType, isTerminalType } from "./eve16.mjs";
import { NOOP_ATTACHMENTS, createErrorId, createLogger, formatError, hostOf, logError, mergeCoreHost, resolveCoreHost, withCoreHost } from "./eve18.mjs";
import { isObject } from "./eve19.mjs";
import { context } from "./opentelemetry__api2.mjs";
import { trace } from "./opentelemetry__api5.mjs";
import { T } from "./eve20.mjs";
import { getInstrumentationRuntime } from "./eve23.mjs";
import { actionIdempotencyKey, attemptIdempotencyKey, channelDeliveryIdempotencyKey, extractProviderCosts, fallbackTelemetryForContentCapture, inputIdempotencyKey, instrumentationPrincipal, instrumentationScope, preserveSerializedInstrumentationState, resolveDefaultContentCapture, resolveInstrumentationTraceDecision, sessionIdempotencyKey, snapshotPlainValue, turnIdempotencyKey, turnScope } from "./eve24.mjs";
import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
import { isDeeplyFrozen, isDictionary, isPlainObject, markDeeplyFrozen, objectLike, snapshotValue } from "./eve26.mjs";
import { normalizeChannelAudience } from "./eve27.mjs";
import { applyLiveDeliveryAudienceCeiling, readForwardedTraceAssertion, shouldCaptureInstrumentationContent, shouldSuppressGatewayTranscripts } from "./eve28.mjs";
import { SessionLimitDeclinedError, TurnCancelledError, isTurnCancellation, throwIfTurnAborted, unsettledResponseInteractionIds } from "./eve29.mjs";
import { canSupersedeWaitingTasks, executeRunHookToken, formatSupersededTasksContext, generateTaskId, hasDelegatedSessionContext, idleResumableWorkflowTasks, isActiveWorkflowTaskRun, isAgentModelsWorkflowId, isSteeringDelivery, isValidAuthSnapshot, liveWorkflowRuns, packJsonRecord, parseWorkflowToolWake, programAgentCallWorkflowReference, readWorkflowToolContinuations, readWorkflowToolState, splitTaskIdInput, taskRunHookToken, tasksAwaitingPerson } from "./eve30.mjs";
import { rowOf } from "./eve31.mjs";
import { activeTurn, callRun, callTurn, interactionOwner, openInteractions, openWork, runTurn, waiting } from "./eve32.mjs";
import { activeTurnIdOf, initialSessionProjection, nextChangeId, nextRunId } from "./eve33.mjs";
import { askedCall, openRequests, openSignIns, promptQueueHead } from "./eve34.mjs";
import { SESSION_PROJECTION_STATE_KEY, activeTurnId, advanceProjection, appliedSession, applyTransition, batchApprovalAsks, batchContinuations, changeHistory, commitOf, commitTransitions, committedEndingStep, committedMessages, currentProjection, currentView, definedFields, detachedContinuations, detachedOwnerOfCall, dropClosedRecords, endingStepKeys, enterSessionProjection, enterSessionProjectionAt, enteredView, eventsOf, holdsHitlRequests, isBetweenTurns, joinCommits, nextLinePosition, nextTaskHold, ownOpenRequestIds, projectionFor, queuedInput, readHitlState, readTurnState, recordAppliedSession, recordPublishedLine, runtimeWait, saveProjection, saveSessionProjection, saveTransition, sessionView, signInInteractionId, stepProjection, storedProjection, transition, turnInterruptions, turnPosition, unchangedBy, withTurnInterruptions } from "./eve35.mjs";
import { ContinuationWakesKey, DefinitionFailedError, EMPTY_TOOL_DIRECTORY, announce, announcedKind, answerSkippedToolCalls, appendMissingToolResultMessages, awaitsProviderToolResult, boundSandboxOf, boundSessionsOf, buildCallbackContext, callOutcomeOf, callProgress, cancel, cancelOwnedBatchDescendants, channelOf as channelOf$1, checkToolCallInput, clear, clearQueuedClientContext, clearQueuedInput, clearTurnClientContextState, commitTurnInput, compactInput, compactPrompt, complete, completeDetachedContinuation, consumeContinuationWakes, continuationsOfKind, controlDeliveryFor, controlled, createInvalidToolCallInputError, createPresentedRuntimeActionRequestFromToolCall, createRejectedToolCallError, createStepRuntimeAndStore, decideApproval, defineHarness, discardAttempt, dueContinuations, earliestWakeAt, endContinuation, evaluateSteerWork, extractToolResultCallIds, fail, failBoundaryEvent, failTurn, failTurnForEffect, finalizeToolResultMessages, findContinuation, finishRun, foldCompactionSummaryMessages, fromAiSdkMessages, getInvalidToolCallInputError, getTurnClientContextState, harnessObserverContext, hasQueuedTurnInput, hasRunnableContinuation, hasStage, hasSteerWorkStage, historyCallNames, holdingDetachedTaskIds, inspectContinuations, isEmptyInput, isInvalidToolCall, isRunnableContinuation, isRunnableTool, join, nextContinuationForStep, once, openChild, openTurn, parkDetachedStep, parkSession, partsOf, peekContinuationWakes, prepareModelCall, previewPrompt, projectModelOutput, projectPrompt, projectToolLabel, projectToolSettlement, queueInput, receive, recordChildSent, replaceContinuation, requestCall, requestCalls, requestProviderCalls, resolveProviderToolCallRequest, resolveStep, resolveToolCallInputObject, runCallStage, runHarnessObservers, runOnion, runtimeResultCalls, saveContinuations, sessionWait, setNextState, setTurnClientContextState, settle, settleCall, settleContinuationCall, settleProjectedContinuationCall, stepCatalog, stepCatalogFromTable, stepMessages, stepSourceOf, tasksSnapshotOf, toAiSdkMessage, toAiSdkMessages, toEntryStep, toEntryStream, toPublicTools, toolModelOutputContext, toolOutputScope, turnInputOnly, waitFactsOf, waitOf, wakeTaskWaiterOrDeliverResult, withCallResults, withClientContext, withoutTurnInput, workingTaskIdsOf } from "./eve37.mjs";
import { preserveSerializedAgentTraceState, pruneAgentTraceState, readActionTraceContext, readSessionTraceDecision, readTurnTraceContext } from "./eve38.mjs";
import { getAdapterKind } from "./eve39.mjs";
import { SessionNotActiveError } from "./eve45.mjs";
import { SessionStrandedError } from "./eve46.mjs";
import { isUnattendedTurn, isUnauthenticatedQuestionResponder, readSerializedSessionSchedule, readSessionSchedule, turnCapabilities } from "./eve47.mjs";
import { normalizeInstrumentationChannelKind } from "./eve48.mjs";
import { ConversationContextKey } from "./eve49.mjs";
import { toError, toErrorMessage, walkCauseChain } from "./eve50.mjs";
import { JsonSchemaValidationLimitError } from "./eve51.mjs";
import { UNSPECIFIED_INPUT_SCHEMA, serializeInputSchema, toModelSchema } from "./eve52.mjs";
import { attachResumableStartHooks, liveRegistrationFields, readResumableContinuationState, registrationOf, resolveBuiltinResumableFallback, settleResumableStart } from "./eve53.mjs";
import { CompactionOverflowError, CompactionStageError, ConnectionRegistryImpl, EagerRetryBlockedError, McpConnectionClient, OUTPUT_SCHEMA_NOT_FULFILLED, agentSessionOwner, answerFromText, bindMemoryInstrumentation, compactedTurnInput, compactionConfig, createMemoryInstrumentation, createSessionLimitContinuationRequest, credentialedModelOf, decideHistory, deepEqual, defaultHitlHandlers, ensureAiSdkWarningLogger, ensureOtelIntegration, estimateMeasuredTokens, estimateTokens, getInputTokenCount, getRegisteredTelemetryIntegrations, handleModelCredentialError, historyBeforeCall, lazyChange, loadAgentRoster, materializeAttempt, measureValueTokens, mergeRequestHeaders, modelAttempts, modelInstructions, modelUsageRecorder, prefetchModel, prepareAndMaterializeShapedAttempt, prepareNativeRequest, prepareStepRequest, readDynamicSubagentSelections, readGatewayGenerationId, readHttpStatus, readResponseModelId, resolveAttemptAttribution, resolveDefaultLanguageModel, resolveEffectiveRuntimeModel, resolveModel, resolveModelSwitchTarget, resolveRuntimeModelReference, resolveSubscriptionTarget, resolveTraceRootSessionId, rewriteTurnHistory, runShapedRequest, runUsageOf, sessionUsage, settlePrefetchedModel, snapshotOf, streamModelAttempt, stripWebSearchInclude, subscriptionTargetFromAgent, takeSessionUsageDelta, toJsonUsage, typedResponseId, withGatewayTraceContext, withModelUsage, withPromptMeasurement, withoutHistory } from "./eve55.mjs";
import { sessionAuthSummary } from "./eve56.mjs";
import { cascade, eventsOfLine, supersede } from "./eve57.mjs";
import { addTokenUsage, errorInfoOf, fact, isUsageReading, usageOf, usageSince } from "./eve58.mjs";
import { anchorToTurn, coalesceTurnInputs, createFrameworkUserMessage, createImportedHistoryMessages, createUserMessage, frameworkMessageKindForStepInput, isUserMessageKind, mergeUploadPolicies, messageOriginOf, normalizeMessage, resolveAssistantStepText, turnAnchorOf, userContentOf, validateHarnessModelMessages } from "./eve60.mjs";
import "./eve61.mjs";
import { renderModelOutputText, renderTaskReceipt, renderTaskResults, renderTaskSentReceipt, renderTooManyTasksError, renderUnknownTaskError } from "./eve65.mjs";
import { validateCustomDataPayload } from "./eve66.mjs";
import { CallbackBaseUrlKey, PendingAuthorizationResultKey, isAuthorizationPendingModelOutput } from "./eve67.mjs";
import { defaultToolModelOutput } from "./eve68.mjs";
import { HitlHandlersRequiredError, NO_INLINE_CALLS, SessionStreamWriteError, answerOf, applyLastToolCacheBreakpoint, asksAbout, assertJournalLimit, boundTasksOf, buildToolScheduleContext, cancelInlineResumableContinuation, cancelResumableContinuation, checkpointSession, checkpointStart, continuationWaitOf, createLockQueue, createRuntimeToolResultFromMessagePart, createRuntimeToolResultFromStepResult, createRuntimeToolResultFromToolError, createRuntimeToolResultFromValue, createToolResultMessagePartFromToolError, detachResumableContinuation, dropPending, durableBatchHooks, durableContinuationsOf, endsTurnTools, executeCalls, executeInlineCalls, findSessionStreamWriteError, flushAfterSettle, frameworkToolNames, hasLengthAdmissionHook, hasToolScheduleHook, inspectHooked, interruptedAttemptNote, isDurableChildCall, isSimpleWakeWait, isSpecMap, isToolResultError, lateTaskSpend, modelIdentity, openAsks, packResumableContinuation, parkOrDispatchBatch, prepareModelTools, raceAbort, readSettledTaskEntries, recordLateSpend as recordLateSpend$1, recordRunUsage, repairDeferredToolCall, requestRun as requestRun$1, resolveAdmittedLengthCalls, resolveBaseModelProfile, resolveHitlHandlers, resolveSingleToolCallDirective, resolveToolCallSchedule, resumableSpecOf, retryRun, runClearedToolCall, scheduleBatchIfConfigured, settleAsks, settleFailedCall, settleRun, standingAnswer, startInlineResumableContinuation, startResumableContinuation, startRun, staticDurableDefinition, tablesOf, taintContinuationsForQuestionResponder, taintDetachedOwnerForQuestionResponder, taskSpend, throwIfSessionStreamDead, waitingOnOfContinuationWait, withDetachedAuthSnapshot, withUsageInEffect, withUsageSink, withdrawAsks } from "./eve69.mjs";
import { CompactionOverLimitError, ContentFilteredModelResponseError, EmptyModelResponseError, ModelStreamStalledError, buildAdapterContext, clearedByAttempt, createEveCoreHost, credentialErrorIn, describeModelCallError, endTask, extractModelCallErrorDetails, forwardedShareId, hasDeliverableParentContent, hasUserFileParts, isNoOutputGeneratedError, isStaleRelayedOrBudgetAnswer, matchAuthorizationCallbacks, matchSignIns, normalizeModelStreamError, readInstrumentationSessionContext, refuseDispatchedCall, relay, relayedMirror, routeAnswer, settleTask, stageAttachmentsToSandbox, stageHistoryAttachments, staleRelayedAnswerReason, startDispatchedCalls, startTask, stopInterruptedSteps, summarizeKnownError, withConnectionEventSpan } from "./eve73.mjs";
import { createEveCallbackRoutePath, createEveSessionStreamRoutePath, createEveSubagentStreamRoutePath, joinEveRoutePath } from "./eve74.mjs";
import { createWorkflowCallbackUrl, normalizePublicRoutePrefix, resolveWorkflowCallbackBaseUrl } from "./eve75.mjs";
import { resolveInstrumentationProjection } from "./eve76.mjs";
import { scopeContinuationToken } from "./eve78.mjs";
import { isVercelEnvironment } from "./eve79.mjs";
import { isLocalDevelopmentServer } from "./eve80.mjs";
import { ToolStubPlaybackKey, defineState, observeToolOutput, runOutsideWorkflowStep, stubToolPath } from "./eve87.mjs";
import { createAttachSessionFn } from "./eve88.mjs";
import { decidingAnswer, responderOf } from "./eve90.mjs";
import { SESSION_KEY_SOURCE, agentSettings, joinAckNamespace, runtimeNodeId } from "./eve93.mjs";
import { SessionAgentKey, holdCallerIdentity, turnSteeredMessage } from "./eve94.mjs";
import { ChannelKey, entryPointOf, hasConnectionApproval, isAgentTool, principalKey, resolveConnectionAuthorization, resolveConnectionPrincipal, resolveConnectionPrincipalFromAuth } from "./eve95.mjs";
import { UnsafeDestinationError, requestPublicDestination } from "./eve96.mjs";
import { wrapLanguageModel } from "./ai.mjs";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
import { ResumeSignInKey, callsBackFor, ownCallbacks, settleSignIns, signInsAnswered, signInsEnded } from "./eve111.mjs";
import { commitDataFact } from "./eve113.mjs";
import { checkEventInput, readEventCatalog } from "./eve114.mjs";
import { StepToolProvenanceKey } from "./eve115.mjs";
import { recordErrorOnSpan } from "./eve118.mjs";
import { createCrossChannelToFn, toCrossChannelTargets } from "./eve127.mjs";
import { isSubagentAdapterState } from "./eve128.mjs";
import { workflowRuns, workflowStorage } from "./eve129.mjs";
import { DefinitionsStateKey, dynamicConnectionVersions, forgetSessionLive, installStack, readDefinitionsState, restoreStack, runEffects, selectDeliveryPayloads, sessionAgent, sessionHarness } from "./eve134.mjs";
import { IncompatibleStateLayoutError, admitControl, admitDeliveries, bindingContext, createLineCommitter, createWorkflowRuntime, deliveryMetadataOf, deliverySourceOf, deserializeContext, dispatchWorkflowSessionCommand, emitSubscriptionEvent, endSession, endStrandedSession, failInterruptedControl, getSubscriptionKeyIndex, hasRunEnded, installWorkflowHost, planAdmission, principalOf as principalOf$1, readFirstPublished, recordRemoteChildBinding, resolveContinuation, resumeKey, resumeOwner, serializeContext, sessionTimeoutWorkflowReference, setChannelContext, settleControl, settleDelivery, startWorkflowOnCurrentDeployment, startWorkflowOnDeployment, subscriptionDeliveryWorkflowReference, subscriptionKeyWorkflowReference, userPartsOf, workflowHost, workflowToolRunWorkflowReference } from "./eve136.mjs";
import { readConversationId, resolveConversationId } from "./eve137.mjs";
import { NonRetryableError, isHookNotFound, isRunInactive, isRunTargetGone } from "./eve139.mjs";
import { activeSessionRuntime, cancelRoutedRun, hasSessionLineStore, installedDurableHost, installedInProcessRuntime, installedSubscriptionOwners, isRetriedStep, resumeRoutedHook, resumeRoutedSessionInbox, routedRunEnded, routedRunLive, sessionSignInCallbacks, signInDelivery } from "./eve140.mjs";
import { channelEventKey, deliveryIdempotencyKey, openIdempotencyKey } from "./eve144.mjs";
import { SCOPE_RESOLUTION, SubscriptionRetryError } from "./eve145.mjs";
import { createGatewayTraceContextHeaders } from "./eve157.mjs";
import { A, B, P, V, ae, b, c, g, it, j, le, oe, se, tt } from "./eve162.mjs";
import { $ as $$1, F, H, J, K, M$1 as M, P as P$1, Q, W, X, Z, _2, _d, _n, _s, aa, ag as ag$1, ao, ar, as, ca, cd, ce, cl as cl$1, cl$1 as cl, cp, cs, d, di, di$1, dl, ds$1 as ds, dt$1 as dt, du$1 as du, e, ea, ea$1, ec$1 as ec, ef$1 as ef, ei, em, eo, eo$2 as eo$1, er$1 as er, eu as eu$1, eu$1 as eu, fp, fs, fu, ga, gd, gr, gs, h, ha, hm, hs, ic as ic$1, ic$1 as ic, ie, io, ir, is$1 as is, k, lg, li$1 as li, ll, lp, ls, mo, ms, n, na, nc, ng as ng$1, ni, nm, no, nr as nr$1, nr$1 as nr, oa, oi, om as om$1, oo, op, or, os, pm, po, ps, pu, q, ra, rc, rr, rs$1 as rs, sa, sp, sr, ss, t_, ta, ta$1, tc, tf, tr, tr$1, tu$1 as tu, ui, ul, um as um$1, ur, us, uu, y } from "./eve163.mjs";
import { c as c$1, i, l, n as n$1, r } from "./eve165.mjs";
import { R, X as X$1, f, ot } from "./eve166.mjs";
import { I, L, O, c as c$2 } from "./eve167.mjs";
import { normalizeEveAttributes } from "./eve176.mjs";
import { createStubValidator, parseSessionCallback } from "./eve178.mjs";
import { deriveSessionTitle } from "./eve179.mjs";
import { agentDelegation } from "./eve181.mjs";
import { workflowEntryReference } from "./eve182.mjs";
import { mapConcurrent } from "./eve191.mjs";
import { _, a1, ac, c1, cc, ds as ds$1, f1, fs as fs$1, fv, fy, g_, gm, h_, l as l$1, l1, mv, nv, o1, og as og$1, os as os$1, p, r as r$1, rc as rc$1, sy, t0, t1, ty, u1, us as us$1 } from "./eve195.mjs";
import { cn, dn, e as e$1, lt, t } from "./eve198.mjs";
import { al, au, cc as cc$1, cl as cl$2, cu, dc, dl as dl$1, eu as eu$2, il, iu, lc, ll as ll$1, lu, ol, ou, ru, sl, t as t$1, uc, ul as ul$1 } from "./eve199.mjs";
import { B as B$1, H as H$1, V as V$1, n as n$2, r as r$2, t as t$2, z } from "./eve200.mjs";
import { StrandedSessionOwnerError, findSessionHookHolder, isOwnerDeploymentDeletedError } from "./eve203.mjs";
import { coalesceDeliverPayloads, resumeSessionInbox, resumeSessionStartHook } from "./eve205.mjs";
import { readSessionStreamTailIndex, streamSessionLines } from "./eve208.mjs";
import { authorizationReasonCode } from "./eve209.mjs";
import { relayedInteractionEvents } from "./eve212.mjs";
import { ensureSandboxAccess, sandboxIdleTimeoutMs } from "./eve213.mjs";
import { sandboxConnectionPool } from "./eve217.mjs";
import { clearSandboxRunning, markSandboxRunning } from "./eve218.mjs";
import { callToolStubStep, failStubSessionStep, publishStubFailureStep, publishStubResultStep, reportStubFailureStep } from "./eve221.mjs";
import { RemoteAgentSessionGoneError, cancelRemoteAgentTurn, continueRemoteAgentSession, formatSubagentInput, remoteAgentCredentials, resetRemoteAgentSession, resolveRemoteAgentForAction, resolveRemoteAgentStreamHeaders, resolveRemoteNodeUrl, respondToRemoteAgentSession, startRemoteAgentSession } from "./eve222.mjs";
import { isRemoteReplyHookToken, remoteReplyHookToken } from "./eve223.mjs";
import { protocolTwoAnswersSettledOnForward } from "./eve224.mjs";
import { createHash, randomUUID } from "node:crypto";
import { types } from "node:util";
import { AsyncLocalStorage } from "node:async_hooks";
import de from "node:assert/strict";
const DEFAULT_SESSION_USAGE_LIMIT = ({ window: e }) => e.inputTokens - e.cacheReadTokens >= 4e7;
function normalizeSessionUsageLimit(e) {
	return typeof e == `function` ? {
		limit: e,
		onExceed: `ask`
	} : {
		limit: e.limit,
		onExceed: e.onExceed ?? `ask`
	};
}
function checkSessionUsageLimit(e) {
	let { limit: t, onExceed: n } = normalizeSessionUsageLimit(e.limit);
	let r = e.usage;
	let i = e.window ?? storedProjection(e.session.state).usageWindow;
	let a = usageSince(r, i?.start);
	return Object.values(a).every((e) => e === void 0 || isUsageReading(e)) && (a.inputTokens === 0 && a.outputTokens === 0 && !a.costUsd && !a.marketCostUsd || !t({
		total: { ...r },
		window: { ...a }
	})) ? { kind: `within` } : e.canAsk && n === `ask` ? {
		kind: `ask`,
		ask: createSessionLimitContinuationRequest({
			sessionId: e.session.sessionId,
			turnSequence: e.turnSequence,
			windowIndex: i?.index ?? 0
		})
	} : {
		kind: `fail`,
		code: `SESSION_USAGE_LIMIT_REACHED`,
		details: {
			total: toJsonUsage(r),
			window: toJsonUsage(a)
		},
		message: `The session reached its usage limit.`
	};
}
function takeDeferredMessage(e) {
	let { queued: t, ...n } = readTurnState(e.state);
	if (t?.message === void 0) return { session: e };
	let { message: r, ...i } = t;
	return {
		message: r,
		session: saveTransition(e, transition({
			events: [],
			turn: isEmptyInput(i) ? n : {
				...n,
				queued: i
			}
		}))
	};
}
const maxStepsLimitKey = new ContextKey(`eve/max-steps:limit`);
const suppressedLimitActions = /* @__PURE__ */ new WeakMap();
const maxStepsState = defineState(`eve/max-steps`, () => void 0);
function createMaxStepsHarness(e, t = {}) {
	let n = t.onExceed ?? `fail`;
	let maxOf = (t) => ((e) => Number.isFinite(e) && e > 0 ? Math.max(1, Math.floor(e)) : 200)(typeof e == `function` ? e(t) : e);
	let turnState = (e) => {
		let t = maxStepsState.get();
		return t && e && t.turnId === e ? t : void 0;
	};
	let atWrapUpLimit = (e) => {
		let t = turnState(e.turn?.id);
		return (t?.count ?? 0) >= (t?.limit ?? maxOf(e));
	};
	let exceeded = (e) => `The turn ran ${e} steps without settling.`;
	let failLimit = (e, t) => {
		let n = { fail: {
			code: `TURN_STEP_LIMIT`,
			message: exceeded(e)
		} };
		return suppressedLimitActions.set(n, t), n;
	};
	return defineHarness({
		next: async (e, t) => {
			let r = await t();
			let i = maxOf(e);
			if (activeAlsContext()?.set(maxStepsLimitKey, i), e.reason !== `model` && e.reason !== `call` && e.reason !== `tasks`) return r;
			let a = suppressedLimitActions.has(r) || typeof r.fail == `object` && r.fail.code === `TURN_STEP_LIMIT` ? suppressedLimitActions.get(r) ?? { model: !0 } : r;
			if (!a.model && !a.call) return r;
			let o = e.turn?.id ?? ``;
			let s = await e.getHistory();
			let c = `${e.reason}:${s.length}:${e.calls.length}`;
			let l = maxStepsState.get();
			let u = l && l.turnId === o ? l.count : 0;
			let d = a.call !== void 0;
			if (!l || l.turnId !== o || l.lastKey !== c) {
				let t = !(e.reason === `call` && !d && l?.turnId === o && l.pendingCall === !0);
				t && (u += 1), maxStepsState.update(() => ({
					count: u,
					...t && { counted: !0 },
					lastKey: c,
					limit: i,
					...d && { pendingCall: !0 },
					turnId: o
				}));
			} else {
				let e = d && l.counted !== !0;
				e && (u += 1);
				let t = d ? !0 : void 0;
				(e || l.pendingCall !== t || l.limit !== i) && maxStepsState.update(() => ({
					count: u,
					...(l.counted === !0 || e) && { counted: !0 },
					lastKey: c,
					limit: i,
					...t !== void 0 && { pendingCall: t },
					turnId: o
				}));
			}
			if (u < i) return a;
			if (n === `wrapUp`) return u === i ? a : failLimit(u, a);
			if (n === `cancel`) {
				let e = { cancel: exceeded(u) };
				return suppressedLimitActions.set(e, a), e;
			}
			return failLimit(u, a);
		},
		...n === `wrapUp` && {
			request: async (e, t) => {
				let n = await t();
				return e.purpose === `turn` && atWrapUpLimit(e) && e.announce({
					key: `eve.max-steps`,
					kind: `context.instruction`,
					render: () => `Step limit reached. Provide your final answer without calling tools.`,
					value: e.turn?.id ?? `wrapUp`
				}), n;
			},
			selectTools: async (e, t) => atWrapUpLimit(e) ? {} : await t()
		}
	});
}
createMaxStepsHarness(200);
function enforceDurableContinuationStepLimit(e, t) {
	let n = maxStepsState.get()?.limit;
	let r = e.has(maxStepsLimitKey) ? e.require(maxStepsLimitKey) : typeof n == `number` ? n : void 0;
	if (r !== void 0 && t > r) return `Durable tool exceeded the ${r}-step limit.`;
}
const KIND = "builtin-durable";
const neverAborted = new AbortController().signal;
function canRequestInput(e) {
	let t = readSessionSchedule(e.ctx);
	if (isUnattendedTurn(t)) return !1;
	let n = e.config.capabilities ?? e.ctx.get(CapabilitiesKey);
	return n === void 0 || turnCapabilities(n, t).requestInput === !0;
}
function createResumableToolDriver(e = {}, t) {
	let n = t !== void 0 || isSpecMap(e) ? e : {};
	let { definitions: r, extendContext: i = durableBatchHooks.contextHelpers, maxJournalBytes: a = 16777216, now = () => Date.now(), onWait = async (e, t) => {
		if (!(`callTools` in t)) throw Error(`Unsupported wait kind for "${e.state.toolName}".`);
		return await durableBatchHooks.runCallToolsBatch(e, t);
	}, pendingCancelCalls: o = durableBatchHooks.collectPendingCalls } = t === void 0 ? isSpecMap(e) ? {} : e : t;
	let ctxOf = (e, t, n = neverAborted, r = EMPTY_TOOL_DIRECTORY, i, a, o) => {
		let s = o?.toolName;
		let c = t?.get(SessionKey) === void 0 ? void 0 : buildCallbackContext(t);
		let l = s ?? e;
		let deny = (e) => () => {
			throw Error(`Tool "${l}" requested ${e} without a host.`);
		};
		let u = t?.get(ToolChannelKey);
		let d = t !== void 0 && s !== void 0 ? hostOf(t).auth?.authorization?.createToolAuth?.({
			...o?.responder !== void 0 && { responder: o.responder },
			scope: s
		}) : void 0;
		let f = !1;
		let p = t === void 0 ? deny(`custom data emission`) : (e, n, r) => {
			if (f) throw Error(`Tool "${l}" called ctx.emitData() after its execution settled. Await the work that calls it before returning.`);
			let i = r?.scope === `session` ? void 0 : c?.session.turn?.id;
			if (r?.scope === `turn` && i === void 0) throw Error(`Tool "${l}" called ctx.emitData() with { scope: "turn" } while no turn is active. Omit scope or pass { scope: "session" }.`);
			let a = validateCustomDataPayload(e, n, r);
			let o = t.get(PendingDataPublicationsKey) ?? [];
			o.push({
				data: a,
				...i !== void 0 && { scope: { turnId: i } }
			}), t.setVirtualContext(PendingDataPublicationsKey, o);
		};
		let m = {
			...c !== void 0 && c,
			...d?.approval !== void 0 && { approval: d.approval },
			abortSignal: n,
			callId: e,
			channel: u?.channel ?? {
				kind: `unknown`,
				metadata: {}
			},
			emitData: p,
			getSandbox: boundSandboxOf(t, n),
			getToken: d?.getToken ?? (async () => deny(`OAuth token`)()),
			messages: o?.messages ?? [],
			now,
			requireAuth: d?.requireAuth ?? deny(`OAuth authorization`),
			sessions: boundSessionsOf(t, e, a),
			signal: n,
			to: u?.to ?? deny(`channel messaging`),
			toolDirectory: r,
			...s !== void 0 && { toolName: s },
			...i
		};
		return attachResumableStartHooks(m, {
			createCancelContext: () => ctxOf(e, t, AbortSignal.timeout(5e3), r, void 0, a, { ...s !== void 0 && { toolName: s } }),
			...o?.onProgress !== void 0 && { onProgress: o.onProgress },
			onSettled: () => {
				f = !0;
			},
			...d?.run !== void 0 && { runAuth: d.run }
		}), m;
	};
	let loadDef = async (e, t, n, i, a) => {
		let o = e.ctx && typeof t.session == `function` ? await stepCatalog(stepSourceOf(e, t)) : void 0;
		let s = n ? o?.resolve({
			input: i,
			toolName: n
		})?.definition : void 0;
		let c = n ? r && Object.hasOwn(r, n) ? r[n] : staticDurableDefinition(e.config?.harness, n) : void 0;
		let matchesDurable = (e) => {
			let t = e && registrationOf(e);
			return t?.kind === `durable` ? a?.builtinId === void 0 || t.builtinId === a.builtinId : !1;
		};
		return {
			catalog: o,
			def: matchesDurable(s) ? s : matchesDurable(c) ? c : (() => {
				if (!n || a?.builtinId === void 0) return;
				let e = resolveBuiltinResumableFallback(a.builtinId, a.builtinMeta);
				let t = e && registrationOf(e);
				if (t?.kind === `durable`) return {
					description: ``,
					inputSchema: UNSPECIFIED_INPUT_SCHEMA,
					name: n,
					...liveRegistrationFields(t),
					...e?.toModelOutput !== void 0 && { toModelOutput: e.toModelOutput }
				};
			})() ?? s ?? c
		};
	};
	let s = {
		ctxOf,
		loadDef,
		maxBytes: a,
		now,
		pendingCancelCalls: o,
		specs: n
	};
	return {
		cancel: (e, t, n) => cancelResumableContinuation(s, e, t, n),
		detach: (e, t, n) => detachResumableContinuation(s, e, t, n),
		inspect: (e, t) => {
			let n = new Set(t.view().turn.batches.flatMap((e) => e.owner ? [e.owner] : []));
			let r = inspectHooked(t, KIND);
			return (e.hostPorts?.host?.sessions?.inspectChildWaits?.(e, t, r) ?? r).map((e) => n.has(e.callId) ? {
				...e,
				waiting: { hookTokens: [`batch:${e.callId}`] }
			} : e);
		},
		kind: KIND,
		recoverInterrupted: durableBatchHooks.recoverInterrupted,
		resumeBatch: durableBatchHooks.resumeBatch,
		async resume(e, t, r) {
			let o = findContinuation(t, r, KIND);
			let s = o && readResumableContinuationState(o);
			let cont = () => ({
				outcome: { kind: `continue` },
				session: t.session()
			});
			if (!o || !s) return cont();
			let c = s;
			let l = o.detached === !0;
			let u = l ? o : detachedOwnerOfCall(t.view().turn).get(r);
			let d = l || u !== void 0;
			return await withDetachedAuthSnapshot(e.ctx, d, u?.task?.authSnapshot, async (f) => {
				let p = f !== void 0 && f !== e.ctx ? {
					...e,
					ctx: f
				} : e;
				let { catalog: m, def: h } = await loadDef(p, t, c.toolName, c.input, c);
				let g = [];
				let settle = (e, n, i) => settleProjectedContinuationCall(p, t, r, c.toolName, h, e, n, i);
				let finish = async (e, n, i, a) => (await withdrawAsks(t, asksAbout(t, r), `asker-ended`), l ? await completeDetachedContinuation(p, t, r, c.toolName, h, e, n) : i ? await settleContinuationCall(p, t, r, c.toolName, {
					type: `error-text`,
					value: String(e)
				}, a) : await settle(e, n, a), flushAfterSettle(t, g), cont());
				let _ = resumableSpecOf(n, c.toolName, h);
				if (!_) return await finish(`Unknown durable tool "${c.toolName}".`, !0, !0);
				let v = c.excludedTools?.length ? m?.narrow(new Set(c.excludedTools)) : m;
				let { waiting: y, ...b } = o;
				let x = b;
				let persist = async (e, n) => {
					if (n) {
						let e = { ...c };
						for (let [t, r] of Object.entries(n)) r === void 0 ? delete e[t] : e[t] = r;
						c = e;
					}
					assertJournalLimit(c, a);
					let r = waitingOnOfContinuationWait(e);
					let i = x.task === void 0 ? void 0 : (() => {
						let { waitingOn: e, ...t } = x.task;
						return {
							...t,
							...r !== void 0 && { waitingOn: r }
						};
					})();
					await t.apply(saveContinuations(t.view(), [{
						...x,
						...i !== void 0 && { task: i },
						state: c,
						...e && { waiting: e }
					}])), e === void 0 && await checkpointSession(p, t);
				};
				let S = !d && _.onDetach !== void 0 && (o.canBackground === !0 || _.canBackground === !0) && hasSteerWorkStage(p.config.harness) && p.config.steeringSignal ? p.config.steeringSignal : void 0;
				let C = {
					callId: r,
					catalog: v,
					definition: h,
					...d && { detached: !0 },
					onSteer: d ? `keep` : o.onSteer ?? `cancel`,
					persist,
					runtime: p,
					get state() {
						return c;
					},
					store: t,
					...u !== void 0 && { taskId: u.task?.taskId ?? u.callId },
					...S !== void 0 && { yieldSignal: S }
				};
				let w = ctxOf(r, p.ctx, p.config.abortSignal, v?.directory, {
					...i?.(C),
					...!d && o.onSteer !== `keep` && p.config.steeringSignal && { steeringSignal: p.config.steeringSignal },
					...S !== void 0 && { yieldSignal: S },
					tasks: boundTasksOf(p, t, g)
				}, {
					runtime: p,
					store: t
				}, { toolName: c.toolName });
				let park = (e) => d ? parkDetachedStep(p, t, e) : parkSession(p, t, e);
				let T = p.config.abortSignal;
				let runTr = (e) => raceAbort(Promise.resolve(e), T);
				let taintDetachedOwnerForAnswer = async (n, i) => {
					if (tablesOf(t).interactions[n]?.request.kind !== `question`) return;
					let a = e.ctx?.get(AnswerRespondersKey)?.[i.responseId];
					let o = await taintDetachedOwnerForQuestionResponder({
						callId: r,
						responder: a,
						runtime: p,
						store: t
					});
					o !== void 0 && (o.detached ? (u = o, o.callId === r && o.task !== void 0 && (x = {
						...x,
						task: o.task
					})) : o.callId === r && isObject(o.state) && isObject(o.state.authSnapshot) && (c = {
						...c,
						authSnapshot: o.state.authSnapshot
					}));
				};
				let runAsk = async (e, n) => {
					let r = standingAnswer(t, e);
					if (!r) {
						let r = tablesOf(t).interactions[e];
						if (r && r.status !== `open`) throw Error(`The question was withdrawn before it was answered.`);
						return n !== void 0 && (c = {
							...c,
							askCount: n,
							pending: { askId: e }
						}), await persist({ askIds: [e] }), park();
					}
					return await taintDetachedOwnerForAnswer(e, r), await settleAsks(t, [r]), c = {
						...dropPending(c),
						...n !== void 0 && { askCount: n }
					}, await runTr(_.resume(c.state, {
						answer: answerOf(r),
						kind: `answer`
					}, w));
				};
				let E;
				try {
					let e = h && registrationOf(h);
					let n = (_.detaches === !0 || e?.kind === `durable` && e.detaches === !0) && c.started === !0 && c.pending === void 0 && c.pendingBatch === void 0 && c.pendingBatchOutcomes === void 0 && o.waiting?.wakeAt !== void 0;
					if (!d && !n) {
						let e = (c.reentries ?? 0) + 1;
						let t = enforceDurableContinuationStepLimit(p.ctx, e);
						if (t !== void 0) {
							if (c.started === !0 && _.onCancel !== void 0) try {
								await _.onCancel(c.state, w);
							} catch {}
							return await finish(t, !0, !0);
						}
						c = {
							...c,
							reentries: e
						};
					}
					let i = c.pending;
					let u;
					if (i && (`ask` in i || `callTools` in i || `child` in i)) u = {
						state: c.state,
						wait: i
					};
					else if (c.pendingBatch || c.pendingBatchOutcomes) u = {
						state: c.state,
						wait: { callTools: [] }
					};
					else if (i && typeof i.askId == `string`) {
						let e = await runAsk(i.askId);
						if (`outcome` in e) return e;
						u = e;
					} else if (i && `hook` in i) c = dropPending(c), u = await runTr(_.resume(c.state, { kind: `hook` }, w));
					else if (i && i.tasks === !0) {
						let e = readSettledTaskEntries(i.settled);
						let t = o.waiting?.wakeAt;
						c = dropPending(c);
						let n = e.length === 0 && t !== void 0 && t <= now() ? {
							kind: `wake`,
							now: now()
						} : {
							kind: `tasks`,
							settled: e
						};
						u = await runTr(_.resume(c.state, n, w));
					} else {
						let e = o.waiting?.wakeAt === void 0 ? { kind: `resume` } : {
							kind: `wake`,
							now: now()
						};
						c.started || await checkpointStart(p, t, r, h, c.input, T), u = c.started ? await runTr(_.resume(c.state, e, w)) : await runTr(_.start(c.input, w));
					}
					for (;;) {
						if (`done` in u) {
							E = {
								err: u.isError === !0,
								u: u.usage,
								v: u.done
							};
							break;
						}
						if (`detach` in u) return await withdrawAsks(t, asksAbout(t, r), `asker-ended`), l || await settle(u.detach.receipt, !1), await t.apply(saveContinuations(t.view(), [packResumableContinuation(r, `keep`, c, u, a, p.ctx)])), cont();
						let { state: e, wait: n } = u;
						if (c = {
							...dropPending(c),
							started: !0,
							state: e
						}, isSimpleWakeWait(n)) {
							let e = continuationWaitOf(n);
							return e.wakeAt > now() ? (await persist(e), park(e.wakeAt)) : (await persist(e), cont());
						}
						if (`tasks` in n) {
							let e = continuationWaitOf(n);
							return c = {
								...c,
								pending: {
									settled: [],
									tasks: !0
								}
							}, await persist(e), cont();
						}
						if (`hook` in n) return c = {
							...c,
							pending: { hook: n.hook }
						}, await persist({ hookTokens: [n.hook] }), park();
						if (`ask` in n) {
							if (!canRequestInput(p)) {
								u = await runTr(_.resume(c.state, {
									answer: { unavailable: !0 },
									kind: `answer`
								}, w));
								continue;
							}
							let e = c.askCount ?? 0;
							let i = `${c.turnId ?? `turn`}:${r}:ask:${e}`;
							if (!tablesOf(t).interactions[i]) {
								let e = n.ask;
								await openAsks(t, [{
									interactionId: i,
									request: {
										allowFreeform: e.allowFreeform ?? !e.options,
										kind: `question`,
										prompt: e.prompt,
										...e.options && {
											display: `select`,
											options: e.options
										}
									},
									subject: { callId: r }
								}]);
							}
							let a = await runAsk(i, e + 1);
							if (`outcome` in a) return a;
							u = a;
						} else {
							let e = p.hostPorts?.host?.sessions;
							let t = `child` in n && e !== void 0;
							if (!t && !onWait) throw Error(`Tool "${c.toolName}" requires a host wait handler.`);
							if (c = {
								...c,
								pending: n
							}, t && !s.started) return await persist(), cont();
							let r = t ? await e.waitChild(C, n) : await onWait(C, n);
							if (r.kind === `parked`) return r.stepResult;
							c = {
								...dropPending(c),
								...`callTools` in n && { round: (c.round ?? 0) + 1 }
							}, u = await runTr(_.resume(c.state, r.event, w));
						}
					}
				} catch (e) {
					if (throwIfSessionStreamDead(e), p.config.abortSignal?.aborted || e instanceof SessionLimitDeclinedError) throw e;
					E = {
						err: !0,
						raw: !0,
						v: toErrorMessage(e)
					};
				} finally {
					settleResumableStart(w);
				}
				return await finish(E.v, E.err, E.raw, E.u);
			});
		},
		start: (e) => startResumableContinuation(s, e),
		startInline: (e, t, n) => startInlineResumableContinuation(s, e, t, n),
		cancelInline: (e, t, n) => cancelInlineResumableContinuation(s, e, t, n)
	};
}
function resolveTurnPrincipal(e, t) {
	let n = e?.delivery?.auth;
	return principalOf(n === void 0 ? t[AuthKey.name] : n);
}
async function effectiveSessionUsage(e, t) {
	let n = t.view().projection.view.usage.total;
	let r = await e.config.externalUsage?.(t.session().sessionId);
	return r === void 0 ? n : addTokenUsage(n, r);
}
async function enforceBudget(e, t, n) {
	let r = resolveHitlHandlers(e.config);
	let i = checkSessionUsageLimit({
		canAsk: r !== void 0 && e.emit !== void 0 && e.config.capabilities?.requestInput === !0,
		limit: e.config.sessionUsageLimit ?? DEFAULT_SESSION_USAGE_LIMIT,
		session: t.session(),
		turnSequence: t.position().sequence,
		usage: await effectiveSessionUsage(e, t),
		window: t.view().projection.usageWindow
	});
	if (i.kind !== `within`) return i.kind === `ask` && r !== void 0 ? await r.requestBudgetContinuation(e, t, n, i.ask) : (await t.apply(fail(t.view(), {
		code: i.kind === `fail` ? i.code : `SESSION_USAGE_LIMIT_REACHED`,
		details: i.kind === `fail` ? i.details : {},
		message: i.kind === `fail` ? i.message : `The session reached its usage limit.`,
		terminal: !0
	})), {
		outcome: {
			kind: `ended`,
			output: ``
		},
		session: t.session()
	});
}
const log$29 = createLogger(`harness.tool-loop`);
async function compactHistory(e, t) {
	let { config: n } = e;
	let r = controlDeliveryFor(t.view(), n.controlDelivery);
	let { deliveryId: i } = r;
	if (t.session().history.length === 0) return await t.apply(admitControl(r, `compact`, { applied: !0 })), {
		outcome: { kind: `idle` },
		session: t.session()
	};
	let a = validateHarnessModelMessages(t.session().history);
	if (await t.apply(admitControl(r, `compact`), a), checkSessionUsageLimit({
		canAsk: !1,
		limit: n.sessionUsageLimit ?? DEFAULT_SESSION_USAGE_LIMIT,
		session: t.session(),
		turnSequence: t.position().sequence,
		usage: await effectiveSessionUsage(e, t),
		window: t.view().projection.usageWindow
	}).kind !== `within`) return await t.apply(settleDelivery(i, `failed`, `session-usage-limit`)), {
		outcome: { kind: `idle` },
		session: t.session()
	};
	if (!hasStage(n.harness, `compact`)) return await t.apply(settleDelivery(i, `applied`)), {
		outcome: { kind: `idle` },
		session: t.session()
	};
	let { projection: o } = t.view();
	let s = lazyChange(e, t, {
		changeId: nextChangeId(o),
		prompt: a,
		runId: nextRunId(o),
		started: {
			cause: { deliveryId: i },
			kind: `compaction`
		}
	});
	let c = `applied`;
	try {
		let r = await resolveEffectiveRuntimeModel(stepSourceOf(e, t), {
			abortSignal: n.abortSignal,
			conversation: a
		});
		let i = r.choice.reference;
		let o = compactionConfig(t.session().compaction, i);
		await decideHistory(e, t, {
			compaction: o,
			betweenTurns: !0,
			change: s,
			messages: a,
			...typeof r.model != `string` && { turnLiveModel: r.model },
			turnModel: () => credentialedModelOf(r.model, e.hostPorts.auth?.modelCredentials),
			turnReference: i,
			...r.choice.model !== void 0 && { turnSourceModel: r.choice.model },
			promptMessages: a,
			requested: !0,
			requestEnvelopeTokens: o.requestEnvelopeTokens,
			size: getInputTokenCount(a, o, o.requestEnvelopeTokens, o.requestEnvelopeTokens)
		});
	} catch (e) {
		c = `failed`, logError(log$29, `manual session compaction failed`, e, { sessionId: t.session().sessionId });
	}
	let l = c === `failed` ? `compaction-failed` : void 0;
	return await t.apply(settleDelivery(i, c, l)), {
		outcome: { kind: `idle` },
		session: t.session()
	};
}
function decideAfterModel(e) {
	return e.lastResponseRoleIsTool && !e.endsTurn || e.outcomeEndsResponse || e.hasQueuedTurnInput ? { kind: `continue` } : e.workingTaskIds.length > 0 ? {
		kind: `hold_tasks`,
		taskIds: e.workingTaskIds
	} : { kind: `settle_turn` };
}
const log$28 = createLogger(`harness.tool-loop`);
async function handleStepResult(e, t, n) {
	let { promptMessages: r, result: i } = n;
	let a = resolveAssistantStepText(i.response.messages, i.text);
	let o = i.toolCalls.flatMap((e) => {
		let t = getInvalidToolCallInputError({ toolCall: e });
		return t === void 0 ? [] : [t];
	});
	let s = appendMissingToolResultMessages({
		append: o.map(createToolResultMessagePartFromToolError),
		responseMessages: i.response.messages
	});
	let c = /* @__PURE__ */ new Map();
	for (let e of [...i.content ?? [], ...i.toolResults ?? []]) (e.type === `tool-result` || e.type === `tool-error`) && e.providerExecuted === !0 && c.set(e.toolCallId, e.toolName);
	let l = c.size > 0 ? e.hostPorts.provider.normalizeProviderToolHistory : void 0;
	let u = l === void 0 ? {
		messages: s,
		outcomeEndsResponse: !1
	} : l({
		messages: s,
		profile: n.profile,
		providerExecutedOutcomeIds: new Set(c.keys())
	});
	let d = await finalizeToolResultMessages(u.messages, toolOutputScope(e, t), n.catalog);
	let isProviderWebSearch = (e) => {
		let t = n.catalog.get?.(e);
		return t === void 0 ? e === `web_search` : t.behavior?.handling?.kind === `provider-tool`;
	};
	(i.toolCalls ?? []).some((e) => e.providerExecuted === !0 && isProviderWebSearch(e.toolName)) || [...c.values()].some(isProviderWebSearch) || t.setSession({
		...t.session(),
		compaction: withPromptMeasurement(t.session().compaction, {
			promptMessages: r,
			inputTokens: i.usage?.inputTokens,
			modelId: n.modelId,
			promptMessageCount: n.durableModelPromptMessageCount,
			requestEnvelopeTokens: n.requestEnvelopeTokens
		})
	});
	let { approvalRequests: f = [], continuations: p = [], excludedTools: m, policyApprovals: h, signIns: g = [] } = i;
	let _ = p.filter((e) => e.detached);
	_.length && await t.apply(saveContinuations(t.view(), _));
	let v = _.length ? p.filter((e) => !e.detached) : p;
	if (v.length || f.length || g.length) {
		let a = v.length === 0 && !u.outcomeEndsResponse && await stepEndsTurn(i, stepToolOutputs(i, d), n.endsTurnTools);
		return await parkOrDispatchBatch(e, t, {
			...a && { endsTurn: !0 },
			...m !== void 0 && { excludedTools: m },
			event: t.position(),
			extendHistory: r,
			messages: d,
			tools: n.catalog
		}, {
			asks: f,
			clearances: h,
			continuations: v,
			signIns: g
		});
	}
	let y = workingTaskIdsOf(e, t);
	let b = stepToolOutputs(i, d);
	let x = await stepEndsTurn(i, b, n.endsTurnTools);
	let S = decideAfterModel({
		endsTurn: x,
		hasQueuedTurnInput: hasQueuedTurnInput(t.view()),
		lastResponseRoleIsTool: d.at(-1)?.role === `tool`,
		outcomeEndsResponse: u.outcomeEndsResponse,
		workingTaskIds: y
	});
	t.setSession(changeHistory(t.session(), { extend: [...r, ...d] }));
	let C = t.session().outputSchema !== void 0 && x ? completedReplyValue(i, b) : void 0;
	return await runNextStage(e, t, {
		defaultAction: () => S.kind === `continue` ? { model: !0 } : S.kind === `hold_tasks` ? { wait: `tasks` } : C === void 0 ? { settle: { ...a !== null && !x && { text: a } } } : { settle: { value: C } },
		lastStep: () => function(e, t, n, r) {
			let i = e.toolCalls ?? [];
			let a = /* @__PURE__ */ new Map();
			let o = new Map([...r].map(([e, t]) => [e, {
				callId: e,
				toolName: t
			}]));
			let s = i.map((e) => {
				let t = e.toolCallId;
				let n = e.toolName;
				return isInvalidToolCall(e) && a.set(t, {
					callId: t,
					...`error` in e && e.error !== void 0 && { error: toErrorMessage(e.error) },
					toolName: n
				}), e.providerExecuted && o.set(t, {
					callId: t,
					toolName: n
				}), {
					callId: t,
					input: e.input,
					tool: n
				};
			});
			for (let { error: e, toolCallId: t, toolName: r } of n) a.has(t) || a.set(t, {
				callId: t,
				error: toErrorMessage(e),
				toolName: r
			});
			let c = e.usage;
			let l = c && definedFields({
				cacheReadTokens: c.inputTokenDetails?.cacheReadTokens,
				cacheWriteTokens: c.inputTokenDetails?.cacheWriteTokens,
				inputTokens: c.inputTokens,
				outputTokens: c.outputTokens,
				reasoningTokens: c.outputTokenDetails?.reasoningTokens
			});
			return definedFields({
				endedTurn: t,
				finishReason: e.finishReason,
				invalidToolCalls: a.size ? [...a.values()] : void 0,
				providerExecutedToolCalls: o.size ? [...o.values()] : void 0,
				text: e.text ?? ``,
				toolCalls: s,
				usage: l && Object.keys(l).length ? l : void 0
			});
		}(i, x, o, c),
		modelResult: i,
		modelTextEmitted: !x && a !== null && a.length > 0,
		reason: `model`,
		settle: (n) => settleTurn(e, t, n)
	});
}
function stepToolOutputs(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let e of t) if (e.role === `tool`) for (let t of e.content) t.type === `tool-result` && n.set(t.toolCallId, t.output);
	return {
		executeOutputs: new Map((e.toolResults ?? []).map((e) => [e.toolCallId, e.output])),
		outputs: n
	};
}
function completedReplyValue(e, { executeOutputs: t, outputs: n }) {
	for (let r of [...e.toolCalls ?? []].reverse()) {
		if (r.toolName !== "eve__reply") continue;
		let e = n.get(r.toolCallId);
		if (!(e === void 0 || isToolResultError(e))) {
			if (t.has(r.toolCallId)) return t.get(r.toolCallId);
			if (e.type === `json`) return e.value;
		}
	}
}
async function stepEndsTurn(e, { executeOutputs: t, outputs: n }, r) {
	let i = e.toolCalls ?? [];
	return i.length !== 0 && await callsEndTurn(i.map((e) => {
		let r = n.get(e.toolCallId);
		return {
			failed: r === void 0 || isToolResultError(r),
			output: t.get(e.toolCallId),
			toolCallId: e.toolCallId,
			toolName: e.toolName
		};
	}), r);
}
async function callsEndTurn(e, t) {
	let n = !1;
	for (let r of e) {
		let e = t.get(r.toolName);
		e === void 0 || r.failed || (typeof e != `function` || await callEndsTurn(e, r.output, r)) && (n = !0);
	}
	return n;
}
async function callEndsTurn(e, t, n) {
	try {
		return await e(t) === !0;
	} catch (e) {
		return log$28.warn(`endsTurn threw; continuing the turn`, {
			callId: n.toolCallId,
			error: e,
			toolName: n.toolName
		}), !1;
	}
}
async function settleTurn(e, t, n) {
	let { stepOutput: r, structuredOutput: i } = n;
	let a = await failTurnForEffect(e, t);
	if (a !== void 0) return a;
	let o = t.session().outputSchema;
	let s = clearTurnClientContextState(t.session());
	return t.setSession(s.outputSchema === void 0 ? s : {
		...s,
		outputSchema: void 0
	}), o !== void 0 && i === void 0 ? (await t.apply(fail(t.view(), OUTPUT_SCHEMA_NOT_FULFILLED)), {
		outcome: {
			kind: `settled`,
			turn: {
				isError: !0,
				output: OUTPUT_SCHEMA_NOT_FULFILLED.message
			}
		},
		session: t.session()
	}) : (await t.apply(complete(t.view()), t.session().history), {
		outcome: {
			kind: `settled`,
			turn: { output: i === void 0 ? r ?? `` : i }
		},
		session: t.session()
	});
}
function completeParts(e, t) {
	return commitOf(e.map((e) => t === void 0 ? fact(`content.completed`, e) : {
		...fact(`content.completed`, e),
		scope: t
	}));
}
function postReply(e, t) {
	let n = activeTurnId(turnPosition(e.projection));
	let r = fact(`content.completed`, {
		kind: `text`,
		partId: `${n}.reply`,
		phase: `reply`,
		value: t
	});
	return transition({
		events: [{
			...r,
			scope: { turnId: n }
		}],
		history: { append: [{
			content: t,
			role: `assistant`
		}] },
		turn: e.turn
	});
}
async function runNextStage(e, t, n) {
	let r = e.config.harness;
	let i = hasStage(r, `next`) ? r.layers.flatMap((e, t) => {
		let n = e.definition?.next;
		return typeof n == `function` ? [{
			fn: n,
			key: `${e.label}:${t}`
		}] : [];
	}) : [];
	let a = t.view().turn.next ?? {
		continuations: {},
		steps: 0,
		tags: {}
	};
	let o = t.view().projection.view;
	let s = activeTurnIdOf(t.view().projection);
	let c = s === void 0 ? void 0 : o.turns[s]?.introducedAt;
	let l = function(e, t, n) {
		return t === void 0 ? [] : Object.values(e).flatMap((e) => e.introducedAt < t || e.status !== `settled` ? [] : [definedFields({
			callId: e.callId,
			error: e.error?.message,
			input: e.input,
			output: e.output,
			status: e.outcome !== void 0 && OUTCOME_STATUS[e.outcome] || `failed`,
			tag: Object.hasOwn(n, e.callId) ? n[e.callId] : void 0,
			tool: e.capability.name
		})]);
	}(o.calls, c, a.tags);
	let u = n.lastStep?.();
	let d = t.session();
	let f = workingTaskIdsOf(e, t);
	let p = d.history;
	let m;
	let h = /* @__PURE__ */ new Set();
	let g = once(n.defaultAction);
	let runLayers = () => runOnion(i, void 0, async (t, r, i) => {
		let s;
		let c = {
			...m ??= harnessObserverContext(e.ctx, {
				finalReplyOnly: e.finalReplyOnly,
				history: n.turnInput === void 0 ? p : [...p, ...n.turnInput],
				outputSchema: d.outputSchema,
				session: d,
				sessionId: d.sessionId,
				view: o
			}),
			calls: l,
			continuations: a.continuations[t.key] ?? 0,
			lastStep: u,
			reason: n.reason
		};
		let f = function(e) {
			if (!isObject(e)) throw new InvalidHarnessActionError(`Harness "next" must return an action object (model, call, settle, fail, cancel, or wait).`);
			let t = ACTION_KEYS.filter((t) => t in e);
			if (t.length !== 1) throw new InvalidHarnessActionError(`Harness "next" must return an action with one key; got ${t.join(`, `) || `none`}.`);
			let [n] = t;
			let r = e[n];
			let optStr = (e) => e === void 0 || typeof e == `string`;
			if (!(n === `model` ? r === !0 || isObject(r) && (optStr(r.message) || isObject(r.message) && `role` in r.message) : n === `call` ? Array.isArray(r) && r.every((e) => isObject(e) && typeof e.tool == `string` && optStr(e.tag)) : n === `settle` ? typeof r == `string` || isObject(r) && optStr(r.text) : n === `fail` ? typeof r == `string` || isObject(r) && typeof r.message == `string` && optStr(r.code) : n === `cancel` ? typeof r == `string` : r === `tasks`)) throw new InvalidHarnessActionError(`Harness "next" returned an invalid \`${n}\` action.`);
			return e;
		}(await t.fn(c, async () => s = await i()));
		return (`model` in f || `call` in f) && !(`model` in (s ?? await g())) && h.add(t.key), f;
	}, g);
	let _;
	try {
		_ = i.length === 0 ? await g() : await contextStorage.run(e.ctx, runLayers);
	} catch (n) {
		if (!(n instanceof InvalidHarnessActionError)) throw n;
		return failTurn(e, t, n, `HARNESS_FAILED`);
	}
	let v = { ...a.continuations };
	for (let e of h) v[e] = (v[e] ?? 0) + 1;
	let saveNextState = (e) => t.apply(setNextState(t.view(), definedFields({
		continuations: v,
		lastReason: e.lastReason,
		steps: e.steps ?? a.steps,
		tags: e.tags ?? a.tags
	})));
	let failHarness = (n, r = `HARNESS_FAILED`) => failTurn(e, t, Error(n), r);
	if (_.fail !== void 0) {
		let e = _.fail;
		return typeof e == `string` ? failHarness(e) : failHarness(e.message, e.code ?? `HARNESS_FAILED`);
	}
	if (_.cancel !== void 0) {
		commitNextInput(t, n), await t.apply(cancel(t.view(), { cause: { policy: _.cancel } }));
		let { outputSchema: e, ...r } = t.session();
		return t.setSession(r), {
			outcome: { kind: `idle` },
			session: r
		};
	}
	if (_.wait !== void 0) {
		if (!f.length) return failHarness("Harness \"next\" returned `{ wait: \"tasks\" }` with no running background tasks.");
		if (commitNextInput(t, n), await saveNextState({}), s !== void 0) {
			let e = t.session();
			t.setSession({
				...e,
				state: nextTaskHold.write(e.state, {
					taskIds: f,
					turnId: s
				})
			});
		}
		let r = dueContinuations(inspectContinuations(e, t, s).filter((e) => e.detached === !0), e.config.now?.() ?? Date.now());
		if (r.some(isRunnableContinuation)) return {
			outcome: { kind: `continue` },
			session: t.session()
		};
		let i = earliestWakeAt(r);
		return {
			outcome: {
				kind: `waiting`,
				hold: {
					kind: `tasks`,
					taskIds: f
				},
				...i !== void 0 && { wakeAt: i }
			},
			session: t.session()
		};
	}
	if (_.settle !== void 0) {
		commitNextInput(t, n);
		let e = _.settle;
		let r = typeof e == `string` ? void 0 : e.value;
		let i = typeof e == `string` ? e : e.text;
		let emitReply = async (e, n) => {
			await t.publish(completeParts([e], { turnId: s })), t.setSession(changeHistory(t.session(), { append: [{
				content: n,
				role: `assistant`
			}] }));
		};
		return r !== void 0 && s !== void 0 ? (await emitReply({
			kind: `result`,
			partId: `harness_result_${s}_${t.position().sequence}`,
			phase: `reply`,
			value: r
		}, JSON.stringify(r)), await n.settle({
			result: n.modelResult,
			stepOutput: null,
			structuredOutput: r
		})) : (i && !n.modelTextEmitted && s !== void 0 && await emitReply({
			kind: `text`,
			partId: `harness_reply_${s}_${t.position().sequence}`,
			phase: `reply`,
			value: i
		}, i), await n.settle({
			result: n.modelResult,
			stepOutput: i ?? null
		}));
	}
	let y = _.call !== void 0 || _.model !== void 0 && (_.model !== !0 || (await g()).model !== !0) && (_.model !== !0 || h.size > 0);
	let b = y ? a.steps + 1 : a.steps;
	if (y && b > 25) return failHarness(`Harness "next" exceeded the maximum of 25 loop steps in one turn.`, `HARNESS_LOOP_LIMIT`);
	if (_.model !== void 0) {
		let e = function(e) {
			return e === void 0 ? void 0 : typeof e == `string` ? createFrameworkUserMessage(`execution.retry`, e) : toAiSdkMessage(e);
		}(_.model === !0 ? void 0 : _.model.message);
		return (i.length || h.size || y || a.lastReason !== void 0) && await saveNextState({ steps: b }), n.runModel && n.turnInput?.length ? await n.runModel(e) : (commitNextInput(t, n), e && t.setSession(changeHistory(t.session(), { append: [e] })), n.runModel ? await n.runModel() : {
			outcome: { kind: `continue` },
			session: t.session()
		});
	}
	return commitNextInput(t, n), await executeHarnessCalls(e, t, _.call, {
		abortSignal: n.abortSignal ?? e.config.abortSignal,
		failHarness,
		nextSteps: b,
		saveNextState,
		settle: n.settle,
		tags: a.tags
	});
}
function commitNextInput(e, t) {
	let n = activeTurnIdOf(e.view().projection);
	if (t.clientContext?.length && n !== void 0) {
		let r = e.session();
		e.setSession(setTurnClientContextState(r, {
			insertionIndex: getTurnClientContextState(r.state, n)?.insertionIndex ?? r.history.length,
			messages: t.clientContext,
			turnId: n
		}));
	}
	t.turnInput !== void 0 && e.setSession(changeHistory(e.session(), { append: t.turnInput }));
}
async function executeHarnessCalls(e, t, n, r) {
	let { failHarness: i } = r;
	if (!n.length) return i("Harness \"next\" returned `{ call: [] }` with no tool calls.");
	let a = await enforceBudget(e, t, t.session().history);
	if (a !== void 0) return a;
	let o = await prepareModelCall(e, t, {
		clientContext: void 0,
		messages: [...t.session().history]
	});
	if (`failed` in o) return o.failed;
	let s = t.position();
	let { turnId: c } = s;
	let l = stepCatalogFromTable(await o.draft.tools(), t.session().rootSessionId !== void 0);
	let u = { ...r.tags };
	let d = [];
	for (let [e, t] of n.entries()) {
		let n = {
			input: t.input ?? {},
			toolName: t.tool
		};
		let a = l.advertised.has(t.tool) && l.routes?.has(t.tool) === !0 ? void 0 : l.callable.get(t.tool);
		let o = l.resolve(n) ?? (a === void 0 ? void 0 : {
			call: n,
			definition: a
		});
		if (!o) return i(`Harness "next" requested tool "${t.tool}", which is not in this step's catalog.`);
		let s = `harness_${c}_${r.nextSteps}_${e}`;
		let f = await checkToolCallInput(o.definition, o.call.input, s);
		if (f.kind !== `valid`) return i(`Harness "next" called tool "${t.tool}" with invalid input: ${f.kind === `invalid` ? f.message : toErrorMessage(f.error)}`);
		t.tag !== void 0 && (u[s] = t.tag), d.push({
			input: f.value,
			toolCallId: s,
			toolName: o.call.toolName,
			type: `tool-call`
		});
	}
	let f = d.map(({ input: e, toolCallId: t, toolName: n }) => ({
		callId: t,
		input: e,
		toolName: n
	}));
	let p = scheduleBatchIfConfigured(e.config.harness, t, f);
	let m = r.abortSignal === void 0 ? await p : await raceAbort(p, r.abortSignal);
	await t.publish(requestCalls(d.map((e) => ({
		action: {
			callId: e.toolCallId,
			input: e.input,
			kind: `tool-call`,
			toolName: e.toolName
		},
		owner: { turnId: c }
	}))));
	let { asks: h, clearances: g, continuations: _, denied: v, settled: y, signIns: b } = await executeCalls(f, {
		abortSignal: r.abortSignal,
		approvalMemory: resolveHitlHandlers(e.config)?.humanInputContext(t).approvalMemory,
		beforeToolStart: async () => {
			await e.config.checkpoint?.(t.session());
		},
		continuations: e.config.continuations,
		ctx: e.ctx,
		event: {
			sequence: s.sequence,
			stepIndex: s.stepIndex,
			turnId: c
		},
		messages: t.session().history,
		mode: `evaluate`,
		publish: t.publish,
		...m !== void 0 && { schedule: m },
		tools: l
	});
	let x = [...y, ...v].map(({ part: e }) => e);
	let S = {
		content: [...d],
		role: `assistant`
	};
	let C = x.length ? [S, {
		content: x,
		role: `tool`
	}] : [S];
	let w = await finalizeToolResultMessages(C, toolOutputScope(e, t), l);
	await r.saveNextState({
		lastReason: `call`,
		steps: r.nextSteps,
		tags: u
	});
	let T = await callsEndTurn(y.map(({ part: e }) => ({
		failed: isToolResultError(e.output),
		output: e.output.type === `json` ? e.output.value : e.output,
		toolCallId: e.toolCallId,
		toolName: e.toolName
	})), endsTurnTools(l, !0));
	return h.length || _.length || b.length ? await parkOrDispatchBatch(e, t, {
		...T && { endsTurn: !0 },
		event: {
			sequence: s.sequence,
			stepIndex: s.stepIndex,
			turnId: c
		},
		messages: w,
		tools: l
	}, {
		asks: h,
		clearances: g,
		continuations: _,
		signIns: b
	}) : (t.setSession(changeHistory(t.session(), { append: w })), T ? await r.settle({ stepOutput: null }) : {
		outcome: { kind: `continue` },
		session: t.session()
	});
}
const OUTCOME_STATUS = {
	abandoned: `cancelled`,
	completed: `completed`,
	interrupted: `cancelled`,
	rejected: `denied`
};
var InvalidHarnessActionError = class extends Error {};
const ACTION_KEYS = [
	`model`,
	`call`,
	`settle`,
	`fail`,
	`cancel`,
	`wait`
];
const toolCache = /* @__PURE__ */ new WeakMap();
async function estimateRequestEnvelope(e) {
	let t = 2;
	let n = 0;
	let r = 0;
	for (let [i, a] of Object.entries(e.tools)) {
		let e = typeof a.inputSchema == `function` ? a.inputSchema() : a.inputSchema;
		let o = e === void 0 ? void 0 : `jsonSchema` in e ? await e.jsonSchema : serializeInputSchema(e);
		let s = a.type === `provider` ? a.id : void 0;
		let c = a.type === `provider` ? a.args : void 0;
		let l = typeof o == `object` && o ? o : void 0;
		let u = l && toolCache.get(l);
		let d;
		u && u[0] === i && u[1] === a.description && u[2] === s && u[3] === c ? d = u[4] : (d = measureValueTokens({
			args: c,
			description: a.description,
			id: s,
			inputSchema: o,
			name: i
		}), l && toolCache.set(l, [
			i,
			a.description,
			s,
			c,
			d
		])), t += d.bytes || 4, n += d.mediaTokens, r += 1;
	}
	r > 1 && (t += r - 1);
	let i = measureValueTokens(e.messages);
	let a = e.messages === e.history || e.messages.length === e.history.length && e.messages.every((t, n) => t === e.history[n]) ? i : measureValueTokens(e.history);
	let o = measureValueTokens({
		instructions: e.instructions,
		messages: [],
		tools: []
	});
	return Math.max(0, estimateMeasuredTokens({
		...i,
		bytes: o.bytes + i.bytes + t - 4,
		mediaTokens: o.mediaTokens + i.mediaTokens + n
	}) - estimateMeasuredTokens(a));
}
function normalizeAssistantStepFinishReason(e) {
	switch (e) {
		case `content-filter`:
		case `error`:
		case `length`:
		case `stop`:
		case `tool-calls`: return e;
		default: return `other`;
	}
}
const log$27 = createLogger(`harness.tool-loop`);
function keepValidSkillReloadNotice(e, t) {
	let n = t.role === `user` && t.kind === `context.instruction` ? t.metadata?.[`eve.skill-reload`] : void 0;
	if (n === void 0) return !0;
	let r = typeof n?.name == `string` ? e.skills.get(n.name) : void 0;
	let i = r?.source === void 0 ? r?.provenance : void 0;
	return i !== void 0 && JSON.stringify([i.scope, i.identity]) === n?.source;
}
function createToolPrewarmer(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	return (i) => {
		if (n.aborted) return;
		let a;
		try {
			a = e.get(i);
		} catch (e) {
			log$27.debug(`tool prewarm lookup failed`, {
				error: e,
				toolName: i
			});
			return;
		}
		if (a === void 0) return;
		let o = a.prewarm ?? (a.frameworkTool === !0 && t.hostPorts.host.sandbox?.isSandboxFrameworkTool?.(a.name) === !0 ? async ({ abortSignal: e }) => {
			e.aborted || await t.ctx.get(SandboxKey)?.open();
		} : void 0);
		let s = a.prewarm === void 0 ? `sandbox` : a.prewarmKey ?? a.name;
		o === void 0 || r.has(s) || (r.add(s), Promise.resolve().then(() => o({
			abortSignal: n,
			ctx: t.ctx
		})).catch((e) => log$27.debug(`tool prewarm failed`, {
			error: e,
			toolName: i
		})));
	};
}
async function emitStepActions(e, t, n, r) {
	for (let t of r) await e(settleCall(createRuntimeToolResultFromMessagePart(t, t.toolName)));
	t.runId !== void 0 && await e(settleRun({
		finishReason: normalizeAssistantStepFinishReason(n.finishReason),
		generationId: readGatewayGenerationId(n.providerMetadata),
		outcome: `completed`,
		...n.providerMetadata !== void 0 && { providerMetadata: n.providerMetadata },
		responseModelId: readResponseModelId(n),
		runId: t.runId,
		usage: runUsageOf({
			...extractProviderCosts(n.providerMetadata),
			usage: n.usage
		})
	}));
}
function assertUsableResponse(e, t, n) {
	if (e.finishReason === `content-filter`) throw new ContentFilteredModelResponseError(readGatewayGenerationId(e.providerMetadata));
	if (!(n.allowEmptyStop && e.finishReason === `stop`) && e.toolCalls.length === 0 && e.toolResults.length === 0 && resolveAssistantStepText(e.response.messages, e.text) === null && extractToolResultCallIds(t).size === 0 && !n.hasInlineResults) {
		let read = (e) => e.flatMap((e) => e.type === `reasoning` && typeof e.text == `string` && e.text.length > 0 ? [e.text] : []);
		let r = read(e.content ?? []);
		r.length === 0 && (r = t.flatMap((e) => e.role === `assistant` && Array.isArray(e.content) ? read(e.content) : []));
		let i = r.join(`
`).trim();
		throw new EmptyModelResponseError({
			finishReason: e.finishReason,
			reasoningTail: i.length === 0 ? void 0 : i.slice(-1500),
			...n.truncatedToolNames?.length && { truncatedToolNames: n.truncatedToolNames }
		});
	}
}
function narrowRequestTools(e, t) {
	let n = {};
	for (let [r, i] of Object.entries(t)) {
		let t = e[r];
		if (t === void 0 || i.name !== r) throw Error(`The harness "request" stage offered a tool "${i.name}" that is not in this call's tool set. Add tools in the "tools" stage instead.`);
		n[r] = typeof t.description == `string` && t.description !== i.description ? {
			...t,
			description: i.description
		} : t;
	}
	return Object.hasOwn(e, "eve__reply") && !Object.hasOwn(n, "eve__reply") && (n["eve__reply"] = e["eve__reply"]), n;
}
const messageTextOf = (e) => typeof e == `string` ? e : Array.isArray(e) && e.length === 1 && e[0]?.type === `text` ? e[0].text : void 0;
async function shapeAttemptRequest(e, t, n, r, i, a, o, s, c, l, u, d) {
	let { active: f, catalog: p, snapshot: m } = a;
	let h = e.hostPorts.provider.nativeCompaction;
	let g = p;
	let _ = s.instructions;
	let v;
	let y = s.tools;
	let b;
	let x;
	let S = f.profile;
	let C = !1;
	let w = s.providerOptions;
	let T = o.reasoning;
	let E = o.maxOutputTokens;
	let D = o.toolChoice;
	let O = o.timeout;
	let k = o.allowEmptyStop;
	let A;
	let j = !1;
	let M;
	let N;
	let P = [];
	if (r) {
		let r = {};
		for (let [e, t] of Object.entries(o.tools)) {
			let n = s.tools[e];
			n && (r[e] = typeof n.description == `string` && n.description !== t.description ? {
				...t,
				description: n.description
			} : t);
		}
		let a = definedFields({
			allowEmptyStop: o.allowEmptyStop,
			instructions: o.instructions,
			maxOutputTokens: o.maxOutputTokens,
			messages: o.messages,
			promptCache: o.promptCache,
			providerOptions: w,
			reasoning: o.reasoning,
			timeout: o.timeout,
			toolChoice: o.toolChoice,
			tools: r
		});
		let [u, d] = await runShapedRequest(e, t, n, `turn`, i + 1, m, c.history, p.directory, a, (e) => P.push(e));
		M = u, N = d, (u !== a || u.promptCache !== void 0) && (j = !0, [S, C, _, v, w] = await prepareAndMaterializeShapedAttempt(e, f, u.instructions, u.messages === l ? c.nonSystemMessages : toAiSdkMessages(u.messages), u.promptCache, u.providerOptions, N), y = narrowRequestTools(s.tools, u.tools), T = u.reasoning, E = u.maxOutputTokens, x = u.headers, D = u.toolChoice, O = u.timeout, k = u.allowEmptyStop);
	}
	v ??= await materializeAttempt(s.messages, S, e.ctx, e.hostPorts.host.attachments, N);
	let F = new Set([...g.advertised.keys()].filter((e) => !Object.hasOwn(y, e)));
	if (F.size > 0) {
		b = F, w = stripWebSearchInclude(w, F.has(`web_search`));
		let e = g;
		g = g.narrow(F);
		let t;
		for (let [n, r] of g.advertised) {
			let i = y[n];
			i && r.inputSchema !== e.advertised.get(n)?.inputSchema && (t ??= { ...y }, t[n] = {
				...i,
				inputSchema: toModelSchema(r.inputSchema, `input`)
			});
		}
		t && (y = t);
	}
	if (P.length && M) {
		let e = w === M.providerOptions ? M : definedFields({
			...M,
			providerOptions: w
		});
		let t = {};
		for (let n of P) {
			let r = typeof n == `function` ? n(e) : n;
			if (!r) continue;
			let { key: i, metadata: a, ...o } = r;
			t[i] = a ? {
				...o,
				metadata: { ...a }
			} : o;
		}
		if (Object.keys(t).length) {
			let e = new Set(d);
			let n = announce({
				historyState: c.historyState,
				record: c.history
			}, e, t);
			if (n.record !== c.history || n.historyState !== c.historyState) {
				let t = new Set(c.history);
				let r = n.record.findIndex((t) => e.has(t));
				let i = [];
				let a = [];
				if (n.record.forEach((e, n) => {
					t.has(e) || (r !== -1 && n > r ? a : i).push(e);
				}), i.length || a.length) {
					let e = [...v];
					let findTurn = (t) => {
						let n = messageTextOf(t.content);
						return e.findLastIndex((e) => e.role === t.role && (e.content === t.content || (n === void 0 ? deepEqual(e.content, t.content) : messageTextOf(e.content) === n)));
					};
					let t = -1;
					let n = -1;
					for (let e of d) {
						let r = findTurn(e);
						r !== -1 && ((t === -1 || r < t) && (t = r), r > n && (n = r));
					}
					let r = 0;
					for (; r < e.length && e[r].role === `system`;) r += 1;
					if (a.length && e.splice(n === -1 ? e.length : n + 1, 0, ...a), i.length) {
						let n = d.length ? t === -1 ? Math.max(r, e.length - d.length - a.length) : Math.max(r, t) : e.length - a.length;
						let o = /* @__PURE__ */ new Set();
						for (let e of c.history) if (e.role === `user` && `kind` in e && e.kind === `context.instruction`) {
							let t = messageTextOf(e.content);
							t !== void 0 && o.add(t);
						}
						for (; n > r && e[n - 1].role === `user` && `kind` in e[n - 1];) {
							let t = e[n - 1].kind;
							if (t === `memory.load`) {
								--n;
								continue;
							}
							if (t !== `context.instruction`) break;
							let r = messageTextOf(e[n - 1].content);
							if (r === void 0 || !r.startsWith(`Client context:
`) || o.has(r)) break;
							--n;
						}
						e.splice(n, 0, ...i);
					}
					v = prepareNativeRequest(h, S, e, w).messages;
				}
				A = {
					...c,
					history: n.record,
					historyState: n.historyState
				};
			}
		}
	}
	let I = v;
	v = foldCompactionSummaryMessages(v);
	let L;
	return r && (S.anthropicCache && (y = applyLastToolCacheBreakpoint(y, S.anthropicCache)), j || A !== void 0) && (L = await estimateRequestEnvelope({
		history: prepareNativeRequest(h, S, u, void 0).messages,
		instructions: _,
		messages: v,
		tools: y
	})), [
		g,
		v,
		y,
		w,
		T,
		E,
		_,
		b,
		A,
		L,
		S,
		C,
		x,
		I,
		D,
		O,
		k
	];
}
async function* interruptStreamOnFailure(e, t) {
	let n = e[Symbol.asyncIterator]();
	let r = !1;
	try {
		for (;;) {
			let e = await nextOrFailure(n, t);
			if (e.done) {
				r = !0;
				return;
			}
			yield e.value;
		}
	} finally {
		if (!r && n.return !== void 0) try {
			let e = n.return();
			Promise.resolve(e).catch(() => {});
		} catch {}
	}
}
function nextOrFailure(e, t) {
	return t.aborted ? Promise.reject(t.reason) : new Promise((n, r) => {
		let onFailure = () => {
			r(t.reason);
		};
		t.addEventListener(`abort`, onFailure, { once: !0 });
		let i;
		try {
			i = e.next();
		} catch (e) {
			t.removeEventListener(`abort`, onFailure), r(e);
			return;
		}
		i.then((e) => {
			t.removeEventListener(`abort`, onFailure), n(e);
		}, (e) => {
			t.removeEventListener(`abort`, onFailure), r(e);
		});
	});
}
async function emitStreamContent(e, t, n, r) {
	let i = function(e) {
		let t = [];
		let n = /* @__PURE__ */ new Set();
		let r = /* @__PURE__ */ new Set();
		let i = new AbortController();
		let a = 0;
		let o = 0;
		let s;
		let c = !1;
		let l = !1;
		let hasCapacity = () => o < 64 && a < 65536;
		let wake = (e) => {
			for (let t of e) t();
			e.clear();
		};
		let pump = async () => {
			if (!(l || c)) {
				for (l = !0; t.length > 0;) {
					let r = t.shift();
					a -= r.deltaChars, o -= r.sourceEvents, hasCapacity() && wake(n);
					try {
						await e(r.publication ?? (r.deltaParts === void 0 ? r.event : {
							...r.event,
							data: {
								...r.event.data,
								delta: r.deltaParts.join(``)
							}
						}), r.messages), r.resolve?.();
					} catch (e) {
						c || (s = e, c = !0, i.abort(e)), r.reject?.(e);
						for (let n of t) n.reject?.(e);
						t.length = 0, a = 0, o = 0, wake(n);
						break;
					}
				}
				l = !1, wake(r);
			}
		};
		return {
			emit: async (e) => {
				if (c) throw s;
				let r = eventsOf(e);
				let i = r[0];
				if (i === void 0) return;
				let l = i.type === `content.delta` || i.type === `call.input` ? i.data.delta : void 0;
				let u = r.length === 1 ? t.at(-1) : void 0;
				if (u !== void 0 && u.publication === void 0 && (u.event.type === `content.delta` && i.type === `content.delta` && u.event.data.partId === i.data.partId || u.event.type === `call.input` && i.type === `call.input` && u.event.data.callId === i.data.callId) ? ((u.deltaParts ??= [u.event.data.delta]).push(l), u.deltaChars += l.length, u.sourceEvents += 1) : t.push({
					deltaChars: l?.length ?? 0,
					event: i,
					...(r.length > 1 || !isProgressType(i.type)) && { publication: e },
					sourceEvents: r.length
				}), a += l?.length ?? 0, o += r.length, pump(), hasCapacity() || await new Promise((e) => n.add(e)), c) throw s;
			},
			emitAndAwait: async (e, n) => {
				if (c) throw s;
				let r = eventsOf(e);
				let i = r[0];
				if (i === void 0) return;
				let a = new Promise((a, o) => {
					t.push({
						deltaChars: 0,
						event: i,
						...n !== void 0 && { messages: n },
						publication: e,
						reject: o,
						resolve: a,
						sourceEvents: r.length
					});
				});
				o += r.length, pump(), await a;
			},
			failureSignal: i.signal,
			async drain() {
				if (pump(), (l || t.length > 0) && await new Promise((e) => r.add(e)), c) throw s;
			}
		};
	}(e);
	let a;
	let coordinatedPublish = async (t, n) => a === void 0 ? await i.emitAndAwait(t, n) : (await a, await e(t, n));
	let o = t.runId ?? `${t.turnId}.run`;
	let s = {
		runId: o,
		turnId: t.turnId
	};
	let c = /* @__PURE__ */ new Map();
	let l;
	let u = Promise.resolve();
	let d;
	let emitPendingProviders = async () => {
		if (c.size === 0) return;
		let e = [...c.values()];
		c.clear(), await i.emit(requestProviderCalls(e.map(({ action: e, presentationLabel: t, hidden: n }) => ({
			action: e,
			hidden: n,
			label: t,
			owner: { runId: o }
		}))));
	};
	let flushProviders = async () => {
		if (l !== void 0 && (clearTimeout(l), l = void 0), await u, d !== void 0) throw d;
		await emitPendingProviders();
	};
	let observeProvider = (e) => {
		c.set(e.action.callId, e), l === void 0 && (l = setTimeout(() => {
			l = void 0, u = u.then(emitPendingProviders).catch((e) => {
				d ??= e;
			});
		}, 0));
	};
	let f = 0;
	let p = `stop`;
	let m;
	let h = {
		reasoning: {
			id: void 0,
			text: ``
		},
		text: {
			id: void 0,
			text: ``
		}
	};
	let g = /* @__PURE__ */ new Set();
	let _ = /* @__PURE__ */ new Set();
	let v = /* @__PURE__ */ new Set();
	let y = [];
	let b = /* @__PURE__ */ new Map();
	let x = /* @__PURE__ */ new Map();
	let textPhaseBefore = (e) => e === "eve__task_wait" && r?.finalReplyOnly !== !0 ? `reply` : `narration`;
	let pushDelta = async (e, t) => {
		let n = h[e];
		n.text += t;
		let r = n.id === void 0;
		let a = n.id ??= `${o}.${f++}`;
		await i.emit(r ? {
			data: {
				delta: t,
				kind: e,
				partId: a
			},
			scope: s,
			type: `content.delta`
		} : {
			data: {
				delta: t,
				partId: a
			},
			type: `content.delta`
		});
	};
	let flushPart = async (e, t = `narration`) => {
		let n = h[e];
		(e !== `text` || n.text.trim().length !== 0) && (n.id !== void 0 && n.text.trim().length > 0 && await i.emit(completeParts([{
			kind: e,
			partId: n.id,
			phase: t,
			runId: o,
			value: n.text
		}])), n.id = void 0, n.text = ``);
	};
	let emitActionResult = async (e) => {
		if (_.has(e.callId)) return;
		_.add(e.callId);
		let t = e.isError === !0 ? void 0 : projectToolLabel(r?.tools.get(e.toolName), `complete`, b.get(e.callId), e.output);
		await i.emit(settleCall(e, { label: t }));
	};
	let emitInvalidCall = async (e, t = !1) => {
		await flushPart(`text`);
		let { toolCallId: n, toolName: a } = e;
		v.add(n), g.add(n);
		let s = createRuntimeToolResultFromToolError(e);
		await i.emit(requestCall({
			action: {
				callId: n,
				input: {},
				kind: `tool-call`,
				toolName: a
			},
			hidden: r?.tools.get(a)?.label === !1,
			inputError: {
				code: `INVALID_TOOL_INPUT`,
				message: String(s.output)
			},
			owner: { runId: o }
		})), await emitActionResult(s), t || y.push(createToolResultMessagePartFromToolError(e));
	};
	let collectProviderToolCall = async (e) => {
		if (g.has(e.toolCallId)) return;
		g.add(e.toolCallId);
		let t = resolveProviderToolCallRequest(e, r?.tools ?? /* @__PURE__ */ new Map());
		if (t.toolError !== void 0) return emitInvalidCall(t.toolError);
		await flushPart(`text`), b.set(t.request.action.callId, t.request.action.input), observeProvider(t.request);
	};
	let settleProviderCall = async (e, t) => {
		let n = r?.sessionCall(e.toolCallId);
		n?.status !== `settled` && (n === void 0 && await collectProviderToolCall(e), await flushProviders(), await emitActionResult(t));
	};
	let emitToolCall = async (e) => {
		let t = isInvalidToolCall(e);
		if (t && v.add(e.toolCallId), !(r === void 0 || r.excludedActionToolNames.has(e.toolName) || g.has(e.toolCallId))) {
			if (t) return emitInvalidCall(createRejectedToolCallError(e), !0);
			try {
				let t = createPresentedRuntimeActionRequestFromToolCall({
					toolCall: e,
					tools: r.tools
				});
				let { action: n } = t;
				await flushPart(`text`, n.kind === `tool-call` ? textPhaseBefore(n.toolName) : `narration`), g.add(n.callId), b.set(n.callId, n.input), await i.emit(requestCall({
					action: n,
					hidden: t.hidden,
					label: t.presentationLabel,
					owner: { runId: o }
				})), r.onToolCall?.(e, coordinatedPublish);
			} catch (t) {
				if (!(t instanceof TypeError)) throw t;
				await emitInvalidCall(createInvalidToolCallInputError(e, t));
			}
		}
	};
	try {
		try {
			for await (let e of interruptStreamOnFailure(n, i.failureSignal)) if (m === void 0) switch (e.type) {
				case `reasoning-delta`:
					await flushProviders(), await pushDelta(`reasoning`, e.text);
					break;
				case `text-delta`:
					await flushProviders(), await flushPart(`reasoning`), await pushDelta(`text`, e.text);
					break;
				case `tool-input-start`: {
					let t = r?.tools.get(e.toolName);
					if (r === void 0 || e.providerExecuted === !0 || t?.behavior?.handling?.kind === `provider-tool` || r.excludedActionToolNames.has(e.toolName) || t?.label === !1) {
						x.delete(e.id);
						break;
					}
					await flushProviders(), await flushPart(`text`, textPhaseBefore(e.toolName)), x.set(e.id, {
						announced: !1,
						toolName: e.toolName
					});
					break;
				}
				case `tool-input-delta`: {
					let t = x.get(e.id);
					if (t === void 0) break;
					await flushProviders(), await i.emit(t.announced ? {
						data: {
							callId: e.id,
							delta: e.delta
						},
						type: `call.input`
					} : {
						data: {
							callId: e.id,
							delta: e.delta,
							kind: announcedKind(t.toolName, r?.tools.get(t.toolName)),
							name: t.toolName
						},
						scope: s,
						type: `call.input`
					}), t.announced = !0;
					break;
				}
				case `tool-input-end`:
					x.delete(e.id);
					break;
				case `tool-call`: {
					let t = e;
					x.delete(t.toolCallId), t.providerExecuted === !0 && !isInvalidToolCall(t) ? await collectProviderToolCall(t) : (await flushProviders(), await emitToolCall(t));
					break;
				}
				case `tool-result`: {
					let t = e;
					if (t.providerExecuted !== !0 || t.preliminary === !0) break;
					await settleProviderCall({
						input: `input` in t ? t.input : void 0,
						toolCallId: t.toolCallId,
						toolName: t.toolName
					}, createRuntimeToolResultFromStepResult(t)), r?.onProviderToolResult?.(t);
					break;
				}
				case `tool-error`: {
					let t = e;
					if (t.providerExecuted !== !0) break;
					await settleProviderCall(t, createRuntimeToolResultFromToolError(t));
					break;
				}
				case `finish-step`:
					p = normalizeAssistantStepFinishReason(e.finishReason), await flushProviders();
					break;
				case `error`:
					m = normalizeModelStreamError(e.error);
					break;
				case `abort`: throw new DOMException(e.reason ?? `The model stream was aborted.`, `AbortError`);
			}
		} catch (e) {
			if (r?.interruptSignal?.aborted === !0) {
				let e = [`reasoning`, `text`].filter((e) => h[e].id !== void 0 && h[e].text.length > 0).map((e) => ({
					interrupted: !0,
					kind: e,
					partId: h[e].id,
					phase: `narration`,
					runId: o,
					value: h[e].text
				}));
				e.length > 0 && await i.emit(completeParts(e));
			}
			throw e;
		}
		if (await flushProviders(), m !== void 0) throw m;
		return await flushPart(`reasoning`), p !== `content-filter` && await flushPart(`text`, p === `tool-calls` || r?.held === !0 && p === `stop` ? `narration` : `reply`), {
			invalidInputToolCallIds: v,
			trailingInlineToolResultParts: y
		};
	} finally {
		try {
			l !== void 0 && (clearTimeout(l), l = void 0), c.clear(), await u;
		} finally {
			(a = i.drain()).catch(() => {}), await a;
		}
	}
}
function settledEagerCallsToInterrupted(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { call: n, outcome: r } of e) {
		let e = r.settled.at(-1)?.part.output.type;
		let i = e === `error-text` || e === `error-json`;
		t.set(n.toolCallId, {
			...n.input !== void 0 && { input: n.input },
			name: n.toolName,
			outcome: i ? `failed` : `completed`,
			started: !0
		});
	}
	return t;
}
function createEagerInlineCalls(e) {
	let t = /* @__PURE__ */ new Map();
	let n = /* @__PURE__ */ new Map();
	let r = /* @__PURE__ */ new Map();
	let i = /* @__PURE__ */ new Map();
	let a = [];
	let o = /* @__PURE__ */ new Set();
	let s = /* @__PURE__ */ new Set();
	let markDeferred = (e, t) => (t && o.add(t), s.add(e), { kind: `deferred` });
	let c = e.scheduleCall === void 0 ? void 0 : createLockQueue();
	let l = Promise.resolve();
	let u = new AbortController();
	let d = new AbortController();
	let f = e.abortSignal === void 0 ? u.signal : AbortSignal.any([e.abortSignal, u.signal]);
	let p = AbortSignal.any([f, d.signal]);
	let m = !1;
	let h;
	let g;
	let abortGate = (e) => {
		d.signal.aborted || d.abort(e);
	};
	let releaseHold = () => {
		g?.resolve(), g = void 0;
	};
	let _;
	let isGateClosed = (e) => {
		if (_ !== void 0) throw _;
		return p.aborted || m || h !== void 0 && e !== void 0 && !h.has(e);
	};
	let markStreamDead = (e) => {
		let t = findSessionStreamWriteError(e);
		t !== void 0 && (_ ??= t, m = !0, abortGate(t), u.signal.aborted || u.abort(t));
	};
	return {
		...c && { lockQueue: c },
		has: (e) => t.has(e),
		observe(u, d) {
			if (m || p.aborted || u.providerExecuted || isInvalidToolCall(u)) return;
			let h = u.toolCallId;
			if (t.has(h) || s.has(h)) return;
			a.push({
				input: u.input,
				toolCallId: h,
				toolName: u.toolName
			});
			let v = e.tools.get(u.toolName);
			if (!isRunnableTool(v) || v.registration?.kind === `durable` || v.endsTurn !== void 0 && v.endsTurn !== !1) {
				s.add(h);
				return;
			}
			let y = [...a];
			let b;
			let x;
			if (e.scheduleCall) try {
				let t = e.scheduleCall(y);
				if (t && typeof t == `object` && `then` in t && typeof t.then == `function`) x = t, t.catch(() => {});
				else {
					b = t;
					let e = b?.get(h);
					if (e?.eager === !1 || e?.lock && o.has(e.lock)) {
						markDeferred(h, e.lock);
						return;
					}
				}
			} catch {
				markDeferred(h);
				return;
			}
			let guardedPublish = async (e, t) => {
				if (_ !== void 0) throw _;
				if (!m) try {
					await d(e, t);
				} catch (e) {
					throw markStreamDead(e), e;
				}
			};
			let S = new AbortController();
			r.set(h, S);
			let C = AbortSignal.any([p, S.signal]);
			let isEntryAborted = () => isGateClosed(h) || C.aborted;
			let w = `directory` in e.tools ? e.tools.directory : void 0;
			let T = { started: !1 };
			let executeObserved = async () => {
				if (g !== void 0 && await g.promise, isEntryAborted()) return { kind: `aborted` };
				let t = await raceAbort(decideApproval(v, {
					abortSignal: C,
					approvalMemory: e.approvalMemory,
					callId: h,
					input: u.input,
					toolDirectory: w
				}), C);
				if (g !== void 0 && await g.promise, isEntryAborted()) return { kind: `aborted` };
				if (t.awaitsPerson === !0 || t.denied) return {
					kind: `decided`,
					decision: t
				};
				if (t.clearance === void 0) throw Error(`Call "${h}" has no clearance.`);
				let n = await runClearedToolCall({
					callId: h,
					input: u.input,
					toolName: u.toolName
				}, {
					abortSignal: f,
					beforeExecute: e.beforeExecute,
					beforeToolStart: e.beforeToolStart,
					ctx: e.ctx,
					definition: v,
					messages: e.messages,
					modelCallId: e.modelCallId(),
					onStarted: () => {
						T.started = !0;
					},
					publish: guardedPublish,
					telemetry: e.telemetry,
					...w !== void 0 && { toolDirectory: w }
				}, `evaluate`, t.clearance);
				if (_ !== void 0) throw _;
				return !T.started && (f.aborted || m) ? { kind: `aborted` } : {
					kind: `executed`,
					outcome: n
				};
			};
			let E = l;
			let D = Promise.withResolvers();
			l = D.promise;
			let O = (async () => {
				let e;
				try {
					try {
						await E;
						let t;
						if (x !== void 0) try {
							t = await raceAbort(x, C);
						} catch {
							return isEntryAborted() ? { kind: `aborted` } : markDeferred(h);
						}
						else t = b;
						if (isEntryAborted()) return { kind: `aborted` };
						let r = t?.get(h);
						let a = r?.lock;
						if (r?.eager === !1 || a && o.has(a)) return markDeferred(h, a);
						let l = [];
						if (a && t !== void 0) for (let [e, r] of t) {
							if (e === h || r.lock !== a) continue;
							if (s.has(e)) return markDeferred(h, a);
							if (i.get(e) === a) continue;
							let t = n.get(e);
							t !== void 0 && l.push(t);
						}
						let runWithPrior = async () => (l.length > 0 && await Promise.allSettled(l), await executeObserved());
						a && i.set(h, a), e = c && a ? c.run(a, runWithPrior) : runWithPrior();
					} finally {
						D.resolve();
					}
					return await e;
				} catch (e) {
					if (markStreamDead(e), throwIfSessionStreamDead(e), _ !== void 0) throw _;
					return (T.started ? f.aborted : C.aborted) || m ? { kind: `aborted` } : {
						kind: `error`,
						error: e
					};
				}
			})();
			n.set(h, O);
			let cleanupRunning = () => {
				n.get(h) === O && n.delete(h);
			};
			O.then(cleanupRunning, cleanupRunning), t.set(h, {
				call: u,
				promise: O,
				get started() {
					return T.started;
				}
			});
		},
		take(e) {
			let n = t.get(e);
			return n !== void 0 && t.delete(e), n;
		},
		closeGate() {
			g ??= Promise.withResolvers();
		},
		hasStarted: () => [...t.values()].some((e) => e.started),
		rejectUnadmitted(e) {
			h = e;
			for (let [t, n] of r) !e.has(t) && !n.signal.aborted && n.abort();
			releaseHold();
		},
		async settleStarted(n) {
			abortGate(), releaseHold();
			let r = [...t.values()];
			if (t.clear(), r.length === 0) return {
				calls: [],
				hasSignIn: !1
			};
			let i = await Promise.allSettled(r.map((e) => e.promise));
			let a = [];
			let o = !1;
			let fail = (e, t) => settleFailedCall({
				callId: e.call.toolCallId,
				toolName: e.call.toolName
			}, t, n);
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				let s = i[t];
				let c = s.status === `rejected` ? s.reason : s.value.kind === `error` ? s.value.error : void 0;
				if (c !== void 0) {
					if (throwIfSessionStreamDead(c), throwIfTurnAborted(e.abortSignal), !n.started) continue;
					a.push({
						call: n.call,
						outcome: await fail(n, c)
					});
					continue;
				}
				let l = s.value;
				l.kind === `executed` && (l.outcome.signIn !== void 0 && (o = !0), a.push({
					call: n.call,
					outcome: l.outcome
				}));
			}
			return {
				calls: a,
				hasSignIn: o
			};
		},
		async abort(e) {
			m = !0, releaseHold();
			let n = [...t.values()];
			if (t.clear(), n.length === 0) return _;
			abortGate(e), u.signal.aborted || u.abort(e);
			let r = await Promise.allSettled(n.map((e) => e.promise));
			let i = _;
			for (let e of r) e.status === `rejected` && (i ??= findSessionStreamWriteError(e.reason));
			return i;
		}
	};
}
const log$26 = createLogger(`harness.tool-loop`);
async function executeAttemptStream(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g = a, _) {
	let beforeToolStart = async () => {
		await e.config.checkpoint?.(t.session());
	};
	let v = hasToolScheduleHook(e.config.harness);
	let y = e.ctx.get(StepToolProvenanceKey);
	let b = [];
	let x = /* @__PURE__ */ new Set();
	let appendProviderToolResult = (e) => {
		x.has(e.toolCallId) || (x.add(e.toolCallId), b.push(e));
	};
	e.ctx.setVirtualContext(StepToolProvenanceKey, {
		providerToolResults: b,
		unfoldedMessages: g
	});
	try {
		let g = l();
		let y = !1;
		let publish = async (e, n) => {
			y || (u(), await t.publish(e, n));
		};
		let b = e.config.eagerToolExecution === !0 && hasNativeAsyncContext ? createEagerInlineCalls({
			abortSignal: n.signal,
			approvalMemory: r,
			beforeExecute: () => n.protectToolExecution(),
			beforeToolStart,
			ctx: e.ctx,
			messages: a,
			modelCallId: c,
			...v && { scheduleCall: (n) => resolveSingleToolCallDirective(e.config.harness, buildToolScheduleContext(t, h), n) },
			telemetry: s,
			tools: i
		}) : void 0;
		try {
			let c = createToolPrewarmer(i, e, n.signal);
			let l = /* @__PURE__ */ new Set();
			let { invalidInputToolCallIds: u, trailingInlineToolResultParts: p } = await emitStreamContent(publish, t.position(), toEntryStream(interruptStreamOnFailure(g.fullStream, n.signal), i.resolve, (e) => {
				l.add(e), c(e);
			}, i.routes), {
				excludedActionToolNames: /* @__PURE__ */ new Set(),
				finalReplyOnly: e.finalReplyOnly,
				held: e.finalReplyOnly && workingTaskIdsOf(e, t).length > 0,
				interruptSignal: n.signal,
				onProviderToolResult: (e) => {
					appendProviderToolResult({
						output: typeof e.output == `string` ? {
							type: `text`,
							value: e.output
						} : {
							type: `json`,
							value: e.output ?? null
						},
						toolCallId: e.toolCallId,
						toolName: e.toolName,
						type: `tool-result`
					});
				},
				...b && { onToolCall: (e, t) => b.observe(e, t) },
				sessionCall: (e) => t.view().projection.view.calls[e],
				tools: i
			});
			throwIfTurnAborted(e.config.abortSignal), n.check();
			let [m, y] = toEntryStep(...await Promise.all([g.finalStep, g.responseMessages]), i.resolve);
			for (let e of y) if (!(e.role !== `assistant` && e.role !== `tool` || !Array.isArray(e.content))) for (let t of e.content) t.type === `tool-result` && appendProviderToolResult(t);
			assertUsableResponse(m, y, {
				allowEmptyStop: _ ?? !e.hasDelegatedCaller,
				hasInlineResults: p.length > 0,
				...m.finishReason === `length` && l.size > 0 && { truncatedToolNames: [...l] }
			});
			let x = !1;
			let notifyInlineUsage = () => {
				if (x) return;
				x = !0;
				let e = runUsageOf({
					...extractProviderCosts(m.providerMetadata),
					usage: m.usage
				});
				e && d(e);
			};
			let { sequence: S, stepIndex: C, turnId: w } = t.position();
			let T = /* @__PURE__ */ new Set([...u, ...extractToolResultCallIds(y)]);
			let isSchedulable = (e) => e.providerExecuted !== !0 && !isInvalidToolCall(e) && !T.has(e.toolCallId) && i.get(e.toolName) !== void 0;
			let toScheduled = (e) => ({
				input: e.input,
				toolCallId: e.toolCallId,
				toolName: e.toolName
			});
			let E = m.toolCalls ?? [];
			let runInlineBatch = async (c) => {
				let l = v ? await raceAbort(resolveToolCallSchedule(e.config.harness, buildToolScheduleContext(t, h), c.filter(isSchedulable).map(toScheduled)), n.signal) : void 0;
				return await executeInlineCalls({
					abortSignal: n.signal,
					approvalMemory: r,
					beforeExecute: () => {
						n.protectToolExecution(), notifyInlineUsage();
					},
					beforeToolStart,
					continuations: e.config.continuations,
					ctx: e.ctx,
					...b && { eager: b },
					event: {
						sequence: S,
						stepIndex: C,
						turnId: w
					},
					excludedCallIds: T,
					...o && { excludedTools: [...o] },
					messages: a,
					modelCallId: m.callId,
					publish: t.publish,
					...l && { schedule: l },
					telemetry: s,
					toolCalls: c,
					tools: i,
					view: () => t.view(),
					...hasSteerWorkStage(e.config.harness) && e.config.steeringSignal !== void 0 && { yieldSignal: e.config.steeringSignal }
				});
			};
			let mergeSettledEager = (e, t) => t.calls.length ? {
				...e,
				parts: [...e.parts, ...t.calls.flatMap(({ outcome: e }) => e.settled.map((e) => e.part))],
				signIns: [...e.signIns, ...t.calls.flatMap(({ outcome: e }) => e.signIn ? [e.signIn] : [])],
				toolResults: [...e.toolResults, ...t.calls.flatMap(({ outcome: e }) => e.toolResults)]
			} : e;
			let D;
			if (m.finishReason !== `stop` && m.finishReason !== `tool-calls`) {
				if (m.finishReason === `length` && hasLengthAdmissionHook(e.config.harness)) {
					let r = E.filter((e) => isSchedulable(e) && getInvalidToolCallInputError({ toolCall: e }) === void 0);
					if (r.length > 0) {
						b?.closeGate();
						let i = await raceAbort(resolveAdmittedLengthCalls(e.config.harness, buildToolScheduleContext(t, h), r.map(toScheduled)), n.signal);
						if (i.size > 0) {
							let n = r.filter((e) => i.has(e.toolCallId));
							if (b?.rejectUnadmitted(i), b?.hasStarted() && notifyInlineUsage(), D = await runInlineBatch(n), b) {
								let n = await b.settleStarted(t.publish);
								throwIfTurnAborted(e.config.abortSignal), D = mergeSettledEager(D, n);
							}
						}
					}
				}
				if (D === void 0) {
					if (!b) D = NO_INLINE_CALLS;
					else {
						b.hasStarted() && notifyInlineUsage();
						let n = await b.settleStarted(t.publish);
						throwIfTurnAborted(e.config.abortSignal), D = mergeSettledEager(NO_INLINE_CALLS, n);
					}
				}
			} else b?.hasStarted() && notifyInlineUsage(), D = await runInlineBatch(E), b && throwIfSessionStreamDead(await b.abort(Error(`Eager call omitted from step result.`)));
			throwIfTurnAborted(e.config.abortSignal);
			let O = /* @__PURE__ */ new Set([
				...u,
				...D.parts.map((e) => e.toolCallId),
				...D.signIns.map((e) => e.callId),
				...D.approvals.map((e) => e.call.callId),
				...D.continuations.map((e) => e.callId)
			]);
			let k = answerSkippedToolCalls(m, i, O);
			f(), await emitStepActions(t.publish, t.position(), m, k);
			let A = withCallResults({
				answers: [...p, ...k],
				calls: D,
				responseMessages: y,
				stepResult: m
			});
			return o ? {
				...A,
				excludedTools: [...o]
			} : A;
		} catch (n) {
			if (!b) throw n;
			let abandonEager = async (e) => {
				y = !0;
				let t = await b.abort(e);
				throwIfSessionStreamDead(e), throwIfSessionStreamDead(t);
			};
			if (findSessionStreamWriteError(n) !== void 0 || e.config.abortSignal?.aborted === !0 || !b.hasStarted()) throw await abandonEager(n), n;
			let r = {
				sessionId: t.session().sessionId,
				turnId: t.position().turnId
			};
			let i;
			try {
				i = await b.settleStarted(t.publish), y = !0;
			} catch (t) {
				throw p(n), log$26.warn(`suppressing model retry after eager settlement failure`, r), await abandonEager(t), throwIfTurnAborted(e.config.abortSignal), n;
			}
			i.hasSignIn && (p(n), log$26.warn(`suppressing model retry after eager authorization signal`, r));
			let a = interruptedAttemptNote(settledEagerCallsToInterrupted(i.calls));
			throw a && m(a), n;
		}
	} catch (e) {
		throw throwIfSessionStreamDead(e), n.check(), e instanceof Error && (e.name === `AbortError` || e.name === `TimeoutError`) && !n.signal.aborted ? new ModelStreamStalledError({ cause: e }) : isNoOutputGeneratedError(e) ? new EmptyModelResponseError({ cause: e }) : e;
	} finally {
		y === void 0 ? e.ctx.delete(StepToolProvenanceKey) : e.ctx.setVirtualContext(StepToolProvenanceKey, y);
	}
}
const log$25 = createLogger(`harness.tool-loop`);
function modelCallErrorInfo(e, t) {
	return {
		code: `MODEL_CALL_FAILED`,
		message: describeModelCallError(e, t).message
	};
}
async function reportModelCallFailure(e, t, n, r = {}) {
	let { usage: i } = r;
	if (e.instrumentation?.recordError(n), e.emit === void 0) throw n;
	let { sessionId: a } = t.session();
	let { turnId: o } = t.position();
	let s = createErrorId();
	let c = {
		errorId: s,
		sessionId: a,
		turnId: o
	};
	let l = e.hostPorts.provider.modelErrors;
	let u = l?.extractWorkflowStreamWriteDetails?.(n) ?? null;
	if (u !== null) return log$25.error(`workflow stream write failed — parking session for retry by the user`, {
		...u,
		...c,
		error: n
	}), await t.apply(fail(t.view(), {
		code: `WORKFLOW_STREAM_WRITE_FAILED`,
		details: {
			...u,
			errorId: s
		},
		message: toErrorMessage(n),
		usage: i
	})), {
		outcome: { kind: `idle` },
		session: t.session()
	};
	let { message: d, refused: f, rejection: p, summary: m } = describeModelCallError(n, l);
	let h = m?.hint === void 0 ? d : `${d} ${m.hint}`;
	let g = extractModelCallErrorDetails(n, l);
	let _ = m === null ? p === null ? {
		...formatError(n, s),
		...g
	} : {
		errorId: s,
		message: toErrorMessage(n),
		name: p.name,
		...g
	} : {
		errorId: s,
		message: m.message,
		name: m.name,
		semanticErrorId: m.id,
		...g,
		...m.hint !== void 0 && { hint: m.hint }
	};
	if (log$25.error(p?.message ?? `model call failed — parking session for retry by the user`, m !== null || p !== null ? {
		...c,
		details: g
	} : {
		...c,
		error: n
	}), await t.apply(fail(t.view(), {
		code: `MODEL_CALL_FAILED`,
		details: _,
		message: d,
		usage: i
	})), f && o !== void 0) {
		let e = function(e, t) {
			let n = !1;
			let r = e.flatMap((r, i) => turnAnchorOf(r) === t ? n ? [] : (n = !0, e[i - 1]?.content === REFUSED_TURN_NOTE.content ? [] : [REFUSED_TURN_NOTE]) : [r]);
			return n ? r : void 0;
		}(t.session().history, o);
		e !== void 0 && t.setSession(changeHistory(t.session(), { rewrite: e }));
	}
	return t.setSession({
		...t.session(),
		outputSchema: void 0
	}), {
		outcome: {
			kind: `settled`,
			turn: {
				isError: !0,
				output: h
			}
		},
		session: t.session()
	};
}
const REFUSED_TURN_NOTE = createFrameworkUserMessage(`context.instruction`, `The model provider refused a response in this turn, so the turn ended with an error and the request that started it was removed from this conversation. Any tool calls that follow ran before the refusal.`);
async function reportCompactionFailure(e, t) {
	let { sessionId: n } = e.session();
	return log$25.error(t.message, {
		sessionId: n,
		turnId: e.position().turnId
	}), await e.apply(fail(e.view(), {
		code: `COMPACTION_FAILED`,
		message: t.message
	})), e.setSession({
		...e.session(),
		outputSchema: void 0
	}), {
		outcome: {
			kind: `settled`,
			turn: {
				isError: !0,
				output: t.message
			}
		},
		session: e.session()
	};
}
function withUniqueCallIds(e, t) {
	let n = resolveDefaultLanguageModel(e);
	return n === void 0 ? e : wrapLanguageModel({
		model: n,
		middleware: function(e) {
			return {
				specificationVersion: `v4`,
				wrapStream: async ({ doStream: t }) => {
					let { stream: n, ...r } = await t();
					return {
						...r,
						stream: n.pipeThrough(function(e) {
							let t = /* @__PURE__ */ new Map();
							let n = /* @__PURE__ */ new Set();
							let introduce = (n) => {
								let r = n;
								for (let t = 2; e.has(r); t++) r = `${n}_${t}`;
								return e.add(r), r === n ? t.delete(n) : t.set(n, r), r;
							};
							let current = (e) => t.get(e) ?? e;
							return new TransformStream({ transform(e, t) {
								switch (e.type) {
									case `tool-input-start`:
										n.add(e.id), t.enqueue({
											...e,
											id: introduce(e.id)
										});
										return;
									case `tool-input-delta`:
									case `tool-input-end`:
										t.enqueue({
											...e,
											id: current(e.id)
										});
										return;
									case `tool-call`: {
										let r = n.delete(e.toolCallId) ? current(e.toolCallId) : introduce(e.toolCallId);
										t.enqueue({
											...e,
											toolCallId: r
										});
										return;
									}
									case `tool-result`:
									case `tool-approval-request`:
										t.enqueue({
											...e,
											toolCallId: current(e.toolCallId)
										});
										return;
									default: t.enqueue(e);
								}
							} });
						}(e))
					};
				}
			};
		}(new Set(t))
	});
}
const environment = readEnv(`NODE_ENV`) ?? `unknown`;
const log$24 = createLogger(`harness.tool-loop`);
async function runModelStep(a, c, g) {
	let { generation: v } = g;
	let i = await previewPrompt(stepSourceOf(a, c), g.turn);
	let e = c.session().history;
	let o = c.position().stepIndex === 0 && !e.some((e) => turnAnchorOf(e) === g.turn.turnId && messageOriginOf(e) === `injected`) && (g.turn.messages.length > 0 || e.some((e) => turnAnchorOf(e) === g.turn.turnId) && (c.view().turn.next?.steps ?? 0) > 0);
	let s = new AbortController();
	let t = a.config.abortSignal;
	let l = t === void 0 ? s.signal : AbortSignal.any([t, s.signal]);
	let u;
	let d = !1;
	let f = [];
	let p;
	let m;
	try {
		let e = await prepareModelCall(a, c, i, o ? (e) => void (f = e) : void 0, {
			call: {
				currentInput: new Set(g.turn.messages),
				historyState: a.ctx.get(HistoryStateKey) ?? {},
				record: i.messages
			},
			...hasNativeAsyncContext && { onModelChosen: (e) => {
				u = prefetchModel(a, e, l);
			} }
		});
		if (`failed` in e) return e.failed;
		p = e.draft;
		let t = commitTurnInput(i, f);
		c.setSession(t.session), m = t.prompt;
		let n = await enforceBudget(a, c, m.messages);
		if (n !== void 0) return n;
		d = !0;
	} finally {
		d || s.abort();
	}
	let h = u === void 0 ? await resolveModel(a, c) : await settlePrefetchedModel(a, c, u);
	if (`failed` in h) return h.failed;
	let { model: n, reference: _, renew: r } = h;
	let y = await requestRun(a, c, m);
	if (y !== void 0) return y;
	let b = a.hostPorts.provider.nativeCompaction;
	let x = resolveBaseModelProfile(n, _.promptCache, b?.nativeFor(modelIdentity(n)));
	let S = /* @__PURE__ */ new Set();
	let warnUnreadableFor = (e) => {
		if (!b) return;
		let t = modelIdentity(e.model);
		let n = `${t.provider}:${t.modelId}`;
		if (S.has(n)) return;
		S.add(n);
		let r = b.warnUnreadable(e.profile, O.history, t);
		r && log$24.warn(r, { sessionId: c.session().sessionId });
	};
	let C = a.config.harness;
	let ee = resolveHitlHandlers(a.config)?.humanInputContext(c).approvalMemory;
	let w = modelUsageRecorder({
		position: () => c.position(),
		setAttributes: a.config.setAttributes,
		view: () => c.view()
	}, n);
	let T;
	let E = projectPrompt(m);
	let D = g.turn.messages;
	let O = {
		history: m.messages,
		historyState: a.ctx.get(HistoryStateKey) ?? {},
		nonSystemMessages: E
	};
	let k = 0;
	let A;
	let j = [];
	let M = {};
	let N;
	let P;
	let F;
	let I;
	let L;
	let te = 0;
	let R;
	let z = !1;
	let B;
	let V = definedFields({
		model: n,
		profile: x,
		reference: _,
		renew: r,
		scoped: h.scoped
	});
	let H = snapshotOf(V);
	let U = r;
	let W = n;
	let G = 0;
	let K = V;
	let q;
	let baseTurnTarget = () => ({
		active: V,
		catalog: T,
		instructions: j,
		snapshot: H,
		tools: M
	});
	let takeUnkeptUsage = () => {
		let e = F;
		return F = void 0, e;
	};
	let discard = async (e) => {
		a.ctx.set(HistoryStateKey, O.historyState);
		let { runId: t } = c.position();
		return t !== void 0 && await c.apply(discardAttempt(c.view(), {
			ending: e,
			runId: t,
			usage: takeUnkeptUsage()
		})), O.history;
	};
	let steered = async () => (throwIfTurnAborted(a.config.abortSignal), v.end(), {
		outcome: {
			checkpoint: !0,
			kind: `continue`
		},
		session: changeHistory(c.session(), { extend: await discard(`steered`) })
	});
	let prepareRetry = async (e) => {
		let { runId: t } = c.position();
		let n = R;
		R = void 0;
		let r = takeUnkeptUsage();
		if (t !== void 0) {
			if (z) {
				if (await c.apply(discardAttempt(c.view(), {
					ending: `retried`,
					runId: t,
					usage: r
				})), z = !1, v.discardAttempt(), await requestRun(a, c, m) !== void 0) throw Error(`eve couldn't request the replacement model run.`);
			} else n !== void 0 && await c.apply(retryRun({
				attempt: n,
				error: modelCallErrorInfo(e, a.hostPorts.provider.modelErrors),
				runId: t,
				usage: r
			}));
		}
	};
	let J = hasStage(C, `request`);
	let prepareMessages = async (e) => {
		Y = void 0, P = void 0;
		let t = {
			currentInput: new Set(D),
			historyState: a.ctx.get(HistoryStateKey) ?? {},
			record: m.messages
		};
		A = e ?? (await resolveStep(stepSourceOf(a, c), { call: t })).draft;
		let n = await A.tools();
		let r = c.session().rootSessionId !== void 0;
		M = toPublicTools(n, r), T = stepCatalogFromTable(n, r), G = T.advertised.size, q = T, j = partsOf(await A.system());
		let i = await stepMessages(A, {
			call: t,
			project: (e) => projectPrompt({
				...m,
				messages: [...e]
			}).filter((e) => keepValidSkillReloadNotice(T, e))
		});
		O = {
			history: i.record,
			historyState: i.historyState,
			nonSystemMessages: i.view
		};
	};
	let prepareUncached = async (e, t) => {
		let { active: n, catalog: r, tools: i } = t;
		a.setFrameworkTools(frameworkToolNames(r));
		let o = await prepareModelTools({
			applyCacheBreakpoint: !J,
			catalog: r,
			profile: n.profile,
			selectedTools: e.tools === i ? void 0 : e.tools,
			webSearchProvider: a.hostPorts.provider.webSearchProvider
		});
		let s = prepareNativeRequest(b, n.profile, e.messages === N ? O.nonSystemMessages : toAiSdkMessages(e.messages), e.providerOptions ?? n.reference.providerOptions);
		let c = modelInstructions({
			...e.promptCache?.mode === `off` && { disableCache: !0 },
			instructions: e.instructions,
			profile: n.profile
		});
		let l = await estimateRequestEnvelope({
			history: prepareNativeRequest(b, n.profile, E, void 0).messages,
			instructions: c,
			messages: s.messages,
			tools: o
		});
		return {
			...s,
			envelopeTokens: l,
			instructions: c,
			tools: o
		};
	};
	let Y;
	let prepare = async (e, t) => {
		let n = [
			t.active,
			t.catalog,
			t.tools,
			e.tools,
			e.messages,
			e.providerOptions,
			e.instructions,
			e.promptCache?.mode,
			O.nonSystemMessages,
			N,
			E
		];
		if (Y !== void 0 && n.every((e, t) => e === Y.key[t])) return a.setFrameworkTools(frameworkToolNames(t.catalog)), Y.result;
		let r = await prepareUncached(e, t);
		return Y = {
			key: n,
			result: r
		}, r;
	};
	let X;
	let envelopeOf = (e) => Math.max(0, e - (estimateTokens(O.history) - estimateTokens(m.messages)));
	let reasoningFor = (e) => a.ctx.get(AgentSessionRuntimeOverridesKey)?.reasoning ?? e.reasoning ?? agentSettings(a).reasoning;
	let throwStoredFailure = (e) => {
		if (I) throw new CompactionStageError(I.error);
		if (L) throw e instanceof EagerRetryBlockedError ? e : new EagerRetryBlockedError(L.error);
	};
	let syncRewrittenMessages = (e, t) => {
		let n = N ?? [];
		O = {
			...O,
			history: e,
			nonSystemMessages: t
		}, N = fromAiSdkMessages(t), A = void 0, Y = void 0, P = void 0, X?.({
			next: {
				instructions: j,
				messages: N
			},
			prev: {
				instructions: j,
				messages: n
			}
		});
	};
	let estimateEntryTokens = (e = k) => {
		let t = c.session().compaction;
		return getInputTokenCount(O.history, t, e, t.requestEnvelopeTokens);
	};
	let Z;
	try {
		await prepareMessages(p), N = fromAiSdkMessages(O.nonSystemMessages);
		let e = modelAttempts(runAttempt, {
			abortSignal: a.config.abortSignal,
			beforeAttempt: () => throwStoredFailure(),
			beforeRetry: prepareRetry,
			checkFailure: (e) => {
				throwStoredFailure(e), throwIfTurnAborted(a.config.abortSignal), v.check();
			},
			modelErrors: a.hostPorts.provider.modelErrors,
			renew: () => U
		});
		let currentBaseRequest = () => definedFields({
			instructions: j,
			messages: N ?? [],
			providerOptions: _.providerOptions,
			reasoning: reasoningFor(_),
			tools: M
		});
		let t = hasStage(C, `compact`);
		let getEstimatedInputTokens = async () => (P === void 0 && (P = estimateEntryTokens(envelopeOf((await prepare(currentBaseRequest(), baseTurnTarget())).envelopeTokens))), P);
		let n = c.position();
		Z = await runCallStage(C, {
			abortSignal: v.signal,
			compact: async () => !1,
			getEstimatedInputTokens,
			getTasks: once(() => tasksSnapshotOf(a.ctx, {
				finalReplyOnly: a.finalReplyOnly,
				session: c.session(),
				view: c.view().projection.view
			})),
			get hasEmittedOutput() {
				return z || L !== void 0;
			},
			model: H,
			purpose: `turn`,
			request: currentBaseRequest(),
			rewriteHistory: (e) => {
				let t = m.messages;
				let n = rewriteTurnHistory(t, e);
				let r = new Map(n.map((e, n) => [t[n], e]));
				D = D.map((e) => r.get(e) ?? e), c.setSession(compactPrompt(changeHistory(c.session(), { rewrite: n }), m, n)), E = projectPrompt(m), syncRewrittenMessages(m.messages, E);
			},
			sessionId: c.session().sessionId,
			step: n.stepIndex,
			turnId: n.turnId
		}, e.run, {
			bindCompact: (n) => {
				X = n;
				let failCompaction = (e) => {
					throw I = { error: e }, new CompactionStageError(e);
				};
				return async (r, i, o) => {
					if (!m.messages.length || z || L) return !1;
					if (!t) return r?.overflow === !0 && failCompaction(new CompactionOverLimitError("The model rejected the request as longer than its context window, and the compaction strategy kept the history as it was.")), !1;
					await e.flushRetry(), A || await prepareMessages();
					let s = o ?? baseTurnTarget();
					let l = await prepare(i ?? {
						instructions: j,
						messages: N ?? [],
						tools: M
					}, s);
					k = envelopeOf(l.envelopeTokens);
					let u;
					let d = i !== void 0 && i.messages !== N ? toAiSdkMessages(i.messages) : O.nonSystemMessages;
					try {
						u = await historyBeforeCall(a, c, {
							messages: m.messages,
							model: s.active.model,
							...r?.overflow === !0 && { overflow: !0 },
							projectedPromptMessages: d,
							promptMessages: withClientContext(m),
							reference: s.active.reference,
							renew: s.active.renew,
							request: l,
							requestEnvelopeTokens: l.envelopeTokens,
							snapshot: {
								instructions: j,
								tools: M
							},
							...s.active === V && h.sourceModel !== void 0 && { turnSourceModel: h.sourceModel }
						});
					} catch (e) {
						failCompaction(e);
					}
					if (!u) return !1;
					let f = {
						instructions: j,
						messages: N ?? [],
						tools: M
					};
					c.setSession(compactPrompt(c.session(), m, u));
					let p = compactedTurnInput(m.messages);
					D = p ? [...g.turn.messages, p] : g.turn.messages, E = projectPrompt(m), throwIfTurnAborted(a.config.abortSignal);
					let _;
					try {
						({draft: _} = await resolveStep(stepSourceOf(a, c), {
							call: {
								currentInput: new Set(D),
								historyState: a.ctx.get(HistoryStateKey) ?? {},
								record: m.messages
							},
							evaluate: {
								abortSignal: a.config.abortSignal,
								conversation: validateHarnessModelMessages(withClientContext(m))
							},
							evaluateTurnContext: !1,
							keepModel: !0
						}));
					} catch (e) {
						failCompaction(e);
					}
					return await prepareMessages(_), N = fromAiSdkMessages(O.nonSystemMessages), P = estimateEntryTokens(), n({
						next: {
							instructions: j,
							messages: N,
							tools: M
						},
						prev: f
					}), !0;
				};
			},
			resolveModelSwitch: ({ current: e, explicit: t, explicitProviderOptions: n, model: r }) => resolveModelSwitchTarget(a, c, baseTurnTarget(), r, e, t, n)
		});
	} catch (e) {
		let t = e instanceof CompactionStageError || e instanceof EagerRetryBlockedError ? e.error : e;
		if (throwIfSessionStreamDead(t), !I && a.config.abortSignal?.aborted === !0) {
			let e = takeUnkeptUsage();
			let { runId: t } = c.position();
			e && t !== void 0 && await c.apply(recordRunUsage(t, e));
		}
		if (throwIfTurnAborted(a.config.abortSignal), t instanceof DefinitionFailedError) return await failTurn(a, c, t, `REACTION_FAILED`);
		let n = credentialErrorIn(t);
		if (n !== void 0) {
			if (v.interrupted) return await steered();
			let e = a.hostPorts.auth?.modelCredentials;
			if (!e) throw t;
			return await handleModelCredentialError(a, c, e, n, async () => {
				v.end(), c.setSession(changeHistory(c.session(), { extend: await discard(`retried`) }));
			});
		}
		if (I) {
			let { error: e } = I;
			return e instanceof CompactionOverLimitError || e instanceof CompactionOverflowError ? reportCompactionFailure(c, e) : await reportModelCallFailure(a, c, e);
		}
		return v.interrupted ? await steered() : await reportModelCallFailure(a, c, t, { usage: takeUnkeptUsage() });
	} finally {
		let e = await B;
		Z === void 0 && !e && await w({
			ifChanged: !0,
			model: W,
			tools: G
		}).catch((e) => {
			logError(log$24, `failed to record usage after interrupted or failed model call`, e, { sessionId: c.session().sessionId });
		});
	}
	let Q;
	try {
		await w({
			model: K.model,
			tools: q.advertised.size
		}), v.check(), Q = await g.onResponse({
			catalog: q,
			durableModelPromptMessageCount: m.clientContext?.messages.length ? void 0 : O.history.length,
			endsTurnTools: endsTurnTools(q, a.endsTurn),
			modelId: K.reference.id,
			profile: K.profile,
			promptMessages: O.history,
			requestEnvelopeTokens: k,
			result: Z
		});
	} catch (e) {
		if (throwIfSessionStreamDead(e), throwIfTurnAborted(a.config.abortSignal), v.interrupted) return await steered();
		throw e;
	}
	return a.ctx.set(HistoryStateKey, O.historyState), Q;
	async function runAttempt(e, t) {
		A || await prepareMessages();
		let n = t.resolvedTarget ?? baseTurnTarget();
		let { active: r } = n;
		U = r.renew, warnUnreadableFor(r);
		let i = await prepare(e, n);
		let o = te++;
		let { runId: s } = c.position();
		s !== void 0 && await c.apply(startRun({
			attempt: o,
			modelId: r.reference.id,
			runId: s
		})), R = o, k = envelopeOf(i.envelopeTokens), v.begin();
		let [l, u, d, f, p, h, g, _, y, b, x, S, T, j, M, P, I] = await shapeAttemptRequest(a, c, C, J, o, n, e, i, O, N, E, D);
		W = r.model, G = l.advertised.size, b !== void 0 && (k = envelopeOf(b));
		let V = c.position();
		let H = c.session();
		let Y = a.instrumentation?.resolveRuntimeContext({
			attempt: o,
			emissionState: V,
			environment,
			modelInput: {
				instructions: g,
				messages: u
			},
			session: H
		}) ?? {};
		let X = a.instrumentation?.prepareAttempt({
			attempt: o,
			isFrameworkTool: a.isFrameworkTool,
			runId: V.runId,
			runtimeContext: Y,
			stepIndex: V.stepIndex,
			turnId: activeTurnId(V)
		});
		let [Z, Q] = resolveAttemptAttribution(r, a.config.runtimeIdentity, void 0, a.hostPorts.provider.gateway);
		let ne = a.ctx.get(AuthKey) ?? null;
		let $;
		let re = await executeAttemptStream(a, c, v, ee, l, u, _, X?.telemetry, () => $, () => streamModelAttempt(definedFields({
			reasoning: p,
			timeout: P,
			toolChoice: M
		}), definedFields({
			abortSignal: v.signal,
			headers: mergeRequestHeaders(Q, T),
			instructions: g,
			maxOutputTokens: typeof h == `number` ? h : void 0,
			messages: u,
			model: withUniqueCallIds(withGatewayTraceContext(r.model, r.profile, a.instrumentation?.gatewayTraceContextHeaders, a.hostPorts.provider.gateway), [...Object.keys(c.view().projection.view.calls), ...historyCallNames(u).keys()]),
			onError(e) {
				v.interrupted || summarizeKnownError(e.error)?.tags.includes(`config`) !== !0 && logError(log$24, `tool-loop stream error`, e.error);
			},
			onLanguageModelCallEnd: (e) => {
				X?.onLanguageModelCallEnd(e), v.interrupted || (F = runUsageOf({
					...extractProviderCosts(e.providerMetadata),
					usage: e.usage
				}));
			},
			onLanguageModelCallStart: (e) => {
				$ = e.callId, X?.onLanguageModelCallStart(e);
			},
			prepareStep: async ({ messages: e }) => prepareStepRequest(definedFields({
				agentTag: Z,
				auth: ne,
				ctx: a.ctx,
				messages: e,
				profile: x,
				promptCache: S ? `none` : void 0,
				providerOptions: f,
				reasoning: p,
				session: H,
				suppressGatewayTranscripts: a.instrumentation?.suppressGatewayTranscripts
			})),
			reasoning: reasoningFor(r.reference),
			repairToolCall: l.deferred.size ? repairDeferredToolCall(l) : void 0,
			runtimeContext: Y,
			telemetry: X?.telemetry,
			tools: d
		})), () => {
			z = !0;
		}, (e) => {
			B = w({
				model: r.model,
				pendingUsage: e,
				tools: l.advertised.size
			}).then(() => !0, () => !1);
		}, () => {
			F = void 0;
		}, (e) => {
			L = { error: e };
		}, (e) => {
			let t = [...O.history, e];
			m.messages = t, E = projectPrompt(m), c.setSession(changeHistory(c.session(), { extend: t })), syncRewrittenMessages(t, [...O.nonSystemMessages, e]);
		}, n.snapshot, j, I);
		return K = r, y !== void 0 && (O = y), q = l, re;
	}
}
async function requestRun(e, t, n) {
	try {
		await t.apply(requestRun$1({ turnId: activeTurnId(t.position()) }, nextRunId(t.view().projection)), validateHarnessModelMessages(withClientContext(n)));
	} catch (n) {
		return await failBoundaryEvent(e, t, n);
	}
}
function isReplyInput(e, t) {
	let n = e.view().projection.view.deliveries;
	return t?.deliveries?.some(({ deliveryId: e }) => n[e]?.reply === !0) === !0;
}
async function replyDirectly(e, t, n) {
	let r = n.message;
	if (typeof r != `string`) throw Error(`A direct reply carries its text as a string message.`);
	let i = await openTurn(e, t, {
		deliveries: n.deliveries,
		input: [],
		...n.metadata !== void 0 && { metadata: n.metadata }
	});
	if (i !== void 0) return i;
	let a = await failTurnForEffect(e, t);
	if (a !== void 0) return a;
	throwIfTurnAborted(e.config.abortSignal);
	let o = postReply(t.view(), r);
	return await t.apply(o, [...t.session().history, ...committedMessages(o)]), settleTurn(e, t, { stepOutput: r });
}
function resolveRuntimeActionResultsForCallIds(e) {
	let t = new Set(e.pendingCallIds);
	let n = /* @__PURE__ */ new Map();
	for (let r of e.results) t.has(r.callId) && n.set(r.callId, r);
	let r = [];
	for (let t of e.pendingCallIds) {
		let e = n.get(t);
		if (e === void 0) return;
		r.push(e);
	}
	return r;
}
function consumeTaskWake(e, t) {
	let n = t.session();
	let r = nextTaskHold.read(n.state);
	if (r === void 0 || (t.setSession({
		...n,
		state: nextTaskHold.write(n.state, void 0)
	}), r.turnId !== t.position().turnId)) return !1;
	if (r.woke === !0) return !0;
	let i = holdingDetachedTaskIds(t.view().turn.detached);
	return r.taskIds.some((e) => !i.includes(e));
}
async function settleRuntimeWork(e, t, n) {
	let { config: r, ctx: i } = e;
	let a = runtimeWait(t.session().state);
	if (a === void 0) {
		if (await recordLateSpend(t, n?.delegatedUsage, /* @__PURE__ */ new Set()), n?.delegatedUsage === void 0) return {
			endsTurn: !1,
			input: n,
			waited: !1
		};
		let { delegatedUsage: e, ...r } = n;
		return {
			endsTurn: !1,
			input: r,
			waited: !1
		};
	}
	let o = resolveRuntimeActionResultsForCallIds({
		pendingCallIds: a.callIds,
		results: n?.runtimeActionResults ?? []
	});
	if (o === void 0) return;
	await t.apply(finishRun(t.view(), { requestIds: [] }));
	let s = await stepCatalog(stepSourceOf(e, t));
	let c = t.view();
	let l = /* @__PURE__ */ new Set([...c.turn.batches.flatMap((e) => e.owner === void 0 ? [] : Object.keys(e.work)), ...o.flatMap((e) => c.projection.view.calls[e.callId]?.taskId === void 0 ? [] : [e.callId])]);
	let u = await runtimeResultCalls(o, s, i, l, toolOutputScope(e, t));
	let d = n?.delegatedUsage ?? {};
	let f = new Set(u.map(({ part: e }) => e.toolCallId));
	await recordLateSpend(t, d, f);
	let p = t.view().turn.batches;
	await t.apply(settle(t.view(), { results: u.map((e) => ({
		...e,
		usage: d[e.part.toolCallId]
	})) }, r.continuations));
	let m = p.length > 0 && p.every((e) => Object.entries(e.work).every(([e, t]) => t.phase.kind === `settled` || f.has(e))) && await callsEndTurn(u.map(({ part: e, result: t }) => ({
		failed: t.isError === !0,
		output: t.output,
		toolCallId: e.toolCallId,
		toolName: e.toolName
	})), endsTurnTools(s, e.endsTurn));
	if (n === void 0) return {
		endsTurn: m,
		input: n,
		waited: !0
	};
	let { delegatedUsage: h, runtimeActionResults: g, ..._ } = n;
	return {
		endsTurn: m,
		input: _,
		waited: !0
	};
}
async function recordLateSpend(e, t, n) {
	let r = Object.entries(t ?? {}).filter(([e]) => !n.has(e));
	r.length > 0 && await e.publish(recordLateSpend$1(r.map(([, e]) => e)));
}
async function prepareTurnInput(e, t, n) {
	let { consumedMessage: r, ctx: i } = n;
	t?.uploadPolicy !== void 0 && i.setVirtualContext(UploadPolicyKey, mergeUploadPolicies(i.get(UploadPolicyKey), t.uploadPolicy));
	let a = activeTurnId(e.position());
	let o = e.session();
	let s = getTurnClientContextState(o.state, a);
	let c = readClientContext(t);
	let note = (e) => createFrameworkUserMessage(`context.instruction`, e);
	let l = n.attachments ?? NOOP_ATTACHMENTS;
	let u = (c ?? s?.messages)?.map(note) ?? [];
	let d = frameworkMessageKindForStepInput(t);
	let f = normalizeMessage(t?.message);
	let [p, m] = await Promise.all([l.stageHistoryAttachments(createImportedHistoryMessages(t?.history ?? [], o.history), i), f !== void 0 && !r ? l.stageAttachmentsToSandbox(userContentOf(f), i) : void 0]);
	let h = [...p, ...(t?.context ?? []).map((e) => anchorToTurn(note(e), a))];
	let g = m !== void 0 && d === void 0;
	return m !== void 0 && (function(e, t) {
		let n = t?.deliveries ?? [];
		let r = e.view().projection.view.deliveries;
		return n.length > 0 && n.every(({ deliveryId: e }) => {
			let t = r[e]?.source;
			return t !== void 0 && `hook` in t && t.hook !== void 0;
		});
	}(e, t) && h.push(anchorToTurn(note(CONTINUATION_NOTE), a)), h.push(anchorToTurn(d === void 0 ? createUserMessage(`user`, m) : createFrameworkUserMessage(d, m), a))), {
		clientContext: c,
		ephemeral: u,
		hasUserMessage: g,
		message: m,
		messages: h,
		storedClientContext: s,
		turnId: a
	};
}
const CONTINUATION_NOTE = `The next message was sent automatically after the last turn, not by a person.`;
var GenerationSteeredError = class extends Error {
	constructor() {
		super(`Model generation superseded by steering.`), this.name = `GenerationSteeredError`;
	}
};
var GenerationSteering = class {
	controller = new AbortController();
	active = !1;
	callInputStarted = !1;
	effectsStarted = !1;
	steeringSignal;
	signal;
	outputStarted = !1;
	constructor(e) {
		this.steeringSignal = e.steeringSignal, this.signal = e.steeringSignal === void 0 && e.abortSignal !== void 0 ? e.abortSignal : e.abortSignal === void 0 ? this.controller.signal : AbortSignal.any([e.abortSignal, this.controller.signal]), this.steeringSignal?.addEventListener(`abort`, this.onSteering);
	}
	get interrupted() {
		return this.controller.signal.aborted;
	}
	begin() {
		this.active = !0, this.callInputStarted = !1, this.onSteering(), this.check();
	}
	discardAttempt() {
		this.callInputStarted = !1, this.onSteering(), this.check();
	}
	end() {
		this.active = !1;
	}
	protectToolExecution() {
		this.check(), this.effectsStarted = !0;
	}
	beforeEvent(e) {
		this.active && (this.check(), (e.type === `interaction.opened` || e.type === `model.settled` && e.data.outcome === `failed` || e.type === `turn.settled`) && (this.effectsStarted = !0), e.type === `call.input` && (this.callInputStarted = !0), e.type === `content.delta` && e.data.kind === `text` && e.data.delta.length > 0 || e.type === `content.completed` && (e.data.kind === `result` || e.data.kind === `text` && typeof e.data.value == `string` && e.data.value.length > 0)) && (this.outputStarted = !0);
	}
	check() {
		if (this.interrupted) throw this.controller.signal.reason;
	}
	dispose() {
		this.steeringSignal?.removeEventListener(`abort`, this.onSteering);
	}
	onSteering = () => {
		this.active && !this.effectsStarted && !this.outputStarted && !this.callInputStarted && this.steeringSignal?.aborted && this.controller.abort(new GenerationSteeredError());
	};
};
function queueTurnInputFirst(e, t) {
	return t.approvedCount > 0 || t.settledApprovals || e.awaitsProviderToolResult && e.activeTurnId !== void 0;
}
function parksBeforeTurn(e, t) {
	return t === 0 && !hasRunnableContinuation(e.continuations) && e.blocked;
}
function decideNext(e, t) {
	let n = t.hasTurnMessages || e.queuedMessagePresent;
	let r = nextContinuationForStep(e.continuations, {
		steerActions: e.steerActions,
		steered: n
	});
	if (r !== void 0) {
		let { callId: e, kind: n } = r.continuation;
		return r.action === `cancel` ? {
			callId: e,
			continuationKind: n,
			kind: `cancel_continuation`
		} : r.action === `detach` ? {
			callId: e,
			continuationKind: n,
			kind: `detach_continuation`
		} : {
			callId: e,
			continuationKind: n,
			kind: `resume_continuation`,
			requeueTurnInput: t.hasTurnMessages
		};
	}
	return e.blocked ? {
		kind: `park`,
		wakeAt: earliestWakeAt(e.continuations)
	} : e.hasQueuedTurnInput && !e.awaitsProviderToolResult ? { kind: `yield_queued` } : (t.runtimeEndsTurn || e.endingStepCommitted) && !t.hasTurnMessages && !e.hasQueuedTurnInput ? e.workingTaskIds.length > 0 ? {
		kind: `hold`,
		taskIds: e.workingTaskIds
	} : { kind: `settle_turn` } : {
		kind: `call_model`,
		takeQueuedClientContext: e.hasQueuedClientContext && !(e.awaitsProviderToolResult && e.hasQueuedTurnInput)
	};
}
const EMPTY_HOST_PORTS = {};
var MissingContinuationDriverError = class extends Error {
	constructor(e, t) {
		super(`No continuation driver is registered for kind "${e}" (tool call "${t}").`), this.name = `MissingContinuationDriverError`;
	}
};
async function clearSession(e, t) {
	let n = [...t.view().turn.detached ?? []];
	let r = [];
	for (let i of n) {
		let n = e.config.continuations?.find((e) => e.kind === i.kind);
		if (n?.terminate !== void 0) {
			if (!await n.terminate(e, t, i.callId)) {
				let e = t.view().turn.detached?.find((e) => e.callId === i.callId);
				r.push(e ?? i);
			}
		} else n === void 0 ? r.push(i) : await n.cancel(e, t, i.callId);
	}
	let i = controlDeliveryFor(t.view(), e.config.controlDelivery);
	return await t.apply(controlled(i, `clear`, (e) => clear(t.view(), {
		cause: e,
		...r.length > 0 && { preservedDetached: r }
	}))), {
		outcome: { kind: `idle` },
		session: t.session()
	};
}
function createKernel(e) {
	let t = resolveHitlHandlers({
		continuations: e.continuations,
		harness: e.harness,
		hitl: e.hitl
	});
	let n = t === e.hitl ? e : {
		...e,
		hitl: t
	};
	let r = n.environment ?? `unknown`;
	let i = n.eveVersion ?? `0.0.0`;
	n.instrumentation?.installAiSdkWarningLogger();
	let a = n.deferCallerSteeredClear === !0;
	let consumeDeferCallerSteeredClear = () => a ? (a = !1, !0) : !1;
	return async function(e, t) {
		return withCoreHost(n.hostPorts ?? EMPTY_HOST_PORTS, async () => {
			let executeStep = async (r) => {
				let i = r?.session ?? e;
				let a = n.ctx;
				let o = stepProjection(a, i.state);
				let s = new GenerationSteering({
					abortSignal: n.abortSignal,
					steeringSignal: n.steeringSignal
				});
				let c = /* @__PURE__ */ new Set();
				let isFrameworkTool = (e) => c.has(e);
				let l = r?.createHandleEvent({
					handleEvent: n.handleEvent,
					isFrameworkTool
				}) ?? n.handleEvent;
				let publish = async (e, t) => {
					for (let t of eventsOf(e)) s.beforeEvent(t);
					l === void 0 ? o.record(e) : await l(e, t);
				};
				let { runtime: u, store: d } = createStepRuntimeAndStore({
					config: n,
					consumeDeferCallerSteeredClear,
					ctx: a,
					emit: l,
					instrumentation: r,
					isFrameworkTool,
					live: o,
					publish,
					session: i,
					setFrameworkTools: (e) => {
						c = e;
					}
				});
				try {
					let e = await runOutsideWorkflowStep(() => withUsageSink(a, publish, () => driveKernel(u, d, t, s)));
					return {
						...e,
						session: saveProjection(e.session, o.read())
					};
				} finally {
					s.dispose();
				}
			};
			let a = t !== void 0 && (t.message !== void 0 || (t.answers?.length ?? 0) > 0);
			return n.instrumentation?.runStep({
				environment: r,
				eveVersion: i,
				hasInput: a,
				session: e
			}, executeStep) ?? executeStep();
		});
	};
}
async function driveKernel(e, t, n, r) {
	if (e.config.control !== void 0) return await e.config.control(e, t);
	if (isReplyInput(t, n)) return await replyDirectly(e, t, n);
	let i = endingStepKeys(t.view());
	let a;
	let resolveSteerActions = async (r, i) => {
		if (!r) return;
		let o = t.view();
		let s = activeTurnIdOf(o.projection);
		let c = e.config.now?.() ?? Date.now();
		let l = dueContinuations(inspectContinuations(e, t, s), c).filter((e) => e.detached !== !0);
		if (l.length === 0) return;
		let u = hasSteerWorkStage(e.config.harness);
		if (!u && !l.some((e) => e.onSteer === `background`)) return;
		let d = a ?? {};
		let f = {};
		let p = e.ctx.get(AuthKey) ?? null;
		let m = hasWakingTurnInput(i);
		let h = hasWakingTurnInput(o.turn.queued);
		let g = m && i?.auth !== void 0 ? i.auth : h && o.turn.queued?.auth !== void 0 ? o.turn.queued.auth : i?.auth === void 0 ? n?.auth : i.auth;
		let _ = [
			...i?.steeredBy ?? [],
			...o.turn.queued?.steeredBy ?? [],
			...e.ctx.get(SteeredByKey) ?? []
		].find((e) => principalOf(e) !== principalOf(p));
		let v = g !== void 0 && principalOf(g) !== principalOf(p) ? g : _ === void 0 ? g ?? p : _;
		let y = principalOf(v) !== principalOf(p);
		let b = workingTaskIdsOf(e, t).length;
		for (let t of l) {
			if (Object.hasOwn(d, t.callId)) {
				let e = d[t.callId];
				e.action === `background` ? b < 32 ? (f[t.callId] = `background`, b += 1) : (f[t.callId] = e.fallback, d[t.callId] = {
					action: e.fallback,
					fallback: e.fallback
				}) : f[t.callId] = e.action;
				continue;
			}
			let n = t.onSteer === `keep` ? `keep` : `cancel`;
			let r = o.turn.batches.find((e) => Object.hasOwn(e.work, t.callId))?.work[t.callId]?.call.toolName ?? t.task?.toolName ?? t.kind;
			let i = t.canBackground === !0 && e.config.continuations?.find((e) => e.kind === t.kind)?.detach !== void 0;
			let a = u ? await evaluateSteerWork(e.config.harness, {
				callId: t.callId,
				canBackground: i,
				...t.startedAtMs !== void 0 && { elapsedMs: Math.max(0, c - t.startedAtMs) },
				incomingAuth: v,
				isCrossPrincipal: y,
				kind: t.kind === `workflow-tool` ? `workflow` : `resumable`,
				toolName: r,
				workingTaskCount: b
			}, n) : t.onSteer;
			if (a === `keep` || a === `cancel`) f[t.callId] = a, d[t.callId] = {
				action: a,
				fallback: n
			};
			else {
				let e = typeof a == `object` ? a.fallback : n;
				i && b < 32 ? (f[t.callId] = `background`, d[t.callId] = {
					action: `background`,
					fallback: e
				}, b += 1) : (f[t.callId] = e, d[t.callId] = {
					action: e,
					fallback: e
				});
			}
		}
		return a = d, f;
	};
	let snapshot = (n = !1, r) => {
		let a = t.view();
		let o = t.session();
		let s = activeTurnIdOf(a.projection);
		return {
			activeTurnId: s,
			awaitsProviderToolResult: awaitsProviderToolResult(o.history),
			blocked: waitOf(e, t, {
				hasQueuedTurnInput: n,
				...r && { steerActions: r }
			}).kind === `waiting`,
			continuations: dueContinuations(inspectContinuations(e, t, s), e.config.now?.() ?? Date.now()),
			endingStepCommitted: committedEndingStep(a, i),
			hasQueuedClientContext: hasEphemeralClientContext(a.turn.queued),
			hasQueuedTurnInput: hasQueuedTurnInput(a),
			queuedMessagePresent: a.turn.queued?.message !== void 0,
			...r !== void 0 && { steerActions: r },
			workingTaskIds: workingTaskIdsOf(e, t)
		};
	};
	let idle = () => ({
		outcome: { kind: `idle` },
		session: t.session()
	});
	let o = n?.continuationWakes;
	let s = n;
	if (o !== void 0 && o.length > 0) {
		let t = e.ctx.get(ContinuationWakesKey);
		e.ctx.setVirtualContext(ContinuationWakesKey, t === void 0 ? [...o] : [...t, ...o]);
		let { continuationWakes: r, ...i } = n;
		s = Object.keys(i).length === 0 ? void 0 : i;
	}
	let c = await settleRuntimeWork(e, t, s);
	if (c === void 0) return idle();
	let l = resolveHitlHandlers(e.config);
	let u = l === void 0 ? await admitBareInput(e, t, c.input, { takeQueued: !c.waited }) : await l.admitHumanInput(e, t, c.input, { takeQueued: !c.waited });
	if (u.kind === `stop`) return u.result;
	let d = u.input;
	let f = u.message;
	let p = u.steer && t.view().turn.batches.some((e) => e.owner !== void 0) ? await resolveSteerActions(!0, d) : void 0;
	let m = p === void 0 ? void 0 : new Set(Object.entries(p).filter(([, e]) => e === `background` || e === `keep`).map(([e]) => e));
	let h = l === void 0 ? {
		approved: [],
		settledApprovals: !1
	} : await l.settleHumanInput(e, t, u, m !== void 0 && m.size > 0 ? { preserveBatchOwners: m } : void 0);
	queueTurnInputFirst(snapshot(), {
		approvedCount: h.approved.length,
		settledApprovals: h.settledApprovals
	}) && (await t.apply(queueInput(t.view(), turnInputOnly(d))), d = withoutTurnInput(d), f = void 0);
	let _ = hasWakingTurnInput(d) || hasQueuedTurnInput(t.view());
	let v = await resolveSteerActions(_, d);
	let y = snapshot(_, v);
	if (!h.settledApprovals && parksBeforeTurn(y, h.approved.length)) return await t.apply(queueInput(t.view(), compactInput(d))), parkSession(e, t, earliestWakeAt(y.continuations), v);
	let b = await prepareTurnInput(t, d, {
		attachments: e.hostPorts.host.attachments,
		consumedMessage: u.consumedMessage,
		ctx: e.ctx
	});
	let x = deliveriesOf(n, d);
	let driverFor = (t, n) => {
		let r = e.config.continuations?.find((e) => e.kind === t);
		if (r === void 0) throw new MissingContinuationDriverError(t, n);
		return r;
	};
	if (u.opensTurn) {
		let r = d?.metadata ?? n?.metadata;
		let i = await openTurn(e, t, {
			deliveries: x,
			input: [...b.ephemeral, ...b.messages],
			message: f,
			...r !== void 0 && { metadata: r }
		});
		if (i !== void 0) return i;
	} else if (x !== void 0 && await t.apply(join(t.view(), { deliveries: x })), activeTurnIdOf(t.view().projection) === void 0) {
		let n = snapshot().continuations.find((e) => e.detached === !0 && isRunnableContinuation(e));
		return n ? await driverFor(n.kind, n.callId).resume(e, t, n.callId) : idle();
	}
	let S = await failTurnForEffect(e, t) ?? (l === void 0 ? (t.view().turn.batches.length > 0 && await t.apply(settle(t.view(), { results: [] }, e.config.continuations)), void 0) : await l.applyHumanDecisions(e, t, h));
	if (S !== void 0) return S;
	let C = {
		hasTurnMessages: b.messages.length > 0,
		runtimeEndsTurn: c.endsTurn
	};
	let w = await resolveSteerActions(C.hasTurnMessages || t.view().turn.queued?.message !== void 0, d);
	let T = decideNext(snapshot(!1, w), C);
	for (; T.kind === `cancel_continuation` || T.kind === `detach_continuation`;) {
		let n = driverFor(T.continuationKind, T.callId);
		T.kind === `detach_continuation` ? n.detach === void 0 ? await n.cancel(e, t, T.callId) : await n.detach(e, t, T.callId) : await n.cancel(e, t, T.callId), w !== void 0 && (w[T.callId] = `keep`), T = decideNext(snapshot(!1, w), C);
	}
	let E = T.kind === `resume_continuation` || T.kind === `park` ? !1 : consumeTaskWake(e, t);
	let D = t.view().turn.next?.lastReason === `call`;
	let O = b.messages.length > 0 || u.opensTurn;
	let k = E ? `tasks` : D ? `call` : c.waited ? `tasks` : O ? `input` : void 0;
	let invokeModel = (n) => runModelStep(e, t, {
		generation: r,
		onResponse: (n) => handleStepResult(e, t, n),
		turn: n === void 0 ? A : {
			...A,
			messages: [...A.messages, n]
		}
	});
	let runNext = (n, i) => runNextStage(e, t, {
		abortSignal: r.signal,
		defaultAction: n,
		reason: i,
		runModel: invokeModel,
		settle: (n) => settleTurn(e, t, n),
		clientContext: A.clientContext,
		turnInput: A.messages
	});
	let A = b;
	let requeue = () => t.apply(queueInput(t.view(), turnInputOnly(d && {
		...d,
		message: b.message
	})));
	let requeueClientContext = async () => {
		b.clientContext !== void 0 && b.clientContext.length > 0 && await t.apply(queueInput(t.view(), attachClientContext({}, b.clientContext)));
	};
	switch (T.kind) {
		case `resume_continuation`: {
			if (h.settledApprovals && T.continuationKind === `workflow-tool`) return T.requeueTurnInput ? await requeue() : await requeueClientContext(), {
				outcome: { kind: `continue` },
				session: t.session()
			};
			let n = driverFor(T.continuationKind, T.callId);
			return T.requeueTurnInput ? await requeue() : await requeueClientContext(), await n.resume(e, t, T.callId);
		}
		case `call_model`: {
			let e = T.takeQueuedClientContext ? readClientContext(t.view().turn.queued) : void 0;
			return e !== void 0 && (await t.apply(clearQueuedClientContext(t.view())), A = {
				...b,
				clientContext: [...e, ...b.clientContext ?? []]
			}), k === void 0 ? await invokeModel() : await runNext(() => ({ model: !0 }), k);
		}
		case `park`: return C.hasTurnMessages ? await requeue() : await requeueClientContext(), parkSession(e, t, T.wakeAt, w);
		case `yield_queued`: return await requeue(), {
			outcome: { kind: `continue` },
			session: t.session()
		};
		case `hold`: return await runNext(() => ({ wait: `tasks` }), k ?? `model`);
		case `settle_turn`: return await runNext(() => ({ settle: {} }), k ?? `model`);
	}
}
async function admitBareInput(e, t, n, r) {
	let i = r.takeQueued ? t.view().turn.queued : void 0;
	i !== void 0 && await t.apply(clearQueuedInput(t.view()));
	let a = i === void 0 ? n : n === void 0 ? i : coalesceTurnInputs(i, n);
	let o = t.view();
	let s = a?.answers?.length ? `human interaction responses` : a?.authorizationCallbacks?.length || e.config.signInCompletions?.challenges.length || o.signIns.length ? `authorization sign-ins` : Object.keys(o.responders).length || Object.values(o.projection.view.interactions).some((e) => e.status === `open`) || o.turn.batches.some((e) => Object.values(e.work).some((e) => e.phase.kind === `awaiting_approval` || e.phase.kind === `awaiting_sign_in`)) ? `interactive approvals or prompts` : void 0;
	if (s !== void 0) throw new HitlHandlersRequiredError(s);
	return {
		consumedMessage: !1,
		input: a,
		kind: `run`,
		message: a?.message,
		opensTurn: a !== void 0 && (a.message !== void 0 || (a.context?.length ?? 0) > 0),
		steer: a?.message !== void 0
	};
}
function deliveriesOf(...e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.flatMap((e) => e?.deliveries ?? [])) t.has(n.deliveryId) || t.set(n.deliveryId, n);
	return t.size === 0 ? void 0 : [...t.values()];
}
function canContinueModelCallBatch(e) {
	if (e.lastCall || e.steeringSignal?.aborted === !0 || e.result.outcome.kind !== `continue` || e.result.outcome.checkpoint === !0) return !1;
	let { state: t } = e.result.session;
	let n = sessionView(e.projection, t);
	if ((n.turn.continuations ?? []).length > 0) return !1;
	let r = waitFactsOf(n, t);
	let i = r.hasOtherPersonWait || openSignIns(e.projection.view).length > 0;
	return sessionWait({
		...r,
		hasQueuedTurnInput: !1,
		hasOtherPersonWait: i
	}, 0, []).kind !== `waiting`;
}
async function runSlice(e) {
	let t = e.initialSession;
	let n = e.initialInput;
	let r = 0;
	for (;;) {
		let i = r + 1 >= e.maxSteps;
		let a = await e.runStep({
			firstCall: r === 0,
			lastCall: i,
			session: t,
			stepInput: n
		});
		if (r++, !canContinueModelCallBatch({
			lastCall: i,
			steeringSignal: e.steeringSignal,
			result: a,
			projection: storedProjection(a.session.state)
		})) return {
			...a,
			stepsRun: r
		};
		t = a.session, n = void 0;
	}
}
function announceWaiting(e, t) {
	return commitOf(function(e, t) {
		let n = activeTurn(t)?.turnId;
		if (n === void 0) return [];
		let r = waiting(t, n);
		if (r?.on !== `interaction`) return [];
		let i = waiting(e, n);
		let a = new Set(i?.on === `interaction` ? i.interactions.map((e) => e.interactionId) : []);
		let o = openWork(t, { turnId: n }).deliveries.map((e) => e.deliveryId);
		return !Object.values(t.deliveries).some((t) => t.status !== `settled` && e.deliveries[t.deliveryId]?.status !== t.status) && r.interactions.every((e) => a.has(e.interactionId)) ? [] : [{
			data: {
				awaiting: r.interactions.map(({ interactionId: e }) => ({ interactionId: e })),
				turnId: n
			},
			type: `turn.paused`
		}, ...o.map((e) => ({
			data: {
				deliveryId: e,
				outcome: `awaiting-input`,
				turnId: n
			},
			type: `delivery.settled`
		}))];
	}(e, t));
}
const im = `WORKFLOW_QUEUE_AUTH`;
function am(e) {
	return e.queueAuthMode === `loopback`;
}
function om() {
	return process.env[im]?.trim().toLowerCase() === `off`;
}
async function sm(e, t) {
	if (!function(e) {
		return am(e) ? !om() || P$1() : !1;
	}(e)) return;
	let n = t.headers.get("x-workflow-auth");
	if (!await l$1(n)) return {
		reason: n ? `wrong-key` : `no-key`,
		response: Response.json({
			error: `Unauthorized queue delivery`,
			code: "QUEUE_AUTH_REFUSED"
		}, {
			status: 401,
			headers: { ["x-workflow-auth-refused"]: `1` }
		})
	};
}
const cm = (e) => `eventData` in e && e.eventData && `ownerMessageId` in e.eventData && typeof e.eventData.ownerMessageId == `string` ? e.eventData.ownerMessageId : void 0;
function lm(e, t, n) {
	if (!e) return 0;
	let r = 0, i = /* @__PURE__ */ new Map();
	for (let n of e) {
		if (n.eventType !== `step_started` || n.correlationId !== t) continue;
		let e = cm(n);
		e === void 0 ? r++ : i.set(e, (i.get(e) ?? 0) + 1);
	}
	if (n === void 0) {
		let e = r;
		for (let t of i.values()) e += t;
		return e;
	}
	if (n.type === `ownedBy`) return i.get(n.messageId) ?? 0;
	let a = 0;
	for (let e of i.values()) e > a && (a = e);
	return r + a;
}
var um = class {
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Set();
	get ids() {
		return this.#t;
	}
	get size() {
		return this.#e.size;
	}
	get running() {
		let e = 0;
		for (let t of this.#e.values()) t.outcome || e++;
		return e;
	}
	track(e, t, n) {
		let r = {
			step: e,
			done: t.then((e) => {
				r.outcome = {
					status: `fulfilled`,
					value: e
				};
			}, (e) => {
				r.outcome = {
					status: `rejected`,
					reason: e
				};
			}),
			startSettled: Promise.race([n, t]).then(() => {}, () => {})
		};
		this.#e.set(e.correlationId, r), this.#t.add(e.correlationId);
	}
	async settle(e) {
		return this.#e.size === 0 ? {
			early: !1,
			settled: []
		} : (await Promise.race([...this.#e.values()].map((e) => e.done)), this.#n(e) && (await Promise.all([...this.#e.values()].map((e) => e.startSettled)), this.#n(e)) ? {
			early: !0,
			settled: this.#r((e) => !!e.outcome)
		} : {
			early: !1,
			settled: await this.settleAll()
		});
	}
	async settleAll() {
		return await Promise.all([...this.#e.values()].map((e) => e.done)), this.#r(() => !0);
	}
	#n(e) {
		let t = 0;
		for (let n of this.#e.values()) if (n.outcome) {
			if (!e(n.outcome)) return !1;
			t++;
		}
		return t > 0 && t < this.#e.size;
	}
	#r(e) {
		let t = [];
		for (let [n, r] of this.#e) e(r) && r.outcome && (t.push({
			step: r.step,
			outcome: r.outcome
		}), this.#e.delete(n), this.#t.delete(n));
		return t;
	}
};
function dm(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Map(), r;
	for (let r of e) switch (r.eventType) {
		case `hook_created`:
			t.add(r.correlationId);
			break;
		case `hook_disposed`:
			t.delete(r.correlationId);
			break;
		case `wait_created`:
			n.set(r.correlationId, eh(r.eventData?.resumeAt));
			break;
		case `wait_completed`: n.delete(r.correlationId);
	}
	for (let e of n.values()) (r === void 0 || e < r) && (r = e);
	return {
		openHook: t.size > 0,
		openWait: n.size > 0,
		earliestOpenWaitResumeAtMs: r
	};
}
function eh(e) {
	let t;
	if (e instanceof Date) t = e.getTime();
	else if (typeof e == `number`) t = e;
	else if (typeof e == `string`) t = new Date(e).getTime();
	else return -1 / 0;
	return Number.isFinite(t) ? t : -1 / 0;
}
function th(e, t) {
	return e.earliestOpenWaitResumeAtMs !== void 0 && e.earliestOpenWaitResumeAtMs <= t;
}
function nh(e) {
	return e.hasCreatedEvent === !0 && e.ownerMessageId !== void 0 && e.sawRetrying !== !0;
}
function rh(e, t) {
	if (e.lastStartedAt === void 0) return 0;
	let n = t$2(), r = e.lastStartedAt + n * 1e3 - t;
	return Math.min(n, Math.max(0, Math.ceil(r / 1e3)));
}
function ih(e) {
	return `${e.correlationId}:backstop:${e.lastStartedAt}`;
}
function ah(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
	for (let t of e) if (t.correlationId !== void 0) {
		if (t.eventType === `step_started`) {
			let e = `eventData` in t && t.eventData && `ownerMessageId` in t.eventData && typeof t.eventData.ownerMessageId == `string` ? t.eventData.ownerMessageId : void 0;
			r.set(t.correlationId, e);
		} else t.eventType === `step_retrying` && i.add(t.correlationId);
	}
	for (let e of t) if (e !== void 0 && !i.has(e) && r.get(e) === n) return !0;
	return !1;
}
async function oh({ suspension: e, world: t$3, run: n, span: r, requestId: i, eventLog: a, terminalDrain: o, runReadyBarrier: s, replayRecoveryReporter: u, stepDispatch: d, ownerMessageId: p, allowDeferredBatchWork: m, forceClaimVictimWakes: h, inFlightStepCorrelationIds: w }) {
	let v = n.runId, y = R(t$3, v, a?.events, { alreadyWoken: h }), x = async () => {
		if (s) try {
			await s;
		} catch {}
	}, S = u ?? t.inert(), _ = (e, n) => S.withEventCreate(n, (n) => t$3.events.create(v, e, n)), b = 0, c = 0, O = !1, g$1 = async (e, t) => {
		if (c++, !a) return _(e, t);
		let n = a, r = await _(e, {
			...t,
			...na(n.events)
		});
		if (typeof t?.sinceCursor == `string`) return n.cursor === t.sinceCursor && r.events !== void 0 && r.hasMore !== !0 && (Q(n.events, r.events), n.cursor = r.cursor ?? n.cursor, O = !0), r;
		let i = di(n.events, r);
		return b += i.added, i.truncated ? hm.debug(`Dropped a truncated skipped-slot report`, {
			workflowRunId: v,
			eventType: e.eventType,
			eventId: r.event?.eventId,
			offered: i.offered
		}) : i.added > 0 && hm.debug(`Suspension write skipped occupied slots`, {
			workflowRunId: v,
			eventType: e.eventType,
			eventId: r.event?.eventId,
			reported: i.added
		}), r;
	}, j$1 = e.items.filter((e) => e.type === `step` && !w?.has(e.correlationId)), M = e.items.filter((e) => e.type === `hook` && !(o && e.isSystem && !e.hasCreatedEvent && !e.abortRequested)), N = e.items.filter((e) => e.type === `wait`), P$2 = e.items.filter((e) => e.type === `attribute`), I = M.filter((e) => !e.hasCreatedEvent), L = /* @__PURE__ */ new Map();
	for (let e of M) (!e.hasCreatedEvent || e.disposed) && L.set(e.token, (L.get(e.token) ?? 0) + 1);
	let re = j$1.some((e) => !e.hasCreatedEvent) || N.some((e) => !e.hasCreatedEvent) || P$2.length > 0 || M.some((e) => e.disposed || e.abortRequested), R$1 = a ? (n.specVersion ?? 0) < 6 ? `unsupported_spec` : re ? `other_suspension_writes` : I.some((e) => e.force || L.get(e.token) !== 1) ? `dependent_hooks` : void 0 : `no_event_log`, z = R$1 ? [] : I, ie = z.length > 1 && a ? ea(a.events) : void 0, B$2 = new Set(ie === void 0 ? [] : z.map((e) => e.correlationId)), oe = /* @__PURE__ */ new Map(), se = async (e, t) => {
		c++;
		let n = await _(e, {
			...t,
			resolveData: `all`
		});
		return e.correlationId && oe.set(e.correlationId, n), n;
	}, V = await lu({
		suspension: e,
		world: t$3,
		run: n,
		runId: v,
		requestId: i,
		allHookItems: M,
		hooksNeedingCreation: I,
		eventLog: a,
		forceClaimVictimWakes: h,
		createGuarded: g$1,
		hookCreateEvent: (e) => B$2.has(e.correlationId) ? se : void 0,
		eventSpecVersion: 8,
		beforeWrites: x,
		terminalDrain: o
	}), { encryptionKey: H, compression: Z, dehydrateInput: ce, blockers: le$1, hookConflictCorrelationIds: W, awaitedHookCorrelationIds: ue, hookOp: G } = V, de = 0, tt = new Set(j$1.filter((e) => !e.hasCreatedEvent).map((e) => e.correlationId)), nt = /* @__PURE__ */ new Set(), rt = /* @__PURE__ */ new Set(), it = async (t, r) => {
		hm.warn(`Step arguments failed to serialize; failing the step so the workflow can observe the error`, {
			workflowRunId: v,
			correlationId: t.correlationId,
			stepName: t.stepName,
			error: r.message
		}), await x();
		let a = await ag$1(sy(), v, H, e.globalThis, !1, Z);
		try {
			await g$1({
				eventType: `step_created`,
				specVersion: 8,
				correlationId: t.correlationId,
				eventData: {
					stepName: t.stepName,
					workflowName: n.workflowName,
					input: a
				}
			}, { requestId: i });
		} catch (e) {
			if (j.is(e)) hm.info(`Step already exists, continuing`, {
				workflowRunId: v,
				correlationId: t.correlationId,
				message: e.message
			});
			else if (P.is(e)) return;
			else throw e;
		}
		try {
			await g$1({
				eventType: `step_failed`,
				specVersion: 8,
				correlationId: t.correlationId,
				eventData: {
					stepName: t.stepName,
					error: await lg(r, v, H, [], e.globalThis, Z)
				}
			}, { requestId: i });
		} catch (e) {
			if (j.is(e) || P.is(e)) hm.info(`Tried failing step, but step or run has already finished.`, {
				workflowRunId: v,
				correlationId: t.correlationId,
				message: e.message
			});
			else throw e;
		}
		rt.add(t.correlationId), K.delete(t.correlationId);
	}, at = I.some((e) => e.hasConflictAwaiter === !0), ot = j$1.filter((e) => tt.has(e.correlationId)), st = Math.max(0, B$1() - (w?.size ?? 0)), K = new Set(ot.slice(0, st).map((e) => e.correlationId)), ct = Math.min(ot.length, B$1()) - K.size, q = /* @__PURE__ */ new Map(), ut = [];
	G && ut.push(G);
	let dt = /* @__PURE__ */ new Set(), en = typeof t$3.events.createBatch == `function` && (n.specVersion ?? 0) >= 6 && P$2.length === 0, nn = [], rn = [], on = en && p !== void 0 && !at && (K.size >= 2 || K.size === 1 && I.length > 0), sn = /* @__PURE__ */ new Map(), ln, un = 0;
	for (let e of j$1) if (tt.has(e.correlationId)) {
		let t = on && K.has(e.correlationId), r = un;
		un += t ? 2 : 1;
		let a = (async () => {
			let a;
			try {
				a = await ce({
					args: e.args,
					closureVars: e.closureVars,
					thisVal: e.thisVal
				}, {
					source: `step_input`,
					correlationId: e.correlationId
				});
			} catch (t) {
				if (!le.is(t) || !d) throw t;
				await it(e, t);
				return;
			}
			if (K.has(e.correlationId)) {
				q.set(e.correlationId, {
					correlationId: e.correlationId,
					stepName: e.stepName,
					dehydratedInput: a
				}), t && (nn.push({
					order: r,
					kind: `inline-created`,
					correlationId: e.correlationId,
					event: {
						eventType: `step_created`,
						specVersion: 8,
						correlationId: e.correlationId,
						eventData: {
							stepName: e.stepName,
							workflowName: n.workflowName,
							input: a
						}
					}
				}), nn.push({
					order: r + 1,
					kind: `inline-started`,
					correlationId: e.correlationId,
					event: {
						eventType: `step_started`,
						specVersion: 8,
						correlationId: e.correlationId,
						eventData: {
							stepName: e.stepName,
							...p === void 0 ? {} : { ownerMessageId: p }
						}
					}
				}));
				return;
			}
			let o = {
				eventType: `step_created`,
				specVersion: 8,
				correlationId: e.correlationId,
				eventData: {
					stepName: e.stepName,
					workflowName: n.workflowName,
					input: a
				}
			};
			if (en) nn.push({
				order: r,
				kind: `step`,
				correlationId: e.correlationId,
				stepName: e.stepName,
				event: o
			});
			else try {
				await x(), await g$1(o, { requestId: i }), nt.add(e.correlationId);
			} catch (t) {
				if (j.is(t)) hm.info(`Step already exists, continuing`, {
					workflowRunId: v,
					correlationId: e.correlationId,
					message: t.message
				});
				else throw t;
			}
		})();
		ut.push(a), en && rn.push(a.catch(() => {}));
	}
	for (let e of N) if (!e.hasCreatedEvent) {
		let t = {
			eventType: `wait_created`,
			specVersion: 8,
			correlationId: e.correlationId,
			eventData: { resumeAt: e.resumeAt }
		};
		if (en) {
			nn.push({
				order: un++,
				kind: `wait`,
				correlationId: e.correlationId,
				event: t
			});
			continue;
		}
		ut.push((async () => {
			try {
				await x(), await g$1(t, { requestId: i });
			} catch (t) {
				if (j.is(t)) hm.info(`Wait already exists, continuing`, {
					workflowRunId: v,
					correlationId: e.correlationId,
					message: t.message
				});
				else throw t;
			}
		})());
	}
	let dn;
	en && ut.push((async () => {
		if (await Promise.all(rn), nn.length === 0) return;
		let e = [...nn].sort((e, t) => e.order - t.order);
		await x();
		let r = async (e) => {
			try {
				await g$1(e.event, { requestId: i }), e.kind === `step` && nt.add(e.correlationId);
			} catch (t) {
				if (j.is(t)) hm.info(e.kind === `step` ? `Step already exists, continuing` : `Wait already exists, continuing`, {
					workflowRunId: v,
					correlationId: e.correlationId,
					message: t.message
				});
				else throw t;
			}
		};
		if (e.length === 1) {
			await r(e[0]);
			return;
		}
		let o = a ? (ea(a.events) ?? 0) + 1 : void 0, s = (e) => {
			let t = [], n = [];
			for (let r = 0; r < e.length; r++) {
				let i = e[r], a = e[r + 1], o = i.kind === `inline-created` && a?.kind === `inline-started` && a.correlationId === i.correlationId, s = o ? 2 : 1;
				n.length > 0 && n.length + s > 16 && (t.push(n), n = []), n.push(i), o && (n.push(a), r++);
			}
			return n.length > 0 && t.push(n), t;
		}, D = (e) => e.kind === `inline-created` || e.kind === `inline-started`, l = s(e.filter((e) => D(e))), u = e.filter((e) => !D(e)), p = u.length === 1 ? [u] : s(u), h = u.length === 1 ? p[0] : void 0, w = [...l, ...p], y = d !== void 0;
		if (y) for (let t of e) t.kind === `step` && dt.add(t.correlationId);
		let ee = 0, S, T = async (e) => {
			let n = Date.now();
			c++;
			let { results: r } = await t$3.events.createBatch(v, e.map((e) => ({
				event: e.event,
				...e.kind === `inline-started` ? { computeInstanceId: t1() } : {}
			})), { requestId: i }), a = Date.now();
			for (let [t, i] of r.entries()) {
				let r = e[t];
				if (i.error === void 0) {
					if (r.kind === `step`) nt.add(r.correlationId);
					else if (r.kind === `inline-started`) {
						let e = q.get(r.correlationId);
						if (e === void 0) throw new g(`no dehydrated input for pre-claimed step ${r.correlationId}`, { status: 500 });
						let t = /* @__PURE__ */ new Date(), o = i.step?.startedAt ? {
							...i.step,
							startedAt: i.step.startedAt
						} : {
							runId: v,
							stepId: r.correlationId,
							stepName: e.stepName,
							status: `running`,
							attempt: 1,
							createdAt: t,
							updatedAt: t,
							startedAt: t
						};
						sn.set(r.correlationId, {
							owned: !0,
							step: {
								...o,
								input: e.dehydratedInput
							},
							batchPostSentAtMs: n,
							claimCompletedAtMs: a
						});
					}
				} else if (i.status === 409) {
					if (r.kind === `inline-created` || r.kind === `inline-started`) {
						sn.set(r.correlationId, { owned: !1 }), hm.info(`Inline step pre-claim lost, continuing`, {
							workflowRunId: v,
							correlationId: r.correlationId,
							message: i.message
						});
						continue;
					}
					hm.info(r.kind === `step` ? `Step already exists, continuing` : `Wait already exists, continuing`, {
						workflowRunId: v,
						correlationId: r.correlationId,
						message: i.message
					});
				} else throw new g(`batched ${r.event.eventType} for ${r.correlationId} failed: ${i.error}: ${i.message}`, { status: i.status });
			}
			let o = ea(r.flatMap((e) => e.error === void 0 && e.event ? [e.event] : []));
			ee += r.filter((e) => e.error === void 0).length, o !== void 0 && (S === void 0 || o > S) && (S = o);
		}, _ = async (e) => {
			if (!y) return;
			let r = e.filter((e) => e.kind === `step`);
			if (r.length === 0) return;
			let i = await (ln ??= d?.getTraceCarrier() ?? Promise.resolve({}));
			await no(t$3, d.queueName, r.map((e) => ({
				message: {
					runId: v,
					stepId: e.correlationId,
					stepName: e.stepName,
					traceCarrier: i,
					requestedAt: /* @__PURE__ */ new Date(),
					runContext: sa(n)
				},
				opts: { idempotencyKey: ca(e.correlationId, e.stepName) }
			})));
		}, C = w.map((e) => e === h ? r(e[0]) : T(e)), b = w.map(async (e, t) => {
			await C[t], await _(e);
		}), O = (async () => {
			let e = await Promise.allSettled([...C, ...b]);
			if (o !== void 0 && S !== void 0) {
				let e = S - o + 1 - ee;
				e > 0 && hm.debug(`Batched fan-out committed above snapshot`, {
					workflowRunId: v,
					expectedFirstSlot: o,
					maxCommittedSlot: S,
					committedCount: ee,
					interleaved: e
				});
			}
			let t = e.find((e) => e.status === `rejected`);
			if (t) throw t.reason;
		})(), A = w.flatMap((e, t) => e.some((e) => e.kind === `inline-started`) ? [C[t]] : []);
		if (m) {
			if (O.catch(() => {}), dn = O, A.length > 0) try {
				await Promise.all(A);
			} catch (e) {
				throw await O.catch(() => {}), e;
			}
		} else await O;
	})());
	for (let e of P$2) ut.push((async () => {
		try {
			await x(), await g$1({
				eventType: `attr_set`,
				specVersion: 8,
				correlationId: e.correlationId,
				eventData: {
					changes: e.changes,
					writer: { type: `workflow` },
					...e.allowReservedAttributes ? { allowReservedAttributes: !0 } : {}
				}
			}, { requestId: i });
		} catch (t) {
			if (j.is(t)) hm.info(`Workflow attribute event already exists, continuing`, {
				workflowRunId: v,
				correlationId: e.correlationId,
				message: t.message
			});
			else if (fy(t)) {
				let e = new B(`setAttributes failed World validation: ${t instanceof Error ? t.message : String(t)}`);
				throw e.cause = t, e;
			} else throw t;
		}
	})());
	let er = Promise.allSettled(ut.filter((e) => e !== G)).then(() => Date.now());
	try {
		await cu(ut);
	} finally {
		await y;
	}
	let tr = () => {
		if (R$1) return R$1;
		if (!a || ie === void 0) return `missing_frontier`;
		if (oe.size !== B$2.size) return `missing_response`;
		if (c !== oe.size) return `other_suspension_writes`;
		if (ea(a.events) !== ie) return `prefix_changed`;
		if ($$1(a.events) !== void 0) return `prefix_gap`;
		let e = [];
		for (let t of z) {
			let n = oe.get(t.correlationId), r = n.event;
			if (!r) return `missing_event`;
			if (n.hasMore === !0) return `incomplete_response`;
			if (r.runId !== v || r.correlationId !== t.correlationId || r.eventType !== `hook_created` && r.eventType !== `hook_conflict` || r.eventData.token !== t.token) return `event_mismatch`;
			if (r.eventType === `hook_created` && (r.eventData.metadata !== void 0 && !(r.eventData.metadata instanceof Uint8Array) || t.metadata !== void 0 && r.eventData.metadata === void 0)) return `unresolved_metadata`;
			let i = X(r.eventId);
			if (i === null) return `non_slot_event`;
			e.push({
				event: r,
				slot: i,
				cursor: n.eventCursor
			});
		}
		if (e.sort((e, t) => e.slot - t.slot), !e.every(({ slot: e }, t) => e === ie + t + 1)) return `nonconsecutive_slots`;
		let t = e.at(-1);
		if (!t?.cursor) return `missing_event_cursor`;
		a.events.push(...e.map(({ event: e }) => e)), a.cursor = t.cursor;
	}, nr$2 = !1;
	if (I.length > 1) {
		let e = tr();
		nr$2 = e === void 0, r?.setAttributes({
			"workflow.concurrent_hooks.count": I.length,
			"workflow.concurrent_hooks.carried_forward": nr$2,
			"workflow.concurrent_hooks.fallback_reason": e ?? `none`
		}), hm.debug(`Reconciled concurrent hook registrations`, {
			workflowRunId: v,
			hookCount: I.length,
			carriedForward: nr$2,
			...e ? { fallbackReason: e } : {}
		});
	}
	let rr = V.hookGroupsWindow();
	if (rr?.endMs !== void 0) {
		let e = Math.max(rr.startMs, await er);
		de += Math.max(0, rr.endMs - e);
	}
	let ir = [];
	for (let e of K) {
		let t = q.get(e);
		t && ir.push(t);
	}
	let ar = Date.now(), or;
	for (let e of N) {
		let t = e.resumeAt.getTime(), n = Math.max(1e3, t - ar), r = Math.ceil(n / 1e3);
		(!or || r < or.seconds) && (or = {
			seconds: r,
			correlationId: e.correlationId,
			resumeAtMs: t
		});
	}
	return r?.setAttributes({
		...nr(`workflow_suspended`),
		...os(j$1.length),
		...ss(I.length),
		...cs(N.length),
		...rt.size > 0 ? ls(rt.size) : {}
	}), {
		pendingSteps: j$1,
		createdStepCorrelationIds: nt,
		failedStepCorrelationIds: rt,
		queuedStepCorrelationIds: dt,
		inlineSlotsHeldBack: ct,
		lazyInlineSteps: ir,
		inlineClaims: sn,
		deferredBatchWork: dn,
		waitTimeout: W.length > 0 ? void 0 : or,
		hasHookConflict: W.length > 0,
		hookConflictCorrelationIds: W,
		hasAwaitedHookCreation: ue.length > 0,
		awaitedHookCorrelationIds: ue,
		eventLogCarriedForward: O && c === 1 || nr$2,
		hasAttributeEvents: P$2.length > 0,
		hasHookEvents: I.length > 0,
		hookCreationMs: de,
		serializationBlockerCount: le$1.count,
		serializationBlockers: le$1.sample,
		reportedEventCount: b
	};
}
function sh(e, t, n) {
	return async (r, i) => {
		await oh({
			suspension: r,
			world: e,
			run: i,
			runReadyBarrier: t,
			terminalDrain: !0,
			inFlightStepCorrelationIds: n
		});
	};
}
function ch(e, t) {
	let n = 0;
	for (let r of e) t.has(r) || n++;
	return n;
}
function $(e) {
	return e.cursor === null ? { type: `loadAll` } : {
		type: `loadAfter`,
		events: e.events,
		cursor: e.cursor
	};
}
function lh(e) {
	return e.flatMap(({ step: e, outcome: t }) => t.status === `fulfilled` && t.value.type === `retry` ? [{
		step: e,
		delaySeconds: t.value.timeoutSeconds
	}] : []);
}
function uh(e) {
	let t = e.filter((e) => e.status === `rejected`);
	return t.find((e) => it.is(e.reason)) ?? t[0];
}
function dh(e) {
	if (e.status !== `fulfilled`) return !1;
	let t = e.value;
	return t.type === `completed` && !t.hasPendingOps || t.type === `failed` || t.type === `skipped`;
}
var eg = class {
	#e = /* @__PURE__ */ new Map();
	track(e) {
		this.#e.get(e)?.();
		let { promise: t, resolve: n } = n$1();
		return this.#e.set(e, n), t;
	}
	published(e) {
		for (let t of e) this.#e.get(t)?.(), this.#e.delete(t);
	}
	releaseAll() {
		for (let e of this.#e.values()) e();
		this.#e.clear();
	}
};
async function tg(e, t$4, n) {
	let { workflowCode: r$3, namespace: l$2, metadata: u, activity: f, world: p, span: h$1, runLogger: w, workflowName: y, requestId: x, nextTraceCarrier: C, replayBudget: c$3, prefetchedRun: g, runSpecVersion: A$1, quickjsBaseline: j$2, loadAsset: M$1 } = e, { resumeTracking: N } = e, { runId: P$3, stepId: F$1, stepName: ae$1, replayDivergence: B$4, preconditionReinvocations: oe$1, deploymentMismatchRetryCount: se$1, runInput: V, hookInput: H$2, runContext: Z$1, hookResumeTiming: W, waitContinuation: ue } = e.message, G = Date.now(), et = await ll$1(p, G), nt = G + et + H(), it$1 = !1, K = {
		inert: 0,
		observedHook: 0,
		unknownHook: 0,
		abortSignal: 0,
		systemHook: 0,
		externalStep: 0,
		waitDue: 0
	}, q = 0, lt$1 = /* @__PURE__ */ new Set(), dt$1 = B$4 ? new t(B$4.count, B$4.eventIds ?? [B$4.eventId]) : t.inert(), tn, on, cn$1 = await nm((e) => {
		if (e && !d(e) && !gm(e.executionContext)) return on !== e.workflowName && (on = e.workflowName, tn = cc$1(r$3, e.workflowName), tn.catch(() => {})), tn;
	}), ln = r(() => {
		let e = ao(p, P$3);
		return e.catch(() => {}), e;
	}), un, dn$1 = (e) => {
		if (e && !d(e)) return un ||= new cd(ln.value);
	}, rr$1 = (e) => {
		e.eventType === `run_created` && (dn$1(e.eventData), cn$1(e.eventData)), un?.prepareEvent(e);
	}, ir$1 = async (e, t) => {
		let n = cr(e, t), r = {
			...or$1(),
			resolveData: "skip-step-inputs",
			...t
		}, i = await dt$1.withEventCreate(n === void 0 ? r : {
			...r,
			sinceCursor: n
		}, (t) => p.events.create(P$3, e, t));
		return n !== void 0 && lr(n, i), i;
	}, ar = (e, t) => em(`workflow.replay.load`, async (n) => {
		let r = 0;
		n?.setAttributes({
			...tr(P$3),
			...ni(e)
		});
		try {
			let e = await t((e) => {
				r++, rr$1(e);
			});
			return r = e.events?.length ?? r, e;
		} finally {
			n?.setAttributes(ir(r));
		}
	}), or$1 = () => J.type === `loadAll` ? {} : na(J.events), cr = (e, t) => {
		if (!(ea || J.type !== `ready` || t?.sinceCursor !== void 0 || t?.preloadEvents === !0 || tr$1(e.eventType))) return J.cursor ?? void 0;
	}, lr = (e, t) => {
		J.type === `ready` && J.cursor === e && t.events !== void 0 && t.hasMore !== !0 && ce(J, {
			events: t.events,
			cursor: t.cursor
		});
	}, J = { type: `loadAll` }, Y, ur, ti = -1, ii, oi$1, si = 0, ci, ea = M() && V !== void 0 && iu(V) && u.attempt === 1 && F$1 === void 0 && !B$4;
	h$1?.setAttributes(ga(ea));
	let ta$2, na$1 = async () => {
		if (ta$2) try {
			await ta$2;
		} catch {}
	}, ra$1 = async (e) => {
		let t = ul$1(e);
		return t ? (await dl$1({
			world: p,
			workflowRun: Y,
			runId: P$3,
			workflowName: y,
			requestId: x,
			err: e,
			errorCode: t,
			logMessage: `Fatal runtime error during workflow setup`
		}), !0) : !1;
	}, aa = /* @__PURE__ */ new Set(), oa$1 = (e) => {
		aa.size > 0 && hm.error(`Invariant violation: acking the workflow message while owned inline steps are still executing — crash recovery for these steps is broken`, {
			workflowRunId: P$3,
			ackPath: e,
			stepIds: [...aa]
		});
	}, sa$1 = async (e) => {
		if (e.length === 0) return;
		let t = Y;
		de(t, `Inline steps ran before the run was loaded`);
		let r = await C();
		await Promise.all(e.map(({ step: e, delaySeconds: n }) => eo(p, sr(y, l$2), {
			runId: P$3,
			stepId: e.correlationId,
			stepName: e.stepName,
			traceCarrier: r,
			requestedAt: /* @__PURE__ */ new Date(),
			runContext: sa(t)
		}, {
			delaySeconds: n,
			idempotencyKey: ca(e.correlationId, e.stepName)
		}))), n.published(e.map(({ step: e }) => e.correlationId));
	}, ca$1 = async () => ({
		runId: P$3,
		traceCarrier: await C(),
		requestedAt: /* @__PURE__ */ new Date(),
		runSpecVersion: A$1
	}), da = async (e, n) => {
		let r = await t$4.settleAll();
		await sa$1(lh(r));
		let i = e;
		for (let { outcome: e } of r) e.status === `fulfilled` && e.value.type === `throttled` && (i = Math.max(i, e.value.timeoutSeconds));
		if (oa$1(`reinvoke`), !ea) return { timeoutSeconds: i };
		await eo(p, sr(y, l$2), {
			...await ca$1(),
			...n
		}, i > 0 ? { delaySeconds: i } : void 0);
	}, eo$2 = 0, lo = null, uo = (e) => {
		let t = lo;
		if (!t) return;
		lo = null;
		let n = new Set(e.map((e) => e.eventId)), r = ch(n, t.ids), i = ch(t.ids, n), a = i > 0 ? `shrank` : r > 0 ? `grew` : `unchanged`;
		hm.warn(`Restarted replay reloaded its event log after a stale-snapshot rejection`, {
			workflowRunId: P$3,
			outcome: a,
			added: r,
			dropped: i,
			eventsBefore: t.ids.size,
			eventsAfter: n.size,
			preconditionRestarts: t.restart,
			reason: t.reason,
			source: t.source,
			loopIteration: q
		});
	}, ts = (e, t, { allowDelta: n = !0 } = {}) => {
		if (eo$2 >= n$2()) return !1;
		eo$2++, U = null;
		let r = n && eo$2 === 1 ? ra(t, P$3) : null, i = r !== null && J.type !== `loadAll`;
		return lo = J.type === `loadAll` ? null : {
			ids: new Set(J.events.map((e) => e.eventId)),
			restart: eo$2,
			reason: e,
			source: i ? `inline-delta` : `full-reload`
		}, r && J.type !== `loadAll` ? (ce(J, r), J = {
			...J,
			type: `ready`
		}) : (J = { type: `loadAll` }, un?.resetScan()), hm.warn(`Event creation rejected as stale; restarting replay in-process`, {
			workflowRunId: P$3,
			reason: e,
			loopIteration: q,
			preconditionRestarts: eo$2,
			source: i ? `inline-delta` : `full-reload`
		}), h$1?.setAttributes({ "workflow.precondition_restarts": eo$2 }), !0;
	}, rs$1 = async (e, t) => {
		let n = (oe$1 ?? 0) + 1, r = r$2();
		return n > r ? {
			reinvoked: !1,
			error: new b(`Event creation was rejected as stale after ${r} re-invocations of ${n$2()} in-process replay restarts each: this run cannot observe its own event log completely enough to make progress. Last rejection (${e}): ${t instanceof Error ? t.message : String(t)}`, { cause: t })
		} : (hm.warn(`Event creation rejected as stale after in-process restarts; re-invoking run for a fresh replay`, {
			workflowRunId: P$3,
			reason: e,
			loopIteration: q,
			preconditionReinvocations: n,
			maxReinvocations: r
		}), h$1?.setAttributes({ "workflow.precondition_reinvocations": n }), {
			reinvoked: !0,
			result: await da(z(), { preconditionReinvocations: n })
		});
	}, is$1 = async (e, t, n) => {
		let { outcome: r, spanAttributes: i } = await ru({
			world: p,
			run: e,
			workflowName: y,
			requestId: x,
			retryCount: se$1,
			beforeStop: n,
			isDeploymentUnavailableError: p.isDeploymentUnavailableError,
			reenqueue: async ({ deploymentId: e, specVersion: n, deploymentMismatchRetryCount: r, delaySeconds: i }) => {
				await eo(p, sr(y, l$2), {
					...await t(),
					deploymentMismatchRetryCount: r
				}, {
					deploymentId: e,
					specVersion: n ?? A$1,
					delaySeconds: i
				});
			}
		});
		return i && h$1?.setAttributes(i), r;
	};
	if (F$1 && ae$1) try {
		let e, t;
		if (h$1?.setAttributes(pu(Z$1 ? `run_context` : `runs_get`)), Z$1) t = Z$1;
		else {
			let n = g ?? await p.runs.get(P$3, { resolveData: `none` });
			if (n.status !== `running`) {
				hm.debug(`Run already finished, skipping background step`, {
					workflowRunId: P$3,
					status: n.status
				});
				return;
			}
			e = n, t = {
				deploymentId: n.deploymentId,
				specVersion: n.specVersion ?? 0,
				...n.startedAt ? { startedAt: +n.startedAt } : {},
				rootRunId: oa(n.attributes, P$3)
			};
		}
		if (await is$1({
			runId: P$3,
			deploymentId: t.deploymentId,
			specVersion: t.specVersion
		}, async () => ({
			...await ca$1(),
			stepId: F$1,
			stepName: ae$1,
			...Z$1 ? { runContext: Z$1 } : {},
			...W ? { hookResumeTiming: W } : {}
		})) !== `continue`) return;
		let n = t.startedAt ?? Date.now(), r = u.attempt, i = l(ae$1)?.maxRetries ?? 3;
		u.attempt > i + 1 && (r = lm((await Z(P$3)).events, F$1, { type: `totalAttempts` }) + 1);
		let a = N, o;
		N = void 0, c$3.pause();
		try {
			o = await H$1(P$3, F$1, () => V$1({
				world: p,
				workflowRunId: P$3,
				workflowDeploymentId: t.deploymentId,
				workflowName: y,
				workflowStartedAt: n,
				rootRunId: t.rootRunId ?? P$3,
				requestId: x,
				stepId: F$1,
				stepName: ae$1,
				runSpecVersion: t.specVersion,
				authoritativeAttempt: r,
				...a ? { resumeTracking: a } : {}
			}), { carryFoldedRetry: !0 });
		} finally {
			c$3.resume();
		}
		if (o.type === `retry` || o.type === `throttled`) return { timeoutSeconds: o.timeoutSeconds };
		if (p.capabilities?.invoke && o.type !== `gone` || o.type === `completed` && o.hasPendingOps) {
			await eo(p, sr(y, l$2), {
				runId: P$3,
				traceCarrier: await C(),
				requestedAt: /* @__PURE__ */ new Date(),
				runSpecVersion: A$1
			});
			return;
		}
		if (o.type === `completed` || o.type === `failed` || o.type === `skipped`) {
			let t = await Z(P$3);
			J = $(t);
			let r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
			for (let e of t.events) e.eventType === `step_created` || e.eventType === `step_started` ? r.add(e.correlationId) : (e.eventType === `step_completed` || e.eventType === `step_failed`) && i.add(e.correlationId);
			let a = /* @__PURE__ */ new Set();
			for (let e of r) i.has(e) || a.add(e);
			if (a.size > 0) {
				if (ah(t.events, a, u.messageId)) hm.debug(`Background step done; falling through to recover an inline step owned by this message`, { workflowRunId: P$3 });
				else {
					hm.debug(`Background step done but other steps pending, returning`, { workflowRunId: P$3 });
					return;
				}
			}
			hm.debug(`All parallel steps done, replaying inline after background step`, { workflowRunId: P$3 });
			let o = e ?? g ?? await p.runs.get(P$3, { resolveData: `none` });
			if (eo$1(o.status)) {
				hm.debug(`Run already finished, skipping inline replay after background step`, {
					workflowRunId: P$3,
					status: o.status
				});
				return;
			}
			cn$1(o);
			let s = t.events.find((e) => e.eventType === `run_created`), D;
			if (s) D = s.eventData.input;
			else {
				if (!ic(o.specVersion)) throw new b(`Workflow run "${P$3}" has no "run_created" event`);
				let e = await p.runs.get(P$3, { resolveData: `all` });
				if (e.status !== `running`) return;
				D = e.input;
			}
			Y = {
				...o,
				input: D,
				status: `running`,
				output: void 0,
				error: void 0,
				completedAt: void 0
			}, ti = n;
		} else return;
	} catch (e) {
		let t = ul$1(e);
		if (!t) throw e;
		await dl$1({
			world: p,
			workflowRun: Y,
			runId: P$3,
			workflowName: y,
			requestId: x,
			err: e,
			errorCode: t,
			logMessage: `Fatal error while preparing background workflow step`
		});
		return;
	}
	if (!Y && H$2?.deploymentId !== void 0 && p.capabilities?.deploymentAffinity === !0) {
		let e = H$2.deploymentId, t;
		try {
			t = await p.getDeploymentId();
		} catch {
			t = void 0;
		}
		if (t !== void 0 && t !== e && await is$1(await p.runs.get(P$3, { resolveData: `none` }), async () => ({
			...await ca$1(),
			hookInput: H$2,
			...W ? { hookResumeTiming: W } : {}
		}), na$1) !== `continue`) return;
	}
	let as$1 = !1, os;
	if (!Y && H$2 && H$2.resumeId !== void 0 && H$2.payloadDigest !== void 0) {
		let t = H$2, n;
		try {
			n = new Date(h(t.resumeId));
		} catch {
			n = void 0;
		}
		try {
			h$1?.addEvent(`workflow.hook_received.create.start`, { "workflow.hook_received.preload_events": !0 });
			let r = await ar(`hook_preload`, (e) => ir$1({
				eventType: `hook_received`,
				specVersion: 8,
				correlationId: t.hookId,
				eventData: {
					token: t.token,
					payload: t.payload
				}
			}, {
				requestId: x,
				occurredAt: n,
				resumeId: t.resumeId,
				resumePayloadDigest: t.payloadDigest,
				preloadEvents: !0,
				replayEventObserver: e
			}));
			if (as$1 = !0, r.run !== void 0 && r.run.startedAt !== void 0 && r.event !== void 0 && r.events !== void 0 && r.events.length > 0 && r.cursor != null && r.hasMore === !1 && typeof r.maxEvents == `number` && r.events.some((e) => e.eventType === `run_created`) && r.events.some((e) => e.eventType === `run_started`) && r.events.some((e) => e.eventType === `hook_received` && e.resumeId === t.resumeId) && r.run?.startedAt && r.events) {
				let t = r.events.find((e) => e.runId === P$3 && (e.eventType === `run_completed` || e.eventType === `run_failed` || e.eventType === `run_cancelled`));
				if (t) {
					h$1?.setAttributes({
						...nr(t.eventType === `run_completed` ? `completed` : t.eventType === `run_failed` ? `failed` : `cancelled`),
						...fu(`hook_received_stream`)
					}), hm.info(`Run already finished during lazy hook setup, skipping`, {
						workflowRunId: P$3,
						eventType: t.eventType
					});
					return;
				}
				if (await il({
					world: p,
					message: e.message,
					metadata: u,
					run: r.run,
					singleOrchestrator: !1
				})) return;
				Y = r.run, cn$1(Y), ur = sl(r.maxEvents), oi$1 = Date.now(), N && (N.setupSource = `hook_preload`), J = {
					type: `ready`,
					events: r.events,
					cursor: r.cursor
				}, ti = +r.run.startedAt, h$1?.setAttributes({
					...nr(r.run.status),
					...rr(ti),
					...fu(`hook_received_stream`)
				});
			} else h$1?.setAttributes(fu(`hook_received_fallback`));
		} catch (e) {
			if (A.is(e) || P.is(e)) {
				hm.info(`Run already finished during lazy hook setup, skipping`, {
					workflowRunId: P$3,
					message: e.message
				});
				return;
			}
			if (await ra$1(e)) return;
			throw e;
		}
	}
	if (!Y) {
		let t = {
			eventType: `run_started`,
			specVersion: V?.specVersion ?? 8,
			...V ? { eventData: {
				input: V.input,
				deploymentId: V.deploymentId,
				workflowName: V.workflowName,
				executionContext: V.executionContext,
				attributes: V.attributes,
				allowReservedAttributes: V.allowReservedAttributes,
				dynamicWorkflowCode: V.dynamicWorkflowCode,
				dynamicWorkflowCodeRef: V.dynamicWorkflowCodeRef,
				encryptionPublicKey: V.encryptionPublicKey,
				startHook: V.startHook
			} } : {}
		};
		if (ea && V) {
			h$1?.addEvent(`workflow.run_started.create.start`, { "workflow.run_started.skip_preload": !0 });
			let e = ir$1(t, {
				requestId: x,
				skipPreload: !0
			});
			ta$2 = e;
			try {
				cn$1(V), dn$1(V);
			} catch (e) {
				if (await na$1(), !await ra$1(e)) throw e;
				return;
			}
			e.then((e) => {
				let t = sl(e.maxEvents);
				t !== void 0 && (ur = t);
			}).catch(() => {}), J = {
				type: `ready`,
				events: [],
				cursor: null
			};
			let n = /* @__PURE__ */ new Date();
			Y = {
				runId: P$3,
				status: `running`,
				deploymentId: V.deploymentId,
				workflowName: V.workflowName,
				specVersion: V.specVersion,
				executionContext: V.executionContext,
				input: V.input,
				...V.dynamicWorkflowCode ? { dynamicWorkflowCode: V.dynamicWorkflowCode } : {},
				attributes: V.attributes ?? {},
				startedAt: n,
				createdAt: n,
				updatedAt: n
			}, ti = +n, oi$1 = +n, h$1?.setAttributes({
				...nr(`running`),
				...rr(ti)
			});
		} else try {
			h$1?.addEvent(`workflow.run_started.create.start`, { "workflow.run_started.skip_preload": !1 });
			let n = ar(`run_started`, (e) => ir$1(t, {
				requestId: x,
				replayEventObserver: e
			}));
			try {
				cn$1(V), dn$1(V);
			} catch (e) {
				try {
					await n;
				} catch {}
				throw e;
			}
			let r = await n;
			if (ou(V, r.run, h$1), await il({
				world: p,
				message: e.message,
				metadata: u,
				run: r.run,
				singleOrchestrator: !1
			})) return;
			if (Y = r.run, ur = sl(r.maxEvents), oi$1 = Date.now(), N && (N.setupSource = `run_started`), r.events?.length) {
				let e = {
					events: [...r.events],
					cursor: r.cursor ?? null
				};
				J = r.hasMore ? $(e) : {
					...e,
					type: `ready`
				};
			}
			if (ti = +r.run.startedAt, h$1?.setAttributes({
				...nr(r.run.status),
				...rr(ti)
			}), r.run.status !== `running`) {
				hm.info(`Workflow already completed or failed, skipping`, {
					workflowRunId: P$3,
					status: r.run.status
				});
				return;
			}
			cn$1(Y);
		} catch (e) {
			if (au(e, V, P$3, h$1)) return;
			if (j.is(e) || P.is(e)) {
				hm.info(`Run already finished during setup, skipping`, {
					workflowRunId: P$3,
					message: e.message
				});
				return;
			}
			if (!await ra$1(e)) throw e;
			return;
		}
	}
	if (de(Y, `Workflow run must be loaded before replay`), N && N.setupSource === void 0 && (N.setupSource = `event_load`), await is$1(Y, async () => ({
		...await ca$1(),
		...H$2 ? { hookInput: H$2 } : {},
		...W ? { hookResumeTiming: W } : {}
	}), na$1) !== `continue`) return;
	if (H$2 && !as$1 && !(H$2.resumeId !== void 0 && J.type !== `loadAll` && J.events.some((e) => e.eventType === `hook_received` && e.resumeId === H$2.resumeId))) {
		let e, t;
		try {
			e = H$2.resumeId === void 0 ? void 0 : new Date(h(H$2.resumeId));
		} catch {
			e = void 0;
		}
		try {
			let n = await p.events.create(P$3, {
				eventType: `hook_received`,
				specVersion: 8,
				correlationId: H$2.hookId,
				eventData: {
					token: H$2.token,
					payload: H$2.payload
				}
			}, {
				requestId: x,
				occurredAt: e,
				resumeId: H$2.resumeId,
				resumePayloadDigest: H$2.payloadDigest
			});
			h$1?.setAttributes(du(!0));
			let r = n.event;
			t = r ? {
				...r,
				eventData: {
					token: H$2.token,
					payload: H$2.payload
				}
			} : void 0;
		} catch (e) {
			if (A.is(e) || P.is(e)) return;
			throw e;
		}
		J.type !== `loadAll` && t ? (oi(J.events, t), rr$1(t)) : J = { type: `loadAll` };
	}
	try {
		os = await eu$2(r$3, Y, () => ln.value, p, na$1);
	} catch (e) {
		if (await na$1(), !await ra$1(e)) throw e;
		return;
	}
	let ss = os.code, cs = os.dynamicWorkflow;
	cs && (h$1?.setAttributes({
		...or(!0),
		...gr(cs.sourceHash)
	}), w.info(`Executing stored dynamic workflow code`, { sourceHash: cs.sourceHash }));
	let ls = cs && !d(Y) ? lc(ss, Y.workflowName) : void 0, U = null, tc = /* @__PURE__ */ new Set(), nc = /* @__PURE__ */ new Set(), rc = async (e, t) => {
		let n = [], r = !1, i;
		for (let a = 0; a < e.length; a++) {
			let o = t[a], s = e[a];
			o.type === `retry` ? n.push({
				step: s,
				delaySeconds: o.timeoutSeconds
			}) : o.type === `throttled` ? i = Math.max(i ?? 0, o.timeoutSeconds) : o.type === `completed` && o.hasPendingOps && (r = !0);
		}
		return i === void 0 ? (await sa$1(n), r ? (hm.debug(`Breaking loop: inline step has pending ops`, {
			workflowRunId: P$3,
			loopIteration: q
		}), await eo(p, sr(y, l$2), {
			runId: P$3,
			traceCarrier: await C(),
			requestedAt: /* @__PURE__ */ new Date(),
			runSpecVersion: A$1
		}), {
			done: !0,
			value: void 0
		}) : n.length > 0 ? {
			done: !0,
			value: void 0
		} : { done: !1 }) : {
			done: !0,
			value: await da(i)
		};
	}, ic$2 = async () => {
		c$3.pause();
		let e;
		try {
			e = await t$4.settleAll();
		} finally {
			c$3.resume();
		}
		let n = uh(e.map(({ outcome: e }) => e));
		if (n) {
			if (!it.is(n.reason)) throw n.reason;
			if (await sa$1(lh(e)), ts(`inline-claim`, n.reason, { allowDelta: !1 })) return { done: !1 };
			let t = await rs$1(`inline-claim`, n.reason);
			if (t.reinvoked) return {
				done: !0,
				value: t.result
			};
			throw t.error;
		}
		let r = await rc(e.map(({ step: e }) => e), e.map(({ outcome: e }) => e.value));
		return !r.done && J.type === `ready` && (J = $(J)), r;
	}, ac$1 = async (e) => {
		let n = t$4.running;
		if (t$4.size === 0) return;
		n > 0 && h$1?.setAttributes(ps(n));
		let r = (await t$4.settleAll()).filter(({ outcome: e }) => e.status === `fulfilled` && (e.value.type === `retry` || e.value.type === `throttled`));
		r.length !== 0 && (h$1?.setAttributes(ms(r.length)), hm.info(`Inline step settled after ${e}; its remaining attempts will not run`, {
			workflowRunId: P$3,
			stepIds: r.map(({ step: e }) => e.correlationId),
			outcomes: r.map(({ outcome: e }) => e.status === `fulfilled` ? e.value.type : `rejected`)
		}));
	}, sc = 0, el = 0;
	for (;;) {
		let e = f?.revision ?? 0;
		if (q++, t$4.size > 0 && (c$3.isExhausted() || Date.now() - G >= et)) {
			hm.info(`Handing off the run: waiting for every inline step still running`, {
				workflowRunId: P$3,
				loopIteration: q,
				running: t$4.running,
				reason: c$3.isExhausted() ? `replay-budget` : `inline-window`
			});
			let e = await ic$2();
			if (e.done) return e.value;
		}
		if (c$3.isExhausted()) {
			await c1({
				runId: P$3,
				workflowName: y,
				requestId: x,
				attempt: u.attempt,
				limitMs: c$3.configuredLimitMs,
				slotSnapshot: or$1(),
				runSpecVersion: Y?.specVersion
			});
			return;
		}
		if (Date.now() - G >= et) {
			hm.info(`V2 timeout reached, re-scheduling workflow`, {
				workflowRunId: P$3,
				loopIteration: q,
				elapsedMs: Date.now() - G
			}), await eo(p, sr(y, l$2), {
				runId: P$3,
				traceCarrier: await C(),
				requestedAt: /* @__PURE__ */ new Date(),
				runSpecVersion: A$1
			});
			return;
		}
		let r$4 = 0, d$1 = !1;
		try {
			if (d(Y)) {
				hm.debug(`Using QuickJS VM engine`, {
					workflowRunId: P$3,
					loopIteration: q
				}), await na$1(), J.type === `loadAfter` && (ce(J, await Z(P$3, J.cursor)), J = {
					...J,
					type: `ready`
				});
				let { runWorkflowWithQuickJS: e } = await import("./_69.mjs"), t = await e({
					workflowCode: ss,
					replayRecoveryReporter: B$4 ? dt$1 : void 0,
					workflowName: y,
					workflowRun: Y,
					preloadedEvents: J.type === `ready` ? J.events : void 0,
					preloadedEventsComplete: J.type === `ready`,
					preloadedCursor: J.type === `ready` ? J.cursor : void 0,
					runInput: V,
					parentSpan: h$1,
					maxEventsLimit: ur,
					namespace: l$2,
					nextTraceCarrier: C,
					waitContinuation: ue,
					quickjsBaseline: j$2,
					loadAsset: M$1,
					deliveryAttempt: u.attempt,
					ownerMessageId: u.messageId,
					requestId: x
				});
				return t?.timeoutSeconds === void 0 ? void 0 : await da(t.timeoutSeconds);
			}
			if (h$1?.setAttributes(ui(`node`)), J.type !== `ready`) {
				it$1 = !1;
				let e = await Z(P$3, J.type === `loadAfter` ? J.cursor : void 0);
				J.type === `loadAfter` ? (ce(J, e), J = {
					...J,
					type: `ready`
				}) : J = {
					...e,
					type: `ready`
				};
			}
			if (de(J.type === `ready`), uo(J.events), cl$2(J.events, P$3)) return;
			let e = Date.now(), n = new Set(J.events.filter((e) => e.eventType === `wait_completed`).map((e) => e.correlationId)), a = J.events.filter((t) => t.eventType === `wait_created` && t.correlationId !== void 0 && !n.has(t.correlationId) && e >= t.eventData.resumeAt.getTime()).map((e) => ({
				eventType: `wait_completed`,
				specVersion: 8,
				correlationId: e.correlationId,
				eventData: { resumeAt: e.eventData.resumeAt }
			}));
			for (let e of a) try {
				let t = await ir$1(e, { requestId: x });
				di(J.events, t);
			} catch (t) {
				if (j.is(t)) {
					hm.info(`Wait already completed, skipping`, {
						workflowRunId: P$3,
						correlationId: e.correlationId
					});
					continue;
				}
				throw t;
			}
			de(J.type === `ready`);
			let o = new Set(J.events.filter((e) => e.eventType === `wait_completed`).map((e) => e.correlationId)), s = a.filter((e) => !o.has(e.correlationId));
			if (s.length > 0) {
				if (it$1 = !1, J.cursor) {
					let e = await Z(P$3, J.cursor), t = new Set(e.events.filter((e) => e.eventType === `wait_completed`).map((e) => e.correlationId));
					s.every((e) => t.has(e.correlationId)) ? ce(J, e) : J = {
						...await Z(P$3),
						type: `ready`
					};
				} else J = {
					...await Z(P$3),
					type: `ready`
				};
			}
			let f = await ta(P$3, {
				events: J.events,
				cursor: J.cursor
			});
			if (J = {
				...f.log,
				type: `ready`
			}, f.gap !== void 0) throw new ae(`Event log for run ${P$3} has a hole at slot ${f.gap.firstMissingSlot}: ${f.gap.missingCount} of the ${f.gap.maxSlot} slots up to the log's maximum hold no event.`);
			if (cl$2(J.events, P$3)) return;
			if (ur !== void 0) {
				let e = J.events.reduce((e, t) => dt(t) ? e : e + 1, 0);
				if (e >= ur) throw new se(e, ur);
				t0({
					runId: P$3,
					workflowName: y,
					eventCount: e,
					limit: ur,
					isQuickJS: !1
				});
			}
			let E = J.events;
			nv({
				runId: P$3,
				workflowName: y,
				events: E,
				eventCount: () => E.reduce((e, t) => dt(t) ? e : e + 1, 0)
			}), fv({
				runId: P$3,
				workflowName: y,
				events: J.events
			}), ii ??= J.events.every((e) => e.eventType === `run_created` || e.eventType === `run_started` || e.eventType === `attr_set` || dt(e)), hm.debug(`Starting workflow execution`, {
				workflowRunId: P$3,
				loopIteration: q,
				eventCount: J.events.length,
				executionMode: U ? `retained` : `replay`
			}), r$4 = Date.now(), N && (N.replayStartedAtMs ??= r$4);
			let w = dn$1(Y);
			de(w, `Node workflow replay requires payload preparation`);
			let ee = w.prewarm(Y, J.events), S = U ? await dc(U, J.events) : { type: `replay` };
			if (d$1 = U !== null && S.type !== `replay`, S.type === `replay`) {
				U = null;
				let e = cn$1(Y);
				de(e || ls, `Node workflow replay requires compiled scripts`), S = await uc({
					workflowCode: ss,
					workflowRun: Y,
					events: J.events,
					encryptionKey: await ln.value,
					replayPayloadCache: w,
					...e ?? ls ? { compiledWorkflowScripts: await (e ?? ls) } : {},
					drainPendingQueue: sh(p, ta$2, t$4.ids),
					worldCapabilities: p.capabilities,
					startHook: _2({
						events: J.events,
						workflowRun: Y,
						runInput: V
					})
				});
			}
			if (await ee, S.type === `suspended`) throw U = S.session, S.suspension;
			let te = S.output;
			hm.debug(`Workflow execution completed`, {
				workflowRunId: P$3,
				loopIteration: q,
				replayMs: Date.now() - r$4,
				executionMode: U ? `retained` : `replay`
			}), dt$1.activate();
			try {
				await na$1(), await ir$1({
					eventType: `run_completed`,
					specVersion: 8,
					eventData: { output: te }
				}, { requestId: x });
			} catch (e) {
				if (j.is(e) || P.is(e)) {
					hm.info(`Tried completing workflow run, but run has already finished.`, {
						workflowRunId: P$3,
						message: e.message
					});
					return;
				}
				throw e;
			}
			await h_(p, Y ?? P$3, y), h$1?.setAttributes({ ...nr(`completed`) }), await ac$1(`run_completed`);
			return;
		} catch (i$1) {
			if (i.is(i$1)) {
				dt$1.activate();
				let o = Date.now(), s = o - r$4;
				N && i$1.stepCount > 0 && (N.nextStepEncounteredAtMs ??= o), hm.debug(`Workflow suspended`, {
					workflowRunId: P$3,
					loopIteration: q,
					replayMs: s,
					steps: i$1.stepCount,
					hooks: i$1.hookCount,
					waits: i$1.waitCount
				});
				let m = uu(i$1.stepCount, i$1.hookCount, i$1.waitCount);
				m && hm.debug(m);
				let w = Date.now();
				de(J.type === `ready`, `Workflow suspended before its event log was loaded`);
				let v;
				try {
					v = await oh({
						suspension: i$1,
						world: p,
						run: Y,
						span: h$1,
						requestId: x,
						eventLog: J,
						runReadyBarrier: ta$2,
						replayRecoveryReporter: dt$1,
						forceClaimVictimWakes: lt$1,
						stepDispatch: {
							queueName: sr(y, l$2),
							getTraceCarrier: C
						},
						ownerMessageId: u.messageId,
						allowDeferredBatchWork: !0,
						inFlightStepCorrelationIds: t$4.ids
					}), v.inlineSlotsHeldBack > 0 && (el += v.inlineSlotsHeldBack, h$1?.setAttributes(hs(el)));
				} catch (e) {
					if (it.is(e)) {
						if (ts(`suspension-create`, e)) continue;
						let t = await rs$1(`suspension-create`, e);
						if (t.reinvoked) return t.result;
						throw t.error;
					}
					if (!B.is(e)) throw e;
					let t = ta$1(e), n, r;
					hm.error(`Non-retryable error while committing workflow suspension; failing run`, {
						workflowRunId: P$3,
						errorCode: t,
						errorName: e.name,
						errorMessage: e.message
					});
					try {
						await na$1(), n = await ln.value, r = await t_(e, P$3, n, globalThis, (Y?.specVersion ?? 0) >= 5), await ir$1({
							eventType: `run_failed`,
							specVersion: 8,
							eventData: {
								error: r,
								errorCode: t
							}
						}, { requestId: x });
					} catch (e) {
						if (j.is(e) || P.is(e)) {
							hm.info(`Tried failing workflow run, but run has already finished.`, {
								workflowRunId: P$3,
								message: e.message
							});
							return;
						}
						throw e;
					}
					await g_(p, Y ?? P$3, y, r, n, t), h$1?.setAttributes({
						...nr(`failed`),
						...as(t),
						...rs(e.name),
						...is(e.message),
						...tf(e.name)
					}), await ac$1(`run_failed`);
					return;
				}
				let S = r(() => (de(J.type === `ready`), dm(J.events))), T = U ? al({
					suspension: i$1,
					serializationBlockerCount: v.serializationBlockerCount,
					hookContinuation: v.hasAwaitedHookCreation || v.hasHookConflict,
					invocationContinuation: f !== void 0
				}) : void 0;
				T?.retain === !1 && (U = null), v.hasAttributeEvents && ci === void 0 && (ci = si), si += v.hookCreationMs, hm.debug(`Suspension handled`, {
					workflowRunId: P$3,
					suspensionMs: Date.now() - w,
					pendingSteps: v.pendingSteps.length,
					timeoutSeconds: v.waitTimeout?.seconds,
					hasHookConflict: v.hasHookConflict,
					hasAwaitedHookCreation: v.hasAwaitedHookCreation,
					hasAttributeEvents: v.hasAttributeEvents,
					...T ? { workflowVmRetention: T.retain ? `retained` : `replay` } : {},
					...T?.retain === !1 ? { workflowVmRetentionReason: T.reason } : {},
					...v.serializationBlockerCount > 0 ? ol(v.serializationBlockers, v.serializationBlockerCount) : {}
				});
				let _ = (e, t, n) => {
					let r = !U && n?.allowColdReplay === !0;
					if (!U && !r) return !1;
					let i = e.filter((e) => !tc.has(e));
					if (i.length === 0) return !1;
					for (let e of i) tc.add(e);
					let a = !r && v.eventLogCarriedForward && !S.value.openWait;
					return a || (de(J.type === `ready`), J = $(J)), hm.debug(`Continuing over a hook write in-process`, {
						workflowRunId: P$3,
						loopIteration: q,
						settles: t,
						hookIds: i,
						carriedForward: v.eventLogCarriedForward,
						readBeforeResume: !a,
						coldReplay: r
					}), h$1?.setAttributes({ "workflow.hook_write_continuations": tc.size }), !0;
				};
				if (v.hasHookConflict) {
					if (await v.deferredBatchWork, _(v.hookConflictCorrelationIds, `hook_conflict`)) continue;
					if ([...v.inlineClaims.values()].some((e) => e.owned)) {
						J = $(J);
						continue;
					}
					return await da(0);
				}
				if (v.hasAttributeEvents) {
					J = $(J);
					continue;
				}
				if (v.failedStepCorrelationIds.size > 0) {
					await v.deferredBatchWork, U = null, J = $(J);
					continue;
				}
				let b = v.pendingSteps;
				if (it$1 && v.waitTimeout !== void 0 && b.length === 0 && !v.hasAwaitedHookCreation && S.value.openWait) {
					hm.debug(`Re-reading the event log before parking on a wait over an inline delta`, {
						workflowRunId: P$3,
						loopIteration: q,
						waitCorrelationId: v.waitTimeout.correlationId
					}), h$1?.setAttributes({ "workflow.wait_park_reread": !0 }), J = $(J);
					continue;
				}
				let O = v.lazyInlineSteps, g = new Set(O.map((e) => e.correlationId)), j$3 = await C(), M = [], ne = Date.now(), F = [], re = 0, R = 0;
				for (let e of v.queuedStepCorrelationIds) nc.add(e);
				let ae = N !== void 0 && O.length === 0 && !b.some((e) => !g.has(e.correlationId) && nh(e) && e.ownerMessageId === u.messageId);
				for (let e of b) {
					if (g.has(e.correlationId) || v.queuedStepCorrelationIds.has(e.correlationId)) continue;
					let t = nh(e);
					if (t && e.ownerMessageId === u.messageId) {
						F.push(e);
						continue;
					}
					let n = t ? rh(e, ne) : 0;
					if (n > 0) {
						re++, hm.debug(`Pending step is inline-owned by a live invocation; ensuring delayed backstop wake instead of immediate requeue`, {
							workflowRunId: P$3,
							stepId: e.correlationId,
							ownerMessageId: e.ownerMessageId,
							backstopDelaySeconds: n
						}), M.push(eo(p, sr(y, l$2), {
							runId: P$3,
							traceCarrier: j$3,
							requestedAt: /* @__PURE__ */ new Date(),
							runSpecVersion: A$1
						}, {
							delaySeconds: n,
							idempotencyKey: ih(e)
						}));
						continue;
					}
					if (nc.has(e.correlationId) && e.sawRetrying !== !0) {
						R++;
						continue;
					}
					nc.add(e.correlationId);
					let r = ae ? u1(N) : void 0;
					r && (ae = !1, N = void 0), M.push(eo(p, sr(y, l$2), {
						runId: P$3,
						stepId: e.correlationId,
						stepName: e.stepName,
						traceCarrier: j$3,
						requestedAt: /* @__PURE__ */ new Date(),
						runContext: sa(Y),
						...r ? { hookResumeTiming: r } : {}
					}, { idempotencyKey: ca(e.correlationId, e.stepName) }));
				}
				if (v.waitTimeout) {
					let e = ue?.correlationId === v.waitTimeout.correlationId ? ue.attempt + 1 : 0;
					M.push(eo(p, sr(y, l$2), {
						runId: P$3,
						traceCarrier: j$3,
						requestedAt: /* @__PURE__ */ new Date(),
						runSpecVersion: A$1,
						waitContinuation: {
							correlationId: v.waitTimeout.correlationId,
							attempt: e
						}
					}, ty(v.waitTimeout.seconds, v.waitTimeout.correlationId, Date.now(), e)));
				}
				let B$3 = Promise.all(M);
				B$3.catch(() => {});
				let oe = [...O.map((e) => {
					let t = v.inlineClaims.get(e.correlationId);
					return t ? {
						correlationId: e.correlationId,
						stepName: e.stepName,
						preclaimedStart: t
					} : {
						correlationId: e.correlationId,
						stepName: e.stepName,
						lazyStepInput: e.dehydratedInput
					};
				}), ...F.map((e) => ({
					correlationId: e.correlationId,
					stepName: e.stepName
				}))];
				if ((re > 0 || F.length > 0 || R > 0) && h$1?.setAttributes({
					...F.length > 0 ? us(F.length) : {},
					...re > 0 ? ds(re) : {},
					...R > 0 ? gs(R) : {}
				}), R > 0 && hm.debug(`Skipped re-publishing step messages this invocation already published on an earlier replay pass`, {
					workflowRunId: P$3,
					loopIteration: q,
					republishesSkipped: R
				}), F.length > 0 && hm.warn(`Re-executing inline steps owned by this queue message — a previous delivery crashed mid-body and this redelivery is recovering them`, {
					workflowRunId: P$3,
					stepIds: F.map((e) => e.correlationId)
				}), v.hasAwaitedHookCreation) {
					if (await Promise.all([B$3, v.deferredBatchWork]), _(v.awaitedHookCorrelationIds, `hook_created`, { allowColdReplay: O.length > 0 })) continue;
					if (oe.length === 0 && t$4.size === 0) return await da(0);
				}
				if (oe.length === 0 && t$4.size === 0) {
					if (await Promise.all([B$3, v.deferredBatchWork]), f && Date.now() - G < et && await f.waitForActivity(e)) {
						J = $(J);
						continue;
					}
					return;
				}
				let se = S.value, V = th(se, nt) || v.waitTimeout !== void 0 && !(v.waitTimeout.resumeAtMs > nt), H = t$4.size === 0 && typeof J.cursor == `string` && i$1.stepCount === 1 && b.length === 1 && O.length === 1 && F.length === 0 && !V;
				H && (se.openWait || v.waitTimeout !== void 0) && h$1?.setAttributes({ "workflow.inline_delta_over_pending_wait": !0 });
				let Z = O.length > 0 ? t$1({
					items: i$1.items,
					observedHookIds: i$1.observedHookIds,
					selfExecutedStepIds: /* @__PURE__ */ new Set([
						...t$4.ids,
						...g,
						...F.map((e) => e.correlationId)
					]),
					waitDue: V
				}) : void 0;
				Z && (Z.inert ? K.inert++ : (Z.observedHookCount > 0 && K.observedHook++, Z.unknownHookCount > 0 && K.unknownHook++, Z.abortSignalHookCount > 0 && K.abortSignal++, Z.systemHookCount > 0 && K.systemHook++, Z.externalStepCount > 0 && K.externalStep++, Z.waitDue && K.waitDue++), h$1?.setAttributes({
					"workflow.out_of_band.inert_boundaries": K.inert,
					"workflow.out_of_band.observed_hook_boundaries": K.observedHook,
					"workflow.out_of_band.unknown_hook_boundaries": K.unknownHook,
					"workflow.out_of_band.abort_signal_boundaries": K.abortSignal,
					"workflow.out_of_band.system_hook_boundaries": K.systemHook,
					"workflow.out_of_band.external_step_boundaries": K.externalStep,
					"workflow.out_of_band.wait_due_boundaries": K.waitDue
				}));
				let ce$1 = se.openHook || i$1.hookCount > 0 || v.hasHookEvents, W = ea && !v.hasAttributeEvents && !v.waitTimeout && !v.hasHookEvents && !v.hasAwaitedHookCreation && !se.openHook && !se.openWait, rt = mv({
					events: J.events,
					invocationStartedClean: ii === !0,
					runCreatedAtMs: dn(P$3) ?? (ea ? void 0 : +Y.createdAt),
					runStartedReceivedAtMs: oi$1,
					replayMs: s,
					preStepBlockingMs: si,
					preStepBlockingBeforeAttrMs: ci,
					suspensionHasWaits: i$1.waitCount > 0 || v.waitTimeout !== void 0,
					suspensionCreatedHooks: i$1.hookCount > 0 || v.hasHookEvents,
					turbo: ea,
					retained: d$1
				}), at = N;
				N = void 0, c$3.pause();
				let st = [], ct = [], en = [], tn = oe.map((e, r) => {
					let i, a = new Promise((e) => {
						i = e;
					}), o = () => (de(J.type === `ready`), V$1({
						world: p,
						workflowRunId: P$3,
						workflowDeploymentId: Y.deploymentId,
						workflowName: y,
						workflowStartedAt: ti,
						requestId: x,
						rootRunId: oa(Y.attributes, P$3),
						stepId: e.correlationId,
						stepName: e.stepName,
						runSpecVersion: Y.specVersion,
						authoritativeAttempt: e.lazyStepInput !== void 0 || e.preclaimedStart !== void 0 ? 1 : lm(J.events, e.correlationId, {
							type: `ownedBy`,
							messageId: u.messageId
						}) + 1,
						stateContext: un?.stateContext,
						lazyStepInput: e.lazyStepInput,
						preclaimedStart: e.preclaimedStart,
						ownerMessageId: u.messageId,
						forceOptimisticStart: W,
						suppressOptimisticStart: ce$1,
						runReadyBarrier: ta$2,
						...r === 0 && (e.lazyStepInput !== void 0 || e.preclaimedStart !== void 0) && rt ? { latencyTracking: rt } : {},
						...at ? { resumeTracking: at } : {},
						...H && J.cursor ? { inlineDeltaSinceCursor: J.cursor } : {},
						replayRecoveryReporter: dt$1,
						onStartSettled: i
					}));
					aa.add(e.correlationId);
					let s = e.lazyStepInput !== void 0 || e.preclaimedStart !== void 0, D = H$1(P$3, e.correlationId, o, {
						logLevel: s ? `debug` : `warn`,
						retryPublishedUnderDispatchKeyAfter: n.track(e.correlationId)
					}).finally(() => aa.delete(e.correlationId));
					return t$4.track({
						correlationId: e.correlationId,
						stepName: e.stepName
					}, D, a), D;
				});
				for (let e of tn) e.catch(() => {});
				try {
					try {
						await Promise.all([B$3, v.deferredBatchWork]);
					} catch (e) {
						throw en = await t$4.settleAll(), e;
					}
					let e = await t$4.settle(dh);
					if (e.early) {
						hm.debug(`Inline step settled; replaying while sibling inline steps run`, {
							workflowRunId: P$3,
							loopIteration: q,
							settled: e.settled.length,
							running: t$4.size
						}), h$1?.setAttributes(fs(++sc)), J = $(J);
						continue;
					}
					en = e.settled, st = e.settled.map((e) => e.step);
					let n = uh(e.settled.map((e) => e.outcome));
					if (n) throw n.reason;
					for (let { outcome: t } of e.settled) ct.push(t.value);
				} catch (e) {
					if (it.is(e)) {
						let t = en.map((e) => e.outcome);
						if (await sa$1(lh(en)), ts(`inline-claim`, e, { allowDelta: !t.some((e) => e.status === `fulfilled` && (e.value.type === `completed` || e.value.type === `failed` || e.value.type === `retry`)) })) continue;
						let n = await rs$1(`inline-claim`, e);
						if (n.reinvoked) return n.result;
						throw n.error;
					}
					throw e;
				} finally {
					c$3.resume();
				}
				let nn = await rc(st, ct);
				if (nn.done) return nn.value;
				if (st.length === 1) {
					let e = ct[0];
					if (e.type === `completed` && e.inlineDelta) {
						ce(J, e.inlineDelta), it$1 = !e.inlineDelta.hasMore, J = e.inlineDelta.hasMore ? $(J) : {
							...J,
							type: `ready`
						};
						continue;
					}
				}
				J = $(J);
			} else {
				if (cn.is(i$1)) throw i$1;
				let e = i$1;
				if (it.is(i$1)) {
					if (ts(`replay-write`, i$1)) continue;
					let t = await rs$1(`replay-write`, i$1);
					if (t.reinvoked) return t.result;
					e = t.error;
				}
				if (ea$1(i$1)) throw w.warn(`Transient world error during replay; redelivering via queue instead of failing the run`, {
					errorName: i$1 instanceof Error ? i$1.name : `UnknownError`,
					errorMessage: i$1 instanceof Error ? i$1.message : String(i$1),
					deliveryAttempt: u.attempt
				}), i$1;
				let t, n = {};
				if (oe.is(i$1)) {
					let r = (B$4?.count ?? 0) + 1, a = F(), s = [...B$4?.eventIds ?? (B$4 ? [B$4.eventId] : []), i$1.eventId].slice(-(a + 1));
					if (n = {
						errorCode: c.REPLAY_DIVERGENCE,
						divergenceEventId: i$1.eventId,
						priorDivergenceEventId: B$4?.eventId,
						divergenceEventIds: s,
						divergenceCount: r,
						deliveryAttempt: u.attempt,
						maxRecoveryReplays: a,
						loopIteration: q,
						servedByRetainedSession: d$1,
						eventLogState: J.type,
						eventLogLength: J.type === `loadAll` ? void 0 : J.events.length,
						eventLogLastEventId: J.type === `loadAll` ? void 0 : J.events.at(-1)?.eventId,
						cursor: J.type === `ready` ? J.cursor ?? void 0 : J.type === `loadAfter` ? J.cursor : void 0,
						hasHookInput: H$2 !== void 0,
						hasWaitContinuation: ue !== void 0,
						isRecoveryReplay: B$4 !== void 0,
						setupSource: N?.setupSource
					}, r <= a) {
						w.warn(`Workflow replay diverged; queueing a recovery replay before declaring the event log corrupted`, {
							...n,
							errorMessage: i$1.message
						}), await eo(p, sr(y, l$2), {
							runId: P$3,
							traceCarrier: await C(),
							requestedAt: /* @__PURE__ */ new Date(),
							runSpecVersion: A$1,
							replayDivergence: {
								eventId: i$1.eventId,
								count: r,
								eventIds: s
							}
						});
						return;
					}
					t = {
						count: r,
						eventIds: s
					}, e = new ae(`Workflow replay diverged ${r} times after ${a} recovery replays; latest divergent event was ${i$1.eventId}; divergent event ids: ${s.join(`, `)}. Last divergence: ${i$1.message}`, { cause: i$1 });
				} else r$4 > 0 && dt$1.activate();
				let f = await cc(e), m = `unwrapped` in f ? f.unwrapped : e;
				m instanceof Error && h$1?.recordException?.(m);
				let E = f.name || us$1(m), ee = f.message, S = f.stack || fs$1(m);
				if (S) {
					let e = ie(y)?.moduleSpecifier || y;
					S = lt(S, e, ss);
				}
				let te = ta$1(m), T, _;
				hm.error(`Error while running workflow`, {
					...n,
					workflowRunId: P$3,
					errorCode: te,
					errorName: E,
					errorMessage: ee,
					errorStack: S,
					errorCause: r$1(m) || void 0
				}), types.isNativeError(m) && S && f1(m, S);
				try {
					await na$1(), T = await ln.value;
					let e = T;
					_ = await ac(m, {
						...rc$1(m),
						stack: S
					}, (t) => t_(t, P$3, e, globalThis, (Y?.specVersion ?? 0) >= 5), (e) => hm.warn(`Run error could not be serialized, recording it as plain errors`, {
						workflowRunId: P$3,
						message: ds$1(e)
					})), await ir$1({
						eventType: `run_failed`,
						specVersion: 8,
						eventData: {
							error: _,
							errorCode: te
						}
					}, {
						requestId: x,
						...t === void 0 ? {} : {
							replayDivergenceCount: t.count,
							...e$1(t.eventIds)
						}
					});
				} catch (e) {
					if (j.is(e) || P.is(e)) {
						hm.info(`Tried failing workflow run, but run has already finished.`, {
							workflowRunId: P$3,
							message: e.message
						});
						return;
					}
					if (di$1(e)) {
						hm.error(`Fatal world contract error while recording workflow failure`, {
							workflowRunId: P$3,
							errorCode: c.WORLD_CONTRACT_ERROR,
							error: e instanceof Error ? e.message : String(e)
						});
						return;
					}
					throw e;
				}
				await g_(p, Y ?? P$3, y, _, T, te), h$1?.setAttributes({
					...nr(`failed`),
					...as(te),
					...rs(E),
					...is(ee),
					...tf(E)
				}), await ac$1(`run_failed`);
				return;
			}
		}
	}
}
const ng = {
	countsTowardMaxDeliveries: () => !0,
	async writeMaxDeliveriesFailure(e, t, n, r) {
		return { run: (await e.events.create(t, {
			eventType: `run_failed`,
			specVersion: 8,
			eventData: n
		}, { requestId: r }))?.run };
	},
	runDelivery: async function(e) {
		let t = new um(), n = new eg();
		try {
			return await tg(e, t, n);
		} finally {
			try {
				await t.settleAll();
			} finally {
				n.releaseAll();
			}
		}
	}
};
let rg;
async function ig(e) {
	return e < 9 ? ng : rg ??= import("./_62.mjs").then((e) => e.spec9Orchestrator, (e) => {
		throw rg = void 0, e;
	});
}
function ag({ world: e, runInput: t, runId: n, runLogger: r }) {
	let i = t?.environment;
	if (!i) return !1;
	let a = e.getEnvironment?.();
	return !a || a === i ? !1 : (r.error(`Refusing to run this workflow: it was created in the "${i}" environment but this deployment runs in "${a}". Executing it here would create a second copy of the same run id in both environments — one pending forever, one running — so the queue message is being discarded without executing and without retrying. The client that called start() wrote the run to its own environment but addressed the queue message to a deployment in another one. Check that the environment that client authenticates as (WORKFLOW_VERCEL_ENV for CLI and CI clients, or the OIDC token's environment inside a deployment) matches the environment of the deployment it targets. The run it created is still pending in "${i}" and will not run.`, {
		workflowRunId: n,
		creatorEnvironment: i,
		currentEnvironment: a,
		pinnedDeploymentId: t?.deploymentId
	}), !0);
}
async function og({ world: e, runInput: t, runId: n, runLogger: r }) {
	let i = t?.deploymentId, a;
	if (i) {
		try {
			a = await e.getDeploymentId();
		} catch {
			return;
		}
		a && a !== i && r.error(`Queue message was delivered to a deployment it was not pinned to. The run was created targeting a different deployment, so this invocation may be replaying against code the run was not started on. Continuing — this is expected if the Workflow SDK version changed mid-run in local development, where the deployment id is derived from that version.`, {
			workflowRunId: n,
			pinnedDeploymentId: i,
			currentDeploymentId: a
		});
	}
}
function sg(e$3, t) {
	_(t?.basePath);
	let n$7 = `${t?.basePath ?? ``}/.well-known/workflow/v1/flow`, r = q(t?.namespace), i = J(`workflow`, r), a, s = 0, l = Date.now(), d = typeof t?.routeModuleBodyStartedAt == `number` ? l - t.routeModuleBodyStartedAt : void 0;
	return aa(async (f$1) => {
		s += 1;
		let m = a !== void 0, h = await um$1(`SERVER`);
		return em(`workflow.route.flow`, {
			kind: h,
			attributes: {
				..._s(`flow`),
				...ic$1(t1()),
				...ec(m),
				...tc(s),
				...nc(Date.now() - l),
				...d === void 0 ? {} : rc(d),
				...gd(f$1.method),
				..._d(n$7)
			}
		}, async (n$6) => {
			a ||= await em(`workflow.route.init`, async () => {
				let n$5 = await em(`workflow.route.get_world_handlers`, async () => W());
				return function(e$2) {
					if (e$2.queueAuthMode === void 0) {
						e(`@workflow/core//undeclaredQueueAuthModeWarning`, 1, () => ({ limit: p() })).limit((e) => {
							hm.warn(`This World declares no queueAuthMode, so the runtime does not authenticate deliveries to the flow route (POST /.well-known/workflow/v1/flow): a request from outside the app can start runs, fail a running one, or re-trigger its steps. Protect that route at the network edge. Declaring a queueAuthMode becomes required in Workflow SDK v6.`, { routesSinceLastLog: e });
						});
						return;
					}
					if (!am(e$2)) return;
					let t = process.env[im], n = e(`@workflow/core//queueAuthSettingLogs`, 1, () => ({
						off: p(),
						refusedOff: p(),
						unrecognized: p()
					}));
					if (om()) {
						if (P$1()) {
							n.refusedOff((e) => hm.error(`${im}=off is refused because dynamic workflows are enabled (WORKFLOW_EXPERIMENTAL_DYNAMIC_WORKFLOWS). Queue deliveries are still authenticated: a delivery that does not carry the app’s queue key is refused with a 401.`, { routesSinceLastLog: e }));
							return;
						}
						n.off((e) => hm.warn(`QUEUE DELIVERY AUTHENTICATION IS OFF (${im}=off). The workflow queue routes accept unauthenticated requests: anyone who can reach this server can start runs, fail a running one, or re-trigger its steps. Only use this for local development or on a trusted network.`, { routesSinceLastLog: e }));
					} else t !== void 0 && t.trim() !== `` && t.trim().toLowerCase() !== `on` && n.unrecognized((e) => hm.warn(`Unrecognized ${im} value "${t}"; expected "on" or "off". Queue deliveries stay authenticated.`, { routesSinceLastLog: e }));
				}(n$5), {
					handler: ((n$4) => n$4.createQueueHandler(i, f(n$4)(async (a, s, l) => {
						let d = Date.now();
						if (eu(s.queueName)) {
							let e = tu.safeParse(a);
							if (!e.success) {
								hm.error(`Dropping a malformed lock tick message`, { messageId: s.messageId });
								return;
							}
							await a1(n$4, e.data, s, { namespace: r });
							return;
						}
						let f = ur(a);
						if (f) {
							await ei(f, n$4.specVersion);
							return;
						}
						let m = cl.parse(a), { runId: h, traceCarrier: E, requestedAt: v, stepId: y$1, runInput: S, hookResumeTiming: te } = m, T = l1(te, y$1 === void 0 ? `inline` : `dispatched`);
						T && y$1 === void 0 && (T.consumerStartedAtMs = d), T && !Number.isFinite(T.consumerStartedAtMs) && (T = void 0);
						let _ = sp(E) ? E : void 0, { requestId: C } = s, b = s.queueName.slice(i.length), O = hm.forRun(h, b), A = y(), M, ne;
						try {
							if ((M = await nr$1(m)).requeueOn) {
								let { run: e, specVersion: t, requeueOn: n } = M;
								if (eo$1(e.status)) return;
								let r = {
									...tr(h),
									...eu$1(t)
								}, i = () => eo(n, s.queueName, {
									...m,
									runSpecVersion: t
								}, {
									deploymentId: e.deploymentId || void 0,
									specVersion: t
								});
								ne = n, await pm({
									workflowRunId: h,
									workflowName: b
								}, () => em(`workflow.route.forward_wake`, { attributes: r }, i)), O.info(`Forwarded an unstamped wake from an older SDK to the serialized queue`, { specVersion: t });
								return;
							}
						} catch (e) {
							let t = ne === void 0 && tt.is(e), n = t ? Math.min(A, 5) : A;
							if (s.attempt <= n) throw e;
							let r = ne ?? await W(), i = ne ? ar(e, ne) : ea$1(e);
							if (!K(m, r) || i) throw e;
							if (t) {
								O.warn(`The run of an unstamped wake was not found. Acknowledging the wake.`, { attempt: s.attempt });
								return;
							}
							let a = typeof e == `object` && e ? e.status ?? e.statusCode : void 0;
							O.error(`Could not route an unstamped wake within the delivery limit. The run is unchanged. Check the queue and re-enqueue the run if it is waiting for this wake.`, {
								attempt: s.attempt,
								phase: ne ? `forward` : `routing`,
								errorName: e instanceof Error ? e.name : `UnknownError`,
								...typeof a == `number` && Number.isInteger(a) ? { status: a } : {}
							});
							return;
						}
						let F;
						try {
							F = await ig(M.specVersion);
						} catch (e) {
							let t = s.attempt > A;
							if (O.error(t ? `Failed to load the orchestrator for spec version ${M.specVersion} after ${s.attempt} delivery attempts. The message is being acknowledged, and the run will remain in its current state until manually resolved. This points to a broken deployment bundle.` : `Failed to load the orchestrator for spec version ${M.specVersion}; retrying via queue redelivery (${s.attempt}/${A})`, {
								attempt: s.attempt,
								specVersion: M.specVersion,
								errorName: e instanceof Error ? e.name : `UnknownError`,
								errorMessage: e instanceof Error ? e.message : String(e),
								errorStack: e instanceof Error ? e.stack : void 0
							}), t) return;
							throw e;
						}
						if (s.attempt > A && F.countsTowardMaxDeliveries(m)) {
							let e = os$1(void 0, c.MAX_DELIVERIES_EXCEEDED);
							O.error(`Workflow handler exceeded max deliveries (${s.attempt}/${A})`, {
								attempt: s.attempt,
								errorCode: e.errorCode,
								errorAttribution: e.attribution
							});
							let t, n, i, a = /* @__PURE__ */ Error(`Max-deliveries failure of run "${h}" was refused by the in-band fence; redelivering to retry it`);
							try {
								let e = await W(), D = oo(e, h), l = new B(`Workflow exceeded maximum queue deliveries (${s.attempt}/${A})`);
								t = await D(), n = await t_(l, h, t);
								let u = await F.writeMaxDeliveriesFailure(e, h, {
									error: n,
									errorCode: c.MAX_DELIVERIES_EXCEEDED
								}, C, r);
								if (u === `superseded`) throw O.warn(`Max-deliveries failure refused by the in-band fence; retrying via queue redelivery`, { attempt: s.attempt }), a;
								i = u.run;
							} catch (e) {
								if (e === a) throw e;
								if (j.is(e) || P.is(e)) return;
								if (ea$1(e)) throw O.warn(`Transient error marking run as failed after max deliveries, retrying via queue redelivery`, {
									attempt: s.attempt,
									errorName: e instanceof Error ? e.name : `UnknownError`,
									errorMessage: e instanceof Error ? e.message : String(e)
								}), e;
								O.error(`Failed to mark run as failed after ${s.attempt} delivery attempts. A persistent error is preventing the run from being terminated. The run will remain in its current state until manually resolved. This is most likely due to a persistent outage of the workflow backend or a bug in the workflow runtime and should be reported to the Workflow team.`, {
									attempt: s.attempt,
									errorName: e instanceof Error ? e.name : `UnknownError`,
									errorMessage: e instanceof Error ? e.message : String(e),
									errorStack: e instanceof Error ? e.stack : void 0
								});
								return;
							}
							await g_(await W(), i ?? h, b, n, t, c.MAX_DELIVERIES_EXCEEDED);
							return;
						}
						let I = op(), L = () => cp(I, _), re = await lp(I, _), R = new o1(), ie = I === `continuous` ? _ : void 0, ae = await um$1(`CONSUMER`);
						return await fp(ie, async () => await pm({
							workflowRunId: h,
							workflowName: b
						}, async () => {
							let n$3 = await em(`workflow.route.get_world`, async () => W());
							if (!ag({
								world: n$3,
								runInput: S,
								runId: h,
								runLogger: O
							})) return await og({
								world: n$3,
								runInput: S,
								runId: h,
								runLogger: O
							}), em(`workflow.execute ${n(b)}`, {
								kind: ae,
								links: re
							}, async (i) => (i?.setAttributes({
								..._n(b),
								...er(`execute_v2`),
								...cl$1(`vercel-queue`),
								...ll(s.queueName),
								...ul(s.messageId),
								...dl(`process`),
								...io({ requestedAt: v }),
								...tr(h),
								...li(!!_),
								...ha(I),
								...eu$1(M.specVersion),
								...po(s.attempt),
								...s.deliveryCount === void 0 ? {} : mo(s.deliveryCount)
							}), F.runDelivery({
								message: m,
								metadata: s,
								activity: l,
								workflowCode: e$3,
								namespace: r,
								world: n$3,
								span: i,
								runLogger: O,
								workflowName: b,
								requestId: C,
								resumeTracking: T,
								nextTraceCarrier: L,
								replayBudget: R,
								prefetchedRun: M.run,
								runSpecVersion: M.specVersion,
								quickjsBaseline: t?.quickjsBaseline,
								loadAsset: t?.loadAsset
							})));
						}));
					})))(n$5),
					world: n$5,
					logQueueAuthRefusal: () => e(`@workflow/core//queueAuthRefusalLog`, 1, () => ({ limit: p() })).limit((e) => {
						hm.warn(`Refused a queue delivery with a 401: it did not carry the app’s current queue key. No run was touched. Right after the app, the CLI or a script starts, this is expected: it wrote a new key, and the sender reloads it and retries on its own. If refusals persist, the sender cannot get the app’s key (another data directory, user or release); only then, and on a trusted network only, set ${im}=off on this app.`, { refusedSinceLastLog: e });
					})
				};
			});
			let s = await sm(a.world, f$1);
			if (s) return a.logQueueAuthRefusal(), om$1({
				world: k(),
				route: "/.well-known/workflow/v1/flow",
				reason: s.reason
			}), n$6?.setAttributes(ef(s.response.status)), s.response;
			let l = await a.handler(f$1);
			return l instanceof Response && n$6?.setAttributes(ef(l.status)), l;
		});
	});
}
const log$23 = createLogger(`harness.instrumentation-runtime-context`);
function snapshotInstrumentationRuntimeContext(e) {
	let t = e?.get(AuthKey) ?? null;
	return {
		channel: snapshotForInstrumentation(e?.get(ChannelInstrumentationKey), `channel.instrumentation`),
		currentAuth: snapshotForInstrumentation(t, `session.auth.current`) ?? null,
		initiatorAuth: snapshotForInstrumentation(e?.get(InitiatorAuthKey) ?? t, `session.auth.initiator`) ?? null,
		parent: snapshotForInstrumentation(e?.get(ParentSessionKey), `session.parent`)
	};
}
function buildTelemetryRuntimeContext(e) {
	if (e.providerResolvers !== void 0 && e.providerResolvers.length > 0) {
		if (e.emissionState.runId === void 0) log$23.warn(`cannot resolve instrumentation context without a model run`);
		else return {
			...function(e) {
				let t = e.providerResolvers;
				if (t === void 0 || t.length === 0) return;
				let n = {};
				let r = !1;
				for (let i of t) {
					let t = `provider.runtimeContext`;
					let a = resolveInstrumentationProjection({
						invoke: () => {
							let t = buildInstrumentationModelStartedInput(e);
							return i(t);
						},
						log: log$23,
						source: t
					});
					if (a === void 0) continue;
					let o = filterAuthoredRuntimeContext(a, t);
					o !== void 0 && (Object.assign(n, o), r = !0);
				}
				return r ? n : void 0;
			}(e),
			"eve.environment": e.environment
		};
	}
}
function buildInstrumentationModelStartedInput(e) {
	let t = e.context ?? snapshotInstrumentationRuntimeContext(contextStorage.getStore());
	let n = t.channel;
	let r;
	return {
		channel: {
			kind: normalizeInstrumentationChannelKind(n?.kind),
			metadata: snapshotForInstrumentation(n?.metadata, `channel.metadata`) ?? {}
		},
		get modelInput() {
			return r === void 0 && (r = e.capturesContent && e.modelInput !== void 0 ? snapshotPlainValue(e.modelInput, /* @__PURE__ */ new WeakMap(), !0) : {
				instructions: void 0,
				messages: []
			}), r;
		},
		session: {
			auth: {
				current: snapshotForInstrumentation(t.currentAuth, `session.auth.current`) ?? null,
				initiator: snapshotForInstrumentation(t.initiatorAuth, `session.auth.initiator`) ?? null
			},
			id: e.session.sessionId,
			parent: snapshotForInstrumentation(t.parent, `session.parent`)
		},
		run: {
			id: e.emissionState.runId,
			attempt: e.attempt
		},
		turn: e.emissionState.turnId === void 0 ? void 0 : {
			id: e.emissionState.turnId,
			sequence: e.emissionState.sequence
		}
	};
}
function filterAuthoredRuntimeContext(e, t) {
	let n = {};
	for (let [r, i] of Object.entries(e)) r.startsWith(`eve.`) ? log$23.warn(`ignoring reserved instrumentation runtime context key`, {
		key: r,
		source: t
	}) : n[r] = i;
	return Object.keys(n).length > 0 ? n : void 0;
}
function snapshotForInstrumentation(e, t) {
	if (e !== void 0) try {
		return parseJsonValue(e);
	} catch (e) {
		log$23.warn(`dropping non-serializable instrumentation snapshot`, {
			error: formatError(e),
			source: t
		});
	}
}
function deliveryEvent(e, t, n) {
	if (e.type !== `delivery.consumed` && e.type !== `delivery.settled`) return;
	let { deliveryId: r, turnId: i } = e.data;
	let a = channelDeliveryIdempotencyKey(n.sessionId, r);
	if (e.type === `delivery.settled`) return {
		...e.data,
		idempotencyKey: a,
		sessionId: n.sessionId,
		type: e.type
	};
	let o = n.deliveryInput;
	let s = o?.deliveryMetadata?.find((e) => e.deliveryId === r);
	let c = t?.get(ChannelDeliveryKey);
	let l = s ?? (c?.deliveryId === r ? c : void 0);
	let u = s === void 0 ? void 0 : o?.payloads[s.payloadIndex];
	return {
		agentName: n.agentName,
		deliveryId: r,
		delivery: l === void 0 ? void 0 : {
			channelAudience: n.channelAudience,
			channelKind: l.channelKind,
			channelName: l.channelName,
			deliveryId: r,
			requestId: l.requestId,
			requestTraceContext: l.requestTraceContext
		},
		idempotencyKey: a,
		input: n.hooks?.capturesInputs || n.hooks?.capturesContent ? u === void 0 ? { message: e.data.parts } : {
			context: u.context,
			message: u.message,
			outputSchema: u.outputSchema,
			answers: u.answers?.map(({ optionId: e, text: t }) => ({
				optionId: e,
				text: t
			}))
		} : void 0,
		rootSessionId: n.rootSessionId ?? n.sessionId,
		sessionId: n.sessionId,
		traceSeed: t?.get(SessionTraceSeedKey),
		traceSessionId: n.traceSessionId,
		turnId: i,
		type: `delivery.consumed`
	};
}
const RuntimeActionSettlementTimesKey = new ContextKey(`eve.harness.runtimeActionSettlementTimes`);
function attemptScopeOf(e, { runId: t, attempt: n, stepIndex: r, turnId: i }) {
	return instrumentationScope({
		runId: t,
		attempt: n,
		channelAudience: e.channelAudience,
		functionId: e.functionId,
		rootSessionId: e.rootSessionId,
		sessionId: e.sessionId,
		traceSessionId: e.traceSessionId,
		turnId: i
	}, r);
}
function createInstrumentationHandleEvent(e) {
	if (e.hooks === void 0) return e.handleEvent;
	if (e.handleEvent === void 0) return;
	let { handleEvent: t, hooks: n } = e;
	return async (r, i) => {
		let a = Date.now();
		let o = contextStorage.getStore();
		let s = o === void 0 ? void 0 : enteredView(o);
		let c;
		try {
			await t(r, i);
		} catch (e) {
			if (!isTurnCancellation(e) || s === void 0 || o === void 0 || currentView(o).position <= s.position) throw e;
			c = { error: e };
		}
		let l = eventsOf(r);
		let u = s !== void 0 && l.some((e) => isTerminalType(e.type)) ? cascade(s, l) : l;
		let d = s === void 0 ? void 0 : copyView(s);
		if (d !== void 0) for (let e of u) foldReceivedEvent(d, {
			...e,
			meta: { endOfLine: !1 }
		});
		let f = n.capturesInputs ?? n.capturesContent ?? !1;
		let p = n.capturesOutputs ?? n.capturesContent ?? !1;
		let m = {
			attemptScope: (t) => attemptScopeOf(e, t),
			turnScope: (t) => turnScope({
				channelAudience: e.channelAudience,
				functionId: e.functionId,
				rootSessionId: e.rootSessionId,
				sessionId: e.sessionId,
				traceSessionId: e.traceSessionId,
				turnId: t
			}),
			capturesInputs: f,
			capturesOutputs: p,
			capturesPrincipalIds: f && p && shouldCaptureInstrumentationContent({
				audience: normalizeChannelAudience(e.channelAudience),
				environment: e.environment ?? `production`
			}),
			settledAtMs: o?.get(RuntimeActionSettlementTimesKey),
			startedAtMs: a,
			view: d ?? (o === void 0 ? void 0 : currentView(o))
		};
		for (let t of u) {
			if (e.relayed === !0 && !t.type.startsWith(`interaction.`)) continue;
			let r = deliveryEvent(t, o, e);
			r !== void 0 && await n.publish(Object.freeze(r));
			for (let r of instrumentationEventsOf(t, m, e)) await n.publish(Object.freeze(r));
		}
		if (c !== void 0) throw c.error;
	};
}
function instrumentationEventsOf(e, t, n) {
	let { sessionId: r } = n;
	let i = sessionIdempotencyKey(r);
	switch (e.type) {
		case `session.started`: return [{
			agentName: n.agentName,
			channelAudience: n.channelAudience,
			channelKind: n.channelKind,
			idempotencyKey: i,
			parentLineage: n.parentLineage,
			parentTraceContext: n.parentTraceContext,
			rootSessionId: n.rootSessionId ?? r,
			traceSessionId: n.traceSessionId,
			scheduleId: n.scheduleId,
			sessionId: r,
			title: n.title,
			type: `session.started`
		}];
		case `session.ended`: {
			let { cause: n } = e.data;
			let a = n !== void 0 && `turnId` in n ? n.turnId : latestTurnId(t.view);
			let { outcome: o } = e.data;
			return [{
				error: o === `failed` ? Error(e.data.error?.message ?? `The session failed.`) : void 0,
				errorCode: o === `failed` ? e.data.error?.code : void 0,
				idempotencyKey: i,
				outcome: o,
				sessionId: r,
				turnId: a,
				type: `session.ended`
			}];
		}
		case `turn.started`: return [{
			idempotencyKey: turnIdempotencyKey(r, e.data.turnId),
			parentLineage: n.parentLineage,
			parentTraceContext: n.parentTraceContext,
			rootSessionId: n.rootSessionId ?? r,
			traceSessionId: n.traceSessionId,
			sequence: turnSequence(e.data.turnId),
			sessionId: r,
			turnId: e.data.turnId,
			type: `turn.started`
		}];
		case `turn.settled`: {
			let { outcome: i, turnId: a } = e.data;
			let o = t.view === void 0 ? void 0 : Object.values(t.view.runs).filter((e) => `turnId` in e.owner && e.owner.turnId === a).length;
			let s = t.view === void 0 ? void 0 : Object.values(t.view.calls).filter((e) => callTurn(t.view, e) === a).length;
			return [{
				error: i === `failed` ? Error(e.data.error?.message ?? `The turn failed.`) : void 0,
				errorCode: i === `failed` ? e.data.error?.code : void 0,
				idempotencyKey: turnIdempotencyKey(r, a),
				outcome: i,
				...n.parentLineage === void 0 && n.scheduleOccurrenceId !== void 0 && { scheduleOccurrenceId: n.scheduleOccurrenceId },
				sessionId: r,
				...o !== void 0 && { steps: o },
				...s !== void 0 && { toolCalls: s },
				turnId: a,
				type: `turn.settled`
			}];
		}
		case `model.retried`: {
			let n = runAttempt(t, e.data.runId);
			return n === void 0 ? [] : [{
				error: Error(e.data.error.message),
				errorCode: e.data.error.code,
				idempotencyKey: attemptIdempotencyKey(n),
				scope: n,
				type: `model.retried`
			}];
		}
		case `model.settled`: {
			let n = runAttempt(t, e.data.runId);
			if (n === void 0) return [];
			let { error: r, outcome: i } = e.data;
			let a = attemptIdempotencyKey(n);
			let o = i === `interrupted` && n.turnId !== void 0 && t.view?.turns[n.turnId]?.outcome === `cancelled`;
			return [{
				error: r === void 0 ? void 0 : Error(r.message),
				errorCode: r?.code ?? interruptedTurnErrorCode(t, n.turnId, i),
				idempotencyKey: a,
				scope: n,
				outcome: o ? `cancelled` : i,
				type: `model.settled`
			}];
		}
		case `call.requested`: {
			let i = t.view?.calls[e.data.callId];
			let a = i === void 0 ? void 0 : runAttempt(t, callRun(t.view, i));
			if (a === void 0) return [];
			let { callId: o, capability: s, owner: c } = e.data;
			let l = s.name;
			return [{
				callId: o,
				...`callId` in c && { ownerCallId: c.callId },
				frameworkTool: s.kind === `skill` || n.isFrameworkTool?.(l) === !0,
				idempotencyKey: actionIdempotencyKey(r, a.turnId, o),
				input: t.capturesInputs ? e.data.input : void 0,
				capability: s,
				scope: a,
				startedAtMs: t.startedAtMs,
				toolName: l,
				type: `call.requested`
			}];
		}
		case `call.settled`: {
			let { callId: n, outcome: i } = e.data;
			let a = t.view?.calls[n];
			let o = a === void 0 ? void 0 : runAttempt(t, callRun(t.view, a));
			if (o === void 0) return [];
			let s = actionIdempotencyKey(r, o.turnId, n);
			let c = i === `completed` ? e.data.output : void 0;
			let l = i === `completed` ? void 0 : e.data.error === void 0 ? e.data.output : Object.assign(Error(e.data.error.message), {
				code: e.data.error.code,
				name: e.data.error.name ?? `Error`
			});
			return [{
				acceptedAtMs: t.settledAtMs?.[n],
				cause: e.data.cause,
				error: t.capturesOutputs ? l : void 0,
				errorCode: e.data.error?.code ?? interruptedTurnErrorCode(t, o.turnId, i),
				idempotencyKey: s,
				outcome: i,
				reason: e.data.reason,
				output: t.capturesOutputs ? c : void 0,
				scope: o,
				type: `call.settled`,
				taskId: a?.taskId,
				usage: a?.usage
			}];
		}
		case `interaction.opened`: {
			let n = t.view?.interactions[e.data.interactionId];
			let i = n === void 0 ? void 0 : interactionAttempt(t, n);
			if (n === void 0 || i === void 0 || askedByChildSession(t.view, n)) return [];
			let { request: a } = n;
			let o = askedCall(t.view, n);
			return [{
				call: o === void 0 ? void 0 : {
					callId: o.callId,
					name: o.name
				},
				idempotencyKey: inputIdempotencyKey(r, i.turnId, n.interactionId),
				interactionId: n.interactionId,
				kind: a.kind,
				request: t.capturesOutputs ? {
					allowFreeform: a.allowFreeform,
					display: a.display,
					options: a.options,
					prompt: a.prompt,
					title: a.title
				} : void 0,
				scope: i,
				signIn: a.signIn === void 0 ? void 0 : { name: a.signIn.name },
				type: `interaction.opened`
			}];
		}
		case `interaction.settled`: {
			let n = t.view?.interactions[e.data.interactionId];
			let i = n === void 0 ? void 0 : interactionAttempt(t, n);
			if (n === void 0 || i === void 0 || askedByChildSession(t.view, n)) return [];
			let a = decidingAnswer(n);
			return [{
				answer: !t.capturesInputs || a === void 0 ? void 0 : {
					optionId: a.optionId,
					text: a.text
				},
				idempotencyKey: inputIdempotencyKey(r, i.turnId, n.interactionId),
				interactionId: n.interactionId,
				kind: n.request.kind,
				outcome: e.data.outcome,
				reason: authorizationReasonCode(e.data.reason),
				responder: responderSummary(t.view, e.data.cause, t.capturesPrincipalIds),
				scope: i,
				type: `interaction.settled`
			}];
		}
		default: return [];
	}
}
function responderSummary(e, t, n) {
	if (t === void 0 || !(`responseId` in t)) return;
	let r = responderOf(e, t.responseId);
	return r === void 0 ? void 0 : instrumentationPrincipal(r.type, n ? r.id : void 0);
}
function runAttempt(e, t) {
	let n = t === void 0 ? void 0 : e.view?.runs[t];
	if (n?.attempt === void 0) return;
	let r = runTurn(e.view, n.runId);
	return e.attemptScope({
		runId: n.runId,
		attempt: n.attempt,
		stepIndex: n.step,
		turnId: r
	});
}
function askedByChildSession(e, t) {
	let { origin: n, subject: r } = t;
	return n === void 0 ? !1 : (`callId` in r ? e.calls[r.callId] : void 0)?.capability.kind === `agent` || n.sessionId in e.children;
}
function interactionAttempt(e, t) {
	let n = e.view;
	let { subject: r } = t;
	if (`callId` in r) {
		let t = n.calls[r.callId];
		return t === void 0 ? void 0 : runAttempt(e, callRun(n, t));
	}
	if (`taskId` in r) {
		let t = n.tasks[r.taskId];
		let i = t === void 0 ? void 0 : n.calls[t.startedBy.callId];
		return i === void 0 ? void 0 : runAttempt(e, callRun(n, i));
	}
	if (!(`turnId` in r)) return;
	let i = Object.values(n.runs).filter((e) => e.attempt !== void 0 && runTurn(n, e.runId) === r.turnId);
	return i.length === 0 ? e.turnScope(r.turnId) : runAttempt(e, i.at(-1)?.runId);
}
function latestTurnId(e) {
	return (e === void 0 ? [] : Object.keys(e.turns)).at(-1);
}
function interruptedTurnErrorCode(e, t, n) {
	if (n !== `interrupted` || t === void 0) return;
	let r = e.view?.turns[t];
	return r?.outcome === `failed` ? r.error?.code : void 0;
}
function turnSequence(e) {
	let t = /^turn_(\d+)$/.exec(e);
	return t === null ? 0 : Number(t[1]);
}
const log$22 = createLogger(`harness.prepare-trace-context`);
async function prepareTurnTraceContext(e) {
	let t;
	let { channelAudience: n, channelKind: r, channelType: i, traceSeed: a, ...o } = e.session;
	if (!e.sessionStarted && e.instrumentation?.prepareSessionTrace !== void 0) try {
		t = await e.instrumentation.prepareSessionTrace({
			...o,
			channelAudience: n,
			channelKind: r,
			channelType: i,
			idempotencyKey: sessionIdempotencyKey(o.sessionId),
			traceSeed: a,
			type: `session.started`
		});
	} catch (e) {
		warn(`session.started`, e);
	}
	if (e.turnId !== void 0 && e.instrumentation?.prepareTurnTrace !== void 0) try {
		t = await e.instrumentation.prepareTurnTrace({
			...o,
			...e.principals,
			idempotencyKey: turnIdempotencyKey(o.sessionId, e.turnId),
			sequence: e.sequence,
			turnId: e.turnId,
			type: `turn.started`
		});
	} catch (e) {
		warn(`turn.started`, e);
	}
	return a === void 0 && t?.decision !== void 0 && contextStorage.getStore()?.set(SessionTraceSeedKey, t), e.traceContext ?? t;
}
function warn(e, t) {
	log$22.warn(`instrumentation trace preparation failed`, {
		boundary: e,
		error: formatError(t)
	});
}
const TURN_TRACE_STATE_KEY = `eve.harness.turnTrace`;
function bindInstrumentationRuntime(e, t, n) {
	let r = {
		...n,
		traceSessionId: resolveTraceRootSessionId(t, n.sessionId)
	};
	if (readConversationId(t.get(ConversationIdKey)) === void 0 && t.set(ConversationIdKey, t.get(ParentSessionKey)?.rootSessionId ?? r.rootSessionId), e === void 0) return;
	let i;
	let a = e.hooks;
	let o = r.traceSessionId;
	let readSessionContext = () => {
		let e = readInstrumentationSessionContext(contextStorage.getStore() ?? t);
		return {
			...e,
			rootSessionId: e.parent?.rootSessionId ?? r.rootSessionId,
			traceSessionId: o
		};
	};
	let bindHooks = (e) => a.forTrace?.({
		agentName: r.agentName,
		...e.conversation
	}, { ceiling: e.forwardedTracePolicy?.ceiling }) ?? a;
	let captureExecutionRuntime = () => {
		let t = e.otelSettings;
		return {
			ownsAgentSpans: e.ownsAgentSpans === !0,
			otelSettings: t,
			runtimeContextResolvers: e.runtimeContextResolvers,
			tracer: t === void 0 ? void 0 : trace.getTracer(`eve`)
		};
	};
	let preparePreamble = (t, n) => prepareTurnTraceContext({
		...t,
		instrumentation: e,
		principals: n.principals,
		session: {
			agentName: r.agentName,
			channelAudience: n.conversation.audience,
			channelKind: n.conversation.channel.kind,
			channelType: n.instrumentation?.channelType,
			parentLineage: n.parentLineage,
			parentTraceContext: n.parentTraceContext,
			rootSessionId: n.rootSessionId,
			traceSessionId: n.traceSessionId,
			scheduleId: n.scheduleId,
			sessionId: r.sessionId,
			title: n.title,
			traceSeed: n.traceSeed
		}
	});
	let s = e.memoryOperations === !0 ? createMemoryInstrumentation({
		resolveContext: () => {
			let e = readSessionContext();
			return {
				hooks: bindHooks(e),
				rootSessionId: e.rootSessionId,
				traceSessionId: e.traceSessionId
			};
		},
		runInContext: e.runInContext,
		sessionId: r.sessionId
	}) : void 0;
	return {
		prepareDelivery: (e) => {
			i = e;
		},
		createHandleEvent: (e) => {
			let t = readSessionContext();
			return createInstrumentationHandleEvent({
				agentName: r.agentName,
				channelAudience: t.conversation.audience,
				channelKind: t.conversation.channel.kind,
				environment: t.conversation.environment,
				functionId: captureExecutionRuntime().otelSettings?.functionId ?? r.agentName,
				handleEvent: e.handleEvent,
				deliveryInput: i,
				hooks: bindHooks(t),
				relayed: e.relayed,
				rootSessionId: t.rootSessionId,
				traceSessionId: t.traceSessionId,
				parentLineage: t.parentLineage,
				parentTraceContext: t.parentTraceContext,
				scheduleId: t.scheduleId,
				scheduleOccurrenceId: t.scheduleOccurrenceId,
				sessionId: r.sessionId,
				title: t.title
			});
		},
		flush: e.forceFlush,
		memory: s,
		prepareExecution: () => {
			let t = captureExecutionRuntime();
			return {
				installAiSdkWarningLogger: ensureAiSdkWarningLogger,
				runStep: async (n, a) => {
					let o = readSessionContext();
					let s = bindHooks(o);
					let c = t.otelSettings;
					c !== void 0 && !t.ownsAgentSpans && await ensureOtelIntegration();
					let { createAiSdkHookBridge: l } = await import("./_48.mjs");
					let u = resolveInstrumentationTraceDecision(c, r.agentName, o.conversation, o.traceSeed, readSessionTraceDecision(o.context, r.sessionId));
					let d = t.tracer;
					let f = {
						"eve.environment": n.environment,
						"eve.session.id": n.session.sessionId,
						"eve.version": n.eveVersion
					};
					let p = c?.functionId ?? r.agentName;
					p && (f[`ai.telemetry.functionId`] = p);
					let m = d !== void 0 && !t.ownsAgentSpans && u?.action !== `drop` && n.hasInput ? d.startSpan(`ai.eve.turn`, { attributes: f }) : void 0;
					let h = m?.spanContext();
					let g = h === void 0 ? n.session : {
						...n.session,
						state: {
							...n.session.state,
							[TURN_TRACE_STATE_KEY]: {
								spanId: h.spanId,
								traceFlags: h.traceFlags,
								traceId: h.traceId
							}
						}
					};
					let _ = m === void 0 ? void 0 : trace.setSpan(context.active(), m);
					if (_ === void 0 && d !== void 0) {
						let e = n.session.state?.[TURN_TRACE_STATE_KEY];
						e !== void 0 && (_ = trace.setSpan(context.active(), trace.wrapSpanContext({
							...e,
							isRemote: !0
						})));
					}
					let v = readSessionContext();
					let y = snapshotInstrumentationRuntimeContext(v.context);
					let b = v.conversation;
					let x = b.audience;
					let S = resolveDefaultContentCapture(v);
					let C = u === void 0 ? u : applyLiveDeliveryAudienceCeiling(u, x, v.forwardedTracePolicy, b.environment);
					let w = C === void 0 ? S.recordInputs : C.action === `record` && C.recordInputs;
					let T$1 = u?.action === `drop`;
					let E = {
						recordInputs: !T$1 && (C?.action === `record` ? C.recordInputs : S.recordInputs),
						recordOutputs: !T$1 && (C?.action === `record` ? C.recordOutputs : S.recordOutputs)
					};
					let D = shouldSuppressGatewayTranscripts(E);
					let telemetry = (e) => {
						if (c === void 0 && e.bridgeIntegration === void 0) return fallbackTelemetryForContentCapture(E);
						let n = {};
						for (let t of Object.keys(e.runtimeContext ?? {})) n[t] = !0;
						let i = c !== void 0 && !(E.recordInputs && E.recordOutputs);
						let integrations = () => getRegisteredTelemetryIntegrations({
							...t.ownsAgentSpans ? { excludeEveOtelIntegration: !0 } : void 0,
							sanitizeEveOtelErrors: i
						});
						return {
							functionId: c?.functionId ?? r.agentName,
							includeRuntimeContext: n,
							integrations: e.bridgeIntegration === void 0 ? i ? [...integrations()] : void 0 : [e.bridgeIntegration, ...integrations()],
							isEnabled: !0,
							recordInputs: E.recordInputs,
							recordOutputs: E.recordOutputs
						};
					};
					let O = {
						channelAudience: x,
						functionId: c?.functionId ?? r.agentName,
						rootSessionId: v.rootSessionId,
						sessionId: r.sessionId,
						traceSessionId: v.traceSessionId
					};
					let run = () => {
						var n;
						return a({
							gatewayTraceContextHeaders: createGatewayTraceContextHeaders,
							suppressGatewayTranscripts: D,
							createHandleEvent: (e) => createInstrumentationHandleEvent({
								...e,
								...O,
								deliveryInput: i,
								agentName: r.agentName,
								channelKind: b.channel.kind,
								environment: b.environment,
								hooks: s,
								parentLineage: v.parentLineage,
								parentTraceContext: v.parentTraceContext,
								scheduleId: v.scheduleId,
								scheduleOccurrenceId: v.scheduleOccurrenceId,
								title: v.title
							}),
							prepareAttempt: (t) => {
								let n = attemptScopeOf(O, t);
								let r = /* @__PURE__ */ new Map();
								let i = /* @__PURE__ */ new Map();
								let a = l(n, s, e.runInContext, t.runtimeContext, t.isFrameworkTool, {
									callStart: (e) => {
										let t = r.get(e);
										return r.delete(e), t;
									},
									callEnd: (e) => {
										let t = i.get(e);
										return i.delete(e), t;
									}
								});
								return {
									onLanguageModelCallStart: (e) => {
										(s.capturesInputs ?? s.capturesContent) && r.set(e.callId, {
											instructions: e.instructions,
											messages: e.messages,
											tools: e.tools
										});
									},
									onLanguageModelCallEnd: (e) => {
										let t = s.capturesOutputs ?? s.capturesContent;
										(t || e.providerMetadata !== void 0) && i.set(e.callId, {
											...t ? { content: e.content } : void 0,
											providerMetadata: e.providerMetadata
										});
									},
									telemetry: telemetry({
										bridgeIntegration: a,
										runtimeContext: t.runtimeContext
									})
								};
							},
							preparePreamble: (e) => preparePreamble(e, v),
							recordError: (e) => {
								m !== void 0 && recordErrorOnSpan(m, e);
							},
							resolveRuntimeContext: (e) => buildTelemetryRuntimeContext({
								...e,
								capturesContent: w,
								context: y,
								providerResolvers: t.runtimeContextResolvers
							}),
							session: g,
							setTurnId: (e) => m?.setAttribute(`eve.turn.id`, e),
							traceContext: h === void 0 || (n = h, !(/^[0-9a-f]{32}$/u.test(n.traceId) && n.traceId !== `00000000000000000000000000000000` && /^[0-9a-f]{16}$/u.test(n.spanId) && n.spanId !== `0000000000000000`)) ? void 0 : {
								spanId: h.spanId,
								traceFlags: h.traceFlags,
								traceId: h.traceId
							}
						});
					};
					try {
						return await context.with(T(_ ?? context.active(), {
							emit: !0,
							recordInputs: E.recordInputs,
							recordOutputs: E.recordOutputs
						}), run);
					} finally {
						m?.end(), m = void 0;
					}
				}
			};
		},
		preparePreamble: (e) => preparePreamble(e, readSessionContext())
	};
}
function bindSessionInstrumentation(e) {
	let t = {
		agentName: e.agentName,
		rootSessionId: e.rootSessionId,
		traceSessionId: resolveTraceRootSessionId(e.ctx, e.sessionId),
		sessionId: e.sessionId
	};
	let n = bindInstrumentationRuntime(getInstrumentationRuntime(), e.ctx, t);
	return n === void 0 ? {
		createHandleEvent: ({ handleEvent: e }) => e,
		flush: () => Promise.resolve(),
		memory: void 0,
		prepareDelivery: () => {},
		prepareExecution: () => function(e) {
			return {
				installAiSdkWarningLogger: () => {},
				runStep: async (t, n) => {
					let r = readInstrumentationSessionContext(e);
					let i = resolveDefaultContentCapture(r);
					let a = shouldSuppressGatewayTranscripts(i);
					let o = fallbackTelemetryForContentCapture(i);
					return n({
						suppressGatewayTranscripts: a,
						createHandleEvent: ({ handleEvent: e }) => e,
						prepareAttempt: () => ({
							onLanguageModelCallStart: () => {},
							onLanguageModelCallEnd: () => {},
							telemetry: o
						}),
						preparePreamble: () => Promise.resolve(void 0),
						recordError: () => {},
						resolveRuntimeContext: () => void 0,
						session: t.session,
						setTurnId: () => {}
					});
				}
			};
		}(e.ctx),
		preparePreamble: () => Promise.resolve(void 0)
	} : n;
}
installWorkflowHost();
async function __builtin_response_array_buffer() {
	return await this.arrayBuffer();
}
async function __builtin_response_json() {
	return await this.json();
}
async function __builtin_response_text() {
	return await this.text();
}
const EVE_UNSUPPORTED_WORLD_WARNED = Symbol.for(`@workflow/setAttributes//unsupportedWorldWarned`);
function formatUnknownError(e) {
	return e instanceof Error ? e.stack ?? `${e.name}: ${e.message}` : String(e);
}
async function __builtin_set_attributes(e, t) {
	if (e.length === 0) return;
	let n = globalThis;
	let r = n[Symbol.for(`WORKFLOW_STEP_CONTEXT_STORAGE`)]?.getStore?.();
	let i = typeof r?.stepMetadata?.attempt == `number` ? r.stepMetadata.attempt : 3;
	let a = n[Symbol.for(`@workflow/world//cache`)];
	if (typeof a?.runs?.experimentalSetAttributes != `function`) {
		if (n[EVE_UNSUPPORTED_WORLD_WARNED] !== !0) {
			n[EVE_UNSUPPORTED_WORLD_WARNED] = !0;
			let e = a?.name === void 0 ? `` : ` (${a.name})`;
			console.warn(`[eve] setAttributes: the current world implementation${e} does not implement experimentalSetAttributes; this call (and any subsequent setAttributes calls in this process) is a no-op. Attributes will become available once the world adapter adds support.`);
		}
	} else try {
		let n = r?.workflowMetadata?.workflowRunId;
		if (n === void 0) throw Error(`__builtin_set_attributes: no workflow run id available in step context`);
		await a.runs.experimentalSetAttributes(n, e, t);
	} catch (e) {
		if (i < 3) throw e;
		console.error(`[eve] setAttributes: failed to post tags after 3 attempts; dropping the internal attribute write. ${formatUnknownError(e)}`);
	}
}
__builtin_set_attributes.maxRetries = 2;
c$1("__builtin_response_array_buffer", __builtin_response_array_buffer);
c$1("__builtin_response_json", __builtin_response_json);
c$1("__builtin_response_text", __builtin_response_text);
c$1("__builtin_set_attributes", __builtin_set_attributes);
async function completeLegacyDriverStep(e) {
	let t = e.sessionWritable.getWriter();
	try {
		await t.close();
	} finally {
		t.releaseLock();
	}
	try {
		await ot(e.completionToken, {
			kind: `turn-result`,
			action: {
				kind: `done`,
				...e.result,
				serializedContext: e.serializedContext,
				sessionState: {
					...e.sessionState,
					snapshot: {
						version: 1,
						session: {
							...e.sessionState.snapshot.session,
							history: e.history
						}
					}
				}
			}
		});
	} catch (e) {
		if (!A.is(e)) throw e;
	}
}
c$1("step//eve@1.30.0//completeLegacyDriverStep", completeLegacyDriverStep);
function mintSubagentContinuationToken(e) {
	return `subagent:${e ?? crypto.randomUUID()}`;
}
function projectToDurableSession(e) {
	let t = e.compaction;
	return {
		continuationToken: e.continuationToken,
		sessionId: e.sessionId,
		...Object.values(t).some((e) => e !== void 0) && { compaction: t },
		...e.rootSessionId !== void 0 && { rootSessionId: e.rootSessionId },
		...e.outputSchema !== void 0 && { outputSchema: e.outputSchema },
		...e.sandboxState !== void 0 && { sandboxState: e.sandboxState },
		...e.state !== void 0 && { state: e.state }
	};
}
function hydrateDurableSession(e) {
	let { compaction: t, ...n } = e;
	return {
		...n,
		compaction: t ?? {}
	};
}
function readDurableSession(e) {
	if (e.version !== 2 || e.snapshot?.session === void 0) throw Error(`Unsupported session checkpoint. Start a new session on this deployment.`);
	return e.snapshot.session;
}
function createDurableSessionState(e) {
	return projectDurableSessionState(projectToDurableSession(e.session));
}
function createDurableSessionValues(e) {
	return {
		history: e.history,
		sessionState: createDurableSessionState({ session: e })
	};
}
function replaceDurableSessionSnapshot(e) {
	return {
		...e.state,
		...projectDurableSessionState(e.session)
	};
}
function projectDurableSessionState(e) {
	return {
		continuationToken: e.continuationToken,
		hasProxyInputRequests: readHitlState(e.state).relays.size > 0,
		sessionId: e.sessionId,
		version: 2,
		snapshot: { session: e }
	};
}
const log$21 = createLogger(`execution.publish-session-events`);
const interruptedAttempts = /* @__PURE__ */ new WeakMap();
async function readOrphanedLines(e) {
	if (!e.rerun) return [];
	let { sessionId: t, sessionWritable: n, position: r } = e;
	let i = interruptedAttempts.get(n);
	return i === void 0 && (i = await readLinesFrom(t, r), interruptedAttempts.set(n, i)), i.filter(({ position: e }) => e >= r);
}
function followInterruptedAttempt(e, t) {
	let n = readDurableSession(t);
	let r = storedProjection(n.state);
	let i = (interruptedAttempts.get(e) ?? []).filter(({ position: e }) => e >= r.view.position);
	return i.length === 0 ? t : (log$21.error(`a retried step wrote less than its interrupted attempt; the session follows the stream`, {
		lines: i.length,
		sessionId: t.sessionId
	}), replaceDurableSessionSnapshot({
		session: {
			...n,
			state: {
				...n.state,
				[SESSION_PROJECTION_STATE_KEY]: foldOrphanedLines(r, i)
			}
		},
		state: t
	}));
}
function isDataEmittedLine(e) {
	return `facts` in e && e.facts.length === 1 && e.facts[0]?.type === `data.emitted`;
}
function isOutOfBandLine(e) {
	return e !== void 0 && `facts` in e && e.outOfBand === !0;
}
async function readLinesFrom(e, t) {
	let n = await readSessionStreamTailIndex(e);
	if (n + 1 < t) throw Error(`Session checkpoint is ahead of its stream.`);
	let r = [];
	if (n < t) return r;
	let i = 0;
	let a = 0;
	for await (let o of streamSessionLines(e, {
		follow: !1,
		startIndex: 0
	})) {
		if (o.position > n) break;
		if (o.position !== i) throw Error(`Cannot reconcile an unreadable or missing session line.`);
		if (i += 1, !isOutOfBandLine(o.line)) {
			if (a >= t) {
				if (o.line === void 0) throw Error(`Cannot reconcile an unreadable or missing session line.`);
				r.push({
					line: o.line,
					position: a
				});
			}
			a += 1;
		}
	}
	if (i !== n + 1) throw Error(`Session stream ended before its reported tail.`);
	if (a < t) throw Error(`Session checkpoint is ahead of its stream.`);
	return r;
}
function foldOrphanedLines(e, t) {
	let n = e;
	for (let { line: e, position: r } of t) {
		let t = `facts` in e ? eventsOfLine(e, r, e.at) : [];
		n = advanceProjection(n, e, r, t);
	}
	return n;
}
async function reconcilePublishedSessionLines(e, t) {
	let n = e ?? initialSessionProjection();
	return foldOrphanedLines(n, await readLinesFrom(t, n.view.position));
}
function sameLine(e, t) {
	if (`progress` in t || `progress` in e) return `progress` in t && `progress` in e && JSON.stringify(e.progress) === JSON.stringify(t.progress);
	let identity = (e) => {
		let { data: t, type: n } = e;
		if (!isFactType(n)) return String(n);
		let r = t[FACT_CATALOG[n].idField];
		return `${n}:${String(r)}`;
	};
	return e.facts.length === t.facts.length && e.facts.every((e, n) => identity(e) === identity(t.facts[n]));
}
const log$20 = createLogger(`execution.session-callback`);
const VERCEL_CALLBACK_HOST_ENVS = [
	`VERCEL_URL`,
	`VERCEL_BRANCH_URL`,
	`VERCEL_PROJECT_PRODUCTION_URL`
];
const VERCEL_REQUEST_CONTEXT = Symbol.for(`@vercel/request-context`);
async function postSessionCallbackRequest(e) {
	let t = e.timeoutMs ?? 3e4;
	let n = AbortSignal.timeout(t);
	let r = await resolveSessionCallbackHeaders(e.url);
	let i;
	try {
		i = await requestCallback(e.url, {
			body: JSON.stringify(e.body),
			headers: r,
			signal: n
		});
	} catch (r) {
		throw r instanceof UnsafeDestinationError ? (e.logFailures !== !1 && log$20.error(`callback delivery failed`, {
			...callbackLogFields(e),
			failure: `blocked-destination`,
			error: Error(r.message)
		}), new NonRetryableError(`Callback delivery refused: ${r.message}`)) : (e.logFailures !== !1 && log$20.error(`callback delivery failed`, {
			...callbackLogFields(e),
			failure: n.aborted ? `timeout` : `transport`,
			timeoutMs: t,
			error: Error(`Callback request failed before receiving a response.`)
		}), r);
	}
	return !i.ok && e.logFailures !== !1 && log$20.error(`callback delivery failed`, {
		...callbackLogFields(e),
		failure: `http`,
		statusCode: i.status,
		error: Error(`Callback request failed with HTTP ${i.status}.`)
	}), i;
}
async function requestCallback(e, t) {
	let n = new URL(e);
	if (n.protocol !== `http:` && n.protocol !== `https:`) throw new UnsafeDestinationError(`Callback URL must use http or https.`);
	let r = { allowLoopback: isLocalDevelopmentServer() };
	return await requestPublicDestination(n, r, {
		...t,
		maxResponseSize: 65536,
		method: `POST`,
		redirect: `error`
	});
}
function callbackLogFields(e) {
	let t = URL.parse(e.url);
	let n = t?.pathname.match(/^(.*?\/(?:callback|activity))\//)?.[1];
	let r = {
		callbackOrigin: t?.origin,
		callbackPath: n === void 0 ? `[redacted]` : `${n}/[redacted]`
	};
	if (isObject(e.body)) {
		for (let t of [
			`kind`,
			`callId`,
			`sessionId`,
			`childSessionId`,
			`subagentName`,
			`updateEpoch`
		]) typeof e.body[t] == `string` && (r[t] = e.body[t]);
		typeof e.body.updateIndex == `number` && (r.updateIndex = e.body.updateIndex);
	}
	return r;
}
async function resolveSessionCallbackHeaders(e) {
	let t = { "content-type": `application/json` };
	if (!isVercelEnvironment()) return t;
	let n;
	try {
		n = new URL(e);
	} catch {
		return t;
	}
	let r = VERCEL_CALLBACK_HOST_ENVS.some((e) => {
		let t = process.env[e]?.trim();
		return t !== void 0 && t !== `` && URL.parse(`https://${t}`)?.origin === n.origin;
	});
	if (n.protocol !== `https:` || !r && !function() {
		let e = process.env.EVE_CALLBACK_TRUSTED_ORIGINS?.trim();
		return e ? e.split(`,`).map((e) => {
			let t = URL.parse(e.trim());
			if (t === null || t.protocol !== `https:` || t.username !== `` || t.password !== `` || t.pathname !== `/` || t.search !== `` || t.hash !== ``) throw invalidCallbackOriginsError();
			if (!t.hostname.includes(`*`)) return (e) => e.origin === t.origin;
			let n = t.hostname.slice(2);
			if (!t.hostname.startsWith(`*.`) || n.includes(`*`) || n.endsWith(`.`) || n.split(`.`).length < 2 || n === `vercel.app`) throw invalidCallbackOriginsError();
			return (e) => {
				let r = e.hostname.slice(0, -(n.length + 1));
				return e.port === t.port && e.hostname.endsWith(`.${n}`) && r !== `` && !r.includes(`.`);
			};
		}) : [];
	}().some((e) => e(n))) return t;
	let i = function() {
		let e = (globalThis[VERCEL_REQUEST_CONTEXT]?.get?.().headers?.[`x-vercel-oidc-token`] ?? process.env.VERCEL_OIDC_TOKEN)?.trim();
		return e === `` ? void 0 : e;
	}();
	return i !== void 0 && (t[`x-vercel-trusted-oidc-idp-token`] = i), t;
}
function invalidCallbackOriginsError() {
	return new NonRetryableError("EVE_CALLBACK_TRUSTED_ORIGINS must be a comma-separated list of HTTPS origins without credentials, paths, queries, or fragments. A leading `*.` label (e.g. `https://*.preview.example.com`) matches exactly one subdomain label and needs at least two labels after it; `*.vercel.app` and trailing dots are not allowed.");
}
async function forwardSessionInput(e, t, n) {
	let r = e.get(SessionCallbackKey);
	if (r === void 0 || e.get(EarlierRemoteCallerKey) !== void 0) return !1;
	let i = e.require(SessionIdKey);
	let a = relayedInteractionEvents(currentView(e), t, i);
	if (a.length === 0) return t.type === `interaction.opened`;
	let o = e.get(SessionInboxKey);
	let c = await postSessionCallbackRequest({
		body: {
			callId: r.callId,
			childSessionId: i,
			events: a,
			kind: `subagent-interaction`,
			subagentName: r.subagentName,
			...a.some((e) => e.type === `interaction.opened` && e.data.request.kind !== `sign-in`) && { route: {
				childContinuationToken: e.get(ContinuationTokenKey) ?? sessionCommandHookToken(i),
				inputSource: n ?? `session`,
				...o !== void 0 && { childSessionInbox: o }
			} }
		},
		url: r.url
	});
	if (!c.ok) throw Error(`Remote input callback failed with HTTP ${c.status}.`);
	return !0;
}
function openSessionEventPublisher(e) {
	let { ctx: t } = e;
	let n = [...e.orphaned ?? []];
	let r = createLineCommitter();
	let i;
	let emit;
	let a = function(e) {
		let { ctx: t, flushPendingData: n, inputSource: r } = e;
		let i = t.require(ChannelKey);
		let a = buildAdapterContext(i, t);
		let o = r === void 0 ? a : {
			...a,
			inputSource: r
		};
		let s = Promise.resolve();
		let saveChannelState = () => setChannelContext(t, {
			...i,
			state: { ...a.state }
		});
		let c = createAdapterEventDispatcher({
			adapter: i,
			beforeEvent: (e) => forwardSessionInput(t, e, r),
			invoke: (e, t) => callAdapterEventHandler(i, e, {
				...o,
				...t
			}),
			onAfterDeliver: saveChannelState,
			onSettle: () => i.settle?.(a.state),
			onClose: () => i.close?.(a.state)
		});
		return {
			adapterCtx: a,
			saveChannelState,
			deliver: c.deliver,
			async settle() {
				await s, await c.settle() && saveChannelState();
			},
			close: c.close,
			react(e, r) {
				if (e.length === 0) return Promise.resolve();
				let i = s.then(async () => {
					await runEffects(t, {
						...r,
						written: e
					});
					let i = e.map(({ event: e }) => e);
					await withUsageInEffect(async () => runHarnessObservers(t, await sessionHarness(t), i, r?.conversation)), await n();
				});
				return s = i.catch(() => void 0), i;
			}
		};
	}({
		...e,
		flushPendingData: async () => {
			let e = t.get(PendingDataPublicationsKey);
			if (e === void 0 || e.length === 0) return;
			let n = e.splice(0);
			if (currentView(t).session.status !== `ended`) for (let { data: e, scope: t } of n) await emit(commitDataFact(e, t));
		}
	});
	let o = openSessionEventWriter(e.sessionWritable);
	let emitOne = async (e, s) => {
		let c = await r;
		i === void 0 && (i = copyView(currentView(t)));
		let l = (/* @__PURE__ */ new Date()).toISOString();
		let u = [];
		let d = c.commit(currentView(t), e, nextLinePosition(t), l);
		for (let { line: e, bytes: r } of d) {
			let i = nextLinePosition(t);
			let a = n[0];
			if (a !== void 0) {
				if (a.position !== i || !sameLine(a.line, e)) throw Error(`A retried step published differently from its interrupted attempt.`);
				n.shift();
				let r = `facts` in a.line ? a.line.at : l;
				if (recordPublishedLine(t, a.line, i, eventsOfLine(a.line, i, r)), !isDataEmittedLine(a.line)) for (; n[0] !== void 0 && n[0].position === nextLinePosition(t) && isDataEmittedLine(n[0].line);) {
					let e = n.shift();
					let r = `facts` in e.line ? e.line.at : l;
					recordPublishedLine(t, e.line, e.position, eventsOfLine(e.line, e.position, r));
				}
				continue;
			}
			await o.write(r).catch((e) => {
				throw c.reset(), e;
			});
			let s = eventsOfLine(e, i, l);
			recordPublishedLine(t, e, i, s);
			let d = `progress` in e;
			let f = currentView(t);
			s.forEach((e) => u.push({
				event: e,
				position: e.meta.position,
				progress: d,
				view: f
			}));
		}
		return s?.close === !0 && await o.close(), await a.deliver(u), u;
	};
	let drain = async () => {
		await s, await a.settle(), await s;
	};
	let s = Promise.resolve();
	emit = (e, t) => {
		let n = s.then(() => emitOne(e, t));
		return s = n.then(() => void 0, () => void 0), n;
	};
	let publish = async (t) => {
		let n = e.cancelTurn;
		await a.react(await emit(t), n === void 0 ? void 0 : { cancelTurn: () => n() });
	};
	return {
		dispatcher: a,
		writer: o,
		emit,
		publish,
		drain,
		async finish(e) {
			if (i === void 0) return;
			let n = e?.announce === !1 ? void 0 : announceWaiting(i, currentView(t));
			i = void 0, n !== void 0 && n.length > 0 && await publish(n);
		},
		async release() {
			try {
				await drain();
			} finally {
				a.close(), o.release();
			}
		}
	};
}
function openSessionEventWriter(e) {
	let t = e.getWriter();
	let n = !1;
	let release = () => {
		n || (n = !0, t.releaseLock());
	};
	return {
		async write(e) {
			await t.write(e).catch((e) => {
				throw new SessionStreamWriteError(e);
			});
		},
		close: async () => {
			try {
				await t.close();
			} finally {
				release();
			}
		},
		release
	};
}
const log$19 = createLogger(`execution.publish-session-events`);
async function publishTerminalSessionEventWithHost(e, t) {
	let n = e.serializedContext[`eve.sessionId`] ?? e.sessionState?.sessionId ?? ``;
	n.length > 0 && forgetSessionLive(n);
	let r = {
		errorId: e.errorId,
		sessionId: n
	};
	let i = `session.ended`;
	let a = e.projection ?? (e.sessionState === void 0 ? void 0 : storedProjection(readDurableSession(e.sessionState).state));
	try {
		await t.assertSessionAnchorKeyAvailable(n), a = await reconcilePublishedSessionLines(a, n);
	} catch (e) {
		if (t.isOwnerDeploymentDeletedError(e)) {
			log$19.warn(`skipping terminal ${i} event: the session anchor deployment was deleted`, {
				...r,
				error: e
			});
			return;
		}
		throw log$19.error(`failed to prepare terminal ${i} event`, {
			...r,
			error: e
		}), e;
	}
	let o;
	let s;
	try {
		o = await deserializeContext(e.serializedContext), enterSessionProjectionAt(o, a), s = openSessionEventPublisher({
			ctx: o,
			origin: `own`,
			sessionWritable: e.sessionWritable
		});
	} catch (t) {
		if (log$19.error(`failed to restore context for terminal ${i} event`, {
			...r,
			error: t
		}), a.view.session.status === `ended`) {
			try {
				await openSessionEventWriter(e.sessionWritable).close();
			} catch {}
			return;
		}
		let n = endSession(a, e.ending);
		await writeUnroutedSessionEvent(e.sessionWritable, a, n).catch((e) => log$19.error(`failed to write terminal ${i} event`, {
			...r,
			error: e
		}));
		return;
	}
	if (a.view.session.status === `ended`) {
		try {
			await s.writer.close();
		} catch {} finally {
			await s.release();
		}
		return;
	}
	let c = o.get(AuthKey) ?? null;
	let l = o.get(SteeredByKey);
	o.setVirtualContext(SessionKey, {
		auth: {
			current: c,
			initiator: o.get(InitiatorAuthKey) ?? c,
			...l !== void 0 && l.length > 0 && { steeredBy: l }
		},
		parent: o.get(ParentSessionKey),
		sessionId: n,
		turn: e.turn ?? {
			id: `turn_0`,
			sequence: 0
		}
	});
	let publish = async (e) => {
		await s.emit(e, { close: !0 });
	};
	let u;
	try {
		u = bindSessionInstrumentation({
			agentName: sessionAgent(o).id,
			ctx: o,
			rootSessionId: o.get(ParentSessionKey)?.rootSessionId ?? n,
			sessionId: n
		});
	} catch (e) {
		log$19.error(`failed to bind instrumentation for terminal ${i} event`, {
			...r,
			error: e
		});
	}
	let d = u?.createHandleEvent({ handleEvent: publish }) ?? publish;
	try {
		await contextStorage.run(o, () => d(endSession(a, e.ending)));
	} catch (e) {
		t.isOwnerDeploymentDeletedError(e) ? log$19.warn(`skipping terminal ${i} event: the session anchor deployment was deleted`, {
			...r,
			error: e
		}) : log$19.error(`failed to publish terminal ${i} event`, {
			...r,
			error: e
		});
	} finally {
		await s.release();
		try {
			await u?.flush();
		} catch (e) {
			log$19.error(`failed to flush instrumentation after terminal ${i} event`, {
				...r,
				error: e
			});
		}
	}
}
async function writeUnroutedSessionEvent(e, t, n) {
	let r = (await createLineCommitter()).commit(t.view, n, t.view.position);
	let i = openSessionEventWriter(e);
	try {
		for (let { bytes: e } of r) await i.write(e);
		await i.close();
	} finally {
		i.release();
	}
}
var McpClientPool = class {
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n;
	#r;
	#i;
	#a = /* @__PURE__ */ new WeakMap();
	#o = 0;
	constructor(e = {}) {
		this.#n = e.idleMs ?? 6e4, this.#r = e.maxIdleClients ?? 128, this.#i = e.now ?? (() => Date.now());
	}
	get size() {
		return this.#e.size;
	}
	acquire(e, t, n) {
		let r = `${n?.key === void 0 ? `r:${this.#l(t)}` : `k:${n.key}`}:${e}`;
		let i = this.#e.get(r);
		if (i !== void 0) {
			let e = i.client.reusable;
			let r = i.client.hasConnection(t);
			let a = n?.key === void 0 || r || i.client.canRefreshConnection;
			i.state.status === `idle` && (i.state.expiresAt <= this.#i() || !e || !a) ? (this.#c(i), i = void 0) : e && a && (n?.key === void 0 || i.state.status !== `leased` || r) || (this.#s(i), i = void 0);
		}
		return i === void 0 ? (i = {
			client: new McpConnectionClient(t, { catalogCache: n?.catalogCache }),
			key: r,
			state: {
				status: `leased`,
				leases: 1
			}
		}, this.#e.set(r, i)) : (n?.key !== void 0 && i.state.status === `idle` && i.client.setConnection(t), i.state = transitionPoolEntry(i.state, { type: `acquire` })), this.#t.set(i.client, i), i.client;
	}
	async release(e, t = {}) {
		let n = this.#t.get(e);
		if (n === void 0) return;
		let r = t.discard === !0 || !e.reusable;
		let i = transitionPoolEntry(n.state, {
			type: `release`,
			discard: r,
			scheduleIdle: () => {
				let e = setTimeout(() => void this.#c(n), this.#n);
				return e.unref?.(), {
					expiresAt: this.#i() + this.#n,
					idleTimer: e,
					releaseContext: AsyncLocalStorage.snapshot()
				};
			}
		});
		if (n.state = i, (i.status === `retiring` || i.status === `closed`) && this.#e.get(n.key) === n && this.#e.delete(n.key), i.status === `leased` || i.status === `retiring`) return;
		if (this.#t.delete(e), i.status === `closed`) {
			await closeQuietly(e);
			return;
		}
		this.#e.delete(n.key), this.#e.set(n.key, n);
		let a = [...this.#e.values()].filter((e) => e.state.status === `idle`);
		for (let e of a.slice(0, Math.max(0, a.length - this.#r))) this.#c(e);
	}
	async closeIdle() {
		let e = [...this.#e.values()].filter((e) => e.state.status === `idle`);
		await Promise.all(e.map((e) => this.#c(e)));
	}
	#s(e) {
		this.#e.get(e.key) === e && this.#e.delete(e.key), e.state.status === `leased` && (e.state = transitionPoolEntry(e.state, { type: `retire` }));
	}
	async #c(e) {
		if (e.state.status !== `idle` || this.#e.get(e.key) !== e) return;
		let { releaseContext: t } = e.state;
		e.state = transitionPoolEntry(e.state, { type: `evict` }), this.#e.delete(e.key), await t(() => closeQuietly(e.client));
	}
	#l(e) {
		let t = this.#a.get(e);
		return t === void 0 && (t = this.#o++, this.#a.set(e, t)), t;
	}
};
function transitionPoolEntry(e, t) {
	switch (t.type) {
		case `acquire`: switch (e.status) {
			case `leased`: return {
				status: `leased`,
				leases: e.leases + 1
			};
			case `idle`: return clearTimeout(e.idleTimer), {
				status: `leased`,
				leases: 1
			};
			case `retiring`:
			case `closed`: throw Error(`Cannot acquire MCP pool entry in "${e.status}" state.`);
		}
		case `release`: switch (e.status) {
			case `leased`: {
				let n = e.leases - 1;
				return t.discard ? n > 0 ? {
					status: `retiring`,
					leases: n
				} : { status: `closed` } : n > 0 ? {
					status: `leased`,
					leases: n
				} : {
					status: `idle`,
					...t.scheduleIdle()
				};
			}
			case `retiring`: {
				let t = e.leases - 1;
				return t > 0 ? {
					status: `retiring`,
					leases: t
				} : { status: `closed` };
			}
			case `idle`:
			case `closed`: throw Error(`Cannot release MCP pool entry in "${e.status}" state.`);
		}
		case `retire`: switch (e.status) {
			case `leased`: return {
				status: `retiring`,
				leases: e.leases
			};
			case `idle`:
			case `retiring`:
			case `closed`: throw Error(`Cannot retire MCP pool entry in "${e.status}" state.`);
		}
		case `evict`: switch (e.status) {
			case `idle`: return clearTimeout(e.idleTimer), { status: `closed` };
			case `leased`:
			case `retiring`:
			case `closed`: throw Error(`Cannot evict MCP pool entry in "${e.status}" state.`);
		}
	}
}
async function closeQuietly(e) {
	await e.close().catch(() => void 0);
}
const mcpClientPool = new McpClientPool();
const McpToolCatalogKey = new ContextKey(`eve.mcpToolCatalog`);
const McpToolCatalogAgentScopeKey = new ContextKey(`eve.mcpToolCatalogAgentScope`);
var McpToolCatalogCache = class {
	#e = /* @__PURE__ */ new Map();
	#t;
	#n;
	#r;
	constructor(e = {}) {
		this.#t = e.ttlMs, this.#n = e.maxEntries ?? 256, this.#r = e.now ?? (() => Date.now());
	}
	async read(e) {
		let t = contextStorage.getStore();
		if (t === void 0) return;
		let n = await resolveCatalogKey(e, t);
		if (n === void 0) return;
		let r = this.#r();
		let i = this.#i();
		let a = this.#a(n, r, i);
		let o = function(e, t, n, r, i) {
			let a = e.get(McpToolCatalogKey)?.[t];
			if (a !== void 0 && a.key === n) return a.at + r > i ? a : void 0;
		}(t, e.connectionName, n, i, r);
		if (o !== void 0 && isFresher(o, a)) return this.#o(n, {
			at: o.at,
			...o.tools !== void 0 && { tools: o.tools }
		}, r, i), o.tools;
		if (a !== void 0) return isFresher(a, o) && updateSessionCatalog(t, e.connectionName, {
			at: a.at,
			key: n,
			...a.tools !== void 0 && { tools: a.tools }
		}, i, r), a.tools;
	}
	async write(e, t) {
		if (hasConnectionApproval()) return;
		let n = contextStorage.getStore();
		if (n === void 0) return;
		let r = await resolveCatalogKey(e, n);
		if (r === void 0) return;
		let i = this.#r();
		let a = this.#i();
		this.#o(r, {
			at: i,
			tools: t
		}, i, a), updateSessionCatalog(n, e.connectionName, {
			at: i,
			key: r,
			tools: t
		}, a, i);
	}
	async invalidate(e) {
		let t = contextStorage.getStore();
		if (t === void 0) return;
		let n = this.#i();
		try {
			let r = await resolveCatalogKey(e, t);
			if (r !== void 0) {
				let i = this.#r();
				this.#o(r, { at: i }, i, n), updateSessionCatalog(t, e.connectionName, {
					at: i,
					key: r
				}, n, i);
				return;
			}
		} catch {}
		updateSessionCatalog(t, e.connectionName, void 0, n, this.#r());
	}
	clear() {
		this.#e.clear();
	}
	#i() {
		return this.#t ?? (process.env.EVE_DEV === `1` ? 1e4 : 3e5);
	}
	#a(e, t, n) {
		let r = this.#e.get(e);
		if (r !== void 0) {
			if (r.at + n <= t) this.#e.delete(e);
			else return this.#e.delete(e), this.#e.set(e, r), r;
		}
	}
	#o(e, t, n, r) {
		if (this.#e.delete(e), !(t.at + r <= n)) for (this.#e.set(e, t); this.#e.size > this.#n;) {
			let e = this.#e.keys().next().value;
			if (e === void 0) break;
			this.#e.delete(e);
		}
	}
};
const mcpToolCatalogCache = new McpToolCatalogCache();
function isFresher(e, t) {
	return t === void 0 ? !0 : e.at === t.at ? e.tools === void 0 && t.tools !== void 0 : e.at > t.at;
}
async function resolveCatalogKey(e, t) {
	let n = t.get(SessionKey);
	if (n === void 0) return;
	let r = function(e) {
		let t = e.get(SessionAgentKey);
		if (t !== void 0) {
			let e = runtimeNodeId(t);
			let n = t.reference;
			return n === void 0 ? void 0 : n.kind === `bundle` ? [
				`bundle`,
				[getRuntimeCompiledArtifactsCacheKey(n.source), n.source.sandboxScope ?? null],
				t.id,
				n.nodeId ?? e
			] : [
				`runtime`,
				n.id,
				t.id,
				e
			];
		}
		let n = e.get(McpToolCatalogAgentScopeKey);
		if (n !== void 0) return [
			`runtime`,
			`core:${n.agentId}`,
			n.agentId,
			n.nodeId
		];
	}(t);
	if (r === void 0) return;
	let i = await resolveConnectionAuthorization(e);
	e.forwardPrincipal === !0 && holdCallerIdentity(e.connectionName, t);
	let a = i === void 0 ? void 0 : resolveConnectionPrincipal(e.connectionName, i, t);
	let o = dynamicConnectionVersions(t).get(e.connectionName);
	let s = function(e) {
		if (e === void 0 || typeof e == `function`) return;
		let t = [];
		for (let [n, r] of Object.entries(e)) {
			if (typeof r != `string`) return;
			t.push([n.toLowerCase(), r]);
		}
		return t.sort(([e], [t]) => e < t ? -1 : +(e > t)), createHash(`sha256`).update(`eve.mcpToolCatalog.staticHeaders\0`).update(JSON.stringify(t)).digest(`base64url`);
	}(e.headers);
	let c = function(e) {
		let t = e.authorization === void 0 ? `none` : e.authorization.principalType === `app` ? `app` : `user`;
		let n = e.authorization?.vercelConnect?.connector ?? null;
		return e.dynamicHeaders || typeof e.connection.authorization == `function` ? [
			`session`,
			t,
			e.session.sessionId,
			e.session.auth,
			e.principalKeyValue ?? null,
			n
		] : e.connection.forwardPrincipal === !0 ? [
			`forwarded`,
			t,
			e.session.auth,
			e.principalKeyValue ?? null,
			n
		] : t === `none` ? [`anonymous`] : t === `app` ? [`app`, n] : [
			`user`,
			e.principalKeyValue ?? null,
			n
		];
	}({
		authorization: i,
		connection: e,
		dynamicHeaders: e.headers !== void 0 && (s === void 0 || o !== void 0),
		principalKeyValue: a === void 0 ? void 0 : principalKey(a),
		session: n
	});
	let l = e.instanceId ?? JSON.stringify([
		e.sourceId,
		e.connectionName,
		e.url
	]);
	let u = o ?? readDefinitionsState(t).revision ?? process.env.VERCEL_DEPLOYMENT_ID?.trim() ?? ``;
	let d = Object.keys(e.toolCall?.providedArguments ?? {}).sort();
	return createHash(`sha256`).update(JSON.stringify([
		r,
		l,
		e.url,
		u,
		e.skills === !0,
		d,
		s ?? null,
		c
	])).digest(`base64url`);
}
function updateSessionCatalog(e, t, n, r, i) {
	let a = n !== void 0 && n.at + r > i && Buffer.byteLength(JSON.stringify(n)) <= 131072;
	let o = e.get(McpToolCatalogKey);
	if (!a && (o === void 0 || !Object.hasOwn(o, t))) return;
	let s = [];
	for (let [e, n] of Object.entries(o ?? {})) e !== t && n.at + r > i && s.push([e, n]);
	for (a && s.push([t, n]); s.length > 16;) s.shift();
	if (s.length === 0) {
		e.delete(McpToolCatalogKey);
		return;
	}
	let c = Object.fromEntries(s);
	for (; s.length > 1 && Buffer.byteLength(JSON.stringify(c)) > 262144;) s.shift(), c = Object.fromEntries(s);
	e.set(McpToolCatalogKey, c);
}
function createStepConnectionRegistry(e, t) {
	if (t === void 0) return;
	let n = e.get(SessionKey);
	let r = n === void 0 ? void 0 : {
		catalogCache: mcpToolCatalogCache,
		pool: mcpClientPool,
		scope: JSON.stringify([
			e.get(LiveCacheScopeKey) ?? null,
			function(e) {
				let t = e.get(SessionAgentKey);
				if (t !== void 0) {
					let e = t.reference;
					let n = e === void 0 ? null : e.kind === `bundle` ? [
						`bundle`,
						e.source === void 0 ? null : getRuntimeCompiledArtifactsCacheKey(e.source),
						e.nodeId ?? null
					] : [`runtime`, e.id];
					return [
						t.id ?? null,
						t.nodeId ?? null,
						n
					];
				}
				let n = e.get(McpToolCatalogAgentScopeKey);
				return n === void 0 ? null : [
					`inline`,
					n.agentId,
					n.nodeId
				];
			}(e),
			readDefinitionsState(e).revision ?? null,
			n.sessionId,
			n.auth
		])
	};
	return new ConnectionRegistryImpl(t, r);
}
const connectionProvider = {
	key: ConnectionRegistryKey,
	create(e, t) {
		let n = createStepConnectionRegistry(e, e.get(SessionAgentKey)?.connections());
		return n === void 0 ? void 0 : { value: n };
	},
	dispose: (e) => e.dispose()
};
const log$18 = createLogger(`context.sandbox`);
const sandboxPrewarmer = {
	name: `sandbox`,
	start(e, t) {
		if (t !== `session`) return;
		let n = e.get(SandboxKey);
		n?.idleTimeoutMs !== 0 && n?.prepare();
	}
};
async function selectSessionSandbox(e) {
	let t = await e.agent?.sandbox();
	if (e.agent === void 0 || t === void 0) return;
	let n = e.channelState;
	let r = n?.parentSandboxState;
	let i = t.registry.sandbox?.definition.kind === `parent`;
	let a = n?.sandboxSessionId;
	let o = i || a !== void 0;
	return {
		agent: e.agent,
		ownsSandbox: !o,
		parentSandboxState: o ? r : void 0,
		sandbox: t,
		sandboxSessionId: o ? a ?? e.sessionId : e.sessionId
	};
}
async function sessionSandboxIdleTimeoutMs(e) {
	let t = await selectSessionSandbox(e);
	if (t !== void 0 && t.ownsSandbox) return sandboxIdleTimeoutMs(t.sandbox.registry, t.sandboxSessionId, e.sandboxState?.session);
}
async function createStepSandboxAccess(e, t, n) {
	var r;
	let i = await selectSessionSandbox({
		agent: n,
		channelState: e.get(ChannelKey)?.state,
		sessionId: e.require(SessionIdKey)
	});
	if (i === void 0) return;
	let { agent: a, sandbox: o } = i;
	let s = runtimeNodeId(a);
	let c = e.get(SessionKey);
	let l = c === void 0 ? void 0 : {
		authScope: (r = c.auth, JSON.stringify([
			principalIdentity(r.current),
			principalIdentity(r.initiator),
			...(r.steeredBy ?? []).map(principalIdentity)
		])),
		pool: sandboxConnectionPool
	};
	let u = await ensureSandboxAccess({
		...o.template,
		nodeId: s,
		ownsSandbox: i.ownsSandbox,
		...l !== void 0 && { pool: l },
		registry: o.registry,
		sessionId: i.sandboxSessionId,
		state: t.sandboxState ?? i.parentSandboxState ?? null
	});
	return e.setVirtualContext(SandboxTerminalCleanupKey, (e) => u.end(e)), {
		nodeId: s,
		sandbox: o,
		value: u
	};
}
const sandboxProvider = {
	key: SandboxKey,
	create(e, t) {
		return createStepSandboxAccess(e, t, e.get(SessionAgentKey));
	},
	async commit(e, t) {
		return await e.settle(), e.wasTouched?.() === !1 ? t : {
			...t,
			sandboxState: await e.captureState()
		};
	},
	rollback(e) {
		e.markUnhealthy?.();
	},
	async dispose(e) {
		await e.release().catch((e) => {
			logError(log$18, `failed to close a step's sandbox connection`, e);
		});
	}
};
function principalIdentity(e) {
	return e === null ? null : [
		e.principalType,
		e.issuer ?? e.authenticator,
		e.principalId,
		e.subject ?? null
	];
}
const sessionProvider = {
	key: SessionKey,
	create(e, t) {
		e.require(AuthKey);
		let n = projectionFor(e, t.state);
		let r = turnPosition(n);
		let i = activeTurnId(r);
		let a = n.view.turns[i]?.metadata;
		return { value: Object.freeze({
			auth: sessionAuthSummary(e, { fallbackInitiatorToCurrent: !0 }),
			parent: e.get(ParentSessionKey),
			predecessor: e.get(SessionPredecessorKey),
			sessionId: e.require(SessionIdKey),
			turn: {
				id: i,
				sequence: r.sequence,
				...a !== void 0 && { metadata: a }
			}
		}) };
	}
};
const frameworkProviders = [
	sessionProvider,
	connectionProvider,
	sandboxProvider
];
async function withContextScope(e, t, n, r = {}) {
	let i = [];
	e.clearVirtualContext();
	try {
		for (let n of frameworkProviders) {
			let r = await n.create(e, t);
			r !== void 0 && (e.setVirtualContext(n.key, r.value), i.push(n));
		}
		let a = await contextStorage.run(e, () => n(t)).finally(() => r.drain?.());
		let o = a.session;
		for (let t of i) t.commit !== void 0 && (o = await t.commit(e.require(t.key), o));
		return o === a.session ? a : {
			result: a.result,
			session: o
		};
	} catch (t) {
		let n = [];
		for (let r of i.toReversed()) if (r.rollback !== void 0) try {
			await r.rollback(e.require(r.key), t);
		} catch (e) {
			n.push(e);
		}
		throw n.length > 0 ? AggregateError([t, ...n], `Framework context rollback did not complete.`, { cause: t }) : t;
	} finally {
		for (let t of i.toReversed()) await t.dispose?.(e.require(t.key));
	}
}
async function runStep(e, t, n, r) {
	let i = await withContextScope(e, t, async (e) => {
		let t = await n(e);
		return {
			result: t,
			session: t.session
		};
	}, r);
	return {
		...i.result,
		session: i.session
	};
}
function reconcileSessionContinuationToken(e, t) {
	let n = e.get(ContinuationTokenKey);
	return n === void 0 || n === t.continuationToken ? t : {
		...t,
		continuationToken: n
	};
}
function enterSessionStep(e) {
	return {
		...e,
		rerun: isRetriedStep()
	};
}
async function publishSessionEvents(e, t, n) {
	let r = !1;
	return {
		...await publishEventsFromStep(e, `own`, joinCommits(t), n?.canCancelTurn ? () => {
			r = !0;
		} : void 0),
		cancelled: r
	};
}
async function publishEventsFromStep(e, t, n, r) {
	let i = n.filter((e) => !Array.isArray(e) || e.length > 0);
	return i.length === 0 ? {
		serializedContext: e.serializedContext,
		sessionState: e.sessionState
	} : (await publishFromSessionStep(await restoreSessionStep(e), {
		cancelTurn: r,
		origin: t,
		async publish(e) {
			for (let t of i) await e(t);
		}
	})).published;
}
async function restoreSessionStep(e) {
	return {
		ctx: await deserializeContext(e.serializedContext),
		durableSession: readDurableSession(e.sessionState),
		sessionWritable: e.sessionWritable,
		rerun: e.rerun
	};
}
async function publishFromSessionStep(e, t) {
	let { ctx: n } = e;
	let r = await publishInSessionScope(e, t);
	let i = t.updateSession?.(r.session, r.result) ?? { session: r.session };
	let a = readSessionProjection(n);
	let o = reconcileSessionContinuationToken(n, saveSessionProjection(dropClosedRecords(i.session, a), n));
	return {
		published: {
			serializedContext: serializeContext(n),
			sessionState: createDurableSessionState({ session: o }),
			...`history` in o && { history: o.history }
		},
		result: i.result
	};
}
async function publishInSessionScope(e, t) {
	let { ctx: n } = e;
	enterSessionProjection(n, e.durableSession.state);
	let r = await readOrphanedLines({
		rerun: e.rerun,
		sessionId: e.durableSession.sessionId,
		position: nextLinePosition(n),
		sessionWritable: e.sessionWritable
	});
	let i = hydrateDurableSession(e.durableSession);
	let a = e.history === void 0 ? i : {
		...i,
		history: validateHarnessModelMessages(e.history)
	};
	let o = bindSessionInstrumentation({
		agentName: sessionAgent(n).id,
		ctx: n,
		rootSessionId: a.rootSessionId ?? a.sessionId,
		sessionId: a.sessionId
	});
	let s = openSessionEventPublisher({
		cancelTurn: t.cancelTurn,
		ctx: n,
		inputSource: t.inputSource,
		orphaned: r,
		origin: t.origin,
		sessionWritable: e.sessionWritable
	});
	try {
		return await withContextScope(n, a, async (e) => {
			let n = o?.createHandleEvent({
				handleEvent: s.publish,
				relayed: t.origin === `relayed`
			}) ?? s.publish;
			let r = await t.publish(n, e);
			return await s.finish(), {
				result: r,
				session: e
			};
		}, { drain: s.drain });
	} finally {
		await o?.flush(), await s.release();
	}
}
function readSessionProjection(e) {
	return currentProjection(e);
}
async function commitSessionStep(e, t, n) {
	let { state: r } = `ctx` in e ? e.durableSession : readDurableSession(e.sessionState);
	let i = sessionView(storedProjection(r), r);
	let a = t(i);
	if (a.length > 1 && a.some((e) => e.turn !== i.turn) || a.filter((e) => e.signIns !== void 0).length > 1) throw Error(`A transition batch must not overlap turn or sign-in snapshots.`);
	return `ctx` in e ? await commit(e, a, n) : a.every((e) => function(e, t) {
		return t.turn === e.turn && t.events.length === 0 && t.signIns === void 0 && t.relays === void 0 && t.history === void 0;
	}(i, e)) ? {
		serializedContext: e.serializedContext,
		sessionState: e.sessionState
	} : await commit(await restoreSessionStep(e), a, n);
}
async function commit(e, t, n) {
	let { published: r } = await publishFromSessionStep(e, {
		inputSource: n.inputSource,
		cancelTurn: n.cancelTurn,
		origin: n.origin,
		async publish(e) {
			let n = commitTransitions(t);
			n.length > 0 && await e(n);
		},
		updateSession: (e) => ({ session: t.reduce((e, t) => saveTransition(e, t), e) })
	});
	return r;
}
async function publishTerminalSessionEvent(e) {
	return await publishTerminalSessionEventWithHost(e, {
		assertSessionAnchorKeyAvailable,
		isOwnerDeploymentDeletedError
	});
}
async function assertSessionAnchorKeyAvailable(e) {
	e.length === 0 || hasSessionLineStore(e) || installedDurableHost()?.name !== `workflow` || await workflowStorage.assertSessionAnchorKeyAvailable(e);
}
async function pollUntil(e, t) {
	let n = Date.now() + t;
	for (let t = 20;; t = Math.min(t * 2, 200)) {
		let r = await e();
		if (r !== void 0 || Date.now() >= n) return r;
		await new Promise((e) => setTimeout(e, t));
	}
}
const log$17 = createLogger(`execution.stop-runs`);
const INTERRUPT_MESSAGE = { kind: `interrupt` };
function waitedCallRuns(e) {
	try {
		let t = turnPosition(storedProjection(e.state)).turnId;
		let { foreground: n } = readWorkflowToolContinuations(e.state);
		return n.flatMap(({ state: e }) => (e.phase === `running` || e.phase === `interrupting`) && (t === `` || e.turnId === t) ? [{
			ends: !0,
			run: {
				hookToken: e.hookToken,
				runId: e.runId
			}
		}] : []);
	} catch (t) {
		return logError(log$17, `failed to read the workflow tool calls a cancelled turn waits on`, t, { sessionId: e.sessionId }), [];
	}
}
async function deliverWorkflowRunInterrupt(e) {
	if (await pollUntil(async () => {
		try {
			return await resumeRoutedHook(e.hookToken, INTERRUPT_MESSAGE), !0;
		} catch (e) {
			if (!isRunTargetGone(e)) throw e;
		}
		return await routedRunEnded(e.runId) ? !0 : void 0;
	}, 3e4) === void 0) throw Error(`Workflow tool run "${e.runId}" did not start taking commands within 30 seconds, so it has not received the interrupt yet.`);
}
async function stopRuns(e, t, n = {}) {
	let r = (await Promise.all(e.map(async (e) => ({
		target: e,
		told: await tell(e.run, t)
	})))).filter(({ target: e }) => e.ends);
	let i = n.waitForEnd === !1 ? [] : await runsStillRunning(r.filter(({ told: e }) => e).map(({ target: e }) => e.run.runId));
	let a = r.filter(({ told: e }) => !e).map(({ target: e }) => e.run.runId);
	return (await Promise.all([...a, ...i].map(async (e) => await cancelOutright(e, t.reason) ? [e] : []))).flat();
}
async function tell(e, t) {
	try {
		return await resumeRoutedHook(e.hookToken, t), !0;
	} catch (t) {
		return isRunTargetGone(t) || logError(log$17, `failed to tell a run to stop; cancelling it outright`, t, { runId: e.runId }), !1;
	}
}
async function runsStillRunning(e) {
	let t = e;
	let n = Date.now() + 35e3;
	for (; t.length > 0 && Date.now() < n;) (t = (await Promise.all(t.map(async (e) => ({
		runId: e,
		live: await routedRunLive(e)
	})))).filter(({ live: e }) => e).map(({ runId: e }) => e)).length > 0 && await new Promise((e) => setTimeout(e, 250));
	return t;
}
async function cancelOutright(e, t) {
	try {
		return await cancelRoutedRun(e, t);
	} catch (t) {
		return isRunTargetGone(t) || logError(log$17, `failed to cancel a run; it may run to completion`, t, { runId: e }), !1;
	}
}
const log$16 = createLogger(`execution.terminate-child-sessions`);
async function terminateChildSessionsStep(e) {
	let t;
	try {
		t = liveWorkflowRuns(readDurableSession(e.sessionState).state);
	} catch (t) {
		logError(log$16, `failed to read child sessions for termination`, t, { parentSessionId: e.sessionState.sessionId });
		return;
	}
	await stopRuns(t.map((e) => ({
		ends: !0,
		run: e
	})), {
		kind: `end`,
		reason: `The session ended.`
	});
}
async function reportChildSessionTeardownFailureStep(e) {
	logError(log$16, `failed to terminate child sessions`, e.error, { parentSessionId: e.parentSessionId });
}
c$1("step//eve@1.30.0//terminateChildSessionsStep", terminateChildSessionsStep);
c$1("step//eve@1.30.0//reportChildSessionTeardownFailureStep", reportChildSessionTeardownFailureStep);
const LEGACY_UPGRADE_INTERRUPTED_MESSAGE = `This code-mode execution was paused before a runtime upgrade and could not be resumed. Re-run the tool call if still needed.`;
function toolNameOf(e, t) {
	let n = findContinuation(e, t, "code-mode");
	return n !== void 0 && isObject(n.state) && typeof n.state.toolName == `string` ? n.state.toolName : e.view().projection.view.calls[t]?.capability.name;
}
const legacyCodeModeContinuationDriver = {
	async cancel(e, t, n) {
		await cancelOwnedBatchDescendants(e, t, n, "superseded-by-message"), await withdrawAsks(t, asksAbout(t, n), "superseded-by-message"), await settleContinuationCall(e, t, n, toolNameOf(t, n), {
			type: `json`,
			value: { interrupted: !0 }
		});
	},
	inspect(e, t) {
		let n = new Set(t.view().turn.batches.flatMap((e) => e.owner === void 0 ? [] : [e.owner]));
		return continuationsOfKind(t, "code-mode").map((e) => n.has(e.callId) ? {
			...e,
			waiting: { hookTokens: [`batch:${e.callId}`] }
		} : e);
	},
	kind: "code-mode",
	recoverInterrupted(e) {
		return e;
	},
	async resume(e, t, n) {
		return await cancelOwnedBatchDescendants(e, t, n, LEGACY_UPGRADE_INTERRUPTED_MESSAGE), await withdrawAsks(t, asksAbout(t, n), LEGACY_UPGRADE_INTERRUPTED_MESSAGE), await settleContinuationCall(e, t, n, toolNameOf(t, n), {
			type: `error-text`,
			value: LEGACY_UPGRADE_INTERRUPTED_MESSAGE
		}), {
			outcome: { kind: `continue` },
			session: t.session()
		};
	},
	resumeBatch(e) {
		let { waiting: t, ...n } = e;
		return n;
	}
};
function resolveToolCallAgentTrace(e) {
	let { serializedContext: t, sessionId: n, turnId: r } = e;
	let i = readActionTraceContext(t, n, r, e.callId) ?? readTurnTraceContext(t, n, r);
	let a = e.conversation?.audience ?? `unknown`;
	let o = e.conversation?.environment ?? `production`;
	let s = readForwardedTraceAssertion(i?.forwardedTracePolicy);
	let c = i?.decision === void 0 ? i : {
		...i,
		decision: applyLiveDeliveryAudienceCeiling(i.decision, a, s, o)
	};
	return {
		conversationId: readConversationId(t[ConversationIdKey.name]),
		originAudience: s?.originAudience ?? a,
		parentTraceContext: c
	};
}
function resolveSessionSandboxTarget(e, t) {
	let n = typeof e == `object` && e ? e.sandboxSessionId : void 0;
	let r = typeof e == `object` && e ? e.parentSandboxState : void 0;
	return {
		sandboxSessionId: typeof n == `string` && n.length > 0 ? n : t.sessionId,
		sandboxState: t.sandboxState ?? r
	};
}
function captureAgentSessionContextFromContainer(e) {
	let { callId: t, ctx: n, sequence: r, session: i, turnId: a } = e;
	let o = sessionAgent(n);
	let { sandboxSessionId: s, sandboxState: c } = resolveSessionSandboxTarget(n.require(ChannelKey).state, i);
	let l = serializeContext(n);
	return captureAgentSessionContext({
		batch: { event: {
			sequence: r,
			stepIndex: 0,
			turnId: a
		} },
		capabilities: n.get(CapabilitiesKey),
		channelMetadata: n.get(ChannelInstrumentationKey),
		dynamicSubagentSelections: readDynamicSubagentSelections(n),
		inheritedConversation: n.get(ConversationContextKey),
		localDevRequest: n.get(LocalDevRequestKey),
		owner: o,
		sandboxSessionId: s,
		sandboxState: c,
		serializedContext: l,
		session: i,
		traceRoot: function(e, t) {
			if (e.get(TraceRootKey) !== void 0) return {
				kind: `inherited`,
				sessionId: resolveTraceRootSessionId(e, t)
			};
		}(n, i.sessionId),
		workflowAgents: o.delegates(n)
	}, t);
}
function captureAgentSessionContext(e, t) {
	let { batch: n, session: r } = e;
	return {
		agents: e.workflowAgents,
		toolStubs: e.serializedContext["eve.toolStubs"],
		...agentSessionOwner(e.owner.reference),
		capabilities: e.capabilities,
		schedule: readSerializedSessionSchedule(e.serializedContext),
		channelMetadata: e.channelMetadata,
		continuationToken: e.serializedContext[ContinuationTokenKey.name],
		conversation: e.inheritedConversation,
		dynamicSelections: e.dynamicSubagentSelections,
		remoteAgents: e.owner.roster(e.dynamicSubagentSelections).remoteAgentNames(),
		delegated: hasDelegatedSessionContext(e.serializedContext),
		localDevRequest: e.localDevRequest,
		parent: {
			callId: t,
			rootSessionId: r.rootSessionId ?? r.sessionId,
			sessionId: r.sessionId,
			turn: {
				id: n.event.turnId,
				sequence: n.event.sequence
			}
		},
		sandbox: {
			sessionId: e.sandboxSessionId,
			state: e.sandboxState
		},
		traceRoot: e.traceRoot,
		trace: resolveToolCallAgentTrace({
			callId: t,
			conversation: e.inheritedConversation,
			serializedContext: e.serializedContext,
			sessionId: r.sessionId,
			turnId: n.event.turnId
		})
	};
}
function captureCallAuth(e) {
	let t = structuredClone(e?.get(AuthKey) ?? null);
	let n = structuredClone(e?.get(InitiatorAuthKey) ?? null);
	let r = e?.get(SteeredByKey);
	return {
		current: t,
		initiator: n,
		...r && r.length > 0 && { steeredBy: structuredClone([...r]) }
	};
}
function captureCallAgentContext(e, t, n) {
	if (e instanceof ContextContainer && e.get(SessionAgentKey) !== void 0 && e.get(ChannelKey) !== void 0) return packJsonRecord(captureAgentSessionContextFromContainer({
		callId: n.callId,
		ctx: e,
		sequence: n.sequence,
		session: t.session(),
		turnId: n.turnId
	}));
}
function runRequestIds$1(e, t) {
	return [...readHitlState(e.state).relays].filter(([, e]) => e.runId === t).map(([e]) => e);
}
function batchOwnerOf(e, t) {
	return e.view().turn.batches.find((e) => Object.hasOwn(e.work, t))?.owner;
}
function deltaUsage(e, t) {
	if (e === void 0) return;
	let n = usageSince(e, t);
	return n.inputTokens !== 0 || n.outputTokens !== 0 || n.cacheReadTokens !== 0 || n.cacheWriteTokens !== 0 || n.costUsd !== void 0 && (n.costUsd !== 0 || t?.costUsd === void 0) || n.marketCostUsd !== void 0 && (n.marketCostUsd !== 0 || t?.marketCostUsd === void 0) ? n : void 0;
}
function detachedContinuationEntry(e, t) {
	let n = e.cancelled ? `cancelled` : e.activeCalls.length > 0 ? `working` : `idle`;
	return {
		callId: e.taskId,
		detached: !0,
		kind: "workflow-tool",
		onSteer: `keep`,
		state: packJsonRecord(e),
		task: {
			...t !== void 0 && { authSnapshot: t },
			holdsTurn: n === `working`,
			...e.resumable && !e.cancelled && {
				keepTaskOpen: !0,
				resumable: !0
			},
			status: n,
			taskId: e.taskId,
			taskKind: e.taskKind,
			toolName: e.toolName,
			...n === `working` && { waitingOn: `hook` }
		},
		version: 1,
		waiting: { hookTokens: [e.hookToken] }
	};
}
async function projectExecuteOutput(e, t, n, r, i) {
	let a = n.isError === !0 ? callOutcomeOf(n).error : void 0;
	return await projectToolSettlement({
		callId: n.callId,
		ctx: e.ctx,
		definition: r,
		...a !== void 0 && { error: a },
		isError: n.isError === !0,
		output: n.output,
		projectErrorOutput: !0,
		raw: i,
		scope: e.config?.harness && e.hostPorts ? toolOutputScope(e, t) : void 0,
		toolName: n.toolName
	});
}
async function projectTaskResultBody(e, t, n) {
	let { calls: r, definition: i, outcome: a, taskId: o, toolName: s } = n;
	let c = r[0]?.callId ?? o;
	let l = e.config?.harness && hasStage(e.config.harness, `toolResult`) ? async (n) => (await projectModelOutput({
		ctx: e.ctx,
		history: t.session().history,
		stack: e.config.harness,
		view: t.view().projection.view
	}, {
		authoredProjection: n.authoredProjection,
		callId: c,
		output: n.output,
		toolName: s,
		withStorage: !1
	})).output : void 0;
	if (a.status === `failed`) {
		if (l === void 0) return a.error;
		let e = await l({
			authoredProjection: !1,
			output: {
				type: `error-text`,
				value: a.error
			}
		});
		return renderModelOutputText(e);
	}
	let u = a.output ?? null;
	let d = i?.toModelOutput !== void 0;
	if (!d && l === void 0) return renderModelOutputText(u);
	let f;
	if (d) {
		let project = async () => await i.toModelOutput(snapshotValue(u), toolModelOutputContext(e.ctx, s, c));
		let recover = () => defaultToolModelOutput(u);
		let t = e.ctx?.get(TaskOutputObserverKey);
		if (t !== void 0) f = await t(s, r, project, recover);
		else try {
			f = await project();
		} catch {
			f = recover();
		}
	} else f = defaultToolModelOutput(u);
	return l !== void 0 && !isAuthorizationPendingModelOutput(u) && (f = await l({
		authoredProjection: d,
		output: f
	})), renderModelOutputText(f);
}
const log$15 = createLogger(`execution.workflow-tool-driver`);
function programAgentExecuteInput(e, t, n) {
	let r = isAgentModelsWorkflowId(e.workflowId);
	if (e.execute === void 0 && (isAgentTool(e) || r)) {
		let { message: e, model: i, outputSchema: a, reasoning: o } = n;
		return {
			executeInput: {
				message: typeof e == `string` ? e : ``,
				target: r ? `agent` : t,
				...typeof i == `string` && { model: i },
				...typeof o == `string` && { reasoning: o },
				...isObject(a) && { outputSchema: a }
			},
			workflowId: programAgentCallWorkflowReference.workflowId
		};
	}
	return {
		executeInput: e.executeInput?.(n),
		workflowId: e.workflowId
	};
}
async function sendHeldCommands(e, t, n) {
	if (!n?.length) return [];
	let r = [];
	for (let i of n) {
		if (i.kind === `call` && (!e || !isValidAuthSnapshot(i.auth))) {
			r.push(i.callId);
			continue;
		}
		if (!e) continue;
		let n = !1;
		try {
			n = await e.send(t, packJsonRecord(i));
		} catch {
			n = !1;
		}
		!n && i.kind === `call` && r.push(i.callId);
	}
	return r;
}
async function settleRefusal(e, t, n, r, i) {
	let a = createRuntimeToolResultFromValue({
		callId: n.callId,
		isError: !0,
		output: i,
		toolName: n.toolName
	});
	await t.apply(refuseDispatchedCall(t.view(), {
		policy: r,
		result: a
	})), await settleContinuationCall(e, t, n.callId, n.toolName, {
		type: `error-json`,
		value: i
	}, void 0, a);
}
async function launchStartingBatch(e, t, n) {
	let { foreground: r } = readWorkflowToolContinuations(t.session().state);
	let i = r.filter((e) => e.state.phase === `starting`);
	if (i.length === 0) return;
	let a = e.hostPorts.host.workflowRuns;
	if (a === void 0) {
		for (let { state: n } of i) {
			let r = Error(`Workflow tool "${n.toolName}" requires a host with workflowRuns support.`);
			let i = createRuntimeToolResultFromValue({
				callId: n.callId,
				isError: !0,
				output: r,
				toolName: n.toolName
			});
			let a = await projectExecuteOutput(e, t, i, void 0, !0);
			await settleContinuationCall(e, t, n.callId, n.toolName, a, void 0, i);
		}
		return;
	}
	let o = t.session().sessionId;
	let s = [...holdingDetachedTaskIds(t.view().turn.detached)];
	let c = /* @__PURE__ */ new Set([...Object.keys(t.view().projection.view.tasks), ...(t.view().turn.detached ?? []).map((e) => e.task?.taskId ?? e.callId)]);
	let l = [];
	for (let { state: r } of i) {
		if (!isValidAuthSnapshot(r.auth)) {
			let n = Error(`Workflow tool call "${r.callId}" is missing its captured authorization snapshot.`);
			let i = createRuntimeToolResultFromValue({
				callId: r.callId,
				isError: !0,
				output: n,
				toolName: r.toolName
			});
			let a = await projectExecuteOutput(e, t, i, void 0, !0);
			await settleContinuationCall(e, t, r.callId, r.toolName, a, void 0, i);
			continue;
		}
		let i = r.auth;
		let a = r.programCall === !0 || batchOwnerOf(t, r.callId) !== void 0;
		if (r.entryPoint === `execute` || a) {
			let e = r.workflowId;
			let s = r.executeInput;
			if (a && r.programCall !== !0) {
				let t = (await n()).get(r.toolName);
				t?.workflowId !== void 0 && ({executeInput: s, workflowId: e} = programAgentExecuteInput(t, r.toolName, r.input));
			}
			let c = executeRunHookToken(o, r.turnId, r.callId);
			t.view().projection.view.calls[r.callId]?.status !== `running` && await t.apply(startDispatchedCalls(t.view(), {
				executing: [{
					callId: r.callId,
					clearedBy: r.clearedBy
				}],
				refused: [],
				started: []
			})), l.push({
				auth: i,
				entry: r,
				executeInput: s,
				hookToken: c,
				inOwnedBatch: a,
				kind: `execute`,
				workflowId: e
			});
			continue;
		}
		if (r.entryPoint === `task` || r.entryPoint === `serve`) {
			let n = t.view().projection.view.calls[r.callId]?.taskId;
			if (n === void 0 && s.length >= 32) {
				await settleRefusal(e, t, r, `task-limit`, {
					code: "TOO_MANY_TASKS",
					message: renderTooManyTasksError(32, s)
				});
				continue;
			}
			let a = n ?? generateTaskId(r.toolName, c);
			c.add(a), s.includes(a) || s.push(a);
			let u = taskRunHookToken(o, a);
			await t.apply(startTask(t.view(), {
				callId: r.callId,
				clearedBy: r.clearedBy,
				kind: r.isAgent ? `agent` : `tool`,
				name: r.toolName,
				taskId: a,
				turnId: r.turnId
			})), l.push({
				auth: i,
				entry: r,
				entryPoint: r.entryPoint,
				hookToken: u,
				kind: `task`,
				taskId: a
			});
			continue;
		}
		let u = r.targetTaskId ?? ``;
		let d = readWorkflowToolContinuations(t.session().state).detached.find(({ state: e }) => e.taskId === u);
		if (!(d !== void 0 && d.state.resumable && d.state.cancelled !== !0 && d.state.toolName === r.toolName && t.view().projection.view.tasks[u]?.status === `running`)) {
			await settleRefusal(e, t, r, `task-unavailable`, {
				code: "UNKNOWN_TASK",
				message: renderUnknownTaskError(u, r.toolName)
			});
			continue;
		}
		let f = d.state.activeCalls.length === 0;
		if (f && s.length >= 32) {
			await settleRefusal(e, t, r, `task-limit`, {
				code: "TOO_MANY_TASKS",
				message: renderTooManyTasksError(32, s)
			});
			continue;
		}
		f && s.push(u), await t.apply(startTask(t.view(), {
			callId: r.callId,
			clearedBy: r.clearedBy,
			kind: d.state.taskKind,
			name: r.toolName,
			taskId: u,
			turnId: r.turnId
		}));
		let p = captureCallAgentContext(e.ctx, t, r);
		let m = {
			...p !== void 0 && { agentContext: p },
			auth: i,
			callId: r.callId,
			...r.executeInput !== void 0 && { executeInput: r.executeInput },
			input: r.input,
			kind: `call`,
			sequence: r.sequence,
			stepIndex: r.stepIndex,
			turnId: r.turnId
		};
		let h = d.state.activeCalls.some((e) => e.callId === r.callId);
		let g = (d.state.heldCommands ?? []).some((e) => e.kind === `call` && e.callId === r.callId);
		let _ = {
			...d.state,
			activeCalls: h ? d.state.activeCalls : [...d.state.activeCalls, {
				callId: r.callId,
				turnId: r.turnId
			}],
			...!d.state.started && { heldCommands: g ? d.state.heldCommands : [...d.state.heldCommands ?? [], m] }
		};
		await t.apply(saveContinuations(t.view(), [detachedContinuationEntry(_, d.continuation.task?.authSnapshot ?? i)])), l.push({
			address: {
				hookToken: d.state.hookToken,
				runId: d.state.runId
			},
			...d.state.started && { command: m },
			entry: r,
			kind: `receive`,
			taskId: u
		});
	}
	if (l.length === 0) return;
	await e.config.checkpoint?.(t.session());
	let u = await Promise.all(l.map(async (e) => {
		if (e.kind === `receive`) {
			if (e.command !== void 0) try {
				if (!await a.send(e.address, packJsonRecord(e.command))) return {
					error: Error(`Task "${e.taskId}" is no longer running and could not receive the message.`),
					kind: `failed`,
					op: e
				};
			} catch (t) {
				return {
					error: t,
					kind: `failed`,
					op: e
				};
			}
			return {
				kind: `ok`,
				op: e
			};
		}
		try {
			let t = e.kind === `execute` ? e.executeInput : e.entry.executeInput;
			return {
				address: await a.start({
					auth: e.auth,
					callId: e.entry.callId,
					entry: e.kind === `execute` ? { entryPoint: `execute` } : {
						entryPoint: e.entryPoint,
						taskId: e.taskId
					},
					...t !== void 0 && { executeInput: t },
					hookToken: e.hookToken,
					input: e.entry.input,
					sequence: e.entry.sequence,
					stepIndex: e.entry.stepIndex,
					toolName: e.entry.toolName,
					turnId: e.entry.turnId,
					workflowId: e.kind === `execute` ? e.workflowId : e.entry.workflowId
				}),
				kind: `started`,
				op: e
			};
		} catch (t) {
			return {
				error: t,
				kind: `failed`,
				op: e
			};
		}
	}));
	for (let r of u) {
		let { op: i } = r;
		if (r.kind === `ok` && i.kind === `receive`) {
			let n = renderTaskSentReceipt(i.taskId);
			await settleContinuationCall(e, t, i.entry.callId, i.entry.toolName, {
				type: `text`,
				value: n
			}, void 0, createRuntimeToolResultFromValue({
				callId: i.entry.callId,
				output: n,
				toolName: i.entry.toolName
			}));
		} else if (r.kind === `started` && i.kind === `execute`) {
			let n = i.entry.startedAtMs ?? e.config.now?.() ?? Date.now();
			let a = i.entry.authSnapshot ?? i.auth;
			let o = !i.inOwnedBatch && i.entry.canBackground !== !1;
			let s = {
				...a !== void 0 && { authSnapshot: a },
				callId: i.entry.callId,
				hookToken: r.address.hookToken,
				...i.entry.isAgent && { isAgent: !0 },
				phase: `running`,
				...i.inOwnedBatch && { programCall: !0 },
				runId: r.address.runId,
				sequence: i.entry.sequence,
				startedAtMs: n,
				stepIndex: i.entry.stepIndex,
				toolName: i.entry.toolName,
				turnId: i.entry.turnId
			};
			await replaceContinuation(t, {
				callId: i.entry.callId,
				...o && { canBackground: !0 },
				kind: "workflow-tool",
				onSteer: `cancel`,
				startedAtMs: n,
				state: packJsonRecord(s),
				version: 1,
				waiting: { hookTokens: [r.address.hookToken] }
			});
		} else if (r.kind === `started` && i.kind === `task`) {
			let n = {
				activeCalls: [{
					callId: i.entry.callId,
					turnId: i.entry.turnId
				}],
				hookToken: r.address.hookToken,
				phase: `detached`,
				resumable: i.entryPoint === `serve`,
				runId: r.address.runId,
				started: !1,
				taskId: i.taskId,
				taskKind: i.entry.isAgent ? `agent` : `tool`,
				toolName: i.entry.toolName
			};
			await t.apply(saveContinuations(t.view(), [detachedContinuationEntry(n, i.auth)]));
			let a = renderTaskReceipt({
				id: i.taskId,
				resumable: i.entryPoint === `serve`,
				tool: i.entry.toolName
			});
			await settleContinuationCall(e, t, i.entry.callId, i.entry.toolName, {
				type: `text`,
				value: a
			}, void 0, createRuntimeToolResultFromValue({
				callId: i.entry.callId,
				output: a,
				toolName: i.entry.toolName
			}));
		} else if (r.kind === `failed`) {
			let a = toError(r.error);
			if (i.kind === `task`) {
				logError(log$15, `task run failed to start`, r.error, {
					taskId: i.taskId,
					toolName: i.entry.toolName
				});
				let e = {
					error: a.message,
					status: `failed`
				};
				await t.apply(settleTask(t.view(), {
					calls: [{ callId: i.entry.callId }],
					outcome: e
				})), await t.apply(endTask(t.view(), {
					outcome: e,
					taskId: i.taskId
				}));
			} else if (i.kind === `receive`) {
				logError(log$15, `workflow task follow-up failed to send`, r.error, {
					callId: i.entry.callId,
					taskId: i.taskId,
					toolName: i.entry.toolName
				});
				let e = {
					error: a.message,
					status: `failed`
				};
				await t.apply(settleTask(t.view(), {
					calls: [{ callId: i.entry.callId }],
					outcome: e
				}));
				let n = readWorkflowToolContinuations(t.session().state).detached.find(({ state: e }) => e.taskId === i.taskId);
				if (n !== void 0) {
					let e = n.state.activeCalls.filter((e) => e.callId !== i.entry.callId);
					let r = n.state.heldCommands?.filter((e) => e.kind !== `call` || e.callId !== i.entry.callId);
					let { heldCommands: a, ...o } = n.state;
					let s = {
						...o,
						activeCalls: e,
						...r?.length && { heldCommands: r }
					};
					await t.apply(saveContinuations(t.view(), [detachedContinuationEntry(s, n.continuation.task?.authSnapshot)]));
				}
			} else logError(log$15, `workflow tool run failed to start`, r.error, {
				callId: i.entry.callId,
				toolName: i.entry.toolName
			});
			let o = createRuntimeToolResultFromValue({
				callId: i.entry.callId,
				isError: !0,
				output: a,
				toolName: i.entry.toolName
			});
			let s = i.kind !== `execute` || i.inOwnedBatch;
			let c = await projectExecuteOutput(e, t, o, s ? void 0 : (await n()).get(i.entry.toolName), s);
			await settleContinuationCall(e, t, i.entry.callId, i.entry.toolName, c, void 0, o);
		}
	}
	await e.config.checkpoint?.(t.session());
}
function rebuildSerializableError(e) {
	if (!isRecord(e)) return Error(String(e));
	let t = typeof e.message == `string` ? e.message : String(e);
	let n = Error(t);
	typeof e.name == `string` && (n.name = e.name), typeof e.stack == `string` && (n.stack = e.stack), `cause` in e && (n.cause = isRecord(e.cause) ? rebuildSerializableError(e.cause) : e.cause);
	let r = n;
	for (let [t, n] of Object.entries(e)) t !== `message` && t !== `name` && t !== `stack` && t !== `cause` && (r[t] = n);
	return n;
}
function isRecord(e) {
	return typeof e == `object` && !!e;
}
function workflowToolRunOutcomeToToolResult(e) {
	let { from: t, result: n } = e;
	return n.status === `completed` ? {
		callId: t.callId,
		kind: `tool-result`,
		output: n.output,
		toolName: t.toolName
	} : {
		callId: t.callId,
		...n.status === `failed` && { errorName: rebuildSerializableError(n.error).name },
		isError: !0,
		kind: `tool-result`,
		output: n.status === `failed` ? workflowToolRunFailureOutput(e) : n.reason ?? `The workflow tool run was cancelled.`,
		toolName: t.toolName
	};
}
function workflowToolRunFailureOutput(e) {
	if (e.result.status !== `failed`) throw TypeError(`Expected a failed workflow outcome.`);
	let t = function(e) {
		try {
			return parseJsonValue(e);
		} catch {}
	}(e.result.error);
	return t !== void 0 && typeof t == `object` && t && !Array.isArray(t) && typeof Reflect.get(t, `code`) == `string` ? t : function(e) {
		if (typeof e == `object` && e && `message` in e) {
			let t = e.message;
			if (typeof t == `string`) return t;
		}
		return String(e);
	}(e.result.error);
}
function workflowToolRunFailureMessage(e) {
	let t = workflowToolRunFailureOutput(e);
	if (typeof t == `string`) return t;
	let n = typeof t == `object` && t ? Reflect.get(t, `message`) : void 0;
	return typeof n == `string` ? n : JSON.stringify(t);
}
async function handleForegroundWake(e, t, n, r) {
	let i = findContinuation(t, n.from.callId, "workflow-tool");
	let a = i ? readWorkflowToolState(i) : void 0;
	if (a === void 0 || a.phase !== `running` && a.phase !== `interrupting` || a.runId !== n.from.runId) return !1;
	let o = runRequestIds$1(t.session(), n.from.runId);
	o.length > 0 && await t.apply(finishRun(t.view(), { requestIds: o }));
	let s = workflowToolRunOutcomeToToolResult(n);
	let c = t.view().turn.batches.find((e) => a.callId in e.work);
	let l = a.programCall === !0 || c?.owner !== void 0;
	let u = c === void 0 ? 1 : Object.entries(c.work).filter(([e, t]) => e !== a.callId && t.phase.kind !== `settled`).length;
	let d = await r();
	let f = await projectExecuteOutput(e, t, s, d.get(a.toolName), l);
	let p = c !== void 0 && c.owner === void 0 && await callsEndTurn([{
		failed: s.isError === !0,
		output: s.output,
		toolCallId: a.callId,
		toolName: a.toolName
	}], endsTurnTools(d, e.endsTurn));
	let m = c !== void 0 && c.owner === void 0 && u === 0 && (c.endsTurn === !0 || p);
	return await settleContinuationCall(e, t, a.callId, a.toolName, f, n.usage, s, p ? { endsTurn: !0 } : void 0), m;
}
async function handleDetachedWake(e, t, n, r) {
	let { detached: i } = readWorkflowToolContinuations(t.session().state);
	let a = n.from.taskId === void 0 ? i.find(({ state: e }) => e.runId === n.from.runId) : i.find(({ state: e }) => e.taskId === n.from.taskId);
	if (a === void 0) return;
	let { continuation: o, state: s } = a;
	if (s.runId !== n.from.runId) return;
	let c = s.taskId;
	let l = {
		hookToken: s.hookToken,
		runId: s.runId
	};
	let u = e.hostPorts.host.workflowRuns;
	if (s.cancelled === !0) {
		if (n.kind === `usage` || n.kind === `outcome`) {
			let e = deltaUsage(n.usage, s.usage);
			e !== void 0 && await t.apply(lateTaskSpend(t.view(), e)), n.kind === `outcome` ? await t.apply(endContinuation(t.view(), o.callId, `cancelled`)) : n.usage !== void 0 && await replaceContinuation(t, detachedContinuationEntry({
				...s,
				usage: n.usage
			}, o.task?.authSnapshot));
		} else n.kind === `started` && await u?.send(l, {
			kind: `end`,
			reason: "The task was cancelled."
		});
		return;
	}
	if (t.view().projection.view.tasks[c]?.status === `ended`) return;
	if (n.kind === `started`) {
		if (s.started) return;
		let e = s.heldCommands;
		let { heldCommands: n, ...r } = s;
		let i = {
			...r,
			started: !0
		};
		await replaceContinuation(t, detachedContinuationEntry(i, o.task?.authSnapshot));
		let a = await sendHeldCommands(u, l, e);
		if (a.length > 0) {
			let e = new Set(a);
			let n = i.activeCalls.filter((t) => e.has(t.callId));
			let r = i.activeCalls.filter((t) => !e.has(t.callId));
			n.length > 0 && await t.apply(settleTask(t.view(), {
				calls: n,
				outcome: {
					error: `Task "${c}" is no longer running and could not receive the follow-up message.`,
					status: `failed`
				}
			})), await replaceContinuation(t, detachedContinuationEntry({
				...i,
				activeCalls: r
			}, o.task?.authSnapshot));
		}
		return;
	}
	if (n.kind === `usage`) {
		let e = deltaUsage(n.usage, s.usage);
		await replaceContinuation(t, detachedContinuationEntry({
			...s,
			usage: n.usage
		}, o.task?.authSnapshot)), e !== void 0 && await t.apply(taskSpend(t.view(), {
			settling: [],
			sourceCallId: n.from.callId,
			spend: e,
			taskId: c
		}));
		return;
	}
	if (n.kind === `reply`) {
		let i = deltaUsage(n.usage, s.usage);
		let a = new Set(n.callIds);
		let l = s.activeCalls.filter((e) => a.has(e.callId));
		let u = s.activeCalls.filter((e) => !a.has(e.callId));
		let d = {
			output: n.output,
			status: `completed`
		};
		let f = {
			...s,
			activeCalls: u,
			...n.usage !== void 0 && { usage: n.usage }
		};
		await replaceContinuation(t, detachedContinuationEntry(f, o.task?.authSnapshot));
		let p = settleTask(t.view(), {
			calls: l,
			outcome: d
		});
		if (p.events.length > 0 && await t.apply(p), i !== void 0 && await t.apply(taskSpend(t.view(), {
			settling: p.events,
			sourceCallId: n.from.callId,
			spend: i,
			taskId: c
		})), l.length > 0) {
			let n = await projectTaskResultBody(e, t, {
				calls: l,
				definition: (await r()).get(s.toolName),
				outcome: d,
				taskId: c,
				toolName: s.toolName
			});
			let i = renderTaskResults([{
				body: n,
				status: `completed`,
				taskId: c,
				tool: s.toolName
			}]);
			await wakeTaskWaiterOrDeliverResult(t, {
				block: i,
				id: c,
				status: `completed`
			});
		}
		return;
	}
	let d = deltaUsage(n.usage, s.usage);
	let f = n.result.status === `completed` ? {
		output: n.result.output,
		status: `completed`
	} : n.result.status === `failed` ? {
		error: workflowToolRunFailureMessage(n),
		status: `failed`
	} : { status: `cancelled` };
	let p = s.activeCalls;
	let m = settleTask(t.view(), {
		calls: p,
		outcome: f
	});
	m.events.length > 0 && await t.apply(m), d !== void 0 && await t.apply(taskSpend(t.view(), {
		settling: m.events,
		sourceCallId: n.from.callId,
		spend: d,
		taskId: c
	}));
	let h = runRequestIds$1(t.session(), n.from.runId);
	if (await t.apply(finishRun(t.view(), {
		requestIds: h,
		taskId: c
	})), await t.apply(endTask(t.view(), {
		outcome: f,
		taskId: c
	})), await t.apply(endContinuation(t.view(), o.callId, f.status === `cancelled` ? `cancelled` : f.status)), p.length > 0 && f.status !== `cancelled`) {
		let n = await projectTaskResultBody(e, t, {
			calls: p,
			definition: (await r()).get(s.toolName),
			outcome: f,
			taskId: c,
			toolName: s.toolName
		});
		let i = renderTaskResults([{
			body: n,
			status: f.status,
			taskId: c,
			tool: s.toolName
		}]);
		await wakeTaskWaiterOrDeliverResult(t, {
			block: i,
			id: c,
			status: f.status
		});
	} else p.length > 0 && await wakeTaskWaiterOrDeliverResult(t);
}
const workflowToolContinuationDriver = {
	kind: "workflow-tool",
	start({ callId: e, clearedBy: t, ctx: n, definition: r, event: i, input: a, programCall: o, toolName: s }) {
		if (r?.workflowId === void 0) return;
		let c = resolveToolCallInputObject(a, {
			callId: e,
			toolName: s
		});
		let l = captureCallAuth(n);
		let u = isAgentTool(r) || isAgentModelsWorkflowId(r.workflowId);
		if (o === !0) {
			let { executeInput: n, workflowId: a } = programAgentExecuteInput(r, s, c);
			let o = {
				auth: l,
				...l !== void 0 && { authSnapshot: l },
				callId: e,
				...t !== void 0 && { clearedBy: t },
				entryPoint: `execute`,
				...n !== void 0 && { executeInput: n },
				input: c,
				isAgent: u,
				phase: `starting`,
				programCall: !0,
				sequence: i.sequence,
				stepIndex: i.stepIndex,
				toolName: s,
				turnId: i.turnId,
				workflowId: a
			};
			return {
				callId: e,
				kind: "workflow-tool",
				onSteer: `cancel`,
				state: packJsonRecord(o),
				version: 1
			};
		}
		let d = entryPointOf(r);
		let f = d;
		let p = c;
		let m;
		if (d === `serve`) {
			let e = splitTaskIdInput(c);
			p = e.input, e.taskId !== void 0 && (f = `receive`, m = e.taskId);
		}
		let h = r.executeInput?.(p);
		let g = registrationOf(r);
		let _ = f === `execute` && (g?.kind !== `durable` || g.canBackground !== !1);
		let v = {
			auth: l,
			...l !== void 0 && { authSnapshot: l },
			callId: e,
			canBackground: _,
			...t !== void 0 && { clearedBy: t },
			entryPoint: f,
			...h !== void 0 && { executeInput: h },
			input: p,
			isAgent: u,
			phase: `starting`,
			sequence: i.sequence,
			stepIndex: i.stepIndex,
			...m !== void 0 && { targetTaskId: m },
			toolName: s,
			turnId: i.turnId,
			workflowId: r.workflowId
		};
		return {
			callId: e,
			kind: "workflow-tool",
			onSteer: f === `execute` ? `cancel` : `keep`,
			state: packJsonRecord(v),
			version: 1
		};
	},
	inspect(e, t) {
		let n = peekContinuationWakes(e).flatMap((e) => {
			let t = parseWorkflowToolWake(e);
			return t === void 0 ? [] : [t];
		});
		let { detached: r, foreground: i } = readWorkflowToolContinuations(t.session().state);
		let a = [];
		let o = t.view().projection.view.interactions;
		for (let { continuation: e, state: r } of i) {
			let { state: i, ...s } = e;
			if (r.phase === `starting`) a.push(s);
			else if (n.some((e) => e.from.taskId === void 0 && e.kind === `outcome` && e.from.callId === r.callId && e.from.runId === r.runId)) {
				let { canBackground: e, waiting: t, ...n } = s;
				a.push({
					...n,
					onSteer: `keep`,
					woken: !0
				});
			} else if (s.canBackground === !0 && runRequestIds$1(t.session(), r.runId).some((e) => o[e]?.status === `open`)) {
				let { canBackground: e, ...t } = s;
				a.push(t);
			} else a.push(s);
		}
		for (let { continuation: e, state: t } of r) {
			let { state: r, ...i } = e;
			if (n.some((e) => e.from.runId === t.runId && (e.from.taskId === void 0 || e.from.taskId === t.taskId))) {
				let { waiting: e, ...t } = i;
				a.push({
					...t,
					woken: !0
				});
			} else a.push(i);
		}
		return a;
	},
	async resume(e, t) {
		let n;
		let getCatalog = () => n ??= stepCatalog(stepSourceOf(e, t));
		let r = consumeContinuationWakes(e, (e) => parseWorkflowToolWake(e) !== void 0).flatMap((e) => {
			let t = parseWorkflowToolWake(e);
			return t === void 0 ? [] : [t];
		});
		let i = !1;
		for (let n of r) n.from.taskId === void 0 && n.kind === `outcome` && await handleForegroundWake(e, t, n, getCatalog) ? i = !0 : await handleDetachedWake(e, t, n, getCatalog);
		await launchStartingBatch(e, t, getCatalog);
		let a = activeTurnIdOf(t.view().projection);
		if (i && t.view().turn.batches.length === 0 && !hasQueuedTurnInput(t.view())) {
			let n = workingTaskIdsOf(e, t);
			if (n.length === 0) return await settleTurn(e, t, { stepOutput: `` });
			if (a !== void 0) {
				let e = t.session();
				t.setSession({
					...e,
					state: nextTaskHold.write(e.state, {
						taskIds: n,
						turnId: a
					})
				});
			}
		}
		if (a === void 0) return hasQueuedTurnInput(t.view()) ? {
			outcome: { kind: `continue` },
			session: t.session()
		} : {
			outcome: { kind: `idle` },
			session: t.session()
		};
		let o = nextTaskHold.read(t.session().state);
		if (o !== void 0 && o.turnId === a && o.woke !== !0 && t.view().turn.batches.length === 0) {
			let n = workingTaskIdsOf(e, t);
			if (n.length > 0) {
				let e = earliestWakeAt(t.view().turn.detached ?? []);
				return {
					outcome: {
						hold: {
							kind: `tasks`,
							taskIds: n
						},
						kind: `waiting`,
						...e !== void 0 && { wakeAt: e }
					},
					session: t.session()
				};
			}
		}
		let s = waitOf(e, t);
		return s.kind === `waiting` ? parkSession(e, t, s.wakeAt) : {
			outcome: { kind: `continue` },
			session: t.session()
		};
	},
	async detach(e, t, n) {
		let r = findContinuation(t, n, "workflow-tool");
		if (r === void 0 || r.detached) return;
		let i = readWorkflowToolState(r);
		if (i === void 0) return;
		if (i.phase === `starting`) {
			await workflowToolContinuationDriver.cancel(e, t, n);
			return;
		}
		if (i.phase !== `running`) return;
		let a = /* @__PURE__ */ new Set([...Object.keys(t.view().projection.view.tasks), ...(t.view().turn.detached ?? []).map((e) => e.task?.taskId ?? e.callId)]);
		let o = generateTaskId(i.toolName, a);
		let s = i.isAgent ? `agent` : `tool`;
		let c = {
			activeCalls: [{
				callId: i.callId,
				turnId: i.turnId
			}],
			hookToken: i.hookToken,
			phase: `detached`,
			resumable: !1,
			runId: i.runId,
			started: !0,
			taskId: o,
			taskKind: s,
			toolName: i.toolName
		};
		let l = i.authSnapshot ?? captureCallAuth(e.ctx);
		let u = renderTaskReceipt({
			id: o,
			resumable: !1,
			tool: i.toolName
		});
		await t.apply(startTask(t.view(), {
			callId: i.callId,
			kind: s,
			name: i.toolName,
			taskId: o,
			turnId: i.turnId
		})), await settleContinuationCall(e, t, i.callId, i.toolName, {
			type: `text`,
			value: u
		}, void 0, createRuntimeToolResultFromValue({
			callId: i.callId,
			output: u,
			toolName: i.toolName
		})), await t.apply(saveContinuations(t.view(), [detachedContinuationEntry(c, l)])), await e.config.checkpoint?.(t.session());
	},
	async cancel(e, t, n) {
		let r = e.hostPorts.host.workflowRuns;
		let i = findContinuation(t, n, "workflow-tool");
		if (i !== void 0 && !i.detached) {
			let n = readWorkflowToolState(i);
			if (n === void 0) return;
			if (n.phase === `starting`) {
				await settleContinuationCall(e, t, n.callId, n.toolName, {
					type: `error-text`,
					value: "The turn was cancelled before this call finished."
				});
				return;
			}
			if (n.phase === `running`) {
				if (r === void 0) {
					await settleContinuationCall(e, t, n.callId, n.toolName, {
						type: `error-text`,
						value: "The turn was cancelled before this call finished."
					});
					return;
				}
				await r.interrupt({
					hookToken: n.hookToken,
					runId: n.runId
				});
				let i = {
					...n,
					phase: `interrupting`
				};
				await replaceContinuation(t, {
					callId: n.callId,
					kind: "workflow-tool",
					onSteer: `keep`,
					state: packJsonRecord(i),
					version: 1,
					waiting: { hookTokens: [n.hookToken] }
				});
			}
			return;
		}
		let { detached: a } = readWorkflowToolContinuations(t.session().state);
		let o = a.find(({ continuation: e, state: t }) => e.callId === n || t.taskId === n);
		if (o === void 0) return;
		let { continuation: s, state: c } = o;
		if (c.cancelled === !0) return;
		let l = {
			hookToken: c.hookToken,
			runId: c.runId
		};
		let u = {
			reason: `task-cancel`,
			status: `cancelled`
		};
		if (c.resumable && c.taskKind !== `agent`) {
			if (c.activeCalls.length === 0) return;
			await t.apply(settleTask(t.view(), {
				calls: c.activeCalls,
				outcome: u
			}));
			let { heldCommands: e, ...n } = c;
			let i = c.started ? {
				...n,
				activeCalls: []
			} : {
				...n,
				activeCalls: [],
				heldCommands: [{
					kind: `cancel`,
					reason: "The task was cancelled."
				}]
			};
			await replaceContinuation(t, detachedContinuationEntry(i, s.task?.authSnapshot)), c.started && await r?.stop([{
				address: l,
				ends: !1
			}], {
				kind: `cancel`,
				reason: "The task was cancelled."
			}, { waitForEnd: !1 });
			return;
		}
		c.activeCalls.length > 0 && await t.apply(settleTask(t.view(), {
			calls: c.activeCalls,
			outcome: u
		}));
		let d = runRequestIds$1(t.session(), c.runId);
		await t.apply(finishRun(t.view(), {
			requestIds: d,
			taskId: c.taskId
		})), await t.apply(endTask(t.view(), {
			outcome: u,
			taskId: c.taskId
		}));
		let { heldCommands: f, ...p } = c;
		await replaceContinuation(t, detachedContinuationEntry({
			...p,
			activeCalls: [],
			cancelled: !0
		}, s.task?.authSnapshot));
		let m = await r?.stop([{
			address: l,
			ends: !0
		}], {
			kind: `end`,
			reason: "The task was cancelled."
		}, { waitForEnd: !1 });
		Array.isArray(m) && m.includes(c.runId) && await t.apply(endContinuation(t.view(), s.callId, `cancelled`));
	},
	async terminate(e, t, n) {
		let r = e.hostPorts.host.workflowRuns;
		if (r === void 0) return !1;
		let { detached: i } = readWorkflowToolContinuations(t.session().state);
		let a = i.find(({ continuation: e, state: t }) => e.callId === n || t.taskId === n);
		if (a === void 0) return !0;
		let { continuation: o, state: s } = a;
		let c = {
			hookToken: s.hookToken,
			runId: s.runId
		};
		let l = {
			reason: `turn-cancelled`,
			status: `cancelled`
		};
		let u = s.activeCalls.length > 0 || s.cancelled === !0;
		s.activeCalls.length > 0 && await t.apply(settleTask(t.view(), {
			calls: s.activeCalls,
			outcome: l
		})), s.cancelled || await t.apply(endTask(t.view(), {
			outcome: l,
			taskId: s.taskId
		}));
		let d = await r.stop([{
			address: c,
			ends: !0
		}], {
			kind: `end`,
			reason: "The task was cancelled."
		}, { waitForEnd: !1 });
		let f = Array.isArray(d) && d.includes(s.runId);
		if (u && !f) {
			let { heldCommands: e, ...n } = s;
			return await replaceContinuation(t, detachedContinuationEntry({
				...n,
				activeCalls: [],
				cancelled: !0,
				resumable: !1
			}, o.task?.authSnapshot)), !1;
		}
		return await t.apply(endContinuation(t.view(), o.callId, `cancelled`)), !0;
	}
};
function defaultContinuationDrivers(e) {
	return [
		workflowToolContinuationDriver,
		createResumableToolDriver(e ? { now: e } : void 0),
		legacyCodeModeContinuationDriver
	];
}
function snapshotMutableParts(e) {
	return isDeeplyFrozen(e) ? e : Array.isArray(e) ? e.map((e) => snapshotMutableParts(e)) : isPlainObject(e) ? objectLike(e, Object.keys(e).map((t) => [t, snapshotMutableParts(e[t])])) : e;
}
function diffValue(e, t) {
	if (!Object.is(e, t)) return Array.isArray(e) && Array.isArray(t) ? function(e, t) {
		let n = [];
		let r = [];
		let i = 0;
		for (let a = 0; a < t.length; a++) {
			if (!(a in t) || a < e.length && !(a in e)) return {
				kind: `value`,
				value: t
			};
			if (a >= e.length) {
				n.push([String(a), t[a]]);
				continue;
			}
			let o = diffValue(e[a], t[a]);
			o === void 0 ? i++ : o.kind === `value` ? n.push([String(a), o.value]) : r.push([String(a), o]);
		}
		if (n.length !== 0 || r.length !== 0 || t.length !== e.length) return i === 0 && r.length === 0 ? {
			kind: `value`,
			value: t
		} : {
			...entryChanges(n, r),
			kind: `array`,
			length: t.length
		};
	}(e, t) : isPlainObject(e) && isPlainObject(t) && isDictionary(e) === isDictionary(t) ? function(e, t) {
		let n = Object.keys(e);
		let r = Object.keys(t);
		let i = [];
		let a = [];
		let o = 0;
		for (let n of r) {
			if (!Object.hasOwn(e, n)) {
				i.push([n, t[n]]);
				continue;
			}
			let r = diffValue(e[n], t[n]);
			r === void 0 ? o++ : r.kind === `value` ? i.push([n, r.value]) : a.push([n, r]);
		}
		let s = entryChanges(i, a);
		let c = !function(e, t) {
			return e.length === t.length && e.every((e, n) => e === t[n]);
		}(impliedKeys(n, s.set ?? {}), r);
		if (i.length !== 0 || a.length !== 0 || c) return o === 0 && a.length === 0 ? {
			kind: `value`,
			value: t
		} : c ? {
			...s,
			keys: r,
			kind: `object`
		} : {
			...s,
			kind: `object`
		};
	}(e, t) : {
		kind: `value`,
		value: t
	};
}
function applyValueDelta(e, t) {
	if (t === void 0) return e;
	switch (t.kind) {
		case `value`: return t.value;
		case `array`: {
			if (!Array.isArray(e)) throw deltaMismatch(`an array`);
			let n = e.slice(0, t.length);
			for (let [e, r] of Object.entries(t.set ?? {})) n[Number(e)] = r;
			for (let [r, i] of Object.entries(t.patch ?? {})) n[Number(r)] = applyValueDelta(e[Number(r)], i);
			return n;
		}
		case `object`: {
			if (!isPlainObject(e)) throw deltaMismatch(`an object`);
			let n = Object.keys(e);
			let r = t.set ?? {};
			let i = t.patch ?? {};
			let a = t.keys ?? impliedKeys(n, r);
			let o = isDictionary(e) ? Object.create(null) : {};
			for (let t of a) {
				let n = Object.hasOwn(r, t) ? r[t] : Object.hasOwn(i, t) ? applyValueDelta(e[t], i[t]) : e[t];
				t === `__proto__` ? Object.defineProperty(o, t, {
					configurable: !0,
					enumerable: !0,
					value: n,
					writable: !0
				}) : o[t] = n;
			}
			return o;
		}
	}
}
function entryChanges(e, t) {
	let n = {};
	return e.length > 0 && (n.set = Object.fromEntries(e)), t.length > 0 && (n.patch = Object.fromEntries(t)), n;
}
function impliedKeys(e, t) {
	let n = new Set(e);
	let r = Object.keys(t).filter((e) => !n.has(e));
	return r.length === 0 ? e : [...e, ...r];
}
function deltaMismatch(e) {
	return Error(`Value delta does not match its base: expected ${e}.`);
}
const SESSION_VALUE_KEYS = [
	`serializedContext`,
	`sessionState`,
	`history`
];
function deepFreeze(e) {
	if (typeof e != `object` || !e || !Array.isArray(e) && !isPlainObject(e) || !markDeeplyFrozen(e)) return e;
	if (Object.isFrozen(e) || Object.freeze(e), Array.isArray(e)) for (let t = 0; t < e.length; t++) deepFreeze(e[t]);
	else for (let t in e) Object.hasOwn(e, t) && deepFreeze(e[t]);
	return e;
}
function nextVersion(e, t) {
	return deepFreeze(applyValueDelta(e, t));
}
async function withSessionStateDelta(e, t) {
	let n = Object.fromEntries(SESSION_VALUE_KEYS.map((t) => [t, snapshotMutableParts(e[t])]));
	let r = enterSessionStep(e);
	let { sessionWritable: i } = r;
	if (i !== void 0 && n.sessionState !== void 0) {
		let e = n.sessionState;
		let t = readDurableSession(e);
		await readOrphanedLines({
			rerun: r.rerun,
			sessionId: e.sessionId,
			position: storedProjection(t.state).view.position,
			sessionWritable: i
		});
	}
	let { serializedContext: a, sessionState: o, history: s, ...c } = await t(r);
	let l = o ?? n.sessionState;
	let u = {
		serializedContext: a,
		sessionState: l === void 0 || i === void 0 ? o : followInterruptedAttempt(i, l),
		history: s
	};
	let d = {};
	for (let t of SESSION_VALUE_KEYS) {
		let r = u[t] === void 0 ? void 0 : diffValue(n[t], u[t]);
		r !== void 0 && (d[t] = {
			kind: `value`,
			value: nextVersion(e[t], r)
		});
	}
	return {
		...c,
		stateDelta: d
	};
}
async function settleCancelledTurnStep(e) {
	return await withSessionStateDelta(e, settleCancelledTurn);
}
async function settleCancelledTurn(e) {
	try {
		let t = {
			...await restoreSessionStep(e),
			history: e.history
		};
		let n = t.durableSession.state;
		let r = detachedContinuations(n).filter((e) => e.task?.status !== `idle` && e.task?.status !== `cancelled`);
		let makeCancel = (t) => controlled(e.control, `cancel`, (e) => cancel(sessionView(storedProjection(t), t), { cause: e }));
		let i = await (async () => {
			if (r.length !== 0) try {
				let e = await sessionAgent(t.ctx).harness();
				return {
					drivers: defaultContinuationDrivers(),
					harness: e
				};
			} catch {}
		})();
		let { published: a, result: o } = await publishFromSessionStep(t, {
			origin: `own`,
			publish: async (e, n) => {
				let a = n;
				if (r.length > 0) {
					let n = {
						apply: async (t) => {
							let n = `turn` in t ? t : unchangedBy(t, sessionView(storedProjection(a.state), a.state).turn);
							a = await applyTransition(a, n, e);
						},
						position: () => turnPosition(storedProjection(a.state)),
						publish: async () => {},
						session: () => a,
						setSession: (e) => {
							a = e;
						},
						view: () => sessionView(storedProjection(a.state), a.state)
					};
					let o = i === void 0 ? void 0 : {
						config: {
							continuations: i.drivers,
							ctx: t.ctx,
							harness: i.harness,
							resolveModel: () => {
								throw Error(`Cannot resolve model while cancelling turn.`);
							}
						},
						consumeDeferCallerSteeredClear: () => !1,
						ctx: t.ctx,
						emit: void 0,
						endsTurn: !1,
						finalReplyOnly: !1,
						hasDelegatedCaller: !1,
						hostPorts: resolveCoreHost(createEveCoreHost()),
						instrumentation: void 0,
						isFrameworkTool: () => !1,
						setFrameworkTools: () => {}
					};
					for (let t of [...r].reverse()) {
						let r = o?.config.continuations?.find((e) => e.kind === t.kind);
						r && o && await r.cancel(o, n, t.callId).catch(() => {}), detachedContinuations(a.state).some((e) => e.callId === t.callId) && (a = await applyTransition(a, endContinuation(sessionView(storedProjection(a.state), a.state), t.callId, `cancelled`), e));
					}
				}
				return await applyTransition(a, makeCancel(a.state), e);
			},
			updateSession(t, n) {
				let r = n ?? saveTransition(t, makeCancel(t.state));
				let i = {
					...nextTaskHold.read(r.state) === void 0 ? r : {
						...r,
						state: nextTaskHold.write(r.state, void 0)
					},
					outputSchema: void 0
				};
				let a = sessionUsage(r);
				let o = a.inputTokens + a.outputTokens + a.cacheReadTokens + a.cacheWriteTokens === 0 && a.costUsd === void 0 && a.marketCostUsd === void 0;
				if (!e.reportUsage || o) return { session: i };
				let s = takeSessionUsageDelta(i);
				return {
					result: s.delta,
					session: s.session
				};
			}
		});
		return o === void 0 ? a : {
			...a,
			usage: o
		};
	} finally {
		forgetSessionLive(e.sessionState.sessionId);
	}
}
c$1("step//eve@1.30.0//settleCancelledTurnStep", settleCancelledTurnStep);
async function interruptLegacySessionStep(e) {
	let { history: t, ...n } = e.originalSession;
	let r = {
		...e.sessionState,
		snapshot: { session: n }
	};
	try {
		await terminateChildSessionsStep({ sessionState: r });
	} catch (e) {
		logError(createLogger(`execution.legacy-session`), `could not cooperatively stop legacy children`, e);
	}
	let i = await W();
	let a = e.originalSession.state;
	let o = /* @__PURE__ */ new Set();
	let s = a?.[`eve.runtime.workflowToolRuns`];
	if (Array.isArray(s)) for (let e of s) isObject(e) && typeof e.runId == `string` && o.add(e.runId);
	let c = a?.[`eve.agent.handles`];
	if (isObject(c) && Array.isArray(c.handles)) for (let e of c.handles) isObject(e) && isObject(e.address) && (e.address.kind === `agent/local` || e.address.kind === `agent/self`) && typeof e.address.sessionId == `string` && o.add(e.address.sessionId);
	let l = a?.[`eve.tasks`];
	if (isObject(l) && Array.isArray(l.tasks)) for (let e of l.tasks) isObject(e) && typeof e.taskRunId == `string` && o.add(e.taskRunId);
	for (let t of o) if (t && t !== e.sessionState.sessionId) try {
		await og$1(i, t, { cancelReason: `Session upgraded` });
	} catch (e) {
		if (![...walkCauseChain(e)].some((e) => j.is(e) || P.is(e) || tt.is(e))) throw e;
	}
	if (e.input.inputCommitted || isBetweenTurns(storedProjection(readDurableSession(e.sessionState).state))) return {
		history: e.history,
		sessionState: e.sessionState,
		serializedContext: e.serializedContext
	};
	return await settleCancelledTurn(enterSessionStep({
		history: e.history,
		reportUsage: !1,
		sessionWritable: e.input.sessionWritable,
		serializedContext: e.serializedContext,
		sessionState: e.sessionState
	}));
}
c$1("step//eve@1.30.0//interruptLegacySessionStep", interruptLegacySessionStep);
function readLegacyTurnInput(e) {
	if (!isObject(e) || e.version !== 1 && e.version !== 2) throw Error(`Unsupported legacy turn input version.`);
	let t = e.stepInput;
	if (!isObject(t) || typeof e.completionToken != `string` || !e.completionToken) throw Error(`Invalid legacy turn input.`);
	let n = isObject(e.initialStep) && isObject(e.initialStep.result) ? e.initialStep.result : void 0;
	let r = n?.sessionState ?? t.sessionState;
	let i = n?.serializedContext ?? t.serializedContext;
	if (!isObject(r) || typeof r.sessionId != `string` || !r.sessionId || !isObject(i) || t.parentWritable === void 0) throw Error(`Legacy turn input has no session checkpoint or output stream.`);
	let a = t.input;
	if (n === void 0 && a !== void 0 && (!isObject(a) || ![
		`deliver`,
		`clear`,
		`compact`,
		`runtime-action-result`
	].includes(String(a.kind)) || a.kind === `deliver` && !Array.isArray(a.payloads))) throw Error(`Unsupported legacy turn delivery.`);
	let o = n === void 0 && isObject(a) && a.kind === `deliver` ? a : void 0;
	return {
		completionToken: e.completionToken,
		capabilities: e.capabilities,
		retention: e.retention,
		sessionWritable: t.parentWritable,
		serializedContext: i,
		sessionState: r,
		delivery: o,
		inputCommitted: n !== void 0
	};
}
function normalizeHistory(e) {
	let t = [];
	let n = /* @__PURE__ */ new Map();
	let settle = () => {
		n.size !== 0 && (t.push({
			role: `tool`,
			content: [...n].map(([e, t]) => ({
				type: `tool-result`,
				toolCallId: e,
				toolName: t,
				output: {
					type: `error-text`,
					value: `Interrupted by the session upgrade. Start this work again if it is still needed.`
				}
			}))
		}), n.clear());
	};
	for (let r of e) {
		let e = r;
		if (e.role === `assistant` && Array.isArray(e.content)) e = {
			...e,
			content: e.content.filter((e) => e.type !== `tool-approval-request`)
		};
		else if (e.role === `tool` && (e = {
			...e,
			content: e.content.filter((e) => e.type !== `tool-approval-response`)
		}, e.content.length === 0)) continue;
		if (e.role !== `tool` && settle(), e.role === `assistant` && Array.isArray(e.content)) for (let t of e.content) t.type === `tool-call` && n.set(t.toolCallId, t.toolName);
		if (e.role === `tool`) for (let t of e.content) t.type === `tool-result` && n.delete(t.toolCallId);
		let i = e.kind;
		t.push(e.role === `user` && !isUserMessageKind(i) ? {
			...e,
			kind: `user`
		} : e);
	}
	return settle(), validateHarnessModelMessages(t);
}
const PRESERVED_FRAMEWORK_STATE = /* @__PURE__ */ new Set([`eve.harness.sessionRuntimeTokenLimit`]);
const LEGACY_USAGE_KEY = `eve.harness.turnUsage`;
const REPORTED_USAGE_KEY = `eve.harness.reportedSessionUsage`;
function readLegacySnapshot(e) {
	let t = e.snapshot;
	if (!isObject(t) || t.version !== 1 || !isObject(t.session) || t.session.sessionId !== e.sessionId || !Array.isArray(t.session.history)) throw Error(`Unsupported legacy session snapshot.`);
	return t.session;
}
function importConversation(e) {
	let { history: t, ...n } = e;
	let r = Object.fromEntries(Object.entries(e.state ?? {}).filter(([e]) => !e.startsWith(`eve.`) || PRESERVED_FRAMEWORK_STATE.has(e)));
	let i = legacyUsage(e.state?.[REPORTED_USAGE_KEY]);
	return i !== void 0 && (r[REPORTED_USAGE_KEY] = i), {
		history: normalizeHistory(t),
		sessionState: {
			version: 2,
			sessionId: e.sessionId,
			continuationToken: e.continuationToken,
			hasProxyInputRequests: !1,
			snapshot: { session: {
				...n,
				state: {
					...r,
					[SESSION_PROJECTION_STATE_KEY]: importProjection(e)
				}
			} }
		}
	};
}
function importProjection(e) {
	let t = e.state?.[`eve.harness.emission`];
	let n = initialSessionProjection();
	let r = legacyUsage(isObject(e.state?.[LEGACY_USAGE_KEY]) ? e.state[LEGACY_USAGE_KEY].session : void 0);
	let i = r === void 0 ? n : {
		...n,
		view: withModelUsage(n.view, r)
	};
	if (!isObject(t) || typeof t.sequence != `number`) return i;
	let { view: a } = i;
	let o = t.sessionStarted === !0 ? `open` : `new`;
	let s = typeof t.turnId == `string` ? t.turnId : ``;
	if (s === ``) return {
		...i,
		view: {
			...a,
			session: {
				status: o,
				turnCount: t.sequence
			}
		}
	};
	let c = typeof t.stepIndex == `number` ? t.stepIndex : 0;
	let l = {
		cause: { hook: `legacy` },
		follows: null,
		introducedAt: 0,
		startedAt: (/* @__PURE__ */ new Date(0)).toISOString(),
		status: `running`,
		turnId: s,
		...c > 0 && { runs: c }
	};
	return {
		...i,
		view: {
			...a,
			session: {
				latestTurnId: s,
				status: o,
				turnCount: t.sequence + 1
			},
			turns: { [s]: l }
		}
	};
}
function legacyUsage(e) {
	if (!isObject(e)) return;
	let count = (t) => typeof e[t] == `number` ? e[t] : 0;
	return usageOf({
		cacheReadTokens: count(`cacheReadTokens`),
		cacheWriteTokens: count(`cacheWriteTokens`),
		costUsd: e.sawCost === !0 && typeof e.costUsd == `number` ? e.costUsd : void 0,
		inputTokens: count(`inputTokens`),
		outputTokens: count(`outputTokens`)
	});
}
const RETIRED_CONTEXT_KEYS = [
	`eve.activityObserver`,
	`eve.activityPendingBlockers`,
	`eve.activityRootTurnId`,
	`eve.connectionSearchResults`,
	`eve.internal.backgroundToolExecution`,
	`eve.mode`,
	`eve.pendingSkillAnnouncement`,
	`eve.pendingTurnSleepDuration`,
	`eve.subagentDepth`,
	`eve.tasksEnabled`,
	`eve.todo`,
	`eve.turnTaskDelivery`,
	`eve.turnTaskState`
];
async function prepareLegacySessionStep(e) {
	let t = readLegacyTurnInput(e);
	let n = readLegacySnapshot(t.sessionState);
	let { history: r, sessionState: i } = importConversation(n);
	let a = await W();
	let o = await a.runs.get(i.sessionId);
	let s = await ng$1(o.input, o.runId, await ao(a, o));
	let c = Array.isArray(s) && isObject(s[0]) ? s[0] : void 0;
	if (c === void 0) throw Error(`Cannot read the original session timeout.`);
	let l = c.sessionTimeoutMs;
	if (l !== void 0 && l !== !1 && (typeof l != `number` || !Number.isFinite(l) || l < 0)) throw Error(`Invalid original session timeout.`);
	let u = l ?? 2592e6;
	let d = {
		...t.serializedContext,
		"eve.sessionId": i.sessionId,
		["eve.sessionInbox"]: { sessionId: i.sessionId }
	};
	delete d[`eve.sessionCallback`];
	for (let e of RETIRED_CONTEXT_KEYS) delete d[e];
	let f = d[`eve.channel`];
	return isObject(f) && f.kind === `subagent` && isObject(f.state) && (d[`eve.channel`] = {
		...f,
		state: {
			...f.state,
			parentContinuationToken: ``
		}
	}), {
		input: {
			...t,
			retention: t.retention ?? c.retention
		},
		history: r,
		originalSession: n,
		sessionState: i,
		serializedContext: d,
		sessionTimeoutMs: u,
		deploymentId: process.env.VERCEL_DEPLOYMENT_ID?.trim() || await a.getDeploymentId()
	};
}
c$1("step//eve@1.30.0//prepareLegacySessionStep", prepareLegacySessionStep);
function buildSubagentRunInput(e) {
	let { action: t, auth: n, capabilities: r, channelMetadata: i, inheritedConversation: a, initiatorAuth: o, session: s, source: c } = e;
	let l = mintSubagentContinuationToken(e.continuationKey);
	let u = {
		callId: t.callId,
		parentContinuationToken: e.parent.continuationToken ?? s.continuationToken,
		parentSessionId: s.sessionId,
		...e.replyId !== void 0 && { replyId: e.replyId },
		subagentName: t.subagentName
	};
	(e.graph?.nodesByNodeId.get(t.nodeId)?.sandboxRegistry.sandbox?.definition.kind === `parent` || e.selfAgent) && (s.sandboxState !== void 0 && (u.parentSandboxState = s.sandboxState), u.sandboxSessionId = e.sandboxSessionId ?? s.sessionId);
	let d = {
		adapter: {
			kind: "subagent",
			state: u
		},
		auth: n,
		capabilities: r,
		schedule: e.schedule,
		channelMetadata: i,
		inheritedConversation: a,
		continuationToken: l,
		initiatorAuth: o,
		input: {
			message: function(e) {
				let { message: t } = e.action.input;
				switch (e.source.type) {
					case `local`: return formatSubagentInput({
						description: e.source.description,
						message: t,
						name: e.action.subagentName,
						type: `local`
					}).message;
					case `runtime`: return formatSubagentInput({
						message: t,
						name: e.action.subagentName,
						type: `runtime`
					}).message;
					default: return e.source;
				}
			}({
				action: t,
				source: c
			}),
			outputSchema: t.input.outputSchema
		},
		conversationId: e.parent.conversationId,
		parent: e.parent.lineage,
		parentTraceContext: e.parent.traceContext,
		traceRoot: e.parent.traceRoot
	};
	return e.steeredBy !== void 0 && e.steeredBy.length > 0 && (d.steeredBy = e.steeredBy), {
		childContinuationToken: l,
		runInput: d
	};
}
function localAgentSendCommand(e, t) {
	let { address: n, context: r } = e;
	return {
		auth: e.auth.current,
		schedule: r.schedule,
		caller: {
			callId: e.callId ?? r.parent.callId,
			...e.replyId !== void 0 && { replyId: e.replyId },
			replyTo: {
				kind: `hook`,
				token: e.replyTo
			},
			subagentName: n.name
		},
		kind: `send`,
		delivery: {
			channelKind: `subagent`,
			channelName: `subagent`,
			deliveryId: t
		},
		payload: {
			message: e.message,
			outputSchema: e.outputSchema
		},
		...e.auth.steeredBy !== void 0 && e.auth.steeredBy.length > 0 && { steeredBy: e.auth.steeredBy }
	};
}
function agentSessionResetCommand(e) {
	return {
		kind: `reset`,
		reason: "The workflow run that opened this session finished.",
		deliveryId: e
	};
}
function prepareLocalAgentSession(e) {
	let { auth: t, context: n, roster: r, target: i } = e;
	let { action: a } = i;
	let { childContinuationToken: o, runInput: s } = buildSubagentRunInput({
		action: a,
		auth: t.current,
		capabilities: n.capabilities,
		schedule: n.schedule,
		channelMetadata: n.channelMetadata,
		continuationKey: e.key,
		graph: r.graph,
		inheritedConversation: n.conversation,
		initiatorAuth: t.initiator,
		parent: createParentContext(n, e.replyTo),
		...e.replyId !== void 0 && { replyId: e.replyId },
		sandboxSessionId: n.sandbox.sessionId,
		selfAgent: i.source.type === `runtime`,
		session: {
			continuationToken: e.replyTo,
			sandboxState: n.sandbox.state,
			sessionId: n.parent.sessionId
		},
		source: i.source,
		steeredBy: t.steeredBy
	});
	let c = n.toolStubs;
	c !== void 0 && (c = {
		...c,
		agentPath: stubToolPath(c, a.name)
	});
	let l = `agent-session:${e.key}:initial`;
	let u = r.childRuntime(i, e.runtimeOverrides);
	let d = u.compiledArtifactsSource?.agentId;
	let f = d === void 0 ? o : scopeContinuationToken(o, d);
	return {
		address: (e) => ({
			continuationToken: f,
			kind: `local`,
			name: a.name,
			nodeId: a.nodeId,
			sessionId: e
		}),
		childContinuationToken: o,
		deliveryId: l,
		runInput: {
			...s,
			delivery: {
				channelKind: `subagent`,
				channelName: `subagent`,
				deliveryId: l
			},
			toolStubs: c
		},
		runtime: u
	};
}
async function resolveAgentSessionStart(e) {
	let { context: t } = e;
	let n = await loadAgentRoster(t);
	let r = n.resolveAction(t.parent.callId, {
		message: e.message,
		outputSchema: e.outputSchema,
		target: e.name
	});
	let i = n.startTarget(r, t.parent.rootSessionId === t.parent.sessionId);
	if (i.kind === `remote`) {
		if (e.model !== void 0) throw new NonRetryableError(`ctx.agent("${e.name}", { model }) cannot override a remote agent's model. Configure the model on the receiving agent.`);
		if (e.reasoning !== void 0) throw new NonRetryableError(`ctx.agent("${e.name}", { reasoning }) cannot override a remote agent's reasoning effort. Configure reasoning on the receiving agent.`);
	}
	let a = e.model === void 0 && e.reasoning === void 0 ? void 0 : await n.runtimeOverrides(e.name, {
		...e.model !== void 0 && { model: e.model },
		...e.reasoning !== void 0 && { reasoning: e.reasoning }
	}, e.toolName);
	return {
		agentName: r.name,
		auth: e.auth,
		context: t,
		key: e.key,
		...e.replyId !== void 0 && { replyId: e.replyId },
		replyTo: e.replyTo,
		roster: n,
		runtimeOverrides: a,
		target: i
	};
}
function createParentContext(e, t) {
	return {
		continuationToken: t,
		conversationId: e.trace.conversationId ?? resolveConversationId(e.parent.rootSessionId),
		lineage: e.parent,
		originAudience: e.trace.originAudience,
		traceContext: e.trace.parentTraceContext,
		traceRoot: e.traceRoot
	};
}
async function startRemoteSession(e, t) {
	let { auth: n, context: r, target: i } = e;
	let { action: a } = i;
	let o = remoteReplyToken(e.replyTo, a.name);
	let s = remoteRegistryOf(e.roster, a.remoteAgentName);
	let c = function(e, t) {
		let n = e.dynamicSelections[t];
		return n?.kind === `remote` && n.remoteAgent.credentials === !0 ? n.binding : void 0;
	}(r, a.nodeId);
	let l = resolveRemoteAgentForAction({
		credentials: i.dynamicRemoteAgent === void 0 ? void 0 : await credentialsOf(s, a.nodeId, c, {
			name: a.remoteAgentName,
			url: i.dynamicRemoteAgent.url
		}),
		dynamicRemoteAgent: i.dynamicRemoteAgent,
		nodeId: a.nodeId,
		registry: s.subagentsByNodeId,
		remoteAgentName: a.remoteAgentName
	});
	let u = await resolveRemoteNodeUrl(l);
	let d = {
		...l,
		resolveUrl: void 0,
		url: u
	};
	holdForwardedCaller(d, n.steeredBy, a.remoteAgentName);
	let { callbackBaseUrl: f } = t;
	let p = await startRemoteAgentSession({
		action: a,
		auth: n.current,
		callbackBaseUrl: f,
		capabilities: turnCapabilities(r.capabilities, r.schedule),
		initiatorAuth: n.initiator,
		operationId: t.operationId,
		originAudience: r.trace.originAudience,
		parent: createParentContext(r, o),
		remote: d,
		session: { continuationToken: o }
	});
	let m = {
		callbackBaseUrl: f,
		kind: `remote`,
		forwardPrincipal: d.forwardPrincipal,
		name: a.remoteAgentName,
		nodeId: a.nodeId,
		resolverId: a.nodeId,
		sessionId: p.sessionId,
		url: u
	};
	return c !== void 0 && (m.dynamicBinding = c), p.earlierProtocol !== void 0 && (m.earlierProtocol = p.earlierProtocol), p.deliveryId === void 0 ? { address: m } : {
		address: m,
		deliveryId: p.deliveryId
	};
}
function holdForwardedCaller(e, t, n) {
	if (e.forwardPrincipal === !0 && (t ?? []).length > 0) throw new NonRetryableError(turnSteeredMessage(`remote agent "${n}"`));
}
async function sendRemoteSessionMessage(e, t) {
	let { address: n, context: r } = e;
	let i = remoteReplyToken(e.replyTo, n.name);
	let a = await resolveSessionRemote(r, n);
	return holdForwardedCaller(a, e.auth.steeredBy, n.name), await continueRemoteAgentSession({
		auth: e.auth.current,
		callback: {
			callId: e.callId ?? r.parent.callId,
			subagentName: n.name,
			token: i,
			url: createWorkflowCallbackUrl(n.callbackBaseUrl, createEveCallbackRoutePath(i))
		},
		earlierProtocol: n.earlierProtocol,
		idempotencyKey: t,
		message: e.message,
		outputSchema: e.outputSchema,
		remote: a,
		sessionId: n.sessionId
	});
}
function remoteReplyToken(e, t) {
	if (isRemoteReplyHookToken(e)) return e;
	throw new NonRetryableError(`Agent "${t}" is remote, but this call's context doesn't list it as remote, so its reply hook can't take a remote agent's reply. Start the call again.`);
}
async function cancelRemoteSessionTurn(e, t) {
	let n = await resolveSessionRemote(e, t);
	await cancelRemoteAgentTurn({
		remote: n,
		sessionId: t.sessionId
	});
}
async function endRemoteSession(e, t) {
	let n = await resolveSessionRemote(e, t);
	await resetRemoteAgentSession({
		reason: "The workflow run that opened this session finished.",
		remote: n,
		sessionId: t.sessionId
	});
}
async function resolveSessionRemote(e, t) {
	let n = remoteRegistryOf(await loadAgentRoster(e), t.name);
	let r = e.dynamicSelections[t.nodeId];
	return {
		...resolveRemoteAgentForAction({
			credentials: await credentialsOf(n, t.nodeId, t.dynamicBinding, t),
			dynamicRemoteAgent: r?.kind === `remote` ? r.remoteAgent : void 0,
			nodeId: t.nodeId,
			registry: n.subagentsByNodeId,
			remoteAgentName: t.name
		}),
		resolveUrl: void 0,
		url: t.url
	};
}
async function credentialsOf(e, t, n, r) {
	if (n !== void 0) return await remoteAgentCredentials({
		binding: n,
		destination: r,
		nodeId: t,
		resolvers: e.dynamicResolvers
	});
}
function remoteRegistryOf(e, t) {
	if (e.remote !== void 0) return e.remote;
	throw new NonRetryableError(`Agent "${t}" is remote, which only an agent compiled from files can call.`);
}
const log$14 = createLogger(`execution.agent-sessions`);
function agentSessionsOver(e) {
	let { local: t } = e;
	let remoteAccess = (t) => {
		if (e.remote !== void 0) return e.remote;
		throw new NonRetryableError(`Agent "${t}" is remote, and this host can't reach remote agents yet. Run the agent with \`eve dev\` or deploy it.`);
	};
	let end = async (n) => {
		let { address: r, context: i } = n;
		try {
			if (r.kind === `remote`) {
				await endRemoteSession(i, r);
				return;
			}
			await t.command({
				...n,
				address: r
			}, agentSessionResetCommand(e.deliveryId(`reset`, r.sessionId)));
		} catch (e) {
			logError(log$14, `failed to end an agent session`, e, {
				name: r.name,
				sessionId: r.sessionId
			});
		}
	};
	return {
		async open(e) {
			let n = await resolveAgentSessionStart(e);
			let { target: r } = n;
			return await agentDelegation.resume({
				context: e.context,
				agentName: n.agentName
			}, () => r.kind === `remote` ? startRemoteSession({
				...n,
				target: r
			}, {
				callbackBaseUrl: remoteAccess(n.agentName).callbackBaseUrl(),
				operationId: `agent-session:${n.key}`
			}) : t.start(prepareLocalAgentSession({
				...n,
				target: r
			}), n));
		},
		async send(n) {
			let { address: r } = n;
			let i = e.deliveryId(`send`, r.sessionId, n);
			if (r.kind === `remote`) return await sendRemoteSessionMessage({
				...n,
				address: r
			}, i);
			let a = await t.command({
				...n,
				address: r
			}, localAgentSendCommand({
				...n,
				address: r
			}, i)).catch((e) => {
				throw SessionStrandedError.is(e) ? new NonRetryableError(`Agent "${r.name}" can no longer receive messages: ${e.message}`, { cause: e }) : e;
			});
			if (a.status !== `accepted`) throw new NonRetryableError(`Agent "${r.name}" can no longer receive messages; its session ended.`);
			return {
				deliveryId: i,
				sessionId: a.sessionId
			};
		},
		async cancelTurn(n) {
			let { address: r, context: i } = n;
			try {
				if (r.kind === `remote`) {
					await cancelRemoteSessionTurn(i, r);
					return;
				}
				await t.command({
					...n,
					address: r
				}, {
					kind: `cancel`,
					deliveryId: e.deliveryId(`cancel`, r.sessionId)
				});
			} catch (e) {
				logError(log$14, `failed to cancel an agent session turn`, e, {
					name: r.name,
					sessionId: r.sessionId
				});
			}
		},
		async end({ sessions: e }) {
			await Promise.all(e.map(end));
		},
		async stopLate(n) {
			if (n.address.kind === `remote`) {
				await end(n);
				return;
			}
			let { sessionId: r } = n.address;
			try {
				await t.commandLate(r, agentSessionResetCommand(e.deliveryId(`reset`, r)));
			} catch (e) {
				logError(log$14, `could not stop late child; cleanup is best effort`, e, { sessionId: r });
			}
		}
	};
}
function messageDigest(e, t) {
	let { callId: n, message: r, outputSchema: i, replyId: a, replyTo: o } = e;
	return createHash(`sha256`).update(JSON.stringify({
		callId: n,
		message: r,
		outputSchema: i,
		replyId: a,
		replyTo: o,
		...t
	})).digest(`base64url`).slice(0, 16);
}
const workflowAgentSessions = agentSessionsOver({
	deliveryId: (e, t, n) => {
		let r = `agent-session:${I().workflowRunId}:${c$2().stepId}:${t}:${e}`;
		return n === void 0 ? r : `${r}:${messageDigest(n)}`;
	},
	local: {
		async start(e, { context: t }) {
			let n = createWorkflowRuntime(e.runtime);
			let r = await contextStorage.run(new ContextContainer({ localDevRequest: t.localDevRequest }), () => n.createSession(e.runInput));
			return {
				address: e.address(r.sessionId),
				deliveryId: e.deliveryId
			};
		},
		async command(e, t) {
			let { continuationToken: n, sessionId: r } = e.address;
			let i = await dispatchWorkflowSessionCommand({
				command: t,
				sessionId: r
			});
			if (i.status === `accepted` || i.status === `reset`) return i;
			let a = (await resolveContinuation(n))?.sessionId;
			return a === void 0 || a === r ? i : await dispatchWorkflowSessionCommand({
				command: t,
				sessionId: a
			});
		},
		async commandLate(e, t) {
			try {
				await ot(sessionInboxHookToken(sessionCommandHookToken(e)), t);
			} catch (n) {
				if (!A.is(n) || await resumeSessionStartHook(e, t) === void 0) throw n;
			}
		}
	},
	remote: { callbackBaseUrl: () => resolveWorkflowCallbackBaseUrl(I().url) }
});
async function openAgentSessionStep(e) {
	let { model: t, name: n, reasoning: r } = e;
	let i = messageDigest(e, {
		model: t,
		name: n,
		reasoning: r
	});
	return await workflowAgentSessions.open({
		...e,
		key: `${e.key}:${i}`
	});
}
async function sendAgentSessionMessageStep(e) {
	return await workflowAgentSessions.send(e);
}
async function createRemoteReplyTokenStep() {
	return remoteReplyHookToken(crypto.randomUUID());
}
async function cancelAgentSessionTurnStep(e) {
	await workflowAgentSessions.cancelTurn(e);
}
async function endAgentSessionsStep(e) {
	await workflowAgentSessions.end(e);
}
async function stopLateAgentSessionStep(e) {
	await workflowAgentSessions.stopLate(e);
}
c$1("step//eve@1.30.0//openAgentSessionStep", openAgentSessionStep);
c$1("step//eve@1.30.0//sendAgentSessionMessageStep", sendAgentSessionMessageStep);
c$1("step//eve@1.30.0//createRemoteReplyTokenStep", createRemoteReplyTokenStep);
c$1("step//eve@1.30.0//cancelAgentSessionTurnStep", cancelAgentSessionTurnStep);
c$1("step//eve@1.30.0//endAgentSessionsStep", endAgentSessionsStep);
c$1("step//eve@1.30.0//stopLateAgentSessionStep", stopLateAgentSessionStep);
async function closeSessionStreamStep(e) {
	try {
		let t = e.sessionWritable.getWriter();
		try {
			await t.close();
		} finally {
			t.releaseLock();
		}
	} catch {}
}
c$1("step//eve@1.30.0//closeSessionStreamStep", closeSessionStreamStep);
async function settleContinuationConflictStep(e) {
	await resumeSessionInbox(e.continuationToken, e.command);
}
c$1("step//eve@1.30.0//settleContinuationConflictStep", settleContinuationConflictStep);
function setTurnSteeredBy(e, t) {
	t === void 0 || t.length === 0 ? e.delete(SteeredByKey) : e.set(SteeredByKey, t);
}
function setTurnInitiatorIfUnset(e, t) {
	e.has(InitiatorAuthKey) || e.set(InitiatorAuthKey, t);
}
function appendTurnDeliveryIds(e, t) {
	let n = e.get(TurnDeliveryIdsKey);
	e.set(TurnDeliveryIdsKey, n === void 0 ? [...t] : [.../* @__PURE__ */ new Set([...n, ...t])]);
}
function replaceTurnDeliveryIds(e, t) {
	e.set(TurnDeliveryIdsKey, [...t]);
}
function copySerializedTurnAuthority(e, t) {
	let n = {
		...e,
		[AuthKey.name]: t[AuthKey.name],
		[TurnDeliveryIdsKey.name]: t[TurnDeliveryIdsKey.name]
	};
	return SteeredByKey.name in t ? n[SteeredByKey.name] = t[SteeredByKey.name] : delete n[SteeredByKey.name], n;
}
function appendSerializedTurnDeliveryIds(e, t) {
	let n = e[TurnDeliveryIdsKey.name] ?? [];
	e[TurnDeliveryIdsKey.name] = [.../* @__PURE__ */ new Set([...n, ...t])];
}
const CONSUMED_MESSAGE_KEYS = /* @__PURE__ */ new Set([
	`context`,
	`message`,
	"__eveInputText"
]);
function routeDeliverPayload(e) {
	let t = readHitlState(e.state).relays;
	let n = storedProjection(e.state);
	let taken = (t) => e.allowRoute?.(t) === !1;
	let routeOf = (e) => taken(e) ? void 0 : t.get(e);
	let r = function(e) {
		let t = {
			answers: [],
			consumed: !1
		};
		if (!e.enabled || (e.payload.answers?.length ?? 0) > 0) return t;
		let n = readAnswerText(e.payload);
		if (n === void 0) return t;
		let r = promptQueueHead(e.projection.view, e.taken);
		if (r === void 0 || e.routeOf(r.interactionId) === void 0) return t;
		let i = answerFromText(n, r);
		return i === void 0 ? t : {
			answers: [i],
			consumed: !0
		};
	}({
		enabled: e.resolveMessage === !0,
		payload: e.payload,
		projection: n,
		routeOf,
		taken
	});
	let [i] = r.answers;
	let a = [...e.payload.answers ?? [], ...r.answers];
	let o = /* @__PURE__ */ new Map();
	let s = [];
	let c = [];
	let l = /* @__PURE__ */ new Set();
	let u = [];
	for (let e of a) {
		let t = routeOf(e.interactionId);
		if (t === void 0) {
			isStaleRelayedOrBudgetAnswer(n.view, e.interactionId) ? c.push(e) : s.push(e);
			continue;
		}
		if (l.has(e.interactionId)) continue;
		l.add(e.interactionId), n.view.interactions[e.interactionId]?.request.kind === `budget` && e.optionId === "deny" && u.push({
			answer: e,
			kind: `cancel-turn`
		});
		let r = JSON.stringify([
			t.childContinuationToken,
			t.childSessionInbox?.sessionId ?? ``,
			t.remote?.sessionId ?? ``,
			t.inputSource ?? null,
			t.workflowAsk?.control ?? null
		]);
		let i = o.get(r) ?? {
			answers: [],
			relay: t
		};
		i.answers.push(e), o.set(r, i);
	}
	let d = [...o.values()].map(({ answers: t, relay: n }) => ({
		childContinuationToken: n.childContinuationToken,
		payload: { answers: t },
		...n.childSessionInbox !== void 0 && { childSessionInbox: n.childSessionInbox },
		...i !== void 0 && t.includes(i) && { message: e.payload.message },
		...n.workflowAsk !== void 0 && { workflowAsk: n.workflowAsk },
		...n.remote !== void 0 && { remote: n.remote },
		...n.inputSource !== void 0 && { inputSource: n.inputSource }
	}));
	let f = {};
	for (let [t, n] of Object.entries(e.payload)) t !== `answers` && n !== void 0 && (r.consumed && CONSUMED_MESSAGE_KEYS.has(t) || (f[t] = n));
	return s.length > 0 && (f.answers = s), {
		forChildren: d,
		forSelf: Object.keys(f).length > 0 ? f : void 0,
		parentActions: u,
		refused: c
	};
}
async function sendWorkflowAskAnswers(e, t, n, r) {
	for (let i of t ?? []) {
		let { optionId: t, text: a } = i;
		let o = n === void 0 ? {
			optionId: t,
			status: `answered`,
			text: a
		} : {
			optionId: t,
			responder: n,
			status: `answered`,
			text: a
		};
		let s = {
			kind: `answer`,
			requestId: i.interactionId,
			...r !== void 0 && { responderAuth: r },
			response: o
		};
		await resumeRoutedHook(e.control, s);
	}
}
async function routeProxiedDeliver(e) {
	let t = readDurableSession(e.sessionState);
	let n = storedProjection(t.state).view;
	let r = readHitlState(t.state).relays;
	let { delivery: i, serializedContext: a } = await deliverChannelAnswers({
		...e,
		routable: (e) => r.has(e.interactionId) || isStaleRelayedOrBudgetAnswer(n, e.interactionId)
	});
	let o = /* @__PURE__ */ new Map();
	let s = /* @__PURE__ */ new Map();
	let c = [];
	let l = !hasDelegatedSessionContext(a) && !(i.deliveryMetadata ?? []).some((e) => e.hook !== void 0) && isSteeringDelivery(i, {
		callerCallId: void 0,
		principal: resolveTurnPrincipal(void 0, a)
	}, { heldOnPerson: !0 });
	let u = /* @__PURE__ */ new Set();
	let d = [];
	let f = !1;
	let p = activeTurn(n);
	let m = p === void 0 ? void 0 : waiting(n, p.turnId);
	let askedTurn = (e) => {
		let t = interactionOwner(n, e).turnId;
		return t !== void 0 && n.turns[t]?.status === `running` ? t : m?.on === `interaction` && m.interactions.some((t) => t.interactionId === e.interactionId) ? p?.turnId : void 0;
	};
	let h = [];
	let g = [];
	let _ = [];
	let v = [];
	let y = a[AuthKey.name];
	let b = i.auth === void 0 ? y : i.auth;
	let x = !1;
	let S = [];
	for (let [e, r] of i.payloads.entries()) {
		let a = routeDeliverPayload({
			allowRoute: (e) => !u.has(e),
			payload: r,
			resolveMessage: l,
			state: t.state
		});
		c.push(...a.parentActions);
		let p = [];
		let m = [];
		for (let e of a.forChildren) if (e.workflowAsk !== void 0 && isUnauthenticatedQuestionResponder(y, b)) m.push({
			forChild: e,
			reason: "Authentication is required to answer this question."
		});
		else {
			e.workflowAsk !== void 0 && (x = !0);
			for (let t of e.payload.answers) (e.workflowAsk !== void 0 || n.interactions[t.interactionId]?.request.kind === `question`) && S.push(t.interactionId);
			p.push(e);
		}
		let C = (i.deliveryMetadata ?? []).filter((t) => t.payloadIndex === e);
		let w = p.length === 0 && (a.refused.length > 0 || m.length > 0) && !hasDeliverableParentContent(a.forSelf);
		if (w) {
			let e = [...a.refused.length > 0 ? [staleRelayedAnswerReason(a.refused.map((e) => e.interactionId), n)] : [], ...new Set(m.map(({ reason: e }) => e))].join(`
`);
			let t = deliveryMetadataOf(r.metadata);
			for (let n of C) g.push({
				deliveryId: n.deliveryId,
				...t !== void 0 && { metadata: t },
				reason: e,
				source: deliverySourceOf(n, { scheduleId: i.schedule?.definition })
			});
		} else a.forSelf !== void 0 && o.set(e, a.forSelf);
		let T = C[0]?.deliveryId;
		let recordForwarded = (e) => {
			let t = (r.answers ?? []).indexOf(e);
			let n = {};
			e.optionId !== void 0 && (n.optionId = e.optionId), e.text !== void 0 && (n.text = e.text);
			let i = `response_${T}_forwarded_${t === -1 ? `typed_0` : String(t)}`;
			return _.push({
				deliveryId: T,
				interactionId: e.interactionId,
				responseId: i,
				value: n
			}), i;
		};
		if (p.length > 0 && T !== void 0) {
			let e = p.find((e) => e.message !== void 0);
			let t = p.flatMap((e) => e.payload.answers).map((e) => n.interactions[e.interactionId]).find((e) => e !== void 0 && askedTurn(e) !== void 0);
			let o = t === void 0 ? void 0 : askedTurn(t);
			e !== void 0 && o !== void 0 && (f = !0), a.forSelf === void 0 && o !== void 0 && d.push(...C.map((e) => e.deliveryId));
			let s = deliveryMetadataOf(r.metadata);
			for (let t of C) h.push({
				consumed: a.forSelf === void 0 && o !== void 0 ? {
					parts: e?.message === void 0 ? [] : userPartsOf(e.message),
					turnId: o
				} : void 0,
				continues: a.forSelf !== void 0 || void 0,
				deliveryId: t.deliveryId,
				...s !== void 0 && { metadata: s },
				principal: principalOf$1(i.auth),
				source: deliverySourceOf(t, { scheduleId: i.schedule?.definition })
			});
			for (let e of p) for (let t of e.payload.answers) recordForwarded(t);
		} else if (m.length > 0 && !w && T !== void 0) for (let e of C) h.push({
			continues: !0,
			deliveryId: e.deliveryId,
			principal: principalOf$1(i.auth),
			source: e.channelKind === void 0 ? void 0 : { channel: e.channelKind }
		});
		if (m.length > 0 && T !== void 0) for (let { forChild: e, reason: t } of m) for (let n of e.payload.answers) v.push({
			reason: t,
			responseId: recordForwarded(n)
		});
		for (let [e, t] of p.entries()) {
			if (t.workflowAsk !== void 0 || t.message !== void 0) for (let { interactionId: e } of t.payload.answers) u.add(e);
			let n = JSON.stringify([
				t.childContinuationToken,
				t.childSessionInbox?.sessionId ?? ``,
				t.remote?.sessionId ?? ``,
				t.inputSource ?? null,
				t.workflowAsk?.control ?? null
			]);
			let r = s.get(n) ?? {
				workflowAsk: t.workflowAsk,
				remote: t.remote,
				childContinuationToken: t.childContinuationToken,
				childSessionInbox: t.childSessionInbox,
				metadata: [],
				payloads: [],
				answeredBy: /* @__PURE__ */ new Map()
			};
			for (let { interactionId: e } of t.payload.answers) {
				let t = r.answeredBy.get(e) ?? /* @__PURE__ */ new Set();
				r.answeredBy.set(e, t.add(T));
			}
			let i = r.payloads.length;
			r.payloads.push(t.payload);
			for (let t of C) r.metadata.push({
				...t,
				deliveryId: forwardedShareId(t.deliveryId, e),
				payloadIndex: i
			});
			s.set(n, r);
		}
	}
	if (g.length > 0) {
		let e = /* @__PURE__ */ new Set([...h.map((e) => e.deliveryId), ...(i.deliveryMetadata ?? []).filter((e) => o.has(e.payloadIndex)).map((e) => e.deliveryId)]);
		for (let t of g) e.has(t.deliveryId) || (e.add(t.deliveryId), h.push({
			deliveryId: t.deliveryId,
			...t.metadata !== void 0 && { metadata: t.metadata },
			principal: principalOf$1(i.auth),
			refused: { reason: t.reason },
			source: t.source
		}));
	}
	let C = b != null && principalOf(b) !== "anonymous" ? b : void 0;
	let w = e.sessionState;
	if (S.length > 0 && C !== void 0) {
		let i = sessionView(storedProjection(t.state), t.state).turn;
		let a = [];
		for (let e of S) {
			let t = n.interactions[e];
			t?.origin !== void 0 && (`callId` in t.origin && typeof t.origin.callId == `string` && a.push(t.origin.callId), `taskId` in t.origin && typeof t.origin.taskId == `string` && a.push(t.origin.taskId)), t?.subject !== void 0 && (`callId` in t.subject && a.push(t.subject.callId), `taskId` in t.subject && a.push(t.subject.taskId));
			let o = r.get(e)?.runId;
			if (o !== void 0) {
				for (let e of i.detached ?? []) isObject(e.state) && e.state.runId === o && (a.push(e.callId), e.task?.taskId !== void 0 && a.push(e.task.taskId));
				for (let e of i.batches) for (let [t, n] of Object.entries(e.work)) n.phase.kind === `running_driver` && isObject(n.phase.driver.state) && n.phase.driver.state.runId === o && a.push(t);
			}
		}
		let o = taintContinuationsForQuestionResponder(i, a, C);
		if (o.updates.length > 0) w = replaceDurableSessionSnapshot({
			session: saveTransition(t, saveContinuations(sessionView(storedProjection(t.state), t.state), o.updates)),
			state: e.sessionState
		});
	}
	let T = {
		serializedContext: function(e, t) {
			let n = { ...e };
			if (t.auth !== void 0 && (n[AuthKey.name] = continueTurnAuth(e[AuthKey.name], t.auth, void 0, t.preserveAuthAttributes)), t.steeredByResponder !== void 0) {
				let e = n[SteeredByKey.name] ?? [];
				let r = taintSteeredBy(e, n[AuthKey.name], t.steeredByResponder);
				r.length > 0 && (n[SteeredByKey.name] = r);
			}
			return t.deliveryIds.length > 0 && appendSerializedTurnDeliveryIds(n, t.deliveryIds), n;
		}(a, {
			auth: f ? i.auth : void 0,
			deliveryIds: d,
			preserveAuthAttributes: i.preserveAuthAttributes,
			steeredByResponder: x ? C : void 0
		}),
		sessionState: w
	};
	let E = !1;
	let D = h.filter((e) => e.consumed !== void 0);
	let O = D.length === 0 ? T : await commitSessionStep({
		...T,
		rerun: e.rerun,
		sessionWritable: e.sessionWritable
	}, (e) => [routeAnswer(e, {
		deliveries: D,
		forwarded: [],
		decided: []
	})], {
		origin: `own`,
		cancelTurn: () => {
			E = !0;
		}
	});
	if (E) {
		let t = storedProjection(readDurableSession(O.sessionState).state).view;
		let n = (i.deliveryMetadata ?? []).filter(({ deliveryId: e, payloadIndex: n }) => o.has(n) && t.deliveries[e]?.status !== `settled`);
		if (n.length === 0) return {
			...O,
			kind: `cancel-turn`
		};
		let r = await publishSessionEvents({
			...O,
			rerun: e.rerun,
			sessionWritable: e.sessionWritable
		}, [admitDeliveries(n.map(({ channelKind: e, deliveryId: n }) => ({
			deliveryId: n,
			ignored: {},
			principal: principalOf$1(i.auth),
			recorded: t.deliveries[n] !== void 0,
			source: e === void 0 ? void 0 : { channel: e }
		})))]);
		return {
			kind: `cancel-turn`,
			serializedContext: r.serializedContext,
			sessionState: r.sessionState
		};
	}
	let k = {};
	let A = [];
	let j = new Set(c.map((e) => e.answer.interactionId));
	let M = /* @__PURE__ */ new Set();
	let N = /* @__PURE__ */ new Set();
	let P = /* @__PURE__ */ new Set();
	let withdrawTarget = (e) => {
		P.add(e);
		for (let [t, n] of r) deliveryTargetKey(n) === e && !M.has(t) && N.add(t);
	};
	for (let [e, t] of s) {
		let o = deliveryTargetKey(t);
		if (!P.has(o)) try {
			if (t.workflowAsk !== void 0) {
				let e = coalesceDeliverPayloads(t.payloads).answers ?? [];
				for (let n of e) await sendWorkflowAskAnswers(t.workflowAsk, [n], principalOf$1(i.auth), C), M.add(n.interactionId), A.push({
					answer: n,
					outcome: `accepted`
				});
			} else if (t.remote !== void 0) {
				let { remote: o } = t;
				let s = await deserializeContext(a);
				let c = await resolveRemoteAgentStreamHeaders({
					subagentRegistry: s.get(SessionAgentKey)?.roster({}).remote,
					name: o.name,
					dynamicBinding: o.dynamicBinding,
					resolverId: o.resolverId,
					url: o.url
				});
				let l = coalesceDeliverPayloads(t.payloads).answers ?? [];
				let u = await respondToRemoteAgentSession({
					remote: o,
					headers: c,
					auth: i.auth,
					idempotencyKey: await answersIdempotencyKey(i, e),
					responses: remoteAnswers(n, l)
				});
				for (let [e, n] of t.answeredBy) {
					M.add(e);
					let t = r.get(e);
					let [i, ...a] = n;
					u !== void 0 && t !== void 0 && (i === void 0 || a.length > 0 || (k[e] = {
						...t,
						receipts: {
							...t.receipts,
							[u]: i
						}
					}));
				}
				if (o.earlierProtocol === 2) for (let e of protocolTwoAnswersSettledOnForward({
					answers: l,
					decidedHere: j,
					kindOf: (e) => n.interactions[e]?.request.kind
				})) A.push({
					answer: e,
					outcome: `accepted`
				});
			} else {
				await resumeRoutedSessionInbox(t.childSessionInbox ?? t.childContinuationToken, {
					...i,
					deliveryMetadata: t.metadata.length === 0 ? void 0 : t.metadata,
					payloads: t.payloads
				});
				for (let e of t.answeredBy.keys()) M.add(e);
			}
		} catch (e) {
			if (!isChildTargetGone(e)) throw e;
			withdrawTarget(o);
		}
	}
	let F = c.filter((e) => !N.has(e.answer.interactionId));
	let I = await commitSessionStep({
		...O,
		rerun: e.rerun,
		sessionWritable: e.sessionWritable
	}, (e) => [routeAnswer(e, {
		decided: [...A, ...F.map((e) => ({
			answer: e.answer,
			outcome: `declined`
		}))],
		deliveries: h,
		forwarded: _,
		...v.length > 0 && { refused: v },
		relays: Object.keys(k).length === 0 ? void 0 : k,
		withdrawn: N.size === 0 ? void 0 : [...N]
	})], { origin: `relayed` });
	if (F[0] !== void 0) return {
		...I,
		kind: F[0].kind
	};
	let L = [...o].sort(([e], [t]) => e - t);
	let R = L.length === 0 ? void 0 : selectDeliveryPayloads(i, L.map(([e, t]) => ({
		index: e,
		payload: t
	})));
	return {
		...I,
		kind: `continue`,
		remainder: R
	};
}
function isChildTargetGone(e) {
	return isRunTargetGone(e) || e instanceof StrandedSessionOwnerError || isOwnerDeploymentDeletedError(e) || e instanceof RemoteAgentSessionGoneError;
}
function deliveryTargetKey(e) {
	return e.workflowAsk === void 0 ? e.remote === void 0 ? `local:${logicalSessionToken(e.childSessionInbox ?? e.childContinuationToken)}` : JSON.stringify([
		`remote`,
		e.remote.url,
		e.remote.sessionId
	]) : `workflow:${e.workflowAsk.control}`;
}
function remoteAnswers(e, t) {
	return t.map((t) => ({
		...t,
		interactionId: e.interactions[t.interactionId]?.origin?.interactionId ?? t.interactionId
	}));
}
async function answersIdempotencyKey(e, t) {
	let n = (e.deliveryMetadata ?? []).map((e) => e.deliveryId);
	if (n.length === 0) return;
	let r = JSON.stringify([n, t]);
	let i = await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(r));
	return `eve-answers:${Array.from(new Uint8Array(i), (e) => e.toString(16).padStart(2, `0`)).join(``)}`;
}
async function mapHeldAnswersStep(e) {
	return await withSessionStateDelta(e, async (e) => {
		let t = new Set(e.requestIds);
		let n = await deliverChannelAnswers({
			...e,
			routable: (e) => t.has(e.interactionId)
		});
		return n.delivery === e.delivery ? { delivery: void 0 } : {
			delivery: n.delivery,
			serializedContext: n.serializedContext
		};
	});
}
async function deliverChannelAnswers(e) {
	let { routable: t } = e;
	if (!e.delivery.payloads.some((e) => e.answers?.some((e) => !t(e)) === !0)) return e;
	let n = await deserializeContext(e.serializedContext);
	let r = n.require(ChannelKey);
	if (r.deliver === void 0) return e;
	let i = r.state ?? {};
	let a = !1;
	let o = [];
	for (let s of e.delivery.payloads) {
		if (s.answers === void 0) {
			o.push(s);
			continue;
		}
		let c = [];
		for (let o of s.answers) {
			if (t(o)) {
				c.push(o);
				continue;
			}
			let l = buildAdapterContext({
				...r,
				state: structuredClone(i)
			}, n);
			let u = (await contextStorage.run(n, () => r.deliver({
				...s,
				...e.delivery.auth !== void 0 && { auth: e.delivery.auth },
				answers: [o],
				message: void 0
			}, l)))?.answers?.filter(t) ?? [];
			u.length === 0 ? c.push(o) : (a = !0, i = l.state, c.push(...u));
		}
		o.push({
			...s,
			answers: c
		});
	}
	return a ? (setChannelContext(n, {
		...r,
		state: i
	}), {
		delivery: {
			...e.delivery,
			payloads: o
		},
		serializedContext: serializeContext(n)
	}) : e;
}
c$1("step//eve@1.30.0//mapHeldAnswersStep", mapHeldAnswersStep);
const log$13 = createLogger(`execution.wire`);
async function reportDroppedWirePayloadStep(e) {
	log$13.error(`dropping undecodable wire payload`, {
		detail: e.detail,
		family: e.family
	});
}
c$1("step//eve@1.30.0//reportDroppedWirePayloadStep", reportDroppedWirePayloadStep);
const log$12 = createLogger(`execution.session.finalization`);
async function reportSessionSandboxCleanupFailureStep(e) {
	logError(log$12, `failed to clean up terminal session sandbox`, e.error, {
		outcome: e.outcome,
		sessionId: e.sessionId
	});
}
async function endSessionSandboxStep(e) {
	let t = await deserializeContext(e.serializedContext);
	await withContextScope(t, hydrateDurableSession(readDurableSession(e.sessionState)), async (n) => (await t.get(SandboxTerminalCleanupKey)?.(e.reason), {
		result: void 0,
		session: n
	}));
}
c$1("step//eve@1.30.0//reportSessionSandboxCleanupFailureStep", reportSessionSandboxCleanupFailureStep);
c$1("step//eve@1.30.0//endSessionSandboxStep", endSessionSandboxStep);
function isSessionStateIdleForHandoff(e) {
	let { state: t } = readDurableSession(e.sessionState);
	let { foreground: n } = readWorkflowToolContinuations(t);
	let r = n.map(({ continuation: { state: e, ...t } }) => t);
	if (holdsHitlRequests(t)) return !1;
	let i = storedProjection(t);
	return sessionWait({
		activeTurnId: activeTurnIdOf(i),
		hasQueuedTurnInput: queuedInput(t) !== void 0,
		hasOtherPersonWait: openInteractions(i.view).length > 0,
		ownOpenRequestIds: /* @__PURE__ */ new Set(),
		taskCallIds: [],
		tables: i.view
	}, 0, r).kind === `idle`;
}
async function claimHookOwnership(e) {
	let t;
	try {
		t = await e.getConflict();
	} catch (t) {
		return await disposeAndThrow(e, t);
	}
	if (t !== null) return await disposeAndThrow(e, createHookConflictError(e.token, t.runId));
}
async function disposeHook(e) {
	await e.dispose();
}
async function disposeAndThrow(e, t) {
	try {
		await disposeHook(e);
	} catch {}
	throw t;
}
function createHookConflictError(e, t) {
	let n = ` (run "${t}")`;
	return Object.assign(Error(`Hook token "${e}" is already in use${n}`), {
		conflictingRunId: t,
		name: `HookConflictError`,
		token: e
	});
}
function traceSessionHandover(e, t, n, r) {
	try {
		let i = trace.getActiveSpan();
		if (i === void 0) return;
		let a = c$2();
		let o = {
			"eve.session.id": t,
			"eve.handoff.attempt_key": n,
			"workflow.run.id": I().workflowRunId,
			"workflow.step.id": a.stepId,
			"eve.handoff.step_attempt": a.attempt,
			...r
		};
		for (let [e, t] of Object.entries(o)) t !== void 0 && i.setAttribute(e, t);
		i.addEvent(`eve.session.handover.${e}`, o);
	} catch {}
}
const log$11 = createLogger(`execution.handoff`);
async function startSuccessorStep(e) {
	let { activationToken: t, anchorRunId: n, checkpoint: r, sessionWritable: i, targetDeploymentId: a, ...o } = e;
	let { capabilities: s } = await W();
	if (s?.hookForceClaim !== !0 || s.hookRetention?.active !== !0) return log$11.warn(`session handoff unavailable: the Workflow world cannot force-claim hooks`, { sessionId: n }), { kind: `unsupported` };
	if (!isSessionStateIdleForHandoff(r)) return { kind: `not-idle` };
	let c = {
		...o,
		activationToken: t,
		checkpoint: r,
		handoffVersion: 3,
		kind: `handoff`,
		ownerDeploymentId: a,
		sessionWritable: i,
		sessionId: n
	};
	return {
		kind: `started`,
		runId: (await startWorkflowOnDeployment(workflowEntryReference, [c], a, r.retention === void 0 ? void 0 : { experimental_retention: r.retention })).runId
	};
}
startSuccessorStep.maxRetries = 0;
async function hasRunEndedStep(e) {
	return await hasRunEnded(e.runId);
}
async function prepareSuccessorStep(e) {
	let { migration: t } = e;
	let unreadable = (t) => (log$11.warn(`session handoff refused: this deployment cannot read the checkpoint`, {
		detail: t,
		readableCheckpointVersion: 21,
		sessionId: e.sessionId
	}), {
		kind: `incompatible`,
		reason: `checkpoint-version`
	});
	if (t.kind === `incompatible`) return unreadable(t.detail);
	let refuse = (e) => {
		if (t.kind === `pre-v27`) return unreadable(e);
		throw Error(e);
	};
	let n = t.kind === `pre-v27` ? t.imported.checkpoint : t.checkpoint;
	let r = n.sessionTimeoutMs;
	if (r !== !1 && (typeof r != `number` || !Number.isFinite(r) || r < 0)) return refuse(`Session checkpoint contains an invalid timeout duration.`);
	let i;
	try {
		i = await deserializeContext(n.serializedContext);
	} catch (e) {
		if (e instanceof IncompatibleStateLayoutError) return unreadable(e.message);
		throw e;
	}
	return sessionAgent(i), readDurableSession(n.sessionState), isSessionStateIdleForHandoff(n) ? await holdsEveryAddress(e.source) ? (await recordSessionOwner(e.sessionId), t.kind === `pre-v27` && log$11.info(`session handoff accepted from an owner before v27`, { sessionId: e.sessionId }), { kind: `valid` }) : { kind: `source-gone` } : refuse(`Session checkpoint contains pending work and cannot be handed off.`);
}
async function holdsEveryAddress(e) {
	return (await mapConcurrent(e.hookTokens, (e) => findSessionHookHolder(sessionInboxHookToken(e)), 16)).every((t) => t?.runId === e.runId);
}
async function reportSessionHandoffRetainedStep(e) {
	log$11.warn(`session handoff failed; the current owner keeps the session`, {
		...e,
		checkpointVersion: 21
	});
}
async function recordSessionOwnerStep(e) {
	await recordSessionOwner(e.sessionId);
}
async function recordSessionOwner(e) {
	let { setAttributes: t } = await import("./_22.mjs");
	await t({
		["$eve.session"]: e,
		["$eve.direct_reply"]: `1`,
		["$eve.prewarm"]: `1`,
		["$eve.version"]: resolveInstalledPackageInfo().version
	}, { allowReservedAttributes: !0 });
}
async function signalSessionOwnerActivationStep(e) {
	try {
		await ot(e.token, e.activation);
	} catch (e) {
		if (!A.is(e)) throw e;
	}
}
async function reportSessionTakenOverOutsideAttemptStep(e) {
	log$11.error(`session taken over with no handoff attempt open; this run leaves without finalizing`, { sessionId: e.sessionId });
}
async function reportHandoverPartStuckStep(e) {
	log$11.warn(`session handover part keeps failing; the previous owner keeps retrying`, e);
}
async function sendSessionHandoverPartStep(e) {
	let t = {
		"eve.handoff.buffered_payload_count": e.bufferedPayloadCount,
		"eve.handoff.part_index": e.part.index
	};
	e.part.index === 0 && traceSessionHandover(`forwarding_started`, e.sessionId, e.part.attemptKey, t);
	try {
		let n = await ot(sessionInboxHookToken(sessionCommandHookToken(e.sessionId)), {
			...e.part,
			kind: `handover`
		});
		return traceSessionHandover(e.part.final === !0 ? `final_submitted` : `part_submitted`, e.sessionId, e.part.attemptKey, {
			...t,
			"eve.handoff.destination_run_id": n.runId
		}), `delivered`;
	} catch (e) {
		if (A.is(e)) return `session-ended`;
		throw e;
	}
}
async function signalSessionAnchorStep(e) {
	let t = e.sessionId ?? (e.token.endsWith(`:anchor`) ? e.token.slice(0, -7) : void 0);
	let n = !1;
	try {
		let r = await ot(e.token, e.result);
		t ??= r.runId;
		let i = await W();
		if (i.getEncryptionKeyForRun !== void 0) try {
			let e = r.resumeContext?.deploymentId ?? (await i.runs.get(r.runId, { resolveData: `none` })).deploymentId;
			await i.getEncryptionKeyForRun(r.runId, { deploymentId: e });
		} catch (e) {
			isOwnerDeploymentDeletedError(e) && (n = !0);
		}
	} catch (e) {
		if (A.is(e)) return;
		if (!isOwnerDeploymentDeletedError(e)) throw e;
		n = !0;
	}
	if (n) {
		if (t !== void 0 && t.length > 0) try {
			await og$1(await W(), t, { cancelReason: `Session ended: its deployment was retired` });
		} catch (e) {
			if (!isRunInactive(e)) throw e;
		}
		log$11.warn(`cancelled session anchor whose deployment was deleted`, {
			anchorRunId: t,
			token: e.token
		});
	}
}
async function readSessionStreamTailStep(e) {
	return await readSessionStreamTailIndex(e.sessionId);
}
async function endRetiredTaskRunsStep(e) {
	log$11.info(`ending task runs retired by a session handoff`, {
		runIds: e.runs.map((e) => e.runId),
		sessionId: e.sessionId
	}), await stopRuns(e.runs.map((e) => ({
		ends: !0,
		run: e
	})), {
		kind: `end`,
		reason: "The session moved to a new deployment."
	}, { waitForEnd: !1 });
}
c$1("step//eve@1.30.0//startSuccessorStep", startSuccessorStep);
c$1("step//eve@1.30.0//hasRunEndedStep", hasRunEndedStep);
c$1("step//eve@1.30.0//prepareSuccessorStep", prepareSuccessorStep);
c$1("step//eve@1.30.0//reportSessionHandoffRetainedStep", reportSessionHandoffRetainedStep);
c$1("step//eve@1.30.0//recordSessionOwnerStep", recordSessionOwnerStep);
c$1("step//eve@1.30.0//signalSessionOwnerActivationStep", signalSessionOwnerActivationStep);
c$1("step//eve@1.30.0//reportSessionTakenOverOutsideAttemptStep", reportSessionTakenOverOutsideAttemptStep);
c$1("step//eve@1.30.0//reportHandoverPartStuckStep", reportHandoverPartStuckStep);
c$1("step//eve@1.30.0//sendSessionHandoverPartStep", sendSessionHandoverPartStep);
c$1("step//eve@1.30.0//signalSessionAnchorStep", signalSessionAnchorStep);
c$1("step//eve@1.30.0//readSessionStreamTailStep", readSessionStreamTailStep);
c$1("step//eve@1.30.0//endRetiredTaskRunsStep", endRetiredTaskRunsStep);
const log$10 = createLogger(`execution.session.idle-sandbox`);
async function withinIdleStopTimeout(e) {
	let t = new AbortController();
	let n;
	let r = new Promise((e, r) => {
		n = setTimeout(() => {
			let e = Error(`The sandbox provider did not stop the idle sandbox within 120 seconds.`);
			t.abort(e), r(e);
		}, 12e4);
	});
	try {
		await Promise.race([e(t.signal), r]);
	} finally {
		clearTimeout(n);
	}
}
async function stopIdleSessionSandboxStep(e) {
	return await withSessionStateDelta(e, stopIdleSessionSandbox);
}
stopIdleSessionSandboxStep.maxRetries = 0;
async function stopIdleSessionSandbox(e) {
	let t = readDurableSession(e.sessionState);
	try {
		let n = await deserializeContext(e.serializedContext);
		await withContextScope(n, hydrateDurableSession(t), async (e) => {
			let t = n.get(SandboxKey);
			return t !== void 0 && await withinIdleStopTimeout((e) => t.stopIdle({ signal: e })), {
				result: void 0,
				session: e
			};
		});
	} catch (t) {
		log$10.warn(`failed to stop an idle session sandbox; the provider's own timeout still applies`, {
			error: t,
			sessionId: e.sessionState.sessionId
		});
	}
	return { sessionState: replaceDurableSessionSnapshot({
		session: {
			...t,
			sandboxState: clearSandboxRunning(t.sandboxState)
		},
		state: e.sessionState
	}) };
}
c$1("step//eve@1.30.0//stopIdleSessionSandboxStep", stopIdleSessionSandboxStep);
function waitingTasks(e, t, n) {
	if (n === void 0 || !canSupersedeWaitingTasks(t, e.serializedContext, n)) return [];
	let r = readDurableSession(e.sessionState);
	let i = new Set((t.deliveryMetadata ?? []).map((e) => e.deliveryId));
	return tasksAwaitingPerson(storedProjection(r.state).view, r.state, i);
}
function answersPromptHead(e) {
	let t = unsettledResponseInteractionIds(e);
	let n = promptQueueHead(e, (e) => t.has(e));
	return (e) => {
		if ((e.answers?.length ?? 0) > 0 || n === void 0) return !1;
		let t = readAnswerText(e);
		return t !== void 0 && answerFromText(t, n) !== void 0;
	};
}
function runRequestIds(e, t) {
	return [...readHitlState(e.state).relays].filter(([, e]) => e.runId === t).map(([e]) => e);
}
function updateDetachedEntry(e, t) {
	let n = t.cancelled ? `cancelled` : t.activeCalls.length > 0 ? `working` : `idle`;
	return {
		...e,
		state: packJsonRecord(t),
		task: e.task && {
			...e.task,
			holdsTurn: n === `working`,
			...t.cancelled && {
				keepTaskOpen: void 0,
				resumable: void 0
			},
			status: n,
			...n !== `working` && { waitingOn: void 0 }
		}
	};
}
function saveUpdatedContinuations(e, t, n) {
	if (n.length === 0) return e;
	let r = sessionView(storedProjection(t.state), t.state);
	return replaceDurableSessionSnapshot({
		session: saveTransition(t, saveContinuations(r, n)),
		state: e
	});
}
function removeFinishedRuns(e, t) {
	if (t.length === 0) return e;
	let n = readDurableSession(e.sessionState);
	let r = new Set(t);
	let { detached: i } = readWorkflowToolContinuations(n.state);
	let a = !1;
	for (let { continuation: e, state: t } of i) {
		if (!r.has(t.runId)) continue;
		let i = sessionView(storedProjection(n.state), n.state);
		n = saveTransition(n, endContinuation(i, e.callId, `cancelled`)), a = !0;
	}
	return a ? {
		...e,
		sessionState: replaceDurableSessionSnapshot({
			session: n,
			state: e.sessionState
		})
	} : e;
}
async function cancelWorkflowWork(e) {
	let t = readDurableSession(e.sessionState);
	let { detached: n } = readWorkflowToolContinuations(t.state);
	let r = new Map(n.map((e) => [e.state.taskId, e]));
	let i = [];
	let a = [];
	let o = [];
	let s = {
		reason: e.reason,
		status: `cancelled`
	};
	let c = [];
	let l = e.turnCalls === !0 ? waitedCallRuns(t) : [];
	for (let n of e.taskIds) {
		let l = r.get(n);
		if (l === void 0 || l.state.cancelled === !0) continue;
		let { continuation: u, state: d } = l;
		let f = d.resumable && d.taskKind !== `agent`;
		let p = {
			hookToken: d.hookToken,
			runId: d.runId
		};
		if (f) {
			if (d.activeCalls.length === 0) continue;
			a.push((e) => settleTask(e, {
				calls: d.activeCalls,
				outcome: s
			}));
			let e = d.started ? (({ heldCommands: e, ...t }) => ({
				...t,
				activeCalls: []
			}))(d) : {
				...d,
				activeCalls: [],
				heldCommands: [{
					kind: `cancel`,
					reason: "The task was cancelled."
				}]
			};
			i.push(updateDetachedEntry(u, e)), d.started && c.push({
				ends: !1,
				run: p
			});
			continue;
		}
		d.activeCalls.length > 0 && a.push((e) => settleTask(e, {
			calls: d.activeCalls,
			outcome: s
		})), a.push((e) => endTask(e, {
			outcome: s,
			taskId: n
		}));
		let m = runRequestIds(t, d.runId);
		let h = e.reason === `superseded-by-message` ? `superseded-by-message` : void 0;
		o.push((e) => finishRun(e, {
			reason: h,
			requestIds: m,
			taskId: n
		}));
		let { heldCommands: g, ..._ } = d;
		i.push(updateDetachedEntry(u, {
			..._,
			activeCalls: [],
			cancelled: !0
		})), c.push({
			ends: !0,
			run: p
		});
	}
	let u = saveUpdatedContinuations(e.sessionState, t, i);
	let d = await commitSessionStep({
		...e,
		sessionState: u
	}, (e) => o.map((t) => t(e)), { origin: `relayed` });
	let f = await commitSessionStep({
		...e,
		...d
	}, (e) => a.map((t) => t(e)), { origin: `own` });
	let [p] = await Promise.all([
		stopRuns(c.filter((e) => e.ends), {
			kind: `end`,
			reason: "The task was cancelled."
		}, { waitForEnd: !1 }),
		stopRuns(c.filter((e) => !e.ends), {
			kind: `cancel`,
			reason: "The task was cancelled."
		}, { waitForEnd: !1 }),
		stopRuns(l, {
			kind: `cancel`,
			reason: "The turn that called the tool was cancelled."
		})
	]);
	return removeFinishedRuns(f, p);
}
async function retireIdleWorkflowTasks(e) {
	let t = readDurableSession(e.sessionState);
	let n = idleResumableWorkflowTasks(t.state);
	if (n.length === 0) return {
		serializedContext: e.serializedContext,
		sessionState: e.sessionState
	};
	let r = new Set(n.map((e) => e.taskId));
	let { detached: i } = readWorkflowToolContinuations(t.state);
	let a = i.flatMap(({ continuation: e, state: t }) => {
		if (!r.has(t.taskId)) return [];
		let { heldCommands: n, ...i } = t;
		return [updateDetachedEntry(e, {
			...i,
			activeCalls: [],
			cancelled: !0,
			resumable: !1
		})];
	});
	let o = {
		reason: `deployment-handoff`,
		status: `cancelled`
	};
	return removeFinishedRuns(await commitSessionStep({
		...e,
		sessionState: saveUpdatedContinuations(e.sessionState, t, a)
	}, (e) => n.map(({ taskId: t }) => endTask(e, {
		outcome: o,
		taskId: t
	})), { origin: `own` }), await stopRuns(n.map(({ hookToken: e, runId: t }) => ({
		ends: !0,
		run: {
			hookToken: e,
			runId: t
		}
	})), {
		kind: `end`,
		reason: "The session moved to a new deployment."
	}, { waitForEnd: !1 }));
}
const log$9 = createLogger(`execution.session.ingest-delivery`);
async function ingestDeliveryStep(e) {
	return await withSessionStateDelta(e, ingest);
}
async function ingest(e) {
	let t = e.route === !1 ? {
		...e,
		kind: `continue`,
		remainder: e.delivery
	} : await routeProxiedDeliver(e);
	let n = {
		serializedContext: t.serializedContext,
		sessionState: t.sessionState
	};
	if (t.kind === `cancel-turn`) return {
		...n,
		kind: `cancel-turn`
	};
	let r = t.remainder;
	if (r === void 0) return {
		...n,
		kind: `consumed`
	};
	let i = e.waiting ?? waitingTasks(n, r, e.turn);
	if (i.length === 0) return {
		...n,
		delivery: r,
		kind: `queue`
	};
	let a = storedProjection(readDurableSession(n.sessionState).state).view;
	let o = answersPromptHead(a);
	let s = r.payloads.filter((e) => e.message !== void 0);
	if (s.every(o)) return {
		...n,
		delivery: r,
		kind: `queue`
	};
	let c = await deserializeContext(n.serializedContext);
	let l = await keptByChannel(c, r, s);
	if (l === void 0 || l.every(o)) return {
		...n,
		delivery: r,
		kind: `queue`
	};
	let { deliveries: u } = planAdmission({
		channelKind: c.get(ChannelInstrumentationKey)?.kind ?? getAdapterKind(c.require(ChannelKey)),
		delivery: r,
		payloads: l.map((e) => ({
			input: { message: e.message },
			payload: e
		})),
		status: (e) => a.deliveries[e]?.status
	});
	return {
		...await cancelWorkflowWork({
			...e,
			...await publishSessionEvents({
				...e,
				...n
			}, [admitDeliveries(u)]),
			reason: `superseded-by-message`,
			taskIds: i.map((e) => e.id)
		}),
		context: formatSupersededTasksContext(i),
		delivery: r,
		kind: `steer`
	};
}
async function keptByChannel(e, t, n) {
	let r = e.require(ChannelKey);
	if (t.reply === !0 || r.deliver === void 0) return n;
	let i = buildAdapterContext({
		...r,
		state: structuredClone(r.state ?? {})
	}, e);
	let a = [];
	try {
		for (let o of n) (await contextStorage.run(e, () => r.deliver(t.auth === void 0 ? o : {
			...o,
			auth: t.auth
		}, i)))?.message !== void 0 && a.push(o);
	} catch (e) {
		log$9.warn(`the channel deliver hook failed while checking a follow-up; the turn retries it`, { error: e });
		return;
	}
	return a;
}
c$1("step//eve@1.30.0//ingestDeliveryStep", ingestDeliveryStep);
const log$8 = createLogger(`context.prewarm`);
const sessionPrewarmers = [sandboxPrewarmer];
function startSessionPrewarmers(e, t) {
	for (let n of sessionPrewarmers) try {
		n.start(e, t);
	} catch (r) {
		log$8.warn(`session prewarmer failed to start; its work runs when needed`, {
			error: r,
			phase: t,
			prewarmer: n.name,
			sessionId: e.get(SessionIdKey)
		});
	}
}
const log$7 = createLogger(`execution.session.prewarm`);
async function prewarmSessionStep(e) {
	return await withSessionStateDelta(e, prewarmSession);
}
async function prewarmSession(e) {
	try {
		let t = await deserializeContext(e.serializedContext);
		let r = await withContextScope(t, hydrateDurableSession(readDurableSession(e.sessionState)), async (e) => (startSessionPrewarmers(t, `session`), {
			result: void 0,
			session: e
		}));
		return {
			sandboxRunning: r.session.sandboxState?.running,
			serializedContext: serializeContext(t),
			sessionState: replaceDurableSessionSnapshot({
				session: projectToDurableSession(r.session),
				state: e.sessionState
			})
		};
	} catch (t) {
		return log$7.warn(`session prewarm failed; the first turn does this work instead`, {
			error: t,
			sessionId: e.sessionState.sessionId
		}), {};
	}
}
c$1("step//eve@1.30.0//prewarmSessionStep", prewarmSessionStep);
async function settleControlDeliveryStep(e) {
	return await withSessionStateDelta(e, (t) => publishSessionEvents(t, [settleControl(e.settlement)]));
}
c$1("step//eve@1.30.0//settleControlDeliveryStep", settleControlDeliveryStep);
async function settleDuplicateDeliveryStep(e) {
	return await withSessionStateDelta(e, (t) => {
		let n = storedProjection(readDurableSession(t.sessionState).state).view;
		let { deliveries: r } = planAdmission({
			channelKind: `http`,
			delivery: e.delivery,
			payloads: e.delivery.payloads.flatMap((t, r) => {
				let i = e.delivery.deliveryMetadata?.find((e) => e.payloadIndex === r);
				return i !== void 0 && n.deliveries[i.deliveryId] !== void 0 ? [] : [{
					payload: t,
					input: void 0
				}];
			})
		});
		return publishSessionEvents(t, [admitDeliveries(r.map((e) => e.ignored === void 0 ? e : {
			...e,
			ignored: { reason: `duplicate idempotency key` }
		}))]);
	});
}
c$1("step//eve@1.30.0//settleDuplicateDeliveryStep", settleDuplicateDeliveryStep);
async function startSessionTimeoutStep(e) {
	let { retention: t, ...n } = e;
	return { runId: (await startWorkflowOnCurrentDeployment(sessionTimeoutWorkflowReference, [n], t === void 0 ? void 0 : { experimental_retention: t })).runId };
}
async function signalSessionTimeoutStep(e) {
	try {
		await resumeSessionInbox(e.token, {
			kind: `session-timeout`,
			ownerRunId: e.ownerRunId
		});
	} catch (t) {
		if (t instanceof StrandedSessionOwnerError) {
			if (t.ownerRunId !== e.ownerRunId) return;
			await endStrandedSession(t, e.token, `timeout`);
			return;
		}
		if (!isInactiveTimeoutTarget(t)) throw t;
	}
}
async function cancelSessionTimeoutStep(e) {
	try {
		await og$1(await W(), e.runId, { cancelReason: `Session ended before its timeout` });
	} catch (e) {
		if (!isInactiveTimeoutTarget(e)) throw e;
	}
}
function isInactiveTimeoutTarget(e) {
	for (let t of walkCauseChain(e)) if (A.is(t) || tt.is(t) || P.is(t) || j.is(t)) return !0;
	return !1;
}
c$1("step//eve@1.30.0//startSessionTimeoutStep", startSessionTimeoutStep);
c$1("step//eve@1.30.0//signalSessionTimeoutStep", signalSessionTimeoutStep);
c$1("step//eve@1.30.0//cancelSessionTimeoutStep", cancelSessionTimeoutStep);
async function emitTerminalSessionCompletionStep(e) {
	let { cause: t, control: n, settles: r, ...i } = e;
	await publishTerminalSessionEvent({
		...i,
		ending: {
			cause: t,
			control: n,
			settles: r,
			outcome: `completed`
		}
	});
}
c$1("step//eve@1.30.0//emitTerminalSessionCompletionStep", emitTerminalSessionCompletionStep);
function summarizeFailure(e, t) {
	let n = formatError(e);
	let r = summarizeKnownError(e);
	let i = n;
	if (r !== null) {
		let e = {
			...n,
			message: r.message,
			name: r.name,
			semanticErrorId: r.id
		};
		i = r.hint === void 0 ? e : {
			...e,
			hint: r.hint
		};
	}
	return {
		code: typeof i.name == `string` ? i.name : t,
		details: i,
		message: typeof i.message == `string` ? i.message : String(e)
	};
}
const log$6 = createLogger(`execution.workflow-entry`);
async function emitTerminalSessionFailureStep(e) {
	let { code: t, details: n, message: r } = summarizeFailure(e.error, `WORKFLOW_EXECUTION_FAILED`);
	let i = e.serializedContext[`eve.sessionId`] ?? ``;
	log$6.error(`workflow loop threw — ending the session failed`, {
		sessionId: i,
		errorId: typeof n.errorId == `string` ? n.errorId : void 0,
		code: t
	}), await publishTerminalSessionEvent({
		ending: {
			cause: e.turnId === void 0 ? void 0 : { turnId: e.turnId },
			error: errorInfoOf({
				code: t,
				details: n,
				message: r
			}),
			outcome: `failed`
		},
		errorId: typeof n.errorId == `string` ? n.errorId : void 0,
		projection: e.projection,
		sessionState: e.sessionState,
		serializedContext: e.serializedContext,
		sessionWritable: e.sessionWritable,
		turnId: e.turnId
	});
}
c$1("step//eve@1.30.0//emitTerminalSessionFailureStep", emitTerminalSessionFailureStep);
function workflowToolRunReportEvents(e, t, n) {
	let { view: r } = storedProjection(readDurableSession(e.sessionState).state);
	let i = r?.calls[t.callId];
	return r !== void 0 && (i === void 0 || i.status === `settled`) ? [] : [callProgress(t.callId, n)];
}
async function childOpenedEvent(e, t, { from: n, session: r }) {
	let i = r.kind === `remote` ? createEveSubagentStreamRoutePath({
		callId: n.callId,
		childSessionId: r.sessionId,
		parentSessionId: t
	}) : createEveSessionStreamRoutePath(r.sessionId);
	if (r.kind === `remote`) {
		let a = {
			callId: n.callId,
			childSessionId: r.sessionId,
			name: r.name,
			streamPath: i,
			url: r.url
		};
		r.resolverId !== void 0 && (a.resolverId = r.resolverId), r.dynamicBinding !== void 0 && (a.dynamicBinding = parseJsonValue(r.dynamicBinding)), r.earlierProtocol !== void 0 && (a.earlierProtocol = r.earlierProtocol), await e.recordRemoteBinding(t, a);
	}
	return openChild({
		name: r.name,
		owner: { callId: n.callId },
		sessionId: r.sessionId,
		stream: i
	}, {
		taskId: n.taskId,
		turnId: n.turnId
	});
}
function childSentEvent({ deliveryId: e, from: t, sessionId: n }) {
	return recordChildSent({
		callId: t.callId,
		childDeliveryId: e,
		sessionId: n
	}, {
		taskId: t.taskId,
		turnId: t.turnId
	});
}
function applyRunMessagesOn(e) {
	return async (t) => await withSessionStateDelta(t, async ({ canCancelTurn: t, messages: n, ...r }) => {
		let i = r;
		let a = !1;
		let o = [];
		let publish = async () => {
			if (o.length === 0) return;
			let e = await publishSessionEvents(i, o, { canCancelTurn: t });
			i = {
				...i,
				serializedContext: e.serializedContext,
				sessionState: e.sessionState
			}, a ||= e.cancelled, o = [];
		};
		for (let t of n) {
			let n = t.from.taskId;
			let r = readDurableSession(i.sessionState).state;
			let a = n !== void 0 && !isActiveWorkflowTaskRun(r, n, t.from.runId);
			t.kind === `agent-started` ? a ? await e.stopLate({
				address: t.session,
				context: t.context,
				key: t.from.runId
			}) : o.push(await childOpenedEvent(e, i.sessionState.sessionId, t)) : t.kind === `agent-sent` ? a || o.push(childSentEvent(t)) : t.kind === `report` && (a || o.push(...workflowToolRunReportEvents(i, t.from, t.update)));
		}
		return await publish(), {
			cancelled: a,
			serializedContext: i.serializedContext,
			sessionState: i.sessionState
		};
	});
}
const WORKFLOW_CHILDREN = {
	recordRemoteBinding: recordRemoteChildBinding,
	stopLate: stopLateAgentSessionStep
};
async function applyRunMessagesStep(e) {
	return await applyRunMessagesOn(WORKFLOW_CHILDREN)(e);
}
c$1("step//eve@1.30.0//applyRunMessagesStep", applyRunMessagesStep);
async function interruptWorkflowToolRun(e) {
	await deliverWorkflowRunInterrupt(e);
}
c$1("step//eve@1.30.0//interruptWorkflowToolRun", interruptWorkflowToolRun);
async function resumeHookStep(e, t, n) {
	try {
		await resumeRoutedHook(e, t);
	} catch (e) {
		if (n?.ifPresent === !0 && isRunTargetGone(e)) return;
		throw e;
	}
}
c$1("step//eve@1.30.0//resumeHookStep", resumeHookStep);
async function ignoreGoneTarget(e) {
	try {
		await e;
	} catch (e) {
		if (isRunTargetGone(e)) return;
		let t = typeof e == `object` && e ? Reflect.get(e, `status`) : void 0;
		if (t === 404 || t === 409 || t === 410) return;
		throw e;
	}
}
async function withdrawWorkflowToolRunQuestionStep(e) {
	return await withSessionStateDelta(e, withdrawWorkflowToolRunQuestion);
}
async function withdrawWorkflowToolRunQuestion(e) {
	let t = {
		kind: `withdrawn`,
		requestId: e.requestId
	};
	return await ignoreGoneTarget(resumeRoutedHook(e.control, t)), await relayWithdrawnRequests(e, (t, n) => t === e.requestId && n.workflowAsk !== void 0 && n.runId === e.runId);
}
async function withdrawFinishedRunQuestionsStep(e) {
	return await withSessionStateDelta(e, (e) => relayWithdrawnRequests(e, (t, n) => n.runId === e.runId));
}
async function relayWithdrawnRequests(e, t) {
	let { state: n } = readDurableSession(e.sessionState);
	let r = [...readHitlState(n).relays].filter(([e, n]) => t(e, n)).map(([e]) => e);
	return await commitSessionStep(e, (e) => [finishRun(e, { requestIds: r })], { origin: `relayed` });
}
c$1("step//eve@1.30.0//withdrawWorkflowToolRunQuestionStep", withdrawWorkflowToolRunQuestionStep);
c$1("step//eve@1.30.0//withdrawFinishedRunQuestionsStep", withdrawFinishedRunQuestionsStep);
function readSavedSessionAuth(e) {
	return isValidAuthSnapshot(e) ? e : void 0;
}
function isGoneTarget(e) {
	if (isRunTargetGone(e)) return !0;
	let t = typeof e == `object` && e ? Reflect.get(e, `status`) : void 0;
	return t === 404 || t === 409 || t === 410;
}
function createSessionWorkflowRunsPort(e) {
	let { ctx: t, onRunActivity: n, startRun: r } = e;
	return {
		async start(i) {
			let a = e.session();
			let o = readSavedSessionAuth(i.auth);
			if (o === void 0) throw Error(`Workflow start request "${i.callId}" is missing its captured authorization snapshot.`);
			let s = captureAgentSessionContextFromContainer({
				callId: i.callId,
				ctx: t,
				sequence: i.sequence,
				session: a,
				turnId: i.turnId
			});
			let c = await r({
				agentContext: s,
				callId: i.callId,
				entry: i.entry,
				...i.executeInput !== void 0 && { executeInput: i.executeInput },
				hookToken: i.hookToken,
				input: i.input,
				owner: ((e) => ({ inbox: sessionInboxHookToken(sessionCommandHookToken(e)) }))(a.sessionId),
				session: {
					auth: o,
					id: a.sessionId,
					parent: t.get(ParentSessionKey),
					turn: {
						id: i.turnId,
						sequence: i.sequence
					}
				},
				stepIndex: i.stepIndex,
				toolName: i.toolName,
				workflowId: i.workflowId
			});
			return n?.(), c;
		},
		async send(e, t) {
			let r;
			if (t.kind === `call` && typeof t.callId == `string`) {
				let e = readSavedSessionAuth(t.auth);
				if (e === void 0) throw Error(`Workflow call command "${t.callId}" is missing its captured authorization snapshot.`);
				let n = function(e) {
					return isObject(e) ? e : void 0;
				}(t.agentContext);
				if (n === void 0) throw Error(`Workflow call command "${t.callId}" is missing its captured agent session context.`);
				let i = typeof t.sequence == `number` ? t.sequence : 0;
				let a = typeof t.stepIndex == `number` ? t.stepIndex : 0;
				let o = typeof t.turnId == `string` ? t.turnId : ``;
				r = {
					call: {
						agentContext: n,
						auth: e,
						callId: t.callId,
						...t.executeInput !== void 0 && { executeInput: t.executeInput },
						input: t.input ?? {},
						sequence: i,
						stepIndex: a,
						turnId: o
					},
					kind: `call`
				};
			} else if (t.kind === `cancel` && typeof t.reason == `string`) r = {
				kind: `cancel`,
				reason: t.reason
			};
			else if (t.kind === `end` && typeof t.reason == `string`) r = {
				kind: `end`,
				reason: t.reason
			};
			else if (t.kind === `interrupt`) r = { kind: `interrupt` };
			else throw Error(`Unsupported workflow run command "${String(t.kind)}".`);
			try {
				return await resumeRoutedHook(e.hookToken, r), r.kind === `call` && n?.(), !0;
			} catch (e) {
				if (isGoneTarget(e)) return !1;
				throw e;
			}
		},
		async interrupt(e) {
			await deliverWorkflowRunInterrupt(e);
		},
		async stop(e, t, n) {
			return await stopRuns(e.map((e) => ({
				ends: e.ends,
				run: e.address
			})), t, n);
		}
	};
}
function createToolChannelTo(e) {
	return (t, n) => {
		if (e.delegated) throw Error(`ctx.to() isn't available in a delegated session (a subagent, a root copy, or a remote agent call): a session it started would outlive the delegation and act for the caller. Return the result to the caller, and send from a tool on the root agent.`);
		return { async send(r, i) {
			let a = await e.loadAgent();
			let o = a.channels?.();
			if (o === void 0) throw Error(`ctx.to() reaches the channels of an agent compiled from files; an agent this process holds has none.`);
			let s = activeSessionRuntime({
				...a.source !== void 0 && { compiledArtifactsSource: a.source },
				createRuntime: e.createRuntime
			});
			let c = createCrossChannelToFn(s, toCrossChannelTargets(o));
			return await contextStorage.run(new ContextContainer(), () => c(t, n).send(r, i));
		} };
	};
}
function resolveLocalInitialTurnCaller(e) {
	let t = e["eve.channel"];
	if (typeof t != `object` || !t || Reflect.get(t, `kind`) !== "subagent" || !isSubagentAdapterState(Reflect.get(t, `state`))) return;
	let n = Reflect.get(t, `state`);
	return {
		callId: n.callId,
		...typeof n.replyId == `string` && { replyId: n.replyId },
		replyTo: {
			kind: `hook`,
			token: n.parentContinuationToken
		},
		subagentName: n.subagentName
	};
}
const log$5 = createLogger(`execution.delegated-parent-notification`);
const SUBAGENT_EXECUTION_FAILED = `SUBAGENT_EXECUTION_FAILED`;
const ZERO_TOKEN_USAGE = {
	cacheReadTokens: 0,
	cacheWriteTokens: 0,
	inputTokens: 0,
	outputTokens: 0
};
async function notifyTurnCallerStep(e) {
	if (e.caller === void 0) return;
	let t = function(e) {
		let t = e.settled.usage ?? ZERO_TOKEN_USAGE;
		if (e.settled.isError === !0) {
			let n = {
				code: SUBAGENT_EXECUTION_FAILED,
				message: toErrorMessage(e.settled.output)
			};
			return {
				callId: e.caller.callId,
				isError: !0,
				kind: `subagent-result`,
				origin: `child`,
				outcome: {
					kind: e.lifecycle,
					result: {
						error: n,
						kind: `failed`
					},
					usageDelta: t
				},
				output: n,
				...e.caller.replyId !== void 0 && { replyId: e.caller.replyId },
				subagentName: e.caller.subagentName
			};
		}
		let n = parseJsonValue(e.settled.output);
		let r = {
			callId: e.caller.callId,
			kind: `subagent-result`,
			origin: `child`,
			outcome: {
				kind: e.lifecycle,
				result: {
					kind: `succeeded`,
					output: n
				},
				usageDelta: t
			},
			output: n,
			...e.caller.replyId !== void 0 && { replyId: e.caller.replyId },
			subagentName: e.caller.subagentName
		};
		return e.settled.usage === void 0 ? r : {
			...r,
			usage: e.settled.usage
		};
	}({
		caller: e.caller,
		lifecycle: e.lifecycle,
		sessionId: e.sessionId,
		settled: e.settled
	});
	e.caller.replyTo.kind === `callback` ? await postSettledTurnCallback({
		result: t,
		sessionId: e.sessionId,
		url: e.caller.replyTo.url
	}) : await resumeSettledTurnHook(e.caller.replyTo.token, t);
}
async function notifyCancelledTaskCallerStep(e) {
	let t = e.usage ?? ZERO_TOKEN_USAGE;
	let n = {
		code: SUBAGENT_EXECUTION_FAILED,
		message: `The agent invocation was cancelled.`
	};
	let r = {
		callId: e.caller.callId,
		isError: !0,
		kind: `subagent-result`,
		origin: `child`,
		outcome: {
			kind: e.lifecycle ?? `parked`,
			result: { kind: `cancelled` },
			usageDelta: t
		},
		output: n,
		...e.caller.replyId !== void 0 && { replyId: e.caller.replyId },
		subagentName: e.caller.subagentName
	};
	let i = e.usage === void 0 ? r : {
		...r,
		usage: e.usage
	};
	e.caller.replyTo.kind === `callback` ? await postSettledTurnCallback({
		result: i,
		sessionId: e.sessionId,
		url: e.caller.replyTo.url
	}) : await resumeSettledTurnHook(e.caller.replyTo.token, i);
}
async function resolveInitialTurnCallerStep(e) {
	let t = e.serializedContext[SessionCallbackKey.name];
	if (t !== void 0) {
		let e = parseSessionCallback(t);
		if (!e.ok) throw Error(`Serialized session callback is invalid.`, { cause: e.cause });
		return {
			callId: e.callback.callId,
			replyTo: {
				kind: `callback`,
				token: e.callback.token,
				url: e.callback.url
			},
			subagentName: e.callback.subagentName
		};
	}
	return resolveLocalInitialTurnCaller(e.serializedContext);
}
function bindTurnCallerContext(e, t) {
	if (e === void 0) return t;
	if (e.replyTo.kind === `callback`) {
		let n = {
			callId: e.callId,
			subagentName: e.subagentName,
			token: e.replyTo.token,
			url: e.replyTo.url
		};
		return {
			...t,
			[SessionCallbackKey.name]: n
		};
	}
	let n = t[ChannelKey.name];
	if (typeof n != `object` || !n || Reflect.get(n, `kind`) !== "subagent" || !isSubagentAdapterState(Reflect.get(n, `state`))) throw Error(`Delegated local turn is missing its subagent adapter binding.`);
	let { replyId: r, ...i } = Reflect.get(n, `state`);
	let a = {
		...i,
		callId: e.callId,
		...e.replyId !== void 0 && { replyId: e.replyId },
		parentContinuationToken: e.replyTo.token,
		subagentName: e.subagentName
	};
	return {
		...t,
		[ChannelKey.name]: {
			...n,
			state: a
		}
	};
}
async function postSettledTurnCallback(e) {
	let { sessionId: t } = e;
	e.result.isError === !0 ? await postCallbackPayload({
		payload: {
			callId: e.result.callId,
			error: e.result.output,
			kind: `turn.failed`,
			outcome: e.result.outcome,
			sessionId: t,
			subagentName: e.result.subagentName
		},
		url: e.url
	}) : await postCallbackPayload({
		payload: {
			callId: e.result.callId,
			kind: `turn.completed`,
			outcome: e.result.outcome,
			output: e.result.output,
			sessionId: t,
			subagentName: e.result.subagentName
		},
		url: e.url
	});
}
const NOT_PENDING_RETRY_DELAYS_MS = [
	250,
	500,
	1e3,
	2e3,
	4e3
];
async function postCallbackPayload(e) {
	for (let t = 0;; t += 1) {
		let n = await postSessionCallbackRequest({
			body: e.payload,
			url: e.url
		});
		if (n.ok) return;
		if (!await isCallbackNotPending(n)) throw Error(`Turn callback failed with HTTP ${n.status}.`);
		let r = NOT_PENDING_RETRY_DELAYS_MS[t];
		if (r === void 0) {
			log$5.warn(`turn caller no longer waits for this result`, { kind: Reflect.get(e.payload, `kind`) });
			return;
		}
		await new Promise((e) => setTimeout(e, r));
	}
}
async function isCallbackNotPending(e) {
	if (e.status !== 404) return !1;
	let t = await e.json().catch(() => void 0);
	return typeof t != `object` || !t ? !1 : Reflect.get(t, `code`) === "CALLBACK_NOT_PENDING" || Reflect.get(t, `error`) === "Session callback not pending.";
}
async function resumeSettledTurnHook(e, t) {
	try {
		await resumeRoutedHook(e, {
			kind: `runtime-action-result`,
			results: [t]
		});
	} catch (e) {
		if (!isHookNotFound(e)) throw e;
		log$5.warn(`turn caller hook no longer exists`, { callId: t.callId });
	}
}
c$1("step//eve@1.30.0//notifyTurnCallerStep", notifyTurnCallerStep);
c$1("step//eve@1.30.0//notifyCancelledTaskCallerStep", notifyCancelledTaskCallerStep);
c$1("step//eve@1.30.0//resolveInitialTurnCallerStep", resolveInitialTurnCallerStep);
const liveChannelStates = /* @__PURE__ */ new WeakMap();
function withLiveChannelState(e, t) {
	return liveChannelStates.set(e, t), e;
}
const PENDING_HISTORY_STATE_KEY = `eve.session.pendingHistory`;
function readPendingHistory(e) {
	return e?.[PENDING_HISTORY_STATE_KEY] ?? [];
}
function withoutPendingHistory(e) {
	if (e === void 0 || !(PENDING_HISTORY_STATE_KEY in e)) return e;
	let { [PENDING_HISTORY_STATE_KEY]: t, ...n } = e;
	return n;
}
function attributeAnswers(e) {
	let { stepInput: t } = e;
	let n = t?.answers ?? [];
	if (t === void 0 || t.message !== void 0 || n.length === 0) return;
	let r = storedProjection(e.state).view;
	let i = openRequests(r);
	let a = new Map(i.flatMap((e) => e.origin === void 0 ? [[e.interactionId, e.request.kind]] : []));
	let o = new Set(i.map((e) => e.interactionId));
	let s = e.owner !== void 0 && principalOf(e.owner) !== principalOf(e.responder);
	let c = n.filter((e) => !s || o.has(e.interactionId));
	if (c.length !== n.length || c.some((e) => a.has(e.interactionId))) return {
		...t,
		answers: c.map((t) => {
			let n = a.get(t.interactionId);
			return n === `approval` || n === `question` ? {
				...t,
				responder: e.responder
			} : t;
		})
	};
}
function pausedOnInteraction(e, t, n) {
	return {
		attemptIds: sessionView(t, e.state).signIns.flatMap((e) => e.attemptId === void 0 ? [] : [e.attemptId]),
		on: `interaction`,
		requestIds: [...ownOpenRequestIds(sessionView(t, e.state))],
		...n !== void 0 && { wakeAt: n }
	};
}
function pausedOnTasks(e, t) {
	return {
		on: `tasks`,
		taskIds: e,
		...t !== void 0 && { wakeAt: t }
	};
}
function pausedOnContinuations(e, t) {
	let n = sessionView(storedProjection(e.state), e.state);
	let r = [];
	for (let t of [...n.turn.continuations ?? [], ...detachedContinuations(e.state)]) for (let e of t.waiting?.hookTokens ?? []) r.includes(e) || r.push(e);
	if (t !== void 0 || r.length !== 0) return {
		on: `continuations`,
		...r.length > 0 && { hookTokens: r },
		...t !== void 0 && { wakeAt: t }
	};
}
function resolveSessionStepResult(e, t) {
	let n = {
		serializedContext: t,
		...createDurableSessionValues(e.session)
	};
	let { outcome: r, session: i } = e;
	switch (r.kind) {
		case `continue`: return {
			action: `continue`,
			...n
		};
		case `ended`: return {
			action: `done`,
			output: r.output,
			isError: r.isError,
			...n,
			usage: sessionUsage(i),
			usageDelta: takeSessionUsageDelta(i).delta
		};
		case `waiting`: {
			if (r.hold?.kind === `tasks`) return {
				action: `paused`,
				...pausedOnTasks(r.hold.taskIds, r.wakeAt),
				...n
			};
			if (r.hold?.kind === `request`) return {
				action: `paused`,
				...pausedOnInteraction(i, storedProjection(i.state), r.wakeAt),
				...n
			};
			let e = pausedOnContinuations(i, r.wakeAt);
			return e === void 0 ? pausedOrParked(i, n) : {
				action: `paused`,
				...e,
				...n
			};
		}
		case `idle`: return pausedOrParked(i, n);
		case `settled`: {
			if (r.turn === void 0) return pausedOrParked(i, n);
			let e = takeSessionUsageDelta(i);
			return pausedOrParked(i, {
				serializedContext: t,
				...createDurableSessionValues(e.session)
			}, {
				output: r.turn.output,
				isError: r.turn.isError,
				usage: e.delta
			});
		}
	}
}
function pausedOrParked(e, t, n) {
	return {
		action: `parked`,
		...n !== void 0 && { settled: n },
		...t
	};
}
async function preserveCancelledTurnMessage(e, t, n) {
	let r = normalizeMessage(t?.message);
	if (r === void 0) return e;
	let i = await stageAttachmentsToSandbox(userContentOf(r), n);
	let a = frameworkMessageKindForStepInput(t);
	return changeHistory(e, { append: [a === void 0 ? createUserMessage(`user`, i) : createFrameworkUserMessage(a, i)] });
}
const log$4 = createLogger(`execution.cancelled-turn`);
const STATE_LAYOUT_KEY = `eve.stateLayout`;
async function cancelledWithoutCheckpoint(e, t, n) {
	let r = appliedSession(e);
	let i = r ?? t;
	let a = n;
	if (r !== void 0) {
		let e = takeDeferredMessage(r);
		i = e.session, e.message !== void 0 && (a = {
			...n,
			message: e.message
		});
	}
	return await preserveStoppedTurnMessage(e, i, a);
}
async function withAttachmentStagingScope(e, t, n, r) {
	if (e.get(SandboxKey) === void 0 && n) try {
		return (await withContextScope(e, t, async (e) => ({
			result: void 0,
			session: await r(e)
		}))).session;
	} catch (t) {
		log$4.warn(`staging turn attachments failed`, { error: t }), e.clearVirtualContext();
	}
	return await contextStorage.run(e, () => r(t));
}
async function preserveStoppedTurnMessage(e, t, n) {
	return await withAttachmentStagingScope(e, t, hasMessageFileParts(n?.message), (t) => preserveCancelledTurnMessage(t, n, e));
}
function hasMessageFileParts(e) {
	return Array.isArray(e) && e.some((e) => e.type === `file`);
}
async function createCancelledModelCallBatchResult(e) {
	let t = serializeContext(e.ctx);
	let n = e.checkpoint?.result.session ?? await cancelledWithoutCheckpoint(e.ctx, e.initialSession, e.stepInput);
	let r = copySerializedTurnAuthority({
		...e.checkpoint?.serializedContext ?? e.beforeBatchContext,
		[DefinitionsStateKey.name]: t[DefinitionsStateKey.name],
		[ChannelKey.name]: t[ChannelKey.name],
		...ChannelInstrumentationKey.name in t && { [ChannelInstrumentationKey.name]: t[ChannelInstrumentationKey.name] }
	}, t);
	return {
		action: `cancelled`,
		serializedContext: function(e, t) {
			let n;
			let r = !1;
			for (let [i, a] of Object.entries(t)) i.startsWith(`eve.`) || (n ??= { ...e }, a === void 0 ? delete n[i] : (n[i] = a, i.startsWith(`eve:mount.`) && (r = !0)));
			return n === void 0 ? e : (r && n[STATE_LAYOUT_KEY] === void 0 && t[STATE_LAYOUT_KEY] !== void 0 && (n[STATE_LAYOUT_KEY] = t[STATE_LAYOUT_KEY]), n);
		}(preserveSerializedInstrumentationState(preserveSerializedAgentTraceState(r, t), t), t),
		...createDurableSessionValues(saveSessionProjection(markSandboxRunning(n, e.sandboxIdleTimeoutMs), e.ctx))
	};
}
async function reconcileInterruptedTasks(e) {
	let t = e.projection.view;
	let { detached: n } = readWorkflowToolContinuations(e.session.state);
	let r = [];
	let i = [];
	let a = [];
	for (let { continuation: o, state: s } of n) {
		if (s.cancelled === !0 || s.activeCalls.length === 0) continue;
		let n = t.tasks[s.taskId];
		if (n?.status !== `ended` || n.outcome !== `cancelled`) continue;
		let { heldCommands: c, ...l } = s;
		let u = {
			...l,
			activeCalls: [],
			cancelled: !0
		};
		r.push({
			...o,
			state: packJsonRecord(u),
			task: o.task && {
				...o.task,
				holdsTurn: !1,
				keepTaskOpen: void 0,
				resumable: void 0,
				status: `cancelled`,
				waitingOn: void 0
			}
		}), i.push({
			ends: !0,
			run: {
				hookToken: s.hookToken,
				runId: s.runId
			}
		}), n.reason === `superseded-by-message` && n.closedAt !== void 0 && n.closedAt >= e.since && a.push({
			id: s.taskId,
			kind: s.taskKind,
			name: s.toolName
		});
	}
	if (r.length === 0) return {
		session: e.session,
		superseded: a
	};
	let o = saveTransition(e.session, saveContinuations(sessionView(e.projection, e.session.state), r));
	let s = dropClosedRecords(o, e.projection);
	return {
		session: i.length === 0 ? s : await stopCancelledTaskRuns(s, e.projection, i),
		superseded: a
	};
}
async function stopCancelledTaskRuns(e, t, n) {
	let r = await stopRuns(n, {
		kind: `end`,
		reason: "The task was cancelled."
	}, { waitForEnd: !1 });
	if (r.length === 0) return e;
	let i = new Set(r);
	let a = e;
	for (let { continuation: e, state: n } of readWorkflowToolContinuations(a.state).detached) i.has(n.runId) && (a = saveTransition(a, endContinuation(sessionView(t, a.state), e.callId, `cancelled`)));
	return a;
}
const log$3 = createLogger(`execution.interrupted-step`);
function readInterruptedAttempt(e, t) {
	let n = /* @__PURE__ */ new Map();
	let r = /* @__PURE__ */ new Map();
	let i = /* @__PURE__ */ new Set();
	let a;
	let o = !1;
	let s;
	let call = (e) => {
		let t = n.get(e);
		return t === void 0 && n.set(e, t = {
			name: ``,
			started: !1
		}), t;
	};
	for (let { line: e, position: n } of t) if (`facts` in e) for (let t of eventsOfLine(e, n, e.at)) switch (t.type) {
		case `call.requested`:
			Object.assign(call(t.data.callId), {
				input: t.data.input,
				name: t.data.capability.name
			});
			break;
		case `call.started`:
			call(t.data.callId).started = !0;
			break;
		case `call.settled`:
			Object.assign(call(t.data.callId), {
				error: t.data.error?.message,
				outcome: t.data.outcome,
				output: t.data.output
			});
			break;
		case `interaction.settled`:
			i.add(t.data.interactionId);
			break;
		case `content.completed`:
			t.data.kind === `text` && typeof t.data.value == `string` && r.set(t.data.partId, t.data.value);
			break;
		case `turn.settled`: {
			let e = (t.data.reply ?? []).flatMap((e) => r.get(e) ?? []);
			s = {
				failed: t.data.outcome === `failed`,
				...e.length > 0 && { text: e.join(`

`) }
			};
			break;
		}
		case `session.ended`:
			a = t.data.outcome;
			break;
		case `context.settled`: t.data.kind === `clear` && t.data.outcome === `completed` && (o = !0);
	}
	return {
		calls: n,
		cleared: o,
		sessionEnded: a,
		settledInteractions: i,
		settledTurn: s,
		since: e
	};
}
async function recoverInterruptedStep(e) {
	let { attempt: t, ctx: n } = e;
	let r = await reconcileInterruptedTasks({
		projection: currentProjection(n),
		session: e.session,
		since: t.since
	});
	let i = r.session;
	let publish = async (t) => {
		i = await e.publish(t, i);
	};
	let view = () => sessionView(currentProjection(n), i.state);
	let closeAttempt = async (e) => {
		let t = currentProjection(n).view;
		let r = supersede(t, (n) => {
			let r = rowOf(t, n.family, n.id);
			return r !== void 0 && e(n, r);
		}, `step-interrupted`);
		r.length > 0 && await publish(r);
	};
	let introduced = (e) => e.introducedAt >= t.since;
	let finish = (e) => {
		let t = saveSessionProjection(dropClosedRecords(reconcileSessionContinuationToken(n, e.session), currentProjection(n)), n);
		return { result: resolveSessionStepResult({
			...e,
			session: t
		}, serializeContext(n)) };
	};
	if (t.sessionEnded !== void 0) return finish({
		outcome: {
			kind: `ended`,
			isError: t.sessionEnded === `failed`,
			output: t.settledTurn?.text ?? ``
		},
		session: i
	});
	if (e.control !== void 0) {
		await closeAttempt(({ family: e }, t) => (e === `run` || e === `change`) && introduced(t)), t.cleared && (i = saveTransition(i, clearedByAttempt(view())));
		let { delivery: r, kind: a } = e.control;
		let o = r === void 0 ? void 0 : currentProjection(n).view.deliveries[r.deliveryId]?.status;
		return r !== void 0 && o !== `settled` && await publish(failInterruptedControl(r, a, { recorded: o !== void 0 })), finish({
			outcome: { kind: `idle` },
			session: i
		});
	}
	let { settledTurn: a } = t;
	if (a !== void 0 && activeTurnIdOf(currentProjection(n)) === void 0) {
		let t = createImportedHistoryMessages(e.stepInput?.history ?? [], i.history);
		let r = t.some(hasUserFileParts) || hasMessageFileParts(e.stepInput?.message);
		return i = await withAttachmentStagingScope(n, i, r, async (r) => {
			let i = await stageHistoryAttachments(t, n);
			return await preserveCancelledTurnMessage(i.length > 0 ? changeHistory(r, { append: i }) : r, e.stepInput, n);
		}), a.text !== void 0 && (i = changeHistory(i, { append: [{
			content: a.text,
			role: `assistant`
		}] })), finish({
			outcome: {
				kind: `settled`,
				turn: {
					isError: a.failed,
					output: a.text ?? ``
				}
			},
			session: i
		});
	}
	let o = view();
	let s = stopInterruptedSteps(o, t, defaultContinuationDrivers());
	let c = durableContinuationsOf(s.turn).map(({ callId: e }) => e);
	let l = batchContinuations(s.turn.batches).filter((e) => e.kind === "code-mode").map(({ callId: e }) => e);
	let u = [...c, ...l];
	let d = new Set(batchContinuations(s.turn.batches).map(({ callId: e }) => e));
	let programCall = (e) => c.some((t) => isDurableChildCall(t, e)) || l.some((t) => e.startsWith(`${t}/`));
	let f = new Set(s.stopped.flatMap((e) => batchApprovalAsks(e).map((e) => e.interactionId)));
	let p = /* @__PURE__ */ new Set([...s.stopped.flatMap((e) => Object.keys(e.work)), ...s.turn.batches.flatMap((e) => Object.entries(e.work).flatMap(([e, t]) => t.phase.kind === `settled` ? [e] : []))]);
	await closeAttempt(({ family: e, id: n }, r) => {
		switch (e) {
			case `run`:
			case `change`: return introduced(r);
			case `call`: return r.taskId !== void 0 || u.includes(n) || d.has(n) ? !1 : t.calls.get(n)?.started === !0 || p.has(n) || introduced(r) && !programCall(n);
			case `interaction`: return !view().relayedRequestIds.has(n) && (introduced(r) || f.has(n));
			default: return !1;
		}
	});
	let m = currentProjection(n).view;
	let h = e.stepInput?.message === void 0 ? e.stepInput?.deliveries?.at(-1)?.deliveryId : void 0;
	let g = withoutSettledInput(m, t.settledInteractions, s.turn.queued, {
		coalescedDeliveryId: h,
		since: t.since
	});
	let _ = withoutSettledInput(m, t.settledInteractions, e.stepInput, { since: t.since });
	let v = g === s.turn.queued ? s : {
		...s,
		turn: {
			...s.turn,
			queued: g === void 0 || isEmptyInput(g) ? void 0 : compactInput(g)
		}
	};
	let y = activeTurnIdOf(currentProjection(n));
	let b = y === void 0 ? 0 : turnInterruptions(i.state, y) + 1;
	i = saveTransition(i, v);
	let x = interruptedAttemptNote(new Map([...t.calls].filter(([e]) => !u.includes(e) && !programCall(e))));
	x !== void 0 && (i = changeHistory(i, { append: [x] }));
	let S = e.failed?.stopped === !0;
	if (S || e.failed === void 0 && b <= 3) {
		let e = !S && r.superseded.length > 0 && _?.message !== void 0 ? {
			..._,
			context: [..._.context ?? [], formatSupersededTasksContext(r.superseded)]
		} : _;
		return {
			session: y === void 0 ? i : withTurnInterruptions(i, y, b),
			stepInput: e
		};
	}
	e.admission.length > 0 && await publish(e.admission);
	let C = (_?.deliveries ?? []).filter(({ deliveryId: e }) => currentProjection(n).view.deliveries[e]?.status === `admitted`);
	C.length > 0 && await publish(commitTransitions([receive(view(), { deliveries: C })]));
	let w = activeTurnIdOf(currentProjection(n));
	if (w === void 0) return finish({
		outcome: { kind: `idle` },
		session: i
	});
	i = await preserveStoppedTurnMessage(n, i, _);
	let T = e.failed === void 0 ? {
		code: `STEP_INTERRUPTED`,
		details: { errorId: createErrorId() },
		message: `This turn was interrupted too many times to continue.`
	} : {
		code: `TURN_FAILED`,
		details: { errorId: createErrorId() },
		message: `This turn failed before it finished. Send another message to continue.`
	};
	return log$3.error(`turn failed`, {
		code: T.code,
		errorName: e.failed?.error.name,
		errorId: T.details.errorId,
		sessionId: i.sessionId,
		turnId: w
	}), i = await applyTransition(i, fail(view(), T), publish), finish({
		outcome: {
			kind: `settled`,
			turn: {
				isError: !0,
				output: T.message
			}
		},
		session: i
	});
}
function withoutSettledInput(e, t, n, r) {
	if (n === void 0) return;
	let i = n.answers?.filter((e) => !t.has(e.interactionId));
	let a = r?.since ?? 0;
	let settledTyped = (n, r) => {
		let i = e.responses[typedResponseId(n, 0)];
		return i !== void 0 && i.introducedAt >= a && t.has(i.interactionId) && (!r || e.interactions[i.interactionId]?.request.kind === `approval`);
	};
	return n.deliveries?.some((e) => settledTyped(e.deliveryId, !1)) === !0 || r?.coalescedDeliveryId !== void 0 && settledTyped(r.coalescedDeliveryId, !0) ? {
		...n,
		answers: i,
		context: void 0,
		deliveries: withoutHistory(n.deliveries),
		history: void 0,
		message: void 0
	} : i?.length === n.answers?.length ? n : {
		...n,
		answers: i
	};
}
function createTurnEventHandler(e) {
	let { publisher: t } = e;
	let n = e.conversation;
	return async (r, i) => {
		i !== void 0 && (n = i);
		let a = await t.emit(r);
		let o = a.some(({ event: e }) => e.type === `turn.settled` || e.type === `session.ended`);
		let s = e.canCancelTurn && !o ? ({ reason: t }) => e.hookCancellation.abort(new TurnCancelledError(t)) : void 0;
		await t.dispatcher.react(a, {
			abortSignal: e.abortSignal,
			conversation: n,
			cancelTurn: s,
			cancelBeforeTurn: s
		}), throwIfTurnAborted(e.hookCancellation.signal);
	};
}
function buildRuntimeIdentity(e) {
	let t = resolveInstalledPackageInfo();
	let n = {
		agentId: e.id,
		agentName: e.name,
		eveVersion: t.version
	};
	let r = process.env.VERCEL_GIT_COMMIT_SHA?.trim();
	let i = process.env.VERCEL_GIT_COMMIT_REF?.trim();
	let a = process.env.VERCEL_DEPLOYMENT_CREATED_AT?.trim();
	return r || i || a ? {
		...n,
		build: {
			deployedAt: a || void 0,
			gitBranch: i || void 0,
			gitSha: r || void 0
		}
	} : n;
}
function requireToolStubs(e) {
	if (e === void 0) throw Error(`This host can't serve tool stubs; run the stubbed eval on Workflow.`);
	return e;
}
function toolStubPlayback(e, t) {
	let n = requireToolStubs(e);
	return {
		call: (e) => n.call(t, e),
		fail: (e, r) => n.fail(t, e, r)
	};
}
const log$2 = createLogger(`execution.turn-step`);
function ensureInstrumentationFlush(e, t) {
	let n = e.flush;
	if (n === void 0) return Promise.resolve();
	if (e.inFlight !== void 0 && t?.force !== !0) return e.inFlight;
	let invoke = async () => {
		try {
			await n();
		} catch (e) {
			log$2.warn(`instrumentation flush failed`, { error: formatError(e) });
		}
	};
	return e.inFlight = e.inFlight === void 0 ? invoke() : e.inFlight.then(invoke), e.inFlight;
}
function recordPendingUsage(e, t) {
	let n = { ...e.usage };
	for (let [e, r] of Object.entries(t)) r !== void 0 && (n[e] = r);
	e.usage = n;
}
function writePendingUsage(e, t) {
	let n = e.usage;
	if (n !== void 0) {
		e.usage = void 0;
		let r = e.usageWrite;
		e.usageWrite = (async () => {
			await r, function(e, t) {
				if (t === void 0) return !1;
				let n = Object.keys(e);
				let r = Object.keys(t);
				if (n.length !== r.length) return !1;
				for (let r of n) if (e[r] !== t[r]) return !1;
				return !0;
			}(n, e.lastWritten) || (await t.setAttributes(n), e.lastWritten = n);
		})().catch(() => {});
	}
	return e.usageWrite ?? Promise.resolve();
}
function turnStepOn(e) {
	return async (t) => await withSessionStateDelta(t, (t) => runSessionStep({
		...t,
		serializedContext: bindTurnCallerContext(t.caller, t.serializedContext)
	}, e));
}
async function runSessionStep(e, t) {
	let n = {};
	let r = {};
	let i = !1;
	try {
		let a = await runSessionStepBody(e, n, r, t);
		return i = a.action === `continue` || a.action === `paused`, a;
	} finally {
		i || forgetSessionLive(e.sessionState.sessionId);
		let a = writePendingUsage(n, t);
		let o = ensureInstrumentationFlush(r);
		try {
			await n.title;
		} finally {
			await Promise.all([a, o]);
		}
	}
}
async function runSessionStepBody(e, t, n, r) {
	let i = e.input?.delivery;
	let a = i;
	let o = e.input?.runtimeResults;
	let s = readDurableSession(e.sessionState);
	let c = await deserializeContext(e.serializedContext);
	let l = storedProjection(s.state);
	let u = await readOrphanedLines({
		sessionId: s.sessionId,
		position: l.view.position,
		sessionWritable: e.sessionWritable,
		rerun: e.recover !== void 0 || e.rerun
	});
	let d = u.length > 0 || e.recover !== void 0 ? readInterruptedAttempt(l.view.position, u) : void 0;
	enterSessionProjectionAt(c, foldOrphanedLines(l, u));
	let f = c.require(ChannelKey);
	let p = sessionAgent(c);
	r.callbackBaseUrl !== void 0 && c.set(CallbackBaseUrlKey, r.callbackBaseUrl);
	let m = await matchStepSignIns(s, l, a, c, r);
	s = m.durableSession, a = m.delivery;
	let h = m.completedAuths;
	let g = a?.payloads.some((e) => e.message !== void 0) === !0;
	g && a !== void 0 && function(e, t) {
		e.delete(ScheduleIdKey), e.delete(ScheduleInstanceKey), e.delete(OccurrenceIdKey), t !== void 0 && (e.set(ScheduleIdKey, t.definition), t.instance !== void 0 && e.set(ScheduleInstanceKey, t.instance), t.occurrenceId !== void 0 && e.set(OccurrenceIdKey, t.occurrenceId));
	}(c, a.schedule);
	let _ = c.get(AuthKey);
	let v = c.get(SteeredByKey);
	let y = c.has(InitiatorAuthKey);
	let b = turnPosition(l);
	let x = isBetweenTurns(l);
	let S = !x && openRequests(l.view).some((e) => e.request.kind === `approval`);
	let C = resolvePreDeliverPrincipal({
		deliveryAuth: a?.auth,
		deliverySteeredBy: a?.steeredBy,
		hasDelivery: a !== void 0,
		hasMessagePayload: g,
		hasOpenApproval: S,
		preserveAuthAttributes: a?.preserveAuthAttributes,
		principalPolicy: a?.principalPolicy,
		previousAuth: _,
		previousSteeredBy: v,
		sessionStarted: b.sessionStarted,
		startedBetweenTurns: x
	});
	C.turnAuth !== _ && C.turnAuth !== void 0 && c.set(AuthKey, C.turnAuth), C.setInitiator !== void 0 && setTurnInitiatorIfUnset(c, C.setInitiator), C.steeredBy !== void 0 && setSteeredBy(c, C.steeredBy);
	let w = a === void 0 ? h?.find(({ challenge: e }) => e.candidateId === void 0)?.challenge.requester : void 0;
	w !== void 0 && c.set(AuthKey, w);
	let T = {
		...hydrateDurableSession(s),
		history: validateHarnessModelMessages(e.history)
	};
	let sandboxIdleTimeoutMs = (e) => sessionSandboxIdleTimeoutMs({
		agent: p,
		channelState: c.get(ChannelKey)?.state,
		sandboxState: e.sandboxState,
		sessionId: s.sessionId
	});
	let E = bindSessionInstrumentation({
		agentName: p.id,
		ctx: c,
		rootSessionId: T.rootSessionId ?? T.sessionId,
		sessionId: T.sessionId
	});
	if (n.flush = E?.flush, bindMemoryInstrumentation(c, E?.memory), !b.sessionStarted && !c.has(SessionTitleKey) && !c.has(ParentSessionKey)) {
		let e = i?.payloads.find((e) => e.message !== void 0)?.message;
		let n = deriveSessionTitle(i?.title ?? e);
		n !== void 0 && (c.set(SessionTitleKey, n), t.title = r.setAttributes({ "$eve.title": n }));
	}
	i !== void 0 && (await contextStorage.run(c, () => E?.preparePreamble({
		sequence: b.sequence,
		sessionStarted: b.sessionStarted
	})), E?.prepareDelivery(i));
	let D = new AbortController();
	let O = openSessionEventPublisher({
		cancelTurn: e.input?.control === void 0 ? () => D.abort(new TurnCancelledError()) : void 0,
		ctx: c,
		origin: `own`,
		sessionWritable: e.sessionWritable
	});
	let { adapterCtx: k } = O.dispatcher;
	let A = e.abortSignal === void 0 ? D.signal : AbortSignal.any([e.abortSignal, D.signal]);
	try {
		let l = p.settings.limits?.sessionUsage;
		let u = !1;
		let m = createTurnEventHandler({
			abortSignal: A,
			canCancelTurn: e.input?.control === void 0,
			conversation: T.history,
			hookCancellation: D,
			publisher: O
		});
		let handleEvent = async (e, t) => {
			eventsOf(e).some((e) => e.type === `context.settled` && e.data.kind === `compaction` && e.data.outcome === `completed`) && (u = !0), await m(e, t);
		};
		let g = a !== void 0 && !x ? structuredClone(k.state) : void 0;
		let S;
		let w;
		if (a !== void 0) {
			let e = [];
			let t = a.payloads.some((e) => e.message !== void 0) ? readPendingHistory(s.state) : [];
			let n = 0;
			for (let r of a.payloads) {
				let i = a.auth === void 0 ? r : {
					...r,
					auth: a.auth
				};
				if (a.reply === !0) {
					e.push({
						input: { message: r.message },
						payload: r
					});
					continue;
				}
				let o = f.deliver ? await contextStorage.run(c, () => f.deliver(i, k)) : defaultDeliverResult(i);
				if (o == null) {
					e.push({
						input: void 0,
						payload: r
					});
					continue;
				}
				let s = [...n === 0 ? t : [], ...r.history ?? []];
				n += 1, e.push({
					input: s.length === 0 ? o : {
						...o,
						history: s
					},
					payload: r
				});
			}
			w = planAdmission({
				channelKind: c.get(ChannelInstrumentationKey)?.kind ?? getAdapterKind(f),
				delivery: i ?? a,
				status: (e) => currentProjection(c).view.deliveries[e]?.status,
				payloads: e
			}), n > 0 && t.length > 0 && (T = {
				...T,
				state: withoutPendingHistory(T.state)
			}), (S = w.inputs.length === 0 ? void 0 : w.inputs.reduce(coalesceTurnInputs)) !== void 0 && a.auth !== void 0 && S.auth === void 0 && (S = {
				...S,
				auth: a.auth
			});
		}
		let j = a?.auth === void 0 ? void 0 : attributeAnswers({
			owner: x ? void 0 : _ ?? null,
			responder: a.auth,
			state: s.state,
			stepInput: S
		});
		j !== void 0 && (S = j);
		let M = a !== void 0 && S === void 0 && !x;
		let N = new Set(openRequests(storedProjection(s.state).view).filter((e) => e.request.kind === `question`).map((e) => e.interactionId));
		let P = j !== void 0 && (j.answers ?? []).some((e) => N.has(e.interactionId));
		let F = resolvePostDeliverPrincipal({
			currentAuth: c.get(AuthKey),
			deferCallerSteeredClear: C.deferCallerSteeredClear,
			deliveryAuth: a?.auth,
			deliverySteeredBy: a?.steeredBy,
			hadInitiator: y,
			hasAnswers: j !== void 0,
			hasQuestionAnswers: P,
			hasDelivery: a !== void 0,
			ignoredActiveDelivery: M,
			preserveAuthAttributes: a?.preserveAuthAttributes,
			principalPolicy: a?.principalPolicy,
			previousAuth: _,
			previousSteeredBy: v,
			resolvedHasMessage: S?.message !== void 0,
			sessionStarted: b.sessionStarted,
			startedBetweenTurns: x
		});
		F.clearInitiator && c.delete(InitiatorAuthKey), F.turnAuth === void 0 ? c.delete(AuthKey) : c.set(AuthKey, F.turnAuth), F.steeredBy !== void 0 && setSteeredBy(c, F.steeredBy);
		let I = F.shouldDeferCallerClear;
		if (M) k.state = g;
		else if (i?.payloads.some((e) => e.message !== void 0)) {
			let e = i.deliveryMetadata?.map((e) => e.deliveryId) ?? [];
			b.turnId ? appendTurnDeliveryIds(c, e) : replaceTurnDeliveryIds(c, e);
		} else !b.sessionStarted && c.get(ChannelDeliveryKey) !== void 0 && replaceTurnDeliveryIds(c, [c.require(ChannelDeliveryKey).deliveryId]);
		o !== void 0 && (o.acceptedAtMsByCallId !== void 0 && c.set(RuntimeActionSettlementTimesKey, o.acceptedAtMsByCallId), S = {
			...S,
			delegatedUsage: o.delegatedUsage,
			runtimeActionResults: o.results
		});
		let L = [...e.input?.continuationWake === void 0 ? [] : [e.input.continuationWake], ...e.input?.continuationWakes ?? []];
		if (L.length > 0 && (S = {
			...S,
			continuationWakes: L
		}), i !== void 0) {
			let e = {
				...f,
				state: { ...k.state }
			};
			setChannelContext(c, e);
		}
		let R = !1;
		let admissionFacts = (e) => {
			if (w === void 0 || admitDeliveries(w.deliveries).length === 0) return admitDeliveries([]);
			let t = c.get(ParentSessionKey);
			return admitDeliveries(w.deliveries, { start: turnPosition(currentProjection(c)).sessionStarted ? void 0 : {
				parent: t === void 0 ? void 0 : {
					callId: t.callId,
					sessionId: t.sessionId
				},
				predecessor: c.get(SessionPredecessorKey),
				runtime: e
			} });
		};
		let publishAdmission = async (e) => {
			let t = admissionFacts(e);
			if (t.length === 0) return;
			let n = sessionProvider.create(c, T);
			c.setVirtualContext(SessionKey, n.value);
			let r = await connectionProvider.create(c, T);
			r !== void 0 && c.setVirtualContext(ConnectionRegistryKey, r.value);
			let i = await sandboxProvider.create(c, T);
			i !== void 0 && c.setVirtualContext(SandboxKey, i.value);
			let a = E?.createHandleEvent({ handleEvent }) ?? handleEvent;
			try {
				await contextStorage.run(c, () => a(t));
			} finally {
				if (await O.drain().finally(() => r?.value.dispose()), i !== void 0) {
					let e = await i.value.captureState();
					JSON.stringify(e) !== JSON.stringify(T.sandboxState ?? null) && (R = !0, T = {
						...T,
						sandboxState: e
					});
				}
			}
		};
		let consumeCancelledInput = async () => {
			let e = currentProjection(c);
			let t = (S?.deliveries ?? []).filter(({ deliveryId: t }) => e.view.deliveries[t]?.status === `admitted`);
			if (t.length === 0) return !1;
			let n = commitTransitions([receive(sessionView(e, T.state), { deliveries: t })]);
			let r = createTurnEventHandler({
				abortSignal: A,
				canCancelTurn: !1,
				conversation: T.history,
				hookCancellation: new AbortController(),
				publisher: O
			});
			let i = E?.createHandleEvent({ handleEvent: r }) ?? r;
			return await contextStorage.run(c, () => i(n)), !0;
		};
		if (a !== void 0 && S === void 0 && x && isBetweenTurns(currentProjection(c)) && d?.settledTurn === void 0 && d?.sessionEnded === void 0) {
			await publishAdmission(buildRuntimeIdentity(p)).catch(ignoreTurnCancellation), ensureInstrumentationFlush(n);
			let t = saveSessionProjection(reconcileSessionContinuationToken(c, T), c);
			return pausedOrParked(t, {
				serializedContext: serializeContext(c),
				...t === T && !R ? {
					history: e.history,
					sessionState: e.sessionState
				} : createDurableSessionValues(t)
			});
		}
		let z = buildRuntimeIdentity(p);
		let B;
		let prepareDefinitions = (e) => B ??= (async () => {
			let t = await p.revision();
			await contextStorage.run(c, () => restoreStack(c, {
				abortSignal: A,
				conversation: e.history,
				restoreLive: !x,
				revision: t
			}));
		})();
		if (d !== void 0) {
			T = markSandboxRunning(T, await sandboxIdleTimeoutMs(T));
			let t = await recoverInterruptedStep({
				admission: admissionFacts(z),
				attempt: d,
				control: e.input?.control === void 0 ? void 0 : {
					delivery: e.input.controlDelivery,
					kind: e.input.control
				},
				ctx: c,
				failed: e.recover,
				publish: async (e, t) => (await withContextScope(c, t, async (t) => {
					await prepareDefinitions(t);
					let n = createTurnEventHandler({
						abortSignal: A,
						canCancelTurn: !1,
						conversation: t.history,
						hookCancellation: new AbortController(),
						publisher: O
					});
					return await (E?.createHandleEvent({ handleEvent: n }) ?? n)(e), {
						result: void 0,
						session: t
					};
				}, { drain: O.drain })).session,
				session: T,
				stepInput: S
			});
			if (`result` in t) return ensureInstrumentationFlush(n), t.result.action === `done` && await O.writer.close().catch(() => {}), t.result;
			T = t.session, S = t.stepInput;
		}
		await prepareDefinitions(T);
		try {
			await publishAdmission(z);
		} catch (e) {
			if (!isTurnCancellation(e)) throw e;
		}
		let V = p.settings.modelCallsPerStep ?? 1;
		let H = turnCapabilities(c.get(CapabilitiesKey), readSessionSchedule(c));
		let U = p.resolveModel ?? ((e) => resolveRuntimeModelReference(e));
		let W = !hasDelegatedSessionContext(e.serializedContext);
		let G = await p.harness();
		let runHarnessStep = async (n, i, a, o, s) => {
			let u = !1;
			let d = r.startWorkflowRun === void 0 ? void 0 : createSessionWorkflowRunsPort({
				ctx: c,
				onRunActivity: () => {
					u = !0;
				},
				session: () => n,
				startRun: r.startWorkflowRun
			});
			let f = await createKernel({
				abortSignal: A,
				capabilities: H,
				control: e.input?.control === `clear` ? clearSession : e.input?.control === `compact` ? compactHistory : void 0,
				continuations: defaultContinuationDrivers(),
				controlDelivery: e.input?.controlDelivery,
				ctx: c,
				defaultSettings: {
					compactionModel: p.settings.compaction?.model,
					reasoning: p.settings.reasoning,
					thresholdPercent: p.settings.compaction?.thresholdPercent
				},
				deferCallerSteeredClear: s,
				eagerToolExecution: p.settings.eagerToolExecution === !0,
				environment: process.env.NODE_ENV ?? `unknown`,
				eveVersion: resolveInstalledPackageInfo().version,
				handleEvent,
				harness: G,
				hitl: defaultHitlHandlers,
				hostPorts: d === void 0 ? createEveCoreHost() : mergeCoreHost(createEveCoreHost(), { host: { workflowRuns: d } }),
				instrumentation: E?.prepareExecution(),
				resolveModel: U,
				runtimeIdentity: z,
				sessionUsageLimit: l,
				setAttributes: async (e) => {
					recordPendingUsage(t, e), o && writePendingUsage(t, r);
				},
				signInCompletions: a,
				steeringSignal: e.steeringSignal,
				typedAnswers: W
			})(n, i);
			return u ? {
				...f,
				session: markSandboxRunning(f.session, await sandboxIdleTimeoutMs(f.session))
			} : f;
		};
		let K;
		let q;
		try {
			if (e.recover?.stopped === !0) throw new TurnCancelledError();
			throwIfTurnAborted(A);
			let i = e.input?.context;
			i !== void 0 && S?.message !== void 0 && (S = {
				...S,
				context: [...S.context ?? [], ...i]
			}), q = await runSlice({
				steeringSignal: e.steeringSignal,
				initialInput: S,
				initialSession: T,
				maxSteps: V,
				runStep: async ({ firstCall: i, lastCall: a, session: o, stepInput: s }) => {
					let l = await runStep(c, o, async (o) => {
						i && e.input?.control === void 0 && startSessionPrewarmers(c, `turn`), c.setVirtualContext(HandleEventKey, handleEvent), r.deliver !== void 0 && c.setVirtualContext(ResumeSignInKey, signInDelivery(r.deliver));
						let l = c.get(ToolStubsKey);
						l !== void 0 && (c.setVirtualContext(ToolStubPlaybackKey, toolStubPlayback(r.toolStubs, l)), c.setVirtualContext(TaskOutputObserverKey, observeToolOutput)), c.setVirtualContext(ToolChannelKey, {
							get channel() {
								return withLiveChannelState(channelOf$1(c), {
									getState: () => k.state,
									persist: O.dispatcher.saveChannelState
								});
							},
							to: createToolChannelTo({
								createRuntime: r.createRuntime,
								delegated: hasDelegatedSessionContext(e.serializedContext),
								loadAgent: () => p
							})
						});
						let u = i && S?.outputSchema !== void 0 ? {
							...o,
							outputSchema: S.outputSchema
						} : o;
						await installStack(c);
						let d = i && h !== void 0 ? signInCompletionsOf(h) : void 0;
						let f = await runHarnessStep(u, s, d, a, i && I);
						return canContinueModelCallBatch({
							lastCall: a,
							steeringSignal: e.steeringSignal,
							result: f,
							projection: currentProjection(c)
						}) || (writePendingUsage(t, r), ensureInstrumentationFlush(n)), await O.finish({ announce: stoppedForPerson(f) }), f;
					}, { drain: O.drain });
					l.outcome.kind !== `settled` && throwIfTurnAborted(A);
					let u = {
						...l,
						session: saveSessionProjection(l.session, c)
					};
					return recordAppliedSession(c, u.session), K = {
						result: u,
						serializedContext: serializeContext(c)
					}, u;
				}
			});
		} catch (i) {
			if (writePendingUsage(t, r), !isTurnCancellation(i) && !A.aborted) throw ensureInstrumentationFlush(n, { force: !0 }), i;
			return ensureInstrumentationFlush(n, { force: K === void 0 && await consumeCancelledInput() }), await O.drain(), createCancelledModelCallBatchResult({
				beforeBatchContext: e.serializedContext,
				checkpoint: K,
				ctx: c,
				initialSession: T,
				sandboxIdleTimeoutMs: await sandboxIdleTimeoutMs(K?.result.session ?? T),
				stepInput: S
			});
		}
		writePendingUsage(t, r), ensureInstrumentationFlush(n), await O.drain();
		let J = saveSessionProjection(dropClosedRecords(reconcileSessionContinuationToken(c, q.session), currentProjection(c)), c);
		pruneAgentTraceState(c, J.sessionId, J.state), dropClosedSignInResults(c);
		let Y = serializeContext(c);
		q = {
			...q,
			session: J
		};
		let X = resolveSessionStepResult(q, Y);
		let Z = suspendedStatusKeepaliveFor(c, X);
		let Q = X.action === `paused` && Z !== void 0 ? {
			...X,
			statusKeepalive: Z
		} : X;
		return Q.action === `done` && await O.writer.close(), u ? {
			...Q,
			compacted: !0
		} : Q;
	} finally {
		ensureInstrumentationFlush(n), await O.release();
	}
}
function suspendedStatusKeepaliveFor(e, t) {
	if (t.action !== `paused` || t.on !== `continuations` && t.on !== `tasks`) return;
	let n = e.get(ChannelKey);
	let r = n?.statusKeepalive;
	if (r === void 0 || r.shouldRefresh !== void 0 && !r.shouldRefresh(n?.state ?? {})) return;
	let i = r.firstRefreshMs?.(n?.state ?? {});
	return {
		...i !== void 0 && { firstRefreshMs: i },
		intervalMs: r.intervalMs,
		maxRefreshes: r.maxRefreshes
	};
}
function signInCompletionsOf(e) {
	return {
		challenges: e.map(({ challenge: e }) => e),
		declined: new Set(e.flatMap(({ result: e }) => e.callback.params.error === "access_denied" ? [e.attemptId] : []))
	};
}
function dropClosedSignInResults(e) {
	let t = e.get(PendingAuthorizationResultKey);
	if (t === void 0) return;
	let { interactions: n } = currentProjection(e).view;
	let r = t.filter((e) => n[signInInteractionId(e)]?.status === `open`);
	r.length !== t.length && (e.delete(PendingAuthorizationResultKey), r.length > 0 && e.set(PendingAuthorizationResultKey, r));
}
function stoppedForPerson(e) {
	return e.outcome.kind === `idle` || e.outcome.kind === `waiting` && e.outcome.hold?.kind !== `tasks`;
}
function ignoreTurnCancellation(e) {
	if (!isTurnCancellation(e)) throw e;
}
function setSteeredBy(e, t) {
	setTurnSteeredBy(e, t);
}
async function matchStepSignIns(e, t, n, r, i) {
	let { signIns: a } = readHitlState(e.state);
	if (a.length === 0 || n === void 0) return {
		completedAuths: void 0,
		delivery: n,
		durableSession: e
	};
	let { matches: o, remainingPayloads: s } = matchAuthorizationCallbacks(a, n.payloads);
	let c = {
		...n,
		payloads: s
	};
	if (o.length === 0) return {
		completedAuths: void 0,
		delivery: c,
		durableSession: e
	};
	let l = r.get(CallbackBaseUrlKey);
	if (l !== void 0 && i.deliver !== void 0) {
		let n = ownCallbacks(e.sessionId, l);
		let r = t.view;
		await settleSignIns(signInDelivery(i.deliver), o.flatMap(({ challenge: e, result: t }) => {
			let i = function(e, t, n) {
				let r = signInInteractionId(t);
				let i = e.interactions[r]?.request.signIn;
				let a = n.params.error;
				if (!(i === void 0 || a !== void 0 && a !== "access_denied")) return {
					interactionId: r,
					outcome: a === void 0 ? `accepted` : `declined`,
					signIn: i
				};
			}(r, e, t.callback);
			if (i !== void 0) return signInsAnswered(r, i, n);
			let a = t.callback.params.error;
			return a === void 0 ? [] : signInsEnded(r, {
				interactionId: signInInteractionId(e),
				reason: a
			}, n);
		}));
	}
	r.set(PendingAuthorizationResultKey, o.map((e) => e.result));
	let u = sessionView(t, e.state);
	let d = matchSignIns(u, { attemptIds: o.map((e) => e.result.attemptId) });
	if (d.events.length !== 0) throw Error(`matchSignIns must not emit events.`);
	return {
		completedAuths: o,
		delivery: s.length === 0 ? void 0 : c,
		durableSession: saveTransition(e, d)
	};
}
function workflowToolRunHookToken(e) {
	return e.entry.entryPoint === `execute` ? executeRunHookToken(e.session.id, e.session.turn.id, e.callId) : taskRunHookToken(e.session.id, e.entry.taskId);
}
async function findExistingRun(e) {
	try {
		return (await X$1(e)).runId;
	} catch (e) {
		if (A.is(e)) return;
		throw e;
	}
}
async function startWorkflowToolRun(e, t) {
	let n = e.hookToken ?? workflowToolRunHookToken(e);
	let r = await findExistingRun(n);
	if (r !== void 0) return {
		hookToken: n,
		runId: r
	};
	let i = t?.retention;
	return {
		hookToken: n,
		runId: (i === void 0 ? await startWorkflowOnCurrentDeployment(workflowToolRunWorkflowReference, [{
			...e,
			hookToken: n
		}]) : await startWorkflowOnCurrentDeployment(workflowToolRunWorkflowReference, [{
			...e,
			hookToken: n
		}], { experimental_retention: i })).runId
	};
}
var StubPlayback = class {
	rules;
	results = /* @__PURE__ */ new Map();
	positions = /* @__PURE__ */ new Map();
	constructor(e) {
		this.rules = e.map((e) => ({
			...e,
			constraints: Object.entries(e.match ?? {}).map(([t, n]) => {
				try {
					return {
						property: t,
						validator: createStubValidator(n)
					};
				} catch (n) {
					throw Error(`Could not create validator for matcher "${t}" in tool stub "${e.id}".`, { cause: n });
				}
			})
		}));
	}
	get matchedRuleCount() {
		return this.positions.size;
	}
	call(e) {
		let t = this.results.get(e.callId);
		if (t !== void 0) return t;
		if (this.results.size >= 1e4) return {
			kind: `error`,
			error: `Tool stub session exceeded 10,000 calls. Start a new eval session.`
		};
		let n = this.rules.filter((t) => t.tool === e.tool);
		if (e.persistent && n.some((e) => e.constraints.length > 0)) return this.record(e, {
			kind: `error`,
			error: `Persistent tool "${e.tool}" requires an unconditional stub.`
		});
		let r = isObject(e.input) ? e.input : void 0;
		for (let t of n) {
			if (t.constraints.length > 0 && (r === void 0 || t.constraints.some(({ property: e }) => !Object.hasOwn(r, e)))) continue;
			let n = !0;
			let i;
			for (let { property: a, validator: o } of t.constraints) try {
				if (!o.validate(r[a]).valid) {
					n = !1;
					break;
				}
			} catch (n) {
				if (n instanceof JsonSchemaValidationLimitError) {
					i ??= `Tool stub "${t.id}" matcher "${a}" could not evaluate input for tool "${e.tool}": ${n.message}`;
					continue;
				}
				throw n;
			}
			if (!n) continue;
			if (i !== void 0) return this.record(e, {
				kind: `error`,
				error: i
			});
			let a = t.outcomes ?? [t.outcome];
			let o = Math.min(this.positions.get(t.id) ?? 0, a.length - 1);
			return this.positions.set(t.id, o + 1), this.record(e, {
				kind: `stub`,
				ruleId: t.id,
				position: o,
				outcome: a[o]
			});
		}
		return this.record(e, { kind: `real` });
	}
	record(e, t) {
		return this.results.set(e.callId, t), t;
	}
	fail(e, t) {
		return this.results.get(e)?.kind === `stub` ? {
			kind: `error`,
			error: t
		} : { kind: `real` };
	}
};
async function withStubPlayback(e, t, n) {
	if (e === void 0 || e.rootSessionId !== void 0) return await n();
	let r;
	try {
		r = new StubPlayback(e.rules);
	} catch (e) {
		throw await publishStubFailureStep(e instanceof Error ? e.message : `Could not create tool stub validators.`), e;
	}
	let i = O({ token: e.token });
	let a = !1;
	let serve = async () => {
		for await (let e of i) {
			let t = r.matchedRuleCount;
			let n = e.kind === `failure` ? r.fail(e.callId, e.error) : r.call(e.call);
			n.kind === `error` && !a && (await publishStubFailureStep(n.error), a = !0), await publishStubResultStep({
				callId: e.kind === `call` ? e.call.callId : `${e.callId}:failure`,
				result: n,
				matchedRuleId: n.kind === `stub` && r.matchedRuleCount > t ? n.ruleId : void 0
			});
		}
		throw Error(`Tool stub playback ended before its session.`);
	};
	try {
		await claimHookOwnership(i);
		let e = n();
		let r = serve().catch(async () => (await publishStubFailureStep(`Tool stub playback failed.`), await failStubSessionStep(t), await e));
		return await Promise.race([e, r]);
	} finally {
		await disposeHook(i);
	}
}
const workflowToolStubs = {
	serve: (e, t, n) => withStubPlayback(e, t, n),
	call: (e, t) => callToolStubStep(e, t),
	fail: (e, t, n) => reportStubFailureStep(e, t, n)
};
let WARNED_ABOUT_TAG_FAILURE = !1;
async function setEveAttributes(e) {
	let t = normalizeEveAttributes(e);
	if (Object.keys(t).length !== 0) try {
		let { setAttributes: e } = await import("./_22.mjs");
		await e(t, { allowReservedAttributes: !0 });
	} catch (e) {
		if (isTerminalRunAttributeError(e)) return;
		WARNED_ABOUT_TAG_FAILURE || (WARNED_ABOUT_TAG_FAILURE = !0, console.warn(`[eve] setEveAttributes failed; suppressing further warnings this process.`, {
			keys: Object.keys(t),
			error: e.message
		}));
	}
}
function isTerminalRunAttributeError(e) {
	return e instanceof Error && e.message.startsWith(`Cannot set attributes on run in terminal state`);
}
async function turnStep(e) {
	return e.handover !== void 0 && traceSessionHandover(`inbox_unblocked`, e.sessionState.sessionId, e.handover.attemptKey, {
		"eve.handoff.buffered_payload_count": e.handover.payloadCount,
		"eve.handoff.applied_at_ms": e.handover.appliedAtMs,
		"eve.handoff.applied_at_clock": `workflow`
	}), await turnStepOn(function(e) {
		let t;
		try {
			let e = I();
			typeof e.url == `string` && (t = resolveWorkflowCallbackBaseUrl(e.url));
		} catch {}
		return {
			callbackBaseUrl: t,
			createRuntime: createWorkflowRuntime,
			setAttributes: setEveAttributes,
			startWorkflowRun: e === void 0 ? startWorkflowToolRun : (t) => startWorkflowToolRun(t, { retention: e }),
			toolStubs: workflowToolStubs,
			deliver: (e, t) => workflowHost.deliver(e, t)
		};
	}(e.retention))(e);
}
c$1("step//eve@1.30.0//turnStep", turnStep);
async function emitDataStep(e) {
	return await withSessionStateDelta(e, (t) => publishSessionEvents(t, [commitDataFact(e.data)]));
}
c$1("step//eve@1.30.0//emitDataStep", emitDataStep);
const log$1 = createLogger(`execution.session.status-keepalive`);
async function refreshChannelStatus(e) {
	return await withSessionStateDelta(e, runRefreshChannelStatus);
}
function suspendedTurnOf(e) {
	let { view: t } = storedProjection(e);
	let n = activeTurn(t);
	return n === void 0 ? void 0 : {
		turnId: n.turnId,
		view: t
	};
}
async function runRefreshChannelStatus(e) {
	try {
		let t = await deserializeContext(e.serializedContext);
		let n = t.get(ChannelKey);
		let r = n?.statusKeepalive;
		if (n === void 0 || r === void 0) return {
			active: !1,
			serializedContext: e.serializedContext
		};
		let i = readDurableSession(e.sessionState);
		let { result: a } = await withContextScope(t, hydrateDurableSession(i), async (e) => {
			let a = buildAdapterContext(n, t);
			let o = await r.refresh(a, suspendedTurnOf(i.state));
			return setChannelContext(t, {
				...n,
				state: { ...a.state }
			}), {
				result: o,
				session: e
			};
		});
		return {
			active: a,
			serializedContext: serializeContext(t)
		};
	} catch (t) {
		return log$1.warn(`failed to refresh channel status while turn was suspended`, {
			error: t,
			sessionId: e.sessionState.sessionId
		}), {
			active: !1,
			serializedContext: e.serializedContext
		};
	}
}
async function refreshChannelStatusStep(e) {
	return await refreshChannelStatus(e);
}
refreshChannelStatusStep.maxRetries = 0;
c$1("step//eve@1.30.0//refreshChannelStatusStep", refreshChannelStatusStep);
async function cancelWorkflowWorkStep(e) {
	return await withSessionStateDelta(e, cancelWorkflowWork);
}
async function retireIdleWorkflowTasksStep(e) {
	return await withSessionStateDelta(e, retireIdleWorkflowTasks);
}
c$1("step//eve@1.30.0//cancelWorkflowWorkStep", cancelWorkflowWorkStep);
c$1("step//eve@1.30.0//retireIdleWorkflowTasksStep", retireIdleWorkflowTasksStep);
async function resolveChannelScopes(e, t, n, r, i) {
	let { resolveEvent: a, id: o } = r;
	let s = t.channels.find((e) => e.name === n)?.definition?.catalog;
	if (!s || !a) return !1;
	let c = (await readEventCatalog(s)).find((e) => e.name === a);
	let l = c?.[SCOPE_RESOLUTION];
	if (!c || !l) return !1;
	let { scopes: u, data: d } = await l.resolve(parseJsonObject(r.data));
	if (!u.length) return !1;
	let f = await Promise.all(u.map(async (e) => channelEventKey(a, await checkEventInput(c, e), i?.agentId)));
	return e.emit(n, f, {
		id: o,
		data: d
	}, i);
}
function channelOf(e) {
	if (e.source.kind !== `channel`) throw Error(`Expected a channel subscription, got "${e.source.kind}".`);
	return e.source;
}
async function retire(e) {
	let t = installedSubscriptionOwners();
	t === void 0 ? await workflowRuns.retireSubscriptionOwner(e) : await t.retire(e);
}
function connectionEventRoute(e) {
	return `/eve/v1/hooks/${encodeURIComponent(e)}`;
}
function connectionEventDestination(e) {
	return joinEveRoutePath(normalizePublicRoutePrefix(process.env["EVE_PUBLIC_ROUTE_PREFIX"]) ?? ``, connectionEventRoute(e));
}
function resolveConnectionBinding(e, t) {
	let n = function(e) {
		if (e.source.kind !== `connection`) throw Error(`Expected a connection subscription, got "${e.source.kind}".`);
		return e.source;
	}(t);
	let r = resolveSubscriptionTarget(e).connections.find((e) => e.connectionName === n.name);
	let i = r?.experimental_events;
	if (r === void 0 || i === void 0 || n.instanceId !== r.instanceId || i.connector !== n.connector) return;
	let a = resolveConnectionPrincipalFromAuth(n.name, i.authorization, t.auth);
	if (principalKey(a) === n.principalKey) return {
		binding: t,
		source: n,
		connection: r,
		events: i,
		principal: a
	};
}
function createAdapter({ connection: e, principal: t, events: n }) {
	return n.backend.createAdapter({
		principal: t,
		connection: { url: e.url },
		destination: { path: connectionEventDestination(e.connectionName) }
	});
}
function isRefusal(e) {
	return e >= 400 && e < 500 && e !== 408 && e !== 429;
}
const SOURCES = {
	channel: {
		async open({ binding: e }) {
			let { key: t, ttlMs: n } = channelOf(e);
			return { opened: {
				key: t,
				expiresAt: n === null ? null : new Date(Date.now() + n).toISOString()
			} };
		},
		async close() {
			return `done`;
		},
		async deliver({ ctx: e, binding: t, event: n }) {
			var r;
			let i = channelOf(t);
			let a = resolveSubscriptionTarget(e);
			let o = function(e, t) {
				return e.channels.find((e) => e.name === t.name)?.definition?.onEvent;
			}(a, i);
			if (o === void 0) return;
			let s = {
				id: n.id,
				name: i.event,
				data: parseJsonObject(n.data)
			};
			let c = await o({
				auth: t.auth,
				sessionId: t.sessionId,
				event: s,
				subscription: (r = channelOf(t), {
					id: t.id,
					channelName: r.name,
					event: r.event,
					input: r.input
				})
			});
			if (c === null) return;
			if (typeof c == `object` && c.retire === !0) return retire(t.id);
			if (typeof c != `string` || c === ``) throw Error(`The "${i.name}" channel's onEvent must return a message or null or { retire: true }, not ${c === `` ? `an empty string` : typeof c}.`);
			if (installedInProcessRuntime() === void 0 && (a.compiledArtifactsSource === void 0 || a.compiledArtifactsSource.kind === `memory`)) throw Error(`Channel subscription "${i.name}" requires an active in-process runtime for memory-backed agents.`);
			let l = installedInProcessRuntime() === void 0 ? await workflowRuns.loadCreateRuntime() : void 0;
			let u = createAttachSessionFn(activeSessionRuntime({
				compiledArtifactsSource: a.compiledArtifactsSource,
				createRuntime: l
			}), {
				turnPolicy: `queue`,
				channelKind: "channel-subscriptions",
				channelName: i.name,
				requestId: n.id
			});
			try {
				await u(t.sessionId).send(c, {
					auth: t.auth,
					turnPolicy: `queue`,
					idempotencyKey: deliveryIdempotencyKey(t.id, n.id)
				});
			} catch (e) {
				if (!SessionNotActiveError.is(e) || e.retryable) throw e;
				await retire(t.id);
			}
		}
	},
	connection: {
		async open({ ctx: e, binding: t, idempotencyKey: n }) {
			let r = resolveConnectionBinding(e, t);
			if (r === void 0) return { error: `This connection no longer accepts the subscription's binding.` };
			let { connection: i, source: a } = r;
			try {
				let o = await withConnectionEventSpan({
					ctx: e,
					connectionName: i.connectionName,
					bindingId: t.id,
					operation: `subscribe`
				}, async () => (await createAdapter(r)).subscribe({
					...a.request,
					idempotencyKey: n,
					options: { timeout: 3e4 }
				}));
				return { opened: {
					key: o.id,
					expiresAt: o.expiresAt,
					upstream: structuredClone(o)
				} };
			} catch (e) {
				let t = readHttpStatus(e);
				if (t === void 0 || !isRefusal(t)) throw e;
				return {
					error: e instanceof Error ? e.message : String(e),
					status: t
				};
			}
		},
		async close({ ctx: e, binding: t, opened: n }) {
			let r = resolveConnectionBinding(e, t);
			if (r === void 0) return `pending`;
			try {
				return (await withConnectionEventSpan({
					ctx: e,
					connectionName: r.connection.connectionName,
					bindingId: t.id,
					subscriptionId: n.key,
					operation: `unsubscribe`
				}, async () => (await createAdapter(r)).unsubscribe({
					id: n.key,
					options: { timeout: 3e4 }
				}))).cleanupStatus === `pending` ? `pending` : `done`;
			} catch (e) {
				let t = readHttpStatus(e);
				return t === 404 || t === 410 ? `done` : `pending`;
			}
		},
		async deliver({ ctx: e, binding: t, event: n }) {
			let r = n.data;
			let i = resolveConnectionBinding(e, t);
			if (i === void 0) return;
			let { source: a, connection: o } = i;
			if (`event` in r && r.event.name !== a.request.name) return;
			let s = resolveSubscriptionTarget(e);
			let { callbacks: c } = i.events;
			let l = `event` in r ? `onEvent` : r.control.type === `gap` ? `onGap` : `onTerminated`;
			if (await withConnectionEventSpan({
				ctx: e,
				connectionName: o.connectionName,
				operation: l,
				bindingId: t.id,
				subscriptionId: r.subscriptionId,
				deliveryId: r.deliveryId,
				requestTraceContext: n.requestTraceContext
			}, async (e) => {
				if (installedInProcessRuntime() === void 0 && (s.compiledArtifactsSource === void 0 || s.compiledArtifactsSource.kind === `memory`)) throw Error(`Connection subscription "${a.name}" requires an active in-process runtime for memory-backed agents.`);
				let n = installedInProcessRuntime() === void 0 ? await workflowRuns.loadCreateRuntime() : void 0;
				let i = {
					auth: t.auth,
					deliveryId: r.deliveryId,
					origin: {
						sessionId: t.sessionId,
						connectionName: a.name,
						subscriptionId: r.subscriptionId
					},
					attachSession: createAttachSessionFn(activeSessionRuntime({
						compiledArtifactsSource: s.compiledArtifactsSource,
						createRuntime: n
					}), {
						turnPolicy: `queue`,
						channelKind: "mcp-events",
						channelName: a.name,
						requestId: r.deliveryId,
						requestTraceContext: e
					})
				};
				`event` in r ? await c.onEvent({
					...i,
					event: r.event
				}) : r.control.type === `gap` ? await c.onGap?.({
					...i,
					cursor: r.control.cursor,
					truncated: r.control.truncated
				}) : await c.onTerminated?.({
					...i,
					error: r.control.error
				});
			}), `control` in r && r.control.type === `terminated`) {
				let e = installedSubscriptionOwners();
				e === void 0 ? await workflowRuns.retireSubscriptionOwner(t.id) : await e.retire(t.id);
			}
		}
	}
};
function subscriptionSource(e) {
	return SOURCES[e];
}
const log = createLogger(`runtime.subscriptions`);
async function openSubscriptionStep(e) {
	let { binding: t } = e;
	let n = openIdempotencyKey(t.id, I().workflowRunId);
	return await subscriptionSource(t.source.kind).open({
		ctx: await deserializeContext(e.serializedContext),
		binding: t,
		idempotencyKey: n
	});
}
async function publishOpenOutcomeStep(e) {
	await publishOutcome(e);
}
async function publishSubscriptionOwnerStep(e) {
	await publishOutcome({ ownerRunId: e });
}
async function joinKeyStep(e) {
	let { binding: t, source: n, key: r } = e;
	for (let e = 0; e < 5; e++) {
		let e = randomUUID();
		if (await joined(await resumeKey(n, r, {
			kind: `join`,
			bindingId: t.id,
			ackId: e
		}) ?? (await startWorkflowOnCurrentDeployment(subscriptionKeyWorkflowReference, [{
			source: n,
			key: r,
			first: t.id,
			ackId: e
		}])).runId, e)) return;
	}
	throw Error(`The subscription's key run kept ending before it accepted the subscription.`);
}
async function joined(e, t) {
	let n = e;
	for (let e = 0; e <= 2; e++) {
		let e = await readFirstPublished(n, joinAckNamespace(t));
		if (e.kind !== `value`) return !1;
		if (`joined` in e.value) return !0;
		n = e.value.forwardedTo;
	}
	return !1;
}
async function leaveKeyStep(e) {
	await resumeKey(e.source, e.key, {
		kind: `leave`,
		bindingId: e.binding.id
	});
}
async function indexKeyStep(e) {
	await getSubscriptionKeyIndex()?.add(e);
}
async function unindexKeyStep(e) {
	try {
		await getSubscriptionKeyIndex()?.remove(e);
	} catch (e) {
		logError(log, `The subscription key index could not drop a closed key`, e);
	}
}
async function acknowledgeJoinStep(e) {
	await publishTo(joinAckNamespace(e), { joined: !0 });
}
async function forwardJoinStep(e) {
	let t = {
		kind: `join`,
		bindingId: e.bindingId,
		ackId: e.ackId
	};
	let n = await resumeKey(e.source, e.key, t);
	n !== void 0 && await publishTo(joinAckNamespace(e.ackId), { forwardedTo: n });
}
async function fanOutEventStep(e) {
	return (await Promise.all(e.bindingIds.map(async (t) => await resumeOwner(t, {
		kind: `delivery`,
		event: e.event
	}) ? void 0 : t))).filter((e) => e !== void 0);
}
async function retireOwnersStep(e) {
	await Promise.all(e.bindingIds.map((e) => resumeOwner(e, { kind: `retire` })));
}
async function retireSessionSubscriptionsStep(e) {
	let t = globalThis[Symbol.for(`eve.in-process-subscriptions`)];
	if (t?.retireSession !== void 0) await t.retireSession(e.sessionId);
	else try {
		await resumeKey(SESSION_KEY_SOURCE, e.sessionId, { kind: `retire` });
	} catch (e) {
		if (e instanceof Error && e.message.includes(`Unsupported in eve: @workflow/core createWorld()`)) return;
		throw e;
	}
}
async function reportSessionSubscriptionRetireFailureStep(e) {
	logError(log, `failed to retire the session's subscriptions`, e.error, { sessionId: e.sessionId });
}
async function startSubscriptionDeliveryStep(e) {
	await startWorkflowOnDeployment(subscriptionDeliveryWorkflowReference, [e], e.event.origin.deploymentId);
}
async function dispatchSubscriptionStep(e) {
	let { event: t } = e;
	let { compiledArtifactsSource: n } = t.origin;
	if (n === void 0) throw Error(`Workflow subscription step requires compiledArtifactsSource.`);
	let r = await resolveSessionAgentFromSource({ compiledArtifactsSource: n });
	let i = subscriptionTargetFromAgent(r, n);
	try {
		if (`channelName` in e) {
			await resolveChannelScopes({ emit: emitSubscriptionEvent }, i, e.channelName, t, n);
			return;
		}
		let { binding: r } = e;
		let a = await deserializeContext(await bindingContext(r, i));
		await contextStorage.run(a, () => subscriptionSource(r.source.kind).deliver({
			ctx: a,
			binding: r,
			event: t
		}));
	} catch (e) {
		if (!SubscriptionRetryError.is(e)) throw e;
		let t = e.retryAfter ?? new Date(Date.now() + 6e4 * 2 ** Math.min(c$2().attempt - 1, 5));
		throw new V(e.message, { retryAfter: t });
	}
}
async function closeSubscriptionStep(e) {
	let t = await deserializeContext(e.serializedContext);
	return t.setVirtualContext(AuthKey, e.binding.auth), contextStorage.run(t, () => subscriptionSource(e.binding.source.kind).close({
		ctx: t,
		binding: e.binding,
		opened: e.opened
	}));
}
function publishOutcome(e) {
	return publishTo("eve.subscription.outcome", e);
}
async function publishTo(e, t) {
	let n = L({ namespace: e }).getWriter();
	try {
		await n.write(t);
	} finally {
		n.releaseLock();
	}
}
c$1("step//eve@1.30.0//openSubscriptionStep", openSubscriptionStep);
c$1("step//eve@1.30.0//publishOpenOutcomeStep", publishOpenOutcomeStep);
c$1("step//eve@1.30.0//publishSubscriptionOwnerStep", publishSubscriptionOwnerStep);
c$1("step//eve@1.30.0//joinKeyStep", joinKeyStep);
c$1("step//eve@1.30.0//leaveKeyStep", leaveKeyStep);
c$1("step//eve@1.30.0//indexKeyStep", indexKeyStep);
c$1("step//eve@1.30.0//unindexKeyStep", unindexKeyStep);
c$1("step//eve@1.30.0//acknowledgeJoinStep", acknowledgeJoinStep);
c$1("step//eve@1.30.0//forwardJoinStep", forwardJoinStep);
c$1("step//eve@1.30.0//fanOutEventStep", fanOutEventStep);
c$1("step//eve@1.30.0//retireOwnersStep", retireOwnersStep);
c$1("step//eve@1.30.0//retireSessionSubscriptionsStep", retireSessionSubscriptionsStep);
c$1("step//eve@1.30.0//reportSessionSubscriptionRetireFailureStep", reportSessionSubscriptionRetireFailureStep);
c$1("step//eve@1.30.0//startSubscriptionDeliveryStep", startSubscriptionDeliveryStep);
c$1("step//eve@1.30.0//dispatchSubscriptionStep", dispatchSubscriptionStep);
c$1("step//eve@1.30.0//closeSubscriptionStep", closeSubscriptionStep);
async function runProxySubagentEventStep(e) {
	return await withSessionStateDelta(e, async (e) => emitProxiedSubagentEvent({
		...await restoreSessionStep(e),
		workflowAsk: e.workflowAsk,
		runId: e.runId,
		hookPayload: e.hookPayload
	}));
}
async function emitProxiedSubagentEvent(e) {
	let { hookPayload: t, runId: n, workflowAsk: r } = e;
	let { sessionId: i } = e.durableSession;
	let a = sessionSignInCallbacks(i);
	let o = a === void 0 ? void 0 : ownCallbacks(i, a.callbackBaseUrl);
	if (a !== void 0 && o !== void 0) {
		let n = storedProjection(e.durableSession.state).view;
		await settleSignIns(signInDelivery(a.deliver), [...relayedAnswers(n, t).flatMap((e) => signInsAnswered(n, e, o)), ...function(e, t) {
			return t.events.flatMap((n) => {
				if (n.type !== `interaction.settled`) return [];
				let { interactionId: r, outcome: i } = n.data;
				if (i === `accepted` || i === `declined`) return [];
				let a = relayedMirror(e, t, r);
				return a?.status !== `open` || a.request.signIn === void 0 ? [] : [{
					interactionId: r,
					reason: n.data.reason ?? i
				}];
			});
		}(n, t).flatMap((e) => signInsEnded(n, e, o))]);
	}
	return await commitSessionStep(e, (i) => [relay(i, {
		callsBack: o === void 0 ? void 0 : callsBackFor(o),
		payload: t,
		relays: readHitlState(e.durableSession.state).relays,
		runId: n,
		workflowAsk: r
	})], {
		origin: `relayed`,
		inputSource: t.route === void 0 ? void 0 : JSON.stringify([t.route.childContinuationToken, t.route.inputSource ?? null])
	});
}
function relayedAnswers(e, t) {
	return t.events.flatMap((n) => {
		if (n.type !== `interaction.settled`) return [];
		let { interactionId: r, outcome: i } = n.data;
		if (i !== `accepted` && i !== `declined`) return [];
		let a = relayedMirror(e, t, r);
		let o = a?.request.signIn;
		return a?.status !== `open` || o === void 0 ? [] : [{
			interactionId: r,
			outcome: i,
			signIn: o
		}];
	});
}
c$1("step//eve@1.30.0//runProxySubagentEventStep", runProxySubagentEventStep);
export { sg };
