const ANSWER_KEYS = /* @__PURE__ */ new Set([
	`interactionId`,
	`optionId`,
	`text`
]);
function validateAnswer(e) {
	if (typeof e != `object` || !e || Array.isArray(e)) return `expected an object.`;
	for (let t of Object.keys(e)) if (!ANSWER_KEYS.has(t)) return `unrecognized key "${t}".`;
	if (typeof e.interactionId != `string`) return `interactionId must be a string.`;
	if (e.optionId !== void 0 && typeof e.optionId != `string`) return `optionId must be a string.`;
	if (e.text !== void 0 && typeof e.text != `string`) return `text must be a string.`;
	let t = { interactionId: e.interactionId };
	return e.optionId !== void 0 && (t.optionId = e.optionId), e.text !== void 0 && (t.text = e.text), t;
}
function parseSingleAnswer(e, t) {
	let n = validateAnswer(e);
	if (typeof n == `string`) {
		let e = t === void 0 ? `Invalid answer` : `Invalid answer at index ${t}`;
		throw TypeError(`${e}: ${n}`);
	}
	return n;
}
function parseAnswers(e) {
	if (!Array.isArray(e)) throw TypeError(`Invalid answers: expected an array.`);
	return e.map((e, t) => parseSingleAnswer(e, t));
}
function isAnswer(e) {
	return typeof validateAnswer(e) != `string`;
}
export { isAnswer, parseAnswers };
