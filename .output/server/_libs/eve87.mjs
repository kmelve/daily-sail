import { EMPTY_TOOL_DIRECTORY, HARNESS_STAGE, SECTION_ORDER, STAGED_STATE_UNSET, activeStagedStateWrites, activeStagesOf, buildCoreStepCatalog, combineApproval, coreToolDefinition, defineHarness, hasStage, isAsyncIterable, isDefinedModel, isInReadOnlyState, isProgramTool, matchesDirectoryFilter, normalizeToolModelOutput, readOnlyStateStage, resolveHarnessMount, section, skillTarget, stackOf, stagesOf, toAiSdkMessages, withAgentApproval, withAgentApprovalOnEntries } from "./eve37.mjs";
import { activeAlsContext, contextScopeValue, contextStorage, loadContext, readActiveContextKey, updateActiveVirtualContext, withContextScopeValue } from "./eve6.mjs";
import { ContextKey } from "./eve2.mjs";
import { ConnectionRegistryKey, DynamicSkillSandboxKey, DynamicSubagentAgentConfigKey, HistoryStateKey, SandboxKey, SessionKey, ToolStubsKey } from "./eve4.mjs";
import { normalizeApprovalStatus, resolveApprovalPolicy } from "./eve47.mjs";
import { closestNames, compareCodeUnits, connectionToolName } from "./eve114.mjs";
import { SKILL_NAME_PATTERN, authoredEvaluate, createWorkspaceHarness, dynamicConnectionVersions, dynamicLayer, instructionsLayerFor, isDynamicModelDefinition, mergeSkills, namedEntries, slotsOf } from "./eve134.mjs";
import { SEARCHABLE_SKILL_DESCRIPTION, SEARCH_INPUT_SCHEMA, SEARCH_LABEL, buildRouteTool, callToolDescription, candidatesToDirectoryResults, completeConnectionSignIn, connectionEntry, connectionSignInEntry, defineCatalogCallTool, guardSchema, listToolMetadata, programEntry, programOutputNote, searchDescription, searchDirectoryCatalog, skillCandidate } from "./eve95.mjs";
import { defineJsonSchema, toInputSchema } from "./eve52.mjs";
import { DYNAMIC_SENTINEL, FRAMEWORK_TOOL, TOOL_BRAND, hasDynamicSentinel } from "./eve53.mjs";
import { snapshotValue } from "./eve26.mjs";
import { SessionAgentKey, isConnectionAuthorizationRequiredError } from "./eve94.mjs";
import { isObject } from "./eve19.mjs";
import { resolveSandboxSkillRoot, resolveSandboxSkillWritePath } from "./eve153.mjs";
import { defineTool, registerStaticToolSource } from "./eve86.mjs";
import { FINAL_REPLY_TASK_SYSTEM_BLOCK, TASK_SYSTEM_BLOCK, renderTaskCancelResult, renderTaskWaitResult, renderTasksNote, renderUnknownCancelTaskError } from "./eve65.mjs";
import { defineResumableTool } from "./eve69.mjs";
import { sessionTables } from "./eve63.mjs";
import { announcementDigest, definedFields } from "./eve35.mjs";
import { parseJsonValue } from "./eve25.mjs";
import { sha256BytesHex } from "./eve59.mjs";
import { lowerPortableTool } from "./eve119.mjs";
import { isWebSearchToolDefinition } from "./eve54.mjs";
function assertDynamicFunction(e, t) {
	if (typeof e != `function`) throw typeof e == `object` && e && `events` in e ? Error(`${t} takes a function of the session, not an events map: defineDynamic(async (ctx) => value). Key work that should run once per session, turn, or tenant with ctx.memo(key, fn).`) : Error(`${t} takes a function: defineDynamic(async (ctx) => value).`);
}
function isDynamicSentinel(e) {
	return hasDynamicSentinel(e);
}
function dynamicEvaluate(e) {
	return e[DYNAMIC_SENTINEL];
}
function assertDynamicSentinelKeys(e, t) {
	assertDynamicFunction(dynamicEvaluate(e), `${t} defineDynamic()`);
	let n = Object.keys(e);
	if (n.length > 0) throw Error(`${t} defineDynamic() takes only a function; unknown key(s): ${n.join(`, `)}. Packaging configuration such as build.externalDependencies belongs on the root agent.ts.`);
}
const WORKFLOW_STEP = Symbol.for(`eve.workflowStep`);
function runOutsideWorkflowStep(e) {
	return isInWorkflowStep() ? withContextScopeValue(WORKFLOW_STEP, !1, e) : e();
}
function isInWorkflowStep() {
	return contextScopeValue(WORKFLOW_STEP) === !0;
}
const RESERVED_STATE_NAME_PREFIXES = [`eve.`, `eve:mount.`];
function defineState(e, t) {
	let n = RESERVED_STATE_NAME_PREFIXES.find((t) => e.startsWith(t));
	if (n !== void 0) throw Error(`defineState() name "${e}" uses the reserved "${n}" prefix. Use an application-owned namespace instead.`);
	return createStateHandle(e, t);
}
function mountedStateKeyName(e, t) {
	return `eve:mount.v1:${encodeURIComponent(e)}:${encodeURIComponent(t)}`;
}
function createStateHandle(e, t) {
	let n = new ContextKey(e);
	return {
		get() {
			let e = loadStateContext();
			if (isInReadOnlyState()) return e.has(n) ? snapshotValue(e.require(n)) : t();
			let r = activeStagedStateWrites();
			if (r !== void 0) {
				let i = r.get(n.name);
				if (i !== void 0) return i.view;
				if (e.has(n)) return snapshotValue(e.require(n));
				let a = t();
				return r.set(n.name, {
					base: STAGED_STATE_UNSET,
					initialized: { value: a },
					key: n,
					updates: [],
					view: a
				}), a;
			}
			return editableState(e, n, t);
		},
		update(e) {
			let r = readOnlyStateStage();
			if (r !== void 0) throw Error(r === `on` ? `defineState() update() is unavailable inside defineHarness({ on }) event handlers. Event handlers are read-only observers; update state inside tools or harness hooks instead.` : `defineState() update() is unavailable inside defineHarness({ ${r} }). This stage is read-only; update state inside tools, turnContext, compact, call, or next instead.`);
			let i = loadStateContext();
			let a = activeStagedStateWrites();
			if (a !== void 0) {
				let r = function(e, t, n, r) {
					let i = t.get(n.name);
					if (i !== void 0) return i;
					if (e.has(n)) {
						let r = e.require(n);
						let i = {
							base: snapshotValue(r),
							key: n,
							updates: [],
							view: snapshotValue(r)
						};
						return t.set(n.name, i), i;
					}
					let a = r();
					let o = {
						base: STAGED_STATE_UNSET,
						initialized: { value: a },
						key: n,
						updates: [],
						view: a
					};
					return t.set(n.name, o), o;
				}(i, a, n, t);
				let o = e(snapshotValue(r.view));
				r.updates.push(e), r.view = o;
				return;
			}
			let o = editableState(i, n, t);
			i.set(n, e(o));
		}
	};
}
function editableState(e, t, n) {
	let r = e.ensure(t, n);
	return typeof r == `object` && r && Object.isFrozen(r) ? e.set(t, snapshotValue(r)) : r;
}
function loadStateContext() {
	if (isInWorkflowStep()) throw Object.assign(Error(`defineState() get() and update() are unavailable inside a "use step" function. State belongs to the calling session, and the step runs in the workflow tool's own run, so eve can't read or save it there. Return the value from the tool, then update state in a "call.settled" hook that reads the output from call(ctx.view, event.data.callId).`), { fatal: !0 });
	return loadContext();
}
const DEFINITION_KEY = Symbol.for(`eve.definition-source-key`);
const stepLifecycles = /* @__PURE__ */ new WeakMap();
function bindCoreAgentStepLifecycle(e, t) {
	return t !== void 0 && stepLifecycles.set(e, t), e;
}
const CORE_TASK_WAIT_TOOL_NAME = "eve__task_wait";
const CORE_TASK_CANCEL_TOOL_NAME = "eve__task_cancel";
function assembleCoreAgent(e, t) {
	let { approval: n, compaction: r, eagerToolExecution: i, harness: a, instructions: o, limits: s, model: c, modelContextWindowTokens: l, modelOptions: u, name: d, nodeId: f, postLayers: p = [], preLayers: m = [], reasoning: h, resolveModel: g, tools: _ } = e;
	let v = e.id ?? d ?? `agent`;
	let y = typeof c == `string` ? c : typeof c == `object` && c && `modelId` in c ? String(c.modelId) : `custom-model`;
	let b = definedFields({
		...u,
		contextWindowTokens: l,
		id: y,
		reasoning: h
	});
	let x = /* @__PURE__ */ new Map();
	for (let [e, t] of Object.entries(_ ?? {})) x.set(e, coreToolDefinition(e, t)), Object.isExtensible(t) && !(DEFINITION_KEY in t) && Object.defineProperty(t, DEFINITION_KEY, {
		configurable: !0,
		value: `tool:${JSON.stringify([e, t.description])}`
	});
	let { harness: S, replaceDefaults: C } = resolveHarnessMount(a);
	let w = stackOf([...S === void 0 ? [] : [{
		harness: S,
		label: v
	}], ...t?.implicitHarness ? [{
		harness: t.implicitHarness,
		implicit: !0,
		label: `eve`
	}] : []], void 0, { replaceDefaults: C });
	let T = o === void 0 ? [] : typeof o == `string` ? [o] : [...o];
	let E = new Map([...x].map(([e, t]) => [e, {
		definition: t,
		source: `eve.tools`
	}]));
	let D = [
		{
			id: `eve.tools`,
			label: `agent tools`,
			resolveTools: async (e, t) => {
				let n = await t();
				let r = new Map(n.entries);
				for (let [e, t] of E) r.set(e, t);
				return {
					...n,
					entries: r
				};
			},
			staticTools: E
		},
		...t?.extraBaseLayers ?? [],
		...T.length > 0 ? [{
			id: `core.instructions`,
			label: `core#instructions`,
			resolveSystem: async (e, t) => [...await t(), ...T.map((e, t) => section(`core.instructions.${t}`, e, { order: SECTION_ORDER.instructions + t }))]
		}] : [],
		{
			id: `core.model`,
			label: `core#model`,
			resolveModel: async (e, t) => {
				if (e.where.model?.purpose === `compaction`) {
					let n = e.container.get(DynamicSubagentAgentConfigKey)?.compaction?.model;
					return n === void 0 ? await t() ?? (r?.model === void 0 ? void 0 : { reference: r.model }) : { reference: n };
				}
				let n = await t();
				return n === void 0 ? c === void 0 ? void 0 : typeof c == `string` ? { reference: b } : {
					model: c,
					reference: b
				} : n;
			}
		}
	];
	let O = w.activeStages;
	for (let e of [
		...m,
		...t?.extraBaseLayers ?? [],
		...p
	]) e.definition && (O |= stagesOf(e.definition));
	let k = {
		activeStages: O,
		...t?.hitl !== void 0 && { hitl: t.hitl },
		layers: [
			...m,
			...n && t?.approvalLayer ? [t.approvalLayer(n)] : [],
			...w.layers,
			...D,
			...p
		],
		naked: w.naked
	};
	let A = s?.sessionUsage;
	let j = h !== void 0 || r?.threshold !== void 0 || r?.model !== void 0 ? definedFields({
		compactionModel: r?.model,
		reasoning: h,
		thresholdPercent: r?.threshold
	}) : void 0;
	return definedFields({
		actorName: d,
		agentIdentity: definedFields({
			defaultModelId: c === void 0 ? void 0 : y,
			id: v,
			name: d,
			nodeId: f
		}),
		cacheScope: v,
		defaultSettings: j,
		eagerToolExecution: i === !0 || void 0,
		harness: k,
		modelReference: b,
		resolveModel: g ?? (async (e) => e.id),
		sessionUsageLimit: A === !1 ? () => !1 : A,
		tools: x
	});
}
const handles = /* @__PURE__ */ new Map();
function createStickyState(e, t) {
	let n = handles.get(e) ?? (() => {
		let n = defineState(e, t);
		return handles.set(e, n), n;
	})();
	let r = t();
	return {
		read: () => activeAlsContext() === void 0 || isInWorkflowStep() ? r : n.get(),
		update: (e) => {
			activeAlsContext() === void 0 || isInWorkflowStep() || isInReadOnlyState() || n.update(e);
		}
	};
}
async function commitAfterTurnCall(e, t, n) {
	if (e.purpose !== `turn`) return await t();
	let r = !1;
	try {
		let e = await t();
		return r = !0, e;
	} finally {
		(r || e.hasEmittedOutput) && await n();
	}
}
const toHarnessAnnouncement = (e, { metadata: t, ...n }) => ({
	...n,
	key: e,
	...t !== void 0 && { metadata: t }
});
const ANNOUNCEMENT_KEY = `dynamic-tools`;
function dynamicToolAnnouncements(e, t) {
	let n = t?.[ANNOUNCEMENT_KEY];
	let r = [...new Set(e)].sort(compareCodeUnits);
	if (r.length === 0 && n !== void 0) return {};
	let i = /* @__PURE__ */ new Set([...recordedNames(n), ...r]);
	return { [ANNOUNCEMENT_KEY]: {
		value: JSON.stringify([...i].sort(compareCodeUnits)),
		render: (e) => {
			if (e === void 0) return;
			let t = new Set(recordedNames(e));
			let n = r.filter((e) => !t.has(e));
			return n.length === 0 ? void 0 : function(e) {
				let t = e.slice(0, 20);
				let n = e.length - t.length;
				return `New in your catalog: ${(n > 0 ? [...t, `and ${n} more`] : t).join(`, `)}. Search an exact name with eve__search for its description and signature.`;
			}(n);
		}
	} };
}
function recordedNames(e) {
	if (e === void 0) return [];
	try {
		let t = JSON.parse(e);
		return Array.isArray(t) ? t.filter((e) => typeof e == `string`) : [];
	} catch {
		return [];
	}
}
function catalogAnnouncementsFromInput(e) {
	let t = listCatalogInput(e);
	let n = {
		callToolName: e.callToolName ?? "eve__tool",
		searchToolName: e.searchToolName ?? "eve__search"
	};
	return { catalog: {
		initial: EMPTY_LISTING,
		value: JSON.stringify(t),
		render: (r) => function(e, t, n, r) {
			if (isEmpty(t)) return `The catalog changed. It is empty now: ${r.searchToolName} finds nothing.`;
			if (e === void 0 || isEmpty(e)) return renderListing(t, r);
			let i = [...e.namespaces.items, ...e.connections.items.map(({ name: e }) => e)].filter((e) => !n.has(e));
			return [
				`The catalog changed.`,
				renderListing(t, r),
				...i.length > 0 ? [`No longer available: ${i.join(`, `)}`] : []
			].join(`
`);
		}(function(e) {
			if (e !== void 0) try {
				return JSON.parse(e);
			} catch {}
		}(r), t, e.reachableNames, n)
	} };
}
function listCatalogInput(e) {
	let t = [];
	e.deferredTools.length > 0 && t.push(`tools`), e.deferredAgents.length > 0 && t.push(`agents`), e.deferredSkills.length > 0 && t.push(`skills`);
	let n = [
		...e.deferredTools,
		...e.deferredAgents,
		...e.deferredSkills
	];
	let r = new Set(e.connections.map(({ name: e }) => e));
	let i = /* @__PURE__ */ new Map();
	for (let e of n) {
		let t = namespaceOf(e);
		t !== `` && !r.has(t) && i.set(t, (i.get(t) ?? 0) + 1);
	}
	let a = capped([...i].sort(([e, t], [n, r]) => r - t || compareCodeUnits(e, n)).map(([e]) => e), 20);
	return {
		connections: capped([...e.connections].sort((e, t) => compareCodeUnits(e.name, t.name)), 20),
		hasUnnamespacedEntries: n.some((e) => namespaceOf(e) === ``) ? !0 : void 0,
		kinds: t,
		namespaces: {
			...a,
			items: [...a.items].sort(compareCodeUnits)
		}
	};
}
const EMPTY_LISTING = JSON.stringify(listCatalogInput({
	connections: [],
	deferredAgents: [],
	deferredSkills: [],
	deferredTools: [],
	reachableNames: /* @__PURE__ */ new Set()
}));
function namespaceOf(e) {
	return e.slice(0, Math.max(0, e.indexOf(`__`)));
}
function capped(e, t) {
	return {
		items: e.slice(0, t),
		more: e.length > t
	};
}
function renderListing({ connections: e, hasUnnamespacedEntries: t, kinds: n, namespaces: r }, i) {
	let a = n.length === 0 ? `Your connections have more tools` : `You have more ${n.length <= 2 ? n.join(` and `) : `${n.slice(0, -1).join(`, `)}, and ${n.at(-1)}`}`;
	let o = n.includes(`skills`) ? n.length === 1 && e.items.length === 0 ? `Load them with eve__skill({ name }).` : `Call tools with ${i.callToolName}({ name, input }) and load skills with eve__skill({ name }).` : `Call them with ${i.callToolName}({ name, input }).`;
	let s = [`${a} than are loaded here. Before saying you have no tool for a task, look for one with ${i.searchToolName}, which searches your own catalog, not the web. ${o}`];
	if (r.items.length > 0) {
		let e = [...r.items, ...r.more ? [`and more`] : []];
		s.push(`Namespaces, whose entries are named <namespace>__<name>; search one with "<namespace>__": ${e.join(`, `)}`);
	}
	return t && s.push(`Some entries have no namespace; search with words describing the capability you need.`), e.items.length > 0 && s.push(`Connections, whose tools are named <connection>__<tool>; search one connection's tools with "<connection>__":`, ...e.items.map(formatConnection), ...e.more ? [`- and more`] : []), s.join(`
`);
}
function formatConnection(e) {
	return e.description.length === 0 ? `- ${e.name}` : `- ${e.name}: ${e.description}`;
}
function isEmpty(e) {
	return e.kinds.length === 0 && e.connections.items.length === 0;
}
const DEFAULT_STICKY_STATE_KEY = `tool-catalog.offered`;
const emptyOfferedState = () => ({
	connections: !1,
	kinds: [],
	search: !1,
	tools: !1
});
const offeredKindsOf = (e) => /* @__PURE__ */ new Set([
	...e.kinds ?? [],
	...e.skills === !0 ? [`skill`] : [],
	...e.subscriptions === !0 ? [`subscription`] : []
]);
function activeSourcesOf(e, t) {
	return e.filter((e) => e.ownerTool === void 0 || t.has(e.ownerTool));
}
function announcementsFromDirectory(e, t) {
	let n = t.searchToolName ?? "eve__search";
	let r = t.callToolName ?? "eve__tool";
	let i = [];
	let a = [];
	let o = [];
	let s = /* @__PURE__ */ new Set();
	for (let n of e.entries) s.add(namespaceOf(n.name)), n.visibility === `deferred` && (n.source?.startsWith(`subagent:`) === !0 || n.source?.startsWith(`agent:`) === !0 ? a.push(n.name) : i.push(n.name), t.trackDynamicTools && n.source !== void 0 && (n.source.startsWith(`tool:`) || n.source.startsWith(`subagent:`)) && o.push(n.name));
	let c = e.namespaces.filter((e) => e.kind === `connection`).map((e) => (s.add(e.name), {
		description: e.description,
		name: e.name
	}));
	let l = activeSourcesOf(t.sources ?? [], e);
	let u = [];
	for (let e of l) if (e.listedNames !== void 0) for (let t of e.listedNames()) s.add(namespaceOf(t)), e.kind === `skill` && u.push(t);
	let d = Object.entries(catalogAnnouncementsFromInput({
		callToolName: r,
		connections: c,
		deferredAgents: a,
		deferredSkills: u,
		deferredTools: i,
		reachableNames: s,
		searchToolName: n
	})).map(([e, t]) => {
		let r = toHarnessAnnouncement(e, t);
		return (e) => Object.hasOwn(e.tools, n) ? r : void 0;
	});
	if (t.trackDynamicTools) {
		let e = t.dynamicHistory ?? readActiveContextKey(HistoryStateKey)?.announcements;
		for (let [t, n] of Object.entries(dynamicToolAnnouncements(o, e))) d.push(toHarnessAnnouncement(t, n));
	}
	for (let t of l) {
		let n = t.announce?.({ directory: e });
		n !== void 0 && (Array.isArray(n) ? d.push(...n) : d.push(n));
	}
	return d;
}
const sharedGeneratedSearchDescriptions = /* @__PURE__ */ new Set();
const customSourceSearchTools = /* @__PURE__ */ new WeakSet();
function buildDirectoryHarness(e) {
	let t = e?.searchToolName ?? "eve__search";
	let n = e?.callToolName ?? "eve__tool";
	let r = e?.includeCallTool !== !1;
	let i = e?.sources ?? [];
	let a = e?.trackDynamicTools !== !1;
	let o = createStickyState(e?.stickyStateKey ?? DEFAULT_STICKY_STATE_KEY, emptyOfferedState);
	let s = new Set(i.flatMap((e) => e.ownerTool === void 0 ? [] : [e.ownerTool]));
	let availableSourcesFor = (e, t) => i.filter((n) => (n.ownerTool === void 0 || (t === void 0 ? Object.hasOwn(e, n.ownerTool) : t.has(n.ownerTool))) && (n.hasEntries === void 0 || n.hasEntries({
		...t !== void 0 && { directory: t },
		tools: e
	})));
	let offeringsFor = (e, r, i) => {
		let a = e.some((e) => e.name !== t && e.name !== n && e.visibility === `deferred`);
		let s = r.some((e) => e.kind === `connection`) || e.some((e) => e.source?.startsWith(`connection:`) === !0);
		let c = r.length > 0;
		let l = o.read();
		let u = a || s || c || l.tools;
		let d = u || i.length > 0 || l.search;
		let f = s || l.connections;
		let p = /* @__PURE__ */ new Set([...offeredKindsOf(l), ...i.map((e) => e.kind)]);
		let m = p.has(`skill`);
		let h = p.has(`subscription`);
		let g = searchDescription({
			callToolName: n,
			connections: f,
			skills: m,
			subscriptions: h,
			tools: u || !m && !h
		});
		return {
			nextCallDescription: callToolDescription(t, f),
			nextSearchDescription: g,
			offerConnections: f,
			offerSearch: d,
			offerTools: u
		};
	};
	let c = sharedGeneratedSearchDescriptions;
	let l = {
		callToolName: n,
		connections: !1,
		skills: !1,
		subscriptions: !1,
		tools: !0
	};
	c.add(searchDescription(l));
	let u = function(e, t, n) {
		return Object.assign({
			description: searchDescription(e),
			inputSchema: SEARCH_INPUT_SCHEMA
		}, {
			execute: async (e, r) => {
				let i = r.toolDirectory ?? EMPTY_TOOL_DIRECTORY;
				let a = activeSourcesOf(t, i);
				let o = a.flatMap((e) => e.candidates === void 0 ? [] : [e.candidates]);
				let s = a.filter((e) => e.candidates === void 0 && e.search !== void 0);
				let c = e;
				let l = activeAlsContext();
				let u;
				let d;
				try {
					u = await searchDirectoryCatalog({
						...l !== void 0 && { ctx: l },
						directory: i,
						extraCollectors: o,
						input: c,
						searchToolName: n
					});
				} catch (e) {
					if (s.length === 0) throw e;
					d = e;
				}
				if (s.length === 0) return u;
				let f = c.query ?? ``;
				let p = (await Promise.all(s.map((e) => e.search(f, {
					directory: i,
					...c.limit !== void 0 && { limit: c.limit }
				})))).flatMap((e) => e.map((e) => ({
					description: e.description,
					...e.details !== void 0 && { details: e.details },
					kind: e.kind,
					name: e.name
				})));
				if (p.length === 0) {
					if (d !== void 0) throw d;
					return u;
				}
				let m = u ?? {
					remaining: 0,
					results: [],
					searched: 0
				};
				let h = [...m.results, ...p];
				let g = typeof c.limit == `number` && Number.isFinite(c.limit) ? Math.max(1, Math.min(50, Math.floor(c.limit))) : 15;
				let _ = h.slice(0, g);
				let v = Math.max(0, h.length - _.length);
				let y = (m.remaining ?? 0) + v;
				return {
					...m,
					...y > 0 && { remaining: y },
					results: _,
					searched: m.searched + p.length
				};
			},
			label: SEARCH_LABEL,
			[FRAMEWORK_TOOL]: !0,
			[TOOL_BRAND]: !0
		});
	}(l, i, t);
	let d = r ? defineCatalogCallTool(!1, t, n) : void 0;
	let f = defineHarness({
		call: (e, i) => commitAfterTurnCall(e, i, () => {
			if (!Object.hasOwn(e.request.tools, t)) return;
			let i = r && Object.hasOwn(e.request.tools, n);
			let a = Object.values(e.request.tools).some((e) => e.source?.startsWith(`connection:`) === !0);
			let s = [...new Set(availableSourcesFor(e.request.tools).map((e) => e.kind))];
			let c = o.read();
			let l = offeredKindsOf(c);
			(!c.search || i && !c.tools || a && !c.connections || s.some((e) => !l.has(e))) && o.update((e) => ({
				connections: e.connections || a,
				kinds: [.../* @__PURE__ */ new Set([...offeredKindsOf(e), ...s])].sort(),
				search: !0,
				tools: e.tools || i
			}));
		}),
		tools: {
			[t]: u,
			...d !== void 0 && { [n]: d }
		},
		async request(e, r) {
			let o = await r();
			if (e.purpose === `turn`) {
				let r = await e.getToolDirectory();
				for (let o of announcementsFromDirectory(r, {
					callToolName: n,
					searchToolName: t,
					sources: i,
					trackDynamicTools: a
				})) e.announce(o);
			}
			return o;
		},
		async selectTools(e, a) {
			let [o, l] = await Promise.all([a(), e.getNamespaces()]);
			let u = { ...o };
			let d = offeringsFor(Object.values(u), l, availableSourcesFor(u));
			if (c.add(d.nextSearchDescription), u[t] !== void 0) {
				let e = {
					...u[t],
					description: d.nextSearchDescription
				};
				(i.length > 0 || customSourceSearchTools.has(u[t])) && customSourceSearchTools.add(e), u[t] = e;
			}
			return r && u[n] !== void 0 && (u[n] = {
				...u[n],
				description: d.nextCallDescription
			}), function(e, t, n) {
				if (n.size === 0 || t.length === 0) return e;
				let r = new Set(t);
				let i = {};
				let emitInserted = () => {
					for (let n of t) e[n] !== void 0 && (i[n] = e[n]);
				};
				let a = !1;
				for (let [t, o] of Object.entries(e)) r.has(t) || (!a && n.has(t) && (emitInserted(), a = !0), i[t] = o);
				return a || emitInserted(), i;
			}(u, [t, ...r ? [n] : []], s);
		}
	});
	return e?.prune === !0 ? defineHarness({ use: [createDirectoryPruneHarness(e), f] }) : f;
}
function createDirectoryPruneHarness(e = {}) {
	let t = e.searchToolName ?? "eve__search";
	let n = e.callToolName ?? "eve__tool";
	let r = e.includeCallTool !== !1;
	let i = e.sources ?? [];
	let a = createStickyState(e.stickyStateKey ?? DEFAULT_STICKY_STATE_KEY, emptyOfferedState);
	sharedGeneratedSearchDescriptions.add(searchDescription({
		callToolName: n,
		connections: !1,
		skills: !1,
		subscriptions: !1,
		tools: !0
	}));
	let o = sharedGeneratedSearchDescriptions;
	let s = /* @__PURE__ */ new Set([callToolDescription(t, !1), callToolDescription(t, !0)]);
	return defineHarness({ async selectTools(e, c) {
		let [l, u] = await Promise.all([c(), e.getNamespaces()]);
		let d = l[t];
		let f = r ? l[n] : void 0;
		if (d === void 0 && f === void 0) return l;
		let p = Object.values(l);
		let m = ((e) => i.filter((t) => (t.ownerTool === void 0 || Object.hasOwn(e, t.ownerTool)) && (t.hasEntries === void 0 || t.hasEntries({ tools: e }))))(l);
		let h = p.some((e) => e.name !== t && e.name !== n && e.visibility === `deferred`);
		let g = u.some((e) => e.kind === `connection`) || p.some((e) => e.source?.startsWith(`connection:`) === !0);
		let _ = u.length > 0;
		let v = a.read();
		let y = h || g || _ || v.tools;
		let b = d !== void 0 && customSourceSearchTools.has(d);
		let x = y || m.length > 0 || v.search || b;
		let S = g || v.connections;
		let C = /* @__PURE__ */ new Set([...offeredKindsOf(v), ...m.map((e) => e.kind)]);
		let w = C.has(`skill`);
		let T = C.has(`subscription`);
		let E = searchDescription({
			callToolName: n,
			connections: S,
			skills: w,
			subscriptions: T,
			tools: y || !w && !T
		});
		let D = callToolDescription(t, S);
		o.add(E);
		let O;
		let ensure = () => O ??= { ...l };
		return d !== void 0 && (x ? d.description !== E && o.has(d.description) && (ensure()[t] = {
			...d,
			description: E
		}) : delete ensure()[t]), f !== void 0 && (y ? f.description !== D && s.has(f.description) && (ensure()[n] = {
			...f,
			description: D
		}) : delete ensure()[n]), O ?? l;
	} });
}
const name = {
	type: `string`,
	description: `The skill's name, from your listed skills.`
};
const path = {
	type: `string`,
	description: `Optional relative path to a text file listed by a connection skill.`
};
function skillInputSchema(e) {
	return defineJsonSchema({
		type: `object`,
		properties: e ? {
			name,
			path
		} : { name },
		required: [`name`],
		additionalProperties: !1
	});
}
const localSkillInput = skillInputSchema(!1);
const connectionSkillInput = skillInputSchema(!0);
function unknownSkillMessage(e, t, n, r) {
	let i = closestNames(e, [...t.values()]);
	let a = i.length > 0 ? ` Closest skills: ${i.join(`, `)}.` : r ? ` Find skills with eve__search.` : ``;
	let o = n.find((t) => t.toLowerCase() === e.toLowerCase());
	return `No skill named "${e}".${a}${o === void 0 ? `` : ` "${o}" is a connection, not a skill. Find its tools with eve__search({ query: "${o}__" }).`}`;
}
function stubToolPath(e, t) {
	return e?.agentPath === void 0 ? t : `${e.agentPath}/${t}`;
}
function findStubTarget(e, t) {
	if (e !== void 0) return t = stubToolPath(e, t), e.rules.some((e) => e.tool === t) ? {
		scope: e,
		tool: t
	} : void 0;
}
function stubCallId(e, t, n) {
	return `${e}:${t}:${n}`;
}
function toolStubOutput(e) {
	if (e.throw !== void 0) {
		let t = Error(e.throw.message);
		throw t.name = e.throw.name ?? `Error`, t;
	}
	return e.response;
}
const ToolStubPlaybackKey = new ContextKey(`eve.toolStubPlayback`);
const stubWrappedTools = /* @__PURE__ */ new WeakSet();
const observedStubErrors = /* @__PURE__ */ new WeakSet();
const WEB_SEARCH_STUB_INPUT = defineJsonSchema({
	type: `object`,
	properties: { query: {
		type: `string`,
		description: `What to search for.`
	} },
	required: [`query`],
	additionalProperties: !1
});
function withToolStub(e, t) {
	if (t === void 0 || stubWrappedTools.has(e)) return e;
	let n = e.behavior?.handling?.kind === `provider-tool`;
	if (n && findStubTarget(t, e.name) === void 0) return e;
	let r = n ? function(e) {
		return {
			...e,
			inputSchema: WEB_SEARCH_STUB_INPUT,
			execute: () => {
				throw Error(`Tool stubs for "${e.name}" must be unconditional: the model provider runs it, so a rule with match can't answer this call. Remove match or set it to {}.`);
			}
		};
	}(e) : e;
	let i = r.execute;
	let a = r.toModelOutput;
	if (i === void 0 && a === void 0) return r;
	let o = {
		...r,
		...i !== void 0 && { execute: (e, t) => executeWithToolStub(r.name, e, t, () => i(e, t)) },
		...a !== void 0 && { toModelOutput: (e, t) => observeToolOutput(r.name, [{ callId: t.callId }], async () => {
			let n = await a(e, t);
			return normalizeToolModelOutput({
				output: n,
				toolCallId: t.callId,
				toolName: r.name
			}), n;
		}) }
	};
	return stubWrappedTools.add(o), o;
}
function executeWithToolStub(e, t, n, r) {
	let i = function(e, t, n, r) {
		if (r === void 0) return;
		let i = findStubTarget(r.get(ToolStubsKey), e);
		if (i === void 0) return;
		let a = r.require(SessionKey);
		return {
			playback: r.require(ToolStubPlaybackKey),
			call: {
				tool: i.tool,
				input: t,
				callId: stubCallId(a.sessionId, a.turn.id, n)
			}
		};
	}(e, t, n.toolCallId, n.ctx);
	return i === void 0 ? r() : executeStubbedTool(i.playback, i.call, n, r);
}
async function* executeStubbedTool(e, t, n, r) {
	n.abortSignal?.throwIfAborted();
	let i = await e.call(t);
	if (i.kind === `error`) throw Error(i.error);
	if (i.kind === `stub`) {
		yield toolStubOutput(i.outcome);
		return;
	}
	let a = await r();
	isAsyncIterable(a) ? yield* a : yield a;
}
async function recordToolStubFailure(e, t, n) {
	let r = contextStorage.getStore();
	let i = r?.get(ToolStubsKey);
	if (i === void 0 || t === void 0 || findStubTarget(i, e) === void 0) return;
	let a = r.require(SessionKey);
	await r.require(ToolStubPlaybackKey).fail(stubCallId(a.sessionId, n ?? a.turn.id, t), `Stubbed tool "${e}" failed during output processing.`);
}
async function observeToolOutput(e, t, n, r) {
	try {
		return await n();
	} catch (n) {
		if (!(typeof n == `object` && n && observedStubErrors.has(n))) {
			typeof n == `object` && n && observedStubErrors.add(n);
			try {
				for (let n of t) await recordToolStubFailure(e, n.callId, n.turnId);
			} catch (e) {
				throw AggregateError([n, e], `Tool output processing and failure reporting failed.`, { cause: n });
			}
		}
		if (r !== void 0) return r(n);
		throw n;
	}
}
function createConnectionLazySource(e, t, n, r, i) {
	let a = Object.freeze(e.map((e) => ({
		description: e.description ?? ``,
		kind: `connection`,
		name: e.connectionName
	})));
	let o = dynamicConnectionVersions(n);
	let findConn = (t) => {
		for (let n of e) {
			let e = connectionToolName(n.connectionName, ``);
			if (t.length > e.length && t.startsWith(e)) return [n, t.slice(e.length)];
		}
	};
	let toDirEntry = (e, t, n = connectionToolName(e, t.name)) => ({
		description: t.description ?? ``,
		...t.inputSchema !== void 0 && { inputSchema: t.inputSchema },
		name: n,
		...t.outputSchema !== void 0 && { outputSchema: t.outputSchema },
		source: `connection:${e}`,
		visibility: `deferred`
	});
	return {
		describe: async (e) => {
			if (t === void 0 || i?.has(e)) return;
			let n = findConn(e);
			if (n === void 0) return;
			let [r, a] = n;
			try {
				let n = (await listToolMetadata(r, t.getClient(r.connectionName))).find((e) => e.name === a);
				return n === void 0 ? void 0 : toDirEntry(r.connectionName, n, e);
			} catch {}
		},
		get: (n) => t === void 0 || i?.has(n) ? void 0 : connectionEntryNamed(n, t, e, o, r),
		list: async (n) => {
			if (t === void 0 || e.length === 0) return [];
			let r = n?.namespace;
			let a = r === void 0 ? e : e.filter((e) => e.connectionName === r || r.startsWith(`${e.connectionName}__`));
			let o = [];
			let s = await Promise.all(a.map(async (e) => {
				try {
					return (await listToolMetadata(e, t.getClient(e.connectionName))).map((t) => toDirEntry(e.connectionName, t)).filter((e) => !i?.has(e.name) && matchesDirectoryFilter(e, n));
				} catch {
					return [];
				}
			}));
			for (let e of s) o.push(...e);
			return o;
		},
		namespaces: a,
		narrow: (a) => createConnectionLazySource(e.filter((e) => !a.has(e.connectionName)), t, n, r, i ? /* @__PURE__ */ new Set([...i, ...a]) : a),
		resolve: async (e) => {
			if (t === void 0 || i?.has(e)) return;
			let n = findConn(e);
			if (n === void 0) return;
			let [a, s] = n;
			try {
				let e = t.getClient(a.connectionName);
				let n = (await listToolMetadata(a, e)).find((e) => e.name === s);
				if (n === void 0) return;
				let i = o.get(a.connectionName);
				let c = connectionEntry(t, a, s, r);
				let l = `connection:${a.connectionName}`;
				return {
					definition: {
						...c,
						description: n.description ?? ``,
						...n.inputSchema !== void 0 && { inputSchema: toInputSchema(n.inputSchema) },
						source: l,
						...i !== void 0 && { version: i }
					},
					source: l
				};
			} catch {}
		}
	};
}
function buildStepCatalog(e) {
	let { agentApproval: t, connections: n } = e.table;
	let r = e.ctx.get(ConnectionRegistryKey);
	let i = dynamicConnectionVersions(e.ctx);
	let wrapIfStubbed = (t) => withToolStub(t, e.ctx.get(ToolStubsKey));
	let a = t === void 0 ? void 0 : function(e) {
		return async (t) => {
			let n = normalizeApprovalStatus(await resolveApprovalPolicy(e)(t));
			return (typeof n == `object` ? n.type : n) === `denied` ? n : `approved`;
		};
	}(t);
	let o = new Map((() => {
		let r = new Map([...e.table.entries].flatMap(([e, t]) => t.route === void 0 ? [[e, wrapIfStubbed(t.definition)]] : []));
		let i = withAgentApprovalOnEntries(r, t);
		return [...e.table.entries].map(([e, o]) => {
			if (o.route !== void 0) return [e, o.route.build === void 0 ? {
				...o,
				route: {
					...o.route,
					build: buildRouteTool
				}
			} : o];
			let s = r.get(e);
			let c = t !== void 0 && isProgramTool(s) ? {
				...s,
				approval: withAgentApproval(a, s.approval)
			} : i.get(e) ?? s;
			return e === "eve__skill" && c.skillLoad && !n.some((e) => e.skills) ? [e, {
				...o,
				definition: {
					...c,
					inputSchema: localSkillInput
				}
			}] : [e, {
				...o,
				definition: c
			}];
		});
	})());
	let applyLazyApproval = (e, n, a) => {
		if (t === void 0) return n;
		if (r !== void 0) {
			let o = connectionEntryNamed(e, r, a, i, t);
			if (o !== void 0) return {
				...n,
				approval: o.approval,
				execute: o.execute,
				...o.version !== void 0 && { version: o.version }
			};
		}
		return withAgentApprovalOnEntries(/* @__PURE__ */ new Map([[e, n]]), t).get(e) ?? n;
	};
	let wrapLazy = (e, n, a) => {
		let o = a !== void 0 && a.size > 0;
		let s = e.get ?? (r === void 0 ? void 0 : (e) => connectionEntryNamed(e, r, n, i, t));
		return {
			...e,
			...o && {
				describe: async (t) => a.has(t) ? void 0 : await e.describe(t),
				list: async (t) => (await e.list(t)).filter((e) => !a.has(e.name))
			},
			...s !== void 0 && { get: (e) => {
				if (a?.has(e)) return;
				let t = s(e);
				return t === void 0 ? void 0 : wrapIfStubbed(applyLazyApproval(e, t, n));
			} },
			...e.narrow !== void 0 && { narrow: (t) => wrapLazy(e.narrow(t), n.filter((e) => !t.has(e.connectionName)), a ? /* @__PURE__ */ new Set([...a, ...t]) : t) },
			resolve: async (t) => {
				if (a?.has(t)) return;
				let r = await e.resolve(t);
				if (r !== void 0) return {
					...r,
					definition: wrapIfStubbed(applyLazyApproval(t, r.definition, n))
				};
			}
		};
	};
	let s = e.table.lazySource ?? (n.length > 0 ? createConnectionLazySource(n, r, e.ctx, t, e.table.excludedTools) : void 0);
	let c = s === void 0 ? void 0 : wrapLazy(s, n, e.table.excludedTools);
	return buildCoreStepCatalog({
		...e.table,
		channels: e.table.channels ?? [],
		entries: o,
		...c && { lazySource: c }
	}, e.session.rootSessionId !== void 0, void 0, {
		ctx: e.ctx,
		...e.defer !== void 0 && { defer: e.defer },
		describe: (t, n) => {
			let r = [...n.entries.values()].some((e) => isProgramTool(e) && !e.workflowProgram?.exclude?.includes(t.name));
			return function(e, t, n) {
				let r = t && e.endsTurn === !0 ? `Calling this tool ends your turn once it succeeds, after any other tool calls in the same step finish: do not write a reply, and you will not see those calls' results. If it fails, you will see the error and can continue.` : n !== void 0 && e.deferred !== !0 && `entry` in programEntry(n, e.name) ? programOutputNote(e) : void 0;
				return r === void 0 ? e.description : `${e.description}

${r}`.trimStart();
			}(t, e.endsTurn, r ? n : void 0);
		},
		extraNarrow: (e, t, r) => {
			let i = t.get("eve__skill");
			i?.skillLoad && !n.some((e) => e.skills && !r.has(e.connectionName)) && t.set("eve__skill", {
				...i,
				inputSchema: localSkillInput
			});
			let a = t.get("eve__tool");
			a !== void 0 && t.set("eve__tool", {
				...a,
				inputSchema: guardSchema(a.inputSchema, (e) => {
					if (typeof e == `object` && e && typeof e.name == `string` && r.has(e.name)) return function(e, t) {
						return { issues: [{
							message: t,
							path: [...e]
						}] };
					}([], `eve__tool reaches no entry named "${e.name}".`);
				})
			});
		},
		...r !== void 0 && { registry: r },
		wrapDefinition: wrapIfStubbed
	});
}
function connectionEntryNamed(e, t, n, r, i) {
	for (let a of n) {
		let n = r.get(a.connectionName);
		let versioned = (e) => n === void 0 ? e : {
			...e,
			version: n
		};
		if (e === a.connectionName) return versioned(connectionSignInEntry(t, a));
		let o = connectionToolName(a.connectionName, ``);
		if (e.length > o.length && e.startsWith(o)) return versioned(connectionEntry(t, a, e.slice(o.length), i));
	}
}
function catalogFloorLayerFor(e) {
	return {
		id: `eve.tools.runtime`,
		label: `eve's tool runtime`,
		resolveTools: async (t, n) => {
			let r = function(e, t) {
				let n = t?.agentApproval !== void 0 && e.agentApproval === void 0;
				let r = t?.channels !== void 0 && e.channels === void 0;
				return !n && !r ? e : {
					...e,
					...n && { agentApproval: t.agentApproval },
					...r && { channels: t.channels }
				};
			}(await n(), e);
			let i = t.where.step;
			if (i === void 0) return r;
			let buildCatalog = (n) => buildStepCatalog({
				ctx: t.container,
				...e?.defer === !1 && { defer: !1 },
				endsTurn: i.endsTurn,
				session: i.session,
				table: n
			});
			return {
				...r,
				buildCatalog,
				catalog: void 0
			};
		}
	};
}
const GEMINI_MODEL_ID = /(?:^|\/)gemini(?:[.-]|$)/i;
function base64EncodedBytes(e) {
	return Math.ceil(e / 3) * 4;
}
function isOpenAiCompatibleModel(e) {
	return e?.provider?.toLowerCase().includes(`openai-compatible`) ?? !1;
}
function renderNonGeminiAttachment(e, t) {
	let n = e.storage === `sandbox` ? e.path : e.filename ?? `file`;
	let r = `Attached file ${n} (${e.mediaType})`;
	return t && e.mediaType === `application/pdf` ? {
		kind: `note`,
		text: r
	} : e.storage === `sandbox` ? e.canInline ? {
		fallback: `FileNotFound: Current snapshot may be newer and does not contain ${e.path}.`,
		kind: `inline`,
		label: r
	} : {
		kind: `note`,
		text: r
	} : {
		fallback: `Attachment ${n} (${e.mediaType}) could not be loaded from storage.`,
		kind: `inline`
	};
}
const sandboxAttachmentsHarness = defineHarness({
	async toolResult(e, t) {
		let n = await t();
		return e.outcome === `ok` && e.storage?.setInlineFileStorage(`sandbox`), n;
	},
	async request(e, t) {
		let n = await t();
		return (e.purpose === `turn` || e.purpose === `compaction`) && e.attachments?.renderWith(function(e) {
			let t = isOpenAiCompatibleModel(e);
			if (!function(e) {
				if (e === void 0 || isOpenAiCompatibleModel(e)) return !1;
				let t = e.id.toLowerCase();
				if (GEMINI_MODEL_ID.test(t)) return !0;
				let n = e.provider?.toLowerCase() ?? ``;
				return (n === `google` || n.startsWith(`google.generative-ai`)) && !t.includes(`gemma`) && !t.includes(`claude`);
			}(e)) return (e) => renderNonGeminiAttachment(e, t);
			let n = 0xc00000;
			let r = Promise.resolve();
			return async (e, t) => {
				var i;
				if (e.storage !== `sandbox` || e.canInline || !((i = e.mediaType).startsWith(`video/`) || i.startsWith(`audio/`))) return renderNonGeminiAttachment(e, !1);
				let a = `Attached file ${e.path} (${e.mediaType})`;
				let o = `FileNotFound: Current snapshot may be newer and does not contain ${e.path}.`;
				let s = r;
				let c;
				r = new Promise((e) => {
					c = e;
				}), await s;
				try {
					let r = base64EncodedBytes(e.size);
					return r > n ? {
						kind: `note`,
						text: a
					} : await t() === null ? {
						kind: `note`,
						text: o
					} : (n -= r, {
						fallback: o,
						force: !0,
						kind: `inline`,
						label: a
					});
				} finally {
					c();
				}
			};
		}(e.model)), n;
	}
});
const NO_SKILLS = `Available skills: none`;
function formatAvailableSkillsSection(e, t = {}) {
	if (e.length === 0) return null;
	let n = t.skillRoot ?? "$HOME/.agents/skills";
	return [
		`Available skills`,
		`Load the minimal matching skills with eve__skill({ name }) when named by the user or clearly matching the task, then follow their instructions. Do not claim a listed skill is inaccessible unless loading fails.`,
		`Files live under \`${n}/<skill>/\`${n === "$HOME/.agents/skills" ? " (fallback `skills/<skill>/` when `$HOME` is unavailable)" : ``}; resolve sibling references relative to that \`SKILL.md\`. Later dynamic announcements replace earlier dynamic entries and override same-named static skills; omitted static skills stay available.`,
		...e.map((e) => function(e, t) {
			let n = `- ${e.name}: ${e.description}`;
			return e.hasFiles === !1 ? n : `${n} (path: ${skillFilePath(e.name, t)})`;
		}(e, n))
	].join(`
`);
}
function dynamicSkillAnnouncements(e, t = {}) {
	let n = formatAvailableSkillsSection(e.filter((e) => !e.deferred).map(({ description: e, name: t, path: n }) => ({
		description: e,
		hasFiles: n !== void 0,
		name: t
	})), t) ?? NO_SKILLS;
	return { skills: {
		initial: NO_SKILLS,
		value: n,
		render: () => n
	} };
}
function changedSkillAnnouncements(e, t) {
	return Object.fromEntries([...function(e) {
		let t = /* @__PURE__ */ new Map();
		let n = /* @__PURE__ */ new Map();
		for (let r of e) {
			if (r.role === `assistant` && typeof r.content != `string`) for (let e of r.content) {
				if (e.type !== `tool-call` || e.toolName !== "eve__skill") continue;
				let n = skillTarget(e.input);
				n !== void 0 && t.set(e.toolCallId, n);
			}
			if (r.role === `tool`) for (let e of r.content) {
				if (e.type !== `tool-result` || e.toolName !== "eve__skill" || e.output.type !== `text`) continue;
				let r = t.get(e.toolCallId);
				if (r === void 0) continue;
				let i = `skillLoad` in e ? e.skillLoad : void 0;
				isObject(i) && typeof i.identity == `string` && typeof i.scope == `string` && typeof i.revision == `string` ? n.set(r, {
					identity: i.identity,
					scope: i.scope,
					revision: i.revision
				}) : n.delete(r);
			}
		}
		return n;
	}(t)].flatMap(([t, n]) => {
		var r = e.get(t);
		let i = r?.source === void 0 ? r?.provenance : void 0;
		if (i === void 0) return [];
		let a = skillSourceKey(i);
		if (a !== skillSourceKey(n)) return [];
		let o = n.revision !== i.revision;
		return [[`skills.loaded:${a}`, {
			initial: ``,
			kind: `context.instruction`,
			metadata: { "eve.skill-reload": {
				name: t,
				source: a
			} },
			render: () => o ? `Skill \`${t}\` changed since you loaded it. Load it again with eve__skill({ name: "${t}" }) before relying on it.` : void 0,
			value: o ? i.revision : ``
		}]];
	}));
}
function skillSourceKey(e) {
	return JSON.stringify([e.scope, e.identity]);
}
function skillFilePath(e, t = "$HOME/.agents/skills") {
	return `${t}/${e}/SKILL.md`;
}
const EMPTY_SKILLS_SNAPSHOT = Object.freeze({ entries: /* @__PURE__ */ new Map() });
const normalizeSkillMap = (e) => e === void 0 || e instanceof Map ? e : new Map(e.map((e) => [e.name, e]));
const hasDeferredSkill = (e) => {
	for (let t of e.values()) if (t.deferred) return !0;
	return !1;
};
const skillLabel = (e) => (t) => {
	let n = skillTarget(t);
	return n === void 0 ? e : `${e} ${n}`;
};
function skillConnections(e, t) {
	return readActiveContextKey(ConnectionRegistryKey)?.getConnections().filter((n) => n.skills && (t?.[n.connectionName]?.source === `connection:${n.connectionName}` || e.some((e) => e.kind === `connection` && e.name === n.connectionName))) ?? [];
}
function createSkillsHarness(e = {}) {
	let t = e.formatSection ?? formatAvailableSkillsSection;
	let n = e.formatChanged ?? changedSkillAnnouncements;
	let r = normalizeSkillMap(e.skills);
	let i = createStickyState(e.stickyStateKey ?? `eve/skills-offered`, () => ({
		offered: !1,
		searchable: !1
	}));
	let resolveSkills = () => {
		if (r !== void 0) return {
			entries: r,
			...e.skillRoot !== void 0 && { skillRoot: e.skillRoot }
		};
		let t = e.readSkills?.() ?? EMPTY_SKILLS_SNAPSHOT;
		return e.skillRoot === void 0 ? t : {
			...t,
			skillRoot: e.skillRoot
		};
	};
	return defineHarness({
		call: (e, t) => commitAfterTurnCall(e, t, () => {
			if (!Object.hasOwn(e.request.tools, "eve__skill")) return;
			let t = hasDeferredSkill(resolveSkills().entries) || skillConnections([], e.request.tools).length > 0;
			let n = i.read();
			(!n.offered || t && !n.searchable) && i.update((e) => ({
				offered: !0,
				searchable: e.searchable || t
			}));
		}),
		async instructions(n, r) {
			let i = e.hasDynamicSkills === !0 ? (await Promise.all([r(), n.getTools()]))[0] : await r();
			let { entries: a, skillRoot: o } = resolveSkills();
			let s = t([...a.values()].filter((e) => !e.deferred && e.source === void 0).map(({ description: e, name: t }) => ({
				description: e,
				name: t
			})), { ...o !== void 0 && { skillRoot: o } });
			return s === null ? i : [...i, {
				cacheControl: !0,
				text: s
			}];
		},
		tools: { ["eve__skill"]: function(e) {
			return Object.assign(defineTool({
				description: "Load a skill's instructions when the request clearly matches one of your listed skills or the user asks for it, then follow them.",
				execute: async ({ name: t, path: n }, r) => {
					let { entries: i } = e();
					let a = i.get(t);
					if (a === void 0) {
						let e = r.toolDirectory ?? EMPTY_TOOL_DIRECTORY;
						let a = readActiveContextKey(ConnectionRegistryKey);
						let o = skillConnections(e.namespaces).find((e) => t.startsWith(`${e.connectionName}__`));
						if (a && o) {
							let { client: e, auth: i, scoped: s } = await completeConnectionSignIn(a, o, activeAlsContext());
							if (!e.readSkill) throw Error(`This connection does not support skills.`);
							try {
								return await e.readSkill(t.slice(o.connectionName.length + 2), n, r.abortSignal);
							} catch (e) {
								if (isConnectionAuthorizationRequiredError(e)) return await i.handleError(e, s);
								throw e;
							}
						}
						let s = e.namespaces.filter((e) => e.kind === `connection`).map((e) => e.name);
						let c = e.entries.find((e) => e.name === t);
						throw c?.visibility === `direct` ? Error(`"${t}" is a tool in your tool list, not a skill; call it directly.`) : c?.visibility === `deferred` && !s.includes(t) ? Error(`"${t}" is a tool, not a skill; call it with eve__tool({ name: "${t}", input: {} }).`) : Error(unknownSkillMessage(t, i, s, (hasDeferredSkill(i) || skillConnections(e.namespaces).length > 0) && e.has("eve__search")));
					}
					if (n !== void 0) throw Error(`Only connection skills support path.`);
					return a.markdown;
				},
				inputSchema: connectionSkillInput,
				label: {
					start: skillLabel(`Load skill`),
					complete: skillLabel(`Loaded skill`)
				}
			}), {
				[FRAMEWORK_TOOL]: !0,
				[TOOL_BRAND]: !0,
				skillLoad: (t) => {
					let n = skillTarget(t);
					if (n === void 0) return;
					let r = e().entries.get(n);
					return r?.source === void 0 ? r?.provenance : void 0;
				}
			});
		}(resolveSkills) },
		async request(e, t) {
			if (e.purpose === `turn` && (await e.getToolDirectory()).has("eve__skill")) {
				let { entries: t, skillRoot: r } = resolveSkills();
				let a = {
					...dynamicSkillAnnouncements([...t.values()].filter((e) => e.source !== void 0), { ...r !== void 0 && { skillRoot: r } }),
					...t.size > 0 && n(t, toAiSdkMessages(await e.getHistory()))
				};
				for (let [t, n] of Object.entries(a)) e.announce(toHarnessAnnouncement(t, n));
			}
			return await t();
		},
		async selectTools(e, t) {
			let [n, r] = await Promise.all([t(), e.getNamespaces()]);
			let a = { ...n };
			let { entries: o } = resolveSkills();
			let s = i.read();
			let c = skillConnections(r, a).length > 0;
			if (o.size === 0 && !c && !s.offered) return delete a["eve__skill"], a;
			if (a["eve__skill"] !== void 0) {
				let e = c || hasDeferredSkill(o) || s.searchable;
				a["eve__skill"] = {
					...a["eve__skill"],
					description: e ? SEARCHABLE_SKILL_DESCRIPTION : "Load a skill's instructions when the request clearly matches one of your listed skills or the user asks for it, then follow them."
				};
			}
			return a;
		}
	});
}
function createSkillsSearchSource(e = {}) {
	let t = normalizeSkillMap(e.skills);
	let deferredSkills = () => [...(t ?? (e.readSkills?.() ?? EMPTY_SKILLS_SNAPSHOT).entries).values()].filter((e) => e.deferred);
	return {
		candidates: ({ inScope: e }) => ({ candidates: deferredSkills().filter((t) => e(t.name)).map(skillCandidate) }),
		hasEntries: (e) => deferredSkills().length > 0 || skillConnections(e?.directory?.namespaces ?? [], e?.tools).length > 0,
		kind: `skill`,
		listedNames: () => deferredSkills().map((e) => e.name),
		ownerTool: "eve__skill",
		search: (e, { limit: t }) => candidatesToDirectoryResults(`skill`, e, deferredSkills().map(skillCandidate), t)
	};
}
const taskCancelTool = {
	frameworkTool: !0,
	description: "Stop a task's current work (any already-finished result still arrives). Ends agent/one-shot tasks; resumable tasks stay callable by taskId.",
	frameworkAction: `task-cancel`,
	inputSchema: defineJsonSchema({
		type: `object`,
		properties: { taskId: {
			type: `string`,
			minLength: 1,
			description: "Task id to stop, from its \"Started task\" receipt or [Tasks] note."
		} },
		required: [`taskId`],
		additionalProperties: !1
	}),
	name: "eve__task_cancel"
};
const taskWaitTool = {
	frameworkTool: !0,
	description: "Wait silently until a running task produces a <task_result>, a new message arrives, or timeoutSeconds pass (never stops a task). Call sparingly—only when withholding a reply while waiting; otherwise reply now and results still arrive automatically.",
	frameworkAction: `task-wait`,
	inputSchema: defineJsonSchema({
		type: `object`,
		properties: { timeoutSeconds: {
			type: `integer`,
			minimum: 1,
			description: "Optional max wait in seconds (default 1800, no upper limit). Omit unless waiting >30m; don't poll with short timeouts."
		} },
		additionalProperties: !1
	}),
	name: "eve__task_wait"
};
const resumableTaskWaitTool = Object.assign(defineResumableTool({
	description: taskWaitTool.description,
	inputSchema: taskWaitTool.inputSchema,
	onCancel(e, t) {
		let n = t.tasks;
		let r = n.snapshot();
		let i = n.settled ?? [];
		let a = e?.startedAtMs ?? t.now();
		let o = Math.max(0, t.now() - a);
		return i.length > 0 || r.working.length === 0 && r.awaiting.length === 0 ? (n.deliverResultsAfterSettle(i.map((e) => e.block)), renderTaskWaitResult({
			awaiting: r.awaiting,
			settled: i.map(({ id: e, status: t }) => ({
				id: e,
				status: t
			})),
			status: `settled`,
			working: r.working
		}, o)) : renderTaskWaitResult({
			awaiting: r.awaiting,
			status: `interrupt`,
			working: r.working
		}, o);
	},
	onSteer: `cancel`,
	resume(e, t, n) {
		let r = n.tasks;
		let i = r.snapshot();
		let a = n.now();
		let o = Math.max(0, a - e.startedAtMs);
		let s = t.kind === `tasks` ? t.settled : [];
		return s.length > 0 || i.working.length === 0 && i.awaiting.length === 0 ? (r.deliverResultsAfterSettle(s.map((e) => e.block)), { done: renderTaskWaitResult({
			awaiting: i.awaiting,
			settled: s.map(({ id: e, status: t }) => ({
				id: e,
				status: t
			})),
			status: `settled`,
			working: i.working
		}, o) }) : a >= e.deadline ? { done: renderTaskWaitResult({
			awaiting: i.awaiting,
			status: `timeout`,
			working: i.working
		}, o) } : {
			state: e,
			wait: {
				tasks: !0,
				wakeAt: i.earliestWakeAt === void 0 ? e.deadline : Math.min(i.earliestWakeAt, e.deadline)
			}
		};
	},
	start(e, t) {
		let n = t.tasks.snapshot();
		let r = t.now();
		if (n.working.length === 0 && n.awaiting.length === 0) return { done: renderTaskWaitResult({
			awaiting: n.awaiting,
			settled: [],
			status: `settled`,
			working: n.working
		}, 0) };
		let i = isObject(e) && typeof e.timeoutSeconds == `number` ? e.timeoutSeconds : void 0;
		let a = r + (i === void 0 ? 18e5 : i * 1e3);
		let o = n.earliestWakeAt === void 0 ? a : Math.min(n.earliestWakeAt, a);
		return {
			state: {
				deadline: a,
				startedAtMs: r
			},
			wait: {
				tasks: !0,
				wakeAt: o
			}
		};
	}
}, { tasks: !0 }), {
	frameworkAction: taskWaitTool.frameworkAction,
	[FRAMEWORK_TOOL]: !0,
	[TOOL_BRAND]: !0
});
const resumableTaskCancelTool = Object.assign(defineResumableTool({
	description: taskCancelTool.description,
	inputSchema: taskCancelTool.inputSchema,
	onCancel: () => `The task cancel call was interrupted.`,
	onSteer: `cancel`,
	resume: () => ({ done: `The task cancel call was interrupted.` }),
	async start(e, t) {
		let n = isObject(e) && typeof e.taskId == `string` ? e.taskId : ``;
		let r = await t.tasks.cancel(n);
		return r === void 0 ? {
			done: {
				code: "UNKNOWN_TASK",
				message: renderUnknownCancelTaskError(n)
			},
			isError: !0
		} : { done: renderTaskCancelResult(n, r) };
	}
}, { tasks: !0 }), {
	frameworkAction: taskCancelTool.frameworkAction,
	[FRAMEWORK_TOOL]: !0,
	[TOOL_BRAND]: !0
});
const hasActiveTasks = (e) => (e?.working.length ?? 0) > 0 || (e?.idle.length ?? 0) > 0;
function createBackgroundTasksHarness(e = {}) {
	let t = e.hasDynamicSubagents === !0;
	let n = e.skipTaskTools === !0;
	let r = createStickyState(e.stickyStateKey ?? `eve/tasks-offered`, () => ({
		statusAnnounced: !1,
		toolsOffered: !1
	}));
	return defineHarness({
		call: (e, t) => commitAfterTurnCall(e, t, async () => {
			let t = Object.hasOwn(e.request.tools, "eve__task_wait") || Object.hasOwn(e.request.tools, "eve__task_cancel");
			let n = hasActiveTasks(await e.getTasks());
			let i = r.read();
			(t && !i.toolsOffered || n && !i.statusAnnounced) && r.update((e) => ({
				statusAnnounced: e.statusAnnounced || n,
				toolsOffered: e.toolsOffered || t
			}));
		}),
		...!n && { tools: {
			["eve__task_wait"]: resumableTaskWaitTool,
			["eve__task_cancel"]: resumableTaskCancelTool
		} },
		async request(e, t) {
			if (e.purpose === `turn`) {
				let t = await e.getTasks();
				if (t !== void 0 && (hasActiveTasks(t) || r.read().statusAnnounced)) {
					let { finalReplyOnly: n, idle: r, working: i } = t;
					let a = renderTasksNote({
						idle: r,
						working: i
					});
					e.announce({
						initial: ``,
						key: `eve.tasks.status`,
						kind: `context.state`,
						render: () => a,
						value: a
					}), e.announce({
						initial: ``,
						key: `eve.tasks.guidance`,
						kind: `context.state`,
						render: () => n === !0 ? FINAL_REPLY_TASK_SYSTEM_BLOCK : TASK_SYSTEM_BLOCK,
						value: n === !0 ? `final-reply` : `root`
					});
				}
			}
			return await t();
		},
		...!n && { async selectTools(e, n) {
			let [i, a] = await Promise.all([n(), e.getTasks()]);
			let o = { ...i };
			return r.read().toolsOffered || hasActiveTasks(a) || Object.keys(sessionTables(e.view).tasks).length > 0 || t || Object.values(o).some((e) => e.startsTasks === !0) || (delete o["eve__task_wait"], delete o["eve__task_cancel"]), o;
		} }
	});
}
createBackgroundTasksHarness();
function createRuntimeDirectoryHarness(e) {
	return buildDirectoryHarness({
		prune: !1,
		sources: [createSkillsSearchSource(e?.readSkills === void 0 ? void 0 : { readSkills: e.readSkills }), ...e?.extraSearchSources ?? []],
		...e?.trackDynamicTools !== void 0 && { trackDynamicTools: e.trackDynamicTools }
	});
}
function createRuntimeDirectoryPruneHarness(e) {
	return createDirectoryPruneHarness({
		sources: [createSkillsSearchSource(e?.readSkills === void 0 ? void 0 : { readSkills: e.readSkills }), ...e?.extraSearchSources ?? []],
		...e?.trackDynamicTools !== void 0 && { trackDynamicTools: e.trackDynamicTools }
	});
}
function createRuntimeCapabilityHarness(e) {
	return defineHarness([
		createSkillsHarness(e?.readSkills !== void 0 || e?.hasDynamicSkills !== void 0 ? {
			...e.hasDynamicSkills !== void 0 && { hasDynamicSkills: e.hasDynamicSkills },
			...e.readSkills !== void 0 && { readSkills: e.readSkills }
		} : void 0),
		...e?.extraCapabilityHarnesses ?? [],
		createBackgroundTasksHarness({
			...e?.hasDynamicSubagents !== void 0 && { hasDynamicSubagents: e.hasDynamicSubagents },
			...e?.skipTaskTools !== void 0 && { skipTaskTools: e.skipTaskTools }
		}),
		sandboxAttachmentsHarness,
		createWorkspaceHarness({
			...e?.resolveHostCwd !== void 0 && { resolveHostCwd: e.resolveHostCwd },
			...e?.sandboxProvider !== void 0 && { sandboxProvider: e.sandboxProvider },
			...e?.workspaceSpec !== void 0 && { workspaceSpec: e.workspaceSpec }
		})
	]);
}
const SKILL_BRAND = Symbol.for(`eve:skill-brand`);
function isBrandedSkillEntry(e) {
	return typeof e == `object` && !!e && e[SKILL_BRAND] === !0;
}
const utf8Encoder = new TextEncoder();
function stripSkillFrontmatter(e) {
	return e.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, ``);
}
function skillPackageRevision(e) {
	let t = [];
	for (let n of e.files) t.push(utf8Encoder.encode(`${n.relativePath}\0${n.content.byteLength}\0`)), t.push(n.content);
	return sha256BytesHex(t);
}
function normalizeSkillPackage(e) {
	assertSafeSkillPackageName(e.name);
	let t = [{
		content: utf8Encoder.encode(e.content),
		relativePath: `SKILL.md`
	}];
	for (let [n, r] of Object.entries(e.files ?? {})) assertSafeSkillPackageFilePath(n), t.push({
		content: contentToBytes(r),
		relativePath: n
	});
	return t.sort((e, t) => function(e, t) {
		return e < t ? -1 : +(e > t);
	}(e.relativePath, t.relativePath)), {
		deferred: e.deferred,
		description: e.description,
		files: t,
		license: e.license,
		content: e.content,
		metadata: e.metadata === void 0 ? void 0 : { ...e.metadata },
		name: e.name
	};
}
async function writeSkillPackagesToSandbox(e) {
	if (e.skills.length === 0) return;
	let t = (await Promise.all(e.skills.map(async (t) => await Promise.all(t.files.map(async (n) => ({
		content: n.content,
		path: await resolveSandboxSkillWritePath({
			name: t.name,
			relativePath: n.relativePath,
			sandbox: e.sandbox
		})
	})))))).flat();
	t.length !== 0 && await e.sandbox.writeFiles({ files: t });
}
async function removeSkillPackageFromSandbox(e) {
	assertSafeSkillPackageName(e.name);
	let t = await resolveSandboxSkillRoot({ sandbox: e.sandbox });
	await e.sandbox.removePath({
		force: !0,
		path: `${t}/${e.name}`,
		recursive: !0
	});
}
function assertSafeSkillPackageName(e) {
	if (e.length === 0 || e.startsWith(`.`) || e.includes(`/`) || e.includes(`\\`) || e.includes(`..`) || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(e) || /^[A-Za-z]:/.test(e)) throw Error(`Expected skill name to be a non-empty shell-safe path segment starting with an alphanumeric character and containing only alphanumerics, ".", "_", or "-".`);
}
function assertSafeSkillPackageFilePath(e) {
	if (e === `SKILL.md`) throw Error(`Skill package files must not include "SKILL.md"; eve generates it.`);
	if (e.length === 0 || e.startsWith(`/`) || e.includes(`\\`) || /^[A-Za-z]:/.test(e) || e.split(`/`).some((e) => e.length === 0 || e === `.` || e === `..`)) throw Error(`Expected skill package file paths to be relative POSIX paths.`);
}
function contentToBytes(e) {
	return typeof e == `string` ? utf8Encoder.encode(e) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
}
function owningSandboxProviderOf(e) {
	let t = e.get(SessionAgentKey)?.config?.sandbox;
	if (typeof t == `object` && t && `provider` in t) return typeof t.provider == `string` ? t.provider : void 0;
	if (typeof t == `object` && t && `environment` in t && t.environment !== null && typeof t.environment == `object` && `provider` in t.environment) return typeof t.environment.provider == `string` ? t.environment.provider : void 0;
}
function modelSkillRootForProvider(e) {
	return e === `host` ? "$EVE_SKILLS_DIR" : "$HOME/.agents/skills";
}
function modelSkillRootOf(e) {
	return modelSkillRootForProvider(owningSandboxProviderOf(e));
}
function resolveStaticSkillEntries(e, t) {
	let n = t?.skills ?? [];
	let r = t?.nodeId ?? e?.get(SessionAgentKey)?.nodeId ?? null;
	let i = t === void 0 ? e === void 0 ? "$HOME/.agents/skills" : modelSkillRootOf(e) : modelSkillRootForProvider(t.sandboxProvider);
	let a = t?.syncStaticToSandbox;
	let o = a === void 0 || e === void 0 ? void 0 : e.get(SandboxKey);
	let s = a !== void 0 && o !== void 0 ? a(o) : void 0;
	return {
		entries: new Map(n.map((e) => {
			let t = a === void 0 || s !== void 0 && s.has(e.name);
			return [e.name, {
				deferred: e.deferred === !0,
				description: e.description,
				markdown: e.content,
				name: e.name,
				...t && { path: skillFilePath(e.name, i) },
				...e.owner !== void 0 && e.sourceId !== void 0 && { provenance: {
					identity: e.sourceId,
					revision: announcementDigest(`skill`, e.content),
					scope: function(e, t) {
						switch (e.kind) {
							case `application`: return JSON.stringify([e.kind, t]);
							case `extension`: return JSON.stringify([
								e.kind,
								t,
								e.mountId,
								e.packageName
							]);
							case `framework`: return JSON.stringify([
								e.kind,
								t,
								e.feature
							]);
						}
					}(e.owner, r)
				} }
			}];
		})),
		skillRoot: i
	};
}
function toCatalogDynamicSkill(e, t, n, r) {
	return {
		deferred: e.deferred === !0,
		description: e.description,
		markdown: stripSkillFrontmatter(e.markdown),
		name: e.name,
		path: n && e.revision !== void 0 ? skillFilePath(e.name, r) : void 0,
		source: t
	};
}
function readSkillsForPlan(e, t = activeAlsContext()) {
	let { entries: n, skillRoot: r } = resolveStaticSkillEntries(t, e);
	if (t === void 0) return {
		entries: n,
		skillRoot: r
	};
	let i = t.get(SandboxKey) !== void 0;
	let a = /* @__PURE__ */ new Map();
	for (let { id: n, skills: o } of ownedSkills(t, e?.orderedDynamicIds)) for (let e of o) a.set(e.name, toCatalogDynamicSkill(e, n, i, r));
	for (let [e, t] of n) a.has(e) || a.set(e, t);
	return {
		entries: a,
		skillRoot: r
	};
}
function skillsLayerFor(e) {
	return {
		id: `eve.skills`,
		label: `the agent's skills`,
		resolveTools: async (t, n) => {
			let r = await n();
			let { entries: i } = resolveStaticSkillEntries(t.container, e);
			return {
				...r,
				skills: mergeSkills(r.skills, i)
			};
		}
	};
}
function skillLayer(e, t) {
	let n = skillId(e);
	let r = authoredEvaluate(e.evaluate);
	let i = t?.install ?? (t?.orderedSkillIds === void 0 ? syncDynamicSkillFiles : (e) => syncDynamicSkillFiles(e, t.orderedSkillIds));
	return dynamicLayer({
		id: n,
		install: i,
		label: e.logicalPath
	}, async (t) => {
		let n = namedEntries(e, await r(t), SKILLS).map(({ entry: e, name: t }) => normalizeSkillPackage({
			...e,
			name: t
		}));
		if (n.length === 0) return null;
		let i = n.filter((e) => e.files.length > 1);
		return {
			value: parseJsonValue(n.map(toDurableSkill)),
			...i.length > 0 && { live: i }
		};
	}, { tools: (e, r, i) => {
		let a = t !== void 0 && `sandboxProvider` in t ? modelSkillRootForProvider(t.sandboxProvider) : modelSkillRootOf(i.container);
		let o = i.container.get(SandboxKey) !== void 0;
		let s = r?.value ?? null;
		let c = new Map((s ?? []).map((e) => [e.name, toCatalogDynamicSkill(e, n, o, a)]));
		return {
			...e,
			skills: mergeSkills(e.skills, c)
		};
	} });
}
function ownedSkills(e, t) {
	let n = /* @__PURE__ */ new Set();
	let r = slotsOf(e, `skill`);
	let i = t;
	return (i === void 0 ? r : (() => {
		let e = new Map(r.map((e) => [e.id, e]));
		return i.flatMap((t) => {
			let n = e.get(t);
			return n === void 0 ? [] : [n];
		});
	})()).map(({ id: e, live: t, slot: r }) => ({
		id: e,
		live: t,
		skills: (r.value ?? []).filter((e) => !n.has(e.name) && (n.add(e.name), !0))
	}));
}
async function syncDynamicSkillFiles(e, t) {
	let n = e.get(SandboxKey);
	if (n === void 0) return;
	let r = /* @__PURE__ */ new Set();
	let i = /* @__PURE__ */ new Map();
	let a = /* @__PURE__ */ new Map();
	for (let { live: n, skills: o } of ownedSkills(e, t)) {
		let e = new Map((n ?? []).map((e) => [e.name, e]));
		for (let t of o) {
			if (r.add(t.name), t.revision === void 0) continue;
			i.set(t.name, t.revision);
			let n = e.get(t.name)?.files;
			n !== void 0 && a.set(t.name, {
				description: t.description,
				files: n,
				content: t.markdown,
				name: t.name
			});
		}
	}
	(i.size !== 0 || Object.keys(e.get(DynamicSkillSandboxKey) ?? {}).length !== 0) && n.prepare(async (t) => {
		let o = e.get(DynamicSkillSandboxKey) ?? {};
		let s = sandboxIdentity(await n.captureState());
		let c = Object.keys(o).filter((e) => !r.has(e));
		let l = c.filter((e) => s !== null && o[e]?.startsWith(`${s}#`) === !0);
		let u = [...i.keys()].filter((e) => a.has(e) && (s === null || o[e] !== ((e) => `${s}#${i.get(e) ?? ``}`)(e)));
		if (c.length === 0 && u.length === 0) return;
		let d = { ...o };
		for (let e of c) l.includes(e) || delete d[e];
		if (l.length === 0 && u.length === 0) {
			e.set(DynamicSkillSandboxKey, d);
			return;
		}
		let f = await t();
		let p = u.map((e) => a.get(e)).filter((e) => e !== void 0);
		for (let { name: e } of p) delete d[e];
		p.length > 0 && e.set(DynamicSkillSandboxKey, { ...d }), await removeSkillPackages([...l, ...p.map((e) => e.name)], f);
		for (let e of l) delete d[e];
		if (p.length > 0) {
			await writeSkillPackagesToSandbox({
				sandbox: f,
				skills: p
			});
			let e = sandboxIdentity(await n.captureState());
			if (e !== null) for (let { name: t } of p) d[t] = `${e}#${i.get(t)}`;
		}
		e.set(DynamicSkillSandboxKey, d);
	});
}
async function removeSkillPackages(e, t) {
	let n;
	let r = !1;
	for (let i = 0; i < e.length; i += 8) {
		let a = await Promise.allSettled(e.slice(i, i + 8).map((e) => removeSkillPackageFromSandbox({
			name: e,
			sandbox: t
		})));
		for (let e of a) e.status === `rejected` && !r && (n = e.reason, r = !0);
		if (r) break;
	}
	if (r) throw n;
}
function skillId(e) {
	return `skill:${e.extensionNamespace ?? ``}:${e.slug}`;
}
const SKILLS = {
	is: isBrandedSkillEntry,
	made: `defineSkill()`,
	noun: `skill`,
	pattern: SKILL_NAME_PATTERN,
	qualifiedPattern: SKILL_NAME_PATTERN,
	rule: "Expected ASCII letters, digits, underscores, and dashes only, starting with a letter or digit, up to 64 characters."
};
function toDurableSkill(e) {
	let t = {
		markdown: e.content,
		description: e.description,
		name: e.name
	};
	return e.deferred === !0 && (t.deferred = !0), e.files.length > 1 && (t.revision = skillPackageRevision(e)), t;
}
function sandboxIdentity(e) {
	return e.session === null ? null : JSON.stringify(e.session);
}
function staticSkillsOptionsOf(e) {
	if (e.skills.static !== void 0) return {
		...e.nodeId !== void 0 && { nodeId: e.nodeId },
		...e.sandboxProvider !== void 0 && { sandboxProvider: e.sandboxProvider },
		skills: e.skills.static,
		...e.skills.syncStaticToSandbox !== void 0 && { syncStaticToSandbox: e.skills.syncStaticToSandbox }
	};
	if (e.skills.staticLayer === void 0) return {
		...e.nodeId !== void 0 && { nodeId: e.nodeId },
		...e.sandboxProvider !== void 0 && { sandboxProvider: e.sandboxProvider },
		skills: []
	};
}
const WorkspaceHostCwdKey = new ContextKey(`eve.step.workspace.hostCwd`);
const cachedHostCwdBySandbox = /* @__PURE__ */ new WeakMap();
async function resolveSandboxHostCwd() {
	let e = readActiveContextKey(WorkspaceHostCwdKey);
	if (e !== void 0) return e;
	let t = readActiveContextKey(SandboxKey);
	if (t === void 0) return;
	let n = cachedHostCwdBySandbox.get(t);
	if (n !== void 0) return n;
	try {
		let e = await t.get();
		if (e == null) return;
		let n = e.resolvePath(`.`);
		return cachedHostCwdBySandbox.set(t, n), updateActiveVirtualContext(WorkspaceHostCwdKey, () => n), n;
	} catch {}
}
function planHarnessParts(e, t) {
	let n = function(e) {
		let t = staticSkillsOptionsOf(e);
		let n = e.skills.dynamic.flatMap((e) => e.id === void 0 ? [] : [e.id]);
		let readSkills = () => readSkillsForPlan(t === void 0 ? n.length > 0 ? { orderedDynamicIds: n } : void 0 : {
			...t,
			orderedDynamicIds: n
		});
		let r = e.resolveHostCwd ?? (e.sandboxProvider === `host` ? resolveSandboxHostCwd : void 0);
		return {
			...e.capabilityHarnesses !== void 0 && { extraCapabilityHarnesses: e.capabilityHarnesses },
			...e.searchSources !== void 0 && { extraSearchSources: e.searchSources },
			hasDynamicSkills: e.skills.dynamic.length > 0,
			hasDynamicSubagents: e.subagents.length > 0,
			readSkills,
			...r !== void 0 && { resolveHostCwd: r },
			...e.sandboxProvider !== void 0 && { sandboxProvider: e.sandboxProvider },
			trackDynamicTools: e.tools.dynamic.length > 0 || e.subagents.length > 0 || e.schedules.length > 0,
			...e.workspaceSpec !== void 0 && { workspaceSpec: e.workspaceSpec }
		};
	}(e);
	let r = createRuntimeDirectoryHarness(n);
	let i = createRuntimeDirectoryPruneHarness(n);
	let a = createRuntimeCapabilityHarness({
		...n,
		...t?.skipTaskTools === !0 && { skipTaskTools: !0 }
	});
	let o = e.id ?? `agent.ts`;
	let s = resolveHarnessMount(e.harness);
	let c = e.harnessStack === void 0 ? s.replaceDefaults : e.harnessStack.naked;
	let l = e.harnessStack === void 0 ? !c || s.harness !== void 0 && (activeStagesOf(s.harness) & HARNESS_STAGE.selectTools) !== 0 : hasStage(e.harnessStack, `selectTools`);
	let u = e.memory.filter((e) => e.definition?.compact !== void 0).map((e) => stackOf([{
		harness: defineHarness({ compact: e.definition.compact }),
		label: `${e.label}.compaction`
	}]).layers[0]);
	let d = e.memory.map((e) => {
		if (e.definition?.compact === void 0) return e;
		let { compact: t, ...n } = e.definition;
		return {
			...e,
			definition: defineHarness(n).layers[0]
		};
	});
	let f = [...e.model.parent === void 0 ? [] : [e.model.parent], ...u];
	return {
		capabilities: a,
		directory: r,
		directoryPrune: i,
		label: o,
		mounted: s,
		naked: c,
		postLayers: [function(e, t) {
			return catalogFloorLayerFor({
				...e.agentApproval !== void 0 && { agentApproval: e.agentApproval },
				...e.channels !== void 0 && { channels: e.channels },
				defer: t
			});
		}(e, l), ...function(e) {
			let t = e.skills.staticLayer ?? (e.skills.static === void 0 ? void 0 : skillsLayerFor(staticSkillsOptionsOf(e)));
			let n = e.instructions.staticLayer ?? (e.instructions.static === void 0 ? void 0 : instructionsLayerFor(e.instructions.static));
			return [
				...t === void 0 ? [] : [t],
				...[...e.skills.dynamic].reverse(),
				...e.connections.hasAny && e.connections.layer !== void 0 ? [e.connections.layer] : [],
				...[...e.schedules].reverse(),
				...[...e.tools.dynamic].reverse(),
				...[...e.memory].reverse(),
				...[...e.subagents].reverse(),
				...e.tools.staticLayer === void 0 ? [] : [e.tools.staticLayer],
				...[...e.connections.dynamic].reverse(),
				...[...e.instructions.dynamic].reverse(),
				...n === void 0 ? [] : [n],
				...[...e.model.layers].reverse(),
				...[...e.hooks].reverse()
			];
		}({
			...e,
			memory: d
		})],
		preLayers: f
	};
}
function assembleAgentPlanLayers(e, t) {
	let { capabilities: n, directory: r, directoryPrune: i, mounted: a, naked: o, postLayers: s, preLayers: c } = planHarnessParts(e, t);
	return {
		harness: o ? a.harness !== void 0 && { replace: a.harness } : defineHarness({ use: [
			i,
			...a.harness === void 0 ? [] : [a.harness],
			r,
			n
		] }),
		postLayers: s,
		preLayers: !o && c.some((e) => e.label === `compiled-disabled-tools`) ? [...stackOf([{
			harness: i,
			label: `directory-prune`
		}]).layers, ...c] : c
	};
}
function isRemoteAgentDefinition(e) {
	return typeof e == `object` && !!e && e.kind === `remote`;
}
function lowerAgentConfigNode(e, t, n, r) {
	if (e.harness !== void 0 && e.experimental?.harness !== void 0) throw Error(`Agent "${t}" cannot set both "harness" and "experimental.harness". Pass only one.`);
	let i = combineApproval(r?.approval, e.approval);
	let a = e.limits?.sessionUsage === void 0 ? r?.sessionUsage : e.limits.sessionUsage;
	let o = r?.nodeId ?? `inline:${t}`;
	let s = r?.runtimeInstanceId ?? crypto.randomUUID();
	let c = r?.hasStableIdentity ?? (e.name !== void 0 || t !== `agent`);
	let l = n === void 0 ? function(e) {
		let { def: t, name: n } = e;
		let r = [
			`sandbox`,
			`memory`,
			`skills`,
			`hooks`,
			`connections`,
			`channels`,
			`schedules`,
			`extensions`
		].filter((e) => t[e] !== void 0);
		if (r.length > 0) throw Error(`Agent "${n}" uses inline ${r.join(`, `)}, which require the server runtime ("eve/experimental/agent").`);
		let { staticSystem: i, staticUser: a } = function(e, t) {
			if (e === void 0) return {
				staticSystem: [],
				staticUser: []
			};
			let n = Array.isArray(e) ? e : typeof e == `object` && e && !(`content` in e) && !isDynamicSentinel(e) ? Object.values(e) : [e];
			let r = [];
			let i = [];
			for (let e = 0; e < n.length; e++) {
				let a = n[e];
				if (typeof a == `string`) r.push(a);
				else if (typeof a == `object` && a && typeof a.content == `string`) a.role === `user` ? i.push({
					content: a.content,
					name: `inline_${e}`,
					role: `user`
				}) : r.push(a.content);
				else throw Error(`Agent "${t}" uses dynamic instructions, which require the server runtime ("eve/experimental/agent").`);
			}
			return {
				staticSystem: r,
				staticUser: i
			};
		}(t.instructions, n);
		let o = {};
		for (let [e, r] of Object.entries(t.tools ?? {})) {
			if (isDynamicSentinel(r)) throw Error(`Agent "${n}" uses dynamic tool "${e}", which requires the server runtime ("eve/experimental/agent").`);
			if (isWebSearchToolDefinition(r)) throw Error(`Agent "${n}" uses webSearch() tool "${e}", which requires the server runtime ("eve/experimental/agent").`);
			let t = lowerPortableTool(e, r) ?? r;
			registerStaticToolSource(e, r), o[e] = t;
		}
		let s = {};
		for (let [e, r] of Object.entries(t.subagents ?? {})) {
			if (isRemoteAgentDefinition(r) || isDynamicSentinel(r)) throw Error(`Agent "${n}" uses remote or dynamic subagent "${e}", which requires the server runtime ("eve/experimental/agent").`);
			s[e] = r;
		}
		return function(e, t) {
			if (isDynamicModelDefinition(e)) throw Error(`Agent "${t}" uses a dynamic model (defineDynamic/auto), which requires loadAgent() or a static model string / EveLanguageModel in createAgent().`);
			if (isDefinedModel(e)) throw Error(`Agent "${t}" uses defineModel() with connection auth, which requires a static model string or EveLanguageModel in createAgent().`);
			return e;
		}(t.model, n), {
			agentId: n,
			...t.disabledTools !== void 0 && { disabledTools: t.disabledTools },
			dynamicConnections: [],
			dynamicInstructions: [],
			dynamicSkills: [],
			dynamicSubagents: [],
			dynamicTools: [],
			hasConnections: !1,
			hooks: [],
			memory: [],
			modelLayers: [],
			schedules: [],
			staticInstructionsSystem: i,
			staticInstructionsUser: a,
			staticSkills: [],
			staticTools: o,
			...Object.keys(s).length > 0 && { subagents: s }
		};
	}({
		def: e,
		name: t
	}) : n.prepareNode({
		def: e,
		effectiveApproval: i,
		effectiveSessionUsage: a,
		hasStableIdentity: c,
		name: t,
		nodeId: o,
		runtimeInstanceId: s
	});
	let u = l.subagents ?? {};
	let d = e.tool !== !1 && Object.values(u).some((e) => e.tool !== !1);
	let { harness: f, postLayers: p, preLayers: m } = assembleAgentPlanLayers(definedFields({
		agentApproval: i,
		capabilityHarnesses: l.capabilityHarnesses,
		channels: l.channels,
		connections: definedFields({
			dynamic: l.dynamicConnections,
			hasAny: l.hasConnections,
			layer: l.connectionsLayer
		}),
		harness: e.harness ?? e.experimental?.harness,
		hooks: l.hooks,
		id: t,
		instructions: definedFields({
			dynamic: l.dynamicInstructions,
			static: l.staticInstructionsUser.length ? l.staticInstructionsUser : void 0
		}),
		memory: l.memory,
		model: {
			layers: l.modelLayers,
			...l.parentModelLayer !== void 0 && { parent: l.parentModelLayer }
		},
		nodeId: o,
		sandboxProvider: l.sandboxProvider,
		schedules: l.schedules,
		searchSources: l.searchSources,
		skills: l.staticSkills.length ? definedFields({
			dynamic: l.dynamicSkills,
			static: l.staticSkills,
			syncStaticToSandbox: l.syncStaticSkillsToSandbox
		}) : { dynamic: l.dynamicSkills },
		subagents: l.dynamicSubagents,
		tools: {
			dynamic: l.dynamicTools,
			...l.staticToolsLayer !== void 0 && { staticLayer: l.staticToolsLayer }
		},
		workspaceSpec: l.workspaceSpec
	}), d ? { skipTaskTools: !0 } : void 0);
	let h = [];
	if (e.tool !== !1) for (let [e, t] of Object.entries(u)) {
		if (t.tool === !1) continue;
		let r = t.tool === `deferred`;
		let l = lowerAgentConfigNode(t, e, n, {
			approval: i,
			description: t.description ?? `Subagent ${e}.`,
			hasStableIdentity: c,
			nodeId: `${o}/subagent:${e}`,
			runtimeInstanceId: s,
			sessionUsage: a
		});
		h.push([e, r ? Object.assign(l, { deferred: !0 }) : l]);
	}
	let g = l.disabledTools !== void 0 && l.disabledTools.length > 0 ? new Set(l.disabledTools) : void 0;
	let _ = g === void 0 ? void 0 : {
		id: `eve.compiled-disabled-tools`,
		label: `compiled-disabled-tools`,
		resolveTools: async (e, t) => {
			let n = await t();
			let r = new Map([...n.entries].filter(([e]) => !g.has(e)));
			return r.size === n.entries.size ? n : {
				...n,
				catalog: void 0,
				entries: r
			};
		}
	};
	let v = [
		...l.preLayers ?? [],
		...m,
		..._ === void 0 ? [] : [_]
	];
	let y = [...l.postLayers ?? [], ...p];
	let b = definedFields({
		sessionTimeoutMs: e.limits?.sessionTimeoutMs,
		sessionUsage: a
	});
	let x = definedFields({
		model: l.compactionModel,
		threshold: e.compaction?.threshold
	});
	let S = definedFields({
		approval: i,
		compaction: Object.keys(x).length > 0 ? x : void 0,
		defaultTools: e.defaultTools,
		eagerToolExecution: e.experimental?.eagerToolExecution === !0 || void 0,
		harness: f,
		id: l.agentId,
		instructions: l.staticInstructionsSystem.length ? l.staticInstructionsSystem : void 0,
		limits: Object.keys(b).length > 0 ? b : void 0,
		model: typeof e.model == `string` || e.model !== void 0 && !isDefinedModel(e.model) && !isDynamicModelDefinition(e.model) ? e.model : void 0,
		modelContextWindowTokens: e.modelContextWindowTokens,
		modelOptions: e.modelOptions,
		name: e.name ?? t,
		nodeId: o,
		postLayers: y.length > 0 ? y : void 0,
		preLayers: v.length > 0 ? v : void 0,
		reasoning: e.reasoning,
		resolveModel: l.resolveModel,
		subagents: h.length > 0 ? Object.fromEntries(h) : void 0,
		tools: l.staticToolsLayer === void 0 && Object.keys(l.staticTools).length > 0 ? l.staticTools : void 0
	});
	let C = r?.description === void 0 ? S : {
		...S,
		description: r.description
	};
	return l.stepLifecycle === void 0 ? C : bindCoreAgentStepLifecycle(C, l.stepLifecycle);
}
function instructionEntriesOf(e) {
	return e === void 0 ? [] : Array.isArray(e) ? e.map((e) => [void 0, e]) : typeof e == `object` && e && !(`content` in e) && !isDynamicSentinel(e) ? Object.entries(e) : [[void 0, e]];
}
function hookListOf(e) {
	return e === void 0 ? [] : Array.isArray(e) ? e.map((e, t) => [`hook-${t}`, e]) : Object.entries(e);
}
function skillEntriesOf(e, t = ``) {
	if (e === void 0) return [];
	let n = Array.isArray(e) ? e.map((e, t) => {
		if (isDynamicSentinel(e)) return [`skill_${t}`, e];
		let n = e.name;
		return [typeof n == `string` && n.length > 0 ? n : `skill-${t + 1}`, e];
	}) : Object.entries(e);
	return t === `` ? n : n.map(([e, n]) => [`${t}${e}`, n]);
}
const MOUNTED_EXTENSION = Symbol.for(`eve.mounted-extension`);
function isInlineExtensionSpec(e) {
	return typeof e == `object` && !!e && Reflect.get(e, MOUNTED_EXTENSION) !== !0 && !(`schema` in e && `config` in e);
}
function flattenAgentConfigExtensions(e) {
	if (e.extensions === void 0 || Object.keys(e.extensions).length === 0) return e;
	let { extensions: t, ...n } = e;
	let r = {};
	let i = instructionEntriesOf(e.instructions);
	i.forEach(([e, t], n) => {
		r[e ?? (i.length === 1 ? `instructions` : `instructions_${n}`)] = t;
	});
	let a = { ...e.tools };
	let o = Object.fromEntries(skillEntriesOf(e.skills));
	let s = Object.fromEntries(hookListOf(e.hooks));
	let c = { ...e.connections };
	let l = { ...e.channels };
	let u = { ...e.schedules };
	let d = { ...e.subagents };
	for (let [e, n] of Object.entries(t)) {
		if (!isInlineExtensionSpec(n)) continue;
		let t = `${e}__`;
		let i = instructionEntriesOf(n.instructions);
		i.forEach(([e, n], a) => {
			let o = `${t}${e ?? (i.length === 1 ? `instructions` : `instructions_${a}`)}`;
			o in r || (r[o] = n);
		});
		let addPrefixed = (e, n) => {
			for (let [r, i] of Object.entries(n ?? {})) {
				let n = `${t}${r}`;
				n in e || (e[n] = i);
			}
		};
		addPrefixed(a, n.tools);
		for (let [e, r] of skillEntriesOf(n.skills, t)) e in o || (o[e] = r);
		for (let [e, r] of hookListOf(n.hooks)) {
			let n = `${t}${e}`;
			n in s || (s[n] = r);
		}
		addPrefixed(c, n.connections), addPrefixed(l, n.channels), addPrefixed(u, n.schedules), addPrefixed(d, n.subagents);
	}
	return {
		...n,
		...Object.keys(l).length > 0 && { channels: l },
		...Object.keys(c).length > 0 && { connections: c },
		...Object.keys(s).length > 0 && { hooks: s },
		...Object.keys(r).length > 0 && { instructions: r },
		...Object.keys(u).length > 0 && { schedules: u },
		...Object.keys(o).length > 0 && { skills: o },
		...Object.keys(d).length > 0 && { subagents: d },
		...Object.keys(a).length > 0 && { tools: a }
	};
}
export { CORE_TASK_CANCEL_TOOL_NAME, CORE_TASK_WAIT_TOOL_NAME, ToolStubPlaybackKey, assembleCoreAgent, assertDynamicSentinelKeys, commitAfterTurnCall, createConnectionLazySource, createStickyState, defineState, dynamicEvaluate, flattenAgentConfigExtensions, hookListOf, instructionEntriesOf, isDynamicSentinel, isRemoteAgentDefinition, lowerAgentConfigNode, mountedStateKeyName, normalizeSkillPackage, observeToolOutput, runOutsideWorkflowStep, skillEntriesOf, skillLayer, skillPackageRevision, stubToolPath, writeSkillPackagesToSandbox };
