import { createHash } from "node:crypto";
import { canonicalJson } from "./eve64.mjs";
function digest(e) {
	return createHash(`sha256`).update(canonicalJson(e)).digest(`hex`);
}
function channelSubscriptionId(e) {
	return digest([
		e.channelName,
		e.key,
		e.sessionId,
		e.executionPrincipal
	]);
}
function connectionSubscriptionId(e) {
	return digest([
		e.sessionId,
		e.instanceId ?? null,
		e.connectionName,
		e.owner,
		e.executionPrincipal,
		e.event,
		e.arguments
	]);
}
function channelEventKey(e, t, n) {
	return digest(n === void 0 ? [e, t] : [
		e,
		t,
		{ servedAgent: n }
	]);
}
function resolutionKey(e, t, n) {
	return `resolve:${channelEventKey(e, t, n)}`;
}
function openIdempotencyKey(e, t) {
	return digest([e, t]);
}
function deliveryIdempotencyKey(e, t) {
	return `eve:subscription:${digest([e, t])}`;
}
export { channelEventKey, channelSubscriptionId, connectionSubscriptionId, deliveryIdempotencyKey, openIdempotencyKey, resolutionKey };
