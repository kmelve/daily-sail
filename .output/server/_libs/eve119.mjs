import { isObject } from "./eve19.mjs";
import { ASK_QUESTION_OUTPUT_SCHEMA_DATA, ASK_QUESTION_SCHEMA, PORTABLE_BUILTIN_TOOL, PORTABLE_SLEEP_MAX_SECONDS, SLEEP_OUTPUT_SCHEMA_DATA, createSleepDescription, createSleepSchema, defineJsonSchema, sleepDurationMs, toInterruptibleToolModelOutput, validateMaxSleepSeconds } from "./eve52.mjs";
import { defineResumableTool } from "./eve69.mjs";
import { FRAMEWORK_TOOL, INTERACTION_ONLY } from "./eve53.mjs";
import { isWorkflowToolDefinition } from "./eve95.mjs";
function objectSchema(e, t) {
	return {
		properties: e,
		required: [...t],
		type: `object`
	};
}
function projectKnown(e, t, n) {
	if (Array.isArray(t) && isObject(e) && isObject(e.items)) {
		if (n === void 0 && typeof e.maxItems == `number` && t.length > e.maxItems) return t;
		let r = Array.isArray(n) ? n : void 0;
		return t.map((t, n) => projectKnown(e.items, t, r?.[n]));
	}
	if (!isObject(t) || !isObject(e) || !isObject(e.properties)) return t;
	let r = n === void 0 ? {} : { ...t };
	let i = isObject(n) ? n : void 0;
	for (let [n, a] of Object.entries(e.properties)) i === void 0 ? Object.hasOwn(t, n) && t[n] !== void 0 && (r[n] = projectKnown(a, t[n])) : Object.hasOwn(r, n) ? r[n] = projectKnown(a, r[n], i[n]) : Object.hasOwn(i, n) && i[n] === void 0 && (r[n] = void 0);
	return r;
}
function builtinJsonSchema(e, t) {
	let n = defineJsonSchema(e, t);
	let emit = () => ({ ...structuredClone(e) });
	let finish = (t, n) => n.issues === void 0 ? { value: projectKnown(e, n.value, t) } : n;
	return { "~standard": {
		jsonSchema: {
			input: emit,
			output: emit
		},
		validate: (t) => {
			let r = n[`~standard`].validate(projectKnown(e, t));
			return r instanceof Promise ? r.then((e) => finish(t, e)) : finish(t, r);
		},
		vendor: `eve`,
		version: 1
	} };
}
const ASK_QUESTION_SPEC = {
	onCancel: () => ({ interrupted: !0 }),
	resume: ({ options: e }, t) => {
		let n = t.kind === `answer` ? t.answer : void 0;
		if (!n || n.unavailable) return { done: { status: `unavailable` } };
		let r = e?.find((e) => (e.id ?? e.label) === n.optionId);
		return { done: {
			answer: n.text === void 0 ? n.optionId === void 0 ? `` : r === void 0 ? n.optionId : r.id ?? r.label : n.text,
			status: `answered`
		} };
	},
	start: ({ options: e, question: t }) => ({
		state: e ? { options: e } : {},
		wait: { ask: {
			allowFreeform: !0,
			display: e === void 0 ? `text` : `select`,
			...e && { options: e.map((e) => ({
				description: e.description,
				id: e.id ?? e.label,
				label: e.label
			})) },
			prompt: t
		} }
	})
};
const SLEEP_SPEC = {
	onCancel: () => ({ interrupted: !0 }),
	resume: ({ seconds: e }) => ({ done: { waitedSeconds: e } }),
	start: ({ seconds: e }, t) => ({
		state: { seconds: e },
		wait: { wakeAt: t.now() + sleepDurationMs(e) }
	})
};
const DEFAULT_ASK_QUESTION = Object.assign(defineResumableTool({
	...ASK_QUESTION_SPEC,
	builtinId: `eve:ask_question`,
	description: "Ask the user a question and wait for the answer. Use this only when you cannot make good progress without the user's input: to choose between materially different approaches, fill in a missing requirement, or confirm something risky or irreversible. Do not ask for information you can find with your other tools, and do not ask the user to confirm routine steps.\n\nUsage:\n- Ask one focused question that includes the context needed to answer it.\n- For a decision, offer 2-3 mutually exclusive options. Put the option you recommend first and end its label with \"(Recommended)\".\n- Do not add an \"Other\" option; the user can always type their own answer.\n- The result's `answer` is the chosen option's label or the user's own words.\n- If the question stopped early because a new message arrived, respond to that message instead.\n- If the status is \"unavailable\", no one can answer in this session; continue with your best judgment and state the assumption you made.",
	inputSchema: builtinJsonSchema(ASK_QUESTION_SCHEMA, (e) => {
		if (!isObject(e) || !Array.isArray(e.options)) return;
		let t = e.options.map((e) => isObject(e) ? e.label : void 0);
		if (new Set(t).size !== t.length) return `Option labels must be unique.`;
		let n = e.options.map((e) => isObject(e) ? typeof e.id == `string` ? e.id : e.label : void 0);
		return new Set(n).size === n.length ? void 0 : `Option ids must be unique.`;
	}),
	outputSchema: builtinJsonSchema(ASK_QUESTION_OUTPUT_SCHEMA_DATA),
	toModelOutput: toInterruptibleToolModelOutput
}), {
	[FRAMEWORK_TOOL]: !0,
	[INTERACTION_ONLY]: !0
});
function createCoreSleepTool(e) {
	let t = e === void 0 ? 0x83126e978d4 : validateMaxSleepSeconds(e);
	let n = createSleepSchema(t);
	let r = e === void 0 ? "Wait for a specified amount of time before continuing. Use this when a process or condition needs time to change before it is useful to check its progress or status again." : createSleepDescription(t);
	return Object.assign(defineResumableTool({
		...SLEEP_SPEC,
		builtinId: `eve:sleep`,
		description: r,
		inputSchema: builtinJsonSchema(n, (e) => {
			if (!isObject(e) || typeof e.seconds != `number` || !Number.isFinite(e.seconds)) return `Expected finite number`;
			if (e.seconds <= 0) return `Expected seconds > 0`;
			if (e.seconds > t) return `Expected seconds <= ${t}`;
		}),
		outputSchema: builtinJsonSchema(SLEEP_OUTPUT_SCHEMA_DATA),
		toModelOutput: toInterruptibleToolModelOutput
	}), {
		[FRAMEWORK_TOOL]: !0,
		[INTERACTION_ONLY]: !0
	});
}
const DEFAULT_SLEEP = createCoreSleepTool();
function lowerPortableTool(e, t, n = !1) {
	if (isObject(t)) {
		let e = Reflect.get(t, PORTABLE_BUILTIN_TOOL);
		if (e === `ask_question`) return DEFAULT_ASK_QUESTION;
		if (e === `sleep`) {
			let e = Reflect.get(t, PORTABLE_SLEEP_MAX_SECONDS);
			return typeof e == `number` ? createCoreSleepTool(e) : DEFAULT_SLEEP;
		}
	}
	if (!n && isWorkflowToolDefinition(t)) throw Error(`Tool "${e}" uses defineWorkflowTool(), which requires the Workflow runtime (eve dev / eve start). In createAgent(), define ordinary tools with defineTool().`);
}
export { DEFAULT_ASK_QUESTION, DEFAULT_SLEEP, builtinJsonSchema, lowerPortableTool, objectSchema };
