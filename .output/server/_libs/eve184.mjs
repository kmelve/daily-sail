import { _null, array, boolean, lazy, literal, number, object, record, string, union } from "./zod4.mjs";
function conforming() {
	return (e) => e;
}
function known() {
	return string();
}
const id = string().min(1);
const jsonValue = lazy(() => union([
	_null(),
	boolean(),
	number(),
	string(),
	array(jsonValue),
	record(string(), jsonValue)
]));
const jsonObject = record(string(), jsonValue);
const scope = conforming()(object({
	changeId: id.optional(),
	runId: id.optional(),
	taskId: id.optional(),
	turnId: id.optional()
}));
const cause = conforming()(union([
	object({ deliveryId: id }),
	object({ turnId: id }),
	object({ taskId: id }),
	object({ callId: id }),
	object({ interactionId: id }),
	object({ responseId: id }),
	object({ changeId: id }),
	object({ policy: string() }),
	object({ hook: string() })
]));
const principal = conforming()(object({
	id,
	issuer: string().optional(),
	type: string()
}));
const errorInfo = conforming()(object({
	code: string(),
	name: string().optional(),
	hint: string().optional(),
	id: string().optional(),
	message: string()
}));
const count = number().int().nonnegative();
const usage = conforming()(object({
	cacheReadTokens: count,
	cacheWriteTokens: count,
	costUsd: number().finite().nonnegative().optional(),
	inputTokens: count,
	marketCostUsd: number().finite().nonnegative().optional(),
	outputTokens: count
}));
const valueReference = conforming()(object({
	mediaType: string().optional(),
	preview: string().optional(),
	ref: string().optional(),
	size: count.optional(),
	withheld: literal(!0).optional()
}));
const userPart = conforming()(union([object({
	kind: literal(`text`),
	text: string()
}), object({
	filename: string().optional(),
	kind: literal(`file`),
	mediaType: string(),
	ref: string().optional(),
	size: count.optional(),
	unavailable: literal(!0).optional(),
	url: string().optional()
})]));
function envelopeOf(e, t) {
	return object({
		data: t,
		scope: scope.optional(),
		type: literal(e)
	});
}
export { cause, conforming, envelopeOf, errorInfo, id, jsonObject, jsonValue, known, principal, usage, userPart, valueReference };
