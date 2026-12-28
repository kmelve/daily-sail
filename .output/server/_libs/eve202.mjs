import { activeInProcessWorkflowShim } from "./eve201.mjs";
import { eveGlobal } from "./eve.mjs";
import { AGENT_WORKFLOW_VM_VALUES } from "./eve134.mjs";
import { tg } from "./eve195.mjs";
import { W, er } from "./eve163.mjs";
function parseWorkflowVmEnv() {
	let e = process.env.WORKFLOW_VM;
	if (e !== void 0 && e !== ``) {
		if (AGENT_WORKFLOW_VM_VALUES.includes(e)) return e;
		throw Error(`Invalid WORKFLOW_VM value: ${JSON.stringify(e)}. Expected one of: ${AGENT_WORKFLOW_VM_VALUES.join(`, `)}.`);
	}
}
const workflowVmState = eveGlobal(`eve.workflow-vm`, () => ({ vm: void 0 }));
function configuredWorkflowVm() {
	return workflowVmState.vm;
}
function resolveWorkflowVmForStart(e) {
	return parseWorkflowVmEnv() === void 0 ? workflowVmState.vm ?? e : void 0;
}
async function resolveCurrentDeploymentIdForStart(e) {
	try {
		let t = (await (e === void 0 ? await W() : e)?.getDeploymentId?.())?.trim();
		if (t !== void 0 && t.length > 0 && t !== `latest`) return t;
	} catch {}
	if (e !== void 0) return;
	let t = process.env.VERCEL_DEPLOYMENT_ID?.trim();
	return t !== void 0 && t.length > 0 && t !== `latest` ? t : void 0;
}
const start = (async (e, t, n) => {
	let r = Array.isArray(t) ? t : void 0;
	let i = activeInProcessWorkflowShim();
	if (i !== void 0) return await i.start(e, r);
	let a = r === void 0 && typeof t == `object` && t ? t : n;
	let o = process.env.WORKFLOW_ALLOW_SPECULATIVE_DECISIONS;
	let s = a?.allowSpeculativeDecisions === void 0 && o !== `0` && o !== `false`;
	let c;
	if (a?.runtime === void 0) {
		let e = parseWorkflowVmEnv();
		let t = e === void 0 ? configuredWorkflowVm() : void 0;
		if (c = t, typeof a?.deploymentId == `string` && a.deploymentId.length > 0 && (t === `quickjs` || e === `quickjs`)) {
			if (a.deploymentId === `latest`) c = `node`;
			else {
				let e = await resolveCurrentDeploymentIdForStart(a.world);
				(e === void 0 || a.deploymentId !== e) && (c = `node`);
			}
		}
	}
	let l = a;
	if (s || c !== void 0) {
		let e = { ...a };
		s && (e.allowSpeculativeDecisions = !0), c !== void 0 && (e.runtime = c), l = e;
	}
	return await tg(e, r ?? [], l);
});
function setWorld(e) {
	er(e);
}
export { resolveWorkflowVmForStart, setWorld, start };
