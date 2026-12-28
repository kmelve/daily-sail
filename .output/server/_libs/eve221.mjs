import { c } from "./eve165.mjs";
import { resumeSessionInbox } from "./eve205.mjs";
import { L } from "./eve167.mjs";
import { eveGlobal } from "./eve.mjs";
import { l_ } from "./eve195.mjs";
import { ot } from "./eve166.mjs";
const stubResponseNamespace = (e) => `eve.tool-stubs.${e}`;
const sessions = eveGlobal(`eve.in-process.tool-stub-sessions`, () => /* @__PURE__ */ new Map());
function getInProcessToolStubSession(e) {
	return sessions.get(e);
}
function readInProcessMatchedStubRules(e) {
	let t = sessions.get(e);
	return t === void 0 ? void 0 : [...t.matched];
}
function readInProcessStubFailure(e) {
	return sessions.get(e)?.failure;
}
async function publishStubResultStep(e) {
	if (e.matchedRuleId !== void 0) {
		let t = L({ namespace: "eve.tool-stubs.matches" }).getWriter();
		try {
			await t.write(e.matchedRuleId);
		} finally {
			t.releaseLock();
		}
	}
	let t = L({ namespace: stubResponseNamespace(e.callId) }).getWriter();
	try {
		await t.write(e.result);
	} finally {
		t.releaseLock();
	}
}
async function publishStubFailureStep(e) {
	let t = L({ namespace: "eve.tool-stubs.failure" }).getWriter();
	try {
		await t.write(e);
	} finally {
		t.releaseLock();
	}
}
async function callToolStubStep(e, t) {
	return await requestStub(e, {
		kind: `call`,
		call: t
	});
}
async function reportStubFailureStep(e, t, n) {
	try {
		await requestStub(e, {
			kind: `failure`,
			callId: t,
			error: n
		});
	} catch (t) {
		if (e.rootSessionId === void 0) throw t;
		await l_(e.rootSessionId).cancel({ cancelReason: `Could not record a tool stub output-processing failure.` });
	}
}
async function requestStub(e, t) {
	let n = e.rootSessionId;
	if (n === void 0) throw Error(`Tool stub session is missing its durable playback owner.`);
	let r = t.kind === `call` ? t.call.callId : `${t.callId}:failure`;
	await ot(e.token, t);
	let i = l_(n).getReadable({ namespace: stubResponseNamespace(r) }).getReader();
	try {
		let { done: e, value: t } = await i.read();
		if (e) throw Error(`Tool stub session ended without a response.`);
		return t;
	} finally {
		await i.cancel(), i.releaseLock();
	}
}
function isMissingWorkflowWorld(e) {
	return e instanceof Error && (e.message.includes(`@workflow/core createWorld()`) || e.message.includes(`can only be called inside a workflow`));
}
async function readStubFailure(e) {
	let t = getInProcessToolStubSession(e);
	if (t !== void 0) return t.failure;
	try {
		let t = l_(e);
		let n = t.getReadable({ namespace: "eve.tool-stubs.failure" });
		if (await n.getTailIndex() < 0) {
			await n.cancel();
			let e = await t.status;
			return e === `failed` || e === `cancelled` ? `Tool stub session failed before verification.` : void 0;
		}
		let r = n.getReader();
		try {
			return (await r.read()).value;
		} finally {
			await r.cancel(), r.releaseLock();
		}
	} catch (t) {
		if (isMissingWorkflowWorld(t)) return readInProcessStubFailure(e);
		throw t;
	}
}
async function failStubSessionStep(e) {
	await resumeSessionInbox({ sessionId: e }, {
		kind: `session-failure`,
		error: `Tool stub playback failed.`
	});
}
async function readMatchedStubRules(e) {
	let t = readInProcessMatchedStubRules(e);
	if (t !== void 0) return t;
	try {
		let t = l_(e).getReadable({ namespace: "eve.tool-stubs.matches" });
		let n = await t.getTailIndex();
		let r = t.getReader();
		let i = /* @__PURE__ */ new Set();
		try {
			for (let e = 0; e <= n; e++) {
				let { done: e, value: t } = await r.read();
				if (e) throw Error(`Tool stub match records ended unexpectedly.`);
				i.add(t);
			}
			return [...i];
		} finally {
			await r.cancel(), r.releaseLock();
		}
	} catch (e) {
		if (isMissingWorkflowWorld(e)) return [];
		throw e;
	}
}
c("step//eve@1.30.0//publishStubResultStep", publishStubResultStep);
c("step//eve@1.30.0//publishStubFailureStep", publishStubFailureStep);
c("step//eve@1.30.0//callToolStubStep", callToolStubStep);
c("step//eve@1.30.0//reportStubFailureStep", reportStubFailureStep);
c("step//eve@1.30.0//failStubSessionStep", failStubSessionStep);
export { callToolStubStep, failStubSessionStep, publishStubFailureStep, publishStubResultStep, readMatchedStubRules, readStubFailure, reportStubFailureStep };
