import { array, boolean, discriminatedUnion, literal, number, object, strictObject, string } from "./zod4.mjs";
import { isRemoteReplyHookToken } from "./eve223.mjs";
import { deliverToHostedHook } from "./eve140.mjs";
import { resumeRunnableHook } from "./eve203.mjs";
import { known } from "./eve184.mjs";
import { interactionSchemas } from "./eve188.mjs";
import { jsonValueSchema } from "./eve214.mjs";
import { PROTOCOL_TWO_INPUT_CALLBACK_KINDS, parseProtocolTwoInputCallback, readProtocolTwoInputCallback } from "./eve224.mjs";
import { readCallbackProtocol } from "./eve187.mjs";
const sessionInteractionCallbackSchema = object({
	callId: string().min(1),
	childSessionId: string().min(1),
	kind: literal(`subagent-interaction`),
	subagentName: string().min(1),
	route: object({
		childContinuationToken: string().min(1),
		childSessionInbox: object({ sessionId: string().min(1) }).strict().optional(),
		inputSource: string().min(1).optional(),
		remote: object({
			name: string().min(1),
			url: string().url(),
			forwardPrincipal: boolean().optional(),
			sessionId: string().min(1),
			resolverId: string().min(1).optional()
		}).strict().optional()
	}).optional(),
	events: array(discriminatedUnion(`type`, [
		interactionSchemas[`interaction.opened`],
		interactionSchemas[`interaction.settled`],
		object({
			type: literal(`response.admitted`),
			data: object({
				deliveryId: string().optional(),
				interactionId: string()
			})
		}),
		object({
			type: literal(`response.settled`),
			data: object({
				deliveryId: string().optional(),
				interactionId: string(),
				outcome: known(),
				reason: string().optional()
			})
		})
	]))
});
const tokenUsageWithCostSchema = object({
	cacheReadTokens: number().int().nonnegative(),
	cacheWriteTokens: number().int().nonnegative(),
	costUsd: number().finite().nonnegative().optional(),
	inputTokens: number().int().nonnegative(),
	marketCostUsd: number().finite().nonnegative().optional(),
	outputTokens: number().int().nonnegative()
});
const agentTurnResultSchema = discriminatedUnion(`kind`, [
	strictObject({
		kind: literal(`succeeded`),
		output: jsonValueSchema
	}),
	strictObject({
		error: jsonValueSchema,
		kind: literal(`failed`)
	}),
	strictObject({ kind: literal(`cancelled`) })
]);
const agentTurnOutcomeWithCostSchema = discriminatedUnion(`kind`, [strictObject({
	kind: literal(`parked`),
	result: agentTurnResultSchema,
	usageDelta: tokenUsageWithCostSchema
}), strictObject({
	kind: literal(`terminal`),
	result: agentTurnResultSchema,
	usageDelta: tokenUsageWithCostSchema
})]);
const sessionResultCallbackSchema = discriminatedUnion(`kind`, [object({
	callId: string().min(1),
	kind: literal(`turn.completed`),
	outcome: agentTurnOutcomeWithCostSchema,
	output: jsonValueSchema.optional(),
	subagentName: string().min(1)
}), object({
	callId: string().min(1),
	error: jsonValueSchema,
	kind: literal(`turn.failed`),
	outcome: agentTurnOutcomeWithCostSchema,
	subagentName: string().min(1)
})]);
async function handleSessionCallbackRequest(e, t) {
	let n = t.params.token;
	if (typeof n != `string` || n.length === 0) return Response.json({
		error: `Missing callback token.`,
		ok: !1
	}, { status: 400 });
	if (!isRemoteReplyHookToken(n)) return callbackNotPending();
	let r;
	try {
		r = await e.json();
	} catch {
		return Response.json({
			error: `Invalid JSON body.`,
			ok: !1
		}, { status: 400 });
	}
	let i = function(e, t) {
		let n = callbackKind(e);
		if (n === `subagent-interaction`) {
			let t = sessionInteractionCallbackSchema.safeParse(e);
			return t.success ? t.data : null;
		}
		if (PROTOCOL_TWO_INPUT_CALLBACK_KINDS.has(n)) {
			if (t === 2) return readProtocolTwoInputCallback(e) ?? null;
			if (t === void 0) return parseProtocolTwoInputCallback(e) ?? null;
		}
	}(r, readCallbackProtocol(e.url));
	if (i === null) return Response.json({
		error: `Invalid session input callback.`,
		ok: !1
	}, { status: 400 });
	if (function(e) {
		if (e == null || Reflect.get(e, `kind`) !== `subagent-interaction`) return !1;
		let t = Reflect.get(e, `events`);
		return Array.isArray(t) && t.length === 0;
	}(i)) return Response.json({ ok: !0 }, { status: 202 });
	let a = i === void 0 ? function(e) {
		if (typeof e != `object` || !e) return Response.json({
			error: `Expected a JSON object.`,
			ok: !1
		}, { status: 400 });
		let t = callbackKind(e);
		if (t !== `turn.completed` && t !== `turn.failed`) return Response.json({
			error: `Unsupported callback kind.`,
			ok: !1
		}, { status: 400 });
		let n = sessionResultCallbackSchema.safeParse(e);
		if (!n.success) return Response.json({
			error: `Invalid session result callback.`,
			ok: !1
		}, { status: 400 });
		let r = n.data;
		return r.kind === `turn.completed` ? {
			callId: r.callId,
			kind: `subagent-result`,
			origin: `child`,
			outcome: r.outcome,
			output: r.output ?? ``,
			subagentName: r.subagentName,
			usage: r.outcome.usageDelta
		} : {
			callId: r.callId,
			isError: !0,
			kind: `subagent-result`,
			origin: `child`,
			outcome: r.outcome,
			output: r.error,
			subagentName: r.subagentName
		};
	}(r) : void 0;
	if (a instanceof Response) return a;
	try {
		let e = i ?? {
			kind: `runtime-action-result`,
			results: [a]
		};
		await deliverToHostedHook(n, e) || await resumeRunnableHook(n, e);
	} catch {
		return callbackNotPending();
	}
	return Response.json({ ok: !0 }, { status: 202 });
}
function callbackNotPending() {
	return Response.json({
		code: "CALLBACK_NOT_PENDING",
		error: "Session callback not pending.",
		ok: !1
	}, { status: 404 });
}
function callbackKind(e) {
	if (typeof e == `object` && e) return Reflect.get(e, `kind`);
}
export { handleSessionCallbackRequest };
