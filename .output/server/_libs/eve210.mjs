function deriveEveWorkflowQueueNamespace(e) {
	return `eve${Array.from(new TextEncoder().encode(e), (e) => e.toString(16).padStart(2, `0`)).join(``)}`;
}
function installEveWorkflowQueueNamespace(e) {
	let t = deriveEveWorkflowQueueNamespace(e);
	return process.env["WORKFLOW_QUEUE_NAMESPACE"] = t, t;
}
export { installEveWorkflowQueueNamespace };
