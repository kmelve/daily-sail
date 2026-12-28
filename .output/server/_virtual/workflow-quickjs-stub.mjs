const message = "QuickJS workflow VM is not bundled in this build. Set experimental.workflow.vm: \"quickjs\" in agent.ts or WORKFLOW_VM=quickjs at build time and rebuild.";
const quickjsWasiVersion = "";
async function resolveBaselineDictionary() {
	throw new Error(message);
}
async function runWorkflowWithQuickJS() {
	throw new Error(message);
}
export { quickjsWasiVersion, resolveBaselineDictionary, runWorkflowWithQuickJS };
