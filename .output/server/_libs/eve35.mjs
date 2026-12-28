import { contextStorage, rootContextOf } from "./eve6.mjs";
import { cascade, linesOf } from "./eve57.mjs";
import { activeTurnIdOf, foldSession, initialSessionProjection, openRunOf, turnCoordinates } from "./eve33.mjs";
import { copyView, foldLine } from "./eve16.mjs";
import { defined, fact } from "./eve58.mjs";
import { HistoryStateKey } from "./eve4.mjs";
import { sha256Base64Url } from "./eve59.mjs";
import { validateHarnessModelMessages } from "./eve60.mjs";
import { readEnv } from "./eve5.mjs";
import { isNonEmptyString, isObject, isPlainRecord } from "./eve19.mjs";
import { isSessionInboxAddress } from "./eve3.mjs";
import { resolveActiveAuthorizationChallenges } from "./eve61.mjs";
import { eveGlobal } from "./eve.mjs";
import { interactionOwner } from "./eve32.mjs";
import { openRequests } from "./eve34.mjs";
const SESSION_STATE_KEYS = {
	childSessions: `eve.childSessions`,
	nextTaskHold: `eve.harness.nextTaskHold`,
	hitlRequests: `eve.runtime.hitl.requests`,
	reportedSessionUsage: `eve.harness.reportedSessionUsage`,
	sessionProjection: `eve.harness.sessionProjection`,
	turnClientContext: `eve.harness.turnClientContext`,
	turnInterruptions: `eve.turn-interruptions`,
	turnState: `eve.harness.turnState`
};
function sessionStateSlot(e) {
	return {
		key: e,
		read: (t) => t?.[e],
		write(t, n) {
			let r = { ...t };
			return n === void 0 ? delete r[e] : r[e] = n, Object.keys(r).length === 0 ? void 0 : r;
		}
	};
}
const nextTaskHold = sessionStateSlot(SESSION_STATE_KEYS.nextTaskHold);
const TURN_INTERRUPTIONS = sessionStateSlot(SESSION_STATE_KEYS.turnInterruptions);
function turnInterruptions(e, t) {
	let n = TURN_INTERRUPTIONS.read(e);
	return n?.turnId === t ? n.count : 0;
}
function withTurnInterruptions(e, t, n) {
	return {
		...e,
		state: TURN_INTERRUPTIONS.write(e.state, {
			count: n,
			turnId: t
		})
	};
}
const EMPTY_TURN_STATE = {
	batches: [],
	remembered: {}
};
const TURN_STATE = sessionStateSlot(SESSION_STATE_KEYS.turnState);
function readTurnState(e) {
	let t = TURN_STATE.read(e);
	if (t === void 0) return EMPTY_TURN_STATE;
	if (typeof t != `object` || !t || !Array.isArray(t.batches) || `suspended` in t) throw Error(`Session state "${TURN_STATE.key}" holds a pre-v20 turn shape without batches; migrate the checkpoint before reading it.`);
	return t;
}
function writeTurnState(e, t) {
	let n = {
		batches: t.batches,
		remembered: t.remembered,
		...t.detached?.length && { detached: t.detached },
		...t.endingStepTurnId !== void 0 && { endingStepTurnId: t.endingStepTurnId },
		...t.queued !== void 0 && { queued: t.queued },
		...t.next !== void 0 && { next: t.next }
	};
	let r = n.batches.length === 0 && !n.detached?.length && n.endingStepTurnId === void 0 && n.queued === void 0 && n.next === void 0 && Object.keys(n.remembered).length === 0;
	return {
		...e,
		state: TURN_STATE.write(e.state, r ? void 0 : n)
	};
}
function inWorkPhase(e, ...t) {
	return e !== void 0 && t.some((t) => t === e.phase.kind);
}
function isWorkApproved(e) {
	return inWorkPhase(e, `ready`, `awaiting_sign_in`);
}
function isWorkSettled(e) {
	return inWorkPhase(e, `settled`);
}
function isLiveWorkPhaseKind(e) {
	return e === `awaiting_approval` || e === `awaiting_sign_in` || e === `ready` || e === `running_driver` || e === `running_task`;
}
function isWorkBatchComplete(e) {
	return Object.values(e).every(isWorkSettled);
}
function shouldStopBatchOnFailure(e) {
	return e.owner !== void 0 || Object.values(e.work).some((e) => inWorkPhase(e, `ready`, `awaiting_sign_in`, `running_driver`));
}
function shouldStopBatchOnCancel(e, t) {
	return t !== void 0 && e.turnId === t || Object.values(e.work).some((e) => inWorkPhase(e, `running_task`, `running_driver`, `ready`, `awaiting_sign_in`));
}
function readyPhaseOf(e) {
	return {
		kind: `ready`,
		...e.interactionId !== void 0 && { interactionId: e.interactionId },
		...e.responder !== void 0 && { responder: e.responder }
	};
}
function settledPhaseOf(e, t) {
	return {
		kind: `settled`,
		result: e,
		...t !== void 0 && { skillLoad: t }
	};
}
function reduceWorkPhase(e, t) {
	if (e.kind === `settled`) return e;
	switch (t.type) {
		case `request_approval`: return {
			approval: t.approval,
			kind: `awaiting_approval`
		};
		case `approve`: return readyPhaseOf(t.clearing);
		case `require_sign_in`: {
			let n = e.kind === `ready` || e.kind === `awaiting_sign_in` ? e : void 0;
			let r = readyPhaseOf({
				interactionId: t.clearing?.interactionId ?? n?.interactionId,
				responder: t.clearing?.responder ?? n?.responder
			});
			let i = [...e.kind === `awaiting_sign_in` ? e.signIns : [], ...t.signIns];
			return i.length > 0 ? {
				...r,
				kind: `awaiting_sign_in`,
				signIns: i
			} : r;
		}
		case `start_driver`: return {
			driver: t.driver,
			kind: `running_driver`
		};
		case `end_driver`: return e.kind === `running_driver` ? { kind: `pending` } : e;
		case `start_task`: return {
			kind: `running_task`,
			task: t.task
		};
		case `settle`: return settledPhaseOf(t.result, t.skillLoad);
	}
}
function definedFields(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r !== void 0 && (t[n] = r);
	return t;
}
function mergeObjects(e, t) {
	let n = {
		...e,
		...t
	};
	for (let [r, i] of Object.entries(t ?? {})) {
		let t = e[r];
		isPlainRecord(t) && isPlainRecord(i) && (n[r] = mergeObjects(t, i));
	}
	return n;
}
function addBatch(e, t) {
	return {
		...e,
		batches: [...e.batches, t]
	};
}
function workSignIns(e) {
	return inWorkPhase(e, `awaiting_sign_in`) ? e.phase.signIns : [];
}
function withPhase(e, t) {
	return {
		...e,
		phase: t
	};
}
function isBatchComplete(e) {
	return isWorkBatchComplete(e.work);
}
function batchRunningTasks(e) {
	return Object.values(e.work).flatMap((e) => inWorkPhase(e, `running_task`) ? [e.phase.task] : []);
}
function batchPendingTaskToolCalls(e) {
	return Object.entries(e.work).flatMap(([e, t]) => {
		if (isWorkSettled(t) || inWorkPhase(t, `running_driver`)) return [];
		let { input: n, toolName: r } = t.call;
		return r === "eve__task_cancel" ? [{
			callId: e,
			kind: "eve__task_cancel",
			taskId: String(n.taskId)
		}] : r === "eve__task_wait" ? [{
			callId: e,
			kind: "eve__task_wait",
			timeoutMs: typeof n.timeoutSeconds == `number` ? n.timeoutSeconds * 1e3 : 18e5
		}] : [];
	});
}
function batchContinuations(e) {
	return e.flatMap((e) => Object.entries(e.work).flatMap(([e, t]) => inWorkPhase(t, `running_driver`) ? [{
		callId: e,
		...t.phase.driver
	}] : []));
}
function workApprovalAsk(e, t) {
	if (!inWorkPhase(t, `awaiting_approval`)) return;
	let { callerOnly: n, interactionId: r, remember: i, request: a } = t.phase.approval;
	return definedFields({
		call: definedFields({
			callId: e,
			input: t.call.input,
			toolName: t.call.toolName,
			version: t.call.version
		}),
		callerOnly: n === !0 || void 0,
		interactionId: r,
		remember: i,
		request: a
	});
}
function batchApprovalAsks(e) {
	return Object.entries(e.work).flatMap(([e, t]) => {
		let n = workApprovalAsk(e, t);
		return n === void 0 ? [] : [n];
	});
}
function approvalHold(e, t) {
	return {
		approval: definedFields({
			callerOnly: e.callerOnly === !0 || void 0,
			interactionId: e.interactionId,
			remember: e.remember,
			request: e.request,
			responseAuth: t ? !0 : void 0
		}),
		kind: `awaiting_approval`
	};
}
function updateBatchWork(e, t, n) {
	let r = e.work[t];
	if (r === void 0) return e;
	let i = n(r);
	return i === r ? e : {
		...e,
		work: {
			...e.work,
			[t]: i
		}
	};
}
function setWorkPhase(e, t, n) {
	return updateBatchWork(e, t, (e) => withPhase(e, n(e)));
}
function createBatch(e) {
	let { endsTurn: t, event: n, excludedTools: r, messages: i, owner: a, requester: o, requests: s, responseAuthRequiredRequestIds: c, tasks: l } = e;
	let u = {};
	for (let e of i) if (e.role === `assistant` && typeof e.content != `string`) for (let t of e.content) t.type === `tool-call` && t.providerExecuted !== !0 && (u[t.toolCallId] = {
		call: {
			input: isObject(t.input) ? t.input : {},
			toolName: t.toolName
		},
		phase: { kind: `pending` }
	});
	for (let e of i) if (!(e.role !== `tool` && e.role !== `assistant` || typeof e.content == `string`)) for (let t of e.content) {
		if (t.type !== `tool-result`) continue;
		let e = u[t.toolCallId];
		if (e === void 0) continue;
		let n = `skillLoad` in t ? t.skillLoad : void 0;
		u[t.toolCallId] = withPhase(e, settledPhaseOf(t.output, n));
	}
	let d = new Set(c);
	for (let e of s ?? []) {
		let { callId: t, ...n } = e.call;
		u[t] = {
			call: n,
			phase: reduceWorkPhase(u[t]?.phase ?? { kind: `pending` }, {
				approval: approvalHold(e, d.has(e.interactionId)).approval,
				type: `request_approval`
			})
		};
	}
	for (let e of l ?? []) {
		let t = u[e.callId];
		u[e.callId] = {
			call: t?.call ?? {
				input: e.input,
				toolName: e.toolName
			},
			phase: reduceWorkPhase(t?.phase ?? { kind: `pending` }, {
				task: e,
				type: `start_task`
			})
		};
	}
	return definedFields({
		assistant: i.flatMap((e) => {
			if (e.role !== `tool`) return [e];
			let t = e.content.filter((e) => e.type !== `tool-result` || !Object.hasOwn(u, e.toolCallId));
			return t.length === 0 ? [] : [{
				...e,
				content: t
			}];
		}),
		endsTurn: t === !0 || void 0,
		excludedTools: r,
		key: n,
		owner: a,
		requester: o,
		work: u
	});
}
function renderBatchTranscript(e, t) {
	let n = /* @__PURE__ */ new Set();
	let r = [];
	let i = [];
	let toPart = (e, r, i) => {
		let a = isWorkSettled(i) ? i.phase : void 0;
		if (a !== void 0 || t !== void 0) return n.add(e), {
			output: a?.result ?? {
				type: `text`,
				value: t(e)
			},
			...a?.skillLoad !== void 0 && { skillLoad: a.skillLoad },
			toolCallId: e,
			toolName: r,
			type: `tool-result`
		};
	};
	let flush = (t) => {
		let n = i.flatMap(({ callId: t, toolName: n }) => {
			let r = e.work[t];
			let i = r === void 0 ? void 0 : toPart(t, n, r);
			return i === void 0 ? [] : [i];
		});
		i = [], t === void 0 ? n.length > 0 && r.push({
			content: n,
			role: `tool`
		}) : r.push(n.length === 0 ? t : {
			...t,
			content: [...t.content, ...n]
		});
	};
	for (let t of e.assistant) if (t.role === `assistant`) {
		if (r.push(t), typeof t.content != `string`) for (let e of t.content) e.type === `tool-call` && e.providerExecuted !== !0 && i.push({
			callId: e.toolCallId,
			toolName: e.toolName
		});
	} else t.role === `tool` && i.length > 0 ? flush(t) : (i.length > 0 && flush(), r.push(t));
	i.length > 0 && flush();
	let a = Object.entries(e.work).flatMap(([e, t]) => {
		if (n.has(e)) return [];
		let r = toPart(e, t.call.toolName, t);
		return r === void 0 ? [] : [r];
	});
	return a.length > 0 && r.push({
		content: a,
		role: `tool`
	}), r;
}
function withResult(e, t) {
	let n = [...e];
	let r = function(e, t) {
		for (let [n, r] of e.entries()) {
			if (r.role !== `assistant` || typeof r.content == `string`) continue;
			let e = r.content.find((e) => e.type === `tool-call` && e.toolCallId === t);
			if (e !== void 0) return {
				call: e,
				index: n
			};
		}
	}(n, t.toolCallId);
	if (r === void 0) return n.push({
		content: [t],
		role: `tool`
	}), n;
	let i = {
		...t,
		toolName: r.call.toolName
	};
	let a = r.index + 1;
	for (; n[a]?.role === `assistant`;) a += 1;
	let o = n[a];
	return o?.role === `tool` ? n[a] = {
		...o,
		content: [...o.content, i]
	} : n.splice(a, 0, {
		content: [i],
		role: `tool`
	}), n;
}
const SESSION_PROJECTION_STATE_KEY = SESSION_STATE_KEYS.sessionProjection;
function advanceProjection(e, t, n, r) {
	if (n < e.view.position) return e;
	let i = `facts` in t ? (() => {
		let r = copyView(e.view);
		return foldLine(r, t, n, { retention: `operational` }), r;
	})() : {
		...e.view,
		position: Math.max(e.view.position, n + 1)
	};
	return foldSession({
		...e,
		view: i
	}, r);
}
function saveProjection(e, t) {
	return {
		...e,
		state: {
			...e.state,
			[SESSION_PROJECTION_STATE_KEY]: t
		}
	};
}
function storedProjection(e) {
	let t = e?.[SESSION_PROJECTION_STATE_KEY];
	if (t === void 0) return initialSessionProjection();
	let n = initialSessionProjection();
	let r = {
		counters: t.counters ?? n.counters,
		view: t.view === void 0 ? n.view : t.view.data === void 0 ? {
			...t.view,
			data: []
		} : t.view,
		usageWindow: t.usageWindow
	};
	return t.outputStarted === void 0 ? r : {
		...r,
		outputStarted: t.outputStarted
	};
}
function turnPosition(e) {
	let { sequence: t, stepIndex: n } = turnCoordinates(e);
	let r = activeTurnIdOf(e);
	let i = {
		sessionStarted: e.view.session.status !== `new`,
		sequence: t,
		stepIndex: n,
		turnId: r ?? ``
	};
	if (r === void 0) return i;
	let a = openRunOf(e, r);
	return a !== void 0 && (i.runId = a), i;
}
function activeTurnId(e) {
	return e.turnId === `` ? `turn_${e.sequence}` : e.turnId;
}
function isBetweenTurns(e) {
	return activeTurnIdOf(e) === void 0;
}
function detachedContinuations(e) {
	return readTurnState(e).detached ?? [];
}
function detachedOwnerOfCall(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.detached ?? []) n.task?.status !== `idle` && n.task?.status !== `cancelled` && t.set(n.callId, n);
	let n = /* @__PURE__ */ new Map();
	let r = t.size > 0;
	for (; r;) {
		r = !1;
		for (let i of e.batches) {
			if (i.owner === void 0) continue;
			let e = t.get(i.owner);
			if (e !== void 0) for (let a of Object.keys(i.work)) n.has(a) || (n.set(a, e), t.set(a, e), r = !0);
		}
	}
	return n;
}
function detachedOwnerOfBatch(e, t) {
	if (t.owner === void 0) return;
	let n = (e.detached ?? []).find((e) => e.callId === t.owner && e.task?.status !== `idle` && e.task?.status !== `cancelled`);
	return n === void 0 ? detachedOwnerOfCall(e).get(t.owner) : n;
}
function isDetachedOwnedBatch(e, t) {
	return detachedOwnerOfBatch(e, t) !== void 0;
}
function hasForegroundBatches(e) {
	return e.batches.some((t) => !isDetachedOwnedBatch(e, t));
}
function detachedTreeContinuations(e) {
	let t = e.batches.filter((t) => isDetachedOwnedBatch(e, t));
	return [...e.detached ?? [], ...batchContinuations(t)];
}
function foregroundContinuations(e) {
	return batchContinuations(readTurnState(e).batches);
}
function queuedInput(e) {
	return readTurnState(e).queued;
}
function runtimeWait(e) {
	let t = readTurnState(e).batches.flatMap((e) => {
		let t = batchRunningTasks(e);
		let n = batchPendingTaskToolCalls(e);
		return t.length === 0 && n.length === 0 ? [] : [{
			batch: e,
			tasks: t,
			taskToolCalls: n
		}];
	});
	let n = t[0];
	if (n === void 0) return;
	let r = t.flatMap((e) => e.tasks);
	let i = t.flatMap((e) => e.taskToolCalls);
	return {
		callIds: [...r.map((e) => e.callId), ...i.map((e) => e.callId)],
		event: n.batch.key,
		taskToolCalls: i,
		tasks: r
	};
}
function batchForRequest(e, t) {
	for (let n of e.turn.batches) for (let [e, r] of Object.entries(n.work)) if (r.phase.kind === `awaiting_approval` && r.phase.approval.interactionId === t) return {
		batch: n,
		callId: e,
		work: r
	};
}
function ownOpenRequestIds(e) {
	return new Set(openRequests(e.projection.view).filter((t) => (t.origin === void 0 || `callId` in t.subject && e.projection.view.children[t.origin.sessionId] === void 0) && interactionOwner(e.projection.view, t).taskId === void 0 && !e.relayedRequestIds.has(t.interactionId)).map((e) => e.interactionId));
}
function endingStepKeys(e) {
	return new Set(e.turn.batches.flatMap((e) => e.endsTurn === !0 ? [stepCoordinatesKey(e.key)] : []));
}
function committedEndingStep(e, t) {
	let n = activeTurnIdOf(e.projection);
	if (n !== void 0 && e.turn.endingStepTurnId === n) return !0;
	if (t.size === 0) return !1;
	let r = new Set(e.turn.batches.map((e) => stepCoordinatesKey(e.key)));
	return [...t].some((e) => !r.has(e));
}
function stepCoordinatesKey(e) {
	return `${e.turnId}:${e.sequence}:${e.stepIndex}`;
}
function eventsOf(e) {
	return Array.isArray(e) ? e : [e];
}
let registeredChecker;
function registerStreamLineChecker(e) {
	registeredChecker = e;
}
function checkStreamLineIfRegistered(e, t, n) {
	registeredChecker?.(e, t, n);
}
function interactionOpened(e) {
	let { audience: t, interactionId: n, origin: r, request: i, subject: a } = e;
	return fact(`interaction.opened`, {
		audience: t,
		interactionId: n,
		origin: r,
		request: i,
		subject: a
	});
}
function approvalOpened(e) {
	return interactionOpened({
		interactionId: e.interactionId,
		request: e.request,
		subject: { callId: e.call.callId }
	});
}
function signInInteractionId(e) {
	return e.attemptId ?? e.name;
}
function signInOpened(e, t) {
	return fact(`interaction.opened`, signInRequest(e, t));
}
function signInRequest(e, t) {
	let n = e.challenge;
	let r = defined({
		callbackUrl: e.hookUrl,
		displayName: n.displayName,
		expiresAt: n.expiresAt,
		grant: e.grant,
		instructions: n.instructions,
		name: e.name,
		principal: function(e) {
			if (e !== void 0) return e.type === `app` ? { type: `app` } : e.issuer === void 0 ? {
				id: e.id,
				type: `user`
			} : {
				id: e.id,
				issuer: e.issuer,
				type: `user`
			};
		}(e.principal),
		url: n.url,
		userCode: n.userCode
	});
	let i = defined({
		kind: `sign-in`,
		link: n.url === void 0 ? void 0 : { url: n.url },
		prompt: t.prompt ?? n.instructions ?? `Authorization required for ${e.name}`,
		signIn: r
	});
	return defined({
		audience: e.principalId === void 0 ? void 0 : { principalIds: [e.principalId] },
		interactionId: signInInteractionId(e),
		origin: t.origin,
		request: i,
		subject: t.subject
	});
}
function interactionSettled(e, t, n = {}) {
	let r = n.response === void 0 ? void 0 : defined({
		optionId: n.response.optionId,
		text: n.response.text
	});
	return fact(`interaction.settled`, {
		cause: n.cause,
		interactionId: e,
		outcome: t,
		reason: n.reason,
		response: r !== void 0 && Object.keys(r).length > 0 ? r : void 0
	});
}
function responseSubmitted(e) {
	let { deliveryId: t, interactionId: n, responseId: r, value: i } = e;
	return fact(`response.submitted`, {
		deliveryId: t,
		interactionId: n,
		responseId: r,
		value: i !== void 0 && Object.keys(i).length > 0 ? i : void 0
	});
}
function responseAdmitted(e) {
	return {
		type: `response.admitted`,
		data: { responseId: e }
	};
}
function responseSettled(e, t, n) {
	return fact(`response.settled`, {
		outcome: t,
		reason: n,
		responseId: e
	});
}
function announcementDigest(e, t) {
	return sha256Base64Url(JSON.stringify([e, t])).slice(0, 22);
}
function keptAnnouncements(e, t) {
	let n = new Set(t.flatMap((e) => e.role === `user` ? [announcementDigest(e.kind, e.content)] : []));
	let r = Object.entries(e.messages ?? {}).filter(([, e]) => n.has(e));
	return r.length === 0 ? {} : {
		announcements: Object.fromEntries(r.flatMap(([t]) => {
			let n = e.announcements?.[t];
			return n === void 0 ? [] : [[t, n]];
		})),
		messages: Object.fromEntries(r)
	};
}
function checksSessionEvents() {
	let e = readEnv(`EVE_CHECK_SESSION_EVENTS`);
	return e === `1` || e !== `0` && readEnv(`EVE_DEV`) === `1`;
}
function withoutPromptMeasurement(e) {
	let { lastKnownInputTokens: t, lastKnownPromptMessageCount: n, measurementsByModel: r, ...i } = e;
	return i;
}
function changeHistory(e, t) {
	let n = function(e, t) {
		if (`append` in t) return t.append.length === 0 ? e : {
			...e,
			history: validateHarnessModelMessages([...e.history, ...t.append])
		};
		if (`extend` in t) {
			let n = validateHarnessModelMessages(t.extend);
			return function(e, t) {
				if (!checksSessionEvents()) return;
				let n = 0;
				for (let [r, i] of e.entries()) {
					for (; n < t.length && !sameMessage(i, t[n]);) n += 1;
					if (n === t.length) throw Error(`History was extended from ${e.length} to ${t.length} messages without message ${r} (${i.role}). A change to earlier messages is a rewrite: use changeHistory(session, { rewrite }).`);
					n += 1;
				}
			}(e.history, n), {
				...e,
				history: n
			};
		}
		if (`repaired` in t) return {
			...e,
			history: validateHarnessModelMessages(t.repaired)
		};
		let n = validateHarnessModelMessages(t.rewrite);
		let r = contextStorage.getStore();
		let i = r?.get(HistoryStateKey);
		return r !== void 0 && i !== void 0 && r.set(HistoryStateKey, keptAnnouncements(i, n)), {
			...e,
			compaction: withoutPromptMeasurement(e.compaction),
			history: n
		};
	}(e, t);
	return n !== e && checksSessionEvents() && function(e) {
		let t = answersFollowCalls(e);
		if (t !== void 0) throw Error(t);
	}(n.history), n;
}
function answersFollowCalls(e) {
	let t = /* @__PURE__ */ new Set();
	let n = /* @__PURE__ */ new Set();
	for (let [r, i] of e.entries()) if (typeof i.content != `string`) {
		for (let e of i.content) if (e.type === `tool-call` && t.add(e.toolCallId), e.type === `tool-result`) {
			if (!t.has(e.toolCallId)) return `History message ${r} answers tool call ${e.toolCallId}, which no earlier message made.`;
			if (n.has(e.toolCallId)) return `History message ${r} answers tool call ${e.toolCallId} a second time.`;
			n.add(e.toolCallId);
		}
	}
}
function sameMessage(e, t) {
	return e === t || JSON.stringify(e) === JSON.stringify(t);
}
function parseRelay(e) {
	if (!isObject(e) || typeof e.childContinuationToken != `string`) return;
	let { childContinuationToken: t, inputSource: n, childSessionInbox: r, remote: i, workflowAsk: a, runId: o, receipts: s } = e;
	if (n !== void 0 && !isNonEmptyString(n) || r !== void 0 && !isSessionInboxAddress(r) || o !== void 0 && !isNonEmptyString(o)) return;
	let c = i === void 0 ? void 0 : function(e) {
		if (!isObject(e)) return;
		let { name: t, url: n, resolverId: r, forwardPrincipal: i, sessionId: a, dynamicBinding: o, earlierProtocol: s } = e;
		if (isNonEmptyString(t) && isNonEmptyString(n) && isNonEmptyString(a) && (r === void 0 || isNonEmptyString(r)) && (i === void 0 || typeof i == `boolean`) && (s === void 0 || typeof s == `number` && Number.isInteger(s))) return definedFields({
			dynamicBinding: o,
			earlierProtocol: s,
			forwardPrincipal: i,
			name: t,
			resolverId: r,
			sessionId: a,
			url: n
		});
	}(i);
	if (i !== void 0 && c === void 0) return;
	let l = isObject(a) && isNonEmptyString(a.control) ? a.control : void 0;
	if (a !== void 0 && l === void 0) return;
	return definedFields({
		childContinuationToken: t,
		childSessionInbox: r,
		inputSource: n,
		receipts: isObject(s) && Object.values(s).every((e) => typeof e == `string`) ? s : void 0,
		remote: c,
		runId: o,
		workflowAsk: l === void 0 ? void 0 : { control: l }
	});
}
const REQUESTS_KEY = SESSION_STATE_KEYS.hitlRequests;
function readRequests(e) {
	let t = e?.[REQUESTS_KEY];
	return isObject(t) ? t : {};
}
function record(e) {
	return isObject(e) && !Array.isArray(e) ? e : {};
}
function readHitlState(e) {
	let t = readRequests(e);
	let n;
	return {
		signIns: Array.isArray(t.signIns) ? t.signIns : [],
		responders: record(t.responders),
		responderContext: record(t.responderContext),
		get relays() {
			return n ??= new Map(Object.entries(record(t.relays)).flatMap(([e, t]) => {
				let n = parseRelay(t);
				return n === void 0 ? [] : [[e, n]];
			}));
		}
	};
}
function holdsHitlRequests(e) {
	let t = e?.[REQUESTS_KEY];
	if (t === void 0) return !1;
	if (!isObject(t) || Array.isArray(t)) return !0;
	let { signIns: n, relays: r } = t;
	return n !== void 0 || r !== void 0 && (!isObject(r) || Object.keys(r).length > 0);
}
function writeHitlState(e, t, n) {
	let r = e.state?.[REQUESTS_KEY];
	if (t.signIns === void 0 && t.relays === void 0 && t.responders === void 0 && t.responderContext === void 0 && r !== void 0 && (!isObject(r) || Array.isArray(r))) return e;
	let i = readRequests(e.state);
	let a = readHitlState(e.state);
	let o = { ...i };
	let put = (e, t) => {
		Object.keys(t).length > 0 ? o[e] = t : delete o[e];
	};
	(t.signIns !== void 0 || n !== void 0 && a.signIns.length > 0) && put(`signIns`, resolveActiveAuthorizationChallenges(t.signIns ?? a.signIns).filter((e) => n?.interactions[signInInteractionId(e)]?.status !== `settled`));
	let kept = (e, t) => Object.fromEntries(Object.entries(e).filter(([e]) => t(e)));
	if (t.relays !== void 0 || n !== void 0 && a.relays.size > 0) {
		let e = {
			...record(i.relays),
			...t.relays
		};
		put(`relays`, kept(e, (t) => n === void 0 || parseRelay(e[t]) === void 0 || n.interactions[t]?.status === `open`));
	}
	let s = a.responders;
	if ((t.responders !== void 0 || n !== void 0) && (s = kept({
		...a.responders,
		...t.responders
	}, (e) => n === void 0 || (n.responses[e]?.status ?? `settled`) !== `settled`), put(`responders`, s)), t.responderContext !== void 0 || n !== void 0) {
		let e = n === void 0 ? void 0 : new Set(Object.values(s).flatMap(({ contextId: e }) => e === void 0 ? [] : [e]));
		let r = { ...a.responderContext };
		for (let [e, n] of Object.entries(t.responderContext ?? {})) n === void 0 ? delete r[e] : r[e] = n;
		put(`responderContext`, kept(r, (t) => e === void 0 || e.has(t)));
	}
	let c = { ...e.state };
	return delete c[REQUESTS_KEY], Object.keys(o).length > 0 && (c[REQUESTS_KEY] = o), {
		...e,
		state: Object.keys(c).length > 0 ? c : void 0
	};
}
function transition(e) {
	return e;
}
function unchangedBy(e, t) {
	return transition({
		events: e,
		turn: t
	});
}
function commitOf(e) {
	return e;
}
function commitTransitions(e) {
	return commitOf(e.flatMap((e) => e.events));
}
function joinCommits(e) {
	let t = [];
	for (let n of e) {
		let e = t.at(-1);
		Array.isArray(n) && Array.isArray(e) ? t[t.length - 1] = commitOf([...e, ...n]) : (!Array.isArray(n) || n.length > 0) && t.push(n);
	}
	return t;
}
function sessionView(e, t) {
	let n = readHitlState(t);
	let r = readTurnState(t);
	let i = [...r.detached ?? [], ...batchContinuations(r.batches)];
	return {
		projection: e,
		relayedRequestIds: new Set(n.relays.keys()),
		responders: n.responders,
		responderContext: n.responderContext,
		signIns: n.signIns.filter((t) => e.view.interactions[signInInteractionId(t)]?.status !== `settled`),
		turn: i.length > 0 ? {
			...r,
			continuations: i
		} : r
	};
}
async function applyTransition(e, t, n, r) {
	return t.events.length > 0 && await n(commitOf(t.events), r), saveTransition(e, t);
}
function saveTransition(e, t) {
	let n = writeTurnState(writeHitlState(e, t), t.turn);
	if (t.history === void 0) return n;
	if (!(`history` in n)) throw Error(`A transition that changes history needs the session's history.`);
	return changeHistory(n, t.history);
}
function committedMessages(e) {
	return e.history !== void 0 && `append` in e.history ? e.history.append : [];
}
function dropClosedRecords(e, t) {
	return writeHitlState(e, {}, t.view);
}
function checkFoldedLine(e, t, n) {
	checksSessionEvents() && `facts` in t && checkStreamLineIfRegistered(e, t, n);
}
const liveProjections = eveGlobal(`eve.session-machine.live-projections`, () => /* @__PURE__ */ new WeakMap());
const appliedSessions = eveGlobal(`eve.session-machine.applied-sessions`, () => /* @__PURE__ */ new WeakMap());
function enterSessionProjection(e, t) {
	liveProjections.set(rootContextOf(e), { projection: storedProjection(t) });
}
function enterSessionProjectionAt(e, t) {
	liveProjections.set(rootContextOf(e), { projection: t ?? storedProjection(void 0) });
}
function ensureSessionProjection(e, t) {
	let n = rootContextOf(e);
	liveProjections.has(n) || enterSessionProjection(n, t);
}
function liveProjection(e) {
	return e === void 0 ? void 0 : liveProjections.get(rootContextOf(e))?.projection;
}
function currentProjection(e) {
	let t = e === void 0 ? void 0 : liveProjections.get(rootContextOf(e));
	if (t === void 0) throw Error(`Session lifecycle requires an initialized projection.`);
	return t.projection;
}
function projectionFor(e, t) {
	return liveProjections.get(rootContextOf(e))?.projection ?? storedProjection(t);
}
function nextLinePosition(e) {
	return currentProjection(e).view.position;
}
function recordPublishedLine(e, t, n, r) {
	let i = liveProjections.get(rootContextOf(e));
	if (i === void 0) throw Error(`Session publication requires an initialized projection.`);
	i.projection = advanceProjection(i.projection, t, n, r);
}
function enteredView(e) {
	return liveProjections.get(rootContextOf(e))?.projection.view;
}
function currentView(e = contextStorage.getStore()) {
	return currentProjection(e).view;
}
function recordAppliedSession(e, t) {
	appliedSessions.set(rootContextOf(e), t);
}
function appliedSession(e) {
	return appliedSessions.get(rootContextOf(e));
}
function saveSessionProjection(e, t) {
	return saveProjection(e, currentProjection(t));
}
function stepProjection(e, t) {
	return ensureSessionProjection(e, t), {
		read: () => currentProjection(e),
		record: (t) => foldPublication(e, t)
	};
}
function foldPublication(e, t) {
	let n = liveProjections.get(rootContextOf(e));
	if (n === void 0) throw Error(`Session lifecycle requires an initialized projection.`);
	let r = cascade(n.projection.view, eventsOf(t));
	return n.projection = foldCascadedEvents(n.projection, r, (/* @__PURE__ */ new Date()).toISOString()), Array.isArray(t) ? commitOf(r) : t;
}
function foldPublishedEvents(e, t, n) {
	return foldCascadedEvents(e, cascade(e.view, t), n);
}
function foldCascadedEvents(e, t, n) {
	let r = e;
	for (let e of linesOf(t, n)) {
		let t = r.view.position;
		checkFoldedLine(r.view, e, t);
		let n = `facts` in e ? e.facts : [e.progress];
		r = advanceProjection(r, e, t, n);
	}
	return r;
}
export { SESSION_PROJECTION_STATE_KEY, SESSION_STATE_KEYS, activeTurnId, addBatch, advanceProjection, announcementDigest, appliedSession, applyTransition, approvalHold, approvalOpened, batchApprovalAsks, batchContinuations, batchForRequest, batchRunningTasks, changeHistory, checkFoldedLine, checksSessionEvents, commitOf, commitTransitions, committedEndingStep, committedMessages, createBatch, currentProjection, currentView, definedFields, detachedContinuations, detachedOwnerOfBatch, detachedOwnerOfCall, detachedTreeContinuations, dropClosedRecords, endingStepKeys, ensureSessionProjection, enterSessionProjection, enterSessionProjectionAt, enteredView, eventsOf, foldPublication, foldPublishedEvents, foregroundContinuations, hasForegroundBatches, holdsHitlRequests, inWorkPhase, interactionOpened, interactionSettled, isBatchComplete, isBetweenTurns, isDetachedOwnedBatch, isLiveWorkPhaseKind, isWorkApproved, joinCommits, liveProjection, mergeObjects, nextLinePosition, nextTaskHold, ownOpenRequestIds, projectionFor, queuedInput, readHitlState, readTurnState, readyPhaseOf, recordAppliedSession, recordPublishedLine, reduceWorkPhase, registerStreamLineChecker, renderBatchTranscript, responseAdmitted, responseSettled, responseSubmitted, runtimeWait, saveProjection, saveSessionProjection, saveTransition, sessionView, setWorkPhase, settledPhaseOf, shouldStopBatchOnCancel, shouldStopBatchOnFailure, signInInteractionId, signInOpened, stepProjection, storedProjection, transition, turnInterruptions, turnPosition, unchangedBy, updateBatchWork, withResult, withTurnInterruptions, withoutPromptMeasurement, workApprovalAsk, workSignIns };
