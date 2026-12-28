const loadOwnedRun = () => import("./_40.mjs");
const loadRunStorage = () => import("./_43.mjs");
const loadSubagentAdapter = async () => (await import("./_33.mjs")).SUBAGENT_ADAPTER;
const workflowRuns = {
	async createAgentInvocationExecution(e) {
		let { WorkflowAgentInvocationExecution: t } = await import("./_41.mjs");
		return new t(e);
	},
	async getWorldDeploymentId() {
		return await (await loadRunStorage()).getWorldDeploymentId();
	},
	async loadCreateRuntime() {
		return (await import("./_44.mjs")).createWorkflowRuntime;
	},
	async readOwnedInvocationRun(e, t, n) {
		return await (await loadOwnedRun()).readOwnedInvocationRun(e, t, n);
	},
	async readWorldRun(e, t) {
		return await (await loadOwnedRun()).readWorldRun(e, t);
	},
	async retireSubscriptionOwner(e) {
		let { retireSubscriptionOwner: t } = await import("./_30.mjs");
		await t(e);
	}
};
const workflowCallbacks = {
	async handleSessionCallbackRequest(e, t) {
		let { handleSessionCallbackRequest: n } = await import("./_45.mjs");
		return await n(e, t);
	},
	async handleWorkflowWebhookRequest(e, t) {
		let { handleWorkflowWebhookRequest: n } = await import("./_47.mjs");
		return await n(e, t);
	},
	async resumeRunnableHook(e, t) {
		let { resumeRunnableHook: n } = await import("./_29.mjs");
		await n(e, t);
	}
};
const workflowStorage = {
	async assertSessionAnchorKeyAvailable(e) {
		await (await loadRunStorage()).assertSessionAnchorKeyAvailable(e);
	},
	async readFirstRunNamespaceValue(e, t) {
		return await (await loadRunStorage()).readFirstRunNamespaceValue(e, t);
	},
	async writeRunNamespaceValue(e, t, n) {
		await (await loadRunStorage()).writeRunNamespaceValue(e, t, n);
	}
};
const subagentAdapter = {
	kind: "subagent",
	async "interaction.opened"(e, t) {
		await (await loadSubagentAdapter())[`interaction.opened`]?.(e, t);
	},
	async "interaction.settled"(e, t) {
		await (await loadSubagentAdapter())[`interaction.settled`]?.(e, t);
	},
	async "response.admitted"(e, t) {
		await (await loadSubagentAdapter())[`response.admitted`]?.(e, t);
	},
	async "response.settled"(e, t) {
		await (await loadSubagentAdapter())[`response.settled`]?.(e, t);
	}
};
export { subagentAdapter, workflowCallbacks, workflowRuns, workflowStorage };
