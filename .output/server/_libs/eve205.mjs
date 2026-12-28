import { StrandedSessionOwnerError, assertDirectReplyOwner, assertRunnableSessionOwner, findSessionHookHolder, forgetInboxOwner, isDirectReplyPayload, isOwnerDeploymentDeletedError, issueInboxHandle, recallInboxOwner, rememberInboxOwner, resumeRunnableHook, strandedIfDeploymentDeleted } from "./eve203.mjs";
import { A, g } from "./eve162.mjs";
import { W, w$1 as w } from "./eve163.mjs";
import { coalesceTurnInputs } from "./eve60.mjs";
import { logicalSessionInboxToken, logicalSessionToken, sessionCommandHookToken, sessionInboxHookToken } from "./eve3.mjs";
import { X, ot } from "./eve166.mjs";
import { isObject } from "./eve19.mjs";
const COALESCED_DELIVER_FIELDS = [
	`context`,
	`history`,
	`answers`,
	`message`,
	`outputSchema`
];
function coalesceDeliverPayloads(e) {
	if (e.length === 0) return {};
	if (e.length === 1) return e[0] ?? {};
	let t = {};
	let n = {};
	for (let r of e) {
		for (let [e, n] of Object.entries(r)) n !== void 0 && (t[e] = n);
		n = coalesceTurnInputs(n, r);
	}
	for (let e of COALESCED_DELIVER_FIELDS) delete t[e];
	return Object.assign(t, n);
}
var UnsupportedLegacySessionError = class extends Error {
	constructor() {
		super(`This session predates eve 0.45 and cannot be continued. Start a new session.`), this.name = `UnsupportedLegacySessionError`;
	}
};
async function resolveLegacyInbox(e) {
	let t = await X(e);
	let n = await t.metadata;
	let r = isObject(n) && typeof n.sessionId == `string` ? n.sessionId : t.runId;
	try {
		return {
			hook: await X(sessionInboxHookToken(sessionCommandHookToken(r))),
			sessionId: r,
			current: !0
		};
	} catch (e) {
		if (!A.is(e)) throw e;
		return {
			hook: t,
			sessionId: r,
			current: !1
		};
	}
}
async function resumeLegacyInbox(e, t) {
	let n = await resolveLegacyInbox(e);
	let r = t;
	if (!n.current) {
		let e = await n.hook.metadata;
		r = encodeLegacyCommand(t, isObject(e) ? e.sessionInboxWireVersion : void 0), await assertRunnableSessionOwner(n.hook);
	}
	return {
		ownerRunId: (await resumeRunnableHook(n.hook.token, r)).runId,
		sessionId: Promise.resolve(n.sessionId)
	};
}
function encodeLegacyCommand(e, t) {
	if (typeof t != `number` || !Number.isInteger(t) || t < 1 || t > 7) throw new UnsupportedLegacySessionError();
	if (e.kind !== `send` && e.kind !== `deliver`) return {
		...e,
		version: t
	};
	if (e.reply === !0) throw Error("This session predates Session.reply() and can't post a direct reply.");
	let n = e.kind === `send` ? [e.payload] : e.payloads;
	let r = e.caller;
	let i = e.kind === `send` ? e.delivery === void 0 ? void 0 : [{
		...e.delivery,
		payloadIndex: 0
	}] : e.deliveryMetadata;
	return t < 3 && i !== void 0 && (i = i.map(({ acceptedDeploymentId: e, ...t }) => t)), {
		auth: e.auth,
		caller: r,
		deliveryMetadata: i,
		kind: `deliver`,
		payload: coalesceDeliverPayloads(n),
		payloads: n,
		requestId: e.requestId,
		turnPolicy: e.turnPolicy,
		version: t
	};
}
const PRE_V27_ANSWERS_KEY = `inputResponses`;
function withPreV27Answers(e) {
	var t;
	return e.kind === `send` && typeof (t = e.payload) == `object` && t ? {
		...e,
		payload: withAnswersAlias(e.payload)
	} : e.kind === `deliver` && Array.isArray(e.payloads) ? {
		...e,
		payloads: e.payloads.map(withAnswersAlias)
	} : e;
}
function withAnswersAlias(e) {
	return e.answers === void 0 || e.answers.length === 0 ? e : {
		...e,
		[PRE_V27_ANSWERS_KEY]: e.answers.map((e) => {
			let t = { requestId: e.interactionId };
			return e.optionId !== void 0 && (t.optionId = e.optionId), e.text !== void 0 && (t.text = e.text), t;
		})
	};
}
async function resumeSessionInbox(e, t) {
	t = withPreV27Answers(t);
	let n = logicalSessionToken(e);
	let r = typeof e == `string` ? void 0 : e.sessionId;
	let i = sessionInboxHookToken(n);
	let a = recallInboxOwner(i);
	let o;
	try {
		o = await resumeCurrentOwner(i, t, typeof e == `string` ? void 0 : e.inbox, a?.hook);
	} catch (e) {
		if (forgetInboxOwner(i), !A.is(e)) throw e;
		if (r !== void 0) {
			let e = await resumeSessionStartHook(r, t);
			if (e !== void 0) return {
				ownerRunId: e.runId,
				sessionId: Promise.resolve(r),
				startAddress: e.address
			};
		}
		if (t.kind === `session-failure` || t.kind === `session-prewarm`) throw e;
		return await resumeLegacyInbox(n, t).catch(rethrowUnsupportedAsNotFound);
	}
	a !== void 0 && a.hook.hookId !== o.hookId && forgetInboxOwner(i);
	let s;
	return {
		ownerRunId: o.runId,
		inbox: issueInboxHandle(o),
		get sessionId() {
			return s ??= (async () => {
				try {
					let e;
					return r === void 0 ? e = a !== void 0 && a.hook.hookId === o.hookId ? await liveSessionId(a) : requireSessionId(await o.metadata) : (t.kind === `reset` && await assertLiveResetOwner(o), e = r), rememberInboxOwner(o, e), e;
				} catch (e) {
					if (forgetInboxOwner(i), e instanceof StrandedSessionOwnerError) throw e;
					let t = await strandedIfDeploymentDeleted(e, o);
					throw t === e ? new AcceptedSessionIdentityError(e) : t;
				}
			})();
		}
	};
}
async function assertLiveResetOwner(e) {
	let t = await W();
	if (t.getEncryptionKeyForRun !== void 0) try {
		let n = e.resumeContext?.deploymentId ?? (await t.runs.get(e.runId, { resolveData: `none` })).deploymentId;
		await t.getEncryptionKeyForRun(e.runId, { deploymentId: n });
	} catch (t) {
		let n = await strandedIfDeploymentDeleted(t, e);
		if (n !== t) throw n;
	}
}
async function liveSessionId({ hook: e, sessionId: t }) {
	return await (await W()).getEncryptionKeyForRun?.(e.runId, { deploymentId: e.resumeContext?.deploymentId }), t;
}
async function resumeCurrentOwner(e, t, n, r) {
	try {
		return await resumeRunnableHook(e, t, n, r);
	} catch (n) {
		if (!isOwnerDeploymentDeletedError(n)) throw n;
		let r = await findSessionHookHolder(e);
		if (r === void 0) throw n;
		let i = await r.metadata.then(() => void 0, (e) => e ?? n);
		if (i === void 0) return await resumeRunnableHook(e, t);
		let a = await strandedIfDeploymentDeleted(i, r);
		throw a === i ? n : a;
	}
}
var AcceptedSessionIdentityError = class extends Error {
	constructor(e) {
		super(`Session command accepted, but its session identity could not be resolved.`, { cause: e }), this.name = `AcceptedSessionIdentityError`;
	}
};
function requireSessionId(e) {
	let t = isObject(e) ? e["sessionId"] : void 0;
	if (typeof t != `string` || t.length === 0) throw Error(`Session hook metadata is missing its session ID.`);
	return t;
}
async function resolveSessionInbox(e) {
	let t = sessionInboxHookToken(e);
	let n;
	try {
		n = await X(t);
		let e = requireSessionId(await n.metadata);
		return rememberInboxOwner(n, e), { sessionId: e };
	} catch (r) {
		if (n !== void 0) {
			let e = await strandedIfDeploymentDeleted(r, n);
			if (e !== r) throw e;
		}
		if (!A.is(r)) throw r;
		return forgetInboxOwner(t), { sessionId: (await resolveLegacyInbox(e)).sessionId };
	}
}
async function resumeSessionStartHook(e, t) {
	if (!e.startsWith(`wrun_`)) return;
	let n;
	try {
		n = await (await W()).hooks.get(w(e), { resolveData: `none` });
	} catch (e) {
		if (isMissingHook(e)) return;
		throw e;
	}
	let r = logicalSessionInboxToken(n.token);
	if (n.runId !== e || r === void 0) return;
	await assertRunnableSessionOwner(n.runId), isDirectReplyPayload(t) && await assertDirectReplyOwner(n.runId);
	let { metadata: i, ...a } = n;
	let o = isObject(t) && t.kind === `reset`;
	try {
		let e = await ot(a, t);
		return o && await assertLiveResetOwner(e), {
			address: r,
			runId: e.runId
		};
	} catch (e) {
		if (A.is(e)) return;
		if (o) {
			if (e instanceof StrandedSessionOwnerError) throw e;
			let t = await strandedIfDeploymentDeleted(e, n.runId);
			if (t !== e) throw t;
		}
		throw e;
	}
}
function isMissingHook(e) {
	return A.is(e) || g.is(e) && e.status === 404;
}
function rethrowUnsupportedAsNotFound(e) {
	throw e instanceof UnsupportedLegacySessionError ? new A(e.message) : e;
}
export { AcceptedSessionIdentityError, coalesceDeliverPayloads, requireSessionId, resolveSessionInbox, resumeSessionInbox, resumeSessionStartHook };
