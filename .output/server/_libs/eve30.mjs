import { pendingSessionEnd, unansweredTaskRequests, unsettledResponseInteractionIds } from "./eve29.mjs";
import { detachedContinuations, foregroundContinuations, storedProjection } from "./eve35.mjs";
import { principalOf } from "./eve15.mjs";
import { interactionOwner } from "./eve32.mjs";
import { isNonEmptyString, isObject } from "./eve19.mjs";
const programAgentCallWorkflowReference = { workflowId: `workflow//eve//programAgentCallWorkflow` };
function hasDelegatedSessionContext(e) {
	if (e[`eve.sessionCallback`] !== void 0) return !0;
	let t = e[`eve.channel`];
	return typeof t == `object` && !!t && Reflect.get(t, `kind`) === `subagent`;
}
const EVENT_CHANNEL_KINDS = /* @__PURE__ */ new Set([`channel-subscriptions`, `mcp-events`]);
function isEventChannelKind(e) {
	return EVENT_CHANNEL_KINDS.has(e);
}
function isSteeringDelivery(e, t, n) {
	if (e.deliveryMetadata?.some(({ channelKind: e }) => isEventChannelKind(e)) || e.reply === !0) return !1;
	let r = n?.paused === !0 || n?.heldOnPerson === !0;
	let i = e.principalPolicy === `retain` && e.auth != null && principalOf(e.auth) !== "anonymous";
	return (n?.heldOnPerson === !0 || (e.turnPolicy ?? `steer`) === `steer`) && (e.caller === void 0 || e.caller.callId === t.callerCallId) && (e.auth === void 0 || principalOf(e.auth) === t.principal || !r && i);
}
function classifyRepeatedStaleAnswers(e) {
	let t = !e.hasMessage && e.staleAnswers.every((e) => e.previouslyAnswered);
	if (!e.awaitingPerson || !t) return { action: `convert_to_message` };
	let n = new Set(e.currentDeliveryIds);
	let r = new Set(e.staleAnswers.map((e) => e.deliveryId));
	return {
		action: `ignore`,
		ignoredDeliveryIds: (e.deliveries ?? []).filter((e) => r.has(e.deliveryId) && !n.has(e.deliveryId) && !e.hasParts && !e.hasHistory).map(({ deliveryId: e }) => e)
	};
}
function isSessionLimitContinuationRequestId(e) {
	return /:limit:(?:usage|input|output):\d+$/u.test(e) || /:limit:token-cost:\d+(?:\.\d+)?(?:e[+-]?\d+)?$/iu.test(e);
}
const ABSENT_TASK_IDS = /* @__PURE__ */ new Set([
	``,
	`undefined`,
	`null`
]);
function isValidAuthSnapshot(e) {
	return !(!isObject(e) || e.current !== null && !isObject(e.current) || e.initiator !== null && !isObject(e.initiator) || e.steeredBy !== void 0 && (!Array.isArray(e.steeredBy) || !e.steeredBy.every(isObject)));
}
function packJsonRecord(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r !== void 0 && (t[n] = r);
	return t;
}
function executeRunHookToken(e, t, n) {
	return `eve:wf-call:${e}:${t}:${n}`;
}
function taskRunHookToken(e, t) {
	return `eve:task:${e}:${t}`;
}
function isAgentModelsWorkflowId(e) {
	return e !== void 0 && e.endsWith(`//agentModelsServeWorkflow`);
}
function splitTaskIdInput(e) {
	let { ["taskId"]: t, ...n } = e;
	return typeof t == `string` && !ABSENT_TASK_IDS.has(t) ? {
		input: n,
		taskId: t
	} : { input: n };
}
function generateTaskId(e, t) {
	let n;
	do
		n = `${e}-${Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(6)), (e) => `0123456789abcdefghjkmnpqrstvwxyz`[e % 32]).join(``)}`;
	while (t.has(n));
	return n;
}
function readWorkflowToolState(e) {
	if (e.kind !== `workflow-tool` || !isObject(e.state)) return;
	let t = e.state;
	if (t.phase === `starting` && isNonEmptyString(t.callId) && isNonEmptyString(t.toolName) || (t.phase === `running` || t.phase === `interrupting`) && isNonEmptyString(t.callId) && isNonEmptyString(t.runId) && isNonEmptyString(t.hookToken) && isNonEmptyString(t.toolName) || t.phase === `detached` && isNonEmptyString(t.taskId) && isNonEmptyString(t.runId) && isNonEmptyString(t.hookToken) && isNonEmptyString(t.toolName)) return t;
}
function readWorkflowToolContinuations(e) {
	let t = [];
	for (let n of foregroundContinuations(e)) {
		let e = readWorkflowToolState(n);
		e !== void 0 && e.phase !== `detached` && t.push({
			continuation: n,
			state: e
		});
	}
	let n = [];
	for (let t of detachedContinuations(e)) {
		let e = readWorkflowToolState(t);
		e !== void 0 && e.phase === `detached` && n.push({
			continuation: t,
			state: e
		});
	}
	return {
		detached: n,
		foreground: t
	};
}
function liveWorkflowRuns(e) {
	let { detached: t, foreground: n } = readWorkflowToolContinuations(e);
	let r = [];
	for (let e of n) (e.state.phase === `running` || e.state.phase === `interrupting`) && r.push({
		hookToken: e.state.hookToken,
		runId: e.state.runId
	});
	for (let e of t) r.push({
		hookToken: e.state.hookToken,
		runId: e.state.runId
	});
	return r;
}
function activeWorkflowRunCallIds(e) {
	return readWorkflowToolContinuations(e).foreground.map(({ state: e }) => e.callId);
}
function isActiveWorkflowTaskRun(e, t, n) {
	if (storedProjection(e).view?.tasks[t]?.status === `ended`) return !1;
	let { detached: r } = readWorkflowToolContinuations(e);
	return r.some(({ state: e }) => e.taskId === t && e.runId === n && e.cancelled !== !0);
}
function workingDetachedWorkflowTasks(e) {
	return readWorkflowToolContinuations(e).detached.map(({ state: e }) => e).filter((e) => e.cancelled !== !0 && e.activeCalls.length > 0);
}
function idleResumableWorkflowTasks(e) {
	return readWorkflowToolContinuations(e).detached.map(({ state: e }) => e).filter((e) => e.resumable && e.cancelled !== !0 && e.activeCalls.length === 0);
}
function tasksAwaitingPerson(e, t, n = /* @__PURE__ */ new Set()) {
	let r = unsettledResponseInteractionIds(e);
	let i = new Set(Object.values(e.responses).flatMap((t) => {
		let r = n.has(t.deliveryId) ? e.interactions[t.interactionId] : void 0;
		let i = r === void 0 ? void 0 : interactionOwner(e, r).taskId;
		return i === void 0 ? [] : [i];
	}));
	return workingDetachedWorkflowTasks(t).filter((t) => t.taskKind === `agent` && !i.has(t.taskId) && unansweredTaskRequests(e, t.taskId, r).length > 0).map((e) => ({
		id: e.taskId,
		kind: e.taskKind,
		name: e.toolName
	}));
}
function parseWorkflowToolWake(e) {
	let t = e.payload;
	if (!isObject(t) || !isObject(t.from)) return;
	let n = t.kind;
	if (n === `started` || n === `reply` || n === `usage` || n === `outcome`) return t;
}
function canSupersedeWaitingTasks(e, t, n) {
	return e.payloads.some((e) => e.message !== void 0) ? pendingSessionEnd(t) === void 0 && !hasDelegatedSessionContext(t) && !(e.deliveryMetadata ?? []).some((e) => e.hook !== void 0) && isSteeringDelivery(e, n, { heldOnPerson: !0 }) : !1;
}
function formatSupersededTasksContext(e) {
	let t = e.map((e) => `${e.name} (${e.id})`).join(`, `);
	return e.length === 1 ? `Subagent task ${t} was stopped because its pending request went unanswered when the user sent a new message. If the new message still needs that work, start a new subagent task.` : `Subagent tasks ${t} were stopped because their pending requests went unanswered when the user sent a new message. If the new message still needs that work, start new subagent tasks.`;
}
export { activeWorkflowRunCallIds, canSupersedeWaitingTasks, classifyRepeatedStaleAnswers, executeRunHookToken, formatSupersededTasksContext, generateTaskId, hasDelegatedSessionContext, idleResumableWorkflowTasks, isActiveWorkflowTaskRun, isAgentModelsWorkflowId, isSessionLimitContinuationRequestId, isSteeringDelivery, isValidAuthSnapshot, liveWorkflowRuns, packJsonRecord, parseWorkflowToolWake, programAgentCallWorkflowReference, readWorkflowToolContinuations, readWorkflowToolState, splitTaskIdInput, taskRunHookToken, tasksAwaitingPerson };
