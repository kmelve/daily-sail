import { _enum, array, boolean, discriminatedUnion, literal, number, object, string } from "./zod4.mjs";
import { relayEvent } from "./eve211.mjs";
import { v26InteractionOutcome, v26InteractionRequest, v26SignInOutcome, v26SignInRequest } from "./eve186.mjs";
import { jsonObjectSchema } from "./eve214.mjs";
const PROTOCOL_TWO_INPUT_CALLBACK_KINDS = /* @__PURE__ */ new Set([`subagent-input-request`, `subagent-authorization-event`]);
const position = {
	sequence: number(),
	stepIndex: number(),
	turnId: string()
};
const v26RequestSchema = object({
	action: object({
		callId: string().min(1),
		input: jsonObjectSchema,
		kind: literal(`tool-call`),
		toolName: string().min(1)
	}),
	allowFreeform: boolean().optional(),
	display: string().optional(),
	kind: _enum([
		`question`,
		`session-limit`,
		`tool-approval`
	]),
	options: array(object({
		description: string().optional(),
		id: string(),
		label: string(),
		style: string().optional()
	})).optional(),
	prompt: string(),
	requestId: string().min(1)
});
const v26ResponseSchema = object({
	optionId: string().optional(),
	requestId: string(),
	text: string().optional()
});
const inputRequestCallbackSchema = object({
	callId: string().min(1),
	childContinuationToken: string().min(1),
	childSessionId: string().min(1),
	childSessionInbox: object({ sessionId: string().min(1) }).strict().optional(),
	inputSource: string().min(1).optional(),
	remote: object({
		forwardPrincipal: boolean().optional(),
		name: string().min(1),
		resolverId: string().min(1).optional(),
		sessionId: string().min(1),
		url: string().url()
	}).strict().optional(),
	kind: literal(`subagent-input-request`),
	subagentName: string().min(1),
	event: object({
		...position,
		requests: array(v26RequestSchema).min(1),
		taskId: string().optional()
	})
});
const signInFields = {
	...position,
	attemptId: string().min(1).optional(),
	name: string(),
	principalId: string().optional(),
	taskId: string().optional()
};
const authorizationCallbackSchema = object({
	callId: string().min(1),
	childSessionId: string().min(1),
	kind: literal(`subagent-authorization-event`),
	subagentName: string().min(1),
	event: discriminatedUnion(`type`, [
		object({
			type: literal(`approval.candidate`),
			data: object({
				...position,
				candidateId: string(),
				outcome: _enum([
					`pending`,
					`rejected`,
					`failed`,
					`timed-out`,
					`stale`
				]),
				reason: string().optional(),
				requestId: string().min(1),
				responderPrincipalId: string()
			}).passthrough()
		}),
		object({
			type: literal(`approval.settled`),
			data: object({
				...position,
				outcome: _enum([`approved`, `cancelled`]),
				requestId: string().min(1),
				responderPrincipalId: string()
			}).passthrough()
		}),
		object({
			type: literal(`input.resolved`),
			data: object({
				...position,
				resolutions: array(object({
					kind: _enum([
						`question`,
						`session-limit`,
						`tool-approval`
					]),
					outcome: _enum([
						`answered`,
						`approved`,
						`cancelled`,
						`denied`,
						`ignored`,
						`invalid`
					]),
					requestId: string().min(1),
					response: v26ResponseSchema.optional()
				}).passthrough())
			}).passthrough()
		}),
		object({
			type: literal(`authorization.required`),
			data: object({
				...signInFields,
				description: string(),
				webhookUrl: string().optional()
			}).passthrough()
		}),
		object({
			type: literal(`authorization.completed`),
			data: object({
				...signInFields,
				outcome: _enum([
					`authorized`,
					`declined`,
					`failed`,
					`timed-out`
				])
			}).passthrough()
		})
	])
});
function protocolTwoAnswersSettledOnForward(e) {
	return e.answers.filter(({ interactionId: t }) => !e.decidedHere?.has(t) && e.kindOf(t) !== `approval`);
}
function parseProtocolTwoInputCallback(e) {
	let t = inputRequestCallbackSchema.safeParse(e);
	if (t.success) return t.data;
	let n = authorizationCallbackSchema.safeParse(e);
	return n.success ? n.data : void 0;
}
function readProtocolTwoInputCallback(e) {
	let t = inputRequestCallbackSchema.safeParse(e);
	if (t.success) {
		let { data: e } = t;
		return {
			callId: e.callId,
			childSessionId: e.childSessionId,
			events: e.event.requests.map((t) => {
				let n = {
					interactionId: t.requestId,
					sessionId: e.childSessionId
				};
				return relayEvent(`interaction.opened`, {
					interactionId: t.requestId,
					origin: t.kind === `session-limit` ? n : {
						...n,
						call: {
							callId: t.action.callId,
							input: t.action.input,
							name: t.action.toolName
						}
					},
					request: v26InteractionRequest(t),
					subject: { turnId: e.event.turnId }
				});
			}),
			kind: `subagent-interaction`,
			route: {
				childContinuationToken: e.childContinuationToken,
				...e.childSessionInbox !== void 0 && { childSessionInbox: e.childSessionInbox },
				...e.inputSource !== void 0 && { inputSource: e.inputSource }
			},
			subagentName: e.subagentName
		};
	}
	let n = authorizationCallbackSchema.safeParse(e);
	if (!n.success) return;
	let { data: r } = n;
	return {
		callId: r.callId,
		childSessionId: r.childSessionId,
		events: function(e, t) {
			switch (t.type) {
				case `approval.candidate`: {
					let { outcome: e, reason: n, requestId: r } = t.data;
					return e === `pending` ? [relayEvent(`response.admitted`, { interactionId: r })] : [relayEvent(`response.settled`, {
						interactionId: r,
						outcome: CANDIDATE_OUTCOMES[e],
						...n !== void 0 && { reason: n }
					})];
				}
				case `approval.settled`: return [];
				case `input.resolved`: return t.data.resolutions.map((e) => {
					let t = {};
					return e.response?.optionId !== void 0 && (t.optionId = e.response.optionId), e.response?.text !== void 0 && (t.text = e.response.text), relayEvent(`interaction.settled`, {
						interactionId: e.requestId,
						outcome: v26InteractionOutcome(e.outcome),
						...Object.keys(t).length > 0 && { response: t }
					});
				});
				case `authorization.required`: {
					let n = t.data.principalId;
					let r = signInId(e, t.data);
					return [relayEvent(`interaction.opened`, {
						...n !== void 0 && { audience: { principalIds: [n] } },
						interactionId: r,
						origin: {
							interactionId: r,
							sessionId: e
						},
						request: v26SignInRequest(t.data),
						subject: { turnId: t.data.turnId }
					})];
				}
				case `authorization.completed`: return [relayEvent(`interaction.settled`, {
					interactionId: signInId(e, t.data),
					outcome: v26SignInOutcome(t.data.outcome)
				})];
			}
		}(r.childSessionId, r.event),
		kind: `subagent-interaction`,
		subagentName: r.subagentName
	};
}
const CANDIDATE_OUTCOMES = {
	failed: `failed`,
	rejected: `refused`,
	stale: `withdrawn`,
	"timed-out": `expired`
};
function signInId(e, t) {
	return t.attemptId ?? `signin_${e}_${encodeURIComponent(t.name)}_${t.principalId ?? ``}`;
}
export { PROTOCOL_TWO_INPUT_CALLBACK_KINDS, parseProtocolTwoInputCallback, protocolTwoAnswersSettledOnForward, readProtocolTwoInputCallback };
