import { isObject } from "./eve19.mjs";
import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
import { array, boolean, json, object, record, strictObject, string, tuple, union } from "./zod4.mjs";
import { hasInternalRefScheme } from "./eve42.mjs";
import { collectUploadPolicyViolations, formatUploadPolicyViolation } from "./eve44.mjs";
import { compileBoundedRegex, createJsonSchemaValidator } from "./eve51.mjs";
import { HEARTBEAT_RECORD, LEASE_ENDED_RECORD, STREAM_ENDED_RECORD } from "./eve62.mjs";
import { checkJsonBounds } from "./eve72.mjs";
import { createEveCallbackRoutePath, normalizePublicEveRoutePath } from "./eve74.mjs";
import { isLocalDevelopmentServer } from "./eve80.mjs";
import { isBlockedDestinationHost } from "./eve81.mjs";
import { sessionCommandErrorResponse } from "./eve85.mjs";
import { internalSession } from "./eve88.mjs";
import { isAnswer } from "./eve91.mjs";
import { isRunExpired, isRunMissing } from "./eve139.mjs";
import { emitNdjsonFrame, parseFollowParam, parseIncludeTailIndexParam, parseOutputSchemaField, parseStartIndexValue, parseTurnMetadataValue, parseTurnPolicyField } from "./eve177.mjs";
import { isV26Line, v26LineStream } from "./eve183.mjs";
import { readRemoteAgentProtocolVersion, servesRemoteAgentCaller } from "./eve187.mjs";
function proxyStreamResponse(e) {
	let t = [
		`x-accel-buffering`,
		"x-eve-session-id",
		"x-eve-stream-format",
		"x-eve-stream-tail-index",
		"x-eve-stream-version"
	];
	let n = new Headers([...e.headers].filter(([e]) => t.includes(e)));
	let r = e.ok ? "application/x-ndjson; charset=utf-8" : `application/json`;
	return n.set(`content-type`, r), n.set(`x-content-type-options`, `nosniff`), n.set(`cache-control`, `no-store`), e.headers.get(`content-type`)?.split(`;`)[0]?.trim().toLowerCase() !== r.split(`;`)[0] || !e.ok && e.status < 400 ? (e.body?.cancel().catch(() => {}), n.set(`content-type`, `application/json`), Response.json({
		ok: !1,
		code: `invalid_stream_response`,
		error: `Remote session stream returned an unexpected response type.`
	}, {
		status: e.status >= 400 ? e.status : 502,
		headers: n
	})) : new Response(e.body, {
		headers: n,
		status: e.status,
		statusText: e.statusText
	});
}
const SINGLE_SUBSCHEMA_KEYS = [
	`items`,
	`contains`,
	`propertyNames`,
	`additionalProperties`,
	`not`,
	`if`,
	`then`,
	`else`
];
const LIST_SUBSCHEMA_KEYS = [
	`prefixItems`,
	`allOf`,
	`anyOf`,
	`oneOf`
];
const schema = { $ref: `#` };
const schemaList = {
	type: `array`,
	minItems: 1,
	items: schema
};
const propertyName = {
	type: `string`,
	not: { enum: Object.getOwnPropertyNames(Object.prototype) }
};
const schemaMap = {
	type: `object`,
	propertyNames: propertyName,
	additionalProperties: schema
};
const strings = {
	type: `array`,
	uniqueItems: !0,
	items: propertyName
};
const nonnegativeInteger = {
	type: `integer`,
	minimum: 0
};
const jsonType = { enum: [
	`array`,
	`boolean`,
	`integer`,
	`null`,
	`number`,
	`object`,
	`string`
] };
const constraintValidator = createJsonSchemaValidator({ anyOf: [{
	type: `object`,
	additionalProperties: !1,
	properties: {
		type: { anyOf: [jsonType, {
			type: `array`,
			minItems: 1,
			uniqueItems: !0,
			items: jsonType
		}] },
		const: { type: [
			`string`,
			`number`,
			`boolean`,
			`null`
		] },
		enum: {
			type: `array`,
			minItems: 1,
			uniqueItems: !0,
			items: { type: [
				`string`,
				`number`,
				`boolean`,
				`null`
			] }
		},
		title: { type: `string` },
		description: { type: `string` },
		default: !0,
		minimum: { type: `number` },
		maximum: { type: `number` },
		exclusiveMinimum: { type: `number` },
		exclusiveMaximum: { type: `number` },
		minLength: nonnegativeInteger,
		maxLength: nonnegativeInteger,
		pattern: { type: `string` },
		minItems: nonnegativeInteger,
		maxItems: nonnegativeInteger,
		items: schema,
		prefixItems: schemaList,
		contains: schema,
		minProperties: nonnegativeInteger,
		maxProperties: nonnegativeInteger,
		properties: schemaMap,
		propertyNames: schema,
		required: strings,
		additionalProperties: schema,
		allOf: schemaList,
		anyOf: schemaList,
		oneOf: schemaList,
		not: schema,
		if: schema,
		then: schema,
		else: schema
	}
}, { type: `boolean` }] }, void 0, {
	applyDefaults: !1,
	failClosed: !0
});
function escapePointerSegment(e) {
	return e.replaceAll(`~`, `~0`).replaceAll(`/`, `~1`);
}
function formatPointer(e) {
	return e.length === 0 ? `#` : `#/${e.map(escapePointerSegment).join(`/`)}`;
}
function validateStubConstraint(e, t, n) {
	let r = constraintValidator(e);
	if (r.issues !== void 0) {
		let { detail: e, location: i } = function(e) {
			let t = e.path ? e.path.map((e) => String(typeof e == `object` && e ? e.key : e)) : [];
			let n = function(e) {
				if (e.startsWith(`Unrecognized key: `)) try {
					let t = JSON.parse(e.slice(18));
					return typeof t == `string` ? t : void 0;
				} catch {}
			}(e.message);
			return n === void 0 ? {
				detail: e.message,
				location: formatPointer(t)
			} : {
				detail: `Unsupported JSON Schema keyword.`,
				location: formatPointer([...t, n])
			};
		}(r.issues.at(-1));
		throw Error(`Invalid matcher "${n}" in tool stub "${t}" at ${i}: ${e}`);
	}
	let i = function(e) {
		let t = /* @__PURE__ */ new Set();
		let n = 0;
		let r = [{
			depth: 0,
			node: e,
			path: []
		}];
		for (; r.length > 0;) {
			let { depth: e, node: i, path: a } = r.pop();
			if (isObject(i) && !t.has(i)) {
				if (e > 64) return {
					location: formatPointer(a),
					message: `Matcher exceeds maximum nesting depth.`
				};
				if ((n += 1) > 2e4) return {
					location: formatPointer(a),
					message: `Matcher exceeds maximum size limit.`
				};
				if (t.add(i), Object.hasOwn(i, `pattern`) && typeof i.pattern == `string`) {
					let e = compileBoundedRegex(i.pattern);
					if (typeof e == `string`) return {
						location: formatPointer([...a, `pattern`]),
						message: e === `invalid` ? `Invalid regex pattern.` : e === `limit` ? `Regex pattern exceeds complexity limit.` : `Unsupported regex pattern.`
					};
				}
				if (Object.hasOwn(i, `properties`) && isObject(i.properties)) for (let [t, n] of Object.entries(i.properties)) r.push({
					depth: e + 1,
					node: n,
					path: [
						...a,
						`properties`,
						t
					]
				});
				for (let t of LIST_SUBSCHEMA_KEYS) {
					if (!Object.hasOwn(i, t)) continue;
					let n = i[t];
					if (Array.isArray(n)) for (let i = n.length - 1; i >= 0; --i) r.push({
						depth: e + 1,
						node: n[i],
						path: [
							...a,
							t,
							String(i)
						]
					});
				}
				for (let t of SINGLE_SUBSCHEMA_KEYS) Object.hasOwn(i, t) && r.push({
					depth: e + 1,
					node: i[t],
					path: [...a, t]
				});
			}
		}
	}(e);
	if (i !== void 0) throw Error(`Invalid matcher "${n}" in tool stub "${t}" at ${i.location}: ${i.message}`);
}
function createStubValidator(e) {
	if (typeof e == `boolean`) return { validate: () => ({ valid: e }) };
	let t = createJsonSchemaValidator(structuredClone(e), void 0, {
		applyDefaults: !1,
		failClosed: !0,
		throwOnLimit: !0
	});
	return { validate: (e) => ({ valid: t(e).issues === void 0 }) };
}
const ruleSchema = strictObject({
	id: string().min(1),
	tool: string().min(1),
	match: record(string(), union([boolean(), record(string(), json())])).optional()
});
const outcomeSchema = union([strictObject({ response: json() }), strictObject({ throw: strictObject({
	message: string(),
	name: string().min(1).optional()
}) })]);
const toolStubsSchema = array(union([ruleSchema.extend({ outcome: outcomeSchema }), ruleSchema.extend({ outcomes: tuple([outcomeSchema]).rest(outcomeSchema) })])).max(100);
function parseToolStubs(e) {
	{
		let t = checkJsonBounds(e, {
			maxBytes: 1e6,
			maxDepth: 32,
			maxNodes: 2e4
		});
		if (t === `prototype`) throw Error(`Tool stubs cannot contain prototype keys.`);
		if (t !== void 0) throw Error(`Tool stubs exceed the size or nesting limit.`);
	}
	let t = toolStubsSchema.parse(parseJsonValue(e));
	let n = /* @__PURE__ */ new Set();
	for (let e of t) {
		if (n.has(e.id)) throw Error(`Duplicate tool stub id "${e.id}".`);
		if (n.add(e.id), [
			"eve__search",
			"eve__tool",
			"eve__skill"
		].includes(e.tool.split(`/`).at(-1))) throw Error(`Cannot stub eve__search, eve__tool, or eve__skill. Stub the tool an eve__tool call reaches, such as linear__list_issues.`);
		for (let [t, n] of Object.entries(e.match ?? {})) {
			validateStubConstraint(n, e.id, t);
			try {
				createStubValidator(n);
			} catch (n) {
				throw Error(`Could not create matcher "${t}" in tool stub "${e.id}".`, { cause: n });
			}
		}
	}
	return t;
}
const sessionCallbackSchema = object({
	callId: string().min(1),
	subagentName: string().min(1),
	token: string().min(1),
	url: string().min(1)
}).strict().superRefine((e, t) => {
	let n;
	try {
		n = new URL(e.url);
	} catch {
		t.addIssue({
			code: `custom`,
			message: `Callback url must be absolute.`,
			path: [`url`]
		});
		return;
	}
	(function(e) {
		let t = createEveCallbackRoutePath(``);
		let n = normalizePublicEveRoutePath(e.pathname);
		let r = n.lastIndexOf(t);
		if (r === -1) return null;
		let i = n.slice(r + t.length);
		if (i.length === 0 || i.includes(`/`)) return null;
		try {
			return decodeURIComponent(i);
		} catch {
			return null;
		}
	})(n) !== e.token && t.addIssue({
		code: `custom`,
		message: `Callback url token must match callback token.`,
		path: [`url`]
	}), n.protocol !== `http:` && n.protocol !== `https:` && t.addIssue({
		code: `custom`,
		message: `Callback url must use http or https.`,
		path: [`url`]
	}), isBlockedDestinationHost(n.hostname, { allowLoopback: isLocalDevelopmentServer() }) && t.addIssue({
		code: `custom`,
		message: `Callback url host must not be a loopback, private, link-local, or reserved address. Loopback is allowed only on local development servers.`,
		path: [`url`]
	});
});
function parseSessionCallback(e) {
	let t = sessionCallbackSchema.safeParse(e);
	return t.success ? {
		callback: t.data,
		ok: !0
	} : {
		cause: t.error,
		message: function(e) {
			return `Invalid callback metadata: ${e.issues.map((e) => `${e.path.length === 0 ? `callback` : `callback.${e.path.join(`.`)}`}: ${e.message}`).join(`; `)}`;
		}(t.error),
		ok: !1
	};
}
function validateMessageFreeCreate(e) {
	if (e.hasMessageField && e.message === void 0) return Response.json({
		error: `Expected 'message' to be non-empty when provided.`,
		ok: !1
	}, { status: 400 });
	if (e.message === void 0 && (e.hasClientContext || e.callback !== void 0 || e.outputSchema !== void 0)) return Response.json({
		error: `Creating a session without a message does not accept 'clientContext', 'callback', or 'outputSchema'.`,
		ok: !1
	}, { status: 400 });
}
function rejectUnknownFields(e, t) {
	let n = [];
	for (let r in e) if (Object.hasOwn(e, r) && !t.includes(r) && (n.push(r.length > 128 ? `${r.slice(0, 128)}…` : r), n.length === 9)) break;
	if (n.length === 0) return;
	let r = n.slice(0, 8).sort().map((e) => `'${JSON.stringify(e).slice(1, -1).replaceAll(`'`, `\\'`)}'`);
	let i = n.length > 8 ? ` (additional unknown fields omitted)` : ``;
	return Response.json({
		ok: !1,
		error: `Unknown field${n.length === 1 ? `` : `s`} ${r.join(`, `)}${i}. Accepted fields: ${t.length === 0 ? `(none)` : t.join(`, `)}.`
	}, { status: 400 });
}
async function deriveOperationContinuationToken(e) {
	let t = JSON.stringify([
		`eve:create-session:v1`,
		e.auth.authenticator,
		e.auth.issuer ?? null,
		e.auth.principalType,
		e.auth.principalId,
		e.operationId
	]);
	let n = await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(t));
	return `eve:op:${Array.from(new Uint8Array(n), (e) => e.toString(16).padStart(2, `0`)).join(``).slice(0, 32)}`;
}
function parseMetadataField(e) {
	let t = parseTurnMetadataValue(e);
	return t.ok ? t.value : Response.json({
		error: t.error,
		ok: !1
	}, { status: 400 });
}
function parseCreateBody(e) {
	let t = e.callback === void 0 ? void 0 : function(e) {
		if (e !== void 0 && typeof e != `number`) return Response.json({
			error: `Expected 'protocolVersion' to be a number.`,
			ok: !1
		}, { status: 400 });
		let t = readRemoteAgentProtocolVersion(e);
		return servesRemoteAgentCaller(t) ? t : Response.json({
			code: "REMOTE_AGENT_PROTOCOL_MISMATCH",
			error: `This deployment speaks eve remote agent protocol ${String(3)}, but the caller speaks protocol ${String(t)}. Upgrade both deployments to the same eve release.`,
			ok: !1,
			protocolVersion: 3
		}, { status: 409 });
	}(e.protocolVersion);
	if (t instanceof Response) return t;
	let n = [
		`message`,
		`clientContext`,
		`metadata`,
		`outputSchema`,
		`operationId`,
		`callback`,
		`protocolVersion`,
		`capabilities`,
		`stubs`,
		`forwardedPrincipal`
	];
	e.callback !== void 0 && n.push(`activityObserver`);
	let r = rejectUnknownFields(e, n);
	if (r !== void 0) return r;
	let i = parseMessageField(e.message);
	if (i instanceof Response) return i;
	let a = parseClientContextField(e.clientContext);
	if (a instanceof Response) return a;
	let o = parseCallbackField(e.callback);
	if (o instanceof Response) return o;
	let s = function(e) {
		if (e === void 0) return;
		if (typeof e != `object` || !e || Array.isArray(e)) return Response.json({
			error: `Expected 'capabilities' to be an object.`,
			ok: !1
		}, { status: 400 });
		let t = Object.keys(e);
		let n = Reflect.get(e, `requestInput`);
		return t.some((e) => e !== `requestInput`) || n !== void 0 && typeof n != `boolean` ? Response.json({
			error: `Expected 'capabilities.requestInput' to be a boolean when provided.`,
			ok: !1
		}, { status: 400 }) : n === void 0 ? {} : { requestInput: n };
	}(e.capabilities);
	if (s instanceof Response) return s;
	let c = parseOutputSchemaField(e.outputSchema);
	if (c instanceof Response) return c;
	let l = parseMetadataField(e.metadata);
	if (l instanceof Response) return l;
	let u = validateMessageFreeCreate({
		callback: o,
		hasClientContext: e.clientContext !== void 0,
		hasMessageField: `message` in e,
		message: i,
		outputSchema: c
	});
	if (u !== void 0) return u;
	let d = e.operationId;
	if (d !== void 0 && (typeof d != `string` || !d)) return Response.json({
		error: `Expected 'operationId' to be a non-empty string.`,
		ok: !1
	}, { status: 400 });
	let f = {
		callback: o,
		capabilities: s,
		context: a,
		...l !== void 0 && { metadata: l },
		outputSchema: c
	};
	if (e.stubs !== void 0) try {
		f.stubs = parseToolStubs(e.stubs);
	} catch (e) {
		return Response.json({
			ok: !1,
			error: e instanceof Error ? e.message : `Invalid tool stubs.`
		}, { status: 400 });
	}
	return i !== void 0 && (f.message = i), typeof d == `string` && (f.operationId = d), t !== void 0 && (f.protocolVersion = t), f;
}
function parseSessionMessageBody(e) {
	let t = [
		`inbox`,
		`message`,
		`answers`,
		`clientContext`,
		`metadata`,
		`outputSchema`,
		`turnPolicy`,
		`callback`,
		`forwardedPrincipal`,
		`idempotencyKey`
	];
	e.callback !== void 0 && t.push(`activityObserver`);
	let n = rejectUnknownFields(e, t);
	if (n !== void 0) return n;
	let r = function(e) {
		if (e !== void 0) return typeof e != `string` || e.length === 0 || e.length > 256 ? Response.json({
			error: `Expected 'idempotencyKey' to be a nonempty string of at most ${String(256)} characters.`,
			ok: !1
		}, { status: 400 }) : e;
	}(e.idempotencyKey);
	if (r instanceof Response) return r;
	let i = parseMessageField(e.message);
	if (i instanceof Response) return i;
	let a = parseCallbackField(e.callback);
	if (a instanceof Response) return a;
	let o = function(e) {
		if (e === void 0) return;
		if (!Array.isArray(e) || e.length === 0) return Response.json({
			error: `Expected 'answers' to be a non-empty array.`,
			ok: !1
		}, { status: 400 });
		let t = e.filter(isAnswer);
		return t.length === e.length ? t : Response.json({
			error: `Expected every 'answers' entry to match the HITL response schema.`,
			ok: !1
		}, { status: 400 });
	}(e.answers);
	if (o instanceof Response) return o;
	let s = parseClientContextField(e.clientContext);
	if (s instanceof Response) return s;
	let c = parseOutputSchemaField(e.outputSchema);
	if (c instanceof Response) return c;
	let l = parseMetadataField(e.metadata);
	if (l instanceof Response) return l;
	let u = parseTurnPolicyField(e.turnPolicy);
	return u instanceof Response ? u : i === void 0 && o === void 0 ? Response.json({
		error: `Expected a non-empty 'message' or a non-empty 'answers' array.`,
		ok: !1
	}, { status: 400 }) : i !== void 0 && o !== void 0 ? Response.json({
		error: `'message' and 'answers' are mutually exclusive.`,
		ok: !1
	}, { status: 400 }) : {
		inbox: typeof e.inbox == `string` ? e.inbox : void 0,
		callback: a,
		message: i,
		answers: o,
		context: s,
		...l !== void 0 && { metadata: l },
		outputSchema: c,
		turnPolicy: u,
		...r !== void 0 && { idempotencyKey: r }
	};
}
async function parseCancelTurnBody(e) {
	let t = await parseOptionalJsonRequest(e);
	if (t instanceof Response) return t;
	let n = rejectUnknownFields(t, [`turnId`]);
	if (n !== void 0) return n;
	let r = t.turnId;
	return r != null && (typeof r != `string` || r.length === 0) ? Response.json({
		error: `Expected 'turnId' to be a non-empty string or null.`,
		ok: !1
	}, { status: 400 }) : r === null || typeof r == `string` ? { turnId: r } : {};
}
async function parseResetBody(e) {
	let t = await parseOptionalJsonRequest(e);
	if (t instanceof Response) return t;
	let n = rejectUnknownFields(t, [`reason`]);
	if (n !== void 0) return n;
	let r = t.reason;
	return r !== void 0 && (typeof r != `string` || r.length === 0) ? Response.json({
		error: `Expected 'reason' to be a non-empty string.`,
		ok: !1
	}, { status: 400 }) : r === void 0 ? {} : { reason: r };
}
async function parseSessionControlBody(e) {
	let t = await parseOptionalJsonRequest(e);
	return t instanceof Response ? t : rejectUnknownFields(t, []) ?? t;
}
async function parseOptionalJsonRequest(e) {
	let t;
	try {
		t = await e.text();
	} catch {
		return Response.json({
			error: `Unreadable request body.`,
			ok: !1
		}, { status: 400 });
	}
	if (t.trim().length === 0) return {};
	let n;
	try {
		n = JSON.parse(t);
	} catch {
		return Response.json({
			error: `Invalid JSON body.`,
			ok: !1
		}, { status: 400 });
	}
	return typeof n != `object` || !n || Array.isArray(n) ? Response.json({
		error: `Expected a JSON object.`,
		ok: !1
	}, { status: 400 }) : n;
}
function requireSessionId(e) {
	return e.sessionId || Response.json({
		error: `Missing session id.`,
		ok: !1
	}, { status: 400 });
}
async function createSessionStreamResponse(e, t) {
	let n = parseStartIndex(e);
	if (n instanceof Response) return n;
	let r = function(e) {
		return parseFollowParam(new URL(e.url));
	}(e);
	let i = !r || parseIncludeTailIndex(e);
	let a = i || n !== void 0 && n < 0;
	let o = n === void 0 || n >= 0;
	let s = o ? n ?? 0 : void 0;
	let c = !r && o && s === 0 && a;
	try {
		let l = a ? readStreamTailInfo(t) : void 0;
		let u = l?.then((e) => e.tailIndex);
		let d = l?.then((e) => e.streamVersion);
		l?.catch(() => {}), u?.catch(() => {}), d?.catch(() => {});
		let f = o ? internalSession(t).getLineStream({
			follow: r,
			startIndex: s,
			...u !== void 0 && { tailIndex: u }
		}) : void 0;
		f?.catch(() => {});
		let p = c ? void 0 : startedOnEarlierEve(t, r && (n ?? 0) > 0, d);
		p?.catch(() => {});
		let m;
		let h;
		let g;
		let _;
		try {
			if (l !== void 0) {
				let e = await l;
				m = e.tailIndex, h = e.streamVersion;
			}
			if (c) {
				if (currentSessions.has(t.id)) g = !1;
				else if (h === "27") rememberCurrentSession(t.id), g = !1;
				else if (m !== void 0 && m < 0) g = !1;
				else {
					let n = await peekFirstLine(await f, e.signal);
					_ = prependLine(n, n.reader), n.done ? g = !1 : isV26Line(n.value) ? g = !0 : (rememberCurrentSession(t.id), g = !1);
				}
			} else g = await p;
		} catch (e) {
			throw _ === void 0 ? f?.then((e) => e.cancel()).catch(() => {}) : _.cancel().catch(() => {}), e;
		}
		let v = f === void 0 ? Math.max(0, (m ?? -1) + 1 + (n ?? 0)) : n ?? 0;
		let y = i && m !== void 0 ? Math.max(0, m - v + 1) : void 0;
		if (g) {
			if (_ !== void 0) _ = v26LineStream(_, v);
			else {
				f?.then((e) => e.cancel()).catch(() => {});
				let e = r && await internalSession(t).hasRunnableOwner();
				r && !e && (y = void 0), _ = v26LineStream(await internalSession(t).getLineStream({
					follow: e,
					startIndex: 0,
					...u !== void 0 && !e && { tailIndex: u }
				}), v);
			}
		} else _ === void 0 && (_ = await (f ?? internalSession(t).getLineStream({
			follow: r,
			startIndex: v,
			...u !== void 0 && { tailIndex: u }
		})));
		let b = new Headers({
			"cache-control": `no-store, no-transform`,
			"content-type": "application/x-ndjson; charset=utf-8",
			"x-accel-buffering": `no`,
			["x-eve-session-id"]: t.id,
			["x-eve-stream-format"]: "ndjson",
			["x-eve-stream-version"]: "27"
		});
		return i && m !== void 0 && b.set("x-eve-stream-tail-index", String(m)), new Response(serializeLines(_, e.signal, y), { headers: b });
	} catch (e) {
		let t = sessionCommandErrorResponse(e);
		if (t !== void 0) return t;
		if (isRunExpired(e)) return Response.json({
			code: `session_expired`,
			error: `Session history is no longer available.`,
			ok: !1
		}, {
			headers: { "cache-control": `no-store` },
			status: 410
		});
		let n = isRunMissing(e);
		return Response.json({
			error: n ? `Session not found.` : `Session stream unavailable.`,
			ok: !1
		}, { status: n ? 404 : 503 });
	}
}
const currentSessions = /* @__PURE__ */ new Set();
function rememberCurrentSession(e) {
	if (!currentSessions.has(e)) {
		if (currentSessions.size >= 1e4) {
			let e = currentSessions.values().next();
			e.done !== !0 && currentSessions.delete(e.value);
		}
		currentSessions.add(e);
	}
}
async function readStreamTailInfo(e) {
	let t = internalSession(e);
	if (t.getStreamTailInfo !== void 0) return await t.getStreamTailInfo();
	if (currentSessions.has(e.id) || t.getStreamVersion === void 0) return { tailIndex: await t.getStreamTailIndex() };
	let [n, r] = await Promise.all([t.getStreamTailIndex(), readStoredStreamVersion(e)]);
	return {
		streamVersion: r,
		tailIndex: n
	};
}
async function peekFirstLine(e, t) {
	if (t?.aborted) throw e.cancel().catch(() => {}), Error(`Session stream read was aborted.`);
	let n = e.getReader();
	let r;
	let i = n.read();
	i.catch(() => {});
	let onAbort;
	let a = new Promise((e, n) => {
		onAbort = () => n(Error(`Session stream read was aborted.`)), t?.addEventListener(`abort`, onAbort, { once: !0 }), r = setTimeout(() => n(Error(`Timed out reading the session's first line.`)), 5e3);
	});
	try {
		let e = await Promise.race([a, i]);
		return {
			done: e.done,
			reader: n,
			value: e.value
		};
	} catch (e) {
		throw n.cancel().catch(() => {}), e;
	} finally {
		clearTimeout(r), onAbort !== void 0 && t?.removeEventListener(`abort`, onAbort);
	}
}
function prependLine(e, t) {
	let n = e.done;
	return new ReadableStream({
		async pull(r) {
			if (!n) {
				n = !0, r.enqueue(e.value);
				return;
			}
			if (e.done) {
				r.close();
				return;
			}
			let i = await t.read();
			i.done ? r.close() : r.enqueue(i.value);
		},
		async cancel(e) {
			await t.cancel(e).catch(() => {});
		}
	});
}
async function readStoredStreamVersion(e) {
	let t = internalSession(e).getStreamVersion;
	if (t !== void 0) try {
		return await t();
	} catch (e) {
		if (isRunMissing(e) || isRunExpired(e)) throw e;
	}
}
async function startedOnEarlierEve(e, t, n) {
	if (currentSessions.has(e.id)) return !1;
	if ((n === void 0 ? await readStoredStreamVersion(e) : await n) === "27") return rememberCurrentSession(e.id), !1;
	let r;
	let i;
	let a = !1;
	let o = (async () => {
		let open = (t) => internalSession(e).getLineStream({
			follow: t,
			startIndex: 0
		});
		if (i = (await (t ? open(!0).catch((e) => {
			if (a || isRunMissing(e) || isRunExpired(e)) throw e;
			return open(!1);
		}) : open(!1))).getReader(), a) return i.cancel().catch(() => {}), !1;
		let { done: n, value: r } = await i.read();
		return n ? !1 : isV26Line(r) ? !0 : (rememberCurrentSession(e.id), !1);
	})();
	o.catch(() => {});
	let s = new Promise((e, t) => {
		r = setTimeout(() => t(Error(`Timed out reading the session's first line.`)), 5e3);
	});
	try {
		return await Promise.race([o, s]);
	} finally {
		a = !0, clearTimeout(r), i?.cancel().catch(() => {});
	}
}
function parseCallbackField(e) {
	if (e === void 0) return;
	let t = parseSessionCallback(e);
	return t.ok ? t.callback : Response.json({
		error: t.message,
		ok: !1
	}, { status: 400 });
}
function parseMessageField(e) {
	if (e === void 0) return;
	if (typeof e == `string`) return e.length > 0 ? e : void 0;
	if (!Array.isArray(e)) return Response.json({
		error: `Expected 'message' to be a string or an array of text/file parts.`,
		ok: !1
	}, { status: 400 });
	if (e.length === 0) return;
	if (e.length > 64) return Response.json({
		ok: !1,
		error: `Expected at most 64 message parts. Combine text or reduce attachments.`
	}, { status: 400 });
	let t = [];
	for (let n of e) {
		let e = parseMessagePart(n);
		if (e instanceof Response) return e;
		t.push(e);
	}
	return t;
}
function parseMessagePart(e) {
	if (typeof e != `object` || !e) return Response.json({
		error: `Expected each message part to be an object.`,
		ok: !1
	}, { status: 400 });
	if (e.type === `text`) return typeof e.text != `string` || e.text.length === 0 ? Response.json({
		error: `Text parts require a non-empty 'text' string.`,
		ok: !1
	}, { status: 400 }) : {
		type: `text`,
		text: e.text
	};
	if (e.type === `file`) {
		if (typeof e.mediaType != `string` || e.mediaType.length === 0) return Response.json({
			error: `File parts require a non-empty 'mediaType' string.`,
			ok: !1
		}, { status: 400 });
		if (typeof e.data != `string`) return Response.json({
			error: `File parts require a 'data' string (base64, data URL, or URL).`,
			ok: !1
		}, { status: 400 });
		if (hasInternalRefScheme(e.data)) return Response.json({
			error: `File part 'data' must not use a framework-internal ref scheme.`,
			ok: !1
		}, { status: 400 });
		let t = {
			type: `file`,
			mediaType: e.mediaType,
			data: e.data
		};
		return typeof e.filename == `string` && e.filename.length > 0 ? {
			...t,
			filename: e.filename
		} : t;
	}
	return Response.json({
		error: `Unsupported message part type "${String(e.type)}". Use 'text' or 'file'.`,
		ok: !1
	}, { status: 400 });
}
function checkUploadPolicy(e, t) {
	if (!e.message) return null;
	let n = collectUploadPolicyViolations(e.message, t);
	if (n.length === 0) return null;
	let [r] = n;
	if (!r) return null;
	let i = r.kind === `too-large` ? 413 : 415;
	return Response.json({
		error: formatUploadPolicyViolation(r),
		ok: !1,
		violations: n.map((e) => e.kind === `too-large` ? {
			byteLength: e.byteLength,
			filename: e.filename,
			kind: e.kind,
			limit: e.limit,
			mediaType: e.mediaType
		} : {
			allowedMediaTypes: e.allowedMediaTypes,
			filename: e.filename,
			kind: e.kind,
			mediaType: e.mediaType
		})
	}, { status: i });
}
function parseClientContextField(e) {
	if (e !== void 0) {
		if (typeof e == `string`) return e.length > 0 ? e : void 0;
		if (Array.isArray(e)) return e.length === 0 ? void 0 : e.every((e) => typeof e == `string` && e.length > 0) ? e : Response.json({
			error: `Expected 'clientContext' array entries to be non-empty strings.`,
			ok: !1
		}, { status: 400 });
		if (typeof e != `object` || !e) return Response.json({
			error: `Expected 'clientContext' to be a string, string array, or JSON object.`,
			ok: !1
		}, { status: 400 });
		try {
			return parseJsonObject(e);
		} catch {
			return Response.json({
				error: `Expected 'clientContext' to be a JSON-serializable object.`,
				ok: !1
			}, { status: 400 });
		}
	}
}
function parseIncludeTailIndex(e) {
	return parseIncludeTailIndexParam(new URL(e.url));
}
function parseStartIndex(e) {
	let t = new URL(e.url).searchParams.get(`startIndex`);
	return t === null ? void 0 : parseStartIndexValue(t) ?? Response.json({
		error: `Expected startIndex to be an integer.`,
		ok: !1
	}, { status: 400 });
}
function serializeLines(e, t, n) {
	let r = 0;
	let i;
	let a;
	let clearTimers = () => {
		clearTimeout(i), clearTimeout(a), i = void 0, a = void 0;
	};
	let scheduleHeartbeat = (e) => {
		clearTimeout(i), i = setTimeout(() => {
			try {
				e.enqueue(emitNdjsonFrame(HEARTBEAT_RECORD)), scheduleHeartbeat(e);
			} catch {
				clearTimers();
			}
		}, 1e4);
	};
	let o = new TransformStream({
		start(e) {
			e.enqueue(emitNdjsonFrame(HEARTBEAT_RECORD)), n === 0 ? e.terminate() : (scheduleHeartbeat(e), a = setTimeout(() => {
				clearTimers();
				try {
					e.enqueue(emitNdjsonFrame(LEASE_ENDED_RECORD)), e.terminate();
				} catch {}
			}, 6e4));
		},
		transform(e, t) {
			t.enqueue(emitNdjsonFrame(e)), (r += 1) === n ? (clearTimers(), t.terminate()) : scheduleHeartbeat(t);
		},
		flush(e) {
			clearTimers(), e.enqueue(emitNdjsonFrame(STREAM_ENDED_RECORD));
		}
	});
	return e.pipeTo(o.writable, { signal: t }).catch(() => {}).finally(clearTimers), o.readable;
}
export { checkUploadPolicy, createSessionStreamResponse, createStubValidator, deriveOperationContinuationToken, parseCancelTurnBody, parseCreateBody, parseIncludeTailIndex, parseOptionalJsonRequest, parseResetBody, parseSessionCallback, parseSessionControlBody, parseSessionMessageBody, parseStartIndex, proxyStreamResponse, rememberCurrentSession, requireSessionId };
