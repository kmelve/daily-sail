import { resolveInstalledPackageInfo } from "./eve106.mjs";
const runnableOwnerRunIds = /* @__PURE__ */ new Set();
const directReplyOwnerRunIds = /* @__PURE__ */ new Set();
function routesToOwnerDeployment(e) {
	return e.capabilities?.deploymentAffinity === !0;
}
async function findRetiredOwnerRun(e, t) {
	if (runnableOwnerRunIds.has(t)) return;
	let n = await e.runs.get(t, { resolveData: `none` });
	if (n.attributes["$eve.version"] !== resolveInstalledPackageInfo().version) return n;
	runnableOwnerRunIds.size >= 1e4 && runnableOwnerRunIds.clear(), runnableOwnerRunIds.add(t);
}
async function supportsDirectReplyOwner(e, t) {
	return directReplyOwnerRunIds.has(t) ? !0 : (await e.runs.get(t, { resolveData: `none` })).attributes["$eve.direct_reply"] === `1` && (directReplyOwnerRunIds.size >= 1e4 && directReplyOwnerRunIds.clear(), directReplyOwnerRunIds.add(t), !0);
}
export { findRetiredOwnerRun, routesToOwnerDeployment, supportsDirectReplyOwner };
