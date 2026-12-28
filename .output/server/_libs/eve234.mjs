import { l_ } from "./eve195.mjs";
import { W } from "./eve163.mjs";
async function assertSessionAnchorKeyAvailable(e) {
	let t = await W();
	if (t.getEncryptionKeyForRun === void 0) return;
	let { deploymentId: n } = await t.runs.get(e, { resolveData: `none` });
	await t.getEncryptionKeyForRun(e, { deploymentId: n });
}
async function getWorldDeploymentId() {
	return await (await W()).getDeploymentId();
}
async function readFirstRunNamespaceValue(e, t) {
	let n = l_(e).getReadable({ namespace: t });
	try {
		if (await n.getTailIndex() < 0) return;
		let e = n.getReader();
		let t = await e.read();
		return e.releaseLock(), t.done ? void 0 : t.value;
	} finally {
		await n.cancel().catch(() => {});
	}
}
async function writeRunNamespaceValue(e, t, n) {
	let r = l_(e).getWritable({ namespace: t }).getWriter();
	try {
		await r.write(n);
	} finally {
		r.releaseLock();
	}
}
export { assertSessionAnchorKeyAvailable, getWorldDeploymentId, readFirstRunNamespaceValue, writeRunNamespaceValue };
