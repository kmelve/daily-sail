import { TOOL_BRAND, registrationOf, withRegistration, wrapResumableSpecStart } from "./eve53.mjs";
import { eveGlobal } from "./eve.mjs";
import { isObject, isPlainRecord } from "./eve19.mjs";
const DEFINITION_KEY = Symbol.for(`eve.definition-source-key`);
const resolvedSources = eveGlobal(`eve.resolved-definition-sources`, () => /* @__PURE__ */ new WeakMap());
const dynamicNameClaims = eveGlobal(`eve.dynamic-definition-name-claims`, () => /* @__PURE__ */ new Map());
const fallbackSources = eveGlobal(`eve.fallback-definition-sources`, () => /* @__PURE__ */ new Map());
function stampDefinitionKey(e, t) {
	Object.defineProperty(e, DEFINITION_KEY, {
		configurable: !0,
		value: t
	});
}
function connectionDefinitionKey(e, t) {
	return `connection:${JSON.stringify([e, t])}`;
}
function registerDefinitionSource(e, t, n) {
	addResolvedName(e, t.kind, t.name, `static`), n !== void 0 && function(e, t, n) {
		let r = fallbackSources.get(e);
		r === void 0 ? fallbackSources.set(e, {
			definitions: new WeakSet([t]),
			firstEntry: n,
			kind: n.kind,
			names: /* @__PURE__ */ new Set([n.name])
		}) : r.kind !== `ambiguous` && (r.kind === n.kind && (r.definitions.has(t) || r.names.has(n.name)) ? (r.definitions.add(t), r.names.add(n.name)) : fallbackSources.set(e, {
			conflict: `${formatDefinitionSourceForWarning(r.firstEntry)} and ${formatDefinitionSourceForWarning(n)}`,
			kind: `ambiguous`,
			warned: !1
		}));
	}(n, e, t);
}
function registerDynamicDefinitionSource(e, t) {
	addResolvedName(e, t.kind, t.name, `dynamic`), function(e, t) {
		let n = dynamicClaimKey(t.kind, t.name);
		let r = dynamicNameClaims.get(n);
		r === void 0 ? dynamicNameClaims.set(n, {
			firstEntry: t,
			owner: new WeakRef(e)
		}) : `ambiguous` in r || r.owner.deref() !== e && dynamicNameClaims.set(n, {
			ambiguous: !0,
			conflict: function(e, t) {
				return e.logicalPath === t.logicalPath ? e.logicalPath === void 0 ? `Multiple dynamic ${e.kind} definitions claimed "${e.name}".` : `Multiple dynamic ${e.kind} definitions from "${e.logicalPath}" claimed "${e.name}".` : `Conflicting definitions: ${formatDefinitionSourceForWarning(e)} and ${formatDefinitionSourceForWarning(t)}.`;
			}(r.firstEntry, t),
			warned: !1
		});
	}(e, t);
}
function addResolvedName(e, t, n, r) {
	let i = resolvedSources.get(e);
	(i === void 0 || i.kind !== t) && (i = {
		dynamicNames: /* @__PURE__ */ new Set(),
		kind: t,
		staticNames: /* @__PURE__ */ new Set()
	}, resolvedSources.set(e, i)), r === `static` ? i.staticNames.add(n) : i.dynamicNames.add(n);
}
function dynamicClaimKey(e, t) {
	return `${e}:${t}`;
}
function formatDefinitionSourceForWarning(e) {
	return e.logicalPath === void 0 ? `${e.kind} "${e.name}"` : `${e.kind} "${e.name}" from "${e.logicalPath}"`;
}
function defineTool(e) {
	return stampToolDefinition(e, `defineTool`);
}
const TOOL_ANNOTATION_KEYS = [
	`readOnlyHint`,
	`destructiveHint`,
	`idempotentHint`,
	`openWorldHint`
];
function normalizeToolMetadata(e, t, n) {
	if (e !== void 0 && (typeof e != `string` || e.trim() === ``)) throw Error(`${n} "title" must be a non-empty string.`);
	let r = e === void 0 ? {} : { title: e };
	if (t === void 0) return r;
	if (!isPlainRecord(t)) throw Error(`${n} "annotations" must be a plain object.`);
	let i = {};
	for (let e of Reflect.ownKeys(t)) {
		let r = TOOL_ANNOTATION_KEYS.find((t) => t === e);
		if (r === void 0) throw Error(`${n} Unknown key "annotations.${String(e)}". Supported keys: ${TOOL_ANNOTATION_KEYS.join(`, `)}.`);
		let a = t[r];
		if (a !== void 0) {
			if (typeof a != `boolean`) throw Error(`${n} "annotations.${r}" must be a boolean.`);
			i[r] = a;
		}
	}
	return Object.keys(i).length === 0 ? r : {
		...r,
		annotations: Object.freeze(i)
	};
}
function stampToolDefinition(e, t) {
	if (e.auth !== void 0) throw Error(`${t}: The "auth" field is no longer supported. Pass auth providers inline to ctx.getToken(provider) or ctx.requireAuth(provider).`);
	if (`approvalKey` in e) throw Error(`${t}: approvalKey is no longer supported. Use an approval policy for input-dependent decisions.`);
	if (normalizeToolMetadata(e.title, e.annotations, `${t}:`), Object.assign(e, { [TOOL_BRAND]: !0 }), t === `defineTool`) {
		let t = registrationOf(e);
		t?.kind === `durable` && !t.external && t.spec !== void 0 && t.execute !== void 0 && e.execute !== t.execute && typeof e.execute == `function` && Object.assign(e, withRegistration({
			...t,
			execute: e.execute,
			spec: wrapResumableSpecStart(t.spec, e.execute)
		}));
	}
	return stampDefinitionKey(e, `tool:${e.description}`), e;
}
function registerStaticToolSource(e, t) {
	if (!isObject(t)) return;
	let n = Reflect.get(t, `description`);
	registerDefinitionSource(t, {
		kind: `tool`,
		logicalPath: `tools/${e}.ts`,
		name: e
	}, typeof n == `string` ? `tool:${n}` : void 0);
}
const DISABLED_TOOL = Symbol.for(`eve.disabled-tool`);
function isDisabledToolSentinel(e) {
	return typeof e == `object` && !!e && Reflect.get(e, DISABLED_TOOL) === !0;
}
export { connectionDefinitionKey, defineTool, isDisabledToolSentinel, registerDefinitionSource, registerDynamicDefinitionSource, registerStaticToolSource, stampToolDefinition };
