import { SkillReadError, comparePaths, createCompiledSkillFileSource, readSkillFile } from "./eve190.mjs";
import { flattenAgentConfigExtensions, isDynamicSentinel, normalizeSkillPackage } from "./eve87.mjs";
import { getActiveRuntimeSession, getRuntimeCompiledArtifactsCacheKey, resolveRuntimeCompiledArtifactsVersionedCacheKey, resolveSessionAgentFromSource } from "./eve8.mjs";
import { isFrameworkTool } from "./eve103.mjs";
import { serializeInputSchema, serializeOutputSchema, toInputSchema, toOutputSchema } from "./eve52.mjs";
import { isWorkflowToolDefinition } from "./eve95.mjs";
async function loadDescribedAgent(e) {
	let t = getActiveRuntimeSession();
	let n = getRuntimeCompiledArtifactsCacheKey(e);
	let r = await resolveRuntimeCompiledArtifactsVersionedCacheKey(e);
	let i = t.describedAgents.get(n);
	if (i?.version === r) return await i.agent;
	let a = resolveSessionAgentFromSource({ compiledArtifactsSource: e }).then((t) => {
		let n = t.config;
		let r = t.hostMetadata?.nodes["__root__"]?.workspaceResourceRoot ?? {
			logicalPath: ``,
			rootEntries: []
		};
		let i = r.contentHash === void 0 ? createConfigSkillFileSource(n) : createCompiledSkillFileSource({
			compiledArtifactsSource: e,
			workspaceResourceRoot: r
		});
		return {
			description: describeAgentConfig(n, t.name ?? t.id),
			files: i
		};
	});
	return a.catch(() => {
		t.describedAgents.get(n)?.agent === a && t.describedAgents.delete(n);
	}), t.describedAgents.set(n, {
		agent: a,
		version: r
	}), await a;
}
function createDescribedAgentRouteArgs(e) {
	let t = {
		listFiles: async (t) => await (await e()).files.listFiles(t),
		listDirectories: async (t) => await (await e()).files.listDirectories(t),
		readFile: async (t, n) => await (await e()).files.readFile(t, n)
	};
	let assertSkill = async (t) => {
		let { description: n } = await e();
		if (!n.skills.some((e) => e.name === t)) throw new SkillReadError(`unknown-skill`, `Unknown skill "${t}".`);
	};
	return {
		args: {
			describe: async () => (await e()).description,
			async listSkillFiles(e) {
				return await assertSkill(e), await t.listFiles(e);
			},
			async readSkill(e, n) {
				return await assertSkill(e), await readSkillFile({
					path: n,
					skill: e,
					source: t
				});
			}
		},
		skillFiles: t
	};
}
function createAgentDescriptionRouteArgs(e) {
	return createDescribedAgentRouteArgs(() => loadDescribedAgent(e()));
}
function extractSkillSources(e) {
	let t = flattenAgentConfigExtensions(e);
	let n = [];
	for (let [e, r] of Object.entries(t.skills ?? {})) {
		if (isDynamicSentinel(r) || typeof r != `object` || !r) continue;
		let t = r;
		typeof t.description == `string` && n.push({
			content: typeof t.content == `string` ? t.content : ``,
			description: t.description,
			...t.files !== void 0 && { files: t.files },
			...t.license !== void 0 && { license: t.license },
			...t.metadata !== void 0 && { metadata: t.metadata },
			name: typeof t.name == `string` ? t.name : e
		});
	}
	return n;
}
function createConfigSkillFileSource(e) {
	let t = new Map(extractSkillSources(e).map((e) => [e.name, normalizeSkillPackage(e)]));
	return {
		async listFiles(e) {
			let n = t.get(e);
			return n === void 0 ? [] : n.files.map((e) => ({
				path: e.relativePath,
				size: e.content.byteLength
			}));
		},
		async listDirectories(e) {
			let n = t.get(e);
			if (n === void 0) return [];
			let r = /* @__PURE__ */ new Set();
			for (let e of n.files) {
				let t = e.relativePath.split(`/`);
				for (let e = 1; e < t.length; e++) r.add(t.slice(0, e).join(`/`));
			}
			return [...r].sort(comparePaths);
		},
		async readFile(e, n) {
			let r = t.get(e)?.files.find((e) => e.relativePath === n);
			if (r === void 0) throw new SkillReadError(`unknown-file`, `Skill "${e}" has no file "${n}".`);
			return new Uint8Array(r.content);
		}
	};
}
function createResolvedAgentDescriptionRouteArgs(e) {
	return createDescribedAgentRouteArgs(async () => {
		let { compiledArtifactsSource: t, config: n, fallbackName: r, workspaceResourceRoot: i } = e();
		let a = t?.kind === `memory` && i?.contentHash !== void 0 ? createCompiledSkillFileSource({
			compiledArtifactsSource: t,
			workspaceResourceRoot: i
		}) : createConfigSkillFileSource(n);
		return {
			description: describeAgentConfig(n, r),
			files: a
		};
	});
}
function describeAgentConfig(e, t) {
	let n = flattenAgentConfigExtensions(e);
	let r = [];
	for (let [e, t] of Object.entries(n.tools ?? {})) {
		if (isDynamicSentinel(t) || typeof t != `object` || !t || isFrameworkTool(t) || isWorkflowToolDefinition(t)) continue;
		let n = t;
		if (typeof n.execute != `function` || typeof n.description != `string`) continue;
		let i = serializeOutputSchema(toOutputSchema(n.outputSchema));
		r.push({
			...n.annotations !== void 0 && { annotations: Object.freeze({ ...n.annotations }) },
			approval: n.approval !== void 0,
			description: n.description,
			inputSchema: serializeInputSchema(toInputSchema(n.inputSchema ?? null)) ?? {},
			name: e,
			...i !== void 0 && { outputSchema: i },
			...n.title !== void 0 && { title: n.title }
		});
	}
	r.sort((e, t) => comparePaths(e.name, t.name));
	let i = extractSkillSources(n).sort((e, t) => comparePaths(e.name, t.name)).map(({ name: e, description: t }) => ({
		name: e,
		description: t
	}));
	return {
		...n.description !== void 0 && { description: n.description },
		name: n.name ?? t ?? `eve`,
		skills: i,
		tools: r
	};
}
export { createAgentDescriptionRouteArgs, createResolvedAgentDescriptionRouteArgs, describeAgentConfig, loadDescribedAgent };
