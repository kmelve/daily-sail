import { ContextKey } from "./eve2.mjs";
import { SessionIdKey } from "./eve4.mjs";
import { contextStorage } from "./eve6.mjs";
import { attachClientContext, readClientContext } from "./eve14.mjs";
import { attachInputText, readInputText } from "./eve15.mjs";
import { contentPhase } from "./eve16.mjs";
import { createLogger, logError } from "./eve18.mjs";
import { P, u } from "./eve20.mjs";
import { getInstrumentationRuntime } from "./eve23.mjs";
import { currentView } from "./eve35.mjs";
import { buildCallbackContext } from "./eve37.mjs";
import { eveOutputMapping } from "./eve38.mjs";
import { getAdapterKind } from "./eve39.mjs";
import { array, object, record, string, union } from "./zod4.mjs";
import { mergeUploadPolicy } from "./eve44.mjs";
import { snapshotOf } from "./eve63.mjs";
const HTTP_ADAPTER = { kind: "http" };
function GET(e, t) {
	return {
		transport: `http`,
		method: `GET`,
		path: e,
		handler: t
	};
}
function HEAD(e, t) {
	return {
		transport: `http`,
		method: `HEAD`,
		path: e,
		handler: t
	};
}
function POST(e, t) {
	return {
		transport: `http`,
		method: `POST`,
		path: e,
		handler: t
	};
}
function PUT(e, t) {
	return {
		transport: `http`,
		method: `PUT`,
		path: e,
		handler: t
	};
}
function PATCH(e, t) {
	return {
		transport: `http`,
		method: `PATCH`,
		path: e,
		handler: t
	};
}
function DELETE(e, t) {
	return {
		transport: `http`,
		method: `DELETE`,
		path: e,
		handler: t
	};
}
function OPTIONS(e, t) {
	return {
		transport: `http`,
		method: `OPTIONS`,
		path: e,
		handler: t
	};
}
function isHttpRouteDefinition(e) {
	return e.transport !== `websocket`;
}
function isWebSocketRouteDefinition(e) {
	return e.transport === `websocket`;
}
const authoringEventTypes = `session.started,session.ended,delivery.admitted,delivery.consumed,delivery.settled,turn.started,turn.paused,turn.settled,model.requested,model.started,model.retried,model.settled,content.delta,content.completed,call.input,call.requested,call.started,call.progress,call.settled,usage.recorded,context.started,context.settled,interaction.opened,interaction.settled,response.submitted,response.admitted,response.settled,child.opened,task.ended,task.started`.split(`,`);
const log$3 = createLogger(`channel.background-work`);
function createBackgroundWork(e = {}) {
	let t = [];
	let n = !1;
	return {
		waitUntilFor: (r) => (i) => {
			let a = {
				eventType: r,
				settled: !1
			};
			let o = Promise.resolve(i).then(() => {
				a.settled = !0;
			}, (t) => {
				a.settled = !0, log$3.error(`a channel event handler's waitUntil work failed`, {
					...e,
					eventType: r,
					error: t
				});
			});
			n ? log$3.warn(`a channel event handler called waitUntil after its step ended; eve won't wait for it`, {
				...e,
				eventType: r
			}) : t.push({
				work: a,
				done: o
			});
		},
		async settle(n = 3e4) {
			if (t.length === 0) return !1;
			if (!Number.isFinite(n)) {
				for (; t.length > 0;) {
					let e = t;
					t = [], await Promise.all(e.map(({ done: e }) => e));
				}
				return !0;
			}
			let r;
			let i = new Promise((e) => {
				r = setTimeout(() => e(`expired`), n);
			});
			try {
				for (; t.length > 0;) {
					let r = t;
					if (t = [], await Promise.race([Promise.all(r.map(({ done: e }) => e)), i]) !== `expired`) continue;
					let a = [...r, ...t].filter(({ work: e }) => !e.settled);
					t = [], log$3.warn(`channel event handlers' waitUntil work didn't settle in time; the step goes on without it`, {
						...e,
						eventTypes: [...new Set(a.map(({ work: e }) => e.eventType))],
						timeoutMs: n
					});
					break;
				}
			} finally {
				clearTimeout(r);
			}
			return !0;
		},
		close() {
			n = !0;
		}
	};
}
const sessionEndingTurnEndings = /* @__PURE__ */ new WeakSet();
function markTurnFailureFollowedBySessionEnd(e) {
	sessionEndingTurnEndings.add(e);
}
const log$2 = createLogger(`channel.delivery`);
const DeliveryAttemptKey = new ContextKey(`eve.channelDeliveryAttempt`);
function recordChannelDeliveryFailure(e, t) {
	let n = contextStorage.getStore()?.get(DeliveryAttemptKey);
	n !== void 0 && (n.failure ??= {
		code: e,
		errorId: t
	});
}
async function withChannelDeliverySpan(e, t) {
	let n = contextStorage.getStore();
	if (n === void 0) return t();
	let r = {};
	let i = Date.now();
	n.setVirtualContext(DeliveryAttemptKey, r);
	try {
		await t();
	} finally {
		n.delete(DeliveryAttemptKey);
	}
	if (e.reachesPerson || r.failure !== void 0) try {
		await recordDelivery(n, e, r, i);
	} catch (e) {
		log$2.warn(`recording a channel delivery span failed`, { error: e });
	}
}
async function recordDelivery(e, t, n, r) {
	let i = e.get(SessionIdKey);
	if (i === void 0) return;
	let a = t.turnId === void 0 ? void 0 : await getInstrumentationRuntime()?.readTurnTraceContext?.(i, t.turnId);
	let { connectionEventTraceContext: o, sideSpanHost: s } = await import("./_18.mjs");
	let c = s(e, o(a));
	if (c === void 0) return;
	let l = `agent.channel.deliver`;
	let u$1 = {
		"agent.channel.kind": u(t.adapterKind, 128),
		"agent.channel.event.type": t.eventType,
		"agent.channel.delivery.outcome": n.failure === void 0 ? `completed` : `failed`,
		"agent.run.id": u(i, 256),
		"operation.name": l,
		"resource.name": l
	};
	t.turnId !== void 0 && (u$1[`agent.turn.id`] = t.turnId), n.failure?.errorId !== void 0 && (u$1[`eve.error.id`] = n.failure.errorId);
	let d = P({
		tracerName: `eve.channel`,
		mapping: eveOutputMapping()
	}).startSpan({
		type: `step`,
		operationId: l,
		name: l,
		kind: `PRODUCER`,
		attributes: u$1,
		startTimeMs: r
	}, { context: c });
	n.failure === void 0 ? d.setStatus(`OK`) : d.fail(void 0, n.failure.code), d.end();
}
const log$1 = createLogger(`channel.adapter`);
function defaultDeliverResult(e) {
	if (e.message !== void 0) return attachClientContext(attachInputText({
		answers: e.answers,
		message: e.message,
		context: e.context,
		...e.metadata !== void 0 && { metadata: e.metadata },
		outputSchema: e.outputSchema
	}, readInputText(e)), readClientContext(e));
	if (e.answers !== void 0 && e.answers.length > 0) return attachClientContext({
		answers: e.answers,
		context: e.context,
		outputSchema: e.outputSchema
	}, readClientContext(e));
	if (e.context !== void 0 && e.context.length > 0 || (readClientContext(e)?.length ?? 0) > 0) return attachClientContext({
		context: e.context,
		outputSchema: e.outputSchema
	}, readClientContext(e));
	if (e.outputSchema !== void 0) return { outputSchema: e.outputSchema };
}
async function callAdapterEventHandler(e, t, n) {
	let r = `facts` in t ? `committed` : t.type;
	let i = e[r];
	if (i === void 0) return;
	let a = getAdapterKind(e);
	await withChannelDeliverySpan({
		adapterKind: a,
		eventType: r,
		reachesPerson: `facts` in t ? !1 : t.type === `interaction.opened` || t.type === `content.completed` && t.data.kind === `text` && contentPhase(t.data.phase) === `reply`,
		turnId: n.scope?.turnId
	}, async () => {
		try {
			await i(t, n);
		} catch (e) {
			recordChannelDeliveryFailure(`channel_handler_failed`, logError(log$1, `adapter event handler threw — event swallowed`, e, {
				adapterKind: a,
				eventType: r
			}));
		}
	});
}
function createAdapterEventDispatcher(e) {
	let t = createBackgroundWork({ adapterKind: e.adapter.kind });
	return {
		async deliver(n) {
			if (n.length === 0) return;
			let r;
			let flushLine = async () => {
				if (r === void 0) return;
				let { facts: n, position: i, view: a } = r;
				r = void 0, await e.invoke({
					facts: n,
					position: i.line
				}, {
					position: {
						index: 0,
						line: i.line
					},
					scope: void 0,
					view: a,
					waitUntil: t.waitUntilFor(`committed`)
				});
			};
			let i = /* @__PURE__ */ new Set();
			for (let e of n) !e.progress && e.event.type === `session.ended` && e.event.data.outcome === `failed` && i.add(e.position.line);
			for (let { event: a, position: o, progress: s, view: c } of n) r !== void 0 && r.position.line !== o.line && await flushLine(), e.beforeEvent !== void 0 && await e.beforeEvent(a) || (s || (r === void 0 ? r = {
				facts: [a],
				position: o,
				view: c
			} : (r.facts.push(a), r.view = c)), a.type === `turn.settled` && i.has(o.line) && markTurnFailureFollowedBySessionEnd(a.data), await e.invoke(a, {
				position: o,
				scope: `scope` in a ? a.scope : void 0,
				view: c,
				waitUntil: t.waitUntilFor(a.type)
			}));
			await flushLine(), e.onAfterDeliver?.();
		},
		async settle() {
			let n = await t.settle();
			return await e.onSettle?.() === !0 || n;
		},
		close() {
			t.close(), e.onClose?.();
		}
	};
}
const log = createLogger(`channel.forwarded-principal`);
const attributeValueSchema = union([string(), array(string()).readonly()]);
const forwardedPrincipalContextSchema = object({
	attributes: record(string(), attributeValueSchema).readonly(),
	authenticator: string().min(1),
	issuer: string().min(1).optional(),
	principalId: string().min(1),
	principalType: string().min(1),
	subject: string().min(1).optional()
}).strict();
const forwardedPrincipalSchema = object({
	current: forwardedPrincipalContextSchema,
	initiator: forwardedPrincipalContextSchema.optional()
}).strict();
async function resolveForwardedPrincipal(e) {
	let t = e.payload.forwardedPrincipal;
	if (t === void 0) return {
		accepted: !1,
		auth: e.forwarder
	};
	if (e.trustedForwarders === void 0) return Response.json({
		error: `This deployment does not accept a forwarded principal.`,
		ok: !1
	}, { status: 403 });
	let n = parseForwardedPrincipal(t);
	if (!n.ok) return Response.json({
		error: n.message,
		ok: !1
	}, { status: 400 });
	let r = stampForwardedBy(n.forwardedPrincipal.current, e.forwarder.principalId);
	let i = n.forwardedPrincipal.initiator === void 0 ? r : stampForwardedBy(n.forwardedPrincipal.initiator, e.forwarder.principalId);
	let a;
	try {
		a = await e.trustedForwarders(e.forwarder, { principal: {
			current: r,
			initiator: i
		} });
	} catch (t) {
		let n = logError(log, `trustedForwarders handler failed`, t, { forwarder: e.forwarder.principalId });
		return Response.json({
			error: `trustedForwarders handler failed.`,
			errorId: n,
			ok: !1
		}, { status: 500 });
	}
	return a ? {
		accepted: !0,
		auth: r,
		initiatorAuth: i
	} : Response.json({
		error: `Caller is not authorized to assert a forwarded principal.`,
		ok: !1
	}, { status: 403 });
}
function parseForwardedPrincipal(e) {
	let t = forwardedPrincipalSchema.safeParse(e);
	if (t.success) {
		let e = toSessionAuthContext(t.data.current);
		return {
			forwardedPrincipal: t.data.initiator === void 0 ? { current: e } : {
				current: e,
				initiator: toSessionAuthContext(t.data.initiator)
			},
			ok: !0
		};
	}
	return {
		cause: t.error,
		message: function(e) {
			return `Invalid forwardedPrincipal metadata: ${e.issues.map((e) => `${e.path.length === 0 ? `forwardedPrincipal` : `forwardedPrincipal.${e.path.join(`.`)}`}: ${e.message}`).join(`; `)}`;
		}(t.error),
		ok: !1
	};
}
function stampForwardedBy(e, t) {
	return {
		...e,
		attributes: {
			...e.attributes,
			["eve:forwarded-by"]: t
		}
	};
}
function toSessionAuthContext(e) {
	let t = {
		attributes: e.attributes,
		authenticator: e.authenticator,
		principalId: e.principalId,
		principalType: e.principalType
	};
	return e.issuer !== void 0 && (t.issuer = e.issuer), e.subject !== void 0 && (t.subject = e.subject), t;
}
function normalizeChannelCors(e) {
	if (e === void 0 || e === !1) return;
	if (e === !0) return {};
	if (typeof e != `object` || !e || Array.isArray(e)) throw Error(`Expected channel cors to be a boolean or a serializable CORS options object.`);
	for (let t of Object.keys(e)) {
		if (SUPPORTED_CORS_KEYS.has(t)) continue;
		let e = Object.hasOwn(RENAMED_CORS_KEYS, t) ? RENAMED_CORS_KEYS[t] : void 0;
		throw Error(e === void 0 ? `Unknown channel cors option "${t}". Supported options: ${[...SUPPORTED_CORS_KEYS].join(`, `)}.` : `The channel cors option "${t}" is no longer supported. Use "${e}".`);
	}
	let t = {};
	if (e.origin !== void 0 && (t.origin = function(e) {
		if (e === `*` || e === `null`) return e;
		if (typeof e == `string` && e.length > 0) return [e];
		if (!Array.isArray(e)) throw Error(`Expected channel cors.origin to be a non-empty origin string or an array of origins.`);
		return e.map((e) => {
			if (typeof e != `string` || e.length === 0) throw Error(`Expected channel cors.origin entries to be non-empty strings.`);
			return e;
		});
	}(e.origin)), e.methods !== void 0 && (t.methods = normalizeWildcardOrStringList(e.methods, `methods`)), e.allowHeaders !== void 0 && (t.allowHeaders = normalizeWildcardOrStringList(e.allowHeaders, `allowHeaders`)), e.exposeHeaders !== void 0 && (t.exposeHeaders = normalizeWildcardOrStringList(e.exposeHeaders, `exposeHeaders`)), e.credentials !== void 0) {
		if (typeof e.credentials != `boolean`) throw Error(`Expected channel cors.credentials to be a boolean.`);
		t.credentials = e.credentials;
	}
	return e.maxAge !== void 0 && (t.maxAge = function(e) {
		if (e === !1) return !1;
		if (typeof e == `number`) {
			if (!Number.isFinite(e) || e < 0) throw Error(`Expected channel cors.maxAge to be a non-negative finite number.`);
			return String(e);
		}
		if (typeof e == `string` && e.length > 0) return e;
		throw Error(`Expected channel cors.maxAge to be false, a string, or a number.`);
	}(e.maxAge)), e.preflight !== void 0 && (t.preflight = function(e) {
		if (typeof e != `object` || !e || Array.isArray(e)) throw Error(`Expected channel cors.preflight to be an object.`);
		let t = e.statusCode;
		if (t === void 0) return {};
		if (!Number.isInteger(t) || t < 100 || t > 599) throw Error(`Expected channel cors.preflight.statusCode to be an HTTP status code.`);
		return { statusCode: t };
	}(e.preflight)), t;
}
const SUPPORTED_CORS_KEYS = /* @__PURE__ */ new Set([
	`origin`,
	`methods`,
	`allowHeaders`,
	`exposeHeaders`,
	`credentials`,
	`maxAge`,
	`preflight`
]);
const RENAMED_CORS_KEYS = {
	allowedHeaders: `allowHeaders`,
	exposedHeaders: `exposeHeaders`,
	preflightStatus: `preflight.statusCode`
};
function normalizeWildcardOrStringList(e, t) {
	if (e === `*`) return e;
	if (!Array.isArray(e)) throw Error(`Expected channel cors.${t} to be "*" or an array of strings.`);
	return e.map((e) => {
		if (typeof e != `string` || e.length === 0) throw Error(`Expected channel cors.${t} entries to be non-empty strings.`);
		return e;
	});
}
const REPLACED = {
	"action.input.appended": "`call.input`",
	"agent.started": "`child.opened`, which names the call whose run opened the child session",
	"approval.candidate": "`response.submitted` and `response.settled` (`refused`, `failed`, `expired`, `withdrawn`); the responder is the principal of the response's delivery",
	"approval.settled": "`interaction.settled` with `outcome: \"accepted\"` or `\"declined\"`; `cause.responseId` names the deciding response",
	"authorization.completed": "`interaction.settled` for the sign-in interaction",
	"authorization.required": "`interaction.opened` with `request.kind: \"sign-in\"`",
	"input.requested": "`interaction.opened`, one per request; one commit's requests are one batch",
	"input.resolved": "`interaction.settled`, one per request",
	"action.partial": "`call.progress`",
	"action.result": "`call.settled`, the only place a call's output appears",
	"actions.requested": "`call.requested`, one per call",
	"compaction.completed": "`context.settled` with `kind: \"compaction\"`",
	"compaction.requested": "`context.started` with `kind: \"compaction\"`",
	"context.cleared": "`context.settled` with `kind: \"clear\"`",
	"message.appended": "`content.delta` with `kind: \"text\"`",
	"message.completed": "`content.completed`; `phase: \"reply\"` marks the reply, instead of `finishReason`",
	"message.received": "`delivery.consumed`",
	"reasoning.appended": "`content.delta` with `kind: \"reasoning\"`",
	"reasoning.completed": "`content.completed` with `kind: \"reasoning\"`",
	"result.completed": "`content.completed` with `kind: \"result\"`",
	"session.completed": "`session.ended` with `outcome: \"completed\"`",
	"session.failed": "`session.ended` with `outcome: \"failed\"`",
	"session.waiting": "`delivery.settled` (a message's response is done) or `turn.settled`, and `idle(ctx.view)` from `eve/events` (nothing is running)",
	"step.completed": "`model.settled`",
	"step.failed": "`model.settled` with `outcome: \"failed\"`",
	"step.started": "`model.started`, or `model.requested` before the model is chosen",
	"task.settled": "`call.settled` for each call the task served",
	"turn.cancelled": "`turn.settled` with `outcome: \"cancelled\"`",
	"turn.completed": "`turn.settled` with `outcome: \"completed\"`",
	"turn.failed": "`turn.settled` with `outcome: \"failed\"`",
	"turn.waiting": "`turn.paused`",
	"turn.resumed": "the turn's next `model.requested` or `delivery.consumed`; `waiting(ctx.view, turnId)` from `eve/events` reads what an open turn waits on"
};
function assertKnownEventKey(e, t, n) {
	let r = function(e) {
		let t = Object.hasOwn(REPLACED, e) ? REPLACED[e] : void 0;
		return t === void 0 ? void 0 : `"${e}" was removed in session stream version 27. Key on ${t}.`;
	}(e);
	if (r !== void 0) throw Error(`${n} handles ${r}`);
	if (!t.has(e)) throw Error(`${n} handles unknown event "${e}". Valid keys: ${[...t].join(`, `)}.`);
}
const DISABLED_ROUTE = Symbol.for(`eve.disabled-route`);
function isDisabledRouteSentinel(e) {
	return typeof e == `object` && !!e && Reflect.get(e, DISABLED_ROUTE) === !0;
}
function defineChannel(e) {
	let t = function(e) {
		let { audience: t, context: n, deliver: r, events: i, fetchFile: a, metadata: o, space: s, state: c } = e;
		let l = function(e) {
			if (!e?.length) return;
			let t = /* @__PURE__ */ new Set();
			for (let n of e) {
				if (typeof n != `string` || n.trim().length === 0) throw Error(`defineChannel(): preserveAuthAttributes entries must be nonempty strings.`);
				if (n === `__proto__` || n === "eve:forwarded-by") throw Error(`defineChannel(): preserveAuthAttributes cannot include "${n}".`);
				t.add(n);
			}
			return [...t];
		}(e.preserveAuthAttributes);
		let u = e.uploadPolicy === void 0 ? void 0 : mergeUploadPolicy(e.uploadPolicy);
		for (let e of Object.keys(i ?? {})) assertKnownEventKey(e, CHANNEL_EVENT_KEYS, `A channel`);
		let d = {};
		for (let e of eventTypes) {
			let t = i?.[e];
			t && (d[e] = (e, n) => {
				let { session: r, continuation: i, position: a, scope: o, view: s, waitUntil: c, ...l } = n;
				let u = {
					...l,
					get continuation() {
						return n.continuation;
					}
				};
				let d = c === void 0 ? createBackgroundWork() : void 0;
				let f = {
					...buildCallbackContext(),
					channel: u,
					position: a ?? {
						index: 0,
						line: 0
					},
					view: snapshotOf(s ?? currentView()),
					waitUntil: c ?? d.waitUntilFor(e.type)
				};
				let p = t(e, f);
				return d === void 0 ? p : (async () => {
					try {
						await p;
					} finally {
						await d.settle(), d.close();
					}
				})();
			});
		}
		let f = {
			...t !== void 0 && { audience: t },
			...s !== void 0 && { space: s }
		};
		let p = t !== void 0 || s !== void 0;
		return c == null && n == null && o === void 0 && l === void 0 && u === void 0 && r === void 0 && a === void 0 && Object.keys(d).length === 0 ? {
			kind: "http",
			...p && { instrumentation: f }
		} : {
			kind: `defineChannel`,
			state: c == null ? {} : { ...c },
			fetchFile: a,
			...l !== void 0 && { preserveAuthAttributes: l },
			uploadPolicy: u,
			instrumentation: o === void 0 && !p ? void 0 : {
				...f,
				...o !== void 0 && { metadata(e) {
					let { audience: t, ...n } = o(e);
					return n;
				} }
			},
			createAdapterContext(e) {
				let t = {
					session: e.session,
					get continuation() {
						return e.continuation;
					}
				};
				return {
					...n == null ? {} : n(e.state, t),
					state: e.state,
					ctx: e.ctx,
					session: t.session,
					get continuation() {
						return t.continuation;
					}
				};
			},
			async deliver(e, t) {
				let n = readInputText(e);
				let i = await r?.(n === void 0 ? e : {
					...e,
					answerText: n
				}, t);
				let a = defaultDeliverResult(i ?? e);
				if (a !== void 0) return attachClientContext(attachInputText(a, i?.answerText ?? n), readClientContext(e));
			},
			...d
		};
	}(e);
	let n = normalizeChannelCors(e.cors);
	let r = e.experimental?.subscriptions;
	if (r !== void 0 && typeof r.catalog != `function` && !Array.isArray(r.catalog)) throw Error("experimental.subscriptions requires `catalog`, a list of the events the channel emits or a function that returns it.");
	return {
		__kind: "eve:channel",
		routes: e.routes,
		adapter: t,
		cors: n,
		receive: e.receive,
		turnPolicy: e.turnPolicy,
		onEvent: e.experimental?.subscriptions?.onEvent,
		onSubscribe: e.experimental?.subscriptions?.onSubscribe,
		catalog: e.experimental?.subscriptions?.catalog
	};
}
const eventTypes = [...authoringEventTypes, `committed`];
const CHANNEL_EVENT_KEYS = new Set(eventTypes);
export { DELETE, GET, HEAD, HTTP_ADAPTER, OPTIONS, PATCH, POST, PUT, callAdapterEventHandler, createAdapterEventDispatcher, defaultDeliverResult, defineChannel, isDisabledRouteSentinel, isHttpRouteDefinition, isWebSocketRouteDefinition, resolveForwardedPrincipal };
