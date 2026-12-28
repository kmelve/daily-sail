import { R } from "./eve20.mjs";
import { chmod, mkdir, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { diag } from "./opentelemetry__api6.mjs";
import { createLogger, formatError } from "./eve18.mjs";
import { isErrnoCode } from "./eve19.mjs";
import { createHash } from "node:crypto";
import { normalizeChannelAudience } from "./eve27.mjs";
import { contextStorage } from "./eve6.mjs";
import { AuthKey, InitiatorAuthKey, SessionIdKey, SessionKey } from "./eve4.mjs";
import { sessionAuthSummary } from "./eve56.mjs";
import { createContextKey } from "./opentelemetry__api2.mjs";
function isDirectToolCallSpan(e) {
	return e.attributes["eve.tool.invocation"] === "direct";
}
function isAgentActivationSpan(e) {
	return e.name === `agent.turn` || e.attributes[`gen_ai.operation.name`] === `invoke_agent` && e.attributes[`agent.invocation.role`] !== `caller` && typeof e.attributes[`agent.turn.id`] == `string`;
}
var AgentTraceSpanProcessor = class {
	#e;
	#t = /* @__PURE__ */ new Set();
	#n = /* @__PURE__ */ new Set();
	#r = /* @__PURE__ */ new Set();
	#i = /* @__PURE__ */ new Map();
	#a = /* @__PURE__ */ new Map();
	constructor(e) {
		this.#e = e;
	}
	async forceFlush() {
		await Promise.all(this.#e.map((e) => e.forceFlush()));
	}
	onStart(e, t) {
		if (!isSpanLike(e)) return;
		isDirectToolCallSpan(e) && this.#o(e);
		let n = e.attributes[`gen_ai.conversation.id`];
		let r = e.attributes[`agent.run.id`];
		if (typeof n == `string`) {
			let t = e.spanContext().traceId;
			this.#t.has(t) || this.#r.has(t) ? this.#a.get(t)?.ownerRunId === void 0 && typeof r == `string` && this.#a.set(t, {
				conversationId: n,
				ownerRunId: r
			}) : (this.#t.add(t), this.#a.set(t, {
				conversationId: n,
				ownerRunId: typeof r == `string` ? r : void 0
			}));
		}
		if (this.#c(e)) for (let n of this.#e) n.onStart(e, t);
	}
	onEnd(e) {
		if (!isSpanLike(e) || !this.#c(e)) return;
		for (let t of this.#e) t.onEnd(e);
		let t = e.spanContext().traceId;
		let n = this.#a.get(t);
		isAgentActivationSpan({
			name: e.name ?? ``,
			attributes: e.attributes
		}) && n?.ownerRunId === e.attributes[`agent.run.id`] && n?.conversationId === e.attributes[`gen_ai.conversation.id`] && this.#n.add(t), isDirectToolCallSpan(e) && this.#s(e);
	}
	activeTraceIds() {
		return this.#t;
	}
	releaseCompletedTraces() {
		if (this.#n.size === 0) return !1;
		for (let e of this.#n) this.#t.delete(e), this.#a.delete(e), this.#r.add(e);
		for (this.#n.clear(); this.#r.size > 2048;) {
			let e = this.#r.values().next().value;
			this.#r.delete(e);
		}
		return !0;
	}
	releaseConversation(e) {
		let t = !1;
		for (let [n, r] of this.#a) r.conversationId === e && (t = !0, this.#t.delete(n), this.#n.delete(n), this.#a.delete(n), this.#i.delete(n));
		return t;
	}
	async shutdown() {
		await Promise.all(this.#e.map((e) => e.shutdown()));
	}
	#o(e) {
		let { spanId: t, traceId: n } = e.spanContext();
		if (t === void 0) return;
		let r = this.#i.get(n);
		if (r !== void 0) {
			r.add(t), this.#n.delete(n);
			return;
		}
		if (this.#t.has(n) && !this.#n.has(n)) return;
		let i = e.attributes[`gen_ai.conversation.id`];
		let a = e.attributes[`agent.run.id`];
		typeof i == `string` && (this.#n.delete(n), this.#r.delete(n), this.#t.add(n), this.#a.set(n, {
			conversationId: i,
			ownerRunId: typeof a == `string` ? a : void 0
		}), this.#i.set(n, /* @__PURE__ */ new Set([t])));
	}
	#s(e) {
		let { spanId: t, traceId: n } = e.spanContext();
		let r = this.#i.get(n);
		t !== void 0 && r !== void 0 && r.delete(t) && (r.size > 0 || (this.#i.delete(n), this.#n.add(n)));
	}
	#c(e) {
		return e.instrumentationScope?.name !== `workflow` && (this.#t.has(e.spanContext().traceId) || this.#r.has(e.spanContext().traceId));
	}
};
function isSpanLike(e) {
	return typeof e == `object` && !!e && `attributes` in e && `spanContext` in e && typeof e.spanContext == `function`;
}
var e;
{
	let t = e ||= {};
	t[t.DELTA = 0] = `DELTA`, t[t.CUMULATIVE = 1] = `CUMULATIVE`;
}
var t;
{
	let e = t ||= {};
	e.COUNTER = `COUNTER`, e.GAUGE = `GAUGE`, e.HISTOGRAM = `HISTOGRAM`, e.UP_DOWN_COUNTER = `UP_DOWN_COUNTER`, e.OBSERVABLE_COUNTER = `OBSERVABLE_COUNTER`, e.OBSERVABLE_GAUGE = `OBSERVABLE_GAUGE`, e.OBSERVABLE_UP_DOWN_COUNTER = `OBSERVABLE_UP_DOWN_COUNTER`;
}
var n;
{
	let e = n ||= {};
	e[e.HISTOGRAM = 0] = `HISTOGRAM`, e[e.EXPONENTIAL_HISTOGRAM = 1] = `EXPONENTIAL_HISTOGRAM`, e[e.GAUGE = 2] = `GAUGE`, e[e.SUM = 3] = `SUM`;
}
const a = 10 ** 9;
function l(e) {
	return e[0] * a + e[1];
}
var f;
{
	let e = f ||= {};
	e[e.UNSPECIFIED = 0] = `UNSPECIFIED`, e[e.TRACE = 1] = `TRACE`, e[e.TRACE2 = 2] = `TRACE2`, e[e.TRACE3 = 3] = `TRACE3`, e[e.TRACE4 = 4] = `TRACE4`, e[e.DEBUG = 5] = `DEBUG`, e[e.DEBUG2 = 6] = `DEBUG2`, e[e.DEBUG3 = 7] = `DEBUG3`, e[e.DEBUG4 = 8] = `DEBUG4`, e[e.INFO = 9] = `INFO`, e[e.INFO2 = 10] = `INFO2`, e[e.INFO3 = 11] = `INFO3`, e[e.INFO4 = 12] = `INFO4`, e[e.WARN = 13] = `WARN`, e[e.WARN2 = 14] = `WARN2`, e[e.WARN3 = 15] = `WARN3`, e[e.WARN4 = 16] = `WARN4`, e[e.ERROR = 17] = `ERROR`, e[e.ERROR2 = 18] = `ERROR2`, e[e.ERROR3 = 19] = `ERROR3`, e[e.ERROR4 = 20] = `ERROR4`, e[e.FATAL = 21] = `FATAL`, e[e.FATAL2 = 22] = `FATAL2`, e[e.FATAL3 = 23] = `FATAL3`, e[e.FATAL4 = 24] = `FATAL4`;
}
function W(e, t) {
	let n = {
		attributes: K(e.attributes, t),
		droppedAttributesCount: 0
	}, r = e.schemaUrl;
	return r && r !== `` && (n.schemaUrl = r), n;
}
function G(e, t) {
	let n = {
		name: e.name,
		version: e.version
	};
	return e.attributes && Object.keys(e.attributes).length > 0 && (n.attributes = K(e.attributes, t), n.droppedAttributesCount = e.droppedAttributesCount ?? 0), n;
}
function K(e, t) {
	return Object.keys(e).map((n) => function(e, t, n) {
		return {
			key: e,
			value: q(t, n)
		};
	}(n, e[n], t));
}
function q(e, t) {
	let n = typeof e;
	if (n === `string`) return { stringValue: e };
	if (n === `number`) return Number.isInteger(e) ? { intValue: e } : { doubleValue: e };
	if (n === `boolean`) return { boolValue: e };
	if (e instanceof Uint8Array) return { bytesValue: t.encodeUint8Array(e) };
	if (Array.isArray(e)) {
		let n = Array(e.length);
		for (let r = 0; r < e.length; r++) n[r] = q(e[r], t);
		return { arrayValue: { values: n } };
	}
	if (n === `object` && e != null) {
		let n = Object.keys(e), r = Array(n.length);
		for (let i = 0; i < n.length; i++) r[i] = {
			key: n[i],
			value: q(e[n[i]], t)
		};
		return { kvlistValue: { values: r } };
	}
	return {};
}
function J(e) {
	return e;
}
const Y = {
	encodeHrTime: typeof BigInt < `u` ? function(e) {
		return function(e) {
			let t = BigInt(1e9);
			return BigInt(Math.trunc(e[0])) * t + BigInt(Math.trunc(e[1]));
		}(e).toString();
	} : l,
	encodeSpanContext: J,
	encodeOptionalSpanContext: J,
	encodeUint8Array: (e) => {
		if (typeof Buffer < `u`) return Buffer.from(e).toString(`base64`);
		let t = Array(e.length);
		for (let n = 0; n < e.length; n++) t[n] = String.fromCharCode(e[n]);
		return btoa(t.join(``));
	}
};
var X;
{
	let e = X ||= {};
	e[e.AGGREGATION_TEMPORALITY_UNSPECIFIED = 0] = `AGGREGATION_TEMPORALITY_UNSPECIFIED`, e[e.AGGREGATION_TEMPORALITY_DELTA = 1] = `AGGREGATION_TEMPORALITY_DELTA`, e[e.AGGREGATION_TEMPORALITY_CUMULATIVE = 2] = `AGGREGATION_TEMPORALITY_CUMULATIVE`;
}
function $(e, t) {
	let n = e & 255 | 256;
	return t && (n |= 512), n;
}
function de(e, t) {
	let n = e.spanContext(), r = e.status, i = e.parentSpanContext?.spanId ? t.encodeSpanContext(e.parentSpanContext?.spanId) : void 0;
	return {
		traceId: t.encodeSpanContext(n.traceId),
		spanId: t.encodeSpanContext(n.spanId),
		parentSpanId: i,
		traceState: n.traceState?.serialize(),
		name: e.name,
		kind: e.kind == null ? 0 : e.kind + 1,
		startTimeUnixNano: t.encodeHrTime(e.startTime),
		endTimeUnixNano: t.encodeHrTime(e.endTime),
		attributes: K(e.attributes, t),
		droppedAttributesCount: e.droppedAttributesCount,
		events: e.events.map((e) => function(e, t) {
			return {
				attributes: e.attributes ? K(e.attributes, t) : [],
				name: e.name,
				timeUnixNano: t.encodeHrTime(e.time),
				droppedAttributesCount: e.droppedAttributesCount || 0
			};
		}(e, t)),
		droppedEventsCount: e.droppedEventsCount,
		status: {
			code: r.code,
			message: r.message
		},
		links: e.links.map((e) => function(e, t) {
			return {
				attributes: e.attributes ? K(e.attributes, t) : [],
				spanId: t.encodeSpanContext(e.context.spanId),
				traceId: t.encodeSpanContext(e.context.traceId),
				traceState: e.context.traceState?.serialize(),
				droppedAttributesCount: e.droppedAttributesCount || 0,
				flags: $(e.context.traceFlags, e.context.isRemote)
			};
		}(e, t)),
		droppedLinksCount: e.droppedLinksCount,
		flags: $(n.traceFlags, e.parentSpanContext?.isRemote)
	};
}
const et = {
	serializeRequest: (e) => {
		let t = function(e, t) {
			return { resourceSpans: function(e, t) {
				let n = function(e) {
					let t = /* @__PURE__ */ new Map();
					for (let n of e) {
						let e = t.get(n.resource);
						e || (e = /* @__PURE__ */ new Map(), t.set(n.resource, e));
						let r = `${n.instrumentationScope.name}@${n.instrumentationScope.version || ``}:${n.instrumentationScope.schemaUrl || ``}`, i = e.get(r);
						i || (i = [], e.set(r, i)), i.push(n);
					}
					return t;
				}(e), r = [], i = n.entries(), a = i.next();
				for (; !a.done;) {
					let [e, n] = a.value, o = [], d = n.values(), c = d.next();
					for (; !c.done;) {
						let e = c.value;
						if (e.length > 0) {
							let n = e.map((e) => de(e, t));
							o.push({
								scope: G(e[0].instrumentationScope, t),
								spans: n,
								schemaUrl: e[0].instrumentationScope.schemaUrl
							});
						}
						c = d.next();
					}
					let l = W(e, t), u = {
						resource: l,
						scopeSpans: o,
						schemaUrl: l.schemaUrl
					};
					r.push(u), a = i.next();
				}
				return r;
			}(e, t) };
		}(e, Y);
		return new TextEncoder().encode(JSON.stringify(t));
	},
	deserializeResponse: (e) => {
		if (e.length === 0) return {};
		let t = new TextDecoder();
		try {
			return JSON.parse(t.decode(e));
		} catch (e) {
			return diag.warn(`Failed to parse trace export response: ${e.message}. Returning empty response`), {};
		}
	}
};
const TRANSIENT_RENAME_RETRY_DELAYS_MS = [
	10,
	20,
	40,
	80,
	160,
	320,
	640
];
async function renameWithTransientBusyRetry(e, t) {
	for (let n of TRANSIENT_RENAME_RETRY_DELAYS_MS) try {
		await rename(e, t);
		return;
	} catch (e) {
		if (!isTransientRenameError(e)) throw e;
		await new Promise((e) => setTimeout(e, n));
	}
	await rename(e, t);
}
function isTransientRenameError(e) {
	return isErrnoCode(e, `EPERM`) || isErrnoCode(e, `EACCES`) || isErrnoCode(e, `EBUSY`);
}
async function atomicWriteFile(e, t, n) {
	let r = `${e}.tmp-${process.pid}-${Date.now().toString(36)}`;
	let i = n?.mode;
	await writeFile(r, t, i === void 0 ? void 0 : { mode: i });
	try {
		i !== void 0 && process.platform !== `win32` && await chmod(r, i), await renameWithTransientBusyRetry(r, e);
	} catch (e) {
		throw await rm(r, { force: !0 }).catch(() => void 0), e;
	}
}
const INDEX_DIRECTORY = `index/v1`;
const CONVERSATIONS_DIRECTORY = `${INDEX_DIRECTORY}/conversations`;
const INDEXED_MARKER = `${INDEX_DIRECTORY}/indexed`;
function localTraceConversationMarker(e) {
	return `${CONVERSATIONS_DIRECTORY}/${function(e) {
		return createHash(`sha256`).update(e).digest(`hex`);
	}(e)}`;
}
async function indexLocalTraceConversation(e) {
	let t = join(e.traceDirectory, localTraceConversationMarker(e.conversationId));
	await mkdir(join(e.traceDirectory, CONVERSATIONS_DIRECTORY), { recursive: !0 }), await createMarker(t), await createMarker(join(e.traceDirectory, INDEXED_MARKER));
}
async function createMarker(e) {
	try {
		await writeFile(e, ``, { flag: `wx` });
	} catch (e) {
		if (!isAlreadyPresent(e)) throw e;
	}
}
function isAlreadyPresent(e) {
	return e instanceof Error && `code` in e && e.code === `EEXIST`;
}
const log$2 = createLogger(`harness.local-trace-span-processor`);
function resolveLocalTraceSchemaDirectory(e) {
	return join(function(e) {
		return join(e, `.eve`, `traces`);
	}(e), `v1`);
}
function resolveLocalTraceDirectory(e, t) {
	return join(resolveLocalTraceSchemaDirectory(e), t);
}
function resolveLocalTraceSegmentsDirectory(e, t) {
	return join(resolveLocalTraceDirectory(e, t), `segments`);
}
var LocalTraceSpanProcessor = class {
	#e;
	#t = Promise.resolve();
	#n = !1;
	constructor(e) {
		this.#e = e;
	}
	forceFlush() {
		return this.#t;
	}
	onStart() {}
	onEnd(e) {
		if (!(typeof e == `object` && e && `attributes` in e && `spanContext` in e && typeof e.spanContext == `function`)) return;
		let { spanId: t, traceId: n } = e.spanContext();
		if (!isHexId(n, 32) || !isHexId(t, 16)) return;
		let r = et.serializeRequest([e]);
		if (r === void 0) return;
		let i = e.attributes[`gen_ai.conversation.id`];
		let a = typeof i == `string` && i.length > 0 ? i : void 0;
		this.#t = this.#t.then(async () => {
			let e = resolveLocalTraceDirectory(this.#e, n);
			let i = resolveLocalTraceSegmentsDirectory(this.#e, n);
			await mkdir(i, { recursive: !0 }), await atomicWriteFile(join(i, `${t}.otlp.json`), r), a !== void 0 && await indexLocalTraceConversation({
				conversationId: a,
				traceDirectory: e
			});
		}).catch((e) => {
			this.#n || (this.#n = !0, log$2.warn(`local trace persistence failed`, { error: formatError(e) }));
		});
	}
	shutdown() {
		return this.forceFlush();
	}
};
function isHexId(e, t) {
	return e.length === t && /^[0-9a-f]+$/u.test(e);
}
const log$1 = createLogger(`harness.local-trace-retention`);
function resolveLocalTraceRetentionSettings(e = process.env) {
	return {
		enabled: !function(e) {
			if (e === void 0) return !1;
			let t = e.trim().toLowerCase();
			return t === `off` || t === `false` || t === `0`;
		}(e.EVE_TRACES),
		maxAgeMs: readBound(e, `EVE_TRACES_MAX_AGE_MS`, 6048e5),
		maxTotalBytes: readBound(e, `EVE_TRACES_MAX_TOTAL_BYTES`, 536870912),
		retainCount: readBound(e, `EVE_TRACES_RETAIN_COUNT`, 20)
	};
}
async function pruneLocalTraceStore(e) {
	var t;
	let n = e.now ?? Date.now();
	let r = clampBound(e.maxAgeMs ?? 6048e5);
	let i = clampBound(e.maxTotalBytes ?? 536870912);
	let a = (t = e.retainCount ?? 20) !== !1 && Math.max(0, Math.trunc(t));
	let o = await readStoredTraces(e.appRoot, n);
	let s = [...o].sort((e, t) => t.modifiedAtMs - e.modifiedAtMs);
	let c = new Set(s.slice(0, a === !1 ? 0 : a));
	let l = /* @__PURE__ */ new Set();
	let u = o.reduce((e, t) => e + t.byteSize, 0);
	let d = 0;
	let f = 0;
	let p = 0;
	for (let t of s.toReversed()) {
		let a = n - t.modifiedAtMs;
		let o = e.activeTraceIds.has(t.traceId) || c.has(t) || a <= 3e5 ? void 0 : r !== !1 && a > r ? `maxAgeMs` : i !== !1 && u > i ? `maxTotalBytes` : void 0;
		o === void 0 ? p += 1 : (await rm(t.path, {
			force: !0,
			recursive: !0
		}), u -= t.byteSize, d += t.byteSize, f += 1, l.add(o));
	}
	return {
		reasons: [...l],
		reclaimedBytes: d,
		removedTraces: f,
		retainedTraces: p
	};
}
const pruneRequest = {
	input: {
		activeTraceIds: /* @__PURE__ */ new Set(),
		appRoot: ``
	},
	requested: !1,
	running: void 0
};
function requestLocalTraceStorePrune(e) {
	pruneRequest.input = e, pruneRequest.requested = !0, pruneRequest.running === void 0 && startPruning();
}
function startPruning() {
	pruneRequest.running = (async () => {
		for (; pruneRequest.requested;) pruneRequest.requested = !1, report(await pruneLocalTraceStore(pruneRequest.input));
	})().catch((e) => {
		log$1.warn(`local trace retention failed`, { error: formatError(e) });
	}).finally(() => {
		pruneRequest.running = void 0, pruneRequest.requested && startPruning();
	});
}
function report(e) {
	e.removedTraces !== 0 && log$1.info(`pruned local traces`, {
		reasons: e.reasons.join(`,`),
		reclaimedBytes: e.reclaimedBytes,
		removedTraces: e.removedTraces,
		retainedTraces: e.retainedTraces
	});
}
async function readStoredTraces(e, t) {
	let n = resolveLocalTraceSchemaDirectory(e);
	let r = await readDirectoryEntries(n);
	return r === void 0 ? [] : (await Promise.all(r.filter((e) => e.isDirectory()).map(async (r) => {
		let i = join(n, r.name);
		let a = resolveLocalTraceSegmentsDirectory(e, r.name);
		await reapAbandonedTemporaryFiles(a, t);
		let o = await directoryMtime(a) ?? await directoryMtime(i);
		if (o !== void 0) return {
			byteSize: await directorySize(i),
			modifiedAtMs: o,
			path: i,
			traceId: r.name
		};
	}))).filter((e) => e !== void 0);
}
async function reapAbandonedTemporaryFiles(e, t) {
	let n = await readDirectoryEntries(e);
	if (n !== void 0) for (let r of n) {
		if (!r.isFile() || !r.name.includes(`.tmp-`)) continue;
		let n = join(e, r.name);
		try {
			if (t - (await stat(n)).mtimeMs <= 3e5) continue;
			await rm(n, { force: !0 });
		} catch {}
	}
}
async function directoryMtime(e) {
	try {
		return (await stat(e)).mtimeMs;
	} catch {}
}
async function directorySize(e) {
	let t = await readDirectoryEntries(e);
	if (t === void 0) return 0;
	let n = 0;
	for (let r of t) {
		let t = join(e, r.name);
		if (r.isDirectory()) n += await directorySize(t);
		else try {
			n += (await stat(t)).size;
		} catch {}
	}
	return n;
}
async function readDirectoryEntries(e) {
	try {
		return await readdir(e, { withFileTypes: !0 });
	} catch (e) {
		if (e instanceof Error && `code` in e && (e.code === `ENOENT` || e.code === `ENOTDIR`)) return;
		throw e;
	}
}
function readBound(e, t, n) {
	let r = e[t];
	if (r === void 0) return n;
	let i = r.trim().toLowerCase();
	if (i === `off` || i === `false`) return !1;
	let a = Number(i);
	return !Number.isFinite(a) || a < 0 ? (log$1.warn(`ignoring invalid local trace retention value`, {
		fallback: n,
		name: t,
		value: r
	}), n) : a;
}
function clampBound(e) {
	return e !== !1 && Math.max(0, e);
}
function normalizeSpanExportPolicies(e) {
	return e === void 0 ? [] : Array.isArray(e) ? e : [e];
}
function hasConversationRelease(e) {
	return typeof e.releaseConversation == `function`;
}
function createLocalTracesProcessor(e = {}) {
	let t = e.appRoot ?? process.env.EVE_DEV_WORKER_APP_ROOT;
	if (t === void 0) return {
		forceFlush: async () => void 0,
		onEnd: () => void 0,
		onStart: () => void 0,
		releaseConversation: async () => !1,
		shutdown: async () => void 0
	};
	let n = resolveLocalTraceRetentionSettings();
	let r = new AgentTraceSpanProcessor(n.enabled ? [new LocalTraceSpanProcessor(t)] : []);
	let requestPrune = () => {
		n.enabled && requestLocalTraceStorePrune({
			activeTraceIds: r.activeTraceIds(),
			appRoot: t,
			maxAgeMs: n.maxAgeMs,
			maxTotalBytes: n.maxTotalBytes,
			retainCount: n.retainCount
		});
	};
	requestPrune();
	let forceFlush = async () => {
		await r.forceFlush(), r.releaseCompletedTraces() && requestPrune();
	};
	return {
		forceFlush,
		onEnd: (e) => r.onEnd(e),
		onStart: (e, t) => r.onStart(e, t),
		async releaseConversation(e) {
			return await forceFlush(), r.releaseConversation(e) ? (requestPrune(), !0) : !1;
		},
		shutdown: () => r.shutdown()
	};
}
function resolveLocalTracesExportPolicy(e) {
	return process.env.EVE_TRACES_CONTENT === `off` ? [{ span: () => ({
		redact: !0,
		inputs: !0,
		outputs: !0
	}) }, ...normalizeSpanExportPolicies(e)] : e;
}
function activeContext() {
	return contextStorage.getStore();
}
function readActiveSession() {
	let e = activeContext();
	if (e === void 0) return;
	let t = e.get(SessionKey);
	let n = e.get(SessionIdKey) ?? t?.sessionId;
	if (n !== void 0) return {
		auth: t?.auth ?? sessionAuthSummary(e, { fallbackInitiatorToCurrent: !0 }),
		id: n
	};
}
function readTurnPrincipals() {
	let e = activeContext();
	let t = e?.get(SessionKey)?.auth;
	let n = identified(e?.get(AuthKey) ?? t?.current);
	if (n === void 0) return;
	let r = identified(e?.get(InitiatorAuthKey) ?? t?.initiator);
	return r === void 0 || r === n ? { current: n } : {
		current: n,
		initiator: r
	};
}
function identified(e) {
	return e == null || e.principalType === `anonymous` ? void 0 : e;
}
const CHANNEL_AUDIENCE_KEY = createContextKey(`eve.channel.audience`);
function channelAudienceFromContext(e) {
	if (typeof e != `object` || !e) return `unknown`;
	let t = Reflect.get(e, `getValue`);
	return typeof t == `function` ? normalizeChannelAudience(Reflect.apply(t, e, [CHANNEL_AUDIENCE_KEY])) : `unknown`;
}
function withChannelAudience(e, t) {
	return e.setValue(CHANNEL_AUDIENCE_KEY, normalizeChannelAudience(t));
}
const log = createLogger(`tracing.redaction`);
let registeredSpanAttributeRedactor;
const inPlaceRedactedSpans = /* @__PURE__ */ new WeakSet();
const redactionPolicies = /* @__PURE__ */ new WeakSet();
function markSpanInPlaceRedacted(e) {
	inPlaceRedactedSpans.add(e);
	let t = e.attributes;
	typeof t == `object` && t && inPlaceRedactedSpans.add(t);
}
function setActiveSpanAttributeRedactor(e) {
	registeredSpanAttributeRedactor = e;
}
function activeSpanAttributeRedactor() {
	return registeredSpanAttributeRedactor;
}
function applySpanAttributeRedactor(e, t, n, r) {
	try {
		return e(t, n, { spanName: r }) ?? void 0;
	} catch (e) {
		log.warn(`Span attribute redactor threw; dropping attribute.`, {
			attributeKey: t,
			errorName: e instanceof Error ? e.name : typeof e,
			spanName: r
		});
	}
}
const contentFilteringMeta = /* @__PURE__ */ new WeakMap();
function contentFilteringProcessor(e, t, n) {
	let r = normalizeSpanExportPolicies(t);
	let i = n?.redactSpanAttributes === void 0 ? r : [...r, function(e) {
		let t = { attribute: ({ key: t, span: n, value: r }) => {
			let i = applySpanAttributeRedactor(e, t, r, n.name);
			return i === void 0 ? { emit: !1 } : {
				replace: !0,
				value: i
			};
		} };
		return redactionPolicies.add(t), t;
	}(n.redactSpanAttributes)];
	if (i.length === 0) return e;
	let a = e;
	for (let e of i.toReversed()) a = policyFilteringProcessor(a, e);
	return contentFilteringMeta.set(a, {
		downstream: e,
		policies: i
	}), a;
}
function withSpanAttributeRedactor(e, t) {
	let n = contentFilteringMeta.get(e);
	return n === void 0 ? contentFilteringProcessor(e, void 0, { redactSpanAttributes: t }) : contentFilteringProcessor(n.downstream, n.policies, { redactSpanAttributes: t });
}
function policyFilteringProcessor(e, t) {
	let n = /* @__PURE__ */ new WeakMap();
	let r = /* @__PURE__ */ new WeakSet();
	let i = {
		forceFlush: () => e.forceFlush(),
		onEnd: (i) => {
			if (typeof i != `object` || !i) return;
			if (redactionPolicies.has(t)) {
				let t = i.attributes;
				if (inPlaceRedactedSpans.has(i) || typeof t == `object` && t && inPlaceRedactedSpans.has(t)) {
					e.onEnd(i);
					return;
				}
			}
			let a = facadeFor(i, t, n);
			if (r.has(i) || !a.exported) r.delete(i), n.delete(i);
			else {
				a.refresh();
				try {
					e.onEnd(a.value);
				} finally {
					n.delete(i);
				}
			}
		},
		onStart: (i, a) => {
			if (typeof i != `object` || !i) return;
			let o = facadeFor(i, t, n, channelAudienceFromContext(a));
			o.exported ? (o.refresh(), e.onStart(o.value, a)) : r.add(i);
		},
		shutdown: () => e.shutdown()
	};
	return hasConversationRelease(e) ? {
		...i,
		releaseConversation: (t) => e.releaseConversation(t)
	} : i;
}
function facadeFor(e, t, n, r) {
	let i = n.get(e);
	if (i !== void 0) return i;
	let a = spanExportContext(e, r);
	let o = function(e, t) {
		let n;
		try {
			n = t.span?.(e) ?? { emit: !0 };
		} catch {
			return {
				exported: !1,
				redactInputs: !1,
				redactOutputs: !1
			};
		}
		if (typeof n != `object` || !n) return {
			exported: !1,
			redactInputs: !1,
			redactOutputs: !1
		};
		if (`emit` in n) return `redact` in n ? {
			exported: !1,
			redactInputs: !1,
			redactOutputs: !1
		} : {
			exported: typeof n.emit == `boolean` && n.emit,
			redactInputs: !1,
			redactOutputs: !1
		};
		if (n.redact !== !0) return {
			exported: !1,
			redactInputs: !1,
			redactOutputs: !1
		};
		let r = n.inputs === !0;
		let i = n.outputs === !0;
		return !r && !i ? {
			exported: !1,
			redactInputs: !1,
			redactOutputs: !1
		} : {
			exported: !0,
			redactInputs: r,
			redactOutputs: i
		};
	}(a, t);
	let s = {
		recordInputs: !o.redactInputs,
		recordOutputs: !o.redactOutputs
	};
	let c = {};
	let l = [];
	let u = {};
	let d = Object.create(Reflect.getPrototypeOf(e));
	let f = /* @__PURE__ */ new Map();
	let refresh = () => {
		(function(e, t, n, r, i) {
			for (let t of Object.keys(e)) delete e[t];
			let a = t.attributes;
			if (typeof a != `object` || !a) return;
			let o = t.name;
			let s = typeof o == `string` && o !== r.name ? {
				...r,
				name: o
			} : r;
			let c = R(a, n) ?? a;
			for (let [t, n] of Object.entries(c)) {
				let r = attributeDecision(i, {
					key: t,
					span: s,
					value: n
				});
				typeof r == `object` && r && (`emit` in r && `replace` in r || (`replace` in r && r.replace === !0 ? r.value !== void 0 && (e[t] = r.value) : `emit` in r && r.emit === !0 && (e[t] = n)));
			}
		})(c, e, s, a, t), function(e, t, n) {
			e.length = 0;
			let r = t.events;
			if (Array.isArray(r)) {
				if (n.recordOutputs) e.push(...r);
				else for (let t of r) {
					if (typeof t != `object` || !t) continue;
					let n = t;
					n.name !== `exception` && e.push({
						...n,
						attributes: void 0
					});
				}
			}
		}(l, e, s), function(e, t, n) {
			for (let t of Object.keys(e)) delete e[t];
			let r = t.status;
			typeof r == `object` && r && (r.code !== void 0 && (e.code = r.code), n.recordOutputs && r.message !== void 0 && (e.message = r.message));
		}(u, e, s);
	};
	let p;
	let readOriginal = (t) => {
		let n = Reflect.get(e, t, e);
		if (typeof n != `function` || t === `constructor`) return n;
		let r = f.get(t);
		if (r !== void 0) return r;
		let created = (...t) => {
			let r = Reflect.apply(n, e, t);
			return refresh(), r === e ? p : r;
		};
		return f.set(t, created), created;
	};
	Object.defineProperty(d, "attributes", {
		configurable: !0,
		enumerable: !0,
		value: c
	}), Object.defineProperty(d, "events", {
		configurable: !0,
		enumerable: !0,
		value: l
	}), Object.defineProperty(d, "status", {
		configurable: !0,
		enumerable: !0,
		value: u
	});
	for (let t of Reflect.ownKeys(e)) {
		if (t === `attributes` || t === `events` || t === `status`) continue;
		let n = Reflect.getOwnPropertyDescriptor(e, t);
		Object.defineProperty(d, t, {
			configurable: !0,
			enumerable: n?.enumerable ?? !1,
			get: () => readOriginal(t)
		});
	}
	p = new Proxy(d, { get: (e, t, n) => Object.hasOwn(e, t) ? Reflect.get(e, t, n) : readOriginal(t) });
	let m = {
		context: a,
		exported: o.exported,
		refresh,
		value: p
	};
	return n.set(e, m), m;
}
function spanExportContext(e, t = `unknown`) {
	let n = e.attributes;
	let r = typeof n == `object` && n ? n : {};
	let i = [r[`agent.channel.audience`], r[`ai.settings.context.eve.channel.audience`]].filter((e) => e !== void 0).map(normalizeChannelAudience);
	let a = i.length > 0 && i.every((e) => e === i[0]) ? i[0] : i.length > 0 ? `unknown` : t;
	let o = e.spanContext?.();
	let s = typeof o == `object` && o ? o : {};
	let c = e.name;
	let l = readActiveSession();
	return {
		attributes: r,
		audience: a,
		name: typeof c == `string` ? c : ``,
		...l !== void 0 && { session: l },
		spanId: typeof s.spanId == `string` ? s.spanId : ``,
		traceId: typeof s.traceId == `string` ? s.traceId : ``
	};
}
function attributeDecision(e, t) {
	if (e?.attribute === void 0) return { emit: !0 };
	try {
		return e.attribute(t);
	} catch {
		return { emit: !1 };
	}
}
export { activeSpanAttributeRedactor, applySpanAttributeRedactor, atomicWriteFile, contentFilteringProcessor, createLocalTracesProcessor, et, hasConversationRelease, markSpanInPlaceRedacted, readTurnPrincipals, renameWithTransientBusyRetry, resolveLocalTracesExportPolicy, setActiveSpanAttributeRedactor, withChannelAudience, withSpanAttributeRedactor };
