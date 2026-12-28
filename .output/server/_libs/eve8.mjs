import { readFile, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { AsyncLocalStorage } from "node:async_hooks";
import { eveGlobal } from "./eve.mjs";
import { randomUUID } from "node:crypto";
import { assertNotConnectionOwned } from "./eve114.mjs";
import { asSchema } from "./@ai-sdk/gateway+[...].mjs";
import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
import { array, literal, number, object, record, string } from "./zod4.mjs";
import { UNSPECIFIED_INPUT_SCHEMA, getStandardSchemaProperties, isToolSchema, readJsonSchemaEmitter, serializeInputSchema, serializeOutputSchema, toInputSchema, toOutputSchema } from "./eve52.mjs";
import { createToolExecuteWithAuth, createToolPrewarmWithAuth, programFields, readToolPrewarm } from "./eve113.mjs";
import { STATIC_ONLY_TOOL, isBrandedToolEntry, liveRegistrationFields, programOf, registrationOf } from "./eve53.mjs";
import { firstSentence, startsTasks, webSearchHarnessToolDefinition } from "./eve37.mjs";
import { entryPointOf, isAgentTool, isWorkflowToolDefinition, readWorkflowToolEntryPoints, withOptionalStringProperty } from "./eve95.mjs";
import { displayTitle } from "./eve89.mjs";
import { registerDynamicDefinitionSource } from "./eve86.mjs";
import { SessionAgentKey } from "./eve94.mjs";
import { TOOL_SLUG_PATTERN, assertNoOwnTaskIdInput, authoredEvaluate, dynamicLayer, entryVersions, mergeToolEntries, namedEntries, sessionConnectionNames, slotsOf } from "./eve134.mjs";
import { isObject } from "./eve19.mjs";
import { readToolBehavior } from "./eve156.mjs";
import { isFrameworkTool, isInteractionOnly } from "./eve103.mjs";
import { isWebSearchToolDefinition } from "./eve54.mjs";
import { validateWebSearchSelectionWithOptions } from "./eve102.mjs";
import { canonicalJson, digestCanonicalList } from "./eve64.mjs";
import { namedScopeCollectionName, namedScopeDefinition } from "./eve160.mjs";
import { isScheduleCollectionDefinition, scheduleCollectionToolSlot, stampScheduleCollectionSource } from "./eve161.mjs";
var IncompatibleBundleFormatError = class extends Error {
	actualVersion;
	bundlePath;
	expectedVersion;
	constructor(e) {
		let t = e.expectedVersion ?? 2;
		let n = e.bundlePath === void 0 ? `compiled bundle` : `"${e.bundlePath}"`;
		super(`Incompatible eve bundle format in ${n} (found format ${e.actualVersion ?? `none`}, expected format ${t}). Recompile the bundle with a matching eve version.`), this.name = `IncompatibleBundleFormatError`, this.actualVersion = e.actualVersion, this.expectedVersion = t, e.bundlePath !== void 0 && (this.bundlePath = e.bundlePath);
	}
};
function assertBundleFormatVersion(e, t) {
	if (e !== void 0 && e !== 2) throw new IncompatibleBundleFormatError({
		actualVersion: e,
		bundlePath: t
	});
}
function readWorkflowFunctionId(e) {
	if (typeof e != `function`) return;
	let t = Reflect.get(e, `workflowId`);
	return typeof t == `string` && t.length > 0 ? t : void 0;
}
const rawCatalogModelProviderSchema = object({
	provider: string().min(1),
	providerModelId: string().min(1),
	contextWindowTokens: number().int().nonnegative().optional(),
	maxOutputTokens: number().int().nonnegative().optional()
}).passthrough();
const rawCatalogModelSchema = object({
	slug: string().min(1),
	providers: array(rawCatalogModelProviderSchema).min(1)
}).passthrough();
const modelCatalogResponseSchema = object({
	models: array(rawCatalogModelSchema),
	providerAliases: record(string(), string())
}).passthrough();
const modelCatalogCacheSchema = object({
	fetchedAt: string(),
	kind: literal(`eve-model-catalog-cache`),
	models: array(rawCatalogModelSchema),
	providerAliases: record(string(), string()),
	version: literal(2)
}).strict();
const modelMetadataSchema = object({
	fetchedAt: string().nullable(),
	kind: literal(`eve-model-metadata`),
	models: array(object({
		slug: string().min(1),
		providers: array(object({
			contextWindowTokens: number().int().positive(),
			maxOutputTokens: number().int().positive().optional(),
			provider: string().min(1),
			providerModelId: string().min(1)
		}).strict()).min(1)
	}).strict()),
	providerAliases: record(string(), string()),
	version: literal(1)
}).strict();
function parseModelMetadata(e) {
	return modelMetadataSchema.parse(e);
}
const codeWorkflows = eveGlobal(`eve.in-process.code-workflows`, () => /* @__PURE__ */ new Map());
function registerCodeWorkflow(e, t) {
	codeWorkflows.set(e, t);
}
function normalizeLegacyZodInputSchema(e) {
	let t = getStandardSchemaProperties(e);
	if (t === void 0 || t.vendor !== `zod` || readJsonSchemaEmitter(t, `input`) !== void 0) return e;
	let n = asSchema(e);
	let { $schema: r, ...i } = parseJsonObject(n.jsonSchema);
	return i;
}
function withTaskIdSchema(e) {
	return withOptionalStringProperty(e, {
		description: "Existing task id (from its \"Started task\" receipt or [Tasks] note) to continue; omit to start a new task.",
		name: "taskId"
	});
}
function withTaskIdInput(e) {
	let t = e.inputSchema;
	if (!isToolSchema(t)) throw Error(`Tool "${e.name}" has no input schema eve can add taskId to.`);
	let n = isAgentTool(e);
	let r = {
		...e,
		description: function(e, t) {
			let n = e.trimEnd();
			return n === `` ? t : `${n} ${t}`;
		}(e.description, n ? "Runs asynchronously as a task with no prior conversation context. Batch independent calls before waiting; pass taskId only to follow up with an existing agent, or omit to start a new one." : "Runs asynchronously as a task (start independent calls together). Pass taskId to send more input; omit to start a new task."),
		inputSchema: withTaskIdSchema(t)
	};
	return !n || e.label === !1 || e.label?.start !== void 0 ? r : {
		...r,
		label: {
			...e.label,
			start: (t) => function(e, t) {
				let n = typeof t == `object` && t ? t.message : void 0;
				let r = typeof n == `string` ? firstSentence(n) : void 0;
				return r === void 0 ? displayTitle(e) : e === "agent" ? r : `${displayTitle(e)}: ${r}`;
			}(e.name, t)
		}
	};
}
const agentToolServeWorkflowReference = { workflowId: `workflow//eve//agentToolServeWorkflow` };
function workflowIdForHandling(e) {
	if (e?.kind === `dispatch`) switch (e.target.kind) {
		case `workflow-tool-call`: return e.target.workflowId;
		case `remote-agent-call`:
		case `self-agent-call`:
		case `subagent-call`: return agentToolServeWorkflowReference.workflowId;
	}
}
function createWorkflowToolHarnessDefinition(e) {
	let t = entryPointOf(e.definition);
	return {
		...t === `serve` ? withTaskIdInput(e.definition) : t === `task` ? function(e) {
			let t = e.description?.trim();
			return t?.includes("Runs asynchronously as a task (start independent calls together).") ? e : {
				...e,
				description: t ? `${t}

Runs asynchronously as a task (start independent calls together).` : "Runs asynchronously as a task (start independent calls together)."
			};
		}(e.definition) : e.definition,
		execute: void 0,
		executeInput: e.executeInput,
		workflowId: e.workflowId
	};
}
function createPreparedWorkflowToolHarnessDefinition(e) {
	let t = workflowIdForHandling(e.behavior?.handling);
	if (t === void 0) throw Error(`Prepared tool "${e.name}" is not backed by a workflow.`);
	return createWorkflowToolHarnessDefinition({
		definition: {
			frameworkTool: e.kind !== `authored-tool` || e.owner.kind === `framework`,
			behavior: e.behavior,
			deferred: e.deferred,
			description: e.description,
			inputSchema: toInputSchema(e.inputSchema) ?? UNSPECIFIED_INPUT_SCHEMA,
			name: e.name,
			outputSchema: toOutputSchema(e.outputSchema),
			rootOnly: e.rootOnly,
			...e.kind === `authored-tool` && e.toModelOutput !== void 0 && { toModelOutput: e.toModelOutput },
			...e.kind === `authored-tool` && programFields(e.workflowProgram)
		},
		workflowId: t
	});
}
const WORKFLOW_PROGRAM_OPTIONS_SYMBOL = Symbol.for(`eve.workflow-program-options`);
function readWorkflowProgramOptions(e) {
	return typeof e != `object` || !e ? void 0 : programOf(registrationOf(e)) ?? e[WORKFLOW_PROGRAM_OPTIONS_SYMBOL] ?? e.workflowProgram;
}
function createWorkflowProgramExecuteInput(e, t) {
	let n = t?.js;
	if (typeof n != `string`) throw TypeError(`workflow requires a "js" string.`);
	return {
		js: n,
		maxSubagents: e.maxSubagents
	};
}
function lowerSelfAgentFrameworkTool(e, t, n, r) {
	if (!isObject(t)) return;
	let i = readToolBehavior(t);
	if (i?.handling?.kind !== `dispatch` || i.handling.action !== `self-agent`) return;
	let a = Reflect.get(t, `approval`);
	let o = Reflect.get(t, `description`);
	let s = Reflect.get(t, `deferred`);
	let c = Reflect.get(t, `inputSchema`);
	let l = Reflect.get(t, `label`);
	let u = Reflect.get(t, `outputSchema`);
	let d = Reflect.get(t, `toModelOutput`);
	return {
		...createPreparedWorkflowToolHarnessDefinition({
			behavior: {
				availability: i.availability,
				handling: {
					kind: `dispatch`,
					target: {
						kind: `self-agent-call`,
						nodeId: n.startsWith(`inline:`) ? "__root__" : n,
						subagentName: "agent"
					}
				}
			},
			deferred: s ?? (r?.deferSelfAgent === !0 || void 0),
			description: typeof o == `string` ? o : `Self-agent tool ${e}.`,
			inputSchema: serializeInputSchema(c) ?? null,
			kind: `authored-tool`,
			logicalPath: r?.logicalPath ?? `tools/${e}.ts`,
			name: e,
			outputSchema: u === void 0 ? void 0 : serializeOutputSchema(u),
			owner: {
				feature: `eve:defaults`,
				kind: `framework`
			},
			rootOnly: !0,
			sourceId: `framework:tools/${e}.ts`,
			...d !== void 0 && { toModelOutput: d }
		}),
		...a !== void 0 && { approval: a },
		availableInSubagents: !1,
		...l !== void 0 && { label: l }
	};
}
function staticToolsLayerFor(e) {
	if (e === void 0 || e.size === 0) return {
		id: `eve.tools`,
		label: `the agent's tools`
	};
	let t = toolEntries([...e.values()], `eve.tools`);
	return {
		id: `eve.tools`,
		label: `the agent's tools`,
		resolveTools: async (e, n) => {
			let r = await n();
			return {
				...r,
				entries: mergeToolEntries(r.entries, t)
			};
		},
		staticTools: t
	};
}
staticToolsLayerFor();
function toolLayerFor(e, t) {
	return toolsLayer(e, authoredEvaluate(e.evaluate), t);
}
function toolsLayer(e, t, n) {
	let r = `tool:${e.extensionNamespace ?? ``}:${e.slug}`;
	return { ...dynamicLayer({
		id: r,
		label: e.logicalPath
	}, (e) => t(e), {
		finalize: (t, r) => contributeTools(e, t, r, n),
		tools: (e, t, n) => {
			let i = Array.isArray(t?.value) ? t.value : [];
			let a = entryVersions(n.container, r);
			let o = t?.live ?? [];
			let s = o.length === 0 && n.where.metadataOnly === !0 && i.length > 0 ? new Map(i.map((e) => [e.name, {
				definition: e.provider === void 0 ? {
					...e.availableInSubagents === !1 && { availableInSubagents: !1 },
					...e.deferred === !0 && { deferred: !0 },
					description: e.description ?? ``,
					...e.endsTurn === !0 && { endsTurn: !0 },
					...e.frameworkTool === !0 && { frameworkTool: !0 },
					...e.interactionOnly === !0 && { interactionOnly: !0 },
					inputSchema: UNSPECIFIED_INPUT_SCHEMA,
					name: e.name,
					...e.rootOnly === !0 && { rootOnly: !0 },
					...e.startsTasks === !0 && { startsTasks: !0 },
					version: a(e),
					...e.workflowProgram !== void 0 && { workflowProgram: e.workflowProgram }
				} : webSearchHarnessToolDefinition(e.name, {
					...e.fallback !== void 0 && { fallback: e.fallback },
					provider: e.provider,
					...e.providerOptions !== void 0 && { providerOptions: e.providerOptions }
				}, { version: a(e) }),
				source: r
			}])) : new Map(o.map((e, t) => [e.name, {
				definition: {
					...e,
					version: a(i[t] ?? null)
				},
				source: r
			}]));
			return {
				...e,
				entries: mergeToolEntries(e.entries, s)
			};
		}
	}) };
}
function dynamicToolNames(e) {
	return slotsOf(e, `tool`).flatMap(({ slot: e }) => Array.isArray(e.value) ? e.value.map((e) => e.name) : []);
}
function toolEntries(e, t) {
	return new Map(e.map((e) => [e.name, t === void 0 ? { definition: e } : {
		definition: e,
		source: t
	}]));
}
const builtToolCache = /* @__PURE__ */ new WeakMap();
function contributeTools(e, t, n, r) {
	let i = r?.nodeId ?? n.get(SessionAgentKey)?.nodeId ?? "__root__";
	let a = r?.allowSelfAgent !== !1;
	let o = namedEntries(e, t, TOOLS).flatMap(({ entry: t, name: o }) => !a && function(e) {
		if (!isObject(e)) return !1;
		let t = readToolBehavior(e);
		return t?.handling?.kind === `dispatch` && t.handling.action === `self-agent`;
	}(t) ? [] : (function(e, t, n, r) {
		if (assertNotConnectionOwned({
			connectionNames: sessionConnectionNames(e),
			name: n,
			remedy: `Rename the map key.`,
			subject: `Dynamic tool`
		}), r !== void 0) {
			if (r.reservedWorkflowNames?.has(n) === !0) throw Error(`Dynamic tool "${n}" from "${t.logicalPath}" collides with the workflow tool or agent "${n}". Rename the map key.`);
			return;
		}
		let i = e.get(SessionAgentKey)?.roster({}).remote;
		if (i !== void 0 && (/* @__PURE__ */ new Set([...i.preparedTools.map((e) => e.name), ...i.dynamicResolvers.map((e) => e.name)])).has(n)) throw Error(`Dynamic tool "${n}" from "${t.logicalPath}" collides with the workflow tool or agent "${n}". Rename the map key.`);
	}(n, e, o, r), [{
		...function(e, t, n, r) {
			var i;
			let a = `${e.logicalPath}\0${t}\0${r}`;
			let o = builtToolCache.get(n);
			let s = o?.get(a);
			if (s !== void 0) return s;
			let c = function(e, t, n, r) {
				if (isWebSearchToolDefinition(n)) {
					let r = validateWebSearchSelectionWithOptions(n, `The defineDynamic() in "${e.logicalPath}" returned an invalid webSearch() tool "${t}":`);
					return webSearchHarnessToolDefinition(t, r);
				}
				let i = lowerSelfAgentFrameworkTool(t, n, r, { logicalPath: e.logicalPath });
				if (i !== void 0) return i;
				let a = n;
				let o = {
					approval: a.approval,
					availableInSubagents: a.availableInSubagents,
					deferred: a.deferred,
					description: a.description,
					endsTurn: a.endsTurn,
					frameworkTool: isFrameworkTool(a) || void 0,
					...isInteractionOnly(a) || isInteractionOnly(a.execute) ? { interactionOnly: !0 } : void 0,
					inputSchema: toInputSchema(normalizeLegacyZodInputSchema(a.inputSchema)),
					label: a.label,
					name: t,
					outputSchema: a.outputSchema === void 0 ? void 0 : toOutputSchema(a.outputSchema),
					toModelOutput: a.toModelOutput
				};
				let s = readWorkflowProgramOptions(a);
				if (isWorkflowToolDefinition(a) && s?.tools !== !0) {
					let { entryPoint: n, workflowId: r } = function(e, t, n) {
						if (Reflect.get(n, STATIC_ONLY_TOOL) === !0) throw Error(`The defineDynamic() in "${e.logicalPath}" returned eve's built-in workflow tool "${t}", which only works as a static tool. Export it from its own file under agent/tools/ instead.`);
						let [r] = readWorkflowToolEntryPoints(n);
						let i = r === void 0 ? void 0 : Reflect.get(n, r);
						let a = typeof i == `function` ? readWorkflowFunctionId(i) : void 0;
						if (a === void 0 && typeof i == `function` && process.env.EVE_DEV === `1` && (a = `code-workflow:${e.logicalPath}:${t}:${r}:${randomUUID()}`, Object.defineProperty(i, "workflowId", {
							configurable: !0,
							value: a
						}), registerCodeWorkflow(a, i)), r === void 0 || a === void 0) throw Error(`The defineDynamic() in "${e.logicalPath}" returned workflow tool "${t}" whose entry point isn't a compiled workflow. Declare it as a top-level async function that starts with "use workflow", and pass that function to defineWorkflowTool() as execute, task, or serve.`);
						if (Reflect.get(n, `endsTurn`) !== void 0 && r !== `execute`) throw Error(`The defineDynamic() in "${e.logicalPath}" returned workflow tool "${t}" with "endsTurn", which applies only to execute().`);
						return r === `serve` && assertNoOwnTaskIdInput(serializeInputSchema(normalizeLegacyZodInputSchema(Reflect.get(n, `inputSchema`))), `The defineDynamic() in "${e.logicalPath}" returned workflow tool "${t}" whose`), {
							entryPoint: r,
							workflowId: a
						};
					}(e, t, a);
					let i = a.availableInSubagents === !1 || void 0;
					return createWorkflowToolHarnessDefinition({
						definition: {
							...o,
							...programFields(s),
							...i === !0 && { rootOnly: !0 },
							behavior: {
								availability: i === !0 ? [`root-session`] : [],
								handling: {
									kind: `dispatch`,
									target: {
										entryPoint: n,
										kind: `workflow-tool-call`,
										workflowId: r
									}
								}
							}
						},
						...s !== void 0 && { executeInput: (e) => createWorkflowProgramExecuteInput(s, e) },
						workflowId: r
					});
				}
				let c = registrationOf(a);
				if (c !== void 0) return {
					...o,
					...liveRegistrationFields(c)
				};
				if (s?.tools === !0) return {
					...o,
					...programFields(s)
				};
				let l = readToolPrewarm(a);
				return {
					...o,
					execute: createToolExecuteWithAuth({
						execute: (e, t) => a.execute(e, t),
						scope: t
					}),
					...l !== void 0 && { prewarm: createToolPrewarmWithAuth({
						prewarm: l,
						scope: t
					}) }
				};
			}(e, t, n, r);
			let l = parseJsonValue((i = {
				description: c.description,
				inputSchema: serializeInputSchema(c.inputSchema),
				name: c.name
			}, c.outputSchema !== void 0 && (i.outputSchema = serializeOutputSchema(c.outputSchema)), c.deferred === !0 && (i.deferred = !0), c.endsTurn === !0 && (i.endsTurn = !0), c.availableInSubagents === !1 && (i.availableInSubagents = !1), c.frameworkTool === !0 && (i.frameworkTool = !0), c.interactionOnly === !0 && (i.interactionOnly = !0), c.rootOnly === !0 && (i.rootOnly = !0), startsTasks(c) && (i.startsTasks = !0), c.workflowProgram !== void 0 && (i.workflowProgram = {
				maxSubagents: c.workflowProgram.maxSubagents,
				...c.workflowProgram.tools === !0 && { tools: !0 },
				...c.workflowProgram.exclude !== void 0 && { exclude: [...c.workflowProgram.exclude] }
			}), c.behavior?.handling?.kind === `provider-tool` && (i.provider = c.behavior.handling.provider, c.behavior.handling.fallback !== void 0 && (i.fallback = c.behavior.handling.fallback), c.behavior.handling.providerOptions !== void 0 && (i.providerOptions = parseJsonObject(c.behavior.handling.providerOptions))), i));
			let u = canonicalJson(l);
			let d = [l];
			let f = {
				canonicalDecl: u,
				declaration: l,
				slotDigest: digestCanonicalList([u]),
				slotValue: d,
				tool: c
			};
			return o === void 0 && builtToolCache.set(n, o = /* @__PURE__ */ new Map()), o.size >= 16 && o.delete(o.keys().next().value), o.set(a, f), f;
		}(e, o, t, i),
		entry: t,
		name: o
	}]));
	if (o.length === 0) return { value: null };
	let s = r === void 0 ? new Set(Object.keys(n.get(SessionAgentKey)?.config?.tools ?? {})) : r.staticToolNames;
	for (let { entry: t, name: n } of o) s?.has(n) !== !0 && registerDynamicDefinitionSource(t, {
		kind: `tool`,
		logicalPath: e.logicalPath,
		name: n
	});
	if (o.length === 1) {
		let e = o[0];
		return {
			digest: e.slotDigest,
			live: [e.tool],
			value: e.slotValue
		};
	}
	return {
		digest: digestCanonicalList(o.map(({ canonicalDecl: e }) => e)),
		live: o.map(({ tool: e }) => e),
		value: o.map(({ declaration: e }) => e)
	};
}
const TOOLS = {
	is: (e) => isBrandedToolEntry(e) || isWebSearchToolDefinition(e),
	made: `defineTool() or webSearch()`,
	noun: `tool`,
	pattern: TOOL_SLUG_PATTERN,
	qualifiedPattern: TOOL_SLUG_PATTERN,
	rule: "Expected ASCII letters, digits, underscores, and dashes only, starting with a letter, up to 64 characters."
};
function createRuntimeSession(e = `test-session`) {
	return {
		agentCache: /* @__PURE__ */ new Map(),
		agentCacheKeyBySourceKey: /* @__PURE__ */ new Map(),
		materializedSources: /* @__PURE__ */ new Map(),
		compiledArtifacts: null,
		describedAgents: /* @__PURE__ */ new Map(),
		id: e,
		skillFiles: null
	};
}
function setRuntimeSessionCompiledArtifacts(e, t) {
	let n = e.compiledArtifacts;
	n !== null && function(e, t) {
		let n = e.metadata?.discovery.sourceGraphHash;
		let r = t.metadata?.discovery.sourceGraphHash;
		return n && r ? n === r && JSON.stringify(e.sandboxPreparedArtifacts) === JSON.stringify(t.sandboxPreparedArtifacts) : e.agentConfig === t.agentConfig && e.agentEntry === t.agentEntry && e.loadAgentEntry === t.loadAgentEntry && e.loadRootChannels === t.loadRootChannels && e.hostMetadata === t.hostMetadata && e.metadata === t.metadata;
	}(n, t) || (e.agentCache.clear(), e.agentCacheKeyBySourceKey.clear(), e.materializedSources.clear(), e.describedAgents.clear()), e.compiledArtifacts = t;
}
const runtimeSessionState = eveGlobal(`eve.runtime-session`, () => ({
	defaultSession: void 0,
	storage: new AsyncLocalStorage()
}));
function getActiveRuntimeSession() {
	return runtimeSessionState.storage.getStore() ?? (runtimeSessionState.defaultSession ??= createRuntimeSession(`process-default`), runtimeSessionState.defaultSession);
}
const MOUNTED_HOST_SCHEDULE = Symbol.for(`eve:mounted-host-schedule-collection`);
function markMountedHostScheduleCollection(e) {
	Object.defineProperty(e, MOUNTED_HOST_SCHEDULE, {
		configurable: !0,
		enumerable: !1,
		value: !0
	});
}
function ensureScheduleStamped(e, t, n, r) {
	MOUNTED_HOST_SCHEDULE in e || stampScheduleCollectionSource(e, {
		application: t,
		collection: n,
		logicalPath: `schedules/${r}.ts`,
		sourceId: `schedules/${r}.ts`
	});
}
function assertScheduleCollectionNameAvailable(e, t, n) {
	if (n.has(t.name)) throw Error(`Schedule collection "${t.logicalPath}" and schedule "schedules/${t.name}.ts" both resolve to the name "${t.name}". Set a different "id" on the collection, or rename one of the files.`);
	for (let n of e) {
		if (n.name === t.name) throw Error(`Schedule collections "${n.logicalPath}" and "${t.logicalPath}" both resolve to the name "${t.name}". Set a different "id" on one of them, or rename its file.`);
		let e = scheduleCollectionToolSlot(t);
		if (scheduleCollectionToolSlot(n) === e && (t.namedScope === void 0 || n.namedScope?.definition !== t.namedScope.definition || n.sourceId !== t.sourceId)) throw Error(`Schedule collections "${n.logicalPath}" ("${n.name}") and "${t.logicalPath}" ("${t.name}") both name their tools "${e}". Set a different "id" on one of them, or rename its file.`);
	}
}
function resolveInlineScheduleCollections(e, t) {
	if (e === void 0) return [];
	let n = new Set(Object.entries(e).filter(([, e]) => typeof e == `object` && !!e && !isScheduleCollectionDefinition(e) && typeof e.cron == `string`).map(([e]) => e));
	let r = [];
	for (let [i, a] of Object.entries(e)) {
		if (!isScheduleCollectionDefinition(a)) continue;
		let e = a;
		let o = e.id ?? i;
		ensureScheduleStamped(e, t, o, i);
		let s = e.tool !== !1;
		let c = {
			application: t,
			exportName: `default`,
			kind: `schedules`,
			logicalPath: `schedules/${i}.ts`,
			sourceId: `inline:${t}:schedules:${i}`,
			sourceKind: `module`
		};
		if (e.scopes !== void 0) for (let [a, l] of Object.entries(e.scopes)) {
			let u = namedScopeDefinition(e, a);
			let d = namedScopeCollectionName(o, a, l);
			ensureScheduleStamped(u, t, d, i);
			let f = {
				...c,
				definition: u,
				name: d,
				namedScope: {
					definition: o,
					...typeof l != `function` && l.description !== void 0 && { description: l.description },
					name: a
				},
				...s && { offersTools: !0 }
			};
			assertScheduleCollectionNameAvailable(r, f, n), r.push(f);
		}
		else {
			let t = {
				...c,
				definition: e,
				name: o,
				...s && { offersTools: !0 }
			};
			assertScheduleCollectionNameAvailable(r, t, n), r.push(t);
		}
	}
	return r;
}
function scheduleToolsLayers(e, t) {
	let n = /* @__PURE__ */ new Map();
	let r = [];
	for (let i of e) {
		let e = scheduleCollectionToolSlot(i);
		let a = {
			logicalPath: `tools/${e}.ts`,
			slug: e
		};
		if (i.namedScope === void 0) {
			r.push(toolsLayer(a, async () => {
				let { scheduleCollectionTools: e } = await import("./_57.mjs");
				return e(i.definition, i.name);
			}, t));
			continue;
		}
		let o = n.get(e);
		if (o !== void 0) {
			o.push(i);
			continue;
		}
		let s = [i];
		n.set(e, s), r.push(toolsLayer(a, async () => {
			let { scheduleScopesTools: t } = await import("./_57.mjs");
			return t(s.map((e) => ({
				collection: e.name,
				definition: e.definition,
				description: e.namedScope.description,
				scope: e.namedScope.name
			})), e);
		}, t));
	}
	return r;
}
function mapStrings(e, t, n) {
	return typeof e == `string` ? t(e, n) : Array.isArray(e) ? e.map((e) => mapStrings(e, t, n)) : typeof e == `object` && e ? Object.fromEntries(Object.entries(e).map(([e, n]) => [e, mapStrings(n, t, e)])) : e;
}
function resolveAppRootPaths(e, t) {
	return mapStrings(e, (e) => e.startsWith(`eve-app-root:`) ? resolve(t, e.slice(13)) : e);
}
var LoadAgentEntryError = class extends Error {
	agentEntryPath;
	constructor(e, t) {
		super(e), this.name = `LoadAgentEntryError`, t !== void 0 && (this.agentEntryPath = t);
	}
};
var CompileMetadataVersionMismatchError = class extends Error {
	constructor(e) {
		super(e), this.name = `CompileMetadataVersionMismatchError`;
	}
};
const EMPTY_MODEL_METADATA = {
	fetchedAt: null,
	kind: `eve-model-metadata`,
	models: [],
	providerAliases: {},
	version: 1
};
const createBundledRuntimeCompiledArtifactsSource = (e, t = {}) => ({
	kind: `bundled`,
	...t.agentId !== void 0 && { agentId: t.agentId },
	...e !== void 0 && { sandboxScope: e }
});
const createDiskRuntimeCompiledArtifactsSource = (e, t = {}) => ({
	appRoot: e,
	kind: `disk`,
	...t.agentId !== void 0 && { agentId: t.agentId },
	...t.sandboxAppRoot !== void 0 && { sandboxAppRoot: t.sandboxAppRoot },
	...t.sandboxScope !== void 0 && { sandboxScope: t.sandboxScope }
});
const createMemoryRuntimeCompiledArtifactsSource = (e) => ({
	...e,
	kind: `memory`
});
const getRuntimeCompiledArtifactsSandboxAppRoot = (e) => e.kind === `disk` || e.kind === `memory` ? e.sandboxAppRoot ?? e.appRoot : void 0;
function getRuntimeCompiledArtifactsCacheKey(e) {
	let t = e.agentId === void 0 ? `` : `:agent=${encodeURIComponent(e.agentId)}`;
	if (e.kind === `memory`) return `memory:${e.id}${t}`;
	if (e.kind !== `disk`) return `bundled${t}`;
	let n = `disk:${e.appRoot}${t}`;
	return e.scheduleCollectionsSource === void 0 ? n : `${n}:schedules=${getRuntimeCompiledArtifactsCacheKey(e.scheduleCollectionsSource)}`;
}
function resolveRuntimeCompilerArtifactPaths(e, t) {
	let n = resolve(e);
	let r = t === void 0 ? join(n, `.eve`) : resolve(t);
	let i = join(r, `discovery`);
	let a = join(r, `compile`);
	return {
		agentEntryPath: join(a, `agent-entry.mjs`),
		appRoot: n,
		compileDirectoryPath: a,
		compileMetadataPath: join(a, `compile-metadata.json`),
		diagnosticsPath: join(i, `diagnostics.json`),
		discoveryDirectoryPath: i,
		discoveryManifestPath: join(i, `agent-discovery-manifest.json`),
		modelMetadataPath: join(a, `model-metadata.json`),
		sandboxPreparedArtifactsPath: join(a, `sandbox-prepared-artifacts.json`)
	};
}
const installBundledCompiledArtifacts = (e) => setRuntimeSessionCompiledArtifacts(getActiveRuntimeSession(), { ...e });
const readBundledCompiledArtifacts = () => getActiveRuntimeSession().compiledArtifacts;
const OVERRIDE_KEY = Symbol.for(`eve.compiledArtifactsOverride`);
const readCompiledArtifactsOverride = () => globalThis[OVERRIDE_KEY];
async function materializeCompiledArtifactsSource(e) {
	if (e.kind !== `disk` || e.materializationRef === void 0) return e;
	let { materializedSources: t } = getActiveRuntimeSession();
	let n = `${e.materializationRef}|${getRuntimeCompiledArtifactsCacheKey(e)}`;
	let r = t.get(n);
	if (r !== void 0) return r;
	let i = (async () => {
		let t = readCompiledArtifactsOverride();
		if (t === void 0) throw Error(`Compiled artifacts "${e.materializationRef}" need a materializer, but none is installed.`);
		let n = await t.materialize({
			...e,
			materializationRef: e.materializationRef
		}) ?? e;
		let r = n.sandboxScope ?? e.sandboxScope;
		let i = n.scheduleCollectionsSource ?? e.scheduleCollectionsSource;
		let a = {
			...n,
			...r !== void 0 && { sandboxScope: r },
			...i !== void 0 && { scheduleCollectionsSource: i },
			...e.agentId !== void 0 && { agentId: e.agentId }
		};
		return a.scheduleCollectionsSource !== void 0 || readBundledCompiledArtifacts() === null ? a : {
			...a,
			scheduleCollectionsSource: createBundledRuntimeCompiledArtifactsSource(a.sandboxScope)
		};
	})();
	return t.set(n, i), i.catch(() => {
		t.get(n) === i && t.delete(n);
	}), i;
}
async function loadStaticAgentEntry(e) {
	let t = e.compiledArtifactsSource;
	if (t.kind === `memory`) return {
		agentConfig: t.agentConfig,
		agentName: t.agentConfig.name ?? t.hostMetadata?.agentName ?? t.id,
		hostMetadata: t.hostMetadata
	};
	if (t.kind === `disk`) {
		let n = resolveRuntimeCompilerArtifactPaths(t.appRoot).agentEntryPath;
		try {
			let r = e.importAgentEntry === void 0 ? await stat(n) : null;
			let i = await (e.importAgentEntry?.(n) ?? import(`${createFileImportSpecifier(n)}?m=${Math.floor(r.mtimeMs).toString(36)}`));
			if (assertBundleFormatVersion(i.bundleFormatVersion, n), i.bundleFormatVersion === void 0) throw new IncompatibleBundleFormatError({
				actualVersion: i.bundleFormatVersion,
				bundlePath: n
			});
			if (typeof i.createAgentEntry == `function`) return assertStaticAgentEntry(i.createAgentEntry(resolveAppRootPaths(i.agentEntryData, t.appRoot)), n);
			if (i.agentConfig !== void 0 && i.hostMetadata !== void 0) {
				let e = resolveAppRootPaths(i.hostMetadata, t.appRoot);
				return assertStaticAgentEntry({
					agentConfig: i.agentConfig,
					agentName: i.agentConfig.name ?? e.agentName,
					hostMetadata: e
				}, n);
			}
			throw new IncompatibleBundleFormatError({
				actualVersion: i.bundleFormatVersion,
				bundlePath: n
			});
		} catch (e) {
			throw e instanceof LoadAgentEntryError || e instanceof IncompatibleBundleFormatError ? e : new LoadAgentEntryError(e instanceof Error ? e.message : `Unknown compiled artifact load failure.`, n);
		}
	}
	let n = readBundledCompiledArtifacts();
	if (n?.agentEntry !== void 0) return assertStaticAgentEntry(n.agentEntry, `bundled agent entry`);
	if (n?.loadAgentEntry !== void 0) return assertStaticAgentEntry(await n.loadAgentEntry(), `bundled agent entry`);
	if (n?.agentConfig !== void 0 && n.hostMetadata !== void 0) return {
		agentConfig: n.agentConfig,
		agentName: n.agentConfig.name ?? n.hostMetadata.agentName,
		hostMetadata: n.hostMetadata
	};
	throw new LoadAgentEntryError(`Compiled agent entry is unavailable without an app root or bundled compiled artifacts.`, `bundled agent entry`);
}
async function loadHostMetadata(e) {
	let t = e.compiledArtifactsSource;
	if (t.kind === `memory` && t.hostMetadata !== void 0) return t.hostMetadata;
	if (t.kind === `bundled`) {
		let e = readBundledCompiledArtifacts();
		let t = e?.hostMetadata ?? e?.agentEntry?.hostMetadata;
		if (t !== void 0) return t;
		throw new LoadAgentEntryError(`Compiled host metadata is unavailable without bundled compiled artifacts.`, `bundled agent entry`);
	}
	return (await loadStaticAgentEntry(e)).hostMetadata;
}
async function loadModelMetadata(e) {
	if (e.kind === `memory`) return e.modelMetadata;
	if (e.kind === `bundled`) return readBundledCompiledArtifacts()?.modelMetadata ?? EMPTY_MODEL_METADATA;
	let t = resolveRuntimeCompilerArtifactPaths(e.appRoot).modelMetadataPath;
	try {
		return parseModelMetadata(JSON.parse(await readFile(t, `utf8`)));
	} catch (e) {
		throw e instanceof Error && `code` in e && e.code === `ENOENT` ? Error(`The compiled artifacts have no model metadata at "${t}". Rebuild with \`eve build\`, or restart \`eve dev\`.`, { cause: e }) : e;
	}
}
async function loadCompileMetadata(e) {
	let t = e.compiledArtifactsSource;
	if (t.kind === `memory`) return t.metadata;
	if (t.kind === `bundled`) return readBundledCompiledArtifacts()?.metadata ?? null;
	let n = resolveRuntimeCompilerArtifactPaths(t.appRoot).compileMetadataPath;
	try {
		let e = JSON.parse(await readFile(n, `utf8`));
		if (e.kind !== "eve-compile-metadata" || e.version !== 7) throw new CompileMetadataVersionMismatchError(`Unsupported compile metadata format at "${n}". Rebuild with \`eve build\`.`);
		return e.bundleFormatVersion !== void 0 && assertBundleFormatVersion(e.bundleFormatVersion, n), e;
	} catch (e) {
		if (e instanceof CompileMetadataVersionMismatchError || e instanceof IncompatibleBundleFormatError) throw e;
		return null;
	}
}
async function resolveRuntimeCompiledArtifactsVersionedCacheKey(e) {
	let t = getRuntimeCompiledArtifactsCacheKey(e);
	let n = ``;
	if (e.kind === `disk`) try {
		n = `:mtime-${Math.floor((await stat(resolveRuntimeCompilerArtifactPaths(e.appRoot).compileMetadataPath)).mtimeMs).toString(36)}`;
	} catch {}
	let r = (await loadCompileMetadata({ compiledArtifactsSource: e }))?.discovery.sourceGraphHash;
	let i = r ? `${t}:${r}${n}` : `${t}${n}`;
	return e.kind === `disk` && e.scheduleCollectionsSource !== void 0 ? `${i}:host-version=${await resolveRuntimeCompiledArtifactsVersionedCacheKey(e.scheduleCollectionsSource)}` : i;
}
function scheduleCollectionNameOf(e, t) {
	let n = Reflect.get(t, `id`);
	return typeof n == `string` && n.length > 0 ? n : e;
}
function stampSchedules(e, t) {
	for (let [n, r] of Object.entries(e ?? {})) typeof r == `object` && r && stampScheduleCollectionSource(r, {
		application: t,
		collection: scheduleCollectionNameOf(n, r),
		logicalPath: `schedules/${n}.ts`,
		sourceId: `schedules/${n}.ts`
	});
}
async function resolveSessionAgentFromSource(e) {
	let t = await materializeCompiledArtifactsSource(e.compiledArtifactsSource);
	let n = getActiveRuntimeSession();
	let r = e.dynamicSubagentAgentConfig === void 0;
	let i = `${getRuntimeCompiledArtifactsCacheKey(t)}::${e.nodeId ?? ``}`;
	let a = await resolveRuntimeCompiledArtifactsVersionedCacheKey(t);
	let o = `${a}::${e.nodeId ?? ``}`;
	if (r) {
		let e = n.agentCache.get(o);
		if (e !== void 0) return await e;
		let t = n.agentCacheKeyBySourceKey.get(i);
		t !== void 0 && t !== o && n.agentCache.delete(t);
	}
	let s = (async () => {
		let [{ sessionAgentFromConfig: n }, r] = await Promise.all([import("./_27.mjs"), loadStaticAgentEntry({ compiledArtifactsSource: t })]);
		let i = r.agentConfig;
		if (stampSchedules(i.schedules, r.agentName), t.kind === `disk` && t.scheduleCollectionsSource !== void 0) {
			if (t.scheduleCollectionsSource.kind === `disk` && t.scheduleCollectionsSource.scheduleCollectionsSource !== void 0) throw Error(`A scheduleCollectionsSource cannot itself name a scheduleCollectionsSource.`);
			let e = await loadStaticAgentEntry({ compiledArtifactsSource: t.scheduleCollectionsSource });
			if (stampSchedules(e.agentConfig.schedules, e.agentName), i.schedules !== void 0) {
				let t = e.agentConfig.schedules ?? {};
				let n = {};
				for (let r of Object.keys(i.schedules)) {
					let i = t[r];
					if (i !== void 0) {
						if (typeof i == `object` && i) {
							let t = { ...i };
							stampScheduleCollectionSource(t, {
								application: e.agentName,
								collection: scheduleCollectionNameOf(r, t),
								logicalPath: `schedules/${r}.ts`,
								sourceId: `schedules/${r}.ts`
							}), markMountedHostScheduleCollection(t), n[r] = t;
						} else n[r] = i;
					}
				}
				i = {
					...i,
					schedules: n
				};
			}
		}
		let o = process.env.VERCEL_DEPLOYMENT_ID?.trim();
		let s = getRuntimeCompiledArtifactsSandboxAppRoot(t) ?? r.hostMetadata?.appRoot;
		let c = e.nodeId === void 0 || e.nodeId === "__root__";
		return n(i, {
			...s !== void 0 && { appRoot: s },
			compiledArtifactsSource: t,
			...e.dynamicSubagentAgentConfig !== void 0 && { dynamicSubagentAgentConfig: e.dynamicSubagentAgentConfig },
			...r.hostMetadata !== void 0 && { hostMetadata: r.hostMetadata },
			id: t.agentId ?? i.id ?? r.agentName,
			modelMetadata: () => loadModelMetadata(t),
			...c && { name: i.name ?? r.agentName },
			...e.nodeId !== void 0 && { nodeId: e.nodeId },
			...t.kind !== `disk` && { preparedArtifacts: () => t.kind === `memory` ? t.sandboxPreparedArtifacts ?? null : readBundledCompiledArtifacts()?.sandboxPreparedArtifacts ?? null },
			revision: o ? `deployment:${o}` : a
		});
	})();
	return r && (n.agentCache.set(o, s), n.agentCacheKeyBySourceKey.set(i, o), s.catch(() => {
		n.agentCache.get(o) === s && n.agentCache.delete(o);
	})), await s;
}
function assertStaticAgentEntry(e, t) {
	if (typeof e == `object` && e && typeof e.agentName == `string` && typeof e.agentConfig == `object` && e.agentConfig !== null && typeof e.hostMetadata == `object` && e.hostMetadata !== null) return e;
	throw new LoadAgentEntryError(`Expected "${t}" to export a valid compiled eve agent entry.`, t);
}
function createFileImportSpecifier(e) {
	let t = e.replaceAll(`\\`, `/`);
	return /^[A-Za-z]:\//.test(t) ? `file:///${encodeURI(t)}` : t.startsWith(`/`) ? `file://${encodeURI(t)}` : t;
}
export { CompileMetadataVersionMismatchError, EMPTY_MODEL_METADATA, LoadAgentEntryError, createBundledRuntimeCompiledArtifactsSource, createDiskRuntimeCompiledArtifactsSource, createMemoryRuntimeCompiledArtifactsSource, createPreparedWorkflowToolHarnessDefinition, createWorkflowProgramExecuteInput, createWorkflowToolHarnessDefinition, dynamicToolNames, getActiveRuntimeSession, getRuntimeCompiledArtifactsCacheKey, getRuntimeCompiledArtifactsSandboxAppRoot, installBundledCompiledArtifacts, loadCompileMetadata, loadHostMetadata, loadModelMetadata, loadStaticAgentEntry, lowerSelfAgentFrameworkTool, materializeCompiledArtifactsSource, modelCatalogCacheSchema, modelCatalogResponseSchema, readBundledCompiledArtifacts, readCompiledArtifactsOverride, readWorkflowFunctionId, readWorkflowProgramOptions, registerCodeWorkflow, resolveInlineScheduleCollections, resolveRuntimeCompiledArtifactsVersionedCacheKey, resolveRuntimeCompilerArtifactPaths, resolveSessionAgentFromSource, scheduleToolsLayers, staticToolsLayerFor, toolLayerFor, toolsLayer, workflowIdForHandling };
