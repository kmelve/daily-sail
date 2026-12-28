import { AuthKey, OccurrenceIdKey, ScheduleIdKey, ScheduleInstanceKey } from "./eve4.mjs";
import { ContextContainer, contextScopeValue, contextStorage, withContextScopeValue } from "./eve6.mjs";
import { createLogger, logError } from "./eve18.mjs";
import { array, json, literal, looseObject, object, string, union, unknown } from "./zod4.mjs";
import { createChannelDeliveryMetadata } from "./eve45.mjs";
import { commandDelivery } from "./eve88.mjs";
import { createCrossChannelToFn, toCrossChannelTargets } from "./eve127.mjs";
import { createHash, randomUUID } from "node:crypto";
function scheduleDisplayName(e) {
	return e.replace(/--[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u, ``);
}
function projectScheduleRecord(e) {
	return {
		...e,
		displayName: scheduleDisplayName(e.name)
	};
}
const SCHEDULE_APP_AUTH = {
	attributes: {},
	authenticator: `app`,
	principalId: `eve:app`,
	principalType: `runtime`
};
const referenceSchema$1 = string().min(1);
const scheduleDispatchPayloadSchema = looseObject({
	eve: looseObject({
		application: referenceSchema$1,
		collection: referenceSchema$1,
		version: literal(1)
	}),
	payload: unknown()
}).refine((e) => Object.hasOwn(e, `payload`));
looseObject({
	executionId: referenceSchema$1.optional(),
	firedAt: string().optional(),
	name: referenceSchema$1,
	namespace: referenceSchema$1,
	payload: scheduleDispatchPayloadSchema,
	scheduleId: referenceSchema$1,
	scheduledAt: string().optional(),
	source: literal(`dynamic`)
});
var PermanentScheduleMessageError = class extends Error {};
const referenceSchema = string().min(1).max(2048);
const principalReferenceSchema = object({
	type: referenceSchema,
	authenticator: referenceSchema,
	issuer: referenceSchema.optional(),
	principalId: referenceSchema,
	subject: referenceSchema.optional()
}).strict();
const payloadSchema = object({
	eve: object({
		application: referenceSchema,
		collection: referenceSchema,
		version: literal(3)
	}).strict(),
	envelope: object({
		version: literal(3),
		payload: json(),
		scope: union([string().min(1), array(string().min(1)).min(1)]),
		principal: principalReferenceSchema
	}).strict(),
	input: json().optional()
}).strict();
function createScheduleCollectionPayload(e) {
	return parseSchedulePayload({
		eve: {
			application: e.application,
			collection: e.collection,
			version: 3
		},
		envelope: e.envelope,
		...e.input !== void 0 && { input: e.input }
	});
}
function parseSchedulePayload(e, t) {
	let n;
	try {
		let t = JSON.stringify(e);
		if (t === void 0 || Buffer.byteLength(t) > 65536) throw Error();
		n = JSON.parse(t);
	} catch {
		throw Error(`Invalid scheduled collection payload; recreate the schedule.`);
	}
	let r = payloadSchema.safeParse(n);
	if (!r.success) throw Error(`Invalid scheduled collection payload; recreate the schedule.`);
	if (t !== void 0 && (r.data.eve.application !== t.application || r.data.eve.collection !== t.collection)) throw Error(`Schedule identity changed; recreate the schedule.`);
	return r.data;
}
async function validateSchedulePayload(e, t) {
	let n = await e[`~standard`].validate(t);
	if (n.issues !== void 0 || !(`value` in n)) throw Error(`Invalid schedule payload: ${n.issues?.map((e) => e.message).join(`; `) ?? `schema validation failed`}.`);
	return n.value;
}
const log = createLogger(`schedule.dispatch`);
const SCHEDULE_ADAPTER = { kind: "schedule" };
var ScheduleDispatcher = class {
	runtime;
	channels;
	constructor(e) {
		this.runtime = e.runtime, this.channels = e.channels;
	}
	async trigger(e) {
		let t = new ContextContainer();
		return t.set(ScheduleIdKey, e.scheduleId), await contextStorage.run(t, async () => {
			if (e.run) return await this.runHandler(e.scheduleId, this.runtime, e.run);
			if (e.markdown !== void 0) return { sessions: [await this.runMarkdown(e.markdown)] };
			throw Error(`Schedule "${e.scheduleId}" has neither "run" nor "markdown" — at least one must be set.`);
		});
	}
	async triggerCollection(e) {
		let { envelope: t } = parseSchedulePayload(e.payload, {
			application: e.payload.eve.application,
			collection: e.collectionId
		});
		let { definition: n } = e;
		let r = {
			...e.occurrence,
			displayName: scheduleDisplayName(e.occurrence.name)
		};
		let i = n.preparePayload === void 0 ? await validateSchedulePayload(n.inputSchema, t.payload) : t.payload;
		await e.verifyDelivery?.();
		let a = function(e, t) {
			if (e === null) throw new PermanentScheduleMessageError(`Scheduled execution is no longer authorized: "auth" returned null for the schedule creator.`);
			if (typeof e == `object` && `principalId` in e) {
				if (e.principalId !== t.principalId || e.principalType !== t.type || e.authenticator !== t.authenticator || e.issuer !== t.issuer || e.subject !== t.subject) throw new PermanentScheduleMessageError(`Scheduled execution auth must resolve the schedule creator.`);
				return e;
			}
			let n = e?.attributes;
			if (typeof n != `object` || !n) throw new PermanentScheduleMessageError(`Scheduled execution "auth" must return { attributes }, a SessionAuthContext for the schedule creator, or null.`);
			let r = {
				attributes: n,
				authenticator: t.authenticator,
				principalId: t.principalId,
				principalType: t.type
			};
			return t.issuer !== void 0 && (r.issuer = t.issuer), t.subject !== void 0 && (r.subject = t.subject), r;
		}(await n.auth({
			principal: t.principal,
			payload: i,
			occurrence: r,
			schedule: e.schedule
		}), t.principal);
		let o = new ContextContainer();
		o.set(ScheduleIdKey, e.collectionId), o.set(AuthKey, a), o.set(OccurrenceIdKey, r.executionId), o.set(ScheduleInstanceKey, r.name);
		let s = /* @__PURE__ */ new Map();
		let occurrenceKey = (e, t, n) => {
			let i = function(e) {
				let t = createHash(`sha256`);
				let field = (e) => {
					t.update(`${typeof e == `string` ? Buffer.byteLength(e) : e.byteLength}:`), t.update(e);
				};
				for (let t of typeof e == `string` ? [{
					type: `text`,
					text: e
				}] : e) {
					if (field(t.type), t.type === `text`) {
						field(t.text);
						continue;
					}
					field(t.mediaType), field(t.filename ?? ``);
					let { data: e } = t;
					typeof e == `string` ? (field(`encoded`), field(e)) : e instanceof URL ? (field(`url`), field(e.href)) : (field(`bytes`), field(e instanceof ArrayBuffer ? new Uint8Array(e) : e));
				}
				return t.digest(`hex`);
			}(n);
			let a = s.get(e) ?? /* @__PURE__ */ new Map();
			s.set(e, a);
			let o = JSON.stringify([t, i]);
			let c = a.get(o) ?? 0;
			return a.set(o, c + 1), `eve-occurrence:${createHash(`sha256`).update(JSON.stringify([
				r.executionId,
				i,
				c
			])).digest(`hex`)}`;
		};
		return await contextStorage.run(o, async () => {
			let t = {
				...this.runtime,
				resolveContinuation: async () => void 0,
				dispatchContinuation: async (e) => {
					if (e.command.kind !== `send`) throw Error(`Scheduled channel receive can only start a fresh session.`);
					return { status: `session_not_active` };
				},
				createSession: async (e) => await this.runtime.createSession({
					...e,
					auth: a,
					initiatorAuth: a,
					continuationToken: `${e.channelName ? `${e.channelName}:` : ``}eve-scheduled-send:${e.idempotencyKey === void 0 ? randomUUID() : createHash(`sha256`).update(JSON.stringify([
						r.scheduleId,
						e.continuationToken,
						e.idempotencyKey
					])).digest(`hex`)}`,
					continuationConflictCommand: e.idempotencyKey === void 0 ? void 0 : e.continuationConflictCommand
				})
			};
			return await this.runHandler(e.collectionId, t, (t) => n.run({
				payload: i,
				occurrence: r,
				auth: a,
				schedule: e.schedule,
				to: (e, n) => ({ send: (r, i) => t.to(e, n).send(r, {
					...i,
					idempotencyKey: i?.idempotencyKey ?? occurrenceKey(e, n, r),
					auth: a
				}) }),
				waitUntil: t.waitUntil
			}));
		});
	}
	async runHandler(e, t, n) {
		let r = [];
		let i = [];
		let a = [];
		let o = !1;
		let s = createCrossChannelToFn(t, toCrossChannelTargets(this.channels), { acceptedDeploymentId: process.env.VERCEL_DEPLOYMENT_ID?.trim() || void 0 });
		let c = {
			appAuth: SCHEDULE_APP_AUTH,
			to(e, t) {
				let n = s(e, t);
				return { async send(e, t) {
					let i = await n.send(e, t);
					return r.push(i), i;
				} };
			},
			waitUntil(t) {
				let n = Promise.resolve(t).then(() => {}, (t) => {
					o || a.push(t), logError(log, `schedule background task failed`, t, { scheduleId: e });
				});
				o ? log.warn(`schedule handler called waitUntil after dispatch finished; eve won't wait for it`, { scheduleId: e }) : i.push(n);
			}
		};
		try {
			await n(c);
		} finally {
			for (; i.length > 0;) await Promise.all(i.splice(0));
			o = !0;
		}
		if (a.length === 1) throw a[0];
		if (a.length > 1) throw AggregateError(a, `Schedule "${e}" had ${a.length} failed waitUntil tasks.`);
		return { sessions: r };
	}
	async runMarkdown(e) {
		let t = createChannelDeliveryMetadata({
			channelKind: `schedule`,
			channelName: `schedule`
		});
		let n = await this.runtime.createSession({
			delivery: t,
			adapter: SCHEDULE_ADAPTER,
			auth: SCHEDULE_APP_AUTH,
			input: { message: e }
		});
		return commandDelivery(this.runtime, {
			status: `accepted`,
			sessionId: n.sessionId
		}, t.deliveryId);
	}
};
const DISABLED_PRINCIPAL_TYPES = /* @__PURE__ */ new Set([`anonymous`, `runtime`]);
const PRINCIPAL_SCOPE_TRACKER = Symbol.for(`eve.principalScopeTracker`);
async function trackPrincipalScope(e) {
	let t = { used: !1 };
	return {
		value: await withContextScopeValue(PRINCIPAL_SCOPE_TRACKER, t, e),
		used: t.used
	};
}
function principalScope(e) {
	let t = e.current;
	if (t === null || DISABLED_PRINCIPAL_TYPES.has(t.principalType)) return null;
	let n = contextScopeValue(PRINCIPAL_SCOPE_TRACKER);
	return n !== void 0 && (n.used = !0), t.principalType === `local-dev` ? `local-dev` : JSON.stringify([
		t.principalType,
		t.authenticator,
		t.issuer ?? null,
		t.principalId
	]);
}
export { SCHEDULE_ADAPTER, ScheduleDispatcher, createScheduleCollectionPayload, parseSchedulePayload, principalScope, projectScheduleRecord, scheduleDisplayName, trackPrincipalScope, validateSchedulePayload };
