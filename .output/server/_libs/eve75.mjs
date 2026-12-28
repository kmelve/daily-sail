import { joinEveRoutePath } from "./eve74.mjs";
function normalizePublicRoutePrefix(e) {
	let t = e?.trim();
	if (t === void 0 || t.length === 0) return;
	let n = (t.startsWith(`/`) ? t : `/${t}`).replace(/\/+$/, ``);
	return n.length === 0 ? void 0 : n;
}
function resolveVercelProductionCallbackBaseUrl() {
	return process.env.VERCEL_ENV === `production` && process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null;
}
function resolveWorkflowCallbackBaseUrl(e) {
	let t = process.env.WORKFLOW_LOCAL_BASE_URL?.trim() || void 0;
	let n = (resolveVercelProductionCallbackBaseUrl() ?? t ?? e).replace(/\/$/, ``);
	let r = normalizePublicRoutePrefix(process.env["EVE_PUBLIC_ROUTE_PREFIX"]);
	return r === void 0 ? n : `${n}${r}`;
}
function createBrowserCallbackUrl(e, t) {
	let n = new URL(t, `http://eve.local`);
	let r = new URL(e);
	return r.pathname = joinEveRoutePath(r.pathname, n.pathname), r.search = n.search, r.toString();
}
function createWorkflowCallbackUrl(e, t) {
	return createBrowserCallbackUrl(e, t);
}
export { createBrowserCallbackUrl, createWorkflowCallbackUrl, normalizePublicRoutePrefix, resolveWorkflowCallbackBaseUrl };
