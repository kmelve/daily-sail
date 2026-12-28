import { EveError, SessionNotActiveError } from "./eve45.mjs";
import { SessionStrandedError } from "./eve46.mjs";
import { workflowEntryReference } from "./eve182.mjs";
import { createLogger, logError } from "./eve18.mjs";
var HttpError = class extends EveError {
	static errorName = `HttpError`;
	status;
	#e;
	constructor(e, t = {}) {
		if (super(t.code ?? `request_rejected`, t.message ?? `The request was rejected.`), !Number.isInteger(e) || e < 400 || e > 599) throw RangeError(`HttpError status must be an integer from 400 to 599, got ${e}.`);
		this.status = e, this.#e = new Headers(t.headers), this.#e.set(`cache-control`, `no-store`);
	}
	get response() {
		return Response.json({
			code: this.code,
			error: this.message,
			ok: !1
		}, {
			headers: new Headers(this.#e),
			status: this.status
		});
	}
};
function defaultEveAuth(e) {
	return e.eve.caller;
}
const log = createLogger(`eve.channel`);
const EVE_CHANNEL_AUTH = Symbol.for(`eve.channel.eveAuth`);
const EVE_BUILT_IN_HEALTH_HANDLER = Symbol.for(`eve.channel.builtInHealthHandler`);
function markBuiltInHealthHandler(e) {
	return Object.defineProperty(e, EVE_BUILT_IN_HEALTH_HANDLER, {
		configurable: !0,
		enumerable: !1,
		value: !0
	}), e;
}
function setEveChannelAuth(e, t) {
	Object.defineProperty(e, EVE_CHANNEL_AUTH, {
		configurable: !0,
		enumerable: !1,
		value: t
	});
}
function healthResponse() {
	return Response.json({
		ok: !0,
		status: `ready`,
		workflowId: workflowEntryReference.workflowId
	});
}
function sessionCommandErrorResponse(e) {
	if (SessionNotActiveError.is(e)) return Response.json({
		ok: !1,
		code: e.code,
		error: e.retryable ? `The session is not ready to accept messages yet.` : `The session is no longer active.`
	}, {
		headers: { "cache-control": `no-store` },
		status: 409
	});
	if (!SessionStrandedError.is(e)) return;
	let t = {
		code: `session_stranded`,
		error: `This session is no longer available.`,
		ok: !1
	};
	return e.owner.eveVersion !== void 0 && (t.eveVersion = e.owner.eveVersion), Response.json(t, {
		headers: { "cache-control": `no-store` },
		status: 409
	});
}
function deliveryResponse(e) {
	return Response.json({
		ok: !0,
		sessionId: e.sessionId,
		deliveryId: e.deliveryId,
		inbox: e.inbox
	}, {
		headers: {
			"cache-control": `no-store`,
			["x-eve-session-id"]: e.sessionId
		},
		status: 202
	});
}
async function findRemoteAgentBinding(e) {
	let t = await e.parent.getChildBinding?.(e.childSessionId);
	if (t === void 0 || t.callId !== e.callId || t.streamPath !== e.childStreamPath) return;
	let n = {
		name: t.name,
		url: t.url
	};
	return t.resolverId !== void 0 && (n.resolverId = t.resolverId), t.dynamicBinding !== void 0 && (n.dynamicBinding = t.dynamicBinding), t.earlierProtocol !== void 0 && (n.earlierProtocol = t.earlierProtocol), n;
}
async function resolveOnMessage(e) {
	let t = e.config.onMessage ?? defaultOnMessage;
	let n;
	try {
		let r = {
			caller: e.auth,
			clientContext: e.clientContext,
			request: e.request,
			...e.turnPolicy !== void 0 && { turnPolicy: e.turnPolicy }
		};
		if ((n = await t({ eve: e.sessionId === void 0 ? e.invocation === void 0 ? r : {
			...r,
			invocation: e.invocation
		} : {
			...r,
			sessionId: e.sessionId
		} }, e.message)) == null) throw TypeError(`eveChannel onMessage must return an auth result.`);
	} catch (t) {
		if (HttpError.is(t)) return t.response;
		let n = logError(log, `onMessage handler failed`, t, { sessionId: e.sessionId });
		return Response.json({
			error: `onMessage handler failed.`,
			errorId: n,
			ok: !1
		}, { status: 500 });
	}
	return {
		auth: n.auth,
		clientContext: resolveTurnClientContext(n.clientContext, e.clientContext),
		context: n.context,
		history: n.history,
		...n.message !== void 0 && { message: n.message },
		title: n.title,
		turnPolicy: n.turnPolicy
	};
}
function resolveTurnClientContext(e, t) {
	let n = e === void 0 ? toContextEntries(t).map((e) => `Client context:
${e}`) : toContextEntries(e);
	return n.length === 0 ? void 0 : n;
}
function toContextEntries(e) {
	return e === void 0 || e === `` ? [] : typeof e == `string` ? [e] : Array.isArray(e) ? e : [JSON.stringify(e)];
}
function defaultOnMessage(e) {
	return { auth: defaultEveAuth(e) };
}
export { HttpError, deliveryResponse, findRemoteAgentBinding, healthResponse, markBuiltInHealthHandler, resolveOnMessage, resolveTurnClientContext, sessionCommandErrorResponse, setEveChannelAuth };
