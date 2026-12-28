function workflowCallbackErrorMessage(e) {
	return `"use workflow" is not supported on ${e} callbacks. Use defineWorkflowTool() from "eve/tools" to author a workflow tool.`;
}
export { workflowCallbackErrorMessage };
