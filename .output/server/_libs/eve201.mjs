const WORKFLOW_SHIM_SYMBOL = Symbol.for(`eve.in-process-workflow-shim`);
function getInProcessWorkflowShim() {
	return globalThis[WORKFLOW_SHIM_SYMBOL];
}
function activeInProcessWorkflowShim() {
	let e = getInProcessWorkflowShim();
	return e?.hasHost() ? e : void 0;
}
export { activeInProcessWorkflowShim, getInProcessWorkflowShim };
