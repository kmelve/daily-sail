import { i as i$1, r as r$1 } from "./eve21.mjs";
import { resolveConversationId } from "./eve137.mjs";
import { intersectInstrumentationDecisions } from "./eve28.mjs";
import { readConversationBaggage } from "./eve141.mjs";
const e = `x-agent-tracing`, r = new TextEncoder();
function i(n, t) {
	return typeof n == `string` && n.length === t && /^[a-f0-9]+$/u.test(n) && !/^0+$/u.test(n);
}
function a(n, i) {
	return (a, o) => {
		let s = r$1();
		if (s === void 0) return n(a, o);
		let c = JSON.stringify(s);
		if (r.encode(c).length > i) return n(a, o);
		let l = new Headers(o?.headers ?? (a instanceof Request ? a.headers : void 0));
		return l.set(e, c), n(a, {
			...o,
			headers: l,
			redirect: `error`
		});
	};
}
function o(t = (n, t) => globalThis.fetch(n, t)) {
	return {
		fetch: a(t, 8192),
		transport: (n) => a(n, 8192),
		receive(t, a, o) {
			return function(t, a, o, s) {
				let c = t.get(e);
				if (c === null || c.length > s || r.encode(c).length > s) return o();
				let l, u = (() => {
					try {
						return typeof (l = JSON.parse(c)) != `object` || !l || ![
							l.conversationId,
							l.parentRunId,
							l.parentCallId,
							l.agentName
						].every((n) => typeof n == `string` && n.length > 0 && n.length <= 1024) || !i(l.caller.traceId, 32) || !i(l.caller.spanId, 16) || ![0, 1].includes(l.caller.traceFlags) || l.caller.tracestate !== void 0 && (typeof l.caller.tracestate != `string` || l.caller.tracestate.length > 512) || ![
							l.capture.emit,
							l.capture.recordInputs,
							l.capture.recordOutputs
						].every((n) => typeof n == `boolean`) || !a(l) ? void 0 : l;
					} catch {}
				})();
				if (u === void 0) return o();
				let d = {
					...u,
					remote: !0,
					capture: {
						emit: u.capture.emit && u.caller.traceFlags === 1,
						recordInputs: u.capture.emit && u.caller.traceFlags === 1 && u.capture.recordInputs,
						recordOutputs: u.capture.emit && u.caller.traceFlags === 1 && u.capture.recordOutputs
					}
				};
				return i$1(d, () => o(d));
			}(t, a, o, 8192);
		},
		resume(t, e) {
			return i$1(t, () => e(t));
		}
	};
}
const transport = o();
const agentDelegation = {
	fetch: transport.fetch,
	resume(e, t) {
		let { context: n } = e;
		let r = n.trace.parentTraceContext;
		if (r === void 0) return t();
		let i = r.decision;
		return transport.resume({
			caller: r,
			conversationId: n.trace.conversationId ?? resolveConversationId(n.parent.rootSessionId),
			parentRunId: n.parent.sessionId,
			parentCallId: n.parent.callId,
			agentName: e.agentName,
			capture: {
				emit: r.traceFlags === 1 && i?.action !== `drop`,
				recordInputs: i?.action === `record` && i.recordInputs,
				recordOutputs: i?.action === `record` && i.recordOutputs
			}
		}, t);
	},
	receive(e, t) {
		return transport.receive(e.headers, (t) => e.delegated && e.trusted && e.parent !== void 0 && t.parentRunId === e.parent.sessionId && t.parentCallId === e.parent.callId && e.callerTrace?.traceId === t.caller.traceId && e.callerTrace.spanId === t.caller.spanId, (n) => {
			let r = e.parentTraceContext;
			let i = n?.capture.emit ? {
				action: `record`,
				recordInputs: n.capture.recordInputs,
				recordOutputs: n.capture.recordOutputs
			} : { action: `drop` };
			let a = n === void 0 || r === void 0 ? r : {
				...r,
				decision: r.decision === void 0 ? i : intersectInstrumentationDecisions(r.decision, i),
				traceFlags: n.capture.emit ? r.traceFlags : 0
			};
			return t({
				conversationId: e.delegated ? n?.conversationId ?? readConversationBaggage(e.headers.get(`baggage`)) : void 0,
				parentTraceContext: a
			});
		});
	}
};
export { agentDelegation };
