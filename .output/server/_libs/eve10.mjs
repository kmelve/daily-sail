import { readWorkflowFunctionId } from "./eve8.mjs";
import { expectObjectRecord, getAuthoredModuleExport, materializeAuthoredModuleExport } from "./eve11.mjs";
import { getChannelBuildMetadata, isCompiledChannel, setChannelInstrumentationKind } from "./eve12.mjs";
import { DELETE, GET, HEAD, OPTIONS, POST, defineChannel, isDisabledRouteSentinel, isHttpRouteDefinition, isWebSocketRouteDefinition } from "./eve13.mjs";
import { createLogger, logError } from "./eve18.mjs";
import { isObject } from "./eve19.mjs";
import { context, createTraceState } from "./opentelemetry__api2.mjs";
import { defaultTextMapSetter, propagation } from "./opentelemetry__api3.mjs";
import { TraceFlags, metrics } from "./opentelemetry__api4.mjs";
import { SpanKind, SpanStatusCode, isSpanContextValid, trace } from "./opentelemetry__api5.mjs";
import { isJsonObjectValue, parseJsonObject } from "./eve25.mjs";
import { extractVercelConnectMetadata } from "./eve37.mjs";
import { clone, safeParse, toJSONSchema } from "./zod.mjs";
import { _enum, _null, any, array, boolean, discriminatedUnion, intersection, json, lazy, literal, looseObject, number, object, optional, preprocess, record, strictObject, string, union, unknown } from "./zod4.mjs";
import { datetime } from "./zod6.mjs";
import { workflowCallbackErrorMessage } from "./eve71.mjs";
import { isLoopbackHostname } from "./eve81.mjs";
import { escapeAuthChallengeParameter, readOAuthResourceOptions, routeAuth, sessionAuthFromResult } from "./eve83.mjs";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
import { workflowRuns } from "./eve129.mjs";
import { readAgentInfoRouteResponse, readRouteChannelName, readRouteSessionCreator, readSkillFileSource } from "./eve132.mjs";
import { isSafeSkillSegment, parseFrontmatterJson, parseSkillUri, readJsonBody, resolveMcpRequestPrincipals, skillFileUri } from "./eve154.mjs";
import { interactionJsonSchema } from "./eve189.mjs";
import { SkillReadError, comparePaths, isSkillEntryFileName } from "./eve190.mjs";
import { mapConcurrent } from "./eve191.mjs";
import { sep } from "node:path";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
function memoizeModuleNamespaceFactories(e) {
	return Object.freeze(Object.fromEntries(Object.entries(e).map(([e, t]) => {
		if (typeof t != `function`) return [e, t];
		let n;
		return [e, new Proxy(t, { apply(e, t, r) {
			return r.length > 0 ? Reflect.apply(e, t, r) : n ??= Promise.resolve().then(() => Reflect.apply(e, t, r)).catch((e) => {
				throw n = void 0, e;
			});
		} })];
	})));
}
const DEFAULT_TOOLS = [
	`bash`,
	`read_file`,
	`write_file`,
	`edit_file`,
	`web_fetch`,
	`web_search`
];
const DEFAULT_TOOL_MODULES = {
	bash: {
		logicalPath: `tools/bash.ts`,
		loadNamespace: () => import("./_12.mjs")
	},
	read_file: {
		logicalPath: `tools/read_file.ts`,
		loadNamespace: () => import("./_25.mjs")
	},
	write_file: {
		logicalPath: `tools/write_file.ts`,
		loadNamespace: () => import("./_26.mjs")
	},
	edit_file: {
		logicalPath: `tools/edit_file.ts`,
		loadNamespace: () => import("./_24.mjs")
	},
	web_fetch: {
		logicalPath: `tools/web_fetch.ts`,
		loadNamespace: () => import("./_58.mjs")
	},
	web_search: {
		logicalPath: `tools/web_search.ts`,
		loadNamespace: () => import("./_8.mjs")
	}
};
const REVISION = `eve:compiled-manifest-v54`;
const LOCAL_DEFAULT_MODULES = [
	{
		logicalPath: `agent.ts`,
		loadNamespace: () => import("./_38.mjs")
	},
	{
		logicalPath: `sandbox.ts`,
		semanticRevision: `eve:default-sandbox:v1`,
		loadNamespace: () => import("./_39.mjs")
	},
	...DEFAULT_TOOLS.map((e) => DEFAULT_TOOL_MODULES[e])
];
const FRAMEWORK_SOURCES = /* @__PURE__ */ new Map([[`eve:defaults`, new Map(LOCAL_DEFAULT_MODULES.map((e) => [e.logicalPath, e]))], [`eve:root-defaults`, new Map([
	{
		logicalPath: `tools/agent.ts`,
		loadNamespace: () => import("./_23.mjs")
	},
	{
		logicalPath: `channels/eve.ts`,
		loadNamespace: () => import("./_14.mjs")
	},
	{
		logicalPath: `channels/home.ts`,
		loadNamespace: () => import("./_15.mjs")
	}
].map((e) => [e.logicalPath, e]))]]);
async function loadFrameworkProgrammaticModule(e) {
	let t = FRAMEWORK_SOURCES.get(e.registryId);
	if (t === void 0) throw Error(`Unknown framework programmatic source "${e.registryId}".`);
	if (e.revision !== REVISION) throw Error(`Programmatic source "${e.registryId}" revision mismatch: artifact requires "${e.revision}", registry provides "${REVISION}".`);
	let n = t.get(e.moduleId);
	if (n === void 0) throw Error(`Programmatic source "${e.registryId}" does not register module "${e.moduleId}".`);
	if (n.semanticRevision !== e.semanticRevision) throw Error(`Programmatic module "${e.registryId}:${n.logicalPath}" semantic revision does not match the compiled binding.`);
	let r = await n.loadNamespace();
	if (typeof r != `object` || !r) throw Error(`Programmatic module "${e.registryId}:${n.logicalPath}" loader must return a module namespace object.`);
	return memoizeModuleNamespaceFactories(r);
}
function normalizeLogicalPath(e) {
	return e.replaceAll(sep, `/`).replace(/^\.\//, ``).replace(/^\/+/, ``);
}
function stripLogicalPathExtension(e) {
	let t = normalizeLogicalPath(e);
	let n = t.lastIndexOf(`/`);
	let r = t.lastIndexOf(`.`);
	return r === -1 || r < n ? t : t.slice(0, r);
}
function normalizeChannelDefinition(e, t) {
	if (!isCompiledChannel(e)) throw Error(`${t} Use \`defineChannel({ routes, ... })\` (or a wrapper like \`slackChannel\` / \`eveChannel\`) — bare \`{ fetch, receive? }\` channel objects are no longer supported.`);
	return e;
}
function sourceRefOf(e) {
	return {
		...e.exportName !== void 0 && { exportName: e.exportName },
		logicalPath: e.logicalPath,
		sourceId: e.sourceId,
		sourceKind: `module`
	};
}
function resolveChannelValue(e, t) {
	let n = stripLogicalPathExtension(e.logicalPath).replace(/^channels\//, ``);
	if (isDisabledRouteSentinel(t)) return {
		kind: `disabled`,
		name: n
	};
	let r = normalizeChannelDefinition(t, `Expected the channel export "${e.exportName ?? `default`}" from "${e.logicalPath}" to match the public eve shape.`);
	let i = getChannelBuildMetadata(r, n);
	for (let t of r.routes) if (readWorkflowFunctionId(t.handler) !== void 0) throw Error(`${e.logicalPath} (${t.method} ${t.path}): ${workflowCallbackErrorMessage(`channel`)}`);
	let a = r.adapter?.kind;
	let o = typeof a == `string` && a.length > 0 ? a : void 0;
	let s = extractVercelConnectMetadata(i?.externalCredentials);
	let c = r.routes.map((t) => ({
		...o !== void 0 && { adapterKind: o },
		...r.cors !== void 0 && { cors: r.cors },
		...sourceRefOf(e),
		kind: `channel`,
		...i?.manifest !== void 0 && { manifest: i.manifest },
		method: t.method.toUpperCase(),
		name: n,
		urlPath: t.path,
		...s !== void 0 && { vercelConnect: s }
	}));
	let l = new Map(c.map((e) => [`${e.sourceId}\0${e.method}\0${e.urlPath}`, function(e, t) {
		let n = t.routes.find((t) => t.method.toUpperCase() === e.method.toUpperCase() && t.path === e.urlPath);
		let r = `channel:${e.name}`;
		setChannelInstrumentationKind(t, r);
		let i = t.adapter && t.adapter.kind !== "http" ? function(e, t) {
			return Object.assign(Object.create(Object.getPrototypeOf(e)), e, { kind: t });
		}(t.adapter, r) : t.adapter;
		let a = n !== void 0 && e.method !== `WEBSOCKET` && isHttpRouteDefinition(n) ? n : void 0;
		let o = n !== void 0 && e.method === `WEBSOCKET` && isWebSocketRouteDefinition(n) ? n : void 0;
		return {
			adapter: i,
			...e.adapterKind !== void 0 && { adapterKind: e.adapterKind },
			cors: e.cors,
			definition: t,
			fetch: async (e, t) => a ? a.handler(e, t) : Response.json({
				error: `No matching route handler.`,
				ok: !1
			}, { status: 404 }),
			handler: a?.handler,
			...e.manifest !== void 0 && { manifest: e.manifest },
			method: e.method,
			name: e.name,
			receive: t.receive,
			turnPolicy: t.turnPolicy,
			urlPath: e.urlPath,
			...e.vercelConnect !== void 0 && { vercelConnect: e.vercelConnect },
			websocket: o?.handler,
			...sourceRefOf(e)
		};
	}(e, r)]));
	return {
		descriptors: c,
		kind: `channel`,
		name: n,
		offersSubscriptions: r.onEvent !== void 0,
		resolved: l
	};
}
async function resolveBundledRootChannels(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.effectiveRoutes) {
		let e = `${n.sourceId}\0${n.exportName ?? ``}`;
		t.has(e) || t.set(e, sourceRefOf(n));
	}
	let n = /* @__PURE__ */ new Map();
	for (let r of t.values()) {
		let t = e.modules[r.sourceId];
		let i = `Missing compiled module namespace for channel source "${r.sourceId}".`;
		let a = expectObjectRecord(t, i);
		let o = resolveChannelValue(r, await materializeAuthoredModuleExport(getAuthoredModuleExport(a, r)));
		if (o.kind !== `disabled`) for (let [e, t] of o.resolved) n.set(e, t);
	}
	return e.effectiveRoutes.map((e) => {
		let t = n.get(`${e.sourceId}\0${e.method}\0${e.urlPath}`);
		if (t === void 0) throw Error(`Missing resolved channel route ${e.method} ${e.urlPath} from "${e.logicalPath}".`);
		return t;
	});
}
const e$1 = /* @__PURE__ */ new Set([`https://json-schema.org/draft/2020-12/schema`, `http://json-schema.org/draft/2020-12/schema`]), t$2 = /* @__PURE__ */ new Set([`https://json-schema.org/draft/2019-09/schema`, `http://json-schema.org/draft/2019-09/schema`]), n$2 = /* @__PURE__ */ new Set([`https://json-schema.org/draft-07/schema`, `http://json-schema.org/draft-07/schema`]), r$2 = /* @__PURE__ */ new Set([`https://json-schema.org/draft-06/schema`, `http://json-schema.org/draft-06/schema`]);
function i$1(e) {
	return typeof e == `string` && t$2.has(e.replace(/#$/, ``));
}
function a$1(i, a) {
	if (!(`$schema` in i) || typeof i.$schema != `string`) return `2020-12`;
	let o = i.$schema.replace(/#$/, ``);
	if (e$1.has(o)) return `2020-12`;
	if (t$2.has(o)) return `2019-09`;
	if (n$2.has(o) || r$2.has(o)) return `draft-7`;
	throw Error(`JSON Schema declares an unsupported dialect ("$schema": "${i.$schema.slice(0, 200)}"). The default validator supports JSON Schema 2020-12, 2019-09, draft-07, and draft-06; ${a}`);
}
var d$1 = Object.create, f$1 = Object.defineProperty, p$1 = Object.getOwnPropertyDescriptor, m$1 = Object.getOwnPropertyNames, h$1 = Object.getPrototypeOf, g$1 = Object.prototype.hasOwnProperty, e = (e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports), v$1 = (e, t, n, r) => {
	if (t && typeof t == `object` || typeof t == `function`) for (var i = m$1(t), a = 0, o = i.length, s; a < o; a++) s = i[a], !g$1.call(e, s) && s !== n && f$1(e, s, {
		get: ((e) => t[e]).bind(null, s),
		enumerable: !(r = p$1(t, s)) || r.enumerable
	});
	return e;
}, t$1 = (e, t, n) => (n = e == null ? {} : d$1(h$1(e)), v$1(t || !e || !e.__esModule ? f$1(n, `default`, {
	value: e,
	enumerable: !0
}) : n, e));
const b$1 = [
	`2025-11-25`,
	`2025-06-18`,
	`2025-03-26`,
	`2024-11-05`,
	`2024-10-07`
], x$1 = `io.modelcontextprotocol/protocolVersion`, S = `io.modelcontextprotocol/clientInfo`, C = `io.modelcontextprotocol/serverInfo`, w = `io.modelcontextprotocol/clientCapabilities`, T = `io.modelcontextprotocol/subscriptionId`, E = `io.modelcontextprotocol/logLevel`;
function D(e) {
	let t = 0, n;
	function r() {
		let n = e._zod.def, r = n.type === `array` ? n.element : n.valueType, i = clone(r);
		return i._zod.run = (e, n) => {
			if (t >= 10) return e;
			let i = r._zod.run(e, n);
			return t += i.issues.length, i;
		}, clone(e, {
			...n,
			[n.type === `array` ? `element` : `valueType`]: i
		});
	}
	return e._zod.run = (e, i) => {
		let a = t;
		t = 0;
		try {
			let a = (n ??= r())._zod.run(e, i);
			if (t >= 10) {
				a.issues.length === 0 && a.issues.push({
					code: `custom`,
					input: e.value
				});
				for (let e of a.issues) Object.assign(e, { continue: !1 });
			}
			return a;
		} finally {
			t = a;
		}
	}, e;
}
function n$1(e) {
	return D(array(e));
}
function r$1(e) {
	return D(record(string(), e));
}
const A = any().refine((e) => typeof e == `number` && !Number.isNaN(e)).meta({ type: `number` }), j = lazy(() => union([
	string(),
	A,
	boolean(),
	_null(),
	record(string(), j),
	array(j)
]).check((e) => {
	for (let t of e.issues) Object.assign(t, { continue: !1 });
})), M = record(string(), j);
array(j);
const ee = union([string(), number().int()]), te = string(), ne = object({ ttl: number().optional() }), re = object({ taskId: string() }), ie = looseObject({
	progressToken: ee.optional(),
	"io.modelcontextprotocol/related-task": re.optional()
}), N = object({ _meta: ie.optional() }), P = N.extend({ task: ne.optional() }), F = object({
	method: string(),
	params: N.loose().optional()
}), I = object({ _meta: ie.optional() }), L = object({
	method: string(),
	params: I.loose().optional()
}), ae = looseObject({ get [C]() {
	return ge.optional().catch(void 0);
} }), R = looseObject({ _meta: ae.optional() }), z = union([string(), number().int()]), oe = object({
	jsonrpc: literal(`2.0`),
	id: z,
	...F.shape
}).strict(), se = object({
	jsonrpc: literal(`2.0`),
	...L.shape
}).strict(), ce = object({
	jsonrpc: literal(`2.0`),
	id: z,
	result: R
}).strict(), le = object({
	jsonrpc: literal(`2.0`),
	id: z.optional(),
	error: object({
		code: number().int(),
		message: string(),
		data: unknown().optional()
	})
}).strict(), ue = union([
	oe,
	se,
	ce,
	le
]);
union([ce, le]);
const de = R.strict(), fe = I.extend({
	requestId: z.optional(),
	reason: string().optional()
}), pe = L.extend({
	method: literal(`notifications/cancelled`),
	params: fe
}), me = object({
	src: string(),
	mimeType: string().optional(),
	sizes: n$1(string()).optional(),
	theme: _enum([`light`, `dark`]).optional()
}), B = object({ icons: n$1(me).optional() }), he = object({
	name: string(),
	title: string().optional()
}), ge = he.extend({
	...he.shape,
	...B.shape,
	version: string(),
	websiteUrl: string().optional(),
	description: string().optional()
}), _e = intersection(object({ applyDefaults: boolean().optional() }), M.overwrite(({ applyDefaults: e, ...t }) => t)), et = preprocess((e) => e && typeof e == `object` && !Array.isArray(e) && Object.keys(e).length === 0 ? { form: {} } : e, intersection(object({
	form: _e.optional(),
	url: M.optional()
}), M.overwrite(({ form: e, url: t, ...n }) => n).optional())), tt = looseObject({
	list: M.optional(),
	cancel: M.optional(),
	requests: looseObject({
		sampling: looseObject({ createMessage: M.optional() }).optional(),
		elicitation: looseObject({ create: M.optional() }).optional()
	}).optional()
}), nt = looseObject({
	list: M.optional(),
	cancel: M.optional(),
	requests: looseObject({ tools: looseObject({ call: M.optional() }).optional() }).optional()
}), rt = object({
	experimental: r$1(M).optional(),
	sampling: object({
		context: M.optional(),
		tools: M.optional()
	}).optional(),
	elicitation: et.optional(),
	roots: object({ listChanged: boolean().optional() }).optional(),
	tasks: tt.optional(),
	extensions: r$1(M).optional()
}), it = N.extend({
	protocolVersion: string(),
	capabilities: rt,
	clientInfo: ge
}), at = F.extend({
	method: literal(`initialize`),
	params: it
}), ot = object({
	experimental: r$1(M).optional(),
	logging: M.optional(),
	completions: M.optional(),
	prompts: object({ listChanged: boolean().optional() }).optional(),
	resources: object({
		subscribe: boolean().optional(),
		listChanged: boolean().optional()
	}).optional(),
	tools: object({ listChanged: boolean().optional() }).optional(),
	tasks: nt.optional(),
	extensions: r$1(M).optional()
}), st = R.extend({
	protocolVersion: string(),
	capabilities: ot,
	serverInfo: ge,
	instructions: string().optional()
}), ct = L.extend({
	method: literal(`notifications/initialized`),
	params: I.optional()
}), lt = F.extend({
	method: literal(`server/discover`),
	params: N.optional()
}), ut = R.extend({
	supportedVersions: n$1(string()),
	capabilities: ot,
	instructions: string().optional()
}), dt = F.extend({
	method: literal(`ping`),
	params: N.optional()
}), ft = object({
	progress: number(),
	total: optional(number()),
	message: optional(string())
}), pt = object({
	...I.shape,
	...ft.shape,
	progressToken: ee
}), mt = L.extend({
	method: literal(`notifications/progress`),
	params: pt
}), ht = N.extend({ cursor: te.optional() }), gt = F.extend({ params: ht.optional() }), _t = R.extend({ nextCursor: te.optional() }), en = object({
	uri: string(),
	mimeType: optional(string()),
	_meta: record(string(), unknown()).optional()
}), tn = en.extend({ text: string() }), nn = string().refine((e) => {
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}, { message: `Invalid Base64 string` }), rn = en.extend({ blob: nn }), an = _enum([`user`, `assistant`]), on = object({
	audience: n$1(an).optional(),
	priority: number().min(0).max(1).optional(),
	lastModified: datetime({ offset: !0 }).optional()
}), sn = object({
	...he.shape,
	...B.shape,
	uri: string(),
	description: optional(string()),
	mimeType: optional(string()),
	size: optional(number()),
	annotations: on.optional(),
	_meta: optional(looseObject({}))
}), cn = object({
	...he.shape,
	...B.shape,
	uriTemplate: string(),
	description: optional(string()),
	mimeType: optional(string()),
	annotations: on.optional(),
	_meta: optional(looseObject({}))
}), ln = gt.extend({ method: literal(`resources/list`) }), un = _t.extend({ resources: n$1(sn) }), dn = gt.extend({ method: literal(`resources/templates/list`) }), fn = _t.extend({ resourceTemplates: n$1(cn) }), pn = N.extend({ uri: string() }), V = F.extend({
	method: literal(`resources/read`),
	params: pn
}), mn = R.extend({ contents: n$1(union([tn, rn])) }), hn = L.extend({
	method: literal(`notifications/resources/list_changed`),
	params: I.optional()
}), gn = F.extend({
	method: literal(`resources/subscribe`),
	params: pn
}), _n = F.extend({
	method: literal(`resources/unsubscribe`),
	params: pn
}), er = object({
	toolsListChanged: boolean().optional(),
	promptsListChanged: boolean().optional(),
	resourcesListChanged: boolean().optional(),
	resourceSubscriptions: n$1(string()).optional()
}), tr = N.extend({ notifications: er }), nr = F.extend({
	method: literal(`subscriptions/listen`),
	params: tr
}), rr = I.extend({ notifications: er }), ir = L.extend({
	method: literal(`notifications/subscriptions/acknowledged`),
	params: rr
}), ar = ae.extend({ [T]: z }), or = R.extend({ _meta: ar }), sr = I.extend({ uri: string() }), cr = L.extend({
	method: literal(`notifications/resources/updated`),
	params: sr
}), lr = object({
	name: string(),
	description: optional(string()),
	required: optional(boolean())
}), ur = object({
	...he.shape,
	...B.shape,
	description: optional(string()),
	arguments: optional(n$1(lr)),
	_meta: optional(looseObject({}))
}), dr = gt.extend({ method: literal(`prompts/list`) }), fr = _t.extend({ prompts: n$1(ur) }), pr = N.extend({
	name: string(),
	arguments: r$1(string()).optional()
}), mr = F.extend({
	method: literal(`prompts/get`),
	params: pr
}), hr = object({
	type: literal(`text`),
	text: string(),
	annotations: on.optional(),
	_meta: record(string(), unknown()).optional()
}), gr = object({
	type: literal(`image`),
	data: nn,
	mimeType: string(),
	annotations: on.optional(),
	_meta: record(string(), unknown()).optional()
}), _r = object({
	type: literal(`audio`),
	data: nn,
	mimeType: string(),
	annotations: on.optional(),
	_meta: record(string(), unknown()).optional()
}), ei = object({
	type: literal(`tool_use`),
	name: string(),
	id: string(),
	input: record(string(), unknown()),
	_meta: record(string(), unknown()).optional()
}), ti = object({
	type: literal(`resource`),
	resource: union([tn, rn]),
	annotations: on.optional(),
	_meta: record(string(), unknown()).optional()
}), ni = sn.extend({ type: literal(`resource_link`) }), ri = union([
	hr,
	gr,
	_r,
	ni,
	ti
]), ii = object({
	role: an,
	content: ri
}), ai = R.extend({
	description: string().optional(),
	messages: n$1(ii)
}), oi = L.extend({
	method: literal(`notifications/prompts/list_changed`),
	params: I.optional()
}), H = object({
	title: string().optional(),
	readOnlyHint: boolean().optional(),
	destructiveHint: boolean().optional(),
	idempotentHint: boolean().optional(),
	openWorldHint: boolean().optional()
}), U = object({ taskSupport: _enum([
	`required`,
	`optional`,
	`forbidden`
]).optional() }), si = object({
	...he.shape,
	...B.shape,
	description: string().optional(),
	inputSchema: object({
		type: literal(`object`),
		properties: r$1(j).optional(),
		required: n$1(string()).optional()
	}).catchall(unknown()),
	outputSchema: looseObject({ $schema: string().optional() }).optional(),
	annotations: H.optional(),
	execution: U.optional(),
	_meta: record(string(), unknown()).optional()
}), ci = gt.extend({ method: literal(`tools/list`) }), li = _t.extend({ tools: n$1(si) }), ui = R.extend({
	content: n$1(ri).default([]),
	structuredContent: unknown().optional(),
	isError: boolean().optional()
});
ui.or(R.extend({ toolResult: unknown() }));
const di = P.extend({
	name: string(),
	arguments: record(string(), unknown()).optional()
}), fi = F.extend({
	method: literal(`tools/call`),
	params: di
}), pi = L.extend({
	method: literal(`notifications/tools/list_changed`),
	params: I.optional()
});
object({
	autoRefresh: boolean().default(!0),
	debounceMs: number().int().nonnegative().default(300)
});
const mi = _enum([
	`debug`,
	`info`,
	`notice`,
	`warning`,
	`error`,
	`critical`,
	`alert`,
	`emergency`
]), hi = N.extend({ level: mi }), gi = F.extend({
	method: literal(`logging/setLevel`),
	params: hi
}), _i = I.extend({
	level: mi,
	logger: string().optional(),
	data: unknown()
}), ea = L.extend({
	method: literal(`notifications/message`),
	params: _i
}), ta = object({ name: string().optional() }), na = object({
	hints: n$1(ta).optional(),
	costPriority: number().min(0).max(1).optional(),
	speedPriority: number().min(0).max(1).optional(),
	intelligencePriority: number().min(0).max(1).optional()
}), ra = object({ mode: _enum([
	`auto`,
	`required`,
	`none`
]).optional() }), ia = object({
	type: literal(`tool_result`),
	toolUseId: string().describe(`The unique identifier for the corresponding tool call.`),
	content: n$1(ri),
	structuredContent: unknown().optional(),
	isError: boolean().optional(),
	_meta: record(string(), unknown()).optional()
}), aa = discriminatedUnion(`type`, [
	hr,
	gr,
	_r
]), oa = discriminatedUnion(`type`, [
	hr,
	gr,
	_r,
	ei,
	ia
]), W = object({
	role: an,
	content: union([oa, n$1(oa)]),
	_meta: record(string(), unknown()).optional()
}), sa = P.extend({
	messages: n$1(W),
	modelPreferences: na.optional(),
	systemPrompt: string().optional(),
	includeContext: _enum([
		`none`,
		`thisServer`,
		`allServers`
	]).optional(),
	temperature: number().optional(),
	maxTokens: number().int(),
	stopSequences: n$1(string()).optional(),
	metadata: M.optional(),
	tools: n$1(si).optional(),
	toolChoice: ra.optional()
}), ca = F.extend({
	method: literal(`sampling/createMessage`),
	params: sa
}), la = R.extend({
	model: string(),
	stopReason: optional(_enum([
		`endTurn`,
		`stopSequence`,
		`maxTokens`
	]).or(string())),
	role: an,
	content: aa
}), ua = R.extend({
	model: string(),
	stopReason: optional(_enum([
		`endTurn`,
		`stopSequence`,
		`maxTokens`,
		`toolUse`
	]).or(string())),
	role: an,
	content: union([oa, n$1(oa)])
}), da = object({
	type: literal(`boolean`),
	title: string().optional(),
	description: string().optional(),
	default: boolean().optional()
}), fa = object({
	type: literal(`string`),
	title: string().optional(),
	description: string().optional(),
	minLength: number().optional(),
	maxLength: number().optional(),
	format: _enum([
		`email`,
		`uri`,
		`date`,
		`date-time`
	]).optional(),
	default: string().optional()
}), G = object({
	type: _enum([`number`, `integer`]),
	title: string().optional(),
	description: string().optional(),
	minimum: number().optional(),
	maximum: number().optional(),
	default: number().optional()
}), pa = object({
	type: literal(`string`),
	title: string().optional(),
	description: string().optional(),
	enum: n$1(string()),
	default: string().optional()
}), ma = object({
	type: literal(`string`),
	title: string().optional(),
	description: string().optional(),
	oneOf: n$1(object({
		const: string(),
		title: string()
	})),
	default: string().optional()
}), ha = object({
	type: literal(`string`),
	title: string().optional(),
	description: string().optional(),
	enum: n$1(string()),
	enumNames: n$1(string()).optional(),
	default: string().optional()
}), ga = union([pa, ma]), _a = object({
	type: literal(`array`),
	title: string().optional(),
	description: string().optional(),
	minItems: number().optional(),
	maxItems: number().optional(),
	items: object({
		type: literal(`string`),
		enum: n$1(string())
	}),
	default: n$1(string()).optional()
}), eo = object({
	type: literal(`array`),
	title: string().optional(),
	description: string().optional(),
	minItems: number().optional(),
	maxItems: number().optional(),
	items: object({ anyOf: n$1(object({
		const: string(),
		title: string()
	})) }),
	default: n$1(string()).optional()
}), to = union([_a, eo]), no = union([
	ha,
	ga,
	to
]), ro = union([
	no,
	da,
	fa,
	G
]), io = P.extend({
	mode: literal(`form`).optional(),
	message: string(),
	requestedSchema: object({
		type: literal(`object`),
		properties: r$1(ro),
		required: n$1(string()).optional()
	}).catchall(unknown())
}), ao = P.extend({
	mode: literal(`url`),
	message: string(),
	elicitationId: string(),
	url: string().url()
}), oo = union([io, ao]), so = F.extend({
	method: literal(`elicitation/create`),
	params: oo
}), co = I.extend({ elicitationId: string() }), lo = L.extend({
	method: literal(`notifications/elicitation/complete`),
	params: co
}), uo = R.extend({
	action: _enum([
		`accept`,
		`decline`,
		`cancel`
	]),
	content: preprocess((e) => e === null ? void 0 : e, r$1(union([
		string(),
		number(),
		boolean(),
		n$1(string())
	])).optional())
}), fo = object({
	type: literal(`ref/resource`),
	uri: string()
}), po = object({
	type: literal(`ref/prompt`),
	name: string()
}), mo = N.extend({
	ref: union([po, fo]),
	argument: object({
		name: string(),
		value: string()
	}),
	context: object({ arguments: r$1(string()).optional() }).optional()
}), ho = F.extend({
	method: literal(`completion/complete`),
	params: mo
}), go = R.extend({ completion: looseObject({
	values: D(array(string()).max(100)),
	total: optional(number().int()),
	hasMore: optional(boolean())
}) }), _o = object({
	uri: string().startsWith(`file://`),
	name: string().optional(),
	_meta: record(string(), unknown()).optional()
}), es = F.extend({
	method: literal(`roots/list`),
	params: N.optional()
}), ts = R.extend({ roots: n$1(_o) }), ns = L.extend({
	method: literal(`notifications/roots/list_changed`),
	params: I.optional()
});
looseObject({
	ttl: number().optional(),
	pollInterval: number().optional()
});
const rs = _enum([
	`working`,
	`input_required`,
	`completed`,
	`failed`,
	`cancelled`
]), is = object({
	taskId: string(),
	status: rs,
	ttl: union([number(), _null()]),
	createdAt: string(),
	lastUpdatedAt: string(),
	pollInterval: optional(number()),
	statusMessage: optional(string())
});
R.extend({ task: is });
const as = I.merge(is);
L.extend({
	method: literal(`notifications/tasks/status`),
	params: as
}), F.extend({
	method: literal(`tasks/get`),
	params: N.extend({ taskId: string() })
}), R.merge(is), F.extend({
	method: literal(`tasks/result`),
	params: N.extend({ taskId: string() })
}), R.loose(), gt.extend({ method: literal(`tasks/list`) }), _t.extend({ tasks: n$1(is) }), F.extend({
	method: literal(`tasks/cancel`),
	params: N.extend({ taskId: string() })
}), R.merge(is), union([
	dt,
	at,
	lt,
	ho,
	gi,
	mr,
	dr,
	ln,
	dn,
	V,
	gn,
	_n,
	nr,
	fi,
	ci
]), union([
	pe,
	mt,
	ct,
	ns
]), union([
	de,
	la,
	ua,
	uo,
	ts
]), union([
	dt,
	ca,
	so,
	es
]), union([
	pe,
	mt,
	ea,
	cr,
	hn,
	pi,
	oi,
	ir,
	lo
]), union([
	de,
	st,
	ut,
	go,
	ai,
	fr,
	un,
	fn,
	mn,
	ui,
	li,
	or
]);
const os = Symbol.for(`mcp.sdk.errorBrands`);
function ss(e, t) {
	let n = /* @__PURE__ */ new Set(), r = t;
	for (; typeof r == `function`;) {
		let e = r.mcpBrand;
		Object.prototype.hasOwnProperty.call(r, `mcpBrand`) && typeof e == `string` && n.add(e), r = Object.getPrototypeOf(r);
	}
	n.size !== 0 && Object.defineProperty(e, os, {
		value: n,
		enumerable: !1,
		configurable: !0
	});
}
function cs(e, t) {
	try {
		if (typeof t == `object` && t && Object.prototype.hasOwnProperty.call(e, `mcpBrand`) && typeof e.mcpBrand == `string` && Object.prototype.hasOwnProperty.call(t, os)) {
			let n = t[os];
			if (n && typeof n.has == `function` && n.has(e.mcpBrand)) return !0;
		}
	} catch {}
	return Function.prototype[Symbol.hasInstance].call(e, t);
}
let ls = /* @__PURE__ */ function(e) {
	return e.InvalidRequest = `invalid_request`, e.InvalidClient = `invalid_client`, e.InvalidGrant = `invalid_grant`, e.UnauthorizedClient = `unauthorized_client`, e.UnsupportedGrantType = `unsupported_grant_type`, e.InvalidScope = `invalid_scope`, e.AccessDenied = `access_denied`, e.ServerError = `server_error`, e.TemporarilyUnavailable = `temporarily_unavailable`, e.UnsupportedResponseType = `unsupported_response_type`, e.UnsupportedTokenType = `unsupported_token_type`, e.InvalidToken = `invalid_token`, e.MethodNotAllowed = `method_not_allowed`, e.TooManyRequests = `too_many_requests`, e.InvalidClientMetadata = `invalid_client_metadata`, e.InvalidRedirectUri = `invalid_redirect_uri`, e.InsufficientScope = `insufficient_scope`, e.InvalidTarget = `invalid_target`, e.InvalidDpopProof = `invalid_dpop_proof`, e.UseDpopNonce = `use_dpop_nonce`, e;
}({});
var us = class e extends Error {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.OAuthError` });
	}
	static [Symbol.hasInstance](e) {
		return cs(this, e);
	}
	static isInstance(e) {
		if (typeof this != `function`) throw TypeError("isInstance must be called on the class (e.g. `SdkError.isInstance(value)`); for callbacks use `v => SdkError.isInstance(v)`");
		return cs(this, e);
	}
	constructor(e, t, n) {
		super(t), this.code = e, this.errorUri = n, this.name = `OAuthError`, ss(this, new.target);
	}
	toResponseObject() {
		let e = {
			error: this.code,
			error_description: this.message
		};
		return this.errorUri && (e.error_uri = this.errorUri), e;
	}
	static fromResponse(t) {
		return new e(t.error, t.error_description ?? t.error, t.error_uri);
	}
};
let K = /* @__PURE__ */ function(e) {
	return e.NotConnected = `NOT_CONNECTED`, e.AlreadyConnected = `ALREADY_CONNECTED`, e.NotInitialized = `NOT_INITIALIZED`, e.CapabilityNotSupported = `CAPABILITY_NOT_SUPPORTED`, e.RequestTimeout = `REQUEST_TIMEOUT`, e.ConnectionClosed = `CONNECTION_CLOSED`, e.SendFailed = `SEND_FAILED`, e.InvalidResult = `INVALID_RESULT`, e.UnsupportedResultType = `UNSUPPORTED_RESULT_TYPE`, e.InputRequiredRoundsExceeded = `INPUT_REQUIRED_ROUNDS_EXCEEDED`, e.ListPaginationExceeded = `LIST_PAGINATION_EXCEEDED`, e.MethodNotSupportedByProtocolVersion = `METHOD_NOT_SUPPORTED_BY_PROTOCOL_VERSION`, e.EraNegotiationFailed = `ERA_NEGOTIATION_FAILED`, e.ClientHttpNotImplemented = `CLIENT_HTTP_NOT_IMPLEMENTED`, e.ClientHttpAuthentication = `CLIENT_HTTP_AUTHENTICATION`, e.ClientHttpForbidden = `CLIENT_HTTP_FORBIDDEN`, e.ClientHttpUnexpectedContent = `CLIENT_HTTP_UNEXPECTED_CONTENT`, e.ClientHttpFailedToOpenStream = `CLIENT_HTTP_FAILED_TO_OPEN_STREAM`, e.ClientHttpFailedToTerminateSession = `CLIENT_HTTP_FAILED_TO_TERMINATE_SESSION`, e;
}({});
var q = class extends Error {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.SdkError` });
	}
	static [Symbol.hasInstance](e) {
		return cs(this, e);
	}
	static isInstance(e) {
		if (typeof this != `function`) throw TypeError("isInstance must be called on the class (e.g. `SdkError.isInstance(value)`); for callbacks use `v => SdkError.isInstance(v)`");
		return cs(this, e);
	}
	constructor(e, t, n, r) {
		super(t, r), this.code = e, this.data = n, this.name = `SdkError`, ss(this, new.target);
	}
};
(class extends q {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.SdkHttpError` });
	}
	constructor(e, t, n, r) {
		super(e, t, n, r), this.name = `SdkHttpError`;
	}
	get status() {
		return this.data.status;
	}
	get statusText() {
		return this.data.statusText;
	}
});
const ds = {};
function fs(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function ps(e, t, n) {
	return e === `elicitation` && t === `form` && n.form === void 0 && n.url === void 0;
}
function ms(e, t) {
	let n = {};
	for (let [r, i] of Object.entries(e)) {
		if (i === void 0) continue;
		let e = t === void 0 ? void 0 : t[r];
		if (e === void 0) n[r] = i;
		else if (fs(i) && fs(e)) {
			let t = {};
			for (let [n, a] of Object.entries(i)) a !== void 0 && e[n] === void 0 && !ps(r, n, e) && (t[n] = a);
			Object.keys(t).length > 0 && (n[r] = t);
		}
	}
	return Object.keys(n).length > 0 ? n : void 0;
}
const hs = `2026-07-28`, gs = [hs];
function _s(e) {
	return e >= hs;
}
function ec(e) {
	return e.filter((e) => _s(e));
}
function tc(e) {
	let t = 0, n;
	function r() {
		let n = e._zod.def, r = n.type === `array` ? n.element : n.valueType, i = clone(r);
		return i._zod.run = (e, n) => {
			if (t >= 10) return e;
			let i = r._zod.run(e, n);
			return t += i.issues.length, i;
		}, clone(e, {
			...n,
			[n.type === `array` ? `element` : `valueType`]: i
		});
	}
	return e._zod.run = (e, i) => {
		let a = t;
		t = 0;
		try {
			let a = (n ??= r())._zod.run(e, i);
			if (t >= 10) {
				a.issues.length === 0 && a.issues.push({
					code: `custom`,
					input: e.value
				});
				for (let e of a.issues) Object.assign(e, { continue: !1 });
			}
			return a;
		} finally {
			t = a;
		}
	}, e;
}
function J(e) {
	return tc(array(e));
}
function Y(e) {
	return tc(record(string(), e));
}
const nc = [
	`task`,
	`inputRequests`,
	`requestState`
];
function rc(e) {
	return typeof e != `object` || !e || Array.isArray(e) || e.content !== void 0 || nc.some((t) => t in e) ? e : {
		...e,
		content: []
	};
}
let ic;
function ac() {
	return ic ??= function() {
		let e = any().refine((e) => typeof e == `number` && !Number.isNaN(e)).meta({ type: `number` }), t = lazy(() => union([
			string(),
			e,
			boolean(),
			_null(),
			record(string(), t),
			array(t)
		]).check((e) => {
			for (let t of e.issues) Object.assign(t, { continue: !1 });
		})), n = record(string(), t), r = union([string(), number().int()]), i = string(), a = object({ ttl: number().optional() }), o = object({ taskId: string() }), s = looseObject({
			progressToken: r.optional(),
			"io.modelcontextprotocol/related-task": o.optional()
		}), c = object({ _meta: s.optional() }), l = c.extend({ task: a.optional() }), u = object({
			method: string(),
			params: c.loose().optional()
		}), d = object({ _meta: s.optional() }), f = object({
			method: string(),
			params: d.loose().optional()
		}), p = looseObject({ _meta: s.optional() }), m = union([string(), number().int()]), h = p.strict(), g = d.extend({
			requestId: m.optional(),
			reason: string().optional()
		}), _ = f.extend({
			method: literal(`notifications/cancelled`),
			params: g
		}), v = object({
			src: string(),
			mimeType: string().optional(),
			sizes: J(string()).optional(),
			theme: _enum([`light`, `dark`]).optional()
		}), y = object({ icons: J(v).optional() }), b = object({
			name: string(),
			title: string().optional()
		}), x = b.extend({
			...b.shape,
			...y.shape,
			version: string(),
			websiteUrl: string().optional(),
			description: string().optional()
		}), S = intersection(object({ applyDefaults: boolean().optional() }), n.overwrite(({ applyDefaults: e, ...t }) => t)), C = preprocess((e) => e && typeof e == `object` && !Array.isArray(e) && Object.keys(e).length === 0 ? { form: {} } : e, intersection(object({
			form: S.optional(),
			url: n.optional()
		}), n.overwrite(({ form: e, url: t, ...n }) => n).optional())), w = looseObject({
			list: n.optional(),
			cancel: n.optional(),
			requests: looseObject({
				sampling: looseObject({ createMessage: n.optional() }).optional(),
				elicitation: looseObject({ create: n.optional() }).optional()
			}).optional()
		}), T = looseObject({
			list: n.optional(),
			cancel: n.optional(),
			requests: looseObject({ tools: looseObject({ call: n.optional() }).optional() }).optional()
		}), E = object({
			experimental: Y(n).optional(),
			sampling: object({
				context: n.optional(),
				tools: n.optional()
			}).optional(),
			elicitation: C.optional(),
			roots: object({ listChanged: boolean().optional() }).optional(),
			tasks: w.optional(),
			extensions: Y(n).optional()
		}), D = c.extend({
			protocolVersion: string(),
			capabilities: E,
			clientInfo: x
		}), k = u.extend({
			method: literal(`initialize`),
			params: D
		}), A = object({
			experimental: Y(n).optional(),
			logging: n.optional(),
			completions: n.optional(),
			prompts: object({ listChanged: boolean().optional() }).optional(),
			resources: object({
				subscribe: boolean().optional(),
				listChanged: boolean().optional()
			}).optional(),
			tools: object({ listChanged: boolean().optional() }).optional(),
			tasks: T.optional(),
			extensions: Y(n).optional()
		}), j = p.extend({
			protocolVersion: string(),
			capabilities: A,
			serverInfo: x,
			instructions: string().optional()
		}), M = f.extend({
			method: literal(`notifications/initialized`),
			params: d.optional()
		}), ee = u.extend({
			method: literal(`ping`),
			params: c.optional()
		}), te = object({
			progress: number(),
			total: optional(number()),
			message: optional(string())
		}), ne = object({
			...d.shape,
			...te.shape,
			progressToken: r
		}), re = f.extend({
			method: literal(`notifications/progress`),
			params: ne
		}), ie = c.extend({ cursor: i.optional() }), N = u.extend({ params: ie.optional() }), P = p.extend({ nextCursor: i.optional() }), F = object({
			uri: string(),
			mimeType: optional(string()),
			_meta: record(string(), unknown()).optional()
		}), I = F.extend({ text: string() }), L = string().refine((e) => {
			try {
				return atob(e), !0;
			} catch {
				return !1;
			}
		}, { message: `Invalid Base64 string` }), ae = F.extend({ blob: L }), R = _enum([`user`, `assistant`]), z = object({
			audience: J(R).optional(),
			priority: number().min(0).max(1).optional(),
			lastModified: datetime({ offset: !0 }).optional()
		}), oe = object({
			...b.shape,
			...y.shape,
			uri: string(),
			description: optional(string()),
			mimeType: optional(string()),
			size: optional(number()),
			annotations: z.optional(),
			_meta: optional(looseObject({}))
		}), se = object({
			...b.shape,
			...y.shape,
			uriTemplate: string(),
			description: optional(string()),
			mimeType: optional(string()),
			annotations: z.optional(),
			_meta: optional(looseObject({}))
		}), ce = N.extend({ method: literal(`resources/list`) }), le = P.extend({ resources: J(oe) }), ue = N.extend({ method: literal(`resources/templates/list`) }), de = P.extend({ resourceTemplates: J(se) }), fe = c.extend({ uri: string() }), pe = u.extend({
			method: literal(`resources/read`),
			params: fe
		}), me = p.extend({ contents: J(union([I, ae])) }), B = f.extend({
			method: literal(`notifications/resources/list_changed`),
			params: d.optional()
		}), he = u.extend({
			method: literal(`resources/subscribe`),
			params: fe
		}), ge = u.extend({
			method: literal(`resources/unsubscribe`),
			params: fe
		}), _e = d.extend({ uri: string() }), et = f.extend({
			method: literal(`notifications/resources/updated`),
			params: _e
		}), tt = object({
			name: string(),
			description: optional(string()),
			required: optional(boolean())
		}), nt = object({
			...b.shape,
			...y.shape,
			description: optional(string()),
			arguments: optional(J(tt)),
			_meta: optional(looseObject({}))
		}), rt = N.extend({ method: literal(`prompts/list`) }), it = P.extend({ prompts: J(nt) }), at = c.extend({
			name: string(),
			arguments: Y(string()).optional()
		}), ot = u.extend({
			method: literal(`prompts/get`),
			params: at
		}), st = object({
			type: literal(`text`),
			text: string(),
			annotations: z.optional(),
			_meta: record(string(), unknown()).optional()
		}), ct = object({
			type: literal(`image`),
			data: L,
			mimeType: string(),
			annotations: z.optional(),
			_meta: record(string(), unknown()).optional()
		}), lt = object({
			type: literal(`audio`),
			data: L,
			mimeType: string(),
			annotations: z.optional(),
			_meta: record(string(), unknown()).optional()
		}), ut = object({
			type: literal(`tool_use`),
			name: string(),
			id: string(),
			input: record(string(), unknown()),
			_meta: record(string(), unknown()).optional()
		}), dt = object({
			type: literal(`resource`),
			resource: union([I, ae]),
			annotations: z.optional(),
			_meta: record(string(), unknown()).optional()
		}), ft = oe.extend({ type: literal(`resource_link`) }), pt = union([
			st,
			ct,
			lt,
			ft,
			dt
		]), mt = object({
			role: R,
			content: pt
		}), ht = p.extend({
			description: string().optional(),
			messages: J(mt)
		}), gt = f.extend({
			method: literal(`notifications/prompts/list_changed`),
			params: d.optional()
		}), _t = object({
			title: string().optional(),
			readOnlyHint: boolean().optional(),
			destructiveHint: boolean().optional(),
			idempotentHint: boolean().optional(),
			openWorldHint: boolean().optional()
		}), en = object({ taskSupport: _enum([
			`required`,
			`optional`,
			`forbidden`
		]).optional() }), tn = object({
			...b.shape,
			...y.shape,
			description: string().optional(),
			inputSchema: object({
				type: literal(`object`),
				properties: Y(t).optional(),
				required: J(string()).optional()
			}).catchall(unknown()),
			outputSchema: object({
				type: literal(`object`),
				properties: Y(t).optional(),
				required: J(string()).optional()
			}).catchall(unknown()).optional(),
			annotations: _t.optional(),
			execution: en.optional(),
			_meta: record(string(), unknown()).optional()
		}), nn = N.extend({ method: literal(`tools/list`) }), rn = P.extend({ tools: J(tn) }), an = p.extend({
			content: J(pt),
			structuredContent: record(string(), unknown()).optional(),
			isError: boolean().optional()
		}), on = l.extend({
			name: string(),
			arguments: record(string(), unknown()).optional()
		}), sn = u.extend({
			method: literal(`tools/call`),
			params: on
		}), cn = f.extend({
			method: literal(`notifications/tools/list_changed`),
			params: d.optional()
		}), ln = _enum([
			`debug`,
			`info`,
			`notice`,
			`warning`,
			`error`,
			`critical`,
			`alert`,
			`emergency`
		]), un = c.extend({ level: ln }), dn = u.extend({
			method: literal(`logging/setLevel`),
			params: un
		}), fn = d.extend({
			level: ln,
			logger: string().optional(),
			data: unknown()
		}), pn = f.extend({
			method: literal(`notifications/message`),
			params: fn
		}), V = object({ name: string().optional() }), mn = object({
			hints: J(V).optional(),
			costPriority: number().min(0).max(1).optional(),
			speedPriority: number().min(0).max(1).optional(),
			intelligencePriority: number().min(0).max(1).optional()
		}), hn = object({ mode: _enum([
			`auto`,
			`required`,
			`none`
		]).optional() }), gn = object({
			type: literal(`tool_result`),
			toolUseId: string().describe(`The unique identifier for the corresponding tool call.`),
			content: J(pt),
			structuredContent: object({}).loose().optional(),
			isError: boolean().optional(),
			_meta: record(string(), unknown()).optional()
		}), _n = discriminatedUnion(`type`, [
			st,
			ct,
			lt
		]), er = discriminatedUnion(`type`, [
			st,
			ct,
			lt,
			ut,
			gn
		]), tr = object({
			role: R,
			content: union([er, J(er)]),
			_meta: record(string(), unknown()).optional()
		}), nr = l.extend({
			messages: J(tr),
			modelPreferences: mn.optional(),
			systemPrompt: string().optional(),
			includeContext: _enum([
				`none`,
				`thisServer`,
				`allServers`
			]).optional(),
			temperature: number().optional(),
			maxTokens: number().int(),
			stopSequences: J(string()).optional(),
			metadata: n.optional(),
			tools: J(tn).optional(),
			toolChoice: hn.optional()
		}), rr = u.extend({
			method: literal(`sampling/createMessage`),
			params: nr
		}), ir = p.extend({
			model: string(),
			stopReason: optional(_enum([
				`endTurn`,
				`stopSequence`,
				`maxTokens`
			]).or(string())),
			role: R,
			content: _n
		}), ar = p.extend({
			model: string(),
			stopReason: optional(_enum([
				`endTurn`,
				`stopSequence`,
				`maxTokens`,
				`toolUse`
			]).or(string())),
			role: R,
			content: union([er, J(er)])
		}), or = object({
			type: literal(`boolean`),
			title: string().optional(),
			description: string().optional(),
			default: boolean().optional()
		}), sr = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			minLength: number().optional(),
			maxLength: number().optional(),
			format: _enum([
				`email`,
				`uri`,
				`date`,
				`date-time`
			]).optional(),
			default: string().optional()
		}), cr = object({
			type: _enum([`number`, `integer`]),
			title: string().optional(),
			description: string().optional(),
			minimum: number().optional(),
			maximum: number().optional(),
			default: number().optional()
		}), lr = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			enum: J(string()),
			default: string().optional()
		}), ur = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			oneOf: J(object({
				const: string(),
				title: string()
			})),
			default: string().optional()
		}), dr = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			enum: J(string()),
			enumNames: J(string()).optional(),
			default: string().optional()
		}), fr = union([lr, ur]), pr = object({
			type: literal(`array`),
			title: string().optional(),
			description: string().optional(),
			minItems: number().optional(),
			maxItems: number().optional(),
			items: object({
				type: literal(`string`),
				enum: J(string())
			}),
			default: J(string()).optional()
		}), mr = object({
			type: literal(`array`),
			title: string().optional(),
			description: string().optional(),
			minItems: number().optional(),
			maxItems: number().optional(),
			items: object({ anyOf: J(object({
				const: string(),
				title: string()
			})) }),
			default: J(string()).optional()
		}), hr = union([pr, mr]), gr = union([
			dr,
			fr,
			hr
		]), _r = union([
			gr,
			or,
			sr,
			cr
		]), ei = l.extend({
			mode: literal(`form`).optional(),
			message: string(),
			requestedSchema: object({
				type: literal(`object`),
				properties: Y(_r),
				required: J(string()).optional()
			}).catchall(unknown())
		}), ti = l.extend({
			mode: literal(`url`),
			message: string(),
			elicitationId: string(),
			url: string().url()
		}), ni = union([ei, ti]), ri = u.extend({
			method: literal(`elicitation/create`),
			params: ni
		}), ii = d.extend({ elicitationId: string() }), ai = f.extend({
			method: literal(`notifications/elicitation/complete`),
			params: ii
		}), oi = p.extend({
			action: _enum([
				`accept`,
				`decline`,
				`cancel`
			]),
			content: preprocess((e) => e === null ? void 0 : e, Y(union([
				string(),
				number(),
				boolean(),
				J(string())
			])).optional())
		}), H = object({
			type: literal(`ref/resource`),
			uri: string()
		}), U = object({
			type: literal(`ref/prompt`),
			name: string()
		}), si = c.extend({
			ref: union([U, H]),
			argument: object({
				name: string(),
				value: string()
			}),
			context: object({ arguments: Y(string()).optional() }).optional()
		}), ci = u.extend({
			method: literal(`completion/complete`),
			params: si
		}), li = p.extend({ completion: looseObject({
			values: tc(array(string()).max(100)),
			total: optional(number().int()),
			hasMore: optional(boolean())
		}) }), ui = object({
			uri: string().startsWith(`file://`),
			name: string().optional(),
			_meta: record(string(), unknown()).optional()
		}), di = u.extend({
			method: literal(`roots/list`),
			params: c.optional()
		}), fi = p.extend({ roots: J(ui) }), pi = f.extend({
			method: literal(`notifications/roots/list_changed`),
			params: d.optional()
		}), mi = looseObject({
			ttl: number().optional(),
			pollInterval: number().optional()
		}), hi = _enum([
			`working`,
			`input_required`,
			`completed`,
			`failed`,
			`cancelled`
		]), gi = object({
			taskId: string(),
			status: hi,
			ttl: union([number(), _null()]),
			createdAt: string(),
			lastUpdatedAt: string(),
			pollInterval: optional(number()),
			statusMessage: optional(string())
		}), _i = p.extend({ task: gi }), ea = d.merge(gi), ta = f.extend({
			method: literal(`notifications/tasks/status`),
			params: ea
		}), na = u.extend({
			method: literal(`tasks/get`),
			params: c.extend({ taskId: string() })
		}), ra = p.merge(gi), ia = u.extend({
			method: literal(`tasks/result`),
			params: c.extend({ taskId: string() })
		}), aa = p.loose(), oa = N.extend({ method: literal(`tasks/list`) }), W = P.extend({ tasks: J(gi) }), sa = u.extend({
			method: literal(`tasks/cancel`),
			params: c.extend({ taskId: string() })
		});
		return {
			JSONValueSchema: t,
			JSONObjectSchema: n,
			ProgressTokenSchema: r,
			CursorSchema: i,
			TaskMetadataSchema: a,
			RelatedTaskMetadataSchema: o,
			RequestMetaSchema: s,
			BaseRequestParamsSchema: c,
			TaskAugmentedRequestParamsSchema: l,
			RequestSchema: u,
			NotificationsParamsSchema: d,
			NotificationSchema: f,
			ResultSchema: p,
			RequestIdSchema: m,
			EmptyResultSchema: h,
			CancelledNotificationParamsSchema: g,
			CancelledNotificationSchema: _,
			IconSchema: v,
			IconsSchema: y,
			BaseMetadataSchema: b,
			ImplementationSchema: x,
			ClientTasksCapabilitySchema: w,
			ServerTasksCapabilitySchema: T,
			ClientCapabilitiesSchema: E,
			InitializeRequestParamsSchema: D,
			InitializeRequestSchema: k,
			ServerCapabilitiesSchema: A,
			InitializeResultSchema: j,
			InitializedNotificationSchema: M,
			PingRequestSchema: ee,
			ProgressSchema: te,
			ProgressNotificationParamsSchema: ne,
			ProgressNotificationSchema: re,
			PaginatedRequestParamsSchema: ie,
			PaginatedRequestSchema: N,
			PaginatedResultSchema: P,
			ResourceContentsSchema: F,
			TextResourceContentsSchema: I,
			BlobResourceContentsSchema: ae,
			RoleSchema: R,
			AnnotationsSchema: z,
			ResourceSchema: oe,
			ResourceTemplateSchema: se,
			ListResourcesRequestSchema: ce,
			ListResourcesResultSchema: le,
			ListResourceTemplatesRequestSchema: ue,
			ListResourceTemplatesResultSchema: de,
			ResourceRequestParamsSchema: fe,
			ReadResourceRequestParamsSchema: fe,
			ReadResourceRequestSchema: pe,
			ReadResourceResultSchema: me,
			ResourceListChangedNotificationSchema: B,
			SubscribeRequestParamsSchema: fe,
			SubscribeRequestSchema: he,
			UnsubscribeRequestParamsSchema: fe,
			UnsubscribeRequestSchema: ge,
			ResourceUpdatedNotificationParamsSchema: _e,
			ResourceUpdatedNotificationSchema: et,
			PromptArgumentSchema: tt,
			PromptSchema: nt,
			ListPromptsRequestSchema: rt,
			ListPromptsResultSchema: it,
			GetPromptRequestParamsSchema: at,
			GetPromptRequestSchema: ot,
			TextContentSchema: st,
			ImageContentSchema: ct,
			AudioContentSchema: lt,
			ToolUseContentSchema: ut,
			EmbeddedResourceSchema: dt,
			ResourceLinkSchema: ft,
			ContentBlockSchema: pt,
			PromptMessageSchema: mt,
			GetPromptResultSchema: ht,
			PromptListChangedNotificationSchema: gt,
			ToolAnnotationsSchema: _t,
			ToolExecutionSchema: en,
			ToolSchema: tn,
			ListToolsRequestSchema: nn,
			ListToolsResultSchema: rn,
			CallToolResultSchema: an,
			CallToolRequestParamsSchema: on,
			CallToolRequestSchema: sn,
			ToolListChangedNotificationSchema: cn,
			LoggingLevelSchema: ln,
			SetLevelRequestParamsSchema: un,
			SetLevelRequestSchema: dn,
			LoggingMessageNotificationParamsSchema: fn,
			LoggingMessageNotificationSchema: pn,
			ModelHintSchema: V,
			ModelPreferencesSchema: mn,
			ToolChoiceSchema: hn,
			ToolResultContentSchema: gn,
			SamplingContentSchema: _n,
			SamplingMessageContentBlockSchema: er,
			SamplingMessageSchema: tr,
			CreateMessageRequestParamsSchema: nr,
			CreateMessageRequestSchema: rr,
			CreateMessageResultSchema: ir,
			CreateMessageResultWithToolsSchema: ar,
			BooleanSchemaSchema: or,
			StringSchemaSchema: sr,
			NumberSchemaSchema: cr,
			UntitledSingleSelectEnumSchemaSchema: lr,
			TitledSingleSelectEnumSchemaSchema: ur,
			LegacyTitledEnumSchemaSchema: dr,
			SingleSelectEnumSchemaSchema: fr,
			UntitledMultiSelectEnumSchemaSchema: pr,
			TitledMultiSelectEnumSchemaSchema: mr,
			MultiSelectEnumSchemaSchema: hr,
			EnumSchemaSchema: gr,
			PrimitiveSchemaDefinitionSchema: _r,
			ElicitRequestFormParamsSchema: ei,
			ElicitRequestURLParamsSchema: ti,
			ElicitRequestParamsSchema: ni,
			ElicitRequestSchema: ri,
			ElicitationCompleteNotificationParamsSchema: ii,
			ElicitationCompleteNotificationSchema: ai,
			ElicitResultSchema: oi,
			ResourceTemplateReferenceSchema: H,
			PromptReferenceSchema: U,
			CompleteRequestParamsSchema: si,
			CompleteRequestSchema: ci,
			CompleteResultSchema: li,
			RootSchema: ui,
			ListRootsRequestSchema: di,
			ListRootsResultSchema: fi,
			RootsListChangedNotificationSchema: pi,
			TaskCreationParamsSchema: mi,
			TaskStatusSchema: hi,
			TaskSchema: gi,
			CreateTaskResultSchema: _i,
			TaskStatusNotificationParamsSchema: ea,
			TaskStatusNotificationSchema: ta,
			GetTaskRequestSchema: na,
			GetTaskResultSchema: ra,
			GetTaskPayloadRequestSchema: ia,
			GetTaskPayloadResultSchema: aa,
			ListTasksRequestSchema: oa,
			ListTasksResultSchema: W,
			CancelTaskRequestSchema: sa,
			CancelTaskResultSchema: p.merge(gi),
			ClientRequestSchema: union([
				ee,
				k,
				ci,
				dn,
				ot,
				rt,
				ce,
				ue,
				pe,
				he,
				ge,
				sn,
				nn,
				na,
				ia,
				oa,
				sa
			]),
			ClientNotificationSchema: union([
				_,
				re,
				M,
				pi,
				ta
			]),
			ClientResultSchema: union([
				h,
				ir,
				ar,
				oi,
				fi,
				ra,
				W,
				_i
			]),
			ServerRequestSchema: union([
				ee,
				rr,
				ri,
				di,
				na,
				ia,
				oa,
				sa
			]),
			ServerNotificationSchema: union([
				_,
				re,
				pn,
				et,
				B,
				cn,
				gt,
				ta,
				ai
			]),
			ServerResultSchema: union([
				h,
				j,
				li,
				ht,
				it,
				le,
				de,
				me,
				an,
				rn,
				ra,
				W,
				_i
			]),
			CallToolResultWireSchema: unknown().superRefine((e, t) => {
				if (typeof e == `object` && e && !Array.isArray(e) && e.content === void 0) {
					for (let n of nc) if (n in e) {
						t.addIssue({
							code: `custom`,
							message: `content is required when the body carries '${n}' — another result family cannot default into an empty tools/call success`
						});
						return;
					}
				}
			}).transform(rc).pipe(an)
		};
	}();
}
function oc(e) {
	let t = e.structuredContent;
	return t === void 0 || typeof t == `object` && t && !Array.isArray(t) || (e.content?.some((e) => e.type === `text`) ?? !1) ? e : {
		...e,
		content: [...e.content ?? [], {
			type: `text`,
			text: JSON.stringify(t)
		}]
	};
}
function sc(e) {
	let t = String(e);
	return t.length <= 8192 ? t : t.slice(0, 8192).replace(/[\uD800-\uDBFF]$/, ``) + `... (truncated)`;
}
function cc(e) {
	return e.type !== `object`;
}
const lc = /* @__PURE__ */ new Set([
	`const`,
	`enum`,
	`default`,
	`examples`
]), uc = /* @__PURE__ */ new Set([
	`properties`,
	`patternProperties`,
	`$defs`,
	`definitions`,
	`dependentSchemas`,
	`dependencies`
]);
function dc(e) {
	return e !== void 0 && !(typeof e == `string` && e.startsWith(`#`));
}
const fc = {
	ping: null,
	initialize: null,
	"completion/complete": null,
	"logging/setLevel": null,
	"prompts/get": null,
	"prompts/list": null,
	"resources/list": null,
	"resources/templates/list": null,
	"resources/read": null,
	"resources/subscribe": null,
	"resources/unsubscribe": null,
	"tools/call": null,
	"tools/list": null,
	"tasks/get": null,
	"tasks/result": null,
	"tasks/list": null,
	"tasks/cancel": null,
	"sampling/createMessage": null,
	"elicitation/create": null,
	"roots/list": null
}, pc = {
	"notifications/cancelled": null,
	"notifications/progress": null,
	"notifications/initialized": null,
	"notifications/roots/list_changed": null,
	"notifications/tasks/status": null,
	"notifications/message": null,
	"notifications/resources/updated": null,
	"notifications/resources/list_changed": null,
	"notifications/tools/list_changed": null,
	"notifications/prompts/list_changed": null,
	"notifications/elicitation/complete": null
}, mc = {
	ping: null,
	initialize: null,
	"completion/complete": null,
	"logging/setLevel": null,
	"prompts/get": null,
	"prompts/list": null,
	"resources/list": null,
	"resources/templates/list": null,
	"resources/read": null,
	"resources/subscribe": null,
	"resources/unsubscribe": null,
	"tools/call": null,
	"tools/list": null,
	"sampling/createMessage": null,
	"elicitation/create": null,
	"roots/list": null
};
let hc;
function gc() {
	if (hc) return hc;
	let e = ac();
	return hc = {
		requestSchemas: {
			ping: e.PingRequestSchema,
			initialize: e.InitializeRequestSchema,
			"completion/complete": e.CompleteRequestSchema,
			"logging/setLevel": e.SetLevelRequestSchema,
			"prompts/get": e.GetPromptRequestSchema,
			"prompts/list": e.ListPromptsRequestSchema,
			"resources/list": e.ListResourcesRequestSchema,
			"resources/templates/list": e.ListResourceTemplatesRequestSchema,
			"resources/read": e.ReadResourceRequestSchema,
			"resources/subscribe": e.SubscribeRequestSchema,
			"resources/unsubscribe": e.UnsubscribeRequestSchema,
			"tools/call": e.CallToolRequestSchema,
			"tools/list": e.ListToolsRequestSchema,
			"tasks/get": e.GetTaskRequestSchema,
			"tasks/result": e.GetTaskPayloadRequestSchema,
			"tasks/list": e.ListTasksRequestSchema,
			"tasks/cancel": e.CancelTaskRequestSchema,
			"sampling/createMessage": e.CreateMessageRequestSchema,
			"elicitation/create": e.ElicitRequestSchema,
			"roots/list": e.ListRootsRequestSchema
		},
		notificationSchemas: {
			"notifications/cancelled": e.CancelledNotificationSchema,
			"notifications/progress": e.ProgressNotificationSchema,
			"notifications/initialized": e.InitializedNotificationSchema,
			"notifications/roots/list_changed": e.RootsListChangedNotificationSchema,
			"notifications/tasks/status": e.TaskStatusNotificationSchema,
			"notifications/message": e.LoggingMessageNotificationSchema,
			"notifications/resources/updated": e.ResourceUpdatedNotificationSchema,
			"notifications/resources/list_changed": e.ResourceListChangedNotificationSchema,
			"notifications/tools/list_changed": e.ToolListChangedNotificationSchema,
			"notifications/prompts/list_changed": e.PromptListChangedNotificationSchema,
			"notifications/elicitation/complete": e.ElicitationCompleteNotificationSchema
		},
		resultSchemas: {
			ping: e.EmptyResultSchema,
			initialize: e.InitializeResultSchema,
			"completion/complete": e.CompleteResultSchema,
			"logging/setLevel": e.EmptyResultSchema,
			"prompts/get": e.GetPromptResultSchema,
			"prompts/list": e.ListPromptsResultSchema,
			"resources/list": e.ListResourcesResultSchema,
			"resources/templates/list": e.ListResourceTemplatesResultSchema,
			"resources/read": e.ReadResourceResultSchema,
			"resources/subscribe": e.EmptyResultSchema,
			"resources/unsubscribe": e.EmptyResultSchema,
			"tools/call": e.CallToolResultWireSchema,
			"tools/list": e.ListToolsResultSchema,
			"sampling/createMessage": e.CreateMessageResultWithToolsSchema,
			"elicitation/create": e.ElicitResultSchema,
			"roots/list": e.ListRootsResultSchema
		}
	};
}
function _c(e) {
	return Object.prototype.hasOwnProperty.call(fc, e);
}
function el(e) {
	return Object.prototype.hasOwnProperty.call(pc, e);
}
Object.keys(fc), Object.keys(pc);
function tl(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function nl(e, t) {
	if (e === void 0) return {
		ok: !1,
		reason: `not-in-era`
	};
	let n = e.safeParse(t);
	return n.success ? {
		ok: !0,
		value: n.data
	} : {
		ok: !1,
		reason: `invalid`,
		message: sc(n.error)
	};
}
const rl = {
	ok: !1,
	reason: `not-in-era`
};
function il(e) {
	return tl(e) && tl(e.outputSchema) && cc(e.outputSchema);
}
function al(e) {
	return e;
}
const ol = {
	era: `2025-11-25`,
	hasRequestMethod: _c,
	hasNotificationMethod: el,
	validateRequest: (e, t) => nl(_c(e) ? gc().requestSchemas[e] : void 0, t),
	validateResult: (e, t) => nl(function(e) {
		return Object.prototype.hasOwnProperty.call(mc, e);
	}(e) ? gc().resultSchemas[e] : void 0, t),
	validateNotification: (e, t) => nl(el(e) ? gc().notificationSchemas[e] : void 0, t),
	hasInputRequestMethod: () => !1,
	validateInputRequest: () => rl,
	validateInputResponse: () => rl,
	samplingResultVariant: ((e, t) => {
		let n = ac();
		return nl(e ? n.CreateMessageResultWithToolsSchema : n.CreateMessageResultSchema, t);
	}),
	outboundEnvelope: (e) => void 0,
	validateEnvelopeMeta: (e) => [],
	projectCallToolResult(e, t) {
		let n = oc(e), r = n.structuredContent;
		if (r === void 0) return n;
		let i = typeof r != `object` || !r || Array.isArray(r), a = t !== void 0 && cc(t);
		return !i && !a ? n : {
			...n,
			structuredContent: { result: r }
		};
	},
	decodeResult(e, t) {
		if (tl(t) && `resultType` in t) {
			let e = { ...t };
			return delete e.resultType, {
				kind: `complete`,
				result: al(e)
			};
		}
		return {
			kind: `complete`,
			result: al(t)
		};
	},
	encodeResult(e, t) {
		if (e !== `tools/list`) return t;
		let n = t.tools;
		return !Array.isArray(n) || !n.some((e) => il(e)) ? t : {
			...t,
			tools: n.map((e) => il(e) ? {
				...e,
				outputSchema: function(e) {
					let t = typeof e.$schema == `string` ? e.$schema : void 0;
					if (dc(e.$id)) return {
						...t !== void 0 && { $schema: t },
						type: `object`,
						properties: { result: e },
						required: [`result`]
					};
					let n = i$1(e.$schema) && e.$recursiveAnchor !== !0, r = (e, t) => {
						if (Array.isArray(e)) return e.map((e) => r(e, !1));
						if (typeof e != `object` || !e || !t && dc(e.$id)) return e;
						let i = {}, a = !1;
						for (let [o, s] of Object.entries(e)) t ? i[o] = r(s, !1) : (o === `$ref` || o === `$dynamicRef`) && typeof s == `string` ? i[o] = s === `#` ? `#/properties/result` : s.startsWith(`#/`) ? `#/properties/result${s.slice(1)}` : s : o === `$recursiveRef` && s === `#` && n ? a = !0 : i[o] = lc.has(o) ? s : uc.has(o) ? r(s, !0) : r(s, !1);
						return a && (`$ref` in i ? i.allOf = [...Array.isArray(i.allOf) ? i.allOf : [], { $ref: `#/properties/result` }] : i.$ref = `#/properties/result`), i;
					};
					return {
						...t !== void 0 && { $schema: t },
						type: `object`,
						properties: { result: r(e, !1) },
						required: [`result`]
					};
				}(e.outputSchema)
			} : e)
		};
	},
	encodeErrorCode: (e) => e === -32002 ? -32602 : e,
	checkInboundEnvelope: (e) => void 0
};
let sl;
function cl() {
	return sl ??= function() {
		let e = any().refine((e) => typeof e == `number` && !Number.isNaN(e)).meta({ type: `number` }), t = lazy(() => union([
			string(),
			e,
			boolean(),
			_null(),
			record(string(), t),
			array(t)
		]).check((e) => {
			for (let t of e.issues) Object.assign(t, { continue: !1 });
		})), n = record(string(), t), r = union([string(), number().int()]), i = string(), a = union([string(), number().int()]), o = _enum([`user`, `assistant`]), s = _enum([
			`debug`,
			`info`,
			`notice`,
			`warning`,
			`error`,
			`critical`,
			`alert`,
			`emergency`
		]), c = string().refine((e) => {
			try {
				return atob(e), !0;
			} catch {
				return !1;
			}
		}, { message: `Invalid Base64 string` }), l = object({ ttl: number().optional() }), u = object({ taskId: string() }), d = looseObject({
			progressToken: r.optional(),
			"io.modelcontextprotocol/related-task": u.optional()
		}), f = object({ _meta: d.optional() }), p = f.extend({ task: l.optional() }), m = object({ _meta: d.optional() }), h = object({
			method: string(),
			params: m.loose().optional()
		}), g = object({
			src: string(),
			mimeType: string().optional(),
			sizes: J(string()).optional(),
			theme: _enum([`light`, `dark`]).optional()
		}), _ = object({ icons: J(g).optional() }), v = object({
			name: string(),
			title: string().optional()
		}), y = v.extend({
			...v.shape,
			..._.shape,
			version: string(),
			websiteUrl: string().optional(),
			description: string().optional()
		}), b = intersection(object({ applyDefaults: boolean().optional() }), n.overwrite(({ applyDefaults: e, ...t }) => t)), T = preprocess((e) => e && typeof e == `object` && !Array.isArray(e) && Object.keys(e).length === 0 ? { form: {} } : e, intersection(object({
			form: b.optional(),
			url: n.optional()
		}), n.overwrite(({ form: e, url: t, ...n }) => n).optional())), D = looseObject({
			list: n.optional(),
			cancel: n.optional(),
			requests: looseObject({
				sampling: looseObject({ createMessage: n.optional() }).optional(),
				elicitation: looseObject({ create: n.optional() }).optional()
			}).optional()
		}), k = looseObject({
			list: n.optional(),
			cancel: n.optional(),
			requests: looseObject({ tools: looseObject({ call: n.optional() }).optional() }).optional()
		}), A = object({
			experimental: Y(n).optional(),
			sampling: object({
				context: n.optional(),
				tools: n.optional()
			}).optional(),
			elicitation: T.optional(),
			roots: object({ listChanged: boolean().optional() }).optional(),
			tasks: D.optional(),
			extensions: Y(n).optional()
		}), j = object({
			experimental: Y(n).optional(),
			logging: n.optional(),
			completions: n.optional(),
			prompts: object({ listChanged: boolean().optional() }).optional(),
			resources: object({
				subscribe: boolean().optional(),
				listChanged: boolean().optional()
			}).optional(),
			tools: object({ listChanged: boolean().optional() }).optional(),
			tasks: k.optional(),
			extensions: Y(n).optional()
		}), M = object({
			progress: number(),
			total: optional(number()),
			message: optional(string())
		}), ee = object({
			...m.shape,
			...M.shape,
			progressToken: r
		}), te = h.extend({
			method: literal(`notifications/progress`),
			params: ee
		}), ne = m.extend({
			level: s,
			logger: string().optional(),
			data: unknown()
		}), re = h.extend({
			method: literal(`notifications/message`),
			params: ne
		}), ie = object({
			uri: string(),
			mimeType: optional(string()),
			_meta: record(string(), unknown()).optional()
		}), N = ie.extend({ text: string() }), P = ie.extend({ blob: c }), F = object({
			audience: J(o).optional(),
			priority: number().min(0).max(1).optional(),
			lastModified: datetime({ offset: !0 }).optional()
		}), I = object({
			...v.shape,
			..._.shape,
			uri: string(),
			description: optional(string()),
			mimeType: optional(string()),
			size: optional(number()),
			annotations: F.optional(),
			_meta: optional(looseObject({}))
		}), L = object({
			...v.shape,
			..._.shape,
			uriTemplate: string(),
			description: optional(string()),
			mimeType: optional(string()),
			annotations: F.optional(),
			_meta: optional(looseObject({}))
		}), ae = h.extend({
			method: literal(`notifications/resources/list_changed`),
			params: m.optional()
		}), R = m.extend({ uri: string() }), z = h.extend({
			method: literal(`notifications/resources/updated`),
			params: R
		}), oe = object({
			name: string(),
			description: optional(string()),
			required: optional(boolean())
		}), se = object({
			...v.shape,
			..._.shape,
			description: optional(string()),
			arguments: optional(J(oe)),
			_meta: optional(looseObject({}))
		}), ce = h.extend({
			method: literal(`notifications/prompts/list_changed`),
			params: m.optional()
		}), le = object({
			type: literal(`text`),
			text: string(),
			annotations: F.optional(),
			_meta: record(string(), unknown()).optional()
		}), ue = object({
			type: literal(`image`),
			data: c,
			mimeType: string(),
			annotations: F.optional(),
			_meta: record(string(), unknown()).optional()
		}), de = object({
			type: literal(`audio`),
			data: c,
			mimeType: string(),
			annotations: F.optional(),
			_meta: record(string(), unknown()).optional()
		}), fe = object({
			type: literal(`tool_use`),
			name: string(),
			id: string(),
			input: record(string(), unknown()),
			_meta: record(string(), unknown()).optional()
		}), pe = object({
			type: literal(`resource`),
			resource: union([N, P]),
			annotations: F.optional(),
			_meta: record(string(), unknown()).optional()
		}), me = I.extend({ type: literal(`resource_link`) }), B = union([
			le,
			ue,
			de,
			me,
			pe
		]), he = object({
			role: o,
			content: B
		}), ge = object({
			title: string().optional(),
			readOnlyHint: boolean().optional(),
			destructiveHint: boolean().optional(),
			idempotentHint: boolean().optional(),
			openWorldHint: boolean().optional()
		}), _e = h.extend({
			method: literal(`notifications/tools/list_changed`),
			params: m.optional()
		}), et = object({ name: string().optional() }), tt = object({
			hints: J(et).optional(),
			costPriority: number().min(0).max(1).optional(),
			speedPriority: number().min(0).max(1).optional(),
			intelligencePriority: number().min(0).max(1).optional()
		}), nt = object({ mode: _enum([
			`auto`,
			`required`,
			`none`
		]).optional() }), rt = object({
			type: literal(`boolean`),
			title: string().optional(),
			description: string().optional(),
			default: boolean().optional()
		}), it = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			minLength: number().optional(),
			maxLength: number().optional(),
			format: _enum([
				`email`,
				`uri`,
				`date`,
				`date-time`
			]).optional(),
			default: string().optional()
		}), at = object({
			type: _enum([`number`, `integer`]),
			title: string().optional(),
			description: string().optional(),
			minimum: number().optional(),
			maximum: number().optional(),
			default: number().optional()
		}), ot = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			enum: J(string()),
			default: string().optional()
		}), st = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			oneOf: J(object({
				const: string(),
				title: string()
			})),
			default: string().optional()
		}), ct = object({
			type: literal(`string`),
			title: string().optional(),
			description: string().optional(),
			enum: J(string()),
			enumNames: J(string()).optional(),
			default: string().optional()
		}), lt = union([ot, st]), ut = object({
			type: literal(`array`),
			title: string().optional(),
			description: string().optional(),
			minItems: number().optional(),
			maxItems: number().optional(),
			items: object({
				type: literal(`string`),
				enum: J(string())
			}),
			default: J(string()).optional()
		}), dt = object({
			type: literal(`array`),
			title: string().optional(),
			description: string().optional(),
			minItems: number().optional(),
			maxItems: number().optional(),
			items: object({ anyOf: J(object({
				const: string(),
				title: string()
			})) }),
			default: J(string()).optional()
		}), ft = union([ut, dt]), pt = union([
			ct,
			lt,
			ft
		]), mt = union([
			pt,
			rt,
			it,
			at
		]), ht = p.extend({
			mode: literal(`form`).optional(),
			message: string(),
			requestedSchema: object({
				type: literal(`object`),
				properties: Y(mt),
				required: J(string()).optional()
			}).catchall(unknown())
		}), gt = object({
			type: literal(`ref/resource`),
			uri: string()
		}), _t = object({
			type: literal(`ref/prompt`),
			name: string()
		}), en = object({
			uri: string().startsWith(`file://`),
			name: string().optional(),
			_meta: record(string(), unknown()).optional()
		}), tn = A.shape, nn = object({
			experimental: tn.experimental,
			sampling: tn.sampling,
			elicitation: tn.elicitation,
			roots: tn.roots,
			extensions: tn.extensions
		}), rn = j.shape, an = object({
			experimental: rn.experimental,
			logging: rn.logging,
			completions: rn.completions,
			prompts: rn.prompts,
			resources: rn.resources,
			tools: rn.tools,
			extensions: rn.extensions
		}), on = looseObject({
			progressToken: r.optional(),
			[x$1]: string(),
			[S]: y.optional(),
			[w]: nn,
			[E]: s.optional()
		}), sn = object({
			...v.shape,
			..._.shape,
			description: string().optional(),
			inputSchema: looseObject({
				$schema: string().optional(),
				type: literal(`object`)
			}),
			outputSchema: looseObject({ $schema: string().optional() }).optional(),
			annotations: ge.optional(),
			_meta: record(string(), unknown()).optional()
		}), cn = object({
			type: literal(`tool_result`),
			toolUseId: string(),
			content: J(B),
			structuredContent: unknown().optional(),
			isError: boolean().optional(),
			_meta: record(string(), unknown()).optional()
		}), ln = union([
			le,
			ue,
			de,
			fe,
			cn
		]), un = object({
			role: o,
			content: union([ln, J(ln)]),
			_meta: record(string(), unknown()).optional()
		}), dn = string(), fn = looseObject({ [C]: y.optional().catch(void 0) }), pn = fn.optional();
		function V(e) {
			return looseObject({
				_meta: pn,
				resultType: dn.default(`complete`),
				...e
			});
		}
		let mn = V({}), hn = V({ nextCursor: i.optional() }), gn = V({
			content: J(B),
			structuredContent: unknown().optional(),
			isError: boolean().optional()
		}), _n = V({
			ttlMs: number().int().min(0),
			cacheScope: _enum([`public`, `private`]),
			tools: J(sn),
			nextCursor: i.optional()
		}), er = V({
			ttlMs: number().int().min(0),
			cacheScope: _enum([`public`, `private`]),
			prompts: J(se),
			nextCursor: i.optional()
		}), tr = V({
			description: string().optional(),
			messages: J(he)
		}), nr = V({
			ttlMs: number().int().min(0),
			cacheScope: _enum([`public`, `private`]),
			resources: J(I),
			nextCursor: i.optional()
		}), rr = V({
			ttlMs: number().int().min(0),
			cacheScope: _enum([`public`, `private`]),
			resourceTemplates: J(L),
			nextCursor: i.optional()
		}), ir = V({
			ttlMs: number().int().min(0),
			cacheScope: _enum([`public`, `private`]),
			contents: J(union([N, P]))
		}), ar = V({ completion: object({
			values: tc(array(string()).max(100)),
			total: number().int().optional(),
			hasMore: boolean().optional()
		}).loose() }), or = V({
			ttlMs: number().int().min(0),
			cacheScope: _enum([`public`, `private`])
		}), sr = V({
			ttlMs: number().int().min(0).catch(0),
			cacheScope: _enum([`public`, `private`]).catch(`private`),
			supportedVersions: J(string()),
			capabilities: an,
			instructions: string().optional()
		}), cr = object({
			messages: J(un),
			modelPreferences: tt.optional(),
			systemPrompt: string().optional(),
			includeContext: _enum([
				`none`,
				`thisServer`,
				`allServers`
			]).optional(),
			temperature: number().optional(),
			maxTokens: number().int(),
			stopSequences: J(string()).optional(),
			metadata: n.optional(),
			tools: J(sn).optional(),
			toolChoice: nt.optional()
		}), lr = object({
			method: literal(`sampling/createMessage`),
			params: cr
		}), ur = object({
			method: literal(`roots/list`),
			params: object({ _meta: record(string(), unknown()).optional() }).optional()
		}), dr = object({
			...un.shape,
			model: string(),
			stopReason: string().optional()
		}), fr = object({ roots: J(en) }), pr = object({
			action: _enum([
				`accept`,
				`decline`,
				`cancel`
			]),
			content: Y(union([
				string(),
				number(),
				boolean(),
				J(string())
			])).optional()
		}), mr = object({
			mode: literal(`url`),
			message: string(),
			url: string().url()
		}), hr = union([ht, mr]), gr = object({
			method: literal(`elicitation/create`),
			params: hr
		}), _r = union([
			lr,
			ur,
			gr
		]), ei = union([
			dr,
			fr,
			pr
		]), ti = Y(_r), ni = Y(ei), ri = V({
			inputRequests: ti.optional(),
			requestState: string().optional()
		}), ii = {
			inputResponses: ni.optional(),
			requestState: string().optional()
		}, ai = object({
			_meta: on,
			...ii
		}), oi = looseObject({ progressToken: r.optional() });
		function H(e, t) {
			return object({
				method: literal(e),
				params: object({
					_meta: on,
					...t
				})
			});
		}
		function U(e, t) {
			return object({
				method: literal(e),
				params: object({
					_meta: oi.optional(),
					...t
				}).optional()
			});
		}
		let si = {
			name: string(),
			arguments: record(string(), unknown()).optional(),
			...ii
		}, ci = { cursor: i.optional() }, li = H(`tools/call`, si), ui = H(`tools/list`, ci), di = H(`prompts/list`, ci), fi = H(`prompts/get`, {
			name: string(),
			arguments: Y(string()).optional(),
			...ii
		}), pi = H(`resources/list`, ci), mi = H(`resources/templates/list`, ci), hi = H(`resources/read`, {
			uri: string(),
			...ii
		}), gi = {
			ref: union([_t, gt]),
			argument: object({
				name: string(),
				value: string()
			}),
			context: object({ arguments: Y(string()).optional() }).optional()
		}, _i = H(`completion/complete`, gi), ea = H(`server/discover`, {}), ta = object({
			toolsListChanged: boolean().optional(),
			promptsListChanged: boolean().optional(),
			resourcesListChanged: boolean().optional(),
			resourceSubscriptions: J(string()).optional()
		}), na = { notifications: ta }, ra = H(`subscriptions/listen`, na), ia = fn.extend({ "io.modelcontextprotocol/subscriptionId": a }), aa = looseObject({
			_meta: ia,
			resultType: dn.default(`complete`)
		}), oa = {
			"tools/call": U(`tools/call`, si),
			"tools/list": U(`tools/list`, ci),
			"prompts/get": U(`prompts/get`, {
				name: string(),
				arguments: Y(string()).optional()
			}),
			"prompts/list": U(`prompts/list`, ci),
			"resources/list": U(`resources/list`, ci),
			"resources/templates/list": U(`resources/templates/list`, ci),
			"resources/read": U(`resources/read`, { uri: string() }),
			"completion/complete": U(`completion/complete`, gi),
			"server/discover": U(`server/discover`, {}),
			"subscriptions/listen": U(`subscriptions/listen`, na)
		};
		function W(e) {
			return looseObject({
				_meta: pn,
				...e
			});
		}
		let sa = {
			"tools/call": W({
				content: J(B),
				structuredContent: unknown().optional(),
				isError: boolean().optional()
			}),
			"tools/list": W({
				ttlMs: number().int().min(0),
				cacheScope: _enum([`public`, `private`]),
				tools: J(sn),
				nextCursor: i.optional()
			}),
			"prompts/get": W({
				description: string().optional(),
				messages: J(he)
			}),
			"prompts/list": W({
				ttlMs: number().int().min(0),
				cacheScope: _enum([`public`, `private`]),
				prompts: J(se),
				nextCursor: i.optional()
			}),
			"resources/list": W({
				ttlMs: number().int().min(0),
				cacheScope: _enum([`public`, `private`]),
				resources: J(I),
				nextCursor: i.optional()
			}),
			"resources/templates/list": W({
				ttlMs: number().int().min(0),
				cacheScope: _enum([`public`, `private`]),
				resourceTemplates: J(L),
				nextCursor: i.optional()
			}),
			"resources/read": W({
				ttlMs: number().int().min(0),
				cacheScope: _enum([`public`, `private`]),
				contents: J(union([N, P]))
			}),
			"completion/complete": W({ completion: object({
				values: tc(array(string()).max(100)),
				total: number().int().optional(),
				hasMore: boolean().optional()
			}).loose() }),
			"server/discover": W({
				ttlMs: number().int().min(0).catch(0),
				cacheScope: _enum([`public`, `private`]).catch(`private`),
				supportedVersions: J(string()),
				capabilities: an,
				instructions: string().optional()
			}),
			"subscriptions/listen": W({})
		}, ca = looseObject({ "io.modelcontextprotocol/subscriptionId": a.optional() }), la = object({
			method: literal(`notifications/subscriptions/acknowledged`),
			params: object({
				_meta: ca.optional(),
				notifications: ta
			})
		}), ua = object({
			_meta: ca.optional(),
			requestId: a,
			reason: string().optional()
		}), da = object({
			method: literal(`notifications/cancelled`),
			params: ua
		}), fa = {
			"notifications/cancelled": da,
			"notifications/progress": te,
			"notifications/message": re,
			"notifications/resources/updated": z,
			"notifications/resources/list_changed": ae,
			"notifications/tools/list_changed": _e,
			"notifications/prompts/list_changed": ce,
			"notifications/subscriptions/acknowledged": la
		}, G = (e) => object({
			jsonrpc: literal(`2.0`),
			id: union([string(), number().int()]),
			result: e
		}).strict();
		return {
			JSONValueSchema: t,
			JSONObjectSchema: n,
			ProgressTokenSchema: r,
			CursorSchema: i,
			RequestIdSchema: a,
			RoleSchema: o,
			LoggingLevelSchema: s,
			TaskMetadataSchema: l,
			RelatedTaskMetadataSchema: u,
			RequestMetaSchema: d,
			BaseRequestParamsSchema: f,
			TaskAugmentedRequestParamsSchema: p,
			NotificationsParamsSchema: m,
			NotificationSchema: h,
			IconSchema: g,
			IconsSchema: _,
			BaseMetadataSchema: v,
			ImplementationSchema: y,
			ClientTasksCapabilitySchema: D,
			ServerTasksCapabilitySchema: k,
			ClientCapabilitiesSchema: A,
			ServerCapabilitiesSchema: j,
			ProgressSchema: M,
			ProgressNotificationParamsSchema: ee,
			ProgressNotificationSchema: te,
			LoggingMessageNotificationParamsSchema: ne,
			LoggingMessageNotificationSchema: re,
			ResourceContentsSchema: ie,
			TextResourceContentsSchema: N,
			BlobResourceContentsSchema: P,
			AnnotationsSchema: F,
			ResourceSchema: I,
			ResourceTemplateSchema: L,
			ResourceListChangedNotificationSchema: ae,
			ResourceUpdatedNotificationParamsSchema: R,
			ResourceUpdatedNotificationSchema: z,
			PromptArgumentSchema: oe,
			PromptSchema: se,
			PromptListChangedNotificationSchema: ce,
			TextContentSchema: le,
			ImageContentSchema: ue,
			AudioContentSchema: de,
			ToolUseContentSchema: fe,
			EmbeddedResourceSchema: pe,
			ResourceLinkSchema: me,
			ContentBlockSchema: B,
			PromptMessageSchema: he,
			ToolAnnotationsSchema: ge,
			ToolListChangedNotificationSchema: _e,
			ModelHintSchema: et,
			ModelPreferencesSchema: tt,
			ToolChoiceSchema: nt,
			BooleanSchemaSchema: rt,
			StringSchemaSchema: it,
			NumberSchemaSchema: at,
			UntitledSingleSelectEnumSchemaSchema: ot,
			TitledSingleSelectEnumSchemaSchema: st,
			LegacyTitledEnumSchemaSchema: ct,
			SingleSelectEnumSchemaSchema: lt,
			UntitledMultiSelectEnumSchemaSchema: ut,
			TitledMultiSelectEnumSchemaSchema: dt,
			MultiSelectEnumSchemaSchema: ft,
			EnumSchemaSchema: pt,
			PrimitiveSchemaDefinitionSchema: mt,
			ElicitRequestFormParamsSchema: ht,
			ResourceTemplateReferenceSchema: gt,
			PromptReferenceSchema: _t,
			RootSchema: en,
			ClientCapabilities2026Schema: nn,
			ServerCapabilities2026Schema: an,
			RequestMetaEnvelopeSchema: on,
			ToolSchema: sn,
			ToolResultContentSchema: cn,
			SamplingMessageContentBlockSchema: ln,
			SamplingMessageSchema: un,
			ResultTypeSchema: dn,
			ResultMetaSchema: fn,
			ResultSchema: mn,
			PaginatedResultSchema: hn,
			CallToolResultSchema: gn,
			ListToolsResultSchema: _n,
			ListPromptsResultSchema: er,
			GetPromptResultSchema: tr,
			ListResourcesResultSchema: nr,
			ListResourceTemplatesResultSchema: rr,
			ReadResourceResultSchema: ir,
			CompleteResultSchema: ar,
			CacheableResultSchema: or,
			DiscoverResultSchema: sr,
			CreateMessageRequestParamsSchema: cr,
			CreateMessageRequestSchema: lr,
			ListRootsRequestSchema: ur,
			CreateMessageResultSchema: dr,
			ListRootsResultSchema: fr,
			ElicitResultSchema: pr,
			ElicitRequestURLParamsSchema: mr,
			ElicitRequestParamsSchema: hr,
			ElicitRequestSchema: gr,
			InputRequestSchema: _r,
			InputResponseSchema: ei,
			InputRequestsSchema: ti,
			InputResponsesSchema: ni,
			InputRequiredResultSchema: ri,
			InputResponseRequestParamsSchema: ai,
			CallToolRequestSchema: li,
			ListToolsRequestSchema: ui,
			ListPromptsRequestSchema: di,
			GetPromptRequestSchema: fi,
			ListResourcesRequestSchema: pi,
			ListResourceTemplatesRequestSchema: mi,
			ReadResourceRequestSchema: hi,
			CompleteRequestSchema: _i,
			DiscoverRequestSchema: ea,
			SubscriptionFilterSchema: ta,
			SubscriptionsListenRequestSchema: ra,
			SubscriptionsListenResultMetaSchema: ia,
			SubscriptionsListenResultSchema: aa,
			dispatchRequestSchemas: oa,
			dispatchResultSchemas: sa,
			NotificationMetaSchema: ca,
			SubscriptionsAcknowledgedNotificationSchema: la,
			CancelledNotificationParamsSchema: ua,
			CancelledNotificationSchema: da,
			notificationSchemas2026: fa,
			JSONRPCResultResponseSchema: G(mn),
			CallToolResultResponseSchema: G(union([gn, ri])),
			ListToolsResultResponseSchema: G(_n),
			ListPromptsResultResponseSchema: G(er),
			GetPromptResultResponseSchema: G(union([tr, ri])),
			ListResourcesResultResponseSchema: G(nr),
			ListResourceTemplatesResultResponseSchema: G(rr),
			ReadResourceResultResponseSchema: G(union([ir, ri])),
			CompleteResultResponseSchema: G(ar),
			DiscoverResultResponseSchema: G(sr),
			SubscriptionsListenResultResponseSchema: G(aa)
		};
	}();
}
const ll = [
	`tools/list`,
	`prompts/list`,
	`resources/list`,
	`resources/templates/list`,
	`resources/read`,
	`server/discover`
], ul = Symbol(`modelcontextprotocol.resultCacheHintFallback`);
function dl(e, t) {
	if (t === void 0) return e;
	let n = e[ul];
	if (n === void 0) return {
		...e,
		[ul]: t
	};
	let r = {}, i = n.ttlMs ?? t.ttlMs;
	i !== void 0 && (r.ttlMs = i);
	let a = n.cacheScope ?? t.cacheScope;
	return a !== void 0 && (r.cacheScope = a), {
		...e,
		[ul]: r
	};
}
function fl(e) {
	return typeof e == `number` && Number.isSafeInteger(e) && e >= 0;
}
function pl(e) {
	return e === `public` || e === `private`;
}
function ml(e, t) {
	if (e.ttlMs !== void 0 && !fl(e.ttlMs)) throw RangeError(`Invalid cache hint for ${t}: ttlMs must be a non-negative safe integer (got ${String(e.ttlMs)})`);
	if (e.cacheScope !== void 0 && !pl(e.cacheScope)) throw RangeError(`Invalid cache hint for ${t}: cacheScope must be 'public' or 'private' (got ${String(e.cacheScope)})`);
}
let X = /* @__PURE__ */ function(e) {
	return e[e.ParseError = -32700] = `ParseError`, e[e.InvalidRequest = -32600] = `InvalidRequest`, e[e.MethodNotFound = -32601] = `MethodNotFound`, e[e.InvalidParams = -32602] = `InvalidParams`, e[e.InternalError = -32603] = `InternalError`, e[e.ResourceNotFound = -32002] = `ResourceNotFound`, e[e.MissingRequiredClientCapability = -32021] = `MissingRequiredClientCapability`, e[e.UnsupportedProtocolVersion = -32022] = `UnsupportedProtocolVersion`, e[e.UrlElicitationRequired = -32042] = `UrlElicitationRequired`, e;
}({});
var Z = class e extends Error {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.ProtocolError` });
	}
	static [Symbol.hasInstance](e) {
		return cs(this, e);
	}
	static isInstance(e) {
		if (typeof this != `function`) throw TypeError("isInstance must be called on the class (e.g. `SdkError.isInstance(value)`); for callbacks use `v => SdkError.isInstance(v)`");
		return cs(this, e);
	}
	constructor(e, t, n) {
		super(t), this.code = e, this.data = n, this.name = `ProtocolError`, ss(this, new.target);
	}
	static fromError(t, n, r) {
		return t === X.UrlElicitationRequired && r && r.elicitations ? new gl(r.elicitations, n) : t === X.UnsupportedProtocolVersion && r && Array.isArray(r.supported) && typeof r.requested == `string` ? new _l({
			supported: r.supported,
			requested: r.requested
		}, n) : (t === X.InvalidParams || t === X.ResourceNotFound) && typeof r?.uri == `string` && (t === X.ResourceNotFound || Object.keys(r).length === 1) ? new hl(r.uri, n) : t === X.MissingRequiredClientCapability && r && r.requiredCapabilities !== null && typeof r.requiredCapabilities == `object` && !Array.isArray(r.requiredCapabilities) ? new eu({ requiredCapabilities: r.requiredCapabilities }, n) : new e(t, n, r);
	}
}, hl = class extends Z {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.ResourceNotFoundError` });
	}
	constructor(e, t = `Resource not found: ${e}`) {
		super(X.InvalidParams, t, { uri: e });
	}
	get uri() {
		return this.data.uri;
	}
}, gl = class extends Z {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.UrlElicitationRequiredError` });
	}
	constructor(e, t = `URL elicitation${e.length > 1 ? `s` : ``} required`) {
		super(X.UrlElicitationRequired, t, { elicitations: e });
	}
	get elicitations() {
		return this.data?.elicitations ?? [];
	}
}, _l = class extends Z {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.UnsupportedProtocolVersionError` });
	}
	constructor(e, t = `Unsupported protocol version: ${e.requested}`) {
		super(X.UnsupportedProtocolVersion, t, e);
	}
	get supported() {
		return this.data.supported;
	}
	get requested() {
		return this.data.requested;
	}
}, eu = class extends Z {
	static {
		Object.defineProperty(this, "mcpBrand", { value: `mcp.MissingRequiredClientCapabilityError` });
	}
	constructor(e, t = `Missing required client capabilities: ${Object.keys(e.requiredCapabilities).join(`, `)}`) {
		super(X.MissingRequiredClientCapability, t, e);
	}
	get requiredCapabilities() {
		return this.data.requiredCapabilities;
	}
};
const tu = [
	`tools/call`,
	`prompts/get`,
	`resources/read`
], nu = [
	`elicitation/create`,
	`sampling/createMessage`,
	`roots/list`
];
let ru;
function iu() {
	if (ru) return ru;
	let e = cl();
	return ru = {
		request: {
			"elicitation/create": object({
				method: literal(`elicitation/create`),
				params: e.ElicitRequestParamsSchema
			}),
			"sampling/createMessage": object({
				method: literal(`sampling/createMessage`),
				params: e.CreateMessageRequestParamsSchema
			}),
			"roots/list": object({
				method: literal(`roots/list`),
				params: looseObject({}).optional()
			})
		},
		response: {
			"elicitation/create": e.ElicitResultSchema,
			"sampling/createMessage": e.CreateMessageResultSchema,
			"roots/list": e.ListRootsResultSchema
		}
	};
}
function au(e) {
	return nu.includes(e);
}
function ou(e) {
	return au(e) ? iu().request[e] : void 0;
}
const su = {
	"tools/call": null,
	"tools/list": null,
	"prompts/get": null,
	"prompts/list": null,
	"resources/list": null,
	"resources/templates/list": null,
	"resources/read": null,
	"completion/complete": null,
	"server/discover": null,
	"subscriptions/listen": null
}, cu = {
	"notifications/cancelled": null,
	"notifications/progress": null,
	"notifications/message": null,
	"notifications/resources/updated": null,
	"notifications/resources/list_changed": null,
	"notifications/tools/list_changed": null,
	"notifications/prompts/list_changed": null,
	"notifications/subscriptions/acknowledged": null
};
function lu(e) {
	return Object.prototype.hasOwnProperty.call(su, e);
}
function uu(e) {
	return Object.prototype.hasOwnProperty.call(cu, e);
}
const du = Object.keys(su);
Object.keys(cu);
function fu(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function pu(e, t) {
	if (e === void 0) return {
		ok: !1,
		reason: `not-in-era`
	};
	let n = e.safeParse(t);
	return n.success ? {
		ok: !0,
		value: n.data
	} : {
		ok: !1,
		reason: `invalid`,
		message: sc(n.error)
	};
}
const mu = {
	ok: !1,
	reason: `not-in-era`
}, hu = [x$1, w], gu = {
	era: `2026-07-28`,
	hasRequestMethod: lu,
	hasNotificationMethod: uu,
	hasInputRequestMethod: (e) => ou(e) !== void 0,
	validateRequest: (e, t) => pu(lu(e) ? cl().dispatchRequestSchemas[e] : void 0, t),
	validateResult: (e, t) => pu(function(e) {
		return Object.prototype.hasOwnProperty.call(su, e);
	}(e) ? cl().dispatchResultSchemas[e] : void 0, t),
	validateNotification: (e, t) => pu(uu(e) ? cl().notificationSchemas2026[e] : void 0, t),
	validateInputRequest: (e, t) => pu(ou(e), t),
	validateInputResponse: (e, t) => pu(au(e) ? iu().response[e] : void 0, t),
	samplingResultVariant: () => mu,
	outboundEnvelope(e) {
		return {
			[x$1]: e.protocolVersion,
			[S]: e.clientInfo,
			[w]: e.clientCapabilities,
			...e.logLevel !== void 0 && { "io.modelcontextprotocol/logLevel": e.logLevel }
		};
	},
	validateEnvelopeMeta(e) {
		let t = [];
		for (let n of hu) n in e || t.push({
			key: n,
			problem: `missing`
		});
		let n = cl().RequestMetaEnvelopeSchema.safeParse(e);
		if (!n.success) for (let e of n.error.issues) {
			let n = e.path.map(String), r = n.length > 0 ? n.join(`.`) : `_meta`;
			n.length === 1 && t.some((e) => e.key === r && e.problem === `missing`) || t.push({
				key: r,
				problem: e.message
			});
		}
		return t;
	},
	projectCallToolResult: (e) => oc(e),
	inputRequestSchema: ou,
	decodeResult(e, t) {
		if (!fu(t)) return {
			kind: `invalid`,
			error: new q(K.InvalidResult, `Invalid result for ${e}: not an object`, { method: e })
		};
		let n = t.resultType;
		if (n === void 0) return {
			kind: `invalid`,
			error: new q(K.InvalidResult, `Invalid result for ${e}: missing required resultType — servers implementing protocol revision 2026-07-28 MUST include it (the absent-means-complete bridge applies only to earlier-revision servers)`, {
				method: e,
				violation: `missing-resultType`
			})
		};
		if (typeof n != `string`) return {
			kind: `invalid`,
			error: new q(K.InvalidResult, `Invalid result for ${e}: non-string resultType`, {
				method: e,
				resultType: n
			})
		};
		if (n === `input_required`) {
			let n = t.inputRequests, r = fu(n) ? n : {}, i = t.requestState, a = t._meta === void 0 ? void 0 : cl().ResultMetaSchema.safeParse(t._meta), o = a?.success ? a.data : void 0;
			return Object.keys(r).length === 0 && typeof i != `string` ? {
				kind: `invalid`,
				error: new q(K.InvalidResult, `Invalid result for ${e}: input_required carries neither inputRequests nor requestState (every input_required result must include at least one of the two)`, {
					method: e,
					violation: `input-required-missing-both`
				})
			} : {
				kind: `input_required`,
				inputRequests: r,
				...typeof i == `string` && { requestState: i },
				...o !== void 0 && { _meta: o }
			};
		}
		if (n !== `complete`) return {
			kind: `invalid`,
			error: new q(K.UnsupportedResultType, `Unsupported result type '${n}' for ${e}`, {
				resultType: n,
				method: e
			})
		};
		let r = function() {
			if (_u) return _u;
			let e = cl();
			return _u = {
				"tools/call": e.CallToolResultSchema,
				"tools/list": e.ListToolsResultSchema,
				"prompts/get": e.GetPromptResultSchema,
				"prompts/list": e.ListPromptsResultSchema,
				"resources/list": e.ListResourcesResultSchema,
				"resources/templates/list": e.ListResourceTemplatesResultSchema,
				"resources/read": e.ReadResourceResultSchema,
				"completion/complete": e.CompleteResultSchema,
				"server/discover": e.DiscoverResultSchema
			};
		}(), i = Object.hasOwn(r, e) ? r[e] : void 0;
		if (i !== void 0) {
			let n = i.safeParse(t);
			if (!n.success) return {
				kind: `invalid`,
				error: new q(K.InvalidResult, `Invalid result for ${e}: ${sc(n.error)}`, { method: e })
			};
		}
		let a = { ...t };
		return delete a.resultType, {
			kind: `complete`,
			result: a
		};
	},
	encodeResult(e, t, n) {
		return function(e, t) {
			if (t === void 0) return e;
			let n = e._meta;
			return n === void 0 ? {
				...e,
				_meta: { [C]: t }
			} : typeof n != `object` || !n || Array.isArray(n) || n[`io.modelcontextprotocol/serverInfo`] !== void 0 ? e : {
				...e,
				_meta: {
					...n,
					[C]: t
				}
			};
		}(function(e, t) {
			let n = t[ul];
			if (t.resultType !== `complete` || !function(e) {
				return ll.includes(e);
			}(e)) return n === void 0 ? t : function(e) {
				let t = { ...e };
				return delete t[ul], t;
			}(t);
			let r = fl(t.ttlMs) ? t.ttlMs : n !== void 0 && fl(n.ttlMs) ? n.ttlMs : 0, i = pl(t.cacheScope) ? t.cacheScope : n !== void 0 && pl(n.cacheScope) ? n.cacheScope : `private`, a = {
				...t,
				ttlMs: r,
				cacheScope: i
			};
			return delete a[ul], a;
		}(e, function(e, t) {
			let n = t.resultType;
			if (n === void 0) return {
				...t,
				resultType: `complete`
			};
			if (n === `complete` || tu.includes(e)) return t;
			throw new Z(X.InternalError, `Handler for ${e} returned resultType '${String(n)}', but results of ${e} only support 'complete' on protocol revision 2026-07-28`);
		}(e, function(e, t) {
			let n = t, r = !1, i = () => (r ||= (n = { ...n }, !0), n), a = t.tools;
			e === `tools/list` && Array.isArray(a) && a.some((e) => fu(e) && `execution` in e) && (i().tools = a.map((e) => {
				if (!fu(e) || !(`execution` in e)) return e;
				let t = { ...e };
				return delete t.execution, t;
			}));
			let o = t.capabilities;
			if (fu(o) && `tasks` in o) {
				let e = { ...o };
				delete e.tasks, i().capabilities = e;
			}
			return n;
		}(e, t))), n);
	},
	encodeErrorCode: (e) => e === -32002 ? -32602 : e,
	checkInboundEnvelope(e) {
		if (e.envelope === void 0) return `Request is missing the required _meta envelope for protocol revision 2026-07-28 (io.modelcontextprotocol/protocolVersion, io.modelcontextprotocol/clientCapabilities)`;
		let t = cl().RequestMetaEnvelopeSchema.safeParse(e.envelope);
		if (!t.success) return `Invalid _meta envelope for protocol revision 2026-07-28: ${sc(t.error.issues.map((e) => e.message).join(`; `))}`;
	}
};
let _u;
const ed = `2026-07-28`;
function td(e) {
	return e !== void 0 && _s(e) ? gu : ol;
}
function nd(e) {
	return e.revision === void 0 ? e.era === `modern` ? gu.era : ol.era : td(e.revision).era;
}
function rd(e) {
	return cd.some((t) => t.hasRequestMethod(e));
}
function id(e) {
	return cd.some((t) => t.hasNotificationMethod(e));
}
const ad = (e) => e.options.map((e) => String(e.shape.method.value));
let od;
function sd(e) {
	return e === `tasks/get` || e === `tasks/cancel`;
}
const cd = [ol, gu];
function ld(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function ud(e) {
	if (!ld(e)) return;
	let t = e._meta;
	return ld(t) ? t : void 0;
}
function dd(e) {
	let t = ud(e);
	return t !== void 0 && `io.modelcontextprotocol/protocolVersion` in t;
}
function fd(e) {
	let t = ud(e)?.[x$1];
	return typeof t == `string` ? t : void 0;
}
function pd(e) {
	return td(ed).validateEnvelopeMeta(e);
}
const md = /* @__PURE__ */ new WeakMap();
function hd(e) {
	return md.get(e);
}
async function gd(e) {
	let t = md.get(e)?.ready;
	t !== void 0 && await t;
}
function _d(e, t, n, r) {
	let i = md.get(e);
	i !== void 0 && (i.writing = t);
	try {
		r({ extensions: { [t]: n } });
	} finally {
		i !== void 0 && (i.writing = void 0);
	}
}
function ef(e) {
	return (typeof e == `object` || typeof e == `function`) && e !== null && typeof e.then == `function`;
}
const tf = (e) => oe.safeParse(e).success, nf = (e) => se.safeParse(e).success, rf = (e) => ce.safeParse(e).success, af = (e) => le.safeParse(e).success, of = (e) => typeof e == `object` && !!e && !Array.isArray(e) && e.resultType === `input_required`, sf = (e) => at.safeParse(e).success;
function cf(e) {
	if (e.params.ref.type !== `ref/prompt`) throw TypeError(`Expected CompleteRequestPrompt, but got ${e.params.ref.type}`);
}
function lf(e) {
	if (e.params.ref.type !== `ref/resource`) throw TypeError(`Expected CompleteRequestResourceTemplate, but got ${e.params.ref.type}`);
}
const uf = `x-mcp-header`, df = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/, ff = /* @__PURE__ */ new Set([
	`string`,
	`integer`,
	`boolean`
]);
function pf(e) {
	let t = [], n = /* @__PURE__ */ new Map(), r, i = (e, a, o) => {
		if (typeof e != `object` || !e) return;
		if (uf in e) {
			if (!o || a.length === 0) return `${gf(a)}: x-mcp-header is only permitted on properties statically reachable via a chain of 'properties' keys (not under items, additionalProperties, oneOf/anyOf/allOf/not, if/then/else, or $ref)`;
			let i = e[uf];
			if (typeof i != `string` || i.length === 0) return `${gf(a)}: x-mcp-header MUST be a non-empty string`;
			if (!df.test(i)) return `${gf(a)}: x-mcp-header '${i}' is not a valid RFC 9110 token (no spaces, control characters or HTTP delimiters)`;
			let s = typeof e.type == `string` ? e.type : void 0;
			if (s === void 0 || !ff.has(s)) {
				let e = `${gf(a)}: x-mcp-header is only permitted on primitive-typed properties (string, integer, boolean); got ${s ?? `<none>`}`;
				if (s !== `number`) return e;
				r ??= e;
			}
			let c = i.toLowerCase(), l = n.get(c);
			if (l !== void 0) return `x-mcp-header '${i}' is not case-insensitively unique (also declared as '${l}')`;
			n.set(c, i), t.push({
				path: a,
				headerName: i,
				type: s
			});
		}
		let s = e.properties;
		if (typeof s == `object` && s) for (let [e, t] of Object.entries(s)) {
			let n = i(t, [...a, e], o);
			if (n !== void 0) return n;
		}
		for (let t of mf) {
			let n = e[t];
			if (n === void 0) continue;
			let r = Array.isArray(n) ? n : typeof n == `object` && n && hf.has(t) ? Object.values(n) : [n];
			for (let e of r) {
				let n = i(e, [...a, `<${t}>`], !1);
				if (n !== void 0) return n;
			}
		}
	}, a = i(e, [], !0);
	return a === void 0 ? r === void 0 ? {
		valid: !0,
		declarations: t
	} : {
		valid: !1,
		reason: r,
		declarations: t
	} : {
		valid: !1,
		reason: r ?? a
	};
}
const mf = [
	`items`,
	`prefixItems`,
	`contains`,
	`additionalProperties`,
	`unevaluatedProperties`,
	`unevaluatedItems`,
	`propertyNames`,
	`patternProperties`,
	`dependentSchemas`,
	`oneOf`,
	`anyOf`,
	`allOf`,
	`not`,
	`if`,
	`then`,
	`else`,
	`$defs`,
	`definitions`
], hf = /* @__PURE__ */ new Set([
	`patternProperties`,
	`dependentSchemas`,
	`$defs`,
	`definitions`
]);
function gf(e) {
	return e.length === 0 ? `<root>` : e.join(`.`);
}
const _f = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/, ep = /^-?\d+(\.\d+)?$/;
function tp(e) {
	if (typeof e == `string`) return e;
	if (typeof e == `boolean`) return e ? `true` : `false`;
	if (typeof e == `number`) return !Number.isFinite(e) || Number.isInteger(e) && !Number.isSafeInteger(e) ? void 0 : String(e);
}
function np(e) {
	let t = atob(e), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) n[e] = t.codePointAt(e);
	return new TextDecoder(`utf-8`, { fatal: !0 }).decode(n);
}
function rp(e) {
	if (!(e.startsWith(`=?base64?`) && e.endsWith(`?=`))) return e;
	let t = e.slice(9, e.length - 2);
	if (_f.test(t)) try {
		return np(t);
	} catch {}
}
function ip(e, t) {
	let n = e;
	for (let e of t) {
		if (typeof n != `object` || !n) return;
		n = n[e];
	}
	return n;
}
function ap(e, t, n) {
	return {
		kind: `reject`,
		rung: `param-header-validation`,
		cell: e,
		httpStatus: 400,
		code: op,
		message: `Bad Request: the request headers and body disagree: ${n}`,
		data: { mismatch: {
			header: t,
			body: n
		} },
		settled: !0
	};
}
const op = -32020, sp = {
	[X.ParseError]: 400,
	[X.InvalidRequest]: 400,
	[X.MethodNotFound]: 404,
	[X.UnsupportedProtocolVersion]: 400,
	[X.MissingRequiredClientCapability]: 400,
	[op]: 400
};
function cp(e, t, n, r, i) {
	return {
		kind: `reject`,
		rung: e,
		cell: t,
		httpStatus: n,
		code: r.code,
		message: r.message,
		...r.data !== void 0 && { data: r.data },
		settled: i
	};
}
function lp(e, t, n, r = `era-classification`) {
	return cp(r, e, 400, new Z(op, `Bad Request: the request headers and body disagree: ${n}`, { mismatch: {
		header: t,
		body: n
	} }), !0);
}
const up = {
	"tools/call": `name`,
	"prompts/get": `name`,
	"resources/read": `uri`,
	"tasks/get": `taskId`,
	"tasks/update": `taskId`,
	"tasks/cancel": `taskId`,
	"events/poll": `name`,
	"events/stream": `name`,
	"events/subscribe": `name`,
	"events/unsubscribe": `name`
};
function dp(e) {
	let t = 0;
	for (; t < e.length;) {
		let n = e.codePointAt(t);
		if (n !== 9 && n !== 32) break;
		t += 1;
	}
	let n = e.length;
	for (; n > t;) {
		let t = e.codePointAt(n - 1);
		if (t !== 9 && t !== 32) break;
		--n;
	}
	return t === 0 && n === e.length ? e : e.slice(t, n);
}
function fp(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function pp(e) {
	return e === void 0 ? { era: `modern` } : {
		era: _s(e) ? `modern` : `legacy`,
		revision: e
	};
}
function mp(e) {
	if (e == null) return !1;
	let t = typeof e;
	return t !== `object` && t !== `function` || !(`~standard` in e) ? !1 : typeof e[`~standard`]?.validate == `function`;
}
let hp = !1;
const gp = `draft-2020-12`;
function _p(e, t = `input`, n = console) {
	let r = e[`~standard`], i;
	if (r.jsonSchema) i = r.jsonSchema[t]({ target: gp });
	else if (r.vendor === `zod`) {
		if (!(`_zod` in e)) throw Error(`Schema appears to be from zod 3, which the SDK cannot convert to JSON Schema. Upgrade to zod >=4.2.0, or wrap your JSON Schema with fromJsonSchema().`);
		hp || (hp = !0, n.warn?.("[mcp-sdk] Your zod version does not implement `~standard.jsonSchema` (added in zod 4.2.0). Falling back to z.toJSONSchema(). Upgrade to zod >=4.2.0 to silence this warning.")), i = toJSONSchema(e, {
			target: gp,
			io: t
		});
	} else throw Error(`Schema library "${r.vendor}" does not implement StandardJSONSchemaV1 (\`~standard.jsonSchema\`). Upgrade to a version that does, or wrap your JSON Schema with fromJsonSchema().`);
	if (t === `output`) return i.type === void 0 && tm(i) ? {
		type: `object`,
		...i
	} : i;
	if (i.type !== void 0 && i.type !== `object`) throw Error(`MCP tool and prompt schemas must describe objects (got type: ${JSON.stringify(i.type)}). Wrap your schema in z.object({...}) or equivalent.`);
	return {
		type: `object`,
		...i
	};
}
const em = /^#\/(\$defs|definitions)\/([^/~%]+)$/;
function tm(e, t = e) {
	if (`properties` in e || `patternProperties` in e || `additionalProperties` in e || `required` in e) return !0;
	let n = typeof e.$ref == `string` && em.exec(e.$ref);
	if (n && t[n[1]]?.[n[2]]?.type === `object`) return !0;
	for (let n of [
		`oneOf`,
		`anyOf`,
		`allOf`
	]) {
		let r = e[n];
		if (Array.isArray(r) && r.length > 0) return r.every((e) => typeof e == `object` && !!e && (e.type === `object` || tm(e, `$id` in e ? {} : t)));
	}
	return !1;
}
async function nm(e, t) {
	let n = await e[`~standard`].validate(t);
	return n.issues && n.issues.length > 0 ? {
		success: !1,
		error: n.issues.map((e) => e.path?.length ? `${e.path.map((e) => String(typeof e == `object` ? e.key : e)).join(`.`)}: ${e.message}` : e.message).join(`, `)
	} : {
		success: !0,
		data: n.value
	};
}
function rm(e, t = console) {
	let n = _p(e, `input`, t), r = n.properties || {}, i = n.required || [];
	return Object.entries(r).map(([e, t]) => ({
		name: e,
		description: t?.description,
		required: i.includes(e)
	}));
}
function im(e, t) {
	return `Multi-round-trip request '${e}' still required input after ${t} rounds (inputRequired.maxRounds)`;
}
function am(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(t.reason instanceof q ? t.reason : new q(K.RequestTimeout, String(t.reason)));
			return;
		}
		let i = setTimeout(() => {
			t?.removeEventListener(`abort`, a), n();
		}, e), a = () => {
			clearTimeout(i), r(t?.reason instanceof q ? t.reason : new q(K.RequestTimeout, String(t?.reason)));
		};
		t?.addEventListener(`abort`, a, { once: !0 });
	});
}
function om(e) {
	let t = new AbortController(), n = () => t.abort(e?.reason);
	return e?.addEventListener(`abort`, n, { once: !0 }), e?.aborted && t.abort(e.reason), {
		signal: t.signal,
		abort: (e) => t.abort(e),
		dispose: () => e?.removeEventListener(`abort`, n)
	};
}
const sm = [
	`traceparent`,
	`tracestate`,
	`baggage`
];
function cm(e, t) {
	let n;
	try {
		n = e();
	} catch (e) {
		t(um(e));
		return;
	}
	return n === void 0 ? void 0 : function(e, t) {
		let n = !1;
		return {
			run(n) {
				let r = `pending`, i, a, o;
				try {
					e.run(() => {
						try {
							return i = n(), r = `ok`, i;
						} catch (e) {
							throw r = `threw`, a = e, e;
						}
					});
				} catch (e) {
					r !== `threw` && (o = e);
				}
				if (o !== void 0 && t(um(o)), r === `ok`) return i;
				if (r === `threw`) throw a;
				return o === void 0 && t(/* @__PURE__ */ Error(`Instrumentation failed: scope.run() did not call fn`)), n();
			},
			end(r) {
				if (!n) {
					n = !0;
					try {
						e.end(r);
					} catch (e) {
						t(um(e));
					}
				}
			}
		};
	}(n, t);
}
function lm(e, t) {
	return e === void 0 ? t() : e.run(t);
}
function um(e) {
	return Error(`Instrumentation failed: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
}
const dm = [
	x$1,
	S,
	w,
	E
], fm = [`inputResponses`, `requestState`], pm = /* @__PURE__ */ new WeakSet(), mm = /* @__PURE__ */ new WeakSet();
let hm;
function gm(e, t) {
	let n = e.params;
	if (!oh(n)) return {
		message: e,
		lifted: {}
	};
	let r = n._meta, i = oh(r) ? dm.filter((e) => e in r) : [], a = t === `request` ? fm.filter((e) => e in n) : [];
	if (i.length === 0 && a.length === 0) return {
		message: e,
		lifted: {}
	};
	let o = {}, s = { ...n };
	if (i.length > 0 && oh(r)) {
		let e = {}, t = { ...r };
		for (let n of i) e[n] = r[n], delete t[n];
		o.envelope = e, Object.keys(t).length > 0 ? s._meta = t : delete s._meta;
	}
	for (let e of a) e === `inputResponses` && (o.inputResponses = s[e]), e === `requestState` && (o.requestState = s[e]), delete s[e];
	return {
		message: {
			...e,
			params: s
		},
		lifted: o
	};
}
function _m(e, t) {
	let n = e.validateResult(t, void 0);
	if (n.ok || n.reason !== `not-in-era`) return { "~standard": {
		version: 1,
		vendor: `mcp-wire-codec`,
		validate(n) {
			let r = e.validateResult(t, n);
			return r.ok ? { value: r.value } : { issues: [{ message: r.reason === `invalid` ? r.message : `not-in-era: ${t}` }] };
		}
	} };
}
function eh(e) {
	return () => e;
}
const th = eh(void 0);
function nh(e, t) {
	return {
		...e,
		mcpReq: {
			...e.mcpReq,
			requestState: eh(t)
		}
	};
}
let rh, ih;
var ah = class {
	_transport;
	_requestMessageId = 0;
	_requestHandlers = /* @__PURE__ */ new Map();
	_customSchemaRequestMethods = /* @__PURE__ */ new Set();
	_requestMiddleware = [];
	_extensionMiddleware = [];
	_acceptedResultTypes = /* @__PURE__ */ new Map();
	_requestHandlerAbortControllers = /* @__PURE__ */ new Map();
	_notificationHandlers = /* @__PURE__ */ new Map();
	_responseHandlers = /* @__PURE__ */ new Map();
	_progressHandlers = /* @__PURE__ */ new Map();
	_timeoutInfo = /* @__PURE__ */ new Map();
	_pendingDebouncedNotifications = /* @__PURE__ */ new Set();
	_negotiatedProtocolVersion;
	static {
		rh = (e, t) => {
			e._negotiatedProtocolVersion = t;
		}, ih = (e, t) => {
			e._instrumentation = t;
		};
	}
	_instrumentation;
	_supportedProtocolVersions;
	onclose;
	onerror;
	fallbackRequestHandler;
	fallbackNotificationHandler;
	constructor(e) {
		this._options = e, this._supportedProtocolVersions = e?.supportedProtocolVersions ?? b$1, this.setNotificationHandler(`notifications/cancelled`, (e) => {
			this._oncancel(e);
		}), this.setNotificationHandler(`notifications/progress`, (e) => this._onprogress(e)), this.setRequestHandler(`ping`, (e) => ({}));
	}
	_shouldDropInbound(e) {}
	_outboundMetaEnvelope() {}
	_envelopeOutbound(e) {
		let t = this._outboundMetaEnvelope();
		if (t === void 0) return e;
		let n = e.params ?? {};
		return {
			...e,
			params: {
				...n,
				_meta: {
					...t,
					...n._meta
				}
			}
		};
	}
	_resolveNonCompleteResult(e, t) {
		return Promise.reject(new q(K.UnsupportedResultType, `Unsupported result type '${e.kind}' for ${t.request.method}`, {
			resultType: e.kind,
			method: t.request.method
		}));
	}
	_getRequestHandler(e) {
		let t = this._requestHandlers.get(e);
		return t === void 0 ? void 0 : this._withMiddleware(e, t);
	}
	async _oncancel(e) {
		e.params.requestId !== void 0 && this._requestHandlerAbortControllers.get(e.params.requestId)?.abort(e.params.reason);
	}
	_setupTimeout(e, t, n, r, i = !1) {
		this._timeoutInfo.set(e, {
			timeoutId: setTimeout(r, t),
			startTime: Date.now(),
			timeout: t,
			maxTotalTimeout: n,
			resetTimeoutOnProgress: i,
			onTimeout: r
		});
	}
	_resetTimeout(e) {
		let t = this._timeoutInfo.get(e);
		if (!t) return !1;
		let n = Date.now() - t.startTime;
		if (t.maxTotalTimeout && n >= t.maxTotalTimeout) throw this._timeoutInfo.delete(e), new q(K.RequestTimeout, `Maximum total timeout exceeded`, {
			maxTotalTimeout: t.maxTotalTimeout,
			totalElapsed: n
		});
		return clearTimeout(t.timeoutId), t.timeoutId = setTimeout(t.onTimeout, t.timeout), !0;
	}
	_cleanupTimeout(e) {
		let t = this._timeoutInfo.get(e);
		t && (clearTimeout(t.timeoutId), this._timeoutInfo.delete(e));
	}
	async connect(e) {
		let t = hd(this)?.ready;
		t !== void 0 && await t, this._transport = e;
		let n = this.transport?.onclose;
		this._transport.onclose = () => {
			try {
				n?.();
			} finally {
				this._onclose();
			}
		};
		let r = this.transport?.onerror;
		this._transport.onerror = (e) => {
			r?.(e), this._onerror(e);
		};
		let i = this._transport?.onmessage;
		this._transport.onmessage = (e, t) => {
			i?.(e, t), rf(e) || af(e) ? this._onresponse(e) : tf(e) ? this._onrequest(e, t) : nf(e) ? this._onnotification(e, t) : this._onerror(/* @__PURE__ */ Error(`Unknown message type: ${JSON.stringify(e)}`));
		}, e.setSupportedProtocolVersions?.(this._supportedProtocolVersions), await this._transport.start();
	}
	_onclose() {
		let e = this._responseHandlers;
		this._responseHandlers = /* @__PURE__ */ new Map(), this._progressHandlers.clear(), this._pendingDebouncedNotifications.clear();
		for (let e of this._timeoutInfo.values()) clearTimeout(e.timeoutId);
		this._timeoutInfo.clear();
		let t = this._requestHandlerAbortControllers;
		this._requestHandlerAbortControllers = /* @__PURE__ */ new Map();
		let n = new q(K.ConnectionClosed, `Connection closed`);
		this._transport = void 0;
		try {
			this.onclose?.();
		} finally {
			for (let t of e.values()) t(n);
			for (let e of t.values()) e.abort(n);
		}
	}
	_onerror(e) {
		this.onerror?.(e);
	}
	_onnotification(e, t) {
		let { message: n } = gm(e, `notification`), r = this._negotiatedWireCodec();
		if (t?.classification === void 0 && this._shouldDropInbound(e) === `drop`) return;
		if (t?.classification !== void 0) {
			let e = nd(t.classification);
			if (e !== r.era) {
				this._onerror(/* @__PURE__ */ Error(`Era mismatch on inbound notification '${n.method}': classified as ${e} but this instance serves ${r.era}`));
				return;
			}
		}
		if (id(n.method) && !r.hasNotificationMethod(n.method)) return;
		let i = this._notificationHandlers.get(n.method), a = this.fallbackNotificationHandler;
		if (i === void 0 && a === void 0) return;
		let o = this._startInbound(e, this._notificationHandlers.has(n.method) || id(n.method), t);
		lm(o, () => Promise.resolve().then(() => i === void 0 ? a(n) : i(n, r))).then(() => o?.end({ type: `delivered` }), (e) => {
			o?.end({
				type: `failed`,
				error: e
			}), this._onerror(Error(`Uncaught error in notification handler: ${e}`, { cause: e }));
		});
	}
	_onrequest(e, t) {
		let { message: n, lifted: r } = gm(e, `request`), i = this._negotiatedWireCodec();
		if (t?.classification === void 0 && this._shouldDropInbound(e) === `drop`) {
			this._onerror(/* @__PURE__ */ Error(`Dropped inbound request '${e.method}': not servable on this connection's protocol era`));
			return;
		}
		let a = this._transport, o = this._startInbound(e, this._requestHandlers.has(n.method) || rd(n.method), t), s = (e, t, r) => {
			o?.end({
				type: `error`,
				error: {
					code: e,
					message: t
				}
			});
			let i = {
				jsonrpc: `2.0`,
				id: n.id,
				error: {
					code: e,
					message: t,
					...r !== void 0 && { data: r }
				}
			};
			a?.send(i).catch((e) => this._onerror(Error(`Failed to send an error response: ${e}`, { cause: e })));
		};
		if (t?.classification !== void 0) {
			let e = nd(t.classification);
			if (e !== i.era) {
				this._onerror(/* @__PURE__ */ Error(`Era mismatch on inbound request '${n.method}': classified as ${e} but this instance serves ${i.era}`));
				let r = t.classification.revision ?? e;
				s(X.UnsupportedProtocolVersion, `Unsupported protocol version: ${r}`, {
					supported: this._supportedProtocolVersions,
					requested: r
				});
				return;
			}
		}
		if (rd(n.method) && !i.hasRequestMethod(n.method) && !(sd(n.method) && this._customSchemaRequestMethods.has(n.method))) {
			s(X.MethodNotFound, `Method not found`);
			return;
		}
		let c = this._resolveRequestHandler(n.method);
		if (c === void 0) {
			s(X.MethodNotFound, `Method not found`);
			return;
		}
		let l = i.checkInboundEnvelope(r);
		if (l !== void 0) {
			s(X.InvalidParams, l);
			return;
		}
		let u = (e, t) => this._notificationViaCodec(this._resolveOutboundCodec(e.method), e, {
			...t,
			relatedRequestId: n.id
		}), d = (e, t, r, i = !1) => this._requestWithSchemaViaCodec(this._resolveOutboundCodec(e.method), e, t, {
			...r,
			relatedRequestId: n.id
		}, i), f = new AbortController();
		this._requestHandlerAbortControllers.set(n.id, f);
		let p = r.inputResponses === void 0 ? void 0 : function(e) {
			let t = [], n = [];
			if (!sh(e)) return {
				accepted: {},
				droppedKeys: n
			};
			for (let [r, i] of Object.entries(e)) !sh(i) || `method` in i || `result` in i ? n.push(r) : t.push([r, i]);
			return {
				accepted: Object.fromEntries(t),
				droppedKeys: n
			};
		}(r.inputResponses), m = {
			sessionId: a?.sessionId,
			mcpReq: {
				id: n.id,
				method: n.method,
				_meta: n.params?._meta,
				...r.envelope !== void 0 && { envelope: r.envelope },
				...p !== void 0 && { inputResponses: p.accepted },
				...p !== void 0 && p.droppedKeys.length > 0 && { droppedInputResponseKeys: p.droppedKeys },
				requestState: r.requestState === void 0 ? th : eh(r.requestState),
				signal: f.signal,
				send: ((e, t, n) => {
					let r = this._resolveOutboundCodec(e.method);
					if (this._assertOutboundRequestInEra(r, e.method), mp(t)) return d(e, t, n, !0);
					let i = _m(r, e.method);
					if (i === void 0) throw TypeError(`'${e.method}' is not a spec method; pass a result schema as the second argument to ctx.mcpReq.send().`);
					return d(e, i, t);
				}),
				notify: u
			},
			http: t?.authInfo ? { authInfo: t.authInfo } : void 0
		}, h = this.buildContext(m, t);
		o !== void 0 && f.signal.addEventListener(`abort`, () => {
			var e;
			return o.end((e = f.signal.reason) instanceof q && e.code === K.ConnectionClosed ? { type: `closed` } : { type: `cancelled` });
		}, { once: !0 }), lm(o, () => Promise.resolve().then(() => c(n, h))).then(async (e) => {
			if (f.signal.aborted) return;
			let t;
			try {
				t = i.encodeResult(n.method, e, this._outboundServerInfo());
			} catch (e) {
				this._onerror(Error(`Failed to encode result for ${n.method}: ${e}`, { cause: e })), s(X.InternalError, `Internal error`);
				return;
			}
			o?.end({
				type: `result`,
				result: t
			});
			let r = {
				result: t,
				jsonrpc: `2.0`,
				id: n.id
			};
			await a?.send(r);
		}, async (e) => {
			if (f.signal.aborted) return;
			let t = Number.isSafeInteger(e.code) ? e.code : X.InternalError, r = {
				jsonrpc: `2.0`,
				id: n.id,
				error: {
					code: i.encodeErrorCode(t),
					message: e.message ?? `Internal error`,
					...e.data !== void 0 && { data: e.data }
				}
			};
			pm.has(e) && mm.add(r), o?.end({
				type: `error`,
				error: {
					code: r.error.code,
					message: r.error.message
				},
				cause: e
			}), await a?.send(r);
		}).catch((e) => this._onerror(Error(`Failed to send response: ${e}`, { cause: e }))).finally(() => {
			this._requestHandlerAbortControllers.get(n.id) === f && this._requestHandlerAbortControllers.delete(n.id);
		});
	}
	_onprogress(e) {
		let { progressToken: t, ...n } = e.params, r = Number(t), i = this._progressHandlers.get(r);
		if (!i) {
			this._onerror(/* @__PURE__ */ Error(`Received a progress notification for an unknown token: ${JSON.stringify(e)}`));
			return;
		}
		let a = this._responseHandlers.get(r), o = this._timeoutInfo.get(r);
		if (o && a && o.resetTimeoutOnProgress) try {
			this._resetTimeout(r);
		} catch (e) {
			this._responseHandlers.delete(r), this._progressHandlers.delete(r), this._cleanupTimeout(r), a(e);
			return;
		}
		return i(n);
	}
	_onresponse(e) {
		let t = Number(e.id), n = this._responseHandlers.get(t);
		n === void 0 ? this._onerror(/* @__PURE__ */ Error(`Received a response for an unknown message ID: ${JSON.stringify(e)}`)) : (this._responseHandlers.delete(t), this._cleanupTimeout(t), Promise.resolve().then(() => this._progressHandlers.delete(t)), rf(e) ? n(e) : n(Z.fromError(e.error.code, e.error.message, e.error.data)));
	}
	get transport() {
		return this._transport;
	}
	async close() {
		await this._transport?.close();
	}
	request(e, t, n) {
		let r = this._resolveOutboundCodec(e.method);
		if (mp(t)) return sd(e.method) || this._assertOutboundRequestInEra(r, e.method), this._requestWithSchemaViaCodec(r, e, t, n, !0);
		this._assertOutboundRequestInEra(r, e.method);
		let i = _m(r, e.method);
		if (i === void 0) throw TypeError(`'${e.method}' is not a spec method; pass a result schema as the second argument to request().`);
		return this._requestWithSchemaViaCodec(r, e, i, t);
	}
	_negotiatedWireCodec() {
		return td(this._negotiatedProtocolVersion);
	}
	_wireCodec() {
		return this._negotiatedWireCodec();
	}
	_resolveOutboundCodec(e) {
		if (this._negotiatedProtocolVersion === void 0) {
			let t = function(e) {
				switch (e) {
					case `initialize`:
					case `notifications/initialized`: return td(void 0);
					case `server/discover`: return td(ed);
				}
			}(e);
			if (t) return t;
		}
		return this._negotiatedWireCodec();
	}
	_assertOutboundRequestInEra(e, t) {
		if (rd(t) && !e.hasRequestMethod(t)) throw new q(K.MethodNotSupportedByProtocolVersion, `Method '${t}' is not supported by the negotiated protocol version (wire era ${e.era})`, {
			method: t,
			era: e.era
		});
	}
	_requestWithSchema(e, t, n) {
		let r = this._resolveOutboundCodec(e.method);
		return this._assertOutboundRequestInEra(r, e.method), this._requestWithSchemaViaCodec(r, e, t, n);
	}
	_requestWithSchemaViaCodec(e, t, n, r, i = !1) {
		let { relatedRequestId: a, resumptionToken: o, onresumptiontoken: s, headers: c } = r ?? {}, l = Date.now(), u, d;
		return new Promise((f, p) => {
			let m = (e) => {
				p(e);
			};
			if (!this._transport) {
				m(/* @__PURE__ */ Error(`Not connected`));
				return;
			}
			if (this._options?.enforceStrictCapabilities === !0) try {
				this.assertCapabilityForMethod(t.method);
			} catch (e) {
				m(e);
				return;
			}
			if (r?.signal?.aborted) {
				let e = r.signal.reason;
				throw e instanceof q ? e : new q(K.RequestTimeout, String(e));
			}
			let h = e.era === `2026-07-28` && this._transport.hasPerRequestStream === !0 ? new AbortController() : void 0, g = this._requestMessageId++;
			d = g;
			let _ = {
				...t,
				jsonrpc: `2.0`,
				id: g
			};
			r?.onprogress && (this._progressHandlers.set(g, r.onprogress), _.params = {
				...t.params,
				_meta: {
					...t.params?._meta,
					progressToken: g
				}
			});
			let { message: v, scope: y } = this._startOutbound(this._envelopeOutbound(_)), b = !1, x = (e, n) => {
				b || (this._progressHandlers.delete(g), y?.end({ type: n }), h === void 0 ? t.method !== `initialize` && this._sendNotificationMessage(this._envelopeOutbound({
					jsonrpc: `2.0`,
					method: `notifications/cancelled`,
					params: {
						requestId: g,
						reason: String(e)
					}
				}), {
					relatedRequestId: a,
					resumptionToken: o,
					onresumptiontoken: s
				}).catch((e) => this._onerror(Error(`Failed to send cancellation: ${e}`, { cause: e }))) : h.abort(), p(e instanceof q ? e : new q(K.RequestTimeout, String(e))));
			};
			this._responseHandlers.set(g, (a) => {
				if (r?.signal?.aborted) return;
				if (b = !0, a instanceof Error) return y?.end(function(e) {
					if (e instanceof Z) return {
						type: `error`,
						error: {
							code: e.code,
							message: e.message
						},
						cause: e
					};
					if (e instanceof q) {
						if (e.code === K.ConnectionClosed) return { type: `closed` };
						if (e.code === K.RequestTimeout) return { type: `timeout` };
					}
					return {
						type: `failed`,
						error: e
					};
				}(a)), p(a);
				if (this._isAcceptedResultType(t.method, a.result)) {
					if (!i) {
						let e = a.result.resultType;
						p(new q(K.UnsupportedResultType, `Unsupported result type '${e}' for ${t.method}: pass a result schema to request() to receive it`, {
							resultType: e,
							method: t.method
						}));
						return;
					}
					nm(n, a.result).then((e) => {
						e.success ? f(e.data) : p(new q(K.InvalidResult, `Invalid result for ${t.method}: ${e.error}`));
					}, p);
					return;
				}
				let o;
				try {
					o = e.decodeResult(t.method, a.result);
				} catch (e) {
					let t = e instanceof Error ? e : Error(String(e));
					return y?.end({
						type: `failed`,
						error: t
					}), p(t);
				}
				if (o.kind === `invalid`) return y?.end({
					type: `failed`,
					error: o.error
				}), p(o.error);
				if (o.kind === `input_required`) {
					if (y?.end({
						type: `result`,
						result: a.result
					}), r?.allowInputRequired === !0) return f(function(e) {
						return {
							resultType: `input_required`,
							inputRequests: e.inputRequests,
							...e.requestState !== void 0 && { requestState: e.requestState },
							...e._meta !== void 0 && { _meta: e._meta }
						};
					}(o));
					let s = {
						codec: e,
						request: t,
						resultSchema: n,
						options: r,
						flowStartedAt: l,
						retry: (r, a) => this._requestWithSchemaViaCodec(e, r === void 0 ? { method: t.method } : {
							method: t.method,
							params: r
						}, n, a, i)
					}, c = o;
					return f(lm(y, () => this._resolveNonCompleteResult(c, s)));
				}
				nm(n, o.result).then((e) => {
					if (e.success) y?.end({
						type: `result`,
						result: a.result
					}), f(e.data);
					else {
						let n = new q(K.InvalidResult, `Invalid result for ${t.method}: ${e.error}`);
						y?.end({
							type: `failed`,
							error: n
						}), p(n);
					}
				}, (e) => {
					y?.end({
						type: `failed`,
						error: e
					}), p(e);
				});
			}), u = () => x(r?.signal?.reason, `cancelled`), r?.signal?.addEventListener(`abort`, u, { once: !0 });
			let S = r?.timeout ?? 6e4;
			this._setupTimeout(g, S, r?.maxTotalTimeout, () => x(new q(K.RequestTimeout, `Request timed out`, { timeout: S }), `timeout`), r?.resetTimeoutOnProgress ?? !1);
			let C = this._transport;
			lm(y, () => C.send(v, {
				relatedRequestId: a,
				resumptionToken: o,
				onresumptiontoken: s,
				headers: c,
				requestSignal: h?.signal
			})).catch((e) => {
				this._progressHandlers.delete(g), y?.end({
					type: `failed`,
					error: e
				}), p(e);
			});
		}).finally(() => {
			u && r?.signal?.removeEventListener(`abort`, u), d !== void 0 && (this._responseHandlers.delete(d), this._cleanupTimeout(d));
		});
	}
	async notification(e, t) {
		return await this._notificationViaCodec(this._resolveOutboundCodec(e.method), e, t);
	}
	async _notificationViaCodec(e, t, n) {
		if (!this._transport) throw new q(K.NotConnected, `Not connected`);
		if (id(t.method) && !e.hasNotificationMethod(t.method)) throw new q(K.MethodNotSupportedByProtocolVersion, `Notification '${t.method}' is not supported by the negotiated protocol version (wire era ${e.era})`, {
			method: t.method,
			era: e.era
		});
		this.assertNotificationCapability(t.method);
		let r = this._envelopeOutbound({
			jsonrpc: `2.0`,
			...t
		});
		if ((this._options?.debouncedNotificationMethods ?? []).includes(t.method) && !t.params && n?.relatedRequestId === void 0) {
			if (this._pendingDebouncedNotifications.has(t.method)) return;
			this._pendingDebouncedNotifications.add(t.method), Promise.resolve().then(() => {
				this._pendingDebouncedNotifications.delete(t.method), this._transport && this._sendNotificationMessage(r, n).catch((e) => this._onerror(e));
			});
		} else await this._sendNotificationMessage(r, n);
	}
	async _sendNotificationMessage(e, t) {
		let n = this._transport;
		if (!n) return;
		let { message: r, scope: i } = this._startOutbound(e);
		if (i === void 0) return n.send(r, t);
		try {
			await i.run(() => n.send(r, t));
		} catch (e) {
			throw i.end({
				type: `failed`,
				error: e
			}), e;
		}
		i.end({ type: `delivered` });
	}
	_startOutbound(e) {
		let t = this._instrumentation;
		if (t?.send === void 0) return {
			message: e,
			scope: void 0
		};
		let n = e.params, r = function(e) {
			let t = {};
			if (typeof e != `object` || !e) return t;
			for (let n of sm) {
				let r = e[n];
				typeof r == `string` && (t[n] = r);
			}
			return t;
		}(n?._meta), i = cm(() => t.send?.({
			method: e.method,
			...`id` in e && { id: e.id },
			...n !== void 0 && { params: n },
			...this._operationSession(),
			carrier: r
		}), (e) => this._onerror(e));
		return Object.keys(r).length === 0 ? {
			message: e,
			scope: i
		} : {
			message: {
				...e,
				params: {
					...n,
					_meta: {
						...n?._meta,
						...r
					}
				}
			},
			scope: i
		};
	}
	_startInbound(e, t, n) {
		let r = this._instrumentation;
		if (r?.receive === void 0) return;
		let i = e.params, a = i?._meta;
		return cm(() => r.receive?.({
			method: e.method,
			...`id` in e && { id: e.id },
			...i !== void 0 && { params: i },
			...oh(a) && { meta: a },
			...this._operationSession(),
			knownMethod: t,
			...n?.request !== void 0 && { httpRequest: n.request }
		}), this._onerror.bind(this));
	}
	_operationSession() {
		let e = this._transport?.sessionId, t = this._negotiatedProtocolVersion;
		return {
			...e !== void 0 && { sessionId: e },
			...t !== void 0 && { protocolVersion: t }
		};
	}
	setRequestHandler(e, t, n) {
		this.assertRequestHandlerCapability(e);
		let r;
		if (typeof t == `function`) {
			if (!rd(e)) throw TypeError(`'${e}' is not a spec request method; pass schemas as the second argument to setRequestHandler().`);
			r = (n, r) => {
				let i = this._negotiatedWireCodec(), a = i.validateRequest(e, n);
				if (!a.ok && a.reason === `not-in-era` && (a = i.validateInputRequest(e, n)), !a.ok) throw a.reason === `not-in-era` ? new Z(X.InternalError, `No wire schema for ${e} in the resolved era`) : new Z(X.InvalidParams, `Invalid params for ${e}: ${a.message}`);
				return Promise.resolve(t(a.value, r));
			};
		} else if (n) r = async (r, i) => {
			let a = await nm(t.params, { ...r.params });
			if (!a.success) throw new Z(X.InvalidParams, `Invalid params for ${e}: ${a.error}`);
			return n(a.data, i);
		};
		else throw TypeError(`setRequestHandler: handler is required`);
		typeof t == `function` ? this._customSchemaRequestMethods.delete(e) : this._customSchemaRequestMethods.add(e), this._requestHandlers.set(e, this._wrapHandler(e, r));
	}
	use(e, t) {
		if (typeof t != `function`) throw TypeError(`use: middleware is required`);
		this.assertMiddlewareMethod(e);
		let n = {
			method: e,
			middleware: t
		};
		return this._requestMiddleware.push(n), () => {
			let e = this._requestMiddleware.indexOf(n);
			e !== -1 && this._requestMiddleware.splice(e, 1);
		};
	}
	acceptResultType(e, t) {
		let n = this._acceptedResultTypes.get(e) ?? /* @__PURE__ */ new Set();
		return n.add(t), this._acceptedResultTypes.set(e, n), () => {
			let n = this._acceptedResultTypes.get(e);
			n?.delete(t), n?.size === 0 && this._acceptedResultTypes.delete(e);
		};
	}
	_isAcceptedResultType(e, t) {
		let n = this._acceptedResultTypes.get(e);
		if (n === void 0 || !oh(t)) return !1;
		let r = t.resultType;
		return typeof r == `string` && n.has(r);
	}
	_resolveRequestHandler(e) {
		let t = this._requestHandlers.get(e) ?? this.fallbackRequestHandler;
		return this._middlewareFor(e).length === 0 ? t : this._withMiddleware(e, t ?? (async () => {
			let e = new Z(X.MethodNotFound, `Method not found`);
			throw pm.add(e), e;
		}));
	}
	static {
		hm = (e, t, n) => {
			if (typeof n != `function`) throw TypeError(`use: middleware is required`);
			e.assertMiddlewareMethod(t), e._extensionMiddleware.push({
				method: t,
				middleware: n
			});
		};
	}
	assertMiddlewareMethod(e) {}
	_middlewareFor(e) {
		return [...this._extensionMiddleware, ...this._requestMiddleware].filter((t) => t.method === e).map((e) => e.middleware);
	}
	_withMiddleware(e, t) {
		let n = this._middlewareFor(e), r = t;
		for (let e of n.toReversed()) {
			let t = r;
			r = async (n, r) => e(n, r, t);
		}
		return r;
	}
	_wrapHandler(e, t) {
		return t;
	}
	_outboundServerInfo() {}
	removeRequestHandler(e) {
		this._requestHandlers.delete(e), this._customSchemaRequestMethods.delete(e);
	}
	assertCanSetRequestHandler(e) {
		if (this._requestHandlers.has(e)) throw Error(`A request handler for ${e} already exists, which would be overridden`);
	}
	setNotificationHandler(e, t, n) {
		if (typeof t == `function`) {
			if (!id(e)) throw TypeError(`'${e}' is not a spec notification method; pass schemas as the second argument to setNotificationHandler().`);
			this._notificationHandlers.set(e, (n, r) => {
				let i = r.validateNotification(e, n);
				if (!i.ok) throw i.reason === `not-in-era` ? new Z(X.InternalError, `No wire schema for ${e} in the resolved era`) : Error(i.message);
				return Promise.resolve(t(i.value));
			});
		} else {
			if (!n) throw TypeError(`setNotificationHandler: handler is required`);
			this._notificationHandlers.set(e, async (r) => {
				let i = await nm(t.params, { ...r.params });
				if (!i.success) throw new Z(X.InvalidParams, `Invalid params for notification ${e}: ${i.error}`);
				await n(i.data, r);
			});
		}
	}
	removeNotificationHandler(e) {
		this._notificationHandlers.delete(e);
	}
};
function oh(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function sh(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function ch(e) {
	if (e == null) return {
		debug: (...e) => console.debug(...e),
		warn: (...e) => console.warn(...e)
	};
	let t = e;
	return {
		debug: (...e) => {
			try {
				t.debug?.(...e);
			} catch {}
		},
		warn: (...e) => {
			try {
				t.warn?.(...e);
			} catch {}
		}
	};
}
const lh = Symbol(`sdkLogger`);
function uh(e) {
	return e[lh] ?? ch(void 0);
}
/*!
* content-type
* Copyright(c) 2015 Douglas Christopher Wilson
* MIT Licensed
*/
var dh = /* @__PURE__ */ t$1((/* @__PURE__ */ e(((e) => {
	var t = /; *([!#$%&'*+.^_`|~0-9A-Za-z-]+) *= *("(?:[\u000b\u0020\u0021\u0023-\u005b\u005d-\u007e\u0080-\u00ff]|\\[\u000b\u0020-\u00ff])*"|[!#$%&'*+.^_`|~0-9A-Za-z-]+) */g, n = /\\([\u000b\u0020-\u00ff])/g, r = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+\/[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
	e.parse = function(e) {
		if (!e) throw TypeError(`argument string is required`);
		var a = typeof e == `object` ? function(e) {
			var t;
			if (typeof e.getHeader == `function` ? t = e.getHeader(`content-type`) : typeof e.headers == `object` && (t = e.headers && e.headers[`content-type`]), typeof t != `string`) throw TypeError(`content-type header is missing from object`);
			return t;
		}(e) : e;
		if (typeof a != `string`) throw TypeError(`argument string is required to be a string`);
		var o = a.indexOf(`;`), s = o === -1 ? a.trim() : a.slice(0, o).trim();
		if (!r.test(s)) throw TypeError(`invalid media type`);
		var c = new i(s.toLowerCase());
		if (o !== -1) {
			var l, u, d;
			for (t.lastIndex = o; u = t.exec(a);) {
				if (u.index !== o) throw TypeError(`invalid parameter format`);
				o += u[0].length, l = u[1].toLowerCase(), (d = u[2]).charCodeAt(0) === 34 && (d = d.slice(1, -1)).indexOf(`\\`) !== -1 && (d = d.replace(n, `$1`)), c.parameters[l] = d;
			}
			if (o !== a.length) throw TypeError(`invalid parameter format`);
		}
		return c;
	};
	function i(e) {
		this.parameters = Object.create(null), this.type = e;
	}
})))(), 1);
function fh(e) {
	if (e) try {
		return dh.parse(e).type;
	} catch {
		let t = (e.split(`;`, 1)[0] ?? ``).trim().toLowerCase();
		return t === `` || e.slice(t.length).includes(`,`) ? void 0 : t;
	}
}
function ph(e) {
	return e === `application/json` || fh(e) === `application/json`;
}
const mh = [
	.01,
	.02,
	.05,
	.1,
	.2,
	.5,
	1,
	2,
	5,
	10,
	30,
	60,
	120,
	300
], hh = /* @__PURE__ */ new Set([
	-32700,
	-32600,
	-32601,
	-32602,
	-32002
]), gh = /* @__PURE__ */ new Set([
	`resources/read`,
	`resources/subscribe`,
	`resources/unsubscribe`,
	`notifications/resources/updated`
]), _h = /* @__PURE__ */ new Set([`notifications/message`]), eg = /* @__PURE__ */ new Set([...b$1, ...gs]), tg = /* @__PURE__ */ new Set([
	`Error`,
	`TypeError`,
	`RangeError`,
	`SyntaxError`,
	`AbortError`,
	`TimeoutError`
]), ng = [
	`mcp.method.name`,
	`mcp.protocol.version`,
	`gen_ai.operation.name`,
	`gen_ai.tool.name`,
	`gen_ai.prompt.name`,
	`network.transport`,
	`network.protocol.name`
], rg = {
	keys: (e) => Object.keys(e),
	get: (e, t) => {
		let n = e[t];
		return typeof n == `string` ? n : void 0;
	}
};
function ig(e) {
	if (e.method !== `tools/call` && e.method !== `prompts/get`) return;
	let t = e.params?.name;
	return typeof t == `string` ? t : void 0;
}
function ag(e, t) {
	return t === void 0 ? e : `${e} ${t}`;
}
function og(e, t, n, r) {
	let i = { "mcp.method.name": t };
	e.id !== void 0 && (i[`jsonrpc.request.id`] = String(e.id));
	let a = e.method === `initialize` ? e.params?.protocolVersion : void 0, o = typeof a == `string` && (r === `client` || eg.has(a)) ? a : void 0, s = e.protocolVersion ?? o;
	if (s !== void 0 && (i[`mcp.protocol.version`] = s), e.sessionId !== void 0 && (i[`mcp.session.id`] = e.sessionId), t === `tools/call` && (i[`gen_ai.operation.name`] = `execute_tool`, n !== void 0 && (i[`gen_ai.tool.name`] = n)), t === `prompts/get` && n !== void 0 && (i[`gen_ai.prompt.name`] = n), gh.has(t)) {
		let t = e.params?.uri;
		typeof t == `string` && (i[`mcp.resource.uri`] = t);
	}
	return i;
}
function sg(e) {
	let t = {};
	for (let n of ng) e[n] !== void 0 && (t[n] = e[n]);
	return t;
}
function cg(e) {
	return Number.isInteger(e) && e >= -32768 && e <= -32e3;
}
function lg(e) {
	return e instanceof Error && typeof e.code != `number`;
}
function ug(e) {
	if (!(e instanceof Error)) return `_OTHER`;
	let t = e.code;
	return typeof t == `string` && /^[A-Z][A-Z0-9_]*$/.test(t) ? t : tg.has(e.name) ? e.name : `_OTHER`;
}
const dg = /^[A-Za-z0-9._-]{1,128}$/;
function fg(e, t, n = console) {
	if (t.length > 0) {
		n.warn?.(`Tool name validation warning for "${e}":`);
		for (let e of t) n.warn?.(`  - ${e}`);
		n.warn?.(`Tool registration will proceed, but this may cause compatibility issues.`), n.warn?.(`Consider updating the tool name to conform to the MCP tool naming standard.`), n.warn?.(`See SEP: Specify Format for Tool Names (https://github.com/modelcontextprotocol/modelcontextprotocol/issues/986) for more details.`);
	}
}
function pg(e, t) {
	let n = function(e) {
		let t = [];
		if (e.length === 0) return {
			isValid: !1,
			warnings: [`Tool name cannot be empty`]
		};
		if (e.length > 128) return {
			isValid: !1,
			warnings: [`Tool name exceeds maximum length of 128 characters (current: ${e.length})`]
		};
		if (e.includes(` `) && t.push(`Tool name contains spaces, which may cause parsing issues`), e.includes(`,`) && t.push(`Tool name contains commas, which may cause parsing issues`), (e.startsWith(`-`) || e.endsWith(`-`)) && t.push(`Tool name starts or ends with a dash, which may cause parsing issues in some contexts`), (e.startsWith(`.`) || e.endsWith(`.`)) && t.push(`Tool name starts or ends with a dot, which may cause parsing issues in some contexts`), !dg.test(e)) {
			let n = [...e].filter((e) => !/[A-Za-z0-9._-]/.test(e)).filter((e, t, n) => n.indexOf(e) === t);
			return t.push(`Tool name contains invalid characters: ${n.map((e) => `"${e}"`).join(`, `)}`, `Allowed characters are: A-Z, a-z, 0-9, underscore (_), dash (-), and dot (.)`), {
				isValid: !1,
				warnings: t
			};
		}
		return {
			isValid: !0,
			warnings: t
		};
	}(e);
	return fg(e, n.warnings, t), n.isValid;
}
var mg = class e {
	static isTemplate(e) {
		return /\{[^}\s]+\}/.test(e);
	}
	static validateLength(e, t, n) {
		if (e.length > t) throw Error(`${n} exceeds maximum length of ${t} characters (got ${e.length})`);
	}
	template;
	parts;
	get variableNames() {
		return this.parts.flatMap((e) => typeof e == `string` ? [] : e.names);
	}
	constructor(t) {
		e.validateLength(t, 1e6, `Template`), this.template = t, this.parts = this.parse(t);
	}
	toString() {
		return this.template;
	}
	parse(t) {
		let n = [], r = ``, i = 0, a = 0;
		for (; i < t.length;) if (t[i] === `{`) {
			r &&= (n.push(r), ``);
			let o = t.indexOf(`}`, i);
			if (o === -1) throw Error(`Unclosed template expression`);
			if (++a > 1e4) throw Error(`Template contains too many expressions (max 10000)`);
			let s = t.slice(i + 1, o), c = this.getOperator(s), l = s.includes(`*`), u = this.getNames(s), d = u[0];
			for (let t of u) e.validateLength(t, 1e6, `Variable name`);
			n.push({
				name: d,
				operator: c,
				names: u,
				exploded: l
			}), i = o + 1;
		} else r += t[i], i++;
		return r && n.push(r), n;
	}
	getOperator(e) {
		return [
			`+`,
			`#`,
			`.`,
			`/`,
			`?`,
			`&`
		].find((t) => e.startsWith(t)) || ``;
	}
	getNames(e) {
		let t = this.getOperator(e);
		return e.slice(t.length).split(`,`).map((e) => e.replace(`*`, ``).trim()).filter((e) => e.length > 0);
	}
	encodeValue(t, n) {
		return e.validateLength(t, 1e6, `Variable value`), n === `+` || n === `#` ? encodeURI(t) : encodeURIComponent(t);
	}
	expandPart(e, t) {
		if (e.operator === `?` || e.operator === `&`) {
			let n = e.names.map((n) => {
				let r = t[n];
				return r === void 0 ? `` : `${n}=${Array.isArray(r) ? r.map((t) => this.encodeValue(t, e.operator)).join(`,`) : this.encodeValue(r.toString(), e.operator)}`;
			}).filter((e) => e.length > 0);
			return n.length === 0 ? `` : (e.operator === `?` ? `?` : `&`) + n.join(`&`);
		}
		if (e.names.length > 1) {
			let n = e.names.map((e) => t[e]).filter((e) => e !== void 0);
			return n.length === 0 ? `` : n.map((e) => Array.isArray(e) ? e[0] : e).join(`,`);
		}
		let n = t[e.name];
		if (n === void 0) return ``;
		let r = (Array.isArray(n) ? n : [n]).map((t) => this.encodeValue(t, e.operator));
		switch (e.operator) {
			case ``:
			case `+`: return r.join(`,`);
			case `#`: return `#` + r.join(`,`);
			case `.`: return `.` + r.join(`.`);
			case `/`: return `/` + r.join(`/`);
			default: return r.join(`,`);
		}
	}
	expand(e) {
		let t = ``, n = !1;
		for (let r of this.parts) {
			if (typeof r == `string`) {
				t += r;
				continue;
			}
			let i = this.expandPart(r, e);
			i && (t += (r.operator === `?` || r.operator === `&`) && n ? i.replace(`?`, `&`) : i, r.operator === `?` || r.operator === `&`) && (n = !0);
		}
		return t;
	}
	escapeRegExp(e) {
		return e.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
	}
	literalToRegExp(e) {
		return this.escapeRegExp(e).replaceAll(/[^!-~\uD800-\uDFFF]/gu, (e) => `(?:${e}|${encodeURIComponent(e)})`);
	}
	partToRegExp(t) {
		let n = [];
		for (let n of t.names) e.validateLength(n, 1e6, `Variable name`);
		if (t.operator === `?` || t.operator === `&`) {
			for (let e = 0; e < t.names.length; e++) {
				let r = t.names[e], i = e === 0 ? `\\` + t.operator : `&`;
				n.push({
					pattern: i + this.escapeRegExp(r) + `=([^&]+)`,
					name: r
				});
			}
			return n;
		}
		let r, i = t.name;
		switch (t.operator) {
			case ``:
				r = t.exploded ? `([^/,]+(?:,[^/,]+)*)` : `([^/,]+)`;
				break;
			case `+`:
			case `#`:
				r = `(.+)`;
				break;
			case `.`:
				r = String.raw`\.([^/,]+)`;
				break;
			case `/`:
				r = `/` + (t.exploded ? `([^/,]+(?:,[^/,]+)*)` : `([^/,]+)`);
				break;
			default: r = `([^/]+)`;
		}
		return n.push({
			pattern: r,
			name: i
		}), n;
	}
	match(t) {
		e.validateLength(t, 1e6, `URI`);
		let n = `^`, r = [];
		for (let [e, t] of this.parts.entries()) if (typeof t == `string`) {
			let r = e > 0 && e < this.parts.length - 1 && !t.includes(`/`);
			n += r ? this.escapeRegExp(t) : this.literalToRegExp(t);
		} else {
			let e = this.partToRegExp(t);
			for (let { pattern: i, name: a } of e) n += i, r.push({
				name: a,
				exploded: t.exploded
			});
		}
		n += `$`, e.validateLength(n, 1e6, `Generated regex pattern`);
		let i = new RegExp(n), a = t.match(i);
		if (!a) return null;
		let o = {};
		for (let [e, t] of r.entries()) {
			let { name: n, exploded: r } = t, i = a[e + 1], s = n.replace(`*`, ``);
			o[s] = r && i.includes(`,`) ? i.split(`,`) : i;
		}
		return o;
	}
};
function hg(e) {
	if (e !== void 0) {
		if (function(e) {
			if (typeof e != `object` || !e || mp(e)) return !1;
			let t = Object.getPrototypeOf(e);
			return t !== Object.prototype && t !== null ? !1 : Object.values(e).every((e) => typeof e == `object` && !!e && `_zod` in e);
		}(e)) return object(e);
		if (typeof e == `object` && e && !mp(e) && Object.values(e).some((e) => typeof e == `object` && !!e && !(`_zod` in e) && `_def` in e && typeof e._def?.typeName == `string`)) throw TypeError("Raw-shape inputSchema/outputSchema/argsSchema fields must be Zod v4 schemas. Got a Zod v3 field schema. Import from `zod/v4` (or upgrade your zod import), or wrap with `z.object({...})` yourself.");
		if (!mp(e)) throw TypeError(`inputSchema/outputSchema/argsSchema must be a Standard Schema (e.g. z.object({...})) or a raw Zod shape ({ field: z.string() }).`);
		return e;
	}
}
const gg = 2 ** 31 - 1;
function _g(e, t) {
	if (!Number.isFinite(e) || e < 1) return;
	let n = setInterval(t, Math.min(e, gg));
	return n.unref?.(), n;
}
let e_;
var t_ = class {
	static {
		e_ = (e) => e._classification;
	}
	onclose;
	onerror;
	onmessage;
	_classification;
	_responseMode;
	_started = !1;
	_used = !1;
	_closed = !1;
	_terminalDelivered = !1;
	_dispatchWindowOpen = !1;
	_requestId;
	_deferredResponse;
	_sse;
	_abortCleanup;
	_keepAliveMs;
	_drained;
	constructor(e) {
		this._classification = e.classification, this._responseMode = e.responseMode ?? `auto`, this._keepAliveMs = e.keepAliveMs ?? 15e3;
	}
	async start() {
		if (this._started) throw Error(`PerRequestHTTPServerTransport is already started`);
		this._started = !0;
	}
	async handleMessage(e, t) {
		if (this._used) throw Error(`PerRequestHTTPServerTransport serves exactly one exchange; construct a new transport per request`);
		if (!this._started || this.onmessage === void 0) throw Error(`PerRequestHTTPServerTransport is not connected: connect a server to this transport before handling a message`);
		if (this._closed) throw Error(`PerRequestHTTPServerTransport is closed`);
		this._used = !0;
		let n = t?.request?.signal;
		if (n?.aborted) throw await this.close(), new q(K.ConnectionClosed, `The request was aborted before it could be handled`);
		let r = {
			classification: this._classification,
			...t?.request !== void 0 && { request: t.request },
			...t?.authInfo !== void 0 && { authInfo: t.authInfo }
		};
		if (tf(e)) {
			this._requestId = e.id;
			let t, i, a = new Promise((e, n) => {
				t = e, i = n;
			});
			if (this._deferredResponse = {
				promise: a,
				resolve: t,
				reject: i,
				settled: !1
			}, n !== void 0) {
				let e = () => void this.close();
				n.addEventListener(`abort`, e, { once: !0 }), this._abortCleanup = () => n.removeEventListener(`abort`, e);
			}
			this._dispatchWindowOpen = !0;
			try {
				this.onmessage(e, r);
			} finally {
				this._dispatchWindowOpen = !1;
			}
			return this._responseMode === `sse` && !this._closed && !this._deferredResponse.settled && this.upgradeToSse(), a;
		}
		return this.onmessage(e, r), new Response(null, { status: 202 });
	}
	async send(e, t) {
		if (this._closed) return;
		let n = rf(e) || af(e), r = n ? e.id : t?.relatedRequestId;
		if (this._requestId === void 0 || r === void 0 || r !== this._requestId) n && this.onerror?.(/* @__PURE__ */ Error(`Received a response for an unknown request id: ${String(e.id)}`));
		else if (n) {
			if (this._terminalDelivered) return;
			this._terminalDelivered = !0;
			let t = af(e) ? e.error.code : void 0, n = t !== void 0 && (this._dispatchWindowOpen || t === X.MissingRequiredClientCapability || function(e) {
				return mm.has(e);
			}(e)) ? sp[t] : void 0;
			if (n !== void 0 && this._sse === void 0) {
				this.settleResponse(Response.json(e, {
					status: n,
					headers: { "Content-Type": `application/json` }
				})), queueMicrotask(() => void this.close());
				return;
			}
			if (this._sse !== void 0 || this._responseMode === `sse`) {
				this._sse === void 0 && this.upgradeToSse(), this.writeMessageFrame(e), this.finalizeStream();
				return;
			}
			this.settleResponse(Response.json(e, {
				status: 200,
				headers: { "Content-Type": `application/json` }
			})), queueMicrotask(() => void this.close());
		} else this._responseMode !== `json` && (this._sse === void 0 && this.upgradeToSse(), this.writeMessageFrame(e));
	}
	writeCommentFrame(e) {
		if (this._closed || this._sse === void 0 || this._sse.closed) return;
		let t = e.split(`
`).map((e) => `: ${e}`).join(`
`);
		this.writeFrame(`${t}

`);
	}
	async close() {
		if (!this._closed) {
			if (this._closed = !0, this._abortCleanup?.(), this._abortCleanup = void 0, this._sse?.keepAliveTimer !== void 0 && clearInterval(this._sse.keepAliveTimer), this._sse !== void 0 && !this._sse.closed) {
				this._sse.closed = !0;
				try {
					this._sse.controller.close();
				} catch {}
			}
			this.releaseDrained(), this._deferredResponse !== void 0 && !this._deferredResponse.settled && (this._deferredResponse.settled = !0, this._deferredResponse.reject(new q(K.ConnectionClosed, `Connection closed before a response was produced`))), this.onclose?.();
		}
	}
	settleResponse(e) {
		this._deferredResponse === void 0 || this._deferredResponse.settled || (this._deferredResponse.settled = !0, this._deferredResponse.resolve(e));
	}
	upgradeToSse() {
		let e, t = new ReadableStream({
			start: (t) => {
				e = t;
			},
			pull: () => this.releaseDrained(),
			cancel: () => {
				this.close();
			}
		}, {
			highWaterMark: 0,
			size: (e) => e?.byteLength ?? 0
		});
		this._sse = {
			controller: e,
			encoder: new TextEncoder(),
			closed: !1
		}, this._sse.keepAliveTimer = _g(this._keepAliveMs, () => this.writeCommentFrame(`keepalive`)), this.settleResponse(new Response(t, {
			status: 200,
			headers: {
				"Content-Type": `text/event-stream`,
				"Cache-Control": `no-cache, no-transform`,
				Connection: `keep-alive`,
				"X-Accel-Buffering": `no`
			}
		}));
	}
	finalizeStream() {
		if (this._sse?.keepAliveTimer !== void 0 && clearInterval(this._sse.keepAliveTimer), this._sse !== void 0 && !this._sse.closed) {
			this._sse.closed = !0;
			try {
				this._sse.controller.close();
			} catch {}
		}
		this.releaseDrained(), queueMicrotask(() => void this.close());
	}
	backlog() {
		let e = this._sse, t = e === void 0 || e.closed ? null : e.controller.desiredSize;
		return t === null ? 0 : Math.max(0, -t);
	}
	drained() {
		if (this.backlog() === 0) return Promise.resolve();
		if (this._drained === void 0) {
			let e;
			this._drained = {
				promise: new Promise((t) => e = t),
				resolve: e
			};
		}
		return this._drained.promise;
	}
	releaseDrained() {
		let e = this._drained;
		this._drained = void 0, e?.resolve();
	}
	abortStream() {
		let e = this._sse;
		if (e !== void 0 && !e.closed) {
			e.closed = !0, e.keepAliveTimer !== void 0 && clearInterval(e.keepAliveTimer);
			try {
				e.controller.error(/* @__PURE__ */ Error(`The client stopped reading the response stream`));
			} catch {}
		}
		this.close();
	}
	writeMessageFrame(e) {
		this.writeFrame(`event: message
data: ${JSON.stringify(e)}

`);
	}
	writeFrame(e) {
		if (!(this._sse === void 0 || this._sse.closed)) try {
			this._sse.controller.enqueue(this._sse.encoder.encode(e));
		} catch (e) {
			this.onerror?.(Error(`Failed to write to the response stream: ${e}`, { cause: e }));
		}
	}
};
const n_ = /* @__PURE__ */ new WeakMap();
var r_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.regexpCode = e.getEsmExportName = e.getProperty = e.safeStringify = e.stringify = e.strConcat = e.addCodeArg = e.str = e._ = e.nil = e._Code = e.Name = e.IDENTIFIER = e._CodeOrName = void 0;
	var t = class {};
	e._CodeOrName = t, e.IDENTIFIER = /^[a-z$_][a-z$_0-9]*$/i;
	var n = class extends t {
		constructor(t) {
			if (super(), !e.IDENTIFIER.test(t)) throw Error(`CodeGen: name must be a valid identifier`);
			this.str = t;
		}
		toString() {
			return this.str;
		}
		emptyStr() {
			return !1;
		}
		get names() {
			return { [this.str]: 1 };
		}
	};
	e.Name = n;
	var r = class extends t {
		constructor(e) {
			super(), this._items = typeof e == `string` ? [e] : e;
		}
		toString() {
			return this.str;
		}
		emptyStr() {
			if (this._items.length > 1) return !1;
			let e = this._items[0];
			return e === `` || e === `""`;
		}
		get str() {
			return this._str ??= this._items.reduce((e, t) => `${e}${t}`, ``);
		}
		get names() {
			return this._names ??= this._items.reduce((e, t) => (t instanceof n && (e[t.str] = (e[t.str] || 0) + 1), e), {});
		}
	};
	function i(e, ...t) {
		let n = [e[0]], i = 0;
		for (; i < t.length;) s(n, t[i]), n.push(e[++i]);
		return new r(n);
	}
	e._Code = r, e.nil = new r(``), e._ = i;
	let a = new r(`+`);
	function o(e, ...t) {
		let n = [l(e[0])], i = 0;
		for (; i < t.length;) n.push(a), s(n, t[i]), n.push(a, l(e[++i]));
		return function(e) {
			let t = 1;
			for (; t < e.length - 1;) {
				if (e[t] === a) {
					let n = c(e[t - 1], e[t + 1]);
					if (n !== void 0) {
						e.splice(t - 1, 3, n);
						continue;
					}
					e[t++] = `+`;
				}
				t++;
			}
		}(n), new r(n);
	}
	function s(e, t) {
		t instanceof r ? e.push(...t._items) : t instanceof n ? e.push(t) : e.push(typeof t == `number` || typeof t == `boolean` || t === null ? t : l(Array.isArray(t) ? t.join(`,`) : t));
	}
	function c(e, t) {
		if (t === `""`) return e;
		if (e === `""`) return t;
		if (typeof e == `string`) return t instanceof n || e[e.length - 1] !== `"` ? void 0 : typeof t == `string` ? t[0] === `"` ? e.slice(0, -1) + t.slice(1) : void 0 : `${e.slice(0, -1)}${t}"`;
		if (typeof t == `string` && t[0] === `"` && !(e instanceof n)) return `"${e}${t.slice(1)}`;
	}
	function l(e) {
		return JSON.stringify(e).replace(/\u2028/g, `\\u2028`).replace(/\u2029/g, `\\u2029`);
	}
	e.str = o, e.addCodeArg = s, e.strConcat = function(e, t) {
		return t.emptyStr() ? e : e.emptyStr() ? t : o`${e}${t}`;
	}, e.stringify = function(e) {
		return new r(l(e));
	}, e.safeStringify = l, e.getProperty = function(t) {
		return typeof t == `string` && e.IDENTIFIER.test(t) ? new r(`.${t}`) : i`[${t}]`;
	}, e.getEsmExportName = function(t) {
		if (typeof t == `string` && e.IDENTIFIER.test(t)) return new r(`${t}`);
		throw Error(`CodeGen: invalid export name: ${t}, use explicit $id name mapping`);
	}, e.regexpCode = function(e) {
		return new r(e.toString());
	};
})), i_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.ValueScope = e.ValueScopeName = e.Scope = e.varKinds = e.UsedValueState = void 0;
	let t = r_();
	var n = class extends Error {
		constructor(e) {
			super(`CodeGen: "code" for ${e} not defined`), this.value = e.value;
		}
	}, r;
	{
		let t = r || (e.UsedValueState = r = {});
		t[t.Started = 0] = `Started`, t[t.Completed = 1] = `Completed`;
	}
	e.varKinds = {
		const: new t.Name(`const`),
		let: new t.Name(`let`),
		var: new t.Name(`var`)
	};
	var i = class {
		constructor({ prefixes: e, parent: t } = {}) {
			this._names = {}, this._prefixes = e, this._parent = t;
		}
		toName(e) {
			return e instanceof t.Name ? e : this.name(e);
		}
		name(e) {
			return new t.Name(this._newName(e));
		}
		_newName(e) {
			let t = this._names[e] || this._nameGroup(e);
			return `${e}${t.index++}`;
		}
		_nameGroup(e) {
			if ((this._parent?._prefixes)?.has(e) || this._prefixes && !this._prefixes.has(e)) throw Error(`CodeGen: prefix "${e}" is not allowed in this scope`);
			return this._names[e] = {
				prefix: e,
				index: 0
			};
		}
	};
	e.Scope = i;
	var a = class extends t.Name {
		constructor(e, t) {
			super(t), this.prefix = e;
		}
		setValue(e, { property: n, itemIndex: r }) {
			this.value = e, this.scopePath = (0, t._)`.${new t.Name(n)}[${r}]`;
		}
	};
	e.ValueScopeName = a;
	let o = (0, t._)`\n`;
	e.ValueScope = class extends i {
		constructor(e) {
			super(e), this._values = {}, this._scope = e.scope, this.opts = {
				...e,
				_n: e.lines ? o : t.nil
			};
		}
		get() {
			return this._scope;
		}
		name(e) {
			return new a(e, this._newName(e));
		}
		value(e, t) {
			if (t.ref === void 0) throw Error(`CodeGen: ref must be passed in value`);
			let n = this.toName(e), { prefix: r } = n, i = t.key ?? t.ref, a = this._values[r];
			if (a) {
				let e = a.get(i);
				if (e) return e;
			} else a = this._values[r] = /* @__PURE__ */ new Map();
			a.set(i, n);
			let o = this._scope[r] || (this._scope[r] = []), s = o.length;
			return o[s] = t.ref, n.setValue(t, {
				property: r,
				itemIndex: s
			}), n;
		}
		getValue(e, t) {
			let n = this._values[e];
			if (n) return n.get(t);
		}
		scopeRefs(e, n = this._values) {
			return this._reduceValues(n, (n) => {
				if (n.scopePath === void 0) throw Error(`CodeGen: name "${n}" has no value`);
				return (0, t._)`${e}${n.scopePath}`;
			});
		}
		scopeCode(e = this._values, t, n) {
			return this._reduceValues(e, (e) => {
				if (e.value === void 0) throw Error(`CodeGen: name "${e}" has no value`);
				return e.value.code;
			}, t, n);
		}
		_reduceValues(i, a, o = {}, s) {
			let c = t.nil;
			for (let l in i) {
				let u = i[l];
				if (!u) continue;
				let d = o[l] = o[l] || /* @__PURE__ */ new Map();
				u.forEach((i) => {
					if (d.has(i)) return;
					d.set(i, r.Started);
					let o = a(i);
					if (o) {
						let n = this.opts.es5 ? e.varKinds.var : e.varKinds.const;
						c = (0, t._)`${c}${n} ${i} = ${o};${this.opts._n}`;
					} else if (o = s?.(i)) c = (0, t._)`${c}${o}${this.opts._n}`;
					else throw new n(i);
					d.set(i, r.Completed);
				});
			}
			return c;
		}
	};
})), Q = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.or = e.and = e.not = e.CodeGen = e.operators = e.varKinds = e.ValueScopeName = e.ValueScope = e.Scope = e.Name = e.regexpCode = e.stringify = e.getProperty = e.nil = e.strConcat = e.str = e._ = void 0;
	let t = r_(), n = i_();
	var r = r_();
	Object.defineProperty(e, "_", {
		enumerable: !0,
		get: function() {
			return r._;
		}
	}), Object.defineProperty(e, "str", {
		enumerable: !0,
		get: function() {
			return r.str;
		}
	}), Object.defineProperty(e, "strConcat", {
		enumerable: !0,
		get: function() {
			return r.strConcat;
		}
	}), Object.defineProperty(e, "nil", {
		enumerable: !0,
		get: function() {
			return r.nil;
		}
	}), Object.defineProperty(e, "getProperty", {
		enumerable: !0,
		get: function() {
			return r.getProperty;
		}
	}), Object.defineProperty(e, "stringify", {
		enumerable: !0,
		get: function() {
			return r.stringify;
		}
	}), Object.defineProperty(e, "regexpCode", {
		enumerable: !0,
		get: function() {
			return r.regexpCode;
		}
	}), Object.defineProperty(e, "Name", {
		enumerable: !0,
		get: function() {
			return r.Name;
		}
	});
	var i = i_();
	Object.defineProperty(e, "Scope", {
		enumerable: !0,
		get: function() {
			return i.Scope;
		}
	}), Object.defineProperty(e, "ValueScope", {
		enumerable: !0,
		get: function() {
			return i.ValueScope;
		}
	}), Object.defineProperty(e, "ValueScopeName", {
		enumerable: !0,
		get: function() {
			return i.ValueScopeName;
		}
	}), Object.defineProperty(e, "varKinds", {
		enumerable: !0,
		get: function() {
			return i.varKinds;
		}
	}), e.operators = {
		GT: new t._Code(`>`),
		GTE: new t._Code(`>=`),
		LT: new t._Code(`<`),
		LTE: new t._Code(`<=`),
		EQ: new t._Code(`===`),
		NEQ: new t._Code(`!==`),
		NOT: new t._Code(`!`),
		OR: new t._Code(`||`),
		AND: new t._Code(`&&`),
		ADD: new t._Code(`+`)
	};
	var a = class {
		optimizeNodes() {
			return this;
		}
		optimizeNames(e, t) {
			return this;
		}
	}, o = class extends a {
		constructor(e, t, n) {
			super(), this.varKind = e, this.name = t, this.rhs = n;
		}
		render({ es5: e, _n: t }) {
			let r = e ? n.varKinds.var : this.varKind, i = this.rhs === void 0 ? `` : ` = ${this.rhs}`;
			return `${r} ${this.name}${i};` + t;
		}
		optimizeNames(e, t) {
			if (e[this.name.str]) return this.rhs &&= k(this.rhs, e, t), this;
		}
		get names() {
			return this.rhs instanceof t._CodeOrName ? this.rhs.names : {};
		}
	}, s = class extends a {
		constructor(e, t, n) {
			super(), this.lhs = e, this.rhs = t, this.sideEffects = n;
		}
		render({ _n: e }) {
			return `${this.lhs} = ${this.rhs};` + e;
		}
		optimizeNames(e, n) {
			if (!(this.lhs instanceof t.Name && !e[this.lhs.str] && !this.sideEffects)) return this.rhs = k(this.rhs, e, n), this;
		}
		get names() {
			return O(this.lhs instanceof t.Name ? {} : { ...this.lhs.names }, this.rhs);
		}
	}, c = class extends s {
		constructor(e, t, n, r) {
			super(e, n, r), this.op = t;
		}
		render({ _n: e }) {
			return `${this.lhs} ${this.op}= ${this.rhs};` + e;
		}
	}, l = class extends a {
		constructor(e) {
			super(), this.label = e, this.names = {};
		}
		render({ _n: e }) {
			return `${this.label}:` + e;
		}
	}, u = class extends a {
		constructor(e) {
			super(), this.label = e, this.names = {};
		}
		render({ _n: e }) {
			return `break${this.label ? ` ${this.label}` : ``};` + e;
		}
	}, d = class extends a {
		constructor(e) {
			super(), this.error = e;
		}
		render({ _n: e }) {
			return `throw ${this.error};` + e;
		}
		get names() {
			return this.error.names;
		}
	}, f = class extends a {
		constructor(e) {
			super(), this.code = e;
		}
		render({ _n: e }) {
			return `${this.code};` + e;
		}
		optimizeNodes() {
			return `${this.code}` ? this : void 0;
		}
		optimizeNames(e, t) {
			return this.code = k(this.code, e, t), this;
		}
		get names() {
			return this.code instanceof t._CodeOrName ? this.code.names : {};
		}
	}, p = class extends a {
		constructor(e = []) {
			super(), this.nodes = e;
		}
		render(e) {
			return this.nodes.reduce((t, n) => t + n.render(e), ``);
		}
		optimizeNodes() {
			let { nodes: e } = this, t = e.length;
			for (; t--;) {
				let n = e[t].optimizeNodes();
				Array.isArray(n) ? e.splice(t, 1, ...n) : n ? e[t] = n : e.splice(t, 1);
			}
			return e.length > 0 ? this : void 0;
		}
		optimizeNames(e, t) {
			let { nodes: n } = this, r = n.length;
			for (; r--;) {
				let i = n[r];
				i.optimizeNames(e, t) || (A(e, i.names), n.splice(r, 1));
			}
			return n.length > 0 ? this : void 0;
		}
		get names() {
			return this.nodes.reduce((e, t) => D(e, t.names), {});
		}
	}, m = class extends p {
		render(e) {
			return `{` + e._n + super.render(e) + `}` + e._n;
		}
	}, h = class extends p {}, g = class extends m {};
	g.kind = `else`;
	var _ = class e extends m {
		constructor(e, t) {
			super(t), this.condition = e;
		}
		render(e) {
			let t = `if(${this.condition})` + super.render(e);
			return this.else && (t += `else ` + this.else.render(e)), t;
		}
		optimizeNodes() {
			super.optimizeNodes();
			let t = this.condition;
			if (t === !0) return this.nodes;
			let n = this.else;
			if (n) {
				let e = n.optimizeNodes();
				n = this.else = Array.isArray(e) ? new g(e) : e;
			}
			if (n) return t === !1 ? n instanceof e ? n : n.nodes : this.nodes.length ? this : new e(j(t), n instanceof e ? [n] : n.nodes);
			if (t !== !1 && this.nodes.length) return this;
		}
		optimizeNames(e, t) {
			if (this.else = this.else?.optimizeNames(e, t), super.optimizeNames(e, t) || this.else) return this.condition = k(this.condition, e, t), this;
		}
		get names() {
			let e = super.names;
			return O(e, this.condition), this.else && D(e, this.else.names), e;
		}
	};
	_.kind = `if`;
	var v = class extends m {};
	v.kind = `for`;
	var y = class extends v {
		constructor(e) {
			super(), this.iteration = e;
		}
		render(e) {
			return `for(${this.iteration})` + super.render(e);
		}
		optimizeNames(e, t) {
			if (super.optimizeNames(e, t)) return this.iteration = k(this.iteration, e, t), this;
		}
		get names() {
			return D(super.names, this.iteration.names);
		}
	}, b = class extends v {
		constructor(e, t, n, r) {
			super(), this.varKind = e, this.name = t, this.from = n, this.to = r;
		}
		render(e) {
			let t = e.es5 ? n.varKinds.var : this.varKind, { name: r, from: i, to: a } = this;
			return `for(${t} ${r}=${i}; ${r}<${a}; ${r}++)` + super.render(e);
		}
		get names() {
			return O(O(super.names, this.from), this.to);
		}
	}, x = class extends v {
		constructor(e, t, n, r) {
			super(), this.loop = e, this.varKind = t, this.name = n, this.iterable = r;
		}
		render(e) {
			return `for(${this.varKind} ${this.name} ${this.loop} ${this.iterable})` + super.render(e);
		}
		optimizeNames(e, t) {
			if (super.optimizeNames(e, t)) return this.iterable = k(this.iterable, e, t), this;
		}
		get names() {
			return D(super.names, this.iterable.names);
		}
	}, S = class extends m {
		constructor(e, t, n) {
			super(), this.name = e, this.args = t, this.async = n;
		}
		render(e) {
			return `${this.async ? `async ` : ``}function ${this.name}(${this.args})` + super.render(e);
		}
	};
	S.kind = `func`;
	var C = class extends p {
		render(e) {
			return `return ` + super.render(e);
		}
	};
	C.kind = `return`;
	var w = class extends m {
		render(e) {
			let t = `try` + super.render(e);
			return this.catch && (t += this.catch.render(e)), this.finally && (t += this.finally.render(e)), t;
		}
		optimizeNodes() {
			var e, t;
			return super.optimizeNodes(), (e = this.catch) == null || e.optimizeNodes(), (t = this.finally) == null || t.optimizeNodes(), this;
		}
		optimizeNames(e, t) {
			var n, r;
			return super.optimizeNames(e, t), (n = this.catch) == null || n.optimizeNames(e, t), (r = this.finally) == null || r.optimizeNames(e, t), this;
		}
		get names() {
			let e = super.names;
			return this.catch && D(e, this.catch.names), this.finally && D(e, this.finally.names), e;
		}
	}, T = class extends m {
		constructor(e) {
			super(), this.error = e;
		}
		render(e) {
			return `catch(${this.error})` + super.render(e);
		}
	};
	T.kind = `catch`;
	var E = class extends m {
		render(e) {
			return `finally` + super.render(e);
		}
	};
	function D(e, t) {
		for (let n in t) e[n] = (e[n] || 0) + (t[n] || 0);
		return e;
	}
	function O(e, n) {
		return n instanceof t._CodeOrName ? D(e, n.names) : e;
	}
	function k(e, n, r) {
		return e instanceof t.Name ? i(e) : e instanceof t._Code && e._items.some((e) => e instanceof t.Name && n[e.str] === 1 && r[e.str] !== void 0) ? new t._Code(e._items.reduce((e, n) => (n instanceof t.Name && (n = i(n)), n instanceof t._Code ? e.push(...n._items) : e.push(n), e), [])) : e;
		function i(e) {
			let t = r[e.str];
			return t === void 0 || n[e.str] !== 1 ? e : (delete n[e.str], t);
		}
	}
	function A(e, t) {
		for (let n in t) e[n] = (e[n] || 0) - (t[n] || 0);
	}
	function j(e) {
		return typeof e == `boolean` || typeof e == `number` || e === null ? !e : (0, t._)`!${ne(e)}`;
	}
	E.kind = `finally`, e.CodeGen = class {
		constructor(e, t = {}) {
			this._values = {}, this._blockStarts = [], this._constants = {}, this.opts = {
				...t,
				_n: t.lines ? `
` : ``
			}, this._extScope = e, this._scope = new n.Scope({ parent: e }), this._nodes = [new h()];
		}
		toString() {
			return this._root.render(this.opts);
		}
		name(e) {
			return this._scope.name(e);
		}
		scopeName(e) {
			return this._extScope.name(e);
		}
		scopeValue(e, t) {
			let n = this._extScope.value(e, t);
			return (this._values[n.prefix] || (this._values[n.prefix] = /* @__PURE__ */ new Set())).add(n), n;
		}
		getScopeValue(e, t) {
			return this._extScope.getValue(e, t);
		}
		scopeRefs(e) {
			return this._extScope.scopeRefs(e, this._values);
		}
		scopeCode() {
			return this._extScope.scopeCode(this._values);
		}
		_def(e, t, n, r) {
			let i = this._scope.toName(t);
			return n !== void 0 && r && (this._constants[i.str] = n), this._leafNode(new o(e, i, n)), i;
		}
		const(e, t, r) {
			return this._def(n.varKinds.const, e, t, r);
		}
		let(e, t, r) {
			return this._def(n.varKinds.let, e, t, r);
		}
		var(e, t, r) {
			return this._def(n.varKinds.var, e, t, r);
		}
		assign(e, t, n) {
			return this._leafNode(new s(e, t, n));
		}
		add(t, n) {
			return this._leafNode(new c(t, e.operators.ADD, n));
		}
		code(e) {
			return typeof e == `function` ? e() : e !== t.nil && this._leafNode(new f(e)), this;
		}
		object(...e) {
			let n = [`{`];
			for (let [r, i] of e) n.length > 1 && n.push(`,`), n.push(r), (r !== i || this.opts.es5) && (n.push(`:`), (0, t.addCodeArg)(n, i));
			return n.push(`}`), new t._Code(n);
		}
		if(e, t, n) {
			if (this._blockNode(new _(e)), t && n) this.code(t).else().code(n).endIf();
			else if (t) this.code(t).endIf();
			else if (n) throw Error(`CodeGen: "else" body without "then" body`);
			return this;
		}
		elseIf(e) {
			return this._elseNode(new _(e));
		}
		else() {
			return this._elseNode(new g());
		}
		endIf() {
			return this._endBlockNode(_, g);
		}
		_for(e, t) {
			return this._blockNode(e), t && this.code(t).endFor(), this;
		}
		for(e, t) {
			return this._for(new y(e), t);
		}
		forRange(e, t, r, i, a = this.opts.es5 ? n.varKinds.var : n.varKinds.let) {
			let o = this._scope.toName(e);
			return this._for(new b(a, o, t, r), () => i(o));
		}
		forOf(e, r, i, a = n.varKinds.const) {
			let o = this._scope.toName(e);
			if (this.opts.es5) {
				let e = r instanceof t.Name ? r : this.var(`_arr`, r);
				return this.forRange(`_i`, 0, (0, t._)`${e}.length`, (n) => {
					this.var(o, (0, t._)`${e}[${n}]`), i(o);
				});
			}
			return this._for(new x(`of`, a, o, r), () => i(o));
		}
		forIn(e, r, i, a = this.opts.es5 ? n.varKinds.var : n.varKinds.const) {
			if (this.opts.ownProperties) return this.forOf(e, (0, t._)`Object.keys(${r})`, i);
			let o = this._scope.toName(e);
			return this._for(new x(`in`, a, o, r), () => i(o));
		}
		endFor() {
			return this._endBlockNode(v);
		}
		label(e) {
			return this._leafNode(new l(e));
		}
		break(e) {
			return this._leafNode(new u(e));
		}
		return(e) {
			let t = new C();
			if (this._blockNode(t), this.code(e), t.nodes.length !== 1) throw Error(`CodeGen: "return" should have one node`);
			return this._endBlockNode(C);
		}
		try(e, t, n) {
			if (!t && !n) throw Error(`CodeGen: "try" without "catch" and "finally"`);
			let r = new w();
			if (this._blockNode(r), this.code(e), t) {
				let e = this.name(`e`);
				this._currNode = r.catch = new T(e), t(e);
			}
			return n && (this._currNode = r.finally = new E(), this.code(n)), this._endBlockNode(T, E);
		}
		throw(e) {
			return this._leafNode(new d(e));
		}
		block(e, t) {
			return this._blockStarts.push(this._nodes.length), e && this.code(e).endBlock(t), this;
		}
		endBlock(e) {
			let t = this._blockStarts.pop();
			if (t === void 0) throw Error(`CodeGen: not in self-balancing block`);
			let n = this._nodes.length - t;
			if (n < 0 || e !== void 0 && n !== e) throw Error(`CodeGen: wrong number of nodes: ${n} vs ${e} expected`);
			return this._nodes.length = t, this;
		}
		func(e, n = t.nil, r, i) {
			return this._blockNode(new S(e, n, r)), i && this.code(i).endFunc(), this;
		}
		endFunc() {
			return this._endBlockNode(S);
		}
		optimize(e = 1) {
			for (; e-- > 0;) this._root.optimizeNodes(), this._root.optimizeNames(this._root.names, this._constants);
		}
		_leafNode(e) {
			return this._currNode.nodes.push(e), this;
		}
		_blockNode(e) {
			this._currNode.nodes.push(e), this._nodes.push(e);
		}
		_endBlockNode(e, t) {
			let n = this._currNode;
			if (n instanceof e || t && n instanceof t) return this._nodes.pop(), this;
			throw Error(`CodeGen: not in block "${t ? `${e.kind}/${t.kind}` : e.kind}"`);
		}
		_elseNode(e) {
			let t = this._currNode;
			if (!(t instanceof _)) throw Error(`CodeGen: "else" without "if"`);
			return this._currNode = t.else = e, this;
		}
		get _root() {
			return this._nodes[0];
		}
		get _currNode() {
			let e = this._nodes;
			return e[e.length - 1];
		}
		set _currNode(e) {
			let t = this._nodes;
			t[t.length - 1] = e;
		}
	}, e.not = j;
	let M = te(e.operators.AND);
	e.and = function(...e) {
		return e.reduce(M);
	};
	let ee = te(e.operators.OR);
	e.or = function(...e) {
		return e.reduce(ee);
	};
	function te(e) {
		return (n, r) => n === t.nil ? r : r === t.nil ? n : (0, t._)`${ne(n)} ${e} ${ne(r)}`;
	}
	function ne(e) {
		return e instanceof t.Name ? e : (0, t._)`(${e})`;
	}
})), $ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.checkStrictMode = e.getErrorPath = e.Type = e.useFunc = e.setEvaluated = e.evaluatedPropsToName = e.mergeEvaluated = e.eachItem = e.unescapeJsonPointer = e.escapeJsonPointer = e.escapeFragment = e.unescapeFragment = e.schemaRefOrVal = e.schemaHasRulesButRef = e.schemaHasRules = e.checkUnknownRules = e.alwaysValidSchema = e.toHash = void 0;
	let t = Q(), n = r_();
	function r(e, t = e.schema) {
		let { opts: n, self: r } = e;
		if (!n.strictSchema || typeof t == `boolean`) return;
		let i = r.RULES.keywords;
		for (let n in t) i[n] || f(e, `unknown keyword: "${n}"`);
	}
	function i(e, t) {
		if (typeof e == `boolean`) return !e;
		for (let n in e) if (t[n]) return !0;
		return !1;
	}
	function a(e) {
		return typeof e == `number` ? `${e}` : e.replace(/~/g, `~0`).replace(/\//g, `~1`);
	}
	function o(e) {
		return e.replace(/~1/g, `/`).replace(/~0/g, `~`);
	}
	function s({ mergeNames: e, mergeToName: n, mergeValues: r, resultToName: i }) {
		return (a, o, s, c) => {
			let l = s === void 0 ? o : s instanceof t.Name ? (o instanceof t.Name ? e(a, o, s) : n(a, o, s), s) : o instanceof t.Name ? (n(a, s, o), o) : r(o, s);
			return c === t.Name && !(l instanceof t.Name) ? i(a, l) : l;
		};
	}
	function c(e, n) {
		if (n === !0) return e.var(`props`, !0);
		let r = e.var(`props`, (0, t._)`{}`);
		return n !== void 0 && l(e, r, n), r;
	}
	function l(e, n, r) {
		Object.keys(r).forEach((r) => e.assign((0, t._)`${n}${(0, t.getProperty)(r)}`, !0));
	}
	e.toHash = function(e) {
		let t = {};
		for (let n of e) t[n] = !0;
		return t;
	}, e.alwaysValidSchema = function(e, t) {
		return typeof t == `boolean` ? t : Object.keys(t).length === 0 || (r(e, t), !i(t, e.self.RULES.all));
	}, e.checkUnknownRules = r, e.schemaHasRules = i, e.schemaHasRulesButRef = function(e, t) {
		if (typeof e == `boolean`) return !e;
		for (let n in e) if (n !== `$ref` && t.all[n]) return !0;
		return !1;
	}, e.schemaRefOrVal = function({ topSchemaRef: e, schemaPath: n }, r, i, a) {
		if (!a) {
			if (typeof r == `number` || typeof r == `boolean`) return r;
			if (typeof r == `string`) return (0, t._)`${r}`;
		}
		return (0, t._)`${e}${n}${(0, t.getProperty)(i)}`;
	}, e.unescapeFragment = function(e) {
		return o(decodeURIComponent(e));
	}, e.escapeFragment = function(e) {
		return encodeURIComponent(a(e));
	}, e.escapeJsonPointer = a, e.unescapeJsonPointer = o, e.eachItem = function(e, t) {
		if (Array.isArray(e)) for (let n of e) t(n);
		else t(e);
	}, e.mergeEvaluated = {
		props: s({
			mergeNames: (e, n, r) => e.if((0, t._)`${r} !== true && ${n} !== undefined`, () => {
				e.if((0, t._)`${n} === true`, () => e.assign(r, !0), () => e.assign(r, (0, t._)`${r} || {}`).code((0, t._)`Object.assign(${r}, ${n})`));
			}),
			mergeToName: (e, n, r) => e.if((0, t._)`${r} !== true`, () => {
				n === !0 ? e.assign(r, !0) : (e.assign(r, (0, t._)`${r} || {}`), l(e, r, n));
			}),
			mergeValues: (e, t) => e === !0 || {
				...e,
				...t
			},
			resultToName: c
		}),
		items: s({
			mergeNames: (e, n, r) => e.if((0, t._)`${r} !== true && ${n} !== undefined`, () => e.assign(r, (0, t._)`${n} === true ? true : ${r} > ${n} ? ${r} : ${n}`)),
			mergeToName: (e, n, r) => e.if((0, t._)`${r} !== true`, () => e.assign(r, n === !0 || (0, t._)`${r} > ${n} ? ${r} : ${n}`)),
			mergeValues: (e, t) => e === !0 || Math.max(e, t),
			resultToName: (e, t) => e.var(`items`, t)
		})
	}, e.evaluatedPropsToName = c, e.setEvaluated = l;
	let u = {};
	e.useFunc = function(e, t) {
		return e.scopeValue(`func`, {
			ref: t,
			code: u[t.code] || (u[t.code] = new n._Code(t.code))
		});
	};
	var d;
	{
		let t = d || (e.Type = d = {});
		t[t.Num = 0] = `Num`, t[t.Str = 1] = `Str`;
	}
	function f(e, t, n = e.opts.strictSchema) {
		if (n) {
			if (t = `strict mode: ${t}`, n === !0) throw Error(t);
			e.self.logger.warn(t);
		}
	}
	e.getErrorPath = function(e, n, r) {
		if (e instanceof t.Name) {
			let i = n === d.Num;
			return r ? i ? (0, t._)`"[" + ${e} + "]"` : (0, t._)`"['" + ${e} + "']"` : i ? (0, t._)`"/" + ${e}` : (0, t._)`"/" + ${e}.replace(/~/g, "~0").replace(/\\//g, "~1")`;
		}
		return r ? (0, t.getProperty)(e).toString() : `/` + a(e);
	}, e.checkStrictMode = f;
})), a_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q();
	e.default = {
		data: new t.Name(`data`),
		valCxt: new t.Name(`valCxt`),
		instancePath: new t.Name(`instancePath`),
		parentData: new t.Name(`parentData`),
		parentDataProperty: new t.Name(`parentDataProperty`),
		rootData: new t.Name(`rootData`),
		dynamicAnchors: new t.Name(`dynamicAnchors`),
		vErrors: new t.Name(`vErrors`),
		errors: new t.Name(`errors`),
		this: new t.Name(`this`),
		self: new t.Name(`self`),
		scope: new t.Name(`scope`),
		json: new t.Name(`json`),
		jsonPos: new t.Name(`jsonPos`),
		jsonLen: new t.Name(`jsonLen`),
		jsonPart: new t.Name(`jsonPart`)
	};
})), o_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.extendErrors = e.resetErrorsCount = e.reportExtraError = e.reportError = e.keyword$DataError = e.keywordError = void 0;
	let t = Q(), n = $(), r = a_();
	e.keywordError = { message: ({ keyword: e }) => (0, t.str)`must pass "${e}" keyword validation` }, e.keyword$DataError = { message: ({ keyword: e, schemaType: n }) => n ? (0, t.str)`"${e}" keyword must be ${n} ($data)` : (0, t.str)`"${e}" keyword is invalid ($data)` }, e.reportError = function(n, r = e.keywordError, o, c) {
		let { it: l } = n, { gen: u, compositeRule: d, allErrors: f } = l, p = s(n, r, o);
		c ?? (d || f) ? i(u, p) : a(l, (0, t._)`[${p}]`);
	}, e.reportExtraError = function(t, n = e.keywordError, o) {
		let { it: c } = t, { gen: l, compositeRule: u, allErrors: d } = c;
		i(l, s(t, n, o)), u || d || a(c, r.default.vErrors);
	}, e.resetErrorsCount = function(e, n) {
		e.assign(r.default.errors, n), e.if((0, t._)`${r.default.vErrors} !== null`, () => e.if(n, () => e.assign((0, t._)`${r.default.vErrors}.length`, n), () => e.assign(r.default.vErrors, null)));
	}, e.extendErrors = function({ gen: e, keyword: n, schemaValue: i, data: a, errsCount: o, it: s }) {
		/* istanbul ignore if */
		if (o === void 0) throw Error(`ajv implementation error`);
		let c = e.name(`err`);
		e.forRange(`i`, o, r.default.errors, (o) => {
			e.const(c, (0, t._)`${r.default.vErrors}[${o}]`), e.if((0, t._)`${c}.instancePath === undefined`, () => e.assign((0, t._)`${c}.instancePath`, (0, t.strConcat)(r.default.instancePath, s.errorPath))), e.assign((0, t._)`${c}.schemaPath`, (0, t.str)`${s.errSchemaPath}/${n}`), s.opts.verbose && (e.assign((0, t._)`${c}.schema`, i), e.assign((0, t._)`${c}.data`, a));
		});
	};
	function i(e, n) {
		let i = e.const(`err`, n);
		e.if((0, t._)`${r.default.vErrors} === null`, () => e.assign(r.default.vErrors, (0, t._)`[${i}]`), (0, t._)`${r.default.vErrors}.push(${i})`), e.code((0, t._)`${r.default.errors}++`);
	}
	function a(e, n) {
		let { gen: r, validateName: i, schemaEnv: a } = e;
		a.$async ? r.throw((0, t._)`new ${e.ValidationError}(${n})`) : (r.assign((0, t._)`${i}.errors`, n), r.return(!1));
	}
	let o = {
		keyword: new t.Name(`keyword`),
		schemaPath: new t.Name(`schemaPath`),
		params: new t.Name(`params`),
		propertyName: new t.Name(`propertyName`),
		message: new t.Name(`message`),
		schema: new t.Name(`schema`),
		parentSchema: new t.Name(`parentSchema`)
	};
	function s(e, n, r) {
		let { createErrors: i } = e.it;
		return i === !1 ? (0, t._)`{}` : c(e, n, r);
	}
	function c(e, t, n = {}) {
		let { gen: r, it: i } = e, a = [l(i, n), u(e, n)];
		return d(e, t, a), r.object(...a);
	}
	function l({ errorPath: e }, { instancePath: i }) {
		let a = i ? (0, t.str)`${e}${(0, n.getErrorPath)(i, n.Type.Str)}` : e;
		return [r.default.instancePath, (0, t.strConcat)(r.default.instancePath, a)];
	}
	function u({ keyword: e, it: { errSchemaPath: r } }, { schemaPath: i, parentSchema: a }) {
		let s = a ? r : (0, t.str)`${r}/${e}`;
		return i && (s = (0, t.str)`${s}${(0, n.getErrorPath)(i, n.Type.Str)}`), [o.schemaPath, s];
	}
	function d(e, { params: n, message: i }, a) {
		let { keyword: s, data: c, schemaValue: l, it: u } = e, { opts: d, propertyName: f, topSchemaRef: p, schemaPath: m } = u;
		a.push([o.keyword, s], [o.params, typeof n == `function` ? n(e) : n || (0, t._)`{}`]), d.messages && a.push([o.message, typeof i == `function` ? i(e) : i]), d.verbose && a.push([o.schema, l], [o.parentSchema, (0, t._)`${p}${m}`], [r.default.data, c]), f && a.push([o.propertyName, f]);
	}
})), s_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.boolOrEmptySchema = e.topBoolOrEmptySchema = void 0;
	let t = o_(), n = Q(), r = a_(), i = { message: `boolean schema is false` };
	e.topBoolOrEmptySchema = function(e) {
		let { gen: t, schema: i, validateName: o } = e;
		i === !1 ? a(e, !1) : typeof i == `object` && i.$async === !0 ? t.return(r.default.data) : (t.assign((0, n._)`${o}.errors`, null), t.return(!0));
	}, e.boolOrEmptySchema = function(e, t) {
		let { gen: n, schema: r } = e;
		r === !1 ? (n.var(t, !1), a(e)) : n.var(t, !0);
	};
	function a(e, n) {
		let { gen: r, data: a } = e, o = {
			gen: r,
			keyword: `false schema`,
			data: a,
			schema: !1,
			schemaCode: !1,
			schemaValue: !1,
			params: {},
			it: e
		};
		(0, t.reportError)(o, i, void 0, n);
	}
})), c_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getRules = e.isJSONType = void 0;
	let t = /* @__PURE__ */ new Set([
		`string`,
		`number`,
		`integer`,
		`boolean`,
		`null`,
		`object`,
		`array`
	]);
	e.isJSONType = function(e) {
		return typeof e == `string` && t.has(e);
	}, e.getRules = function() {
		let e = {
			number: {
				type: `number`,
				rules: []
			},
			string: {
				type: `string`,
				rules: []
			},
			array: {
				type: `array`,
				rules: []
			},
			object: {
				type: `object`,
				rules: []
			}
		};
		return {
			types: {
				...e,
				integer: !0,
				boolean: !0,
				null: !0
			},
			rules: [
				{ rules: [] },
				e.number,
				e.string,
				e.array,
				e.object
			],
			post: { rules: [] },
			all: {},
			keywords: {}
		};
	};
})), l_ = /* @__PURE__ */ e(((e) => {
	function t(e, t) {
		return t.rules.some((t) => n(e, t));
	}
	function n(e, t) {
		return e[t.keyword] !== void 0 || t.definition.implements?.some((t) => e[t] !== void 0);
	}
	Object.defineProperty(e, "__esModule", { value: !0 }), e.shouldUseRule = e.shouldUseGroup = e.schemaHasRulesForType = void 0, e.schemaHasRulesForType = function({ schema: e, self: n }, r) {
		let i = n.RULES.types[r];
		return i && i !== !0 && t(e, i);
	}, e.shouldUseGroup = t, e.shouldUseRule = n;
})), u_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.reportTypeError = e.checkDataTypes = e.checkDataType = e.coerceAndCheckDataType = e.getJSONTypes = e.getSchemaTypes = e.DataType = void 0;
	let t = c_(), n = l_(), r = o_(), i = Q(), a = $();
	var o;
	{
		let t = o || (e.DataType = o = {});
		t[t.Correct = 0] = `Correct`, t[t.Wrong = 1] = `Wrong`;
	}
	function s(e) {
		let n = Array.isArray(e) ? e : e ? [e] : [];
		if (n.every(t.isJSONType)) return n;
		throw Error(`type must be JSONType or JSONType[]: ` + n.join(`,`));
	}
	e.getSchemaTypes = function(e) {
		let t = s(e.type);
		if (t.includes(`null`)) {
			if (e.nullable === !1) throw Error(`type: null contradicts nullable: false`);
		} else {
			if (!t.length && e.nullable !== void 0) throw Error(`"nullable" cannot be used without "type"`);
			e.nullable === !0 && t.push(`null`);
		}
		return t;
	}, e.getJSONTypes = s, e.coerceAndCheckDataType = function(e, t) {
		let { gen: r, data: a, opts: s } = e, u = function(e, t) {
			return t ? e.filter((e) => c.has(e) || t === `array` && e === `array`) : [];
		}(t, s.coerceTypes), f = t.length > 0 && !(u.length === 0 && t.length === 1 && (0, n.schemaHasRulesForType)(e, t[0]));
		if (f) {
			let n = d(t, a, s.strictNumbers, o.Wrong);
			r.if(n, () => {
				u.length ? function(e, t, n) {
					let { gen: r, data: a, opts: o } = e, s = r.let(`dataType`, (0, i._)`typeof ${a}`), u = r.let(`coerced`, (0, i._)`undefined`);
					o.coerceTypes === `array` && r.if((0, i._)`${s} == 'object' && Array.isArray(${a}) && ${a}.length == 1`, () => r.assign(a, (0, i._)`${a}[0]`).assign(s, (0, i._)`typeof ${a}`).if(d(t, a, o.strictNumbers), () => r.assign(u, a))), r.if((0, i._)`${u} !== undefined`);
					for (let e of n) (c.has(e) || e === `array` && o.coerceTypes === `array`) && f(e);
					r.else(), p(e), r.endIf(), r.if((0, i._)`${u} !== undefined`, () => {
						r.assign(a, u), l(e, u);
					});
					function f(e) {
						switch (e) {
							case `string`:
								r.elseIf((0, i._)`${s} == "number" || ${s} == "boolean"`).assign(u, (0, i._)`"" + ${a}`).elseIf((0, i._)`${a} === null`).assign(u, (0, i._)`""`);
								return;
							case `number`:
								r.elseIf((0, i._)`${s} == "boolean" || ${a} === null
              || (${s} == "string" && ${a} && ${a} == +${a})`).assign(u, (0, i._)`+${a}`);
								return;
							case `integer`:
								r.elseIf((0, i._)`${s} === "boolean" || ${a} === null
              || (${s} === "string" && ${a} && ${a} == +${a} && !(${a} % 1))`).assign(u, (0, i._)`+${a}`);
								return;
							case `boolean`:
								r.elseIf((0, i._)`${a} === "false" || ${a} === 0 || ${a} === null`).assign(u, !1).elseIf((0, i._)`${a} === "true" || ${a} === 1`).assign(u, !0);
								return;
							case `null`:
								r.elseIf((0, i._)`${a} === "" || ${a} === 0 || ${a} === false`), r.assign(u, null);
								return;
							case `array`: r.elseIf((0, i._)`${s} === "string" || ${s} === "number"
              || ${s} === "boolean" || ${a} === null`).assign(u, (0, i._)`[${a}]`);
						}
					}
				}(e, t, u) : p(e);
			});
		}
		return f;
	};
	let c = /* @__PURE__ */ new Set([
		`string`,
		`number`,
		`integer`,
		`boolean`,
		`null`
	]);
	function l({ gen: e, parentData: t, parentDataProperty: n }, r) {
		e.if((0, i._)`${t} !== undefined`, () => e.assign((0, i._)`${t}[${n}]`, r));
	}
	function u(e, t, n, r = o.Correct) {
		let a = r === o.Correct ? i.operators.EQ : i.operators.NEQ, s;
		switch (e) {
			case `null`: return (0, i._)`${t} ${a} null`;
			case `array`:
				s = (0, i._)`Array.isArray(${t})`;
				break;
			case `object`:
				s = (0, i._)`${t} && typeof ${t} == "object" && !Array.isArray(${t})`;
				break;
			case `integer`:
				s = c((0, i._)`!(${t} % 1) && !isNaN(${t})`);
				break;
			case `number`:
				s = c();
				break;
			default: return (0, i._)`typeof ${t} ${a} ${e}`;
		}
		return r === o.Correct ? s : (0, i.not)(s);
		function c(e = i.nil) {
			return (0, i.and)((0, i._)`typeof ${t} == "number"`, e, n ? (0, i._)`isFinite(${t})` : i.nil);
		}
	}
	function d(e, t, n, r) {
		if (e.length === 1) return u(e[0], t, n, r);
		let o, s = (0, a.toHash)(e);
		if (s.array && s.object) {
			let e = (0, i._)`typeof ${t} != "object"`;
			o = s.null ? e : (0, i._)`!${t} || ${e}`, delete s.null, delete s.array, delete s.object;
		} else o = i.nil;
		s.number && delete s.integer;
		for (let e in s) o = (0, i.and)(o, u(e, t, n, r));
		return o;
	}
	e.checkDataType = u, e.checkDataTypes = d;
	let f = {
		message: ({ schema: e }) => `must be ${e}`,
		params: ({ schema: e, schemaValue: t }) => typeof e == `string` ? (0, i._)`{type: ${e}}` : (0, i._)`{type: ${t}}`
	};
	function p(e) {
		let t = function(e) {
			let { gen: t, data: n, schema: r } = e, i = (0, a.schemaRefOrVal)(e, r, `type`);
			return {
				gen: t,
				keyword: `type`,
				data: n,
				schema: r.type,
				schemaCode: i,
				schemaValue: i,
				parentSchema: r,
				params: {},
				it: e
			};
		}(e);
		(0, r.reportError)(t, f);
	}
	e.reportTypeError = p;
})), d_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.assignDefaults = void 0;
	let t = Q(), n = $();
	e.assignDefaults = function(e, t) {
		let { properties: n, items: i } = e.schema;
		if (t === `object` && n) for (let t in n) r(e, t, n[t].default);
		else t === `array` && Array.isArray(i) && i.forEach((t, n) => r(e, n, t.default));
	};
	function r(e, r, i) {
		let { gen: a, compositeRule: o, data: s, opts: c } = e;
		if (i === void 0) return;
		let l = (0, t._)`${s}${(0, t.getProperty)(r)}`;
		if (o) {
			(0, n.checkStrictMode)(e, `default is ignored for: ${l}`);
			return;
		}
		let u = (0, t._)`${l} === undefined`;
		c.useDefaults === `empty` && (u = (0, t._)`${u} || ${l} === null || ${l} === ""`), a.if(u, (0, t._)`${l} = ${(0, t.stringify)(i)}`);
	}
})), f_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.validateUnion = e.validateArray = e.usePattern = e.callValidateCode = e.schemaProperties = e.allSchemaProperties = e.noPropertyInData = e.propertyInData = e.isOwnProperty = e.hasPropFunc = e.reportMissingProp = e.checkMissingProp = e.checkReportMissingProp = void 0;
	let t = Q(), n = $(), r = a_(), i = $();
	function a(e) {
		return e.scopeValue(`func`, {
			ref: Object.prototype.hasOwnProperty,
			code: (0, t._)`Object.prototype.hasOwnProperty`
		});
	}
	function o(e, n, r) {
		return (0, t._)`${a(e)}.call(${n}, ${r})`;
	}
	function s(e, n, r, i) {
		let a = (0, t._)`${n}${(0, t.getProperty)(r)} === undefined`;
		return i ? (0, t.or)(a, (0, t.not)(o(e, n, r))) : a;
	}
	function c(e) {
		return e ? Object.keys(e).filter((e) => e !== `__proto__`) : [];
	}
	e.checkReportMissingProp = function(e, n) {
		let { gen: r, data: i, it: a } = e;
		r.if(s(r, i, n, a.opts.ownProperties), () => {
			e.setParams({ missingProperty: (0, t._)`${n}` }, !0), e.error();
		});
	}, e.checkMissingProp = function({ gen: e, data: n, it: { opts: r } }, i, a) {
		return (0, t.or)(...i.map((i) => (0, t.and)(s(e, n, i, r.ownProperties), (0, t._)`${a} = ${i}`)));
	}, e.reportMissingProp = function(e, t) {
		e.setParams({ missingProperty: t }, !0), e.error();
	}, e.hasPropFunc = a, e.isOwnProperty = o, e.propertyInData = function(e, n, r, i) {
		let a = (0, t._)`${n}${(0, t.getProperty)(r)} !== undefined`;
		return i ? (0, t._)`${a} && ${o(e, n, r)}` : a;
	}, e.noPropertyInData = s, e.allSchemaProperties = c, e.schemaProperties = function(e, t) {
		return c(t).filter((r) => !(0, n.alwaysValidSchema)(e, t[r]));
	}, e.callValidateCode = function({ schemaCode: e, data: n, it: { gen: i, topSchemaRef: a, schemaPath: o, errorPath: s }, it: c }, l, u, d) {
		let f = d ? (0, t._)`${e}, ${n}, ${a}${o}` : n, p = [
			[r.default.instancePath, (0, t.strConcat)(r.default.instancePath, s)],
			[r.default.parentData, c.parentData],
			[r.default.parentDataProperty, c.parentDataProperty],
			[r.default.rootData, r.default.rootData]
		];
		c.opts.dynamicRef && p.push([r.default.dynamicAnchors, r.default.dynamicAnchors]);
		let m = (0, t._)`${f}, ${i.object(...p)}`;
		return u === t.nil ? (0, t._)`${l}(${m})` : (0, t._)`${l}.call(${u}, ${m})`;
	};
	let l = (0, t._)`new RegExp`;
	e.usePattern = function({ gen: e, it: { opts: n } }, r) {
		let a = n.unicodeRegExp ? `u` : ``, { regExp: o } = n.code, s = o(r, a);
		return e.scopeValue(`pattern`, {
			key: s.toString(),
			ref: s,
			code: (0, t._)`${o.code === `new RegExp` ? l : (0, i.useFunc)(e, o)}(${r}, ${a})`
		});
	}, e.validateArray = function(e) {
		let { gen: r, data: i, keyword: a, it: o } = e, s = r.name(`valid`);
		if (o.allErrors) {
			let e = r.let(`valid`, !0);
			return c(() => r.assign(e, !1)), e;
		}
		return r.var(s, !0), c(() => r.break()), s;
		function c(o) {
			let c = r.const(`len`, (0, t._)`${i}.length`);
			r.forRange(`i`, 0, c, (i) => {
				e.subschema({
					keyword: a,
					dataProp: i,
					dataPropType: n.Type.Num
				}, s), r.if((0, t.not)(s), o);
			});
		}
	}, e.validateUnion = function(e) {
		let { gen: r, schema: i, keyword: a, it: o } = e;
		/* istanbul ignore if */
		if (!Array.isArray(i)) throw Error(`ajv implementation error`);
		if (i.some((e) => (0, n.alwaysValidSchema)(o, e)) && !o.opts.unevaluated) return;
		let s = r.let(`valid`, !1), c = r.name(`_valid`);
		r.block(() => i.forEach((n, i) => {
			let o = e.subschema({
				keyword: a,
				schemaProp: i,
				compositeRule: !0
			}, c);
			r.assign(s, (0, t._)`${s} || ${c}`), e.mergeValidEvaluated(o, c) || r.if((0, t.not)(s));
		})), e.result(s, () => e.reset(), () => e.error(!0));
	};
})), p_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.validateKeywordUsage = e.validSchemaType = e.funcKeywordCode = e.macroKeywordCode = void 0;
	let t = Q(), n = a_(), r = f_(), i = o_();
	function a(e) {
		let { gen: n, data: r, it: i } = e;
		n.if(i.parentData, () => n.assign(r, (0, t._)`${i.parentData}[${i.parentDataProperty}]`));
	}
	function o({ schemaEnv: e }, t) {
		if (t.async && !e.$async) throw Error(`async keyword in sync schema`);
	}
	function s(e, n, r) {
		if (r === void 0) throw Error(`keyword "${n}" failed to compile`);
		return e.scopeValue(`keyword`, typeof r == `function` ? { ref: r } : {
			ref: r,
			code: (0, t.stringify)(r)
		});
	}
	e.macroKeywordCode = function(e, n) {
		let { gen: r, keyword: i, schema: a, parentSchema: o, it: c } = e, l = n.macro.call(c.self, a, o, c), u = s(r, i, l);
		c.opts.validateSchema !== !1 && c.self.validateSchema(l, !0);
		let d = r.name(`valid`);
		e.subschema({
			schema: l,
			schemaPath: t.nil,
			errSchemaPath: `${c.errSchemaPath}/${i}`,
			topSchemaRef: u,
			compositeRule: !0
		}, d), e.pass(d, () => e.error(!0));
	}, e.funcKeywordCode = function(e, c) {
		let { gen: l, keyword: u, schema: d, parentSchema: f, $data: p, it: m } = e;
		o(m, c);
		let h = s(l, u, !p && c.compile ? c.compile.call(m.self, d, f, m) : c.validate), g = l.let(`valid`);
		e.block$data(g, function() {
			if (c.errors === !1) _(), c.modifying && a(e), v(() => e.error());
			else {
				let r = c.async ? function() {
					let e = l.let(`ruleErrs`, null);
					return l.try(() => _((0, t._)`await `), (n) => l.assign(g, !1).if((0, t._)`${n} instanceof ${m.ValidationError}`, () => l.assign(e, (0, t._)`${n}.errors`), () => l.throw(n))), e;
				}() : function() {
					let e = (0, t._)`${h}.errors`;
					return l.assign(e, null), _(t.nil), e;
				}();
				c.modifying && a(e), v(() => function(e, r) {
					let { gen: a } = e;
					a.if((0, t._)`Array.isArray(${r})`, () => {
						a.assign(n.default.vErrors, (0, t._)`${n.default.vErrors} === null ? ${r} : ${n.default.vErrors}.concat(${r})`).assign(n.default.errors, (0, t._)`${n.default.vErrors}.length`), (0, i.extendErrors)(e);
					}, () => e.error());
				}(e, r));
			}
		}), e.ok(c.valid ?? g);
		function _(i = c.async ? (0, t._)`await ` : t.nil) {
			let a = m.opts.passContext ? n.default.this : n.default.self, o = !(`compile` in c && !p || c.schema === !1);
			l.assign(g, (0, t._)`${i}${(0, r.callValidateCode)(e, h, a, o)}`, c.modifying);
		}
		function v(e) {
			l.if((0, t.not)(c.valid ?? g), e);
		}
	}, e.validSchemaType = function(e, t, n = !1) {
		return !t.length || t.some((t) => t === `array` ? Array.isArray(e) : t === `object` ? e && typeof e == `object` && !Array.isArray(e) : typeof e == t || n && e === void 0);
	}, e.validateKeywordUsage = function({ schema: e, opts: t, self: n, errSchemaPath: r }, i, a) {
		/* istanbul ignore if */
		if (Array.isArray(i.keyword) ? !i.keyword.includes(a) : i.keyword !== a) throw Error(`ajv implementation error`);
		let o = i.dependencies;
		if (o?.some((t) => !Object.prototype.hasOwnProperty.call(e, t))) throw Error(`parent schema must have dependencies of ${a}: ${o.join(`,`)}`);
		if (i.validateSchema && !i.validateSchema(e[a])) {
			let e = `keyword "${a}" value is invalid at path "${r}": ` + n.errorsText(i.validateSchema.errors);
			if (t.validateSchema === `log`) n.logger.error(e);
			else throw Error(e);
		}
	};
})), m_ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.extendSubschemaMode = e.extendSubschemaData = e.getSubschema = void 0;
	let t = Q(), n = $();
	e.getSubschema = function(e, { keyword: r, schemaProp: i, schema: a, schemaPath: o, errSchemaPath: s, topSchemaRef: c }) {
		if (r !== void 0 && a !== void 0) throw Error(`both "keyword" and "schema" passed, only one allowed`);
		if (r !== void 0) {
			let a = e.schema[r];
			return i === void 0 ? {
				schema: a,
				schemaPath: (0, t._)`${e.schemaPath}${(0, t.getProperty)(r)}`,
				errSchemaPath: `${e.errSchemaPath}/${r}`
			} : {
				schema: a[i],
				schemaPath: (0, t._)`${e.schemaPath}${(0, t.getProperty)(r)}${(0, t.getProperty)(i)}`,
				errSchemaPath: `${e.errSchemaPath}/${r}/${(0, n.escapeFragment)(i)}`
			};
		}
		if (a !== void 0) {
			if (o === void 0 || s === void 0 || c === void 0) throw Error(`"schemaPath", "errSchemaPath" and "topSchemaRef" are required with "schema"`);
			return {
				schema: a,
				schemaPath: o,
				topSchemaRef: c,
				errSchemaPath: s
			};
		}
		throw Error(`either "keyword" or "schema" must be passed`);
	}, e.extendSubschemaData = function(e, r, { dataProp: i, dataPropType: a, data: o, dataTypes: s, propertyName: c }) {
		if (o !== void 0 && i !== void 0) throw Error(`both "data" and "dataProp" passed, only one allowed`);
		let { gen: l } = r;
		if (i !== void 0) {
			let { errorPath: o, dataPathArr: s, opts: c } = r;
			u(l.let(`data`, (0, t._)`${r.data}${(0, t.getProperty)(i)}`, !0)), e.errorPath = (0, t.str)`${o}${(0, n.getErrorPath)(i, a, c.jsPropertySyntax)}`, e.parentDataProperty = (0, t._)`${i}`, e.dataPathArr = [...s, e.parentDataProperty];
		}
		o !== void 0 && (u(o instanceof t.Name ? o : l.let(`data`, o, !0)), c !== void 0 && (e.propertyName = c)), s && (e.dataTypes = s);
		function u(t) {
			e.data = t, e.dataLevel = r.dataLevel + 1, e.dataTypes = [], r.definedProperties = /* @__PURE__ */ new Set(), e.parentData = r.data, e.dataNames = [...r.dataNames, t];
		}
	}, e.extendSubschemaMode = function(e, { jtdDiscriminator: t, jtdMetadata: n, compositeRule: r, createErrors: i, allErrors: a }) {
		r !== void 0 && (e.compositeRule = r), i !== void 0 && (e.createErrors = i), a !== void 0 && (e.allErrors = a), e.jtdDiscriminator = t, e.jtdMetadata = n;
	};
})), h_ = /* @__PURE__ */ e(((e, t) => {
	t.exports = function e(t, n) {
		if (t === n) return !0;
		if (t && n && typeof t == `object` && typeof n == `object`) {
			if (t.constructor !== n.constructor) return !1;
			var r, i, a;
			if (Array.isArray(t)) {
				if ((r = t.length) != n.length) return !1;
				for (i = r; i-- !== 0;) if (!e(t[i], n[i])) return !1;
				return !0;
			}
			if (t.constructor === RegExp) return t.source === n.source && t.flags === n.flags;
			if (t.valueOf !== Object.prototype.valueOf) return t.valueOf() === n.valueOf();
			if (t.toString !== Object.prototype.toString) return t.toString() === n.toString();
			if (a = Object.keys(t), (r = a.length) !== Object.keys(n).length) return !1;
			for (i = r; i-- !== 0;) if (!Object.prototype.hasOwnProperty.call(n, a[i])) return !1;
			for (i = r; i-- !== 0;) {
				var o = a[i];
				if (!e(t[o], n[o])) return !1;
			}
			return !0;
		}
		return t !== t && n !== n;
	};
})), g_ = /* @__PURE__ */ e(((e, t) => {
	var n = t.exports = function(e, t, n) {
		typeof t == `function` && (n = t, t = {}), n = t.cb || n;
		var i = typeof n == `function` ? n : n.pre || function() {}, a = n.post || function() {};
		r(t, i, a, e, ``, e);
	};
	n.keywords = {
		additionalItems: !0,
		items: !0,
		contains: !0,
		additionalProperties: !0,
		propertyNames: !0,
		not: !0,
		if: !0,
		then: !0,
		else: !0
	}, n.arrayKeywords = {
		items: !0,
		allOf: !0,
		anyOf: !0,
		oneOf: !0
	}, n.propsKeywords = {
		$defs: !0,
		definitions: !0,
		properties: !0,
		patternProperties: !0,
		dependencies: !0
	}, n.skipKeywords = {
		default: !0,
		enum: !0,
		const: !0,
		required: !0,
		maximum: !0,
		minimum: !0,
		exclusiveMaximum: !0,
		exclusiveMinimum: !0,
		multipleOf: !0,
		maxLength: !0,
		minLength: !0,
		pattern: !0,
		format: !0,
		maxItems: !0,
		minItems: !0,
		uniqueItems: !0,
		maxProperties: !0,
		minProperties: !0
	};
	function r(e, t, a, o, s, c, l, u, d, f) {
		if (o && typeof o == `object` && !Array.isArray(o)) {
			for (var p in t(o, s, c, l, u, d, f), o) {
				var m = o[p];
				if (Array.isArray(m)) {
					if (p in n.arrayKeywords) for (var h = 0; h < m.length; h++) r(e, t, a, m[h], s + `/` + p + `/` + h, c, s, p, o, h);
				} else if (p in n.propsKeywords) {
					if (m && typeof m == `object`) for (var g in m) r(e, t, a, m[g], s + `/` + p + `/` + i(g), c, s, p, o, g);
				} else (p in n.keywords || e.allKeys && !(p in n.skipKeywords)) && r(e, t, a, m, s + `/` + p, c, s, p, o);
			}
			a(o, s, c, l, u, d, f);
		}
	}
	function i(e) {
		return e.replace(/~/g, `~0`).replace(/\//g, `~1`);
	}
})), __ = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getSchemaRefs = e.resolveUrl = e.normalizeId = e._getFullPath = e.getFullPath = e.inlineRef = void 0;
	let t = $(), n = h_(), r = g_(), i = /* @__PURE__ */ new Set([
		`type`,
		`format`,
		`pattern`,
		`maxLength`,
		`minLength`,
		`maxProperties`,
		`minProperties`,
		`maxItems`,
		`minItems`,
		`maximum`,
		`minimum`,
		`uniqueItems`,
		`multipleOf`,
		`required`,
		`enum`,
		`const`
	]);
	e.inlineRef = function(e, t = !0) {
		return typeof e == `boolean` ? !0 : t === !0 ? !o(e) : t ? s(e) <= t : !1;
	};
	let a = /* @__PURE__ */ new Set([
		`$ref`,
		`$recursiveRef`,
		`$recursiveAnchor`,
		`$dynamicRef`,
		`$dynamicAnchor`
	]);
	function o(e) {
		for (let t in e) {
			if (a.has(t)) return !0;
			let n = e[t];
			if (Array.isArray(n) && n.some(o) || typeof n == `object` && o(n)) return !0;
		}
		return !1;
	}
	function s(e) {
		let n = 0;
		for (let r in e) if (r === `$ref` || (n++, !i.has(r) && (typeof e[r] == `object` && (0, t.eachItem)(e[r], (e) => n += s(e)), n === 1 / 0))) return 1 / 0;
		return n;
	}
	function c(e, t = ``, n) {
		return n !== !1 && (t = d(t)), l(e, e.parse(t));
	}
	function l(e, t) {
		return e.serialize(t).split(`#`)[0] + `#`;
	}
	e.getFullPath = c, e._getFullPath = l;
	let u = /#\/?$/;
	function d(e) {
		return e ? e.replace(u, ``) : ``;
	}
	e.normalizeId = d, e.resolveUrl = function(e, t, n) {
		return n = d(n), e.resolve(t, n);
	};
	let f = /^[a-z_][-a-z0-9._]*$/i;
	e.getSchemaRefs = function(e, t) {
		if (typeof e == `boolean`) return {};
		let { schemaId: i, uriResolver: a } = this.opts, o = d(e[i] || t), s = { "": o }, l = c(a, o, !1), u = {}, p = /* @__PURE__ */ new Set();
		return r(e, { allKeys: !0 }, (e, t, n, r) => {
			if (r === void 0) return;
			let a = l + t, o = s[r];
			typeof e[i] == `string` && (o = c.call(this, e[i])), g.call(this, e.$anchor), g.call(this, e.$dynamicAnchor), s[t] = o;
			function c(t) {
				let n = this.opts.uriResolver.resolve;
				if (t = d(o ? n(o, t) : t), p.has(t)) throw h(t);
				p.add(t);
				let r = this.refs[t];
				return typeof r == `string` && (r = this.refs[r]), typeof r == `object` ? m(e, r.schema, t) : t !== d(a) && (t[0] === `#` ? (m(e, u[t], t), u[t] = e) : this.refs[t] = a), t;
			}
			function g(e) {
				if (typeof e == `string`) {
					if (!f.test(e)) throw Error(`invalid anchor "${e}"`);
					c.call(this, `#${e}`);
				}
			}
		}), u;
		function m(e, t, r) {
			if (t !== void 0 && !n(e, t)) throw h(r);
		}
		function h(e) {
			return /* @__PURE__ */ Error(`reference "${e}" resolves to more than one schema`);
		}
	};
})), e1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getData = e.KeywordCxt = e.validateFunctionCode = void 0;
	let t = s_(), n = u_(), r = l_(), i = u_(), a = d_(), o = p_(), s = m_(), c = Q(), l = a_(), u = __(), d = $(), f = o_();
	e.validateFunctionCode = function(e) {
		g(e) && (_(e), h(e)) ? function(e) {
			let { schema: t, opts: n, gen: r } = e;
			p(e, () => {
				n.$comment && t.$comment && y(e), function(e) {
					let { schema: t, opts: n } = e;
					t.default !== void 0 && n.useDefaults && n.strictSchema && (0, d.checkStrictMode)(e, `default is ignored in the schema root`);
				}(e), r.let(l.default.vErrors, null), r.let(l.default.errors, 0), n.unevaluated && function(e) {
					let { gen: t, validateName: n } = e;
					e.evaluated = t.const(`evaluated`, (0, c._)`${n}.evaluated`), t.if((0, c._)`${e.evaluated}.dynamicProps`, () => t.assign((0, c._)`${e.evaluated}.props`, (0, c._)`undefined`)), t.if((0, c._)`${e.evaluated}.dynamicItems`, () => t.assign((0, c._)`${e.evaluated}.items`, (0, c._)`undefined`));
				}(e), v(e), function(e) {
					let { gen: t, schemaEnv: n, validateName: r, ValidationError: i, opts: a } = e;
					n.$async ? t.if((0, c._)`${l.default.errors} === 0`, () => t.return(l.default.data), () => t.throw((0, c._)`new ${i}(${l.default.vErrors})`)) : (t.assign((0, c._)`${r}.errors`, l.default.vErrors), a.unevaluated && b(e), t.return((0, c._)`${l.default.errors} === 0`));
				}(e);
			});
		}(e) : p(e, () => (0, t.topBoolOrEmptySchema)(e));
	};
	function p({ gen: e, validateName: t, schema: n, schemaEnv: r, opts: i }, a) {
		i.code.es5 ? e.func(t, (0, c._)`${l.default.data}, ${l.default.valCxt}`, r.$async, () => {
			e.code((0, c._)`"use strict"; ${m(n, i)}`), function(e, t) {
				e.if(l.default.valCxt, () => {
					e.var(l.default.instancePath, (0, c._)`${l.default.valCxt}.${l.default.instancePath}`), e.var(l.default.parentData, (0, c._)`${l.default.valCxt}.${l.default.parentData}`), e.var(l.default.parentDataProperty, (0, c._)`${l.default.valCxt}.${l.default.parentDataProperty}`), e.var(l.default.rootData, (0, c._)`${l.default.valCxt}.${l.default.rootData}`), t.dynamicRef && e.var(l.default.dynamicAnchors, (0, c._)`${l.default.valCxt}.${l.default.dynamicAnchors}`);
				}, () => {
					e.var(l.default.instancePath, (0, c._)`""`), e.var(l.default.parentData, (0, c._)`undefined`), e.var(l.default.parentDataProperty, (0, c._)`undefined`), e.var(l.default.rootData, l.default.data), t.dynamicRef && e.var(l.default.dynamicAnchors, (0, c._)`{}`);
				});
			}(e, i), e.code(a);
		}) : e.func(t, (0, c._)`${l.default.data}, ${function(e) {
			return (0, c._)`{${l.default.instancePath}="", ${l.default.parentData}, ${l.default.parentDataProperty}, ${l.default.rootData}=${l.default.data}${e.dynamicRef ? (0, c._)`, ${l.default.dynamicAnchors}={}` : c.nil}}={}`;
		}(i)}`, r.$async, () => e.code(m(n, i)).code(a));
	}
	function m(e, t) {
		let n = typeof e == `object` && e[t.schemaId];
		return n && (t.code.source || t.code.process) ? (0, c._)`/*# sourceURL=${n} */` : c.nil;
	}
	function h({ schema: e, self: t }) {
		if (typeof e == `boolean`) return !e;
		for (let n in e) if (t.RULES.all[n]) return !0;
		return !1;
	}
	function g(e) {
		return typeof e.schema != `boolean`;
	}
	function _(e) {
		(0, d.checkUnknownRules)(e), function(e) {
			let { schema: t, errSchemaPath: n, opts: r, self: i } = e;
			t.$ref && r.ignoreKeywordsWithRef && (0, d.schemaHasRulesButRef)(t, i.RULES) && i.logger.warn(`$ref: keywords ignored in schema at path "${n}"`);
		}(e);
	}
	function v(e, t) {
		if (e.opts.jtd) return x(e, [], !1, t);
		let r = (0, n.getSchemaTypes)(e.schema);
		x(e, r, !(0, n.coerceAndCheckDataType)(e, r), t);
	}
	function y({ gen: e, schemaEnv: t, schema: n, errSchemaPath: r, opts: i }) {
		let a = n.$comment;
		if (i.$comment === !0) e.code((0, c._)`${l.default.self}.logger.log(${a})`);
		else if (typeof i.$comment == `function`) {
			let n = (0, c.str)`${r}/$comment`, i = e.scopeValue(`root`, { ref: t.root });
			e.code((0, c._)`${l.default.self}.opts.$comment(${a}, ${n}, ${i}.schema)`);
		}
	}
	function b({ gen: e, evaluated: t, props: n, items: r }) {
		n instanceof c.Name && e.assign((0, c._)`${t}.props`, n), r instanceof c.Name && e.assign((0, c._)`${t}.items`, r);
	}
	function x(e, t, n, a) {
		let { gen: o, schema: s, data: u, allErrors: f, opts: p, self: m } = e, { RULES: h } = m;
		if (s.$ref && (p.ignoreKeywordsWithRef || !(0, d.schemaHasRulesButRef)(s, h))) {
			o.block(() => D(e, `$ref`, h.all.$ref.definition));
			return;
		}
		p.jtd || !e.schemaEnv.meta && e.opts.strictTypes && (function(e, t) {
			t.length && (e.dataTypes.length ? (t.forEach((t) => {
				w(e.dataTypes, t) || T(e, `type "${t}" not allowed by context "${e.dataTypes.join(`,`)}"`);
			}), function(e, t) {
				let n = [];
				for (let r of e.dataTypes) w(t, r) ? n.push(r) : t.includes(`integer`) && r === `number` && n.push(`integer`);
				e.dataTypes = n;
			}(e, t)) : e.dataTypes = t);
		}(e, t), e.opts.allowUnionTypes || t.length > 1 && !(t.length === 2 && t.includes(`null`)) && T(e, `use allowUnionTypes to allow union type keyword`), function(e, t) {
			let n = e.self.RULES.all;
			for (let i in n) {
				let a = n[i];
				if (typeof a == `object` && (0, r.shouldUseRule)(e.schema, a)) {
					let { type: n } = a.definition;
					n.length && !n.some((e) => C(t, e)) && T(e, `missing type "${n.join(`,`)}" for keyword "${i}"`);
				}
			}
		}(e, e.dataTypes)), o.block(() => {
			for (let e of h.rules) g(e);
			g(h.post);
		});
		function g(d) {
			(0, r.shouldUseGroup)(s, d) && (d.type ? (o.if((0, i.checkDataType)(d.type, u, p.strictNumbers)), S(e, d), t.length === 1 && t[0] === d.type && n && (o.else(), (0, i.reportTypeError)(e)), o.endIf()) : S(e, d), f || o.if((0, c._)`${l.default.errors} === ${a || 0}`));
		}
	}
	function S(e, t) {
		let { gen: n, schema: i, opts: { useDefaults: o } } = e;
		o && (0, a.assignDefaults)(e, t.type), n.block(() => {
			for (let n of t.rules) (0, r.shouldUseRule)(i, n) && D(e, n.keyword, n.definition, t.type);
		});
	}
	function C(e, t) {
		return e.includes(t) || t === `number` && e.includes(`integer`);
	}
	function w(e, t) {
		return e.includes(t) || t === `integer` && e.includes(`number`);
	}
	function T(e, t) {
		let n = e.schemaEnv.baseId + e.errSchemaPath;
		t += ` at "${n}" (strictTypes)`, (0, d.checkStrictMode)(e, t, e.opts.strictTypes);
	}
	var E = class {
		constructor(e, t, n) {
			if ((0, o.validateKeywordUsage)(e, t, n), this.gen = e.gen, this.allErrors = e.allErrors, this.keyword = n, this.data = e.data, this.schema = e.schema[n], this.$data = t.$data && e.opts.$data && this.schema && this.schema.$data, this.schemaValue = (0, d.schemaRefOrVal)(e, this.schema, n, this.$data), this.schemaType = t.schemaType, this.parentSchema = e.schema, this.params = {}, this.it = e, this.def = t, this.$data) this.schemaCode = e.gen.const(`vSchema`, A(this.$data, e));
			else if (this.schemaCode = this.schemaValue, !(0, o.validSchemaType)(this.schema, t.schemaType, t.allowUndefined)) throw Error(`${n} value must be ${JSON.stringify(t.schemaType)}`);
			(`code` in t ? t.trackErrors : t.errors !== !1) && (this.errsCount = e.gen.const(`_errs`, l.default.errors));
		}
		result(e, t, n) {
			this.failResult((0, c.not)(e), t, n);
		}
		failResult(e, t, n) {
			this.gen.if(e), n ? n() : this.error(), t ? (this.gen.else(), t(), this.allErrors && this.gen.endIf()) : this.allErrors ? this.gen.endIf() : this.gen.else();
		}
		pass(e, t) {
			this.failResult((0, c.not)(e), void 0, t);
		}
		fail(e) {
			e === void 0 ? (this.error(), this.allErrors || this.gen.if(!1)) : (this.gen.if(e), this.error(), this.allErrors ? this.gen.endIf() : this.gen.else());
		}
		fail$data(e) {
			if (!this.$data) return this.fail(e);
			let { schemaCode: t } = this;
			this.fail((0, c._)`${t} !== undefined && (${(0, c.or)(this.invalid$data(), e)})`);
		}
		error(e, t, n) {
			t ? (this.setParams(t), this._error(e, n), this.setParams({})) : this._error(e, n);
		}
		_error(e, t) {
			(e ? f.reportExtraError : f.reportError)(this, this.def.error, t);
		}
		$dataError() {
			(0, f.reportError)(this, this.def.$dataError || f.keyword$DataError);
		}
		reset() {
			if (this.errsCount === void 0) throw Error(`add "trackErrors" to keyword definition`);
			(0, f.resetErrorsCount)(this.gen, this.errsCount);
		}
		ok(e) {
			this.allErrors || this.gen.if(e);
		}
		setParams(e, t) {
			t ? Object.assign(this.params, e) : this.params = e;
		}
		block$data(e, t, n = c.nil) {
			this.gen.block(() => {
				this.check$data(e, n), t();
			});
		}
		check$data(e = c.nil, t = c.nil) {
			if (!this.$data) return;
			let { gen: n, schemaCode: r, schemaType: i, def: a } = this;
			n.if((0, c.or)((0, c._)`${r} === undefined`, t)), e !== c.nil && n.assign(e, !0), (i.length || a.validateSchema) && (n.elseIf(this.invalid$data()), this.$dataError(), e !== c.nil && n.assign(e, !1)), n.else();
		}
		invalid$data() {
			let { gen: e, schemaCode: t, schemaType: n, def: r, it: a } = this;
			return (0, c.or)(function() {
				if (n.length) {
					/* istanbul ignore if */
					if (!(t instanceof c.Name)) throw Error(`ajv implementation error`);
					let e = Array.isArray(n) ? n : [n];
					return (0, c._)`${(0, i.checkDataTypes)(e, t, a.opts.strictNumbers, i.DataType.Wrong)}`;
				}
				return c.nil;
			}(), function() {
				if (r.validateSchema) {
					let n = e.scopeValue(`validate$data`, { ref: r.validateSchema });
					return (0, c._)`!${n}(${t})`;
				}
				return c.nil;
			}());
		}
		subschema(e, n) {
			let r = (0, s.getSubschema)(this.it, e);
			(0, s.extendSubschemaData)(r, this.it, e), (0, s.extendSubschemaMode)(r, e);
			let i = {
				...this.it,
				...r,
				items: void 0,
				props: void 0
			};
			return function(e, n) {
				g(e) && (_(e), h(e)) ? function(e, t) {
					let { schema: n, gen: r, opts: i } = e;
					i.$comment && n.$comment && y(e), function(e) {
						let t = e.schema[e.opts.schemaId];
						t && (e.baseId = (0, u.resolveUrl)(e.opts.uriResolver, e.baseId, t));
					}(e), function(e) {
						if (e.schema.$async && !e.schemaEnv.$async) throw Error(`async schema in sync schema`);
					}(e);
					let a = r.const(`_errs`, l.default.errors);
					v(e, a), r.var(t, (0, c._)`${a} === ${l.default.errors}`);
				}(e, n) : (0, t.boolOrEmptySchema)(e, n);
			}(i, n), i;
		}
		mergeEvaluated(e, t) {
			let { it: n, gen: r } = this;
			n.opts.unevaluated && (n.props !== !0 && e.props !== void 0 && (n.props = d.mergeEvaluated.props(r, e.props, n.props, t)), n.items !== !0 && e.items !== void 0 && (n.items = d.mergeEvaluated.items(r, e.items, n.items, t)));
		}
		mergeValidEvaluated(e, t) {
			let { it: n, gen: r } = this;
			if (n.opts.unevaluated && (n.props !== !0 || n.items !== !0)) return r.if(t, () => this.mergeEvaluated(e, c.Name)), !0;
		}
	};
	e.KeywordCxt = E;
	function D(e, t, n, r) {
		let i = new E(e, n, t);
		`code` in n ? n.code(i, r) : i.$data && n.validate ? (0, o.funcKeywordCode)(i, n) : `macro` in n ? (0, o.macroKeywordCode)(i, n) : (n.compile || n.validate) && (0, o.funcKeywordCode)(i, n);
	}
	let O = /^\/(?:[^~]|~0|~1)*$/, k = /^([0-9]+)(#|\/(?:[^~]|~0|~1)*)?$/;
	function A(e, { dataLevel: t, dataNames: n, dataPathArr: r }) {
		let i, a;
		if (e === ``) return l.default.rootData;
		if (e[0] === `/`) {
			if (!O.test(e)) throw Error(`Invalid JSON-pointer: ${e}`);
			i = e, a = l.default.rootData;
		} else {
			let o = k.exec(e);
			if (!o) throw Error(`Invalid JSON-pointer: ${e}`);
			let s = +o[1];
			if ((i = o[2]) === `#`) {
				if (s >= t) throw Error(u(`property/index`, s));
				return r[t - s];
			}
			if (s > t) throw Error(u(`data`, s));
			if (a = n[t - s], !i) return a;
		}
		let o = a, s = i.split(`/`);
		for (let e of s) e && (a = (0, c._)`${a}${(0, c.getProperty)((0, d.unescapeJsonPointer)(e))}`, o = (0, c._)`${o} && ${a}`);
		return o;
		function u(e, n) {
			return `Cannot access ${e} ${n} levels up, current level is ${t}`;
		}
	}
	e.getData = A;
})), t1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.default = class extends Error {
		constructor(e) {
			super(`validation failed`), this.errors = e, this.ajv = this.validation = !0;
		}
	};
})), n1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = __();
	e.default = class extends Error {
		constructor(e, n, r, i) {
			super(i || `can't resolve reference ${r} from id ${n}`), this.missingRef = (0, t.resolveUrl)(e, n, r), this.missingSchema = (0, t.normalizeId)((0, t.getFullPath)(e, this.missingRef));
		}
	};
})), r1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.resolveSchema = e.getCompilingSchema = e.resolveRef = e.compileSchema = e.SchemaEnv = void 0;
	let t = Q(), n = t1(), r = a_(), i = __(), a = $(), o = e1();
	var s = class {
		constructor(e) {
			this.refs = {}, this.dynamicAnchors = {};
			let t;
			typeof e.schema == `object` && (t = e.schema), this.schema = e.schema, this.schemaId = e.schemaId, this.root = e.root || this, this.baseId = e.baseId ?? (0, i.normalizeId)(t?.[e.schemaId || `$id`]), this.schemaPath = e.schemaPath, this.localRefs = e.localRefs, this.meta = e.meta, this.$async = t?.$async, this.refs = {};
		}
	};
	function c(e) {
		let a = u.call(this, e);
		if (a) return a;
		let s = (0, i.getFullPath)(this.opts.uriResolver, e.root.baseId), { es5: c, lines: l } = this.opts.code, { ownProperties: d } = this.opts, f = new t.CodeGen(this.scope, {
			es5: c,
			lines: l,
			ownProperties: d
		}), p;
		e.$async && (p = f.scopeValue(`Error`, {
			ref: n.default,
			code: (0, t._)`require("ajv/dist/runtime/validation_error").default`
		}));
		let m = f.scopeName(`validate`);
		e.validateName = m;
		let h = {
			gen: f,
			allErrors: this.opts.allErrors,
			data: r.default.data,
			parentData: r.default.parentData,
			parentDataProperty: r.default.parentDataProperty,
			dataNames: [r.default.data],
			dataPathArr: [t.nil],
			dataLevel: 0,
			dataTypes: [],
			definedProperties: /* @__PURE__ */ new Set(),
			topSchemaRef: f.scopeValue(`schema`, this.opts.code.source === !0 ? {
				ref: e.schema,
				code: (0, t.stringify)(e.schema)
			} : { ref: e.schema }),
			validateName: m,
			ValidationError: p,
			schema: e.schema,
			schemaEnv: e,
			rootId: s,
			baseId: e.baseId || s,
			schemaPath: t.nil,
			errSchemaPath: e.schemaPath || (this.opts.jtd ? `` : `#`),
			errorPath: (0, t._)`""`,
			opts: this.opts,
			self: this
		}, g;
		try {
			this._compilations.add(e), (0, o.validateFunctionCode)(h), f.optimize(this.opts.code.optimize);
			let n = f.toString();
			g = `${f.scopeRefs(r.default.scope)}return ${n}`, this.opts.code.process && (g = this.opts.code.process(g, e));
			let i = Function(`${r.default.self}`, `${r.default.scope}`, g)(this, this.scope.get());
			if (this.scope.value(m, { ref: i }), i.errors = null, i.schema = e.schema, i.schemaEnv = e, e.$async && (i.$async = !0), this.opts.code.source === !0 && (i.source = {
				validateName: m,
				validateCode: n,
				scopeValues: f._values
			}), this.opts.unevaluated) {
				let { props: e, items: n } = h;
				i.evaluated = {
					props: e instanceof t.Name ? void 0 : e,
					items: n instanceof t.Name ? void 0 : n,
					dynamicProps: e instanceof t.Name,
					dynamicItems: n instanceof t.Name
				}, i.source && (i.source.evaluated = (0, t.stringify)(i.evaluated));
			}
			return e.validate = i, e;
		} catch (t) {
			throw delete e.validate, delete e.validateName, g && this.logger.error(`Error compiling schema, function code:`, g), t;
		} finally {
			this._compilations.delete(e);
		}
	}
	function l(e) {
		return (0, i.inlineRef)(e.schema, this.opts.inlineRefs) ? e.schema : e.validate ? e : c.call(this, e);
	}
	function u(e) {
		for (let t of this._compilations) if (d(t, e)) return t;
	}
	function d(e, t) {
		return e.schema === t.schema && e.root === t.root && e.baseId === t.baseId;
	}
	function f(e, t) {
		let n;
		for (; typeof (n = this.refs[t]) == `string`;) t = n;
		return n || this.schemas[t] || p.call(this, e, t);
	}
	function p(e, t) {
		let n = this.opts.uriResolver.parse(t), r = (0, i._getFullPath)(this.opts.uriResolver, n), a = (0, i.getFullPath)(this.opts.uriResolver, e.baseId, void 0);
		if (Object.keys(e.schema).length > 0 && r === a) return h.call(this, n, e);
		let o = (0, i.normalizeId)(r), l = this.refs[o] || this.schemas[o];
		if (typeof l == `string`) {
			let t = p.call(this, e, l);
			return typeof t?.schema == `object` ? h.call(this, n, t) : void 0;
		}
		if (typeof l?.schema == `object`) {
			if (l.validate || c.call(this, l), o === (0, i.normalizeId)(t)) {
				let { schema: t } = l, { schemaId: n } = this.opts, r = t[n];
				return r && (a = (0, i.resolveUrl)(this.opts.uriResolver, a, r)), new s({
					schema: t,
					schemaId: n,
					root: e,
					baseId: a
				});
			}
			return h.call(this, n, l);
		}
	}
	e.SchemaEnv = s, e.compileSchema = c, e.resolveRef = function(e, t, n) {
		n = (0, i.resolveUrl)(this.opts.uriResolver, t, n);
		let r = e.refs[n];
		if (r) return r;
		let a = f.call(this, e, n);
		if (a === void 0) {
			let r = e.localRefs?.[n], { schemaId: i } = this.opts;
			r && (a = new s({
				schema: r,
				schemaId: i,
				root: e,
				baseId: t
			}));
		}
		if (a !== void 0) return e.refs[n] = l.call(this, a);
	}, e.getCompilingSchema = u, e.resolveSchema = p;
	let m = /* @__PURE__ */ new Set([
		`properties`,
		`patternProperties`,
		`enum`,
		`dependencies`,
		`definitions`
	]);
	function h(e, { baseId: t, schema: n, root: r }) {
		if (e.fragment?.[0] !== `/`) return;
		for (let r of e.fragment.slice(1).split(`/`)) {
			if (typeof n == `boolean`) return;
			let e = n[(0, a.unescapeFragment)(r)];
			if (e === void 0) return;
			n = e;
			let o = typeof n == `object` && n[this.opts.schemaId];
			!m.has(r) && o && (t = (0, i.resolveUrl)(this.opts.uriResolver, t, o));
		}
		let o;
		if (typeof n != `boolean` && n.$ref && !(0, a.schemaHasRulesButRef)(n, this.RULES)) {
			let e = (0, i.resolveUrl)(this.opts.uriResolver, t, n.$ref);
			o = p.call(this, r, e);
		}
		let { schemaId: c } = this.opts;
		if ((o ||= new s({
			schema: n,
			schemaId: c,
			root: r,
			baseId: t
		})).schema !== o.root.schema) return o;
	}
})), i1 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$id: `https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#`,
		description: `Meta-schema for $data reference (JSON AnySchema extension proposal)`,
		type: `object`,
		required: [`$data`],
		properties: { $data: {
			type: `string`,
			anyOf: [{ format: `relative-json-pointer` }, { format: `json-pointer` }]
		} },
		additionalProperties: !1
	};
})), a1 = /* @__PURE__ */ e(((e, t) => {
	let n = RegExp.prototype.test.bind(/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/iu), r = RegExp.prototype.test.bind(/^(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/u), i = RegExp.prototype.test.bind(/^\d*$/u), a = RegExp.prototype.test.bind(/^[\da-f]{2}$/iu), o = RegExp.prototype.test.bind(/^[\da-z\-._~]$/iu), s = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:@/]$/u), c = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:@/?]$/u), l = RegExp.prototype.test.bind(/^[A-Za-z0-9\-._~!$&'()*+,;=:]$/u), u = Array(256);
	{
		let e = `0123456789ABCDEF`;
		for (let t = 0; t < 256; t++) u[t] = `%` + e[t >> 4] + e[t & 15];
	}
	function d(e) {
		return e < 2048 ? u[192 | e >> 6] + u[128 | e & 63] : e < 65536 ? u[224 | e >> 12] + u[128 | e >> 6 & 63] + u[128 | e & 63] : u[240 | e >> 18] + u[128 | e >> 12 & 63] + u[128 | e >> 6 & 63] + u[128 | e & 63];
	}
	let f = RegExp.prototype.test.bind(/^[\dA-Fa-f]{1,4}$/), p = RegExp.prototype.test.bind(/^[vV][\dA-Fa-f]+\.[A-Za-z\d\-._~!$&'()*+,;=:]+$/), m = RegExp.prototype.test.bind(/^[A-Za-z\d\-._~]$/), h = RegExp.prototype.test.bind(/[^!"$&'()*+,\-.;=_`a-z{}~]/u);
	function g(e) {
		let t = -1, n = 0, r = -1, i = 0;
		for (let a = 0; a < e.length; a++) e[a] === `0` ? (r === -1 && (r = a), ++i > n && (n = i, t = r)) : (r = -1, i = 0);
		if (n < 2) return e.join(`:`);
		let a = e.slice(0, t).join(`:`), o = e.slice(t + n).join(`:`);
		return a + `::` + o;
	}
	function _(e) {
		let t = e[0] === `[` && e[e.length - 1] === `]`;
		if ((e[0] === `[` || e[e.length - 1] === `]`) && !t) return {
			host: e,
			isIPV6: !1,
			error: !0
		};
		let n = t ? e.slice(1, -1) : e;
		if (t && p(n)) return n = n.toLowerCase(), {
			host: `[${n}]`,
			escapedHost: n,
			isIPV6: !1,
			isIPVFuture: !0
		};
		if (function(e, t) {
			let n = 0;
			for (let r = 0; r < e.length; r++) e[r] === t && n++;
			return n;
		}(n, `:`) < 2) return {
			host: e,
			isIPV6: !1,
			error: t
		};
		let i = ``, o = n.indexOf(`%`);
		if (o !== -1) {
			let t = n.slice(o, o + 3).toLowerCase() === `%25` ? 3 : 1;
			if (i = n.slice(o + t), !function(e) {
				if (e.length === 0) return !1;
				for (let t = 0; t < e.length; t++) if (!m(e[t])) {
					if (e[t] === `%` && t + 2 < e.length && a(e.slice(t + 1, t + 3))) t += 2;
					else return !1;
				}
				return !0;
			}(i)) return {
				host: e,
				isIPV6: !1,
				error: !0
			};
			n = n.slice(0, o);
		}
		let s = function(e) {
			let t = e.indexOf(`::`);
			if (t !== -1 && e.indexOf(`::`, t + 1) !== -1) return;
			let n = t === -1 ? e.split(`:`) : e.slice(0, t).split(`:`), i = t === -1 ? [] : e.slice(t + 2).split(`:`);
			t !== -1 && (n.length === 1 && n[0] === `` && (n.length = 0), i.length === 1 && i[0] === `` && (i.length = 0));
			let a = n.concat(i), o = 0;
			for (let e = 0; e < a.length; e++) {
				let n = a[e];
				if (n === ``) return;
				if (n.indexOf(`.`) !== -1) {
					if (e !== a.length - 1 || t !== -1 && i.length === 0 || !r(n)) return;
					o += 2;
				} else {
					if (!f(n)) return;
					a[e] = parseInt(n, 16).toString(16), o++;
				}
			}
			if (t === -1) return o === 8 ? g(a) : void 0;
			if (o >= 8) return;
			let s = a.slice(0, n.length);
			for (let e = o; e < 8; e++) s.push(`0`);
			for (let e = n.length; e < a.length; e++) s.push(a[e]);
			return g(s);
		}(n);
		return s === void 0 ? {
			host: e,
			isIPV6: !1,
			error: !0
		} : {
			host: s + (i ? `%` + i : ``),
			escapedHost: s + (i ? `%25` + i : ``),
			isIPV6: !0
		};
	}
	function v(e) {
		let t = e, n = [], r = -1, i = 0;
		for (; i = t.length;) {
			if (i === 1) {
				if (t === `.`) break;
				t === `/` ? n.push(`/`) : n.push(t);
				break;
			}
			if (i === 2) {
				if (t[0] === `.`) {
					if (t[1] === `.`) break;
					if (t[1] === `/`) {
						t = t.slice(2);
						continue;
					}
				} else if (t[0] === `/` && (t[1] === `.` || t[1] === `/`)) {
					n.push(`/`);
					break;
				}
			} else if (i === 3 && t === `/..`) {
				n.length !== 0 && n.pop(), n.push(`/`);
				break;
			}
			if (t[0] === `.`) {
				if (t[1] === `.`) {
					if (t[2] === `/`) {
						t = t.slice(3);
						continue;
					}
				} else if (t[1] === `/`) {
					t = t.slice(2);
					continue;
				}
			} else if (t[0] === `/` && t[1] === `.`) {
				if (t[2] === `/`) {
					t = t.slice(2);
					continue;
				}
				if (t[2] === `.` && t[3] === `/`) {
					t = t.slice(3), n.length !== 0 && n.pop();
					continue;
				}
			}
			if ((r = t.indexOf(`/`, 1)) === -1) {
				n.push(t);
				break;
			}
			n.push(t.slice(0, r)), t = t.slice(r);
		}
		return n.join(``);
	}
	let y = {
		"@": `%40`,
		"/": `%2F`,
		"?": `%3F`,
		"#": `%23`,
		":": `%3A`
	}, b = /[@/?#:]/g, x = /[@/?#]/g;
	function S(e, t) {
		let n = t ? x : b;
		return n.lastIndex = 0, e.replace(n, (e) => y[e]);
	}
	function C(e, t = !1) {
		if (e.indexOf(`%`) === -1) return e;
		let n = ``;
		for (let r = 0; r < e.length; r++) {
			if (e[r] === `%` && r + 2 < e.length) {
				let i = e.slice(r + 1, r + 3);
				if (a(i)) {
					let e = i.toUpperCase(), a = String.fromCharCode(parseInt(e, 16));
					t && o(a) ? n += a : n += `%` + e, r += 2;
					continue;
				}
			}
			n += e[r];
		}
		return n;
	}
	function w(e, t) {
		let n = ``;
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (i === `%` && r + 2 < e.length) {
				let t = e.slice(r + 1, r + 3);
				if (a(t)) {
					n += `%` + t.toUpperCase(), r += 2;
					continue;
				}
			}
			if (t(i)) n += i;
			else {
				let t = e.charCodeAt(r);
				if (t < 128) n += u[t];
				else if (t < 55296 || t > 57343) n += d(t);
				else if (t <= 56319 && r + 1 < e.length) {
					let i = e.charCodeAt(r + 1);
					i >= 56320 && i <= 57343 ? (n += d(65536 + (t - 55296 << 10) + (i - 56320)), r++) : n += d(65533);
				} else n += d(65533);
			}
		}
		return n;
	}
	function T(e) {
		return w(e, l);
	}
	function E(e) {
		return e >= 48 && e <= 57 || e >= 65 && e <= 90 || e >= 97 && e <= 122 || e === 42 || e === 43 || e === 45 || e === 46 || e === 47 || e === 64 || e === 95;
	}
	t.exports = {
		nonSimpleDomain: h,
		recomposeAuthority: function(e) {
			let t = [];
			if (e.userinfo !== void 0 && (t.push(T(e.userinfo)), t.push(`@`)), e.host !== void 0) {
				let n = e.host;
				if (!r(n)) {
					let e = _(n);
					e.isIPV6 !== !0 && e.isIPVFuture !== !0 && (n = C(n, !0), e = _(n)), n = e.isIPV6 === !0 || e.isIPVFuture === !0 ? `[${e.escapedHost}]` : S(n, !1);
				}
				t.push(n);
			}
			if (typeof e.port == `number` || typeof e.port == `string`) {
				let n = String(e.port);
				if (!i(n)) throw TypeError(`URI port is malformed.`);
				t.push(`:`), t.push(n);
			}
			return t.length ? t.join(``) : void 0;
		},
		reescapeHostDelimiters: S,
		normalizePercentEncoding: C,
		normalizePathEncoding: function(e) {
			let t = ``;
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				if (r === `%` && n + 2 < e.length) {
					let r = e.slice(n + 1, n + 3);
					if (a(r)) {
						let e = r.toUpperCase(), i = String.fromCharCode(parseInt(e, 16));
						i !== `.` && o(i) ? t += i : t += `%` + e, n += 2;
						continue;
					}
				}
				if (s(r)) t += r;
				else {
					let i = e.charCodeAt(n);
					if (i < 128) t += E(i) ? r : u[i];
					else if (i < 55296 || i > 57343) t += d(i);
					else if (i <= 56319 && n + 1 < e.length) {
						let r = e.charCodeAt(n + 1);
						r >= 56320 && r <= 57343 ? (t += d(65536 + (i - 55296 << 10) + (r - 56320)), n++) : t += d(65533);
					} else t += d(65533);
				}
			}
			return t;
		},
		serializePathEncoding: function(e, t = !1) {
			let n = ``, r = t && e[0] !== `/`;
			for (let t = 0; t < e.length; t++) {
				let i = e[t];
				if (i === `%` && t + 2 < e.length) {
					let r = e.slice(t + 1, t + 3);
					if (a(r)) {
						n += `%` + r.toUpperCase(), t += 2;
						continue;
					}
				}
				if (i === `/` && (r = !1), s(i) && (i !== `:` || !r)) n += i;
				else {
					let r = e.charCodeAt(t);
					if (r < 128) n += u[r];
					else if (r < 55296 || r > 57343) n += d(r);
					else if (r <= 56319 && t + 1 < e.length) {
						let i = e.charCodeAt(t + 1);
						i >= 56320 && i <= 57343 ? (n += d(65536 + (r - 55296 << 10) + (i - 56320)), t++) : n += d(65533);
					} else n += d(65533);
				}
			}
			return n;
		},
		normalizeQueryFragmentEncoding: function(e) {
			let t = ``;
			for (let n = 0; n < e.length; n++) {
				let r = e[n];
				if (r === `%` && n + 2 < e.length) {
					let r = e.slice(n + 1, n + 3);
					if (a(r)) {
						let e = r.toUpperCase(), i = String.fromCharCode(parseInt(e, 16));
						o(i) ? t += i : t += `%` + e, n += 2;
						continue;
					}
				}
				if (c(r)) t += r;
				else {
					let i = e.charCodeAt(n);
					if (i < 128) t += E(i) ? r : u[i];
					else if (i < 55296 || i > 57343) t += d(i);
					else if (i <= 56319 && n + 1 < e.length) {
						let r = e.charCodeAt(n + 1);
						r >= 56320 && r <= 57343 ? (t += d(65536 + (i - 55296 << 10) + (r - 56320)), n++) : t += d(65533);
					} else t += d(65533);
				}
			}
			return t;
		},
		encodeUserinfo: T,
		encodeQuery: function(e) {
			return w(e, c);
		},
		encodeFragment: function(e) {
			return w(e, c);
		},
		escapePreservingEscapes: function(e) {
			let t = ``;
			for (let n = 0; n < e.length; n++) {
				if (e[n] === `%` && n + 2 < e.length) {
					let r = e.slice(n + 1, n + 3);
					if (a(r)) {
						t += `%` + r.toUpperCase(), n += 2;
						continue;
					}
				}
				t += escape(e[n]);
			}
			return t;
		},
		removeDotSegments: v,
		removeDotSegmentsRelative: function(e) {
			if (e === `` || e[0] === `/`) return v(e);
			let t = e.split(`/`), n = t.length - 1, r = [], i = !1;
			for (let e = 0; e <= n; e++) {
				let a = t[e];
				a === `.` || a === `..` ? (a === `..` && (r.length !== 0 && r[r.length - 1] !== `..` ? r.pop() : r.push(`..`)), i = e === n) : r.push(a);
			}
			return i && r[r.length - 1] !== `..` && r.push(``), (r.length === 0 || r[0] === `` || r[0].includes(`:`)) && r.unshift(`.`), r.join(`/`);
		},
		isIPv4: r,
		isUUID: n,
		normalizeIPv6: _,
		stringArrayToHexStripped: function(e) {
			let t = ``, n = 0, r = 0;
			for (r = 0; r < e.length; r++) if ((n = e[r].charCodeAt(0)) !== 48) {
				if (!(n >= 48 && n <= 57 || n >= 65 && n <= 70 || n >= 97 && n <= 102)) return ``;
				t += e[r];
				break;
			}
			for (r += 1; r < e.length; r++) {
				if (!((n = e[r].charCodeAt(0)) >= 48 && n <= 57 || n >= 65 && n <= 70 || n >= 97 && n <= 102)) return ``;
				t += e[r];
			}
			return t;
		}
	};
})), o1 = /* @__PURE__ */ e(((e, t) => {
	let { isUUID: n } = a1(), r = /^([\da-z][\d\-a-z]{0,31}):((?:[\w!$'()*+,\-./:;=@]|%[\da-f]{2})+)$/iu, i = [
		`http`,
		`https`,
		`ws`,
		`wss`,
		`urn`,
		`urn:uuid`
	];
	function a(e) {
		return e.secure === !0 ? !0 : e.secure === !1 ? !1 : e.scheme ? e.scheme.length === 3 && (e.scheme[0] === `w` || e.scheme[0] === `W`) && (e.scheme[1] === `s` || e.scheme[1] === `S`) && (e.scheme[2] === `s` || e.scheme[2] === `S`) : !1;
	}
	function o(e) {
		return e.host || (e.error = e.error || `HTTP URIs must have a host.`), e;
	}
	function s(e) {
		let t = String(e.scheme).toLowerCase() === `https`;
		return (e.port === (t ? 443 : 80) || e.port === ``) && (e.port = void 0), e.path ||= `/`, e;
	}
	let c = {
		scheme: `http`,
		domainHost: !0,
		parse: o,
		serialize: s
	}, l = {
		scheme: `https`,
		domainHost: c.domainHost,
		parse: o,
		serialize: s
	}, u = {
		scheme: `ws`,
		domainHost: !0,
		parse: function(e) {
			return e.secure = a(e), e.resourceName = (e.path || `/`) + (e.query ? `?` + e.query : ``), e.path = void 0, e.query = void 0, e;
		},
		serialize: function(e) {
			if ((e.port === (a(e) ? 443 : 80) || e.port === ``) && (e.port = void 0), typeof e.secure == `boolean` && (e.scheme = e.secure ? `wss` : `ws`, e.secure = void 0), e.resourceName) {
				let t = e.resourceName.indexOf(`?`), n = t === -1 ? e.resourceName : e.resourceName.slice(0, t);
				e.path = n && n !== `/` ? n : void 0, e.query = t === -1 ? void 0 : e.resourceName.slice(t + 1), e.resourceName = void 0;
			}
			return e.fragment = void 0, e;
		}
	}, d = {
		http: c,
		https: l,
		ws: u,
		wss: {
			scheme: `wss`,
			domainHost: u.domainHost,
			parse: u.parse,
			serialize: u.serialize
		},
		urn: {
			scheme: `urn`,
			parse: function(e, t) {
				if (!e.path) return e.error = `URN can not be parsed`, e;
				let n = e.path.match(r);
				if (n && n[0] === e.path) {
					let r = t.scheme || e.scheme || `urn`;
					e.nid = n[1].toLowerCase(), e.nss = n[2];
					let i = f(`${r}:${t.nid || e.nid}`);
					e.path = void 0, i && (e = i.parse(e, t));
				} else e.error = e.error || `URN can not be parsed.`;
				return e;
			},
			serialize: function(e, t) {
				if (e.nid === void 0) throw Error(`URN without nid cannot be serialized`);
				let n = t.scheme || e.scheme || `urn`, r = e.nid.toLowerCase(), i = f(`${n}:${t.nid || r}`);
				i && (e = i.serialize(e, t));
				let a = e, o = e.nss;
				return a.path = `${r || t.nid}:${o}`, t.skipEscape = !0, a;
			},
			skipNormalize: !0
		},
		"urn:uuid": {
			scheme: `urn:uuid`,
			parse: function(e, t) {
				return e.uuid = e.nss, e.nss = void 0, t.tolerant || e.uuid && n(e.uuid) || (e.error = e.error || `UUID is not valid.`), e;
			},
			serialize: function(e) {
				return e.nss = (e.uuid || ``).toLowerCase(), e;
			},
			skipNormalize: !0
		}
	};
	function f(e) {
		return e && (d[e] || d[e.toLowerCase()]) || void 0;
	}
	Object.setPrototypeOf(d, null), t.exports = {
		wsIsSecure: a,
		SCHEMES: d,
		isValidSchemeName: function(e) {
			return i.indexOf(e) !== -1;
		},
		getSchemeHandler: f
	};
})), s1 = /* @__PURE__ */ e(((e, t) => {
	let { normalizeIPv6: n, removeDotSegments: r, removeDotSegmentsRelative: i, recomposeAuthority: a, normalizePercentEncoding: o, normalizePathEncoding: s, serializePathEncoding: c, normalizeQueryFragmentEncoding: l, encodeQuery: u, encodeFragment: d, reescapeHostDelimiters: f, isIPv4: p, nonSimpleDomain: m } = a1(), { SCHEMES: h, getSchemeHandler: g } = o1(), _ = /^[A-Za-z][A-Za-z0-9+.-]*$/u, v = `URI scheme is malformed.`, y = `URI host is malformed.`, b = /[\0-\x20"#/:<>?@[\\\]^`{|}\x7F]/u;
	function x(e) {
		let t = String(e);
		if (!_.test(t)) throw TypeError(v);
		return t;
	}
	function S(e, t, n, a) {
		let o = {};
		if (a || (e = M(C(e, n), n), t = M(C(t, n), n)), !(n ||= {}).tolerant && t.scheme) o.scheme = t.scheme, o.userinfo = t.userinfo, o.host = t.host, o.port = t.port, o.path = r(t.path || ``), o.query = t.query;
		else {
			if (t.userinfo !== void 0 || t.host !== void 0 || t.port !== void 0) o.userinfo = t.userinfo, o.host = t.host, o.port = t.port, o.path = r(t.path || ``), o.query = t.query;
			else {
				if (!t.path) o.path = e.path, o.query = t.query === void 0 ? e.query : t.query;
				else {
					if (t.path[0] === `/`) o.path = r(t.path);
					else {
						let n = e.userinfo !== void 0 || e.host !== void 0 || e.port !== void 0;
						o.path = n && !e.path ? `/` + t.path : e.path ? e.path.slice(0, e.path.lastIndexOf(`/`) + 1) + t.path : t.path, o.path = e.scheme === void 0 && !n && o.path[0] !== `/` ? i(o.path) : r(o.path);
					}
					o.query = t.query;
				}
				o.userinfo = e.userinfo, o.host = e.host, o.port = e.port;
			}
			o.scheme = e.scheme;
		}
		return o.fragment = t.fragment, o;
	}
	function C(e, t) {
		let n = {
			host: e.host,
			scheme: e.scheme,
			userinfo: e.userinfo,
			port: e.port,
			path: e.path,
			query: e.query,
			nid: e.nid,
			nss: e.nss,
			uuid: e.uuid,
			fragment: e.fragment,
			reference: e.reference,
			resourceName: e.resourceName,
			secure: e.secure,
			error: ``
		}, s = Object.assign({}, t), l = [];
		n.scheme &&= x(n.scheme);
		let f = g(s.scheme || n.scheme);
		f && f.serialize && f.serialize(n, s);
		let p = n.userinfo !== void 0 || n.host !== void 0 || n.port !== void 0, m = (n.scheme === void 0 || s.reference === `suffix`) && !p, h = !s.skipEscape && m;
		n.path !== void 0 && (n.path = s.skipEscape ? o(n.path) : c(n.path, h)), s.reference !== `suffix` && n.scheme && (n.scheme = x(n.scheme), l.push(n.scheme, `:`));
		let _ = a(n);
		if (_ !== void 0 && (s.reference !== `suffix` && l.push(`//`), l.push(_), n.path && n.path[0] !== `/` && l.push(`/`)), n.path !== void 0) {
			let e = n.path;
			s.absolutePath || f && f.absolutePath || (e = m && e[0] !== `/` ? i(e) : r(e)), m && (e = c(e, !0)), _ === void 0 && e[0] === `/` && e[1] === `/` && (e = `/%2F` + e.slice(2)), l.push(e);
		}
		return n.query !== void 0 && l.push(`?`, u(n.query)), n.fragment !== void 0 && l.push(`#`, d(n.fragment)), l.join(``);
	}
	let w = /^(?:([^#/:?]+):)?(?:\/\/((?:([^#/?@]*)@)?(\[[^#/?\]]+\]|[^#/:?]*)(?::(\d*))?))?([^#?]*)(?:\?([^#]*))?(?:#((?:.|[\n\r])*))?/u, T = /^(?:[^#/:?]+:)?\/\/([^/?#]*)/, E = /^(?:[^#/:?]+:)?([/\\\t\n\r]*)/;
	function D(e) {
		if (e === void 0) return !1;
		let t = e.indexOf(`%`);
		for (; t !== -1;) {
			if (t + 2 >= e.length || !/^[\da-f]{2}$/iu.test(e.slice(t + 1, t + 3))) return !0;
			t = e.indexOf(`%`, t + 3);
		}
		return !1;
	}
	function O(e) {
		return e[0] === `[` && e[e.length - 1] === `]`;
	}
	function k(e, t, n, r) {
		if (A(e, t, n, r)) return e.error = e.error || y, !0;
		if (!t.unicodeSupport && (!n || !n.unicodeSupport) && e.host && !O(e.host) && (t.domainHost || n && n.domainHost) && r === !1 && m(e.host)) {
			let t;
			try {
				t = new URL(`http://` + e.host);
			} catch (t) {
				return e.error = e.error || `Host's domain name can not be converted to ASCII: ` + t, !0;
			}
			if (!function(e) {
				return e.username === `` && e.password === `` && e.port === `` && e.pathname === `/` && e.search === `` && e.hash === `` && e.hostname !== ``;
			}(t)) return e.error = e.error || y, !0;
			e.host = t.hostname;
		}
		return !1;
	}
	function A(e, t, n, r) {
		return !!(e.host && r === !1 && !O(e.host) && (t.domainHost || n && n.domainHost) && b.test(e.host));
	}
	function j(e, t) {
		let r = Object.assign({}, t), i = {
			scheme: void 0,
			userinfo: void 0,
			host: ``,
			port: void 0,
			path: ``,
			query: void 0,
			fragment: void 0
		}, a = !1, c = !1, u = !1, d = !1, m = !1, b = !1, x = !1;
		r.reference === `suffix` && (e = r.scheme ? r.scheme + `:` + e : `//` + e);
		let S = e.match(T);
		S !== null && S[1].indexOf(`\\`) !== -1 && (i.error = `URI authority must not contain a literal backslash.`, a = !0);
		let C = e.match(E);
		if (C !== null) {
			let e = C[1], t = e.replace(/[\t\n\r]/g, ``);
			t.length >= 2 && (t.slice(0, 2) === `//` ? e.length !== t.length && (i.error = i.error || `URI authority introducer must not contain whitespace.`, a = !0) : (i.error = i.error || `URI authority must not contain a literal backslash.`, a = !0));
		}
		let A = e.match(w);
		if (A) {
			i.scheme = A[1], i.userinfo = A[3], i.host = A[4], i.port = parseInt(A[5], 10), i.path = A[6] || ``, i.query = A[7], i.fragment = A[8], i.scheme !== void 0 && (_.test(i.scheme) ? i.scheme = i.scheme.toLowerCase() : (i.error = i.error || v, b = !0)), (c = function(e) {
				let t = e[4];
				return D(e[3]) || t !== void 0 && !O(t) && D(t) || D(e[6]) || D(e[7]) || D(e[8]);
			}(A)) && (i.error = i.error || `URI contains malformed percent-encoding.`), isNaN(i.port) && (i.port = A[5]);
			let t = function(e, t) {
				if (t[2] !== void 0 && e.path && e.path[0] !== `/`) return `URI path must start with "/" when authority is present.`;
				if (typeof e.port == `number` && (e.port < 0 || e.port > 65535)) return `URI port is malformed.`;
			}(i, A);
			if (t !== void 0 && (i.error = i.error || t, a = !0), i.host) {
				if (p(i.host) === !1) {
					let e = O(i.host), t = i.host.indexOf(`[`) !== -1 || i.host.indexOf(`]`) !== -1, r = n(i.host);
					x = r.isIPV6 || r.isIPVFuture === !0, m = t && (!e || r.error === !0), i.host = x ? r.host : r.host.toLowerCase(), m && (i.error = i.error || y, a = !0);
				} else x = !0;
			}
			i.reference = i.scheme === void 0 && i.userinfo === void 0 && i.host === void 0 && i.port === void 0 && i.query === void 0 && !i.path ? `same-document` : i.scheme === void 0 ? `relative` : i.fragment === void 0 ? `absolute` : `uri`, r.reference && r.reference !== `suffix` && r.reference !== i.reference && (i.error = i.error || `URI is not a ` + r.reference + ` reference.`);
			let S = g(r.scheme || i.scheme);
			if (m || (d = k(i, r, S, x)), e.indexOf(`%`) !== -1 && i.host !== void 0 && !m) {
				let e = x ? i.host : o(i.host, !0);
				x || (e = o(e.toLowerCase())), i.host = x || r.scheme !== `null` ? f(e, x) : e;
			}
			(!S || S && !S.skipNormalize) && (i.path &&= s(i.path), i.query &&= l(i.query), i.fragment &&= l(i.fragment)), S && S.parse && (S.parse(i, r), S === h.urn && i.nid === void 0 && (u = !0));
		} else i.error = i.error || `URI can not be parsed.`;
		return {
			parsed: i,
			malformedAuthorityOrPort: a,
			malformedPercentEncoding: c,
			malformedSchemeSpecific: u,
			malformedHost: d,
			malformedScheme: b
		};
	}
	function M(e, t) {
		return j(e, t).parsed;
	}
	function ee(e, t) {
		let { parsed: n, malformedAuthorityOrPort: r, malformedPercentEncoding: i, malformedSchemeSpecific: a, malformedHost: o, malformedScheme: s } = j(e, t);
		return {
			normalized: r || i || a || o || s ? e : C(n, t),
			malformedAuthorityOrPort: r,
			malformedPercentEncoding: i,
			malformedSchemeSpecific: a,
			malformedHost: o,
			malformedScheme: s
		};
	}
	function te(e, t) {
		if (typeof e != `string` && typeof e != `object`) return;
		let n;
		try {
			n = typeof e == `string` ? e : C(e, t);
		} catch {
			return;
		}
		let { normalized: r, malformedAuthorityOrPort: i, malformedPercentEncoding: a, malformedSchemeSpecific: o, malformedHost: s, malformedScheme: c } = ee(n, t);
		return i || a || o || s || c ? void 0 : r;
	}
	let ne = {
		SCHEMES: h,
		normalize: function(e, t) {
			return typeof e == `string` ? e = function(e, t) {
				return ee(e, t).normalized;
			}(e, t) : typeof e == `object` && (e = M(C(e, t), t)), e;
		},
		resolve: function(e, t, r) {
			let i = r ? Object.assign({ scheme: `null` }, r) : { scheme: `null` }, { parsed: a, malformedAuthorityOrPort: o, malformedPercentEncoding: s, malformedSchemeSpecific: c, malformedHost: l, malformedScheme: u } = j(e, i), { parsed: d, malformedAuthorityOrPort: f, malformedPercentEncoding: m, malformedSchemeSpecific: h, malformedHost: _, malformedScheme: v } = j(t, i);
			if (o || f || s || m || c || h || l || _ || u || v) throw Error(a.error || d.error || `URI is malformed.`);
			let b = S(a, d, i, !0), x = g(r && r.scheme || b.scheme), w = b.host, T = w !== void 0 && w !== `` && (p(w) || n(w).isIPV6);
			if (A(b, r || {}, x, T)) throw Error(y);
			k(b, r || {}, x, T);
			let E = w && w.indexOf(`%`) !== -1 && !/\P{ASCII}/u.test(w);
			if (b.error && !E) throw Error(b.error);
			return i.skipEscape = !0, C(b, i);
		},
		resolveComponent: S,
		equal: function(e, t, n) {
			let r = te(e, n), i = te(t, n);
			return r !== void 0 && i !== void 0 && r === i;
		},
		serialize: C,
		parse: M
	};
	t.exports = ne, t.exports.default = ne, t.exports.fastUri = ne;
})), c1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = s1();
	t.code = `require("ajv/dist/runtime/uri").default`, e.default = t;
})), l1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = void 0;
	var t = e1();
	Object.defineProperty(e, "KeywordCxt", {
		enumerable: !0,
		get: function() {
			return t.KeywordCxt;
		}
	});
	var n = Q();
	Object.defineProperty(e, "_", {
		enumerable: !0,
		get: function() {
			return n._;
		}
	}), Object.defineProperty(e, "str", {
		enumerable: !0,
		get: function() {
			return n.str;
		}
	}), Object.defineProperty(e, "stringify", {
		enumerable: !0,
		get: function() {
			return n.stringify;
		}
	}), Object.defineProperty(e, "nil", {
		enumerable: !0,
		get: function() {
			return n.nil;
		}
	}), Object.defineProperty(e, "Name", {
		enumerable: !0,
		get: function() {
			return n.Name;
		}
	}), Object.defineProperty(e, "CodeGen", {
		enumerable: !0,
		get: function() {
			return n.CodeGen;
		}
	});
	let r = t1(), i = n1(), a = c_(), o = r1(), s = Q(), c = __(), l = u_(), u = $(), d = i1(), f = c1(), p = (e, t) => new RegExp(e, t);
	p.code = `new RegExp`;
	let m = [
		`removeAdditional`,
		`useDefaults`,
		`coerceTypes`
	], h = /* @__PURE__ */ new Set([
		`validate`,
		`serialize`,
		`parse`,
		`wrapper`,
		`root`,
		`schema`,
		`keyword`,
		`pattern`,
		`formats`,
		`validate$data`,
		`func`,
		`obj`,
		`Error`
	]), g = {
		errorDataPath: ``,
		format: "`validateFormats: false` can be used instead.",
		nullable: `"nullable" keyword is supported by default.`,
		jsonPointers: `Deprecated jsPropertySyntax can be used instead.`,
		extendRefs: `Deprecated ignoreKeywordsWithRef can be used instead.`,
		missingRefs: `Pass empty schema with $id that should be ignored to ajv.addSchema.`,
		processCode: "Use option `code: {process: (code, schemaEnv: object) => string}`",
		sourceCode: "Use option `code: {source: true}`",
		strictDefaults: "It is default now, see option `strict`.",
		strictKeywords: "It is default now, see option `strict`.",
		uniqueItems: `"uniqueItems" keyword is always validated.`,
		unknownFormats: "Disable strict mode or pass `true` to `ajv.addFormat` (or `formats` option).",
		cache: `Map is used as cache, schema object as key.`,
		serialize: `Map is used as cache, schema object as key.`,
		ajvErrors: `It is default now.`
	}, _ = {
		ignoreKeywordsWithRef: ``,
		jsPropertySyntax: ``,
		unicode: `"minLength"/"maxLength" account for unicode characters by default.`
	};
	var v = class {
		constructor(e = {}) {
			this.schemas = {}, this.refs = {}, this.formats = {}, this._compilations = /* @__PURE__ */ new Set(), this._loading = {}, this._cache = /* @__PURE__ */ new Map(), e = this.opts = {
				...e,
				...function(e) {
					let t = e.strict, n = e.code?.optimize, r = n === !0 || n === void 0 ? 1 : n || 0, i = e.code?.regExp ?? p, a = e.uriResolver ?? f.default;
					return {
						strictSchema: e.strictSchema ?? t ?? !0,
						strictNumbers: e.strictNumbers ?? t ?? !0,
						strictTypes: e.strictTypes ?? t ?? `log`,
						strictTuples: e.strictTuples ?? t ?? `log`,
						strictRequired: e.strictRequired ?? t ?? !1,
						code: e.code ? {
							...e.code,
							optimize: r,
							regExp: i
						} : {
							optimize: r,
							regExp: i
						},
						loopRequired: e.loopRequired ?? 200,
						loopEnum: e.loopEnum ?? 200,
						meta: e.meta ?? !0,
						messages: e.messages ?? !0,
						inlineRefs: e.inlineRefs ?? !0,
						schemaId: e.schemaId ?? `$id`,
						addUsedSchema: e.addUsedSchema ?? !0,
						validateSchema: e.validateSchema ?? !0,
						validateFormats: e.validateFormats ?? !0,
						unicodeRegExp: e.unicodeRegExp ?? !0,
						int32range: e.int32range ?? !0,
						uriResolver: a
					};
				}(e)
			};
			let { es5: t, lines: n } = this.opts.code;
			this.scope = new s.ValueScope({
				scope: {},
				prefixes: h,
				es5: t,
				lines: n
			}), this.logger = function(e) {
				if (e === !1) return T;
				if (e === void 0) return console;
				if (e.log && e.warn && e.error) return e;
				throw Error(`logger must implement log, warn and error methods`);
			}(e.logger);
			let r = e.validateFormats;
			e.validateFormats = !1, this.RULES = (0, a.getRules)(), y.call(this, g, e, `NOT SUPPORTED`), y.call(this, _, e, `DEPRECATED`, `warn`), this._metaOpts = w.call(this), e.formats && S.call(this), this._addVocabularies(), this._addDefaultMetaSchema(), e.keywords && C.call(this, e.keywords), typeof e.meta == `object` && this.addMetaSchema(e.meta), x.call(this), e.validateFormats = r;
		}
		_addVocabularies() {
			this.addKeyword(`$async`);
		}
		_addDefaultMetaSchema() {
			let { $data: e, meta: t, schemaId: n } = this.opts, r = d;
			n === `id` && (r = { ...d }, r.id = r.$id, delete r.$id), t && e && this.addMetaSchema(r, r[n], !1);
		}
		defaultMeta() {
			let { meta: e, schemaId: t } = this.opts;
			return this.opts.defaultMeta = typeof e == `object` ? e[t] || e : void 0;
		}
		validate(e, t) {
			let n;
			if (typeof e == `string`) {
				if (!(n = this.getSchema(e))) throw Error(`no schema with key or ref "${e}"`);
			} else n = this.compile(e);
			let r = n(t);
			return `$async` in n || (this.errors = n.errors), r;
		}
		compile(e, t) {
			let n = this._addSchema(e, t);
			return n.validate || this._compileSchemaEnv(n);
		}
		compileAsync(e, t) {
			if (typeof this.opts.loadSchema != `function`) throw Error(`options.loadSchema should be a function`);
			let { loadSchema: n } = this.opts;
			return r.call(this, e, t);
			async function r(e, t) {
				await a.call(this, e.$schema);
				let n = this._addSchema(e, t);
				return n.validate || o.call(this, n);
			}
			async function a(e) {
				e && !this.getSchema(e) && await r.call(this, { $ref: e }, !0);
			}
			async function o(e) {
				try {
					return this._compileSchemaEnv(e);
				} catch (t) {
					if (!(t instanceof i.default)) throw t;
					return s.call(this, t), await c.call(this, t.missingSchema), o.call(this, e);
				}
			}
			function s({ missingSchema: e, missingRef: t }) {
				if (this.refs[e]) throw Error(`AnySchema ${e} is loaded but ${t} cannot be resolved`);
			}
			async function c(e) {
				let n = await l.call(this, e);
				this.refs[e] || await a.call(this, n.$schema), this.refs[e] || this.addSchema(n, e, t);
			}
			async function l(e) {
				let t = this._loading[e];
				if (t) return t;
				try {
					return await (this._loading[e] = n(e));
				} finally {
					delete this._loading[e];
				}
			}
		}
		addSchema(e, t, n, r = this.opts.validateSchema) {
			if (Array.isArray(e)) {
				for (let t of e) this.addSchema(t, void 0, n, r);
				return this;
			}
			let i;
			if (typeof e == `object`) {
				let { schemaId: t } = this.opts;
				if ((i = e[t]) !== void 0 && typeof i != `string`) throw Error(`schema ${t} must be string`);
			}
			return t = (0, c.normalizeId)(t || i), this._checkUnique(t), this.schemas[t] = this._addSchema(e, n, t, r, !0), this;
		}
		addMetaSchema(e, t, n = this.opts.validateSchema) {
			return this.addSchema(e, t, !0, n), this;
		}
		validateSchema(e, t) {
			if (typeof e == `boolean`) return !0;
			let n;
			if ((n = e.$schema) !== void 0 && typeof n != `string`) throw Error(`$schema must be a string`);
			if (!(n = n || this.opts.defaultMeta || this.defaultMeta())) return this.logger.warn(`meta-schema not available`), this.errors = null, !0;
			let r = this.validate(n, e);
			if (!r && t) {
				let e = `schema is invalid: ` + this.errorsText();
				if (this.opts.validateSchema === `log`) this.logger.error(e);
				else throw Error(e);
			}
			return r;
		}
		getSchema(e) {
			let t;
			for (; typeof (t = b.call(this, e)) == `string`;) e = t;
			if (t === void 0) {
				let { schemaId: n } = this.opts, r = new o.SchemaEnv({
					schema: {},
					schemaId: n
				});
				if (!(t = o.resolveSchema.call(this, r, e))) return;
				this.refs[e] = t;
			}
			return t.validate || this._compileSchemaEnv(t);
		}
		removeSchema(e) {
			if (e instanceof RegExp) return this._removeAllSchemas(this.schemas, e), this._removeAllSchemas(this.refs, e), this;
			switch (typeof e) {
				case `undefined`: return this._removeAllSchemas(this.schemas), this._removeAllSchemas(this.refs), this._cache.clear(), this;
				case `string`: {
					let t = b.call(this, e);
					return typeof t == `object` && this._cache.delete(t.schema), delete this.schemas[e], delete this.refs[e], this;
				}
				case `object`: {
					this._cache.delete(e);
					let t = e[this.opts.schemaId];
					return t && (t = (0, c.normalizeId)(t), delete this.schemas[t], delete this.refs[t]), this;
				}
				default: throw Error(`ajv.removeSchema: invalid parameter`);
			}
		}
		addVocabulary(e) {
			for (let t of e) this.addKeyword(t);
			return this;
		}
		addKeyword(e, t) {
			let n;
			if (typeof e == `string`) n = e, typeof t == `object` && (this.logger.warn(`these parameters are deprecated, see docs for addKeyword`), t.keyword = n);
			else if (typeof e == `object` && t === void 0) {
				if (t = e, n = t.keyword, Array.isArray(n) && !n.length) throw Error(`addKeywords: keyword must be string or non-empty array`);
			} else throw Error(`invalid addKeywords parameters`);
			if (D.call(this, n, t), !t) return (0, u.eachItem)(n, (e) => O.call(this, e)), this;
			A.call(this, t);
			let r = {
				...t,
				type: (0, l.getJSONTypes)(t.type),
				schemaType: (0, l.getJSONTypes)(t.schemaType)
			};
			return (0, u.eachItem)(n, r.type.length === 0 ? (e) => O.call(this, e, r) : (e) => r.type.forEach((t) => O.call(this, e, r, t))), this;
		}
		getKeyword(e) {
			let t = this.RULES.all[e];
			return typeof t == `object` ? t.definition : !!t;
		}
		removeKeyword(e) {
			let { RULES: t } = this;
			delete t.keywords[e], delete t.all[e];
			for (let n of t.rules) {
				let t = n.rules.findIndex((t) => t.keyword === e);
				t >= 0 && n.rules.splice(t, 1);
			}
			return this;
		}
		addFormat(e, t) {
			return typeof t == `string` && (t = new RegExp(t)), this.formats[e] = t, this;
		}
		errorsText(e = this.errors, { separator: t = `, `, dataVar: n = `data` } = {}) {
			return !e || e.length === 0 ? `No errors` : e.map((e) => `${n}${e.instancePath} ${e.message}`).reduce((e, n) => e + t + n);
		}
		$dataMetaSchema(e, t) {
			let n = this.RULES.all;
			e = JSON.parse(JSON.stringify(e));
			for (let r of t) {
				let t = r.split(`/`).slice(1), i = e;
				for (let e of t) i = i[e];
				for (let e in n) {
					let t = n[e];
					if (typeof t != `object`) continue;
					let { $data: r } = t.definition, a = i[e];
					r && a && (i[e] = M(a));
				}
			}
			return e;
		}
		_removeAllSchemas(e, t) {
			for (let n in e) {
				let r = e[n];
				(!t || t.test(n)) && (typeof r == `string` ? delete e[n] : r && !r.meta && (this._cache.delete(r.schema), delete e[n]));
			}
		}
		_addSchema(e, t, n, r = this.opts.validateSchema, i = this.opts.addUsedSchema) {
			let a, { schemaId: s } = this.opts;
			if (typeof e == `object`) a = e[s];
			else if (this.opts.jtd) throw Error(`schema must be object`);
			else if (typeof e != `boolean`) throw Error(`schema must be object or boolean`);
			let l = this._cache.get(e);
			if (l !== void 0) return l;
			n = (0, c.normalizeId)(a || n);
			let u = c.getSchemaRefs.call(this, e, n);
			return l = new o.SchemaEnv({
				schema: e,
				schemaId: s,
				meta: t,
				baseId: n,
				localRefs: u
			}), this._cache.set(l.schema, l), i && !n.startsWith(`#`) && (n && this._checkUnique(n), this.refs[n] = l), r && this.validateSchema(e, !0), l;
		}
		_checkUnique(e) {
			if (this.schemas[e] || this.refs[e]) throw Error(`schema with key or id "${e}" already exists`);
		}
		_compileSchemaEnv(e) {
			/* istanbul ignore if */
			if (e.meta ? this._compileMetaSchema(e) : o.compileSchema.call(this, e), !e.validate) throw Error(`ajv implementation error`);
			return e.validate;
		}
		_compileMetaSchema(e) {
			let t = this.opts;
			this.opts = this._metaOpts;
			try {
				o.compileSchema.call(this, e);
			} finally {
				this.opts = t;
			}
		}
	};
	v.ValidationError = r.default, v.MissingRefError = i.default, e.default = v;
	function y(e, t, n, r = `error`) {
		for (let i in e) {
			let a = i;
			a in t && this.logger[r](`${n}: option ${i}. ${e[a]}`);
		}
	}
	function b(e) {
		return e = (0, c.normalizeId)(e), this.schemas[e] || this.refs[e];
	}
	function x() {
		let e = this.opts.schemas;
		if (e) {
			if (Array.isArray(e)) this.addSchema(e);
			else for (let t in e) this.addSchema(e[t], t);
		}
	}
	function S() {
		for (let e in this.opts.formats) {
			let t = this.opts.formats[e];
			t && this.addFormat(e, t);
		}
	}
	function C(e) {
		if (Array.isArray(e)) this.addVocabulary(e);
		else {
			this.logger.warn(`keywords option as map is deprecated, pass array`);
			for (let t in e) {
				let n = e[t];
				n.keyword ||= t, this.addKeyword(n);
			}
		}
	}
	function w() {
		let e = { ...this.opts };
		for (let t of m) delete e[t];
		return e;
	}
	let T = {
		log() {},
		warn() {},
		error() {}
	}, E = /^[a-z_$][a-z0-9_$:-]*$/i;
	function D(e, t) {
		let { RULES: n } = this;
		if ((0, u.eachItem)(e, (e) => {
			if (n.keywords[e]) throw Error(`Keyword ${e} is already defined`);
			if (!E.test(e)) throw Error(`Keyword ${e} has invalid name`);
		}), t && t.$data && !(`code` in t || `validate` in t)) throw Error(`$data keyword must have "code" or "validate" function`);
	}
	function O(e, t, n) {
		var r;
		let i = t?.post;
		if (n && i) throw Error(`keyword with "post" flag cannot have "type"`);
		let { RULES: a } = this, o = i ? a.post : a.rules.find(({ type: e }) => e === n);
		if (o || (o = {
			type: n,
			rules: []
		}, a.rules.push(o)), a.keywords[e] = !0, !t) return;
		let s = {
			keyword: e,
			definition: {
				...t,
				type: (0, l.getJSONTypes)(t.type),
				schemaType: (0, l.getJSONTypes)(t.schemaType)
			}
		};
		t.before ? k.call(this, o, s, t.before) : o.rules.push(s), a.all[e] = s, (r = t.implements) == null || r.forEach((e) => this.addKeyword(e));
	}
	function k(e, t, n) {
		let r = e.rules.findIndex((e) => e.keyword === n);
		r >= 0 ? e.rules.splice(r, 0, t) : (e.rules.push(t), this.logger.warn(`rule ${n} is not defined`));
	}
	function A(e) {
		let { metaSchema: t } = e;
		t !== void 0 && (e.$data && this.opts.$data && (t = M(t)), e.validateSchema = this.compile(t, !0));
	}
	let j = { $ref: `https://raw.githubusercontent.com/ajv-validator/ajv/master/lib/refs/data.json#` };
	function M(e) {
		return { anyOf: [e, j] };
	}
})), u1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.default = {
		keyword: `id`,
		code() {
			throw Error(`NOT SUPPORTED: keyword "id", use "$id" for schema ID`);
		}
	};
})), d1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.callRef = e.getValidate = void 0;
	let t = n1(), n = f_(), r = Q(), i = a_(), a = r1(), o = $();
	function s(e, t) {
		let { gen: n } = e;
		return t.validate ? n.scopeValue(`validate`, { ref: t.validate }) : (0, r._)`${n.scopeValue(`wrapper`, { ref: t })}.validate`;
	}
	function c(e, t, a, s) {
		let { gen: c, it: l } = e, { allErrors: u, schemaEnv: d, opts: f } = l, p = f.passContext ? i.default.this : r.nil;
		s ? function() {
			if (!d.$async) throw Error(`async schema referenced by sync schema`);
			let i = c.let(`valid`);
			c.try(() => {
				c.code((0, r._)`await ${(0, n.callValidateCode)(e, t, p)}`), h(t), u || c.assign(i, !0);
			}, (e) => {
				c.if((0, r._)`!(${e} instanceof ${l.ValidationError})`, () => c.throw(e)), m(e), u || c.assign(i, !1);
			}), e.ok(i);
		}() : e.result((0, n.callValidateCode)(e, t, p), () => h(t), () => m(t));
		function m(e) {
			let t = (0, r._)`${e}.errors`;
			c.assign(i.default.vErrors, (0, r._)`${i.default.vErrors} === null ? ${t} : ${i.default.vErrors}.concat(${t})`), c.assign(i.default.errors, (0, r._)`${i.default.vErrors}.length`);
		}
		function h(e) {
			if (!l.opts.unevaluated) return;
			let t = a?.validate?.evaluated;
			if (l.props !== !0) {
				if (t && !t.dynamicProps) t.props !== void 0 && (l.props = o.mergeEvaluated.props(c, t.props, l.props));
				else {
					let t = c.var(`props`, (0, r._)`${e}.evaluated.props`);
					l.props = o.mergeEvaluated.props(c, t, l.props, r.Name);
				}
			}
			if (l.items !== !0) {
				if (t && !t.dynamicItems) t.items !== void 0 && (l.items = o.mergeEvaluated.items(c, t.items, l.items));
				else {
					let t = c.var(`items`, (0, r._)`${e}.evaluated.items`);
					l.items = o.mergeEvaluated.items(c, t, l.items, r.Name);
				}
			}
		}
	}
	e.getValidate = s, e.callRef = c, e.default = {
		keyword: `$ref`,
		schemaType: `string`,
		code(e) {
			let { gen: n, schema: i, it: o } = e, { baseId: l, schemaEnv: u, validateName: d, opts: f, self: p } = o, { root: m } = u;
			if ((i === `#` || i === `#/`) && l === m.baseId) return function() {
				if (u === m) return c(e, d, u, u.$async);
				let t = n.scopeValue(`root`, { ref: m });
				return c(e, (0, r._)`${t}.validate`, m, m.$async);
			}();
			let h = a.resolveRef.call(p, m, l, i);
			if (h === void 0) throw new t.default(o.opts.uriResolver, l, i);
			return h instanceof a.SchemaEnv ? function(t) {
				c(e, s(e, t), t, t.$async);
			}(h) : function(t) {
				let a = n.scopeValue(`schema`, f.code.source === !0 ? {
					ref: t,
					code: (0, r.stringify)(t)
				} : { ref: t }), o = n.name(`valid`), s = e.subschema({
					schema: t,
					dataTypes: [],
					schemaPath: r.nil,
					topSchemaRef: a,
					errSchemaPath: i
				}, o);
				e.mergeEvaluated(s), e.ok(o);
			}(h);
		}
	};
})), f1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = u1(), n = d1();
	e.default = [
		`$schema`,
		`$id`,
		`$defs`,
		`$vocabulary`,
		{ keyword: `$comment` },
		`definitions`,
		t.default,
		n.default
	];
})), p1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = t.operators, r = {
		maximum: {
			okStr: `<=`,
			ok: n.LTE,
			fail: n.GT
		},
		minimum: {
			okStr: `>=`,
			ok: n.GTE,
			fail: n.LT
		},
		exclusiveMaximum: {
			okStr: `<`,
			ok: n.LT,
			fail: n.GTE
		},
		exclusiveMinimum: {
			okStr: `>`,
			ok: n.GT,
			fail: n.LTE
		}
	};
	e.default = {
		keyword: Object.keys(r),
		type: `number`,
		schemaType: `number`,
		$data: !0,
		error: {
			message: ({ keyword: e, schemaCode: n }) => (0, t.str)`must be ${r[e].okStr} ${n}`,
			params: ({ keyword: e, schemaCode: n }) => (0, t._)`{comparison: ${r[e].okStr}, limit: ${n}}`
		},
		code(e) {
			let { keyword: n, data: i, schemaCode: a } = e;
			e.fail$data((0, t._)`${i} ${r[n].fail} ${a} || isNaN(${i})`);
		}
	};
})), m1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q();
	e.default = {
		keyword: `multipleOf`,
		type: `number`,
		schemaType: `number`,
		$data: !0,
		error: {
			message: ({ schemaCode: e }) => (0, t.str)`must be multiple of ${e}`,
			params: ({ schemaCode: e }) => (0, t._)`{multipleOf: ${e}}`
		},
		code(e) {
			let { gen: n, data: r, schemaCode: i, it: a } = e, o = a.opts.multipleOfPrecision, s = n.let(`res`), c = o ? (0, t._)`Math.abs(Math.round(${s}) - ${s}) > 1e-${o}` : (0, t._)`${s} !== parseInt(${s})`;
			e.fail$data((0, t._)`(${i} === 0 || (${s} = ${r}/${i}, ${c}))`);
		}
	};
})), h1 = /* @__PURE__ */ e(((e) => {
	function t(e) {
		let t = e.length, n = 0, r = 0, i;
		for (; r < t;) n++, (i = e.charCodeAt(r++)) >= 55296 && i <= 56319 && r < t && ((i = e.charCodeAt(r)) & 64512) == 56320 && r++;
		return n;
	}
	Object.defineProperty(e, "__esModule", { value: !0 }), e.default = t, t.code = `require("ajv/dist/runtime/ucs2length").default`;
})), g1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $(), r = h1();
	e.default = {
		keyword: [`maxLength`, `minLength`],
		type: `string`,
		schemaType: `number`,
		$data: !0,
		error: {
			message({ keyword: e, schemaCode: n }) {
				let r = e === `maxLength` ? `more` : `fewer`;
				return (0, t.str)`must NOT have ${r} than ${n} characters`;
			},
			params: ({ schemaCode: e }) => (0, t._)`{limit: ${e}}`
		},
		code(e) {
			let { keyword: i, data: a, schemaCode: o, it: s } = e, c = i === `maxLength` ? t.operators.GT : t.operators.LT, l = s.opts.unicode === !1 ? (0, t._)`${a}.length` : (0, t._)`${(0, n.useFunc)(e.gen, r.default)}(${a})`;
			e.fail$data((0, t._)`${l} ${c} ${o}`);
		}
	};
})), _1 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = f_(), n = $(), r = Q();
	e.default = {
		keyword: `pattern`,
		type: `string`,
		schemaType: `string`,
		$data: !0,
		error: {
			message: ({ schemaCode: e }) => (0, r.str)`must match pattern "${e}"`,
			params: ({ schemaCode: e }) => (0, r._)`{pattern: ${e}}`
		},
		code(e) {
			let { gen: i, data: a, $data: o, schema: s, schemaCode: c, it: l } = e, u = l.opts.unicodeRegExp ? `u` : ``;
			if (o) {
				let { regExp: t } = l.opts.code, o = t.code === `new RegExp` ? (0, r._)`new RegExp` : (0, n.useFunc)(i, t), s = i.let(`valid`);
				i.try(() => i.assign(s, (0, r._)`${o}(${c}, ${u}).test(${a})`), () => i.assign(s, !1)), e.fail$data((0, r._)`!${s}`);
			} else {
				let n = (0, t.usePattern)(e, s);
				e.fail$data((0, r._)`!${n}.test(${a})`);
			}
		}
	};
})), e0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q();
	e.default = {
		keyword: [`maxProperties`, `minProperties`],
		type: `object`,
		schemaType: `number`,
		$data: !0,
		error: {
			message({ keyword: e, schemaCode: n }) {
				let r = e === `maxProperties` ? `more` : `fewer`;
				return (0, t.str)`must NOT have ${r} than ${n} properties`;
			},
			params: ({ schemaCode: e }) => (0, t._)`{limit: ${e}}`
		},
		code(e) {
			let { keyword: n, data: r, schemaCode: i } = e, a = n === `maxProperties` ? t.operators.GT : t.operators.LT;
			e.fail$data((0, t._)`Object.keys(${r}).length ${a} ${i}`);
		}
	};
})), t0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = f_(), n = Q(), r = $();
	e.default = {
		keyword: `required`,
		type: `object`,
		schemaType: `array`,
		$data: !0,
		error: {
			message: ({ params: { missingProperty: e } }) => (0, n.str)`must have required property '${e}'`,
			params: ({ params: { missingProperty: e } }) => (0, n._)`{missingProperty: ${e}}`
		},
		code(e) {
			let { gen: i, schema: a, schemaCode: o, data: s, $data: c, it: l } = e, { opts: u } = l;
			if (!c && a.length === 0) return;
			let d = a.length >= u.loopRequired;
			if (l.allErrors ? function() {
				if (d || c) e.block$data(n.nil, f);
				else for (let n of a) (0, t.checkReportMissingProp)(e, n);
			}() : function() {
				let r = i.let(`missing`);
				if (d || c) {
					let a = i.let(`valid`, !0);
					e.block$data(a, () => function(r, a) {
						e.setParams({ missingProperty: r }), i.forOf(r, o, () => {
							i.assign(a, (0, t.propertyInData)(i, s, r, u.ownProperties)), i.if((0, n.not)(a), () => {
								e.error(), i.break();
							});
						}, n.nil);
					}(r, a)), e.ok(a);
				} else i.if((0, t.checkMissingProp)(e, a, r)), (0, t.reportMissingProp)(e, r), i.else();
			}(), u.strictRequired) {
				let t = e.parentSchema.properties, { definedProperties: n } = e.it;
				for (let e of a) if (t?.[e] === void 0 && !n.has(e)) {
					let t = `required property "${e}" is not defined at "${l.schemaEnv.baseId + l.errSchemaPath}" (strictRequired)`;
					(0, r.checkStrictMode)(l, t, l.opts.strictRequired);
				}
			}
			function f() {
				i.forOf(`prop`, o, (n) => {
					e.setParams({ missingProperty: n }), i.if((0, t.noPropertyInData)(i, s, n, u.ownProperties), () => e.error());
				});
			}
		}
	};
})), n0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q();
	e.default = {
		keyword: [`maxItems`, `minItems`],
		type: `array`,
		schemaType: `number`,
		$data: !0,
		error: {
			message({ keyword: e, schemaCode: n }) {
				let r = e === `maxItems` ? `more` : `fewer`;
				return (0, t.str)`must NOT have ${r} than ${n} items`;
			},
			params: ({ schemaCode: e }) => (0, t._)`{limit: ${e}}`
		},
		code(e) {
			let { keyword: n, data: r, schemaCode: i } = e, a = n === `maxItems` ? t.operators.GT : t.operators.LT;
			e.fail$data((0, t._)`${r}.length ${a} ${i}`);
		}
	};
})), r0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = h_();
	t.code = `require("ajv/dist/runtime/equal").default`, e.default = t;
})), i0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = u_(), n = Q(), r = $(), i = r0();
	e.default = {
		keyword: `uniqueItems`,
		type: `array`,
		schemaType: `boolean`,
		$data: !0,
		error: {
			message: ({ params: { i: e, j: t } }) => (0, n.str)`must NOT have duplicate items (items ## ${t} and ${e} are identical)`,
			params: ({ params: { i: e, j: t } }) => (0, n._)`{i: ${e}, j: ${t}}`
		},
		code(e) {
			let { gen: a, data: o, $data: s, schema: c, parentSchema: l, schemaCode: u, it: d } = e;
			if (!s && !c) return;
			let f = a.let(`valid`), p = l.items ? (0, t.getSchemaTypes)(l.items) : [];
			e.block$data(f, function() {
				let s = a.let(`i`, (0, n._)`${o}.length`), c = a.let(`j`);
				e.setParams({
					i: s,
					j: c
				}), a.assign(f, !0), a.if((0, n._)`${s} > 1`, () => (p.length > 0 && !p.some((e) => e === `object` || e === `array`) ? function(r, i) {
					let s = a.name(`item`), c = (0, t.checkDataTypes)(p, s, d.opts.strictNumbers, t.DataType.Wrong), l = a.const(`indices`, (0, n._)`{}`);
					a.for((0, n._)`;${r}--;`, () => {
						a.let(s, (0, n._)`${o}[${r}]`), a.if(c, (0, n._)`continue`), p.length > 1 && a.if((0, n._)`typeof ${s} == "string"`, (0, n._)`${s} += "_"`), a.if((0, n._)`typeof ${l}[${s}] == "number"`, () => {
							a.assign(i, (0, n._)`${l}[${s}]`), e.error(), a.assign(f, !1).break();
						}).code((0, n._)`${l}[${s}] = ${r}`);
					});
				} : function(t, s) {
					let c = (0, r.useFunc)(a, i.default), l = a.name(`outer`);
					a.label(l).for((0, n._)`;${t}--;`, () => a.for((0, n._)`${s} = ${t}; ${s}--;`, () => a.if((0, n._)`${c}(${o}[${t}], ${o}[${s}])`, () => {
						e.error(), a.assign(f, !1).break(l);
					})));
				})(s, c));
			}, (0, n._)`${u} === false`), e.ok(f);
		}
	};
})), a0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $(), r = r0();
	e.default = {
		keyword: `const`,
		$data: !0,
		error: {
			message: `must be equal to constant`,
			params: ({ schemaCode: e }) => (0, t._)`{allowedValue: ${e}}`
		},
		code(e) {
			let { gen: i, data: a, $data: o, schemaCode: s, schema: c } = e;
			o || c && typeof c == `object` ? e.fail$data((0, t._)`!${(0, n.useFunc)(i, r.default)}(${a}, ${s})`) : e.fail((0, t._)`${c} !== ${a}`);
		}
	};
})), o0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $(), r = r0();
	e.default = {
		keyword: `enum`,
		schemaType: `array`,
		$data: !0,
		error: {
			message: `must be equal to one of the allowed values`,
			params: ({ schemaCode: e }) => (0, t._)`{allowedValues: ${e}}`
		},
		code(e) {
			let { gen: i, data: a, $data: o, schema: s, schemaCode: c, it: l } = e;
			if (!o && s.length === 0) throw Error(`enum must have non-empty array`);
			let u = s.length >= l.opts.loopEnum, d, f = () => d ??= (0, n.useFunc)(i, r.default), p;
			if (u || o) p = i.let(`valid`), e.block$data(p, function() {
				i.assign(p, !1), i.forOf(`v`, c, (e) => i.if((0, t._)`${f()}(${a}, ${e})`, () => i.assign(p, !0).break()));
			});
			else {
				/* istanbul ignore if */
				if (!Array.isArray(s)) throw Error(`ajv implementation error`);
				let e = i.const(`vSchema`, c);
				p = (0, t.or)(...s.map((n, r) => function(e, n) {
					let r = s[n];
					return typeof r == `object` && r ? (0, t._)`${f()}(${a}, ${e}[${n}])` : (0, t._)`${a} === ${r}`;
				}(e, r)));
			}
			e.pass(p);
		}
	};
})), s0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = p1(), n = m1(), r = g1(), i = _1(), a = e0(), o = t0(), s = n0(), c = i0(), l = a0(), u = o0();
	e.default = [
		t.default,
		n.default,
		r.default,
		i.default,
		a.default,
		o.default,
		s.default,
		c.default,
		{
			keyword: `type`,
			schemaType: [`string`, `array`]
		},
		{
			keyword: `nullable`,
			schemaType: `boolean`
		},
		l.default,
		u.default
	];
})), c0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.validateAdditionalItems = void 0;
	let t = Q(), n = $();
	function r(e, r) {
		let { gen: i, schema: a, data: o, keyword: s, it: c } = e;
		c.items = !0;
		let l = i.const(`len`, (0, t._)`${o}.length`);
		if (a === !1) e.setParams({ len: r.length }), e.pass((0, t._)`${l} <= ${r.length}`);
		else if (typeof a == `object` && !(0, n.alwaysValidSchema)(c, a)) {
			let a = i.var(`valid`, (0, t._)`${l} <= ${r.length}`);
			i.if((0, t.not)(a), () => function(a) {
				i.forRange(`i`, r.length, l, (r) => {
					e.subschema({
						keyword: s,
						dataProp: r,
						dataPropType: n.Type.Num
					}, a), c.allErrors || i.if((0, t.not)(a), () => i.break());
				});
			}(a)), e.ok(a);
		}
	}
	e.validateAdditionalItems = r, e.default = {
		keyword: `additionalItems`,
		type: `array`,
		schemaType: [`boolean`, `object`],
		before: `uniqueItems`,
		error: {
			message: ({ params: { len: e } }) => (0, t.str)`must NOT have more than ${e} items`,
			params: ({ params: { len: e } }) => (0, t._)`{limit: ${e}}`
		},
		code(e) {
			let { parentSchema: t, it: i } = e, { items: a } = t;
			Array.isArray(a) ? r(e, a) : (0, n.checkStrictMode)(i, `"additionalItems" is ignored when "items" is not an array of schemas`);
		}
	};
})), l0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.validateTuple = void 0;
	let t = Q(), n = $(), r = f_();
	function i(e, r, i = e.schema) {
		let { gen: a, parentSchema: o, data: s, keyword: c, it: l } = e;
		(function(e) {
			let { opts: t, errSchemaPath: a } = l, o = i.length, s = o === e.minItems && (o === e.maxItems || e[r] === !1);
			if (t.strictTuples && !s) {
				let e = `"${c}" is ${o}-tuple, but minItems or maxItems/${r} are not specified or different at path "${a}"`;
				(0, n.checkStrictMode)(l, e, t.strictTuples);
			}
		})(o), l.opts.unevaluated && i.length && l.items !== !0 && (l.items = n.mergeEvaluated.items(a, i.length, l.items));
		let u = a.name(`valid`), d = a.const(`len`, (0, t._)`${s}.length`);
		i.forEach((r, i) => {
			(0, n.alwaysValidSchema)(l, r) || (a.if((0, t._)`${d} > ${i}`, () => e.subschema({
				keyword: c,
				schemaProp: i,
				dataProp: i
			}, u)), e.ok(u));
		});
	}
	e.validateTuple = i, e.default = {
		keyword: `items`,
		type: `array`,
		schemaType: [
			`object`,
			`array`,
			`boolean`
		],
		before: `uniqueItems`,
		code(e) {
			let { schema: t, it: a } = e;
			if (Array.isArray(t)) return i(e, `additionalItems`, t);
			a.items = !0, (0, n.alwaysValidSchema)(a, t) || e.ok((0, r.validateArray)(e));
		}
	};
})), u0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = l0();
	e.default = {
		keyword: `prefixItems`,
		type: `array`,
		schemaType: [`array`],
		before: `uniqueItems`,
		code: (e) => (0, t.validateTuple)(e, `items`)
	};
})), d0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $(), r = f_(), i = c0();
	e.default = {
		keyword: `items`,
		type: `array`,
		schemaType: [`object`, `boolean`],
		before: `uniqueItems`,
		error: {
			message: ({ params: { len: e } }) => (0, t.str)`must NOT have more than ${e} items`,
			params: ({ params: { len: e } }) => (0, t._)`{limit: ${e}}`
		},
		code(e) {
			let { schema: t, parentSchema: a, it: o } = e, { prefixItems: s } = a;
			o.items = !0, (0, n.alwaysValidSchema)(o, t) || (s ? (0, i.validateAdditionalItems)(e, s) : e.ok((0, r.validateArray)(e)));
		}
	};
})), f0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $();
	e.default = {
		keyword: `contains`,
		type: `array`,
		schemaType: [`object`, `boolean`],
		before: `uniqueItems`,
		trackErrors: !0,
		error: {
			message: ({ params: { min: e, max: n } }) => n === void 0 ? (0, t.str)`must contain at least ${e} valid item(s)` : (0, t.str)`must contain at least ${e} and no more than ${n} valid item(s)`,
			params: ({ params: { min: e, max: n } }) => n === void 0 ? (0, t._)`{minContains: ${e}}` : (0, t._)`{minContains: ${e}, maxContains: ${n}}`
		},
		code(e) {
			let { gen: r, schema: i, parentSchema: a, data: o, it: s } = e, c, l, { minContains: u, maxContains: d } = a;
			s.opts.next ? (c = u === void 0 ? 1 : u, l = d) : c = 1;
			let f = r.const(`len`, (0, t._)`${o}.length`);
			if (e.setParams({
				min: c,
				max: l
			}), l === void 0 && c === 0) {
				(0, n.checkStrictMode)(s, `"minContains" == 0 without "maxContains": "contains" keyword ignored`);
				return;
			}
			if (l !== void 0 && c > l) {
				(0, n.checkStrictMode)(s, `"minContains" > "maxContains" is always invalid`), e.fail();
				return;
			}
			if ((0, n.alwaysValidSchema)(s, i)) {
				let n = (0, t._)`${f} >= ${c}`;
				l !== void 0 && (n = (0, t._)`${n} && ${f} <= ${l}`), e.pass(n);
				return;
			}
			s.items = !0;
			let p = r.name(`valid`);
			l === void 0 && c === 1 ? h(p, () => r.if(p, () => r.break())) : c === 0 ? (r.let(p, !0), l !== void 0 && r.if((0, t._)`${o}.length > 0`, m)) : (r.let(p, !1), m()), e.result(p, () => e.reset());
			function m() {
				let e = r.name(`_valid`), n = r.let(`count`, 0);
				h(e, () => r.if(e, () => function(e) {
					r.code((0, t._)`${e}++`), l === void 0 ? r.if((0, t._)`${e} >= ${c}`, () => r.assign(p, !0).break()) : (r.if((0, t._)`${e} > ${l}`, () => r.assign(p, !1).break()), c === 1 ? r.assign(p, !0) : r.if((0, t._)`${e} >= ${c}`, () => r.assign(p, !0)));
				}(n)));
			}
			function h(t, i) {
				r.forRange(`i`, 0, f, (r) => {
					e.subschema({
						keyword: `contains`,
						dataProp: r,
						dataPropType: n.Type.Num,
						compositeRule: !0
					}, t), i();
				});
			}
		}
	};
})), p0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.validateSchemaDeps = e.validatePropertyDeps = e.error = void 0;
	let t = Q(), n = $(), r = f_();
	e.error = {
		message: ({ params: { property: e, depsCount: n, deps: r } }) => {
			let i = n === 1 ? `property` : `properties`;
			return (0, t.str)`must have ${i} ${r} when property ${e} is present`;
		},
		params: ({ params: { property: e, depsCount: n, deps: r, missingProperty: i } }) => (0, t._)`{property: ${e},
    missingProperty: ${i},
    depsCount: ${n},
    deps: ${r}}`
	};
	let i = {
		keyword: `dependencies`,
		type: `object`,
		schemaType: `object`,
		error: e.error,
		code(e) {
			let [t, n] = a(e);
			o(e, t), s(e, n);
		}
	};
	function a({ schema: e }) {
		let t = {}, n = {};
		for (let r in e) {
			if (r === `__proto__`) continue;
			let i = Array.isArray(e[r]) ? t : n;
			i[r] = e[r];
		}
		return [t, n];
	}
	function o(e, n = e.schema) {
		let { gen: i, data: a, it: o } = e;
		if (Object.keys(n).length === 0) return;
		let s = i.let(`missing`);
		for (let c in n) {
			let l = n[c];
			if (l.length === 0) continue;
			let u = (0, r.propertyInData)(i, a, c, o.opts.ownProperties);
			e.setParams({
				property: c,
				depsCount: l.length,
				deps: l.join(`, `)
			}), o.allErrors ? i.if(u, () => {
				for (let t of l) (0, r.checkReportMissingProp)(e, t);
			}) : (i.if((0, t._)`${u} && (${(0, r.checkMissingProp)(e, l, s)})`), (0, r.reportMissingProp)(e, s), i.else());
		}
	}
	function s(e, t = e.schema) {
		let { gen: i, data: a, keyword: o, it: s } = e, c = i.name(`valid`);
		for (let l in t) (0, n.alwaysValidSchema)(s, t[l]) || (i.if((0, r.propertyInData)(i, a, l, s.opts.ownProperties), () => {
			let t = e.subschema({
				keyword: o,
				schemaProp: l
			}, c);
			e.mergeValidEvaluated(t, c);
		}, () => i.var(c, !0)), e.ok(c));
	}
	e.validatePropertyDeps = o, e.validateSchemaDeps = s, e.default = i;
})), m0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $();
	e.default = {
		keyword: `propertyNames`,
		type: `object`,
		schemaType: [`object`, `boolean`],
		error: {
			message: `property name must be valid`,
			params: ({ params: e }) => (0, t._)`{propertyName: ${e.propertyName}}`
		},
		code(e) {
			let { gen: r, schema: i, data: a, it: o } = e;
			if ((0, n.alwaysValidSchema)(o, i)) return;
			let s = r.name(`valid`);
			r.forIn(`key`, a, (n) => {
				e.setParams({ propertyName: n }), e.subschema({
					keyword: `propertyNames`,
					data: n,
					dataTypes: [`string`],
					propertyName: n,
					compositeRule: !0
				}, s), r.if((0, t.not)(s), () => {
					e.error(!0), o.allErrors || r.break();
				});
			}), e.ok(s);
		}
	};
})), h0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = f_(), n = Q(), r = a_(), i = $();
	e.default = {
		keyword: `additionalProperties`,
		type: [`object`],
		schemaType: [`boolean`, `object`],
		allowUndefined: !0,
		trackErrors: !0,
		error: {
			message: `must NOT have additional properties`,
			params: ({ params: e }) => (0, n._)`{additionalProperty: ${e.additionalProperty}}`
		},
		code(e) {
			let { gen: a, schema: o, parentSchema: s, data: c, errsCount: l, it: u } = e;
			/* istanbul ignore if */
			if (!l) throw Error(`ajv implementation error`);
			let { allErrors: d, opts: f } = u;
			if (u.props = !0, f.removeAdditional !== `all` && (0, i.alwaysValidSchema)(u, o)) return;
			let p = (0, t.allSchemaProperties)(s.properties), m = (0, t.allSchemaProperties)(s.patternProperties);
			a.forIn(`key`, c, (r) => {
				!p.length && !m.length ? g(r) : a.if(function(r) {
					let o;
					if (p.length > 8) {
						let e = (0, i.schemaRefOrVal)(u, s.properties, `properties`);
						o = (0, t.isOwnProperty)(a, e, r);
					} else o = p.length ? (0, n.or)(...p.map((e) => (0, n._)`${r} === ${e}`)) : n.nil;
					return m.length && (o = (0, n.or)(o, ...m.map((i) => (0, n._)`${(0, t.usePattern)(e, i)}.test(${r})`))), (0, n.not)(o);
				}(r), () => g(r));
			}), e.ok((0, n._)`${l} === ${r.default.errors}`);
			function h(e) {
				a.code((0, n._)`delete ${c}[${e}]`);
			}
			function g(t) {
				if (f.removeAdditional === `all` || f.removeAdditional && o === !1) h(t);
				else if (o === !1) e.setParams({ additionalProperty: t }), e.error(), d || a.break();
				else if (typeof o == `object` && !(0, i.alwaysValidSchema)(u, o)) {
					let r = a.name(`valid`);
					f.removeAdditional === `failing` ? (_(t, r, !1), a.if((0, n.not)(r), () => {
						e.reset(), h(t);
					})) : (_(t, r), d || a.if((0, n.not)(r), () => a.break()));
				}
			}
			function _(t, n, r) {
				let a = {
					keyword: `additionalProperties`,
					dataProp: t,
					dataPropType: i.Type.Str
				};
				r === !1 && Object.assign(a, {
					compositeRule: !0,
					createErrors: !1,
					allErrors: !1
				}), e.subschema(a, n);
			}
		}
	};
})), g0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = e1(), n = f_(), r = $(), i = h0();
	e.default = {
		keyword: `properties`,
		type: `object`,
		schemaType: `object`,
		code(e) {
			let { gen: a, schema: o, parentSchema: s, data: c, it: l } = e;
			l.opts.removeAdditional === `all` && s.additionalProperties === void 0 && i.default.code(new t.KeywordCxt(l, i.default, `additionalProperties`));
			let u = (0, n.allSchemaProperties)(o);
			for (let e of u) l.definedProperties.add(e);
			l.opts.unevaluated && u.length && l.props !== !0 && (l.props = r.mergeEvaluated.props(a, (0, r.toHash)(u), l.props));
			let d = u.filter((e) => !(0, r.alwaysValidSchema)(l, o[e]));
			if (d.length === 0) return;
			let f = a.name(`valid`);
			for (let t of d) p(t) ? m(t) : (a.if((0, n.propertyInData)(a, c, t, l.opts.ownProperties)), m(t), l.allErrors || a.else().var(f, !0), a.endIf()), e.it.definedProperties.add(t), e.ok(f);
			function p(e) {
				return l.opts.useDefaults && !l.compositeRule && o[e].default !== void 0;
			}
			function m(t) {
				e.subschema({
					keyword: `properties`,
					schemaProp: t,
					dataProp: t
				}, f);
			}
		}
	};
})), _0 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = f_(), n = Q(), r = $(), i = $();
	e.default = {
		keyword: `patternProperties`,
		type: `object`,
		schemaType: `object`,
		code(e) {
			let { gen: a, schema: o, data: s, parentSchema: c, it: l } = e, { opts: u } = l, d = (0, t.allSchemaProperties)(o), f = d.filter((e) => (0, r.alwaysValidSchema)(l, o[e]));
			if (d.length === 0 || f.length === d.length && (!l.opts.unevaluated || l.props === !0)) return;
			let p = u.strictSchema && !u.allowMatchingProperties && c.properties, m = a.name(`valid`);
			l.props !== !0 && !(l.props instanceof n.Name) && (l.props = (0, i.evaluatedPropsToName)(a, l.props));
			let { props: h } = l;
			for (let e of d) p && g(e), l.allErrors ? _(e) : (a.var(m, !0), _(e), a.if(m));
			function g(e) {
				for (let t in p) new RegExp(e).test(t) && (0, r.checkStrictMode)(l, `property ${t} matches pattern ${e} (use allowMatchingProperties)`);
			}
			function _(r) {
				a.forIn(`key`, s, (o) => {
					a.if((0, n._)`${(0, t.usePattern)(e, r)}.test(${o})`, () => {
						let t = f.includes(r);
						t || e.subschema({
							keyword: `patternProperties`,
							schemaProp: r,
							dataProp: o,
							dataPropType: i.Type.Str
						}, m), l.opts.unevaluated && h !== !0 ? a.assign((0, n._)`${h}[${o}]`, !0) : !t && !l.allErrors && a.if((0, n.not)(m), () => a.break());
					});
				});
			}
		}
	};
})), ev = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = $();
	e.default = {
		keyword: `not`,
		schemaType: [`object`, `boolean`],
		trackErrors: !0,
		code(e) {
			let { gen: n, schema: r, it: i } = e;
			if ((0, t.alwaysValidSchema)(i, r)) {
				e.fail();
				return;
			}
			let a = n.name(`valid`);
			e.subschema({
				keyword: `not`,
				compositeRule: !0,
				createErrors: !1,
				allErrors: !1
			}, a), e.failResult(a, () => e.reset(), () => e.error());
		},
		error: { message: `must NOT be valid` }
	};
})), tv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.default = {
		keyword: `anyOf`,
		schemaType: `array`,
		trackErrors: !0,
		code: f_().validateUnion,
		error: { message: `must match a schema in anyOf` }
	};
})), nv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $();
	e.default = {
		keyword: `oneOf`,
		schemaType: `array`,
		trackErrors: !0,
		error: {
			message: `must match exactly one schema in oneOf`,
			params: ({ params: e }) => (0, t._)`{passingSchemas: ${e.passing}}`
		},
		code(e) {
			let { gen: r, schema: i, parentSchema: a, it: o } = e;
			/* istanbul ignore if */
			if (!Array.isArray(i)) throw Error(`ajv implementation error`);
			if (o.opts.discriminator && a.discriminator) return;
			let s = i, c = r.let(`valid`, !1), l = r.let(`passing`, null), u = r.name(`_valid`);
			e.setParams({ passing: l }), r.block(function() {
				s.forEach((i, a) => {
					let s;
					(0, n.alwaysValidSchema)(o, i) ? r.var(u, !0) : s = e.subschema({
						keyword: `oneOf`,
						schemaProp: a,
						compositeRule: !0
					}, u), a > 0 && r.if((0, t._)`${u} && ${c}`).assign(c, !1).assign(l, (0, t._)`[${l}, ${a}]`).else(), r.if(u, () => {
						r.assign(c, !0), r.assign(l, a), s && e.mergeEvaluated(s, t.Name);
					});
				});
			}), e.result(c, () => e.reset(), () => e.error(!0));
		}
	};
})), rv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = $();
	e.default = {
		keyword: `allOf`,
		schemaType: `array`,
		code(e) {
			let { gen: n, schema: r, it: i } = e;
			/* istanbul ignore if */
			if (!Array.isArray(r)) throw Error(`ajv implementation error`);
			let a = n.name(`valid`);
			r.forEach((n, r) => {
				if ((0, t.alwaysValidSchema)(i, n)) return;
				let o = e.subschema({
					keyword: `allOf`,
					schemaProp: r
				}, a);
				e.ok(a), e.mergeEvaluated(o);
			});
		}
	};
})), iv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $();
	function r(e, t) {
		let r = e.schema[t];
		return r !== void 0 && !(0, n.alwaysValidSchema)(e, r);
	}
	e.default = {
		keyword: `if`,
		schemaType: [`object`, `boolean`],
		trackErrors: !0,
		error: {
			message: ({ params: e }) => (0, t.str)`must match "${e.ifClause}" schema`,
			params: ({ params: e }) => (0, t._)`{failingKeyword: ${e.ifClause}}`
		},
		code(e) {
			let { gen: i, parentSchema: a, it: o } = e;
			a.then === void 0 && a.else === void 0 && (0, n.checkStrictMode)(o, `"if" without "then" and "else" is ignored`);
			let s = r(o, `then`), c = r(o, `else`);
			if (!s && !c) return;
			let l = i.let(`valid`, !0), u = i.name(`_valid`);
			if (function() {
				let t = e.subschema({
					keyword: `if`,
					compositeRule: !0,
					createErrors: !1,
					allErrors: !1
				}, u);
				e.mergeEvaluated(t);
			}(), e.reset(), s && c) {
				let t = i.let(`ifClause`);
				e.setParams({ ifClause: t }), i.if(u, d(`then`, t), d(`else`, t));
			} else s ? i.if(u, d(`then`)) : i.if((0, t.not)(u), d(`else`));
			e.pass(l, () => e.error(!0));
			function d(n, r) {
				return () => {
					let a = e.subschema({ keyword: n }, u);
					i.assign(l, u), e.mergeValidEvaluated(a, l), r ? i.assign(r, (0, t._)`${n}`) : e.setParams({ ifClause: n });
				};
			}
		}
	};
})), av = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = $();
	e.default = {
		keyword: [`then`, `else`],
		schemaType: [`object`, `boolean`],
		code({ keyword: e, parentSchema: n, it: r }) {
			n.if === void 0 && (0, t.checkStrictMode)(r, `"${e}" without "if" is ignored`);
		}
	};
})), ov = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = c0(), n = u0(), r = l0(), i = d0(), a = f0(), o = p0(), s = m0(), c = h0(), l = g0(), u = _0(), d = ev(), f = tv(), p = nv(), m = rv(), h = iv(), g = av();
	e.default = function(e = !1) {
		let _ = [
			d.default,
			f.default,
			p.default,
			m.default,
			h.default,
			g.default,
			s.default,
			c.default,
			o.default,
			l.default,
			u.default
		];
		return e ? _.push(n.default, i.default) : _.push(t.default, r.default), _.push(a.default), _;
	};
})), sv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q();
	e.default = {
		keyword: `format`,
		type: [`number`, `string`],
		schemaType: `string`,
		$data: !0,
		error: {
			message: ({ schemaCode: e }) => (0, t.str)`must match format "${e}"`,
			params: ({ schemaCode: e }) => (0, t._)`{format: ${e}}`
		},
		code(e, n) {
			let { gen: r, data: i, $data: a, schema: o, schemaCode: s, it: c } = e, { opts: l, errSchemaPath: u, schemaEnv: d, self: f } = c;
			l.validateFormats && (a ? function() {
				let a = r.scopeValue(`formats`, {
					ref: f.formats,
					code: l.code.formats
				}), o = r.const(`fDef`, (0, t._)`${a}[${s}]`), c = r.let(`fType`), u = r.let(`format`);
				r.if((0, t._)`typeof ${o} == "object" && !(${o} instanceof RegExp)`, () => r.assign(c, (0, t._)`${o}.type || "string"`).assign(u, (0, t._)`${o}.validate`), () => r.assign(c, (0, t._)`"string"`).assign(u, o)), e.fail$data((0, t.or)(l.strictSchema === !1 ? t.nil : (0, t._)`${s} && !${u}`, function() {
					let e = d.$async ? (0, t._)`(${o}.async ? await ${u}(${i}) : ${u}(${i}))` : (0, t._)`${u}(${i})`, r = (0, t._)`(typeof ${u} == "function" ? ${e} : ${u}.test(${i}))`;
					return (0, t._)`${u} && ${u} !== true && ${c} === ${n} && !${r}`;
				}()));
			}() : function() {
				let a = f.formats[o];
				if (!a) {
					(function() {
						if (l.strictSchema === !1) {
							f.logger.warn(e());
							return;
						}
						throw Error(e());
						function e() {
							return `unknown format "${o}" ignored in schema at path "${u}"`;
						}
					})();
					return;
				}
				if (a === !0) return;
				let [s, c, p] = function(e) {
					let n = e instanceof RegExp ? (0, t.regexpCode)(e) : l.code.formats ? (0, t._)`${l.code.formats}${(0, t.getProperty)(o)}` : void 0, i = r.scopeValue(`formats`, {
						key: o,
						ref: e,
						code: n
					});
					return typeof e == `object` && !(e instanceof RegExp) ? [
						e.type || `string`,
						e.validate,
						(0, t._)`${i}.validate`
					] : [
						`string`,
						e,
						i
					];
				}(a);
				s === n && e.pass(function() {
					if (typeof a == `object` && !(a instanceof RegExp) && a.async) {
						if (!d.$async) throw Error(`async format in sync schema`);
						return (0, t._)`await ${p}(${i})`;
					}
					return typeof c == `function` ? (0, t._)`${p}(${i})` : (0, t._)`${p}.test(${i})`;
				}());
			}());
		}
	};
})), cv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.default = [sv().default];
})), lv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.contentVocabulary = e.metadataVocabulary = void 0, e.metadataVocabulary = [
		`title`,
		`description`,
		`default`,
		`deprecated`,
		`readOnly`,
		`writeOnly`,
		`examples`
	], e.contentVocabulary = [
		`contentMediaType`,
		`contentEncoding`,
		`contentSchema`
	];
})), uv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = f1(), n = s0(), r = ov(), i = cv(), a = lv();
	e.default = [
		t.default,
		n.default,
		(0, r.default)(),
		i.default,
		a.metadataVocabulary,
		a.contentVocabulary
	];
})), dv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.DiscrError = void 0;
	var t;
	{
		let n = t || (e.DiscrError = t = {});
		n.Tag = `tag`, n.Mapping = `mapping`;
	}
})), fv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = dv(), r = r1(), i = n1(), a = $();
	e.default = {
		keyword: `discriminator`,
		type: `object`,
		schemaType: `object`,
		error: {
			message: ({ params: { discrError: e, tagName: t } }) => e === n.DiscrError.Tag ? `tag "${t}" must be string` : `value of tag "${t}" must be in oneOf`,
			params: ({ params: { discrError: e, tag: n, tagName: r } }) => (0, t._)`{error: ${e}, tag: ${r}, tagValue: ${n}}`
		},
		code(e) {
			let { gen: o, data: s, schema: c, parentSchema: l, it: u } = e, { oneOf: d } = l;
			if (!u.opts.discriminator) throw Error(`discriminator: requires discriminator option`);
			let f = c.propertyName;
			if (typeof f != `string`) throw Error(`discriminator: requires propertyName`);
			if (c.mapping) throw Error(`discriminator: mapping is not supported`);
			if (!d) throw Error(`discriminator: requires oneOf keyword`);
			let p = o.let(`valid`, !1), m = o.const(`tag`, (0, t._)`${s}${(0, t.getProperty)(f)}`);
			o.if((0, t._)`typeof ${m} == "string"`, () => function() {
				let s = function() {
					let e = {}, t = o(l), n = !0;
					for (let e = 0; e < d.length; e++) {
						let c = d[e];
						if (c?.$ref && !(0, a.schemaHasRulesButRef)(c, u.self.RULES)) {
							let e = c.$ref;
							if ((c = r.resolveRef.call(u.self, u.schemaEnv.root, u.baseId, e)) instanceof r.SchemaEnv && (c = c.schema), c === void 0) throw new i.default(u.opts.uriResolver, u.baseId, e);
						}
						let l = c?.properties?.[f];
						if (typeof l != `object`) throw Error(`discriminator: oneOf subschemas (or referenced schemas) must have "properties/${f}"`);
						n &&= t || o(c), s(l, e);
					}
					if (!n) throw Error(`discriminator: "${f}" must be required`);
					return e;
					function o({ required: e }) {
						return Array.isArray(e) && e.includes(f);
					}
					function s(e, t) {
						if (e.const) c(e.const, t);
						else if (e.enum) for (let n of e.enum) c(n, t);
						else throw Error(`discriminator: "properties/${f}" must have "const" or "enum"`);
					}
					function c(t, n) {
						if (typeof t != `string` || t in e) throw Error(`discriminator: "${f}" values must be unique strings`);
						e[t] = n;
					}
				}();
				o.if(!1);
				for (let e in s) o.elseIf((0, t._)`${m} === ${e}`), o.assign(p, h(s[e]));
				o.else(), e.error(!1, {
					discrError: n.DiscrError.Mapping,
					tag: m,
					tagName: f
				}), o.endIf();
			}(), () => e.error(!1, {
				discrError: n.DiscrError.Tag,
				tag: m,
				tagName: f
			})), e.ok(p);
			function h(n) {
				let r = o.name(`valid`), i = e.subschema({
					keyword: `oneOf`,
					schemaProp: n
				}, r);
				return e.mergeEvaluated(i, t.Name), r;
			}
		}
	};
})), pv = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `http://json-schema.org/draft-07/schema#`,
		$id: `http://json-schema.org/draft-07/schema#`,
		title: `Core schema meta-schema`,
		definitions: {
			schemaArray: {
				type: `array`,
				minItems: 1,
				items: { $ref: `#` }
			},
			nonNegativeInteger: {
				type: `integer`,
				minimum: 0
			},
			nonNegativeIntegerDefault0: { allOf: [{ $ref: `#/definitions/nonNegativeInteger` }, { default: 0 }] },
			simpleTypes: { enum: [
				`array`,
				`boolean`,
				`integer`,
				`null`,
				`number`,
				`object`,
				`string`
			] },
			stringArray: {
				type: `array`,
				items: { type: `string` },
				uniqueItems: !0,
				default: []
			}
		},
		type: [`object`, `boolean`],
		properties: {
			$id: {
				type: `string`,
				format: `uri-reference`
			},
			$schema: {
				type: `string`,
				format: `uri`
			},
			$ref: {
				type: `string`,
				format: `uri-reference`
			},
			$comment: { type: `string` },
			title: { type: `string` },
			description: { type: `string` },
			default: !0,
			readOnly: {
				type: `boolean`,
				default: !1
			},
			examples: {
				type: `array`,
				items: !0
			},
			multipleOf: {
				type: `number`,
				exclusiveMinimum: 0
			},
			maximum: { type: `number` },
			exclusiveMaximum: { type: `number` },
			minimum: { type: `number` },
			exclusiveMinimum: { type: `number` },
			maxLength: { $ref: `#/definitions/nonNegativeInteger` },
			minLength: { $ref: `#/definitions/nonNegativeIntegerDefault0` },
			pattern: {
				type: `string`,
				format: `regex`
			},
			additionalItems: { $ref: `#` },
			items: {
				anyOf: [{ $ref: `#` }, { $ref: `#/definitions/schemaArray` }],
				default: !0
			},
			maxItems: { $ref: `#/definitions/nonNegativeInteger` },
			minItems: { $ref: `#/definitions/nonNegativeIntegerDefault0` },
			uniqueItems: {
				type: `boolean`,
				default: !1
			},
			contains: { $ref: `#` },
			maxProperties: { $ref: `#/definitions/nonNegativeInteger` },
			minProperties: { $ref: `#/definitions/nonNegativeIntegerDefault0` },
			required: { $ref: `#/definitions/stringArray` },
			additionalProperties: { $ref: `#` },
			definitions: {
				type: `object`,
				additionalProperties: { $ref: `#` },
				default: {}
			},
			properties: {
				type: `object`,
				additionalProperties: { $ref: `#` },
				default: {}
			},
			patternProperties: {
				type: `object`,
				additionalProperties: { $ref: `#` },
				propertyNames: { format: `regex` },
				default: {}
			},
			dependencies: {
				type: `object`,
				additionalProperties: { anyOf: [{ $ref: `#` }, { $ref: `#/definitions/stringArray` }] }
			},
			propertyNames: { $ref: `#` },
			const: !0,
			enum: {
				type: `array`,
				items: !0,
				minItems: 1,
				uniqueItems: !0
			},
			type: { anyOf: [{ $ref: `#/definitions/simpleTypes` }, {
				type: `array`,
				items: { $ref: `#/definitions/simpleTypes` },
				minItems: 1,
				uniqueItems: !0
			}] },
			format: { type: `string` },
			contentMediaType: { type: `string` },
			contentEncoding: { type: `string` },
			if: { $ref: `#` },
			then: { $ref: `#` },
			else: { $ref: `#` },
			allOf: { $ref: `#/definitions/schemaArray` },
			anyOf: { $ref: `#/definitions/schemaArray` },
			oneOf: { $ref: `#/definitions/schemaArray` },
			not: { $ref: `#` }
		},
		default: !0
	};
})), mv = /* @__PURE__ */ e(((e, t) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.MissingRefError = e.ValidationError = e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = e.Ajv = void 0;
	let n = l1(), r = uv(), i = fv(), a = pv(), o = [`/properties`], s = `http://json-schema.org/draft-07/schema`;
	var c = class extends n.default {
		_addVocabularies() {
			super._addVocabularies(), r.default.forEach((e) => this.addVocabulary(e)), this.opts.discriminator && this.addKeyword(i.default);
		}
		_addDefaultMetaSchema() {
			if (super._addDefaultMetaSchema(), !this.opts.meta) return;
			let e = this.opts.$data ? this.$dataMetaSchema(a, o) : a;
			this.addMetaSchema(e, s, !1), this.refs[`http://json-schema.org/schema`] = s;
		}
		defaultMeta() {
			return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(s) ? s : void 0);
		}
	};
	e.Ajv = c, t.exports = e = c, t.exports.Ajv = c, Object.defineProperty(e, "__esModule", { value: !0 }), e.default = c;
	var l = e1();
	Object.defineProperty(e, "KeywordCxt", {
		enumerable: !0,
		get: function() {
			return l.KeywordCxt;
		}
	});
	var u = Q();
	Object.defineProperty(e, "_", {
		enumerable: !0,
		get: function() {
			return u._;
		}
	}), Object.defineProperty(e, "str", {
		enumerable: !0,
		get: function() {
			return u.str;
		}
	}), Object.defineProperty(e, "stringify", {
		enumerable: !0,
		get: function() {
			return u.stringify;
		}
	}), Object.defineProperty(e, "nil", {
		enumerable: !0,
		get: function() {
			return u.nil;
		}
	}), Object.defineProperty(e, "Name", {
		enumerable: !0,
		get: function() {
			return u.Name;
		}
	}), Object.defineProperty(e, "CodeGen", {
		enumerable: !0,
		get: function() {
			return u.CodeGen;
		}
	});
	var d = t1();
	Object.defineProperty(e, "ValidationError", {
		enumerable: !0,
		get: function() {
			return d.default;
		}
	});
	var f = n1();
	Object.defineProperty(e, "MissingRefError", {
		enumerable: !0,
		get: function() {
			return f.default;
		}
	});
})), hv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.dynamicAnchor = void 0;
	let t = Q(), n = a_(), r = r1(), i = d1();
	function a(e, a) {
		let { gen: o, it: s } = e;
		s.schemaEnv.root.dynamicAnchors[a] = !0;
		let c = (0, t._)`${n.default.dynamicAnchors}${(0, t.getProperty)(a)}`, l = s.errSchemaPath === `#` ? s.validateName : function(e) {
			let { schemaEnv: t, schema: n, self: a } = e.it, { root: o, baseId: s, localRefs: c, meta: l } = t.root, { schemaId: u } = a.opts, d = new r.SchemaEnv({
				schema: n,
				schemaId: u,
				root: o,
				baseId: s,
				localRefs: c,
				meta: l
			});
			return r.compileSchema.call(a, d), (0, i.getValidate)(e, d);
		}(e);
		o.if((0, t._)`!${c}`, () => o.assign(c, l));
	}
	e.dynamicAnchor = a, e.default = {
		keyword: `$dynamicAnchor`,
		schemaType: `string`,
		code: (e) => a(e, e.schema)
	};
})), gv = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.dynamicRef = void 0;
	let t = Q(), n = a_(), r = d1();
	function i(e, i) {
		let { gen: a, keyword: o, it: s } = e;
		if (i[0] !== `#`) throw Error(`"${o}" only supports hash fragment reference`);
		let c = i.slice(1);
		if (s.allErrors) l();
		else {
			let t = a.let(`valid`, !1);
			l(t), e.ok(t);
		}
		function l(e) {
			if (s.schemaEnv.root.dynamicAnchors[c]) {
				let r = a.let(`_v`, (0, t._)`${n.default.dynamicAnchors}${(0, t.getProperty)(c)}`);
				a.if(r, u(r, e), u(s.validateName, e));
			} else u(s.validateName, e)();
		}
		function u(t, n) {
			return n ? () => a.block(() => {
				(0, r.callRef)(e, t), a.let(n, !0);
			}) : () => (0, r.callRef)(e, t);
		}
	}
	e.dynamicRef = i, e.default = {
		keyword: `$dynamicRef`,
		schemaType: `string`,
		code: (e) => i(e, e.schema)
	};
})), _v = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = hv(), n = $();
	e.default = {
		keyword: `$recursiveAnchor`,
		schemaType: `boolean`,
		code(e) {
			e.schema ? (0, t.dynamicAnchor)(e, ``) : (0, n.checkStrictMode)(e.it, `$recursiveAnchor: false is ignored`);
		}
	};
})), ey = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = gv();
	e.default = {
		keyword: `$recursiveRef`,
		schemaType: `string`,
		code: (e) => (0, t.dynamicRef)(e, e.schema)
	};
})), ty = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = hv(), n = gv(), r = _v(), i = ey();
	e.default = [
		t.default,
		n.default,
		r.default,
		i.default
	];
})), ny = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = p0();
	e.default = {
		keyword: `dependentRequired`,
		type: `object`,
		schemaType: `object`,
		error: t.error,
		code: (e) => (0, t.validatePropertyDeps)(e)
	};
})), ry = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = p0();
	e.default = {
		keyword: `dependentSchemas`,
		type: `object`,
		schemaType: `object`,
		code: (e) => (0, t.validateSchemaDeps)(e)
	};
})), iy = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = $();
	e.default = {
		keyword: [`maxContains`, `minContains`],
		type: `array`,
		schemaType: `number`,
		code({ keyword: e, parentSchema: n, it: r }) {
			n.contains === void 0 && (0, t.checkStrictMode)(r, `"${e}" without "contains" is ignored`);
		}
	};
})), ay = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = ny(), n = ry(), r = iy();
	e.default = [
		t.default,
		n.default,
		r.default
	];
})), oy = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $(), r = a_();
	e.default = {
		keyword: `unevaluatedProperties`,
		type: `object`,
		schemaType: [`boolean`, `object`],
		trackErrors: !0,
		error: {
			message: `must NOT have unevaluated properties`,
			params: ({ params: e }) => (0, t._)`{unevaluatedProperty: ${e.unevaluatedProperty}}`
		},
		code(e) {
			let { gen: i, schema: a, data: o, errsCount: s, it: c } = e;
			/* istanbul ignore if */
			if (!s) throw Error(`ajv implementation error`);
			let { allErrors: l, props: u } = c;
			u instanceof t.Name ? i.if((0, t._)`${u} !== true`, () => i.forIn(`key`, o, (e) => i.if(function(e, n) {
				return (0, t._)`!${e} || !${e}[${n}]`;
			}(u, e), () => d(e)))) : u !== !0 && i.forIn(`key`, o, (e) => u === void 0 ? d(e) : i.if(function(e, n) {
				let r = [];
				for (let i in e) e[i] === !0 && r.push((0, t._)`${n} !== ${i}`);
				return (0, t.and)(...r);
			}(u, e), () => d(e))), c.props = !0, e.ok((0, t._)`${s} === ${r.default.errors}`);
			function d(r) {
				if (a === !1) e.setParams({ unevaluatedProperty: r }), e.error(), l || i.break();
				else if (!(0, n.alwaysValidSchema)(c, a)) {
					let a = i.name(`valid`);
					e.subschema({
						keyword: `unevaluatedProperties`,
						dataProp: r,
						dataPropType: n.Type.Str
					}, a), l || i.if((0, t.not)(a), () => i.break());
				}
			}
		}
	};
})), sy = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = Q(), n = $();
	e.default = {
		keyword: `unevaluatedItems`,
		type: `array`,
		schemaType: [`boolean`, `object`],
		error: {
			message: ({ params: { len: e } }) => (0, t.str)`must NOT have more than ${e} items`,
			params: ({ params: { len: e } }) => (0, t._)`{limit: ${e}}`
		},
		code(e) {
			let { gen: r, schema: i, data: a, it: o } = e, s = o.items || 0;
			if (s === !0) return;
			let c = r.const(`len`, (0, t._)`${a}.length`);
			if (i === !1) e.setParams({ len: s }), e.fail((0, t._)`${c} > ${s}`);
			else if (typeof i == `object` && !(0, n.alwaysValidSchema)(o, i)) {
				let i = r.var(`valid`, (0, t._)`${c} <= ${s}`);
				r.if((0, t.not)(i), () => function(i, a) {
					r.forRange(`i`, a, c, (a) => {
						e.subschema({
							keyword: `unevaluatedItems`,
							dataProp: a,
							dataPropType: n.Type.Num
						}, i), o.allErrors || r.if((0, t.not)(i), () => r.break());
					});
				}(i, s)), e.ok(i);
			}
			o.items = !0;
		}
	};
})), cy = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = oy(), n = sy();
	e.default = [t.default, n.default];
})), ly = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2019-09/schema`,
		$id: `https://json-schema.org/draft/2019-09/schema`,
		$vocabulary: {
			"https://json-schema.org/draft/2019-09/vocab/core": !0,
			"https://json-schema.org/draft/2019-09/vocab/applicator": !0,
			"https://json-schema.org/draft/2019-09/vocab/validation": !0,
			"https://json-schema.org/draft/2019-09/vocab/meta-data": !0,
			"https://json-schema.org/draft/2019-09/vocab/format": !1,
			"https://json-schema.org/draft/2019-09/vocab/content": !0
		},
		$recursiveAnchor: !0,
		title: `Core and Validation specifications meta-schema`,
		allOf: [
			{ $ref: `meta/core` },
			{ $ref: `meta/applicator` },
			{ $ref: `meta/validation` },
			{ $ref: `meta/meta-data` },
			{ $ref: `meta/format` },
			{ $ref: `meta/content` }
		],
		type: [`object`, `boolean`],
		properties: {
			definitions: {
				$comment: `While no longer an official keyword as it is replaced by $defs, this keyword is retained in the meta-schema to prevent incompatible extensions as it remains in common use.`,
				type: `object`,
				additionalProperties: { $recursiveRef: `#` },
				default: {}
			},
			dependencies: {
				$comment: `"dependencies" is no longer a keyword, but schema authors should avoid redefining it to facilitate a smooth transition to "dependentSchemas" and "dependentRequired"`,
				type: `object`,
				additionalProperties: { anyOf: [{ $recursiveRef: `#` }, { $ref: `meta/validation#/$defs/stringArray` }] }
			}
		}
	};
})), uy = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2019-09/schema`,
		$id: `https://json-schema.org/draft/2019-09/meta/applicator`,
		$vocabulary: { "https://json-schema.org/draft/2019-09/vocab/applicator": !0 },
		$recursiveAnchor: !0,
		title: `Applicator vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			additionalItems: { $recursiveRef: `#` },
			unevaluatedItems: { $recursiveRef: `#` },
			items: { anyOf: [{ $recursiveRef: `#` }, { $ref: `#/$defs/schemaArray` }] },
			contains: { $recursiveRef: `#` },
			additionalProperties: { $recursiveRef: `#` },
			unevaluatedProperties: { $recursiveRef: `#` },
			properties: {
				type: `object`,
				additionalProperties: { $recursiveRef: `#` },
				default: {}
			},
			patternProperties: {
				type: `object`,
				additionalProperties: { $recursiveRef: `#` },
				propertyNames: { format: `regex` },
				default: {}
			},
			dependentSchemas: {
				type: `object`,
				additionalProperties: { $recursiveRef: `#` }
			},
			propertyNames: { $recursiveRef: `#` },
			if: { $recursiveRef: `#` },
			then: { $recursiveRef: `#` },
			else: { $recursiveRef: `#` },
			allOf: { $ref: `#/$defs/schemaArray` },
			anyOf: { $ref: `#/$defs/schemaArray` },
			oneOf: { $ref: `#/$defs/schemaArray` },
			not: { $recursiveRef: `#` }
		},
		$defs: { schemaArray: {
			type: `array`,
			minItems: 1,
			items: { $recursiveRef: `#` }
		} }
	};
})), dy = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2019-09/schema`,
		$id: `https://json-schema.org/draft/2019-09/meta/content`,
		$vocabulary: { "https://json-schema.org/draft/2019-09/vocab/content": !0 },
		$recursiveAnchor: !0,
		title: `Content vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			contentMediaType: { type: `string` },
			contentEncoding: { type: `string` },
			contentSchema: { $recursiveRef: `#` }
		}
	};
})), fy = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2019-09/schema`,
		$id: `https://json-schema.org/draft/2019-09/meta/core`,
		$vocabulary: { "https://json-schema.org/draft/2019-09/vocab/core": !0 },
		$recursiveAnchor: !0,
		title: `Core vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			$id: {
				type: `string`,
				format: `uri-reference`,
				$comment: `Non-empty fragments not allowed.`,
				pattern: `^[^#]*#?$`
			},
			$schema: {
				type: `string`,
				format: `uri`
			},
			$anchor: {
				type: `string`,
				pattern: `^[A-Za-z][-A-Za-z0-9.:_]*$`
			},
			$ref: {
				type: `string`,
				format: `uri-reference`
			},
			$recursiveRef: {
				type: `string`,
				format: `uri-reference`
			},
			$recursiveAnchor: {
				type: `boolean`,
				default: !1
			},
			$vocabulary: {
				type: `object`,
				propertyNames: {
					type: `string`,
					format: `uri`
				},
				additionalProperties: { type: `boolean` }
			},
			$comment: { type: `string` },
			$defs: {
				type: `object`,
				additionalProperties: { $recursiveRef: `#` },
				default: {}
			}
		}
	};
})), py = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2019-09/schema`,
		$id: `https://json-schema.org/draft/2019-09/meta/format`,
		$vocabulary: { "https://json-schema.org/draft/2019-09/vocab/format": !0 },
		$recursiveAnchor: !0,
		title: `Format vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: { format: { type: `string` } }
	};
})), my = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2019-09/schema`,
		$id: `https://json-schema.org/draft/2019-09/meta/meta-data`,
		$vocabulary: { "https://json-schema.org/draft/2019-09/vocab/meta-data": !0 },
		$recursiveAnchor: !0,
		title: `Meta-data vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			title: { type: `string` },
			description: { type: `string` },
			default: !0,
			deprecated: {
				type: `boolean`,
				default: !1
			},
			readOnly: {
				type: `boolean`,
				default: !1
			},
			writeOnly: {
				type: `boolean`,
				default: !1
			},
			examples: {
				type: `array`,
				items: !0
			}
		}
	};
})), hy = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2019-09/schema`,
		$id: `https://json-schema.org/draft/2019-09/meta/validation`,
		$vocabulary: { "https://json-schema.org/draft/2019-09/vocab/validation": !0 },
		$recursiveAnchor: !0,
		title: `Validation vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			multipleOf: {
				type: `number`,
				exclusiveMinimum: 0
			},
			maximum: { type: `number` },
			exclusiveMaximum: { type: `number` },
			minimum: { type: `number` },
			exclusiveMinimum: { type: `number` },
			maxLength: { $ref: `#/$defs/nonNegativeInteger` },
			minLength: { $ref: `#/$defs/nonNegativeIntegerDefault0` },
			pattern: {
				type: `string`,
				format: `regex`
			},
			maxItems: { $ref: `#/$defs/nonNegativeInteger` },
			minItems: { $ref: `#/$defs/nonNegativeIntegerDefault0` },
			uniqueItems: {
				type: `boolean`,
				default: !1
			},
			maxContains: { $ref: `#/$defs/nonNegativeInteger` },
			minContains: {
				$ref: `#/$defs/nonNegativeInteger`,
				default: 1
			},
			maxProperties: { $ref: `#/$defs/nonNegativeInteger` },
			minProperties: { $ref: `#/$defs/nonNegativeIntegerDefault0` },
			required: { $ref: `#/$defs/stringArray` },
			dependentRequired: {
				type: `object`,
				additionalProperties: { $ref: `#/$defs/stringArray` }
			},
			const: !0,
			enum: {
				type: `array`,
				items: !0
			},
			type: { anyOf: [{ $ref: `#/$defs/simpleTypes` }, {
				type: `array`,
				items: { $ref: `#/$defs/simpleTypes` },
				minItems: 1,
				uniqueItems: !0
			}] }
		},
		$defs: {
			nonNegativeInteger: {
				type: `integer`,
				minimum: 0
			},
			nonNegativeIntegerDefault0: {
				$ref: `#/$defs/nonNegativeInteger`,
				default: 0
			},
			simpleTypes: { enum: [
				`array`,
				`boolean`,
				`integer`,
				`null`,
				`number`,
				`object`,
				`string`
			] },
			stringArray: {
				type: `array`,
				items: { type: `string` },
				uniqueItems: !0,
				default: []
			}
		}
	};
})), gy = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = ly(), n = uy(), r = dy(), i = fy(), a = py(), o = my(), s = hy(), c = [`/properties`];
	e.default = function(e) {
		return [
			t,
			n,
			r,
			i,
			l(this, a),
			o,
			l(this, s)
		].forEach((e) => this.addMetaSchema(e, void 0, !1)), this;
		function l(t, n) {
			return e ? t.$dataMetaSchema(n, c) : n;
		}
	};
})), _y = /* @__PURE__ */ e(((e, t) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.MissingRefError = e.ValidationError = e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = e.Ajv2019 = void 0;
	let n = l1(), r = uv(), i = ty(), a = ay(), o = cy(), s = fv(), c = gy(), l = `https://json-schema.org/draft/2019-09/schema`;
	var u = class extends n.default {
		constructor(e = {}) {
			super({
				...e,
				dynamicRef: !0,
				next: !0,
				unevaluated: !0
			});
		}
		_addVocabularies() {
			super._addVocabularies(), this.addVocabulary(i.default), r.default.forEach((e) => this.addVocabulary(e)), this.addVocabulary(a.default), this.addVocabulary(o.default), this.opts.discriminator && this.addKeyword(s.default);
		}
		_addDefaultMetaSchema() {
			super._addDefaultMetaSchema();
			let { $data: e, meta: t } = this.opts;
			t && (c.default.call(this, e), this.refs[`http://json-schema.org/schema`] = l);
		}
		defaultMeta() {
			return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(l) ? l : void 0);
		}
	};
	e.Ajv2019 = u, t.exports = e = u, t.exports.Ajv2019 = u, Object.defineProperty(e, "__esModule", { value: !0 }), e.default = u;
	var d = e1();
	Object.defineProperty(e, "KeywordCxt", {
		enumerable: !0,
		get: function() {
			return d.KeywordCxt;
		}
	});
	var f = Q();
	Object.defineProperty(e, "_", {
		enumerable: !0,
		get: function() {
			return f._;
		}
	}), Object.defineProperty(e, "str", {
		enumerable: !0,
		get: function() {
			return f.str;
		}
	}), Object.defineProperty(e, "stringify", {
		enumerable: !0,
		get: function() {
			return f.stringify;
		}
	}), Object.defineProperty(e, "nil", {
		enumerable: !0,
		get: function() {
			return f.nil;
		}
	}), Object.defineProperty(e, "Name", {
		enumerable: !0,
		get: function() {
			return f.Name;
		}
	}), Object.defineProperty(e, "CodeGen", {
		enumerable: !0,
		get: function() {
			return f.CodeGen;
		}
	});
	var p = t1();
	Object.defineProperty(e, "ValidationError", {
		enumerable: !0,
		get: function() {
			return p.default;
		}
	});
	var m = n1();
	Object.defineProperty(e, "MissingRefError", {
		enumerable: !0,
		get: function() {
			return m.default;
		}
	});
})), e2 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = f1(), n = s0(), r = ov(), i = ty(), a = ay(), o = cy(), s = cv(), c = lv();
	e.default = [
		i.default,
		t.default,
		n.default,
		(0, r.default)(!0),
		s.default,
		c.metadataVocabulary,
		c.contentVocabulary,
		a.default,
		o.default
	];
})), t2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/schema`,
		$vocabulary: {
			"https://json-schema.org/draft/2020-12/vocab/core": !0,
			"https://json-schema.org/draft/2020-12/vocab/applicator": !0,
			"https://json-schema.org/draft/2020-12/vocab/unevaluated": !0,
			"https://json-schema.org/draft/2020-12/vocab/validation": !0,
			"https://json-schema.org/draft/2020-12/vocab/meta-data": !0,
			"https://json-schema.org/draft/2020-12/vocab/format-annotation": !0,
			"https://json-schema.org/draft/2020-12/vocab/content": !0
		},
		$dynamicAnchor: `meta`,
		title: `Core and Validation specifications meta-schema`,
		allOf: [
			{ $ref: `meta/core` },
			{ $ref: `meta/applicator` },
			{ $ref: `meta/unevaluated` },
			{ $ref: `meta/validation` },
			{ $ref: `meta/meta-data` },
			{ $ref: `meta/format-annotation` },
			{ $ref: `meta/content` }
		],
		type: [`object`, `boolean`],
		$comment: `This meta-schema also defines keywords that have appeared in previous drafts in order to prevent incompatible extensions as they remain in common use.`,
		properties: {
			definitions: {
				$comment: `"definitions" has been replaced by "$defs".`,
				type: `object`,
				additionalProperties: { $dynamicRef: `#meta` },
				deprecated: !0,
				default: {}
			},
			dependencies: {
				$comment: `"dependencies" has been split and replaced by "dependentSchemas" and "dependentRequired" in order to serve their differing semantics.`,
				type: `object`,
				additionalProperties: { anyOf: [{ $dynamicRef: `#meta` }, { $ref: `meta/validation#/$defs/stringArray` }] },
				deprecated: !0,
				default: {}
			},
			$recursiveAnchor: {
				$comment: `"$recursiveAnchor" has been replaced by "$dynamicAnchor".`,
				$ref: `meta/core#/$defs/anchorString`,
				deprecated: !0
			},
			$recursiveRef: {
				$comment: `"$recursiveRef" has been replaced by "$dynamicRef".`,
				$ref: `meta/core#/$defs/uriReferenceString`,
				deprecated: !0
			}
		}
	};
})), n2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/meta/applicator`,
		$vocabulary: { "https://json-schema.org/draft/2020-12/vocab/applicator": !0 },
		$dynamicAnchor: `meta`,
		title: `Applicator vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			prefixItems: { $ref: `#/$defs/schemaArray` },
			items: { $dynamicRef: `#meta` },
			contains: { $dynamicRef: `#meta` },
			additionalProperties: { $dynamicRef: `#meta` },
			properties: {
				type: `object`,
				additionalProperties: { $dynamicRef: `#meta` },
				default: {}
			},
			patternProperties: {
				type: `object`,
				additionalProperties: { $dynamicRef: `#meta` },
				propertyNames: { format: `regex` },
				default: {}
			},
			dependentSchemas: {
				type: `object`,
				additionalProperties: { $dynamicRef: `#meta` },
				default: {}
			},
			propertyNames: { $dynamicRef: `#meta` },
			if: { $dynamicRef: `#meta` },
			then: { $dynamicRef: `#meta` },
			else: { $dynamicRef: `#meta` },
			allOf: { $ref: `#/$defs/schemaArray` },
			anyOf: { $ref: `#/$defs/schemaArray` },
			oneOf: { $ref: `#/$defs/schemaArray` },
			not: { $dynamicRef: `#meta` }
		},
		$defs: { schemaArray: {
			type: `array`,
			minItems: 1,
			items: { $dynamicRef: `#meta` }
		} }
	};
})), r2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/meta/unevaluated`,
		$vocabulary: { "https://json-schema.org/draft/2020-12/vocab/unevaluated": !0 },
		$dynamicAnchor: `meta`,
		title: `Unevaluated applicator vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			unevaluatedItems: { $dynamicRef: `#meta` },
			unevaluatedProperties: { $dynamicRef: `#meta` }
		}
	};
})), i2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/meta/content`,
		$vocabulary: { "https://json-schema.org/draft/2020-12/vocab/content": !0 },
		$dynamicAnchor: `meta`,
		title: `Content vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			contentEncoding: { type: `string` },
			contentMediaType: { type: `string` },
			contentSchema: { $dynamicRef: `#meta` }
		}
	};
})), a2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/meta/core`,
		$vocabulary: { "https://json-schema.org/draft/2020-12/vocab/core": !0 },
		$dynamicAnchor: `meta`,
		title: `Core vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			$id: {
				$ref: `#/$defs/uriReferenceString`,
				$comment: `Non-empty fragments not allowed.`,
				pattern: `^[^#]*#?$`
			},
			$schema: { $ref: `#/$defs/uriString` },
			$ref: { $ref: `#/$defs/uriReferenceString` },
			$anchor: { $ref: `#/$defs/anchorString` },
			$dynamicRef: { $ref: `#/$defs/uriReferenceString` },
			$dynamicAnchor: { $ref: `#/$defs/anchorString` },
			$vocabulary: {
				type: `object`,
				propertyNames: { $ref: `#/$defs/uriString` },
				additionalProperties: { type: `boolean` }
			},
			$comment: { type: `string` },
			$defs: {
				type: `object`,
				additionalProperties: { $dynamicRef: `#meta` }
			}
		},
		$defs: {
			anchorString: {
				type: `string`,
				pattern: `^[A-Za-z_][-A-Za-z0-9._]*$`
			},
			uriString: {
				type: `string`,
				format: `uri`
			},
			uriReferenceString: {
				type: `string`,
				format: `uri-reference`
			}
		}
	};
})), o2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/meta/format-annotation`,
		$vocabulary: { "https://json-schema.org/draft/2020-12/vocab/format-annotation": !0 },
		$dynamicAnchor: `meta`,
		title: `Format vocabulary meta-schema for annotation results`,
		type: [`object`, `boolean`],
		properties: { format: { type: `string` } }
	};
})), s2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/meta/meta-data`,
		$vocabulary: { "https://json-schema.org/draft/2020-12/vocab/meta-data": !0 },
		$dynamicAnchor: `meta`,
		title: `Meta-data vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			title: { type: `string` },
			description: { type: `string` },
			default: !0,
			deprecated: {
				type: `boolean`,
				default: !1
			},
			readOnly: {
				type: `boolean`,
				default: !1
			},
			writeOnly: {
				type: `boolean`,
				default: !1
			},
			examples: {
				type: `array`,
				items: !0
			}
		}
	};
})), c2 = /* @__PURE__ */ e(((e, t) => {
	t.exports = {
		$schema: `https://json-schema.org/draft/2020-12/schema`,
		$id: `https://json-schema.org/draft/2020-12/meta/validation`,
		$vocabulary: { "https://json-schema.org/draft/2020-12/vocab/validation": !0 },
		$dynamicAnchor: `meta`,
		title: `Validation vocabulary meta-schema`,
		type: [`object`, `boolean`],
		properties: {
			type: { anyOf: [{ $ref: `#/$defs/simpleTypes` }, {
				type: `array`,
				items: { $ref: `#/$defs/simpleTypes` },
				minItems: 1,
				uniqueItems: !0
			}] },
			const: !0,
			enum: {
				type: `array`,
				items: !0
			},
			multipleOf: {
				type: `number`,
				exclusiveMinimum: 0
			},
			maximum: { type: `number` },
			exclusiveMaximum: { type: `number` },
			minimum: { type: `number` },
			exclusiveMinimum: { type: `number` },
			maxLength: { $ref: `#/$defs/nonNegativeInteger` },
			minLength: { $ref: `#/$defs/nonNegativeIntegerDefault0` },
			pattern: {
				type: `string`,
				format: `regex`
			},
			maxItems: { $ref: `#/$defs/nonNegativeInteger` },
			minItems: { $ref: `#/$defs/nonNegativeIntegerDefault0` },
			uniqueItems: {
				type: `boolean`,
				default: !1
			},
			maxContains: { $ref: `#/$defs/nonNegativeInteger` },
			minContains: {
				$ref: `#/$defs/nonNegativeInteger`,
				default: 1
			},
			maxProperties: { $ref: `#/$defs/nonNegativeInteger` },
			minProperties: { $ref: `#/$defs/nonNegativeIntegerDefault0` },
			required: { $ref: `#/$defs/stringArray` },
			dependentRequired: {
				type: `object`,
				additionalProperties: { $ref: `#/$defs/stringArray` }
			}
		},
		$defs: {
			nonNegativeInteger: {
				type: `integer`,
				minimum: 0
			},
			nonNegativeIntegerDefault0: {
				$ref: `#/$defs/nonNegativeInteger`,
				default: 0
			},
			simpleTypes: { enum: [
				`array`,
				`boolean`,
				`integer`,
				`null`,
				`number`,
				`object`,
				`string`
			] },
			stringArray: {
				type: `array`,
				items: { type: `string` },
				uniqueItems: !0,
				default: []
			}
		}
	};
})), l2 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let t = t2(), n = n2(), r = r2(), i = i2(), a = a2(), o = o2(), s = s2(), c = c2(), l = [`/properties`];
	e.default = function(e) {
		return [
			t,
			n,
			r,
			i,
			a,
			u(this, o),
			s,
			u(this, c)
		].forEach((e) => this.addMetaSchema(e, void 0, !1)), this;
		function u(t, n) {
			return e ? t.$dataMetaSchema(n, l) : n;
		}
	};
})), u2 = /* @__PURE__ */ e(((e, t) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.MissingRefError = e.ValidationError = e.CodeGen = e.Name = e.nil = e.stringify = e.str = e._ = e.KeywordCxt = e.Ajv2020 = void 0;
	let n = l1(), r = e2(), i = fv(), a = l2(), o = `https://json-schema.org/draft/2020-12/schema`;
	var s = class extends n.default {
		constructor(e = {}) {
			super({
				...e,
				dynamicRef: !0,
				next: !0,
				unevaluated: !0
			});
		}
		_addVocabularies() {
			super._addVocabularies(), r.default.forEach((e) => this.addVocabulary(e)), this.opts.discriminator && this.addKeyword(i.default);
		}
		_addDefaultMetaSchema() {
			super._addDefaultMetaSchema();
			let { $data: e, meta: t } = this.opts;
			t && (a.default.call(this, e), this.refs[`http://json-schema.org/schema`] = o);
		}
		defaultMeta() {
			return this.opts.defaultMeta = super.defaultMeta() || (this.getSchema(o) ? o : void 0);
		}
	};
	e.Ajv2020 = s, t.exports = e = s, t.exports.Ajv2020 = s, Object.defineProperty(e, "__esModule", { value: !0 }), e.default = s;
	var c = e1();
	Object.defineProperty(e, "KeywordCxt", {
		enumerable: !0,
		get: function() {
			return c.KeywordCxt;
		}
	});
	var l = Q();
	Object.defineProperty(e, "_", {
		enumerable: !0,
		get: function() {
			return l._;
		}
	}), Object.defineProperty(e, "str", {
		enumerable: !0,
		get: function() {
			return l.str;
		}
	}), Object.defineProperty(e, "stringify", {
		enumerable: !0,
		get: function() {
			return l.stringify;
		}
	}), Object.defineProperty(e, "nil", {
		enumerable: !0,
		get: function() {
			return l.nil;
		}
	}), Object.defineProperty(e, "Name", {
		enumerable: !0,
		get: function() {
			return l.Name;
		}
	}), Object.defineProperty(e, "CodeGen", {
		enumerable: !0,
		get: function() {
			return l.CodeGen;
		}
	});
	var u = t1();
	Object.defineProperty(e, "ValidationError", {
		enumerable: !0,
		get: function() {
			return u.default;
		}
	});
	var d = n1();
	Object.defineProperty(e, "MissingRefError", {
		enumerable: !0,
		get: function() {
			return d.default;
		}
	});
})), d2 = /* @__PURE__ */ e(((e) => {
	function t(e, t) {
		return {
			validate: e,
			compare: t
		};
	}
	Object.defineProperty(e, "__esModule", { value: !0 }), e.formatNames = e.fastFormats = e.fullFormats = void 0, e.fullFormats = {
		date: t(i, a),
		time: t(s(!0), c),
		"date-time": t(d(!0), f),
		"iso-time": t(s(), l),
		"iso-date-time": t(d(), p),
		duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
		uri: function(e) {
			return m.test(e) && h.test(e);
		},
		"uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
		"uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
		url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
		email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
		hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
		ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
		ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
		regex: function(e) {
			if (b.test(e)) return !1;
			try {
				return new RegExp(e), !0;
			} catch {
				return !1;
			}
		},
		uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
		"json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
		"json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
		"relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
		byte: function(e) {
			return g.lastIndex = 0, g.test(e);
		},
		int32: {
			type: `number`,
			validate: function(e) {
				return Number.isInteger(e) && e <= v && e >= _;
			}
		},
		int64: {
			type: `number`,
			validate: function(e) {
				return Number.isInteger(e);
			}
		},
		float: {
			type: `number`,
			validate: y
		},
		double: {
			type: `number`,
			validate: y
		},
		password: !0,
		binary: !0
	}, e.fastFormats = {
		...e.fullFormats,
		date: t(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, a),
		time: t(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, c),
		"date-time": t(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, f),
		"iso-time": t(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, l),
		"iso-date-time": t(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, p),
		uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
		"uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
		email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
	}, e.formatNames = Object.keys(e.fullFormats);
	let n = /^(\d\d\d\d)-(\d\d)-(\d\d)$/, r = [
		0,
		31,
		28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	];
	function i(e) {
		let t = n.exec(e);
		if (!t) return !1;
		let i = +t[1], a = +t[2], o = +t[3];
		return a >= 1 && a <= 12 && o >= 1 && o <= (a === 2 && i % 4 == 0 && (i % 100 != 0 || i % 400 == 0) ? 29 : r[a]);
	}
	function a(e, t) {
		if (e && t) return e > t ? 1 : e < t ? -1 : 0;
	}
	let o = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
	function s(e) {
		return function(t) {
			let n = o.exec(t);
			if (!n) return !1;
			let r = +n[1], i = +n[2], a = +n[3], s = n[4], c = n[5] === `-` ? -1 : 1, l = +(n[6] || 0), u = +(n[7] || 0);
			if (l > 23 || u > 59 || e && !s) return !1;
			if (r <= 23 && i <= 59 && a < 60) return !0;
			let d = i - u * c, f = r - l * c - +(d < 0);
			return (f === 23 || f === -1) && (d === 59 || d === -1) && a < 61;
		};
	}
	function c(e, t) {
		if (!(e && t)) return;
		let n = (/* @__PURE__ */ new Date(`2020-01-01T` + e)).valueOf(), r = (/* @__PURE__ */ new Date(`2020-01-01T` + t)).valueOf();
		if (n && r) return n - r;
	}
	function l(e, t) {
		if (!(e && t)) return;
		let n = o.exec(e), r = o.exec(t);
		if (n && r) return e = n[1] + n[2] + n[3], t = r[1] + r[2] + r[3], e > t ? 1 : e < t ? -1 : 0;
	}
	let u = /t|\s/i;
	function d(e) {
		let t = s(e);
		return function(e) {
			let n = e.split(u);
			return n.length === 2 && i(n[0]) && t(n[1]);
		};
	}
	function f(e, t) {
		if (!(e && t)) return;
		let n = new Date(e).valueOf(), r = new Date(t).valueOf();
		if (n && r) return n - r;
	}
	function p(e, t) {
		if (!(e && t)) return;
		let [n, r] = e.split(u), [i, o] = t.split(u), s = a(n, i);
		if (s !== void 0) return s || c(r, o);
	}
	let m = /\/|:/, h = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i, g = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm, _ = -(2 ** 31), v = 2 ** 31 - 1;
	function y() {
		return !0;
	}
	let b = /[^\\]\\Z/;
})), f2 = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.formatLimitDefinition = void 0;
	let t = mv(), n = Q(), r = n.operators, i = {
		formatMaximum: {
			okStr: `<=`,
			ok: r.LTE,
			fail: r.GT
		},
		formatMinimum: {
			okStr: `>=`,
			ok: r.GTE,
			fail: r.LT
		},
		formatExclusiveMaximum: {
			okStr: `<`,
			ok: r.LT,
			fail: r.GTE
		},
		formatExclusiveMinimum: {
			okStr: `>`,
			ok: r.GT,
			fail: r.LTE
		}
	};
	e.formatLimitDefinition = {
		keyword: Object.keys(i),
		type: `string`,
		schemaType: `string`,
		$data: !0,
		error: {
			message: ({ keyword: e, schemaCode: t }) => (0, n.str)`should be ${i[e].okStr} ${t}`,
			params: ({ keyword: e, schemaCode: t }) => (0, n._)`{comparison: ${i[e].okStr}, limit: ${t}}`
		},
		code(e) {
			let { gen: r, data: a, schemaCode: o, keyword: s, it: c } = e, { opts: l, self: u } = c;
			if (!l.validateFormats) return;
			let d = new t.KeywordCxt(c, u.RULES.all.format.definition, `format`);
			d.$data ? function() {
				let t = r.scopeValue(`formats`, {
					ref: u.formats,
					code: l.code.formats
				}), i = r.const(`fmt`, (0, n._)`${t}[${d.schemaCode}]`);
				e.fail$data((0, n.or)((0, n._)`typeof ${i} != "object"`, (0, n._)`${i} instanceof RegExp`, (0, n._)`typeof ${i}.compare != "function"`, f(i)));
			}() : function() {
				let t = d.schema, i = u.formats[t];
				if (!i || i === !0) return;
				if (typeof i != `object` || i instanceof RegExp || typeof i.compare != `function`) throw Error(`"${s}": format "${t}" does not define "compare" function`);
				let a = r.scopeValue(`formats`, {
					key: t,
					ref: i,
					code: l.code.formats ? (0, n._)`${l.code.formats}${(0, n.getProperty)(t)}` : void 0
				});
				e.fail$data(f(a));
			}();
			function f(e) {
				return (0, n._)`${e}.compare(${a}, ${o}) ${i[s].fail} 0`;
			}
		},
		dependencies: [`format`]
	}, e.default = (t) => (t.addKeyword(e.formatLimitDefinition), t);
})), p2 = /* @__PURE__ */ e(((e, t) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	let n = d2(), r = f2(), i = Q(), a = new i.Name(`fullFormats`), o = new i.Name(`fastFormats`), s = (e, t = { keywords: !0 }) => {
		if (Array.isArray(t)) return c(e, t, n.fullFormats, a), e;
		let [i, s] = t.mode === `fast` ? [n.fastFormats, o] : [n.fullFormats, a];
		return c(e, t.formats || n.formatNames, i, s), t.keywords && (0, r.default)(e), e;
	};
	function c(e, t, n, r) {
		var a;
		(a = e.opts.code).formats ?? (a.formats = (0, i._)`require("ajv-formats/dist/formats").${r}`);
		for (let r of t) e.addFormat(r, n[r]);
	}
	s.get = (e, t = `full`) => {
		let r = (t === `fast` ? n.fastFormats : n.fullFormats)[e];
		if (!r) throw Error(`Unknown format "${e}"`);
		return r;
	}, t.exports = e = s, Object.defineProperty(e, "__esModule", { value: !0 }), e.default = s;
})), m2 = mv(), h2 = _y(), g2 = u2();
const _2 = (/* @__PURE__ */ t$1(p2(), 1)).default;
function e4(e) {
	let t = new e({
		strict: !1,
		validateFormats: !0,
		validateSchema: !1,
		allErrors: !0
	});
	return _2(t), t;
}
var t4 = class {
	_ajv;
	_ajvDraft7;
	_ajv2019;
	_userAjv;
	constructor(e) {
		this._userAjv = e !== void 0, this._ajv = e;
	}
	get ajv() {
		return this._ajv ??= e4(g2.Ajv2020);
	}
	_engineFor(e) {
		if (this._userAjv) return this.ajv;
		let t = a$1(e, `pass a pre-configured Ajv instance to AjvJsonSchemaValidator(ajv) to validate other dialects.`);
		return t === `2020-12` ? this.ajv : t === `2019-09` ? this._ajv2019 ??= e4(h2.Ajv2019) : this._ajvDraft7 ??= e4(m2.Ajv);
	}
	getValidator(e) {
		let t = this._engineFor(e), n = `$id` in e && typeof e.$id == `string` ? t.getSchema(e.$id) ?? t.compile(e) : t.compile(e);
		return (e) => n(e) ? {
			valid: !0,
			data: e,
			errorMessage: void 0
		} : {
			valid: !1,
			data: void 0,
			errorMessage: t.errorsText(n.errors)
		};
	}
};
m2.Ajv;
const n4 = Symbol.for(`mcp.completable`);
function r4(e) {
	return !!e && typeof e == `object` && n4 in e;
}
function i4(e) {
	return e.replaceAll(/[\\"]/g, String.raw`\$&`).replaceAll(/[^\u0020-\u007E]/g, ` `);
}
function a4(e, t, n, r) {
	let i = `Bearer error="${i4(e)}", error_description="${i4(t)}"`;
	return n.length > 0 && (i += `, scope="${i4(n.join(` `))}"`), r && (i += `, resource_metadata="${i4(r)}"`), i;
}
function o4(e, { status: t, headers: n }) {
	let r = JSON.stringify(e.toResponseObject());
	return new Response(r, {
		status: t,
		headers: new Headers({
			"Content-Type": `application/json`,
			...n
		})
	});
}
function s4(e, t) {
	if (typeof e != `string` || !/^[\u0021\u0023-\u005B\u005D-\u007E]+$/.test(e)) throw TypeError(`${t} must satisfy the OAuth scope-token grammar`);
}
function c4(e) {
	if (typeof e != `object` || !e || !Array.isArray(e.scopes) || e.scopes.length === 0) throw TypeError(`scope challenge must contain at least one scope`);
	for (let [t, n] of e.scopes.entries()) s4(n, `scope challenge scopes[${t}]`);
	if (e.errorDescription !== void 0 && typeof e.errorDescription != `string`) throw TypeError(`scope challenge errorDescription must be a string`);
	if (e.errorDescription !== void 0 && !/^[\u0020-\u0021\u0023-\u005B\u005D-\u007E]+$/.test(e.errorDescription)) throw TypeError(`scope challenge errorDescription must satisfy the RFC 6750 error-description grammar`);
	return e;
}
async function l4(e, t, n) {
	for (let r of e) {
		let e = await n({
			request: r,
			...t !== void 0 && { authInfo: t }
		});
		if (e !== void 0) return c4(e);
	}
}
function u4(e) {
	if (e?.resourceMetadataUrl !== void 0) return e.resourceMetadataUrl;
	if (e?.resource?.protocol === `https:` || e?.resource?.protocol === `http:`) return function(e) {
		let t = new URL(e);
		return t.pathname = function(e) {
			var t = e.pathname;
			let n = t.length > 1 && t.endsWith(`/`) ? t.slice(0, -1) : t;
			return `/.well-known/oauth-protected-resource${n === `/` ? `` : n}`;
		}(e), t.hash = ``, t.href;
	}(e.resource);
}
function d4(e, t) {
	return function(e, t) {
		let { requiredScopes: n = [], resourceMetadataUrl: r } = t ?? {};
		if (!(e instanceof us)) return o4(new us(ls.ServerError, `Internal Server Error`), { status: 500 });
		switch (e.code) {
			case ls.InvalidToken: return o4(e, {
				status: 401,
				headers: { "WWW-Authenticate": a4(e.code, e.message, n, r) }
			});
			case ls.InsufficientScope: return o4(e, {
				status: 403,
				headers: { "WWW-Authenticate": a4(e.code, e.message, n, r) }
			});
			case ls.ServerError: return o4(e, { status: 500 });
			default: return o4(e, { status: 400 });
		}
	}(new us(ls.InsufficientScope, e.errorDescription ?? `Insufficient scope`), {
		requiredScopes: [...e.scopes],
		resourceMetadataUrl: t
	});
}
function f4(e, t, n) {
	if (typeof n != `object` || !n || typeof n.method != `string`) throw new Z(X.InternalError, `Handler for ${e} returned an invalid input request '${t}': each inputRequests entry must be an embedded elicitation/create, sampling/createMessage, or roots/list request`);
	let r = function(e) {
		switch (e.method) {
			case `elicitation/create`: return e.params?.mode === `url` ? { elicitation: { url: {} } } : { elicitation: { form: {} } };
			case `sampling/createMessage`: {
				let t = e.params;
				return t !== void 0 && (t.tools !== void 0 || t.toolChoice !== void 0) ? { sampling: { tools: {} } } : { sampling: {} };
			}
			case `roots/list`: return { roots: {} };
		}
	}(n);
	if (r === void 0) throw new Z(X.InternalError, `Handler for ${e} returned an input request '${t}' of kind '${n.method}', which is not an embedded request the 2026-07-28 revision defines`);
	return {
		embedded: n,
		required: r
	};
}
function p4() {
	let e = globalThis.crypto;
	if (e?.randomUUID !== void 0) return e.randomUUID();
	let t = /* @__PURE__ */ new Uint8Array(16);
	e.getRandomValues(t), t[6] = t[6] & 15 | 64, t[8] = t[8] & 63 | 128;
	let n = [...t].map((e) => e.toString(16).padStart(2, `0`)).join(``);
	return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
}
function m4(e, t) {
	if (e === `tools/call`) return {
		content: [{
			type: `text`,
			text: t
		}],
		isError: !0
	};
	throw new Z(X.InternalError, t);
}
var h4 = class {
	constructor(e) {
		this._host = e;
	}
	async fulfill(e, t, n, r, i) {
		let { maxRounds: a, roundTimeoutMs: o } = this._host, s = r.mcpReq.signal, c = i, l = 0;
		for (;;) {
			if ((l += 1) > a) return m4(e, im(e, a));
			let i = c.inputRequests, u = i != null && Object.keys(i).length > 0, d = typeof c.requestState == `string` ? c.requestState : void 0, f;
			if (!u && d === void 0) throw new Z(X.InternalError, `Handler for ${e} returned an input-required result with neither inputRequests nor requestState (every InputRequiredResult must include at least one of the two)`);
			if (u) {
				let t = this._host.resolvedClientCapabilities(r), n = [];
				for (let [r, a] of Object.entries(i)) {
					let { embedded: i, required: o } = f4(e, r, a);
					if (i.method !== `roots/list` && i.params === void 0) throw new Z(X.InternalError, `Handler for ${e} returned an input request '${r}' of kind '${i.method}' without params`);
					if (ms(o, t) !== void 0) return m4(e, `Cannot request input '${r}' (${i.method}): the client on this 2025-era connection did not declare the required capability${t === void 0 ? ` (no client capabilities are available on this connection — per-request legacy serving cannot receive server-to-client requests)` : ``}`);
					n.push([r, i]);
				}
				let a = om(s);
				try {
					let e = {
						relatedRequestId: r.mcpReq.id,
						timeout: o,
						resetTimeoutOnProgress: !0,
						onprogress: () => {},
						signal: a.signal
					}, t = await Promise.all(n.map(async ([t, n]) => {
						try {
							return [t, await this._dispatchLeg(n, e)];
						} catch (e) {
							throw a.abort(e), e;
						}
					}));
					f = Object.fromEntries(t);
				} catch (t) {
					if (s.aborted) throw t;
					return m4(e, `Fulfilling input required by '${e}' failed: ${t instanceof Error ? t.message : String(t)}`);
				} finally {
					a.dispose();
				}
			} else await am(250, s);
			let p = {
				...r,
				mcpReq: {
					...r.mcpReq,
					inputResponses: f,
					droppedInputResponseKeys: void 0,
					requestState: eh(d)
				}
			};
			if (d !== void 0) {
				let t = await this._host.verifyRequestState(d, p, e);
				t !== void 0 && (p = nh(p, t));
			}
			let m = await t(n, p);
			if (!of(m)) return m;
			c = m;
		}
	}
	async _dispatchLeg(e, t) {
		switch (e.method) {
			case `elicitation/create`: {
				let n = e.params;
				return n.mode === `url` && n.elicitationId === void 0 && (n = {
					...n,
					elicitationId: p4()
				}), await this._host.sendElicitation(n, t);
			}
			case `sampling/createMessage`: return await this._host.sendSampling(e.params, t);
			case `roots/list`: return await this._host.listRoots(e.params, t);
		}
	}
};
let g4;
const _4 = /* @__PURE__ */ new Set([
	`tools/call`,
	`prompts/get`,
	`resources/read`
]);
let e3, t3, n3;
var r3 = class extends ah {
	_clientCapabilities;
	_clientVersion;
	static {
		e3 = (e, t) => {
			t.clientCapabilities !== void 0 && (e._clientCapabilities = t.clientCapabilities), t.clientInfo !== void 0 && (e._clientVersion = t.clientInfo);
		}, t3 = (e, t) => {
			let n = t.filter((t) => !e._supportedProtocolVersions.includes(t));
			n.length > 0 && (e._supportedProtocolVersions = [...e._supportedProtocolVersions, ...n]), e.setRequestHandler(`server/discover`, () => e._ondiscover());
		}, n3 = (e) => e._serverInfo;
	}
	_capabilities;
	_instructions;
	_jsonSchemaValidator;
	_cacheHints;
	_requestStateVerify;
	_inputRequiredServing;
	_legacyShim;
	_boundFromTransport = !1;
	_legacyInputRequiredShim() {
		return this._legacyShim ??= new h4({
			maxRounds: this._inputRequiredServing.maxRounds,
			roundTimeoutMs: this._inputRequiredServing.roundTimeoutMs,
			resolvedClientCapabilities: (e) => this._inputRequestCapabilityView(e),
			verifyRequestState: (e, t, n) => this._verifyRequestState(e, t, n),
			sendElicitation: (e, t) => this._sendElicitationLeg(e, t, { validateAcceptedContent: !1 }),
			sendSampling: (e, t) => this.createMessage(e, t),
			listRoots: (e, t) => this.listRoots(e, t)
		});
	}
	oninitialized;
	constructor(e, t) {
		if (super(t), this._serverInfo = e, t?.openTelemetry === !0 && function(e, t) {
			ih(e, t);
		}(this, g4 ??= function(e) {
			let t = () => trace.getTracer(e), n, r, d = (t) => {
				let i = metrics.getMeterProvider();
				if (n === void 0 || r !== i) {
					r = i;
					let t = i.getMeter(e), a = (e, n) => t.createHistogram(e, {
						unit: `s`,
						description: n,
						advice: { explicitBucketBoundaries: mh }
					});
					n = {
						client: a(`mcp.client.operation.duration`, `The duration of the MCP request or notification as observed on the sender from the time it was sent until the response or ack is received.`),
						server: a(`mcp.server.operation.duration`, `MCP request or notification duration as observed on the receiver from the time it was received until the result or ack is sent.`)
					};
				}
				return n[t];
			}, f = (e, t) => propagation.extract(e, t, rg), p = (e, t, n, r, a, o, s) => {
				let c;
				switch (o.type) {
					case `result`:
						n === `tools/call` && o.result.isError === !0 && (c = `tool_error`, e.setStatus({ code: SpanStatusCode.ERROR }));
						break;
					case `error`: {
						let { code: n, message: r } = o.error;
						e.setAttribute(`rpc.response.status_code`, String(n));
						let s = t === `client` && !cg(n) ? `_OTHER` : String(n);
						a[`rpc.response.status_code`] = s, t !== `client` && hh.has(n) || (c = String(n), a[`error.type`] = s, e.setStatus({
							code: SpanStatusCode.ERROR,
							message: r
						}), t === `server` && lg(o.cause) && e.recordException(o.cause));
						break;
					}
					case `timeout`:
					case `cancelled`:
						c = o.type, e.setStatus({ code: SpanStatusCode.ERROR });
						break;
					case `closed`:
						c = `connection_closed`, e.setStatus({ code: SpanStatusCode.ERROR });
						break;
					case `failed`: c = ug(o.error), e.setStatus({
						code: SpanStatusCode.ERROR,
						...o.error instanceof Error && { message: o.error.message }
					});
				}
				c !== void 0 && (e.setAttribute(`error.type`, c), a[`error.type`] ??= c), t === `server` && r !== void 0 && !(o.type === `result` || o.type === `error` && o.cause !== void 0 && o.error.code !== -32602) && (e.updateName(n), delete a[`gen_ai.tool.name`], delete a[`gen_ai.prompt.name`]), e.end(), d(t).record((performance.now() - s) / 1e3, a);
			};
			return {
				send(e) {
					if (_h.has(e.method)) return;
					let n = ig(e), r = og(e, e.method, n, `client`), i = f(context.active(), e.carrier), s = t().startSpan(ag(e.method, n), {
						kind: SpanKind.CLIENT,
						attributes: r
					}, i), c = trace.setSpan(i, s), d = {};
					context.with(c, () => propagation.inject(c, d, defaultTextMapSetter)), Object.assign(e.carrier, d);
					let m = sg(r), h = performance.now();
					return {
						run: (e) => context.with(c, e),
						end: (t) => p(s, `client`, e.method, n, m, t, h)
					};
				},
				receive(e) {
					if (_h.has(e.method)) return;
					let n = e.knownMethod ? e.method : `_OTHER`, r = e.knownMethod ? ig(e) : void 0, i = og(e, n, r, `server`);
					e.httpRequest !== void 0 && (i[`network.protocol.name`] = `http`, i[`network.transport`] = `tcp`);
					let o = context.active(), c = e.meta === void 0 ? o : f(o, e.meta), l = trace.getSpanContext(o), d = trace.getSpanContext(c), m = d !== void 0 && d !== l && isSpanContextValid(d) && l !== void 0 && isSpanContextValid(l) ? [{ context: l }] : [], h = t().startSpan(ag(n, r), {
						kind: SpanKind.SERVER,
						attributes: i,
						links: m
					}, c), g = trace.setSpan(c, h), _ = sg(i), v = performance.now();
					return {
						run: (e) => context.with(g, e),
						end: (e) => p(h, `server`, n, r, _, e, v)
					};
				}
			};
		}(`@modelcontextprotocol/server`)), this._capabilities = t?.capabilities ? { ...t.capabilities } : {}, this._instructions = t?.instructions, this._jsonSchemaValidator = t?.jsonSchemaValidator ?? new t4(), this._requestStateVerify = t?.requestState?.verify, this._inputRequiredServing = function(e) {
			if (e?.maxRounds !== void 0 && (!Number.isInteger(e.maxRounds) || e.maxRounds < 1)) throw RangeError(`inputRequired.maxRounds must be a positive integer (got ${e.maxRounds})`);
			if (e?.roundTimeoutMs !== void 0 && (!Number.isFinite(e.roundTimeoutMs) || e.roundTimeoutMs <= 0)) throw RangeError(`inputRequired.roundTimeoutMs must be a positive number (got ${e.roundTimeoutMs})`);
			return {
				maxRounds: e?.maxRounds ?? 8,
				roundTimeoutMs: e?.roundTimeoutMs ?? 6e5,
				legacyShim: e?.legacyShim ?? !0
			};
		}(t?.inputRequired), t?.cacheHints !== void 0) {
			for (let [e, n] of Object.entries(t.cacheHints)) n !== void 0 && ml(n, `cacheHints['${e}']`);
			this._cacheHints = t.cacheHints;
		}
		this.setRequestHandler(`initialize`, (e) => this._oninitialize(e)), this.setNotificationHandler(`notifications/initialized`, () => this.oninitialized?.()), ec(this._supportedProtocolVersions).length > 0 && this.setRequestHandler(`server/discover`, () => this._ondiscover()), this._capabilities.logging && this._registerLoggingHandler();
	}
	async connect(e) {
		let t = hd(this)?.ready;
		if (t !== void 0 && await t, this.transport !== void 0) throw new q(K.AlreadyConnected, `Use a separate Server instance per connection: this instance is already connected to a transport. To connect it to a new transport, call close() first.`);
		this._boundFromTransport && (this._boundFromTransport = !1, this._negotiatedProtocolVersion = void 0);
		let n = (e instanceof t_ ? e_(e) : void 0)?.revision;
		n !== void 0 && !this._servedModernEra() && gs.includes(n) && ec(this._supportedProtocolVersions).includes(n) && (this._negotiatedProtocolVersion = n, this._boundFromTransport = !0), await super.connect(e);
	}
	_registerLoggingHandler() {
		this.setRequestHandler(`logging/setLevel`, async (e, t) => {
			let n = t.sessionId || t.http?.req?.headers.get(`mcp-session-id`) || void 0, { level: r } = e.params, i = function(e, t) {
				return safeParse(e, t);
			}(mi, r);
			return i.success && this._loggingLevels.set(n, i.data), {};
		});
	}
	buildContext(e, t) {
		let n = e.http || t?.request || t?.closeSSEStream || t?.closeStandaloneSSEStream;
		return {
			...e,
			mcpReq: {
				...e.mcpReq,
				log: (t, n, r) => {
					if (!this._capabilities.logging) return Promise.resolve();
					let i;
					if (this._servedModernEra()) {
						if ((i = e.mcpReq.envelope?.[E]) === void 0) return Promise.resolve();
					} else i = this._loggingLevels.get(e.sessionId) ?? this._loggingLevels.get(void 0);
					return i !== void 0 && this.LOG_LEVEL_SEVERITY.get(t) < this.LOG_LEVEL_SEVERITY.get(i) ? Promise.resolve() : e.mcpReq.notify({
						method: `notifications/message`,
						params: {
							level: t,
							data: n,
							logger: r
						}
					});
				},
				elicitInput: (e, t) => this.elicitInput(e, t),
				requestSampling: (e, t) => this.createMessage(e, t)
			},
			http: n ? {
				...e.http,
				req: t?.request,
				closeSSE: t?.closeSSEStream,
				closeStandaloneSSE: t?.closeStandaloneSSEStream
			} : void 0
		};
	}
	_loggingLevels = /* @__PURE__ */ new Map();
	LOG_LEVEL_SEVERITY = new Map(mi.options.map((e, t) => [e, t]));
	isMessageIgnored = (e, t) => {
		let n = this._loggingLevels.get(t);
		return n ? this.LOG_LEVEL_SEVERITY.get(e) < this.LOG_LEVEL_SEVERITY.get(n) : !1;
	};
	registerCapabilities(e) {
		if (this.transport) throw new q(K.AlreadyConnected, `Cannot register capabilities after connecting to transport`);
		{
			let t = this, n = md.get(t);
			if (n !== void 0 && e.extensions !== void 0) {
				for (let t of Object.keys(e.extensions)) if (n.owned.has(t) && n.writing !== t) throw Error(`capabilities.extensions["${t}"] belongs to the installed "${t}" extension; set it from the extension with ctx.capability`);
			}
		}
		let t = !!this._capabilities.logging;
		this._capabilities = function(e, t) {
			let n = { ...e };
			for (let e in t) {
				let r = e, i = t[r];
				if (i === void 0) continue;
				let a = n[r];
				n[r] = oh(a) && oh(i) ? {
					...a,
					...i
				} : i;
			}
			return n;
		}(this._capabilities, e), !t && this._capabilities.logging && this._registerLoggingHandler();
	}
	_wrapHandler(e, t) {
		if (e !== `tools/call`) {
			let n = this._cacheHints?.[e], r = _4.has(e);
			return n === void 0 && !r ? async (n, r) => {
				let i = await t(n, r);
				if (of(i)) throw new Z(X.InternalError, `Handler for ${e} returned an input-required result, but only tools/call, prompts/get and resources/read support input_required (protocol revision 2026-07-28)`);
				return i;
			} : async (i, a) => {
				let o = r ? await this._invokeInputRequiredCapableHandler(e, t, i, a) : await t(i, a);
				if (of(o)) {
					if (!r) throw new Z(X.InternalError, `Handler for ${e} returned an input-required result, but only tools/call, prompts/get and resources/read support input_required (protocol revision 2026-07-28)`);
					return o;
				}
				return n === void 0 ? o : dl(o, n);
			};
		}
		return async (e, n) => {
			let r = td(this._negotiatedProtocolVersion), i = r.validateRequest(`tools/call`, e);
			if (!i.ok) throw new Z(i.reason === `not-in-era` ? X.InternalError : X.InvalidParams, i.reason === `not-in-era` ? `No wire schema for tools/call in the resolved era` : `Invalid tools/call request: ${i.message}`);
			let a = await this._invokeInputRequiredCapableHandler(`tools/call`, t, e, n);
			if (of(a)) return a;
			let o = rc(a), s = r.validateResult(`tools/call`, o);
			if (!s.ok) throw new Z(s.reason === `not-in-era` ? X.InternalError : X.InvalidParams, s.reason === `not-in-era` ? `No wire schema for tools/call in the resolved era` : `Invalid tools/call result: ${s.message}`);
			return s.value;
		};
	}
	_servedModernEra() {
		return this._negotiatedProtocolVersion !== void 0 && _s(this._negotiatedProtocolVersion);
	}
	async _invokeInputRequiredCapableHandler(e, t, n, r) {
		let i = this._servedModernEra(), a = r.mcpReq.requestState();
		if (i && a !== void 0 && typeof a != `string`) throw new Z(X.InvalidParams, `Invalid or expired requestState`, { reason: `invalid_request_state` });
		let o = r, s;
		if (typeof a == `string`) {
			let t = await this._verifyRequestState(a, r, e);
			t !== void 0 && (o = nh(r, t));
		} else a !== void 0 && (o = nh(r, void 0));
		try {
			s = await t(n, o);
		} catch (e) {
			throw e instanceof Z && e.code === X.UrlElicitationRequired && i ? new Z(X.InternalError, `URL elicitation cannot be signalled by throwing UrlElicitationRequiredError on protocol revision ${this._negotiatedProtocolVersion}: return inputRequired({ inputRequests: { …: inputRequired.elicitUrl(...) } }) from the handler instead. The urlElicitationRequired error (-32042) of earlier revisions is not available on this revision.`) : e;
		}
		if (!of(s)) return s;
		if (!i) {
			if (!this._inputRequiredServing.legacyShim) throw new Z(X.InternalError, `Handler for ${e} returned an input-required result, but this request is served on protocol revision ${this._negotiatedProtocolVersion ?? `2025-11-25`}, which has no input_required vocabulary`);
			return await this._legacyInputRequiredShim().fulfill(e, t, n, o, s);
		}
		let c = s.inputRequests, l = c != null && Object.keys(c).length > 0, u = typeof s.requestState == `string`;
		if (!l && !u) throw new Z(X.InternalError, `Handler for ${e} returned an input-required result with neither inputRequests nor requestState (every InputRequiredResult must include at least one of the two)`);
		if (l) {
			let t = this._inputRequestCapabilityView(r);
			for (let [n, r] of Object.entries(c)) {
				let { embedded: i, required: a } = f4(e, n, r), o = ms(a, t);
				if (o !== void 0) throw new eu({ requiredCapabilities: o }, `Cannot request input '${n}' (${i.method}): the request's client capabilities do not declare the required capability`);
			}
		}
		return s;
	}
	async _verifyRequestState(e, t, n) {
		if (this._requestStateVerify !== void 0) try {
			return await this._requestStateVerify(e, t);
		} catch (e) {
			throw this.onerror?.(/* @__PURE__ */ Error(`requestState verification rejected ${n}: ${e instanceof Error ? e.message : String(e)}`)), new Z(X.InvalidParams, `Invalid or expired requestState`, { reason: `invalid_request_state` });
		}
	}
	_inputRequestCapabilityView(e) {
		return this._servedModernEra() ? e.mcpReq.envelope?.[w] : this._clientCapabilities;
	}
	_assertPushApiInServedEra(e) {
		if (this._servedModernEra()) throw new q(K.MethodNotSupportedByProtocolVersion, `Server-to-client requests are not available on protocol revision ${this._negotiatedProtocolVersion}: '${e}' cannot be sent while serving a request on that revision. Return inputRequired({ ... }) from the handler instead — the client fulfils the embedded requests and retries the original request (multi round-trip requests).`, {
			method: e,
			era: `2026-07-28`
		});
	}
	assertCapabilityForMethod(e) {
		switch (e) {
			case `sampling/createMessage`:
				if (!this._clientCapabilities?.sampling) throw new q(K.CapabilityNotSupported, `Client does not support sampling (required for ${e})`);
				break;
			case `elicitation/create`:
				if (!this._clientCapabilities?.elicitation) throw new q(K.CapabilityNotSupported, `Client does not support elicitation (required for ${e})`);
				break;
			case `roots/list`: if (!this._clientCapabilities?.roots) throw new q(K.CapabilityNotSupported, `Client does not support listing roots (required for ${e})`);
		}
	}
	assertNotificationCapability(e) {
		switch (e) {
			case `notifications/message`:
				if (!this._capabilities.logging) throw new q(K.CapabilityNotSupported, `Server does not support logging (required for ${e})`);
				break;
			case `notifications/resources/updated`:
			case `notifications/resources/list_changed`:
				if (!this._capabilities.resources) throw new q(K.CapabilityNotSupported, `Server does not support notifying about resources (required for ${e})`);
				break;
			case `notifications/tools/list_changed`:
				if (!this._capabilities.tools) throw new q(K.CapabilityNotSupported, `Server does not support notifying of tool list changes (required for ${e})`);
				break;
			case `notifications/prompts/list_changed`:
				if (!this._capabilities.prompts) throw new q(K.CapabilityNotSupported, `Server does not support notifying of prompt list changes (required for ${e})`);
				break;
			case `notifications/elicitation/complete`: if (!this._clientCapabilities?.elicitation?.url) throw new q(K.CapabilityNotSupported, `Client does not support URL elicitation (required for ${e})`);
		}
	}
	assertMiddlewareMethod(e) {
		{
			let t = `server`;
			if (e === `subscriptions/listen`) throw TypeError(`use: subscriptions/listen is answered by the HTTP and stdio entries before middleware runs`);
			if (id(e)) throw TypeError(`use: "${e}" is a notification; use() wraps requests this ${t} receives`);
			if (rd(e) && !function(e, t) {
				return (od ??= {
					server: /* @__PURE__ */ new Set([...ad(ac().ClientRequestSchema), ...du]),
					client: new Set(ad(ac().ServerRequestSchema))
				})[e].has(t);
			}(t, e)) throw TypeError(`use: this ${t} never receives "${e}"; use() wraps requests this ${t} receives`);
		}
	}
	assertRequestHandlerCapability(e) {
		switch (e) {
			case `completion/complete`:
				if (!this._capabilities.completions) throw new q(K.CapabilityNotSupported, `Server does not support completions (required for ${e})`);
				break;
			case `logging/setLevel`:
				if (!this._capabilities.logging) throw new q(K.CapabilityNotSupported, `Server does not support logging (required for ${e})`);
				break;
			case `prompts/get`:
			case `prompts/list`:
				if (!this._capabilities.prompts) throw new q(K.CapabilityNotSupported, `Server does not support prompts (required for ${e})`);
				break;
			case `resources/list`:
			case `resources/templates/list`:
			case `resources/read`:
				if (!this._capabilities.resources) throw new q(K.CapabilityNotSupported, `Server does not support resources (required for ${e})`);
				break;
			case `tools/call`:
			case `tools/list`: if (!this._capabilities.tools) throw new q(K.CapabilityNotSupported, `Server does not support tools (required for ${e})`);
		}
	}
	async _oninitialize(e) {
		let t = e.params.protocolVersion;
		this._clientCapabilities = e.params.capabilities, this._clientVersion = e.params.clientInfo;
		let n = this._supportedProtocolVersions.filter((e) => !_s(e)), r = n.includes(t) ? t : n[0] ?? `2025-11-25`;
		return this._negotiatedProtocolVersion = r, this.transport?.setProtocolVersion?.(r), {
			protocolVersion: r,
			capabilities: function(e, t) {
				let n = n_.get(e);
				if (n === void 0 || t.extensions === void 0) return t;
				let { extensions: r, ...i } = t, a = Object.fromEntries(Object.entries(r).filter(([e]) => !n.has(e)));
				return Object.keys(a).length === 0 ? i : {
					...i,
					extensions: a
				};
			}(this, this.getCapabilities()),
			serverInfo: this._serverInfo,
			...this._instructions && { instructions: this._instructions }
		};
	}
	_ondiscover() {
		return {
			supportedVersions: ec(this._supportedProtocolVersions),
			capabilities: function(e) {
				return { ...e };
			}(this.getCapabilities()),
			...this._instructions && { instructions: this._instructions }
		};
	}
	_outboundServerInfo() {
		return this._serverInfo;
	}
	getClientCapabilities() {
		return this._clientCapabilities;
	}
	getClientVersion() {
		return this._clientVersion;
	}
	getNegotiatedProtocolVersion() {
		return this._negotiatedProtocolVersion;
	}
	projectCallToolResult(e, t) {
		return this._wireCodec().projectCallToolResult(e, t);
	}
	getCapabilities() {
		return this._capabilities;
	}
	async ping() {
		return this._assertPushApiInServedEra(`ping`), this.request({ method: `ping` });
	}
	async createMessage(e, t) {
		if (this._assertPushApiInServedEra(`sampling/createMessage`), (e.tools || e.toolChoice) && !this._clientCapabilities?.sampling?.tools) throw new q(K.CapabilityNotSupported, `Client does not support sampling tools capability.`);
		if (e.messages.length > 0) {
			let t = e.messages.at(-1), n = Array.isArray(t.content) ? t.content : [t.content], r = n.some((e) => e.type === `tool_result`), i = e.messages.length > 1 ? e.messages.at(-2) : void 0, a = i ? Array.isArray(i.content) ? i.content : [i.content] : [], o = a.some((e) => e.type === `tool_use`);
			if (r) {
				if (n.some((e) => e.type !== `tool_result`)) throw new Z(X.InvalidParams, `The last message must contain only tool_result content if any is present`);
				if (!o) throw new Z(X.InvalidParams, `tool_result blocks are not matching any tool_use from the previous message`);
			}
			if (o) {
				let e = new Set(a.filter((e) => e.type === `tool_use`).map((e) => e.id)), t = new Set(n.filter((e) => e.type === `tool_result`).map((e) => e.toolUseId));
				if (e.size !== t.size || ![...e].every((e) => t.has(e))) throw new Z(X.InvalidParams, `ids of tool_result blocks and tool_use blocks from previous message do not match`);
			}
		}
		let n = !!(e.tools || e.toolChoice), r = await this.request({
			method: `sampling/createMessage`,
			params: e
		}, t), i = this._wireCodec().samplingResultVariant(n, r);
		if (!i.ok) throw new q(K.InvalidResult, `Invalid sampling/createMessage result: ${i.reason === `invalid` ? i.message : i.reason}`);
		return i.value;
	}
	async elicitInput(e, t) {
		switch (this._assertPushApiInServedEra(`elicitation/create`), e.mode ?? `form`) {
			case `url`:
				if (!this._clientCapabilities?.elicitation?.url) throw new q(K.CapabilityNotSupported, `Client does not support url elicitation.`);
				break;
			case `form`: if (!this._clientCapabilities?.elicitation?.form) throw new q(K.CapabilityNotSupported, `Client does not support form elicitation.`);
		}
		return this._sendElicitationLeg(e, t);
	}
	async _sendElicitationLeg(e, t, n) {
		let r = e.mode ?? `form`, i = n?.validateAcceptedContent ?? !0;
		switch (r) {
			case `url`: return this.request({
				method: `elicitation/create`,
				params: e
			}, t);
			case `form`: {
				let n = e.mode === `form` ? e : {
					...e,
					mode: `form`
				}, r = await this.request({
					method: `elicitation/create`,
					params: n
				}, t);
				if (i && r.action === `accept` && r.content && n.requestedSchema) try {
					let e = this._jsonSchemaValidator.getValidator(n.requestedSchema)(r.content);
					if (!e.valid) throw new Z(X.InvalidParams, `Elicitation response content does not match requested schema: ${e.errorMessage}`);
				} catch (e) {
					throw e instanceof Z ? e : new Z(X.InternalError, `Error validating elicitation response: ${e instanceof Error ? e.message : String(e)}`);
				}
				return r;
			}
		}
	}
	createElicitationCompletionNotifier(e, t) {
		if (!this._clientCapabilities?.elicitation?.url) throw new q(K.CapabilityNotSupported, `Client does not support URL elicitation (required for notifications/elicitation/complete)`);
		return () => this.notification({
			method: `notifications/elicitation/complete`,
			params: { elicitationId: e }
		}, t);
	}
	async listRoots(e, t) {
		return this._assertPushApiInServedEra(`roots/list`), this.request({
			method: `roots/list`,
			params: e
		}, t);
	}
	async sendLoggingMessage(e, t) {
		if (this._capabilities.logging && !this.isMessageIgnored(e.level, t)) return this.notification({
			method: `notifications/message`,
			params: e
		});
	}
	async sendResourceUpdated(e) {
		return this.notification({
			method: `notifications/resources/updated`,
			params: e
		});
	}
	async sendResourceListChanged() {
		return this.notification({ method: `notifications/resources/list_changed` });
	}
	async sendToolListChanged() {
		return this.notification({ method: `notifications/tools/list_changed` });
	}
	async sendPromptListChanged() {
		return this.notification({ method: `notifications/prompts/list_changed` });
	}
}, i3 = class {
	server;
	_maxToolInputElements;
	_registeredResources = {};
	_registeredResourceTemplates = {};
	_registeredTools = {};
	_registeredPrompts = {};
	_toolInputSchemaJson = {};
	toolInputSchemaJson(e) {
		let t = this._registeredTools[e];
		if (t !== void 0 && t.enabled) {
			if (Object.hasOwn(this._toolInputSchemaJson, e)) return this._toolInputSchemaJson[e];
			if (t.inputSchema === void 0) return c3;
			try {
				let n = _p(t.inputSchema, `input`, uh(this));
				return this._toolInputSchemaJson[e] = n, n;
			} catch {}
		}
	}
	constructor(e, t) {
		(function(e, t) {
			Object.defineProperty(e, lh, {
				value: ch(t),
				configurable: !0
			});
		})(this, t?.logger), this.server = new r3(e, t), this._maxToolInputElements = function(e) {
			if (e !== void 0 && e !== 1 / 0) {
				if (typeof e != `number` || Number.isNaN(e) || e < 1) throw RangeError(`maxToolInputElements must be a number of at least 1, or Infinity, got ${String(e)}`);
				return e;
			}
		}(t?.maxToolInputElements), t?.capabilities?.tools && this.setToolRequestHandlers(), t?.capabilities?.resources && this.setResourceRequestHandlers(), t?.capabilities?.prompts && this.setPromptRequestHandlers(), function(e, t) {
			let n = e.server;
			(function(e, t, n, r, i) {
				let a = function(e) {
					let t = /* @__PURE__ */ new Set();
					for (let { id: n } of e) {
						if (t.has(n)) throw Error(`Extension "${n}" is listed more than once; pass each extension once`);
						t.add(n);
					}
					return t;
				}(t);
				for (let e of t) if (typeof e.setup != `function`) throw TypeError(`Extension "${String(e.id)}" has no setup`);
				for (let e of a) if (n?.extensions !== void 0 && e in n.extensions) throw Error(`Extension "${e}" is also set in capabilities.extensions; drop that entry and set its settings from the extension with ctx.capability`);
				if (a.size === 0) return;
				let o = {
					owned: a,
					extensions: [...t]
				};
				md.set(e, o);
				let s = (t) => (_d(e, t.id, {}, r), t.setup(i(t.id, a))), c;
				for (let e of t) {
					if (c !== void 0) {
						c = c.then(() => s(e));
						continue;
					}
					let t = s(e);
					ef(t) && (c = Promise.resolve(t));
				}
				c !== void 0 && (o.ready = c, c.then(() => {
					o.ready = void 0;
				}, () => {}));
			})(n, t, n.getCapabilities(), (e) => n.registerCapabilities(e), (t, n) => function(e, t, n) {
				let r = e.server;
				return {
					mcp: e,
					capability(e) {
						_d(r, t, e, (e) => r.registerCapabilities(e));
					},
					require(e) {
						{
							let r = n, i = t;
							if (!r.has(e)) throw Error(`Extension "${i}" requires the "${e}" extension, which this server does not install`);
						}
					},
					use(e, t) {
						hm(r, e, t);
					},
					setRequestHandler(e, n, i) {
						{
							let a = r, o = t;
							if (id(e)) throw Error(`Extension "${o}" cannot register "${e}": it is a core notification`);
							if (rd(e) && !sd(e)) throw Error(`Extension "${o}" cannot register "${e}": it is a core method; wrap it with use() instead`);
							try {
								a.assertCanSetRequestHandler(e);
							} catch {
								throw Error(`Extension "${o}" cannot register "${e}": another handler already serves it`);
							}
							a.setRequestHandler(e, n, i);
						}
					}
				};
			}(e, t, n));
		}(this, t?.extensions ?? []);
	}
	async connect(e) {
		return typeof e == `object` && e && `setScopeChallengeResolver` in e && typeof e.setScopeChallengeResolver == `function` && e.setScopeChallengeResolver((e) => this.resolveScopeChallenge(e)), await this.server.connect(e);
	}
	async close() {
		await this.server.close();
	}
	resolveScopeChallenge = (e) => {
		switch (e.request.method) {
			case `tools/call`: {
				let t = e.request.params?.name;
				if (typeof t != `string`) return;
				let n = this._registeredTools[t];
				return n === void 0 || !n.enabled ? void 0 : n.scopeChallenge?.(e);
			}
			case `resources/read`: {
				let t = e.request.params?.uri, n;
				if (typeof t != `string`) return;
				try {
					n = new URL(t);
				} catch {
					return;
				}
				let r = this.findStaticResource(n);
				if (r !== void 0) return r.enabled ? r.scopeChallenge?.(e) : void 0;
				for (let t of Object.values(this._registeredResourceTemplates)) if (t.resourceTemplate.uriTemplate.match(n.toString())) return t.enabled ? t.scopeChallenge?.(e) : void 0;
				return;
			}
			case `prompts/get`: {
				let t = e.request.params?.name;
				if (typeof t != `string`) return;
				let n = this._registeredPrompts[t];
				return n === void 0 || !n.enabled ? void 0 : n.scopeChallenge?.(e);
			}
		}
	};
	_toolHandlersInitialized = !1;
	setToolRequestHandlers() {
		this._toolHandlersInitialized ||= (this.server.assertCanSetRequestHandler(`tools/list`), this.server.assertCanSetRequestHandler(`tools/call`), this.server.registerCapabilities({ tools: { listChanged: this.server.getCapabilities().tools?.listChanged ?? !0 } }), this.server.setRequestHandler(`tools/list`, () => ({ tools: Object.entries(this._registeredTools).filter(([, e]) => e.enabled).map(([e, t]) => {
			let n = {
				name: e,
				title: t.title,
				description: t.description,
				inputSchema: t.inputSchema ? function(e, t, n) {
					let r = _p(t, `input`, n), i = pf(r);
					return i.valid || n.warn?.(`[mcp-sdk] tool '${e}' carries an invalid x-mcp-header declaration and will be excluded by conforming Streamable HTTP clients: ${i.reason}`), r;
				}(e, t.inputSchema, uh(this)) : c3,
				annotations: t.annotations,
				icons: t.icons,
				execution: t.execution,
				_meta: t._meta
			};
			return t.outputSchema && (n.outputSchema = _p(t.outputSchema, `output`, uh(this))), n;
		}) })), this.server.setRequestHandler(`tools/call`, async (e, t) => {
			let n = this._registeredTools[e.params.name];
			if (!n) throw new Z(X.InvalidParams, `Tool ${e.params.name} not found`);
			if (!n.enabled) throw new Z(X.InvalidParams, `Tool ${e.params.name} disabled`);
			try {
				let r = await this.validateToolInput(n, e.params.arguments, e.params.name), i = await this.executeToolHandler(n, r, t);
				if (await this.validateToolOutput(n, i, e.params.name), of(i)) return i;
				let a = o3(i);
				return this.server.projectCallToolResult(a, n.outputSchemaJson);
			} catch (e) {
				if (e instanceof Z && e.code === X.UrlElicitationRequired) throw e;
				let t = this.server.getNegotiatedProtocolVersion();
				if (e instanceof Z && e.code === X.MissingRequiredClientCapability && t !== void 0 && _s(t)) throw e;
				return this.createToolError(e instanceof Error ? e.message : String(e));
			}
		}), !0);
	}
	createToolError(e) {
		return {
			content: [{
				type: `text`,
				text: e
			}],
			isError: !0
		};
	}
	async validateToolInput(e, t, n) {
		if (this._maxToolInputElements !== void 0 && function(e, t) {
			let n = 0, r = [e];
			for (; r.length > 0;) {
				let e = r.pop();
				if (typeof e == `object` && e) {
					if (Array.isArray(e)) for (let i of e) {
						if (++n > t) return n;
						typeof i == `object` && i && r.push(i);
					}
					else for (let i in e) {
						if (!Object.prototype.hasOwnProperty.call(e, i)) continue;
						if (++n > t) return n;
						let a = e[i];
						typeof a == `object` && a && r.push(a);
					}
				}
			}
			return n;
		}(t, this._maxToolInputElements) > this._maxToolInputElements) throw new Z(X.InvalidParams, `Invalid arguments for tool ${n}: arguments contain more than the maximum of ${this._maxToolInputElements} elements`);
		if (!e.inputSchema) return;
		let r = await nm(e.inputSchema, t ?? {});
		if (!r.success) throw new Z(X.InvalidParams, `Input validation error: Invalid arguments for tool ${n}: ${r.error}`);
		return r.data;
	}
	async validateToolOutput(e, t, n) {
		if (!e.outputSchema || of(t)) return;
		let r = t.resultType;
		if (r !== void 0 && r !== `complete` || t.isError) return;
		if (t.structuredContent === void 0) throw new Z(X.InvalidParams, `Output validation error: Tool ${n} has an output schema but no structured content was provided`);
		let i = await nm(e.outputSchema, t.structuredContent);
		if (!i.success) throw new Z(X.InvalidParams, `Output validation error: Invalid structured content for tool ${n}: ${i.error}`);
	}
	async executeToolHandler(e, t, n) {
		return e.executor(t, n);
	}
	_completionHandlerInitialized = !1;
	setCompletionRequestHandler() {
		this._completionHandlerInitialized ||= (this.server.assertCanSetRequestHandler(`completion/complete`), this.server.registerCapabilities({ completions: {} }), this.server.setRequestHandler(`completion/complete`, async (e) => {
			switch (e.params.ref.type) {
				case `ref/prompt`: return cf(e), this.handlePromptCompletion(e, e.params.ref);
				case `ref/resource`: return lf(e), this.handleResourceCompletion(e, e.params.ref);
				default: throw new Z(X.InvalidParams, `Invalid completion reference: ${e.params.ref}`);
			}
		}), !0);
	}
	async handlePromptCompletion(e, t) {
		let n = this._registeredPrompts[t.name];
		if (!n) throw new Z(X.InvalidParams, `Prompt ${t.name} not found`);
		if (!n.enabled) throw new Z(X.InvalidParams, `Prompt ${t.name} disabled`);
		if (!n.argsSchema) return f3;
		let r = m3(p3(n.argsSchema)?.[e.params.argument.name]);
		if (!r4(r)) return f3;
		let i = function(e) {
			return e[n4]?.complete;
		}(r);
		return i ? d3(await i(e.params.argument.value, e.params.context)) : f3;
	}
	async handleResourceCompletion(e, t) {
		let n = Object.values(this._registeredResourceTemplates).find((e) => e.resourceTemplate.uriTemplate.toString() === t.uri);
		if (!n) {
			if (this._registeredResources[t.uri]) return f3;
			throw new Z(X.InvalidParams, `Resource template ${e.params.ref.uri} not found`);
		}
		let r = n.resourceTemplate.completeCallback(e.params.argument.name);
		return r ? d3(await r(e.params.argument.value, e.params.context)) : f3;
	}
	findStaticResource({ href: e }) {
		return this._registeredResources[e] ?? Object.entries(this._registeredResources).find(([t]) => {
			try {
				return new URL(t).href === e;
			} catch {
				return !1;
			}
		})?.[1];
	}
	_resourceHandlersInitialized = !1;
	setResourceRequestHandlers() {
		this._resourceHandlersInitialized ||= (this.server.assertCanSetRequestHandler(`resources/list`), this.server.assertCanSetRequestHandler(`resources/templates/list`), this.server.assertCanSetRequestHandler(`resources/read`), this.server.registerCapabilities({ resources: { listChanged: this.server.getCapabilities().resources?.listChanged ?? !0 } }), this.server.setRequestHandler(`resources/list`, async (e, t) => {
			let n = Object.entries(this._registeredResources).filter(([e, t]) => t.enabled).map(([e, t]) => ({
				uri: e,
				name: t.name,
				...t.metadata
			})), r = [];
			for (let e of Object.values(this._registeredResourceTemplates)) {
				if (!e.resourceTemplate.listCallback) continue;
				let n = await e.resourceTemplate.listCallback(t);
				for (let t of n.resources) r.push({
					...e.metadata,
					...t
				});
			}
			return { resources: [...n, ...r] };
		}), this.server.setRequestHandler(`resources/templates/list`, async () => ({ resourceTemplates: Object.entries(this._registeredResourceTemplates).map(([e, t]) => ({
			name: e,
			uriTemplate: t.resourceTemplate.uriTemplate.toString(),
			...t.metadata
		})) })), this.server.setRequestHandler(`resources/read`, async (e, t) => {
			let n;
			try {
				n = new URL(e.params.uri);
			} catch {
				throw new Z(X.InvalidParams, `Resource URI ${e.params.uri} is invalid`, {
					uri: e.params.uri,
					reason: `invalid_uri`
				});
			}
			let r = this.findStaticResource(n);
			if (r) {
				if (!r.enabled) throw new Z(X.InvalidParams, `Resource ${n} disabled`);
				return dl(await r.readCallback(n, t), r.cacheHint);
			}
			for (let e of Object.values(this._registeredResourceTemplates)) {
				let r = e.resourceTemplate.uriTemplate.match(n.toString());
				if (r) {
					if (!e.enabled) throw new Z(X.InvalidParams, `Resource template ${e.resourceTemplate.uriTemplate} disabled`);
					return dl(await e.readCallback(n, r, t), e.cacheHint);
				}
			}
			throw new hl(e.params.uri);
		}), !0);
	}
	_promptHandlersInitialized = !1;
	setPromptRequestHandlers() {
		this._promptHandlersInitialized ||= (this.server.assertCanSetRequestHandler(`prompts/list`), this.server.assertCanSetRequestHandler(`prompts/get`), this.server.registerCapabilities({ prompts: { listChanged: this.server.getCapabilities().prompts?.listChanged ?? !0 } }), this.server.setRequestHandler(`prompts/list`, () => ({ prompts: Object.entries(this._registeredPrompts).filter(([, e]) => e.enabled).map(([e, t]) => ({
			name: e,
			title: t.title,
			description: t.description,
			arguments: t.argsSchema ? rm(t.argsSchema, uh(this)) : void 0,
			icons: t.icons,
			_meta: t._meta
		})) })), this.server.setRequestHandler(`prompts/get`, async (e, t) => {
			let n = this._registeredPrompts[e.params.name];
			if (!n) throw new Z(X.InvalidParams, `Prompt ${e.params.name} not found`);
			if (!n.enabled) throw new Z(X.InvalidParams, `Prompt ${e.params.name} disabled`);
			return n.handler(e.params.arguments, t);
		}), !0);
	}
	registerResource(e, t, n, r) {
		let { cacheHint: i, scopeChallenge: a, ...o } = n, s = o;
		if (i !== void 0 && ml(i, `resource ${e}`), typeof t == `string`) {
			if (this._registeredResources[t]) throw Error(`Resource ${t} is already registered`);
			let o = this._createRegisteredResource(e, n.title, t, s, a, r);
			return i !== void 0 && (o.cacheHint = i), this.setResourceRequestHandlers(), this.sendResourceListChanged(), o;
		}
		{
			if (this._registeredResourceTemplates[e]) throw Error(`Resource template ${e} is already registered`);
			let o = this._createRegisteredResourceTemplate(e, n.title, t, s, a, r);
			return i !== void 0 && (o.cacheHint = i), this.setResourceRequestHandlers(), this.sendResourceListChanged(), o;
		}
	}
	_createRegisteredResource(e, t, n, r, i, a) {
		let o = {
			name: e,
			title: t,
			metadata: r,
			readCallback: a,
			scopeChallenge: i,
			enabled: !0,
			disable: () => o.update({ enabled: !1 }),
			enable: () => o.update({ enabled: !0 }),
			remove: () => o.update({ uri: null }),
			update: (e) => {
				e.uri !== void 0 && e.uri !== n && (delete this._registeredResources[n], e.uri && (this._registeredResources[e.uri] = o)), e.name !== void 0 && (o.name = e.name), e.metadata !== void 0 && (o.metadata = e.metadata), e.title !== void 0 && (o.title = e.title, o.metadata = {
					...o.metadata,
					title: e.title
				}), e.callback !== void 0 && (o.readCallback = e.callback), e.scopeChallenge !== void 0 && (o.scopeChallenge = e.scopeChallenge === null ? void 0 : e.scopeChallenge), e.enabled !== void 0 && (o.enabled = e.enabled), this.sendResourceListChanged();
			}
		};
		return this._registeredResources[n] = o, o;
	}
	_createRegisteredResourceTemplate(e, t, n, r, i, a) {
		let o = {
			resourceTemplate: n,
			title: t,
			metadata: r,
			readCallback: a,
			scopeChallenge: i,
			enabled: !0,
			disable: () => o.update({ enabled: !1 }),
			enable: () => o.update({ enabled: !0 }),
			remove: () => o.update({ name: null }),
			update: (t) => {
				t.name !== void 0 && t.name !== e && (delete this._registeredResourceTemplates[e], t.name && (this._registeredResourceTemplates[t.name] = o)), t.template !== void 0 && (o.resourceTemplate = t.template), t.metadata !== void 0 && (o.metadata = t.metadata), t.title !== void 0 && (o.title = t.title, o.metadata = {
					...o.metadata,
					title: t.title
				}), t.callback !== void 0 && (o.readCallback = t.callback), t.scopeChallenge !== void 0 && (o.scopeChallenge = t.scopeChallenge === null ? void 0 : t.scopeChallenge), t.enabled !== void 0 && (o.enabled = t.enabled), this.sendResourceListChanged();
			}
		};
		this._registeredResourceTemplates[e] = o;
		let s = n.uriTemplate.variableNames;
		return Array.isArray(s) && s.some((e) => !!n.completeCallback(e)) && this.setCompletionRequestHandler(), o;
	}
	_createRegisteredPrompt(e, t, n, r, i, a, o, s) {
		let c = r, l = i, u = {
			title: t,
			description: n,
			argsSchema: r,
			icons: a,
			scopeChallenge: o,
			_meta: s,
			handler: u3(e, r, i),
			enabled: !0,
			disable: () => u.update({ enabled: !1 }),
			enable: () => u.update({ enabled: !0 }),
			remove: () => u.update({ name: null }),
			update: (t) => {
				t.name !== void 0 && t.name !== e && (delete this._registeredPrompts[e], t.name && (this._registeredPrompts[t.name] = u)), t.title !== void 0 && (u.title = t.title), t.description !== void 0 && (u.description = t.description), t.icons !== void 0 && (u.icons = t.icons), t.scopeChallenge !== void 0 && (u.scopeChallenge = t.scopeChallenge === null ? void 0 : t.scopeChallenge), t._meta !== void 0 && (u._meta = t._meta);
				let n = !1;
				t.argsSchema !== void 0 && (u.argsSchema = t.argsSchema, c = t.argsSchema, n = !0), t.callback !== void 0 && (l = t.callback, n = !0), n && (u.handler = u3(e, c, l)), t.enabled !== void 0 && (u.enabled = t.enabled), this.sendPromptListChanged();
			}
		};
		if (this._registeredPrompts[e] = u, r) {
			let e = p3(r);
			e && Object.values(e).some((e) => r4(m3(e))) && this.setCompletionRequestHandler();
		}
		return u;
	}
	_createRegisteredTool(e, t, n, r, i, a, o, s, c, l, u) {
		pg(e, uh(this));
		let d = u, f, p = uh(this), m = {
			title: t,
			description: n,
			inputSchema: r,
			outputSchema: i,
			get outputSchemaJson() {
				return f ??= l3(m.outputSchema, p);
			},
			set outputSchemaJson(e) {
				f = e;
			},
			annotations: a,
			icons: o,
			execution: s,
			scopeChallenge: c,
			_meta: l,
			handler: u,
			executor: s3(r, u),
			enabled: !0,
			disable: () => m.update({ enabled: !1 }),
			enable: () => m.update({ enabled: !0 }),
			remove: () => m.update({ name: null }),
			update: (t) => {
				t.name !== void 0 && t.name !== e && (typeof t.name == `string` && pg(t.name, uh(this)), delete this._registeredTools[e], delete this._toolInputSchemaJson[e], t.name && (delete this._toolInputSchemaJson[t.name], this._registeredTools[t.name] = m, e = t.name)), t.title !== void 0 && (m.title = t.title), t.description !== void 0 && (m.description = t.description);
				let n = !1;
				t.paramsSchema !== void 0 && (m.inputSchema = t.paramsSchema, delete this._toolInputSchemaJson[e], n = !0), t.callback !== void 0 && (d = t.callback, m.handler = d, n = !0), n && (m.executor = s3(m.inputSchema, d)), t.outputSchema !== void 0 && (m.outputSchema = t.outputSchema, m.outputSchemaJson = l3(t.outputSchema, uh(this))), t.annotations !== void 0 && (m.annotations = t.annotations), t.icons !== void 0 && (m.icons = t.icons), t.scopeChallenge !== void 0 && (m.scopeChallenge = t.scopeChallenge === null ? void 0 : t.scopeChallenge), t._meta !== void 0 && (m._meta = t._meta), t.enabled !== void 0 && (m.enabled = t.enabled), this.sendToolListChanged();
			}
		};
		return this._registeredTools[e] = m, this.setToolRequestHandlers(), this.sendToolListChanged(), m;
	}
	registerTool(e, t, n) {
		if (this._registeredTools[e]) throw Error(`Tool ${e} is already registered`);
		let { title: r, description: i, inputSchema: a, outputSchema: o, annotations: s, icons: c, scopeChallenge: l, _meta: u } = t;
		return this._createRegisteredTool(e, r, i, hg(a), hg(o), s, c, void 0, l, u, n);
	}
	registerPrompt(e, t, n) {
		if (this._registeredPrompts[e]) throw Error(`Prompt ${e} is already registered`);
		let { title: r, description: i, argsSchema: a, icons: o, scopeChallenge: s, _meta: c } = t, l = this._createRegisteredPrompt(e, r, i, hg(a), n, o, s, c);
		return this.setPromptRequestHandlers(), this.sendPromptListChanged(), l;
	}
	isConnected() {
		return this.server.transport !== void 0;
	}
	async sendLoggingMessage(e, t) {
		return this.server.sendLoggingMessage(e, t);
	}
	sendResourceListChanged() {
		this.isConnected() && this.server.sendResourceListChanged();
	}
	sendToolListChanged() {
		this.isConnected() && this.server.sendToolListChanged();
	}
	sendPromptListChanged() {
		this.isConnected() && this.server.sendPromptListChanged();
	}
}, a3 = class {
	_uriTemplate;
	constructor(e, t) {
		this._callbacks = t, this._uriTemplate = typeof e == `string` ? new mg(e) : e;
	}
	get uriTemplate() {
		return this._uriTemplate;
	}
	get listCallback() {
		return this._callbacks.list;
	}
	completeCallback(e) {
		return this._callbacks.complete?.[e];
	}
};
function o3(e) {
	return e.content !== void 0 || e.structuredContent === void 0 || nc.some((t) => t in e) ? e : {
		...e,
		content: [{
			type: `text`,
			text: JSON.stringify(e.structuredContent)
		}]
	};
}
function s3(e, t) {
	if (e) {
		let e = t;
		return async (t, n) => e(t, n);
	}
	let n = t;
	return async (e, t) => n(t);
}
const c3 = {
	type: `object`,
	properties: {}
};
function l3(e, t) {
	if (e !== void 0) try {
		return _p(e, `output`, t);
	} catch {}
}
function u3(e, t, n) {
	if (t) {
		let r = n;
		return async (n, i) => {
			let a = await nm(t, n ?? {});
			if (!a.success) throw new Z(X.InvalidParams, `Invalid arguments for prompt ${e}: ${a.error}`);
			return r(a.data, i);
		};
	}
	{
		let e = n;
		return async (t, n) => e(n);
	}
}
function d3(e) {
	return { completion: {
		values: e.map(String).slice(0, 100),
		total: e.length,
		hasMore: e.length > 100
	} };
}
const f3 = { completion: {
	values: [],
	hasMore: !1
} };
function p3(e) {
	if (e.shape && typeof e.shape == `object`) return e.shape;
}
function m3(e) {
	return function(e) {
		return e?.type === `optional`;
	}(e) ? e.def?.innerType ?? e : e;
}
var h3 = class {
	_listeners = /* @__PURE__ */ new Set();
	constructor(e) {
		this.onerror = e;
	}
	publish(e) {
		for (let t of this._listeners) try {
			t(e);
		} catch (e) {
			this.onerror?.(e instanceof Error ? e : Error(String(e)));
		}
	}
	subscribe(e) {
		this._listeners.add(e);
		let t = !0;
		return () => {
			t && (t = !1, this._listeners.delete(e));
		};
	}
	get listenerCount() {
		return this._listeners.size;
	}
};
function g3(e, t, n) {
	return Response.json({
		jsonrpc: `2.0`,
		error: {
			code: t,
			message: n
		},
		id: e
	}, { status: 200 });
}
function _3(e, t) {
	return {
		method: e.method,
		params: {
			...e.params,
			_meta: {
				...e.params?._meta,
				[T]: t
			}
		}
	};
}
const e6 = /* @__PURE__ */ new WeakMap(), t6 = /* @__PURE__ */ new WeakMap();
async function n6(e, t, n) {
	let r = new t_({
		classification: n.classification,
		...n.responseMode !== void 0 && { responseMode: n.responseMode },
		...n.keepAliveMs !== void 0 && { keepAliveMs: n.keepAliveMs }
	});
	return await e.connect(r), r.handleMessage(t, {
		...n.request !== void 0 && { request: n.request },
		...n.authInfo !== void 0 && { authInfo: n.authInfo }
	});
}
const r6 = 4194304;
function i6(e) {
	return `Payload Too Large: Request body must not exceed ${e} bytes`;
}
function a6(e) {
	if (e === void 0) return r6;
	if (typeof e != `number` || !Number.isFinite(e) || e <= 0) throw RangeError(`maxRequestBodySize must be a positive number of bytes, got ${String(e)}`);
	return e;
}
async function o6(e, t = r6) {
	if (Number(e.headers.get(`content-length`)) > t) return { tooLarge: !0 };
	if (e.body === null) return {
		tooLarge: !1,
		text: ``
	};
	let n = e.body.getReader(), r = new TextDecoder(), i = 0, a = ``;
	try {
		for (;;) {
			let { done: e, value: o } = await n.read();
			if (e) break;
			if ((i += o.byteLength) > t) return { tooLarge: !0 };
			a += r.decode(o, { stream: !0 });
		}
	} finally {
		n.releaseLock();
	}
	return {
		tooLarge: !1,
		text: a + r.decode()
	};
}
const s6 = `_GET_stream`, c6 = `000000000000`;
async function l6(e) {
	if (!crypto.subtle) return crypto.randomUUID().slice(0, 24);
	let t = await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(e)), n = Array.from(new Uint8Array(t, 0, 9), (e) => e.toString(16).padStart(2, `0`)).join(``);
	return `${n.slice(0, 8)}-${n.slice(8, 12)}-4${n.slice(12, 15)}-8${n.slice(15)}-`;
}
function u6(e, t) {
	if (t === void 0 || e?.startsWith(t)) return e?.endsWith(`-${c6}`) ? s6 : e?.slice(t?.length);
}
var d6 = class {
	sessionIdGenerator;
	_started = !1;
	_hasHandledRequest = !1;
	_closed = !1;
	_streamMapping = /* @__PURE__ */ new Map();
	_requestToStreamMapping = /* @__PURE__ */ new Map();
	_requestResponseMap = /* @__PURE__ */ new Map();
	_initialized = !1;
	_enableJsonResponse = !1;
	_standaloneSseStreamId = s6;
	_eventStore;
	_onsessioninitialized;
	_onsessionclosed;
	_allowedHosts;
	_allowedOrigins;
	_enableDnsRebindingProtection;
	_retryInterval;
	_supportedProtocolVersions;
	_keepAliveMs;
	_maxRequestBodySize;
	_scopeChallengeResolver;
	sessionId;
	onclose;
	onerror;
	onmessage;
	constructor(e = {}) {
		this.sessionIdGenerator = e.sessionIdGenerator, this._enableJsonResponse = e.enableJsonResponse ?? !1, this._eventStore = e.eventStore ? function(e, t) {
			let n, r = () => {
				let e = t();
				if (e !== void 0) return n?.sessionId !== e && (n = {
					sessionId: e,
					prefix: l6(e)
				}), n.prefix;
			};
			return {
				ready: r,
				newStreamId: () => t() === void 0 ? crypto.randomUUID() : crypto.randomUUID().slice(-12),
				async storeEvent(t, n) {
					let i = r();
					return i === void 0 ? e.storeEvent(t, n) : e.storeEvent(await i + (t === s6 ? c6 : t), n);
				},
				get getStreamIdForEventId() {
					if (e.getStreamIdForEventId) return async (t) => u6(await e.getStreamIdForEventId?.(t), await r());
				},
				async replayEventsAfter(t, { send: n }) {
					let i = await r(), a = !1, o = !1, s = await e.replayEventsAfter(t, { send: (e, t) => o ? Promise.resolve() : (a = !0, n(e, t)) }), c = u6(s, i);
					return !(o = c === void 0) || a ? c : s === s6 ? s : ``;
				}
			};
		}(e.eventStore, () => this.sessionId) : void 0, this._onsessioninitialized = e.onsessioninitialized, this._onsessionclosed = e.onsessionclosed, this._allowedHosts = e.allowedHosts, this._allowedOrigins = e.allowedOrigins, this._enableDnsRebindingProtection = e.enableDnsRebindingProtection ?? !1, this._retryInterval = e.retryInterval, this._supportedProtocolVersions = e.supportedProtocolVersions ?? b$1, this._keepAliveMs = e.keepAliveMs ?? 15e3, this._maxRequestBodySize = a6(e.maxRequestBodySize);
	}
	startKeepAlive(e, t) {
		if (this._closed) return;
		let n = _g(this._keepAliveMs, () => {
			try {
				e.enqueue(t.encode(`: keepalive

`));
			} catch {
				n !== void 0 && clearInterval(n);
			}
		});
		return n;
	}
	setScopeChallengeResolver(e) {
		this._scopeChallengeResolver = e;
	}
	async start() {
		if (this._started) throw Error(`Transport already started`);
		this._started = !0;
	}
	setSupportedProtocolVersions(e) {
		this._supportedProtocolVersions = e;
	}
	createJsonErrorResponse(e, t, n, r) {
		let i = {
			code: t,
			message: n
		};
		return r?.data !== void 0 && (i.data = r.data), Response.json({
			jsonrpc: `2.0`,
			error: i,
			id: null
		}, {
			status: e,
			headers: {
				"Content-Type": `application/json`,
				...r?.headers
			}
		});
	}
	async _checkScopeChallenge(e, t) {
		if (!this._scopeChallengeResolver) return;
		let n = await l4(e.filter((e) => tf(e)), t, this._scopeChallengeResolver);
		return n === void 0 ? void 0 : d4(n, u4(t));
	}
	validateRequestHeaders(e) {
		if (this._enableDnsRebindingProtection) {
			if (this._allowedHosts && this._allowedHosts.length > 0) {
				let t = e.headers.get(`host`);
				if (!t || !this._allowedHosts.includes(t)) {
					let e = `Invalid Host header: ${t}`;
					return this.onerror?.(Error(e)), this.createJsonErrorResponse(403, -32e3, e);
				}
			}
			if (this._allowedOrigins && this._allowedOrigins.length > 0) {
				let t = e.headers.get(`origin`);
				if (t && !this._allowedOrigins.includes(t)) {
					let e = `Invalid Origin header: ${t}`;
					return this.onerror?.(Error(e)), this.createJsonErrorResponse(403, -32e3, e);
				}
			}
		}
	}
	async handleRequest(e, t) {
		if (this._closed) return this.createJsonErrorResponse(404, -32001, `Session not found`);
		if (!this.sessionIdGenerator && this._hasHandledRequest) throw Error(`Stateless transport cannot be reused across requests. Create a new transport per request.`);
		this._hasHandledRequest = !0;
		let n = this.validateRequestHeaders(e);
		if (n) return n;
		switch (e.method) {
			case `POST`: return this.handlePostRequest(e, t);
			case `GET`: return this.handleGetRequest(e);
			case `DELETE`: return this.handleDeleteRequest(e);
			default: return this.handleUnsupportedRequest();
		}
	}
	supportsEmptySSEData(e) {
		return this._supportedProtocolVersions.includes(e) && e >= `2025-11-25`;
	}
	async writePrimingEvent(e, t, n, r) {
		if (!this._eventStore || !this.supportsEmptySSEData(r)) return;
		let i = await this._eventStore.storeEvent(n, {});
		if (this._closed) return;
		let a = `id: ${i}
data: 

`;
		this._retryInterval !== void 0 && (a = `id: ${i}
retry: ${this._retryInterval}
data: 

`), e.enqueue(t.encode(a));
	}
	async handleGetRequest(e) {
		if (!e.headers.get(`accept`)?.includes(`text/event-stream`)) return this.onerror?.(/* @__PURE__ */ Error(`Not Acceptable: Client must accept text/event-stream`)), this.createJsonErrorResponse(406, -32e3, `Not Acceptable: Client must accept text/event-stream`);
		let t = this.validateSession(e);
		if (t) return t;
		let n = this.validateProtocolVersion(e);
		if (n) return n;
		if (this._eventStore) {
			let t = e.headers.get(`last-event-id`);
			if (t) return this.replayEvents(t);
		}
		if (this._streamMapping.get(this._standaloneSseStreamId) !== void 0) return this.onerror?.(/* @__PURE__ */ Error(`Conflict: Only one SSE stream is allowed per session`)), this.createJsonErrorResponse(409, -32e3, `Conflict: Only one SSE stream is allowed per session`);
		let r = new TextEncoder(), i, a, o = new ReadableStream({
			start: (e) => {
				i = e;
			},
			cancel: () => {
				a !== void 0 && clearInterval(a), this._streamMapping.get(this._standaloneSseStreamId)?.controller === i && this._streamMapping.delete(this._standaloneSseStreamId);
			}
		}), s = {
			"Content-Type": `text/event-stream`,
			"Cache-Control": `no-cache, no-transform`,
			Connection: `keep-alive`,
			"X-Accel-Buffering": `no`
		};
		return this.sessionId !== void 0 && (s[`mcp-session-id`] = this.sessionId), this._streamMapping.set(this._standaloneSseStreamId, {
			controller: i,
			encoder: r,
			cleanup: () => {
				a !== void 0 && clearInterval(a), this._streamMapping.delete(this._standaloneSseStreamId);
				try {
					i.close();
				} catch {}
			}
		}), a = this.startKeepAlive(i, r), new Response(o, { headers: s });
	}
	async replayEvents(e) {
		if (!this._eventStore) return this.onerror?.(/* @__PURE__ */ Error(`Event store not configured`)), this.createJsonErrorResponse(400, -32e3, `Event store not configured`);
		try {
			let t;
			if (this._eventStore.getStreamIdForEventId) {
				if (!(t = await this._eventStore.getStreamIdForEventId(e))) return this.onerror?.(/* @__PURE__ */ Error(`Invalid event ID format`)), this.createJsonErrorResponse(400, -32e3, `Invalid event ID format`);
				if (this._streamMapping.get(t) !== void 0) return this.onerror?.(/* @__PURE__ */ Error(`Conflict: Stream already has an active connection`)), this.createJsonErrorResponse(409, -32e3, `Conflict: Stream already has an active connection`);
			}
			let n = {
				"Content-Type": `text/event-stream`,
				"Cache-Control": `no-cache, no-transform`,
				Connection: `keep-alive`,
				"X-Accel-Buffering": `no`
			};
			this.sessionId !== void 0 && (n[`mcp-session-id`] = this.sessionId);
			let r = new TextEncoder(), i, a, o = !1, s, c = new ReadableStream({
				start: (e) => {
					i = e;
				},
				cancel: () => {
					o = !0, a !== void 0 && clearInterval(a), s !== void 0 && this._streamMapping.get(s)?.controller === i && this._streamMapping.delete(s);
				}
			}), l = /* @__PURE__ */ new Set();
			if (s = await this._eventStore.replayEventsAfter(e, { send: async (e, t) => {
				if (l.add(e), !this.writeSSEEvent(i, r, t, e)) try {
					i.close();
				} catch {}
			} }), this._closed || o) {
				try {
					i.close();
				} catch {}
				return this.createJsonErrorResponse(404, -32001, `Session not found`);
			}
			if (s === void 0) return this.onerror?.(/* @__PURE__ */ Error(`Unknown stream for event ID`)), this.createJsonErrorResponse(400, -32e3, `Unknown stream for event ID`);
			if (this._streamMapping.get(s)?.cleanup(), this._streamMapping.set(s, {
				controller: i,
				encoder: r,
				replayedEventIds: l,
				cleanup: () => {
					a !== void 0 && clearInterval(a), this._streamMapping.delete(s);
					try {
						i.close();
					} catch {}
				}
			}), s !== this._standaloneSseStreamId && ![...this._requestToStreamMapping.values()].includes(s)) {
				this._streamMapping.delete(s);
				try {
					i.close();
				} catch {}
			}
			return this._streamMapping.get(s)?.controller === i && (a = this.startKeepAlive(i, r)), new Response(c, { headers: n });
		} catch (e) {
			return this.onerror?.(e), this.createJsonErrorResponse(500, -32e3, `Error replaying events`);
		}
	}
	writeSSEEvent(e, t, n, r) {
		try {
			let i = `event: message
`;
			return r && (i += `id: ${r}
`), i += `data: ${JSON.stringify(n)}

`, e.enqueue(t.encode(i)), !0;
		} catch (e) {
			return this.onerror?.(e), !1;
		}
	}
	handleUnsupportedRequest() {
		return this.onerror?.(/* @__PURE__ */ Error(`Method not allowed.`)), Response.json({
			jsonrpc: `2.0`,
			error: {
				code: -32e3,
				message: `Method not allowed.`
			},
			id: null
		}, {
			status: 405,
			headers: {
				Allow: `GET, POST, DELETE`,
				"Content-Type": `application/json`
			}
		});
	}
	async handlePostRequest(e, t) {
		try {
			let n = e.headers.get(`accept`);
			if (!n?.includes(`application/json`) || !n.includes(`text/event-stream`)) return this.onerror?.(/* @__PURE__ */ Error(`Not Acceptable: Client must accept both application/json and text/event-stream`)), this.createJsonErrorResponse(406, -32e3, `Not Acceptable: Client must accept both application/json and text/event-stream`);
			if (!ph(e.headers.get(`content-type`))) return this.onerror?.(/* @__PURE__ */ Error(`Unsupported Media Type: Content-Type must be application/json`)), this.createJsonErrorResponse(415, -32e3, `Unsupported Media Type: Content-Type must be application/json`);
			let r = e, i;
			if (t?.parsedBody === void 0) try {
				let t = await o6(e, this._maxRequestBodySize);
				if (t.tooLarge) {
					let e = i6(this._maxRequestBodySize);
					return this.onerror?.(Error(e)), this.createJsonErrorResponse(413, -32e3, e);
				}
				i = JSON.parse(t.text);
			} catch (e) {
				return this.onerror?.(e), this.createJsonErrorResponse(400, -32700, `Parse error: Invalid JSON`);
			}
			else i = t.parsedBody;
			if (Array.isArray(i) && i.length > 100) return this.onerror?.(/* @__PURE__ */ Error(`Invalid Request: Batch must not exceed 100 messages`)), this.createJsonErrorResponse(400, -32600, `Invalid Request: Batch must not exceed 100 messages`);
			let a;
			try {
				a = Array.isArray(i) ? i.map((e) => ue.parse(e)) : [ue.parse(i)];
			} catch (e) {
				return this.onerror?.(e), this.createJsonErrorResponse(400, -32700, `Parse error: Invalid JSON-RPC message`);
			}
			if (this._closed) return this.createJsonErrorResponse(404, -32001, `Session not found`);
			let o = a.some((e) => sf(e)), s;
			if (o) {
				if (this._initialized && this.sessionId !== void 0) return this.onerror?.(/* @__PURE__ */ Error(`Invalid Request: Server already initialized`)), this.createJsonErrorResponse(400, -32600, `Invalid Request: Server already initialized`);
				if (a.length > 1) return this.onerror?.(/* @__PURE__ */ Error(`Invalid Request: Only one initialization request is allowed`)), this.createJsonErrorResponse(400, -32600, `Invalid Request: Only one initialization request is allowed`);
				this.sessionId = this.sessionIdGenerator?.(), this._initialized = !0, this.sessionId && this._onsessioninitialized && await Promise.resolve(this._onsessioninitialized(this.sessionId)), this._eventStore && await this._eventStore.ready();
			}
			if (!o) {
				let t = this.validateSession(e);
				if (t) return t;
				let n = this.validateProtocolVersion(e);
				if (n) return n;
			}
			if (this._closed) return this.createJsonErrorResponse(404, -32001, `Session not found`);
			try {
				s = await this._checkScopeChallenge(a, t?.authInfo);
			} catch (e) {
				return this.onerror?.(e), this.createJsonErrorResponse(500, -32603, `Internal server error`);
			}
			if (this._closed) return this.createJsonErrorResponse(404, -32001, `Session not found`);
			if (s) return s;
			if (!a.some((e) => tf(e))) {
				for (let e of a) this.onmessage?.(e, {
					authInfo: t?.authInfo,
					request: r
				});
				return new Response(null, { status: 202 });
			}
			let c = this._eventStore?.newStreamId() ?? crypto.randomUUID(), l = a.find((e) => sf(e)), u = l ? l.params.protocolVersion : e.headers.get(`mcp-protocol-version`) ?? `2025-03-26`;
			if (this._enableJsonResponse) return new Promise((e) => {
				this._streamMapping.set(c, {
					resolveJson: e,
					cleanup: () => {
						this._streamMapping.delete(c);
					}
				});
				for (let e of a) tf(e) && this._requestToStreamMapping.set(e.id, c);
				for (let e of a) this.onmessage?.(e, {
					authInfo: t?.authInfo,
					request: r
				});
			});
			let d = new TextEncoder(), f, p, m = new ReadableStream({
				start: (e) => {
					f = e;
				},
				cancel: () => {
					p !== void 0 && clearInterval(p), this._streamMapping.get(c)?.controller === f && this._streamMapping.delete(c);
				}
			}), h = {
				"Content-Type": `text/event-stream`,
				"Cache-Control": `no-cache, no-transform`,
				Connection: `keep-alive`,
				"X-Accel-Buffering": `no`
			};
			this.sessionId !== void 0 && (h[`mcp-session-id`] = this.sessionId);
			for (let e of a) tf(e) && (this._streamMapping.set(c, {
				controller: f,
				encoder: d,
				cleanup: () => {
					p !== void 0 && clearInterval(p), this._streamMapping.delete(c);
					try {
						f.close();
					} catch {}
				}
			}), this._requestToStreamMapping.set(e.id, c));
			if (await this.writePrimingEvent(f, d, c, u), this._closed) return this.createJsonErrorResponse(404, -32001, `Session not found`);
			for (let e of a) {
				let n, i;
				tf(e) && this._eventStore && this.supportsEmptySSEData(u) && (n = () => {
					this.closeSSEStream(e.id);
				}, i = () => {
					this.closeStandaloneSSEStream();
				}), this.onmessage?.(e, {
					authInfo: t?.authInfo,
					request: r,
					closeSSEStream: n,
					closeStandaloneSSEStream: i
				});
			}
			return this._streamMapping.get(c)?.controller === f && (p = this.startKeepAlive(f, d)), new Response(m, {
				status: 200,
				headers: h
			});
		} catch (e) {
			return this.onerror?.(e), this.createJsonErrorResponse(400, -32700, `Parse error`, { data: String(e) });
		}
	}
	async handleDeleteRequest(e) {
		let t = this.validateSession(e);
		if (t) return t;
		let n = this.validateProtocolVersion(e);
		if (n) return n;
		try {
			return await Promise.resolve(this._onsessionclosed?.(this.sessionId)), new Response(null, { status: 200 });
		} finally {
			await this.close();
		}
	}
	validateSession(e) {
		if (this.sessionIdGenerator === void 0) return;
		if (!this._initialized) return this.onerror?.(/* @__PURE__ */ Error(`Bad Request: Server not initialized`)), this.createJsonErrorResponse(400, -32e3, `Bad Request: Server not initialized`);
		let t = e.headers.get(`mcp-session-id`);
		if (!t) return this.onerror?.(/* @__PURE__ */ Error(`Bad Request: Mcp-Session-Id header is required`)), this.createJsonErrorResponse(400, -32e3, `Bad Request: Mcp-Session-Id header is required`);
		if (t !== this.sessionId) return this.onerror?.(/* @__PURE__ */ Error(`Session not found`)), this.createJsonErrorResponse(404, -32001, `Session not found`);
	}
	validateProtocolVersion(e) {
		let t = e.headers.get(`mcp-protocol-version`);
		if (t !== null && !this._supportedProtocolVersions.includes(t)) {
			let e = `Bad Request: Unsupported protocol version: ${t} (supported versions: ${this._supportedProtocolVersions.join(`, `)})`;
			return this.onerror?.(Error(e)), this.createJsonErrorResponse(400, -32e3, e);
		}
	}
	async close() {
		if (!this._closed) {
			this._closed = !0;
			for (let { cleanup: e } of this._streamMapping.values()) e();
			this._streamMapping.clear(), this._requestResponseMap.clear(), this.onclose?.();
		}
	}
	closeSSEStream(e) {
		let t = this._requestToStreamMapping.get(e);
		if (!t) return;
		let n = this._streamMapping.get(t);
		n && n.cleanup();
	}
	closeStandaloneSSEStream() {
		let e = this._streamMapping.get(this._standaloneSseStreamId);
		e && e.cleanup();
	}
	async send(e, t) {
		let n = t?.relatedRequestId;
		if ((rf(e) || af(e)) && (n = e.id), n === void 0) {
			if (rf(e) || af(e)) throw Error(`Cannot send a response on a standalone SSE stream unless resuming a previous client request`);
			let t;
			this._eventStore && (t = await this._eventStore.storeEvent(this._standaloneSseStreamId, e));
			let n = this._streamMapping.get(this._standaloneSseStreamId);
			if (n === void 0) return;
			n.controller && n.encoder && (t === void 0 || !n.replayedEventIds?.has(t)) && this.writeSSEEvent(n.controller, n.encoder, e, t);
			return;
		}
		let r = this._requestToStreamMapping.get(n);
		if (!r) throw Error(`No connection established for request ID: ${String(n)}`);
		let i = this._streamMapping.get(r);
		if (!this._enableJsonResponse) {
			let t;
			this._eventStore && (t = await this._eventStore.storeEvent(r, e), i = this._streamMapping.get(r)), i?.controller && i?.encoder && (t === void 0 || !i.replayedEventIds?.has(t)) && this.writeSSEEvent(i.controller, i.encoder, e, t);
		}
		if (rf(e) || af(e)) {
			this._requestResponseMap.set(n, e);
			let t = [...this._requestToStreamMapping.entries()].filter(([e, t]) => t === r).map(([e]) => e);
			if (t.every((e) => this._requestResponseMap.has(e))) {
				if (!i) {
					if (this._enableJsonResponse) throw Error(`No connection established for request ID: ${String(n)}`);
					if (!this._eventStore) {
						this.onerror?.(/* @__PURE__ */ Error(`Response for request ID ${String(n)} is undeliverable: per-request stream is disconnected and no eventStore is configured`));
						for (let e of t) this._requestResponseMap.delete(e), this._requestToStreamMapping.delete(e);
						return;
					}
					for (let e of t) this._requestResponseMap.delete(e), this._requestToStreamMapping.delete(e);
					return;
				}
				if (this._enableJsonResponse && i.resolveJson) {
					let e = { "Content-Type": `application/json` };
					this.sessionId !== void 0 && (e[`mcp-session-id`] = this.sessionId);
					let n = t.map((e) => this._requestResponseMap.get(e));
					n.length === 1 ? i.resolveJson(Response.json(n[0], {
						status: 200,
						headers: e
					})) : i.resolveJson(Response.json(n, {
						status: 200,
						headers: e
					})), i.cleanup();
				} else i.cleanup();
				for (let e of t) this._requestResponseMap.delete(e), this._requestToStreamMapping.delete(e);
			}
		}
	}
};
function f6(e) {
	if (typeof e != `object` || !e || Array.isArray(e)) return null;
	let { method: t, id: n } = e;
	return typeof t == `string` && (typeof n == `string` || typeof n == `number`) ? n : null;
}
function p6(e, t, n, r, i = null) {
	return Response.json({
		jsonrpc: `2.0`,
		error: {
			code: t,
			message: n,
			...r !== void 0 && { data: r }
		},
		id: i
	}, {
		status: e,
		...e === 405 && { headers: { Allow: `POST` } }
	});
}
function m6(e, t = null) {
	return p6(e.httpStatus, e.code, e.message, e.data, t);
}
function h6(e) {
	return e instanceof Error ? e : Error(String(e));
}
function g6(e = null) {
	return p6(500, -32603, `Internal server error`, void 0, e);
}
function _6(e) {
	if (e.transport !== void 0) throw Error(`The factory returned an instance that is still serving another request. Return a new instance for each request.`);
}
function eb(e) {
	return {
		protocolVersionHeader: e.headers.get(`mcp-protocol-version`) ?? void 0,
		mcpMethodHeader: e.headers.get(`mcp-method`) ?? void 0,
		mcpNameHeader: e.headers.get(`mcp-name`) ?? void 0
	};
}
async function tb(e, t, n = !0, r = r6) {
	let i = e.method.toUpperCase(), a, o = t, s = e, c = !1;
	if (i === `POST`) {
		if (o === void 0) {
			n && (s = e.clone());
			let t;
			try {
				let n = await o6(e, r);
				if (n.tooLarge) return { step: `body-too-large` };
				t = n.text;
			} catch {
				return { step: `unreadable-body` };
			}
			try {
				a = t.length === 0 ? void 0 : JSON.parse(t);
			} catch {
				c = !0;
			}
			!c && a !== void 0 && (o = a);
		} else a = o;
		if (c || a === void 0) return {
			step: `no-json-body`,
			forwardRequest: s
		};
	}
	return {
		step: `classified`,
		outcome: function(e) {
			if ((e = {
				...e,
				...e.protocolVersionHeader !== void 0 && { protocolVersionHeader: dp(e.protocolVersionHeader) },
				...e.mcpMethodHeader !== void 0 && { mcpMethodHeader: dp(e.mcpMethodHeader) },
				...e.mcpNameHeader !== void 0 && { mcpNameHeader: dp(e.mcpNameHeader) }
			}).httpMethod.toUpperCase() !== `POST`) return {
				kind: `legacy`,
				reason: `http-method`
			};
			let t = e.body;
			return Array.isArray(t) ? function(e) {
				if (e.length === 0) return cp(`jsonrpc-shape`, `empty-batch`, 400, new Z(X.InvalidRequest, `Bad Request: empty JSON-RPC batch`), !0);
				for (let t of e) {
					if (dd(fp(t) ? t.params : void 0)) return cp(`jsonrpc-shape`, `batch-with-modern-element`, 400, new Z(X.InvalidRequest, `Bad Request: JSON-RPC batches may not contain requests for protocol revision 2026-07-28 or later`), !0);
					if (!(tf(t) || nf(t) || rf(t) || af(t))) return cp(`jsonrpc-shape`, `batch-with-invalid-element`, 400, new Z(X.InvalidRequest, `Bad Request: JSON-RPC batch contains an invalid message`), !0);
				}
				return {
					kind: `legacy`,
					reason: `batch`
				};
			}(t) : rf(t) || af(t) ? {
				kind: `legacy`,
				reason: `response`
			} : fp(t) && tf(t) ? function(e, t) {
				let n = t.params, r = t.method, i = e.protocolVersionHeader, a = i !== void 0 && _s(i);
				if (r === `initialize` && !function(e) {
					if (!dd(e)) return !1;
					let t = fd(e);
					if (t === void 0 || !_s(t)) return !1;
					let n = ud(e);
					return n !== void 0 && pd(n).length === 0;
				}(n)) {
					if (a) return lp(`initialize-with-modern-header`, i, `an initialize request (legacy handshake) was sent with a modern MCP-Protocol-Version header`);
					let e = fp(n) && typeof n.protocolVersion == `string` ? n.protocolVersion : void 0;
					return {
						kind: `legacy`,
						reason: `initialize`,
						...e !== void 0 && { requestedVersion: e }
					};
				}
				if (dd(n)) {
					let a = ud(n), o = (a === void 0 ? [] : pd(a))[0];
					if (o !== void 0) return cp(`envelope`, `envelope-invalid`, 400, new Z(X.InvalidParams, `Invalid _meta envelope for protocol revision 2026-07-28: ${o.key}: ${o.problem}`, { envelope: o }), !0);
					let s = fd(n);
					return i !== void 0 && s !== void 0 && i !== s ? lp(`header-body-version-mismatch`, i, `the body envelope names protocol version ${s} but the MCP-Protocol-Version header names ${i}`) : e.mcpMethodHeader !== void 0 && e.mcpMethodHeader !== r ? lp(`method-header-mismatch`, e.mcpMethodHeader, `the body names method ${r} but the Mcp-Method header names ${e.mcpMethodHeader}`) : {
						kind: `modern`,
						messageKind: `request`,
						message: t,
						classification: pp(s)
					};
				}
				if (a) {
					let e = ud(n), t = pd(e ?? {}).filter((e) => e.problem === `missing`).map((e) => e.key), r = e === void 0 ? [`_meta`] : t.length > 0 ? t : [x$1];
					return cp(`envelope`, `modern-header-without-claim`, 400, new Z(X.InvalidParams, `Invalid params: the MCP-Protocol-Version header names protocol revision ${i}, but the request is missing the required per-request envelope key(s): ${r.join(`, `)}`, { envelope: { missing: r } }), !0);
				}
				return {
					kind: `legacy`,
					reason: `no-claim`,
					...i !== void 0 && { requestedVersion: i }
				};
			}(e, t) : fp(t) && nf(t) ? function(e, t) {
				let n = t.params, r = t.method, i = e.protocolVersionHeader, a = i !== void 0 && _s(i);
				if (dd(n)) {
					let a = fd(n);
					if (a === void 0) {
						let e = ud(n), t = (e === void 0 ? [] : pd(e)).find((e) => e.key === `io.modelcontextprotocol/protocolVersion`) ?? {
							key: `io.modelcontextprotocol/protocolVersion`,
							problem: `expected a protocol version string`
						};
						return cp(`envelope`, `notification-envelope-invalid`, 400, new Z(X.InvalidParams, `Invalid _meta envelope for protocol revision 2026-07-28: ${t.key}: ${t.problem}`, { envelope: t }), !0);
					}
					if (i !== void 0 && i !== a) return lp(`notification-header-body-version-mismatch`, i, `the notification envelope names protocol version ${a} but the MCP-Protocol-Version header names ${i}`);
					let o = pp(a);
					return o.era === `modern` && e.mcpMethodHeader !== void 0 && e.mcpMethodHeader !== r ? lp(`notification-method-header-mismatch`, e.mcpMethodHeader, `the notification body names method ${r} but the Mcp-Method header names ${e.mcpMethodHeader}`) : {
						kind: `modern`,
						messageKind: `notification`,
						message: t,
						classification: o
					};
				}
				return a ? e.mcpMethodHeader !== void 0 && e.mcpMethodHeader !== r ? lp(`notification-method-header-mismatch`, e.mcpMethodHeader, `the notification body names method ${r} but the Mcp-Method header names ${e.mcpMethodHeader}`) : {
					kind: `modern`,
					messageKind: `notification`,
					message: t,
					classification: {
						era: `modern`,
						revision: i
					}
				} : {
					kind: `legacy`,
					reason: `notification`,
					...i !== void 0 && { requestedVersion: i }
				};
			}(e, t) : cp(`jsonrpc-shape`, `invalid-json-rpc-body`, 400, new Z(X.InvalidRequest, `Bad Request: the request body is not a valid JSON-RPC message`), !0);
		}({
			httpMethod: i,
			...eb(e),
			...a !== void 0 && { body: a }
		}),
		body: a,
		parsedBody: o,
		forwardRequest: s
	};
}
function nb(e) {
	try {
		e.body !== null && !e.bodyUsed && e.body.cancel().catch(() => {});
	} catch {}
}
function rb(e, t = {}) {
	let { legacy: n, onerror: r, responseMode: i } = t, a = ch(t.logger), o = a6(t.maxRequestBodySize);
	if (typeof n == `function`) throw TypeError(`The 'legacy' option only accepts 'stateless' or 'reject', not a handler function. To serve 2025-era traffic with your own handler, route in user land with the exported isLegacyRequest(request) predicate in front of a strict (legacy: 'reject') handler.`);
	let s = /* @__PURE__ */ new Set(), c = !1, l = (e) => {
		try {
			r?.(e);
		} catch {}
	}, u = t.bus ?? new h3(l), d = function(e) {
		return {
			toolsChanged: () => e.publish({ kind: `tools_list_changed` }),
			promptsChanged: () => e.publish({ kind: `prompts_list_changed` }),
			resourcesChanged: () => e.publish({ kind: `resources_list_changed` }),
			resourceUpdated: (t) => e.publish({
				kind: `resource_updated`,
				uri: t
			})
		};
	}(u), f = function(e) {
		let { bus: t, onerror: n } = e, r = e.maxSubscriptions ?? 1024, i = e.keepAliveMs ?? 15e3, a = /* @__PURE__ */ new Set();
		return {
			serve: function(e, o, s, c) {
				if (a.size >= r) return n?.(/* @__PURE__ */ Error(`subscriptions/listen refused: subscription limit reached (${r})`)), g3(e.id, -32603, `Subscription limit reached`);
				let l = function(e) {
					let t = td(ed).validateRequest(`subscriptions/listen`, e);
					return t.ok ? t.value.params?.notifications : void 0;
				}(e);
				if (l === void 0) return g3(e.id, -32602, `Invalid params: 'notifications' is required and must be a valid SubscriptionFilter`);
				let u = function(e, t) {
					let n = {}, r = (e) => t === void 0 || e === !0;
					return e.toolsListChanged === !0 && r(t?.tools?.listChanged) && (n.toolsListChanged = !0), e.promptsListChanged === !0 && r(t?.prompts?.listChanged) && (n.promptsListChanged = !0), e.resourcesListChanged === !0 && r(t?.resources?.listChanged) && (n.resourcesListChanged = !0), e.resourceSubscriptions !== void 0 && e.resourceSubscriptions.length > 0 && r(t?.resources?.subscribe) && (n.resourceSubscriptions = [...e.resourceSubscriptions]), n;
				}(l, s), d = e.id, f = new TextEncoder(), p, m = !1, h, g, _, v = (e) => {
					if (!m) try {
						p.enqueue(f.encode(e));
					} catch (e) {
						n?.(e instanceof Error ? e : Error(String(e)));
					}
				}, y = (e, t) => {
					v(`event: message
data: ${JSON.stringify({
						jsonrpc: `2.0`,
						method: e,
						params: t
					})}

`);
				}, b = (e) => {
					if (!m) {
						e && v(`event: message
data: ${JSON.stringify({
							jsonrpc: `2.0`,
							id: d,
							result: {
								resultType: `complete`,
								_meta: {
									[T]: d,
									[C]: c
								}
							}
						})}

`), m = !0;
						try {
							h?.();
						} catch (e) {
							n?.(e instanceof Error ? e : Error(String(e)));
						}
						g !== void 0 && clearInterval(g), _?.(), a.delete(b);
						try {
							p.close();
						} catch {}
					}
				}, x = new ReadableStream({
					start(e) {
						p = e;
						let n = _3({
							method: `notifications/subscriptions/acknowledged`,
							params: { notifications: u }
						}, d);
						y(n.method, n.params), Object.keys(u).length === 0 ? b(!0) : (h = t.subscribe((e) => {
							if (m || !function(e, t) {
								switch (t.kind) {
									case `tools_list_changed`: return e.toolsListChanged === !0;
									case `prompts_list_changed`: return e.promptsListChanged === !0;
									case `resources_list_changed`: return e.resourcesListChanged === !0;
									case `resource_updated`: return e.resourceSubscriptions !== void 0 && e.resourceSubscriptions.includes(t.uri);
								}
							}(u, e)) return;
							let t = _3(function(e) {
								switch (e.kind) {
									case `tools_list_changed`: return {
										method: `notifications/tools/list_changed`,
										...e.params !== void 0 && { params: e.params }
									};
									case `prompts_list_changed`: return {
										method: `notifications/prompts/list_changed`,
										...e.params !== void 0 && { params: e.params }
									};
									case `resources_list_changed`: return {
										method: `notifications/resources/list_changed`,
										...e.params !== void 0 && { params: e.params }
									};
									case `resource_updated`: return {
										method: `notifications/resources/updated`,
										params: {
											...e.params,
											uri: e.uri
										}
									};
								}
							}(e), d);
							y(t.method, t.params);
						}), g = _g(i, () => v(`: keepalive

`)), a.add(b));
					},
					cancel() {
						b(!1);
					}
				});
				if (o !== void 0) {
					if (o.aborted) b(!1);
					else {
						let e = () => b(!1);
						o.addEventListener(`abort`, e, { once: !0 }), _ = () => o.removeEventListener(`abort`, e);
					}
				}
				return new Response(x, {
					status: 200,
					headers: {
						"Content-Type": `text/event-stream`,
						"Cache-Control": `no-cache, no-transform`,
						Connection: `keep-alive`,
						"X-Accel-Buffering": `no`
					}
				});
			},
			closeAll() {
				for (let e of a) e(!0);
			},
			get openCount() {
				return a.size;
			}
		};
	}({
		bus: u,
		maxSubscriptions: t.maxSubscriptions ?? 1024,
		keepAliveMs: t.keepAliveMs ?? 15e3,
		onerror: l
	});
	i === `json` && a.warn?.(`responseMode: 'json' drops mid-call notifications. subscriptions/listen and events/stream are always streamed regardless; other notifications emitted before a result are dropped.`);
	let p = n === `reject` ? void 0 : function(e, t, n, r) {
		return async (i, a) => {
			if (i.method.toUpperCase() !== `POST`) return p6(405, -32e3, `Method not allowed.`);
			try {
				let t = await e({
					era: `legacy`,
					...a?.authInfo !== void 0 && { authInfo: a.authInfo },
					requestInfo: i
				}), o = new d6({
					sessionIdGenerator: void 0,
					...n !== void 0 && { keepAliveMs: n },
					...r !== void 0 && { maxRequestBodySize: r }
				});
				await t.connect(o);
				let s = () => {
					o.close().catch(() => {}), t.close().catch(() => {});
				};
				i.signal?.addEventListener(`abort`, s, { once: !0 });
				let c = await o.handleRequest(i, {
					...a?.authInfo !== void 0 && { authInfo: a.authInfo },
					...a?.parsedBody !== void 0 && { parsedBody: a.parsedBody }
				});
				if (c.body === null || fh(c.headers.get(`content-type`)) !== `text/event-stream`) return s(), c;
				let l = c.body.getReader(), u = !1, d = () => {
					u || (u = !0, s());
				}, f = new ReadableStream({
					pull: async (e) => {
						try {
							let { done: t, value: n } = await l.read();
							if (t) {
								d(), e.close();
								return;
							}
							n !== void 0 && e.enqueue(n);
						} catch (t) {
							d(), e.error(t);
						}
					},
					cancel: (e) => (d(), l.cancel(e).catch(() => {}))
				});
				return new Response(f, {
					status: c.status,
					statusText: c.statusText,
					headers: c.headers
				});
			} catch (e) {
				try {
					t?.(h6(e));
				} catch {}
				return g6(f6(a?.parsedBody));
			}
		};
	}(e, l, t.keepAliveMs, o);
	async function m(n, r, a, o) {
		let c = n.classification.revision;
		if (c === void 0 || !gs.includes(c)) {
			let e = new _l({
				supported: [...gs],
				requested: c ?? `unknown`
			});
			return l(e), p6(400, e.code, e.message, e.data, f6(n.message));
		}
		let u = function(e, t) {
			if (t.messageKind !== `request`) return;
			let n = t.message.method;
			if (e.protocolVersionHeader === void 0) {
				let e = t.classification.revision;
				return lp(`version-header-missing`, `(missing)`, e === void 0 ? `the body carries a modern per-request envelope but the required MCP-Protocol-Version header is absent` : `the body envelope names protocol version ${e} but the required MCP-Protocol-Version header is absent`, `standard-header-validation`);
			}
			if (e.mcpMethodHeader === void 0) return lp(`method-header-missing`, `(missing)`, `the body names method ${n} but the required Mcp-Method header is absent`, `standard-header-validation`);
			let r = function(e, t) {
				let n = Object.hasOwn(up, e) ? up[e] : void 0;
				if (n === void 0) return;
				let r = fp(t) ? t[n] : void 0;
				return {
					field: n,
					value: typeof r == `string` ? r : void 0
				};
			}(n, t.message.params);
			if (r === void 0) return;
			let { field: i, value: a } = r;
			if (e.mcpNameHeader === void 0) return a === void 0 ? void 0 : lp(`name-header-missing`, `(missing)`, `the body carries params.${i}="${a}" but the required Mcp-Name header is absent`, `standard-header-validation`);
			let o = dp(e.mcpNameHeader), s = rp(o);
			if (s === void 0) return lp(`name-header-invalid-encoding`, o, `the Mcp-Name header carries an invalid Base64 sentinel value`, `standard-header-validation`);
			if (a !== void 0 && s !== a) return lp(`name-header-mismatch`, o, `the body carries params.${i}="${a}" but the Mcp-Name header names "${s}"`, `standard-header-validation`);
		}({
			httpMethod: r.method,
			...eb(r)
		}, n);
		if (u !== void 0) return l(/* @__PURE__ */ Error(`Rejected inbound request (${u.cell}): ${u.message}`)), m6(u, f6(n.message));
		let d = n.messageKind === `request` ? ud(n.message.params) : void 0, p = d?.[w];
		if (n.messageKind === `request`) {
			let e = function(e) {
				return Object.hasOwn(ds, e) ? ds[e] : void 0;
			}(n.message.method);
			if (e !== void 0) {
				let t = ms(e, p);
				if (t !== void 0) {
					let e = new eu({ requiredCapabilities: t });
					return l(e), p6(function(e, t) {
						return sp[e] ?? 400;
					}(e.code, `ladder`), e.code, e.message, e.data, n.message.id);
				}
			}
		}
		let m = await e({
			era: `modern`,
			...a !== void 0 && { authInfo: a },
			requestInfo: r
		}), h = m instanceof i3 ? m.server : m;
		if (await gd(h), _6(h), n.messageKind === `request` && n.message.method === `subscriptions/listen`) {
			let e = h.getCapabilities(), t = function(e) {
				return n3(e);
			}(h);
			return m.close().catch(l), f.serve(n.message, r.signal, e, t);
		}
		if (n.messageKind === `request` && m instanceof i3) {
			let { method: e } = n.message, t = n.message.params, i = typeof t?.name == `string` ? t.name : void 0, a = i === void 0 ? void 0 : e === `tools/call` ? m.toolInputSchemaJson(i) : function(e, t, n) {
				return e6.get(e)?.get(t)?.(n);
			}(m, e, i);
			if (a !== void 0) {
				let e = pf(a);
				if (e.declarations !== void 0 && e.declarations.length > 0) {
					let i = function(e, t, n) {
						for (let r of e) {
							let e = `Mcp-Param-${r.headerName}`, i = n.get(e), a = ip(t, r.path);
							if (a == null) continue;
							if (typeof a == `object`) return i === null ? ap(`param-header-missing`, e, `the body carries a non-primitive ${gf(r.path)} but the ${e} header is absent`) : ap(`param-header-mismatch`, e, `the ${e} header is present but the body carries a non-primitive ${gf(r.path)}`);
							let o = tp(a);
							if (o === void 0) {
								if (i === null) continue;
								return ap(`param-header-mismatch`, e, `the ${e} header cannot be compared with ${gf(r.path)}=${JSON.stringify(a)}, which has no header form`);
							}
							if (i === null) return ap(`param-header-missing`, e, `the body carries ${gf(r.path)}=${JSON.stringify(a)} but the ${e} header is absent`);
							let s = rp(i);
							if (s === void 0) return ap(`param-header-invalid-encoding`, e, `the ${e} header carries an invalid Base64 sentinel value`);
							if (!((r.type === `integer` || r.type === `number`) && ep.test(s) && typeof a == `number` ? Number(s) === a : s === o)) return ap(`param-header-mismatch`, e, `the ${e} header decodes to ${JSON.stringify(s)} but the body carries ${gf(r.path)}=${JSON.stringify(a)}`);
						}
					}(e.declarations, t?.arguments, r.headers);
					if (i !== void 0) return m.close().catch(l), l(/* @__PURE__ */ Error(`Rejected inbound request (${i.cell}): ${i.message}`)), m6(i, n.message.id);
				}
			}
		}
		if (n.messageKind === `request` && m instanceof i3) try {
			let e = await l4([n.message], a, (e) => m.resolveScopeChallenge(e));
			if (e !== void 0) return m.close().catch(l), d4(e, u4(a));
		} catch (e) {
			return m.close().catch(l), l(h6(e)), g6(n.message.id);
		}
		_6(h), rh(h, c), function(e, t) {
			t3(e, t);
		}(h, gs), d !== void 0 && function(e, t) {
			e3(e, t);
		}(h, {
			clientInfo: d[S],
			clientCapabilities: p
		});
		let g = h.onclose;
		s.add(h);
		let _ = () => {
			s.delete(h), h.onclose === _ && (h.onclose = g), g?.();
		};
		h.onclose = _;
		let v = function(e, t) {
			return t6.get(e)?.has(t) === !0;
		}(h, n.message.method), y = i === `json` && v ? `auto` : i, b = v ? 0 : t.keepAliveMs;
		v && (nb(r), nb(o));
		try {
			let e = await n6(m, n.message, {
				classification: n.classification,
				request: r,
				...a !== void 0 && { authInfo: a },
				...y !== void 0 && { responseMode: y },
				...b !== void 0 && { keepAliveMs: b }
			});
			return n.messageKind === `notification` && queueMicrotask(() => void h.close().catch(() => {})), e;
		} catch (e) {
			return e instanceof q && e.code === K.ConnectionClosed ? new Response(null, { status: 499 }) : (await h.close().catch(() => {}), s.delete(h), l(h6(e)), g6(f6(n.message)));
		}
	}
	async function h(e, t, n, r) {
		if (p !== void 0) return p(t, {
			...n !== void 0 && { authInfo: n },
			...r !== void 0 && { parsedBody: r }
		});
		let i = function(e, t) {
			switch (e.reason) {
				case `http-method`: return cp(`http-method`, `modern-only-method-not-allowed`, 405, new Z(-32e3, `Method not allowed.`), !0);
				case `batch`: return cp(`jsonrpc-shape`, `modern-only-batch-not-supported`, 400, new Z(X.InvalidRequest, `Bad Request: JSON-RPC batches are not supported by this endpoint`), !0);
				case `response`: return cp(`jsonrpc-shape`, `modern-only-response-post`, 400, new Z(X.InvalidRequest, `Bad Request: JSON-RPC responses cannot be posted to this endpoint`), !0);
				case `notification`: return;
				case `initialize`:
				case `no-claim`: {
					let n = e.requestedVersion;
					return cp(`era-classification`, `modern-only-missing-envelope`, 400, n === void 0 ? new Z(X.UnsupportedProtocolVersion, `Unsupported protocol version: the request did not name a protocol version`, { supported: [...t] }) : new _l({
						supported: [...t],
						requested: n
					}), !0);
				}
			}
		}(e, gs);
		return i === void 0 ? new Response(null, { status: 202 }) : (l(/* @__PURE__ */ Error(`Rejected 2025-era request on a modern-only endpoint (${i.cell}): ${i.message}`)), m6(i, f6(r)));
	}
	async function g(e, t) {
		let n = t?.authInfo;
		if (e.method.toUpperCase() === `POST` && !ph(e.headers.get(`content-type`))) return l(/* @__PURE__ */ Error(`Unsupported Media Type: Content-Type must be application/json`)), p6(415, -32e3, `Unsupported Media Type: Content-Type must be application/json`);
		let r = await tb(e, t?.parsedBody, !0, o);
		if (r.step === `unreadable-body`) return p6(400, -32700, `Parse error: the request body could not be read`);
		if (r.step === `body-too-large`) return p6(413, -32e3, i6(o));
		if (r.step === `no-json-body`) return p === void 0 ? p6(400, -32700, `Parse error: the request body is not valid JSON`) : p(r.forwardRequest, { ...n !== void 0 && { authInfo: n } });
		let { outcome: i, body: a, parsedBody: s, forwardRequest: c } = r;
		try {
			switch (i.kind) {
				case `reject`: return l(/* @__PURE__ */ Error(`Rejected inbound request (${i.cell}): ${i.message}`)), m6(i, f6(a));
				case `modern`: return await m(i, e, n, c);
				case `legacy`: return await h(i, c, n, s);
			}
		} catch (e) {
			return l(h6(e)), g6(f6(a));
		}
	}
	return {
		fetch: async (e, t) => {
			if (c) throw Error(`This MCP handler has been closed`);
			try {
				return await g(e, t);
			} catch (e) {
				return l(h6(e)), g6(f6(t?.parsedBody));
			}
		},
		notify: d,
		bus: u,
		close: async () => {
			c = !0, f.closeAll();
			let e = [...s].map((e) => e.close().catch(() => {}));
			s.clear(), await Promise.all(e);
		}
	};
}
let ib;
function ab(e, t) {
	return function(e, t) {
		let n = t.getValidator(e);
		return { "~standard": {
			version: 1,
			vendor: `mcp`,
			jsonSchema: {
				input: () => e,
				output: () => e
			},
			validate: (e) => {
				let t = n(e);
				return t.valid ? { value: t.data } : { issues: [{ message: t.errorMessage }] };
			}
		} };
	}(e, t ?? (ib ??= new t4()));
}
function t(e, n) {
	let r = typeof e;
	if (r !== typeof n) return !1;
	if (Array.isArray(e)) {
		if (!Array.isArray(n)) return !1;
		let r = e.length;
		if (r !== n.length) return !1;
		for (let i = 0; i < r; i++) if (!t(e[i], n[i])) return !1;
		return !0;
	}
	if (r === `object`) {
		if (!e || !n) return e === n;
		let r = Object.keys(e), i = Object.keys(n);
		if (r.length !== i.length) return !1;
		for (let i of r) if (!t(e[i], n[i])) return !1;
		return !0;
	}
	return e === n;
}
function n(e) {
	return encodeURI(e.replace(/~/g, `~0`).replace(/\//g, `~1`));
}
const r = {
	prefixItems: !0,
	items: !0,
	allOf: !0,
	anyOf: !0,
	oneOf: !0
}, i = {
	$defs: !0,
	definitions: !0,
	properties: !0,
	patternProperties: !0,
	dependentSchemas: !0
}, a = {
	id: !0,
	$id: !0,
	$ref: !0,
	$schema: !0,
	$anchor: !0,
	$vocabulary: !0,
	$comment: !0,
	default: !0,
	enum: !0,
	const: !0,
	required: !0,
	type: !0,
	maximum: !0,
	minimum: !0,
	exclusiveMaximum: !0,
	exclusiveMinimum: !0,
	multipleOf: !0,
	maxLength: !0,
	minLength: !0,
	pattern: !0,
	format: !0,
	maxItems: !0,
	minItems: !0,
	uniqueItems: !0,
	maxProperties: !0,
	minProperties: !0
};
let o = typeof self < `u` && self.location && self.location.origin !== `null` ? new URL(self.location.origin + self.location.pathname + location.search) : new URL(`https://github.com/cfworker`);
function s(e, t = Object.create(null), c = o, l = ``) {
	if (e && typeof e == `object` && !Array.isArray(e)) {
		let n = e.$id || e.id;
		if (n) {
			let r = new URL(n, c.href);
			r.hash.length > 1 ? t[r.href] = e : (r.hash = ``, l === `` ? c = r : s(e, t, c));
		}
	} else if (e !== !0 && e !== !1) return t;
	let u = c.href + (l ? `#` + l : ``);
	if (t[u] !== void 0) throw Error(`Duplicate schema URI "${u}".`);
	if (t[u] = e, e === !0 || e === !1) return t;
	if (e.__absolute_uri__ === void 0 && Object.defineProperty(e, "__absolute_uri__", {
		enumerable: !1,
		value: u
	}), e.$ref && e.__absolute_ref__ === void 0) {
		let t = new URL(e.$ref, c.href);
		t.hash = t.hash, Object.defineProperty(e, "__absolute_ref__", {
			enumerable: !1,
			value: t.href
		});
	}
	if (e.$recursiveRef && e.__absolute_recursive_ref__ === void 0) {
		let t = new URL(e.$recursiveRef, c.href);
		t.hash = t.hash, Object.defineProperty(e, "__absolute_recursive_ref__", {
			enumerable: !1,
			value: t.href
		});
	}
	if (e.$anchor) {
		let n = new URL(`#` + e.$anchor, c.href);
		t[n.href] = e;
	}
	for (let o in e) {
		if (a[o]) continue;
		let u = `${l}/${n(o)}`, d = e[o];
		if (Array.isArray(d)) {
			if (r[o]) {
				let e = d.length;
				for (let n = 0; n < e; n++) s(d[n], t, c, `${u}/${n}`);
			}
		} else if (i[o]) for (let e in d) s(d[e], t, c, `${u}/${n(e)}`);
		else s(d, t, c, u);
	}
	return t;
}
const c = /^(\d\d\d\d)-(\d\d)-(\d\d)$/, l = [
	0,
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
], u = /^(\d\d):(\d\d):(\d\d)(\.\d+)?(z|[+-]\d\d(?::?\d\d)?)?$/i;
function d(e) {
	return e.test.bind(e);
}
const f = {
	date: p,
	time: m.bind(void 0, !1),
	"date-time": function(e) {
		let t = e.split(h);
		return t.length == 2 && p(t[0]) && m(!0, t[1]);
	},
	duration: (e) => e.length > 1 && e.length < 80 && (/^P\d+([.,]\d+)?W$/.test(e) || /^P[\dYMDTHS]*(\d[.,]\d+)?[YMDHS]$/.test(e) && /^P([.,\d]+Y)?([.,\d]+M)?([.,\d]+D)?(T([.,\d]+H)?([.,\d]+M)?([.,\d]+S)?)?$/.test(e)),
	uri: function(e) {
		return g.test(e) && _.test(e);
	},
	"uri-reference": d(/^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i),
	"uri-template": d(/^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i),
	url: d(/^(?:(?:https?|ftp):\/\/)(?:\S+(?::\S*)?@)?(?:(?!10(?:\.\d{1,3}){3})(?!127(?:\.\d{1,3}){3})(?!169\.254(?:\.\d{1,3}){2})(?!192\.168(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z\u{00a1}-\u{ffff}0-9]+-?)*[a-z\u{00a1}-\u{ffff}0-9]+)(?:\.(?:[a-z\u{00a1}-\u{ffff}0-9]+-?)*[a-z\u{00a1}-\u{ffff}0-9]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu),
	email: (e) => {
		if (e[0] === `"`) return !1;
		let [t, n, ...r] = e.split(`@`);
		return !t || !n || r.length !== 0 || t.length > 64 || n.length > 253 || t[0] === `.` || t.endsWith(`.`) || t.includes(`..`) || !/^[a-z0-9.-]+$/i.test(n) || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(t) ? !1 : n.split(`.`).every((e) => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(e));
	},
	hostname: d(/^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i),
	ipv4: d(/^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/),
	ipv6: d(/^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i),
	regex: function(e) {
		if (v.test(e)) return !1;
		try {
			return new RegExp(e, `u`), !0;
		} catch {
			return !1;
		}
	},
	uuid: d(/^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i),
	"json-pointer": d(/^(?:\/(?:[^~/]|~0|~1)*)*$/),
	"json-pointer-uri-fragment": d(/^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i),
	"relative-json-pointer": d(/^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/)
};
function p(e) {
	let t = e.match(c);
	if (!t) return !1;
	let n = +t[1], r = +t[2], i = +t[3];
	return r >= 1 && r <= 12 && i >= 1 && i <= (r == 2 && n % 4 == 0 && (n % 100 != 0 || n % 400 == 0) ? 29 : l[r]);
}
function m(e, t) {
	let n = t.match(u);
	if (!n) return !1;
	let r = +n[1], i = +n[2], a = +n[3], o = !!n[5];
	return (r <= 23 && i <= 59 && a <= 59 || r == 23 && i == 59 && a == 60) && (!e || o);
}
const h = /t|\s/i, g = /\/|:/, _ = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i, v = /[^\\]\\Z/;
function y(g, b, x = `2019-09`, W = s(b), o = !0, c = null, l = `#`, u = `#`, d = Object.create(null)) {
	if (b === !0) return {
		valid: !0,
		errors: []
	};
	if (b === !1) return {
		valid: !1,
		errors: [{
			instanceLocation: l,
			keyword: `false`,
			keywordLocation: l,
			error: `False boolean schema.`
		}]
	};
	let p = typeof g, m;
	switch (p) {
		case `boolean`:
		case `number`:
		case `string`:
			m = p;
			break;
		case `object`:
			m = g === null ? `null` : Array.isArray(g) ? `array` : `object`;
			break;
		default: throw Error(`Instances of "${p}" type are not supported.`);
	}
	let { $ref: h, $recursiveRef: e, $recursiveAnchor: _, type: v, const: r, enum: i, required: S, not: C, anyOf: w, allOf: T, oneOf: ee, if: te, then: ne, else: re, format: E, properties: D, patternProperties: O, additionalProperties: ie, unevaluatedProperties: ae, minProperties: k, maxProperties: A, propertyNames: j, dependentRequired: M, dependentSchemas: N, dependencies: P, prefixItems: F, items: I, additionalItems: L, unevaluatedItems: R, contains: z, minContains: B, maxContains: V, minItems: H, maxItems: U, uniqueItems: oe, minimum: a, maximum: G, exclusiveMinimum: K, exclusiveMaximum: q, multipleOf: J, minLength: Y, maxLength: X, pattern: se, __absolute_ref__: Z, __absolute_recursive_ref__: ce } = b, Q = [];
	if (_ === !0 && c === null && (c = b), e === `#`) {
		let e = c === null ? W[ce] : c, t = `${u}/$recursiveRef`, n = y(g, c === null ? b : c, x, W, o, e, l, t, d);
		n.valid || Q.push({
			instanceLocation: l,
			keyword: `$recursiveRef`,
			keywordLocation: t,
			error: `A subschema had errors.`
		}, ...n.errors);
	}
	if (h !== void 0) {
		let e = W[Z || h];
		if (e === void 0) {
			let e = `Unresolved $ref "${h}".`;
			throw Z && Z !== h && (e += `  Absolute URI "${Z}".`), e += `
Known schemas:
- ${Object.keys(W).join(`
- `)}`, Error(e);
		}
		let t = `${u}/$ref`, n = y(g, e, x, W, o, c, l, t, d);
		if (n.valid || Q.push({
			instanceLocation: l,
			keyword: `$ref`,
			keywordLocation: t,
			error: `A subschema had errors.`
		}, ...n.errors), x === `4` || x === `7`) return {
			valid: Q.length === 0,
			errors: Q
		};
	}
	if (Array.isArray(v)) {
		let e = v.length, t = !1;
		for (let n = 0; n < e; n++) if (m === v[n] || v[n] === `integer` && m === `number` && g % 1 == 0 && g === g) {
			t = !0;
			break;
		}
		t || Q.push({
			instanceLocation: l,
			keyword: `type`,
			keywordLocation: `${u}/type`,
			error: `Instance type "${m}" is invalid. Expected "${v.join(`", "`)}".`
		});
	} else v === `integer` ? (m !== `number` || g % 1 || g !== g) && Q.push({
		instanceLocation: l,
		keyword: `type`,
		keywordLocation: `${u}/type`,
		error: `Instance type "${m}" is invalid. Expected "${v}".`
	}) : v !== void 0 && m !== v && Q.push({
		instanceLocation: l,
		keyword: `type`,
		keywordLocation: `${u}/type`,
		error: `Instance type "${m}" is invalid. Expected "${v}".`
	});
	if (r !== void 0 && (m === `object` || m === `array` ? t(g, r) || Q.push({
		instanceLocation: l,
		keyword: `const`,
		keywordLocation: `${u}/const`,
		error: `Instance does not match ${JSON.stringify(r)}.`
	}) : g !== r && Q.push({
		instanceLocation: l,
		keyword: `const`,
		keywordLocation: `${u}/const`,
		error: `Instance does not match ${JSON.stringify(r)}.`
	})), i !== void 0 && (m === `object` || m === `array` ? i.some((e) => t(g, e)) || Q.push({
		instanceLocation: l,
		keyword: `enum`,
		keywordLocation: `${u}/enum`,
		error: `Instance does not match any of ${JSON.stringify(i)}.`
	}) : i.some((e) => g === e) || Q.push({
		instanceLocation: l,
		keyword: `enum`,
		keywordLocation: `${u}/enum`,
		error: `Instance does not match any of ${JSON.stringify(i)}.`
	})), C !== void 0) {
		let e = `${u}/not`;
		y(g, C, x, W, o, c, l, e).valid && Q.push({
			instanceLocation: l,
			keyword: `not`,
			keywordLocation: e,
			error: `Instance matched "not" schema.`
		});
	}
	let $ = [];
	if (w !== void 0) {
		let e = `${u}/anyOf`, t = Q.length, n = !1;
		for (let t = 0; t < w.length; t++) {
			let r = w[t], i = Object.create(d), a = y(g, r, x, W, o, _ === !0 ? c : null, l, `${e}/${t}`, i);
			Q.push(...a.errors), n ||= a.valid, a.valid && $.push(i);
		}
		n ? Q.length = t : Q.splice(t, 0, {
			instanceLocation: l,
			keyword: `anyOf`,
			keywordLocation: e,
			error: `Instance does not match any subschemas.`
		});
	}
	if (T !== void 0) {
		let e = `${u}/allOf`, t = Q.length, n = !0;
		for (let t = 0; t < T.length; t++) {
			let r = T[t], i = Object.create(d), a = y(g, r, x, W, o, _ === !0 ? c : null, l, `${e}/${t}`, i);
			Q.push(...a.errors), n &&= a.valid, a.valid && $.push(i);
		}
		n ? Q.length = t : Q.splice(t, 0, {
			instanceLocation: l,
			keyword: `allOf`,
			keywordLocation: e,
			error: `Instance does not match every subschema.`
		});
	}
	if (ee !== void 0) {
		let e = `${u}/oneOf`, t = Q.length, n = ee.filter((t, n) => {
			let r = Object.create(d), i = y(g, t, x, W, o, _ === !0 ? c : null, l, `${e}/${n}`, r);
			return Q.push(...i.errors), i.valid && $.push(r), i.valid;
		}).length;
		n === 1 ? Q.length = t : Q.splice(t, 0, {
			instanceLocation: l,
			keyword: `oneOf`,
			keywordLocation: e,
			error: `Instance does not match exactly one subschema (${n} matches).`
		});
	}
	if ((m === `object` || m === `array`) && Object.assign(d, ...$), te !== void 0) {
		let e = `${u}/if`;
		if (y(g, te, x, W, o, c, l, e, d).valid) {
			if (ne !== void 0) {
				let t = y(g, ne, x, W, o, c, l, `${u}/then`, d);
				t.valid || Q.push({
					instanceLocation: l,
					keyword: `if`,
					keywordLocation: e,
					error: `Instance does not match "then" schema.`
				}, ...t.errors);
			}
		} else if (re !== void 0) {
			let t = y(g, re, x, W, o, c, l, `${u}/else`, d);
			t.valid || Q.push({
				instanceLocation: l,
				keyword: `if`,
				keywordLocation: e,
				error: `Instance does not match "else" schema.`
			}, ...t.errors);
		}
	}
	if (m === `object`) {
		if (S !== void 0) for (let e of S) e in g || Q.push({
			instanceLocation: l,
			keyword: `required`,
			keywordLocation: `${u}/required`,
			error: `Instance does not have required property "${e}".`
		});
		let e = Object.keys(g);
		if (k !== void 0 && e.length < k && Q.push({
			instanceLocation: l,
			keyword: `minProperties`,
			keywordLocation: `${u}/minProperties`,
			error: `Instance does not have at least ${k} properties.`
		}), A !== void 0 && e.length > A && Q.push({
			instanceLocation: l,
			keyword: `maxProperties`,
			keywordLocation: `${u}/maxProperties`,
			error: `Instance does not have at least ${A} properties.`
		}), j !== void 0) {
			let e = `${u}/propertyNames`;
			for (let t in g) {
				let r = `${l}/${n(t)}`, i = y(t, j, x, W, o, c, r, e);
				i.valid || Q.push({
					instanceLocation: l,
					keyword: `propertyNames`,
					keywordLocation: e,
					error: `Property name "${t}" does not match schema.`
				}, ...i.errors);
			}
		}
		if (M !== void 0) {
			let e = `${u}/dependantRequired`;
			for (let t in M) if (t in g) {
				let n = M[t];
				for (let r of n) r in g || Q.push({
					instanceLocation: l,
					keyword: `dependentRequired`,
					keywordLocation: e,
					error: `Instance has "${t}" but does not have "${r}".`
				});
			}
		}
		if (N !== void 0) for (let e in N) {
			let t = `${u}/dependentSchemas`;
			if (e in g) {
				let r = y(g, N[e], x, W, o, c, l, `${t}/${n(e)}`, d);
				r.valid || Q.push({
					instanceLocation: l,
					keyword: `dependentSchemas`,
					keywordLocation: t,
					error: `Instance has "${e}" but does not match dependant schema.`
				}, ...r.errors);
			}
		}
		if (P !== void 0) {
			let e = `${u}/dependencies`;
			for (let t in P) if (t in g) {
				let r = P[t];
				if (Array.isArray(r)) for (let n of r) n in g || Q.push({
					instanceLocation: l,
					keyword: `dependencies`,
					keywordLocation: e,
					error: `Instance has "${t}" but does not have "${n}".`
				});
				else {
					let i = y(g, r, x, W, o, c, l, `${e}/${n(t)}`);
					i.valid || Q.push({
						instanceLocation: l,
						keyword: `dependencies`,
						keywordLocation: e,
						error: `Instance has "${t}" but does not match dependant schema.`
					}, ...i.errors);
				}
			}
		}
		let t = Object.create(null), r = !1;
		if (D !== void 0) {
			let e = `${u}/properties`;
			for (let i in D) {
				if (!(i in g)) continue;
				let a = `${l}/${n(i)}`, s = y(g[i], D[i], x, W, o, c, a, `${e}/${n(i)}`);
				if (s.valid) d[i] = t[i] = !0;
				else if (r = o, Q.push({
					instanceLocation: l,
					keyword: `properties`,
					keywordLocation: e,
					error: `Property "${i}" does not match schema.`
				}, ...s.errors), r) break;
			}
		}
		if (!r && O !== void 0) {
			let e = `${u}/patternProperties`;
			for (let i in O) {
				let a = new RegExp(i, `u`), s = O[i];
				for (let u in g) {
					if (!a.test(u)) continue;
					let f = `${l}/${n(u)}`, p = y(g[u], s, x, W, o, c, f, `${e}/${n(i)}`);
					p.valid ? d[u] = t[u] = !0 : (r = o, Q.push({
						instanceLocation: l,
						keyword: `patternProperties`,
						keywordLocation: e,
						error: `Property "${u}" matches pattern "${i}" but does not match associated schema.`
					}, ...p.errors));
				}
			}
		}
		if (!r && ie !== void 0) {
			let e = `${u}/additionalProperties`;
			for (let i in g) {
				if (t[i]) continue;
				let a = `${l}/${n(i)}`, s = y(g[i], ie, x, W, o, c, a, e);
				s.valid ? d[i] = !0 : (r = o, Q.push({
					instanceLocation: l,
					keyword: `additionalProperties`,
					keywordLocation: e,
					error: `Property "${i}" does not match additional properties schema.`
				}, ...s.errors));
			}
		} else if (!r && ae !== void 0) {
			let e = `${u}/unevaluatedProperties`;
			for (let t in g) if (!d[t]) {
				let r = `${l}/${n(t)}`, i = y(g[t], ae, x, W, o, c, r, e);
				i.valid ? d[t] = !0 : Q.push({
					instanceLocation: l,
					keyword: `unevaluatedProperties`,
					keywordLocation: e,
					error: `Property "${t}" does not match unevaluated properties schema.`
				}, ...i.errors);
			}
		}
	} else if (m === `array`) {
		U !== void 0 && g.length > U && Q.push({
			instanceLocation: l,
			keyword: `maxItems`,
			keywordLocation: `${u}/maxItems`,
			error: `Array has too many items (${g.length} > ${U}).`
		}), H !== void 0 && g.length < H && Q.push({
			instanceLocation: l,
			keyword: `minItems`,
			keywordLocation: `${u}/minItems`,
			error: `Array has too few items (${g.length} < ${H}).`
		});
		let e = g.length, n = 0, r = !1;
		if (F !== void 0) {
			let t = `${u}/prefixItems`, i = Math.min(F.length, e);
			for (; n < i; n++) {
				let e = y(g[n], F[n], x, W, o, c, `${l}/${n}`, `${t}/${n}`);
				if (d[n] = !0, !e.valid && (r = o, Q.push({
					instanceLocation: l,
					keyword: `prefixItems`,
					keywordLocation: t,
					error: `Items did not match schema.`
				}, ...e.errors), r)) break;
			}
		}
		if (I !== void 0) {
			let t = `${u}/items`;
			if (Array.isArray(I)) {
				let i = Math.min(I.length, e);
				for (; n < i; n++) {
					let e = y(g[n], I[n], x, W, o, c, `${l}/${n}`, `${t}/${n}`);
					if (d[n] = !0, !e.valid && (r = o, Q.push({
						instanceLocation: l,
						keyword: `items`,
						keywordLocation: t,
						error: `Items did not match schema.`
					}, ...e.errors), r)) break;
				}
			} else for (; n < e; n++) {
				let e = y(g[n], I, x, W, o, c, `${l}/${n}`, t);
				if (d[n] = !0, !e.valid && (r = o, Q.push({
					instanceLocation: l,
					keyword: `items`,
					keywordLocation: t,
					error: `Items did not match schema.`
				}, ...e.errors), r)) break;
			}
			if (!r && L !== void 0) {
				let t = `${u}/additionalItems`;
				for (; n < e; n++) {
					let e = y(g[n], L, x, W, o, c, `${l}/${n}`, t);
					d[n] = !0, e.valid || (r = o, Q.push({
						instanceLocation: l,
						keyword: `additionalItems`,
						keywordLocation: t,
						error: `Items did not match additional items schema.`
					}, ...e.errors));
				}
			}
		}
		if (z !== void 0) {
			if (e === 0 && B === void 0) Q.push({
				instanceLocation: l,
				keyword: `contains`,
				keywordLocation: `${u}/contains`,
				error: `Array is empty. It must contain at least one item matching the schema.`
			});
			else if (B !== void 0 && e < B) Q.push({
				instanceLocation: l,
				keyword: `minContains`,
				keywordLocation: `${u}/minContains`,
				error: `Array has less items (${e}) than minContains (${B}).`
			});
			else {
				let t = `${u}/contains`, n = Q.length, r = 0;
				for (let n = 0; n < e; n++) {
					let e = y(g[n], z, x, W, o, c, `${l}/${n}`, t);
					e.valid ? (d[n] = !0, r++) : Q.push(...e.errors);
				}
				r >= (B || 0) && (Q.length = n), B === void 0 && V === void 0 && r === 0 ? Q.splice(n, 0, {
					instanceLocation: l,
					keyword: `contains`,
					keywordLocation: t,
					error: `Array does not contain item matching schema.`
				}) : B !== void 0 && r < B ? Q.push({
					instanceLocation: l,
					keyword: `minContains`,
					keywordLocation: `${u}/minContains`,
					error: `Array must contain at least ${B} items matching schema. Only ${r} items were found.`
				}) : V !== void 0 && r > V && Q.push({
					instanceLocation: l,
					keyword: `maxContains`,
					keywordLocation: `${u}/maxContains`,
					error: `Array may contain at most ${V} items matching schema. ${r} items were found.`
				});
			}
		}
		if (!r && R !== void 0) {
			let t = `${u}/unevaluatedItems`;
			for (; n < e; n++) {
				if (d[n]) continue;
				let e = y(g[n], R, x, W, o, c, `${l}/${n}`, t);
				d[n] = !0, e.valid || Q.push({
					instanceLocation: l,
					keyword: `unevaluatedItems`,
					keywordLocation: t,
					error: `Items did not match unevaluated items schema.`
				}, ...e.errors);
			}
		}
		if (oe) for (let n = 0; n < e; n++) {
			let r = g[n], i = typeof r == `object` && !!r;
			for (let a = 0; a < e; a++) {
				if (n === a) continue;
				let e = g[a];
				(r === e || i && typeof e == `object` && e && t(r, e)) && (Q.push({
					instanceLocation: l,
					keyword: `uniqueItems`,
					keywordLocation: `${u}/uniqueItems`,
					error: `Duplicate items at indexes ${n} and ${a}.`
				}), n = 2 ** 53 - 1, a = 2 ** 53 - 1);
			}
		}
	} else if (m === `number`) {
		if (x === `4` ? (a !== void 0 && (K === !0 && g <= a || g < a) && Q.push({
			instanceLocation: l,
			keyword: `minimum`,
			keywordLocation: `${u}/minimum`,
			error: `${g} is less than ${K ? `or equal to ` : ``} ${a}.`
		}), G !== void 0 && (q === !0 && g >= G || g > G) && Q.push({
			instanceLocation: l,
			keyword: `maximum`,
			keywordLocation: `${u}/maximum`,
			error: `${g} is greater than ${q ? `or equal to ` : ``} ${G}.`
		})) : (a !== void 0 && g < a && Q.push({
			instanceLocation: l,
			keyword: `minimum`,
			keywordLocation: `${u}/minimum`,
			error: `${g} is less than ${a}.`
		}), G !== void 0 && g > G && Q.push({
			instanceLocation: l,
			keyword: `maximum`,
			keywordLocation: `${u}/maximum`,
			error: `${g} is greater than ${G}.`
		}), K !== void 0 && g <= K && Q.push({
			instanceLocation: l,
			keyword: `exclusiveMinimum`,
			keywordLocation: `${u}/exclusiveMinimum`,
			error: `${g} is less than ${K}.`
		}), q !== void 0 && g >= q && Q.push({
			instanceLocation: l,
			keyword: `exclusiveMaximum`,
			keywordLocation: `${u}/exclusiveMaximum`,
			error: `${g} is greater than or equal to ${q}.`
		})), J !== void 0) {
			let e = g % J;
			Math.abs(0 - e) >= 1.1920929e-7 && Math.abs(J - e) >= 1.1920929e-7 && Q.push({
				instanceLocation: l,
				keyword: `multipleOf`,
				keywordLocation: `${u}/multipleOf`,
				error: `${g} is not a multiple of ${J}.`
			});
		}
	} else if (m === `string`) {
		let e = Y === void 0 && X === void 0 ? 0 : function(e) {
			let t = 0, n = e.length, r = 0, i;
			for (; r < n;) t++, (i = e.charCodeAt(r++)) >= 55296 && i <= 56319 && r < n && ((i = e.charCodeAt(r)) & 64512) == 56320 && r++;
			return t;
		}(g);
		Y !== void 0 && e < Y && Q.push({
			instanceLocation: l,
			keyword: `minLength`,
			keywordLocation: `${u}/minLength`,
			error: `String is too short (${e} < ${Y}).`
		}), X !== void 0 && e > X && Q.push({
			instanceLocation: l,
			keyword: `maxLength`,
			keywordLocation: `${u}/maxLength`,
			error: `String is too long (${e} > ${X}).`
		}), se !== void 0 && !new RegExp(se, `u`).test(g) && Q.push({
			instanceLocation: l,
			keyword: `pattern`,
			keywordLocation: `${u}/pattern`,
			error: `String does not match pattern.`
		}), E !== void 0 && f[E] && !f[E](g) && Q.push({
			instanceLocation: l,
			keyword: `format`,
			keywordLocation: `${u}/format`,
			error: `String does not match format "${E}".`
		});
	}
	return {
		valid: Q.length === 0,
		errors: Q
	};
}
var b = class {
	schema;
	draft;
	shortCircuit;
	lookup;
	constructor(e, t = `2019-09`, n = !0) {
		this.schema = e, this.draft = t, this.shortCircuit = n, this.lookup = s(e);
	}
	validate(e) {
		return y(e, this.schema, this.draft, this.lookup, this.shortCircuit);
	}
	addSchema(e, t) {
		t && (e = {
			...e,
			$id: t
		}), s(e, this.lookup);
	}
}, x = class {
	shortcircuit;
	draft;
	constructor(e) {
		this.shortcircuit = e?.shortcircuit ?? !0, this.draft = e?.draft;
	}
	_draftFor(t) {
		let n = a$1(t, `pass an explicit { draft } to CfWorkerJsonSchemaValidator to validate other dialects.`);
		return n === `draft-7` ? `7` : n;
	}
	getValidator(e) {
		let t = new b(e, this.draft ?? this._draftFor(e), this.shortcircuit);
		return (e) => {
			let n = t.validate(e);
			return n.valid ? {
				valid: !0,
				data: e,
				errorMessage: void 0
			} : {
				valid: !1,
				data: void 0,
				errorMessage: n.errors.map((e) => `${e.instanceLocation}: ${e.error}`).join(`; `)
			};
		};
	}
};
const TRACEPARENT = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/;
const ZERO_TRACE_ID = `0`.repeat(32);
const ZERO_SPAN_ID = `0`.repeat(16);
function withMcpRequestTraceContext(e, t) {
	if (!isObject(t) || Array.isArray(t) || !isObject(t.params)) return e;
	let n = t.params._meta;
	if (!isObject(n)) return e;
	let r = n.traceparent;
	if (typeof r != `string`) return e;
	let i = TRACEPARENT.exec(r);
	if (i === null) return e;
	let a = i[1];
	let o = i[2];
	let s = i[3];
	if (a === void 0 || o === void 0 || s === void 0 || a === ZERO_TRACE_ID || o === ZERO_SPAN_ID) return e;
	let c = n.tracestate;
	let l = typeof c == `string` && c.length > 0 && c.length <= 512 ? createTraceState(c) : void 0;
	let u = {
		isRemote: !0,
		spanId: o,
		traceFlags: Number.parseInt(s, 16) & TraceFlags.SAMPLED,
		traceId: a
	};
	l !== void 0 && (u.traceState = l);
	let d = trace.wrapSpanContext(u);
	return trace.setSpan(e, d);
}
const log$4 = createLogger(`mcp.server`);
const mcpSdkLogger = {
	debug: (...e) => log$4.debug(e.map(String).join(` `)),
	warn: (...e) => log$4.warn(e.map(String).join(` `))
};
const MCP_LIST_CACHE_HINT = {
	cacheScope: `private`,
	ttlMs: 3e5
};
const CACHE_HINTED_METHODS = [
	`resources/list`,
	`resources/templates/list`,
	`server/discover`,
	`tools/list`
];
var McpToolOperationError = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = `McpToolOperationError`, this.code = e;
	}
};
const RETRYABLE_CODES = /* @__PURE__ */ new Set([`conflict`]);
function defineMcpTool(e) {
	return {
		name: e.definition.name,
		register(t, n) {
			let r = { inputSchema: function(e) {
				let t = e[`~standard`];
				return { "~standard": {
					jsonSchema: t.jsonSchema,
					validate: (e) => ({ value: e }),
					vendor: t.vendor,
					version: t.version
				} };
			}(e.definition.inputSchema) };
			e.definition.annotations !== void 0 && (r.annotations = { ...e.definition.annotations }), e.definition.description !== void 0 && (r.description = e.definition.description), e.definition.meta !== void 0 && (r._meta = { ...e.definition.meta }), e.definition.outputSchema !== void 0 && (r.outputSchema = e.definition.outputSchema), e.definition.title !== void 0 && (r.title = e.definition.title), t.registerTool(e.definition.name, r, async (t, r) => {
				let i = await e.definition.inputSchema[`~standard`].validate(t);
				return i.issues === void 0 ? await callTool(e.call, i.value, {
					auth: n,
					clientCapabilities: function(e) {
						if (e?.[`io.modelcontextprotocol/protocolVersion`] === `2026-07-28`) return e[`io.modelcontextprotocol/clientCapabilities`];
					}(r.mcpReq.envelope),
					meta: r.mcpReq._meta,
					signal: r.mcpReq.signal
				}) : toolError({
					code: `invalid_input`,
					message: function(e, t) {
						let n = `Invalid arguments for tool `;
						let append = (e) => {
							let t = 4061 - n.length;
							return n += e.slice(0, t), e.length <= t;
						};
						if (!append(e) || !append(`: `)) return n + VALIDATION_TRUNCATED;
						for (let e = 0; e < Math.min(t.length, 10); e++) {
							let r = t[e];
							if (e > 0 && !append(`, `)) return n + VALIDATION_TRUNCATED;
							if (r.path !== void 0 && r.path.length > 0) {
								let e = !0;
								for (let t of r.path) if (!e && !append(`.`) || (e = !1, !append(String(typeof t == `object` ? t.key : t)))) return n + VALIDATION_TRUNCATED;
								if (!append(`: `)) return n + VALIDATION_TRUNCATED;
							}
							if (!append(r.message)) return n + VALIDATION_TRUNCATED;
						}
						return t.length > 10 ? n + VALIDATION_TRUNCATED : n;
					}(e.definition.name, i.issues),
					retryable: !1
				});
			});
		}
	};
}
const VALIDATION_TRUNCATED = ` ... (validation details truncated)`;
function createMcpStreamableHttpServer(e) {
	let t = new Map((e.tools ?? []).map((e) => [e.name, e]));
	if (t.size !== (e.tools?.length ?? 0)) throw Error(`MCP tool names must be unique.`);
	return async (n) => {
		let r = await e.authenticate(n);
		if (r instanceof Response) return r;
		let i = n.method.toUpperCase() === `POST` ? await readJsonBody(n, 1048576) : void 0;
		if (i?.kind === `too-large`) return Response.json({
			error: {
				code: -32e3,
				message: `Request body too large`
			},
			id: null,
			jsonrpc: `2.0`
		}, {
			status: 413,
			statusText: `Request Entity Too Large`
		});
		if (i?.kind === `invalid-json`) return Response.json({
			error: {
				code: -32700,
				message: `Parse error`
			},
			id: null,
			jsonrpc: `2.0`
		}, { status: 400 });
		let a = i?.kind === `json` ? i.value : void 0;
		let o = rb(async ({ era: i }) => {
			let { instructions: o, publishedTools: s } = e;
			let c = typeof o == `function` ? function(e, t) {
				return t === `legacy` ? Array.isArray(e) ? e.some(sf) : sf(e) : tf(e) && e.method === `server/discover`;
			}(a, i) ? await o() : void 0 : o;
			let l = t;
			let u;
			if (s !== void 0 && function(e, t, n, r) {
				return n === `legacy` && !function(e) {
					let t = e.headers.get(`accept`)?.toLowerCase() ?? ``;
					let n = e.headers.get(`content-type`)?.toLowerCase() ?? ``;
					return t.includes(`application/json`) && t.includes(`text/event-stream`) && n.includes(`application/json`);
				}(r) ? !1 : jsonRpcRequestsOf(e, n).some((e) => e.method === `tools/list` || isDynamicToolCall(e, t));
			}(a, t, i, n)) try {
				let e = await s();
				let n = new Map(t);
				for (let t of e) {
					if (n.has(t.name)) throw Error(`MCP tool names must be unique.`);
					n.set(t.name, t);
				}
				l = n;
			} catch (e) {
				if (e instanceof Z) u = e;
				else throw e;
			}
			return function(e, t, n, r, i) {
				let a = e.tools === void 0 && e.publishedTools === void 0 ? {} : { tools: { listChanged: !1 } };
				for (let t of e.features ?? []) for (let [e, n] of Object.entries(t.capabilities)) a[e] = {
					...a[e],
					...n
				};
				let o = {
					cacheHints: Object.fromEntries(CACHE_HINTED_METHODS.map((t) => [t, t === `server/discover` && typeof e.instructions == `function` ? {
						...MCP_LIST_CACHE_HINT,
						ttlMs: 0
					} : MCP_LIST_CACHE_HINT])),
					capabilities: a,
					logger: mcpSdkLogger,
					maxToolInputElements: 1e4
				};
				r !== void 0 && (o.instructions = r);
				let s = new i3({
					name: e.name,
					version: e.version
				}, o);
				for (let e of t.values()) e.register(s, n);
				if (i?.error !== void 0) {
					let e = i.error;
					s.server.setRequestHandler(`tools/list`, () => {
						throw e;
					}), i.dynamicToolCall && s.server.setRequestHandler(`tools/call`, () => {
						throw e;
					});
				}
				for (let t of e.features ?? []) t.register?.(s);
				return s;
			}(e, l, r, c, {
				dynamicToolCall: u !== void 0 && jsonRpcRequestsOf(a, i).some((e) => isDynamicToolCall(e, t)),
				error: u
			});
		}, {
			legacy: `stateless`,
			logger: mcpSdkLogger,
			maxRequestBodySize: 1048576
		});
		if (i?.kind !== `json`) return await o.fetch(n);
		let s = await preflightModernRequest(n, a);
		return s === void 0 ? await context.with(withMcpRequestTraceContext(context.active(), a), () => o.fetch(n, { parsedBody: a })) : s;
	};
}
function jsonRpcRequestsOf(e, t) {
	return (t === `legacy` && Array.isArray(e) ? e : [e]).filter(tf);
}
function isDynamicToolCall(e, t) {
	if (e.method !== `tools/call`) return !1;
	let n = e.params?.name;
	return typeof n != `string` || !t.has(n);
}
async function preflightModernRequest(e, t) {
	return e.headers.has(`mcp-protocol-version`) || !(isPlainRecord(t) && isPlainRecord(t.params) && isPlainRecord(t.params._meta) && t.params._meta[`io.modelcontextprotocol/protocolVersion`] === `2026-07-28`) ? void 0 : await probeEarlierValidationFailure(e, t) ?? function(e) {
		let t = `the body carries a modern MCP envelope but the required MCP-Protocol-Version header is absent`;
		return Response.json({
			error: {
				code: -32020,
				data: { mismatch: {
					body: t,
					header: `(missing)`
				} },
				message: `Bad Request: the request headers and body disagree: ${t}`
			},
			id: function(e) {
				if (typeof e != `object` || !e || Array.isArray(e)) return null;
				let t = Reflect.get(e, `id`);
				return typeof t == `string` || typeof t == `number` ? t : null;
			}(e),
			jsonrpc: `2.0`
		}, { status: 400 });
	}(t);
}
function isPlainRecord(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
async function probeEarlierValidationFailure(e, t) {
	let n = new Headers(e.headers);
	n.set(`mcp-protocol-version`, "2026-07-28");
	let r = new Request(e.url, {
		body: JSON.stringify(t),
		headers: n,
		method: e.method
	});
	let i = rb(() => new i3({
		name: `eve-mcp-preflight`,
		version: `0`
	}, { logger: mcpSdkLogger }), {
		legacy: `reject`,
		logger: mcpSdkLogger
	});
	try {
		let e = await i.fetch(r, { parsedBody: t });
		if (e.status === 406 || e.status === 415) return e;
		if (e.status === 400) {
			let t = await e.clone().json().catch(() => void 0);
			if (t?.error?.code === -32700 || t?.error?.code === -32600 || t?.error?.code === -32602 || t?.error?.code === -32022) return e;
		}
		await e.body?.cancel();
		return;
	} finally {
		await i.close().catch(() => {});
	}
}
async function callTool(e, t, n) {
	try {
		return await e(t, n);
	} catch (e) {
		return e instanceof McpToolOperationError ? toolError({
			code: e.code,
			message: e.message,
			retryable: RETRYABLE_CODES.has(e.code)
		}) : toolError({
			code: `internal`,
			errorId: logError(log$4, `MCP tool call failed`, e),
			message: `The server could not complete this tool call.`,
			retryable: !1
		});
	}
}
function toolError(e) {
	return {
		content: [{
			type: `text`,
			text: e.errorId === void 0 ? e.message : `${e.message} (errorId: ${e.errorId})`
		}],
		isError: !0,
		structuredContent: { error: e }
	};
}
const log$3 = createLogger(`mcp.tools`);
const warnedReserved = /* @__PURE__ */ new Set();
const MCP_JSON_SCHEMA_VALIDATOR = new x();
function fromMcpJsonSchema(e) {
	return ab(e, MCP_JSON_SCHEMA_VALIDATOR);
}
async function createPublishedTools(e) {
	let t = e.tools.filter((t) => e.include !== void 0 && !e.include.has(t.name) ? !1 : !e.reserved.has(t.name) || (warnedReserved.has(t.name) || (warnedReserved.add(t.name), log$3.warn(`mcpChannel does not publish the tool "${t.name}": the channel serves that name.`)), !1));
	if (e.filter !== void 0) try {
		let n = readSelectedToolNames(await e.filter({
			principal: e.principals.current,
			signal: e.signal,
			tools: Object.freeze(t.map((e) => Object.freeze({
				...e,
				...e.annotations !== void 0 && { annotations: Object.freeze({ ...e.annotations }) }
			})))
		}));
		t = t.filter((e) => n.has(e.name));
	} catch (e) {
		let t = logError(log$3, `MCP tool filter failed`, e);
		throw new Z(X.InternalError, `The server could not select tools. (errorId: ${t})`);
	}
	return t.map((t) => {
		let n = e.toolMeta?.get(t.name);
		return defineMcpTool({
			definition: {
				...t.annotations !== void 0 && { annotations: t.annotations },
				description: t.description,
				inputSchema: fromMcpJsonSchema(t.inputSchema),
				meta: n,
				name: t.name,
				outputSchema: t.outputSchema === void 0 ? void 0 : fromMcpJsonSchema(t.outputSchema),
				...t.title !== void 0 && { title: t.title }
			},
			async call(n, r) {
				let { current: i, forwarder: a, initiator: o } = e.principals;
				let s = function(e) {
					let t = e.clientCapabilities;
					let n = isObject(t) ? t.extensions : void 0;
					if (!isObject(n) || !isObject(n[`dev.eve/tool-sessions`])) return;
					let r = e.meta?.["dev.eve/tool-session"];
					if (r === void 0 || typeof r == `string`) return r;
					throw new McpToolOperationError(`invalid_input`, `_meta["dev.eve/tool-session"] must be a string.`);
				}(r);
				let c = await e.invokeTool(t.name, n, {
					auth: i,
					forwardedBy: a,
					initiator: o,
					key: s,
					signal: r.signal
				});
				return function(e, t, n) {
					switch (t.outcome) {
						case `completed`: {
							let e = t.output;
							let { modelOutput: r } = t;
							let i = r.type === `error-text`;
							let a = modelOutputContent(r);
							let o = n || isJsonObjectValue(e) ? {
								content: a,
								structuredContent: e ?? null
							} : { content: a };
							return i ? {
								...o,
								isError: !0
							} : o;
						}
						case `rejected`: throw t.cause === void 0 ? t.reason === `approval-required` ? new McpToolOperationError(`approval_required`, `The tool "${e}" needs a person's approval, which this MCP channel cannot ask for. Call it from a conversation instead.`) : t.reason === `sign-in-required` ? new McpToolOperationError(`authorization_required`, `The tool "${e}" needs a sign-in to ${t.connections?.join(`, `) ?? `its connections`}, which this MCP channel cannot ask for. Sign in from a conversation, then call it again.`) : new McpToolOperationError(`denied`, t.reason) : new McpToolOperationError(`denied`, t.reason);
						case `failed`: throw new McpToolOperationError(t.error.code === `INVALID_INPUT` ? `invalid_input` : `internal`, t.error.message);
					}
				}(t.name, c, t.outputSchema !== void 0);
			}
		});
	});
}
function readSelectedToolNames(e) {
	let invalid = () => TypeError(`mcpChannel tools.filter must return an array or Set of tool names.`);
	if (!Array.isArray(e) && !(e instanceof Set)) throw invalid();
	let t = /* @__PURE__ */ new Set();
	for (let n of e) {
		if (typeof n != `string`) throw invalid();
		t.add(n);
	}
	return t;
}
function modelOutputContent(e) {
	switch (e.type) {
		case `text`:
		case `error-text`: return [{
			text: e.value,
			type: `text`
		}];
		case `json`: return [{
			text: JSON.stringify(e.value ?? null),
			type: `text`
		}];
		case `content`: return e.value.map((e, t) => e.type === `text` ? {
			text: e.text,
			type: `text`
		} : e.data.type === `url` ? {
			mimeType: e.mediaType,
			name: e.filename ?? e.data.url,
			type: `resource_link`,
			uri: e.data.url
		} : e.mediaType.startsWith(`image/`) ? {
			data: e.data.data,
			mimeType: e.mediaType,
			type: `image`
		} : {
			resource: {
				blob: e.data.data,
				mimeType: e.mediaType,
				uri: `file:///${encodeURIComponent(e.filename ?? `result-${t}`)}`
			},
			type: `resource`
		});
	}
}
const MCP_SKILLS_EXTENSION = `io.modelcontextprotocol/skills`;
const MCP_SKILL_MAX_TOTAL_BYTES = 16777216;
const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const log$2 = createLogger(`mcp.skills`);
const warned = /* @__PURE__ */ new Set();
function warnOnce(e) {
	warned.has(e) || (warned.add(e), log$2.warn(e));
}
function createMcpSkillsFeature(e) {
	let t = createSkillCatalog(e);
	return {
		capabilities: {
			resources: { listChanged: !1 },
			extensions: { [MCP_SKILLS_EXTENSION]: { directoryRead: !0 } }
		},
		register(n) {
			{
				let r = e.files, i = t;
				n.registerResource(MCP_SKILLS_EXTENSION, new a3(`skill://{+path}`, { list: async () => ({ resources: (await i.served()).map((e) => ({
					uri: e.entry.uri,
					name: e.entry.frontmatter.name,
					description: e.entry.frontmatter.description,
					mimeType: `text/markdown`,
					size: e.document.bytes.byteLength
				})) }) }), { cacheHint: MCP_LIST_CACHE_HINT }, async (e) => {
					let t = parseSkillUri(e.href);
					let n = t?.path === void 0 ? void 0 : await i.skill(t.skill);
					let a = t?.path === void 0 ? void 0 : n?.files.get(t.path);
					if (n === void 0 || t?.path === void 0 || a === void 0) throw new hl(e.href);
					let o;
					if (t.path === "SKILL.md") o = n.document;
					else try {
						o = toServedFile(await r.readFile(n.sourceName, t.path));
					} catch (t) {
						throw t instanceof SkillReadError && t.code === `unknown-file` ? new hl(e.href) : t;
					}
					return { contents: [o.text === void 0 ? {
						uri: e.href,
						mimeType: a,
						blob: Buffer.from(o.bytes).toString(`base64`)
					} : {
						uri: e.href,
						mimeType: a,
						text: o.text
					}] };
				});
				let a = n.server;
				a.setRequestHandler(`skills/list`, { params: looseObject({ cursor: string().optional() }) }, async (e) => (rejectCursor(e.cursor), {
					skills: (await i.served()).map((e) => e.entry),
					...MCP_LIST_CACHE_HINT
				})), a.setRequestHandler(`skills/get`, { params: looseObject({ uri: string() }) }, async (e) => {
					let t = parseSkillUri(e.uri);
					let n = t?.path === "SKILL.md" ? await i.skill(t.skill) : void 0;
					if (n === void 0) throw new Z(X.InvalidParams, `Unknown skill: ${e.uri}`, { uri: e.uri });
					return {
						skill: n.entry,
						...MCP_LIST_CACHE_HINT
					};
				}), a.setRequestHandler(`resources/directory/read`, { params: looseObject({
					uri: string(),
					cursor: string().optional()
				}) }, async (e) => {
					rejectCursor(e.cursor);
					let t = parseSkillUri(e.uri);
					let n = t === void 0 ? void 0 : await i.skill(t.skill);
					let r = n === void 0 ? void 0 : function(e, t) {
						if (t !== void 0 && !e.directories.has(t)) return;
						let n = t === void 0 ? `` : `${t}/`;
						let r = e.entry.frontmatter.name;
						let i = [];
						let add = (e, t) => {
							let a = e.slice(n.length);
							e.startsWith(n) && !a.includes(`/`) && i.push({
								uri: skillFileUri(r, e),
								name: a,
								mimeType: t
							});
						};
						for (let [t, n] of e.files) add(t, n);
						for (let t of e.directories) add(t, `inode/directory`);
						return i.sort((e, t) => comparePaths(e.name, t.name));
					}(n, t?.path);
					if (r === void 0) throw new hl(e.uri);
					return {
						resources: r,
						...MCP_LIST_CACHE_HINT
					};
				});
			}
		}
	};
}
const snapshotCache = /* @__PURE__ */ new WeakMap();
function servedSkillName(e) {
	return SKILL_NAME_PATTERN.test(e) ? e : e.replaceAll(`__`, `-`);
}
function createSkillCatalog({ files: e, skills: t }) {
	let n = snapshotCache.get(t) ?? /* @__PURE__ */ new Map();
	snapshotCache.set(t, n);
	let r = function(e) {
		let t = new Set(e.map((e) => e.name));
		let n = /* @__PURE__ */ new Map();
		for (let r of e) {
			let e = servedSkillName(r.name);
			if (e !== r.name && t.has(e)) {
				warnOnce(`mcpChannel does not serve the skill "${r.name}": its served name "${e}" conflicts with another skill.`);
				continue;
			}
			let i = n.get(e);
			i === void 0 ? n.set(e, r) : warnOnce(`mcpChannel does not serve the skill "${r.name}": its served name "${e}" conflicts with "${i.name}".`);
		}
		return n;
	}(t);
	let snapshot = async (t) => {
		let i = r.get(t);
		if (i === void 0) return;
		let a = n.get(t);
		return a === void 0 && (a = snapshotSkill(e, i, t), n.set(t, a), a.catch(() => n.delete(t))), await a;
	};
	return {
		async served() {
			let e = [...r.keys()].sort(comparePaths);
			let t = [];
			for (let n of e) {
				let e = await snapshot(n);
				e !== void 0 && t.push(e);
			}
			return t;
		},
		skill: snapshot
	};
}
function toServedFile(e) {
	let t = function(e) {
		if (!e.includes(0)) try {
			return new TextDecoder(`utf-8`, {
				fatal: !0,
				ignoreBOM: !0
			}).decode(e);
		} catch {}
	}(e);
	return t === void 0 ? { bytes: e } : {
		bytes: e,
		text: t
	};
}
async function snapshotSkill(e, t, n) {
	let unserved = (e) => {
		warnOnce(`mcpChannel does not serve the skill "${t.name}": ${e}.`);
	};
	let [r, i] = await Promise.all([e.listFiles(t.name), e.listDirectories(t.name)]);
	let a = function(e, t, n) {
		if (!isSafeSkillSegment(e)) return `its name is not a valid skill:// segment`;
		let r = n.find((e) => !e.split(`/`).every(isSafeSkillSegment));
		if (r !== void 0) return `its directory "${r}" is not a valid skill:// path`;
		if (t.length > 512) return `it has more than 512 files`;
		let i = /* @__PURE__ */ new Map();
		let a = 0;
		for (let { path: e, size: n } of t) {
			if (!e.split(`/`).every(isSafeSkillSegment)) return `its file "${e}" is not a valid skill:// path`;
			if (n > 524288) return `its file "${e}" is over 524288 bytes`;
			a += n;
			let t = !e.includes(`/`) && isSkillEntryFileName(e) ? "SKILL.md" : e;
			if (i.has(t)) return `it has more than one SKILL.md`;
			i.set(t, e);
		}
		return i.has("SKILL.md") ? a > MCP_SKILL_MAX_TOTAL_BYTES ? `its files total more than ${MCP_SKILL_MAX_TOTAL_BYTES} bytes` : i : `it has no SKILL.md`;
	}(n, r, i);
	if (typeof a == `string`) return unserved(a);
	let o = [...a.entries()].sort(([e], [t]) => comparePaths(e, t));
	let s = await mapConcurrent(o, async ([, n]) => {
		try {
			return toServedFile(await e.readFile(t.name, n));
		} catch (e) {
			if (e instanceof SkillReadError) return e.message;
			throw e;
		}
	}, 8);
	let c = s.find((e) => typeof e == `string`);
	if (c !== void 0) return unserved(`a file did not read (${c})`);
	let l = o.findIndex(([e]) => e === "SKILL.md");
	let u = function(e, t, n) {
		if (n.text === void 0) return;
		let r = parseFrontmatterJson(n.text);
		if (r === void 0) return;
		if (r.present && r.data.name === e && typeof r.data.description == `string`) return conforming(n.bytes, n.text, r.data);
		let i = typeof r.data.description == `string` ? r.data.description : t.description;
		let { name: a, description: o, ...s } = r.data;
		let c = `---
${function(e) {
			return Object.entries(e).map(([e, t]) => `${/^[A-Za-z_][A-Za-z0-9_-]*$/u.test(e) ? e : JSON.stringify(e)}: ${JSON.stringify(t)}
`).join(``);
		}({
			name: e,
			description: i,
			...s
		})}---
${r.content}`;
		let l = parseFrontmatterJson(c);
		if (l !== void 0 && l.data.name === e) return conforming(new TextEncoder().encode(c), c, l.data);
	}(n, t, s[l]);
	if (u === void 0) return unserved(`its SKILL.md is not UTF-8 text with frontmatter that meets the Agent Skills format`);
	if (s[l] = u, s.reduce((e, t) => e + t.bytes.byteLength, 0) > MCP_SKILL_MAX_TOTAL_BYTES || s.some((e) => e.bytes.byteLength > 524288)) return unserved(`its files as read are over the size limits`);
	let d = /* @__PURE__ */ new Map();
	let f = [];
	for (let [e, [t]] of o.entries()) {
		let r = s[e];
		d.set(t, servedMimeType(t, r)), f.push({
			uri: skillFileUri(n, t),
			digest: `sha256:${createHash(`sha256`).update(r.bytes).digest(`hex`)}`,
			size: r.bytes.byteLength
		});
	}
	return {
		sourceName: t.name,
		document: u,
		entry: {
			uri: skillFileUri(n, "SKILL.md"),
			frontmatter: u.frontmatter,
			resources: f
		},
		files: d,
		directories: new Set(i)
	};
}
function conforming(e, t, n) {
	let { name: r, description: i } = n;
	if (typeof r == `string` && typeof i == `string` && !(Array.from(r).length > 64 || !SKILL_NAME_PATTERN.test(r)) && !(i.trim().length === 0 || Array.from(i).length > 1024)) return {
		bytes: e,
		text: t,
		frontmatter: n
	};
}
function rejectCursor(e) {
	if (e !== void 0) throw new Z(X.InvalidParams, `Unknown cursor.`);
}
const MIME_TYPES = /* @__PURE__ */ new Map([
	[`css`, `text/css`],
	[`csv`, `text/csv`],
	[`gif`, `image/gif`],
	[`htm`, `text/html`],
	[`html`, `text/html`],
	[`jpeg`, `image/jpeg`],
	[`jpg`, `image/jpeg`],
	[`js`, `text/javascript`],
	[`json`, `application/json`],
	[`md`, `text/markdown`],
	[`mjs`, `text/javascript`],
	[`pdf`, `application/pdf`],
	[`png`, `image/png`],
	[`py`, `text/x-python`],
	[`sh`, `text/x-shellscript`],
	[`svg`, `image/svg+xml`],
	[`ts`, `text/typescript`],
	[`txt`, `text/plain`],
	[`webp`, `image/webp`],
	[`xml`, `application/xml`],
	[`yaml`, `application/yaml`],
	[`yml`, `application/yaml`]
]);
function servedMimeType(e, t) {
	let n = e.slice(e.lastIndexOf(`/`) + 1);
	let r = n.lastIndexOf(`.`);
	return (r <= 0 ? void 0 : MIME_TYPES.get(n.slice(r + 1).toLowerCase())) ?? (t.text === void 0 ? `application/octet-stream` : `text/plain`);
}
const URI_SCHEME_PATTERN = /^[A-Za-z][A-Za-z0-9+.-]*:[^\s]+$/u;
const UI_URI_PREFIX = `ui://`;
const AGENT_TOOL_NAMES = /* @__PURE__ */ new Set([
	`agent_start`,
	`agent_get`,
	`agent_update`,
	`agent_cancel`
]);
const log$1 = createLogger(`mcp.resources`);
function validateMcpToolMeta(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	if (e === void 0) return r;
	if (typeof e != `object` || !e || Array.isArray(e)) throw TypeError(`mcpChannel ${t} must be a plain object keyed by tool name.`);
	for (let [i, a] of Object.entries(e)) if (a !== void 0) {
		if (n !== void 0 && !n.has(i)) throw Error(`Unknown tool "${i}" in mcpChannel ${t}. Expected one of: ${[...n].join(`, `)}.`);
		try {
			r.set(i, parseJsonObject(a));
		} catch {
			throw TypeError(`mcpChannel ${t}["${i}"] must be a JSON-serializable object.`);
		}
	}
	return r;
}
function validateMcpAgentMeta(e) {
	return validateMcpToolMeta(e, `agent.meta`, AGENT_TOOL_NAMES);
}
function validateMcpResources(e) {
	if (e === void 0) return [];
	if (!Array.isArray(e)) throw TypeError(`mcpChannel resources must be an array.`);
	let t = /* @__PURE__ */ new Set();
	let n = [];
	for (let r of e) {
		if (typeof r != `object` || !r) throw TypeError(`Each mcpChannel resource must be an object.`);
		if (typeof r.uri != `string` || !URI_SCHEME_PATTERN.test(r.uri)) throw Error(`mcpChannel resource uri "${String(r.uri)}" must be a valid URI with a scheme and no whitespace.`);
		if (r.uri.toLowerCase().startsWith(`skill://`)) throw Error(`mcpChannel resource "${r.uri}" cannot use the "skill://" scheme. Enable skills: true to serve agent skills.`);
		if (t.has(r.uri)) throw Error(`mcpChannel resource URI "${r.uri}" is registered more than once.`);
		if (typeof r.name != `string` || r.name.trim().length === 0) throw Error(`mcpChannel resource "${r.uri}" requires a non-empty name.`);
		if (r.description !== void 0 && typeof r.description != `string`) throw TypeError(`mcpChannel resource "${r.uri}" description must be a string.`);
		if (r.mimeType !== void 0 && (typeof r.mimeType != `string` || r.mimeType.trim().length === 0)) throw Error(`mcpChannel resource "${r.uri}" mimeType must be a non-empty string.`);
		if (typeof r.read != `function`) throw TypeError(`mcpChannel resource "${r.uri}" requires a read function.`);
		let e;
		if (r.meta !== void 0) try {
			e = parseJsonObject(r.meta);
		} catch {
			throw TypeError(`mcpChannel resource "${r.uri}" meta must be a JSON-serializable object.`);
		}
		let i = r.mimeType ?? (r.uri.toLowerCase().startsWith(UI_URI_PREFIX) ? `text/html;profile=mcp-app` : void 0);
		let a = {
			name: r.name,
			read: r.read.bind(r),
			uri: r.uri
		};
		r.description !== void 0 && (a.description = r.description), e !== void 0 && (a.meta = e), i !== void 0 && (a.mimeType = i), t.add(r.uri), n.push(a);
	}
	return n;
}
function createMcpResourcesFeature(e) {
	let t = function(e) {
		let t = /* @__PURE__ */ new Set();
		let n = [];
		for (let r of e) {
			if (!r.uri.toLowerCase().startsWith(UI_URI_PREFIX)) continue;
			let e = r.mimeType ?? `text/html;profile=mcp-app`;
			t.has(e) || (t.add(e), n.push(e));
		}
		return n;
	}(e.resources);
	let n = { resources: { listChanged: !1 } };
	return t.length > 0 && (n.extensions = { ["io.modelcontextprotocol/ui"]: { mimeTypes: t } }), {
		capabilities: n,
		register(t) {
			for (let n of e.resources) t.registerResource(n.name, n.uri, {
				...n.description !== void 0 && { description: n.description },
				...n.mimeType !== void 0 && { mimeType: n.mimeType },
				...n.meta !== void 0 && { _meta: { ...n.meta } }
			}, async (t, r) => {
				try {
					let t = await n.read({
						auth: e.auth,
						signal: r.mcpReq.signal,
						uri: n.uri
					});
					if (t === void 0) throw new hl(n.uri);
					return { contents: [toReadResourceContent(n, t)] };
				} catch (e) {
					if (e instanceof Z || e instanceof hl) throw e;
					let t = logError(log$1, `MCP resource read failed`, e);
					throw new Z(X.InternalError, `The server could not read this resource. (errorId: ${t})`);
				}
			});
		}
	};
}
function toReadResourceContent(e, t) {
	if (typeof t == `string`) return buildResourceContent(e.uri, { text: t }, e.mimeType, e.meta);
	if (t instanceof Uint8Array) return buildResourceContent(e.uri, { blob: Buffer.from(t).toString(`base64`) }, e.mimeType, e.meta);
	if (typeof t != `object` || !t) throw TypeError(`Resource "${e.uri}" returned an invalid content value.`);
	let n = t.mimeType ?? e.mimeType;
	let r = t.meta === void 0 ? e.meta : parseJsonObject(t.meta);
	if (`text` in t && typeof t.text == `string`) return buildResourceContent(e.uri, { text: t.text }, n, r);
	if (`bytes` in t && t.bytes instanceof Uint8Array) return buildResourceContent(e.uri, { blob: Buffer.from(t.bytes).toString(`base64`) }, n, r);
	throw TypeError(`Resource "${e.uri}" must return text or bytes.`);
}
function buildResourceContent(e, t, n, r) {
	return {
		...t,
		uri: e,
		...n !== void 0 && { mimeType: n },
		...r !== void 0 && { _meta: { ...r } }
	};
}
function validateHttpEndpointRequest(e, t, n = `loopback`) {
	let r = validateTransportAndHost(e, t, n);
	if (r !== void 0) return r;
	let i = clientUrl(e, n);
	let a = e.headers.get(`origin`);
	if (a === null || a.length === 0) return;
	let o;
	try {
		o = new URL(a);
	} catch {
		return securityError(`Invalid Origin header.`);
	}
	if (o.origin !== i.origin) return securityError(`Invalid Origin: ${o.origin}`);
}
function validateHttpMetadataRequest(e, t, n = `loopback`) {
	return validateTransportAndHost(e, t, n);
}
function validateTransportAndHost(e, t, n) {
	let r;
	try {
		r = new URL(e.url);
	} catch {
		return securityError(`Invalid ${t} request URL.`, 400);
	}
	let i = clientUrl(e, n).protocol;
	if (i !== `https:` && (i !== `http:` || n !== `allow` && !isLoopbackHostname(r.hostname))) return securityError(n === `forwarded-https` ? `${t} endpoints require HTTPS: this request arrived over HTTP without X-Forwarded-Proto: https from the proxy.` : `${t} endpoints require HTTPS except on loopback.`);
	let a = function(e, t) {
		let n = e.headers.get(`host`);
		if (n === null || n.length === 0) return securityError(`Missing Host header`);
		let r;
		try {
			r = new URL(`${t.protocol}//${n}`);
		} catch {
			return securityError(`Invalid Host header`);
		}
		if (r.username !== `` || r.password !== `` || r.pathname !== `/` || r.search !== `` || r.hash !== `` || r.host !== t.host) return securityError(`Invalid Host header: ${n}`);
	}(e, r);
	if (a !== void 0) return a;
}
function clientUrl(e, t = `loopback`) {
	let n = new URL(e.url);
	if (t !== `forwarded-https` || n.protocol !== `http:` || e.headers.get(`x-forwarded-proto`)?.split(`,`)[0]?.trim().toLowerCase() !== `https`) return n;
	let r = new URL(n);
	r.protocol = `https:`;
	let i = e.headers.get(`x-forwarded-port`)?.split(`,`)[0]?.trim();
	return r.port = i !== void 0 && /^\d{1,5}$/u.test(i) && Number(i) <= 65535 ? i : ``, r;
}
function securityError(e, t = 403) {
	return Response.json({
		error: {
			code: -32e3,
			message: e
		},
		id: null,
		jsonrpc: `2.0`
	}, {
		headers: { "content-type": `application/json` },
		status: t
	});
}
function createMcpProtectedResourceMetadata(e) {
	let t = {
		authorization_servers: e.authorizationServers,
		resource: e.resource
	};
	return e.scopesSupported !== void 0 && (t.scopes_supported = e.scopesSupported), t;
}
function createMcpResourceChallenge(e, t) {
	let n = [`resource_metadata="${escapeAuthChallengeParameter(e)}"`];
	return t?.length && n.push(`scope="${escapeAuthChallengeParameter(t.join(` `))}"`), `Bearer ${n.join(`, `)}`;
}
function mergeMcpBearerChallenge(e, t, n) {
	let r = parseAuthChallenges(e);
	let i = r.find((e) => e.scheme.toLowerCase() === `bearer` && hasAuthParameter(e.value, `error`)) ?? r.find((e) => e.scheme.toLowerCase() === `bearer`);
	return replaceBearerChallenges(r, i, i === void 0 ? createMcpResourceChallenge(t, n) : augmentBearerChallenge(i.value, t, n));
}
function augmentInsufficientScopeChallenge(e, t) {
	let n = parseAuthChallenges(e);
	let r = n.find((e) => e.scheme.toLowerCase() === `bearer` && hasAuthParameter(e.value, `error`, `insufficient_scope`));
	if (r !== void 0) return replaceBearerChallenges(n, r, augmentBearerChallenge(r.value, t));
}
function replaceBearerChallenges(e, t, n) {
	let r = [];
	let i = !1;
	for (let a of e) a.scheme.toLowerCase() === `bearer` ? !i && a === t && (r.push(n), i = !0) : r.push(a.value);
	return i || r.push(n), r.join(`, `);
}
function augmentBearerChallenge(e, t, n) {
	let r = e;
	return hasAuthParameter(r, `resource_metadata`) || (r = appendAuthParameter(r, `resource_metadata`, t)), n?.length && !hasAuthParameter(r, `scope`) && (r = appendAuthParameter(r, `scope`, n.join(` `))), r;
}
function appendAuthParameter(e, t, n) {
	return `${e}${e.trim().toLowerCase() === `bearer` ? ` ` : `, `}${t}="${escapeAuthChallengeParameter(n)}"`;
}
function hasAuthParameter(e, t, n) {
	let r = t.replaceAll(/[.*+?^${}()|[\]\\]/g, `\\$&`);
	if (n === void 0) return RegExp(`(?:^|[\\s,])${r}\\s*=`, `i`).test(e);
	let i = n.replaceAll(/[.*+?^${}()|[\]\\]/g, `\\$&`);
	return RegExp(`(?:^|[\\s,])${r}\\s*=\\s*(?:"${i}"|${i})(?=$|[\\s,])`, `i`).test(e);
}
function parseAuthChallenges(e) {
	if (e === null) return [];
	let t = [];
	for (let n of splitQuotedHeaderList(e)) {
		let e = readChallengeScheme(n);
		if (e !== void 0) {
			t.push({
				scheme: e,
				value: n
			});
			continue;
		}
		let r = t.at(-1);
		r !== void 0 && (r.value += `, ${n}`);
	}
	return t;
}
function splitQuotedHeaderList(e) {
	let t = [];
	let n = !1;
	let r = !1;
	let i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a];
		if (n) n = !1;
		else if (o === `\\`) n = !0;
		else if (o === `"`) r = !r;
		else if (o === `,` && !r) {
			let n = e.slice(i, a).trim();
			n.length > 0 && t.push(n), i = a + 1;
		}
	}
	let a = e.slice(i).trim();
	return a.length > 0 && t.push(a), t;
}
function readChallengeScheme(e) {
	let t = /^([!#$%&'*+\-.^_`|~0-9A-Za-z]+)(?:\s+|$)/.exec(e);
	if (t === null) return;
	let n = t[1];
	if (n !== void 0) return e.slice(n.length).trimStart().startsWith(`=`) ? void 0 : n;
}
const log = createLogger(`mcp.instructions`);
function mcpChannel(e) {
	if (e?.auth === void 0) throw Error(`mcpChannel requires auth. Use none() for explicit public access.`);
	let t = e.agent ?? !0;
	let n = configureInstructions(e, t !== !1);
	let r = e.tools ?? !1;
	let i = typeof r == `object` ? r : void 0;
	if (i?.filter !== void 0 && typeof i.filter != `function`) throw TypeError(`mcpChannel tools.filter must be a function.`);
	let a = {
		agent: t !== !1,
		agentMeta: typeof t == `object` && t ? validateMcpAgentMeta(t.meta) : /* @__PURE__ */ new Map(),
		instructions: n,
		resources: validateMcpResources(e.resources),
		skills: e.skills ?? !1,
		toolFilter: i?.filter,
		toolInclude: function(e) {
			if (e === void 0) return;
			let t = array(string().min(1)).safeParse(e);
			if (!t.success) throw TypeError(`mcpChannel tools.include must be an array of non-empty tool names.`);
			return new Set(t.data);
		}(i?.include),
		toolMeta: validateMcpToolMeta(i?.meta, `tools.meta`),
		tools: r !== !1
	};
	if (!a.agent && !a.tools && !a.skills && a.resources.length === 0) throw Error(`mcpChannel publishes nothing with agent, tools, and skills all false. Enable one.`);
	let o = e.route ?? `/eve/v1/mcp`;
	let s = readOAuthResourceOptions(e.auth);
	let handle = async (t, n) => await authenticateMcpRequest(t, n, e, s, a);
	let c = [
		GET(o, handle),
		POST(o, handle),
		DELETE(o, handle)
	];
	return s !== void 0 && c.unshift(...function(e, t, n) {
		let r = protectedResourceMetadataPath(e, t);
		return [
			GET(r, async (r) => protectedResourceMetadataResponse(r, e, t, !1, n)),
			HEAD(r, async (r) => protectedResourceMetadataResponse(r, e, t, !0, n)),
			OPTIONS(r, async (e) => function(e, t) {
				let n = validateHttpMetadataRequest(e, `MCP`, t);
				if (n !== void 0) return n;
				let r = new Headers({
					"access-control-allow-methods": `GET, HEAD, OPTIONS`,
					"access-control-allow-origin": `*`,
					"cache-control": `no-store`
				});
				let i = e.headers.get(`access-control-request-headers`);
				return i !== null && (r.set(`access-control-allow-headers`, i), r.set(`vary`, `Access-Control-Request-Headers`)), new Response(null, {
					headers: r,
					status: 204
				});
			}(e, n))
		];
	}(s, o, e.plainHttp)), defineChannel({ routes: c });
}
function protectedResourceMetadataPath(e, t) {
	if (e.metadataPath !== void 0) return e.metadataPath;
	let n = e.resource === void 0 ? t : new URL(e.resource).pathname;
	return n === `/` ? `/.well-known/oauth-protected-resource` : `/.well-known/oauth-protected-resource${n}`;
}
function protectedResourceMetadataResponse(e, t, n, r, i) {
	let a = validateHttpMetadataRequest(e, `MCP`, i);
	if (a !== void 0) return a;
	let o = t.resource ?? new URL(n, clientUrl(e, i).origin).toString();
	let s = t.issuer === void 0 ? t.authorizationServers : [t.issuer];
	let c = Response.json(createMcpProtectedResourceMetadata({
		authorizationServers: s,
		resource: o,
		scopesSupported: t.scopes
	}), { headers: {
		"access-control-allow-origin": `*`,
		"cache-control": `no-store`
	} });
	return r ? new Response(null, {
		headers: c.headers,
		status: c.status
	}) : c;
}
async function authenticateMcpRequest(e, t, n, r, i) {
	let a = validateHttpEndpointRequest(e, `MCP`, n.plainHttp);
	if (a !== void 0) return a;
	let o = await routeAuth(e, n.auth);
	if (o instanceof Response) return r === void 0 ? o : function(e, t, n, r) {
		if (e.status !== 401 && e.status !== 403) return e;
		let i = protectedResourceMetadataPath(n, new URL(t.url).pathname);
		let a = n.resource ?? clientUrl(t, r).origin;
		let o = new URL(i, a).toString();
		let s = new Headers(e.headers);
		let c = s.get(`www-authenticate`);
		if (e.status === 401) s.set(`www-authenticate`, mergeMcpBearerChallenge(c, o, n.scopes));
		else {
			let t = augmentInsufficientScopeChallenge(c, o);
			if (t === void 0) return e;
			s.set(`www-authenticate`, t);
		}
		return new Response(e.body, {
			headers: s,
			status: e.status,
			statusText: e.statusText
		});
	}(o, e, r, n.plainHttp);
	let s = sessionAuthFromResult(o);
	let c = await resolveMcpRequestPrincipals(e, s, n.trustedForwarders);
	return c instanceof Response ? c : await handleMcpRequest(e, t, s, c, i);
}
async function handleMcpRequest(e, t, n, r, i) {
	let a = readRouteSessionCreator(t);
	let o = readRouteChannelName(t);
	let s = readAgentInfoRouteResponse(t);
	if (o === void 0 || a === void 0 || s === void 0) return Response.json({ error: `MCP requires agent route context.` }, { status: 500 });
	let c = await s();
	if (!c.ok) return c;
	let l = await c.json();
	if (typeof l.agent?.name != `string`) return Response.json({ error: `MCP requires compiled agent metadata.` }, { status: 500 });
	let u = typeof l.agent.description == `string` ? l.agent.description : void 0;
	let d = await workflowRuns.createAgentInvocationExecution({
		createSession: a,
		from: t.from,
		request: e
	});
	let f = i.agent ? function(e, t, n, r) {
		let i = n ? ` On this public channel, the invocation ID is a bearer capability until workflow retention expires.` : ``;
		let a = `Starts durable work and returns an invocation handle immediately. Call once per task; keep invocationId and poll agent_get. Not idempotent: if the response is lost, ask the user before starting again rather than retrying.${i}`;
		return [
			defineMcpTool({
				definition: {
					annotations: {
						destructiveHint: !0,
						idempotentHint: !1,
						openWorldHint: !0,
						readOnlyHint: !1
					},
					description: t === void 0 ? a : `${t} ${a}`,
					inputSchema: strictObject({ message: utf8Bounded(MAX_MESSAGE_BYTES).min(1) }),
					meta: r.get(`agent_start`),
					name: `agent_start`,
					outputSchema: AGENT_INVOCATION_OUTPUT_SCHEMA
				},
				async call(t, n) {
					return invocationResult(await e.create({
						auth: n.auth,
						message: t.message
					}));
				}
			}),
			defineMcpTool({
				definition: {
					annotations: {
						destructiveHint: !1,
						idempotentHint: !0,
						openWorldHint: !1,
						readOnlyHint: !0
					},
					description: `Reads complete durable invocation state. Wait at least pollAfterMs between calls. While working, statusMessage, when present, describes the current activity. Terminal statuses are completed, failed, and cancelled. input_required includes questions, approvals, and sign-ins. Answer questions and approvals with agent_update; follow sign-in instructions and poll for sign-ins.${i}`,
					inputSchema: strictObject({ invocationId: string().min(1).max(MAX_ID_CHARS) }),
					meta: r.get(`agent_get`),
					name: `agent_get`,
					outputSchema: AGENT_INVOCATION_OUTPUT_SCHEMA
				},
				async call(t, n) {
					return invocationResult(requiredInvocation(await e.read({
						auth: n.auth,
						invocationId: t.invocationId
					})));
				}
			}),
			defineMcpTool({
				definition: {
					annotations: {
						destructiveHint: !0,
						idempotentHint: !1,
						openWorldHint: !0,
						readOnlyHint: !1
					},
					description: `Answers the pending input batch on an input_required invocation. Include one response per entry in interactions, naming it by its key as interactionId, in a single call; partial batches are rejected. Returns the current invocation state; repeating the same accepted answers is safe.`,
					inputSchema: strictObject({
						invocationId: string().min(1).max(MAX_ID_CHARS),
						responses: array(MCP_INPUT_RESPONSE_SCHEMA).min(1).max(MAX_RESPONSES_PER_UPDATE)
					}),
					meta: r.get(`agent_update`),
					name: `agent_update`,
					outputSchema: AGENT_INVOCATION_OUTPUT_SCHEMA
				},
				async call(t, n) {
					return invocationResult(function(e) {
						switch (e.type) {
							case `success`: return e.invocation;
							case `conflict`: throw new McpToolOperationError(`conflict`, `${e.message} Call agent_get to read the current state before answering again.`);
							case `not_found`: throw new McpToolOperationError(`not_found`, INVOCATION_NOT_FOUND);
						}
					}(await e.update({
						auth: n.auth,
						invocationId: t.invocationId,
						responses: t.responses
					})));
				}
			}),
			defineMcpTool({
				definition: {
					annotations: {
						destructiveHint: !0,
						idempotentHint: !0,
						openWorldHint: !1,
						readOnlyHint: !1
					},
					description: `Requests cooperative cancellation of a non-terminal invocation. Cancellation is asynchronous and can race with completion: poll agent_get until status is terminal (cancelled, completed, or failed). Safe to call repeatedly.`,
					inputSchema: strictObject({ invocationId: string().min(1).max(MAX_ID_CHARS) }),
					meta: r.get(`agent_cancel`),
					name: `agent_cancel`,
					outputSchema: AGENT_INVOCATION_OUTPUT_SCHEMA
				},
				async call(t, n) {
					return invocationResult(requiredInvocation(await e.cancel({
						auth: n.auth,
						invocationId: t.invocationId
					})));
				}
			})
		];
	}(d, u, n.authenticator === `none` && n.principalType === `anonymous`, i.agentMeta) : [];
	let p = i.tools || i.skills ? await t.describe() : void 0;
	let m = i.tools && p !== void 0 ? () => createPublishedTools({
		filter: i.toolFilter,
		include: i.toolInclude,
		invokeTool: t.invokeTool,
		principals: r,
		reserved: new Set(f.map((e) => e.name)),
		signal: e.signal,
		toolMeta: i.toolMeta,
		tools: p.tools
	}) : void 0;
	let h = [];
	if (i.tools && h.push({ capabilities: { extensions: { ["dev.eve/tool-sessions"]: {} } } }), i.resources.length > 0 && h.push(createMcpResourcesFeature({
		auth: n,
		resources: i.resources
	})), i.skills && p !== void 0) {
		let e = readSkillFileSource(t);
		if (e === void 0) return Response.json({ error: `MCP requires agent route context.` }, { status: 500 });
		h.push(createMcpSkillsFeature({
			files: e,
			skills: p.skills
		}));
	}
	let g = i.instructions;
	return await createMcpStreamableHttpServer({
		authenticate: async () => n,
		features: h,
		instructions: typeof g == `function` ? () => g({
			auth: n,
			signal: e.signal
		}) : g,
		name: l.agent.name,
		publishedTools: m,
		tools: i.agent ? f : void 0,
		version: resolveInstalledPackageInfo().version
	})(e);
}
function configureInstructions({ instructions: e, instructionsMode: t }, n) {
	if (t !== void 0 && t !== `append` && t !== `replace`) throw TypeError(`mcpChannel instructionsMode must be "append" or "replace".`);
	let r = n && t !== `replace` ? `Each invocation is one durable agent task. Call agent_start once per task and keep the returned invocationId. Poll agent_get, waiting at least pollAfterMs between calls, until status is completed, failed, or cancelled. If status is input_required, answer all non-sign-in interactions in one agent_update by interactionId; repeating accepted answers is safe. For sign-in interactions, follow signIn instructions outside agent_update and keep polling. isError on a tool result means your call was rejected; a failed status means the task failed. agent_start is not idempotent and a lost response leaves no invocationId, so ask the user before starting again. Work continues after your connection drops; agent_cancel stops it, then poll until any terminal status.` : void 0;
	let compose = (e) => {
		if (e !== void 0 && typeof e != `string`) throw TypeError(`mcpChannel instructions resolver must return a string or undefined.`);
		let t = e?.trim();
		return t ? r ? `${t}

${r}` : t : r;
	};
	if (typeof e == `function`) return async (t) => {
		try {
			return compose(await e(t));
		} catch (e) {
			return t.signal.aborted || logError(log, `MCP instructions resolver failed`, e), r;
		}
	};
	if (e !== void 0 && typeof e != `string`) throw TypeError(`mcpChannel instructions must be a string or a function.`);
	return compose(e);
}
const INVOCATION_NOT_FOUND = `Invocation not found. It may have expired or belong to another caller.`;
function requiredInvocation(e) {
	if (e === void 0) throw new McpToolOperationError(`not_found`, INVOCATION_NOT_FOUND);
	return e;
}
function invocationResult(e) {
	let t = parseJsonObject({
		...e,
		status: e.status === `awaiting-input` ? `input_required` : e.status
	});
	return {
		content: [{
			text: JSON.stringify(t),
			type: `text`
		}],
		structuredContent: t
	};
}
const MAX_MESSAGE_BYTES = 65536;
const MAX_ID_CHARS = 256;
const MAX_RESPONSES_PER_UPDATE = 64;
function utf8Bounded(e) {
	let t = new TextEncoder();
	return string().refine((n) => t.encode(n).byteLength <= e, { message: `must be at most ${String(e)} bytes when UTF-8 encoded` });
}
const MCP_INPUT_RESPONSE_SCHEMA = strictObject({
	optionId: string().max(256).optional(),
	interactionId: string().min(1).max(256),
	text: utf8Bounded(16384).optional()
});
const AGENT_INVOCATION_BASE_SCHEMA = strictObject({
	sessionEnded: boolean(),
	createdAt: datetime(),
	expiresAt: datetime().optional(),
	invocationId: string()
});
const AGENT_INVOCATION_OUTPUT_SCHEMA = discriminatedUnion(`status`, [
	AGENT_INVOCATION_BASE_SCHEMA.extend({
		pollAfterMs: number().int().nonnegative(),
		result: json().optional(),
		status: literal(`working`),
		statusMessage: string().optional()
	}),
	AGENT_INVOCATION_BASE_SCHEMA.extend({
		interactions: record(string(), interactionJsonSchema),
		pollAfterMs: number().int().nonnegative().optional(),
		result: json().optional(),
		status: literal(`input_required`)
	}),
	AGENT_INVOCATION_BASE_SCHEMA.extend({
		result: json().optional(),
		status: literal(`completed`)
	}),
	AGENT_INVOCATION_BASE_SCHEMA.extend({
		error: strictObject({
			code: number().int(),
			data: json().optional(),
			message: string()
		}),
		status: literal(`failed`)
	}),
	AGENT_INVOCATION_BASE_SCHEMA.extend({ status: literal(`cancelled`) })
]);
export { loadFrameworkProgrammaticModule, mcpChannel, memoizeModuleNamespaceFactories, resolveBundledRootChannels };
