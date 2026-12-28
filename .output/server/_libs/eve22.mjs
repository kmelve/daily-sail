import { createHash, randomBytes, randomUUID } from "node:crypto";
import { H, P as P$1, R as R$1, S as S$1, X, ce, de, et, f, le, nt, t, tt } from "./eve20.mjs";
import { i, r } from "./eve21.mjs";
var g = class {
	#e;
	#t;
	allocateSpanId() {
		return y(16);
	}
	deriveSpanId(t) {
		return function(t) {
			let n = createHash(`sha256`).update(t).digest(`hex`).slice(0, 16);
			return /^0+$/u.test(n) ? `0000000000000001` : n;
		}(t);
	}
	deriveTraceId(t) {
		let n = createHash(`sha256`).update(t).digest(`hex`).slice(0, 32);
		return /^0+$/u.test(n) ? `00000000000000000000000000000001` : n;
	}
	generateSpanId() {
		let e = this.#e;
		return e === void 0 ? y(16) : (this.#e = void 0, e);
	}
	generateTraceId() {
		let e = this.#t;
		return e === void 0 ? y(32) : (this.#t = void 0, e);
	}
	withSpanId(e, t) {
		this.#e = e;
		try {
			return t();
		} finally {
			this.#e = void 0;
		}
	}
	withTraceId(e, t) {
		this.#t = e;
		try {
			return t();
		} finally {
			this.#t = void 0;
		}
	}
};
function y(e) {
	let t;
	do {
		t = ``;
		for (let n = 0; n < e; n += 1) t += `0123456789abcdef`[Math.trunc(Math.random() * 16)];
	} while (!/[1-9a-f]/u.test(t));
	return t;
}
const b = /* @__PURE__ */ new WeakMap();
function x(e, t, n, r) {
	let i = !1;
	try {
		return e.run(t, () => (i = !0, n()), r);
	} catch (t) {
		if (i) throw t;
		if (e.suppressed !== void 0) try {
			return e.suppressed(() => (i = !0, n()));
		} catch (e) {
			if (i) throw e;
		}
		return n();
	}
}
const S = 262144, C = 524288, w = [`gen_ai.input.messages`, `gen_ai.output.messages`], T = new TextEncoder();
function E(e) {
	return typeof Buffer == `function` ? Buffer.byteLength(e, `utf8`) : T.encode(e).length;
}
function D(e, t) {
	if (t <= 0) return;
	if (E(e) <= t) return e;
	let n;
	try {
		n = JSON.parse(e);
	} catch {
		return;
	}
	if (!Array.isArray(n) || n.length === 0) return;
	let r = n.at(-1);
	if (typeof r != `object` || !r || typeof r.role != `string`) return;
	let i = function(e) {
		if (!Array.isArray(e)) return ``;
		let t = ``;
		for (let n of e) {
			if (typeof n != `object` || !n) continue;
			let e = n;
			e.type === `text` && typeof e.content == `string` && (t += (t.length === 0 ? `` : `
`) + e.content);
		}
		return t;
	}(r.parts), a = typeof r.kind == `string` ? {
		kind: r.kind,
		role: r.role
	} : { role: r.role }, o = (e) => JSON.stringify([{
		...a,
		parts: [{
			content: `${i.slice(0, e)}… [truncated]`,
			type: `text`
		}]
	}]), s, c = 1, l = i.length;
	for (; c <= l;) {
		let e = Math.floor((c + l) / 2), n = o(e);
		E(n) <= t ? (s = n, c = e + 1) : l = e - 1;
	}
	if (s !== void 0) return s;
	let h = o(0);
	return E(h) <= t ? h : void 0;
}
function O(e) {
	return E(JSON.stringify({
		...e,
		children: void 0
	}));
}
function k(e) {
	return e;
}
function A(e, t = C, n = 0) {
	try {
		if (n > 16 || typeof e != `object` || !e || e.children !== void 0 && (!Array.isArray(e.children) || e.children.length > 1e4 || !e.children.every((e) => A(e, t, n + 1))) || e.version !== 1 || e.finished !== void 0 && typeof e.finished != `boolean` || e.childSequence !== void 0 && (!Number.isSafeInteger(e.childSequence) || e.childSequence < 0) || typeof e.key != `string` || typeof e.startTimeMs != `number` || !Number.isFinite(e.startTimeMs) || e.reference.traceFlags !== 0 && e.reference.traceFlags !== 1 || e.reference.tracestate !== void 0 && (typeof e.reference.tracestate != `string` || e.reference.tracestate.length > 512) || e.parent !== void 0 && (!/^[a-f0-9]{32}$/u.test(e.parent.traceId) || !/^[a-f0-9]{16}$/u.test(e.parent.spanId)) || ![
			e.identity.conversationId,
			e.identity.runId,
			e.identity.turnId
		].every((e) => typeof e == `string`)) return !1;
		let r = e.data.options;
		return !(!{
			activation: [],
			step: [],
			model: [`provider`, `modelId`],
			tool: [`callId`, `name`],
			approval: [`requestId`],
			memory: [
				`operation`,
				`phase`,
				`slot`,
				`storeId`
			],
			decision: [`modelId`]
		}[e.data.type].every((e) => typeof r[e] == `string`) || e.data.type === `approval` && ![
			`kind`,
			`connectionName`,
			`callId`,
			`toolName`
		].every((e) => r[e] === void 0 || typeof r[e] == `string`) || e.data.type === `activation` && !Number.isSafeInteger(r.sequence) || e.data.type === `step` && !Number.isSafeInteger(r.index) || e.data.type === `memory` && r.operation !== `search_memory` && r.operation !== `upsert_memory` || !/^[a-f0-9]{32}$/u.test(e.reference.traceId) || !/^[a-f0-9]{16}$/u.test(e.reference.spanId) || typeof e.reference.traceFlags != `number` || ![
			e.capture.emit,
			e.capture.recordInputs,
			e.capture.recordOutputs
		].every((e) => typeof e == `boolean`) || ![
			`activation`,
			`step`,
			`model`,
			`tool`,
			`approval`,
			`memory`
		].includes(e.data.type) || typeof e.data.options != `object` || e.data.options === null || O(e) > t);
	} catch {
		return !1;
	}
}
function te(e, t) {
	return JSON.parse(function(e, t) {
		let n = e.terminal, r = {
			...e,
			children: void 0,
			terminal: n === void 0 || e.finished ? void 0 : {
				...n,
				errorCode: n.errorCode ?? (n.error instanceof Error ? n.error.name : void 0),
				error: e.capture.recordOutputs ? n.error instanceof Error ? {
					name: n.error.name,
					message: t.text(n.error.message)
				} : n.error : void 0,
				output: e.capture.recordOutputs ? n.output : void 0,
				response: e.capture.recordOutputs ? n.response : void 0,
				records: e.capture.recordInputs ? n.records : void 0,
				model: n.model === void 0 ? void 0 : {
					...n.model,
					content: e.capture.recordOutputs ? n.model.content : void 0
				}
			},
			attributes: R$1(e.attributes ?? {}, e.capture) ?? e.attributes
		}, i = nt(r.data, r.capture), a;
		try {
			a = t.json(i);
		} catch {}
		let o = () => {
			let e = {
				emit: r.capture.emit,
				recordInputs: !1,
				recordOutputs: !1
			}, t = nt(i, e);
			t.type === `step` && (t = {
				...t,
				options: {
					...t.options,
					runtimeContext: void 0
				}
			}), t.type === `model` && (t = {
				...t,
				options: {
					...t.options,
					runtimeContext: void 0
				}
			});
			let n = r.attributes ?? {}, a = function(e, t, n) {
				let r = e;
				for (let e of w) {
					let i = t[e];
					if (typeof i != `string`) continue;
					let a = { ...r };
					delete a[e];
					let o = {
						...n,
						attributes: a
					}, s = Math.min(S - E(JSON.stringify(o.data)), C - O(o));
					for (; s > 0;) {
						let t = D(i, s);
						if (t === void 0) break;
						let a = {
							...r,
							[e]: t
						};
						if (O({
							...n,
							attributes: a
						}) <= C) {
							r = a;
							break;
						}
						s = Math.floor(s / 2);
					}
				}
				return r;
			}(ce(R$1(n, e) ?? {}, n), n, {
				...r,
				version: 1,
				data: t
			});
			return JSON.stringify({
				...r,
				version: 1,
				data: t,
				terminal: r.terminal === void 0 ? void 0 : {
					outcome: r.terminal.outcome,
					failed: r.terminal.failed,
					errorCode: r.terminal.errorCode,
					usage: r.terminal.usage
				},
				attributes: a
			});
		};
		if (a === void 0 || E(a) > S) return o();
		try {
			let e = JSON.stringify({
				...r,
				version: 1,
				data: JSON.parse(a)
			});
			return E(e) <= C ? e : o();
		} catch {
			return o();
		}
	}(e, t));
}
function ne(e, t) {
	let n = e.children?.map((n) => ne({
		...n,
		capture: {
			emit: n.capture.emit && e.capture.emit,
			recordInputs: n.capture.recordInputs && e.capture.recordInputs,
			recordOutputs: n.capture.recordOutputs && e.capture.recordOutputs
		}
	}, t)), r = te(e, t);
	return n === void 0 ? r : {
		...r,
		children: n
	};
}
const j = {
	emit: !1,
	recordInputs: !1,
	recordOutputs: !1
}, re = /* @__PURE__ */ new Set([
	`activation`,
	`tool`,
	`approval`
]), ie = /* @__PURE__ */ new Set([`tool`, `approval`]);
function M(e) {
	return encodeURIComponent(String(e));
}
function ae(e) {
	switch (e.type) {
		case `step`: return `step:${M(e.options.index)}:${M(e.options.attempt ?? 0)}`;
		case `tool`: return `tool:${M(e.options.callId)}`;
		case `approval`: return `approval:${M(e.options.requestId)}`;
	}
}
function oe(e) {
	let t;
	for (let n of Object.keys(e)) {
		let r = e[n];
		Array.isArray(r) && (t ??= { ...e }, t[n] = r.slice());
	}
	return t ?? e;
}
function se(e) {
	let t = e.failed || e.outcome === `failed`;
	return {
		...e,
		model: `result` in e ? e.result : e.model,
		failed: t,
		errorCode: `errorType` in e ? e.errorType : e.errorCode
	};
}
function N(e, t, n) {
	try {
		e?.(t, { phase: n });
	} catch {}
}
function P(e, t = { outcome: `completed` }, n) {
	return async function(r, i) {
		if (i === void 0) return e(r);
		let a = await e(r), o = t;
		try {
			let e = await a.run(() => i(a));
			try {
				o = r.describe?.(e) ?? t;
			} catch (e) {
				N(n, e, `complete`);
			}
			return e;
		} catch (e) {
			throw o = {
				outcome: `failed`,
				errorType: e instanceof Error ? e.name : `_OTHER`,
				error: e
			}, e;
		} finally {
			try {
				await a.complete(o);
			} catch (e) {
				N(n, e, `complete`);
			}
		}
	};
}
function F(e, t, n) {
	let r = (t) => Object.defineProperties(t, {
		finished: { get: () => e.finished },
		capture: { get: () => e.capture },
		parent: { get: () => e.parent }
	}), i = {
		type: e.type,
		reference: e.reference,
		get startTimeMs() {
			return e.startTimeMs;
		},
		get parent() {
			return e.parent;
		},
		get finished() {
			return e.finished;
		},
		get capture() {
			return e.capture;
		},
		run: (t, n) => e.run(t, n),
		attributes: (t) => e.attributes(t),
		complete: (t) => e.complete(t),
		fail: (t) => e.fail(t),
		recordError: (t, n) => e.error(t, n)
	}, a = async (t, r, i) => F(await e.child(t, r, i), t, n), o = P(async ({ startTimeMs: e, ...t }) => a({
		type: `tool`,
		options: t
	}, void 0, { startTimeMs: e }), void 0, n), s = (e) => e === void 0 ? void 0 : F(e, e.data, n), c = P(async (e) => a({
		type: `memory`,
		options: e
	}), void 0, n), l = (t) => ({
		findApproval: (n) => s(e.find({
			type: `approval`,
			options: {
				requestId: n,
				...t
			}
		})),
		approval: P(async (e) => a({
			type: `approval`,
			options: {
				...e,
				...t
			}
		}), { outcome: `ignored` }, n)
	});
	if (t.type === `activation`) return r({
		...i,
		memory: c,
		...l(),
		links: (t) => e.update({ links: t }),
		modelCall: (e, t) => a({
			type: `model`,
			options: e
		}, t),
		findAttempt: (t) => s(e.find({
			type: `step`,
			options: {
				index: t.stepIndex,
				attempt: t.attempt
			}
		})),
		findTool: (t) => s(I(e, t)),
		attempt: P(async (e) => a({
			type: `step`,
			options: {
				index: e.stepIndex,
				attempt: e.attempt,
				runtimeContext: e.runtimeContext,
				channel: e.channel
			}
		}, void 0, { links: e.links }), void 0, n)
	});
	if (t.type === `step`) {
		let t = (e) => P(async (t) => a({
			type: `tool`,
			options: {
				callId: t.callId,
				name: t.agentName,
				kind: e
			}
		}), void 0, n), s = (e, t) => a({
			type: `model`,
			options: e
		}, t);
		return r({
			...i,
			memory: c,
			tool: o,
			callSubAgent: t(`subagent-call`),
			callRemoteAgent: t(`remote-agent-call`),
			modelCall: async function(e, t) {
				if (typeof t != `function`) return s(e, t);
				let r = await s(e), i;
				try {
					i = await r.run(t);
				} catch (e) {
					try {
						await r.fail(e);
					} catch (e) {
						N(n, e, `complete`);
					}
					throw e;
				}
				try {
					await r.complete({
						outcome: `completed`,
						result: i
					});
				} catch (e) {
					N(n, e, `complete`);
				}
				return i.result;
			},
			async modelStream(t, r) {
				let i = await s(t);
				try {
					let t = await i.run(r), a = Promise.resolve(t.completion).then((e) => i.complete({
						outcome: `completed`,
						result: e
					}), (e) => i.fail(e)).catch((e) => N(n, e, `complete`));
					return e.waitUntil(a), t.result;
				} catch (e) {
					try {
						await i.fail(e);
					} catch (e) {
						N(n, e, `complete`);
					}
					throw e;
				}
			}
		});
	}
	return t.type === `tool` ? r({
		...i,
		memory: c,
		tool: o,
		...l({
			callId: t.options.callId,
			toolName: t.options.name
		})
	}) : i;
}
function I(e, t) {
	for (let n of e.children) {
		if (n.type === `tool` && n.callId === t) return n;
		if (n.type === `step` || n.type === `tool`) {
			let e = I(n, t);
			if (e !== void 0) return e;
		}
	}
}
const L = {
	emit: !0,
	recordInputs: !1,
	recordOutputs: !1
}, R = {
	emit: !1,
	recordInputs: !1,
	recordOutputs: !1
};
function z(e) {
	let c = e.telemetry ?? P$1(), u = e.checkpointer;
	if (u !== void 0 && c.ids === void 0) throw Error(`Durable agent tracing needs stable span IDs. Pass the AgentSpanIdGenerator installed on your tracer provider to otelTelemetry({ idGenerator }).`);
	let g = (t, n) => {
		try {
			e.onError?.(t, n);
		} catch {}
	}, y = function(e) {
		let n = e.telemetry, c = function(e, t) {
			function n(t, n) {
				return r(() => Reflect.apply(e[t], e, n));
			}
			function r(e) {
				try {
					let t = e();
					return t === void 0 || E(t) > S ? void 0 : t;
				} catch (e) {
					try {
						t?.(e, { phase: `serialize` });
					} catch {}
				}
			}
			return {
				json: (e) => n(`json`, [e]),
				text: (e) => n(`text`, [e]),
				inputMessages: (t) => {
					let n = 0, i = r(() => {
						let r = e.inputMessages(t);
						return n = r?.omitted ?? 0, r?.json;
					});
					return i === void 0 ? void 0 : {
						json: i,
						omitted: n
					};
				},
				instructions: (e) => n(`instructions`, [e]),
				toolDefinitions: (e) => n(`toolDefinitions`, [e]),
				outputMessages: (e, t) => n(`outputMessages`, [e, t]),
				toolResults: (e) => n(`toolResults`, [e])
			};
		}(e.serializer, e.onError), p = function(e) {
			function t(t, n = `complete`, r) {
				try {
					return t();
				} catch (t) {
					try {
						e.onError?.(t, {
							phase: n,
							reference: r
						});
					} catch {}
				}
			}
			function n(n, i, a, o) {
				let c = R$1(n.attributes, i) ?? n.attributes, l = i.emit ? t(() => e.telemetry.startSpan({
					...n,
					attributes: c
				}, {
					reference: o,
					context: a
				}), `start`, o) : void 0, h = l?.reference ?? {
					traceId: `0`.repeat(32),
					spanId: `0`.repeat(16),
					traceFlags: 0
				}, d = !1;
				return {
					reference: h,
					get capture() {
						return i;
					},
					narrow(e) {
						i = S$1(i, e);
					},
					get finished() {
						return d;
					},
					setAttribute(e, n) {
						let r = R$1({ [e]: n }, i);
						!d && (r === void 0 || e in r) && t(() => l?.setAttribute(e, r === void 0 ? n : r[e]));
					},
					addEvent(e, n, r) {
						d || t(() => l?.addEvent(e, n === void 0 ? void 0 : R$1(n, i) ?? n, r));
					},
					fail(e, n) {
						d || t(() => l?.fail(i.recordOutputs ? e : void 0, n ?? (e instanceof Error ? e.name : void 0)));
					},
					setStatus(e) {
						d || t(() => l?.setStatus(e));
					},
					end(e) {
						d || (d = !0, t(() => l?.end(e)));
					},
					run(t) {
						return d ? t() : x(e.telemetry, {
							type: n.type,
							reference: h,
							capture: i
						}, t, a);
					}
				};
			}
			return {
				start: n,
				startReserved: (e, t, r, i) => n(e, r, i, t)
			};
		}({
			telemetry: n,
			onError: e.onError
		}), u = (t, n) => {
			try {
				e.onError?.(t, n);
			} catch {}
		};
		function v(e) {
			let t = c.json(e);
			try {
				return t === void 0 ? void 0 : JSON.parse(t);
			} catch {}
		}
		async function _(e, n, r, i, a, o, s) {
			try {
				return await g(e, n, r, i, a, o, s);
			} catch (n) {
				return u(n, {
					phase: `start`,
					operation: r.type,
					reference: o.reference
				}), g(e, j, nt(r, j), i, a, {
					...o,
					sample: !1,
					reference: {
						traceId: o.reference?.traceId ?? i?.reference.traceId ?? o.parent?.traceId ?? randomBytes(16).toString(`hex`),
						spanId: o.reference?.spanId ?? randomBytes(8).toString(`hex`),
						traceFlags: 0
					}
				}, s);
			}
		}
		async function g(t, g, y, b, S, C, w) {
			if (C.terminal?.error !== null && typeof C.terminal?.error == `object` && !(C.terminal.error instanceof Error) && `message` in C.terminal.error && typeof C.terminal.error.message == `string`) {
				let e = Error(C.terminal.error.message);
				e.name = C.terminal.errorCode ?? `Error`, C = {
					...C,
					terminal: {
						...C.terminal,
						error: e
					}
				};
			}
			let T = C.key, E = C.startTimeMs ?? Date.now(), D = C.parent ?? b?.reference;
			g.emit && (g = S$1(g, n.active()?.capture));
			let O = g, k = nt(y, O), A = et({
				identity: t,
				data: k,
				attempt: S,
				capture: O,
				key: T,
				parent: D,
				startTimeMs: E,
				links: C.links
			}, c);
			A = {
				...A,
				attributes: oe({
					...A.attributes,
					...C.attributes
				})
			}, k = ne({
				key: T,
				identity: t,
				data: k,
				capture: O,
				reference: C.reference ?? {
					traceId: `0`.repeat(32),
					spanId: `0`.repeat(16),
					traceFlags: 0
				},
				startTimeMs: E
			}, c).data;
			let N = C.deferred ?? (e.durable && re.has(k.type)), P = C.executionContext, F = C.reference ?? function(t, r, i, a, o) {
				let s = n.ids;
				if (e.durable && s !== void 0 && t.type !== `model` && t.type !== `decision` && t.type !== `memory`) {
					if (t.type === `activation` && i !== void 0) return {
						traceId: i.traceId,
						spanId: s.spanId(r),
						traceFlags: o.emit ? i.traceFlags & 1 : 0
					};
					if (t.type === `activation`) {
						let e = s.traceId(r);
						return {
							traceId: e,
							spanId: s.spanId(r),
							traceFlags: o.emit && (n.samples?.(e, a) ?? !0) ? 1 : 0
						};
					}
					return i === void 0 ? void 0 : {
						...i,
						spanId: s.spanId(r),
						isRemote: !1
					};
				}
			}(y, T, D, A, O);
			C.sample === !0 && F !== void 0 && (F = {
				...F,
				traceFlags: F.traceFlags & 1 && O.emit && (D !== void 0 || (n.samples?.(F.traceId, A) ?? !0)) ? 1 : 0
			});
			let I = N ? void 0 : p.start(A, O, P, F), L = F ?? I?.reference;
			if (L === void 0) throw Error(`A deferred trace scope requires a reserved reference.`);
			let R = !!(L.traceFlags & 1);
			O = {
				emit: O.emit && R,
				recordInputs: O.emit && R && O.recordInputs,
				recordOutputs: O.emit && R && O.recordOutputs
			}, k = nt(k, O);
			let z = b?.type === `step` ? b : void 0, B = C.finished ?? !1, V = C.terminal, H$1 = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Set(), ce = C.childSequence ?? 0, W = C.usage, G = new Set(C.usageKeys ?? []), K = {}, le$1 = k.type === `tool` ? k.options.callId : void 0, q, J = 0;
			function Y() {
				q = void 0, J++;
			}
			function X$1() {
				w();
			}
			function Z() {
				return S$1(O, n.active()?.capture);
			}
			function ue(e = {}) {
				return oe(R$1(e, Z()) ?? e);
			}
			function Q(e) {
				let t = ue(e);
				Object.assign(K, t), Y(), I !== void 0 && X(I, t);
			}
			async function de$1(n, r, i = {}) {
				let a = H$1.get(r);
				if (e.durable && a !== void 0 && !a.settled) return a.refine(n, i.startTimeMs), a;
				if (B) throw Error(`The operation is not permitted in this trace scope.`);
				for (let [e, t] of H$1) t.settled && H$1.delete(e);
				let o = O;
				H$1.size >= 1e4 && (u(/* @__PURE__ */ Error(`Trace unfinished-child limit reached.`), {
					phase: `start`,
					operation: n.type,
					reference: L
				}), o = j), n.type === `model` && I !== void 0 && X(I, { "agent.model.id": n.options.modelId });
				let s = await _(t, o, n, $, n.type === `step` ? {
					index: n.options.index,
					attempt: n.options.attempt ?? 0
				} : S, {
					key: r,
					executionContext: P,
					links: i.links,
					startTimeMs: i.startTimeMs
				}, w);
				return (o.emit || H$1.size < 1e4) && H$1.set(r, s), await w(), s;
			}
			async function et$1(e, t) {
				let n = k.type === `step` || k.type === `activation`;
				for (let r of H$1.values()) !t && n && ie.has(r.type) || await r.release({
					failed: e.failed,
					error: e.error,
					errorCode: e.errorCode,
					outcome: `abandoned`
				});
			}
			async function tt$1(t) {
				if (U.size > 0 && await Promise.allSettled(U), B) return;
				let n = Z();
				n.recordOutputs || (t = {
					...t,
					error: void 0
				}), V?.failed && (t = {
					...t,
					outcome: t.outcome === `completed` ? `failed` : t.outcome,
					failed: !0,
					error: V.error,
					errorCode: t.errorCode ?? V.errorCode
				}), B = !0, V = t, Y(), await et$1(t, t.failed === !0 || !e.durable), I ??= p.start(A, O, P, L);
				let r = k.type === `activation` && t.usage === void 0 ? {
					...t,
					usage: W
				} : t;
				try {
					tt(I, k, r, {
						...n,
						emit: O.emit
					}, E, c);
				} catch (e) {
					u(e, {
						phase: `complete`,
						operation: k.type,
						reference: L
					});
				}
				if (X(I, K), k.type === `model` && t.model !== void 0) {
					await b?.usage(t.model.usage, T);
					let e = t.model.content;
					if (n.recordOutputs && O.recordOutputs && e !== void 0) {
						let n = c.outputMessages(e, t.model.finishReason);
						n !== void 0 && z?.turnContent({ output: n });
					}
				}
				I.end(t.endTimeMs), await w();
			}
			let $ = {
				waitUntil(e) {
					U.add(e), b?.waitUntil(e), e.then(() => U.delete(e), () => U.delete(e));
				},
				snapshot: () => function(e) {
					return JSON.parse(JSON.stringify(e));
				}($.record()),
				attributes: (e) => $.update({ attributes: e }),
				modelCall: (e, t) => $.child({
					type: `model`,
					options: e
				}, t),
				fail(e) {
					return $.error(e), $.complete({
						outcome: `failed`,
						failed: !0
					});
				},
				update(e) {
					if (B) return;
					let t = ue(e.attributes);
					A = {
						...A,
						attributes: {
							...A.attributes,
							...t
						},
						links: e.links ?? A.links
					}, Y(), I !== void 0 && X(I, t), X$1();
				},
				useContext(e) {
					P = e;
					for (let t of H$1.values()) t.useContext(e);
				},
				refine(e, n) {
					if (B || I !== void 0) return;
					if (n !== void 0 && n < E && (E = n), e.type === `tool` && k.type === `tool`) {
						let t = k.options;
						k = nt({
							type: `tool`,
							options: {
								...t,
								kind: t.kind ?? e.options.kind,
								arguments: t.arguments ?? (Z().recordInputs ? v(e.options.arguments) : void 0)
							}
						}, O);
					}
					let r = et({
						identity: t,
						data: k,
						attempt: S,
						capture: O,
						key: T,
						parent: D,
						startTimeMs: E,
						links: A.links
					}, c), i = Object.fromEntries(Object.entries(r.attributes).filter(([, e]) => e !== void 0));
					A = {
						...A,
						name: r.name,
						kind: r.kind,
						startTimeMs: E,
						attributes: {
							...A.attributes,
							...i
						}
					}, Y(), X$1();
				},
				narrow(e) {
					O = {
						...S$1(O, e),
						emit: O.emit
					}, k = nt(k, O);
					let t = R$1(A.attributes, O) ?? A.attributes;
					A = {
						...A,
						attributes: k.type === `activation` ? {
							...t,
							"agent.trace.content.input": O.recordInputs,
							"agent.trace.content.output": O.recordOutputs
						} : t
					};
					let n = R$1(K, O) ?? K;
					for (let e of Object.keys(K)) e in n || delete K[e];
					!O.recordOutputs && V?.error !== void 0 && (V = {
						...V,
						error: void 0
					}), Y(), I?.narrow(O);
					for (let e of H$1.values()) e.narrow(O);
					X$1();
				},
				async release(t) {
					B ? await et$1(t, t.failed === !0 || !e.durable) : await tt$1(se(t));
				},
				record(e) {
					let n = e === void 0 ? O : S$1(O, e), i = q;
					if (i === void 0 || i.capture.emit !== n.emit || i.capture.recordInputs !== n.recordInputs || i.capture.recordOutputs !== n.recordOutputs) {
						let e = J;
						i = te({
							version: 1,
							finished: B,
							terminal: V,
							usage: W,
							usageKeys: [...G],
							attributes: {
								...A.attributes,
								...K
							},
							childSequence: ce,
							key: T,
							identity: t,
							data: k,
							capture: n,
							reference: L,
							parent: D,
							startTimeMs: E,
							attempt: S,
							links: A.links
						}, c), e === J && (q = i);
					}
					let a = [];
					for (let e of H$1.values()) e.settled || a.push(e.record(n));
					return {
						...i,
						children: a
					};
				},
				get data() {
					return k;
				},
				get parent() {
					return D;
				},
				get startTimeMs() {
					return E;
				},
				child(t, n, r) {
					if (!de(t).includes(k.type)) throw Error(`The operation is not permitted in this trace scope.`);
					let a;
					if (n === void 0) {
						let n = e.durable ? ae(t) : void 0;
						n === void 0 ? (a = `${t.type}:${ce++}`, Y()) : a = n;
					} else a = `${t.type}:${M(n)}`;
					return de$1(t, `${T}/${a}`, r);
				},
				find(e) {
					let t = ae(e), n = t === void 0 ? void 0 : H$1.get(`${T}/${t}`);
					return n === void 0 || n.settled ? void 0 : n;
				},
				get children() {
					return [...H$1.values()].filter((e) => !e.settled);
				},
				type: k.type,
				reference: L,
				callId: le$1,
				get capture() {
					return O;
				},
				mcp: le({
					serializer: c,
					...O,
					write: Q,
					error(e, t) {
						$.error(e, t);
					}
				}),
				memory: k.type === `tool` ? function(e) {
					return { store({ storeId: t, slot: n }) {
						e({
							"gen_ai.memory.store.id": t,
							"agent.memory.slot": n
						});
					} };
				}(Q) : void 0,
				get finished() {
					return B;
				},
				get settled() {
					return B && [...H$1.values()].every((e) => e.settled);
				},
				run(e, i$1) {
					if (B) throw Error(`The trace scope has already finished.`);
					let a = S$1(S$1(O, i$1), n.active()?.capture), o = k.type === `tool` && (k.options.kind === `subagent-call` || k.options.kind === `remote-agent-call`) ? k.options : void 0, s = o === void 0 ? e : () => i({
						caller: L,
						conversationId: t.conversationId,
						parentRunId: t.runId,
						parentCallId: o.callId,
						agentName: o.name,
						capture: a
					}, e);
					return x(n, {
						type: $.type,
						reference: L,
						capture: a,
						mcp: $.mcp,
						memory: $.memory
					}, s, P);
				},
				async complete(e = V ?? {}) {
					B || await tt$1(se(e));
				},
				async usage(e, t) {
					t !== void 0 && G.has(t) || (t !== void 0 && G.add(t), I !== void 0 && X(I, H(e)), W = {
						inputTokens: e.inputTokens === void 0 ? W?.inputTokens : (W?.inputTokens ?? 0) + e.inputTokens,
						outputTokens: e.outputTokens === void 0 ? W?.outputTokens : (W?.outputTokens ?? 0) + e.outputTokens,
						costUsd: e.costUsd === void 0 ? W?.costUsd : (W?.costUsd ?? 0) + e.costUsd
					}, Y(), await b?.usage(e, t));
				},
				turnContent(e) {
					if (k.type !== `activation`) return b?.turnContent(e);
					if (B) return;
					let t = {};
					e.input !== void 0 && A.attributes[`gen_ai.input.messages`] === void 0 && (t[`gen_ai.input.messages`] = e.input), e.output !== void 0 && (t[`gen_ai.output.messages`] = e.output), Object.keys(t).length > 0 && $.update({ attributes: t });
				},
				error(e, t) {
					V = {
						...V,
						failed: !0,
						error: Z().recordOutputs ? e instanceof Error ? f(e) : v(e) : void 0,
						errorCode: t ?? (e instanceof Error ? e.name : void 0)
					}, I !== void 0 && I.fail(V.error, V.errorCode), Y(), X$1();
				}
			};
			for (let e of C.children ?? []) H$1.set(e.key, await _(e.identity, S$1(e.capture, O), e.data, $, e.attempt, {
				...e,
				deferred: !0,
				executionContext: P
			}, w));
			!B && I !== void 0 && k.type === `step` && I.addEvent(`step.started`, void 0, E);
			let nt$1 = A.attributes[`gen_ai.input.messages`];
			return !B && k.type === `model` && typeof nt$1 == `string` && z?.turnContent({ input: nt$1 }), $;
		}
		return {
			start(e) {
				return _(e.identity, e.capture, e.data, void 0, void 0, {
					key: e.key,
					parent: e.parent,
					reference: e.reference,
					sample: e.reference !== void 0 && e.data.type === `activation`,
					startTimeMs: e.startTimeMs,
					links: e.links,
					executionContext: e.context
				}, e.onChange ?? (() => Promise.resolve()));
			},
			async restore(e, t = {}) {
				if (!A(e)) u(/* @__PURE__ */ Error(`Invalid tracing checkpoint.`), { phase: `restore` });
				else return _(e.identity, S$1(e.capture, t.capture), e.data, void 0, e.attempt, {
					...e,
					deferred: !0,
					executionContext: t.context
				}, t.onChange ?? (() => Promise.resolve()));
			}
		};
	}({
		telemetry: c,
		serializer: e.serializer ?? t,
		durable: u !== void 0,
		onError: e.onError
	}), C = /* @__PURE__ */ new Map();
	function w(e) {
		return u === void 0 ? `turn:${randomUUID()}` : [
			`turn`,
			e.runId,
			e.turnId
		].map(encodeURIComponent).join(`:`);
	}
	async function T(e) {
		try {
			return await u.get(e);
		} catch (e) {
			g(e, {
				phase: `restore`,
				operation: `activation`
			});
		}
	}
	async function D(e, t, i, a, o) {
		let s = r()?.capture;
		o = o === void 0 ? s : S$1(o, s);
		let c = u === void 0 ? void 0 : await T(e), l = c?.revision;
		if (t !== void 0 && (t.writes > 0 || l === t.revision || l !== void 0 && t.revisions.has(l))) return a !== void 0 && t.root.useContext(a), o !== void 0 && t.root.narrow(o), t;
		t !== void 0 && (t.retired = !0);
		let h, d = function(e, t) {
			let r = Promise.resolve();
			return () => {
				let i = t();
				return u === void 0 || i === void 0 || i.retired ? r : (i.writes++, r = r.then(async () => {
					try {
						if (i.root.settled) C.delete(e), await u.delete(e);
						else {
							let t = randomUUID();
							await u.set(e, k({
								...i.root.record(),
								revision: t
							})), i.revision = t, i.revisions.size < 1e4 && i.revisions.add(t);
						}
					} catch (e) {
						g(e, {
							phase: `checkpoint`,
							operation: `activation`
						});
					} finally {
						i.writes--;
					}
				}));
			};
		}(e, () => h), p = c === void 0 ? void 0 : await y.restore(c, {
			capture: o,
			context: a,
			onChange: d
		}), f = p ?? await i?.(d);
		if (f !== void 0) return h = {
			root: f,
			revision: l,
			revisions: new Set(l === void 0 ? [] : [l]),
			retired: !1,
			writes: 0
		}, p === void 0 && await d(), h;
	}
	function O(e, t) {
		let n = C.get(e), r = (async () => t(n === void 0 ? void 0 : await n.catch(() => void 0)))();
		return C.set(e, r), r.then((t) => {
			(t === void 0 || t.root.settled) && C.delete(e);
		}, () => C.delete(e)), C.size > 1e3 && C.delete(C.keys().next().value), r;
	}
	function N(e, t) {
		return (n) => {
			let i = r(), a = S$1(e.capture ?? L, i?.capture), o = i !== void 0 && e.sequence === 0, s = e.parent ?? (o && i?.remote !== !0 ? i?.caller : void 0), l = [...o && i?.remote === !0 ? [{
				relationship: `agent.dispatch`,
				context: i.caller
			}] : [], ...e.links ?? []];
			return y.start({
				identity: {
					...e.identity,
					conversationId: i?.conversationId ?? e.identity.conversationId,
					agentName: e.agentName,
					framework: e.framework
				},
				key: t,
				capture: a,
				parent: s,
				reference: c.ids === void 0 ? void 0 : e.reference,
				startTimeMs: e.startTimeMs,
				data: {
					type: `activation`,
					options: {
						sequence: e.sequence,
						attributes: e.attributes,
						channel: e.channel,
						subagent: i !== void 0 || e.lineage !== void 0,
						subagentName: i?.agentName ?? e.lineage?.agentName,
						parentRunId: i?.parentRunId ?? e.lineage?.parentRunId,
						parentCallId: i?.parentCallId ?? e.lineage?.parentCallId
					}
				},
				links: l.length === 0 ? void 0 : l,
				context: e.context,
				onChange: n
			});
		};
	}
	function I(t) {
		return F(t, {
			type: `activation`,
			options: { sequence: 0 }
		}, e.onError);
	}
	async function z(e) {
		try {
			await e();
		} catch (e) {
			g(e, { phase: `complete` });
		}
	}
	async function B(e, t, r) {
		let i = c.active(), a = await y.start({
			identity: t.identity,
			key: `memory:${randomUUID()}`,
			capture: t.capture ?? i?.capture ?? L,
			parent: t.parent ?? i?.reference,
			context: t.context,
			data: {
				type: `memory`,
				options: {
					operation: e,
					phase: t.phase,
					slot: t.slot,
					storeId: t.storeId
				}
			}
		}), o;
		try {
			o = await a.run(r);
		} catch (e) {
			throw await a.fail(e).catch((e) => g(e, { phase: `complete` })), e;
		}
		return await a.complete({
			outcome: `completed`,
			...t.describe?.(o)
		}).catch((e) => g(e, { phase: `complete` })), o;
	}
	let V = {
		turn: P(async function(e) {
			let t = w(e.identity);
			return I((u === void 0 ? await D(t, void 0, N(e, t), e.context) : await O(t, (n) => D(t, n, N(e, t), e.context, e.capture))).root);
		}, void 0, e.onError),
		decision: P(async function(t) {
			let r = c.active(), i = r?.reference ?? t.parent, a = c.activeSpan?.(t.context), o = i === void 0 || a?.traceId === i.traceId ? a : i, s = o === void 0 || !!(o.traceFlags & 1), l = await y.start({
				identity: {
					...t.identity ?? {
						conversationId: ``,
						runId: ``,
						turnId: ``
					},
					agentName: t.agentName
				},
				key: `decision:${randomUUID()}`,
				capture: s ? t.capture ?? r?.capture ?? L : R,
				parent: o,
				context: t.context,
				data: {
					type: `decision`,
					options: {
						modelId: t.modelId,
						provider: t.provider,
						purpose: t.purpose
					}
				}
			});
			return F(l, l.data, e.onError);
		}, void 0, e.onError),
		resume: async function(e) {
			if (u === void 0) return;
			let t = w(e.identity), n = await O(t, (n) => D(t, n, void 0, e.context));
			return n === void 0 ? void 0 : I(n.root);
		},
		memory: {
			search: (e, t) => B(`search_memory`, e, t),
			write: (e, t) => B(`upsert_memory`, e, t)
		},
		forceFlush: () => z(() => c.forceFlush()),
		shutdown: () => z(() => c.shutdown())
	};
	return b.set(V, {
		telemetry: c,
		usesGlobalProvider: e.telemetry === void 0
	}), V;
}
export { g, z };
