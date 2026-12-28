import { S } from "./eve116.mjs";
import { SpanStatusCode, trace } from "./opentelemetry__api5.mjs";
import { r, u } from "./eve20.mjs";
import { coreHost, renderLogFields } from "./eve18.mjs";
import { activeSpanAttributeRedactor, applySpanAttributeRedactor } from "./eve117.mjs";
import { isObject } from "./eve19.mjs";
function descriptorEntry(e, t, n = t) {
	let r = Object.getOwnPropertyDescriptor(e, t);
	if (r !== void 0) return r.get === void 0 ? r.set === void 0 ? [n, { value: r.value }] : [n, { raw: `[Setter]` }] : [n, { raw: r.set === void 0 ? `[Getter]` : `[Getter/Setter]` }];
}
function formatDetail(e, t, n) {
	if (typeof e == `string`) {
		let n = e.length > 8192 ? `${e.slice(0, 8192)}…` : e;
		return t === 0 ? n : JSON.stringify(n);
	}
	if (typeof e == `bigint`) return `${e}n`;
	if (typeof e == `function`) return `[Function ${e.name || `(anonymous)`}]`;
	if (typeof e != `object` || !e) return String(e);
	if (n.includes(e)) return `[Circular]`;
	if (t > 10) return Array.isArray(e) ? `[Array]` : `[Object]`;
	let r = Array.isArray(e);
	let i = r ? e.slice(0, 100).map((e) => [``, { value: e }]) : Object.keys(e).flatMap((t) => {
		let n = descriptorEntry(e, t);
		return n === void 0 ? [] : [n];
	});
	if (e instanceof AggregateError) {
		let t = descriptorEntry(e, `errors`, `[errors]`);
		t !== void 0 && i.unshift(t);
	}
	if (e instanceof Error && `cause` in e) {
		let t = descriptorEntry(e, `cause`, `[cause]`);
		t !== void 0 && i.push(t);
	}
	let a = `  `.repeat(t + 1);
	let o = [...n, e];
	let s = i.map(([e, n]) => {
		let r = `raw` in n ? n.raw : formatDetail(n.value, t + 1, o);
		return `${a}${e && `${e}: `}${r}`;
	});
	r && e.length > 100 && s.push(`${a}... ${e.length - 100} more`);
	let c = e instanceof Error ? function(e) {
		try {
			return String(e.stack ?? `${e.name}: ${e.message}`);
		} catch {
			return `[Error]`;
		}
	}(e) : ``;
	let [l, u] = r ? [`[`, `]`] : [`{`, `}`];
	return s.length === 0 ? c || `${l}${u}` : `${c && `${c} `}${l}
${s.join(`,
`)}
${`  `.repeat(t)}${u}`;
}
function inspectErrorDetail(e) {
	return function(e, t) {
		let { read: n } = new TextEncoder().encodeInto(e, new Uint8Array(t));
		return n === e.length ? e : `${e.slice(0, n)}<…truncated>`;
	}(formatDetail(e, 0, []), 16384);
}
function isFormattedError(e) {
	return isObject(e) && typeof e.errorId == `string` && typeof e.message == `string`;
}
function formatSpanEventFieldValue(e) {
	if (typeof e == `string`) return e;
	if (typeof e == `bigint` || typeof e == `symbol`) return e.toString();
	if (typeof e == `function`) return `[Function ${e.name || `anonymous`}]`;
	try {
		let t = JSON.stringify(e);
		if (t !== void 0) return t;
	} catch {}
	try {
		return String(e);
	} catch {
		return `[unserializable]`;
	}
}
function toOtelAttributeValue(e) {
	return Array.isArray(e) ? [...e] : e;
}
function recordErrorOnSpan(e, t) {
	if (r()?.recordOutputs === !1) {
		e.setStatus({ code: SpanStatusCode.ERROR });
		return;
	}
	let n = u(t instanceof Error ? t.message : S(t), 4096);
	let r$1 = t instanceof Error ? u(t.name, 128) : `Error`;
	e.setStatus({
		code: SpanStatusCode.ERROR,
		message: n
	}), e.recordException({
		message: n,
		name: r$1,
		stack: inspectErrorDetail(t)
	});
}
const eveLoggingTelemetrySink = {
	inspectError: inspectErrorDetail,
	redactsErrorContent: () => r()?.recordOutputs === !1,
	recordErrorOnActiveSpan(e, t) {
		let n = trace.getActiveSpan();
		if (n === void 0) return;
		let r$2 = t?.error;
		if (r()?.recordOutputs === !1) {
			(r$2 instanceof Error || isFormattedError(r$2)) && n.setStatus({ code: SpanStatusCode.ERROR });
			return;
		}
		if (r$2 instanceof Error) {
			recordErrorOnSpan(n, r$2);
			return;
		}
		if (isFormattedError(r$2)) {
			let e = u(r$2.message, 4096);
			n.setStatus({
				code: SpanStatusCode.ERROR,
				message: e
			}), n.recordException({
				message: e,
				name: typeof r$2.name == `string` ? u(r$2.name, 128) : `Error`,
				stack: typeof r$2.detail == `string` ? u(r$2.detail, 8192) : void 0
			});
			return;
		}
		let i = n.name;
		let a = typeof i == `string` ? i : ``;
		n.addEvent(u(e, 512), t ? function(e, t) {
			let n = renderLogFields(e);
			let r = coreHost().telemetry;
			let i = activeSpanAttributeRedactor() ?? r?.redactSpanAttributes?.bind(r);
			let a = {};
			let o = 0;
			for (let [e, r] of Object.entries(n)) {
				if (o >= 32) break;
				if (r == null) continue;
				let n = typeof r == `string` ? u(r, 1024) : typeof r == `number` || typeof r == `boolean` ? r : u(formatSpanEventFieldValue(r), 1024);
				if (i === void 0) a[e] = n;
				else {
					let r = applySpanAttributeRedactor(i, e, n, t);
					r !== void 0 && (a[e] = toOtelAttributeValue(r));
				}
				o += 1;
			}
			return a;
		}(t, a) : void 0);
	}
};
export { eveLoggingTelemetrySink, recordErrorOnSpan };
