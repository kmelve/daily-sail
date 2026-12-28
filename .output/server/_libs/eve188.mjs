import { array, boolean, object, record, string, union } from "./zod4.mjs";
import { cause, conforming, envelopeOf, id, jsonValue, known } from "./eve184.mjs";
const subject = conforming()(union([
	object({ callId: id }),
	object({ turnId: id }),
	object({ taskId: id }),
	object({ responseId: id })
]));
const interactionRequestSchema = conforming()(object({
	allowFreeform: boolean().optional(),
	display: known().optional(),
	initialOptionId: string().optional(),
	kind: known(),
	link: object({
		label: string().optional(),
		url: string()
	}).optional(),
	options: array(object({
		description: string().optional(),
		id: string(),
		label: string(),
		style: known().optional()
	})).optional(),
	prompt: string(),
	signIn: object({
		callbackUrl: string().optional(),
		displayName: string().optional(),
		expiresAt: string().optional(),
		grant: string().optional(),
		instructions: string().optional(),
		name: string(),
		principal: object({
			id: string().optional(),
			issuer: string().optional(),
			type: string()
		}).optional(),
		url: string().optional(),
		userCode: string().optional(),
		waitsOn: string().optional()
	}).optional(),
	title: string().optional()
}));
const interactionSchemas = {
	"interaction.opened": envelopeOf(`interaction.opened`, conforming()(object({
		audience: object({ principalIds: array(string()) }).optional(),
		interactionId: id,
		origin: object({
			call: object({
				callId: id,
				input: jsonValue.optional(),
				name: string()
			}).optional(),
			interactionId: id,
			sessionId: id
		}).optional(),
		request: interactionRequestSchema,
		subject
	}))),
	"interaction.settled": envelopeOf(`interaction.settled`, conforming()(object({
		cause: cause.optional(),
		interactionId: id,
		outcome: known(),
		reason: string().optional(),
		response: record(string(), jsonValue).optional()
	})))
};
export { interactionRequestSchema, interactionSchemas };
