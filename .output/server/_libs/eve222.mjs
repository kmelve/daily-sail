import { normalizeAgentMessage, normalizeDynamicRemoteAgent } from "./eve159.mjs";
import { isObject } from "./eve19.mjs";
import { NonRetryableError } from "./eve139.mjs";
import { discriminatedUnion, literal, number, object, strictObject, string, union, unknown } from "./zod4.mjs";
import { callbackUrlForProtocol, formatRemoteAgentProtocolMismatch, readRemoteAgentProtocolVersion, servesRemoteAgentCaller } from "./eve187.mjs";
import { createEveCallbackRoutePath, createEveSessionCancelRoutePath, createEveSessionResetRoutePath, createEveSessionRoutePath } from "./eve74.mjs";
import { createWorkflowCallbackUrl } from "./eve75.mjs";
import { createRemoteAgentRouteUrl } from "./eve180.mjs";
import { formatTraceparent, writeAgentDispatchTracestate } from "./eve142.mjs";
import { streamSessionLines } from "./eve208.mjs";
import { emptySessionView, foldLine } from "./eve16.mjs";
import { latestTurn, snapshotOf } from "./eve63.mjs";
import { openMemos } from "./eve135.mjs";
import { writeConversationBaggage, writeForwardedAudienceBaggage, writeForwardedParentSessionBaggage } from "./eve141.mjs";
import { decisionToTraceContentCeiling } from "./eve28.mjs";
import { agentDelegation } from "./eve181.mjs";
const CancelTurnResponseSchema = discriminatedUnion(`status`, [strictObject({
	ok: literal(!0),
	sessionId: string().min(1),
	status: literal(`accepted`)
}), strictObject({
	ok: literal(!0),
	status: literal(`no_active_turn`)
})]);
const ResetResponseSchema = discriminatedUnion(`status`, [object({
	ok: literal(!0),
	previousSessionId: string().min(1),
	status: literal(`reset`)
}), object({
	ok: literal(!0),
	status: literal(`no_active_session`)
})]);
const formatSubagentInputByType = {
	runtime(e) {
		return formatSubagentPrompt({
			descriptionLines: [],
			message: e.message,
			name: e.name
		});
	},
	local(e) {
		return formatSubagentPrompt({
			descriptionLines: formatDescriptionLines(e.description),
			message: e.message,
			name: e.name
		});
	},
	remote(e) {
		return formatSubagentPrompt({
			descriptionLines: formatDescriptionLines(e.description),
			message: e.message,
			name: e.name
		});
	}
};
function formatSubagentInput(e) {
	switch (e.type) {
		case `runtime`: return formatSubagentInputByType.runtime(e);
		case `local`: return formatSubagentInputByType.local(e);
		case `remote`: return formatSubagentInputByType.remote(e);
		default: return e;
	}
}
function formatSubagentPrompt(e) {
	let t = [
		`You are the subagent "${e.name}".`,
		...e.descriptionLines,
		``,
		`The caller delegated the following task to you. Complete it and return the result directly. The caller may send follow-up messages after you answer.`,
		``,
		`Caller message:`,
		...typeof e.message == `string` ? [e.message] : []
	].join(`
`);
	return { message: typeof e.message == `string` ? t : [{
		type: `text`,
		text: t
	}, ...e.message] };
}
function formatDescriptionLines(e) {
	return e.trim().length > 0 ? [`Description: ${e}`] : [];
}
async function remoteAgentCredentials(e) {
	let t = e.resolvers.find(({ nodeId: t }) => t === e.nodeId);
	let { binding: n } = e;
	if (t === void 0 || n === void 0) throw Error(`Remote agent "${e.destination.name}" carries credentials, but this deployment can't build them from what the session kept for its child.`);
	let r = t.logicalPath;
	let i = await foldSessionViewTo(n.session.id, n.position, e.abortSignal);
	let a = openMemos({
		abortSignal: e.abortSignal ?? new AbortController().signal,
		kept: n.memos,
		label: r,
		restoring: `a remote agent's credentials are built from the memos its child was opened with, and this memo isn't one of them. Key the memo on what the child was opened with`,
		scope: `subagent:${e.nodeId}`,
		sessionId: n.session.id
	});
	let o = n.session.id.lastIndexOf(`::sub::`);
	let s = n.session.parent?.sessionId ?? (o > 0 ? n.session.id.slice(0, o) : void 0);
	let c = {
		channel: n.channel,
		...n.conversation !== void 0 && { conversation: n.conversation },
		now: new Date(n.at),
		...s !== void 0 && { parentSessionId: s },
		session: n.session,
		turn: latestTurn(i, n.outputSchema),
		view: snapshotOf(i),
		memo: a.memo,
		messages: async () => {
			throw Error(`"${r}" read ctx.messages() while eve rebuilt a remote agent's credentials for its child, where the conversation as it was isn't available. Decide from the conversation inside a memo, so the child keeps the decision.`);
		},
		getSandbox: () => {
			throw Error(`"${r}" called ctx.getSandbox() while eve rebuilt a remote agent's credentials for its child, where the parent's sandbox isn't available. Read the sandbox inside a memo, so the child keeps what it read.`);
		},
		model: { id: n.model ?? `` }
	};
	let l;
	try {
		l = await t.evaluate(c);
	} finally {
		a.close();
	}
	if (l == null || l.kind !== `remote`) throw destinationChanged(e.destination.name);
	let u = await normalizeDynamicRemoteAgent({
		name: t.name,
		value: l
	});
	if (t.name !== e.destination.name || u.config.url !== e.destination.url) throw destinationChanged(e.destination.name);
	return u.credentials ?? {};
}
function destinationChanged(e) {
	return Error(`Remote agent "${e}" now resolves to another destination than the one its child was opened at, so eve doesn't send its credentials. Open a new child.`);
}
async function foldSessionViewTo(e, t, n) {
	let r = emptySessionView();
	for await (let { line: i, position: a } of streamSessionLines(e, {
		follow: !1,
		signal: n
	})) {
		if (a > t) break;
		i !== void 0 && foldLine(r, i, a);
	}
	return r;
}
const DeliveryReceiptResponseSchema = object({
	ok: literal(!0),
	sessionId: string().min(1),
	deliveryId: string().min(1)
});
const AnswerReceiptResponseSchema = DeliveryReceiptResponseSchema.extend({ deliveryId: string().min(1).max(256) });
const ProtocolRejectionSchema = object({
	code: literal("REMOTE_AGENT_PROTOCOL_MISMATCH"),
	ok: unknown().optional(),
	protocolVersion: unknown().optional(),
	sessionId: unknown().optional()
});
const RemoteCancelResponseSchema = union([DeliveryReceiptResponseSchema.transform(({ sessionId: e }) => ({
	sessionId: e,
	status: `accepted`
})), CancelTurnResponseSchema]);
const RemoteResetResponseSchema = union([DeliveryReceiptResponseSchema.transform(({ sessionId: e }) => ({
	ok: !0,
	previousSessionId: e,
	status: `reset`
})), ResetResponseSchema]);
const CreateSessionResponseSchema = object({
	ok: literal(!0),
	protocolVersion: number().optional(),
	sessionId: string().min(1)
}).and(union([object({ deliveryId: string().min(1) }), object({ status: literal(`accepted`) })]));
const UNKNOWN_REMOTE_OUTCOME = `The request may have completed on the remote agent. Do not retry automatically; check the remote outcome before sending the request again.`;
async function startRemoteAgentSession(e) {
	let t = e.parent?.continuationToken ?? e.session.continuationToken;
	if (!t) throw Error(`Cannot dispatch remote agent without a parent continuation token.`);
	if (!e.callbackBaseUrl) throw Error(`Cannot dispatch remote agent without a callback base URL.`);
	let n = buildForwardedPrincipalField(e);
	let r = {
		capabilities: e.capabilities ?? {},
		callback: {
			callId: e.action.callId,
			subagentName: e.action.remoteAgentName,
			token: t,
			url: callbackUrlForProtocol(createWorkflowCallbackUrl(e.callbackBaseUrl, createEveCallbackRoutePath(t)), 3)
		},
		message: function(e) {
			let t = normalizeAgentMessage(e.action.input.message);
			return formatSubagentInput({
				description: e.remote.description,
				message: t,
				name: e.action.remoteAgentName,
				type: `remote`
			}).message;
		}({
			action: e.action,
			remote: e.remote
		}),
		outputSchema: e.action.input.outputSchema,
		protocolVersion: 3
	};
	n !== void 0 && (r.forwardedPrincipal = n), e.operationId !== void 0 && (r.operationId = e.operationId);
	let post = async () => {
		let t = await resolveRemoteAgentRequestHeaders(e.remote);
		let i = formatTraceparent(e.parent?.traceContext);
		i !== void 0 && setHeader(t, `traceparent`, i), setHeader(t, `tracestate`, writeAgentDispatchTracestate(readHeader(t, `tracestate`), e.parent?.traceContext));
		let a = writeForwardedAudienceBaggage(readHeader(t, `baggage`), function(e) {
			let t = decisionToTraceContentCeiling(e.parentTraceContext?.decision);
			if (e.forwardedPrincipal !== void 0 && e.parentTraceContext !== void 0 && (e.parentTraceContext.traceFlags & 1) == 1 && e.traceparent !== void 0 && t !== void 0) return {
				ceiling: t,
				originAudience: e.originAudience ?? `unknown`
			};
		}({
			forwardedPrincipal: n,
			originAudience: e.originAudience,
			parentTraceContext: e.parent?.traceContext,
			traceparent: i
		}));
		let o = writeConversationBaggage(a, e.parent?.conversationId);
		return setHeader(t, `baggage`, writeForwardedParentSessionBaggage(o, e.parent?.lineage)), agentDelegation.fetch(await createRemoteAgentSessionUrl(e.remote), {
			body: JSON.stringify(r),
			headers: {
				"content-type": `application/json`,
				...t
			},
			method: `POST`
		});
	};
	let i = await post();
	let a = i.ok ? void 0 : await readProtocolRejection(i);
	if (i.status === 409 && a?.refusedBeforeAdmission && servesRemoteAgentCaller(a.version) && a.version < 3 && (r.protocolVersion = a.version, r.callback.url = callbackUrlForProtocol(r.callback.url, a.version), i = await post(), a = i.ok ? void 0 : await readProtocolRejection(i)), !i.ok) throw a ? new NonRetryableError(formatRemoteAgentProtocolMismatch({
		name: e.action.remoteAgentName,
		receiverVersion: a.version
	})) : Error(`Remote agent "${e.action.remoteAgentName}" create-session request failed with HTTP ${i.status}.`);
	let o;
	try {
		o = await i.json();
	} catch {
		throw new NonRetryableError(`Remote agent "${e.action.remoteAgentName}" create-session response was not valid JSON. ${UNKNOWN_REMOTE_OUTCOME}`);
	}
	let s = CreateSessionResponseSchema.safeParse(o);
	if (!s.success) throw new NonRetryableError(`Remote agent "${e.action.remoteAgentName}" create-session response was invalid. ${UNKNOWN_REMOTE_OUTCOME}`);
	let c = readRemoteAgentProtocolVersion(s.data.protocolVersion);
	if (!servesRemoteAgentCaller(c)) throw new NonRetryableError(`${formatRemoteAgentProtocolMismatch({
		name: e.action.remoteAgentName,
		receiverVersion: c
	})} ${UNKNOWN_REMOTE_OUTCOME} Remote session: ${s.data.sessionId}.`);
	return c === 3 ? `deliveryId` in s.data ? {
		deliveryId: s.data.deliveryId,
		sessionId: s.data.sessionId
	} : { sessionId: s.data.sessionId } : {
		earlierProtocol: c,
		sessionId: s.data.sessionId
	};
}
async function readProtocolRejection(e) {
	let t = ProtocolRejectionSchema.safeParse(await e.json().catch(() => void 0));
	if (t.success) return {
		version: readRemoteAgentProtocolVersion(t.data.protocolVersion),
		refusedBeforeAdmission: t.data.ok === !1 && t.data.sessionId === void 0 && typeof t.data.protocolVersion == `number`
	};
}
var RemoteAgentSessionGoneError = class extends Error {
	name = `RemoteAgentSessionGoneError`;
};
async function isRemoteSessionGoneResponse(e) {
	if (e.status === 404 || e.status === 410) return !0;
	if (e.status !== 409) return !1;
	let t = await e.json().catch(() => void 0);
	return isObject(t) && (t.code === `session_not_active` || t.code === `session_stranded`);
}
async function respondToRemoteAgentSession(e) {
	let t = e.remote.earlierProtocol === 2 ? { inputResponses: e.responses.map(({ interactionId: e, optionId: t, text: n }) => ({
		requestId: e,
		...t !== void 0 && { optionId: t },
		...n !== void 0 && { text: n }
	})) } : { answers: e.responses };
	e.remote.earlierProtocol === void 0 && e.idempotencyKey !== void 0 && (t.idempotencyKey = e.idempotencyKey), e.remote.forwardPrincipal === !0 && e.auth != null && (t.forwardedPrincipal = { current: e.auth });
	let n = await fetch(createRemoteAgentRouteUrl(e.remote.url, createEveSessionRoutePath(e.remote.sessionId)), {
		body: JSON.stringify(t),
		headers: {
			"content-type": `application/json`,
			...e.headers
		},
		method: `POST`,
		redirect: `error`
	});
	if (!n.ok) {
		let t = `Remote agent "${e.remote.name}" input answer failed with HTTP ${n.status}.`;
		throw await isRemoteSessionGoneResponse(n) ? new RemoteAgentSessionGoneError(t) : Error(t);
	}
	if (e.remote.earlierProtocol !== void 0) return;
	let r = AnswerReceiptResponseSchema.safeParse(await n.json().catch(() => null));
	return r.success && r.data.sessionId === e.remote.sessionId ? r.data.deliveryId : void 0;
}
async function continueRemoteAgentSession(e) {
	let t = buildForwardedPrincipalField(e);
	let n = {
		callback: {
			...e.callback,
			url: callbackUrlForProtocol(e.callback.url, e.earlierProtocol ?? 3)
		},
		message: e.message,
		outputSchema: e.outputSchema
	};
	e.earlierProtocol === void 0 && e.idempotencyKey !== void 0 && (n.idempotencyKey = e.idempotencyKey), t !== void 0 && (n.forwardedPrincipal = t);
	let r = await fetch(await createRemoteAgentContinueUrl(e.remote, e.sessionId), {
		body: JSON.stringify(n),
		headers: {
			"content-type": `application/json`,
			...await resolveRemoteAgentRequestHeaders(e.remote)
		},
		method: `POST`
	});
	if (!r.ok) {
		let n = r.status === 400 && t !== void 0 ? ` The receiver may support forwarded principals only on session creation; upgrade it before retrying.` : ``;
		throw Error(`Remote agent "${e.remote.name}" continue-session request failed with HTTP ${r.status}.${n}`);
	}
	if (e.earlierProtocol !== void 0) return { sessionId: e.sessionId };
	let i = DeliveryReceiptResponseSchema.safeParse(await r.json().catch(() => null));
	if (!i.success) throw Error(`Remote agent "${e.remote.name}" continue-session response was not a delivery receipt. The message may have been accepted.`);
	return {
		deliveryId: i.data.deliveryId,
		sessionId: i.data.sessionId
	};
}
function buildForwardedPrincipalField(e) {
	if (e.remote.forwardPrincipal !== !0 || e.auth === null || e.auth === void 0) return;
	let t = { current: e.auth };
	return e.initiatorAuth !== null && e.initiatorAuth !== void 0 && (t.initiator = e.initiatorAuth), t;
}
async function cancelRemoteAgentTurn(e) {
	let t = await fetch(await createRemoteAgentCancelTurnUrl(e.remote, e.sessionId), {
		headers: await resolveRemoteAgentRequestHeaders(e.remote),
		method: `POST`
	});
	if (!t.ok) throw Error(`Remote agent "${e.remote.name}" cancel-turn request failed with HTTP ${t.status}.`);
	let n;
	try {
		n = await t.json();
	} catch {
		throw Error(`Remote agent "${e.remote.name}" cancel-turn response was not valid JSON.`);
	}
	let r = RemoteCancelResponseSchema.safeParse(n);
	if (!r.success || r.data.status === `accepted` && r.data.sessionId !== e.sessionId) throw Error(`Remote agent "${e.remote.name}" cancel-turn response was invalid.`);
	return r.data.status === `accepted` ? {
		sessionId: r.data.sessionId,
		status: `accepted`
	} : { status: `no_active_turn` };
}
function readHeader(e, t) {
	let n = Object.keys(e).find((e) => e.toLowerCase() === t);
	return n === void 0 ? void 0 : e[n];
}
function setHeader(e, t, n) {
	for (let n of Object.keys(e)) n.toLowerCase() === t && delete e[n];
	n !== void 0 && (e[t] = n);
}
async function resetRemoteAgentSession(e) {
	let t = await resolveRemoteAgentRequestHeaders(e.remote);
	let n = await resolveRemoteNodeUrl(e.remote);
	let r = await fetch(createRemoteAgentRouteUrl(n, createEveSessionResetRoutePath(e.sessionId)), {
		body: JSON.stringify({ reason: e.reason }),
		headers: {
			"content-type": `application/json`,
			...t
		},
		method: `POST`
	});
	if (!r.ok) throw Error(`Remote agent "${e.remote.name}" reset-session request failed with HTTP ${r.status}.`);
	let i = RemoteResetResponseSchema.safeParse(await r.json());
	if (!i.success || i.data.status === `reset` && i.data.previousSessionId !== e.sessionId) throw Error(`Remote agent "${e.remote.name}" reset-session response was invalid.`);
	return i.data;
}
function resolveRemoteAgentForAction(e) {
	let t = e.registry.get(e.nodeId)?.definition;
	if (e.dynamicRemoteAgent !== void 0) {
		if (t === void 0) throw new NonRetryableError(`Missing remote agent "${e.remoteAgentName}" in runtime registry.`);
		let n = e.dynamicRemoteAgent;
		let r = {
			description: n.description,
			kind: `remote`,
			logicalPath: t.logicalPath,
			name: e.remoteAgentName,
			nodeId: e.nodeId,
			path: n.path,
			sourceId: t.sourceId,
			sourceKind: `module`,
			url: n.url
		};
		return n.forwardPrincipal !== void 0 && (r.forwardPrincipal = n.forwardPrincipal), e.credentials?.auth !== void 0 && (r.auth = e.credentials.auth), e.credentials?.headers !== void 0 && (r.headers = e.credentials.headers), r;
	}
	if (t?.kind !== `remote`) throw new NonRetryableError(`Missing remote agent "${e.remoteAgentName}" in runtime registry.`);
	return t;
}
async function resolveRemoteAgentStreamHeaders(e) {
	if (e.resolverId === void 0) return {};
	let t = e.subagentRegistries ?? (e.subagentRegistry === void 0 ? [] : [e.subagentRegistry]);
	for (let n of t) {
		let { dynamicNodeIds: t, dynamicResolvers: r } = n;
		if (t.has(e.resolverId)) return e.dynamicBinding === void 0 ? {} : await resolveRemoteAgentRequestHeaders(await remoteAgentCredentials({
			binding: e.dynamicBinding,
			destination: {
				name: e.name,
				url: e.url
			},
			nodeId: e.resolverId,
			resolvers: r
		}));
		let i = n.subagentsByNodeId.get(e.resolverId)?.definition;
		if (i !== void 0) {
			if (i.kind !== `remote` || i.name !== e.name || await resolveRemoteNodeUrl(i) !== e.url) throw Error(`Remote child stream resolver does not match the authored remote agent.`);
			return await resolveRemoteAgentRequestHeaders(i);
		}
	}
	throw Error(`This remote child's stream doesn't match an authored remote agent.`);
}
async function resolveRemoteNodeUrl(e) {
	return e.resolveUrl === void 0 ? e.url : (await e.resolveUrl()).trim();
}
async function createRemoteAgentSessionUrl(e) {
	return createRemoteAgentRouteUrl(await resolveRemoteNodeUrl(e), e.path);
}
async function createRemoteAgentCancelTurnUrl(e, t) {
	return createRemoteAgentRouteUrl(await resolveRemoteNodeUrl(e), createEveSessionCancelRoutePath(t));
}
async function createRemoteAgentContinueUrl(e, t) {
	return createRemoteAgentRouteUrl(await resolveRemoteNodeUrl(e), createEveSessionRoutePath(t));
}
async function resolveRemoteAgentRequestHeaders(e) {
	let t = {};
	return e.headers !== void 0 && Object.assign(t, typeof e.headers == `function` ? await e.headers() : e.headers), e.auth !== void 0 && Object.assign(t, (await e.auth()).headers), t;
}
export { RemoteAgentSessionGoneError, cancelRemoteAgentTurn, continueRemoteAgentSession, formatSubagentInput, remoteAgentCredentials, resetRemoteAgentSession, resolveRemoteAgentForAction, resolveRemoteAgentStreamHeaders, resolveRemoteNodeUrl, respondToRemoteAgentSession, startRemoteAgentSession };
