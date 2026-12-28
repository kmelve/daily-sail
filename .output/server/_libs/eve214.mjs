import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
import { NEVER } from "./zod.mjs";
import { unknown } from "./zod4.mjs";
const jsonValueSchema = unknown().transform((e, t) => {
	try {
		return parseJsonValue(e);
	} catch (e) {
		return t.addIssue({
			code: `custom`,
			message: formatJsonParseError(e, `Expected a JSON-serializable value.`)
		}), NEVER;
	}
});
const jsonObjectSchema = unknown().transform((e, t) => {
	try {
		return parseJsonObject(e);
	} catch (e) {
		return t.addIssue({
			code: `custom`,
			message: formatJsonParseError(e, `Expected a JSON-serializable object.`)
		}), NEVER;
	}
});
function formatJsonParseError(e, t) {
	return e instanceof Error ? e.message : t;
}
export { jsonObjectSchema, jsonValueSchema };
