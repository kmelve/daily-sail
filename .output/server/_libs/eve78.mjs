import { sha256Hex } from "./eve59.mjs";
function principalIdentity(e) {
	return [
		e.authenticator,
		e.issuer ?? ``,
		e.principalType,
		e.principalId,
		e.subject ?? ``
	];
}
function isAnonymousPrincipal(e) {
	return e.principalType === `anonymous`;
}
function invocationOwnerKey(e) {
	let t = e === null ? [`anonymous`] : principalIdentity(e);
	return sha256Hex(JSON.stringify(t));
}
function buildInvocationAttributes(e) {
	return {
		["$eve.invocation_owner"]: e.ownerKey,
		["$eve.invocation_token"]: e.continuationToken
	};
}
const requestAgents = /* @__PURE__ */ new WeakMap();
function servedAgentId(e) {
	return e.agentId === void 0 ? e.kind === `memory` ? `memory:${e.id}` : e.kind === `disk` ? e.materializationRef === void 0 ? `disk:${e.appRoot}` : `ref:${e.materializationRef}` : `bundled` : e.agentId;
}
function bindRequestToAgent(e, t) {
	requestAgents.set(e, t);
}
function isRequestBoundToAgent(e) {
	return requestAgents.has(e);
}
function requestMayReachSessionAgent(e, t) {
	return !isRequestBoundToAgent(e) || requestAgents.get(e) === t;
}
function scopeContinuationToken(e, t) {
	let n = e.indexOf(`:`);
	let r = `@${encodeURIComponent(t)}`;
	let i = n < 0 ? e : e.slice(0, n);
	return i.endsWith(r) ? e : `${i}${r}${n < 0 ? `` : e.slice(n)}`;
}
function unscopeContinuationToken(e, t) {
	let n = e.indexOf(`:`);
	let r = `@${encodeURIComponent(t)}`;
	let i = n < 0 ? e : e.slice(0, n);
	return i.endsWith(r) ? `${i.slice(0, -r.length)}${n < 0 ? `` : e.slice(n)}` : e;
}
function scopeRuntimeContinuations(e, t) {
	let scope = (e) => scopeContinuationToken(e, t);
	let scopeRun = (e) => e.continuationToken === void 0 || e.continuationToken === `` ? e : {
		...e,
		continuationToken: scope(e.continuationToken)
	};
	return {
		...e,
		createSession: (t) => e.createSession(scopeRun(t)),
		dispatchContinuation: (t) => e.dispatchContinuation({
			...t,
			continuationToken: scope(t.continuationToken),
			...t.successor !== void 0 && { successor: scopeRun(t.successor) }
		}),
		resolveContinuation: (t, n) => e.resolveContinuation(scope(t), n)
	};
}
export { bindRequestToAgent, buildInvocationAttributes, invocationOwnerKey, isAnonymousPrincipal, isRequestBoundToAgent, principalIdentity, requestMayReachSessionAgent, scopeContinuationToken, scopeRuntimeContinuations, servedAgentId, unscopeContinuationToken };
