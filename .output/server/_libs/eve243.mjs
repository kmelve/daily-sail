import { checkToolCallInput, decideApproval, isAsyncIterable, normalizeToolJsonOutput, requireClearance, toolCallModelOutput, withAgentApprovalOnEntries } from "./eve37.mjs";
import { context } from "./opentelemetry__api2.mjs";
import { trace } from "./opentelemetry__api5.mjs";
import { isAnonymousPrincipal } from "./eve78.mjs";
import { isConnectionAuthorizationFailedError } from "./eve100.mjs";
import { ContextContainer, contextStorage } from "./eve6.mjs";
import { AuthKey, InitiatorAuthKey, SandboxKey, SessionIdKey, SessionKey } from "./eve4.mjs";
import { deriveToolSessionId, ensureSandboxAccess, validateToolSessionKey } from "./eve213.mjs";
import { CallbackBaseUrlKey, isAuthorizationSignal, modelFacingAuthorizationOutput } from "./eve67.mjs";
import { AuthorizationHookKey, createUlid } from "./eve110.mjs";
import { createLogger, formatError, logError } from "./eve18.mjs";
import { SessionAgentKey } from "./eve94.mjs";
import { toErrorMessage } from "./eve50.mjs";
import { ToolSessionSandboxUnsupportedError } from "./eve218.mjs";
import { instrumentationScope, toolCallIdempotencyKey } from "./eve24.mjs";
import { buildConversationContext } from "./eve76.mjs";
import { getInstrumentationRuntime } from "./eve23.mjs";
import { resolveInstrumentationEnvironment } from "./eve80.mjs";
import { applyLiveDeliveryAudienceCeiling, resolveTracePolicy } from "./eve28.mjs";
import { D, P, le, p } from "./eve20.mjs";
import { withChannelAudience } from "./eve117.mjs";
import { markAgentTraceContext } from "./eve143.mjs";
import { operationConversationId, withOperationTraceContext } from "./eve141.mjs";
import { MCP_SERIALIZER, createCoreAgent, toServerCoreAgentInput } from "./eve55.mjs";
import { eveOutputMapping } from "./eve38.mjs";
import { materializeCompiledArtifactsSource, resolveSessionAgentFromSource } from "./eve8.mjs";
import { resolveWorkflowCallbackBaseUrl } from "./eve75.mjs";
function isInvocableCompiledTool(e, t) {
	let n = compiledToolOwner(e, t);
	return (`hasExecute` in t ? t.hasExecute : t.execute !== void 0) && t.behavior?.handling === void 0 && n.kind !== `framework`;
}
function compiledToolOwner(e, t) {
	if (t.owner !== void 0) return t.owner;
	let n = e.bindings !== void 0 && Object.hasOwn(e.bindings, t.sourceId) ? e.bindings[t.sourceId] : void 0;
	if (n === void 0) throw Error(`Compiled tool "${t.name}" has no source binding.`);
	return n.owner;
}
const log$1 = createLogger(`invoke-tool`);
const agentTelemetry = P({
	tracerName: `eve.agent`,
	mapping: eveOutputMapping()
});
async function withInvokeToolSpan(e, t) {
	let n = D(context.active(), !1);
	let r = getInstrumentationRuntime();
	try {
		return await context.with(n, () => traced(e, n, t));
	} finally {
		await r?.forceFlush().catch((e) => {
			log$1.warn(`flushing a tool call's trace failed`, { error: formatError(e) });
		});
	}
}
async function traced(e, t, n) {
	let r = getInstrumentationRuntime();
	if (r === void 0) return await n(silentObserver);
	let i = agentTelemetry;
	let a = buildConversationContext({
		adapter: e.origin?.adapter ?? { kind: `channel` },
		auth: e.auth,
		channelName: e.origin?.channelName
	}, resolveInstrumentationEnvironment());
	let o = r.hooks.forTrace?.({
		agentName: e.agentName,
		...a
	}) ?? r.hooks;
	let s = instrumentationScope({
		runId: e.callId,
		attempt: 0,
		channelAudience: a.audience,
		functionId: e.agentName,
		rootSessionId: e.sessionId,
		sessionId: e.sessionId,
		traceSessionId: e.sessionId
	}, 0);
	let c = function(e, t, n) {
		let r = e.capturesInputs ?? e.capturesContent;
		let i = e.capturesOutputs ?? e.capturesContent;
		let a = toolCallIdempotencyKey(t, n.callId, 0);
		return { async run(o, s) {
			let c;
			let l;
			let u = {
				async executing(e) {
					if (s?.recordInputs) {
						let t = p(e);
						t !== void 0 && s.span.setAttribute(`gen_ai.tool.call.arguments`, t);
					}
				},
				async executed(e) {
					c = e.durationMs, s?.span.setAttribute(`gen_ai.execute_tool.duration`, c / 1e3);
				},
				failedWith(e) {
					l = e, s?.failedWith(e);
				}
			};
			await e.publish({
				capability: {
					kind: `tool`,
					name: n.toolName
				},
				callId: n.callId,
				frameworkTool: !1,
				idempotencyKey: a,
				input: r ? n.input : void 0,
				scope: t,
				toolName: n.toolName,
				type: `call.requested`
			});
			let d;
			try {
				d = await o(u);
			} catch (n) {
				throw await e.publish({
					durationMs: c,
					error: i ? n : void 0,
					idempotencyKey: a,
					outcome: `failed`,
					scope: t,
					type: `call.settled`
				}), n;
			}
			return await e.publish({
				durationMs: c,
				idempotencyKey: a,
				outcome: d.outcome,
				scope: t,
				type: `call.settled`,
				reason: d.outcome === `rejected` ? d.reason : void 0,
				cause: d.outcome === `rejected` ? d.cause : void 0,
				error: i && d.outcome === `failed` ? l ?? d.error : void 0,
				output: i && d.outcome === `completed` ? d.output : void 0
			}), d;
		} };
	}(o, s, e);
	let l = r.otelSettings;
	if (l === void 0) return await c.run(n, void 0);
	let u = resolveTracePolicy(l.tracePolicy, {
		agentName: e.agentName,
		...a
	}, (e) => log$1.warn(`tracePolicy threw; dropping the tool call's trace`, { error: formatError(e) }));
	if (u.action === `drop`) {
		let e = i.suppressed;
		return await (e === void 0 ? c.run(n, void 0) : e(() => c.run(n, void 0)));
	}
	let d = applyLiveDeliveryAudienceCeiling(u, a.audience, void 0, a.environment);
	let f = d.action === `record` && d.recordInputs;
	let p$1 = d.action === `record` && d.recordOutputs;
	let m = `execute_tool ${e.toolName}`;
	let h = withOperationTraceContext(withChannelAudience(t, a.audience), s);
	let g = {
		"agent.tool.is_framework": !1,
		"gen_ai.agent.name": e.agentName,
		"gen_ai.operation.name": `execute_tool`,
		"gen_ai.tool.call.id": e.callId,
		"gen_ai.tool.name": e.toolName,
		"gen_ai.tool.type": `function`,
		["eve.tool.invocation"]: "direct",
		"operation.name": `execute_tool`,
		"resource.name": m,
		"agent.run.id": e.sessionId,
		"agent.trace.schema.version": 4,
		"gen_ai.conversation.id": operationConversationId({ sessionId: e.sessionId })
	};
	e.origin !== void 0 && (g[`eve.channel.kind`] = a.channel.kind, g[`eve.channel.name`] = e.origin.channelName);
	let _ = i.startSpan({
		type: `tool`,
		operationId: e.callId,
		name: m,
		kind: `INTERNAL`,
		attributes: g
	}, { context: h });
	let v = {
		emit: !0,
		recordInputs: f,
		recordOutputs: p$1
	};
	let y = markAgentTraceContext(D(h, p$1));
	let b = le({
		serializer: MCP_SERIALIZER,
		...v,
		write: (e) => function(e, t) {
			for (let [n, r] of Object.entries(t)) r !== void 0 && e.setAttribute(n, r);
		}(_, e),
		error: (e, t) => _.fail(p$1 ? e : void 0, t)
	});
	let x;
	let S = {
		failedWith: (e) => {
			x = { error: e };
		},
		recordInputs: f,
		span: _
	};
	try {
		let e = await i.run({
			type: `tool`,
			reference: _.reference,
			capture: v,
			mcp: b
		}, () => c.run(n, S), y);
		if (_.setAttribute(`eve.tool.outcome`, e.outcome), e.outcome === `completed` && p$1) {
			let t = p(e.output);
			t !== void 0 && _.setAttribute(`gen_ai.tool.call.result`, t);
		}
		return e.outcome === `failed` && e.error.code === `INVALID_INPUT` ? _.fail(void 0, `invalid-input`) : e.outcome === `failed` && _.fail(p$1 ? x?.error : void 0, x === void 0 ? e.outcome : void 0), e;
	} catch (e) {
		throw _.fail(p$1 ? e : void 0), e;
	} finally {
		_.end();
	}
}
const silentObserver = {
	executed: async () => {},
	executing: async () => {},
	failedWith: () => {}
};
const log = createLogger(`invoke-tool`);
async function invokeTool(e, t, n, r) {
	let i = `call_${createUlid()}`;
	let a = `call_session_${createUlid()}`;
	return await withInvokeToolSpan({
		agentName: e.agentName,
		auth: r.auth,
		callId: i,
		input: n,
		origin: e.origin,
		sessionId: a,
		toolName: t
	}, async (o) => {
		let s = e.manifest.tools.find((e) => e.name === t);
		let c = e.tools.get(t);
		if (s === void 0 || c === void 0) return failed(`The agent has no tool named "${t}".`);
		let l = function(e, t) {
			if (!isInvocableCompiledTool(e, t)) return compiledToolOwner(e, t).kind === `framework` ? `it is a framework tool, which needs a conversation` : t.behavior?.handling === void 0 ? `it has no server-side execute` : `the harness or the model provider runs it, not its execute`;
		}(e.manifest, s) ?? (c.execute === void 0 ? `it has no server-side execute` : void 0);
		if (l !== void 0) return failed(`Tool "${t}" cannot be invoked outside a conversation: ${l}.`);
		let u = r.key;
		let d = u === void 0 ? void 0 : validateToolSessionKey(u);
		if (d !== void 0) return failed(d, `INVALID_INPUT`);
		if (u !== void 0 && isAnonymousPrincipal(r.auth)) return {
			reason: `Tool sessions need an authenticated caller: an anonymous caller cannot send a key. Call without a key for a one-off session.`,
			outcome: `rejected`
		};
		let f = u === void 0 ? a : deriveToolSessionId({
			current: r.auth,
			forwardedBy: r.forwardedBy,
			key: u,
			servedAgent: e.compiledArtifactsSource?.agentId
		});
		return await runInvocation({
			callId: i,
			definition: c,
			input: n,
			name: t,
			observer: o,
			options: r,
			runtime: e,
			sessionId: f
		});
	});
}
async function runInvocation(e) {
	var t, n;
	let { callId: r, definition: i, name: a, observer: o, options: s, runtime: c, sessionId: l } = e;
	let u = await checkToolCallInput(i, e.input, r);
	if (u.kind === `threw`) return o.failedWith(u.error), failedFromError(u.error, a, `input validation failed`);
	if (u.kind === `invalid`) return failed(u.message, `INVALID_INPUT`);
	let d = s.key !== void 0;
	let f = await callSandbox(c, l, d);
	let p = (t = {
		auth: s.auth,
		initiator: s.initiator ?? s.auth,
		callId: r,
		callbackBaseUrl: c.callbackBaseUrl,
		sessionId: l
	}, (n = new ContextContainer()).set(AuthKey, t.auth), n.set(InitiatorAuthKey, t.initiator), n.set(SessionIdKey, t.sessionId), n.setVirtualContext(SessionKey, {
		auth: {
			current: t.auth,
			initiator: t.initiator
		},
		sessionId: t.sessionId,
		turn: {
			id: t.callId,
			sequence: 0
		}
	}), n.set(CallbackBaseUrlKey, t.callbackBaseUrl.replace(/\/$/, ``)), n.setVirtualContext(AuthorizationHookKey, `invoke-tool:${t.callId}`), n);
	p.setVirtualContext(SandboxKey, f.access), c.agent !== void 0 && p.setVirtualContext(SessionAgentKey, c.agent);
	try {
		return await contextStorage.run(p, () => runCall({
			callId: r,
			ctx: p,
			definition: i,
			input: u.value,
			observer: o,
			sandboxOutlivesCall: d,
			signal: s.signal
		}));
	} finally {
		await f.release().catch((e) => {
			logError(log, `failed to release a call's sandbox`, e, {
				sessionId: l,
				toolName: a
			});
		});
	}
}
async function callSandbox(e, t, n) {
	let r = await ensureSandboxAccess({
		appRoot: e.appRoot,
		compiledArtifactsSource: e.compiledArtifactsSource,
		nodeId: e.nodeId,
		ownsSandbox: !n,
		prepareSandboxes: e.prepareSandboxes,
		preparedArtifacts: e.preparedArtifacts,
		registry: e.sandboxRegistry,
		sessionId: t,
		shutdownTracking: n ? `call` : `session`,
		state: null
	});
	if (n) return {
		access: r,
		release: () => r.release()
	};
	let i = !1;
	return {
		access: {
			...r,
			get() {
				return i = !0, r.get();
			}
		},
		async release() {
			i && await r.end(`completed`);
		}
	};
}
async function runCall(e) {
	let { callId: t, definition: n, observer: r } = e;
	let i = e.signal ?? new AbortController().signal;
	let a;
	try {
		a = await decideApproval(n, {
			abortSignal: i,
			callId: t,
			input: e.input
		});
	} catch (e) {
		return r.failedWith(e), failedFromError(e, n.name, `approval policy failed`);
	}
	if (a.denied) return {
		outcome: `rejected`,
		reason: a.reason ?? `The tool "${n.name}" was denied by its approval policy.`,
		cause: { policy: `approval` }
	};
	if (a.clearance === void 0) return {
		outcome: `rejected`,
		reason: `approval-required`
	};
	requireClearance(a.clearance, t);
	let o = {
		abortSignal: i,
		ctx: e.ctx,
		messages: [],
		toolCallId: t
	};
	await r.executing(e.input);
	let s;
	let c;
	let l = !1;
	let u = performance.now();
	let elapsed = () => performance.now() - u;
	let d;
	try {
		s = await n.execute(e.input, o), isAsyncIterable(s) && (s = await lastIterated(s)), l = !0, isAuthorizationSignal(s) || (c = normalizeToolJsonOutput({
			boundary: `execute`,
			output: s,
			toolCallId: t,
			toolName: n.name
		})), d = elapsed();
	} catch (e) {
		return await r.executed({
			durationMs: elapsed(),
			error: e,
			type: `error`
		}), r.failedWith(e), l ? failedFromError(e, n.name, `tool output could not be serialized`) : isConnectionAuthorizationFailedError(e) || e instanceof ToolSessionSandboxUnsupportedError ? failed(toErrorMessage(e)) : failedFromError(e, n.name, `tool execution failed`);
	}
	if (isAuthorizationSignal(s)) return await r.executed({
		durationMs: d,
		output: modelFacingAuthorizationOutput(s),
		type: `result`
	}), {
		connections: s.challenges.map((e) => e.name),
		outcome: `rejected`,
		reason: `sign-in-required`
	};
	await r.executed({
		durationMs: d,
		output: c,
		type: `result`
	});
	try {
		return {
			modelOutput: await toolCallModelOutput(e.ctx, n, c, t, { sandboxOutlivesCall: e.sandboxOutlivesCall }),
			output: c,
			outcome: `completed`
		};
	} catch (e) {
		return r.failedWith(e), failedFromError(e, n.name, `tool output could not be serialized`);
	}
}
async function lastIterated(e) {
	let t;
	for await (let n of e) t = n;
	return t;
}
function failed(e, t = `TOOL_FAILED`) {
	return {
		outcome: `failed`,
		error: {
			code: t,
			message: e
		}
	};
}
function failedFromError(e, t, n) {
	let r = context.with(trace.deleteSpan(context.active()), () => logError(log, `invokeTool ${n}`, e, { toolName: t }));
	return {
		outcome: `failed`,
		error: {
			code: `TOOL_FAILED`,
			id: r,
			message: `Tool "${t}" failed: ${n}. The error is logged with id ${r}.`
		}
	};
}
async function invokeToolRuntimeFromAgent(e) {
	let t = e.agent.config === void 0 ? /* @__PURE__ */ new Map() : createCoreAgent(toServerCoreAgentInput(e.agent.config, e.agent.name ?? e.agent.id, void 0, void 0, e.agent.appRoot === void 0 ? void 0 : { appRoot: e.agent.appRoot })).tools;
	let n = /* @__PURE__ */ new Map();
	let r = [];
	for (let [e, i] of t) n.set(e, i), r.push({
		...i.behavior?.handling?.kind === `provider-tool` && { behavior: {
			availability: i.behavior.availability,
			handling: i.behavior.handling
		} },
		execute: i.execute,
		name: e,
		owner: i.frameworkTool ? {
			feature: `eve`,
			kind: `framework`
		} : { kind: `application` },
		sourceId: `tool:${e}`
	});
	let i = withAgentApprovalOnEntries(n, e.agent.config?.approval);
	let a = await e.agent.sandbox();
	return {
		...e.agent.appRoot !== void 0 && { appRoot: e.agent.appRoot },
		agent: e.agent,
		callbackBaseUrl: e.callbackBaseUrl,
		compiledArtifactsSource: e.compiledArtifactsSource,
		manifest: { tools: r },
		nodeId: e.agent.nodeId ?? "__root__",
		prepareSandboxes: a?.template.prepareSandboxes,
		preparedArtifacts: a?.template.preparedArtifacts,
		sandboxRegistry: a?.registry ?? { sandbox: { definition: { kind: `parent` } } },
		tools: i
	};
}
function createRouteInvokeTool(e) {
	let t;
	return async (n, r, i) => {
		let a = resolveWorkflowCallbackBaseUrl(new URL(e.requestUrl).origin);
		t ??= loadInvokeToolRuntime({
			agent: e.config.kind === `development` ? e.config.inProcess?.getAgent() : void 0,
			callbackBaseUrl: a,
			compiledArtifactsSource: e.compiledArtifactsSource
		}).catch((e) => {
			throw t = void 0, e;
		});
		return await invokeTool({
			...await t,
			agentName: e.agentName,
			origin: e.origin
		}, n, r, i);
	};
}
async function loadInvokeToolRuntime(e) {
	let t = e.agent?.source ?? await materializeCompiledArtifactsSource(e.compiledArtifactsSource);
	return await invokeToolRuntimeFromAgent({
		agent: e.agent ?? await resolveSessionAgentFromSource({ compiledArtifactsSource: t }),
		callbackBaseUrl: e.callbackBaseUrl,
		compiledArtifactsSource: t
	});
}
export { createRouteInvokeTool, loadInvokeToolRuntime };
