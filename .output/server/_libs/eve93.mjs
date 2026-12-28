import { eveGlobal } from "./eve.mjs";
import { DynamicSubagentAgentConfigKey } from "./eve4.mjs";
function runtimeNodeId(e) {
	return e.nodeId ?? "__root__";
}
const held = eveGlobal(`eve.held-session-agents`, () => /* @__PURE__ */ new Map());
function resolveHeldSessionAgent(e) {
	let t = held.get(e)?.agent;
	if (t === void 0) throw Error(`No agent "${e}" is held in this process. A session of a held agent runs only where it is held: hold it (holdSessionAgent) before the session's steps do.`);
	return t;
}
async function resolveSessionAgent(e, t) {
	switch (e.kind) {
		case `bundle`: {
			let { resolveSessionAgentFromSource: n } = await import("./_20.mjs");
			return await n({
				compiledArtifactsSource: e.source,
				...t?.dynamicSubagentAgentConfig !== void 0 && { dynamicSubagentAgentConfig: t.dynamicSubagentAgentConfig },
				nodeId: e.nodeId
			});
		}
		case `runtime`: return resolveHeldSessionAgent(e.id);
	}
}
function agentSettings(e) {
	let t = e.ctx.get(DynamicSubagentAgentConfigKey);
	return t === void 0 ? e.config?.defaultSettings ?? {} : {
		compactionModel: t.compaction?.model,
		reasoning: t.reasoning,
		thresholdPercent: t.compaction?.thresholdPercent
	};
}
function agentLimits(e, t) {
	let n = t.get(DynamicSubagentAgentConfigKey);
	return n === void 0 ? e.settings.limits : n.limits;
}
const SESSION_KEY_SOURCE = {
	kind: `session`,
	name: `session`
};
function heldByCaller(e, t) {
	return e.executionPrincipal === t.executionPrincipal && (e.executionPrincipal !== "anonymous" || e.sessionId === t.sessionId);
}
function joinAckNamespace(e) {
	return `eve.subscription.join.${e}`;
}
function subscriptionHookToken(e) {
	return `eve:subscription:${e}`;
}
function subscriptionKeyHookToken(e, t) {
	return `eve:subscription-key:${e.kind}:${encodeURIComponent(e.name)}:${encodeURIComponent(t)}`;
}
function sourceRef(e) {
	return {
		kind: e.kind,
		name: e.name
	};
}
function assertDynamicSubagentConfigSelected(e, t) {
	if (e === !0 && t === void 0) throw Error(`Dynamic subagent execution requires a selected concrete agent config.`);
}
export { SESSION_KEY_SOURCE, agentLimits, agentSettings, assertDynamicSubagentConfigSelected, heldByCaller, joinAckNamespace, resolveSessionAgent, runtimeNodeId, sourceRef, subscriptionHookToken, subscriptionKeyHookToken };
