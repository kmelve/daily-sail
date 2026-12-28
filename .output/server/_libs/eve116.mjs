const o = `vercel.ai.error`, l = Symbol.for(o);
var p = class e extends Error {
	constructor({ name: e, message: t, cause: n }) {
		super(t), this[l] = !0, this.name = e, this.cause = n;
	}
	static isInstance(t) {
		return e.hasMarker(t, o);
	}
	static hasMarker(e, t) {
		let n = Symbol.for(t);
		return typeof e == `object` && !!e && n in e && typeof e[n] == `boolean` && e[n] === !0;
	}
};
const s = `AI_APICallError`, c = `vercel.ai.error.${s}`, ee = Symbol.for(c);
var t = class extends p {
	constructor({ message: e, url: t, requestBodyValues: n, statusCode: r, responseHeaders: i, responseBody: a, cause: o, isRetryable: c = r != null && (r === 408 || r === 409 || r === 429 || r >= 500), data: l }) {
		super({
			name: s,
			message: e,
			cause: o
		}), this[ee] = !0, this.url = t, this.requestBodyValues = n, this.statusCode = r, this.responseHeaders = i, this.responseBody = a, this.isRetryable = c, this.data = l;
	}
	static isInstance(e) {
		return p.hasMarker(e, c);
	}
};
const m = `AI_DecisionRefusalError`, h = `vercel.ai.error.${m}`, g = Symbol.for(h);
var r = class extends p {
	constructor({ questionIds: e, provider: t, modelId: n, message: r = `Decision model "${n}" from provider "${t}" refused ${e.length === 1 ? `question` : `questions`} ${e.map((e) => JSON.stringify(e)).join(`, `)}.` }) {
		super({
			name: m,
			message: r
		}), this[g] = !0, this.questionIds = e, this.provider = t, this.modelId = n;
	}
	static isInstance(e) {
		return p.hasMarker(e, h);
	}
};
function S(e) {
	return e == null ? `unknown error` : typeof e == `string` ? e : e instanceof Error ? e.toString() : JSON.stringify(e);
}
const N = `AI_JSONParseError`, P = `vercel.ai.error.${N}`, re = Symbol.for(P);
var ie = class extends p {
	constructor({ text: e, cause: t }) {
		super({
			name: N,
			message: `JSON parsing failed: Text: ${e}.
Error message: ${S(t)}`,
			cause: t
		}), this[re] = !0, this.text = e;
	}
	static isInstance(e) {
		return p.hasMarker(e, P);
	}
};
const Y = `AI_TypeValidationError`, X = `vercel.ai.error.${Y}`, se = Symbol.for(X);
var ce = class e extends p {
	constructor({ value: e, cause: t, context: n }) {
		let r = `Type validation failed`;
		if (n?.field && (r += ` for ${n.field}`), n?.entityName || n?.entityId) {
			r += ` (`;
			let e = [];
			n.entityName && e.push(n.entityName), n.entityId && e.push(`id: "${n.entityId}"`), r += e.join(`, `), r += `)`;
		}
		super({
			name: Y,
			message: `${r}: Value: ${JSON.stringify(e)}.
Error message: ${S(t)}`,
			cause: t
		}), this[se] = !0, this.value = e, this.context = n;
	}
	static isInstance(e) {
		return p.hasMarker(e, X);
	}
	static wrap({ value: t, cause: n, context: r }) {
		return e.isInstance(n) && n.value === t && n.context?.field === r?.field && n.context?.entityName === r?.entityName && n.context?.entityId === r?.entityId ? n : new e({
			value: t,
			cause: n,
			context: r
		});
	}
};
function $(e) {
	return e === null || typeof e == `string` || typeof e == `number` || typeof e == `boolean` ? !0 : Array.isArray(e) ? e.every($) : typeof e == `object` && Object.entries(e).every(([e, t]) => typeof e == `string` && (t === void 0 || $(t)));
}
function de(e) {
	return typeof e == `object` && !!e && Object.entries(e).every(([e, t]) => typeof e == `string` && (t === void 0 || $(t)));
}
export { S, ce, de, ie, p, r, t };
