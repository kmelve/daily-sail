import { ROOT_CONTEXT, context, createContextKey, createTraceState } from "./opentelemetry__api2.mjs";
import { SpanKind, SpanStatusCode, trace } from "./opentelemetry__api5.mjs";
const t = {
	json: p,
	text: m,
	inputMessages: (e) => function(e, t) {
		if (!Array.isArray(e)) return;
		let n = e.flatMap((e) => {
			if (!x(e) || e.role === `system` || typeof e.role != `string`) return [];
			let n = y(e.content);
			if (n.length === 0) return [];
			let r = e.role === `user` ? t?.(e.kind) : void 0;
			return [r === void 0 ? {
				parts: n,
				role: e.role
			} : {
				kind: r,
				parts: n,
				role: e.role
			}];
		}), r = 0, i = n.length;
		for (; r < i;) {
			let e = Math.floor((r + i) / 2);
			g(n.slice(e)) === void 0 ? r = e + 1 : i = e;
		}
		if (r < n.length) {
			let e = g(n.slice(r));
			if (e !== void 0) return {
				json: e,
				omitted: r
			};
		}
		let a = function(e) {
			let t = e.at(-1);
			if (t === void 0 || typeof t.role != `string`) return;
			let n = v(t.parts), r = typeof t.kind == `string` ? {
				kind: t.kind,
				role: t.role
			} : { role: t.role };
			return _(n, (e) => [{
				...r,
				parts: [{
					content: e,
					type: `text`
				}]
			}], !0);
		}(n);
		return a === void 0 ? {
			json: `[]`,
			omitted: n.length
		} : {
			json: a,
			omitted: n.length - 1
		};
	}(e, (e) => typeof e == `string` ? e : void 0),
	instructions: function(e) {
		let t = function(e) {
			if (typeof e == `string`) return e.length === 0 ? void 0 : e;
			if (!x(e) && !Array.isArray(e)) return;
			let t = Array.isArray(e) ? e : [e], n = [];
			for (let e of t) if (x(e)) {
				if (typeof e.content == `string`) n.push(e.content);
				else if (Array.isArray(e.content)) for (let t of e.content) x(t) && t.type === `text` && typeof t.text == `string` && n.push(t.text);
			}
			let r = n.join(`

`).trim();
			return r.length === 0 ? void 0 : r;
		}(e);
		if (t !== void 0) return _(t, (e) => [{
			content: e,
			type: `text`
		}]);
	},
	toolDefinitions: function(e) {
		if (!Array.isArray(e)) return;
		let t = e.flatMap((e) => {
			if (!x(e) || typeof e.name != `string`) return [];
			let t = { name: e.name };
			return typeof e.description == `string` && (t.description = e.description), e.inputSchema !== void 0 && (t.parameters = e.inputSchema), [t];
		});
		if (t.length === 0) return;
		let n = [], r = 2;
		for (let e of t) {
			let t = h(e);
			if (t === void 0) break;
			let i = r + (n.length === 0 ? 0 : 1) + t.length;
			if (i > 256e3) break;
			n.push(t), r = i;
		}
		return `[${n.join(`,`)}]`;
	},
	outputMessages: function(e, t) {
		let n = y(e), r = t === `tool-calls` ? `tool_call` : t, i = (e) => [{
			finish_reason: r,
			parts: e,
			role: `assistant`
		}];
		return g(i(n)) ?? _(v(n), (e) => i([{
			content: e,
			type: `text`
		}]), !0);
	},
	toolResults: function(e) {
		if (e.length === 0) return;
		let t = h(e);
		if (t !== void 0 && t.length <= 256e3) return t;
		for (let t = 256e3; t >= 0; t = t >= 256 ? Math.floor(t / 2) : -1) {
			let n = h(e.map((e) => ee(e, t)));
			if (n !== void 0 && n.length <= 256e3) return n;
		}
	}
}, c = new TextEncoder(), l = new TextDecoder();
function u(e, t) {
	let n = e.slice(0, t + 1), r = c.encode(n);
	if (n.length === e.length && r.length <= t) return e;
	let i = `... [truncated]`.slice(0, t), a = Math.max(0, t - i.length);
	for (; a > 0 && (r[a] & 192) == 128;) --a;
	return l.decode(r.subarray(0, a)) + i;
}
function n(e) {
	return typeof e == `string` && e.length > 0 && e.length <= 1024 && function(e) {
		return c.encode(e).length;
	}(e) <= 1024 ? e : void 0;
}
function f(e) {
	let t = Error(u(e.message, 4096));
	return t.name = u(e.name, 128), t.stack = e.stack === void 0 ? void 0 : u(e.stack, 8192), t;
}
function p(e) {
	if (e === void 0) return;
	let t;
	try {
		t = JSON.stringify(e);
	} catch {
		return;
	}
	if (t !== void 0) return m(t);
}
function ee(e, t) {
	let n = { toolName: e.toolName };
	for (let r of [
		`input`,
		`output`,
		`error`
	]) {
		if (!(r in e)) continue;
		let i = e[r], a = typeof i == `string` ? i : h(i) ?? ``;
		n[r] = a.length <= t ? a : `${a.slice(0, t)}… [truncated]`;
	}
	return n;
}
function m(e) {
	if (e.length !== 0) return e.length <= 256e3 ? e : `${e.slice(0, 256e3)}… [truncated]`;
}
function h(e) {
	try {
		return JSON.stringify(e);
	} catch {}
}
function g(e) {
	let t = h(e);
	return t !== void 0 && t.length <= 256e3 ? t : void 0;
}
function _(e, t, n = !1) {
	if (!n && e.length <= 256e3) {
		let n = g(t(e));
		if (n !== void 0) return n;
	}
	let r = (n) => g(t(`${e.slice(0, n)}… [truncated]`)), i, a = 1, o = Math.min(e.length, 256e3);
	for (; a <= o;) {
		let e = Math.floor((a + o) / 2), t = r(e);
		t === void 0 ? o = e - 1 : (i = t, a = e + 1);
	}
	return i === void 0 ? g(t(`… [truncated]`)) : i;
}
function v(e) {
	if (!Array.isArray(e)) return ``;
	let t = ``;
	for (let n of e) {
		if (!x(n) || n.type !== `text` || typeof n.content != `string`) continue;
		let e = t.length === 0 ? `` : `
`, r = 256001 - t.length - e.length;
		if (r <= 0) break;
		t += e + n.content.slice(0, r);
	}
	return t;
}
function y(e) {
	if (typeof e == `string`) return [{
		content: e,
		type: `text`
	}];
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		let e = te(n);
		e !== void 0 && t.push(e);
	}
	return t;
}
function te(e) {
	if (x(e) && typeof e.type == `string`) switch (e.type) {
		case `text`:
		case `reasoning`: {
			let t = typeof e.text == `string` ? e.text : e.content;
			return typeof t == `string` ? {
				content: t,
				type: e.type
			} : void 0;
		}
		case `tool-call`: return {
			arguments: e.input,
			id: b(e.toolCallId) ?? b(e.callId) ?? null,
			name: e.toolName,
			type: `tool_call`
		};
		case `tool-result`: return {
			id: b(e.toolCallId) ?? b(e.callId) ?? null,
			response: ne(e.output),
			type: `tool_call_response`
		};
		case `tool-error`: return {
			id: b(e.toolCallId) ?? b(e.callId) ?? null,
			response: e.error instanceof Error ? e.error.message : e.error,
			type: `tool_call_response`
		};
		default: return { type: e.type };
	}
}
function ne(e) {
	return x(e) ? (e.type === `text` || e.type === `error-text` || e.type === `json` || e.type === `error-json`) && `value` in e ? e.value : e.type === `execution-denied` ? {
		denied: !0,
		reason: e.reason
	} : e : e;
}
function b(e) {
	return typeof e == `string` ? e : void 0;
}
function x(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function S(e, t) {
	let n = e.emit && (t?.emit ?? !0);
	return {
		emit: n,
		recordInputs: n && e.recordInputs && (t?.recordInputs ?? !0),
		recordOutputs: n && e.recordOutputs && (t?.recordOutputs ?? !0)
	};
}
const C = createContextKey(`agent.tracing.capture`);
function r() {
	return context.active().getValue(C);
}
function T(e, t) {
	return e.setValue(C, t);
}
const E = createContextKey(`agent.tracing.active-operation`), re = createContextKey(`OpenTelemetry SDK Context Key SUPPRESS_TRACING`);
function D(e, t) {
	return T(e, {
		emit: !0,
		recordInputs: t,
		recordOutputs: t
	});
}
function O(e) {
	return e.setValue(re, !0);
}
function k(e = context.active()) {
	return typeof e.getValue == `function` ? e.getValue(E) : void 0;
}
function A(e) {
	return {
		...e,
		traceState: e.tracestate === void 0 ? void 0 : createTraceState(e.tracestate)
	};
}
function j(e) {
	return {
		traceId: e.traceId,
		spanId: e.spanId,
		traceFlags: e.traceFlags,
		isRemote: e.isRemote,
		tracestate: e.traceState?.serialize()
	};
}
function M(e, t, n) {
	return e?.attributes(t, n) ?? n;
}
const ie = {
	attributes(e, t) {
		let n = t[`agent.run.id`];
		return globalThis.process?.env?.VERCEL_ENV !== void 0 && typeof n == `string` && t[`vercel.session_id`] === void 0 ? {
			...t,
			"vercel.session_id": n
		} : t;
	},
	link: (e, t) => ({ "agent.link.type": t.relationship })
}, N = /* @__PURE__ */ new WeakMap();
function P(e = {}) {
	let t = () => e.provider ?? trace.getTracerProvider(), n = e.mapping ?? ie, r = e.idGenerator;
	function a(n) {
		return e[n] ?? (async () => {
			let e = t(), r = e.getDelegate?.() ?? e, i = r[n];
			if (i === void 0) throw Error(`The tracer provider does not support ${n}.`);
			await i.call(r);
		});
	}
	function c(r, a) {
		let c = t().getTracer(e.tracerName ?? `vercel.ai.tracing`, e.tracerVersion).startSpan(r.name, {
			attributes: M(n, r, r.attributes),
			kind: r.kind === void 0 ? void 0 : SpanKind[r.kind],
			root: r.root,
			startTime: r.startTimeMs,
			links: r.links?.map((e) => ({
				context: A(e.context),
				attributes: n?.link(r, e) ?? { "agent.link.type": e.relationship }
			}))
		}, function(e, t) {
			let n = t ?? ROOT_CONTEXT;
			return e === void 0 ? n : trace.setSpan(n, trace.wrapSpanContext(A(e)));
		}(r.root ? void 0 : r.parent, a));
		return {
			reference: j(c.spanContext()),
			setAttribute(e, t) {
				for (let [i, a] of Object.entries(M(n, r, { [e]: t }))) a !== void 0 && c.setAttribute(i, a);
			},
			addEvent: (e, t, n) => {
				c.addEvent(e, t, n);
			},
			fail: (e, t) => function(e, t, n) {
				e.setAttribute(`error.type`, u(n ?? (t instanceof Error ? t.name : `_OTHER`), 128));
				let r = t !== void 0 && !(t instanceof Error);
				if (r) {
					let e = p(t), n = typeof t == `object` && t ? Reflect.get(t, `message`) : void 0, r = typeof t == `string` ? m(t) : typeof n == `string` ? m(e === void 0 ? n : `${n}
${e}`) : e;
					r !== void 0 && (t = Error(r));
				}
				if (t instanceof Error) {
					let i = f(t);
					r && n !== void 0 && (i.name = u(n, 128)), e.recordException(i), e.setStatus({
						code: SpanStatusCode.ERROR,
						message: i.message
					});
				} else e.setStatus({ code: SpanStatusCode.ERROR });
			}(c, e, t),
			setStatus: (e) => {
				c.setStatus({ code: SpanStatusCode[e] });
			},
			end: (e) => {
				c.end(e);
			}
		};
	}
	let l = {
		startSpan(e, { reference: t, context: n } = {}) {
			if (t === void 0 || r === void 0) return c(e, n);
			let i = r.withTraceId(t.traceId, () => r.withSpanId(t.spanId, () => c(e, n)));
			if (i.reference.spanId !== t.spanId || i.reference.traceId !== t.traceId) throw Error(`The tracer provider must use the telemetry's ID generator.`);
			return i;
		},
		active: () => k(),
		activeSpan(e) {
			let t = trace.getSpan(e ?? context.active());
			return t === void 0 ? void 0 : j(t.spanContext());
		},
		suppressed(e) {
			return context.with(D(O(ROOT_CONTEXT), !1), e);
		},
		run(e, t, n) {
			let r = S(e.capture, k()?.capture), i = trace.setSpan(n ?? context.active(), trace.wrapSpanContext(A(e.reference)));
			return r = S(r, i.getValue(E)?.capture), i = i.setValue(E, function(e, t) {
				let n = e.mcp;
				return {
					type: e.type,
					reference: e.reference,
					capture: t,
					memory: e.memory,
					mcp: n === void 0 ? void 0 : {
						update: (e) => n.update(e),
						error: (e, r) => n.error(t.recordOutputs ? e : void 0, r ?? (e instanceof Error ? e.name : void 0)),
						arguments: (e) => {
							t.recordInputs && n.arguments(e);
						},
						result: (e) => {
							t.recordOutputs && n.result(e);
						}
					}
				};
			}(e, r)), i = T(i, r), r.emit && e.reference.traceFlags & 1 || (i = O(i)), context.with(i, t);
		},
		samples: (t, r) => e.samplesTrace?.(t, {
			name: r.name,
			attributes: M(n, r, r.attributes)
		}) ?? !0,
		ids: r === void 0 ? void 0 : {
			traceId: (e) => r.deriveTraceId(e),
			spanId: (e) => r.deriveSpanId(e)
		},
		forceFlush: a(`forceFlush`),
		shutdown: a(`shutdown`)
	};
	return N.set(l, t), l;
}
const ae = /* @__PURE__ */ new Set([
	`agent.channel.delivery.input`,
	`agent.session.title`,
	`agent.approval.request`,
	`ai.decision.questions`,
	`ai.decision.state`,
	`ai.documents`,
	`ai.prompt`,
	`ai.prompt.messages`,
	`ai.prompt.toolChoice`,
	`ai.prompt.tools`,
	`ai.request.text`,
	`ai.value`,
	`ai.values`,
	`gen_ai.input.messages`,
	`gen_ai.memory.records`,
	`gen_ai.system_instructions`,
	`gen_ai.tool.call.arguments`,
	`gen_ai.tool.definitions`
]), oe = /* @__PURE__ */ new Set([
	`agent.approval.response`,
	`ai.decision.answers`,
	`ai.embedding`,
	`ai.embeddings`,
	`ai.ranking`,
	`ai.response.files`,
	`ai.response.object`,
	`ai.response.reasoning`,
	`ai.response.text`,
	`ai.response.toolCalls`,
	`ai.response.tool_calls`,
	`ai.response.tool_results`,
	`ai.toolCall.args`,
	`ai.toolCall.result`,
	`gen_ai.decision.results`,
	`gen_ai.output.messages`,
	`gen_ai.tool.call.result`
]), F = `agent.trace.content.input`, I = `agent.trace.content.output`;
function L(e, t) {
	return !t.recordInputs && ae.has(e) ? !0 : !t.recordOutputs && oe.has(e);
}
function se(e, t, n) {
	return e === F && t === !0 && !n.recordInputs || e === I && t === !0 && !n.recordOutputs ? !1 : t;
}
function ce(e, t) {
	let n = { ...e };
	for (let e of [F, I]) e in t && (n[e] = t[e]);
	return n;
}
function R(e, t) {
	let n = Object.keys(e);
	if (!n.some((e) => L(e, t)) && !(!t.recordInputs && e[F] === !0 || !t.recordOutputs && e[I] === !0)) return;
	let r = {};
	for (let i of n) L(i, t) || (r[i] = se(i, e[i], t));
	return r;
}
function le(e) {
	return {
		update(t) {
			t.connectionName !== void 0 && t.method !== void 0 && e.write({
				"agent.connection.name": t.connectionName,
				"mcp.method.name": t.method,
				"network.protocol.name": `http`,
				"network.transport": `tcp`,
				"mcp.protocol.version": t.protocolVersion,
				"jsonrpc.request.id": t.requestId,
				"gen_ai.operation.name": t.method === `tools/call` ? `execute_tool` : void 0,
				"gen_ai.tool.name": t.method === `tools/call` ? t.toolName : void 0
			}), t.sessionId !== void 0 && e.write({ "mcp.session.id": t.sessionId }), t.statusCode !== void 0 && e.write({ "rpc.response.status_code": t.statusCode });
		},
		error(t, n) {
			e.error(e.recordOutputs ? t : void 0, n ?? (t instanceof Error ? t.name : void 0));
		},
		arguments(t) {
			e.recordInputs && e.write({ "gen_ai.tool.call.arguments": e.serializer.json(t) });
		},
		result(t) {
			e.recordOutputs && e.write({ "gen_ai.tool.call.result": e.serializer.json(t) });
		}
	};
}
const z = {
	costUsd: `agent.usage.cost_usd`,
	inputTokens: `agent.usage.input_tokens`,
	outputTokens: `agent.usage.output_tokens`,
	cacheReadTokens: `agent.usage.cache_read_tokens`,
	cacheWriteTokens: `agent.usage.cache_write_tokens`
};
function B(e, t = e) {
	return {
		"operation.name": t,
		"resource.name": e
	};
}
function V(e) {
	return {
		"agent.framework.name": e?.name || void 0,
		"agent.framework.version": e?.version || void 0
	};
}
function H(e, t = !1) {
	return t ? {
		[z.costUsd]: e.costUsd,
		"gen_ai.usage.input_tokens": e.inputTokens,
		"gen_ai.usage.output_tokens": e.outputTokens,
		"gen_ai.usage.cache_read.input_tokens": e.inputTokenDetails?.cacheReadTokens,
		"gen_ai.usage.cache_write.input_tokens": e.inputTokenDetails?.cacheWriteTokens
	} : {
		[z.costUsd]: e.costUsd,
		[z.inputTokens]: e.inputTokens,
		[z.outputTokens]: e.outputTokens,
		[z.cacheReadTokens]: e.inputTokenDetails?.cacheReadTokens,
		[z.cacheWriteTokens]: e.inputTokenDetails?.cacheWriteTokens
	};
}
function U(e) {
	let t = {}, n = /* @__PURE__ */ new WeakSet(), r = 256;
	function i(e, a, o) {
		if (!(r <= 0 || o > 8 || a == null)) {
			if (typeof a == `string` || typeof a == `number` || typeof a == `boolean`) t[e] = a, --r;
			else if (Array.isArray(a)) a.length <= 256 && a.every((e) => typeof e == `string` || typeof e == `number` || typeof e == `boolean`) && new Set(a.map((e) => typeof e)).size === 1 && (t[e] = a, --r);
			else if (typeof a == `object` && !n.has(a)) {
				n.add(a);
				for (let t of Object.keys(a)) {
					if (r <= 0) break;
					i(`${e}.${t}`, Reflect.get(a, t), o + 1);
				}
				n.delete(a);
			}
		}
	}
	return e !== void 0 && i(`ai.settings.context`, e, 0), t;
}
const W = (e) => e === void 0 ? `invoke_agent` : `invoke_agent ${e}`, G = (e) => `chat ${e}`, K = (e) => `execute_tool ${e}`, q = (e) => `decision ${e}`, J = {
	approval: `agent.approval`,
	step: `agent.step`
}, Y = {
	toolArguments: `gen_ai.tool.call.arguments`,
	toolResult: `gen_ai.tool.call.result`,
	approvalRequest: `agent.approval.request`,
	approvalResponse: `agent.approval.response`,
	memoryRecords: `gen_ai.memory.records`,
	decisionResults: `gen_ai.decision.results`
};
function X(e, t) {
	for (let [n, r] of Object.entries(t)) r !== void 0 && e.setAttribute(n, r);
}
function Z(e) {
	return {
		"agent.turn.id": e.attempt.turnId,
		"agent.step.index": e.attempt.index,
		"agent.step.attempt": e.attempt.attempt
	};
}
function Q(e, t) {
	return R(e ?? {}, t) ?? e;
}
const ue = {
	activation: {
		parents: [],
		prepare({ options: e }, t) {
			let { identity: n, capture: r } = t;
			return {
				name: W(n.agentName),
				attributes: {
					...t.attributes,
					...V(n.framework),
					...B(W(n.agentName), `invoke_agent`),
					"agent.channel.kind": e.channel?.kind,
					"agent.session.origin": e.channel?.origin,
					"agent.name": n.agentName,
					"gen_ai.agent.name": n.agentName,
					"gen_ai.operation.name": `invoke_agent`,
					"agent.turn.id": n.turnId,
					"agent.turn.sequence": e.sequence,
					"agent.run.type": e.subagent ? `subagent` : `session`,
					"agent.parent_call.id": e.parentCallId,
					"agent.parent_run.id": e.parentRunId,
					"agent.subagent.name": e.subagentName,
					"agent.trace.content.input": r.recordInputs,
					"agent.trace.content.output": r.recordOutputs,
					...Q(e.attributes, r)
				}
			};
		},
		complete(e, t, n, r) {
			e.addEvent(`turn.started`, void 0, r.startTimeMs), (n.outcomeUnknown !== !0 || n.failed === !0) && e.addEvent(`turn.${r.outcome}`, void 0, n.endTimeMs);
		},
		redact(e, t) {
			return {
				...e,
				options: {
					...e.options,
					attributes: Q(e.options.attributes, t)
				}
			};
		}
	},
	step: {
		parents: [`activation`],
		prepare({ options: e }, t) {
			return {
				name: J.step,
				attributes: {
					...t.attributes,
					...V(t.identity.framework),
					...Z(t),
					...B(J.step, `workflow`),
					"gen_ai.operation.name": `workflow`,
					"agent.name": t.identity.agentName,
					"agent.channel.kind": e.channel?.kind === `unknown` ? void 0 : e.channel?.kind,
					"agent.session.origin": e.channel?.kind === `unknown` ? void 0 : e.channel?.origin,
					...U(e.runtimeContext)
				}
			};
		},
		complete(e, t, n) {
			e.addEvent(n.failed ? `step.failed` : `step.completed`, void 0, n.endTimeMs);
		}
	},
	model: {
		parents: [`step`, `activation`],
		prepare({ options: e }, t) {
			let n = t.capture.recordInputs && e.messages !== void 0 ? t.serializer.inputMessages(e.messages) : void 0;
			return {
				name: G(e.modelId),
				kind: `CLIENT`,
				attributes: {
					...t.attributes,
					...B(G(e.modelId), `chat`),
					"gen_ai.agent.name": t.identity.agentName,
					"gen_ai.operation.name": `chat`,
					"agent.turn.id": t.identity.turnId,
					"gen_ai.provider.name": e.provider,
					"gen_ai.request.model": e.modelId,
					...U(e.runtimeContext),
					...t.capture.recordInputs && e.messages !== void 0 ? {
						"gen_ai.input.messages": n?.json,
						"agent.input.messages.omitted": n?.omitted || void 0,
						"gen_ai.system_instructions": t.serializer.instructions(e.instructions)
					} : void 0,
					"gen_ai.tool.definitions": t.capture.recordInputs ? t.serializer.toolDefinitions(e.tools) : void 0
				}
			};
		},
		complete(e, t, n, r) {
			n.model !== void 0 && X(e, function(e, t, n) {
				let r = {
					...H(e.usage, !0),
					"gen_ai.response.id": e.responseId,
					"gen_ai.response.model": e.responseModelId,
					"gen_ai.response.finish_reasons": [e.finishReason]
				};
				if (!n) return r;
				r[`ai.response.finish_reason`] = e.finishReason;
				let i = e.content;
				if (i === void 0) return r;
				r[`gen_ai.output.messages`] = t.outputMessages(i, e.finishReason), r[`ai.response.reasoning`] = t.text(i.filter((e) => e.type === `reasoning`).map((e) => e.text).filter((e) => e.trim().length > 0).join(`
`)), r[`ai.response.text`] = t.text(i.filter((e) => e.type === `text`).map((e) => e.text).join(``));
				let a = i.filter((e) => e.type === `tool-call`).map((e) => ({
					callId: e.callId,
					input: e.input,
					toolName: e.toolName
				}));
				a.length > 0 && (r[`ai.response.tool_calls`] = t.json(a));
				let o = i.filter((e) => e.type === `tool-result` || e.type === `tool-error`).map((e) => e.type === `tool-result` ? {
					callId: e.callId,
					input: e.input,
					output: e.output,
					toolName: e.toolName
				} : {
					callId: e.callId,
					input: e.input,
					error: e.error instanceof Error ? e.error.message : e.error,
					toolName: e.toolName
				});
				return o.length > 0 && (r[`ai.response.tool_results`] = t.toolResults(o)), r;
			}(n.model, r.serializer, r.capture.recordOutputs));
		},
		redact(e, t) {
			return t.recordInputs ? e : {
				...e,
				options: {
					...e.options,
					messages: void 0,
					instructions: void 0,
					tools: void 0
				}
			};
		}
	},
	tool: {
		parents: [`step`, `tool`],
		prepare({ options: e }, t) {
			let n = e.kind === `subagent-call` || e.kind === `remote-agent-call`;
			return {
				name: K(e.name),
				kind: e.kind === `remote-agent-call` ? `CLIENT` : `INTERNAL`,
				attributes: {
					...t.attributes,
					...V(t.identity.framework),
					...Z(t),
					...B(K(e.name), `execute_tool`),
					"gen_ai.agent.name": n ? e.name : t.identity.agentName,
					"gen_ai.operation.name": `execute_tool`,
					"gen_ai.tool.call.id": e.callId,
					"gen_ai.tool.name": e.name,
					"gen_ai.tool.type": `function`,
					"agent.action.kind": e.kind,
					"agent.action.name": e.kind === void 0 ? void 0 : e.name,
					"agent.invocation.role": n ? `caller` : void 0,
					...function(e, t) {
						return { [Y.toolArguments]: t.capture.recordInputs ? t.serializer.json(e) : void 0 };
					}(e.arguments, t)
				}
			};
		},
		complete(e, t, n, r) {
			n.outcome !== void 0 && X(e, { "agent.action.outcome": n.outcome }), r.capture.recordOutputs && X(e, { [Y.toolResult]: r.serializer.json(n.output) });
		},
		redact(e, t) {
			return t.recordInputs ? e : {
				...e,
				options: {
					...e.options,
					arguments: void 0
				}
			};
		}
	},
	approval: {
		parents: [`tool`, `activation`],
		prepare({ options: e }, t) {
			return {
				name: J.approval,
				attributes: {
					...t.attributes,
					...V(t.identity.framework),
					...e.callId === void 0 ? { "agent.turn.id": t.attempt.turnId } : Z(t),
					...B(J.approval, `workflow`),
					"agent.name": t.identity.agentName,
					"gen_ai.agent.name": t.identity.agentName,
					"gen_ai.operation.name": `workflow`,
					"gen_ai.tool.call.id": e.callId,
					"agent.action.name": e.toolName,
					"agent.approval.kind": e.kind ?? `tool-approval`,
					"agent.connection.name": e.connectionName,
					"agent.approval.request_id": e.requestId,
					[Y.approvalRequest]: t.capture.recordInputs ? t.serializer.json(e.request) : void 0
				}
			};
		},
		complete(e, t, n, r) {
			r.capture.recordOutputs && X(e, { [Y.approvalResponse]: r.serializer.json(n.response) });
		},
		redact(e, t) {
			return t.recordInputs ? e : {
				...e,
				options: {
					...e.options,
					request: void 0
				}
			};
		}
	},
	decision: {
		parents: [
			`activation`,
			`step`,
			`tool`
		],
		prepare({ options: e }, t) {
			let n = t.identity.runId !== ``;
			return {
				name: q(e.modelId),
				kind: `CLIENT`,
				attributes: {
					...n ? t.attributes : void 0,
					...B(q(e.modelId), `decision`),
					"agent.turn.id": n && t.identity.turnId || void 0,
					"agent.decision.purpose": e.purpose,
					"gen_ai.agent.name": t.identity.agentName,
					"gen_ai.operation.name": `decision`,
					"gen_ai.provider.name": e.provider,
					"gen_ai.request.model": e.modelId
				}
			};
		},
		complete(e, t, n, r) {
			r.capture.recordOutputs && Array.isArray(n.output) && n.output.length && X(e, { [Y.decisionResults]: r.serializer.json(n.output) });
		}
	},
	memory: {
		parents: [
			`activation`,
			`step`,
			`tool`
		],
		prepare({ options: e }, t) {
			return {
				name: e.operation,
				kind: `CLIENT`,
				attributes: {
					...t.attributes,
					...B(e.operation),
					"gen_ai.operation.name": e.operation,
					"gen_ai.memory.store.id": e.storeId,
					"agent.memory.phase": e.phase,
					"agent.memory.slot": e.slot,
					"agent.turn.id": t.identity.turnId
				}
			};
		},
		complete(e, t, n, r) {
			n.recordCount !== void 0 && X(e, { "gen_ai.memory.record.count": n.recordCount }), r.capture.recordInputs && X(e, { [Y.memoryRecords]: r.serializer.json(n.records) });
		}
	}
};
function $(e) {
	return ue[e.type];
}
function de(e) {
	return $(e).parents;
}
function et(e, t) {
	var n;
	let r = {
		identity: e.identity,
		attributes: (n = e.identity, {
			"agent.run.id": n.runId,
			"agent.trace.schema.version": 4,
			"gen_ai.conversation.id": n.conversationId
		}),
		attempt: {
			turnId: e.identity.turnId,
			index: e.attempt?.index ?? 0,
			attempt: e.attempt?.attempt ?? 0
		},
		capture: e.capture,
		serializer: t
	};
	return {
		type: e.data.type,
		operationId: e.key,
		kind: `INTERNAL`,
		...$(e.data).prepare(e.data, r),
		parent: e.parent,
		root: e.data.type === `activation` && e.parent === void 0,
		startTimeMs: e.startTimeMs,
		links: e.links
	};
}
function tt(e, t, n, r, i, a) {
	let o = n.outcome ?? (n.failed ? `failed` : `completed`), s = n.outcomeUnknown !== !0 || n.failed === !0;
	(t.type === `activation` || t.type === `approval`) && s && X(e, { [t.type === `activation` ? `agent.turn.outcome` : `agent.approval.outcome`]: o }), n.usage !== void 0 && X(e, H(n.usage, t.type === `activation` || t.type === `model` || t.type === `decision`)), $(t).complete?.(e, t, n, {
		capture: r,
		startTimeMs: i,
		serializer: a,
		outcome: o
	}), n.failed && e.fail(n.error, n.errorCode);
}
function nt(e, t) {
	return t.emit || (t = {
		emit: !1,
		recordInputs: !1,
		recordOutputs: !1
	}), $(e).redact?.(e, t) ?? e;
}
export { D, H, P, R, S, T, W, X, ce, de, et, f, k, le, n, nt, p, r, t, tt, u };
