const CALLBACK_PROTOCOL_QUERY = `eveRemoteProtocol`;
function callbackUrlForProtocol(e, t) {
	let n = new URL(e);
	return n.searchParams.set(CALLBACK_PROTOCOL_QUERY, String(t)), n.toString();
}
function readCallbackProtocol(e) {
	let t = URL.parse(e)?.searchParams.get(CALLBACK_PROTOCOL_QUERY);
	if (t != null && /^[1-9]\d*$/.test(t)) return Number(t);
}
function servesRemoteAgentCaller(e) {
	return Number.isSafeInteger(e) && e >= 2 && e <= 3;
}
function formatEarlierRemoteChildStreamError(e) {
	return `Remote agent "${e.name}" speaks eve remote agent protocol ${String(e.childVersion)}, so this deployment can't follow its stream. Its result still arrives. Upgrade both deployments to the same eve release to follow it.`;
}
function readRemoteAgentProtocolVersion(e) {
	return typeof e == `number` ? e : 1;
}
function formatRemoteAgentProtocolMismatch(e) {
	return `Remote agent "${e.name}" speaks eve remote agent protocol ${String(e.receiverVersion)}, but this deployment speaks protocol 3. Upgrade both deployments to the same eve release.`;
}
export { callbackUrlForProtocol, formatEarlierRemoteChildStreamError, formatRemoteAgentProtocolMismatch, readCallbackProtocol, readRemoteAgentProtocolVersion, servesRemoteAgentCaller };
