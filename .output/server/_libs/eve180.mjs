import { joinEveRoutePath } from "./eve74.mjs";
function createRemoteAgentRouteUrl(e, t) {
	let n = new URL(t, `http://eve.local`);
	let r = new URL(e);
	return r.pathname = joinEveRoutePath(r.pathname, n.pathname), r.search = n.search, r.hash = n.hash, r.toString();
}
export { createRemoteAgentRouteUrl };
