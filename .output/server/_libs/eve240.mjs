import { contextStorage } from "./eve6.mjs";
import { ConversationIdKey } from "./eve4.mjs";
import { actionIdempotencyKey, applyPrincipalTraceDecision, attemptIdempotencyKey, createInstrumentationHooks, traceStepIndex } from "./eve24.mjs";
import { registerInstrumentationRuntime } from "./eve23.mjs";
import { LY, installProviderOnlyInstrumentationRuntime, settleInstrumentationOperations } from "./eve192.mjs";
import { resolveInstrumentationEnvironment } from "./eve80.mjs";
import { ContextAgentTraceStateStore, eveOutputMapping } from "./eve38.mjs";
import { ROOT_CONTEXT, context } from "./opentelemetry__api2.mjs";
import { SpanKind, trace } from "./opentelemetry__api5.mjs";
import { isTurnCancellation } from "./eve29.mjs";
import { normalizeChannelAudience } from "./eve27.mjs";
import { applySpanAttributeRedactor, hasConversationRelease, markSpanInPlaceRedacted, setActiveSpanAttributeRedactor, withChannelAudience, withSpanAttributeRedactor } from "./eve117.mjs";
import { connectionAuthorizationAttributes } from "./eve209.mjs";
import { checkpointContent, createAgentMemoryInstrumentation, createEveCapturePolicy, createEveTracing, eveTurnIdentity, gatewayCostAttributes, gatewayRoutingAttributes, readGatewayCostData } from "./eve157.mjs";
import { P, W, p } from "./eve20.mjs";
import { isSampledTrace, readInstrumentationDecision, resolveTracePolicy, resolveTracePolicyDecision } from "./eve28.mjs";
import { enteredView } from "./eve35.mjs";
import { normalizeInstrumentationChannelKind } from "./eve48.mjs";
import { callTurn } from "./eve32.mjs";
import { conversationIdFromContext, traceSessionIdFromContext, traceSessionIdOf, withOperationTraceContext } from "./eve141.mjs";
import { coreHost, registerCoreHost } from "./eve18.mjs";
import { eveLoggingTelemetrySink } from "./eve118.mjs";
import { isUserMessageKind } from "./eve60.mjs";
import { isObject } from "./eve19.mjs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { metrics } from "./opentelemetry__api4.mjs";
import { propagation } from "./opentelemetry__api3.mjs";
import { g } from "./eve22.mjs";
import { eveGlobal } from "./eve.mjs";
import { readConversationId } from "./eve137.mjs";
async function resumeTool(e, t) {
	return (await e.resume({
		identity: eveTurnIdentity(t),
		context: withChannelAudience(ROOT_CONTEXT, t.channelAudience)
	}))?.findTool(t.callId);
}
function createAgentToolInstrumentation(e) {
	let t = /* @__PURE__ */ new Map();
	async function stateFor(t, n, r) {
		let i = await e.stateStore.get(`action`, actionIdempotencyKey(t, n, r));
		return i === void 0 ? (await e.stateStore.entries(`action`)).find(([, e]) => e.sessionId === t && e.callId === r)?.[1] : i;
	}
	async function ownerTool(t, n, r) {
		let i = await stateFor(t, n, r);
		return i === void 0 ? void 0 : await resumeTool(e.tracing, i);
	}
	async function reenter(t, n) {
		let r = await e.tracing.resume({
			identity: eveTurnIdentity(t),
			context: withChannelAudience(ROOT_CONTEXT, t.channelAudience)
		});
		if (r?.findTool(t.callId) === void 0) return;
		if (t.ownerCallId !== void 0) return r.findTool(t.callId);
		let i = r.findAttempt({
			stepIndex: t.stepIndex,
			attempt: t.attemptIndex
		});
		return i === void 0 ? r.findTool(t.callId) : i.tool(n);
	}
	async function settleExecution(n, r) {
		let i = n.terminal;
		i !== void 0 && (t.delete(n.idempotencyKey), i.failed ? n.tool.recordError(i.error) : i.durationMs !== void 0 && n.tool.attributes({ "gen_ai.execute_tool.duration": i.durationMs / 1e3 }), await e.stateStore.set(`action`, n.idempotencyKey, {
			...r,
			toolEndTimeMs: i.completedAtMs
		}));
	}
	async function executionFor(n, r) {
		if (n.scope.turnId === void 0) return;
		let i = ((e, t) => actionIdempotencyKey(e.sessionId, e.turnId, t))({
			sessionId: n.scope.sessionId,
			turnId: n.scope.turnId
		}, n.callId);
		let a = t.get(i);
		if (a !== void 0) return a;
		let o = await stateFor(n.scope.sessionId, n.scope.turnId, n.callId);
		let s = {
			callId: n.callId,
			name: n.toolName,
			arguments: e.recordInputs && r.recordInputs ? n.input : void 0,
			startTimeMs: n.startedAtMs
		};
		let c = o === void 0 ? await e.stepFor(n.scope)?.tool(s) : await reenter(o, s);
		if (c === void 0 || t.size >= 1e4) return;
		let l = {
			attemptId: attemptIdempotencyKey(n.scope),
			idempotencyKey: i,
			tool: c
		};
		return t.set(i, l), l;
	}
	async function finishExecution(t, n) {
		t.terminal = n;
		let r = t.idempotencyKey;
		let i = await e.stateStore.get(`action`, r);
		i !== void 0 && await settleExecution(t, i);
	}
	return {
		stateFor,
		async contextFor(e, t, n) {
			let r = await stateFor(e, t, n);
			return r === void 0 ? void 0 : {
				context: withChannelAudience(trace.setSpan(ROOT_CONTEXT, trace.wrapSpanContext(r.context)), r.channelAudience),
				spanContext: r.context
			};
		},
		async deleteForSession(t) {
			for (let n of [`action`, `anchor`]) for (let [r, i] of await e.stateStore.entries(n)) i.sessionId === t && await e.stateStore.delete(n, r);
		},
		async forgetAttempt(t) {
			for (let [n, r] of await e.stateStore.entries(`action`)) r.attemptId === attemptIdempotencyKey(t) && await e.stateStore.delete(`action`, n);
		},
		async drain(n, r) {
			for (let [i, a] of t) {
				if (a.attemptId !== n || (t.delete(i), await e.stateStore.get(`action`, i) !== void 0)) continue;
				let o = a.terminal;
				r === void 0 ? (o?.durationMs !== void 0 && !o.failed && a.tool.attributes({ "gen_ai.execute_tool.duration": o.durationMs / 1e3 }), await a.tool.complete({
					failed: o?.failed,
					error: o?.error,
					output: o?.output,
					endTimeMs: o?.completedAtMs
				})) : await a.tool.complete(r);
			}
		},
		async runInContext(t, n, r, i) {
			if (t.callId === void 0 || t.toolName === void 0) return i();
			let a = await executionFor({
				...t,
				callId: t.callId,
				toolName: t.toolName
			}, r);
			if (a === void 0 || a.tool.finished) return i();
			a.tool.attributes({ "agent.tool.is_framework": t.frameworkTool === !0 });
			let o = t.startedAtMs ?? Date.now();
			try {
				let i = await a.tool.run(n, r);
				let s = t.completedAtMs ?? Date.now();
				return await finishExecution(a, {
					completedAtMs: s,
					durationMs: s - o,
					failed: t.failed === !0,
					output: e.recordOutputs && r.recordOutputs ? i : void 0
				}), i;
			} catch (e) {
				let t = connectionAuthorizationAttributes(e);
				t !== void 0 && a.tool.attributes(t);
				let n = !isTurnCancellation(e);
				throw await finishExecution(a, {
					completedAtMs: Date.now(),
					failed: n,
					error: n && r.recordOutputs ? e : void 0
				}), e;
			}
		},
		events: {
			"call.requested": async function(n) {
				let r = traceStepIndex(n.scope);
				if (n.scope.turnId === void 0 || r === void 0) return;
				let i = await e.stateStore.get(`action`, n.idempotencyKey);
				if (i === void 0) {
					let a = n.ownerCallId === void 0 ? await e.attemptFor(n.scope) : await ownerTool(n.scope.sessionId, n.scope.turnId, n.ownerCallId);
					if (a === void 0 || a.finished) return;
					let o = await a.tool({
						callId: n.callId,
						name: n.toolName,
						kind: n.capability.kind === `agent` ? n.capability.remote ? `remote-agent-call` : `subagent-call` : n.capability.kind === `skill` ? `load-skill` : `tool-call`,
						arguments: e.recordInputs ? n.input : void 0,
						startTimeMs: n.startedAtMs
					});
					o.attributes({ "agent.tool.is_framework": n.frameworkTool === !0 }), i = {
						attemptId: attemptIdempotencyKey(n.scope),
						attemptIndex: n.scope.attempt,
						callId: n.callId,
						channelAudience: normalizeChannelAudience(n.scope.channelAudience),
						context: {
							...o.reference,
							isRemote: !1
						},
						...n.ownerCallId !== void 0 && { ownerCallId: n.ownerCallId },
						rootSessionId: n.scope.rootSessionId,
						sessionId: n.scope.sessionId,
						stepIndex: r,
						turnId: n.scope.turnId
					}, await e.stateStore.set(`action`, n.idempotencyKey, i);
					let s = t.get(n.idempotencyKey);
					s !== void 0 && await settleExecution(s, i);
				}
				n.capability.kind === `agent` && await e.stateStore.set(`anchor`, n.idempotencyKey, i);
			},
			"call.settled": async function(t) {
				let n = await e.stateStore.get(`action`, t.idempotencyKey);
				if (n !== void 0) try {
					let r = await resumeTool(e.tracing, n);
					let i = t.outcome !== `completed`;
					t.taskId !== void 0 && r?.attributes({ "agent.task.id": t.taskId }), await r?.complete({
						outcome: t.outcome === `interrupted` ? `cancelled` : t.outcome,
						failed: i,
						errorType: i ? t.errorCode : void 0,
						error: i ? t.error : void 0,
						output: e.recordOutputs && !i ? t.output : void 0,
						usage: t.usage,
						endTimeMs: t.acceptedAtMs ?? n.toolEndTimeMs
					});
				} finally {
					await e.stateStore.delete(`action`, t.idempotencyKey);
				}
			}
		}
	};
}
function createAgentApprovalInstrumentation(e) {
	async function toolFor(t, n, r) {
		let i = await e.actionStateFor(t, n, r);
		return i === void 0 ? void 0 : resumeTool(e.tracing, i);
	}
	return {
		"interaction.opened": async function(t, n) {
			let { call: r, scope: i } = t;
			if (i.turnId === void 0 || n.state.get() !== void 0) return;
			let a = {
				connectionName: t.signIn?.name,
				kind: APPROVAL_KINDS[t.kind] ?? t.kind,
				request: t.request,
				requestId: t.interactionId
			};
			let o = r === void 0 ? void 0 : await toolFor(i.sessionId, i.turnId, r.callId);
			if (await (o ?? await e.turnFor(i.sessionId, i.turnId))?.approval(a) === void 0) return;
			let s = {
				sessionId: i.sessionId,
				turnId: i.turnId
			};
			n.state.set(o === void 0 || r === void 0 ? s : {
				...s,
				callId: r.callId
			});
		},
		"interaction.settled": async function(t, n) {
			let r = n.state.get();
			if (typeof r != `object` || !r || Array.isArray(r)) return;
			let { callId: i, sessionId: a, turnId: o } = r;
			if (typeof a != `string` || typeof o != `string`) return;
			let s = typeof i == `string` ? await toolFor(a, o, i) : void 0;
			let c = typeof i == `string` ? s?.findApproval(t.interactionId) : (await e.turnFor(a, o))?.findApproval(t.interactionId);
			c !== void 0 && (t.responder !== void 0 && (c.attributes({
				"agent.approval.responder.type": t.responder.type,
				"agent.approval.responder.id": t.responder.id
			}), t.kind === `approval` && t.outcome === `accepted` && s?.attributes({
				"agent.tool.approver.type": t.responder.type,
				"agent.tool.approver.id": t.responder.id
			})), t.kind === `sign-in` && t.outcome === `failed` && t.reason !== void 0 && c.attributes({ "agent.connection.authorization.reason": t.reason }), t.outcome === `failed` ? await c.fail(t.error) : await c.complete({
				outcome: APPROVAL_OUTCOMES[t.outcome] ?? `invalid`,
				response: t.answer
			}));
		}
	};
}
const APPROVAL_KINDS = { approval: `tool-approval` };
const APPROVAL_OUTCOMES = {
	abandoned: `cancelled`,
	accepted: `approved`,
	declined: `denied`,
	expired: `cancelled`,
	interrupted: `cancelled`,
	withdrawn: `ignored`
};
function createAgentChannelDeliveryInstrumentation(e) {
	return { async "delivery.consumed"(t) {
		if (t.turnId === void 0) return;
		let n = contextStorage.getStore();
		(n === void 0 || enteredView(n)?.deliveries[t.deliveryId]?.parts?.length !== 0) && await e.stateStore.update(`turn`, JSON.stringify([t.sessionId, t.turnId]), (n) => !isSampledTrace(n.context) || n.consumedDeliveryId === null ? n : n.consumedDeliveryId !== void 0 && n.consumedDeliveryId !== t.deliveryId ? {
			...n,
			channelDelivery: void 0,
			consumedDeliveryId: null
		} : {
			...n,
			consumedDeliveryId: t.deliveryId,
			channelDelivery: t.delivery === void 0 ? void 0 : {
				...t.delivery,
				inputAttribute: e.recordInputs ? p(t.input) : void 0
			}
		});
	} };
}
function eveActivationMetadata(e) {
	let { session: t, turn: n, sessionId: r } = e;
	let i = n.parentLineage ?? t?.parentLineage;
	let a = i === void 0 || n.traceSessionId === r;
	let o = n.channelDelivery;
	let s = o?.channelKind ?? (a ? t?.channelKind ?? (t?.channelType === void 0 ? void 0 : normalizeInstrumentationChannelKind(t.channelType)) : void 0);
	return {
		sequence: n.sequence,
		lineage: i === void 0 ? void 0 : {
			agentName: n.subagentName,
			parentCallId: i.callId,
			parentRunId: i.sessionId
		},
		channel: {
			kind: s,
			origin: !a || s === void 0 ? void 0 : t?.scheduleId === void 0 ? `channel` : `schedule`
		},
		attributes: {
			"agent.channel.audience": t?.channelAudience,
			"agent.session.title": a && t?.decision?.action === `record` && t.decision.recordInputs ? t.title : void 0,
			"agent.schedule.id": i === void 0 ? t?.scheduleId : void 0,
			"agent.principal.current.type": n.currentPrincipal?.type,
			"agent.principal.current.id": n.currentPrincipal && `id` in n.currentPrincipal ? n.currentPrincipal.id : void 0,
			"agent.principal.initiator.type": n.initiatorPrincipal?.type,
			"agent.principal.initiator.id": n.initiatorPrincipal && `id` in n.initiatorPrincipal ? n.initiatorPrincipal.id : void 0,
			"agent.channel.name": o?.channelName,
			"agent.channel.delivery.id": o?.deliveryId,
			"agent.channel.request.id": o?.requestId,
			"agent.channel.delivery.input": o?.inputAttribute === void 0 ? void 0 : JSON.stringify(checkpointContent(o.inputAttribute))
		}
	};
}
function createEveSessionTracing(e) {
	let ensureSessionContext = async (t) => {
		let n = await e.stateStore.get(`session`, t.sessionId);
		if (n === void 0) {
			let r = normalizeChannelAudience(t.channelAudience);
			let i = function(e, t, n, r) {
				let i = {
					audience: t,
					environment: n
				};
				return e.parentTraceContext !== void 0 && !isSampledTrace(e.parentTraceContext) ? { action: `drop` } : e.traceSeed?.decision === void 0 ? e.traceSeed === void 0 ? e.parentTraceContext === void 0 ? e.agentName === void 0 ? r === void 0 ? resolveTracePolicyDecision(!0, i) : { action: `drop` } : resolveTracePolicy(r, {
					agentName: e.agentName,
					audience: t,
					channel: { kind: normalizeInstrumentationChannelKind(e.channelKind ?? e.channelType) },
					environment: n,
					principalType: `unknown`
				}) : resolveTracePolicyDecision(isSampledTrace(e.parentTraceContext), i) : resolveTracePolicyDecision(isSampledTrace(e.traceSeed), i) : readInstrumentationDecision(e.traceSeed.decision) ?? { action: `drop` };
			}(t, r, e.environment, e.tracePolicy);
			n = {
				agentName: t.agentName,
				channelAudience: r,
				channelKind: t.channelKind,
				channelType: t.channelType,
				decision: i,
				context: function(e, t, n) {
					let r = t.traceSeed;
					if (r !== void 0) return {
						...adoptedSpanContext(r),
						traceFlags: n.action === `drop` ? 0 : r.traceFlags
					};
					let i = `session:${t.sessionId}`;
					let a = t.parentTraceContext;
					return {
						traceId: a !== void 0 && !(`isRemote` in a && a.isRemote === !0) ? a.traceId : e.idGenerator.deriveTraceId(i),
						spanId: e.idGenerator.deriveSpanId(i),
						traceFlags: +(n.action === `record`)
					};
				}(e, t, i),
				parentLineage: t.parentLineage,
				rootSessionId: t.rootSessionId,
				traceSessionId: traceSessionIdOf(t),
				scheduleId: t.scheduleId,
				title: t.title
			}, await e.stateStore.set(`session`, t.sessionId, n);
		}
		return n;
	};
	let prepareSessionTrace = async (e) => {
		let t = await ensureSessionContext(e);
		return portableSpanContext(t.context, t.decision);
	};
	let turnKey = (e, t) => JSON.stringify([e, t]);
	async function readTurnTraceContext(t, n) {
		return (await e.stateStore.get(`turn`, turnKey(t, n)))?.context;
	}
	async function turnFor(t, n, r) {
		let i = await e.stateStore.get(`turn`, turnKey(t, n));
		if (i === void 0 || !isSampledTrace(i.context)) return;
		let a = await e.stateStore.get(`session`, t);
		return e.tracing.resume({
			identity: eveTurnIdentity({
				sessionId: t,
				rootSessionId: i.rootSessionId,
				turnId: n
			}),
			context: withOperationTraceContext(r ?? withChannelAudience(ROOT_CONTEXT, a?.channelAudience), {
				sessionId: t,
				...i
			})
		});
	}
	async function endTurn(t, n, r, i) {
		let a = await e.stateStore.get(`turn`, turnKey(t, n));
		if (a === void 0) return;
		let o = await e.stateStore.get(`session`, t);
		let s = await turnFor(t, n);
		if (s !== void 0) {
			let e = eveActivationMetadata({
				session: o,
				turn: a,
				sessionId: t
			});
			let n = r?.steps ?? a.steps ?? i?.steps;
			let c = r?.toolCalls ?? a.toolCalls ?? i?.toolCalls;
			if (s.attributes({
				...e.attributes,
				...n !== void 0 && { "eve.turn.steps": n },
				...c !== void 0 && { "eve.turn.tool_calls": c }
			}), s.links(activationLinks(a) ?? []), r === void 0) await s.complete({ outcomeUnknown: !0 });
			else if (r.outcome === `failed`) {
				let e = r.error;
				await s.complete({
					outcome: `failed`,
					failed: !0,
					error: e,
					errorType: r.errorCode ?? (e instanceof Error ? e.name : void 0)
				});
			} else await s.complete({ outcome: r.outcome });
		}
		await e.stateStore.delete(`turn`, turnKey(t, n));
	}
	return {
		ensureSessionContext,
		prepareSessionTrace,
		prepareTurnTrace: async (t) => {
			let n = await e.stateStore.get(`turn`, turnKey(t.sessionId, t.turnId));
			if (n !== void 0) {
				let r = await e.stateStore.get(`session`, t.sessionId);
				return portableSpanContext(n.context, r?.decision);
			}
			let r = await ensureSessionContext(t);
			let i = t.sequence === 0;
			let a = i ? t.parentTraceContext : void 0;
			let o = r.decision?.action === `record`;
			let s = a !== void 0 && !(`isRemote` in a && a.isRemote === !0);
			let c = i ? {
				...r.context,
				traceId: s ? a.traceId : r.context.traceId,
				isRemote: !1
			} : {
				traceId: e.idGenerator.deriveTraceId(`turn:${t.idempotencyKey}`),
				spanId: e.idGenerator.deriveSpanId(`turn:${t.idempotencyKey}`),
				traceFlags: +!!o,
				isRemote: !1
			};
			let l = r.agentName ?? (t.parentLineage ?? r.parentLineage)?.subagentName;
			let u = {
				agentName: l,
				caller: a === void 0 ? void 0 : adoptedSpanContext(a),
				context: c,
				currentPrincipal: applyPrincipalTraceDecision(t.currentPrincipal, r.decision),
				initiatorPrincipal: applyPrincipalTraceDecision(t.initiatorPrincipal, r.decision),
				parentLineage: t.parentLineage ?? r.parentLineage,
				rootSessionId: t.rootSessionId,
				traceSessionId: traceSessionIdOf(t),
				sequence: t.sequence,
				startTimeMs: Date.now(),
				subagentName: (t.parentLineage ?? r.parentLineage)?.subagentName
			};
			if (isSampledTrace(c)) {
				let n = await e.tracing.turn({
					...eveActivationMetadata({
						session: r,
						turn: u,
						sessionId: t.sessionId
					}),
					agentName: l,
					identity: eveTurnIdentity({
						...t,
						sessionId: t.sessionId
					}),
					framework: {
						name: `eve`,
						version: e.frameworkVersion
					},
					capture: {
						emit: !0,
						...await e.capturePolicy.forOperation(t)
					},
					reference: c,
					parent: s ? adoptedSpanContext(a) : void 0,
					links: activationLinks(u),
					startTimeMs: u.startTimeMs,
					context: function(e, t) {
						return withOperationTraceContext(withChannelAudience(ROOT_CONTEXT, e), t);
					}(r.channelAudience, t)
				});
				u = {
					...u,
					context: {
						...c,
						traceFlags: n.reference.traceFlags
					}
				};
			}
			return await e.stateStore.set(`turn`, turnKey(t.sessionId, t.turnId), u), portableSpanContext(u.context, r.decision);
		},
		readTurnTraceContext,
		turnFor,
		dropped: async function(e, t) {
			let n = await readTurnTraceContext(e, t);
			return n !== void 0 && !isSampledTrace(n);
		},
		async turnSettled(t) {
			let n = currentEnteredView();
			if (n?.session.status === `ended` && n.session.outcome === `failed` && n.session.closedAt === n.turns[t.turnId]?.closedAt) {
				if (t.steps !== void 0 || t.toolCalls !== void 0) {
					let n = await e.stateStore.get(`turn`, turnKey(t.sessionId, t.turnId));
					n !== void 0 && await e.stateStore.set(`turn`, turnKey(t.sessionId, t.turnId), {
						...n,
						...t.steps !== void 0 && { steps: t.steps },
						...t.toolCalls !== void 0 && { toolCalls: t.toolCalls }
					});
				}
			} else await endTurn(t.sessionId, t.turnId, t);
		},
		async sessionEnded(e) {
			if (e.turnId === void 0) return;
			let t = function(e, t) {
				return e === void 0 ? {} : {
					steps: Object.values(e.runs).filter((e) => `turnId` in e.owner && e.owner.turnId === t).length,
					toolCalls: Object.values(e.calls).filter((n) => callTurn(e, n) === t).length
				};
			}(currentEnteredView(), e.turnId);
			await endTurn(e.sessionId, e.turnId, e.outcome === `failed` ? {
				outcome: e.outcome,
				error: e.error,
				errorCode: e.errorCode
			} : void 0, t);
		}
	};
}
function currentEnteredView() {
	let e = contextStorage.getStore();
	return e === void 0 ? void 0 : enteredView(e);
}
function activationLinks(e) {
	let t = [];
	return e.caller?.isRemote === !0 && t.push({
		context: e.caller,
		relationship: `agent.dispatch`
	}), e.channelDelivery?.requestTraceContext !== void 0 && t.push({
		context: e.channelDelivery.requestTraceContext,
		relationship: `channel.request`
	}), t.length === 0 ? void 0 : t;
}
function portableSpanContext(e, t) {
	return {
		decision: t,
		spanId: e.spanId,
		traceFlags: e.traceFlags,
		traceId: e.traceId
	};
}
function adoptedSpanContext(e) {
	return {
		isRemote: `isRemote` in e && e.isRemote === !0,
		spanId: e.spanId,
		traceFlags: e.traceFlags,
		traceId: e.traceId
	};
}
registerCoreHost({ telemetry: eveLoggingTelemetrySink });
function createAgentOtelInstrumentation(e) {
	let t = e.environment ?? resolveInstrumentationEnvironment();
	let n = e.recordInputs ?? !1;
	let r = e.recordOutputs ?? !1;
	let i = createEveTracing(e);
	let a = createEveCapturePolicy({
		stateStore: e.stateStore,
		environment: t,
		recordInputs: n,
		recordOutputs: r
	});
	let o = /* @__PURE__ */ new Map();
	let s = /* @__PURE__ */ new Map();
	let c = createEveSessionTracing({
		...e,
		environment: t,
		tracing: i,
		capturePolicy: a
	});
	let { prepareSessionTrace: l, prepareTurnTrace: u } = c;
	async function completeOrphanedModelSpans(e) {
		for (let t of e.values()) t.finished || await t.complete({
			outcome: `completed`,
			result: {
				finishReason: `unknown`,
				usage: {}
			}
		});
	}
	async function evictStepKey(e) {
		let t = s.get(e);
		t !== void 0 && (s.delete(e), await completeOrphanedModelSpans(t.spans));
		let n = o.get(e);
		n !== void 0 && (o.delete(e), n.attempt.finished || await n.attempt.complete());
	}
	async function trackStep(e, t) {
		let n = attemptIdempotencyKey(e);
		for (o.delete(n); o.size >= 1024;) {
			let e = o.keys().next().value;
			if (e === void 0) break;
			await evictStepKey(e);
		}
		o.set(n, {
			sessionId: e.sessionId,
			turnId: e.turnId,
			attempt: t
		});
	}
	async function trackModelSpan(e, t, n) {
		let r = attemptIdempotencyKey(e);
		let i = s.get(r);
		if (i === void 0) {
			for (; s.size >= 1024;) {
				let e = s.keys().next().value;
				if (e === void 0) break;
				await evictStepKey(e);
			}
			i = {
				sessionId: e.sessionId,
				turnId: e.turnId,
				spans: /* @__PURE__ */ new Map()
			}, s.set(r, i);
		}
		for (i.spans.delete(t); i.spans.size >= 64;) {
			let e = i.spans.keys().next().value;
			if (e === void 0) break;
			let t = i.spans.get(e);
			i.spans.delete(e), t !== void 0 && !t.finished && await t.complete({
				outcome: `completed`,
				result: {
					finishReason: `unknown`,
					usage: {}
				}
			});
		}
		i.spans.set(t, n);
	}
	async function sweepTracked(e) {
		let t = /* @__PURE__ */ new Set();
		for (let [n, r] of s) e(r) && t.add(n);
		for (let [n, r] of o) e(r) && t.add(n);
		for (let e of t) await evictStepKey(e);
	}
	async function attemptFor(e) {
		let t = o.get(attemptIdempotencyKey(e))?.attempt;
		if (t !== void 0) return t;
		let n = traceStepIndex(e);
		if (e.turnId === void 0 || n === void 0) return;
		let r = await c.turnFor(e.sessionId, e.turnId, withChannelAudience(ROOT_CONTEXT, e.channelAudience));
		let i = {
			stepIndex: n,
			attempt: e.attempt
		};
		return r?.findAttempt(i) ?? (r?.finished === !1 ? r.attempt(i) : void 0);
	}
	let d = createAgentToolInstrumentation({
		tracing: i,
		attemptFor,
		stepFor: (e) => o.get(attemptIdempotencyKey(e))?.attempt,
		recordInputs: n,
		recordOutputs: r,
		stateStore: e.stateStore
	});
	let f = createAgentApprovalInstrumentation({
		tracing: i,
		actionStateFor: d.stateFor,
		turnFor: (e, t) => c.turnFor(e, t)
	});
	let p = createAgentMemoryInstrumentation({
		tracing: i,
		environment: t,
		recordInputs: n,
		recordOutputs: r,
		stateStore: e.stateStore
	});
	function turnState(t) {
		return e.stateStore.get(`turn`, JSON.stringify([t.sessionId, t.turnId]));
	}
	let onSessionStarted = async (e) => {
		await l(e);
	};
	let onTurnStarted = async (e) => {
		await u(e);
	};
	let onStepStarted = async (t) => {
		let n = traceStepIndex(t.scope);
		if (t.scope.turnId === void 0 || n === void 0) return;
		let r = await turnState({
			sessionId: t.scope.sessionId,
			turnId: t.scope.turnId
		});
		if (r === void 0 || !isSampledTrace(r.context)) return;
		let i = await e.stateStore.get(`session`, t.scope.sessionId);
		let a = await c.turnFor(t.scope.sessionId, t.scope.turnId, withChannelAudience(ROOT_CONTEXT, t.scope.channelAudience));
		if (a === void 0 || a.finished) return;
		let o = trace.getSpan(context.active())?.spanContext();
		let s = await a.attempt({
			stepIndex: n,
			attempt: t.scope.attempt,
			runtimeContext: t.runtimeContext,
			channel: eveActivationMetadata({
				session: i,
				turn: r,
				sessionId: t.scope.sessionId
			}).channel,
			links: o === void 0 || o.traceId === r.context.traceId ? void 0 : [{
				relationship: `execution.delivery`,
				context: o
			}]
		});
		a.finished ? await s.complete() : await trackStep(t.scope, s);
	};
	let onStepTerminal = async (e) => {
		let t = attemptIdempotencyKey(e.scope);
		let n = e.type === `model.retried` || e.outcome !== `completed` && e.outcome !== `cancelled` ? {
			outcome: `failed`,
			error: e.error,
			errorType: e.errorCode ?? (e.error instanceof Error ? e.error.name : void 0)
		} : void 0;
		for (let e of s.get(t)?.spans.values() ?? []) await e.complete(n ?? {
			outcome: `completed`,
			result: {
				finishReason: `unknown`,
				usage: {}
			}
		});
		s.delete(t), await d.drain(t, n);
		let r = o.get(t)?.attempt ?? await attemptFor(e.scope);
		o.delete(t), await r?.complete(n), n !== void 0 && await d.forgetAttempt(e.scope);
	};
	let onSessionEnded = async (t) => {
		await sweepTracked((e) => e.sessionId === t.sessionId), await c.sessionEnded(t), await d.deleteForSession(t.sessionId), await e.stateStore.delete(`session`, t.sessionId);
	};
	async function openTurnOf(e) {
		if (e.turnId === void 0 || traceStepIndex(e) !== void 0) return;
		let t = await turnState({
			sessionId: e.sessionId,
			turnId: e.turnId
		});
		if (t === void 0 || !isSampledTrace(t.context)) return;
		let n = await c.turnFor(e.sessionId, e.turnId, withChannelAudience(ROOT_CONTEXT, e.channelAudience));
		return n?.finished === !1 ? n : void 0;
	}
	let onModelCallStarted = async (e) => {
		let t = o.get(attemptIdempotencyKey(e.scope))?.attempt ?? await openTurnOf(e.scope);
		if (t === void 0) return;
		let r = await t.modelCall({
			provider: e.model.provider,
			modelId: e.model.modelId,
			messages: n ? e.input?.messages.map((e) => isObject(e) && e.role === `user` ? {
				...e,
				kind: isUserMessageKind(e.kind) ? e.kind : void 0
			} : e) : void 0,
			instructions: n ? e.input?.instructions : void 0,
			tools: n ? e.input?.tools : void 0,
			runtimeContext: e.runtimeContext
		}, e.idempotencyKey);
		await trackModelSpan(e.scope, e.idempotencyKey, r);
	};
	let onModelCallTerminal = async (e) => {
		let t = attemptIdempotencyKey(e.scope);
		let n = s.get(t)?.spans;
		let i = n?.get(e.idempotencyKey);
		n?.delete(e.idempotencyKey), n !== void 0 && n.size === 0 && s.delete(t);
		let a = o.get(t)?.attempt ?? i;
		if (e.outcome === `completed` && a !== void 0) {
			let t = readGatewayCostData(e.providerMetadata);
			t !== void 0 && a.attributes(gatewayCostAttributes(t)), t?.generationId !== void 0 && i !== void 0 && i !== a && i.attributes({ "gen_ai.generation.id": t.generationId });
			let n = gatewayRoutingAttributes(e.providerMetadata);
			if (n !== void 0 && a.attributes(n), i !== void 0 && e.providerToolCalls !== void 0 && e.providerToolCalls.length > 0) {
				let t = [...new Set(e.providerToolCalls.map((e) => e.toolName))];
				i.attributes({
					"eve.provider_tool_calls.count": e.providerToolCalls.length,
					"eve.provider_tool_calls.names": t
				});
			}
		}
		i !== void 0 && (e.outcome === `completed` ? await i.complete({
			outcome: `completed`,
			result: {
				...e,
				content: r ? e.content : void 0
			}
		}) : isTurnCancellation(e.error) ? await i.complete({ outcome: `cancelled` }) : e.error === void 0 && e.errorType !== void 0 ? await i.complete({
			outcome: `failed`,
			errorType: e.errorType
		}) : await i.fail(e.error));
	};
	return {
		hook: {
			events: {
				...createAgentChannelDeliveryInstrumentation({
					recordInputs: n,
					stateStore: e.stateStore
				}),
				...f,
				"model.settled": onStepTerminal,
				"model.retried": onStepTerminal,
				"model.started": onStepStarted,
				"model.call.settled": onModelCallTerminal,
				"model.call.started": onModelCallStarted,
				"session.ended": onSessionEnded,
				"session.started": onSessionStarted,
				...d.events,
				"turn.settled": async (e) => {
					await sweepTracked((t) => t.sessionId === e.sessionId && t.turnId === e.turnId), await c.turnSettled(e);
				},
				"turn.started": onTurnStarted
			},
			name: `eve.otel`,
			projectEvent: a.projectEvent,
			receivesTurnScopes: !0,
			tracePolicy: () => ({
				emit: !0,
				recordInputs: n,
				recordOutputs: r
			})
		},
		prepareSessionTrace: l,
		prepareTurnTrace: u,
		readTurnTraceContext: c.readTurnTraceContext,
		decision: i.decision,
		async runInContext(t, n) {
			if (t.type === `memory.operation`) return p.runInContext(t, n);
			let r = {
				emit: !0,
				...await a.forOperation(t.scope)
			};
			let inTurn = async () => {
				if (t.scope.turnId === void 0) return n();
				let i = await c.turnFor(t.scope.sessionId, t.scope.turnId, withChannelAudience(ROOT_CONTEXT, t.scope.channelAudience));
				if (i !== void 0 && !i.finished) return i.run(n, r);
				let { sessionId: a, turnId: o } = t.scope;
				return e.telemetry.suppressed !== void 0 && await c.dropped(a, o) ? e.telemetry.suppressed(n) : n();
			};
			if (t.type === `tool.call`) return d.runInContext(t, n, r, inTurn);
			let i = s.get(attemptIdempotencyKey(t.scope))?.spans.get(t.idempotencyKey);
			return i !== void 0 && !i.finished ? i.run(n, r) : inTurn();
		}
	};
}
const REGISTRATION_SPAN_NAME = `eve.otel.registration`;
const OTEL_GLOBAL_API_KEY = Symbol.for(`opentelemetry.js.api.1`);
const require = createRequire(import.meta.url);
function readOtelGlobalRegistry() {
	let e = globalThis[OTEL_GLOBAL_API_KEY];
	return typeof e == `object` && e ? e : void 0;
}
function hasExistingOtelGlobal(e) {
	return !!readOtelGlobalRegistry()?.[e];
}
function otelApiVersionMismatchError(e) {
	return Error(`eve could not register OpenTelemetry because another copy of \`@opentelemetry/api\` (v${e}) already initialized the process-wide OpenTelemetry global. Install \`@opentelemetry/api\` as a direct dependency of your app so eve and your instrumentation share one \`@opentelemetry/api\` version.`);
}
var RegistrationMarkerPropagator = class {
	#e = !1;
	extract(e) {
		return e;
	}
	fields() {
		return [];
	}
	inject() {
		this.#e = !0;
	}
	isInstalled() {
		return this.#e = !1, propagation.inject(context.active(), {}, { set: () => {} }), this.#e;
	}
};
var PrivateSpanFilteringProcessor = class {
	endedSpans;
	forwardedSpans = /* @__PURE__ */ new Set();
	pendingByParent = /* @__PURE__ */ new Map();
	pendingSpanCount = 0;
	processors;
	startedSpans = /* @__PURE__ */ new Set();
	constructor(e, t) {
		this.processors = e, this.endedSpans = t;
	}
	async forceFlush() {
		this.drainPendingSpans(), await Promise.all(this.processors.map((e) => e.forceFlush()));
	}
	onEnd(e) {
		if (isRegistrationSpan(e)) return;
		let t = spanIdentity(e);
		if (t !== void 0) {
			if (this.endedSpans.has(t)) return;
			if (this.endedSpans.size >= 1e5) {
				let e = this.endedSpans.values().next().value;
				e !== void 0 && this.endedSpans.delete(e);
			}
			this.endedSpans.add(t);
		}
		let n = function(e) {
			if (typeof e != `object` || !e || !(`parentSpanContext` in e)) return;
			let t = e.parentSpanContext;
			return typeof t?.traceId == `string` && typeof t.spanId == `string` ? `${t.traceId}:${t.spanId}` : void 0;
		}(e);
		if (n !== void 0 && this.startedSpans.has(n) && !this.forwardedSpans.has(n)) {
			let t = this.pendingByParent.get(n) ?? [];
			t.push(e), this.pendingByParent.set(n, t), this.pendingSpanCount += 1, this.pendingSpanCount > 1e4 && this.releaseOldestPendingParent();
		} else this.forward(e, t);
	}
	onStart(e, t) {
		if (isRegistrationSpan(e)) return;
		let n = conversationIdFromContext(t);
		n !== void 0 && e.attributes?.[`gen_ai.conversation.id`] === void 0 && e.setAttribute(`gen_ai.conversation.id`, n);
		let r = traceSessionIdFromContext(t);
		process.env.VERCEL_ENV !== void 0 && r !== void 0 && e.attributes?.[`vercel.session_id`] === void 0 && e.setAttribute(`vercel.session_id`, r);
		let i = spanIdentity(e);
		i !== void 0 && addBounded(this.startedSpans, i);
		for (let n of this.processors) n.onStart(e, t);
	}
	async shutdown() {
		this.drainPendingSpans(), await Promise.all(this.processors.map((e) => e.shutdown()));
	}
	drainPendingSpans() {
		for (; this.pendingByParent.size > 0;) this.releaseOldestPendingParent();
	}
	releaseOldestPendingParent() {
		let e = this.pendingByParent.keys().next().value;
		e !== void 0 && this.releaseChildren(e);
	}
	releaseChildren(e) {
		let t = this.pendingByParent.get(e);
		if (t !== void 0) {
			this.pendingByParent.delete(e), this.pendingSpanCount -= t.length;
			for (let e of t) this.forward(e, spanIdentity(e));
		}
	}
	forward(e, t) {
		for (let t of this.processors) t.onEnd(e);
		t !== void 0 && (addBounded(this.forwardedSpans, t), this.releaseChildren(t));
	}
};
function registerOtelPipeline(e) {
	let t = e.otel;
	let n = function() {
		let e = readOtelGlobalRegistry()?.version;
		return typeof e == `string` ? e : void 0;
	}();
	let r = hasExistingOtelGlobal(`trace`);
	let i = hasExistingOtelGlobal(`propagation`);
	let a = function() {
		let e = function() {
			let e = process.env["EVE_DEV_WORKER_APP_ROOT"];
			let t = e === void 0 || e.length === 0 ? [require] : [createRequire(join(e, `package.json`)), require];
			for (let e of t) try {
				return e(`@opentelemetry/api`);
			} catch {}
		}();
		if (e === void 0) return;
		let t = e.trace.getTracerProvider();
		return t instanceof e.ProxyTracerProvider ? t : void 0;
	}();
	let o = new g();
	let s = new RegistrationMarkerPropagator();
	let c = coreHost().telemetry;
	let l = t.redactSpanAttributes ?? c?.redactSpanAttributes?.bind(c);
	let u = function(e, t) {
		let n = e.filter(isSpanProcessor$1);
		let r = e.filter((e) => !isSpanProcessor$1(e));
		let i = [];
		if (n.length > 0) {
			let e = t === void 0 ? n : n.map((e) => withSpanAttributeRedactor(e, t));
			i.push(new PrivateSpanFilteringProcessor(e, eveGlobal(`eve.otel.replay-deduplication`, () => /* @__PURE__ */ new Set())));
		}
		return r.length > 0 && (t !== void 0 && i.push(function(e) {
			return {
				forceFlush: async () => {},
				onEnd: (t) => {
					if (typeof t != `object` || !t || typeof t.attributes != `object` || t.attributes === null) return;
					let n = typeof t.name == `string` ? t.name : ``;
					for (let [r, i] of Object.entries(t.attributes)) {
						let a = applySpanAttributeRedactor(e, r, i, n);
						a === void 0 ? delete t.attributes[r] : a !== i && (t.attributes[r] = a);
					}
					markSpanInPlaceRedacted(t);
				},
				onStart: () => {},
				shutdown: async () => {}
			};
		}(t)), i.push(...r)), i;
	}(t.spanProcessors, l);
	let d = {
		attributes: t.resource,
		autoDetectResources: !1,
		idGenerator: o,
		instrumentations: t.instrumentations ?? [],
		metricReaders: t.metricReaders,
		propagators: [...t.propagators ?? [`auto`], s],
		serviceName: e.serviceName,
		spanProcessors: u
	};
	LY(t.sampler === void 0 ? d : {
		...d,
		traceSampler: t.sampler
	});
	let f = function(e) {
		let t = e.allocateSpanId();
		return e.withSpanId(t, () => trace.getTracer(`eve.registration`).startSpan(REGISTRATION_SPAN_NAME)).spanContext().spanId === t;
	}(o);
	let p = s.isInstalled();
	if (f && p || rollbackRegistration({
		ownsPropagator: p,
		ownsTracer: f
	}), !f) throw !r && n !== void 0 && !hasExistingOtelGlobal(`trace`) ? otelApiVersionMismatchError(n) : Error("eve could not register OpenTelemetry because another runtime already owns the global tracer provider. Remove the other `registerOTel` call, or move its exporters into eve's `otelIntegration({ spanProcessors: [...] })`.");
	if (!p) throw !i && n !== void 0 && !hasExistingOtelGlobal(`propagation`) ? otelApiVersionMismatchError(n) : Error("eve could not register OpenTelemetry because another runtime already owns the global propagator. Remove the other global propagator registration and declare propagators through eve's `otel()` instead.");
	let m = runtimeTracerProvider();
	if (typeof m.forceFlush != `function` || typeof m.shutdown != `function`) throw rollbackRegistration({
		ownsPropagator: p,
		ownsTracer: f
	}), Error(`The registered OpenTelemetry tracer provider has no lifecycle methods.`);
	a?.setDelegate(m);
	let h = function() {
		let e = metrics.getMeterProvider();
		return {
			forceFlush: typeof e?.forceFlush == `function` ? () => e.forceFlush() : void 0,
			shutdown: typeof e?.shutdown == `function` ? () => e.shutdown() : void 0
		};
	}();
	return setActiveSpanAttributeRedactor(l), {
		provider: trace.getTracerProvider(),
		forceFlush: async () => {
			await Promise.all([m.forceFlush(), h.forceFlush?.()]);
		},
		idGenerator: o,
		samplesTrace: (e, t) => samplerAdmitsTrace(o, e, t),
		shutdown: async () => {
			setActiveSpanAttributeRedactor(void 0), function(e) {
				for (let t of e ?? []) {
					let e = t?.disable;
					if (typeof e == `function`) try {
						e.call(t);
					} catch {}
				}
			}(t.instrumentations), await Promise.all([m.shutdown(), h.shutdown?.()]);
		}
	};
}
const registerOtel = registerOtelPipeline;
function samplerAdmitsTrace(e, t, n = { name: W(void 0) }) {
	return (e.withTraceId(t, () => trace.getTracer(`eve.registration`).startSpan(n.name, {
		attributes: n.attributes,
		kind: SpanKind.INTERNAL,
		root: !0
	})).spanContext().traceFlags & 1) == 1;
}
function rollbackRegistration(e) {
	if (e.ownsPropagator && propagation.disable(), !e.ownsTracer) return;
	let t = runtimeTracerProvider();
	if (typeof t.shutdown == `function`) try {
		t.shutdown().catch(() => {});
	} catch {}
	trace.disable();
}
function runtimeTracerProvider() {
	let e = trace.getTracerProvider();
	return e.getDelegate?.() ?? e;
}
function isRegistrationSpan(e) {
	return typeof e == `object` && !!e && (`name` in e && e.name === REGISTRATION_SPAN_NAME || `instrumentationScope` in e && e.instrumentationScope?.name === `eve.registration`);
}
function spanIdentity(e) {
	if (typeof e != `object` || !e || !(`spanContext` in e) || typeof e.spanContext != `function`) return;
	let t = e.spanContext();
	return typeof t.traceId == `string` && typeof t.spanId == `string` ? `${t.traceId}:${t.spanId}` : void 0;
}
function addBounded(e, t) {
	if (e.size >= 1e5) {
		let t = e.values().next().value;
		t !== void 0 && e.delete(t);
	}
	e.add(t);
}
function isSpanProcessor$1(e) {
	return e !== `auto`;
}
function installInstrumentationRuntime(e) {
	if (!e.collected.declared) return installProviderOnlyInstrumentationRuntime({
		providers: e.providers,
		runtimeContextResolvers: e.runtimeContextResolvers
	});
	let t = [];
	let n = [];
	let r = registerOtel({
		serviceName: e.serviceName,
		otel: e.collected.configuration
	});
	let i = r.idGenerator;
	let a = createAgentOtelInstrumentation({
		environment: resolveInstrumentationEnvironment(),
		frameworkVersion: e.frameworkVersion,
		telemetry: P({
			provider: r.provider,
			tracerName: `eve.agent`,
			tracerVersion: e.frameworkVersion,
			idGenerator: i,
			samplesTrace: r.samplesTrace,
			mapping: eveOutputMapping()
		}),
		idGenerator: i,
		recordInputs: !0,
		recordOutputs: !0,
		stateStore: new ContextAgentTraceStateStore(),
		tracePolicy: e.collected.settings.tracePolicy
	});
	t.push({
		...a.hook,
		stateNamespace: `internal:otel`
	});
	let { decision: o, prepareSessionTrace: s, prepareTurnTrace: c, readTurnTraceContext: l, runInContext: u } = a;
	let d = e.collected.configuration.spanProcessors.filter(isSpanProcessor).filter(hasConversationRelease);
	d.length > 0 && n.push(function(e) {
		return {
			events: { "session.ended": async (t) => {
				let n = readConversationId(contextStorage.getStore()?.get(ConversationIdKey)) ?? t.sessionId;
				n === t.sessionId && await Promise.all(e.map((e) => e.releaseConversation(n)));
			} },
			name: `eve.conversation-release`,
			stateNamespace: `internal:conversation-release`
		};
	}(d));
	let f = [
		...t,
		...e.providers,
		...n
	];
	let p = f.flatMap((e) => e.flush === void 0 ? [] : [() => e.flush?.()]);
	p.push(r.forceFlush);
	let m;
	return registerInstrumentationRuntime({
		forceFlush: () => settleInstrumentationOperations(p),
		hooks: createInstrumentationHooks({
			parallel: e.providers,
			serialAfter: n,
			serialBefore: t
		}),
		idGenerator: i,
		memoryOperations: !0,
		otelSettings: e.collected.settings,
		ownsAgentSpans: !0,
		prepareSessionTrace: s,
		prepareTurnTrace: c,
		readTurnTraceContext: l,
		decision: o,
		runtimeContextResolvers: e.runtimeContextResolvers,
		runInContext: u,
		samplesTrace: r.samplesTrace,
		shutdown: () => m ??= (async () => {
			await settleInstrumentationOperations(f.map((e) => () => e.shutdown?.())), await settleInstrumentationOperations([r.shutdown]);
		})()
	});
}
function isSpanProcessor(e) {
	return e !== `auto`;
}
export { installInstrumentationRuntime };
