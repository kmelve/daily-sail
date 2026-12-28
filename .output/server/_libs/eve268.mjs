import { SpanKind, SpanStatusCode, isSpanContextValid, trace } from "./opentelemetry__api5.mjs";
import { TraceFlags, metrics } from "./opentelemetry__api4.mjs";
import { context, createTraceState } from "./opentelemetry__api2.mjs";
import { S as S$1, t as t$1 } from "./eve116.mjs";
import { RetryError, convertDataContentToBase64String } from "./ai.mjs";
var e = class {
	constructor(e = {}) {
		this.options = e;
	}
	generateTraceId() {
		let e = this.requested?.traceId;
		return e == null ? m(16) : (this.requested.traceId = void 0, e);
	}
	generateSpanId() {
		let e = this.requested?.spanId;
		return e == null ? m(8) : (this.requested.spanId = void 0, e);
	}
	shouldSample(...e) {
		if (this.requested?.samplingDecision != null) return {
			decision: this.requested.samplingDecision,
			traceState: this.requested.traceState == null ? trace.getSpanContext(e[0])?.traceState : createTraceState(this.requested.traceState)
		};
		if (this.options.sampler != null) return this.options.sampler.shouldSample(...e);
		let t = trace.getSpanContext(e[0]);
		return {
			decision: t == null || !isSpanContextValid(t) || (t.traceFlags & TraceFlags.SAMPLED) !== 0 ? 2 : 0,
			traceState: t?.traceState
		};
	}
	toString() {
		return `AiSdkDurableSampler`;
	}
	captureContext(e, t, n, r) {
		let i = trace.getSpanContext(context.active()), o = i != null && isSpanContextValid(i) ? i : void 0, c = o?.traceId ?? function(e) {
			return h(`${e}:trace`, 4);
		}(e), l = this.shouldSample(context.active(), c, t, n, r, []);
		return {
			traceId: c,
			rootSpanId: p(e, `root`),
			traceFlags: l.decision === 2 ? TraceFlags.SAMPLED : TraceFlags.NONE,
			samplingDecision: l.decision,
			rootAttributes: {
				...r,
				...l.attributes
			},
			traceState: l.traceState?.serialize() ?? o?.traceState?.serialize(),
			...o == null ? {} : { parentSpanContext: {
				traceId: o.traceId,
				spanId: o.spanId,
				traceFlags: o.traceFlags,
				traceState: o.traceState?.serialize()
			} }
		};
	}
	withIds(e, t) {
		let n = this.requested;
		this.requested = { ...e };
		try {
			return t();
		} finally {
			this.requested = n;
		}
	}
};
function p(e, ...t) {
	return h([e, ...t].join(`:`), 2);
}
function m(e) {
	let t = crypto.getRandomValues(new Uint8Array(e));
	return g(Array.from(t, (e) => e.toString(16).padStart(2, `0`)).join(``));
}
function h(e, t) {
	let n = ``;
	for (let r = 0; r < t; r++) {
		let t = (0x811c9dc5 ^ Math.imul(r + 1, 0x9e3779b1)) >>> 0;
		for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
		n += t.toString(16).padStart(8, `0`);
	}
	return g(n);
}
function g(e) {
	return /^0+$/.test(e) ? `${e.slice(0, -1)}1` : e;
}
function _(e) {
	let t = e.toLowerCase();
	for (let [e, n] of [
		[`google.vertex`, `gcp.vertex_ai`],
		[`google.generative-ai`, `gcp.gemini`],
		[`google-vertex`, `gcp.vertex_ai`],
		[`amazon-bedrock`, `aws.bedrock`],
		[`azure-openai`, `azure.ai.openai`],
		[`anthropic`, `anthropic`],
		[`openai`, `openai`],
		[`azure`, `azure.ai.inference`],
		[`google`, `gcp.gemini`],
		[`mistral`, `mistral_ai`],
		[`cohere`, `cohere`],
		[`bedrock`, `aws.bedrock`],
		[`groq`, `groq`],
		[`deepseek`, `deepseek`],
		[`perplexity`, `perplexity`],
		[`xai`, `x_ai`]
	]) if (t === e || t.startsWith(e + `.`) || t.startsWith(e + `-`)) return n;
	return e;
}
function v(e) {
	return {
		"ai.generateText": `invoke_agent`,
		"ai.streamText": `invoke_agent`,
		"ai.generateObject": `invoke_agent`,
		"ai.streamObject": `invoke_agent`,
		"ai.workflowAgent.stream": `invoke_agent`,
		"ai.harness": `invoke_agent`,
		"ai.embed": `embeddings`,
		"ai.embedMany": `embeddings`,
		"ai.rerank": `rerank`,
		"ai.generateSpeech": `ai.generateSpeech`,
		"ai.transcribe": `ai.transcribe`,
		"ai.streamTranscribe": `ai.streamTranscribe`
	}[e] ?? e;
}
function y(e) {
	return typeof e == `string` ? [{
		type: `text`,
		content: e
	}] : Array.isArray(e) ? e.map((e) => ({
		type: `text`,
		content: e.content
	})) : [{
		type: `text`,
		content: e.content
	}];
}
function b({ role: e, text: t, partMetadata: n }) {
	return {
		type: `text`,
		content: t,
		...e === `assistant` && function(e) {
			let t = e?.anthropic;
			return typeof t == `object` && !!t && t.type === `compaction`;
		}(n) && { providerMetadata: { anthropic: { type: `compaction` } } }
	};
}
function ee(e) {
	return typeof e != `object` || !e ? !1 : ArrayBuffer.isView(e) ? Object.prototype.toString.call(e) === `[object Uint8Array]` : Object.prototype.toString.call(e) === `[object ArrayBuffer]`;
}
function te(e) {
	return ee(e) ? convertDataContentToBase64String(e) : e;
}
function ne(e) {
	if (typeof e != `object` || !e || !(`type` in e)) return e;
	switch (e.type) {
		case `file`: {
			let t = e.data;
			if (ee(t)) return {
				...e,
				data: convertDataContentToBase64String(t)
			};
			if (typeof t == `object` && t && `type` in t && t.type === `data` && `data` in t) {
				let n = te(t.data);
				if (n !== t.data) return {
					...e,
					data: {
						...t,
						data: n
					}
				};
			}
			return e;
		}
		case `file-data`:
		case `image-data`: {
			let t = te(e.data);
			return t === e.data ? e : {
				...e,
				data: t
			};
		}
		default: return e;
	}
}
function x(e) {
	if (typeof e != `object` || !e || !(`type` in e)) return e;
	switch (e.type) {
		case `text`:
		case `error-text`:
		case `json`:
		case `error-json`: return e.value;
		case `execution-denied`: return {
			denied: !0,
			reason: e.reason
		};
		case `content`: return Array.isArray(e.value) ? {
			...e,
			value: e.value.map(ne)
		} : e;
		default: return e;
	}
}
function S({ data: e, mediaType: t }) {
	let n = (() => {
		if (typeof e == `object` && e && !(e instanceof URL) && !(e instanceof Uint8Array) && !(e instanceof ArrayBuffer) && `type` in e) {
			let t = e;
			switch (t.type) {
				case `data`: return t.data;
				case `url`: return t.url;
				case `text`: return t.text;
				default: return ``;
			}
		}
		return e;
	})();
	return n instanceof URL || typeof n == `string` && (n.startsWith(`http://`) || n.startsWith(`https://`)) ? {
		type: `uri`,
		modality: C(t),
		mime_type: t ?? null,
		uri: n.toString()
	} : {
		type: `blob`,
		modality: C(t),
		mime_type: t ?? null,
		content: convertDataContentToBase64String(n)
	};
}
function C(e) {
	return !e || e.startsWith(`image/`) ? `image` : e.startsWith(`video/`) ? `video` : e.startsWith(`audio/`) ? `audio` : `image`;
}
function w(e) {
	return e.map((e) => {
		if (e.role === `system`) return {
			role: `system`,
			parts: [{
				type: `text`,
				content: e.content
			}]
		};
		let t = e.content.map((t) => function(e, t) {
			switch (e.type) {
				case `text`: return b({
					role: t,
					text: e.text,
					partMetadata: e.providerOptions
				});
				case `reasoning`: return {
					type: `reasoning`,
					content: e.text
				};
				case `tool-call`: return {
					type: `tool_call`,
					id: e.toolCallId ?? null,
					name: e.toolName,
					arguments: e.input
				};
				case `tool-result`: return {
					type: `tool_call_response`,
					id: e.toolCallId ?? null,
					response: x(e.output)
				};
				case `file`:
				case `reasoning-file`: return S({
					data: e.data,
					mediaType: e.mediaType
				});
				case `tool-approval-response`: return {
					type: `tool_approval_response`,
					approval_id: e.approvalId,
					approved: e.approved,
					reason: e.reason
				};
				case `custom`: return {
					type: `custom`,
					kind: e.kind
				};
				default: return { type: String(e.type) };
			}
		}(t, e.role));
		return {
			role: e.role,
			parts: t
		};
	});
}
function T({ prompt: e, messages: t }) {
	let n = [];
	if (typeof e == `string`) n.push({
		role: `user`,
		parts: [{
			type: `text`,
			content: e
		}]
	});
	else if (Array.isArray(e)) for (let t of e) {
		let e = re(t);
		e && n.push(e);
	}
	if (t) for (let e of t) {
		let t = re(e);
		t && n.push(t);
	}
	return n;
}
function re(e) {
	return e.role === `system` ? {
		role: `system`,
		parts: [{
			type: `text`,
			content: e.content
		}]
	} : e.role === `user` ? typeof e.content == `string` ? {
		role: `user`,
		parts: [{
			type: `text`,
			content: e.content
		}]
	} : {
		role: `user`,
		parts: e.content.map((e) => {
			switch (e.type) {
				case `text`: return b({
					role: `user`,
					text: e.text,
					partMetadata: e.providerOptions
				});
				case `image`: {
					let t = e.image;
					return t instanceof URL ? {
						type: `uri`,
						modality: `image`,
						mime_type: e.mediaType ?? null,
						uri: t.toString()
					} : typeof t == `string` ? t.startsWith(`http://`) || t.startsWith(`https://`) ? {
						type: `uri`,
						modality: `image`,
						mime_type: e.mediaType ?? null,
						uri: t
					} : {
						type: `blob`,
						modality: `image`,
						mime_type: e.mediaType ?? null,
						content: t
					} : {
						type: `blob`,
						modality: `image`,
						mime_type: e.mediaType ?? null,
						content: convertDataContentToBase64String(t)
					};
				}
				case `file`: return S({
					data: e.data,
					mediaType: e.mediaType
				});
				default: return { type: String(e.type) };
			}
		})
	} : e.role === `assistant` ? typeof e.content == `string` ? {
		role: `assistant`,
		parts: [{
			type: `text`,
			content: e.content
		}]
	} : {
		role: `assistant`,
		parts: e.content.map((e) => {
			switch (e.type) {
				case `text`: return b({
					role: `assistant`,
					text: e.text,
					partMetadata: e.providerOptions
				});
				case `reasoning`: return {
					type: `reasoning`,
					content: e.text
				};
				case `file`:
				case `reasoning-file`: return S({
					data: e.data,
					mediaType: e.mediaType
				});
				case `custom`: return {
					type: `custom`,
					kind: e.kind
				};
				case `tool-call`: return {
					type: `tool_call`,
					id: e.toolCallId ?? null,
					name: e.toolName,
					arguments: e.input
				};
				case `tool-result`: return {
					type: `tool_call_response`,
					id: e.toolCallId ?? null,
					response: x(e.output)
				};
				case `tool-approval-request`: return {
					type: `tool_approval_request`,
					approval_id: e.approvalId,
					tool_call_id: e.toolCallId,
					reason: e.reason
				};
				default: return { type: String(e.type) };
			}
		})
	} : e.role === `tool` ? {
		role: `tool`,
		parts: e.content.map((e) => {
			switch (e.type) {
				case `tool-result`: return {
					type: `tool_call_response`,
					id: e.toolCallId ?? null,
					response: x(e.output)
				};
				case `tool-approval-response`: return {
					type: `tool_approval_response`,
					approval_id: e.approvalId,
					approved: e.approved,
					reason: e.reason
				};
				default: return { type: String(e.type) };
			}
		})
	} : e;
}
function E({ content: e, finishReason: t }) {
	let n = [];
	for (let t of e) switch (t.type) {
		case `text`:
			(t.text.length > 0 || t.providerMetadata != null) && n.push(b({
				role: `assistant`,
				text: t.text,
				partMetadata: t.providerMetadata
			}));
			break;
		case `reasoning`:
			n.push({
				type: `reasoning`,
				content: t.text
			});
			break;
		case `file`:
		case `reasoning-file`:
			n.push(S({
				data: t.file.base64,
				mediaType: t.file.mediaType
			}));
			break;
		case `custom`:
			n.push({
				type: `custom`,
				kind: t.kind
			});
			break;
		case `tool-call`:
			n.push({
				type: `tool_call`,
				id: t.toolCallId,
				name: t.toolName,
				arguments: t.input
			});
			break;
		case `tool-result`:
			n.push({
				type: `tool_call_response`,
				id: t.toolCallId,
				response: t.output
			});
			break;
		case `tool-error`:
			n.push({
				type: `tool_call_response`,
				id: t.toolCallId,
				response: t.providerExecuted ? t.error : S$1(t.error)
			});
			break;
		case `tool-approval-request`:
			n.push({
				type: `tool_approval_request`,
				approval_id: t.approvalId,
				tool_call_id: t.toolCall.toolCallId,
				reason: t.reason
			});
			break;
		case `tool-approval-response`:
			n.push({
				type: `tool_approval_response`,
				approval_id: t.approvalId,
				approved: t.approved,
				reason: t.reason
			});
			break;
		case `source`: break;
		default: {
			let e = t;
			n.push({ type: String(e.type) });
		}
	}
	return [{
		role: `assistant`,
		parts: n,
		finish_reason: k(t)
	}];
}
function t({ text: e, reasoning: t, toolCalls: n, toolResults: r, files: i, finishReason: a }) {
	let o = [];
	if (t) for (let e of t) `text` in e && e.text && o.push({
		type: `reasoning`,
		content: e.text
	});
	if (e != null && e.length > 0 && o.push({
		type: `text`,
		content: e
	}), n) for (let e of n) o.push({
		type: `tool_call`,
		id: e.toolCallId,
		name: e.toolName,
		arguments: e.input
	});
	if (r) for (let e of r) o.push({
		type: `tool_call_response`,
		id: e.toolCallId,
		response: e.output
	});
	if (i) for (let e of i) o.push({
		type: `blob`,
		modality: C(e.mediaType),
		mime_type: e.mediaType,
		content: e.base64
	});
	return [{
		role: `assistant`,
		parts: o,
		finish_reason: k(a)
	}];
}
function O({ objectText: e, finishReason: t }) {
	return [{
		role: `assistant`,
		parts: [{
			type: `text`,
			content: e
		}],
		finish_reason: k(t)
	}];
}
function k(e) {
	return {
		stop: `stop`,
		length: `length`,
		"content-filter": `content_filter`,
		"tool-calls": `tool_call`,
		error: `error`,
		other: `stop`,
		unknown: `stop`
	}[e] ?? e;
}
new TextDecoder();
const { btoa: n, atob: r } = globalThis;
Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype), Symbol.toStringTag).get, Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, `byteLength`).get;
function M(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
const ie = /"(?:_|\\u005[Ff])(?:_|\\u005[Ff])(?:p|\\u0070)(?:r|\\u0072)(?:o|\\u006[Ff])(?:t|\\u0074)(?:o|\\u006[Ff])(?:_|\\u005[Ff])(?:_|\\u005[Ff])"\s*:/, ae = /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/;
function N(e) {
	let t = JSON.parse(e);
	return typeof t != `object` || !t || ie.test(e) === !1 && ae.test(e) === !1 ? t : function(e) {
		let t = [e];
		for (; t.length;) {
			let e = t;
			t = [];
			for (let n of e) {
				if (Object.prototype.hasOwnProperty.call(n, `__proto__`) || Object.prototype.hasOwnProperty.call(n, `constructor`) && n.constructor !== null && typeof n.constructor == `object` && Object.prototype.hasOwnProperty.call(n.constructor, `prototype`)) throw SyntaxError(`Object contains forbidden prototype property`);
				for (let e in n) {
					let r = n[e];
					r && typeof r == `object` && t.push(r);
				}
			}
		}
		return e;
	}(t);
}
function oe(e) {
	let { stackTraceLimit: t } = Error;
	try {
		Error.stackTraceLimit = 0;
	} catch {
		return N(e);
	}
	try {
		return N(e);
	} finally {
		Error.stackTraceLimit = t;
	}
}
function P(e) {
	if (e.type !== `provider`) return e;
	let t = e.args;
	if (!M(t)) return e;
	if (e.id === `openai.mcp`) return {
		...e,
		args: {
			...t,
			...t.authorization == null ? {} : { authorization: `[redacted]` },
			...M(t.headers) ? { headers: Object.fromEntries(Object.keys(t.headers).map((e) => [e, `[redacted]`])) } : {}
		}
	};
	if (e.id === `google.mcp_server`) return M(t.headers) ? {
		...e,
		args: {
			...t,
			headers: Object.fromEntries(Object.keys(t.headers).map((e) => [e, `[redacted]`]))
		}
	} : e;
	let n = e.id === `openai.code_interpreter` ? `container` : e.id === `openai.shell` ? `environment` : void 0;
	if (n == null) return e;
	let r = t[n];
	if (!M(r)) return e;
	let i = r.networkPolicy;
	return !M(i) || !Array.isArray(i.domainSecrets) ? e : {
		...e,
		args: {
			...t,
			[n]: {
				...r,
				networkPolicy: {
					...i,
					domainSecrets: i.domainSecrets.map((e) => M(e) && `value` in e ? {
						...e,
						value: `[redacted]`
					} : e)
				}
			}
		}
	};
}
function F(e) {
	return JSON.stringify(e.map((e) => ({
		...e,
		content: typeof e.content == `string` ? e.content : e.content.map((e) => e.type === `file` ? {
			...e,
			data: L(e.data)
		} : e.type === `tool-result` && e.output.type === `content` ? {
			...e,
			output: {
				...e.output,
				value: e.output.value.map((e) => e.type === `file` && e.data.type === `data` ? {
					...e,
					data: {
						...e.data,
						data: convertDataContentToBase64String(e.data.data)
					}
				} : e)
			}
		} : e)
	})));
}
function I(e) {
	return JSON.stringify(function(e) {
		return Array.isArray(e);
	}(e) ? e.map((e) => e.type === `file` ? {
		...e,
		data: L(e.data)
	} : e) : e);
}
function L(e) {
	if (typeof e == `string`) return e;
	if (e instanceof URL) return e.toString();
	if (e instanceof Uint8Array || e instanceof ArrayBuffer) return convertDataContentToBase64String(e);
	switch (e.type) {
		case `data`: return convertDataContentToBase64String(e.data);
		case `url`: return e.url.toString();
		case `reference`: return e.reference;
		case `text`: return e.text;
		default: return e;
	}
}
function R(e, t) {
	let n = RetryError.isInstance(t) ? t.lastError : t;
	t$1.isInstance(n) && n.statusCode != null && e.setAttribute(`http.response.status_code`, n.statusCode), t instanceof Error ? (e.recordException({
		name: t.name,
		message: t.message,
		stack: t.stack
	}), e.setStatus({
		code: SpanStatusCode.ERROR,
		message: t.message
	})) : e.setStatus({ code: SpanStatusCode.ERROR });
}
const se = {
	inputtokens: `input_tokens`,
	prompttokens: `input_tokens`,
	prompttokencount: `input_tokens`,
	totalinputtokens: `input_tokens`,
	outputtokens: `output_tokens`,
	completiontokens: `output_tokens`,
	completiontokencount: `output_tokens`,
	candidatestokencount: `output_tokens`,
	totaltokens: `total_tokens`,
	totaltokencount: `total_tokens`
};
function ce(e) {
	let t = e.replace(/[^a-zA-Z0-9]/g, ``).toLowerCase();
	return se[t] ?? e.replace(/([a-z0-9])([A-Z])/g, `$1_$2`).replace(/[^a-zA-Z0-9]+/g, `_`).replace(/^_+|_+$/g, ``).toLowerCase();
}
function z({ usage: e, prefix: t }) {
	let n = {}, r = (e, i) => {
		if (typeof e == `number`) Number.isFinite(e) && i.length > 0 && (n[`${t}.${i.join(`.`)}`] = e);
		else if (typeof e == `object` && e && !Array.isArray(e)) for (let [t, n] of Object.entries(e)) {
			let e = ce(t);
			e !== `` && r(n, [...i, e]);
		}
	};
	return r(e, []), n;
}
function B(e) {
	if (e == null) return {};
	try {
		let t = new URL(e);
		return t.protocol !== `http:` && t.protocol !== `https:` ? {} : {
			"server.address": t.hostname.replace(/^\[|\]$/g, ``),
			"server.port": t.port === `` ? t.protocol === `https:` ? 443 : 80 : Number(t.port)
		};
	} catch {
		return {};
	}
}
function le(e) {
	return typeof e == `string` || typeof e == `number` || typeof e == `boolean`;
}
function V(e) {
	if (!Array.isArray(e)) return typeof e == `number` && !Number.isFinite(e) ? void 0 : e;
	let t = new Set(e.filter(le).map((e) => typeof e));
	if (t.size !== 1) return;
	let [n] = t;
	if (n === `string`) return e.filter((e) => typeof e == `string`);
	if (n === `number`) {
		let t = e.filter((e) => typeof e == `number`);
		return t.every(Number.isFinite) ? t : void 0;
	}
	return e.filter((e) => typeof e == `boolean`);
}
function H(e, t) {
	if (!function(e) {
		return e?.isEnabled !== !1;
	}(e)) return {};
	let n = {};
	for (let [r, i] of Object.entries(t)) {
		if (i == null) continue;
		if (typeof i == `object` && `input` in i && typeof i.input == `function`) {
			if (e?.recordInputs === !1) continue;
			let t = i.input();
			if (t != null) {
				let e = V(t);
				e != null && (n[r] = e);
			}
			continue;
		}
		if (typeof i == `object` && `output` in i && typeof i.output == `function`) {
			if (e?.recordOutputs === !1) continue;
			let t = i.output();
			if (t != null) {
				let e = V(t);
				e != null && (n[r] = e);
			}
			continue;
		}
		let t = V(i);
		t != null && (n[r] = t);
	}
	return n;
}
const ue = {
	usage: !1,
	providerMetadata: !1,
	embedding: !1,
	reranking: !1,
	experimental_decision: !1,
	experimental_extraction: !1,
	runtimeContext: !1,
	headers: !1,
	toolChoice: !1,
	schema: !1
};
function U(e) {
	let t = {};
	for (let [n, r] of Object.entries(e ?? {})) de(t, `ai.settings.context.${n}`, r);
	return t;
}
function de(e, t, n) {
	if (n != null) {
		if (Array.isArray(n) || typeof n != `object`) e[t] = n;
		else for (let [r, i] of Object.entries(n)) de(e, `${t}.${r}`, i);
	}
}
function W(e) {
	return Object.fromEntries(Object.entries(e ?? {}).filter(([, e]) => e != null).map(([e, t]) => [`ai.request.headers.${e}`, t]));
}
function G(e) {
	return {
		"ai.usage.inputTokenDetails.noCacheTokens": e.inputTokenDetails?.noCacheTokens,
		"ai.usage.outputTokenDetails.textTokens": e.outputTokenDetails?.textTokens,
		"ai.usage.outputTokenDetails.reasoningTokens": e.outputTokenDetails?.reasoningTokens
	};
}
function K(e, t, n) {
	let r = {};
	for (let [i, a] of Object.entries(n)) t[i] && a != null && Object.assign(r, H(e, a));
	return r;
}
function q(e) {
	let t = J(e);
	return t == null ? void 0 : new Date(t);
}
function J(e) {
	let t = typeof e == `object` && e && `timestamp` in e ? e.timestamp : void 0;
	return typeof t == `number` ? t : void 0;
}
function Y(e) {
	return e == null ? void 0 : e / 1e3;
}
var et = class {
	constructor(e = {}) {
		this.callStates = /* @__PURE__ */ new Map(), this.experimental_durable = { captureContext: (e) => {
			if (this.durable == null) return;
			let { spanName: t, rootSpanOptions: n } = this.prepareGenerateStart(e);
			return {
				...this.durable.captureContext(e.callId, t, SpanKind.INTERNAL, n.attributes),
				rootSpanName: t
			};
		} }, this.tracer = e.tracer ?? trace.getTracer(`gen_ai`), this.durable = e.durable, this.agentSpanName = e.agentSpanName, this.supplementalAttributes = {
			...ue,
			usage: e.usage ?? !1,
			providerMetadata: e.providerMetadata ?? !1,
			embedding: e.embedding ?? !1,
			reranking: e.reranking ?? !1,
			experimental_decision: e.experimental_decision ?? e.experimental_evaluation ?? !1,
			experimental_extraction: e.experimental_extraction ?? !1,
			runtimeContext: e.runtimeContext ?? !1,
			headers: e.headers ?? !1,
			toolChoice: e.toolChoice ?? !1,
			schema: e.schema ?? !1
		}, this.enrichSpan = e.enrichSpan;
	}
	withDurableSampling(e, t) {
		let n = e.durableContext ?? e.liveDurableContext;
		return n != null && this.durable != null ? this.durable.withIds({
			samplingDecision: n.samplingDecision,
			traceState: n.traceState
		}, t) : t();
	}
	getCallState(e) {
		return this.callStates.get(e);
	}
	cleanupCallState(e) {
		this.callStates.delete(e);
	}
	recordInferenceDuration(e, { responseTimeMs: t, provider: n, responseModelId: r, errorType: i, endTimestamp: a } = {}) {
		let s = e.inferenceMetrics;
		if (s == null) return;
		e.inferenceMetrics = void 0;
		let c = t ?? (s.startTimestamp != null && a != null ? Math.max(0, a - s.startTimestamp) : performance.now() - s.startTime);
		metrics.getMeter(`gen_ai`).createHistogram(`gen_ai.client.inference.duration`, {
			description: `GenAI client inference operation duration.`,
			unit: `s`,
			advice: { explicitBucketBoundaries: [
				.01,
				.02,
				.04,
				.08,
				.16,
				.32,
				.64,
				1.28,
				2.56,
				5.12,
				10.24,
				20.48,
				40.96,
				81.92
			] }
		}).record(c / 1e3, H(e.telemetry, {
			"gen_ai.operation.name": `chat`,
			"gen_ai.provider.name": _(n ?? s.provider),
			"gen_ai.request.model": s.modelId,
			"gen_ai.response.model": r,
			"error.type": i
		}), e.inferenceContext);
	}
	getAgentSpanName({ operationName: e, modelId: t, functionId: n }) {
		let r = `${e} ${t}`;
		if (e !== `invoke_agent`) return r;
		if (this.agentSpanName === `functionId`) return `invoke_agent ${n ?? t}`;
		if (typeof this.agentSpanName == `function`) try {
			return this.agentSpanName({
				modelId: t,
				functionId: n
			}) ?? r;
		} catch {
			return r;
		}
		return r;
	}
	getSpanAttributes({ attributes: e, spanType: t, operationId: n, callId: r, runtimeContext: i }) {
		let a;
		try {
			a = this.enrichSpan?.({
				spanType: t,
				operationId: n,
				callId: r,
				runtimeContext: i
			});
		} catch {
			a = void 0;
		}
		return {
			...function(e) {
				let t = {};
				for (let [n, r] of Object.entries(e ?? {})) {
					if (r == null) continue;
					let e = V(r);
					e != null && (t[n] = e);
				}
				return t;
			}(a),
			...e
		};
	}
	executeTool({ callId: e, toolCallId: t, execute: n }) {
		let r = this.getCallState(e)?.toolSpans.get(t);
		return r == null ? n() : context.with(r.context, n);
	}
	executeLanguageModelCall({ callId: e, execute: t }) {
		let n = this.getCallState(e), r = n?.inferenceContext ?? n?.stepContext;
		return r == null ? t() : context.with(r, t);
	}
	onStart(e) {
		e.operationId === `ai.generateSpeech` || e.operationId === `ai.transcribe` ? this.onAudioOperationStart(e) : e.operationId === `ai.embed` || e.operationId === `ai.embedMany` ? this.onEmbedOperationStart(e) : e.operationId === `ai.rerank` ? this.onRerankOperationStart(e) : e.operationId === `ai.generateObject` || e.operationId === `ai.streamObject` ? this.onObjectOperationStart(e) : this.onGenerateStart(e);
	}
	experimental_onStreamTranscriptionStart(e) {
		this.onAudioOperationStart(e);
	}
	onAudioOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = _(e.provider), r = v(e.operationId), i = `audio` in e ? e.audio : void 0, a = `text` in e ? e.text : void 0, o = K(t, this.supplementalAttributes, { headers: W(e.headers) }), c = H(t, {
			"gen_ai.operation.name": r,
			"gen_ai.provider.name": n,
			"gen_ai.request.model": e.modelId,
			"gen_ai.agent.name": t.functionId,
			"gen_ai.output.type": e.operationId === `ai.generateSpeech` ? `speech` : `text`,
			"gen_ai.request.stream": e.operationId === `ai.streamTranscribe`,
			"gen_ai.input.messages": a == null ? void 0 : { input: () => JSON.stringify([{
				role: `user`,
				parts: [{
					type: `text`,
					content: a
				}]
			}]) },
			"ai.request.text": a == null ? void 0 : { input: () => a },
			"ai.request.audio.size": i?.byteLength == null ? void 0 : { input: () => i.byteLength },
			"ai.request.audio.media_type": i == null ? void 0 : { input: () => i.mediaType },
			...o
		}), l = this.tracer.startSpan(`${r} ${e.modelId}`, {
			attributes: this.getSpanAttributes({
				attributes: c,
				spanType: `operation`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: void 0
			}),
			kind: SpanKind.CLIENT
		}), u = trace.setSpan(context.active(), l);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: l,
			rootContext: u,
			stepSpan: void 0,
			stepContext: void 0,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: {},
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: void 0,
			baseSupplementalAttributes: o
		});
	}
	prepareGenerateStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = {
			maxOutputTokens: e.maxOutputTokens,
			temperature: e.temperature,
			topP: e.topP,
			topK: e.topK,
			presencePenalty: e.presencePenalty,
			frequencyPenalty: e.frequencyPenalty,
			stopSequences: e.stopSequences,
			seed: e.seed,
			maxRetries: e.maxRetries
		}, r = _(e.provider), i = v(e.operationId), a = e.runtimeContext, o = K(t, this.supplementalAttributes, {
			runtimeContext: U(a),
			headers: W(e.headers)
		}), s = H(t, {
			"gen_ai.operation.name": i,
			"gen_ai.provider.name": r,
			"gen_ai.request.model": e.modelId,
			"gen_ai.agent.name": t.functionId,
			"gen_ai.request.frequency_penalty": e.frequencyPenalty,
			"gen_ai.request.max_tokens": e.maxOutputTokens,
			"gen_ai.request.presence_penalty": e.presencePenalty,
			"gen_ai.request.temperature": e.temperature ?? void 0,
			"gen_ai.request.top_k": e.topK,
			"gen_ai.request.top_p": e.topP,
			"gen_ai.request.stop_sequences": e.stopSequences,
			"gen_ai.request.seed": e.seed,
			"gen_ai.system_instructions": e.instructions == null ? void 0 : { input: () => JSON.stringify(y(e.instructions)) },
			"gen_ai.input.messages": { input: () => JSON.stringify(T({
				prompt: void 0,
				messages: e.messages
			})) },
			...o
		});
		return {
			spanName: e.durableContext?.run.rootSpanName ?? this.getAgentSpanName({
				operationName: i,
				modelId: e.modelId,
				functionId: t.functionId
			}),
			rootSpanOptions: {
				attributes: e.durableContext?.run.rootAttributes ?? this.getSpanAttributes({
					attributes: s,
					spanType: `operation`,
					operationId: e.operationId,
					callId: e.callId,
					runtimeContext: a
				}),
				kind: SpanKind.INTERNAL,
				startTime: q(e)
			},
			telemetry: t,
			settings: n,
			runtimeContext: a,
			baseSupplementalAttributes: o
		};
	}
	onGenerateStart(e) {
		let { spanName: t, rootSpanOptions: n, telemetry: r, settings: a, runtimeContext: o, baseSupplementalAttributes: c } = this.prepareGenerateStart(e), l = e.durableContext?.run, u = context.active(), d;
		l != null && this.durable != null ? (u = trace.deleteSpan(u), l.parentSpanContext != null && (u = trace.setSpanContext(u, {
			...l.parentSpanContext,
			traceState: l.parentSpanContext.traceState == null ? void 0 : createTraceState(l.parentSpanContext.traceState),
			isRemote: !0
		})), d = this.durable.withIds({
			traceId: l.traceId,
			spanId: l.rootSpanId,
			samplingDecision: l.samplingDecision,
			traceState: l.traceState
		}, () => this.tracer.startSpan(t, n, u))) : d = this.tracer.startSpan(t, n);
		let f = d.spanContext(), p = l != null && f.traceId === l.traceId && f.spanId === l.rootSpanId ? l : void 0, m = trace.setSpan(u, d);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: r,
			rootSpan: d,
			rootContext: m,
			stepSpan: void 0,
			stepContext: void 0,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: a,
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: o,
			baseSupplementalAttributes: c,
			durableContext: p
		});
	}
	onObjectOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = {
			maxOutputTokens: e.maxOutputTokens,
			temperature: e.temperature,
			topP: e.topP,
			topK: e.topK,
			presencePenalty: e.presencePenalty,
			frequencyPenalty: e.frequencyPenalty,
			seed: e.seed,
			maxRetries: e.maxRetries
		}, r = _(e.provider), i = v(e.operationId), a = K(t, this.supplementalAttributes, { headers: W(e.headers) }), o = H(t, {
			"gen_ai.operation.name": i,
			"gen_ai.provider.name": r,
			"gen_ai.request.model": e.modelId,
			"gen_ai.agent.name": t.functionId,
			"gen_ai.output.type": `json`,
			"gen_ai.request.frequency_penalty": e.frequencyPenalty,
			"gen_ai.request.max_tokens": e.maxOutputTokens,
			"gen_ai.request.presence_penalty": e.presencePenalty,
			"gen_ai.request.temperature": e.temperature ?? void 0,
			"gen_ai.request.top_k": e.topK,
			"gen_ai.request.top_p": e.topP,
			"gen_ai.request.seed": e.seed,
			"gen_ai.system_instructions": e.system ? { input: () => JSON.stringify(y(e.system)) } : void 0,
			"gen_ai.input.messages": { input: () => JSON.stringify(T({
				prompt: e.prompt,
				messages: e.messages
			})) },
			...a,
			...K(t, this.supplementalAttributes, { schema: {
				"ai.schema": e.schema ? { input: () => JSON.stringify(e.schema) } : void 0,
				"ai.schema.name": e.schemaName,
				"ai.schema.description": e.schemaDescription,
				"ai.settings.output": e.output
			} })
		}), c = this.getAgentSpanName({
			operationName: i,
			modelId: e.modelId,
			functionId: t.functionId
		}), l = this.tracer.startSpan(c, {
			attributes: this.getSpanAttributes({
				attributes: o,
				spanType: `operation`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: void 0
			}),
			kind: SpanKind.INTERNAL
		}), u = trace.setSpan(context.active(), l);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: l,
			rootContext: u,
			stepSpan: void 0,
			stepContext: void 0,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: n,
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: void 0,
			baseSupplementalAttributes: a,
			objectSystemInstructions: e.system
		});
	}
	onObjectStepStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t, r = _(e.provider), i = t.objectSystemInstructions == null ? 0 : y(t.objectSystemInstructions).length, a = e.promptMessages?.slice(i), o = H(n, {
			"gen_ai.operation.name": `chat`,
			"gen_ai.provider.name": r,
			"gen_ai.request.model": e.modelId,
			"gen_ai.output.type": `json`,
			"gen_ai.request.frequency_penalty": t.settings.frequencyPenalty,
			"gen_ai.request.max_tokens": t.settings.maxOutputTokens,
			"gen_ai.request.presence_penalty": t.settings.presencePenalty,
			"gen_ai.request.temperature": t.settings.temperature ?? void 0,
			"gen_ai.request.top_k": t.settings.topK,
			"gen_ai.request.top_p": t.settings.topP,
			"gen_ai.system_instructions": t.objectSystemInstructions == null ? void 0 : { input: () => JSON.stringify(y(t.objectSystemInstructions)) },
			"gen_ai.input.messages": { input: () => a ? JSON.stringify(w(a)) : void 0 },
			...t.baseSupplementalAttributes
		}), c = `chat ${e.modelId}`;
		t.inferenceSpan = this.tracer.startSpan(c, {
			attributes: this.getSpanAttributes({
				attributes: o,
				spanType: `languageModel`,
				operationId: t.operationId,
				callId: e.callId,
				runtimeContext: t.runtimeContext
			}),
			kind: SpanKind.CLIENT
		}, t.rootContext), t.inferenceContext = trace.setSpan(t.rootContext, t.inferenceSpan);
	}
	onObjectStepEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.inferenceSpan) return;
		e.finishReason === `error` && t.inferenceSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t;
		t.inferenceSpan.setAttributes(H(n, {
			...B(e.request.url),
			"gen_ai.response.finish_reasons": [e.finishReason],
			"gen_ai.response.id": e.response.id,
			"gen_ai.response.model": e.response.modelId,
			"gen_ai.usage.input_tokens": e.usage.inputTokens,
			"gen_ai.usage.output_tokens": e.usage.outputTokens,
			"gen_ai.usage.cache_read.input_tokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"gen_ai.output.messages": { output: () => {
				try {
					return JSON.stringify(O({
						objectText: e.objectText,
						finishReason: e.finishReason
					}));
				} catch {
					return e.objectText;
				}
			} },
			...K(n, this.supplementalAttributes, {
				providerMetadata: { "ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0 },
				usage: G(e.usage)
			})
		})), t.inferenceSpan.end(), t.inferenceSpan = void 0, t.inferenceContext = void 0;
	}
	onEmbedOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = e.runtimeContext, r = _(e.provider), i = K(t, this.supplementalAttributes, {
			runtimeContext: U(n),
			headers: W(e.headers)
		}), a = e.value, o = e.operationId === `ai.embedMany`, c = v(e.operationId), l = H(t, {
			"gen_ai.operation.name": c,
			"gen_ai.provider.name": r,
			"gen_ai.request.model": e.modelId,
			...i,
			...K(t, this.supplementalAttributes, { embedding: o ? { "ai.values": { input: () => a.map((e) => JSON.stringify(e)) } } : { "ai.value": { input: () => JSON.stringify(a) } } })
		}), u = `${c} ${e.modelId}`, d = this.tracer.startSpan(u, {
			attributes: this.getSpanAttributes({
				attributes: l,
				spanType: `operation`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: n
			}),
			kind: SpanKind.CLIENT
		}), p = trace.setSpan(context.active(), d);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: d,
			rootContext: p,
			stepSpan: void 0,
			stepContext: void 0,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: { maxRetries: e.maxRetries },
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: n,
			baseSupplementalAttributes: i
		});
	}
	onStepStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t;
		t.runtimeContext = e.runtimeContext;
		let r = H(n, {
			"gen_ai.operation.name": `agent_step`,
			...t.baseSupplementalAttributes,
			...K(n, this.supplementalAttributes, { toolChoice: { "ai.prompt.toolChoice": { input: () => e.stepToolChoice == null ? void 0 : JSON.stringify(e.stepToolChoice) } } })
		}), i = t.rootContext, a = {
			attributes: this.getSpanAttributes({
				attributes: r,
				spanType: `step`,
				operationId: t.operationId,
				callId: e.callId,
				runtimeContext: t.runtimeContext
			}),
			kind: SpanKind.INTERNAL,
			startTime: q(e)
		}, o = () => this.tracer.startSpan(`step ${e.steps.length + 1}`, a, i);
		t.stepSpan = t.durableContext != null && this.durable != null ? this.durable.withIds({
			spanId: p(e.callId, `step`, e.stepNumber),
			samplingDecision: t.durableContext.samplingDecision,
			traceState: t.durableContext.traceState
		}, o) : o(), t.stepContext = trace.setSpan(i, t.stepSpan);
	}
	onLanguageModelCallStart(e) {
		let t = this.getCallState(e.callId);
		if (t?.durableContext) return;
		let n = t ?? this.startDurableModelCall(e);
		if (!n?.stepContext) return;
		n.inferenceSpan != null && (n.inferenceSpan.setStatus({ code: SpanStatusCode.ERROR }), n.inferenceSpan.end(q(e)), n.inferenceSpan = void 0, n.inferenceContext = void 0), this.recordInferenceDuration(n, {
			errorType: `_OTHER`,
			endTimestamp: J(e)
		});
		let { telemetry: r } = n, i = _(e.provider), a = e.tools?.map(P);
		n.inferenceToolDefinitions = a, n.inferenceMetrics = {
			startTime: performance.now(),
			startTimestamp: J(e),
			provider: e.provider,
			modelId: e.modelId
		};
		let o = H(r, {
			"gen_ai.operation.name": `chat`,
			...n.liveDurableContext ? n.baseSupplementalAttributes : {},
			"gen_ai.provider.name": i,
			"gen_ai.request.model": e.modelId,
			"gen_ai.request.frequency_penalty": n.settings.frequencyPenalty,
			"gen_ai.request.max_tokens": n.settings.maxOutputTokens,
			"gen_ai.request.presence_penalty": n.settings.presencePenalty,
			"gen_ai.request.stop_sequences": n.settings.stopSequences,
			"gen_ai.request.temperature": n.settings.temperature ?? void 0,
			"gen_ai.request.top_k": n.settings.topK,
			"gen_ai.request.top_p": n.settings.topP,
			"gen_ai.system_instructions": e.instructions == null ? void 0 : { input: () => JSON.stringify(y(e.instructions)) },
			"gen_ai.input.messages": { input: () => {
				let t = T({
					prompt: void 0,
					messages: e.messages
				});
				return t.length > 0 ? JSON.stringify(t) : void 0;
			} },
			"gen_ai.tool.definitions": { input: () => a ? JSON.stringify(a) : void 0 }
		}), c = this.getSpanAttributes({
			attributes: o,
			spanType: `languageModel`,
			operationId: n.operationId,
			callId: e.callId,
			runtimeContext: n.runtimeContext
		});
		n.inferenceSpan = this.withDurableSampling(n, () => this.tracer.startSpan(`chat ${e.modelId}`, {
			attributes: c,
			kind: SpanKind.CLIENT,
			startTime: q(e)
		}, n.stepContext)), n.inferenceContext = trace.setSpan(n.stepContext, n.inferenceSpan);
	}
	onLanguageModelCallEnd(e) {
		var t;
		let n = this.getCallState(e.callId);
		if (n?.durableContext || !n?.inferenceSpan) return;
		this.recordInferenceDuration(n, {
			responseTimeMs: e.performance.responseTimeMs,
			provider: e.provider,
			responseModelId: e.modelId,
			errorType: e.finishReason === `error` ? `_OTHER` : void 0,
			endTimestamp: J(e)
		}), e.finishReason === `error` && n.inferenceSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: r } = n, i = _(e.provider), a = [...n.inferenceToolDefinitions ?? []], o = new Set(a.flatMap((e) => typeof e.name == `string` ? [e.name] : [])), s = !1;
		for (let t of e.content) t.type === `tool-call` && t.providerExecuted && !o.has(t.toolName) && (a.push({
			type: `extension`,
			name: t.toolName
		}), o.add(t.toolName), s = !0);
		n.inferenceSpan.setAttributes(H(r, {
			...(t = e.performance, {
				"gen_ai.client.operation.duration": Y(t.responseTimeMs),
				"gen_ai.client.operation.time_to_first_chunk": Y(t.timeToFirstOutputMs),
				"gen_ai.client.operation.time_per_output_chunk": Y(t.timeBetweenOutputChunksMs?.avg)
			}),
			...B(e.request?.url),
			"gen_ai.provider.name": i,
			"gen_ai.response.finish_reasons": [e.finishReason],
			"gen_ai.response.id": e.responseId,
			"gen_ai.response.model": e.modelId,
			"gen_ai.usage.input_tokens": e.usage.inputTokens,
			"gen_ai.usage.output_tokens": e.usage.outputTokens,
			"gen_ai.usage.cache_read.input_tokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"gen_ai.usage.cache_creation.input_tokens": e.usage.inputTokenDetails?.cacheWriteTokens,
			"gen_ai.output.messages": { output: () => JSON.stringify(E({
				content: e.content,
				finishReason: e.finishReason
			})) },
			"gen_ai.tool.definitions": s ? { input: () => JSON.stringify(a) } : void 0,
			...K(r, this.supplementalAttributes, {
				providerMetadata: { "ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0 },
				usage: G(e.usage)
			})
		}));
		let c = /* @__PURE__ */ new Map();
		for (let t of e.content) (t.type === `tool-error` || t.type === `tool-result` && t.preliminary !== !0) && c.set(t.toolCallId, t);
		let l = q(e), u = /* @__PURE__ */ new Set();
		for (let t of e.content) {
			if (t.type !== `tool-call` || !t.providerExecuted || u.has(t.toolCallId)) continue;
			u.add(t.toolCallId);
			let i = {
				attributes: this.getSpanAttributes({
					attributes: H(r, {
						"gen_ai.operation.name": `execute_tool`,
						"gen_ai.tool.name": t.toolName,
						"gen_ai.tool.call.id": t.toolCallId,
						"gen_ai.tool.type": `extension`,
						"gen_ai.tool.call.arguments": { input: () => JSON.stringify(t.input) }
					}),
					spanType: `tool`,
					operationId: n.operationId,
					callId: e.callId,
					runtimeContext: n.runtimeContext
				}),
				kind: SpanKind.INTERNAL,
				startTime: l
			}, a = this.withDurableSampling(n, () => this.tracer.startSpan(`execute_tool ${t.toolName}`, i, n.inferenceContext)), o = c.get(t.toolCallId);
			if (o?.type === `tool-result`) try {
				a.setAttributes(H(r, { "gen_ai.tool.call.result": { output: () => JSON.stringify(o.output) } }));
			} catch {}
			else o?.type === `tool-error` && R(a, o.error);
			a.end(l);
		}
		n.inferenceSpan.end(l), n.inferenceSpan = void 0, n.inferenceContext = void 0, n.inferenceToolDefinitions = void 0, n.liveDurableContext && this.cleanupCallState(e.callId);
	}
	startDurableModelCall(e) {
		let t = e.durableContext;
		if (t?.phase !== `live` || t.stepNumber == null || this.durable == null) return;
		let n = t.run, r = trace.setSpanContext(context.active(), {
			traceId: n.traceId,
			spanId: p(e.callId, `step`, t.stepNumber),
			traceFlags: n.traceFlags,
			traceState: n.traceState == null ? void 0 : createTraceState(n.traceState),
			isRemote: !0
		}), a = {
			operationId: `ai.workflowAgent.stream`,
			telemetry: {
				recordInputs: e.recordInputs,
				recordOutputs: e.recordOutputs,
				functionId: e.functionId
			},
			rootSpan: void 0,
			rootContext: void 0,
			stepSpan: void 0,
			stepContext: r,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: {
				maxOutputTokens: e.maxOutputTokens,
				temperature: e.temperature,
				topP: e.topP,
				topK: e.topK,
				presencePenalty: e.presencePenalty,
				frequencyPenalty: e.frequencyPenalty,
				stopSequences: e.stopSequences,
				seed: e.seed
			},
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: t.runtimeContext,
			baseSupplementalAttributes: K({
				recordInputs: e.recordInputs,
				recordOutputs: e.recordOutputs
			}, this.supplementalAttributes, {
				runtimeContext: U(t.runtimeContext),
				headers: W(t.headers)
			}),
			liveDurableContext: n
		};
		return this.callStates.set(e.callId, a), a;
	}
	endDurableModelCall(e, { error: t, errorType: n, endTimestamp: r }) {
		let i = this.getCallState(e);
		i?.liveDurableContext && (this.recordInferenceDuration(i, {
			errorType: n,
			endTimestamp: r
		}), i.inferenceSpan && (t !== void 0 && R(i.inferenceSpan, t), i.inferenceSpan.end(r == null ? void 0 : new Date(r))), this.cleanupCallState(e));
	}
	onToolExecutionStart(e) {
		let t = this.getCallState(e.callId), n = t?.stepContext ?? t?.rootContext;
		if (!t || !n) return;
		let { telemetry: r } = t, { toolCall: i } = e, a = H(r, {
			"gen_ai.operation.name": `execute_tool`,
			"gen_ai.tool.name": i.toolName,
			"gen_ai.tool.call.id": i.toolCallId,
			"gen_ai.tool.type": i.providerExecuted ? `extension` : `function`,
			"gen_ai.tool.call.arguments": { input: () => JSON.stringify(i.input) }
		}), o = `execute_tool ${i.toolName}`, c = {
			attributes: this.getSpanAttributes({
				attributes: a,
				spanType: `tool`,
				operationId: t.operationId,
				callId: e.callId,
				runtimeContext: t.runtimeContext
			}),
			kind: SpanKind.INTERNAL,
			startTime: q(e)
		}, l = this.withDurableSampling(t, () => this.tracer.startSpan(o, c, n)), u = trace.setSpan(n, l);
		t.toolSpans.set(i.toolCallId, {
			span: l,
			context: u
		});
	}
	onToolExecutionEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t) return;
		let n = t.toolSpans.get(e.toolCall.toolCallId);
		if (!n) return;
		let { span: r } = n, { telemetry: i } = t, { toolOutput: a } = e;
		if (r.setAttributes(H(i, { "gen_ai.execute_tool.duration": Y(e.toolExecutionMs) })), a.type === `tool-result`) try {
			r.setAttributes(H(i, { "gen_ai.tool.call.result": { output: () => JSON.stringify(a.output) } }));
		} catch {}
		else R(r, a.error);
		r.end(q(e)), t.toolSpans.delete(e.toolCall.toolCallId);
	}
	onStepEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.stepSpan) return;
		this.recordInferenceDuration(t, {
			errorType: e.finishReason === `error` ? `_OTHER` : void 0,
			endTimestamp: J(e)
		}), e.finishReason === `error` && t.stepSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t;
		t.stepSpan.setAttributes(K(n, this.supplementalAttributes, {
			providerMetadata: { "ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0 },
			usage: G(e.usage)
		})), t.stepSpan.end(q(e)), t.stepSpan = void 0, t.stepContext = void 0;
	}
	onStepFinish(e) {
		this.onStepEnd(e);
	}
	onStepError(e) {
		let t = this.getCallState(e.callId);
		t?.stepSpan && (this.recordInferenceDuration(t, {
			errorType: e.error instanceof Error ? e.error.name : `_OTHER`,
			endTimestamp: J(e)
		}), t.inferenceSpan && (R(t.inferenceSpan, e.error), t.inferenceSpan.end(q(e)), t.inferenceSpan = void 0, t.inferenceContext = void 0), R(t.stepSpan, e.error), t.stepSpan.end(q(e)), t.stepSpan = void 0, t.stepContext = void 0);
	}
	onEnd(e) {
		let t = this.getCallState(e.callId);
		t?.rootSpan && (t.operationId === `ai.embed` || t.operationId === `ai.embedMany` ? this.onEmbedOperationEnd(e) : t.operationId === `ai.rerank` ? this.onRerankOperationEnd(e) : t.operationId === `ai.generateSpeech` || t.operationId === `ai.transcribe` ? this.onAudioOperationEnd(e) : t.operationId === `ai.generateObject` || t.operationId === `ai.streamObject` ? this.onObjectOperationEnd(e) : this.onGenerateEnd(e));
	}
	experimental_onStreamTranscriptionEnd(e) {
		this.onAudioOperationEnd(e);
	}
	onAudioOperationEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		let n = e.operationId === `ai.generateSpeech` ? e.audio : void 0, r = e.operationId === `ai.generateSpeech` ? void 0 : e.audio, i = `segments` in e ? e.text : void 0;
		t.rootSpan.setAttributes(H(t.telemetry, {
			"ai.request.audio.size": r == null ? void 0 : { input: () => r.byteLength },
			"ai.request.audio.media_type": r == null ? void 0 : { input: () => r.mediaType },
			"ai.response.text": i == null ? void 0 : { output: () => i },
			"gen_ai.output.messages": i == null ? void 0 : { output: () => JSON.stringify([{
				role: `assistant`,
				parts: [{
					type: `text`,
					content: i
				}]
			}]) },
			"ai.response.audio.size": n == null ? void 0 : { output: () => n.byteLength },
			"ai.response.audio.media_type": n == null ? void 0 : { output: () => n.mediaType },
			"ai.response.audio.format": n == null || !(`format` in n) ? void 0 : { output: () => String(n.format) },
			...z({
				usage: e.usage,
				prefix: `gen_ai.usage`
			}),
			...K(t.telemetry, this.supplementalAttributes, {
				usage: { "ai.response.usage": e.usage == null ? void 0 : JSON.stringify(e.usage) },
				providerMetadata: { "ai.response.providerMetadata": e.providerMetadata == null ? void 0 : JSON.stringify(e.providerMetadata) }
			})
		})), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
	onGenerateEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		e.finishReason === `error` && t.rootSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t;
		t.rootSpan.setAttributes(H(n, {
			"gen_ai.response.finish_reasons": [e.finishReason],
			"gen_ai.usage.input_tokens": e.usage.inputTokens,
			"gen_ai.usage.output_tokens": e.usage.outputTokens,
			"gen_ai.usage.cache_read.input_tokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"gen_ai.usage.cache_creation.input_tokens": e.usage.inputTokenDetails?.cacheWriteTokens,
			"gen_ai.output.messages": { output: () => JSON.stringify(E({
				content: e.content,
				finishReason: e.finishReason
			})) },
			...K(n, this.supplementalAttributes, {
				providerMetadata: { "ai.response.providerMetadata": e.finalStep.providerMetadata ? JSON.stringify(e.finalStep.providerMetadata) : void 0 },
				usage: G(e.usage)
			})
		})), t.rootSpan.end(q(e)), this.cleanupCallState(e.callId);
	}
	onObjectOperationEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		e.finishReason === `error` && t.rootSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t;
		t.rootSpan.setAttributes(H(n, {
			"gen_ai.response.finish_reasons": [e.finishReason],
			"gen_ai.usage.input_tokens": e.usage.inputTokens,
			"gen_ai.usage.output_tokens": e.usage.outputTokens,
			"gen_ai.usage.cache_read.input_tokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"gen_ai.output.messages": { output: () => e.object == null ? void 0 : JSON.stringify(O({
				objectText: JSON.stringify(e.object),
				finishReason: e.finishReason
			})) },
			...K(n, this.supplementalAttributes, {
				providerMetadata: { "ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0 },
				usage: G(e.usage)
			})
		})), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
	onEmbedOperationEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		let { telemetry: n } = t, r = t.operationId === `ai.embedMany`;
		t.rootSpan.setAttributes(H(n, { ...K(n, this.supplementalAttributes, { embedding: r ? { "ai.embeddings": { output: () => e.embedding.map((e) => JSON.stringify(e)) } } : { "ai.embedding": { output: () => JSON.stringify(e.embedding) } } }) })), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
	onEmbedStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t, r = H(n, {
			"gen_ai.operation.name": `embeddings`,
			"gen_ai.provider.name": _(t.provider),
			"gen_ai.request.model": t.modelId,
			...t.baseSupplementalAttributes,
			...K(n, this.supplementalAttributes, { embedding: { "ai.values": { input: () => e.values.map((e) => JSON.stringify(e)) } } })
		}), i = `embeddings ${t.modelId}`, a = this.tracer.startSpan(i, {
			attributes: this.getSpanAttributes({
				attributes: r,
				spanType: `embedding`,
				operationId: t.operationId,
				callId: e.callId,
				runtimeContext: t.runtimeContext
			}),
			kind: SpanKind.CLIENT
		}, t.rootContext), o = trace.setSpan(t.rootContext, a);
		t.embedSpans.set(e.embedCallId, {
			span: a,
			context: o
		});
	}
	onEmbedEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t) return;
		let n = t.embedSpans.get(e.embedCallId);
		if (!n) return;
		let { span: r } = n, { telemetry: i } = t;
		r.setAttributes(H(i, {
			"gen_ai.usage.input_tokens": e.usage.tokens,
			...K(i, this.supplementalAttributes, { embedding: { "ai.embeddings": { output: () => e.embeddings.map((e) => JSON.stringify(e)) } } })
		})), r.end(), t.embedSpans.delete(e.embedCallId);
	}
	onRerankOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = e.runtimeContext, r = _(e.provider), i = K(t, this.supplementalAttributes, {
			runtimeContext: U(n),
			headers: W(e.headers)
		}), a = H(t, {
			"gen_ai.operation.name": `rerank`,
			"gen_ai.provider.name": r,
			"gen_ai.request.model": e.modelId,
			...i,
			...K(t, this.supplementalAttributes, { reranking: { "ai.documents": { input: () => e.documents.map((e) => JSON.stringify(e)) } } })
		}), o = `rerank ${e.modelId}`, c = this.tracer.startSpan(o, {
			attributes: this.getSpanAttributes({
				attributes: a,
				spanType: `operation`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: n
			}),
			kind: SpanKind.CLIENT
		}), l = trace.setSpan(context.active(), c);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: c,
			rootContext: l,
			stepSpan: void 0,
			stepContext: void 0,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: { maxRetries: e.maxRetries },
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: n,
			baseSupplementalAttributes: i
		});
	}
	onRerankOperationEnd(e) {
		let t = this.getCallState(e.callId);
		t?.rootSpan && (t.rootSpan.end(), this.cleanupCallState(e.callId));
	}
	onRerankStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t, r = H(n, {
			"gen_ai.operation.name": `rerank`,
			"gen_ai.provider.name": _(t.provider),
			"gen_ai.request.model": t.modelId,
			...t.baseSupplementalAttributes,
			...K(n, this.supplementalAttributes, { reranking: { "ai.documents": { input: () => e.documents.map((e) => JSON.stringify(e)) } } })
		}), i = `rerank ${t.modelId}`, a = this.tracer.startSpan(i, {
			attributes: this.getSpanAttributes({
				attributes: r,
				spanType: `reranking`,
				operationId: t.operationId,
				callId: e.callId,
				runtimeContext: t.runtimeContext
			}),
			kind: SpanKind.CLIENT
		}, t.rootContext);
		t.rerankSpan = {
			span: a,
			context: trace.setSpan(t.rootContext, a)
		};
	}
	onRerankEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rerankSpan) return;
		let { span: n } = t.rerankSpan, { telemetry: r } = t;
		n.setAttributes(K(r, this.supplementalAttributes, { reranking: {
			"ai.ranking.type": e.documentsType,
			"ai.ranking": { output: () => e.ranking.map((e) => JSON.stringify(e)) }
		} })), n.end(), t.rerankSpan = void 0;
	}
	onDecideOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = e.runtimeContext, r = K(t, this.supplementalAttributes, {
			runtimeContext: U(n),
			headers: W(e.headers)
		}), i = H(t, {
			"gen_ai.operation.name": `decide`,
			"gen_ai.provider.name": _(e.provider),
			"gen_ai.request.model": e.modelId,
			...r,
			...K(t, this.supplementalAttributes, { experimental_decision: {
				"ai.decision.state": { input: () => I(e.state) },
				"ai.decision.questions": { input: () => JSON.stringify(e.questions) }
			} })
		}), a = this.tracer.startSpan(`decide ${e.modelId}`, {
			attributes: this.getSpanAttributes({
				attributes: i,
				spanType: `operation`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: n
			}),
			kind: SpanKind.CLIENT
		}), o = trace.setSpan(context.active(), a);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: a,
			rootContext: o,
			stepSpan: void 0,
			stepContext: void 0,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: { maxRetries: e.maxRetries },
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: n,
			baseSupplementalAttributes: r
		});
	}
	onDecideOperationEnd(e) {
		let t = this.getCallState(e.callId);
		t?.rootSpan && (t.rootSpan.setAttributes(K(t.telemetry, this.supplementalAttributes, { experimental_decision: { "ai.decision.answers": { output: () => JSON.stringify(e.answers) } } })), t.rootSpan.end(), this.cleanupCallState(e.callId));
	}
	experimental_onDecideStart(e) {
		this.experimental_onEvaluateStart(e);
	}
	experimental_onDecideEnd(e) {
		this.experimental_onEvaluateEnd(e);
	}
	experimental_onDecisionModelCallStart(e) {
		this.experimental_onEvaluationModelCallStart(e);
	}
	experimental_onDecisionModelCallEnd(e) {
		this.experimental_onEvaluationModelCallEnd(e);
	}
	experimental_onEvaluateStart(e) {
		this.onDecideOperationStart(e);
	}
	experimental_onEvaluateEnd(e) {
		this.onDecideOperationEnd(e);
	}
	experimental_onEvaluationModelCallStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let n = H(t.telemetry, {
			"gen_ai.operation.name": `decide`,
			"gen_ai.provider.name": _(t.provider),
			"gen_ai.request.model": t.modelId,
			...t.baseSupplementalAttributes,
			...K(t.telemetry, this.supplementalAttributes, { experimental_decision: {
				"ai.decision.state": { input: () => I(e.state) },
				"ai.decision.questions": { input: () => JSON.stringify(e.questions) }
			} })
		}), r = this.tracer.startSpan(`decide ${t.modelId}`, {
			attributes: this.getSpanAttributes({
				attributes: n,
				spanType: `experimental_decision`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: t.runtimeContext
			}),
			kind: SpanKind.CLIENT
		}, t.rootContext);
		t.decisionSpan = {
			span: r,
			context: trace.setSpan(t.rootContext, r)
		};
	}
	experimental_onEvaluationModelCallEnd(e) {
		let t = this.getCallState(e.callId);
		t?.decisionSpan && (t.decisionSpan.span.setAttributes(H(t.telemetry, {
			"gen_ai.response.id": e.response?.id,
			"gen_ai.response.model": e.response?.modelId,
			"gen_ai.usage.input_tokens": e.usage?.inputTokens,
			"gen_ai.usage.output_tokens": e.usage?.outputTokens,
			...K(t.telemetry, this.supplementalAttributes, {
				experimental_decision: { "ai.decision.answers": { output: () => JSON.stringify(e.answers) } },
				providerMetadata: { "ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0 }
			})
		})), t.decisionSpan.span.end(), t.decisionSpan = void 0);
	}
	experimental_onExtractStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = e.runtimeContext, r = K(t, this.supplementalAttributes, {
			runtimeContext: U(n),
			headers: W(e.headers)
		}), i = H(t, {
			"gen_ai.operation.name": `extract`,
			"gen_ai.provider.name": _(e.provider),
			"gen_ai.request.model": e.modelId,
			...r,
			...K(t, this.supplementalAttributes, { experimental_extraction: {
				"ai.extraction.state": { input: () => I(e.state) },
				"ai.extraction.fields": { input: () => JSON.stringify(e.fields) },
				"ai.extraction.referenceDate": { input: () => e.referenceDate }
			} })
		}), a = this.tracer.startSpan(`extract ${e.modelId}`, {
			attributes: this.getSpanAttributes({
				attributes: i,
				spanType: `operation`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: n
			}),
			kind: SpanKind.CLIENT
		}), o = trace.setSpan(context.active(), a);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: a,
			rootContext: o,
			stepSpan: void 0,
			stepContext: void 0,
			inferenceSpan: void 0,
			inferenceContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			extractionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			settings: { maxRetries: e.maxRetries },
			provider: e.provider,
			modelId: e.modelId,
			runtimeContext: n,
			baseSupplementalAttributes: r
		});
	}
	experimental_onExtractEnd(e) {
		let t = this.getCallState(e.callId);
		t?.rootSpan && (t.rootSpan.setAttributes(K(t.telemetry, this.supplementalAttributes, { experimental_extraction: { "ai.extraction.answers": { output: () => JSON.stringify(e.answers) } } })), t.rootSpan.end(), this.cleanupCallState(e.callId));
	}
	experimental_onExtractionModelCallStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let n = H(t.telemetry, {
			"gen_ai.operation.name": `extract`,
			"gen_ai.provider.name": _(t.provider),
			"gen_ai.request.model": t.modelId,
			...t.baseSupplementalAttributes,
			...K(t.telemetry, this.supplementalAttributes, { experimental_extraction: {
				"ai.extraction.state": { input: () => I(e.state) },
				"ai.extraction.fields": { input: () => JSON.stringify(e.fields) },
				"ai.extraction.referenceDate": { input: () => e.referenceDate }
			} })
		}), r = this.tracer.startSpan(`extract ${t.modelId}`, {
			attributes: this.getSpanAttributes({
				attributes: n,
				spanType: `experimental_extraction`,
				operationId: e.operationId,
				callId: e.callId,
				runtimeContext: t.runtimeContext
			}),
			kind: SpanKind.CLIENT
		}, t.rootContext);
		t.extractionSpan = {
			span: r,
			context: trace.setSpan(t.rootContext, r)
		};
	}
	experimental_onExtractionModelCallEnd(e) {
		let t = this.getCallState(e.callId);
		t?.extractionSpan && (t.extractionSpan.span.setAttributes(H(t.telemetry, {
			"gen_ai.response.id": e.response?.id,
			"gen_ai.response.model": e.response?.modelId,
			"gen_ai.usage.input_tokens": e.usage?.inputTokens,
			"gen_ai.usage.output_tokens": e.usage?.outputTokens,
			...K(t.telemetry, this.supplementalAttributes, { experimental_extraction: { "ai.extraction.answers": { output: () => JSON.stringify(e.answers) } } })
		})), t.extractionSpan.span.end(), t.extractionSpan = void 0);
	}
	onAbort(e) {
		let t = this.getCallState(e.callId);
		if (t?.liveDurableContext) {
			this.endDurableModelCall(e.callId, {
				errorType: `AbortError`,
				endTimestamp: J(e)
			});
			return;
		}
		if (!t?.rootSpan) return;
		let n = q(e);
		this.recordInferenceDuration(t, {
			errorType: `AbortError`,
			endTimestamp: J(e)
		});
		for (let { span: e } of t.toolSpans.values()) e.end(n);
		t.toolSpans.clear(), t.inferenceSpan && (t.inferenceSpan.end(n), t.inferenceSpan = void 0, t.inferenceContext = void 0), t.stepSpan && (t.stepSpan.end(n), t.stepSpan = void 0, t.stepContext = void 0);
		for (let { span: e } of t.embedSpans.values()) e.end(n);
		t.embedSpans.clear(), t.rerankSpan &&= (t.rerankSpan.span.end(n), void 0), t.decisionSpan &&= (t.decisionSpan.span.end(n), void 0), t.extractionSpan &&= (t.extractionSpan.span.end(n), void 0), t.rootSpan.end(n), this.cleanupCallState(e.callId);
	}
	onError(e) {
		if (!e?.callId) return;
		let t = this.getCallState(e.callId), n = e.error ?? e;
		if (t?.liveDurableContext) {
			this.endDurableModelCall(e.callId, {
				error: n,
				errorType: n instanceof Error ? n.name : `_OTHER`,
				endTimestamp: J(e)
			});
			return;
		}
		if (!t?.rootSpan) return;
		let r = q(e);
		this.recordInferenceDuration(t, {
			errorType: n instanceof Error ? n.name : `_OTHER`,
			endTimestamp: J(e)
		});
		for (let { span: e } of t.toolSpans.values()) R(e, n), e.end(r);
		t.toolSpans.clear(), t.inferenceSpan && (R(t.inferenceSpan, n), t.inferenceSpan.end(r), t.inferenceSpan = void 0, t.inferenceContext = void 0), t.stepSpan && (R(t.stepSpan, n), t.stepSpan.end(r), t.stepSpan = void 0, t.stepContext = void 0);
		for (let { span: e } of t.embedSpans.values()) R(e, n), e.end(r);
		t.embedSpans.clear(), t.rerankSpan &&= (R(t.rerankSpan.span, n), t.rerankSpan.span.end(r), void 0), t.decisionSpan &&= (R(t.decisionSpan.span, n), t.decisionSpan.span.end(r), void 0), t.extractionSpan &&= (R(t.extractionSpan.span, n), t.extractionSpan.span.end(r), void 0), R(t.rootSpan, n), t.rootSpan.end(r), this.cleanupCallState(e.callId);
	}
};
function X({ operationId: e, telemetry: t }) {
	return {
		"operation.name": `${e}${t?.functionId == null ? `` : ` ${t.functionId}`}`,
		"resource.name": t?.functionId,
		"ai.operationId": e,
		"ai.telemetry.functionId": t?.functionId
	};
}
function Z({ model: e, settings: t, headers: n, context: r }) {
	return {
		"ai.model.provider": e.provider,
		"ai.model.id": e.modelId,
		...Object.entries(t).reduce((e, [t, n]) => (e[`ai.settings.${t}`] = n, e), {}),
		...U(r),
		...Object.entries(n ?? {}).reduce((e, [t, n]) => (n !== void 0 && (e[`ai.request.headers.${t}`] = n), e), {})
	};
}
function Q(e, t) {
	t instanceof Error ? (e.recordException({
		name: t.name,
		message: t.message,
		stack: t.stack
	}), e.setStatus({
		code: SpanStatusCode.ERROR,
		message: t.message
	})) : e.setStatus({ code: SpanStatusCode.ERROR });
}
function $(e, t) {
	if (!function(e) {
		return e?.isEnabled !== !1;
	}(e)) return {};
	let n = {};
	for (let [r, i] of Object.entries(t)) {
		if (i == null) continue;
		if (typeof i == `object` && `input` in i && typeof i.input == `function`) {
			if (e?.recordInputs === !1) continue;
			let t = i.input();
			if (t != null) {
				let e = V(t);
				e != null && (n[r] = e);
			}
			continue;
		}
		if (typeof i == `object` && `output` in i && typeof i.output == `function`) {
			if (e?.recordOutputs === !1) continue;
			let t = i.output();
			if (t != null) {
				let e = V(t);
				e != null && (n[r] = e);
			}
			continue;
		}
		let t = V(i);
		t != null && (n[r] = t);
	}
	return n;
}
var tt = class {
	constructor(e = {}) {
		this.callStates = /* @__PURE__ */ new Map(), this.tracer = e.tracer ?? trace.getTracer(`ai`);
	}
	getCallState(e) {
		return this.callStates.get(e);
	}
	cleanupCallState(e) {
		this.callStates.delete(e);
	}
	executeTool({ callId: e, toolCallId: t, execute: n }) {
		let r = this.getCallState(e)?.toolSpans.get(t);
		return r == null ? n() : context.with(r.context, n);
	}
	executeLanguageModelCall({ callId: e, execute: t }) {
		let n = this.getCallState(e)?.stepContext;
		return n == null ? t() : context.with(n, t);
	}
	onStart(e) {
		e.operationId === `ai.generateSpeech` || e.operationId === `ai.transcribe` ? this.onAudioOperationStart(e) : e.operationId === `ai.embed` || e.operationId === `ai.embedMany` ? this.onEmbedOperationStart(e) : e.operationId === `ai.rerank` ? this.onRerankOperationStart(e) : e.operationId === `ai.generateObject` || e.operationId === `ai.streamObject` ? this.onObjectOperationStart(e) : this.onGenerateStart(e);
	}
	experimental_onStreamTranscriptionStart(e) {
		this.onAudioOperationStart(e);
	}
	onAudioOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = `audio` in e ? e.audio : void 0, r = `text` in e ? e.text : void 0, i = {
			"ai.model.provider": e.provider,
			"ai.model.id": e.modelId,
			...Object.fromEntries(Object.entries(e.headers ?? {}).map(([e, t]) => [`ai.request.headers.${e}`, t]))
		}, a = $(t, {
			...X({
				operationId: e.operationId,
				telemetry: t
			}),
			...i,
			"ai.request.text": r == null ? void 0 : { input: () => r },
			"ai.request.audio.size": n?.byteLength == null ? void 0 : { input: () => n.byteLength },
			"ai.request.audio.mediaType": n == null ? void 0 : { input: () => n.mediaType }
		}), o = this.tracer.startSpan(e.operationId, { attributes: a }), c = trace.setSpan(context.active(), o);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: o,
			rootContext: c,
			stepSpan: void 0,
			stepContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			baseTelemetryAttributes: i,
			settings: {}
		});
	}
	onGenerateStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = {
			maxOutputTokens: e.maxOutputTokens,
			temperature: e.temperature,
			topP: e.topP,
			topK: e.topK,
			presencePenalty: e.presencePenalty,
			frequencyPenalty: e.frequencyPenalty,
			stopSequences: e.stopSequences,
			seed: e.seed,
			maxRetries: e.maxRetries
		}, r = Z({
			model: {
				provider: e.provider,
				modelId: e.modelId
			},
			headers: e.headers,
			settings: n,
			context: e.runtimeContext
		}), i = $(t, {
			...X({
				operationId: e.operationId,
				telemetry: t
			}),
			...r,
			"ai.model.provider": e.provider,
			"ai.model.id": e.modelId,
			"ai.prompt": { input: () => JSON.stringify({
				system: e.instructions,
				messages: e.messages
			}) }
		}), a = this.tracer.startSpan(e.operationId, { attributes: i }), o = trace.setSpan(context.active(), a);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: a,
			rootContext: o,
			stepSpan: void 0,
			stepContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			baseTelemetryAttributes: r,
			settings: n
		});
	}
	onObjectOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = {
			maxOutputTokens: e.maxOutputTokens,
			temperature: e.temperature,
			topP: e.topP,
			topK: e.topK,
			presencePenalty: e.presencePenalty,
			frequencyPenalty: e.frequencyPenalty,
			seed: e.seed,
			maxRetries: e.maxRetries
		}, r = Z({
			model: {
				provider: e.provider,
				modelId: e.modelId
			},
			headers: e.headers,
			settings: n,
			context: void 0
		}), i = $(t, {
			...X({
				operationId: e.operationId,
				telemetry: t
			}),
			...r,
			"ai.prompt": { input: () => JSON.stringify({
				system: e.system,
				prompt: e.prompt,
				messages: e.messages
			}) },
			"ai.schema": e.schema ? { input: () => JSON.stringify(e.schema) } : void 0,
			"ai.schema.name": e.schemaName,
			"ai.schema.description": e.schemaDescription,
			"ai.settings.output": e.output
		}), a = this.tracer.startSpan(e.operationId, { attributes: i }), o = trace.setSpan(context.active(), a);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: a,
			rootContext: o,
			stepSpan: void 0,
			stepContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			baseTelemetryAttributes: r,
			settings: n
		});
	}
	onObjectStepStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t, r = t.operationId === `ai.streamObject` ? `ai.streamObject.doStream` : `ai.generateObject.doGenerate`, i = $(n, {
			...X({
				operationId: r,
				telemetry: n
			}),
			...t.baseTelemetryAttributes,
			"ai.prompt.messages": { input: () => e.promptMessages ? F(e.promptMessages) : void 0 },
			"gen_ai.system": e.provider,
			"gen_ai.request.model": e.modelId,
			"gen_ai.request.frequency_penalty": t.settings.frequencyPenalty,
			"gen_ai.request.max_tokens": t.settings.maxOutputTokens,
			"gen_ai.request.presence_penalty": t.settings.presencePenalty,
			"gen_ai.request.temperature": t.settings.temperature ?? void 0,
			"gen_ai.request.top_k": t.settings.topK,
			"gen_ai.request.top_p": t.settings.topP
		});
		t.stepSpan = this.tracer.startSpan(r, { attributes: i }, t.rootContext), t.stepContext = trace.setSpan(t.rootContext, t.stepSpan);
	}
	onObjectStepEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.stepSpan) return;
		e.finishReason === `error` && t.stepSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t;
		t.stepSpan.setAttributes($(n, {
			"ai.response.finishReason": e.finishReason,
			"ai.response.object": { output: () => {
				try {
					return JSON.stringify(oe(e.objectText));
				} catch {
					return e.objectText;
				}
			} },
			"ai.response.id": e.response.id,
			"ai.response.model": e.response.modelId,
			"ai.response.timestamp": e.response.timestamp.toISOString(),
			"ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0,
			"ai.usage.inputTokens": e.usage.inputTokens,
			"ai.usage.outputTokens": e.usage.outputTokens,
			"ai.usage.totalTokens": e.usage.totalTokens,
			"ai.usage.reasoningTokens": e.usage.outputTokenDetails?.reasoningTokens,
			"ai.usage.cachedInputTokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"gen_ai.response.finish_reasons": [e.finishReason],
			"gen_ai.response.id": e.response.id,
			"gen_ai.response.model": e.response.modelId,
			"gen_ai.usage.input_tokens": e.usage.inputTokens,
			"gen_ai.usage.output_tokens": e.usage.outputTokens
		})), e.msToFirstChunk != null && (t.stepSpan.addEvent(`ai.stream.firstChunk`, { "ai.stream.msToFirstChunk": e.msToFirstChunk }), t.stepSpan.setAttributes({ "ai.stream.msToFirstChunk": e.msToFirstChunk })), t.stepSpan.end(), t.stepSpan = void 0, t.stepContext = void 0;
	}
	onEmbedOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = { maxRetries: e.maxRetries }, r = Z({
			model: {
				provider: e.provider,
				modelId: e.modelId
			},
			headers: e.headers,
			settings: n,
			context: e.runtimeContext
		}), i = e.value, a = e.operationId === `ai.embedMany`, o = $(t, {
			...X({
				operationId: e.operationId,
				telemetry: t
			}),
			...r,
			...a ? { "ai.values": { input: () => i.map((e) => JSON.stringify(e)) } } : { "ai.value": { input: () => JSON.stringify(i) } }
		}), c = this.tracer.startSpan(e.operationId, { attributes: o }), l = trace.setSpan(context.active(), c);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: c,
			rootContext: l,
			stepSpan: void 0,
			stepContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			baseTelemetryAttributes: r,
			settings: n
		});
	}
	onStepStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t, r = t.operationId === `ai.streamText` ? `ai.streamText.doStream` : `ai.generateText.doGenerate`, i = $(n, {
			...X({
				operationId: r,
				telemetry: n
			}),
			...t.baseTelemetryAttributes,
			"ai.model.provider": e.provider,
			"ai.model.id": e.modelId,
			"ai.prompt.messages": { input: () => e.promptMessages ? F(e.promptMessages) : void 0 },
			"ai.prompt.tools": { input: () => e.stepTools?.map((e) => JSON.stringify(P(e))) },
			"ai.prompt.toolChoice": { input: () => e.stepToolChoice == null ? void 0 : JSON.stringify(e.stepToolChoice) },
			"gen_ai.system": e.provider,
			"gen_ai.request.model": e.modelId,
			"gen_ai.request.frequency_penalty": t.settings.frequencyPenalty,
			"gen_ai.request.max_tokens": t.settings.maxOutputTokens,
			"gen_ai.request.presence_penalty": t.settings.presencePenalty,
			"gen_ai.request.stop_sequences": t.settings.stopSequences,
			"gen_ai.request.temperature": t.settings.temperature ?? void 0,
			"gen_ai.request.top_k": t.settings.topK,
			"gen_ai.request.top_p": t.settings.topP
		});
		t.stepSpan = this.tracer.startSpan(r, { attributes: i }, t.rootContext), t.stepContext = trace.setSpan(t.rootContext, t.stepSpan);
	}
	onToolExecutionStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.stepContext) return;
		let { telemetry: n } = t, { toolCall: r } = e, i = $(n, {
			...X({
				operationId: `ai.toolCall`,
				telemetry: n
			}),
			...Object.fromEntries(Object.entries(t.baseTelemetryAttributes).filter(([e]) => e.startsWith(`ai.settings.context.`))),
			"ai.toolCall.name": r.toolName,
			"ai.toolCall.id": r.toolCallId,
			"ai.toolCall.args": { output: () => JSON.stringify(r.input) }
		}), a = this.tracer.startSpan(`ai.toolCall`, { attributes: i }, t.stepContext), o = trace.setSpan(t.stepContext, a);
		t.toolSpans.set(r.toolCallId, {
			span: a,
			context: o
		});
	}
	onToolExecutionEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t) return;
		let n = t.toolSpans.get(e.toolCall.toolCallId);
		if (!n) return;
		let { span: r } = n, { telemetry: i } = t, { toolOutput: a } = e;
		if (a.type === `tool-result`) try {
			r.setAttributes($(i, { "ai.toolCall.result": { output: () => JSON.stringify(a.output) } }));
		} catch {}
		else Q(r, a.error);
		r.end(), t.toolSpans.delete(e.toolCall.toolCallId);
	}
	onStepEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.stepSpan) return;
		e.finishReason === `error` && t.stepSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t, r = t.operationId === `ai.streamText`;
		t.stepSpan.setAttributes($(n, {
			"ai.response.finishReason": e.finishReason,
			"ai.response.text": { output: () => e.text ?? void 0 },
			"ai.response.reasoning": { output: () => e.reasoning.length > 0 ? e.reasoning.filter((e) => `text` in e).map((e) => e.text).join(`
`) : void 0 },
			"ai.response.toolCalls": { output: () => e.toolCalls.length > 0 ? JSON.stringify(e.toolCalls.map((e) => ({
				toolCallId: e.toolCallId,
				toolName: e.toolName,
				input: e.input
			}))) : void 0 },
			"ai.response.files": { output: () => e.files.length > 0 ? JSON.stringify(e.files.map((e) => ({
				type: `file`,
				mediaType: e.mediaType,
				data: e.base64
			}))) : void 0 },
			"ai.response.id": e.response.id,
			"ai.response.model": e.response.modelId,
			"ai.response.timestamp": e.response.timestamp.toISOString(),
			"ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0,
			"ai.response.msToFirstChunk": r ? e.performance.timeToFirstOutputMs : void 0,
			"ai.response.msToFinish": r ? e.performance.responseTimeMs : void 0,
			"ai.response.avgOutputTokensPerSecond": r ? e.performance.effectiveOutputTokensPerSecond : void 0,
			"ai.usage.inputTokens": e.usage.inputTokens,
			"ai.usage.outputTokens": e.usage.outputTokens,
			"ai.usage.totalTokens": e.usage.totalTokens,
			"ai.usage.reasoningTokens": e.usage.outputTokenDetails?.reasoningTokens,
			"ai.usage.cachedInputTokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"ai.usage.inputTokenDetails.noCacheTokens": e.usage.inputTokenDetails?.noCacheTokens,
			"ai.usage.inputTokenDetails.cacheReadTokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"ai.usage.inputTokenDetails.cacheWriteTokens": e.usage.inputTokenDetails?.cacheWriteTokens,
			"ai.usage.outputTokenDetails.textTokens": e.usage.outputTokenDetails?.textTokens,
			"ai.usage.outputTokenDetails.reasoningTokens": e.usage.outputTokenDetails?.reasoningTokens,
			"gen_ai.response.finish_reasons": [e.finishReason],
			"gen_ai.response.id": e.response.id,
			"gen_ai.response.model": e.response.modelId,
			"gen_ai.usage.input_tokens": e.usage.inputTokens,
			"gen_ai.usage.output_tokens": e.usage.outputTokens
		})), r && e.performance.timeToFirstOutputMs != null && t.stepSpan.addEvent(`ai.stream.firstChunk`, { "ai.response.msToFirstChunk": e.performance.timeToFirstOutputMs }), r && t.stepSpan.addEvent(`ai.stream.finish`, {
			"ai.response.msToFinish": e.performance.responseTimeMs,
			"ai.response.avgOutputTokensPerSecond": e.performance.effectiveOutputTokensPerSecond
		}), t.stepSpan.end(), t.stepSpan = void 0, t.stepContext = void 0;
	}
	onStepFinish(e) {
		this.onStepEnd(e);
	}
	onStepError(e) {
		let t = this.getCallState(e.callId);
		t?.stepSpan && (Q(t.stepSpan, e.error), t.stepSpan.end(), t.stepSpan = void 0, t.stepContext = void 0);
	}
	onEnd(e) {
		let t = this.getCallState(e.callId);
		t?.rootSpan && (t.operationId === `ai.embed` || t.operationId === `ai.embedMany` ? this.onEmbedOperationEnd(e) : t.operationId === `ai.rerank` ? this.onRerankOperationEnd(e) : t.operationId === `ai.generateSpeech` || t.operationId === `ai.transcribe` ? this.onAudioOperationEnd(e) : t.operationId === `ai.generateObject` || t.operationId === `ai.streamObject` ? this.onObjectOperationEnd(e) : this.onGenerateEnd(e));
	}
	experimental_onStreamTranscriptionEnd(e) {
		this.onAudioOperationEnd(e);
	}
	onAudioOperationEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		let n = e.operationId === `ai.generateSpeech`, r = e.audio;
		t.rootSpan.setAttributes($(t.telemetry, {
			"ai.request.audio.size": n ? void 0 : { input: () => r.byteLength },
			"ai.request.audio.mediaType": n ? void 0 : { input: () => r.mediaType },
			"ai.response.text": `segments` in e ? { output: () => e.text } : void 0,
			"ai.response.audio.size": n ? { output: () => r.byteLength } : void 0,
			"ai.response.audio.mediaType": n ? { output: () => r.mediaType } : void 0,
			"ai.response.audio.format": n && `format` in r ? { output: () => r.format } : void 0,
			...z({
				usage: e.usage,
				prefix: `ai.usage`
			}),
			"ai.response.usage": e.usage == null ? void 0 : JSON.stringify(e.usage),
			"ai.response.providerMetadata": e.providerMetadata == null ? void 0 : JSON.stringify(e.providerMetadata)
		})), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
	onGenerateEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		e.finishReason === `error` && t.rootSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t;
		t.rootSpan.setAttributes($(n, {
			"ai.response.finishReason": e.finishReason,
			"ai.response.text": { output: () => e.text ?? void 0 },
			"ai.response.reasoning": { output: () => e.finalStep.reasoning.length > 0 ? e.finalStep.reasoning.filter((e) => `text` in e).map((e) => e.text).join(`
`) : void 0 },
			"ai.response.toolCalls": { output: () => e.toolCalls.length > 0 ? JSON.stringify(e.toolCalls.map((e) => ({
				toolCallId: e.toolCallId,
				toolName: e.toolName,
				input: e.input
			}))) : void 0 },
			"ai.response.files": { output: () => e.files.length > 0 ? JSON.stringify(e.files.map((e) => ({
				type: `file`,
				mediaType: e.mediaType,
				data: e.base64
			}))) : void 0 },
			"ai.response.providerMetadata": e.finalStep.providerMetadata ? JSON.stringify(e.finalStep.providerMetadata) : void 0,
			"ai.usage.inputTokens": e.usage.inputTokens,
			"ai.usage.outputTokens": e.usage.outputTokens,
			"ai.usage.totalTokens": e.usage.totalTokens,
			"ai.usage.reasoningTokens": e.usage.outputTokenDetails?.reasoningTokens,
			"ai.usage.cachedInputTokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"ai.usage.inputTokenDetails.noCacheTokens": e.usage.inputTokenDetails?.noCacheTokens,
			"ai.usage.inputTokenDetails.cacheReadTokens": e.usage.inputTokenDetails?.cacheReadTokens,
			"ai.usage.inputTokenDetails.cacheWriteTokens": e.usage.inputTokenDetails?.cacheWriteTokens,
			"ai.usage.outputTokenDetails.textTokens": e.usage.outputTokenDetails?.textTokens,
			"ai.usage.outputTokenDetails.reasoningTokens": e.usage.outputTokenDetails?.reasoningTokens
		})), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
	onObjectOperationEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		e.finishReason === `error` && t.rootSpan.setStatus({ code: SpanStatusCode.ERROR });
		let { telemetry: n } = t;
		t.rootSpan.setAttributes($(n, {
			"ai.response.finishReason": e.finishReason,
			"ai.response.object": { output: () => e.object == null ? void 0 : JSON.stringify(e.object) },
			"ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0,
			"ai.usage.inputTokens": e.usage.inputTokens,
			"ai.usage.outputTokens": e.usage.outputTokens,
			"ai.usage.totalTokens": e.usage.totalTokens,
			"ai.usage.reasoningTokens": e.usage.outputTokenDetails?.reasoningTokens,
			"ai.usage.cachedInputTokens": e.usage.inputTokenDetails?.cacheReadTokens
		})), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
	onEmbedOperationEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		let { telemetry: n } = t, r = t.operationId === `ai.embedMany`;
		t.rootSpan.setAttributes($(n, {
			...r ? { "ai.embeddings": { output: () => e.embedding.map((e) => JSON.stringify(e)) } } : { "ai.embedding": { output: () => JSON.stringify(e.embedding) } },
			"ai.usage.tokens": e.usage.tokens
		})), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
	onEmbedStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t, r = $(n, {
			...X({
				operationId: e.operationId,
				telemetry: n
			}),
			...t.baseTelemetryAttributes,
			"ai.values": { input: () => e.values.map((e) => JSON.stringify(e)) }
		}), i = this.tracer.startSpan(e.operationId, { attributes: r }, t.rootContext), a = trace.setSpan(t.rootContext, i);
		t.embedSpans.set(e.embedCallId, {
			span: i,
			context: a
		});
	}
	onEmbedEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t) return;
		let n = t.embedSpans.get(e.embedCallId);
		if (!n) return;
		let { span: r } = n, { telemetry: i } = t;
		r.setAttributes($(i, {
			"ai.embeddings": { output: () => e.embeddings.map((e) => JSON.stringify(e)) },
			"ai.usage.tokens": e.usage.tokens
		})), r.end(), t.embedSpans.delete(e.embedCallId);
	}
	onRerankOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = { maxRetries: e.maxRetries }, r = Z({
			model: {
				provider: e.provider,
				modelId: e.modelId
			},
			headers: e.headers,
			settings: n,
			context: e.runtimeContext
		}), i = $(t, {
			...X({
				operationId: e.operationId,
				telemetry: t
			}),
			...r,
			"ai.documents": { input: () => e.documents.map((e) => JSON.stringify(e)) }
		}), a = this.tracer.startSpan(e.operationId, { attributes: i }), o = trace.setSpan(context.active(), a);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: a,
			rootContext: o,
			stepSpan: void 0,
			stepContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			baseTelemetryAttributes: r,
			settings: n
		});
	}
	onRerankOperationEnd(e) {
		let t = this.getCallState(e.callId);
		t?.rootSpan && (t.rootSpan.end(), this.cleanupCallState(e.callId));
	}
	onRerankStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let { telemetry: n } = t, r = $(n, {
			...X({
				operationId: e.operationId,
				telemetry: n
			}),
			...t.baseTelemetryAttributes,
			"ai.documents": { input: () => e.documents.map((e) => JSON.stringify(e)) }
		}), i = this.tracer.startSpan(e.operationId, { attributes: r }, t.rootContext);
		t.rerankSpan = {
			span: i,
			context: trace.setSpan(t.rootContext, i)
		};
	}
	onRerankEnd(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rerankSpan) return;
		let { span: n } = t.rerankSpan, { telemetry: r } = t;
		n.setAttributes($(r, {
			"ai.ranking.type": e.documentsType,
			"ai.ranking": { output: () => e.ranking.map((e) => JSON.stringify(e)) }
		})), n.end(), t.rerankSpan = void 0;
	}
	onDecideOperationStart(e) {
		let t = {
			recordInputs: e.recordInputs,
			recordOutputs: e.recordOutputs,
			functionId: e.functionId
		}, n = { maxRetries: e.maxRetries }, r = Z({
			model: {
				provider: e.provider,
				modelId: e.modelId
			},
			headers: e.headers,
			settings: n,
			context: e.runtimeContext
		}), i = $(t, {
			...X({
				operationId: e.operationId,
				telemetry: t
			}),
			...r,
			"ai.decision.state": { input: () => I(e.state) },
			"ai.decision.questions": { input: () => JSON.stringify(e.questions) }
		}), a = this.tracer.startSpan(e.operationId, { attributes: i }), o = trace.setSpan(context.active(), a);
		this.callStates.set(e.callId, {
			operationId: e.operationId,
			telemetry: t,
			rootSpan: a,
			rootContext: o,
			stepSpan: void 0,
			stepContext: void 0,
			embedSpans: /* @__PURE__ */ new Map(),
			rerankSpan: void 0,
			decisionSpan: void 0,
			toolSpans: /* @__PURE__ */ new Map(),
			baseTelemetryAttributes: r,
			settings: n
		});
	}
	onDecideOperationEnd(e) {
		let t = this.getCallState(e.callId);
		t?.rootSpan && (t.rootSpan.setAttributes($(t.telemetry, { "ai.decision.answers": { output: () => JSON.stringify(e.answers) } })), t.rootSpan.end(), this.cleanupCallState(e.callId));
	}
	experimental_onDecideStart(e) {
		this.experimental_onEvaluateStart(e);
	}
	experimental_onDecideEnd(e) {
		this.experimental_onEvaluateEnd(e);
	}
	experimental_onDecisionModelCallStart(e) {
		this.experimental_onEvaluationModelCallStart(e);
	}
	experimental_onDecisionModelCallEnd(e) {
		this.experimental_onEvaluationModelCallEnd(e);
	}
	experimental_onEvaluateStart(e) {
		this.onDecideOperationStart(e);
	}
	experimental_onEvaluateEnd(e) {
		this.onDecideOperationEnd(e);
	}
	experimental_onEvaluationModelCallStart(e) {
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan || !t.rootContext) return;
		let n = $(t.telemetry, {
			...X({
				operationId: e.operationId,
				telemetry: t.telemetry
			}),
			...t.baseTelemetryAttributes,
			"ai.decision.state": { input: () => I(e.state) },
			"ai.decision.questions": { input: () => JSON.stringify(e.questions) }
		}), r = this.tracer.startSpan(e.operationId, { attributes: n }, t.rootContext);
		t.decisionSpan = {
			span: r,
			context: trace.setSpan(t.rootContext, r)
		};
	}
	experimental_onEvaluationModelCallEnd(e) {
		let t = this.getCallState(e.callId);
		t?.decisionSpan && (t.decisionSpan.span.setAttributes($(t.telemetry, {
			"ai.decision.answers": { output: () => JSON.stringify(e.answers) },
			"ai.usage.inputTokens": e.usage?.inputTokens,
			"ai.usage.outputTokens": e.usage?.outputTokens,
			"ai.response.providerMetadata": e.providerMetadata ? JSON.stringify(e.providerMetadata) : void 0
		})), t.decisionSpan.span.end(), t.decisionSpan = void 0);
	}
	onAbort(e) {
		let t = this.getCallState(e.callId);
		if (t?.rootSpan) {
			for (let { span: e } of t.toolSpans.values()) e.end();
			t.toolSpans.clear(), t.stepSpan && (t.stepSpan.end(), t.stepSpan = void 0, t.stepContext = void 0);
			for (let { span: e } of t.embedSpans.values()) e.end();
			t.embedSpans.clear(), t.rerankSpan &&= (t.rerankSpan.span.end(), void 0), t.decisionSpan &&= (t.decisionSpan.span.end(), void 0), t.rootSpan.end(), this.cleanupCallState(e.callId);
		}
	}
	onError(e) {
		if (!e?.callId) return;
		let t = this.getCallState(e.callId);
		if (!t?.rootSpan) return;
		let n = e.error ?? e;
		t.stepSpan && (Q(t.stepSpan, n), t.stepSpan.end());
		for (let { span: e } of t.embedSpans.values()) Q(e, n), e.end();
		t.embedSpans.clear(), t.rerankSpan &&= (Q(t.rerankSpan.span, n), t.rerankSpan.span.end(), void 0), t.decisionSpan &&= (Q(t.decisionSpan.span, n), t.decisionSpan.span.end(), void 0), Q(t.rootSpan, n), t.rootSpan.end(), this.cleanupCallState(e.callId);
	}
};
export { E, O, T, e, et, t, tt, w, y };
