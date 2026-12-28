import { P, g, tt } from "./eve162.mjs";
import { readInProcessRun } from "./eve140.mjs";
import { invocationOwnerKey, requestMayReachSessionAgent } from "./eve78.mjs";
import { W } from "./eve163.mjs";
async function readOwnedInvocationRun(e, t, n) {
	let r = readInProcessRun(e) ?? await readWorldRun(e);
	if (r !== void 0 && r.attributes["$eve.invocation_token"] !== void 0 && requestMayReachSessionAgent(n, r.attributes["$eve.session_agent"])) return r.attributes["$eve.invocation_owner"] === invocationOwnerKey(t) ? r : void 0;
}
async function readWorldRun(e, t) {
	let n;
	try {
		n = await W();
	} catch (e) {
		if (e instanceof Error && e.message.includes(`@workflow/core createWorld()`)) return;
		throw e;
	}
	try {
		return await n.runs.get(e, t);
	} catch (e) {
		if (isMissingRun(e)) return;
		throw e;
	}
}
function isMissingRun(e) {
	return tt.is(e) || P.is(e) || e instanceof Error && e.name === `UnsafeEntityIdError` || g.is(e) && e.status === 400;
}
function invocationContinuationToken(e) {
	return e.attributes["$eve.invocation_token"];
}
export { invocationContinuationToken, readOwnedInvocationRun, readWorldRun };
