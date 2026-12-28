import { isObject } from "./eve19.mjs";
import { attemptIdempotencyKey, extractProviderCosts, modelCallIdempotencyKey, structuralProviderMetadata, toolCallIdempotencyKey } from "./eve24.mjs";
function e(e) {
	return Object.freeze({
		inputTokens: e.inputTokens,
		outputTokens: e.outputTokens,
		inputTokenDetails: Object.freeze({
			cacheReadTokens: e.inputTokenDetails?.cacheReadTokens,
			cacheWriteTokens: e.inputTokenDetails?.cacheWriteTokens
		})
	});
}
function t(e) {
	return e.flatMap((e) => {
		if (typeof e != `object` || !e || !(`type` in e)) return [];
		if ((e.type === `text` || e.type === `reasoning`) && typeof e.text == `string`) return [{
			type: e.type,
			text: e.text
		}];
		if (typeof e.toolCallId != `string` || typeof e.toolName != `string`) return [];
		let t = {
			callId: e.toolCallId,
			toolName: e.toolName,
			input: e.input
		};
		return e.type === `tool-call` ? [{
			type: e.type,
			...t
		}] : e.type === `tool-result` ? [{
			type: e.type,
			...t,
			output: e.output
		}] : e.type === `tool-error` ? [{
			type: e.type,
			...t,
			error: e.error
		}] : [];
	});
}
function createAiSdkHookBridge(e$3, t$2, n = directRunInContext, r, i, a) {
	let o = {
		capturesInputs: t$2.capturesInputs ?? t$2.capturesContent,
		capturesOutputs: t$2.capturesOutputs ?? t$2.capturesContent,
		modelCallIndexes: /* @__PURE__ */ new Map(),
		modelCallStartEvents: /* @__PURE__ */ new Map(),
		modelKeys: /* @__PURE__ */ new Map(),
		runtimeContext: r !== void 0 && Object.keys(r).length > 0 ? Object.freeze({ ...r }) : void 0,
		scope: e$3,
		toolKeys: /* @__PURE__ */ new Map(),
		toolCalls: /* @__PURE__ */ new Map(),
		isFrameworkTool: i
	};
	let nextModelCallKey = (e) => {
		let t = o.modelCallIndexes.get(e) ?? 0;
		return o.modelCallIndexes.set(e, t + 1), modelCallIdempotencyKey(o.scope, e, t);
	};
	return {
		onStart(e) {
			o.operation = Object.freeze({
				modelId: e.modelId,
				operationId: e.operationId,
				provider: e.provider
			});
		},
		async onStepStart(e) {
			o.stepNumber = e.stepNumber;
			let n = o.started ? void 0 : function(e) {
				if (e.operation !== void 0 && e.stepNumber !== void 0) return Object.freeze({
					idempotencyKey: attemptIdempotencyKey(e.scope),
					operation: e.operation,
					runtimeContext: e.runtimeContext,
					scope: e.scope,
					type: `model.started`
				});
			}(o);
			n !== void 0 && (o.started = !0, await t$2.publish(n));
		},
		async onLanguageModelCallStart(e) {
			let n = a?.callStart?.(e.callId);
			let r = o.stepNumber ?? 0;
			let i = nextModelCallKey(r);
			o.modelKeys.set(e.callId, i);
			let s = function(e, t, n, r) {
				let i = r === void 0 ? n.instructions : r.instructions;
				let a = r === void 0 ? n.messages : r.messages;
				let o = r === void 0 ? n.tools : r.tools;
				return Object.freeze({
					idempotencyKey: t,
					input: e.capturesInputs ? Object.freeze({
						instructions: i,
						messages: Object.freeze([...a]),
						tools: o === void 0 ? void 0 : Object.freeze([...o])
					}) : void 0,
					model: Object.freeze({
						modelId: n.modelId,
						provider: n.provider
					}),
					runtimeContext: e.runtimeContext,
					scope: e.scope,
					type: `model.call.started`
				});
			}(o, i, e, n);
			o.modelCallStartEvents.set(e.callId, {
				event: s,
				stepNumber: r
			}), await t$2.publish(s);
		},
		async executeLanguageModelCall({ callId: r, execute: i }) {
			let a = o.modelKeys.get(r);
			if (a === void 0) {
				let e = o.modelCallStartEvents.get(r);
				if (e === void 0) return i();
				a = nextModelCallKey(e.stepNumber), o.modelKeys.set(r, a), await t$2.publish(Object.freeze({
					...e.event,
					idempotencyKey: a
				}));
			}
			try {
				return await n({
					idempotencyKey: a,
					scope: e$3,
					type: `model.call`
				}, i);
			} catch (n) {
				throw o.modelKeys.get(r) === a && o.modelKeys.delete(r), await t$2.publish(Object.freeze({
					outcome: `failed`,
					error: n,
					idempotencyKey: a,
					scope: e$3,
					type: `model.call.settled`
				})), n;
			}
		},
		async onLanguageModelCallEnd(e$2) {
			let n = a?.callEnd?.(e$2.callId);
			let r = o.modelKeys.get(e$2.callId);
			if (r === void 0) return;
			o.modelKeys.delete(e$2.callId), o.modelCallStartEvents.delete(e$2.callId);
			let i = function(e$1, t$1, n, r, i) {
				let a = function(e) {
					let t = /* @__PURE__ */ new Map();
					for (let n of e) {
						if (!isObject(n) || n.providerExecuted !== !0) continue;
						let e = n.type;
						if (e !== `tool-call` && e !== `tool-result` && e !== `tool-error`) continue;
						let r = n.toolCallId;
						let i = n.toolName;
						typeof r == `string` && typeof i == `string` && (t.has(r) || t.set(r, Object.freeze({
							callId: r,
							toolName: i
						})));
					}
					return t.size > 0 ? Object.freeze([...t.values()]) : void 0;
				}(r);
				let o = function(e, t) {
					let n = t.performance;
					if (n === void 0) return;
					let r = e === `ai.streamText` ? n.timeToFirstOutputMs : e === `ai.generateText` ? n.responseTimeMs : void 0;
					return typeof r == `number` && Number.isFinite(r) && r >= 0 ? r : void 0;
				}(e$1.operation?.operationId, n);
				return Object.freeze({
					outcome: `completed`,
					content: e$1.capturesOutputs ? Object.freeze(t(r).map((e) => Object.freeze(e))) : void 0,
					providerMetadata: i === void 0 ? void 0 : e$1.capturesOutputs ? i : structuralProviderMetadata(i),
					...a !== void 0 && { providerToolCalls: a },
					finishReason: n.finishReason,
					idempotencyKey: t$1,
					responseModelId: n.modelId,
					responseId: n.responseId,
					scope: e$1.scope,
					...o !== void 0 && { timeToFirstResponseMs: o },
					type: `model.call.settled`,
					usage: Object.freeze({
						...e(n.usage),
						...extractProviderCosts(i)
					})
				});
			}(o, r, e$2, n?.content ?? e$2.content, n?.providerMetadata ?? e$2.providerMetadata);
			await t$2.publish(i);
		},
		onToolExecutionStart(e) {
			let t = toolCallIdempotencyKey(o.scope, e.toolCall.toolCallId, o.stepNumber ?? 0);
			o.toolKeys.set(e.toolCall.toolCallId, t);
			let n = function(e, t, n) {
				return Object.freeze({
					capability: {
						kind: `tool`,
						name: n.toolCall.toolName
					},
					callId: n.toolCall.toolCallId,
					frameworkTool: e.isFrameworkTool?.(n.toolCall.toolName) === !0,
					idempotencyKey: t,
					input: e.capturesInputs ? n.toolCall.input : void 0,
					scope: e.scope,
					toolName: n.toolCall.toolName,
					startedAtMs: Date.now(),
					type: `call.requested`
				});
			}(o, t, e);
			o.toolCalls.set(e.toolCall.toolCallId, n);
		},
		executeTool({ toolCallId: e, execute: t }) {
			let r = o.toolCalls.get(e);
			return r === void 0 ? t() : n({
				...r,
				type: `tool.call`
			}, t);
		},
		onToolExecutionEnd(e) {
			let t = e.toolCall.toolCallId;
			o.toolKeys.get(t) !== void 0 && (o.toolKeys.delete(t), o.toolCalls.delete(t));
		},
		async onAbort(e) {
			await failOpenOperations(e.reason);
		},
		async onError(e) {
			await failOpenOperations(e.error);
		}
	};
	async function failOpenOperations(n) {
		let r = [];
		for (let i of o.modelKeys.values()) r.push(t$2.publish(Object.freeze({
			outcome: `failed`,
			error: n,
			idempotencyKey: i,
			scope: e$3,
			type: `model.call.settled`
		})));
		o.modelKeys.clear(), o.modelCallStartEvents.clear(), o.toolKeys.clear(), o.toolCalls.clear(), await Promise.all(r);
	}
}
const directRunInContext = (e, t) => t();
export { createAiSdkHookBridge };
