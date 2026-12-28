import { isObject } from "./eve19.mjs";
import { createJsonSchemaValidator } from "./eve51.mjs";
import { parseJsonObject } from "./eve25.mjs";
const emittedSchemaCache = {
	input: /* @__PURE__ */ new WeakMap(),
	output: /* @__PURE__ */ new WeakMap()
};
function serializeOutputSchema(e) {
	return e == null ? e : emitJsonSchema(e, `output`);
}
function emitJsonSchema(e, t) {
	let n = getStandardSchemaProperties(e);
	if (n === void 0) return withoutSchemaVersion(parseJsonObject(e));
	let r = emittedSchemaCache[t];
	let i = r.get(e);
	if (i === void 0) {
		let a = readJsonSchemaEmitter(n, t);
		if (a === void 0) throw Error(function(e, t) {
			let n = typeof e.vendor == `string` ? e.vendor : `unknown`;
			return n === `zod` ? t === `output` ? `Zod 3 cannot emit an output JSON Schema. Upgrade to Zod 4 or provide a plain JSON Schema object.` : `Zod 3 does not support Standard JSON Schema conversion. Upgrade to Zod 4 or provide a plain JSON Schema object.` : `Standard Schema vendor "${n}" does not support JSON Schema conversion. Provide a Standard Schema implementation with JSON Schema conversion or a plain JSON Schema object.`;
		}(n, t));
		i = withoutSchemaVersion(parseJsonObject(a({ target: `draft-07` }))), r.set(e, i);
	}
	return structuredClone(i);
}
function readJsonSchemaEmitter(e, t) {
	let n = e.jsonSchema;
	if (typeof n != `object` || !n) return;
	let r = n[t];
	return typeof r == `function` ? r : void 0;
}
function getStandardSchemaProperties(e) {
	if (typeof e != `function` && (typeof e != `object` || !e) || !(`~standard` in e)) return;
	let t = e[`~standard`];
	return typeof t == `object` && t ? t : void 0;
}
function withoutSchemaVersion(e) {
	let { $schema: t, ...n } = e;
	return n;
}
function toInputSchema(e) {
	return toSchema(e, `input`);
}
function toOutputSchema(e) {
	return toSchema(e, `output`);
}
function serializeInputSchema(e) {
	return serializeSchema(e, `input`);
}
function isToolSchema(e) {
	let t = getStandardSchemaProperties(e);
	if (t === void 0) return !1;
	let n = t.jsonSchema;
	return typeof t.validate == `function` && typeof n == `object` && !!n && typeof n.input == `function` && typeof n.output == `function`;
}
function defineJsonSchema(e, t) {
	let emit = () => structuredClone(e);
	let n = { "~standard": {
		version: 1,
		vendor: `eve`,
		validate: createJsonSchemaValidator(e, t),
		jsonSchema: {
			input: emit,
			output: emit
		}
	} };
	return plainJsonSchemas.add(n), n;
}
const plainJsonSchemas = /* @__PURE__ */ new WeakSet();
function isPlainJsonSchema(e) {
	return plainJsonSchemas.has(e);
}
function markPlainJsonSchema(e) {
	plainJsonSchemas.add(e);
}
const UNSPECIFIED_INPUT_SCHEMA = { "~standard": {
	jsonSchema: {
		input: () => ({}),
		output: () => ({})
	},
	validate: (e) => ({ value: e }),
	vendor: `eve`,
	version: 1
} };
const AI_SDK_SCHEMA = Symbol.for(`vercel.ai.schema`);
const modelSchemaCache = {
	input: /* @__PURE__ */ new WeakMap(),
	output: /* @__PURE__ */ new WeakMap()
};
function toModelSchema(e, t) {
	if (typeof getStandardSchemaProperties(e)?.validate != `function`) return e;
	let n = e;
	let r = modelSchemaCache[t];
	let i = r.get(n);
	if (i !== void 0) return i;
	let a;
	let o = {
		[AI_SDK_SCHEMA]: !0,
		_type: void 0,
		get jsonSchema() {
			return a ??= toModelJsonSchema(n, t);
		},
		validate: async (e) => {
			let t = await n[`~standard`].validate(e);
			if (t.issues === void 0) return {
				success: !0,
				value: t.value
			};
			let { TypeValidationError: r } = await import("./_7.mjs").then((n) => n.dist_exports);
			return {
				success: !1,
				error: new r({
					value: e,
					cause: t.issues
				})
			};
		}
	};
	return r.set(n, o), o;
}
function resolveModelSchema(e, t) {
	if (e == null) return;
	let n = toModelSchema(e, t);
	let r = typeof n == `function` ? toModelSchema(n(), t) : n;
	if (isObject(r) && Reflect.get(r, AI_SDK_SCHEMA) === !0) return r;
	throw TypeError(`Expected a Standard Schema, AI SDK Schema, or LazySchema.`);
}
function toModelJsonSchema(e, t) {
	let n = serializeSchema(e, t);
	return plainJsonSchemas.has(e) ? n : closeObjectSchemas(n);
}
function closeObjectSchemas(e) {
	if (!isObject(e)) return e;
	let t = { ...e };
	let { type: n } = t;
	(n === `object` || Array.isArray(n) && n.includes(`object`)) && (t.additionalProperties = isObject(t.additionalProperties) ? closeObjectSchemas(t.additionalProperties) : !1, isObject(t.properties) && (t.properties = mapValues(t.properties, closeObjectSchemas))), Array.isArray(t.items) ? t.items = t.items.map(closeObjectSchemas) : isObject(t.items) && (t.items = closeObjectSchemas(t.items));
	for (let e of [
		`allOf`,
		`anyOf`,
		`oneOf`
	]) {
		let n = t[e];
		Array.isArray(n) && (t[e] = n.map(closeObjectSchemas));
	}
	return isObject(t.definitions) && (t.definitions = mapValues(t.definitions, closeObjectSchemas)), t;
}
function mapValues(e, t) {
	return Object.fromEntries(Object.entries(e).map(([e, n]) => [e, t(n)]));
}
function toSchema(e, t) {
	return e == null || isToolSchema(e) ? e : defineJsonSchema(toJsonObject(e, t));
}
function serializeSchema(e, t) {
	return e == null ? e : toJsonObject(e, t);
}
function toJsonObject(e, t) {
	return emitJsonSchema(e, t);
}
const PORTABLE_BUILTIN_TOOL = Symbol.for(`eve.portable-builtin-tool`);
const PORTABLE_SLEEP_MAX_SECONDS = Symbol.for(`eve.portable-sleep-max-seconds`);
function validateMaxSleepSeconds(e) {
	if (typeof e != `number` || !Number.isFinite(e) || e <= 0 || e > 0x83126e978d4) throw RangeError(`maxSeconds must be a finite number greater than 0 and at most 9007199254740.`);
	return e;
}
function createSleepDescription(e) {
	return `Wait for a specified amount of time before continuing. Use this when a process or condition needs time to change before it is useful to check its progress or status again. One call waits at most ${e >= 60 && e % 60 == 0 ? `${e / 60} ${e === 60 ? `minute` : `minutes`}` : `${e} ${e === 1 ? `second` : `seconds`}`}; call it again to wait longer.`;
}
function createSleepSchema(e = 0x83126e978d4) {
	return strictObj({ seconds: {
		description: e === 0x83126e978d4 ? `How long to wait, in seconds.` : `How long to wait, in seconds, up to ${e}.`,
		exclusiveMinimum: 0,
		maximum: e,
		type: `number`
	} }, [`seconds`]);
}
const toInterruptibleToolModelOutput = (e) => isObject(e) && e.interrupted === !0 ? {
	type: `text`,
	value: "Interrupted: the user sent a new message. Respond to that message instead."
} : {
	type: `json`,
	value: e
};
const sleepDurationMs = (e) => Math.ceil(e * 1e3);
const strictObj = (e, t) => ({
	additionalProperties: !1,
	properties: e,
	...t && { required: t },
	type: `object`
});
const ASK_QUESTION_SCHEMA = strictObj({
	options: {
		description: `Two or three mutually exclusive choices, recommended option first. Omit for an open-ended question. Never include an "Other" option.`,
		items: strictObj({
			description: {
				description: `One short sentence on the impact or tradeoff of choosing this option.`,
				maxLength: 200,
				minLength: 1,
				type: `string`
			},
			id: {
				description: `Optional stable identifier returned as the answer when this option is chosen. Defaults to the option's label.`,
				maxLength: 80,
				minLength: 1,
				type: `string`
			},
			label: {
				description: `User-facing label, 1-5 words.`,
				maxLength: 80,
				minLength: 1,
				type: `string`
			}
		}, [`description`, `label`]),
		maxItems: 3,
		minItems: 2,
		type: `array`
	},
	question: {
		description: `The question to show the user, with the context needed to answer it.`,
		maxLength: 2e3,
		minLength: 1,
		type: `string`
	}
}, [`question`]);
const INTERRUPTED_OUTPUT_SCHEMA_DATA = strictObj({ interrupted: {
	const: !0,
	type: `boolean`
} }, [`interrupted`]);
const ASK_QUESTION_OUTPUT_SCHEMA_DATA = { oneOf: [
	strictObj({
		answer: {
			description: `The chosen option's id (or label when no id was set), or the user's own words.`,
			type: `string`
		},
		status: {
			const: `answered`,
			type: `string`
		}
	}, [`answer`, `status`]),
	INTERRUPTED_OUTPUT_SCHEMA_DATA,
	strictObj({ status: {
		const: `unavailable`,
		type: `string`
	} }, [`status`])
] };
createSleepSchema(0x83126e978d4);
const SLEEP_OUTPUT_SCHEMA_DATA = { oneOf: [strictObj({ waitedSeconds: {
	exclusiveMinimum: 0,
	type: `number`
} }, [`waitedSeconds`]), INTERRUPTED_OUTPUT_SCHEMA_DATA] };
export { ASK_QUESTION_OUTPUT_SCHEMA_DATA, ASK_QUESTION_SCHEMA, PORTABLE_BUILTIN_TOOL, PORTABLE_SLEEP_MAX_SECONDS, SLEEP_OUTPUT_SCHEMA_DATA, UNSPECIFIED_INPUT_SCHEMA, createSleepDescription, createSleepSchema, defineJsonSchema, getStandardSchemaProperties, isPlainJsonSchema, isToolSchema, markPlainJsonSchema, readJsonSchemaEmitter, resolveModelSchema, serializeInputSchema, serializeOutputSchema, sleepDurationMs, toInputSchema, toInterruptibleToolModelOutput, toModelSchema, toOutputSchema, validateMaxSleepSeconds };
