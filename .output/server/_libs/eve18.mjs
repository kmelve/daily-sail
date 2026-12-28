import { eveGlobal } from "./eve.mjs";
import { readStampedPackageVersion } from "./eve17.mjs";
import { contextScopeValue, withContextScopeValue } from "./eve6.mjs";
import { ContextKey } from "./eve2.mjs";
import { isNonEmptyString, isObject } from "./eve19.mjs";
import { readEnv } from "./eve5.mjs";
var CoreHostNotRegisteredError = class extends Error {
	port;
	constructor(e, t) {
		super(`CoreHost port "${e}" is not registered: ${t}`), this.name = `CoreHostNotRegisteredError`, this.port = e;
	}
};
const DEFAULT_TELEMETRY = {
	packageUserAgent: () => `eve/${readStampedPackageVersion() ?? `0.0.0`}`,
	recordErrorOnActiveSpan: () => {}
};
const copyMessages = async (e) => [...e];
const NOOP_ATTACHMENTS = {
	hydrateSandboxAttachments: copyMessages,
	stageAttachmentsToSandbox: async (e) => e,
	stageHistoryAttachments: copyMessages,
	stageToolResultMedia: copyMessages
};
const failWebSearch = () => {
	throw new CoreHostNotRegisteredError(`provider`, `Provider-native web search tools require the full eve host or a registered provider.webSearchProvider.`);
};
const DEFAULT_WEB_SEARCH_PROVIDER = {
	resolveWebSearchBackend: failWebSearch,
	resolveWebSearchProviderTool: failWebSearch
};
function coreHostRealmFor(e) {
	return typeof e == `string` && /\.ts(?::\d|$)/.test(e) ? `:src` : ``;
}
const CORE_HOST_REALM = coreHostRealmFor(function() {
	let e = Error().stack;
	if (typeof e != `string`) return;
	let t = e.split(`
`);
	return t[0]?.startsWith(`Error`) ? t[1] : t[0];
}());
const CORE_HOST_SCOPE = Symbol.for(`eve.core-host${CORE_HOST_REALM}`);
function resolveCoreHost(e) {
	return {
		...e.auth !== void 0 && { auth: e.auth },
		host: {
			...e.host,
			attachments: e.host?.attachments ?? NOOP_ATTACHMENTS
		},
		provider: {
			...e.provider,
			webSearchProvider: e.provider?.webSearchProvider ?? DEFAULT_WEB_SEARCH_PROVIDER
		},
		telemetry: function(e) {
			if (e === void 0) return DEFAULT_TELEMETRY;
			let t = {
				packageUserAgent: (e.packageUserAgent ?? DEFAULT_TELEMETRY.packageUserAgent).bind(e),
				recordErrorOnActiveSpan: e.recordErrorOnActiveSpan.bind(e)
			};
			return e.inspectError && (t.inspectError = e.inspectError.bind(e)), e.redactsErrorContent && (t.redactsErrorContent = e.redactsErrorContent.bind(e)), e.redactSpanAttributes && (t.redactSpanAttributes = e.redactSpanAttributes.bind(e)), t;
		}(e.telemetry)
	};
}
const hostState = eveGlobal(`eve.core-host-state${CORE_HOST_REALM}`, () => ({
	active: {},
	resolved: resolveCoreHost({})
}));
function mergeCoreHost(e, t) {
	let n = {};
	for (let r of [
		`provider`,
		`auth`,
		`host`,
		`telemetry`
	]) {
		let i = e?.[r];
		let a = t[r];
		(i || a) && (n[r] = i && a ? {
			...i,
			...a
		} : a ?? i);
	}
	return n;
}
function registerCoreHost(e) {
	hostState.active = mergeCoreHost(hostState.active, e), hostState.resolved = resolveCoreHost(hostState.active);
}
const scopedHostStates = /* @__PURE__ */ new WeakMap();
function withCoreHost(e, t) {
	return contextScopeValue(CORE_HOST_SCOPE)?.raw === e ? t() : withContextScopeValue(CORE_HOST_SCOPE, function(e) {
		let t = scopedHostStates.get(e);
		if (t !== void 0) return t;
		let n = {
			raw: e,
			resolved: resolveCoreHost(e)
		};
		return scopedHostStates.set(e, n), n;
	}(e), t);
}
function coreHost() {
	return contextScopeValue(CORE_HOST_SCOPE)?.raw ?? hostState.active;
}
const CoreHostKey = new ContextKey(`eve.coreHost`);
function hostOf(e) {
	return e?.get(CoreHostKey) ?? coreHost();
}
function resolvedCoreHost(e) {
	return e?.get(CoreHostKey) ?? contextScopeValue(CORE_HOST_SCOPE)?.resolved ?? hostState.resolved;
}
const LEVEL_SEVERITY = {
	debug: 10,
	info: 20,
	warn: 30,
	error: 40
};
function createLogger(e) {
	return {
		debug: (t, n) => write(`debug`, e, t, n),
		error: (t, n) => {
			write(`error`, e, t, n), resolvedCoreHost().telemetry.recordErrorOnActiveSpan(t, n);
		},
		info: (t, n) => write(`info`, e, t, n),
		warn: (t, n) => write(`warn`, e, t, n)
	};
}
function logError(e, t, n, r) {
	let i = formatError(n);
	return e.error(t, {
		...r,
		error: i
	}), typeof i.errorId == `string` ? i.errorId : createErrorId();
}
function createErrorId() {
	return crypto.randomUUID();
}
function formatError(e, t) {
	let n = function(e) {
		let t = e instanceof Error || isObject(e) ? e.name : void 0;
		return isNonEmptyString(t) && t !== `Error` ? t : void 0;
	}(e);
	return {
		detail: inspectError(e),
		errorId: t ?? createErrorId(),
		message: function(e) {
			if (e == null) return `unknown error`;
			if (typeof e == `string`) return e;
			if (e instanceof Error) return e.toString();
			if (isObject(e) && typeof e.message == `string`) return e.message;
			try {
				return JSON.stringify(e) ?? String(e);
			} catch {
				return String(e);
			}
		}(e),
		...n !== void 0 && { name: n }
	};
}
function resolveThreshold() {
	let e = readEnv(`EVE_LOG_LEVEL`)?.toLowerCase();
	return e !== void 0 && Object.hasOwn(LEVEL_SEVERITY, e) ? LEVEL_SEVERITY[e] : LEVEL_SEVERITY.info;
}
function isFormattedErrorObject(e) {
	return isObject(e) && typeof e.errorId == `string` && typeof e.message == `string`;
}
function redactErrorObject(e) {
	return {
		errorId: e.errorId,
		message: `[redacted]`,
		...isNonEmptyString(e.name) && { name: e.name }
	};
}
function write(e, t, n, r) {
	if (LEVEL_SEVERITY[e] < resolveThreshold()) return;
	let i = resolvedCoreHost().telemetry.redactsErrorContent?.() === !0;
	let a = r === void 0 ? void 0 : renderLogFields(r, { redactErrors: i });
	let o = e === `error` ? console.error : e === `warn` ? console.warn : console.log;
	let s = `[eve:${t}] ${n}`;
	a === void 0 ? o(s) : o(s, a);
}
function renderLogFields(e, t) {
	let n = t?.redactErrors === !0;
	let r = {};
	for (let [t, i] of Object.entries(e)) if (i !== void 0) {
		if (i instanceof Error) {
			let e = formatError(i);
			r[t] = n ? redactErrorObject({
				errorId: String(e.errorId),
				name: e.name
			}) : e;
		} else r[t] = n && isFormattedErrorObject(i) ? redactErrorObject(i) : i;
	}
	return r;
}
function inspectError(e) {
	return coreHost().telemetry?.inspectError?.(e) ?? (e instanceof Error ? String(e.stack ?? `${e.name}: ${e.message}`) : String(e));
}
export { CORE_HOST_REALM, CoreHostKey, NOOP_ATTACHMENTS, coreHost, createErrorId, createLogger, formatError, hostOf, logError, mergeCoreHost, registerCoreHost, renderLogFields, resolveCoreHost, resolvedCoreHost, withCoreHost };
