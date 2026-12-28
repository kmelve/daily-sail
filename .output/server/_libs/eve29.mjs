import { interactionOwner, openInteractions } from "./eve32.mjs";
function continuationKey(e, t) {
	return `${e}:continue:${t}`;
}
function pendingSessionEnd(e) {
	return e["eve.reactions"]?.sessionEnd;
}
const unsettledResponseInteractionIds = (e) => new Set(Object.values(e.responses).filter((e) => e.status !== `settled`).map((e) => e.interactionId));
function unansweredTaskRequests(e, t, n) {
	return openInteractions(e, { about: { taskId: t } }).filter((t) => {
		let r = t.request.signIn?.waitsOn;
		let i = r === void 0 ? void 0 : e.interactions[r];
		return !n.has(t.interactionId) && (i?.status !== `open` || interactionOwner(e, i).taskId !== void 0);
	});
}
function taskRequestKindsFor(e, t) {
	let n = unsettledResponseInteractionIds(e);
	let r = /* @__PURE__ */ new Map();
	for (let i of t) {
		let t = [...unansweredTaskRequests(e, i, n)].sort((e, t) => e.introducedAt - t.introducedAt);
		t.length > 0 && r.set(i, [...new Set(t.map((e) => e.request.kind === `budget` ? `session-limit` : e.request.kind))]);
	}
	return r;
}
const TURN_CANCELLED_ERROR_NAME = `TurnCancelledError`;
var TurnCancelledError = class extends Error {
	constructor(e = `The turn was cancelled.`) {
		super(e), this.name = TURN_CANCELLED_ERROR_NAME;
	}
};
var SessionLimitDeclinedError = class extends TurnCancelledError {
	constructor() {
		super(`The user declined a fresh session token budget.`);
	}
};
function isTurnCancellation(e) {
	let t = e;
	let n = /* @__PURE__ */ new Set();
	for (; typeof t == `object` && t && !n.has(t);) {
		if (n.add(t), t.name === TURN_CANCELLED_ERROR_NAME) return !0;
		t = t.cause;
	}
	return !1;
}
function throwIfTurnAborted(e) {
	if (e?.aborted === !0) throw isTurnCancellation(e.reason) ? e.reason : new TurnCancelledError();
}
export { SessionLimitDeclinedError, TurnCancelledError, continuationKey, isTurnCancellation, pendingSessionEnd, taskRequestKindsFor, throwIfTurnAborted, unansweredTaskRequests, unsettledResponseInteractionIds };
