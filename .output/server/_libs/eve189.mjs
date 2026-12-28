import { _enum, json, number, object, string } from "./zod4.mjs";
import { interactionRequestSchema } from "./eve188.mjs";
const interactionJsonSchema = object({
	interactionId: string(),
	request: interactionRequestSchema.extend({ signIn: interactionRequestSchema.shape.signIn.unwrap().omit({ callbackUrl: !0 }).optional() }),
	call: object({
		callId: string(),
		name: string(),
		input: json().optional()
	}).optional(),
	status: _enum([`open`, `settled`]),
	outcome: _enum([
		`accepted`,
		`declined`,
		`invalid`,
		`failed`,
		`withdrawn`,
		`interrupted`,
		`abandoned`,
		`expired`
	]).optional(),
	reason: string().optional(),
	answer: object({
		interactionId: string(),
		optionId: string().optional(),
		text: string().optional()
	}).optional(),
	turnId: string(),
	stepIndex: number().int().nonnegative(),
	taskId: string().optional()
});
function interactionJson(e) {
	return interactionJsonSchema.parse(e);
}
export { interactionJson, interactionJsonSchema };
