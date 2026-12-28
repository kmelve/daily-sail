const LOCAL_HTTP_VERCEL_CONNECT_HOSTNAMES = /* @__PURE__ */ new Set([
	`127.0.0.1`,
	`0.0.0.0`,
	`::1`,
	`[::1]`
]);
function resolveAuthorizationCallbackUrl(e) {
	return e.authorization.vercelConnect === void 0 ? e.callbackUrl : vercelConnectCallbackUrl(e.callbackUrl);
}
function vercelConnectCallbackUrl(e) {
	let t;
	try {
		t = new URL(e);
	} catch {
		return e;
	}
	return t.protocol !== `http:` || !LOCAL_HTTP_VERCEL_CONNECT_HOSTNAMES.has(t.hostname) ? e : (t.hostname = `localhost`, t.toString());
}
function stampChallengeDisplayName(e, t) {
	let n = t.displayName ?? e.displayName;
	return n === e.displayName ? e : {
		...e,
		displayName: n
	};
}
export { resolveAuthorizationCallbackUrl, stampChallengeDisplayName, vercelConnectCallbackUrl };
