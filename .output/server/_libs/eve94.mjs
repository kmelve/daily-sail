import { ContextKey } from "./eve2.mjs";
import { contextStorage } from "./eve6.mjs";
import { isTurnSteered } from "./eve56.mjs";
import { isInModelCallScope } from "./eve109.mjs";
const SessionAgentKey = new ContextKey("eve.sessionAgent");
function writeAgentReference(e) {
	switch (e.kind) {
		case `bundle`: return ["eve.bundle", {
			nodeId: e.nodeId,
			source: e.source
		}];
		case `runtime`: return ["eve.sessionAgent", e];
	}
}
function readAgentReference(e) {
	let t = e["eve.bundle"];
	return t === void 0 ? e["eve.sessionAgent"] : {
		kind: `bundle`,
		nodeId: t.nodeId,
		source: t.source
	};
}
var ConnectionAuthorizationRequiredError = class extends Error {
	connectionName;
	constructor(e, t) {
		super(t?.message ?? `Connection "${e}" requires authorization.`), this.name = `ConnectionAuthorizationRequiredError`, this.connectionName = e;
	}
};
var ConnectionAuthorizationFailedError = class extends Error {
	connectionName;
	reason;
	retryable;
	constructor(e, t) {
		super(t?.message ?? `Connection "${e}" authorization failed.`), this.name = `ConnectionAuthorizationFailedError`, this.connectionName = e, this.reason = t?.reason, this.retryable = t?.retryable ?? !0;
	}
};
function isConnectionAuthorizationRequiredError(e) {
	return e instanceof Error && e.name === `ConnectionAuthorizationRequiredError`;
}
function turnSteered(e = contextStorage.getStore()) {
	return isTurnSteered(e);
}
function steeredModelCall(e) {
	return isInModelCallScope() && turnSteered(e);
}
function turnSteeredMessage(e) {
	return `Another person's message joined this turn after its caller last spoke, so ${e} can't use the caller's identity. Ask the caller to confirm in this conversation, then try again.`;
}
function holdCallerIdentity(e, t, n = `connection "${e}"`) {
	if (steeredModelCall(t)) throw new ConnectionAuthorizationFailedError(e, {
		message: turnSteeredMessage(n),
		reason: `turn_steered`,
		retryable: !1
	});
}
export { ConnectionAuthorizationFailedError, ConnectionAuthorizationRequiredError, SessionAgentKey, holdCallerIdentity, isConnectionAuthorizationRequiredError, readAgentReference, steeredModelCall, turnSteeredMessage, writeAgentReference };
