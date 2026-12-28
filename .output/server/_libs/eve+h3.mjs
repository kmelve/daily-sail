import { HTTPResponse, getRouterParams, traceChannelRequest } from "./eve+h3+rou3+srvx.mjs";
import { HttpError, sessionCommandErrorResponse } from "./eve85.mjs";
import { context } from "./opentelemetry__api2.mjs";
import { trace } from "./opentelemetry__api5.mjs";
import { getChannelInstrumentationKind } from "./eve12.mjs";
import { createChannelOperations, createCrossChannelToFn, toCrossChannelTargets } from "./eve127.mjs";
import { array, object, string } from "./zod4.mjs";
import { createChannelDeliveryMetadata } from "./eve45.mjs";
import { installedDurableHost } from "./eve140.mjs";
import { SCOPE_RESOLUTION } from "./eve145.mjs";
import { createAttachSessionFn } from "./eve88.mjs";
import { attachAgentInfoRouteResponse, attachHomeRouteMetadata, attachRemoteAgentStreamHeadersResolver, attachRouteChannelName, attachRouteSessionCreator, attachSkillFileSource } from "./eve132.mjs";
import { createLogger, logError } from "./eve18.mjs";
import { isLocalMachineAddress, readTrustedDevelopmentClientAddress, withVercelOidcProjectResolver } from "./eve82.mjs";
import { bindRequestToAgent, servedAgentId } from "./eve78.mjs";
import { readBundledCompiledArtifacts, readCompiledArtifactsOverride, resolveSessionAgentFromSource } from "./eve8.mjs";
import { createWorkflowRuntime } from "./eve136.mjs";
import { resolveNitroCompiledArtifactsSource } from "./eve241.mjs";
import { readFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { ContextContainer, contextStorage } from "./eve6.mjs";
function noContent(status = 204) {
	return new HTTPResponse(null, {
		status,
		statusText: STATUS_TEXT[status]
	});
}
const STATUS_TEXT = {
	204: "No Content",
	301: "Moved Permanently",
	302: "Found",
	303: "See Other",
	307: "Temporary Redirect",
	308: "Permanent Redirect"
};
function resolveCorsOptions(options = {}) {
	const defaultOptions = {
		origin: "*",
		methods: "*",
		allowHeaders: "*",
		exposeHeaders: "*",
		credentials: false,
		maxAge: false,
		preflight: { statusCode: 204 }
	};
	const resolved = {
		...defaultOptions,
		...options,
		preflight: {
			...defaultOptions.preflight,
			...options.preflight
		}
	};
	if (resolved.credentials && resolved.origin === "*") warnOnce("[h3] CORS: `credentials: true` with wildcard origin is not allowed. Browsers will reject the response.");
	if (resolved.credentials && (resolved.origin === "null" || Array.isArray(resolved.origin) && resolved.origin.includes("null"))) warnOnce("[h3] CORS: `credentials: true` with a `\"null\"` origin is dangerous. Any sandboxed iframe, `data:`/`file:` document, or opaque origin sends `Origin: null`, so credentials would be shared across untrusted contexts.");
	if (resolved.credentials && resolved.exposeHeaders === "*") warnOnce("[h3] CORS: `credentials: true` with wildcard `exposeHeaders` has no effect. Browsers treat `*` literally on credentialed requests — list the headers explicitly.");
	return resolved;
}
function isCorsOriginAllowed(origin, options) {
	const { origin: originOption } = options;
	if (!origin) return false;
	if (!originOption || originOption === "*") return true;
	if (typeof originOption === "function") return originOption(origin);
	if (Array.isArray(originOption)) return originOption.some((_origin) => {
		if (_origin instanceof RegExp) return origin.search(_origin) !== -1;
		return origin === _origin;
	});
	return originOption === origin;
}
function createOriginHeaders(event, options) {
	const { origin: originOption } = options;
	const origin = event.req.headers.get("origin");
	if (!originOption || originOption === "*") return { "access-control-allow-origin": "*" };
	if (isCorsOriginAllowed(origin, options)) return {
		"access-control-allow-origin": origin,
		vary: "origin"
	};
	return { vary: "origin" };
}
function createMethodsHeaders(event, options) {
	const { methods, credentials } = options;
	if (!methods) return {};
	if (methods === "*") {
		if (credentials) {
			const requestMethod = event.req.headers.get("access-control-request-method");
			return requestMethod ? {
				"access-control-allow-methods": requestMethod,
				vary: "access-control-request-method"
			} : {};
		}
		return { "access-control-allow-methods": "*" };
	}
	return methods.length > 0 ? { "access-control-allow-methods": methods.join(",") } : {};
}
function createCredentialsHeaders(options) {
	const { credentials } = options;
	if (credentials) return { "access-control-allow-credentials": "true" };
	return {};
}
function createAllowHeaderHeaders(event, options) {
	const { allowHeaders } = options;
	if (!allowHeaders || allowHeaders === "*" || allowHeaders.length === 0) {
		const header = event.req.headers.get("access-control-request-headers");
		return header ? {
			"access-control-allow-headers": header,
			vary: "access-control-request-headers"
		} : { vary: "access-control-request-headers" };
	}
	return {
		"access-control-allow-headers": allowHeaders.join(","),
		vary: "access-control-request-headers"
	};
}
function createExposeHeaders(options) {
	const { exposeHeaders, credentials } = options;
	if (!exposeHeaders) return {};
	if (exposeHeaders === "*") return credentials ? {} : { "access-control-expose-headers": exposeHeaders };
	return { "access-control-expose-headers": exposeHeaders.join(",") };
}
function createMaxAgeHeader(options) {
	const { maxAge } = options;
	if (maxAge) return { "access-control-max-age": maxAge };
	return {};
}
let warnedMessages;
function warnOnce(message) {
	warnedMessages ??= /* @__PURE__ */ new Set();
	if (warnedMessages.has(message)) return;
	warnedMessages.add(message);
	console.warn(message);
}
function isPreflightRequest(event) {
	const origin = event.req.headers.get("origin");
	const accessControlRequestMethod = event.req.headers.get("access-control-request-method");
	return event.req.method === "OPTIONS" && !!origin && !!accessControlRequestMethod;
}
function appendCorsPreflightHeaders(event, options) {
	const headerGroups = [
		createOriginHeaders(event, options),
		createCredentialsHeaders(options),
		createMethodsHeaders(event, options),
		createAllowHeaderHeaders(event, options),
		createMaxAgeHeader(options)
	];
	const headers = Object.assign({}, ...headerGroups);
	const varyValues = headerGroups.map((group) => group.vary).filter(Boolean);
	if (varyValues.length > 0) headers.vary = varyValues.join(", ");
	setCorsHeaders(event, headers);
}
function appendCorsHeaders(event, options) {
	setCorsHeaders(event, {
		...createOriginHeaders(event, options),
		...createCredentialsHeaders(options),
		...createExposeHeaders(options)
	});
}
function setCorsHeaders(event, headers) {
	for (const [key, value] of Object.entries(headers)) if (key === "vary") {
		event.res.headers.append(key, value);
		event.res.errHeaders.append(key, value);
	} else {
		event.res.headers.set(key, value);
		event.res.errHeaders.set(key, value);
	}
}
function handleCors(event, options) {
	const _options = resolveCorsOptions(options);
	if (isPreflightRequest(event)) {
		appendCorsPreflightHeaders(event, _options);
		return noContent(_options.preflight.statusCode);
	}
	appendCorsHeaders(event, _options);
	return false;
}
function createEmitChannelEventFn(e, t, n) {
	return async (r, i, a) => {
		let [{ checkEventInput: o, closestEventsHint: s, readEventCatalog: c }, { channelEventKey: l, resolutionKey: u }] = await Promise.all([import("./_11.mjs"), import("./_19.mjs")]);
		let d = t === void 0 ? [] : await c(t);
		let f = d.find((e) => e.name === r);
		if (f === void 0) throw Error(`Channel "${e}" does not declare the event "${r}", so nobody could subscribe to it.${s(r, d)}`);
		let p = await Promise.all((Array.isArray(i) ? i : [i]).map((e) => o(f, e)));
		let m = globalThis[Symbol.for(`eve.in-process-subscriptions`)] ?? installedDurableHost()?.subscriptions;
		if (m === void 0) throw Error(`Subscriptions are not supported on this host. Run from a deployed agent.`);
		let h = n?.();
		let { id: g, data: _ } = a;
		let v = await m.emit(e, p.map((e) => l(r, e, h?.agentId)), {
			id: g,
			data: _
		}, h);
		let y = f[SCOPE_RESOLUTION];
		if (!y) return v;
		for (let t of p) {
			let n = y.group(t, `emit`);
			if (n) {
				let t = await m.emit(e, [u(r, n, h?.agentId)], {
					id: g,
					data: _,
					resolveEvent: r
				}, h);
				return v || t;
			}
		}
		return v;
	};
}
function createChannelRouteArgs(e) {
	let { adapter: t, deliverySource: n, runtime: r, turnPolicy: i } = e;
	let { channelName: a } = n;
	let o = attachRouteSessionCreator(attachHomeRouteMetadata(attachRouteChannelName(attachAgentInfoRouteResponse({
		attachSession: createAttachSessionFn(r, {
			...n,
			preserveAuthAttributes: t.preserveAuthAttributes,
			turnPolicy: i
		}),
		...createChannelOperations({
			adapter: t,
			channelName: a,
			metadata: n,
			runtime: r,
			turnPolicy: i
		}),
		...e.agent,
		params: e.params,
		experimental: { subscriptions: { emit: createEmitChannelEventFn(a, e.subscriptionCatalog, e.compiledArtifactsSource) } },
		requestIp: e.requestIp,
		to: e.to,
		waitUntil: e.waitUntil
	}, e.agentInfo), a), { agentName: e.agentName }), async ({ deliveryId: e, ...i }) => {
		let o = createChannelDeliveryMetadata(n);
		let s = e === void 0 ? o : {
			...o,
			deliveryId: e
		};
		let c = await r.createSession({
			...i,
			adapter: t,
			channelName: a,
			continuationToken: i.continuationToken === void 0 ? void 0 : `${a}:${i.continuationToken}`,
			delivery: s,
			requestId: n.requestId
		});
		return {
			get events() {
				return c.events;
			},
			sessionId: c.sessionId,
			...c.claimedContinuation !== void 0 && { claimedContinuation: c.claimedContinuation },
			deliveryId: s.deliveryId
		};
	});
	return e.skillFiles !== void 0 && attachSkillFileSource(o, e.skillFiles), e.remoteAgentStreamHeaders !== void 0 && attachRemoteAgentStreamHeadersResolver(o, e.remoteAgentStreamHeaders), o;
}
function lazyRemoteAgentStreamHeaders(e) {
	return async (t) => {
		let [n, { resolveRemoteAgentStreamHeaders: r }, { collectSubagentRegistries: i }] = await Promise.all([
			e(),
			import("./_32.mjs"),
			import("./_27.mjs")
		]);
		let a = n.roster({}).remote;
		return await r({
			subagentRegistries: n.config === void 0 ? a === void 0 ? [] : [a] : i(n.config, n.name ?? n.id),
			...t
		});
	};
}
async function resolveNitroChannelRuntimeBundle(e, t) {
	if (e.kind === `development` && e.inProcess !== void 0) {
		let t = e.inProcess.getAgent();
		let { resolveInProcessHttpChannels: n } = await import("./_16.mjs");
		return {
			agentName: t.name ?? t.id,
			channels: await n(t),
			compiledArtifactsSource: resolveNitroCompiledArtifactsSource(e),
			resolveRemoteAgentStreamHeaders: lazyRemoteAgentStreamHeaders(() => t),
			runtime: e.inProcess.runtime
		};
	}
	let n = t === void 0 ? void 0 : await readCompiledArtifactsOverride()?.resolve(t);
	let r = n === void 0 ? void 0 : servedAgentId(n);
	let i = n === void 0 ? resolveNitroCompiledArtifactsSource(e) : {
		...n,
		agentId: r,
		...n.kind === `disk` && n.scheduleCollectionsSource === void 0 && { scheduleCollectionsSource: resolveNitroCompiledArtifactsSource(e) }
	};
	let a = createWorkflowRuntime({ compiledArtifactsSource: i });
	let o = r ?? i.agentId;
	if (n === void 0 && i.kind === `bundled`) {
		let e = readBundledCompiledArtifacts();
		if (e?.loadRootChannels !== void 0 && e.hostMetadata !== void 0) {
			let n = await e.loadRootChannels();
			return t !== void 0 && bindRequestToAgent(t, o), {
				agentName: e.hostMetadata.agentName,
				channels: n,
				compiledArtifactsSource: i,
				resolveRemoteAgentStreamHeaders: lazyRemoteAgentStreamHeaders(() => resolveSessionAgentFromSource({ compiledArtifactsSource: i })),
				runtime: a
			};
		}
	}
	let s = await resolveSessionAgentFromSource({ compiledArtifactsSource: i });
	return t !== void 0 && bindRequestToAgent(t, o), {
		agentName: s.name ?? s.id ?? `eve`,
		compiledArtifactsSource: s.source ?? i,
		channels: s.channels?.() ?? [],
		resolveRemoteAgentStreamHeaders: lazyRemoteAgentStreamHeaders(() => s),
		runtime: a
	};
}
const VercelProjectLinkSchema = object({
	projectId: string().min(1),
	orgId: string().min(1),
	projectName: string().min(1).optional()
});
const VercelRepoProjectSchema = object({
	directory: string().min(1),
	id: string().min(1),
	name: string().min(1),
	orgId: string().min(1).optional()
});
const VercelRepoLinkSchema = object({
	orgId: string().min(1).optional(),
	projects: array(VercelRepoProjectSchema)
});
function normalizeDirectory(e) {
	return e === `.` ? e : e.replaceAll(`\\`, `/`).replace(/\/+$/, ``);
}
function resolveRepoProject(e, t, n) {
	let r = normalizeDirectory(relative(t, n));
	let i = e.projects.filter((e) => function(e, t) {
		return e === `.` || t === e || t.startsWith(`${e}/`);
	}(normalizeDirectory(e.directory), r));
	let a = Math.max(...i.map((e) => e.directory.length));
	let o = i.filter((e) => e.directory.length === a);
	let s = o.length === 1 ? o[0] : void 0;
	if (s === void 0) return;
	let c = s.orgId ?? e.orgId;
	return c === void 0 ? void 0 : {
		orgId: c,
		projectId: s.id,
		projectName: s.name
	};
}
async function readProjectFile(e) {
	try {
		let t = await readFile(join(e, `.vercel`, `project.json`), `utf8`);
		let n = VercelProjectLinkSchema.safeParse(JSON.parse(t));
		return n.success ? n.data : void 0;
	} catch {}
}
async function readRepoFile(e) {
	try {
		let t = await readFile(join(e, `.vercel`, `repo.json`), `utf8`);
		let n = VercelRepoLinkSchema.safeParse(JSON.parse(t));
		return n.success ? n.data : void 0;
	} catch {}
}
async function readRepoProjectLink(e) {
	let t = e;
	for (;;) {
		let n = await readRepoFile(t);
		if (n !== void 0) return resolveRepoProject(n, t, e);
		let r = dirname(t);
		if (r === t) return;
		t = r;
	}
}
async function readVercelProjectLink(e) {
	return await readProjectFile(e) ?? await readRepoProjectLink(e);
}
async function withLocalDevRequestScope(e, t) {
	let n = process.env["EVE_DEV_WORKFLOW_TRANSPORT_SECRET"];
	let r = readTrustedDevelopmentClientAddress(e.headers, n);
	let i = e.headers.get("x-eve-dev-client-address-signature");
	return r === void 0 || i === null || !isLocalMachineAddress(r) ? await contextStorage.run(new ContextContainer({ localDevRequest: void 0 }), t) : await contextStorage.run(new ContextContainer({ localDevRequest: {
		address: r,
		interactiveClient: e.headers.get("x-eve-dev-interactive-client") === `1`,
		signature: i
	} }), t);
}
const log = createLogger(`channel.dispatch`);
function applyChannelCors(e, t) {
	let n = handleCors(e, {
		...t.origin !== void 0 && { origin: typeof t.origin == `string` ? t.origin : [...t.origin] },
		...t.allowHeaders !== void 0 && { allowHeaders: typeof t.allowHeaders == `string` ? t.allowHeaders : [...t.allowHeaders] },
		...t.exposeHeaders !== void 0 && { exposeHeaders: typeof t.exposeHeaders == `string` ? t.exposeHeaders : [...t.exposeHeaders] },
		...t.methods !== void 0 && { methods: typeof t.methods == `string` ? t.methods : [...t.methods] },
		...t.credentials !== void 0 && { credentials: t.credentials },
		...t.maxAge !== void 0 && { maxAge: t.maxAge },
		...t.preflight !== void 0 && { preflight: { ...t.preflight } }
	});
	return n === !1 ? void 0 : new Response(null, {
		headers: e.res.headers,
		status: n.status ?? 204
	});
}
function decodeRouteParams(e) {
	try {
		return getRouterParams(e, { decode: !0 });
	} catch (e) {
		if (e instanceof URIError) return;
		throw e;
	}
}
async function dispatchChannelRequest(e, t, n) {
	let r = decodeRouteParams(e);
	return r === void 0 ? Response.json({
		error: `Malformed request path.`,
		ok: !1
	}, { status: 400 }) : await traceChannelRequest({
		request: e.req,
		routeKey: t
	}, async (i) => {
		let a = i?.reference ?? trace.getSpan(context.active())?.spanContext();
		let o = await resolveBundleForRequest(n, e.req, t);
		if (o instanceof Response) return o;
		let s = channelsByRouteKey(o.channels).get(t);
		if (s === void 0) return Response.json({
			error: `No matching channel for this request.`,
			ok: !1
		}, { status: 404 });
		if (s.cors !== void 0) {
			let t = applyChannelCors(e, s.cors);
			if (t !== void 0) return t;
		}
		i?.channel({ channelName: s.name });
		let c = getChannelInstrumentationKind(s.definition) ?? s.adapter?.kind;
		c !== void 0 && i?.channel({ channelKind: c });
		let l = await buildRouteArgs({
			bundle: o,
			channel: s,
			channelKind: c ?? `channel`,
			config: n,
			event: e,
			params: r,
			requestTraceContext: a,
			routeKey: t
		});
		try {
			return await withDevelopmentVercelOidcContext(n, e.req, async () => {
				if (s.handler) return await s.handler(e.req, l);
				let t = {
					waitUntil: l.waitUntil,
					params: l.params,
					requestIp: l.requestIp
				};
				return await s.fetch(e.req, t);
			});
		} catch (e) {
			let n = sessionCommandErrorResponse(e);
			if (n !== void 0) return n;
			let r = logError(log, `channel handler threw`, e, {
				routeKey: t,
				channel: s.name
			});
			return Response.json({
				error: `Channel handler failed.`,
				errorId: r,
				ok: !1
			}, { status: 500 });
		}
	});
}
async function dispatchChannelPreflightRequest(e, t, n) {
	let r = await resolveBundleForRequest(n, e.req, `OPTIONS ${t}`);
	if (r instanceof Response) return r;
	let i = r.channels.find((e) => e.method !== `WEBSOCKET` && e.urlPath === t && e.cors !== void 0);
	return i?.cors === void 0 ? Response.json({
		error: `No matching channel for this request.`,
		ok: !1
	}, { status: 404 }) : applyChannelCors(e, i.cors) ?? new Response(null, { status: 204 });
}
async function dispatchChannelWebSocketRequest(e, t, n) {
	let r = decodeRouteParams(e);
	if (r === void 0) return rejectWebSocketUpgrade({
		error: `Malformed request path.`,
		ok: !1
	}, 400);
	let i = await resolveBundleForRequest(n, e.req, t);
	if (i instanceof Response) return rejectWebSocketUpgradeWith(i);
	let a = channelsByRouteKey(i.channels).get(t);
	if (a === void 0 || a.websocket === void 0) return rejectWebSocketUpgrade({
		error: `No matching websocket channel for this request.`,
		ok: !1
	}, 404);
	let o = a.websocket;
	let s = await buildRouteArgs({
		bundle: i,
		channel: a,
		channelKind: getChannelInstrumentationKind(a.definition) ?? a.adapter?.kind ?? `channel`,
		config: n,
		event: e,
		params: r,
		requestTraceContext: void 0,
		routeKey: t
	});
	try {
		return await withDevelopmentVercelOidcContext(n, e.req, async () => await o(e.req, s));
	} catch (e) {
		return rejectWebSocketUpgrade({
			error: `Channel websocket handler failed.`,
			errorId: logError(log, `channel websocket handler threw`, e, {
				routeKey: t,
				channel: a.name
			}),
			ok: !1
		}, 500);
	}
}
async function withDevelopmentVercelOidcContext(e, t, n) {
	return e.kind === `development` ? await withLocalDevRequestScope(t, async () => await withVercelOidcProjectResolver({
		request: t,
		resolveCurrentProject: async () => {
			let t = await readVercelProjectLink(e.appRoot);
			return t === void 0 ? void 0 : {
				environment: `development`,
				projectId: t.projectId
			};
		}
	}, n)) : await n();
}
async function resolveBundleForRequest(e, t, n) {
	try {
		return await resolveNitroChannelRuntimeBundle(e, t);
	} catch (e) {
		if (HttpError.is(e)) return e.response;
		let t = logError(log, `channel runtime bundle resolution failed`, e, { routeKey: n });
		return Response.json({
			error: `The agent could not be loaded for this request.`,
			errorId: t,
			ok: !1
		}, { status: 500 });
	}
}
async function buildRouteArgs(e) {
	let { bundle: t, channel: n, channelKind: r, config: i, event: a, params: o, requestTraceContext: s } = e;
	let c = n.name;
	let l = readVercelRequestId(a.req.headers);
	let u = function(e, t) {
		if (t.kind === `development`) {
			let t = readTrustedDevelopmentClientAddress(e.req.headers, process.env["EVE_DEV_WORKFLOW_TRANSPORT_SECRET"]);
			if (t !== void 0) return t;
		}
		return function(e) {
			let t = e.req.ip;
			return typeof t == `string` && t.length > 0 ? t : null;
		}(e);
	}(a, i);
	let waitUntil = (t) => {
		a.waitUntil(Promise.resolve(t).catch((t) => {
			logError(log, `channel background task failed`, t, {
				routeKey: e.routeKey,
				channel: c
			});
		}));
	};
	let d = n.adapter ?? { kind: `channel` };
	let f = {
		acceptedDeploymentId: await resolveAcceptedDeploymentId(i),
		channelKind: r,
		channelName: c,
		requestId: l,
		requestTraceContext: s === void 0 ? void 0 : {
			spanId: s.spanId,
			traceFlags: s.traceFlags,
			traceId: s.traceId
		}
	};
	let p = createCrossChannelToFn(t.runtime, toCrossChannelTargets(t.channels), f);
	let m = i.kind === `development` && i.inProcess !== void 0 ? i.inProcess : void 0;
	let h;
	let loadAgentDescription = () => h ??= import("./_35.mjs").then(({ createAgentDescriptionRouteArgs: e, createResolvedAgentDescriptionRouteArgs: n }) => m === void 0 ? e(() => t.compiledArtifactsSource) : n(() => {
		let e = m.getAgent();
		if (e.config === void 0) throw Error(`In-process development agent is missing its AgentConfig.`);
		return {
			compiledArtifactsSource: e.source,
			config: e.config,
			fallbackName: e.name ?? e.id
		};
	})).catch((e) => {
		throw h = void 0, e;
	});
	let g = {
		listDirectories: async (e) => await (await loadAgentDescription()).skillFiles.listDirectories(e),
		listFiles: async (e) => await (await loadAgentDescription()).skillFiles.listFiles(e),
		readFile: async (e, t) => await (await loadAgentDescription()).skillFiles.readFile(e, t)
	};
	let _;
	return createChannelRouteArgs({
		adapter: d,
		compiledArtifactsSource: () => t.compiledArtifactsSource,
		agent: {
			describe: async () => await (await loadAgentDescription()).args.describe(),
			listSkillFiles: async (e) => await (await loadAgentDescription()).args.listSkillFiles(e),
			readSkill: async (e, t) => await (await loadAgentDescription()).args.readSkill(e, t),
			invokeTool: async (e, n, r) => await (await (_ ??= import("./_52.mjs").then(({ createRouteInvokeTool: e }) => e({
				agentName: t.agentName,
				compiledArtifactsSource: t.compiledArtifactsSource,
				config: i,
				origin: {
					adapter: d,
					agentName: t.agentName,
					channelName: c
				},
				requestUrl: a.req.url
			})).catch((e) => {
				throw _ = void 0, e;
			})))(e, n, r)
		},
		agentInfo: async () => {
			let { handleAgentInfoRequest: e } = await import("./_51.mjs");
			return await e(i, t.compiledArtifactsSource);
		},
		agentName: t.agentName,
		deliverySource: f,
		params: o,
		remoteAgentStreamHeaders: t.resolveRemoteAgentStreamHeaders,
		requestIp: u,
		runtime: t.runtime,
		skillFiles: g,
		subscriptionCatalog: n.definition?.catalog,
		to: p,
		turnPolicy: n.turnPolicy,
		waitUntil
	});
}
async function resolveAcceptedDeploymentId(e) {
	let t = process.env.VERCEL_DEPLOYMENT_ID?.trim();
	if (t !== void 0 && t.length > 0) return validateDeploymentId(t);
	if (e.kind === `development`) return;
	let { workflowRuns: n } = await import("./_13.mjs");
	return validateDeploymentId(await n.getWorldDeploymentId());
}
function validateDeploymentId(e) {
	if (e.length === 0 || e === `latest`) throw Error(`Channel ingress could not resolve an exact deployment id.`);
	return e;
}
function readVercelRequestId(e) {
	let t = e.get(`x-vercel-id`)?.trim();
	return t === `` ? void 0 : t;
}
function rejectWebSocketUpgrade(e, t) {
	return rejectWebSocketUpgradeWith(Response.json(e, { status: t }));
}
function rejectWebSocketUpgradeWith(e) {
	return { upgrade() {
		throw e;
	} };
}
const routeKeyIndexes = /* @__PURE__ */ new WeakMap();
function channelsByRouteKey(e) {
	let t = routeKeyIndexes.get(e);
	if (t === void 0) {
		let n = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = `${t.method.toUpperCase()} ${t.urlPath}`;
			n.has(e) || n.set(e, t);
		}
		t = n, routeKeyIndexes.set(e, t);
	}
	return t;
}
export { dispatchChannelPreflightRequest, dispatchChannelRequest, dispatchChannelWebSocketRequest, readVercelRequestId, resolveAcceptedDeploymentId, withDevelopmentVercelOidcContext };
