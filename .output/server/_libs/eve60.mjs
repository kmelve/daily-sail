import { attachClientContext, readClientContext } from "./eve14.mjs";
import { attachInputText, principalOf, readInputText } from "./eve15.mjs";
import { mediaTypeEssence } from "./eve40.mjs";
function turnAnchorOf(e) {
	let t = e.metadata?.["eve.turn"];
	return typeof t == `string` ? t : void 0;
}
function createUserMessage(e, t, n) {
	let r = {
		content: t,
		kind: e,
		role: `user`
	};
	return n === void 0 ? r : {
		...r,
		metadata: n
	};
}
function createImportedHistoryMessages(e, t = []) {
	let n = function(e) {
		let t = 0;
		for (let n of e) if (n.role === `assistant` && typeof n.content != `string`) for (let e of n.content) {
			if (e.type !== `tool-call` || !e.toolCallId.startsWith(`imported_`)) continue;
			let n = Number(e.toolCallId.slice(9));
			Number.isInteger(n) && n >= t && (t = n + 1);
		}
		return t;
	}(t);
	let r = [];
	for (let t of e) {
		if (t.role === `user`) {
			let e = t.text === void 0 ? t.parts.some((e) => e.type === `file`) ? userContentOf(t.parts) : t.parts.map((e) => e.type === `text` ? e.text : ``).join(`
`) : t.text;
			r.push(createUserMessage(`user`, e, { ["eve.imported"]: !0 }));
			continue;
		}
		if (`text` in t && t.text !== void 0) {
			r.push({
				content: t.text,
				role: `assistant`
			});
			continue;
		}
		let { messages: e, nextIndex: i } = lowerAssistantHistoryParts(t.parts, n);
		n = i, r.push(...e);
	}
	return r;
}
function lowerAssistantHistoryParts(e, t) {
	let n = t;
	let r = [];
	let i = [];
	let a = [];
	let flushCalls = () => {
		a.length !== 0 && (r.push({
			content: [...i, ...a.map(({ call: e, toolCallId: t }) => ({
				input: e.input ?? {},
				toolCallId: t,
				toolName: e.name,
				type: `tool-call`
			}))],
			role: `assistant`
		}), r.push({
			content: a.map(({ call: e, toolCallId: t }) => ({
				output: e.error === void 0 ? typeof e.output == `string` ? {
					type: `text`,
					value: e.output
				} : {
					type: `json`,
					value: e.output
				} : {
					type: `error-text`,
					value: e.error
				},
				toolCallId: t,
				toolName: e.name,
				type: `tool-result`
			})),
			role: `tool`
		}), i = [], a = []);
	};
	for (let t of e) t.type === `text` ? (flushCalls(), i.push({
		text: t.text,
		type: `text`
	})) : a.push({
		call: t,
		toolCallId: `imported_${String(n++)}`
	});
	return flushCalls(), i.length > 0 && r.push({
		content: i.length === 1 ? i[0].text : i,
		role: `assistant`
	}), {
		messages: r,
		nextIndex: n
	};
}
function createFrameworkUserMessage(e, t, n) {
	return createUserMessage(e, t, n);
}
function anchorToTurn(e, t) {
	let n = e.metadata;
	return {
		...e,
		metadata: {
			...n,
			["eve.turn"]: t
		}
	};
}
function messageOriginOf(e) {
	return e.metadata?.["eve.origin"] === `injected` ? `injected` : void 0;
}
function isUserMessageKind(e) {
	return e === `user` || isFrameworkMessageKind(e);
}
function isUserModelMessage(e) {
	if (e.role !== `user`) return !1;
	let { kind: t } = e;
	return isUserMessageKind(t);
}
function validateHarnessModelMessages(e) {
	let t = [];
	for (let n of e) if (n.role !== `user`) t.push(n);
	else {
		if (!isUserModelMessage(n)) throw TypeError(`Expected every user-role model message to have a kind.`);
		t.push(n);
	}
	return t;
}
function isFrameworkMessageKind(e) {
	return e === `context.instruction` || e === `context.state` || e === `context.compaction` || e === `memory.load` || e === `execution.continuation` || e === `execution.retry` || e === `task.result`;
}
function markFrameworkStepInput(e, t) {
	return {
		...e,
		frameworkMessageKind: t
	};
}
function frameworkMessageKindForStepInput(e) {
	if (e === void 0) return;
	let { frameworkMessageKind: t } = e;
	return isFrameworkMessageKind(t) ? t : void 0;
}
function mergeUploadPolicies(e, t) {
	return e === void 0 ? t : t === void 0 ? e : e === `disabled` || t === `disabled` ? `disabled` : {
		allowedMediaTypes: function(e, t) {
			if (e === `*`) return t;
			if (t === `*`) return e;
			let n = e.map(mediaTypeEssence);
			let r = t.map(mediaTypeEssence);
			let matches = (e, t) => e === `*/*` || e === t || e.endsWith(`/*`) && t.startsWith(e.slice(0, -1));
			let i = /* @__PURE__ */ new Set();
			for (let e of n) r.some((t) => matches(t, e)) && i.add(e);
			for (let e of r) n.some((t) => matches(t, e)) && i.add(e);
			return [...i];
		}(e.allowedMediaTypes, t.allowedMediaTypes),
		maxBytes: Math.min(e.maxBytes, t.maxBytes)
	};
}
function coalesceList(e, t) {
	let n = [...e ?? [], ...t ?? []];
	return n.length > 0 ? n : void 0;
}
function hasTurnPayload(e) {
	return e.message !== void 0 || e.context !== void 0 && e.context.length > 0 || e.history !== void 0 && e.history.length > 0;
}
function coalesceTurnInputs(e, t) {
	let n = coalesceList(e.answers, t.answers);
	let r = hasTurnPayload(e);
	let i = hasTurnPayload(t);
	let a = e.auth === void 0 ? t.auth : t.auth === void 0 || !i ? e.auth : t.auth;
	let o = [];
	let s = /* @__PURE__ */ new Set();
	let pushSteered = (e) => {
		if (e == null) return;
		let t = principalOf(e);
		t === "anonymous" || s.has(t) || (s.add(t), o.push(e));
	};
	for (let t of e.steeredBy ?? []) pushSteered(t);
	r && i && e.auth !== void 0 && t.auth !== void 0 && principalOf(e.auth) !== principalOf(t.auth) && pushSteered(e.auth);
	for (let e of t.steeredBy ?? []) pushSteered(e);
	let c = o.length > 0 ? o : void 0;
	let l = function(e, t) {
		let n = normalizeMessage(e);
		let r = normalizeMessage(t);
		return n === void 0 ? r : r === void 0 ? n : appendMessage({
			appended: r,
			existing: n
		});
	}(e.message, t.message);
	let u = coalesceList(e.context, t.context);
	let d = coalesceList(e.history, t.history);
	let f = coalesceList(e.deliveries, t.deliveries);
	let p = function(e, t) {
		let n = frameworkMessageKindForStepInput(e);
		let r = frameworkMessageKindForStepInput(t);
		return e.message === void 0 ? r : t.message === void 0 || n === r ? n : void 0;
	}(e, t);
	let m = coalesceList(readClientContext(e), readClientContext(t));
	let h = t.metadata ?? e.metadata;
	let g = t.outputSchema ?? e.outputSchema;
	let _ = mergeUploadPolicies(e.uploadPolicy, t.uploadPolicy);
	let v = {
		...f && { deliveries: f },
		...n && { answers: n },
		...a !== void 0 && { auth: a },
		...c !== void 0 && { steeredBy: c },
		...l !== void 0 && { message: l },
		...u && { context: u },
		...d && { history: d },
		...h !== void 0 && { metadata: h },
		...g !== void 0 && { outputSchema: g },
		..._ !== void 0 && { uploadPolicy: _ }
	};
	let y = normalizeMessage(e.message) === void 0 ? readInputText(t) : normalizeMessage(t.message) === void 0 ? readInputText(e) : void 0;
	return attachClientContext(attachInputText(p === void 0 ? v : markFrameworkStepInput(v, p), y), m);
}
function normalizeMessage(e) {
	if (e === void 0) return;
	if (typeof e == `string`) return e.trim().length > 0 ? e : void 0;
	let t = e.filter((e) => e.type !== `text` || e.text.trim().length > 0);
	if (t.length !== 0) return t.length === e.length ? e : t;
}
function normalizeModelMessages(e) {
	return e.flatMap((e) => {
		if (typeof e.content == `string`) return e.content.trim().length > 0 ? [e] : [];
		let t = e.content.filter((e) => e.type !== `text` || e.text.trim().length > 0);
		return t.length === 0 ? [] : t.length === e.content.length ? [e] : [{
			...e,
			content: t
		}];
	});
}
function resolveAssistantStepText(e, t) {
	for (let t = e.length - 1; t >= 0; --t) {
		let n = e[t];
		if (n?.role !== `assistant`) continue;
		let r = extractMessageText(n);
		if (r.trim().length > 0) return r;
	}
	return t !== void 0 && t.trim().length > 0 ? t : null;
}
function extractMessageText(e) {
	return typeof e.content == `string` ? e.content : Array.isArray(e.content) ? e.content.flatMap((e) => typeof e == `string` ? [e] : `type` in e && e.type === `text` && typeof e.text == `string` ? [e.text] : []).join(``) : ``;
}
function appendMessage(e) {
	return typeof e.existing == `string` && typeof e.appended == `string` ? `${e.existing}

${e.appended}` : [...partsOf(e.existing), ...partsOf(e.appended)];
}
function partsOf(e) {
	return typeof e == `string` ? e.length > 0 ? [{
		text: e,
		type: `text`
	}] : [] : e;
}
function userContentOf(e) {
	return typeof e == `string` ? e : [...e];
}
export { anchorToTurn, appendMessage, coalesceTurnInputs, createFrameworkUserMessage, createImportedHistoryMessages, createUserMessage, frameworkMessageKindForStepInput, isUserMessageKind, isUserModelMessage, markFrameworkStepInput, mergeUploadPolicies, messageOriginOf, normalizeMessage, normalizeModelMessages, resolveAssistantStepText, turnAnchorOf, userContentOf, validateHarnessModelMessages };
