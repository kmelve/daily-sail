import { ContextKey } from "./eve2.mjs";
const AUTHORIZATION_PENDING_BRAND = `__eveAuthorizationPending`;
const AUTHORIZATION_SIGNAL = Symbol.for(`eve.authorizationSignal`);
function requestAuthorization(e) {
	return {
		[AUTHORIZATION_SIGNAL]: !0,
		challenges: e
	};
}
function getAuthorizationResult(e, t) {
	let n = e.get(PendingAuthorizationResultKey);
	if (n && n.length !== 0) return t === void 0 ? n[0] : n.find((e) => e.name === t);
}
function getAuthorizationResults(e) {
	return e?.get(PendingAuthorizationResultKey) ?? [];
}
function isAuthorizationSignal(e) {
	return typeof e != `object` || !e ? !1 : e[AUTHORIZATION_SIGNAL] === !0;
}
function isAuthorizationPendingModelOutput(e) {
	return typeof e != `object` || !e ? !1 : e[AUTHORIZATION_PENDING_BRAND] === !0;
}
function authorizationPendingAsJsonObject(e) {
	return {
		[AUTHORIZATION_PENDING_BRAND]: !0,
		connections: [...e.connections]
	};
}
function modelFacingAuthorizationOutput(e) {
	return authorizationPendingAsJsonObject({ connections: e.challenges.map((e) => e.name) });
}
function authorizationPendingModelText(e) {
	return e.length === 0 ? `Authorization required. Waiting for the user to sign in.` : e.length === 1 ? `Authorization required for ${e[0]}. Waiting for the user to sign in.` : `Authorization required for ${e.join(`, `)}. Waiting for the user to sign in.`;
}
const PendingAuthorizationResultKey = new ContextKey(`eve.pendingAuthorizationResult`);
const SignInCompletedKey = new ContextKey(`eve.signInCompleted`);
const CallbackBaseUrlKey = new ContextKey(`eve.callbackBaseUrl`);
export { CallbackBaseUrlKey, PendingAuthorizationResultKey, SignInCompletedKey, authorizationPendingAsJsonObject, authorizationPendingModelText, getAuthorizationResult, getAuthorizationResults, isAuthorizationPendingModelOutput, isAuthorizationSignal, modelFacingAuthorizationOutput, requestAuthorization };
