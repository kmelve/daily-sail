import { getBoundSandboxEnvironment, isSandboxEnvironment } from "./eve7.mjs";
const EVE_STATIC_BYTES_KEY = `__eveBase64Bytes`;
const staticResourceKey = (e, t) => e === void 0 || e === "__root__" ? t : `${e}::${t}`;
function extractSandboxProviderName(e) {
	if (isSandboxEnvironment(e)) return e.provider;
	if (typeof e == `function`) return getBoundSandboxEnvironment(e)?.provider;
	let t = typeof e == `object` && e ? e.environment : void 0;
	return isSandboxEnvironment(t) ? t.provider : void 0;
}
async function resolveEntryChannelModules(e, t) {
	if (t.length === 0) return e;
	let n = Object.fromEntries(Object.entries(e).map(([e, t]) => [e, { ...t }]));
	for (let [e, r] of t) {
		let t = n[e]?.[r];
		t !== void 0 && typeof t.default == `function` && (n[e][r] = {
			...t,
			default: await t.default()
		});
	}
	return n;
}
function assembleNodeConfig(e, t, n, r, i, a) {
	let mod = (e) => t.get(e)?.default;
	let staticVal = (e) => {
		let t = staticResourceKey(i, e);
		return function(e) {
			if (typeof e != `object` || !e || Array.isArray(e)) return e;
			let t = e.files;
			if (typeof t != `object` || !t || Array.isArray(t)) return e;
			let n = !1;
			let r = {};
			for (let [e, i] of Object.entries(t)) typeof i == `object` && i && !Array.isArray(i) && typeof i[EVE_STATIC_BYTES_KEY] == `string` ? (r[e] = new Uint8Array(Buffer.from(i[EVE_STATIC_BYTES_KEY], `base64`)), n = !0) : r[e] = i;
			return n ? {
				...e,
				files: r
			} : e;
		}(t in n ? n[t] : n[e]);
	};
	let valOf = (e) => e.kind === `static` ? staticVal(e.sourceId) : mod(e.sourceId);
	let o = e.configSourceId ? staticVal(e.configSourceId) ?? mod(e.configSourceId) : void 0;
	let mapObj = (e, t) => Object.fromEntries(Object.entries(e).map(([e, n]) => [e, t(n)]));
	let merge = (e, t) => Object.keys(e).length > 0 || t !== void 0 ? {
		...e,
		...t
	} : void 0;
	let s = e.sandboxSourceId ? t.get(e.sandboxSourceId) : void 0;
	let c = s === void 0 ? o?.sandbox : s.environment !== void 0 && typeof s.default == `function` ? {
		environment: s.environment,
		select: s.default
	} : s.default ?? s.environment;
	let l = e.instructions.length === 0 ? void 0 : e.instructions.every((e) => e.slot !== void 0) ? Object.fromEntries(e.instructions.map((e) => [e.slot, valOf(e)])) : e.instructions.map(valOf);
	let u = o?.compaction;
	let d = u?.threshold ?? u?.thresholdPercent;
	let f = u !== void 0 && (u.model !== void 0 || u.modelContextWindowTokens !== void 0 || d !== void 0) ? {
		...u.model !== void 0 && { model: u.model },
		...u.modelContextWindowTokens !== void 0 && { modelContextWindowTokens: u.modelContextWindowTokens },
		...d !== void 0 && { threshold: d }
	} : void 0;
	let p = o?.model ?? a;
	return {
		...o,
		...f !== void 0 && { compaction: f },
		...p !== void 0 && { model: p },
		channels: merge(mapObj(e.channels, mod), o?.channels),
		connections: merge(mapObj(e.connections, mod), o?.connections),
		...e.disabledTools?.length && { disabledTools: e.disabledTools },
		...Object.keys(e.hooks).length > 0 && { hooks: mapObj(e.hooks, mod) },
		id: o?.id ?? e.name,
		...l !== void 0 && { instructions: l },
		...Object.keys(e.memory).length > 0 && { memory: mapObj(e.memory, mod) },
		name: o?.name ?? e.name,
		...c !== void 0 && { sandbox: c },
		schedules: merge(mapObj(e.schedules, valOf), o?.schedules),
		skills: merge(mapObj(e.skills, valOf), o?.skills),
		subagents: merge(mapObj(e.subagents, (e) => e.kind === `node` ? r.get(e.nodeId) : mod(e.sourceId)), o?.subagents),
		tools: merge(mapObj(e.tools, mod), o?.tools),
		...(e.workspaceRootEntries?.length || e.workspaceSourcePaths?.length) && { workspaceSpec: {
			rootEntries: e.workspaceRootEntries ?? [],
			...e.workspaceSourcePaths?.length && { sourcePaths: e.workspaceSourcePaths }
		} }
	};
}
function assembleStaticAgentEntry(e, t) {
	let n = /* @__PURE__ */ new Map();
	let r = /* @__PURE__ */ new Set();
	let buildNode = (i) => {
		let a = n.get(i);
		if (a !== void 0) return a;
		if (r.has(i)) throw Error(`Circular subagent slot reference at "${i}".`);
		let o = e.nodeSlots[i];
		if (o === void 0) throw Error(`Missing static node slots for "${i}".`);
		r.add(i);
		for (let e of Object.values(o.subagents)) e.kind === `node` && buildNode(e.nodeId);
		r.delete(i);
		let s = assembleNodeConfig(o, new Map(Object.entries(t[i] ?? {})), e.staticResources, n, i);
		return n.set(i, s), s;
	};
	return {
		agentConfig: buildNode("__root__"),
		agentName: e.hostMetadata.agentName,
		hostMetadata: e.hostMetadata
	};
}
export { assembleStaticAgentEntry, extractSandboxProviderName, resolveEntryChannelModules };
