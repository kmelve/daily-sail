import { _enum, _instanceof, _null, _undefined, any, array, boolean, custom, discriminatedUnion, lazy, literal, number, object, preprocess, record, string, templateLiteral, ulid, union, unknown } from "./zod4.mjs";
import { date, number as number$1 } from "./zod7.mjs";
import { c as c$4, f as f$4, l as l$5 } from "./eve147.mjs";
import { B as B$4, C as C$5, D as D$4, E as E$4, F as F$5, L as L$6, O as O$5, S as S$4, T as T$3, V as V$6, ae as ae$1, b as b$4, c as c$5, de as de$2, et as et$2, g as g$3, it as it$3, k as k$6, le as le$1, ne as ne$1, oe as oe$2, r as r$4, rt as rt$2, se as se$2, tt as tt$2, ue as ue$2, w as w$4, x as x$4 } from "./eve162.mjs";
import a$3 from "node:crypto";
import { g as g$4, h as h$3, i as i$1, l as l$6, n as n$4, r as r$5, t as t$2 } from "./eve165.mjs";
import { inspect, types } from "node:util";
import { AsyncLocalStorage } from "node:async_hooks";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const n$3 = Symbol.for(`@workflow/world//warnedEnvValues/v1`), r$3 = globalThis, o$2 = r$3[n$3] ??= /* @__PURE__ */ new Set();
function s$2(e, t) {
	o$2.has(e) || (o$2.add(e), console.warn(`[workflow] ${t}`));
}
function c$3(e, t, n = {}) {
	let r = process.env[e];
	if (r === void 0 || r === ``) return t;
	let { min: i = 0, max: a, integer: o = !1 } = n, c = Number(r);
	return !Number.isFinite(c) || o && !Number.isInteger(c) ? (s$2(`${e}=${r}`, `Ignoring ${e}: not a ${o ? `finite integer` : `finite number`}; using default ${t}`), t) : c < i ? (s$2(`${e}=${r}`, `${e} below minimum ${i}; clamped`), i) : a !== void 0 && c > a ? (s$2(`${e}=${r}`, `${e} above maximum ${a}; clamped`), a) : c;
}
function l$4(e, t, n = process.env) {
	let r = n[e];
	if (r === void 0 || r === ``) return t;
	let i = r.toLowerCase();
	return i === `0` || i === `false` ? !1 : i === `1` || i === `true` || (s$2(`${e}=${r}`, `Ignoring ${e}: expected 0/1/true/false; using default ${t}`), t);
}
function u$4() {
	let e = c$3(`WORKFLOW_MAX_EVENTS`, 25e3, { integer: !0 });
	return e > 0 ? e : 25e3;
}
function d$3(e) {
	return function(e) {
		let t = e?.executionContext;
		if (typeof t != `object` || !t) return !1;
		let { workflowVm: n, snapshotThreshold: r } = t;
		return n === `quickjs` && typeof r == `number` && Number.isSafeInteger(r) && r > 0;
	}(e) ? 2 ** 53 - 1 : u$4();
}
const f$3 = `0123456789ABCDEFGHJKMNPQRSTVWXYZ`;
var p$3;
{
	let e = p$3 ||= {};
	e.Base32IncorrectEncoding = `B32_ENC_INVALID`, e.DecodeTimeInvalidCharacter = `DEC_TIME_CHAR`, e.DecodeTimeValueMalformed = `DEC_TIME_MALFORMED`, e.EncodeTimeNegative = `ENC_TIME_NEG`, e.EncodeTimeSizeExceeded = `ENC_TIME_SIZE_EXCEED`, e.EncodeTimeValueMalformed = `ENC_TIME_MALFORMED`, e.PRNGDetectFailure = `PRNG_DETECT`, e.ULIDInvalid = `ULID_INVALID`, e.Unexpected = `UNEXPECTED`, e.UUIDInvalid = `UUID_INVALID`;
}
var m$3 = class extends Error {
	constructor(e, t) {
		super(`${t} (${e})`), this.name = `ULIDError`, this.code = e;
	}
};
function ee(e) {
	let t = Math.floor(e() * 32) % 32;
	return f$3.charAt(t);
}
function te(e, t, n) {
	return t > e.length - 1 ? e : e.substr(0, t) + n + e.substr(t + 1);
}
function h$2(e) {
	if (e.length !== 26) throw new m$3(p$3.DecodeTimeValueMalformed, `Malformed ULID`);
	let t = e.substr(0, 10).toUpperCase().split(``).reverse().reduce((e, t, n) => {
		let r = f$3.indexOf(t);
		if (r === -1) throw new m$3(p$3.DecodeTimeInvalidCharacter, `Time decode error: Invalid character: ${t}`);
		return e + r * 32 ** n;
	}, 0);
	if (t > 0xffffffffffff) throw new m$3(p$3.DecodeTimeValueMalformed, `Malformed ULID: timestamp too large: ${t}`);
	return t;
}
function g$2(e) {
	let t = typeof WorkerGlobalScope < `u` && self instanceof WorkerGlobalScope ? self : typeof window < `u` ? window : typeof global < `u` ? global : typeof globalThis < `u` ? globalThis : null, n = t && (t.crypto || t.msCrypto) || (a$3 === void 0 ? null : a$3);
	if (typeof n?.getRandomValues == `function`) return () => {
		let e = /* @__PURE__ */ new Uint8Array(1);
		return n.getRandomValues(e), e[0] / 256;
	};
	if (typeof n?.randomBytes == `function`) return () => n.randomBytes(1).readUInt8() / 256;
	if (a$3?.randomBytes) return () => a$3.randomBytes(1).readUInt8() / 256;
	throw new m$3(p$3.PRNGDetectFailure, `Failed to find a reliable PRNG`);
}
function _$3(e, t) {
	let n = ``;
	for (; e > 0; e--) n = ee(t) + n;
	return n;
}
function v$3(e, t = 10) {
	if (isNaN(e)) throw new m$3(p$3.EncodeTimeValueMalformed, `Time must be a number: ${e}`);
	if (e > 0xffffffffffff) throw new m$3(p$3.EncodeTimeSizeExceeded, `Cannot encode a time larger than 281474976710655: ${e}`);
	if (e < 0) throw new m$3(p$3.EncodeTimeNegative, `Time must be positive: ${e}`);
	if (Number.isInteger(e) === !1) throw new m$3(p$3.EncodeTimeValueMalformed, `Time must be an integer: ${e}`);
	let n, r = ``;
	for (let i = t; i > 0; i--) n = e % 32, r = f$3.charAt(n) + r, e = (e - n) / 32;
	return r;
}
function ne(e) {
	let t = e || g$2(), n = 0, r;
	return function(e) {
		let i = !e || isNaN(e) ? Date.now() : e;
		if (i <= n) {
			let e = r = function(e) {
				let t, n = e.length, r, i, a = e;
				for (; !t && n-- >= 0;) {
					if (r = a[n], (i = f$3.indexOf(r)) === -1) throw new m$3(p$3.Base32IncorrectEncoding, `Incorrectly encoded string`);
					i === 31 ? a = te(a, n, f$3[0]) : t = te(a, n, f$3[i + 1]);
				}
				if (typeof t == `string`) return t;
				throw new m$3(p$3.Base32IncorrectEncoding, `Failed incrementing string`);
			}(r);
			return v$3(n, 10) + e;
		}
		n = i;
		let a = r = _$3(16, t);
		return v$3(i, 10) + a;
	};
}
function re$1(e, t) {
	let n = t || g$2();
	return v$3(!e || isNaN(e) ? Date.now() : e, 10) + _$3(16, n);
}
const se$1 = /^(?:0|[1-9]\d*)$/;
function ce$1(e) {
	let t = e?.["$retention"];
	return t === void 0 ? {
		mode: `default`,
		wellFormed: !1,
		unsupported: !1
	} : se$1.test(t) ? t === `0` ? {
		mode: `none`,
		raw: t,
		wellFormed: !0,
		unsupported: !1
	} : {
		mode: `default`,
		raw: t,
		wellFormed: !0,
		unsupported: !0
	} : {
		mode: `default`,
		raw: t,
		wellFormed: !1,
		unsupported: t !== "default"
	};
}
const le = new TextEncoder();
var y$3 = class extends Error {
	constructor(e) {
		super(e), this.name = `AttributeValidationError`;
	}
};
function ue$1(e) {
	let t = le.encode(JSON.stringify(e)).length;
	if (t > 8192) throw new y$3(`Attribute eventData exceeds limit 8192 UTF-8 JSON bytes (received ${t} bytes). Split the changes into smaller setAttributes() calls.`);
}
function de$1(e, t) {
	if (typeof e != `string`) throw new y$3(`Attribute key must be a string, got ${typeof e}`);
	if (e.length === 0) throw new y$3(`Attribute key must not be empty`);
	if (e.length > 256) throw new y$3(`Attribute key length ${e.length} exceeds limit 256: ${JSON.stringify(e.slice(0, 32))}…`);
	if (!t && e.startsWith(`$`)) throw new y$3(`Attribute key ${JSON.stringify(e)} starts with reserved prefix "$" — that namespace is reserved for framework/library code. Set { allowReservedAttributes: true } only if your caller is framework-level.`);
}
function et$1(e) {
	if (e !== null && typeof e != `string`) throw new y$3(`Attribute value must be a string or null, got ${typeof e}`);
	if (e === null) return;
	let t = le.encode(e).length;
	if (t > 256) throw new y$3(`Attribute value byte length ${t} exceeds limit 256`);
}
function tt$1(e, t, n) {
	return t === null ? n?.has(e) ? -1 : 0 : +(n === void 0 || !n.has(e));
}
function nt$1(e, t = {}) {
	let n = /* @__PURE__ */ new Set(), r = t.existingKeys === void 0 ? void 0 : t.existingKeys instanceof Set ? t.existingKeys : new Set(t.existingKeys), i = r?.size ?? 0;
	for (let { key: t, value: a } of e) {
		if (n.has(t)) throw new y$3(`Attribute key ${JSON.stringify(t)} appears more than once in the same batch`);
		n.add(t), i += tt$1(t, a, r);
	}
	if (i > 64) throw new y$3(`Run attribute count would exceed limit 64 (post-merge ${i})`);
}
function rt$1(e, t = {}) {
	for (let { key: n, value: r } of e) de$1(n, t.allowReservedAttributes === !0), et$1(r);
	nt$1(e, t);
}
function it$2(e, t) {
	let n = { ...e ?? {} };
	for (let { key: e, value: r } of t) r === null ? delete n[e] : n[e] = r;
	return n;
}
const at$1 = new TextEncoder(), ot$2 = string().min(1, { error: `Attribute key must not be empty` }).max(256, { error: `Attribute key exceeds limit 256` }), st$2 = string().refine((e) => at$1.encode(e).length <= 256, { error: `Attribute value exceeds limit 256 UTF-8 bytes` }).nullable(), ct$2 = object({
	key: ot$2,
	value: st$2
}), lt$1 = array(ct$2).superRefine((e, t) => {
	try {
		nt$1(e);
	} catch (n) {
		if (!(n instanceof y$3)) throw n;
		t.addIssue({
			code: `custom`,
			message: n.message,
			input: e
		});
	}
});
function ut$2(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function dt$2(e) {
	return e.eventType === `noop`;
}
const en$2 = {
	attr_set: `attr_set`,
	step_created: `step_created`,
	step_started: `step_started`,
	step_retrying: `step_retrying`,
	step_completed: `step_terminal`,
	step_failed: `step_terminal`,
	wait_created: `wait_created`,
	wait_completed: `wait_completed`,
	rate_created: `rate_created`,
	rate_acquired: `rate_terminal`,
	rate_failed: `rate_terminal`,
	lock_created: `lock_created`,
	lock_acquired: `lock_acquired`,
	lock_released: `lock_terminal`,
	lock_failed: `lock_terminal`,
	hook_created: `hook_created`,
	hook_disposed: `hook_disposed`,
	run_started: `run_started`
};
function b$3(e) {
	return ut$2(en$2, e);
}
const tn$2 = /* @__PURE__ */ new Set([
	`attr_set`,
	`step_terminal`,
	`wait_completed`,
	`rate_terminal`,
	`lock_terminal`,
	`hook_disposed`
]);
function nn$2(e) {
	let t = b$3(e.eventType);
	if (t !== void 0) return t === `run_started` ? {
		eventClass: t,
		entity: ``
	} : e.correlationId ? {
		eventClass: t,
		entity: e.correlationId
	} : void 0;
}
const rn$2 = {
	run_created: [`input`],
	run_started: [`input`],
	run_completed: [`output`],
	run_failed: [`error`],
	step_created: [`input`],
	step_started: [`input`],
	step_completed: [`result`],
	step_failed: [`error`],
	step_retrying: [`error`],
	hook_created: [`metadata`],
	hook_received: [`payload`]
}, an$2 = [];
function x$3(e) {
	return ut$2(rn$2, e) ?? an$2;
}
const sn$2 = _instanceof(Uint8Array), cn$2 = any(), S$3 = union([sn$2, cn$2]), C$4 = object({
	token: string().min(1),
	hookId: string().optional(),
	tokenRetentionUntil: date().optional(),
	metadata: S$3.optional()
});
function w$3(e) {
	if (!e.startsWith(`wrun_`) || e.length <= 5) throw Error(`Not a workflow run id: "${e}"`);
	return `hook_${e.slice(5)}`;
}
function un$2(e, t) {
	return e.startsWith(`wrun_`) && t === w$3(e);
}
const T$2 = _enum([
	`run_created`,
	`run_started`,
	`run_completed`,
	`run_failed`,
	`run_cancelled`,
	`attr_set`,
	`step_created`,
	`step_completed`,
	`step_failed`,
	`step_retrying`,
	`step_started`,
	`hook_created`,
	`hook_received`,
	`hook_disposed`,
	`hook_conflict`,
	`wait_created`,
	`wait_completed`,
	`rate_created`,
	`rate_acquired`,
	`rate_failed`,
	`lock_created`,
	`lock_acquired`,
	`lock_released`,
	`lock_failed`,
	`noop`
]);
T$2.extract([
	`run_created`,
	`run_started`,
	`run_completed`,
	`run_failed`,
	`run_cancelled`
]).options;
const er$2 = T$2.extract([
	`run_completed`,
	`run_failed`,
	`run_cancelled`
]).options;
function tr$2(e) {
	return er$2.includes(e);
}
const nr$2 = T$2.extract([
	`step_created`,
	`step_completed`,
	`step_failed`,
	`step_retrying`,
	`step_started`
]).options;
function rr$2(e) {
	return nr$2.includes(e);
}
T$2.extract([`step_completed`, `step_failed`]).options, T$2.extract([
	`hook_created`,
	`hook_received`,
	`hook_disposed`
]).options;
const ir$2 = T$2.extract([`hook_disposed`, `hook_received`]).options;
function ar$2(e) {
	return ir$2.includes(e);
}
T$2.extract([`wait_created`, `wait_completed`]).options;
const or$2 = T$2.extract([
	`rate_created`,
	`rate_acquired`,
	`rate_failed`
]).options;
function sr$2(e) {
	return or$2.includes(e);
}
const cr$2 = T$2.extract([
	`lock_created`,
	`lock_acquired`,
	`lock_released`,
	`lock_failed`
]).options;
function lr$2(e) {
	return cr$2.includes(e);
}
const ur$2 = T$2.extract([
	`step_created`,
	`hook_created`,
	`wait_created`,
	`rate_created`,
	`lock_created`
]).options;
function dr$2(e, t) {
	if (t !== `none` || !(`eventData` in e)) return e;
	let n = e.eventData;
	if (!n || typeof n != `object`) {
		let { eventData: t, ...n } = e;
		return n;
	}
	let r = x$3(e.eventType);
	if (r.length === 0) return e;
	let i = { ...n };
	for (let e of r) delete i[e];
	let { eventData: a, ...o } = e;
	return {
		...o,
		...Object.keys(i).length > 0 ? { eventData: i } : {}
	};
}
const E$3 = object({
	eventType: T$2,
	correlationId: string().optional(),
	specVersion: number().optional()
}), D$3 = {
	ttfs: number().optional(),
	stso: number().optional(),
	stepCount: number().int().positive().optional(),
	eventCount: number().int().positive().optional(),
	rsfs: number().optional(),
	finalSchedulingReplay: number().optional(),
	optimizations: array(string()).optional()
}, O$4 = E$3.extend({
	eventType: literal(`step_completed`),
	correlationId: string(),
	eventData: object({
		stepName: string().optional(),
		workflowName: string().optional(),
		result: S$3,
		...D$3
	})
}), k$5 = E$3.extend({
	eventType: literal(`step_failed`),
	correlationId: string(),
	eventData: object({
		stepName: string().optional(),
		workflowName: string().optional(),
		error: S$3,
		attempt: number().int().positive().optional(),
		...D$3
	})
}), A$4 = E$3.extend({
	eventType: literal(`step_retrying`),
	correlationId: string(),
	eventData: object({
		stepName: string().optional(),
		error: S$3,
		retryAfter: date().optional(),
		attempt: number().int().positive().optional(),
		creatorMessageId: string().optional()
	})
}), j$4 = E$3.extend({
	eventType: literal(`step_started`),
	correlationId: string(),
	eventData: object({
		stepName: string().optional(),
		attempt: number().optional(),
		workflowName: string().optional(),
		input: S$3.optional(),
		inline: boolean().optional(),
		ownerMessageId: string().optional()
	}).optional()
}), M$4 = E$3.extend({
	eventType: literal(`step_created`),
	correlationId: string(),
	eventData: object({
		stepName: string(),
		workflowName: string().optional(),
		input: S$3,
		inline: boolean().optional(),
		creatorMessageId: string().optional()
	})
}), N$4 = E$3.extend({
	eventType: literal(`hook_created`),
	correlationId: string(),
	eventData: object({
		token: string(),
		tokenRetentionUntil: date().optional(),
		metadata: S$3.optional(),
		isWebhook: boolean().optional(),
		isSystem: boolean().optional(),
		force: boolean().optional(),
		forceClaimedFrom: object({
			runId: string(),
			hookId: string(),
			workflowName: string().optional(),
			deploymentId: string().optional(),
			runSpecVersion: number().optional()
		}).optional()
	})
}), ei$2 = E$3.extend({
	eventType: literal(`hook_received`),
	correlationId: string(),
	eventData: object({
		token: string().optional(),
		workflowName: string().optional(),
		payload: S$3
	})
}), ti$2 = E$3.extend({
	eventType: literal(`hook_disposed`),
	correlationId: string(),
	eventData: object({
		token: string().optional(),
		forceClaimedBy: object({
			runId: string(),
			hookId: string()
		}).optional()
	}).optional()
}), ni$2 = E$3.extend({
	eventType: literal(`hook_conflict`),
	correlationId: string(),
	eventData: object({
		token: string(),
		conflictingRunId: string().optional(),
		forceRefusedReason: literal(`victim-spec-version`).optional()
	})
}), ri$2 = E$3.extend({
	eventType: literal(`noop`),
	eventData: object({ sealed: boolean().optional() }).passthrough().optional()
}), ii$2 = E$3.extend({
	eventType: literal(`wait_created`),
	correlationId: string(),
	eventData: object({
		resumeAt: date(),
		creatorMessageId: string().optional()
	})
}), ai$2 = E$3.extend({
	eventType: literal(`wait_completed`),
	correlationId: string(),
	eventData: object({ resumeAt: date().optional() }).optional()
}), P$5 = object({
	key: string(),
	limit: number(),
	periodMs: number(),
	expiresAt: date(),
	burst: number().int().positive().optional()
}), oi$2 = E$3.extend({
	eventType: literal(`rate_created`),
	correlationId: string(),
	eventData: P$5.extend({
		acquireAt: date().optional(),
		creatorMessageId: string().optional(),
		lateWakes: number().int().nonnegative().optional(),
		allowReservedKey: literal(!0).optional()
	})
}), si$2 = E$3.extend({
	eventType: literal(`rate_acquired`),
	correlationId: string(),
	eventData: P$5.partial().extend({
		acquireAt: date().optional(),
		createdSlot: number().int().positive().optional()
	})
}), ci$3 = E$3.extend({
	eventType: literal(`rate_failed`),
	correlationId: string(),
	eventData: P$5.extend({
		reason: literal(`max_wait`),
		acquireAt: date().optional(),
		lateWakes: number().int().nonnegative().optional()
	})
}), F$4 = object({
	key: string(),
	concurrency: number().int().positive(),
	leaseTtlMs: number().int().positive()
}), li$3 = object({
	fencingToken: number().int().positive(),
	heldAt: date(),
	leaseExpiresAt: date()
}), ui$2 = E$3.extend({
	eventType: literal(`lock_created`),
	correlationId: string(),
	eventData: F$4.extend({
		retryAt: date().optional(),
		creatorMessageId: string().optional(),
		lockTicks: boolean().optional(),
		allowReservedKey: literal(!0).optional()
	})
}), di$3 = E$3.extend({
	eventType: literal(`lock_acquired`),
	correlationId: string(),
	eventData: F$4.partial().merge(li$3.partial()).extend({
		createdSlot: number().int().positive().optional(),
		lockTicks: boolean().optional()
	})
}), ea$3 = E$3.extend({
	eventType: literal(`lock_released`),
	correlationId: string(),
	eventData: object({
		fencingToken: number().int().positive(),
		acquiredSlot: number().int().positive().optional(),
		released: boolean().optional(),
		leaseExpired: boolean().optional()
	})
}), ta$3 = _enum([
	`waitlist_full`,
	`concurrency_too_high`,
	`expired`,
	`reclaimed`,
	`released`,
	`withdrawn`
]), na$3 = E$3.extend({
	eventType: literal(`lock_failed`),
	correlationId: string(),
	eventData: F$4.partial().extend({
		reason: union([ta$3, string()]),
		maxConcurrency: number().int().positive().optional(),
		createdSlot: number().int().positive().optional()
	})
}), ra$3 = discriminatedUnion(`type`, [object({ type: literal(`workflow`) }), object({
	type: literal(`step`),
	stepId: string(),
	attempt: number()
})]), ia$3 = E$3.extend({
	eventType: literal(`attr_set`),
	correlationId: string().optional(),
	eventData: object({
		changes: lt$1,
		writer: ra$3,
		allowReservedAttributes: literal(!0).optional()
	})
}), aa$3 = E$3.extend({
	eventType: literal(`run_created`),
	eventData: object({
		deploymentId: string(),
		workflowName: string(),
		input: S$3,
		executionContext: record(string(), any()).optional(),
		attributes: record(string(), string()).optional(),
		allowReservedAttributes: literal(!0).optional(),
		dynamicWorkflowCode: S$3.optional(),
		dynamicWorkflowCodeRef: string().optional(),
		encryptionPublicKey: string().optional(),
		startHook: C$4.optional()
	}).refine((e) => e.dynamicWorkflowCode === void 0 || e.dynamicWorkflowCodeRef === void 0, {
		path: [`dynamicWorkflowCodeRef`],
		message: `dynamicWorkflowCode and dynamicWorkflowCodeRef are mutually exclusive`
	})
}), oa$3 = E$3.extend({
	eventType: literal(`run_started`),
	eventData: object({
		input: S$3.optional(),
		deploymentId: string().optional(),
		workflowName: string().optional(),
		executionContext: record(string(), any()).optional(),
		attributes: record(string(), string()).optional(),
		allowReservedAttributes: literal(!0).optional(),
		encryptionPublicKey: string().optional(),
		dynamicWorkflowCode: S$3.optional(),
		dynamicWorkflowCodeRef: string().optional(),
		startHook: C$4.optional()
	}).refine((e) => e.dynamicWorkflowCode === void 0 || e.dynamicWorkflowCodeRef === void 0, {
		path: [`dynamicWorkflowCodeRef`],
		message: `dynamicWorkflowCode and dynamicWorkflowCodeRef are mutually exclusive`
	}).optional()
}), sa$3 = E$3.extend({
	eventType: literal(`run_completed`),
	eventData: object({ output: S$3.optional() })
}), ca$3 = E$3.extend({
	eventType: literal(`run_failed`),
	eventData: object({
		error: S$3,
		errorCode: string().optional()
	})
}), I$5 = E$3.extend({
	eventType: literal(`run_cancelled`),
	eventData: object({ cancelReason: string().max(512).optional() }).optional()
});
discriminatedUnion(`eventType`, [
	aa$3,
	oa$3,
	sa$3,
	ca$3,
	I$5,
	ia$3,
	M$4,
	O$4,
	k$5,
	A$4,
	j$4,
	N$4,
	ei$2,
	ti$2,
	ii$2,
	ai$2,
	oi$2,
	si$2,
	ui$2,
	di$3,
	ea$3
]);
discriminatedUnion(`eventType`, [
	aa$3,
	oa$3,
	sa$3,
	ca$3,
	I$5,
	ia$3,
	M$4,
	O$4,
	k$5,
	A$4,
	j$4,
	N$4,
	ei$2,
	ti$2,
	ni$2,
	ii$2,
	ai$2,
	oi$2,
	si$2,
	ci$3,
	ui$2,
	di$3,
	ea$3,
	na$3,
	ri$2
]).and(object({
	runId: string(),
	eventId: string(),
	createdAt: date(),
	occurredAt: date().optional(),
	specVersion: number().optional(),
	resumeId: string().optional(),
	consumedThrough: number().int().nonnegative().optional()
}));
function ua$3(e) {
	return function(e) {
		return ur$2.includes(e);
	}(e.eventType) ? !0 : e.eventType === `step_started` && typeof e.eventData?.stepName == `string` && e.eventData.input !== void 0;
}
const L$5 = _enum([
	`pending`,
	`running`,
	`completed`,
	`failed`,
	`cancelled`
]), da$3 = L$5.extract([
	`completed`,
	`failed`,
	`cancelled`
]).options;
function eo$3(e) {
	return da$3.includes(e);
}
const R$5 = object({
	runId: string(),
	status: L$5,
	deploymentId: string(),
	workflowName: string(),
	specVersion: number().optional(),
	executionContext: record(string(), any()).optional(),
	input: S$3.optional(),
	output: S$3.optional(),
	dynamicWorkflowCode: S$3.optional(),
	error: S$3.optional(),
	errorCode: string().optional(),
	attributes: record(string(), string()).default({}),
	encryptionPublicKey: string().optional(),
	startHook: C$4.optional(),
	expiredAt: date().optional(),
	startedAt: date().optional(),
	completedAt: date().optional(),
	createdAt: date(),
	updatedAt: date()
});
discriminatedUnion(`status`, [
	R$5.extend({
		status: _enum([`pending`, `running`]),
		output: _undefined().optional(),
		error: _undefined().optional(),
		completedAt: _undefined().optional()
	}),
	R$5.extend({
		status: literal(`cancelled`),
		output: _undefined().optional(),
		error: _undefined().optional(),
		completedAt: date()
	}),
	R$5.extend({
		status: literal(`completed`),
		output: S$3.optional(),
		error: _undefined().optional(),
		completedAt: date()
	}),
	R$5.extend({
		status: literal(`failed`),
		output: _undefined().optional(),
		error: S$3.optional(),
		completedAt: date()
	})
]);
object({
	runIds: array(string()).min(1).max(500).refine((e) => new Set(e).size === e.length, { message: `runIds must not contain duplicates` }),
	cancelReason: string().max(512).optional()
});
const ro$3 = discriminatedUnion(`outcome`, [
	object({
		runId: string(),
		outcome: literal(`cancelled`)
	}),
	object({
		runId: string(),
		outcome: literal(`already_cancelled`)
	}),
	object({
		runId: string(),
		outcome: literal(`not_cancellable`),
		status: string()
	}),
	object({
		runId: string(),
		outcome: literal(`not_found`)
	}),
	object({
		runId: string(),
		outcome: literal(`failed`),
		code: string(),
		retryable: boolean()
	})
]);
object({
	summary: object({
		requested: number(),
		cancelled: number(),
		alreadyCancelled: number(),
		notCancellable: number(),
		notFound: number(),
		failed: number()
	}),
	results: array(ro$3)
});
const ao$3 = object({ runIds: array(string()).min(1).max(100).refine((e) => new Set(e).size === e.length, { message: `runIds must not contain duplicates` }) }), oo$3 = discriminatedUnion(`outcome`, [
	object({
		runId: string(),
		outcome: literal(`deleted`)
	}),
	object({
		runId: string(),
		outcome: literal(`already_deleted`)
	}),
	object({
		runId: string(),
		outcome: literal(`skipped`),
		reason: string(),
		status: string()
	}),
	object({
		runId: string(),
		outcome: literal(`not_created`)
	}),
	object({
		runId: string(),
		outcome: literal(`not_found`)
	}),
	object({
		runId: string(),
		outcome: literal(`failed`),
		code: string(),
		retryable: boolean()
	})
]);
object({
	summary: object({
		requested: number(),
		deleted: number(),
		alreadyDeleted: number(),
		skipped: number(),
		notCreated: number(),
		notFound: number(),
		failed: number()
	}),
	results: array(oo$3)
});
const z$5 = _enum([
	`pending`,
	`running`,
	`completed`,
	`failed`,
	`cancelled`
]);
object({
	runId: string(),
	stepId: string(),
	stepName: string(),
	status: z$5,
	input: S$3.optional(),
	output: S$3.optional(),
	error: S$3.optional(),
	attempt: number(),
	startedAt: date().optional(),
	completedAt: date().optional(),
	createdAt: date(),
	updatedAt: date(),
	retryAfter: date().optional(),
	specVersion: number().optional()
});
const co$2 = z$5.extract([
	`completed`,
	`failed`,
	`cancelled`
]).options;
function lo$2(e) {
	return co$2.includes(e);
}
const uo$2 = _enum([`waiting`, `completed`]);
object({
	waitId: string(),
	runId: string(),
	status: uo$2,
	resumeAt: date().optional(),
	completedAt: date().optional(),
	createdAt: date(),
	updatedAt: date(),
	specVersion: number().optional()
});
const ts$2 = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/, B$3 = preprocess((e) => typeof e == `string` && ts$2.test(e) ? `${e.replace(` `, `T`)}Z` : e, date()), V$5 = B$3.nullable().optional(), H$5 = string().nullable().optional(), U$5 = boolean().nullable().optional(), ns$2 = object({
	runId: string(),
	status: L$5,
	deploymentId: string(),
	workflowName: string(),
	specVersion: number$1().optional(),
	attributes: record(string(), string()).default({}),
	createdAt: B$3,
	updatedAt: B$3,
	startedAt: V$5,
	completedAt: V$5,
	errorCode: H$5,
	workflowCoreVersion: H$5,
	workflowEncryptionEnabled: U$5
}), W$4 = preprocess((e) => typeof e == `bigint` ? Number(e) : e, number().int().nonnegative()), rs$2 = preprocess((e) => typeof e == `bigint` ? Number(e) : e, number().nonnegative()), is$2 = object({
	asOf: string().transform((e) => ts$2.test(e) ? `${e.replace(` `, `T`)}Z` : e).pipe(date()),
	eventGroups: array(object({
		eventType: string().refine((e) => !e.startsWith(`step_`), { message: `step events belong in stepGroups, not eventGroups` }),
		events: W$4
	})),
	stepGroups: array(object({
		stepName: string().nullable(),
		steps: W$4,
		events: W$4,
		created: W$4,
		started: W$4,
		completed: W$4,
		failed: W$4,
		retries: W$4,
		restarts: W$4,
		dataWritten: W$4.optional()
	})),
	hookGroups: array(object({
		hookId: string(),
		events: W$4
	})).optional(),
	dataWritten: object({
		run: W$4,
		step: W$4,
		hook: W$4,
		stream: W$4
	}).nullable(),
	dataRetained: object({
		byteMonths: rs$2,
		retentionMonths: rs$2.refine((e) => e > 0, { message: `retentionMonths must be greater than 0` })
	}).nullish().transform((e) => e ?? null)
}).superRefine((e, t) => {
	if (!e.hookGroups) return;
	let n = /* @__PURE__ */ new Set();
	for (let [r, i] of e.hookGroups.entries()) n.has(i.hookId) && t.addIssue({
		code: `custom`,
		path: [
			`hookGroups`,
			r,
			`hookId`
		],
		message: `hook ${i.hookId} appears more than once`
	}), n.add(i.hookId);
	let r = e.hookGroups.reduce((e, t) => e + t.events, 0), i = e.eventGroups.filter((e) => e.eventType.startsWith(`hook_`)).reduce((e, t) => e + t.events, 0);
	r > i && t.addIssue({
		code: `custom`,
		path: [`hookGroups`],
		message: `hook groups hold ${r} events, more than the ${i} hook_* events`
	});
});
ns$2.extend({ usage: is$2.nullish() });
object({
	runId: string(),
	stepId: string(),
	stepName: H$5,
	status: z$5,
	attempt: number().optional(),
	createdAt: B$3,
	updatedAt: B$3,
	startedAt: V$5,
	completedAt: V$5,
	retryAfter: V$5,
	errorCode: H$5,
	workflowCoreVersion: H$5,
	workflowEncryptionEnabled: U$5,
	computeInstanceId: H$5
});
object({
	runId: string(),
	eventId: string(),
	eventType: T$2,
	correlationId: H$5,
	entityId: H$5,
	stepName: H$5,
	workflowName: string(),
	deploymentId: string(),
	specVersion: number$1().optional(),
	runCreatedAt: B$3,
	createdAt: B$3,
	region: H$5,
	vercelId: H$5,
	requestId: H$5,
	computeInstanceId: H$5,
	resumeAt: V$5,
	retryAfter: V$5,
	errorCode: H$5,
	workflowCoreVersion: H$5,
	isWebhook: U$5,
	isSystem: U$5,
	workflowEncryptionEnabled: U$5
});
object({
	runId: string(),
	hookId: string(),
	status: _enum([
		`created`,
		`received`,
		`disposed`,
		`conflict`
	]),
	createdAt: B$3,
	updatedAt: B$3,
	receivedAt: V$5,
	disposedAt: V$5,
	isWebhook: U$5,
	isSystem: U$5,
	workflowCoreVersion: H$5,
	workflowEncryptionEnabled: U$5
});
object({
	runId: string(),
	waitId: string(),
	status: uo$2,
	resumeAt: V$5,
	createdAt: B$3,
	updatedAt: B$3,
	completedAt: V$5,
	workflowCoreVersion: H$5,
	workflowEncryptionEnabled: U$5
});
object({
	key: string(),
	runCount: number$1(),
	firstSeenAt: B$3,
	lastSeenAt: B$3
});
const G$3 = boolean().optional().catch(void 0), ec$2 = object({ active: boolean() }).optional().catch(void 0), tc$2 = object({
	invoke: G$3,
	hookRetention: ec$2,
	atomicStartHook: ec$2,
	maxConcurrency: G$3,
	experimental_queueHold: G$3,
	inBandFence: G$3,
	consumedThrough: G$3,
	batchOutcomeBarrier: G$3,
	rateLimits: G$3,
	rateEventsInBatch: G$3,
	locks: G$3,
	lockTicks: G$3,
	hookResumeDedup: G$3,
	resolvedHookResume: G$3,
	hookForceClaim: G$3,
	deploymentAffinity: G$3,
	dynamicWorkflowCode: G$3
}).optional().catch(void 0);
function nc$2(e) {
	let t = tc$2.parse(e);
	if (t) return Object.fromEntries(Object.entries(t).filter(([, e]) => e !== void 0));
}
const K$4 = `WORKFLOW_SPEC_VERSION`;
function rc$2(e = process.env, t = {}) {
	let n = t.inBandFence === !0, r = t.rateLimits === !0 && t.locks === !0, i = n ? r ? 11 : t.rateLimits === !0 ? 10 : 9 : 8, a = e[K$4]?.trim();
	if (a !== void 0 && a !== ``) {
		let e = Number(a);
		return /^\d+$/.test(a) && e >= 6 && e <= 11 ? e >= 9 && !n ? (s$2(`${K$4}=${a}:no-fence`, `Ignoring ${K$4}=${e}: the World does not declare the in-band writer fence (capabilities.inBandFence) that spec 9 runs need, so new runs use spec ${i}.`), i) : e >= 10 && t.rateLimits !== !0 ? (s$2(`${K$4}=${a}:no-rate-limits`, `Ignoring ${K$4}=${e}: the World does not reserve rate limit slots (capabilities.rateLimits) that spec 10 runs need, so new runs use spec 9.`), 9) : e >= 11 && !r ? (s$2(`${K$4}=${a}:no-locks`, `Ignoring ${K$4}=${e}: the World does not keep concurrency locks (capabilities.locks) that spec 11 runs need, so new runs use spec 10.`), 10) : e : (s$2(`${K$4}=${a}`, `Ignoring ${K$4}=${JSON.stringify(a)}: expected an integer from 6 to 11, so new runs use spec 8.`), 8);
	}
	return i;
}
function ic$2(e) {
	return e == null || e <= 1;
}
function ac$2(e) {
	return e != null && e > 11;
}
const oc$2 = string().regex(/^__(?:[a-z][a-z0-9]*_)?wkf_workflow_$/, `Must match __wkf_workflow_ or __{namespace}_wkf_workflow_`), sc$2 = string().regex(/^__(?:[a-z][a-z0-9]*_)?wkf_workflow_.+$/, `Must be a valid queue name with a recognized prefix`), cc$1 = string().regex(/^[a-z][a-z0-9]*$/, `Must be lowercase alphanumeric, starting with a letter`);
function q$2(e) {
	return e ?? process.env.WORKFLOW_QUEUE_NAMESPACE ?? void 0;
}
function J$3(e, t) {
	if (e !== `workflow`) throw Error(`Unsupported queue kind: ${e}`);
	return t === void 0 ? `__wkf_workflow_` : (cc$1.parse(t), `__${t}_wkf_workflow_`);
}
function uc$2(e) {
	if (typeof e != `string` || !e.startsWith(`/`) || e.startsWith(`//`) || /[?#\s]/.test(e)) throw TypeError(`Invalid queue route "${String(e)}": must be an absolute path such as "/api/agent/queue", without a query or fragment`);
	return e;
}
function dc$2(e) {
	if (typeof e != `object` || !e || e instanceof Uint8Array) return;
	let t = e.queueNamespace;
	return typeof t == `string` && cc$1.safeParse(t).success ? t : void 0;
}
function el$2(e) {
	let t = e.match(/^(__(?:[a-z][a-z0-9]*_)?wkf_workflow_)(.+)$/);
	if (!t) throw Error(`Invalid queue name: ${e}`);
	return {
		prefix: oc$2.parse(t[1]),
		id: t[2]
	};
}
const tl$2 = string().brand().describe(`A stored queue message ID`), nl$2 = record(string(), string()), rl$2 = object({
	input: unknown(),
	deploymentId: string(),
	workflowName: string(),
	specVersion: number(),
	executionContext: record(string(), any()).optional(),
	dynamicWorkflowCode: S$3.optional(),
	dynamicWorkflowCodeRef: string().optional(),
	attributes: record(string(), string()).optional(),
	allowReservedAttributes: literal(!0).optional(),
	encryptionPublicKey: string().optional(),
	startHook: C$4.optional(),
	environment: string().optional()
}).refine((e) => e.dynamicWorkflowCode === void 0 || e.dynamicWorkflowCodeRef === void 0, {
	path: [`dynamicWorkflowCodeRef`],
	message: `dynamicWorkflowCode and dynamicWorkflowCodeRef are mutually exclusive`
}), il$2 = object({ input: custom((e) => e instanceof Uint8Array, { message: `stepInput.input must be a Uint8Array` }) }), al$2 = object({
	deploymentId: string(),
	specVersion: number(),
	startedAt: number().optional(),
	rootRunId: string().optional()
}), ol$2 = object({
	resumeId: string(),
	hookId: string(),
	token: string(),
	payload: unknown(),
	payloadDigest: string(),
	deploymentId: string().optional()
}), sl$2 = object({
	resumeRequestedAtMs: number(),
	queuePublishRequestedAtMs: number(),
	strategy: string().optional(),
	consumerStartedAtMs: number().optional(),
	replayStartedAtMs: number().optional(),
	nextStepEncounteredAtMs: number().optional(),
	setupSource: string().optional()
}), cl$2 = object({
	runId: string(),
	runSpecVersion: number().int().optional().catch(void 0),
	recovery: literal(!0).optional().catch(void 0),
	invoke: literal(!0).optional(),
	requestId: string().optional(),
	input: unknown().optional(),
	traceCarrier: nl$2.optional(),
	requestedAt: date().optional(),
	replayDivergence: object({
		eventId: string(),
		count: number().int().positive(),
		eventIds: array(string()).optional().catch(void 0)
	}).optional(),
	preconditionReinvocations: number().int().positive().optional(),
	serverErrorRetryCount: number().int().optional(),
	deploymentMismatchRetryCount: number().int().nonnegative().optional(),
	waitContinuation: object({
		correlationId: string(),
		attempt: number().int().nonnegative(),
		resumeAtMs: number().optional(),
		hopAtMs: number().optional()
	}).optional().catch(void 0),
	completeWaits: array(string()).optional().catch(void 0),
	stepId: string().optional(),
	stepName: string().optional(),
	stepAttempt: number().int().positive().optional(),
	stepResent: boolean().optional(),
	stepCreatedEventId: string().optional(),
	stepCreatedAt: number().optional().catch(void 0),
	runInput: rl$2.optional(),
	hookInput: ol$2.optional(),
	stepInput: il$2.optional(),
	runContext: al$2.optional(),
	hookResumeTiming: sl$2.optional().catch(void 0),
	wakeEventId: string().optional().catch(void 0)
}), ll$2 = object({
	__healthCheck: literal(!0),
	correlationId: string(),
	probeRunId: string().optional(),
	runId: string().optional()
}), ul$2 = `$lock-ticks`;
function dl$2(e) {
	return `${J$3(`workflow`, q$2(e))}${ul$2}`;
}
function eu$2(e) {
	return /^__(?:[a-z][a-z0-9]*_)?wkf_workflow_(.+)$/.exec(e)?.[1] === ul$2;
}
const tu$2 = object({
	__lockTick: literal(!0),
	id: string().regex(/^[A-Za-z0-9:_-]{1,256}$/),
	deploymentId: string().min(1)
});
union([
	ll$2,
	tu$2,
	cl$2
]);
function iu$2(e) {
	if (typeof e == `object` && e && e.__healthCheck !== !0 && typeof e.stepId != `string` && !function(e) {
		if (typeof e != `object` || !e) return !1;
		let t = e.waitContinuation;
		return typeof t == `object` && !!t && Number.isFinite(t.resumeAtMs);
	}(e)) return typeof e.runId == `string` ? e.runId : void 0;
}
function Y$2(e) {
	if (typeof e != `object` || !e || e.__healthCheck === !0 || typeof e.runId != `string`) return;
	let t = (e) => typeof e == `object` && e && typeof e.specVersion == `number` ? e.specVersion : void 0;
	return t(e.runInput) ?? t(e.runContext) ?? (typeof e.runSpecVersion == `number` ? e.runSpecVersion : void 0);
}
function au$2(e) {
	let t = Y$2(e);
	return t !== void 0 && t >= 9;
}
function ou$2(e) {
	return au$2(e) ? iu$2(e) : void 0;
}
const du$2 = object({
	deploymentId: string(),
	workflowName: string(),
	runSpecVersion: number().optional(),
	workflowCoreVersion: string().optional(),
	nodeVersion: string().optional(),
	traceCarrier: nl$2.optional(),
	encryptionPublicKey: string().optional(),
	hookResumeInputVersion: number().optional()
}), ed$2 = object({ hookResumeDedupVersion: number() }), td$2 = object({
	runId: string(),
	hookId: string(),
	workflowName: string().optional(),
	deploymentId: string().optional(),
	runSpecVersion: number().optional()
}), nd$2 = object({
	runId: string(),
	hookId: string(),
	token: string(),
	ownerId: string(),
	projectId: string(),
	environment: string(),
	metadata: S$3.optional(),
	createdAt: date(),
	specVersion: number().optional(),
	isWebhook: boolean().optional(),
	isSystem: boolean().optional(),
	tokenRetentionUntil: date().optional(),
	resumeContext: du$2.optional(),
	resumeCapabilities: ed$2.optional(),
	claimedFrom: td$2.optional()
});
function rd$2(e = process.env) {
	return l$4(`WORKFLOW_NODE_HTTP`, !1, e);
}
async function id$2(e, t, n, r, i = {}) {
	let a = q$2(r);
	J$3(`workflow`, a);
	let o = 0, s, c = !0;
	for (; c;) {
		let r = await e.list({
			status: [`pending`, `running`],
			resolveData: `none`,
			pagination: { cursor: s }
		});
		for (let e of r.data) try {
			await t(`${J$3(`workflow`, dc$2(e.executionContext) ?? a)}${e.workflowName}`, {
				runId: e.runId,
				...typeof e.specVersion == `number` && { runSpecVersion: e.specVersion },
				...i.queueLost === !0 && { recovery: !0 }
			}), o++;
		} catch (t) {
			console.warn(`[${n}] Failed to re-enqueue run ${e.runId}: ${t}`);
		}
		c = r.hasMore, s = r.cursor ?? void 0;
	}
	o > 0 && function() {
		let e = typeof process < `u` ? process.env.DEBUG : void 0;
		return typeof e == `string` ? e.includes(`workflow:`) || e === `*` : !1;
	}() && console.debug(`[${n}] Re-enqueued ${o} active run(s) on startup`);
}
const ad$2 = lazy(() => union([
	string(),
	number(),
	boolean(),
	_null(),
	array(ad$2),
	record(string(), ad$2)
]));
object({
	currentLookbackDays: number(),
	maxLookbackDays: number(),
	currentWindowStart: date(),
	maxWindowStart: date(),
	upgradeAvailable: boolean()
});
object({
	message: string(),
	stack: string().optional(),
	code: string().optional()
});
function dd$2(e) {
	if (e.length !== 26) return !1;
	for (let t = 0; t < 10; t++) if (e[t] !== `0`) return !1;
	for (let t = 10; t < 26; t++) {
		let n = e.charCodeAt(t);
		if (n < 48 || n > 57) return !1;
	}
	return !0;
}
function ef$2(e) {
	if (!Number.isSafeInteger(e) || e < 1) throw RangeError(`Invalid event slot: ${e}`);
	return `evnt_${String(e).padStart(26, `0`)}`;
}
function X$2(e) {
	let t = function(e) {
		let t = e.indexOf(`_`);
		return t === -1 ? e : e.slice(t + 1);
	}(e);
	if (!dd$2(t)) return null;
	let n = Number(t);
	return Number.isSafeInteger(n) && n >= 1 ? n : null;
}
function tf$2(e) {
	let t = X$2(e);
	if (t === null) throw Error(`Event id is not slot-numbered: ${e}. This World allocates event positions the runtime cannot read.`);
	return t;
}
function nf$2(e) {
	return e.eventType === `run_created` || e.eventType === `run_started` && X$2(e.eventId) === 1;
}
const rf$2 = object({
	eventsCursor: string().nullable(),
	createdAt: date(),
	eventCount: number().int().nonnegative().optional(),
	rngDraws: number().int().nonnegative().optional(),
	serdeRootPtr: number().int().optional(),
	lastUlid: string().optional(),
	engineVersion: string().optional(),
	clockMs: number().optional(),
	baselineDigest: string().optional(),
	heapBytes: number().int().nonnegative().optional(),
	plaintextBytes: number().int().nonnegative().optional(),
	formatVersion: number().int().optional()
}), Z$2 = [
	87,
	83,
	78,
	80
];
function af$2(e, t) {
	let n = new TextEncoder().encode(JSON.stringify(e)), r = new Uint8Array(9 + n.length + t.length);
	return r.set(Z$2, 0), r[4] = 1, new DataView(r.buffer).setUint32(5, n.length, !0), r.set(n, 9), r.set(t, 9 + n.length), r;
}
function of$2(e) {
	if (e.length < 9) return null;
	for (let t = 0; t < Z$2.length; t++) if (e[t] !== Z$2[t]) return null;
	if (e[4] !== 1) return null;
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength).getUint32(5, !0);
	if (9 + t > e.length) return null;
	try {
		let n = new TextDecoder().decode(e.subarray(9, 9 + t));
		return {
			metadata: rf$2.passthrough().parse(JSON.parse(n)),
			data: e.subarray(9 + t)
		};
	} catch {
		return null;
	}
}
const sf$2 = string().ulid(), cf$2 = templateLiteral([`wrun_`, ulid()]);
function lf$2(e) {
	if (dd$2(e)) return null;
	let t = sf$2.safeParse(e);
	return t.success ? new Date(h$2(t.data)) : null;
}
function uf$2(e, t, n = 864e5, r = 3e5) {
	let i = lf$2(e.startsWith(t) ? e.slice(t.length) : e);
	if (!i) return `Invalid runId: "${e}" is not a valid ULID`;
	let a = (/* @__PURE__ */ new Date()).getTime() - i.getTime();
	return a > 0 && a <= n || a <= 0 && -a <= r ? null : `Invalid runId timestamp: embedded timestamp is ${Math.round(Math.abs(a) / 1e3)}s in the ${a > 0 ? `past` : `future`} (threshold: ${Math.round((a > 0 ? n : r) / 1e3)}s)`;
}
const np$2 = [
	`created`,
	`started`,
	`completed`,
	`failed`,
	`cancelled`
], rp$2 = [
	`created`,
	`started`,
	`completed`,
	`failed`,
	`retrying`
];
function ip$2(e, t) {
	return e.startsWith(`hook_`) ? {
		kind: `hook`,
		name: `hook`
	} : e.startsWith(`wait_`) ? {
		kind: `wait`,
		name: `sleep`
	} : e.startsWith(`run_`) ? {
		kind: `run`,
		name: t
	} : e === `attr_set` ? {
		kind: `attributes`,
		name: `attributes`
	} : {
		kind: `other`,
		name: `other`
	};
}
function Q$3(e, t) {
	return e < t ? -1 : +(e > t);
}
function $$2(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? t : 0;
}
function ap$2(e) {
	return dt$2({ eventType: e }) ? null : e.startsWith(`step_`) ? `step` : e.startsWith(`hook_`) ? `hook` : `run`;
}
function op$2(e) {
	let t = /* @__PURE__ */ new Map(), n = {
		run: 0,
		step: 0,
		hook: 0,
		stream: $$2(e.streamBytes)
	}, r = 0, i = 0, a = (e, a, o, s, c, l) => {
		if (s <= 0) return;
		let u = `${e}\0${a}`, d = t.get(u);
		d || (d = {
			kind: e,
			name: a,
			events: 0,
			share: 0,
			retries: 0,
			calls: 0
		}, t.set(u, d)), d.events += s, d.retries += c, r += s, i += c, n[o] += l;
	}, o = {
		hook: 0,
		wait: 0
	}, s = e.hookGroups, c = 0, l = {
		events: 0,
		byType: {
			created: 0,
			started: 0,
			completed: 0,
			failed: 0,
			cancelled: 0
		}
	};
	for (let t of e.eventGroups) {
		let i = ap$2(t.eventType);
		if (!i) continue;
		let u = t.eventType.slice(4);
		t.eventType.startsWith(`run_`) && np$2.includes(u) && (l.byType[u] += $$2(t.events)), t.eventType.startsWith(`run_`) && (l.events += $$2(t.events)), t.eventType === `hook_created` && (o.hook += $$2(t.events)), t.eventType === `wait_created` && (o.wait += $$2(t.events));
		let { kind: d, name: f } = ip$2(t.eventType, e.workflowName);
		d === `hook` && s ? (c += $$2(t.events), r += $$2(t.events), n[i] += $$2(t.bytes)) : a(d, f, i, $$2(t.events), 0, $$2(t.bytes));
	}
	if (s) {
		let e = 0;
		for (let n of s) {
			let r = $$2(n.events);
			r <= 0 || !n.hookId || (e += r, t.set(`hook\0${n.hookId}`, {
				kind: `hook`,
				name: n.token || n.hookId,
				id: n.hookId,
				events: r,
				share: 0,
				retries: 0,
				calls: 1
			}));
		}
		c > e && t.set(`hook\0`, {
			kind: `hook`,
			name: `hook`,
			events: c - e,
			share: 0,
			retries: 0,
			calls: 0
		});
	}
	let u = {
		hook: $$2(o.hook),
		wait: $$2(e.calls?.wait ?? o.wait)
	}, d = {
		steps: 0,
		events: 0,
		byType: {
			created: 0,
			started: 0,
			completed: 0,
			failed: 0,
			retrying: 0,
			other: 0
		}
	}, f = 0;
	for (let n of e.stepGroups) {
		f += $$2(n.restarts);
		let e = {
			created: $$2(n.created),
			started: $$2(n.started),
			completed: $$2(n.completed),
			failed: $$2(n.failed),
			retrying: $$2(n.retries)
		}, r = $$2(n.events);
		if (r <= 0) continue;
		d.steps += $$2(n.steps), d.events += r;
		let i = 0;
		for (let t of rp$2) d.byType[t] += e[t], i += e[t];
		d.byType.other += Math.max(0, r - i);
		let o = n.stepName || `(unknown step)`;
		a(`step`, o, `step`, $$2(n.events), $$2(n.retries), $$2(n.bytes));
		let s = t.get(`step\0${o}`);
		s && sp$2(s, n);
	}
	for (let e of t.values()) e.kind === `run` && (e.calls = 1), e.kind === `hook` && !s && (e.calls = u.hook), e.kind === `wait` && (e.calls = u.wait), (e.kind === `attributes` || e.kind === `other`) && (e.calls = e.events);
	let p = [...t.values()].map((e) => ({
		...e,
		share: r > 0 ? e.events / r : 0
	})).sort((e, t) => t.events - e.events || Q$3(e.name, t.name) || Q$3(e.kind, t.kind) || Q$3(e.id ?? ``, t.id ?? ``));
	return {
		runId: e.runId,
		status: e.status,
		workflowName: e.workflowName,
		billed: e.billed === !0,
		inProgress: !eo$3(e.status),
		events: r,
		billableEvents: r,
		retries: {
			count: i,
			events: i + f
		},
		runEvents: l,
		stepEvents: d,
		eventsBySpan: p,
		dataWritten: function(e, t) {
			if (!e.dataPurged && e.dataWritten === null) return null;
			let n = e.dataPurged ? e.savedDataWritten : e.dataWritten ?? void 0, r = n ? {
				run: $$2(n.run),
				step: $$2(n.step),
				hook: $$2(n.hook),
				stream: $$2(n.stream)
			} : t;
			return {
				bytes: r.run + r.step + r.hook + r.stream,
				byEntity: r,
				source: e.dataPurged ? n ? `saved-at-purge` : `left-after-purge` : `log`
			};
		}(e, n),
		dataPurged: e.dataPurged === !0,
		dataRetained: e.dataRetained ?? null,
		...e.asOf ? { asOf: e.asOf } : {}
	};
}
function sp$2(e, t) {
	e.calls += $$2(t.steps), t.dataWritten !== void 0 && (e.dataWritten = (e.dataWritten ?? 0) + $$2(t.dataWritten));
}
const e$1 = (() => {
	let e = globalThis.process;
	return e?.env ? e.env.FORCE_COLOR && e.env.FORCE_COLOR !== `0` ? !0 : !e.env.NO_COLOR && !!e.stdout?.isTTY : !1;
})(), t$1 = (t, n) => (r) => e$1 ? `\x1b[${t}m${r}\x1b[${n}m` : r, n$2 = {
	bold: t$1(1, 22),
	dim: t$1(2, 22),
	italic: t$1(3, 23),
	red: t$1(31, 39),
	blue: t$1(34, 39),
	cyan: t$1(36, 39),
	yellow: t$1(33, 39),
	magenta: t$1(35, 39)
}, r$2 = {
	info: n$2.blue,
	help: n$2.cyan,
	warn: n$2.yellow,
	error: n$2.red
};
function a$2(e) {
	let t = Array.isArray(e) ? e.join(`
`) : e;
	return r$2.info(`${n$2.bold(`hint:`)} ${t}`);
}
function s$1(e) {
	return r$2.info(`${n$2.bold(`docs:`)} ${e}`);
}
function c$2(e) {
	return n$2.italic(`${n$2.dim("`")}${e}${n$2.dim("`")}`);
}
function l$3(e) {
	return n$2.dim(e);
}
function u$3(e) {
	return n$2.bold(e);
}
function d$2(e) {
	return n$2.red(e);
}
function f$2(e) {
	return n$2.magenta(e);
}
function p$2(e, t) {
	let n = [e];
	return t.forEach((e, r) => {
		let i = e.split(`
`), a = r === t.length - 1, o = a ? `╰▶ ` : `├▶ `, s = a ? `   ` : `│  `, c = i.map((e, t) => `${t === 0 ? o : s}${e}`);
		n.push(...c);
	}), n.join(`
`);
}
var t = /* @__PURE__ */ c$4(((e, t) => {
	t.exports = {
		MAX_LENGTH: 256,
		MAX_SAFE_COMPONENT_LENGTH: 16,
		MAX_SAFE_BUILD_LENGTH: 250,
		MAX_SAFE_INTEGER: 2 ** 53 - 1 || 
		/* istanbul ignore next */ 0x1fffffffffffff,
		WHITESPACE_CHARACTERS: [
			`	`,
			`
`,
			`\v`,
			`\f`,
			`\r`,
			` `,
			`\xA0`,
			` `,
			` `,
			` `,
			` `,
			` `,
			` `,
			` `,
			` `,
			` `,
			` `,
			` `,
			` `,
			`\u2028`,
			`\u2029`,
			` `,
			` `,
			`　`,
			`﻿`
		],
		RELEASE_TYPES: [
			`major`,
			`premajor`,
			`minor`,
			`preminor`,
			`patch`,
			`prepatch`,
			`prerelease`
		],
		SEMVER_SPEC_VERSION: `2.0.0`,
		FLAG_INCLUDE_PRERELEASE: 1,
		FLAG_LOOSE: 2
	};
})), n$1 = /* @__PURE__ */ c$4(((e, t) => {
	t.exports = typeof process == `object` && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...e) => console.error(`SEMVER`, ...e) : () => {};
})), r$1 = /* @__PURE__ */ c$4(((e, r) => {
	let { MAX_SAFE_COMPONENT_LENGTH: i, MAX_SAFE_BUILD_LENGTH: a, MAX_LENGTH: o } = t(), s = n$1();
	e = r.exports = {};
	let c = e.re = [], l = e.safeRe = [], u = e.src = [], d = e.safeSrc = [], f = e.t = {}, p = 0, m = `[a-zA-Z0-9-]`, h = [
		[`\\s`, 1],
		[`\\d`, o],
		[m, a]
	], g = (e) => {
		for (let [t, n] of h) e = e.split(`${t}*`).join(`${t}{0,${n}}`).split(`${t}+`).join(`${t}{1,${n}}`);
		return e;
	}, _ = (e, t, n) => {
		let r = g(t), i = p++;
		s(e, i, t), f[e] = i, u[i] = t, d[i] = r, c[i] = new RegExp(t, n ? `g` : void 0), l[i] = new RegExp(r, n ? `g` : void 0);
	};
	_(`NUMERICIDENTIFIER`, `0|[1-9]\\d*`), _(`NUMERICIDENTIFIERLOOSE`, `\\d+`), _(`NONNUMERICIDENTIFIER`, `\\d*[a-zA-Z-]${m}*`), _(`MAINVERSION`, `(${u[f.NUMERICIDENTIFIER]})\\.(${u[f.NUMERICIDENTIFIER]})\\.(${u[f.NUMERICIDENTIFIER]})`), _(`MAINVERSIONLOOSE`, `(${u[f.NUMERICIDENTIFIERLOOSE]})\\.(${u[f.NUMERICIDENTIFIERLOOSE]})\\.(${u[f.NUMERICIDENTIFIERLOOSE]})`), _(`PRERELEASEIDENTIFIER`, `(?:${u[f.NONNUMERICIDENTIFIER]}|${u[f.NUMERICIDENTIFIER]})`), _(`PRERELEASEIDENTIFIERLOOSE`, `(?:${u[f.NONNUMERICIDENTIFIER]}|${u[f.NUMERICIDENTIFIERLOOSE]})`), _(`PRERELEASE`, `(?:-(${u[f.PRERELEASEIDENTIFIER]}(?:\\.${u[f.PRERELEASEIDENTIFIER]})*))`), _(`PRERELEASELOOSE`, `(?:-?(${u[f.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${u[f.PRERELEASEIDENTIFIERLOOSE]})*))`), _(`BUILDIDENTIFIER`, `${m}+`), _(`BUILD`, `(?:\\+(${u[f.BUILDIDENTIFIER]}(?:\\.${u[f.BUILDIDENTIFIER]})*))`), _(`FULLPLAIN`, `v?${u[f.MAINVERSION]}${u[f.PRERELEASE]}?${u[f.BUILD]}?`), _(`FULL`, `^${u[f.FULLPLAIN]}$`), _(`LOOSEPLAIN`, `[v=\\s]*${u[f.MAINVERSIONLOOSE]}${u[f.PRERELEASELOOSE]}?${u[f.BUILD]}?`), _(`LOOSE`, `^${u[f.LOOSEPLAIN]}$`), _(`GTLT`, `((?:<|>)?=?)`), _(`XRANGEIDENTIFIERLOOSE`, `${u[f.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), _(`XRANGEIDENTIFIER`, `${u[f.NUMERICIDENTIFIER]}|x|X|\\*`), _(`XRANGEPLAIN`, `[v=\\s]*(${u[f.XRANGEIDENTIFIER]})(?:\\.(${u[f.XRANGEIDENTIFIER]})(?:\\.(${u[f.XRANGEIDENTIFIER]})(?:${u[f.PRERELEASE]})?${u[f.BUILD]}?)?)?`), _(`XRANGEPLAINLOOSE`, `[v=\\s]*(${u[f.XRANGEIDENTIFIERLOOSE]})(?:\\.(${u[f.XRANGEIDENTIFIERLOOSE]})(?:\\.(${u[f.XRANGEIDENTIFIERLOOSE]})(?:${u[f.PRERELEASELOOSE]})?${u[f.BUILD]}?)?)?`), _(`XRANGE`, `^${u[f.GTLT]}\\s*${u[f.XRANGEPLAIN]}$`), _(`XRANGELOOSE`, `^${u[f.GTLT]}\\s*${u[f.XRANGEPLAINLOOSE]}$`), _(`COERCEPLAIN`, `(^|[^\\d])(\\d{1,${i}})(?:\\.(\\d{1,${i}}))?(?:\\.(\\d{1,${i}}))?`), _(`COERCE`, `${u[f.COERCEPLAIN]}(?:$|[^\\d])`), _(`COERCEFULL`, u[f.COERCEPLAIN] + `(?:${u[f.PRERELEASE]})?(?:${u[f.BUILD]})?(?:$|[^\\d])`), _(`COERCERTL`, u[f.COERCE], !0), _(`COERCERTLFULL`, u[f.COERCEFULL], !0), _(`LONETILDE`, `(?:~>?)`), _(`TILDETRIM`, `(\\s*)${u[f.LONETILDE]}\\s+`, !0), e.tildeTrimReplace = `$1~`, _(`TILDE`, `^${u[f.LONETILDE]}${u[f.XRANGEPLAIN]}$`), _(`TILDELOOSE`, `^${u[f.LONETILDE]}${u[f.XRANGEPLAINLOOSE]}$`), _(`LONECARET`, `(?:\\^)`), _(`CARETTRIM`, `(\\s*)${u[f.LONECARET]}\\s+`, !0), e.caretTrimReplace = `$1^`, _(`CARET`, `^${u[f.LONECARET]}${u[f.XRANGEPLAIN]}$`), _(`CARETLOOSE`, `^${u[f.LONECARET]}${u[f.XRANGEPLAINLOOSE]}$`), _(`COMPARATORLOOSE`, `^${u[f.GTLT]}\\s*(${u[f.LOOSEPLAIN]})$|^$`), _(`COMPARATOR`, `^${u[f.GTLT]}\\s*(${u[f.FULLPLAIN]})$|^$`), _(`COMPARATORTRIM`, `(\\s*)${u[f.GTLT]}\\s*(${u[f.LOOSEPLAIN]}|${u[f.XRANGEPLAIN]})`, !0), e.comparatorTrimReplace = `$1$2$3`, _(`HYPHENRANGE`, `^\\s*(${u[f.XRANGEPLAIN]})\\s+-\\s+(${u[f.XRANGEPLAIN]})\\s*$`), _(`HYPHENRANGELOOSE`, `^\\s*(${u[f.XRANGEPLAINLOOSE]})\\s+-\\s+(${u[f.XRANGEPLAINLOOSE]})\\s*$`), _(`STAR`, `(<|>)?=?\\s*\\*`), _(`GTE0`, `^\\s*>=\\s*0\\.0\\.0\\s*$`), _(`GTE0PRE`, `^\\s*>=\\s*0\\.0\\.0-0\\s*$`);
})), i = /* @__PURE__ */ c$4(((e, t) => {
	let n = Object.freeze({ loose: !0 }), r = Object.freeze({});
	t.exports = (e) => e ? typeof e == `object` ? e : n : r;
})), a$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = /^[0-9]+$/, r = (e, t) => {
		if (typeof e == `number` && typeof t == `number`) return e === t ? 0 : e < t ? -1 : 1;
		let r = n.test(e), i = n.test(t);
		return r && i && (e = +e, t = +t), e === t ? 0 : r && !i ? -1 : i && !r ? 1 : e < t ? -1 : 1;
	};
	t.exports = {
		compareIdentifiers: r,
		rcompareIdentifiers: (e, t) => r(t, e)
	};
})), o$1 = /* @__PURE__ */ c$4(((e, o) => {
	let s = n$1(), { MAX_LENGTH: c, MAX_SAFE_INTEGER: l } = t(), { safeRe: u, t: d } = r$1(), f = i(), { compareIdentifiers: p } = a$1(), m = (e, t) => {
		let n = t.split(`.`);
		if (n.length > e.length) return !1;
		for (let t = 0; t < n.length; t++) if (p(e[t], n[t]) !== 0) return !1;
		return !0;
	};
	o.exports = class e {
		constructor(t, n) {
			if (n = f(n), t instanceof e) {
				if (t.loose === !!n.loose && t.includePrerelease === !!n.includePrerelease) return t;
				t = t.version;
			} else if (typeof t != `string`) throw TypeError(`Invalid version. Must be a string. Got type "${typeof t}".`);
			if (t.length > c) throw TypeError(`version is longer than ${c} characters`);
			s(`SemVer`, t, n), this.options = n, this.loose = !!n.loose, this.includePrerelease = !!n.includePrerelease;
			let r = t.trim().match(n.loose ? u[d.LOOSE] : u[d.FULL]);
			if (!r) throw TypeError(`Invalid Version: ${t}`);
			if (this.raw = t, this.major = +r[1], this.minor = +r[2], this.patch = +r[3], this.major > l || this.major < 0) throw TypeError(`Invalid major version`);
			if (this.minor > l || this.minor < 0) throw TypeError(`Invalid minor version`);
			if (this.patch > l || this.patch < 0) throw TypeError(`Invalid patch version`);
			this.prerelease = r[4] ? r[4].split(`.`).map((e) => {
				if (/^[0-9]+$/.test(e)) {
					let t = +e;
					if (t >= 0 && t < l) return t;
				}
				return e;
			}) : [], this.build = r[5] ? r[5].split(`.`) : [], this.format();
		}
		format() {
			return this.version = `${this.major}.${this.minor}.${this.patch}`, this.prerelease.length && (this.version += `-${this.prerelease.join(`.`)}`), this.version;
		}
		toString() {
			return this.version;
		}
		compare(t) {
			if (s(`SemVer.compare`, this.version, this.options, t), !(t instanceof e)) {
				if (typeof t == `string` && t === this.version) return 0;
				t = new e(t, this.options);
			}
			return t.version === this.version ? 0 : this.compareMain(t) || this.comparePre(t);
		}
		compareMain(t) {
			return t instanceof e || (t = new e(t, this.options)), this.major < t.major ? -1 : this.major > t.major ? 1 : this.minor < t.minor ? -1 : this.minor > t.minor ? 1 : this.patch < t.patch ? -1 : +(this.patch > t.patch);
		}
		comparePre(t) {
			if (t instanceof e || (t = new e(t, this.options)), this.prerelease.length && !t.prerelease.length) return -1;
			if (!this.prerelease.length && t.prerelease.length) return 1;
			if (!this.prerelease.length && !t.prerelease.length) return 0;
			let n = 0;
			do {
				let e = this.prerelease[n], r = t.prerelease[n];
				if (s(`prerelease compare`, n, e, r), e === void 0 && r === void 0) return 0;
				if (r === void 0) return 1;
				if (e === void 0) return -1;
				if (e !== r) return p(e, r);
			} while (++n);
		}
		compareBuild(t) {
			t instanceof e || (t = new e(t, this.options));
			let n = 0;
			do {
				let e = this.build[n], r = t.build[n];
				if (s(`build compare`, n, e, r), e === void 0 && r === void 0) return 0;
				if (r === void 0) return 1;
				if (e === void 0) return -1;
				if (e !== r) return p(e, r);
			} while (++n);
		}
		inc(e, t, n) {
			if (e.startsWith(`pre`)) {
				if (!t && n === !1) throw Error(`invalid increment argument: identifier is empty`);
				if (t) {
					let e = `-${t}`.match(this.options.loose ? u[d.PRERELEASELOOSE] : u[d.PRERELEASE]);
					if (!e || e[1] !== t) throw Error(`invalid identifier: ${t}`);
				}
			}
			switch (e) {
				case `premajor`:
					this.prerelease.length = 0, this.patch = 0, this.minor = 0, this.major++, this.inc(`pre`, t, n);
					break;
				case `preminor`:
					this.prerelease.length = 0, this.patch = 0, this.minor++, this.inc(`pre`, t, n);
					break;
				case `prepatch`:
					this.prerelease.length = 0, this.inc(`patch`, t, n), this.inc(`pre`, t, n);
					break;
				case `prerelease`:
					this.prerelease.length === 0 && this.inc(`patch`, t, n), this.inc(`pre`, t, n);
					break;
				case `release`:
					if (this.prerelease.length === 0) throw Error(`version ${this.raw} is not a prerelease`);
					this.prerelease.length = 0;
					break;
				case `major`:
					(this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) && this.major++, this.minor = 0, this.patch = 0, this.prerelease = [];
					break;
				case `minor`:
					(this.patch !== 0 || this.prerelease.length === 0) && this.minor++, this.patch = 0, this.prerelease = [];
					break;
				case `patch`:
					this.prerelease.length === 0 && this.patch++, this.prerelease = [];
					break;
				case `pre`: {
					let e = +!!Number(n);
					if (this.prerelease.length === 0) this.prerelease = [e];
					else {
						let r = this.prerelease.length;
						for (; --r >= 0;) typeof this.prerelease[r] == `number` && (this.prerelease[r]++, r = -2);
						if (r === -1) {
							if (t === this.prerelease.join(`.`) && n === !1) throw Error(`invalid increment argument: identifier already exists`);
							this.prerelease.push(e);
						}
					}
					if (t) {
						let r = [t, e];
						if (n === !1 && (r = [t]), m(this.prerelease, t)) {
							let e = this.prerelease[t.split(`.`).length];
							isNaN(e) && (this.prerelease = r);
						} else this.prerelease = r;
					}
					break;
				}
				default: throw Error(`invalid increment argument: ${e}`);
			}
			return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(`.`)}`), this;
		}
	};
})), s = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1();
	t.exports = (e, t, r = !1) => {
		if (e instanceof n) return e;
		try {
			return new n(e, t);
		} catch (e) {
			if (!r) return null;
			throw e;
		}
	};
})), c$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = s();
	t.exports = (e, t) => {
		let r = n(e, t);
		return r ? r.version : null;
	};
})), l$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = s();
	t.exports = (e, t) => {
		let r = n(e.trim().replace(/^[=v]+/, ``), t);
		return r ? r.version : null;
	};
})), u$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1();
	t.exports = (e, t, r, i, a) => {
		typeof r == `string` && (a = i, i = r, r = void 0);
		try {
			return new n(e instanceof n ? e.version : e, r).inc(t, i, a).version;
		} catch {
			return null;
		}
	};
})), d$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = s();
	t.exports = (e, t) => {
		let r = n(e, null, !0), i = n(t, null, !0), a = r.compare(i);
		if (a === 0) return null;
		let o = a > 0, s = o ? r : i, c = o ? i : r, l = !!s.prerelease.length;
		if (c.prerelease.length && !l) {
			if (!c.patch && !c.minor) return `major`;
			if (c.compareMain(s) === 0) return c.minor && !c.patch ? `minor` : `patch`;
		}
		let u = l ? `pre` : ``;
		return r.major === i.major ? r.minor === i.minor ? r.patch === i.patch ? `prerelease` : u + `patch` : u + `minor` : u + `major`;
	};
})), f$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1();
	t.exports = (e, t) => new n(e, t).major;
})), p$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1();
	t.exports = (e, t) => new n(e, t).minor;
})), m$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1();
	t.exports = (e, t) => new n(e, t).patch;
})), h$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = s();
	t.exports = (e, t) => {
		let r = n(e, t);
		return r && r.prerelease.length ? r.prerelease : null;
	};
})), g$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1();
	t.exports = (e, t, r) => new n(e, r).compare(new n(t, r));
})), _$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t, r) => n(t, e, r);
})), v$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t) => n(e, t, !0);
})), y$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1();
	t.exports = (e, t, r) => {
		let i = new n(e, r), a = new n(t, r);
		return i.compare(a) || i.compareBuild(a);
	};
})), b$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = y$2();
	t.exports = (e, t) => e.sort((e, r) => n(e, r, t));
})), x$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = y$2();
	t.exports = (e, t) => e.sort((e, r) => n(r, e, t));
})), S$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t, r) => n(e, t, r) > 0;
})), C$3 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t, r) => n(e, t, r) < 0;
})), w$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t, r) => n(e, t, r) === 0;
})), T$1 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t, r) => n(e, t, r) !== 0;
})), E$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t, r) => n(e, t, r) >= 0;
})), D$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = g$1();
	t.exports = (e, t, r) => n(e, t, r) <= 0;
})), O$3 = /* @__PURE__ */ c$4(((e, t) => {
	let n = w$2(), r = T$1(), i = S$2(), a = E$2(), o = C$3(), s = D$2();
	t.exports = (e, t, c, l) => {
		switch (t) {
			case `===`: return typeof e == `object` && (e = e.version), typeof c == `object` && (c = c.version), e === c;
			case `!==`: return typeof e == `object` && (e = e.version), typeof c == `object` && (c = c.version), e !== c;
			case ``:
			case `=`:
			case `==`: return n(e, c, l);
			case `!=`: return r(e, c, l);
			case `>`: return i(e, c, l);
			case `>=`: return a(e, c, l);
			case `<`: return o(e, c, l);
			case `<=`: return s(e, c, l);
			default: throw TypeError(`Invalid operator: ${t}`);
		}
	};
})), k$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1(), i = s(), { safeRe: a, t: c } = r$1();
	t.exports = (e, t) => {
		if (e instanceof n) return e;
		if (typeof e == `number` && (e = String(e)), typeof e != `string`) return null;
		t ||= {};
		let r = null;
		if (!t.rtl) r = e.match(t.includePrerelease ? a[c.COERCEFULL] : a[c.COERCE]);
		else {
			let n = t.includePrerelease ? a[c.COERCERTLFULL] : a[c.COERCERTL], i;
			for (; (i = n.exec(e)) && (!r || r.index + r[0].length !== e.length);) r && i.index + i[0].length === r.index + r[0].length || (r = i), n.lastIndex = i.index + i[1].length + i[2].length;
			n.lastIndex = -1;
		}
		if (r === null) return null;
		let o = r[2], s = r[3] || `0`, l = r[4] || `0`, u = t.includePrerelease && r[5] ? `-${r[5]}` : ``, d = t.includePrerelease && r[6] ? `+${r[6]}` : ``;
		return i(`${o}.${s}.${l}${u}${d}`, t);
	};
})), A$3 = /* @__PURE__ */ c$4(((e, n) => {
	let r = s(), i = t(), a = o$1(), c = (e, t, n) => {
		if (!i.RELEASE_TYPES.includes(t)) return null;
		let r = l(e, n);
		return r && u(r, t);
	}, l = (e, t) => {
		let n = e instanceof a ? e.version : e;
		return r(n, t);
	}, u = (e, t) => {
		if (d(t)) return e.version;
		switch (e.prerelease = [], t) {
			case `major`:
				e.minor = 0, e.patch = 0;
				break;
			case `minor`: e.patch = 0;
		}
		return e.format();
	}, d = (e) => e.startsWith(`pre`);
	n.exports = c;
})), j$3 = /* @__PURE__ */ c$4(((e, t) => {
	t.exports = class {
		constructor() {
			this.max = 1e3, this.map = /* @__PURE__ */ new Map();
		}
		get(e) {
			let t = this.map.get(e);
			if (t !== void 0) return this.map.delete(e), this.map.set(e, t), t;
		}
		delete(e) {
			return this.map.delete(e);
		}
		set(e, t) {
			if (!this.delete(e) && t !== void 0) {
				if (this.map.size >= this.max) {
					let e = this.map.keys().next().value;
					this.delete(e);
				}
				this.map.set(e, t);
			}
			return this;
		}
	};
})), M$3 = /* @__PURE__ */ c$4(((e, n) => {
	let { MAX_LENGTH: r, MAX_SAFE_BUILD_LENGTH: i, WHITESPACE_CHARACTERS: a } = t(), o = /* @__PURE__ */ new Uint8Array(65536);
	for (let e of a) o[e.charCodeAt(0)] = 1;
	let s = (e) => e !== void 0 && o[e.charCodeAt(0)] === 1, c = (e) => e === `v` || e === `=` || s(e), l = (e) => e !== void 0 && e >= `0` && e <= `9`, u = (e) => e !== void 0 && (e >= `a` && e <= `z` || e >= `A` && e <= `Z`), d = (e) => l(e) || u(e) || e === `-`, f = (e) => l(e) || e === `x` || e === `X` || e === `*`, p = (e, t, n, r) => {
		if (!l(e[t])) return t;
		if (t >= r.start && t < r.end) return Math.min(t + n, r.end);
		if (t >= r.previousStart && t < r.previousEnd) return Math.min(t + n, r.previousEnd);
		let i = t + 1;
		for (; l(e[i]);) i++;
		return r.previousStart = r.start, r.previousEnd = r.end, r.start = t, r.end = i, Math.min(t + n, i);
	}, m = (e, t, n, i) => !n && e[t] === `0` ? t + 1 : p(e, t, n ? r : r + 1, i), h = (e, t, n, a) => {
		let o = p(e, t, r, a);
		if (u(e[o]) || e[o] === `-`) {
			let t = o + 1, n = t + i;
			for (; t < n && d(e[t]);) t++;
			return t;
		}
		return m(e, t, n, a);
	}, g = (e, t, n, r) => {
		let i = e[t] === `-`;
		if (!n && !i) return t;
		let a = t + +!!i, o = h(e, a, n, r);
		if (o === a) {
			if (!n || !i) return t;
			o = h(e, t, n, r);
		}
		for (; e[o] === `.`;) {
			let t = h(e, o + 1, n, r);
			if (t === o + 1) break;
			o = t;
		}
		return o;
	}, _ = (e, t) => {
		let n = t;
		for (; n - t < i && d(e[n]);) n++;
		return n;
	}, v = (e, t) => {
		if (e[t] !== `+`) return t;
		let n = _(e, t + 1);
		if (n === t + 1) return t;
		for (; e[n] === `.`;) {
			let t = _(e, n + 1);
			if (t === n + 1) break;
			n = t;
		}
		return n;
	}, y = (e, t, n) => {
		let r = t;
		for (let i = 0; i < 3; i++) {
			let a = m(e, r, !0, n);
			if (a === r) return t;
			if (r = a, i < 2) {
				if (e[r] !== `.`) return t;
				r++;
			}
		}
		let i = g(e, r, !0, n);
		return v(e, i);
	}, b = (e, t, n) => l(e[t]) ? m(e, t, !1, n) : f(e[t]) ? t + 1 : t, x = (e, t, n) => {
		let r = b(e, t, n);
		for (let t = 0; t < 2; t++) {
			if (e[r] !== `.`) return r;
			let t = b(e, r + 1, n);
			if (t === r + 1) return r;
			r = t;
		}
		let i = g(e, r, !1, n);
		return v(e, i);
	}, S = (e, t, n) => {
		let r = y(e, t, n);
		return r === t ? x(e, t, n) : r;
	}, C = (e, t) => {
		let n = t;
		return s(e[n]) && n++, (e[n] === `<` || e[n] === `>`) && n++, e[n] === `=` && n++, s(e[n]) ? n : -1;
	};
	n.exports = (e) => {
		let t = ``, n = 0, r = 0, i = {
			start: -1,
			end: -1,
			previousStart: -1,
			previousEnd: -1
		};
		for (; r < e.length;) {
			let a = r;
			if (e[r] === `<` || e[r] === `>`) r++;
			else if (!c(e[r]) && !f(e[r])) {
				r++;
				continue;
			}
			for (; r < e.length && c(e[r]);) r++;
			if (!f(e[r])) continue;
			let o = C(e, a);
			o !== -1 && (t += e.slice(n, o), n = o + 1), r = S(e, r, i);
		}
		return t + e.slice(n);
	};
})), N$3 = /* @__PURE__ */ c$4(((e, a) => {
	let s = /\s+/g;
	a.exports = class e {
		constructor(t, n) {
			if (n = l(n), t instanceof e) return t.loose === !!n.loose && t.includePrerelease === !!n.includePrerelease ? t : new e(t.raw, n);
			if (t instanceof u) return this.raw = t.value, this.set = [[t]], this.formatted = void 0, this;
			if (this.options = n, this.loose = !!n.loose, this.includePrerelease = !!n.includePrerelease, this.raw = t.trim().replace(s, ` `), this.set = this.raw.split(`||`).map((e) => this.parseRange(e.trim())).filter((e) => e.length), !this.set.length) throw TypeError(`Invalid SemVer Range: ${this.raw}`);
			if (this.set.length > 1) {
				let e = this.set[0];
				if (this.set = this.set.filter((e) => !S(e[0])), this.set.length === 0) this.set = [e];
				else if (this.set.length > 1) {
					for (let e of this.set) if (e.length === 1 && C(e[0])) {
						this.set = [e];
						break;
					}
				}
			}
			this.formatted = void 0;
		}
		get range() {
			if (this.formatted === void 0) {
				this.formatted = ``;
				for (let e = 0; e < this.set.length; e++) {
					e > 0 && (this.formatted += `||`);
					let t = this.set[e];
					for (let e = 0; e < t.length; e++) e > 0 && (this.formatted += ` `), this.formatted += t[e].toString().trim();
				}
			}
			return this.formatted;
		}
		format() {
			return this.range;
		}
		toString() {
			return this.range;
		}
		parseRange(e) {
			e = e.replace(x, ``);
			let t = ((this.options.includePrerelease && y) | (this.options.loose && b)) + `:` + e, n = c.get(t);
			if (n) return n;
			let r = this.options.loose, i = r ? m[g.HYPHENRANGELOOSE] : m[g.HYPHENRANGE];
			e = e.replace(i, R(this.options.includePrerelease)), d(`hyphen replace`, e), e = p(e), d(`comparator trim`, e), e = e.replace(m[g.TILDETRIM], _), d(`tilde trim`, e), e = e.replace(m[g.CARETTRIM], v), d(`caret trim`, e);
			let a = e.split(` `).map((e) => T(e, this.options)).join(` `).split(/\s+/).map((e) => L(e, this.options));
			r && (a = a.filter((e) => (d(`loose invalid filter`, e, this.options), !!e.match(m[g.COMPARATORLOOSE])))), d(`range list`, a);
			let o = /* @__PURE__ */ new Map(), s = a.map((e) => new u(e, this.options));
			for (let e of s) {
				if (S(e)) return [e];
				o.set(e.value, e);
			}
			o.size > 1 && o.has(``) && o.delete(``);
			let l = [...o.values()];
			return c.set(t, l), l;
		}
		intersects(t, n) {
			if (!(t instanceof e)) throw TypeError(`a Range is required`);
			return this.set.some((e) => w(e, n) && t.set.some((t) => w(t, n) && e.every((e) => t.every((t) => e.intersects(t, n)))));
		}
		test(e) {
			if (!e) return !1;
			if (typeof e == `string`) try {
				e = new f(e, this.options);
			} catch {
				return !1;
			}
			for (let t = 0; t < this.set.length; t++) if (z(this.set[t], e, this.options)) return !0;
			return !1;
		}
	};
	let c = new (j$3())(), l = i(), u = P$4(), d = n$1(), f = o$1(), p = M$3(), { safeRe: m, src: h, t: g, tildeTrimReplace: _, caretTrimReplace: v } = r$1(), { FLAG_INCLUDE_PRERELEASE: y, FLAG_LOOSE: b } = t(), x = new RegExp(h[g.BUILD], `g`), S = (e) => e.value === `<0.0.0-0`, C = (e) => e.value === ``, w = (e, t) => {
		let n = !0, r = e.slice(), i = r.pop();
		for (; n && r.length;) n = r.every((e) => i.intersects(e, t)), i = r.pop();
		return n;
	}, T = (e, t) => (e = e.replace(m[g.BUILD], ``), d(`comp`, e, t), e = k(e, t), d(`caret`, e), e = D(e, t), d(`tildes`, e), e = N(e, t), d(`xrange`, e), e = I(e, t), d(`stars`, e), e), E = (e) => !e || e.toLowerCase() === `x` || e === `*`, D = (e, t) => e.trim().split(/\s+/).map((e) => O(e, t)).join(` `), O = (e, t) => {
		let n = t.loose ? m[g.TILDELOOSE] : m[g.TILDE], r = t.includePrerelease ? `-0` : ``;
		return e.replace(n, (t, n, i, a, o) => {
			d(`tilde`, e, t, n, i, a, o);
			let s;
			return E(n) ? s = `` : E(i) ? s = `>=${n}.0.0${r} <${+n + 1}.0.0-0` : E(a) ? s = `>=${n}.${i}.0${r} <${n}.${+i + 1}.0-0` : o ? (d(`replaceTilde pr`, o), s = `>=${n}.${i}.${a}-${o} <${n}.${+i + 1}.0-0`) : s = `>=${n}.${i}.${a} <${n}.${+i + 1}.0-0`, d(`tilde return`, s), s;
		});
	}, k = (e, t) => e.trim().split(/\s+/).map((e) => A(e, t)).join(` `), A = (e, t) => {
		d(`caret`, e, t);
		let n = t.loose ? m[g.CARETLOOSE] : m[g.CARET], r = t.includePrerelease ? `-0` : ``;
		return e.replace(n, (t, n, i, a, o) => {
			d(`caret`, e, t, n, i, a, o);
			let s;
			return E(n) ? s = `` : E(i) ? s = `>=${n}.0.0${r} <${+n + 1}.0.0-0` : E(a) ? s = n === `0` ? `>=${n}.${i}.0${r} <${n}.${+i + 1}.0-0` : `>=${n}.${i}.0${r} <${+n + 1}.0.0-0` : o ? (d(`replaceCaret pr`, o), s = n === `0` ? i === `0` ? `>=${n}.${i}.${a}-${o} <${n}.${i}.${+a + 1}-0` : `>=${n}.${i}.${a}-${o} <${n}.${+i + 1}.0-0` : `>=${n}.${i}.${a}-${o} <${+n + 1}.0.0-0`) : (d(`no pr`), s = n === `0` ? i === `0` ? `>=${n}.${i}.${a} <${n}.${i}.${+a + 1}-0` : `>=${n}.${i}.${a} <${n}.${+i + 1}.0-0` : `>=${n}.${i}.${a} <${+n + 1}.0.0-0`), d(`caret return`, s), s;
		});
	}, N = (e, t) => (d(`replaceXRanges`, e, t), e.split(/\s+/).map((e) => F(e, t)).join(` `)), F = (e, t) => {
		e = e.trim();
		let n = t.loose ? m[g.XRANGELOOSE] : m[g.XRANGE];
		return e.replace(n, (n, r, i, a, o, s) => {
			if (d(`xRange`, e, n, r, i, a, o, s), ((e, t, n) => E(e) && !E(t) || E(t) && n && !E(n))(i, a, o)) return e;
			let c = E(i), l = c || E(a), u = l || E(o);
			return r === `=` && u && (r = ``), s = t.includePrerelease ? `-0` : ``, c ? n = r === `>` || r === `<` ? `<0.0.0-0` : `*` : r && u ? (l && (a = 0), o = 0, r === `>` ? (r = `>=`, l ? (i = +i + 1, o = a = 0) : (a = +a + 1, o = 0)) : r === `<=` && (r = `<`, l ? i = +i + 1 : a = +a + 1), r === `<` && (s = `-0`), n = `${r + i}.${a}.${o}${s}`) : l ? n = `>=${i}.0.0${s} <${+i + 1}.0.0-0` : u && (n = `>=${i}.${a}.0${s} <${i}.${+a + 1}.0-0`), d(`xRange return`, n), n;
		});
	}, I = (e, t) => (d(`replaceStars`, e, t), e.trim().replace(m[g.STAR], ``)), L = (e, t) => (d(`replaceGTE0`, e, t), e.trim().replace(m[t.includePrerelease ? g.GTE0PRE : g.GTE0], ``)), R = (e) => (t, n, r, i, a, o, s, c, l, u, d, f) => (n = E(r) ? `` : E(i) ? `>=${r}.0.0${e ? `-0` : ``}` : E(a) ? `>=${r}.${i}.0${e ? `-0` : ``}` : o ? `>=${n}` : `>=${n}${e ? `-0` : ``}`, c = E(l) ? `` : E(u) ? `<${+l + 1}.0.0-0` : E(d) ? `<${l}.${+u + 1}.0-0` : f ? `<=${l}.${u}.${d}-${f}` : e ? `<${l}.${u}.${+d + 1}-0` : `<=${c}`, `${n} ${c}`.trim()), z = (e, t, n) => {
		for (let n = 0; n < e.length; n++) if (!e[n].test(t)) return !1;
		if (t.prerelease.length && !n.includePrerelease) {
			for (let n = 0; n < e.length; n++) if (d(e[n].semver), e[n].semver !== u.ANY && e[n].semver.prerelease.length > 0) {
				let r = e[n].semver;
				if (r.major === t.major && r.minor === t.minor && r.patch === t.patch) return !0;
			}
			return !1;
		}
		return !0;
	};
})), P$4 = /* @__PURE__ */ c$4(((e, t) => {
	let a = Symbol(`SemVer ANY`);
	t.exports = class e {
		static get ANY() {
			return a;
		}
		constructor(t, n) {
			if (n = s(n), t instanceof e) {
				if (t.loose === !!n.loose) return t;
				t = t.value;
			}
			t = t.trim().split(/\s+/).join(` `), d(`comparator`, t, n), this.options = n, this.loose = !!n.loose, this.parse(t), this.value = this.semver === a ? `` : this.operator + this.semver.version, d(`comp`, this);
		}
		parse(e) {
			let t = this.options.loose ? c[l.COMPARATORLOOSE] : c[l.COMPARATOR], n = e.match(t);
			if (!n) throw TypeError(`Invalid comparator: ${e}`);
			this.operator = n[1] === void 0 ? `` : n[1], this.operator === `=` && (this.operator = ``), this.semver = n[2] ? new f(n[2], this.options.loose) : a;
		}
		toString() {
			return this.value;
		}
		test(e) {
			if (d(`Comparator.test`, e, this.options.loose), this.semver === a || e === a) return !0;
			if (typeof e == `string`) try {
				e = new f(e, this.options);
			} catch {
				return !1;
			}
			return u(e, this.operator, this.semver, this.options);
		}
		intersects(t, n) {
			if (!(t instanceof e)) throw TypeError(`a Comparator is required`);
			return this.operator === `` ? this.value === `` || new p(t.value, n).test(this.value) : t.operator === `` ? t.value === `` || new p(this.value, n).test(t.semver) : (n = s(n)).includePrerelease && (this.value === `<0.0.0-0` || t.value === `<0.0.0-0`) || !n.includePrerelease && (this.value.startsWith(`<0.0.0`) || t.value.startsWith(`<0.0.0`)) ? !1 : !!(this.operator.startsWith(`>`) && t.operator.startsWith(`>`) || this.operator.startsWith(`<`) && t.operator.startsWith(`<`) || this.semver.version === t.semver.version && this.operator.includes(`=`) && t.operator.includes(`=`) || u(this.semver, `<`, t.semver, n) && this.operator.startsWith(`>`) && t.operator.startsWith(`<`) || u(this.semver, `>`, t.semver, n) && this.operator.startsWith(`<`) && t.operator.startsWith(`>`));
		}
	};
	let s = i(), { safeRe: c, t: l } = r$1(), u = O$3(), d = n$1(), f = o$1(), p = N$3();
})), F$3 = /* @__PURE__ */ c$4(((e, t) => {
	let n = N$3();
	t.exports = (e, t, r) => {
		try {
			t = new n(t, r);
		} catch {
			return !1;
		}
		return t.test(e);
	};
})), I$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = N$3();
	t.exports = (e, t) => new n(e, t).set.map((e) => e.map((e) => e.value).join(` `).trim().split(` `));
})), L$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1(), r = N$3();
	t.exports = (e, t, i) => {
		let a = null, o = null, s = null;
		try {
			s = new r(t, i);
		} catch {
			return null;
		}
		return e.forEach((e) => {
			s.test(e) && (a && o.compare(e) !== -1 || (a = e, o = new n(a, i)));
		}), a;
	};
})), R$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1(), r = N$3();
	t.exports = (e, t, i) => {
		let a = null, o = null, s = null;
		try {
			s = new r(t, i);
		} catch {
			return null;
		}
		return e.forEach((e) => {
			s.test(e) && (a && o.compare(e) !== 1 || (a = e, o = new n(a, i)));
		}), a;
	};
})), z$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1(), r = N$3(), i = S$2();
	t.exports = (e, t) => {
		e = new r(e, t);
		let a = new n(`0.0.0`);
		if (e.test(a) || (a = new n(`0.0.0-0`), e.test(a))) return a;
		a = null;
		for (let t = 0; t < e.set.length; ++t) {
			let r = e.set[t], o = null;
			r.forEach((e) => {
				let t = new n(e.semver.version);
				switch (e.operator) {
					case `>`: t.prerelease.length === 0 ? t.patch++ : t.prerelease.push(0), t.raw = t.format();
					case ``:
					case `>=`:
						(!o || i(t, o)) && (o = t);
						break;
					case `<`:
					case `<=`: break;
					/* istanbul ignore next */
					default: throw Error(`Unexpected operation: ${e.operator}`);
				}
			}), o && (!a || i(a, o)) && (a = o);
		}
		return a && e.test(a) ? a : null;
	};
})), B$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = N$3();
	t.exports = (e, t) => {
		try {
			return new n(e, t).range || `*`;
		} catch {
			return null;
		}
	};
})), V$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = o$1(), r = P$4(), { ANY: i } = r, a = N$3(), s = F$3(), c = S$2(), l = C$3(), u = D$2(), d = E$2();
	t.exports = (e, t, o, f) => {
		e = new n(e, f), t = new a(t, f);
		let p, m, h, g, _;
		switch (o) {
			case `>`:
				p = c, m = u, h = l, g = `>`, _ = `>=`;
				break;
			case `<`:
				p = l, m = d, h = c, g = `<`, _ = `<=`;
				break;
			default: throw TypeError(`Must provide a hilo val of "<" or ">"`);
		}
		if (s(e, t, f)) return !1;
		for (let n = 0; n < t.set.length; ++n) {
			let a = t.set[n], o = null, s = null;
			if (a.forEach((e) => {
				e.semver === i && (e = new r(`>=0.0.0`)), o ||= e, s ||= e, p(e.semver, o.semver, f) ? o = e : h(e.semver, s.semver, f) && (s = e);
			}), o.operator === g || o.operator === _ || (!s.operator || s.operator === g) && m(e, s.semver) || s.operator === _ && h(e, s.semver)) return !1;
		}
		return !0;
	};
})), H$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = V$4();
	t.exports = (e, t, r) => n(e, t, `>`, r);
})), U$4 = /* @__PURE__ */ c$4(((e, t) => {
	let n = V$4();
	t.exports = (e, t, r) => n(e, t, `<`, r);
})), W$3 = /* @__PURE__ */ c$4(((e, t) => {
	let n = N$3();
	t.exports = (e, t, r) => (e = new n(e, r), t = new n(t, r), e.intersects(t, r));
})), G$2 = /* @__PURE__ */ c$4(((e, t) => {
	let n = F$3(), r = g$1();
	t.exports = (e, t, i) => {
		let a = [], o = null, s = null, c = e.sort((e, t) => r(e, t, i));
		for (let e of c) n(e, t, i) ? (s = e, o ||= e) : (s && a.push([o, s]), o = s = null);
		o && a.push([o, null]);
		let l = [];
		for (let [e, t] of a) e === t ? l.push(e) : !t && e === c[0] ? l.push(`*`) : t ? e === c[0] ? l.push(`<=${t}`) : l.push(`${e} - ${t}`) : l.push(`>=${e}`);
		let u = l.join(` || `), d = typeof t.raw == `string` ? t.raw : String(t);
		return u.length < d.length ? u : t;
	};
})), K$3 = /* @__PURE__ */ c$4(((e, t) => {
	let n = N$3(), r = P$4(), { ANY: i } = r, a = F$3(), o = g$1(), s = (e, t, r = {}) => {
		if (e === t) return !0;
		e = new n(e, r), t = new n(t, r);
		let i = !1;
		e: for (let n of e.set) {
			for (let e of t.set) {
				let t = u(n, e, r);
				if (i ||= t !== null, t) continue e;
			}
			if (i) return !1;
		}
		return !0;
	}, c = [new r(`>=0.0.0-0`)], l = [new r(`>=0.0.0`)], u = (e, t, n) => {
		if (e === t) return !0;
		if (e.length === 1 && e[0].semver === i) {
			if (t.length === 1 && t[0].semver === i) return !0;
			e = n.includePrerelease ? c : l;
		}
		if (t.length === 1 && t[0].semver === i) {
			if (n.includePrerelease) return !0;
			t = l;
		}
		let r = /* @__PURE__ */ new Set(), s, u, p;
		for (let t of e) t.operator === `>` || t.operator === `>=` ? s = d(s, t, n) : t.operator === `<` || t.operator === `<=` ? u = f(u, t, n) : r.add(t.semver);
		if (r.size > 1 || s && u && ((p = o(s.semver, u.semver, n)) > 0 || p === 0 && (s.operator !== `>=` || u.operator !== `<=`))) return null;
		for (let e of r) {
			if (s && !a(e, String(s), n) || u && !a(e, String(u), n)) return null;
			for (let r of t) if (!a(e, String(r), n)) return !1;
			return !0;
		}
		let m, h, g, _, v = u && !n.includePrerelease && u.semver.prerelease.length ? u.semver : !1, y = s && !n.includePrerelease && s.semver.prerelease.length ? s.semver : !1;
		v && v.prerelease.length === 1 && u.operator === `<` && v.prerelease[0] === 0 && (v = !1);
		for (let e of t) {
			if (_ = _ || e.operator === `>` || e.operator === `>=`, g = g || e.operator === `<` || e.operator === `<=`, s) {
				if (y && e.semver.prerelease && e.semver.prerelease.length && e.semver.major === y.major && e.semver.minor === y.minor && e.semver.patch === y.patch && (y = !1), e.operator === `>` || e.operator === `>=`) {
					if ((m = d(s, e, n)) === e && m !== s) return !1;
				} else if (s.operator === `>=` && !e.test(s.semver)) return !1;
			}
			if (u) {
				if (v && e.semver.prerelease && e.semver.prerelease.length && e.semver.major === v.major && e.semver.minor === v.minor && e.semver.patch === v.patch && (v = !1), e.operator === `<` || e.operator === `<=`) {
					if ((h = f(u, e, n)) === e && h !== u) return !1;
				} else if (u.operator === `<=` && !e.test(u.semver)) return !1;
			}
			if (!e.operator && (u || s) && p !== 0) return !1;
		}
		return !(s && g && !u && p !== 0 || u && _ && !s && p !== 0 || y || v);
	}, d = (e, t, n) => {
		if (!e) return t;
		let r = o(e.semver, t.semver, n);
		return r > 0 ? e : r < 0 || t.operator === `>` && e.operator === `>=` ? t : e;
	}, f = (e, t, n) => {
		if (!e) return t;
		let r = o(e.semver, t.semver, n);
		return r < 0 ? e : r > 0 || t.operator === `<` && e.operator === `<=` ? t : e;
	};
	t.exports = s;
})), q$1 = /* @__PURE__ */ c$4(((e, n) => {
	let i = r$1(), j = t(), M = o$1(), q = a$1();
	n.exports = {
		parse: s(),
		valid: c$1(),
		clean: l$2(),
		inc: u$2(),
		diff: d$1(),
		major: f$1(),
		minor: p$1(),
		patch: m$2(),
		prerelease: h$1(),
		compare: g$1(),
		rcompare: _$2(),
		compareLoose: v$2(),
		compareBuild: y$2(),
		sort: b$2(),
		rsort: x$2(),
		gt: S$2(),
		lt: C$3(),
		eq: w$2(),
		neq: T$1(),
		gte: E$2(),
		lte: D$2(),
		cmp: O$3(),
		coerce: k$4(),
		truncate: A$3(),
		Comparator: P$4(),
		Range: N$3(),
		satisfies: F$3(),
		toComparators: I$4(),
		maxSatisfying: L$4(),
		minSatisfying: R$4(),
		minVersion: z$4(),
		validRange: B$2(),
		outside: V$4(),
		gtr: H$4(),
		ltr: U$4(),
		intersects: W$3(),
		simplifyRange: G$2(),
		subset: K$3(),
		SemVer: M,
		re: i.re,
		src: i.src,
		tokens: i.t,
		SEMVER_SPEC_VERSION: j.SEMVER_SPEC_VERSION,
		RELEASE_TYPES: j.RELEASE_TYPES,
		compareIdentifiers: q.compareIdentifiers,
		rcompareIdentifiers: q.rcompareIdentifiers
	};
}));
function e(e, t, n) {
	let r = Symbol.for(`${e}/v${t}`), i = globalThis, a = i[r];
	if (a !== void 0) return a;
	let o = n();
	return i[r] = o, o;
}
function re(e, t) {
	if (typeof t != `string`) return null;
	let [n, r, ...i] = t.split(`//`);
	if (n !== e || !r || i.length === 0) return null;
	let a = i.join(`//`), o = a.split(`/`).at(-1) ?? ``, s = ``;
	return s = r.startsWith(`./`) ? r.split(`/`).at(-1) ?? `` : (r.split(`@`).slice(0, -1).join(`@`) || r.split(`@`)[0])?.split(`/`).at(-1) ?? ``, [`default`, `__default`].includes(o) && s && (o = s), {
		shortName: o,
		moduleSpecifier: r,
		functionName: a
	};
}
function ie$1(e) {
	return re(`workflow`, e);
}
function ae(e) {
	return re(`step`, e);
}
function oe(e) {
	return de(ae(e), e);
}
function se(e) {
	return de(ie$1(e), e);
}
function n(e) {
	return ie$1(e)?.shortName ?? ue(`workflow`, e) ?? e;
}
function r(e) {
	return ae(e)?.shortName ?? ue(`step`, e) ?? e;
}
function ue(e, t) {
	if (!t.startsWith(`${e}--`)) return null;
	let n = t.split(`--`).filter(Boolean), r = n.at(-1)?.split(`-`).filter(Boolean).at(-1) ?? ``;
	if ([`default`, `__default`].includes(r)) {
		let t = n.at(-2)?.split(`-`).filter(Boolean).at(-1);
		t && t !== e && (r = t);
	}
	return r || null;
}
function de(e, t) {
	return e ? `${e.shortName} (${e.moduleSpecifier})` : t;
}
const fe = 2 ** 32 - 1, pe = fe - 1;
var me = class extends Error {
	constructor(e, t, n, r) {
		super(e), this.name = `DevalueError`, this.path = t.join(``), this.value = n, this.root = r;
	}
};
const he = Symbol(), ge = /* @__PURE__ */ Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`), _e = /["<\\\u0000-\u001f\u2028\u2029]/, et = /[\ud800-\udfff]/, tt = typeof String.prototype.isWellFormed == `function` ? (e) => e.isWellFormed() : (e) => !et.test(e), nt = /[<\u2028\u2029]/g, rt = {
	"<": `\\u003C`,
	"\u2028": `\\u2028`,
	"\u2029": `\\u2029`
};
function it$1(e) {
	return rt[e];
}
function _$1(e) {
	return !_e.test(e) && tt(e) ? `"${e}"` : JSON.stringify(e).replace(nt, it$1);
}
const at = /* @__PURE__ */ new Map();
function ot$1(e) {
	if (e.length > 64) return _$1(e);
	let t = at.get(e);
	return t === void 0 && (at.size >= 1024 && at.clear(), t = _$1(e), at.set(e, t)), t;
}
const st$1 = /^[a-zA-Z_$][a-zA-Z_$0-9]*$/;
function ct$1(e) {
	return st$1.test(e) ? `.` + e : `[` + JSON.stringify(e) + `]`;
}
function lt(e) {
	return !(!Number.isInteger(e) || e < 0 || e > pe);
}
function ut$1(e) {
	if (e.length === 0 || e.length > 1 && e.charCodeAt(0) === 48) return !1;
	for (let t = 0; t < e.length; t++) {
		let n = e.charCodeAt(t);
		if (n < 48 || n > 57) return !1;
	}
	return lt(+e);
}
function dt$1(e) {
	for (var t = e.length - 1; t >= 0 && !ut$1(e[t]); t--);
	return t + 1;
}
function ft(e) {
	return e.slice(0, dt$1(e));
}
const pt = typeof Uint8Array.fromBase64 == `function`, mt = typeof process == `object` && process.versions?.node !== void 0, ht = pt ? function(e) {
	return new Uint8Array(e).toBase64();
} : mt ? function(e) {
	return Buffer.from(e).toString(`base64`);
} : function(e) {
	let t = new Uint8Array(e), n = ``;
	for (let e = 0; e < t.length; e += 32768) {
		let r = t.subarray(e, e + 32768);
		n += String.fromCharCode.apply(null, r);
	}
	return btoa(n);
}, gt = pt ? function(e) {
	return Uint8Array.fromBase64(e).buffer;
} : mt ? function(e) {
	return Uint8Array.from(Buffer.from(e, `base64`)).buffer;
} : function(e) {
	let t = atob(e), n = t.length, r = new Uint8Array(n);
	for (let e = 0; e < n; e++) r[e] = t.charCodeAt(e);
	return r.buffer;
};
function _t(e, t) {
	if (!t) return e;
	let n = {};
	for (let r of Object.keys(e)) n[r] = t[r] ?? e[r];
	return n;
}
const en$1 = /* @__PURE__ */ Object.freeze({ kind: `not-plain` }), tn$1 = /* @__PURE__ */ Object.freeze({ kind: `symbol-keys` }), nn$1 = /* @__PURE__ */ Object.freeze({
	identify: (e) => e,
	typeOf: (e) => e === null ? `null` : typeof e,
	toPrimitive: (e) => e,
	tagOf: (e) => function(e) {
		return Object.prototype.toString.call(e).slice(8, -1);
	}(e),
	isThenable: (e) => typeof e.then == `function`,
	toPromise: (e) => Promise.resolve(e),
	unbox: (e) => e.valueOf(),
	toISOString: (e) => isNaN(e.getDate()) ? `` : e.toISOString(),
	toStringValue: (e) => e.toString(),
	regExpInfo: (e) => ({
		source: e.source,
		flags: e.flags
	}),
	valuesOf: (e) => e,
	entriesOf: (e) => e,
	viewInfo: (e) => (function(e) {
		return typeof Buffer < `u` && Buffer.isBuffer(e);
	}(e) && (e = new Uint8Array(e)), {
		buffer: e.buffer,
		byteOffset: e.byteOffset,
		byteLength: e.byteLength,
		length: e.length,
		bufferByteLength: e.buffer.byteLength
	}),
	toArrayBuffer: (e) => e,
	lengthOf: (e) => e.length,
	hasOwn: (e, t) => Object.hasOwn(e, t),
	indicesOf: (e) => function(e) {
		let t = Object.keys(e);
		return t.length = dt$1(t), t;
	}(e),
	shapeOf: (e) => function(e) {
		let t = Object.getPrototypeOf(e);
		return t === Object.prototype || t === null || Object.getPrototypeOf(t) === null || Object.getOwnPropertyNames(t).sort().join(`\0`) === ge;
	}(e) ? function(e) {
		let t = Object.getOwnPropertySymbols(e);
		return t.length === 0 ? t : t.filter((t) => Object.getOwnPropertyDescriptor(e, t)?.enumerable);
	}(e).length > 0 ? tn$1 : {
		kind: Object.getPrototypeOf(e) === null ? `null-proto` : `plain`,
		keys: Object.keys(e)
	} : en$1,
	get: (e, t) => e[t]
}), rn$1 = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, `byteLength`)?.get, an$1 = typeof SharedArrayBuffer > `u` ? void 0 : Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, `byteLength`)?.get, on$1 = /* @__PURE__ */ Object.freeze({
	fromPrimitive: (e) => e,
	fromISOString: (e) => new Date(e),
	fromStringValue: (e, t) => e === `URL` ? new URL(t) : e === `URLSearchParams` ? new URLSearchParams(t) : Temporal[e.slice(9)].from(t),
	fromArrayBuffer: (e) => e,
	fromRegExpInfo: (e, t) => new RegExp(e, t),
	fromViewInfo: (e, t, n, r) => {
		try {
			rn$1.call(t);
		} catch (e) {
			if (!an$1) throw e;
			an$1.call(t);
		}
		let i = globalThis[e];
		return n === void 0 ? new i(t) : new i(t, n, r);
	},
	box: (e) => Object(e),
	createArray: (e) => Array(e),
	createSparseArray: (e) => {
		let t = [];
		return t[pe] = void 0, delete t[pe], t.length = e, t;
	},
	createObject: () => ({}),
	createNullPrototypeObject: () => Object.create(null),
	createSet: () => /* @__PURE__ */ new Set(),
	createMap: () => /* @__PURE__ */ new Map(),
	set: (e, t, n) => {
		e[t] = n;
	},
	addValue: (e, t) => {
		e.add(t);
	},
	addEntry: (e, t, n) => {
		e.set(t, n);
	}
});
function v$1() {
	throw Error(`Invalid input`);
}
function sn$1(e, t, n) {
	return cn$1(JSON.parse(e), t, n);
}
function cn$1(e, t, n) {
	let r = _t(on$1, n?.operations);
	if (typeof e == `number`) return c(e, !0);
	Array.isArray(e) && e.length !== 0 || v$1();
	let i = e, a = Array(i.length), o = null;
	function s(e) {
		return (!lt(e) || e >= i.length) && v$1(), i[e];
	}
	function c(e, n = !1) {
		if (e === -1) return r.fromPrimitive(void 0);
		if (e === -3) return r.fromPrimitive(NaN);
		if (e === -4) return r.fromPrimitive(1 / 0);
		if (e === -5) return r.fromPrimitive(-1 / 0);
		if (e === -6) return r.fromPrimitive(-0);
		if ((n || typeof e != `number`) && v$1(), e in a) return a[e];
		e >= i.length && v$1();
		let l = i[e];
		if (!l || typeof l != `object`) a[e] = r.fromPrimitive(l);
		else if (Array.isArray(l)) {
			if (typeof l[0] == `string`) {
				let n = l[0], u = t && Object.hasOwn(t, n) ? t[n] : void 0;
				if (u) {
					let t = l[1];
					if (typeof t != `number` && (t = i.push(l[1]) - 1), Object.hasOwn(a, t)) return a[e] = u(a[t]);
					if ((o ??= /* @__PURE__ */ new Set()).has(t)) throw Error(`Invalid circular reference`);
					return o.add(t), a[e] = u(c(t)), o.delete(t), a[e];
				}
				switch (n) {
					case `Date`:
						a[e] = r.fromISOString(l[1]);
						break;
					case `Set`:
						let t = r.createSet();
						a[e] = t;
						for (let e = 1; e < l.length; e += 1) r.addValue(t, c(l[e]));
						break;
					case `Map`:
						let i = r.createMap();
						a[e] = i;
						for (let e = 1; e < l.length; e += 2) r.addEntry(i, c(l[e]), c(l[e + 1]));
						break;
					case `RegExp`:
						a[e] = r.fromRegExpInfo(l[1], l[2]);
						break;
					case `Object`: {
						let t = l[1];
						if (t !== -3 && t !== -4 && t !== -5 && t !== -6) {
							let e = s(t), n = Array.isArray(e) && e[0] === `BigInt`;
							e !== void 0 && typeof e != `object` || n || v$1();
						}
						a[e] = r.box(c(t));
						break;
					}
					case `BigInt`:
						a[e] = r.fromPrimitive(BigInt(l[1]));
						break;
					case `null`:
						let o = r.createNullPrototypeObject();
						a[e] = o;
						for (let e = 1; e < l.length; e += 2) {
							let t = l[e];
							if (typeof t != `string`) throw Error(`Cannot parse an object with a non-string key`);
							if (t === `__proto__`) throw Error("Cannot parse an object with a `__proto__` property");
							r.set(o, t, c(l[e + 1]));
						}
						break;
					case `Int8Array`:
					case `Uint8Array`:
					case `Uint8ClampedArray`:
					case `Int16Array`:
					case `Uint16Array`:
					case `Float16Array`:
					case `Int32Array`:
					case `Uint32Array`:
					case `Float32Array`:
					case `Float64Array`:
					case `BigInt64Array`:
					case `BigUint64Array`:
					case `DataView`: {
						let t = l[1], i = s(t);
						Array.isArray(i) && i[0] === `ArrayBuffer` || v$1();
						let o = c(t);
						a[e] = r.fromViewInfo(n, o, l[2], l[3]);
						break;
					}
					case `ArrayBuffer`: {
						let t = l[1];
						if (typeof t != `string`) throw Error(`Invalid ArrayBuffer encoding`);
						a[e] = r.fromArrayBuffer(gt(t));
						break;
					}
					case `URL`:
					case `URLSearchParams`:
					case `Temporal.Duration`:
					case `Temporal.Instant`:
					case `Temporal.PlainDate`:
					case `Temporal.PlainTime`:
					case `Temporal.PlainDateTime`:
					case `Temporal.PlainMonthDay`:
					case `Temporal.PlainYearMonth`:
					case `Temporal.ZonedDateTime`:
						a[e] = r.fromStringValue(n, l[1]);
						break;
					default: throw Error(`Unknown type ${n}`);
				}
			} else if (l[0] === -7) {
				let t = l[1];
				(function(e) {
					return !(!Number.isInteger(e) || e < 0 || e > fe);
				})(t) || v$1();
				let n = r.createSparseArray(t);
				a[e] = n;
				for (let e = 2; e < l.length; e += 2) {
					let i = l[e];
					(!lt(i) || i >= t) && v$1(), r.set(n, i, c(l[e + 1]));
				}
			} else {
				let t = r.createArray(l.length);
				a[e] = t;
				for (let e = 0; e < l.length; e += 1) {
					let n = l[e];
					n !== -2 && r.set(t, e, c(n));
				}
			}
		} else {
			let t = r.createObject();
			a[e] = t;
			for (let e of Object.keys(l)) {
				if (e === `__proto__`) throw Error("Cannot parse an object with a `__proto__` property");
				r.set(t, e, c(l[e]));
			}
		}
		return a[e];
	}
	return c(0);
}
function ln$1(e, t, n) {
	let r = function(e, t, n, r) {
		let i = _t(nn$1, r?.operations), a = [], o = /* @__PURE__ */ new Map(), s = [];
		if (n) for (let e of Object.getOwnPropertyNames(n)) s.push({
			key: e,
			fn: n[e]
		});
		let c = [], l = 0;
		function u(e, n) {
			throw new me(e, function(e, t) {
				let n = [];
				for (let r = 0; r < e.length; r += 1) {
					let i = e[r];
					i === he ? n.push(`.get(${t(e[++r])})`) : typeof i == `number` ? n.push(`[${i}]`) : n.push(ct$1(i));
				}
				return n;
			}(c, (e) => {
				let t = i.typeOf(e);
				return t !== `object` && t !== `function` && t !== `symbol` ? un$1(i.toPrimitive(e)) : `...`;
			}), n, t);
		}
		function d(e, t) {
			let n = i.typeOf(e), r;
			if (n === `undefined`) return -1;
			if (n === `number`) {
				if (r = i.toPrimitive(e), Number.isNaN(r)) return -3;
				if (r === 1 / 0) return -4;
				if (r === -1 / 0) return -5;
				if (r === 0 && 1 / r < 0) return -6;
			}
			let f = i.identify(e);
			if (o.has(f)) return o.get(f);
			t ??= l++, o.set(f, t);
			for (let { key: n, fn: r } of s) {
				let i = r(e);
				if (i) return a[t] = `["${n}",${d(i)}]`, t;
			}
			n === `function` ? u(`Cannot stringify a function`, e) : n === `symbol` && u(`Cannot stringify a Symbol primitive`, e);
			let p = ``;
			if (n !== `object`) p = un$1(n === `number` ? r : i.toPrimitive(e));
			else if (i.isThenable(e)) {
				u(`Cannot stringify a Promise or thenable — use stringifyAsync instead`, e);
				let n = c.slice();
				(p = i.toPromise(e).then((e) => {
					c = n;
					let r = d(e, t);
					r < 0 && (a[t] = r);
				})).catch(() => {});
			} else {
				let t = i.tagOf(e);
				switch (t) {
					case `Number`:
					case `String`:
					case `Boolean`:
					case `BigInt`:
						p = `["Object",${d(i.unbox(e))}]`;
						break;
					case `Date`:
						p = `["Date","${i.toISOString(e)}"]`;
						break;
					case `URL`:
						p = `["URL",${_$1(i.toStringValue(e))}]`;
						break;
					case `URLSearchParams`:
						p = `["URLSearchParams",${_$1(i.toStringValue(e))}]`;
						break;
					case `RegExp`:
						let { source: n, flags: r } = i.regExpInfo(e);
						p = r ? `["RegExp",${_$1(n)},"${r}"]` : `["RegExp",${_$1(n)}]`;
						break;
					case `Array`: {
						let t = !1, n = i.lengthOf(e);
						p = `[`;
						for (let r = 0; r < n; r += 1) if (r > 0 && (p += `,`), i.hasOwn(e, r)) c.push(r), p += d(i.get(e, r)), c.pop();
						else if (t) p += -2;
						else {
							let r = i.indicesOf(e), a = r.length, o = String(n).length;
							if ((n - a) * 3 > 4 + o + a * (o + 1)) {
								p = `[-7,` + n;
								for (let t = 0; t < r.length; t++) {
									let n = r[t];
									c.push(+n), p += `,` + n + `,` + d(i.get(e, n)), c.pop();
								}
								break;
							}
							t = !0, p += -2;
						}
						p += `]`;
						break;
					}
					case `Set`:
						p = `["Set"`;
						for (let t of i.valuesOf(e)) p += `,${d(t)}`;
						p += `]`;
						break;
					case `Map`:
						p = `["Map"`;
						for (let [t, n] of i.entriesOf(e)) c.push(he, t), p += `,${d(t)},${d(n)}`, c.pop(), c.pop();
						p += `]`;
						break;
					case `Int8Array`:
					case `Uint8Array`:
					case `Uint8ClampedArray`:
					case `Int16Array`:
					case `Uint16Array`:
					case `Float16Array`:
					case `Int32Array`:
					case `Uint32Array`:
					case `Float32Array`:
					case `Float64Array`:
					case `BigInt64Array`:
					case `BigUint64Array`: {
						let n = i.viewInfo(e);
						p = `["` + t + `",` + d(n.buffer), n.byteLength !== n.bufferByteLength && (p += `,${n.byteOffset},${n.length}`), p += `]`;
						break;
					}
					case `DataView`: {
						let n = i.viewInfo(e);
						p = `["` + t + `",` + d(n.buffer), n.byteLength !== n.bufferByteLength && (p += `,${n.byteOffset},${n.byteLength}`), p += `]`;
						break;
					}
					case `ArrayBuffer`:
						p = `["ArrayBuffer","${ht(i.toArrayBuffer(e))}"]`;
						break;
					case `Temporal.Duration`:
					case `Temporal.Instant`:
					case `Temporal.PlainDate`:
					case `Temporal.PlainTime`:
					case `Temporal.PlainDateTime`:
					case `Temporal.PlainMonthDay`:
					case `Temporal.PlainYearMonth`:
					case `Temporal.ZonedDateTime`:
						p = `["${t}",${_$1(i.toStringValue(e))}]`;
						break;
					default: {
						let t = i.shapeOf(e);
						if (t.kind === `not-plain` && u(`Cannot stringify arbitrary non-POJOs`, e), t.kind === `symbol-keys` && u(`Cannot stringify POJOs with symbolic keys`, e), t.kind === `null-proto`) {
							p = `["null"`;
							for (let n of t.keys) n === `__proto__` && u(`Cannot stringify objects with __proto__ keys`, e), c.push(n), p += `,${ot$1(n)},${d(i.get(e, n))}`, c.pop();
							p += `]`;
						} else {
							p = `{`;
							let n = !1;
							for (let r of t.keys) r === `__proto__` && u(`Cannot stringify objects with __proto__ keys`, e), n && (p += `,`), n = !0, c.push(r), p += `${ot$1(r)}:${d(i.get(e, r))}`, c.pop();
							p += `}`;
						}
					}
				}
			}
			return a[t] = p, t;
		}
		let f = d(t);
		return f < 0 ? `${f}` : a;
	}(!1, e, t, n);
	return typeof r == `string` ? r : `[${r.join(`,`)}]`;
}
function un$1(e) {
	let t = typeof e;
	return t === `string` ? _$1(e) : e === void 0 ? `-1` : e === 0 && 1 / e < 0 ? `-6` : t === `bigint` ? `["BigInt","${e}"]` : String(e);
}
async function dn(e, t = [`encrypt`, `decrypt`]) {
	if (e.byteLength !== 32) throw new b$4(`Encryption key must be exactly 32 bytes, got ${e.byteLength}`);
	return globalThis.crypto.subtle.importKey(`raw`, e, `AES-GCM`, !1, t);
}
async function fn(e, t, n) {
	let r = globalThis.crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12)), i;
	try {
		i = await globalThis.crypto.subtle.encrypt({
			name: `AES-GCM`,
			iv: r,
			tagLength: 128,
			...n ? { additionalData: n } : {}
		}, e, t);
	} catch (e) {
		throw new x$4(`AES-256-GCM encryption failed: ${e instanceof Error ? e.message : String(e)}`, {
			cause: e,
			context: {
				operation: `encrypt`,
				byteLength: t.byteLength
			}
		});
	}
	let a = new Uint8Array(12 + i.byteLength);
	return a.set(r, 0), a.set(new Uint8Array(i), 12), a;
}
async function pn(e, t, n) {
	if (t.byteLength < 28) throw new x$4(`Encrypted data too short: expected at least 28 bytes, got ${t.byteLength}`, { context: {
		operation: `decrypt`,
		byteLength: t.byteLength
	} });
	let r = t.subarray(0, 12), i = t.subarray(12), a;
	try {
		a = await globalThis.crypto.subtle.decrypt({
			name: `AES-GCM`,
			iv: r,
			tagLength: 128,
			...n ? { additionalData: n } : {}
		}, e, i);
	} catch (e) {
		let n = e instanceof Error ? e.message : String(e);
		throw new x$4(`AES-256-GCM decryption failed: ${n}`, {
			cause: e,
			context: {
				operation: `decrypt`,
				byteLength: t.byteLength
			}
		});
	}
	return new Uint8Array(a);
}
function mn(e) {
	let t = e.trimStart();
	return t.startsWith(`at `) ? !!(t.includes(`node:internal/`) || t.includes(`node_modules/.pnpm/`) || t.includes(`node_modules__pnpm_`) || t.includes(`_next_dist_`) || t.includes(`node_modules/next/`) || t.includes(`node_modules/@opentelemetry/`) || t.includes(`node_modules/vitest/`) || t.includes(`node_modules/@vitest/`)) : !1;
}
function y$1(e, t) {
	let n = e[t];
	return typeof n == `string` && n.length > 0 ? n : null;
}
function b$1(e) {
	return l$3(e.padEnd(6));
}
function hn(e, t, n, r) {
	let i = t || l$3(`—`), a = n && (e === `run` ? ie$1(n) : ae(n)) ? `${l$3(`·`)} ${r(n)}` : ``;
	return `  ${b$1(e)} ${i}${a ? ` ` + a : ``}`;
}
function gn(e) {
	if (typeof e == `string`) return e.includes(`
`) ? e.split(`
`).map((e, t) => t === 0 ? e : `         ${e}`).join(`
`) : e;
	if (typeof e == `number` || typeof e == `boolean`) return String(e);
	try {
		return JSON.stringify(e);
	} catch {
		return String(e);
	}
}
function x$1(...e) {
	return (t) => Object.fromEntries(e.map((e) => [e, t]));
}
const _n = x$1(`workflow.name`), er$1 = x$1(`workflow.operation`), tr$1 = x$1(`workflow.run.id`), nr$1 = x$1(`workflow.run.status`), rr$1 = x$1(`workflow.started_at`), ir$1 = x$1(`workflow.events.count`), ar$1 = x$1(`workflow.execution.mode`), or$1 = x$1(`workflow.dynamic`), sr$1 = x$1(`workflow.start_hook`), cr$1 = x$1(`workflow.start_hook.retention_until`), lr$1 = x$1(`workflow.start_hook.outcome`), ur$1 = x$1(`workflow.start_hook.conflicting_run_id`), dr$1 = x$1(`workflow.start_hook.rejection_reason`), fr = x$1(`workflow.start_hook.error_code`), pr = x$1(`workflow.start_hook.confirm_attempts`), mr = x$1(`workflow.start_hook.enqueue_failed`), hr = x$1(`workflow.start_hook.trigger`), gr = x$1(`workflow.dynamic.source_hash`), _r = x$1(`workflow.dynamic.code_bytes`), ei$1 = x$1(`workflow.dynamic.code_storage`), ti$1 = x$1(`workflow.bundle.compile.cache_hit`), ni$1 = x$1(`workflow.replay.load.source`), ri$1 = x$1(`workflow.events.parked.count`), ii$1 = x$1(`workflow.events.parked.event_id`), ai$1 = x$1(`workflow.events.parked.event_type`), oi$1 = x$1(`workflow.events.parked.start_hook_count`), si$1 = x$1(`workflow.arguments.count`), ci$2 = x$1(`workflow.result.type`), li$2 = x$1(`workflow.trace.propagated`), ui$1 = x$1(`workflow.vm`), di$2 = x$1(`workflow.vm.outcome`), fi = x$1(`workflow.vm.events.preloaded`), pi = x$1(`workflow.vm.events.fetched_count`), mi = x$1(`workflow.vm.events.fetched_pages`), hi = x$1(`workflow.vm.pending_ops_count`), gi = x$1(`quickjs.inline_steps`), _i = x$1(`workflow.quickjs.snapshot.restored`), ea$2 = x$1(`workflow.quickjs.snapshot.delta_events`), ta$2 = x$1(`workflow.quickjs.snapshot.restore_ms`), na$2 = x$1(`workflow.quickjs.snapshot.load_ms`), aa$2 = x$1(`workflow.quickjs.snapshot.fallback_reason`), oa$2 = x$1(`workflow.quickjs.snapshot.save_ms`), sa$2 = x$1(`workflow.quickjs.snapshot.plaintext_bytes`), ca$2 = x$1(`workflow.quickjs.snapshot.stored_bytes`), la$2 = x$1(`workflow.quickjs.wasm_compile_ms`), ua$2 = x$1(`workflow.quickjs.baseline`), da$2 = x$1(`workflow.quickjs.baseline_ms`), fa = x$1(`workflow.quickjs.vm_boot_ms`), pa = x$1(`workflow.quickjs.replay_ms`), ma = x$1(`workflow.quickjs.events_replayed`), ha = x$1(`workflow.trace.mode`), ga = x$1(`workflow.turbo`), _a = x$1(`workflow.start_hook.first_delivery`), eo$2 = x$1(`workflow.start_hook.first_delivery.fallback`), to$2 = x$1(`workflow.start_hook.first_delivery.run_ended`), no$2 = x$1(`workflow.noop_delivery`), ro$2 = x$1(`workflow.noop_delivery.reason`), io$2 = x$1(`workflow.linger.wait_ms`), ao$2 = x$1(`workflow.linger.step_ms`), oo$2 = x$1(`workflow.linger.hook_ms`), so$1 = x$1(`workflow.noop_check_skipped`), co$1 = x$1(`workflow.superseded`), lo$1 = x$1(`workflow.start_conflict_restart`), uo$1 = x$1(`workflow.turbo_skipped_message_age_ms`), fo = x$1(`workflow.replayed_first_delivery`), po = x$1(`workflow.delivery.attempt`), mo = x$1(`workflow.delivery.count`), ho = x$1(`workflow.delivery.exit_reason`), go = x$1(`workflow.delivery.handoff`), _o = x$1(`workflow.consecutive_fence_refusals`), es$1 = x$1(`workflow.reenqueue.count`), ts$1 = x$1(`workflow.reenqueue.skipped_too_old`), ns$1 = x$1(`workflow.reenqueue.recovery`), rs$1 = x$1(`workflow.error.name`), is$1 = x$1(`workflow.error.message`), as$1 = x$1(`workflow.error.code`), os$1 = x$1(`workflow.steps.created`), ss$1 = x$1(`workflow.hooks.created`), cs$1 = x$1(`workflow.waits.created`), ls$1 = x$1(`workflow.steps.failed_serialization`), us$1 = x$1(`workflow.inline_ownership.owned_recovery_steps`), ds$1 = x$1(`workflow.inline_ownership.backstop_wakes_armed`), fs = x$1(`workflow.inline.early_advances`), ps = x$1(`workflow.inline.running_at_terminal`), ms = x$1(`workflow.inline.discarded_outcomes`), hs = x$1(`workflow.inline.slots_held_back`), gs = x$1(`workflow.dispatch.republish_skipped`), _s = x$1(`workflow.route.type`), ec$1 = x$1(`workflow.route.handler_cached`), tc$1 = x$1(`workflow.route.invocation_count`), nc$1 = x$1(`workflow.route.entrypoint_age_ms`), rc$1 = x$1(`workflow.route.module_body_init_ms`), ic$1 = x$1(`faas.instance`), ac$1 = x$1(`step.name`), oc$1 = x$1(`step.id`), sc$1 = x$1(`step.attempt`), cc = x$1(`step.status`), lc$1 = x$1(`step.max_retries`), uc$1 = x$1(`step.ttfs_ms`), dc$1 = x$1(`step.stso_ms`), fc = x$1(`step.rsfs_ms`), pc = x$1(`step.final_scheduling_replay_ms`), mc = x$1(`step.latency_optimizations`), hc = x$1(`workflow.step_start.strategy`), gc = x$1(`step.skipped`), _c = x$1(`step.skip_reason`), el$1 = x$1(`step.arguments.count`), tl$1 = x$1(`step.result.type`), nl$1 = x$1(`step.error.name`), rl$1 = x$1(`step.error.message`), il$1 = x$1(`step.fatal_error`), al$1 = x$1(`step.retry.exhausted`), ol$1 = x$1(`step.retry.timeout_seconds`), sl$1 = x$1(`step.retry.will_retry`), cl$1 = x$1(`messaging.system`), ll$1 = x$1(`messaging.destination.name`), ul$1 = x$1(`messaging.message.id`), dl$1 = x$1(`messaging.operation.type`), fl = x$1(`messaging.batch.message_count`), pl = x$1(`workflow.queue.overhead_ms`), ml = x$1(`deployment.id`), hl = x$1(`workflow.deployment.pinned_id`), gl = x$1(`workflow.deployment_mismatch.retry_count`), _l = x$1(`workflow.deployment_mismatch.recovered`), eu$1 = x$1(`workflow.run.spec_version`), tu$1 = x$1(`workflow.run.spec_version_source`), nu$1 = x$1(`workflow.capability_probe.latency_ms`), ru$1 = x$1(`workflow.capability_probe.cached`), iu$1 = x$1(`workflow.capability_probe.error`), au$1 = x$1(`workflow.hook.token`), ou$1 = x$1(`workflow.hook.id`), su$1 = x$1(`workflow.hook.found`), cu$1 = x$1(`workflow.hook.lookup_result`), lu$1 = x$1(`workflow.hook.resume_committed`), uu$1 = x$1(`workflow.hook.wake_published`), du$1 = x$1(`workflow.hook.resilient_resume_materialized`), fu = x$1(`workflow.resume_setup_source`), pu = x$1(`workflow.step.dispatch_prologue`), mu = x$1(`step.delivery.decision`), hu = x$1(`step.delivery.reason`), gu = x$1(`step.delivery.log_read`), _u = x$1(`step.delivery.timeout_seconds`), ed$1 = x$1(`workflow.resume.total_ms`), td$1 = x$1(`workflow.resume.phase.producer_prep_ms`), nd$1 = x$1(`workflow.resume.phase.queue_delivery_ms`), rd$1 = x$1(`workflow.resume.phase.resume_setup_ms`), id$1 = x$1(`workflow.resume.phase.replay_ms`), ad$1 = x$1(`workflow.resume.phase.step_dispatch_ms`), od$1 = x$1(`workflow.resume.phase.step_claim_ms`), sd$1 = x$1(`workflow.resume.phase.step_prepare_ms`), cd$1 = x$1(`workflow.resume.trigger`), ld$1 = x$1(`workflow.resume.strategy`), ud$1 = x$1(`workflow.resume.setup_source`), dd$1 = x$1(`workflow.resume.step_execution`), fd = x$1(`workflow.suspension.state`), pd = x$1(`workflow.suspension.hook_count`), md = x$1(`workflow.suspension.step_count`), hd = x$1(`workflow.suspension.wait_count`), gd = x$1(`http.request.method`), _d = x$1(`http.route`), ef$1 = x$1(`http.response.status_code`), tf$1 = x$1(`error.type`), nf$1 = x$1(`workflow.events.pages_loaded`), rf$1 = x$1(`workflow.events.load_stopped_at_limit`), af$1 = x$1(`workflow.events.limit`), of$1 = x$1(`workflow.queue.deserialize_time_ms`), sf$1 = x$1(`workflow.queue.execution_time_ms`), cf$1 = x$1(`workflow.queue.serialize_time_ms`), lf$1 = x$1(`workflow.serialization.operation`), uf$1 = x$1(`workflow.serialization.compressed`), df$1 = x$1(`workflow.serialization.codec`), ff = x$1(`workflow.serialization.uncompressed_bytes`), pf = x$1(`workflow.serialization.stored_bytes`), mf = x$1(`workflow.serialization.compression_ratio`), hf = x$1(`workflow.serialization.guest_code_executions`), gf = x$1(`workflow.serialization.guest_code_details`), _f = x$1(`peer.service`), ep$1 = x$1(`rpc.system`), tp$1 = x$1(`rpc.service`), np$1 = x$1(`rpc.method`), rp$1 = x$1(`error.retryable`), ip$1 = x$1(`error.category`), ap$1 = e(`@workflow/core//traceModeWarnings`, 1, () => ({ unrecognized: /* @__PURE__ */ new Set() }));
function op$1() {
	let e = process.env.WORKFLOW_TRACE_MODE;
	return e === `continuous` ? `continuous` : (e && e !== `linked` && !ap$1.unrecognized.has(e) && (ap$1.unrecognized.add(e), hm.warn(`Unrecognized WORKFLOW_TRACE_MODE value "${e}"; expected "linked" or "continuous". Falling back to "linked".`)), `linked`);
}
function sp$1(e) {
	return e !== void 0 && Object.keys(e).length > 0;
}
function cp$1(e, t) {
	return e === `linked` && sp$1(t) ? Promise.resolve(t) : up$1();
}
async function lp$1(e, t) {
	if (e !== `linked`) return dm$1((e) => {
		let t = e.trace.getActiveSpan()?.spanContext();
		if (t) return [{ context: t }];
	});
	let n = await fm(sp$1(t) ? t : void 0);
	return n ? [n] : void 0;
}
async function up$1() {
	let e = await S$1.value;
	if (!e) return {};
	let t = {};
	return e.propagation.inject(e.context.active(), t), t;
}
async function dp$1(e) {
	let t = await S$1.value;
	if (t) return t.propagation.extract(t.context.active(), e);
}
async function fp(e, t) {
	if (!e) return t();
	let n = await S$1.value;
	if (!n) return t();
	let r = await dp$1(e);
	return r ? n.context.with(r, async () => await t()) : t();
}
const S$1 = r$5(async () => {
	try {
		return await import("./_.mjs").then((n) => n.dist_exports);
	} catch {
		return hm.info(`OpenTelemetry not available, tracing will be disabled`), null;
	}
}), pp = r$5(async () => {
	let e = await S$1.value;
	if (!e) return null;
	let t = e.trace.getTracer(`workflow`);
	return function(e, t) {
		let n = typeof process < `u` && typeof process.env.DEBUG == `string` && (process.env.DEBUG.includes(`workflow:`) || process.env.DEBUG === `*`);
		if (!gp && n) {
			gp = !0;
			try {
				let n = globalThis[Symbol.for(`opentelemetry.js.api.1`)], r = e.trace.getTracerProvider(), i = r.getDelegate?.() ?? r, a = t.startSpan(`workflow.otel.probe.core`);
				console.warn(`[workflow:otel-diag] core`, JSON.stringify({
					globalRegistrationVersion: n?.version ?? null,
					providerCtor: r?.constructor?.name ?? null,
					delegateCtor: i?.constructor?.name ?? null,
					tracerCtor: t?.constructor?.name ?? null,
					probeCtor: a?.constructor?.name ?? null,
					probeRecording: a.isRecording()
				})), a.end();
			} catch (e) {
				console.warn(`[workflow:otel-diag] core failed:`, e instanceof Error ? e.message : e);
			}
		}
	}(e, t), t;
}), mp = r$5(async () => {
	let e = await S$1.value;
	return e ? e.metrics.getMeter(`workflow`).createHistogram(`workflow.step.execute.duration`, {
		description: `Duration of user step execution`,
		unit: `ms`
	}) : null;
}), hp = r$5(async () => {
	let e = await S$1.value;
	return e ? e.metrics.getMeter(`workflow`).createCounter(`workflow.queue.delivery.refused`, {
		description: `Queue deliveries a route refused because they did not carry the process queue key`,
		unit: `{delivery}`
	}) : null;
});
let gp = !1;
function _p(e) {
	try {
		return typeof e == `object` && e && `message` in e && typeof e.message == `string` ? e.message : String(e);
	} catch {
		return `Unknown error`;
	}
}
async function em$1(e, ...t) {
	let [n, r] = await Promise.all([pp.value, S$1.value]), { fn: i, opts: a } = typeof t[0] == `function` ? {
		fn: t[0],
		opts: {}
	} : {
		fn: t[1],
		opts: t[0]
	};
	if (!i) throw Error(`Function to trace must be provided`);
	return !n || !r ? await i() : n.startActiveSpan(e, a, async (e) => {
		try {
			let t = await i(e);
			return e.setStatus({ code: r.SpanStatusCode.OK }), t;
		} catch (t) {
			throw i$1.is(t) ? (e.setStatus({ code: r.SpanStatusCode.OK }), sm$1(t, e)) : e.setStatus({
				code: r.SpanStatusCode.ERROR,
				message: _p(t)
			}), t;
		} finally {
			e.end();
		}
	});
}
async function tm$1(e) {
	let [t, n] = await Promise.all([pp.value, S$1.value]);
	if (!t || !n) return {
		end() {},
		fail() {}
	};
	let r = t.startSpan(e), i = !1, a = (e) => {
		i || (i = !0, r.setStatus(e), r.end());
	};
	return {
		end: () => a({ code: n.SpanStatusCode.OK }),
		fail: (e) => a({
			code: n.SpanStatusCode.ERROR,
			message: _p(e)
		})
	};
}
async function nm$1(e) {
	let t = await S$1.value;
	return t ? t.context.bind(t.context.active(), e) : e;
}
async function rm$1() {
	let e = await S$1.value;
	if (!e) return {
		refresh() {},
		run: (e) => e()
	};
	let t = e.context.active(), n = {
		getValue: (e) => t.getValue(e),
		setValue: (e, n) => t.setValue(e, n),
		deleteValue: (e) => t.deleteValue(e)
	};
	return {
		refresh: () => {
			t = e.context.active();
		},
		run: (t) => e.context.with(n, t)
	};
}
async function im$1(e, t, n) {
	let r = await pp.value;
	r && r.startSpan(e, {
		...n,
		startTime: t
	}).end();
}
async function am$1(e, t) {
	(await mp.value)?.record(e, { "workflow.step.status": t });
}
async function om$1(e) {
	(await hp.value)?.add(1, {
		"workflow.world": e.world,
		"http.route": e.route,
		"workflow.queue.refusal_reason": e.reason
	});
}
function sm$1(e, t) {
	t.setAttributes({
		...fd(`suspended`),
		...md(e.stepCount),
		...pd(e.hookCount),
		...hd(e.waitCount)
	});
}
async function cm$1(e) {
	let [t, n] = await Promise.all([dp$1(e), S$1.value]);
	if (t && n) return n.trace.getSpanContext(t);
}
async function lm$1() {
	return await dm$1((e) => e.trace.getActiveSpan());
}
async function um$1(e) {
	return dm$1((t) => t.SpanKind[e]);
}
async function dm$1(e) {
	let t = await S$1.value;
	if (t) return await e(t);
}
async function fm(e) {
	if (!e) return;
	let [t, n] = await Promise.all([cm$1(e), S$1.value]);
	if (t && n && n.trace.isSpanContextValid(t)) return { context: t };
}
async function pm(e, t) {
	let n = await S$1.value;
	if (!n) return t();
	let r = n.propagation.createBaggage({
		"workflow.run_id": { value: e.workflowRunId },
		"workflow.name": { value: e.workflowName }
	}), i = n.propagation.setBaggage(n.context.active(), r);
	return n.context.with(i, () => t());
}
function C$2(e, t = {}) {
	let n = (r) => {
		let i = (n) => function(e, t, n, r) {
			let i = t === `error` || t === `warn`, a, o = !1, s = () => {
				let e = process.env.DEBUG;
				return e ? (e !== a && (a = e, o = function(e, t) {
					if (typeof t != `string` || !t) return !1;
					let n = !1;
					for (let r of t.split(`,`)) {
						let t = r.trim();
						if (!t) continue;
						let i = t.startsWith(`-`), a = i ? t.slice(1) : t;
						RegExp(`^${a.replace(/[|\\{}()[\]^$+?.]/g, `\\$&`).replace(/\*/g, `.*`)}$`).test(e) && (n = !i);
					}
					return n;
				}(n, e)), o) : !1;
			};
			return (a, o) => {
				let c = s();
				if (!i && !c) return;
				let l = function(e, t) {
					let n = Object.keys(e).length > 0, r = t && Object.keys(t).length > 0;
					return n || r ? {
						...e,
						...t ?? {}
					} : void 0;
				}(r, o);
				i && (t === `error` ? console.error : console.warn)(function(e, t, n) {
					let [r, ...i] = t.split(`
`), a = i.join(`
`), o = a.trim() ? a : y$1(n ?? {}, `errorStack`) ?? ``, s = function(e, t, n) {
						if (!n || Object.keys(n).length === 0) return null;
						let r = /* @__PURE__ */ new Set();
						r.add(`errorStack`);
						let i = y$1(n, `errorMessage`);
						i && (e.includes(i) || t.includes(i)) && r.add(`errorMessage`);
						let a = /* @__PURE__ */ new Set([
							`workflowRunId`,
							`workflowName`,
							`stepId`,
							`stepName`,
							`errorAttribution`,
							`errorCode`,
							`errorName`,
							`errorMessage`,
							`errorStack`,
							`errorCause`,
							`hint`,
							`attempt`,
							`retryCount`
						]), o = [], s = y$1(n, `errorName`), c = y$1(n, `errorAttribution`), l = s !== null && function(e, t) {
							let n = e.split(`
`, 1)[0]?.trim() ?? ``;
							return n === t || n.startsWith(`${t}:`);
						}(t, s);
						if (c || s && !l) {
							let e = c ? c === `sdk` ? f$2(`sdk error`) : d$2(`user error`) : ``, t = s ? u$3(s) : ``, n = e && t ? l$3(` · `) : ``;
							o.push(`  ${e}${n}${t}`);
						}
						let u = y$1(n, `workflowRunId`), d = y$1(n, `workflowName`);
						u ? o.push(hn(`run`, u, d, se)) : d && o.push(hn(`run`, null, d, se));
						let f = y$1(n, `stepId`), p = y$1(n, `stepName`);
						if ((f || p) && o.push(hn(`step`, f, p, oe)), n.attempt !== void 0 || n.retryCount !== void 0) {
							let e = n.attempt, t = n.retryCount;
							e !== void 0 && t !== void 0 ? o.push(`  ${b$1(`retry`)} ${e} ${l$3(`attempts ·`)} ${t} ${l$3(`max retries`)}`) : e !== void 0 && o.push(`  ${b$1(`retry`)} ${e} ${l$3(`attempts`)}`);
						}
						let ee = y$1(n, `errorCode`);
						ee && ee !== s && o.push(`  ${b$1(`code`)} ${l$3(ee)}`), i && !r.has(`errorMessage`) && o.push(`  ${b$1(`error`)} ${gn(i)}`);
						let m = y$1(n, `errorCause`);
						m && !t.includes(m) && o.push(`  ${b$1(`cause`)} ${gn(m)}`);
						let te = y$1(n, `hint`);
						te && o.push(`  ${a$2(te)}`);
						let h = Object.entries(n).filter(([e, t]) => !a.has(e) && !r.has(e) && t != null).sort(([e], [t]) => e.localeCompare(t));
						for (let [e, t] of h) o.push(`  ${b$1(e)} ${gn(t)}`);
						return o.length ? o.join(`
`) : null;
					}(r ?? ``, o, n), c = function(e) {
						if (!e) return null;
						let t = e.split(`
`), n = [], r = 0, i = 0, a = 0, o = () => {
							r > 0 && (n.push(l$3(`        … ${r} more ${r === 1 ? `frame` : `frames`} in framework internals`)), r = 0);
						};
						for (let e of t) {
							let t = e.trimStart().startsWith(`at `);
							t && mn(e) ? r++ : t && i >= 6 ? a++ : (o(), n.push(e), t && i++);
						}
						return o(), a > 0 && n.push(l$3(`        … ${a} more ${a === 1 ? `frame` : `frames`} (run \`pnpm wf inspect run <id>\` for the full stack)`)), n.join(`
`);
					}(o), l = [`${e} ${r ?? ``}`];
					return s && l.push(s), c && l.push(c), l.join(`
`);
				}(`[workflow-sdk]`, a, l)), c && function(e, t, n, r) {
					console.debug(`[${e}] ${n}`, r ?? ``), lm$1().then((e) => {
						e?.addEvent(t, {
							message: n,
							...r
						});
					}).catch(() => {});
				}(n, `${t}.${e}`, a, l);
			};
		}(e, n, ((n) => t.debugNamespace ?? `workflow:${e}:${n}`)(n), r);
		return {
			debug: i(`debug`),
			info: i(`info`),
			warn: i(`warn`),
			error: i(`error`),
			child: (e) => n({
				...r,
				...e
			}),
			forRun: (e, t, i) => n({
				...r,
				workflowRunId: e,
				...t === void 0 ? {} : { workflowName: t },
				...i ?? {}
			})
		};
	};
	return n({});
}
const mm = C$2(`step`), hm = C$2(`runtime`), gm = C$2(`webhook`), _m = C$2(`events`);
C$2(`adapter`), C$2(`build`, { debugNamespace: `workflow:build` });
const eh$1 = new Uint8Array([
	48,
	46,
	2,
	1,
	0,
	48,
	5,
	6,
	3,
	43,
	101,
	110,
	4,
	34,
	4,
	32
]), th$1 = new TextEncoder();
async function nh$1(e) {
	if (e.byteLength !== 32) throw new b$4(`Run key material must be exactly 32 bytes, got ${e.byteLength}`);
	let t = await globalThis.crypto.subtle.importKey(`raw`, e, `HKDF`, !1, [`deriveBits`]), n = await globalThis.crypto.subtle.deriveBits({
		name: `HKDF`,
		hash: `SHA-256`,
		salt: /* @__PURE__ */ new Uint8Array(32),
		info: th$1.encode(`workflow/encp/x25519/v1`)
	}, t, 256), r = new Uint8Array(n);
	return {
		scalar: r,
		publicKey: await rh$1(r)
	};
}
async function rh$1(e) {
	let t = await ih$1(e, !0), n = await globalThis.crypto.subtle.exportKey(`jwk`, t);
	if (!n.x) throw new b$4(`X25519 JWK export did not include a public key component ("x")`);
	let r = function(e) {
		let t = 0, n = 0, r = [];
		for (let i = 0; i < e.length; i++) {
			let a = e[i];
			if (a === `=`) break;
			let o = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_`.indexOf(a);
			if (o === -1) throw new b$4(`Invalid base64url character "${a}" in X25519 JWK key component`);
			t = t << 6 | o, (n += 6) >= 8 && (n -= 8, r.push(t >> n & 255));
		}
		return new Uint8Array(r);
	}(n.x);
	if (r.byteLength !== 32) throw new b$4(`X25519 JWK export produced a ${r.byteLength}-byte public key, expected 32`);
	return r;
}
async function ih$1(e, t) {
	let n = new Uint8Array(eh$1.length + e.byteLength);
	return n.set(eh$1, 0), n.set(e, eh$1.length), globalThis.crypto.subtle.importKey(`pkcs8`, n, { name: `X25519` }, t, [`deriveBits`]);
}
function ah$1(e) {
	return globalThis.crypto.subtle.importKey(`raw`, e, { name: `X25519` }, !0, []);
}
const w$1 = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/`;
function oh$1(e) {
	let t = ``;
	for (let n = 0; n < e.length; n += 3) {
		let r = e[n], i = n + 1 < e.length ? e[n + 1] : 0, a = n + 2 < e.length ? e[n + 2] : 0;
		t += w$1[r >> 2 & 63], t += w$1[(r & 3) << 4 | i >> 4 & 15], t += n + 1 < e.length ? w$1[(i & 15) << 2 | a >> 6 & 3] : `=`, t += n + 2 < e.length ? w$1[a & 63] : `=`;
	}
	return t;
}
async function sh$1(e, t, n, r) {
	let i = th$1.encode(`workflow/encp/aes256gcm/v1`), a = new Uint8Array(i.length + t.length + n.length);
	a.set(i, 0), a.set(t, i.length), a.set(n, i.length + t.length);
	let o = await globalThis.crypto.subtle.importKey(`raw`, e, `HKDF`, !1, [`deriveBits`]), s = await globalThis.crypto.subtle.deriveBits({
		name: `HKDF`,
		hash: `SHA-256`,
		salt: /* @__PURE__ */ new Uint8Array(32),
		info: a
	}, o, 256);
	return globalThis.crypto.subtle.importKey(`raw`, new Uint8Array(s), `AES-GCM`, !1, r);
}
async function ch$1(e) {
	if (e.byteLength !== 32) throw new b$4(`Recipient public key must be exactly 32 bytes, got ${e.byteLength}`);
	let t;
	try {
		t = await ah$1(e);
	} catch (e) {
		throw new b$4(`Invalid X25519 recipient public key: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
	}
	let n = await globalThis.crypto.subtle.generateKey({ name: `X25519` }, !0, [`deriveBits`]), r = new Uint8Array(await globalThis.crypto.subtle.exportKey(`raw`, n.publicKey)), i;
	try {
		i = await globalThis.crypto.subtle.deriveBits({
			name: `X25519`,
			public: t
		}, n.privateKey, 256);
	} catch (e) {
		throw new b$4(`X25519 key agreement failed: the recipient public key is not a valid curve point (low-order point or corrupted key material)`, { cause: e });
	}
	return {
		ephemeralPublicKey: r,
		contentKey: await sh$1(new Uint8Array(i), r, e, [`encrypt`])
	};
}
async function lh$1(e, t) {
	if (t.byteLength !== 32) throw new x$4(`Sealed payload has a malformed ephemeral public key: expected 32 bytes, got ${t.byteLength}`, { context: {
		operation: `decrypt`,
		byteLength: t.byteLength
	} });
	let n;
	try {
		let [r, i] = await Promise.all([ih$1(e.scalar, !1), ah$1(t)]);
		n = await globalThis.crypto.subtle.deriveBits({
			name: `X25519`,
			public: i
		}, r, 256);
	} catch (e) {
		throw new x$4(`X25519 key agreement failed while opening a sealed payload: ${e instanceof Error ? e.message : String(e)}`, {
			cause: e,
			context: {
				operation: `decrypt`,
				byteLength: t.byteLength
			}
		});
	}
	return sh$1(new Uint8Array(n), t, e.publicKey, [`decrypt`]);
}
async function uh$1(e, t, n) {
	let { ephemeralPublicKey: r, contentKey: i } = await ch$1(e), a = await fn(i, t, n), o = new Uint8Array(r.byteLength + a.byteLength);
	return o.set(r, 0), o.set(a, r.byteLength), o;
}
async function dh$1(e, t, n) {
	if (t.byteLength < 60) throw new x$4(`Sealed payload too short: expected at least 60 bytes, got ${t.byteLength}`, { context: {
		operation: `decrypt`,
		byteLength: t.byteLength
	} });
	let r = t.subarray(0, 32), i = t.subarray(32);
	return pn(await lh$1(e, r), i, n);
}
function fh(e, t) {
	let n;
	return { async seal(r) {
		n ??= ch$1(e);
		let { ephemeralPublicKey: i, contentKey: a } = await n, o = await fn(a, r, t), s = new Uint8Array(i.byteLength + o.byteLength);
		return s.set(i, 0), s.set(o, i.byteLength), s;
	} };
}
function ph(e, t) {
	let n, r;
	return { async open(i) {
		if (i.byteLength < 60) throw new x$4(`Sealed payload too short: expected at least 60 bytes, got ${i.byteLength}`, { context: {
			operation: `decrypt`,
			byteLength: i.byteLength
		} });
		let a = i.subarray(0, 32), o = i.subarray(32), s = function(e) {
			let t = ``;
			for (let n = 0; n < e.length; n++) t += e[n].toString(16).padStart(2, `0`);
			return t;
		}(a), c;
		s === n && r || (n = s, r = lh$1(e, a));
		try {
			c = await r;
		} catch (e) {
			throw n = void 0, r = void 0, e;
		}
		return pn(c, o, t);
	} };
}
function mh(e) {
	if (!e) return;
	let t = function(e) {
		let t = e.length;
		for (; t > 0 && e[t - 1] === `=`;) t--;
		let n = e.slice(0, t);
		if (n.includes(`=`) || n.length % 4 == 1 || t !== e.length && e.length % 4 != 0) return;
		let r = 0, i = 0, a = [];
		for (let e = 0; e < n.length; e++) {
			let t = w$1.indexOf(n[e]);
			if (t === -1) return;
			r = r << 6 | t, (i += 6) >= 8 && (i -= 8, a.push(r >> i & 255));
		}
		if (!(i > 0 && r & (1 << i) - 1)) return new Uint8Array(a);
	}(e);
	if (t && t.byteLength === 32) return t;
}
function hh(e) {
	return e.length === 4 && /^[a-z0-9]{4}$/.test(e);
}
const T = {
	DEVALUE_V1: `devl`,
	ENCRYPTED: `encr`,
	SEALED: `encp`,
	GZIP: `gzip`,
	ZSTD: `zstd`
}, gh = new TextEncoder(), _h = new TextDecoder();
function eg$1(e, t) {
	if (!(t instanceof Uint8Array)) return t;
	let n = gh.encode(e), r = new Uint8Array(4 + t.length);
	return r.set(n, 0), r.set(t, 4), r;
}
function tg$1(e) {
	if (!(e instanceof Uint8Array) || e.length < 4) return null;
	let t = e.subarray(0, 4), n = _h.decode(t);
	return hh(n) ? n : null;
}
function ng$1(e) {
	return tg$1(e) === T.ENCRYPTED;
}
function E$1(e) {
	if (!(e instanceof Uint8Array)) return {
		format: T.DEVALUE_V1,
		payload: new TextEncoder().encode(JSON.stringify(e))
	};
	if (e.length < 4) throw Error(`Data too short to contain format prefix: expected at least 4 bytes, got ${e.length}`);
	let t = e.subarray(0, 4), n = _h.decode(t);
	if (!hh(n)) throw Error(`Invalid format prefix: "${n}". Must be 4 characters of [a-z0-9].`);
	return {
		format: n,
		payload: e.subarray(4)
	};
}
let D$1 = null, O$2 = null;
function rg$1(e, t) {
	let n = D$1, r = O$2;
	D$1 = e ?? null, O$2 = e ? /* @__PURE__ */ new WeakSet() : null;
	try {
		return t();
	} finally {
		D$1 = n, O$2 = r;
	}
}
const ig$1 = e(`@workflow/core//useStepClosures.fns`, 1, () => ({ fns: /* @__PURE__ */ new WeakSet() }));
function ag$1(e) {
	return ig$1.fns.add(e), e;
}
function og$1(e) {
	return typeof e == `function` && ig$1.fns.has(e);
}
function k$3(e, t) {
	if (!D$1 || (D$1.totalExecutions = (D$1.totalExecutions ?? D$1.executions.length) + 1, D$1.executions.length >= 5)) return;
	let n = { kind: e };
	t !== void 0 && (n.detail = t), D$1.executions.push(n);
}
function A$2(e) {
	D$1 && O$2 && (O$2.has(e) || (O$2.add(e), k$3(`proxy`)));
}
const j$2 = Function.prototype.bind.bind(Function.prototype.call);
function M$2(e, t) {
	let n = Object.getOwnPropertyDescriptor(e, t)?.get;
	if (!n) throw Error(`Missing intrinsic getter: ${String(t)}`);
	return j$2(n);
}
const sg$1 = j$2(Date.prototype.getDate), cg$1 = j$2(Date.prototype.getTime), lg$1 = j$2(Date.prototype.toISOString), ug$1 = M$2(RegExp.prototype, `source`), dg$1 = M$2(RegExp.prototype, `flags`), fg = M$2(ArrayBuffer.prototype, `byteLength`), pg = j$2(Map.prototype.entries), mg = j$2(Set.prototype.values), hg = j$2(Number.prototype.valueOf), gg = j$2(String.prototype.valueOf), _g = j$2(Boolean.prototype.valueOf), e_$1 = j$2(BigInt.prototype.valueOf), N$2 = Object.getPrototypeOf(Uint8Array.prototype), t_$1 = M$2(N$2, Symbol.toStringTag), n_$1 = M$2(N$2, `buffer`), r_$1 = M$2(N$2, `byteOffset`), i_$1 = M$2(N$2, `byteLength`), a_$1 = M$2(N$2, `length`), o_$1 = j$2(N$2.set), s_ = ArrayBuffer, c_ = Uint8Array, l_ = M$2(DataView.prototype, `buffer`), u_ = M$2(DataView.prototype, `byteOffset`), d_ = M$2(DataView.prototype, `byteLength`), f_ = M$2(SharedArrayBuffer.prototype, `byteLength`), p_ = j$2(Headers.prototype[Symbol.iterator]), m_ = M$2(URL.prototype, `href`), h_ = j$2(URLSearchParams.prototype.toString), { isProxy: P$3 } = types, g_ = j$2(Function.prototype.toString), __ = Object.create(null);
{
	let e = globalThis.Temporal;
	for (let t of [
		`Duration`,
		`Instant`,
		`PlainDate`,
		`PlainDateTime`,
		`PlainMonthDay`,
		`PlainTime`,
		`PlainYearMonth`,
		`ZonedDateTime`
	]) {
		let n = e?.[t]?.prototype, r = n ? Object.getOwnPropertyDescriptor(n, `toString`)?.value : void 0;
		typeof r == `function` && !P$3(r) && Object.getOwnPropertyDescriptor(r, `name`)?.value === `toString` && g_(r).endsWith(`{ [native code] }`) && (__[`Temporal.${t}`] = j$2(r));
	}
}
function e1(e) {
	if (P$3(e)) return !1;
	let t = Object.getOwnPropertyDescriptor(e, `name`)?.value;
	return typeof t == `string` && t.startsWith(`bound `) ? !1 : g_(e).endsWith(`{ [native code] }`) || Reflect.getPrototypeOf(e) === Function.prototype;
}
function F$2(e, t) {
	if (e === null || typeof e != `object` && typeof e != `function`) return;
	if (P$3(e)) return A$2(e), e[t];
	let n = e;
	for (; n !== null;) {
		if (P$3(n)) return A$2(n), e[t];
		let r = Object.getOwnPropertyDescriptor(n, t);
		if (r) return `value` in r ? r.value : r.get ? (e1(r.get) || k$3(`getter`, String(t)), r.get.call(e)) : void 0;
		n = Reflect.getPrototypeOf(n);
	}
}
function t1(e, t) {
	if (e === null || typeof e != `object` && typeof e != `function`) return !1;
	if (P$3(e)) return A$2(e), t in e;
	let n = e;
	for (; n !== null;) {
		if (P$3(n)) return A$2(n), t in e;
		if (Object.getOwnPropertyDescriptor(n, t)) return !0;
		n = Reflect.getPrototypeOf(n);
	}
	return !1;
}
function I$3(e, t) {
	if (!t || typeof e != `object` || !e) return !1;
	P$3(e) && A$2(e);
	let n = Reflect.getPrototypeOf(e);
	for (; n !== null;) {
		if (n === t) return !0;
		P$3(n) && A$2(n), n = Reflect.getPrototypeOf(n);
	}
	return !1;
}
function n1(e) {
	if (typeof e != `function`) return;
	let t = e;
	for (;;) {
		P$3(t) && A$2(t);
		let e = Reflect.getPrototypeOf(t);
		if (typeof e != `function` || e === Function.prototype) break;
		let n = F$2(e, `prototype`);
		if (typeof n != `object` || !n) break;
		t = e;
	}
	let n = F$2(t, `prototype`);
	return typeof n == `object` && n ? n : void 0;
}
function r1(e) {
	return P$3(e) ? (A$2(e), e.href) : m_(e);
}
function i1(e) {
	return P$3(e) ? (A$2(e), String(e)) : h_(e);
}
function a1(e) {
	return [...pg(e)];
}
function o1(e) {
	return [...mg(e)];
}
function s1(e) {
	return types.isDataView(e) ? {
		buffer: l_(e),
		byteOffset: u_(e),
		byteLength: d_(e)
	} : {
		buffer: n_$1(e),
		byteOffset: r_$1(e),
		byteLength: i_$1(e)
	};
}
const c1 = /* @__PURE__ */ new Set([
	`Int8Array`,
	`Uint8Array`,
	`Uint8ClampedArray`,
	`Int16Array`,
	`Uint16Array`,
	`Float16Array`,
	`Int32Array`,
	`Uint32Array`,
	`Float32Array`,
	`Float64Array`,
	`BigInt64Array`,
	`BigUint64Array`
]), l1 = /* @__PURE__ */ new Set([
	`Date`,
	`RegExp`,
	`Map`,
	`Set`,
	`Array`,
	`DataView`,
	`ArrayBuffer`,
	`SharedArrayBuffer`,
	`Number`,
	`String`,
	`Boolean`,
	`BigInt`,
	`URL`,
	`URLSearchParams`,
	...c1
]);
function u1(e) {
	let t = F$2(e, Symbol.toStringTag);
	return typeof t == `string` ? t : void 0;
}
const d1 = {
	tagOf: (e) => {
		if (P$3(e)) return A$2(e), nn$1.tagOf(e);
		let t = function(e) {
			if (types.isDate(e)) return `Date`;
			if (types.isRegExp(e)) return `RegExp`;
			if (types.isMap(e)) return `Map`;
			if (types.isSet(e)) return `Set`;
			if (Array.isArray(e)) return `Array`;
			if (types.isTypedArray(e)) {
				let t = t_$1(e);
				return t !== void 0 && c1.has(t) ? t : void 0;
			}
			if (types.isDataView(e)) return `DataView`;
			if (types.isArrayBuffer(e)) return `ArrayBuffer`;
			if (types.isSharedArrayBuffer(e)) return `SharedArrayBuffer`;
			if (types.isNumberObject(e)) return `Number`;
			if (types.isStringObject(e)) return `String`;
			if (types.isBooleanObject(e)) return `Boolean`;
			if (types.isBigIntObject(e)) return `BigInt`;
			if (I$3(e, URL.prototype)) return `URL`;
			if (I$3(e, URLSearchParams.prototype)) return `URLSearchParams`;
		}(e);
		if (t !== void 0) return t;
		let n = u1(e);
		return n === void 0 || l1.has(n) ? `Object` : n;
	},
	isThenable: (e) => types.isPromise(e) ? !0 : typeof F$2(e, `then`) == `function`,
	unbox: (e) => types.isNumberObject(e) ? hg(e) : types.isStringObject(e) ? gg(e) : types.isBooleanObject(e) ? _g(e) : e_$1(e),
	toISOString: (e) => Number.isNaN(sg$1(e)) ? `` : lg$1(e),
	toStringValue: (e) => {
		if (I$3(e, URL.prototype)) return r1(e);
		if (I$3(e, URLSearchParams.prototype)) return i1(e);
		let t = u1(e), n = function(e, t) {
			let n = t === void 0 ? void 0 : __[t];
			if (n) try {
				return n(e);
			} catch {}
		}(e, t);
		return n === void 0 ? (k$3(`method`, `toString (${t ?? `unknown`})`), e.toString()) : n;
	},
	regExpInfo: (e) => ({
		source: ug$1(e),
		flags: dg$1(e)
	}),
	valuesOf: (e) => o1(e),
	entriesOf: (e) => a1(e),
	viewInfo: (e) => {
		let t = s1(e), n = types.isDataView(e) ? 0 : a_$1(e), r = types.isSharedArrayBuffer(t.buffer) ? f_(t.buffer) : fg(t.buffer);
		if (t.byteLength === r) return {
			...t,
			length: n,
			bufferByteLength: r
		};
		let i = new s_(t.byteLength);
		return o_$1(new c_(i), new c_(t.buffer, t.byteOffset, t.byteLength)), {
			buffer: i,
			byteOffset: 0,
			byteLength: t.byteLength,
			length: n,
			bufferByteLength: t.byteLength
		};
	},
	shapeOf: (e) => (P$3(e) && A$2(e), nn$1.shapeOf(e)),
	get: (e, t) => F$2(e, t)
};
function f1(e, t, n) {
	if (n === 0) return `.`;
	let r = new Uint8Array(e, t, n);
	return Buffer.from(r).toString(`base64`);
}
function L$3(e) {
	let t = s1(e);
	return f1(t.buffer, t.byteOffset, t.byteLength);
}
function R$3(e, t) {
	let n = e === `.` ? `` : e, r = Buffer.from(n, `base64`), i = new t.ArrayBuffer(r.length);
	return new t.Uint8Array(i).set(r), i;
}
function p1(e) {
	return JSON.parse(e);
}
function m1(e) {
	let t = Object.getOwnPropertyDescriptor(e, `stack`);
	return t && `value` in t ? t.value : (k$3(`getter`, `stack`), t?.get ? t.get.call(e) : F$2(e, `stack`));
}
function z$3(e, t) {
	return !types.isNativeError(t) || F$2(t, `name`) !== e ? !1 : function(e) {
		if (!types.isNativeError(e)) return !1;
		let t = {
			message: F$2(e, `message`),
			stack: m1(e)
		};
		return t1(e, `cause`) && (t.cause = F$2(e, `cause`)), t;
	}(t);
}
function B$1(e) {
	return (t) => z$3(e, t) || !1;
}
function V$3(e, t) {
	return (n) => {
		let r = `cause` in n ? { cause: n.cause } : void 0, i = new e[t](n.message, r);
		return n.stack !== void 0 && (i.stack = n.stack), i;
	};
}
function h1(e = globalThis) {
	return {
		ArrayBuffer: (e) => types.isArrayBuffer(e) && f1(e, 0, fg(e)),
		BigInt: (e) => typeof e == `bigint` && String(e),
		BigInt64Array: (e) => types.isBigInt64Array(e) && L$3(e),
		BigUint64Array: (e) => types.isBigUint64Array(e) && L$3(e),
		DataViewBytes: (e) => types.isDataView(e) && L$3(e),
		Date: (e) => types.isDate(e) ? Number.isNaN(sg$1(e)) ? `.` : lg$1(e) : !1,
		DOMException: (e) => {
			if (typeof e != `object` || !e) return !1;
			let t = F$2(e, `constructor`);
			if (!t || F$2(t, `name`) !== `DOMException`) return !1;
			let n = {
				message: F$2(e, `message`),
				name: F$2(e, `name`),
				stack: m1(e)
			};
			return t1(e, `cause`) && (n.cause = F$2(e, `cause`)), n;
		},
		EvalError: B$1(`EvalError`),
		FatalError: B$1(`FatalError`),
		HookConflictError: (e) => {
			let t = z$3(`HookConflictError`, e);
			if (!t) return !1;
			let n = {
				...t,
				token: F$2(e, `token`)
			}, r = F$2(e, `conflictingRunId`);
			return r !== void 0 && (n.conflictingRunId = r), F$2(e, `kind`) === `start` && (n.kind = `start`), n;
		},
		HookForceClaimedError: (e) => {
			let t = z$3(`HookForceClaimedError`, e);
			if (!t) return !1;
			let n = {
				...t,
				token: F$2(e, `token`),
				claimedByRunId: F$2(e, `claimedByRunId`)
			}, r = F$2(e, `claimedByHookId`);
			return r !== void 0 && (n.claimedByHookId = r), n;
		},
		RateLimitMaxWaitError: (e) => {
			let t = z$3(`RateLimitMaxWaitError`, e);
			if (!t) return !1;
			let n = {
				...t,
				key: F$2(e, `key`)
			}, r = F$2(e, `wouldAcquireAt`);
			return r !== void 0 && (n.wouldAcquireAt = r), n;
		},
		LockWaitlistFullError: (e) => {
			let t = z$3(`LockWaitlistFullError`, e);
			return t ? {
				...t,
				key: F$2(e, `key`)
			} : !1;
		},
		LockLostError: (e) => {
			let t = z$3(`LockLostError`, e);
			return t ? {
				...t,
				key: F$2(e, `key`),
				fencingToken: F$2(e, `fencingToken`),
				leaseExpiresAt: F$2(e, `leaseExpiresAt`)
			} : !1;
		},
		LockConcurrencyTooHighError: (e) => {
			let t = z$3(`LockConcurrencyTooHighError`, e);
			if (!t) return !1;
			let n = {
				...t,
				key: F$2(e, `key`),
				concurrency: F$2(e, `concurrency`)
			}, r = F$2(e, `maxConcurrency`);
			return r !== void 0 && (n.maxConcurrency = r), n;
		},
		LockFailedError: (e) => {
			let t = z$3(`LockFailedError`, e);
			return t ? {
				...t,
				key: F$2(e, `key`),
				reason: F$2(e, `reason`)
			} : !1;
		},
		WorkflowStartError: (e) => {
			let t = z$3(`WorkflowStartError`, e);
			return t ? {
				...t,
				runId: F$2(e, `runId`),
				stage: F$2(e, `stage`)
			} : !1;
		},
		RangeError: B$1(`RangeError`),
		ReferenceError: B$1(`ReferenceError`),
		RetryableError: (e) => {
			let t = z$3(`RetryableError`, e);
			if (!t) return !1;
			let n = F$2(e, `retryAfter`), r;
			if (types.isDate(n)) {
				let e = cg$1(n);
				r = Number.isNaN(e) ? Date.now() + 1e3 : e;
			} else if (n && typeof n == `object`) {
				let e = F$2(n, `getTime`);
				if (typeof e == `function`) {
					k$3(`method`, `getTime`);
					let t = e.call(n);
					r = Number.isNaN(t) ? Date.now() + 1e3 : t;
				} else r = Date.now() + 1e3;
			} else if (typeof n == `string` || typeof n == `number`) {
				let e = new Date(n).getTime();
				r = Number.isNaN(e) ? Date.now() + 1e3 : e;
			} else r = Date.now() + 1e3;
			return {
				...t,
				retryAfter: r
			};
		},
		RuntimeDecryptionError: (e) => {
			let t = z$3(`RuntimeDecryptionError`, e);
			if (!t) return !1;
			let n = { ...t }, r = F$2(e, `context`);
			return r !== void 0 && (n.context = r), n;
		},
		StreamError: (e) => {
			let t = z$3(`StreamError`, e);
			if (!t) return !1;
			let n = { ...t }, r = F$2(e, `status`), i = F$2(e, `url`);
			return typeof r == `number` && (n.status = r), typeof i == `string` && (n.url = i), n;
		},
		SyntaxError: B$1(`SyntaxError`),
		TypeError: B$1(`TypeError`),
		URIError: B$1(`URIError`),
		AggregateError: (e) => {
			let t = z$3(`AggregateError`, e);
			return t ? {
				...t,
				errors: F$2(e, `errors`)
			} : !1;
		},
		Error: (e) => {
			if (!types.isNativeError(e)) return !1;
			let t = {
				name: F$2(e, `name`),
				message: F$2(e, `message`),
				stack: m1(e)
			};
			return t1(e, `cause`) && (t.cause = F$2(e, `cause`)), t;
		},
		Float32Array: (e) => types.isFloat32Array(e) && L$3(e),
		Float64Array: (e) => types.isFloat64Array(e) && L$3(e),
		Headers: (e) => I$3(e, Headers.prototype) && function(e) {
			if (P$3(e)) return A$2(e), Array.from(e);
			try {
				return [...p_(e)];
			} catch (t) {
				if (!(t instanceof TypeError)) throw t;
				return k$3(`method`, `Headers[Symbol.iterator]`), Array.from(e);
			}
		}(e),
		Int8Array: (e) => types.isInt8Array(e) && L$3(e),
		Int16Array: (e) => types.isInt16Array(e) && L$3(e),
		Int32Array: (e) => types.isInt32Array(e) && L$3(e),
		Map: (e) => types.isMap(e) && a1(e),
		RegExp: (e) => types.isRegExp(e) && {
			source: ug$1(e),
			flags: dg$1(e)
		},
		Set: (e) => types.isSet(e) && o1(e),
		URL: (e) => I$3(e, URL.prototype) && r1(e),
		WorkflowFunction: (e) => {
			if (typeof e != `function`) return !1;
			let t = F$2(e, `workflowId`);
			return typeof t == `string` && { workflowId: t };
		},
		URLSearchParams: (e) => {
			if (!I$3(e, URLSearchParams.prototype)) return !1;
			let t = i1(e);
			return t === `` ? `.` : t;
		},
		Uint8Array: (e) => types.isUint8Array(e) && L$3(e),
		Uint8ClampedArray: (e) => types.isUint8ClampedArray(e) && L$3(e),
		Uint16Array: (e) => types.isUint16Array(e) && L$3(e),
		Uint32Array: (e) => types.isUint32Array(e) && L$3(e)
	};
}
function g1(e = globalThis) {
	return {
		ArrayBuffer: (t) => R$3(t, e),
		BigInt: (t) => e.BigInt(t),
		BigInt64Array: (t) => new e.BigInt64Array(R$3(t, e)),
		BigUint64Array: (t) => new e.BigUint64Array(R$3(t, e)),
		DataViewBytes: (t) => new e.DataView(R$3(t, e)),
		Date: (t) => new e.Date(t),
		DOMException: (t) => {
			let n = new e.DOMException(t.message, t.name);
			return t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		EvalError: V$3(e, `EvalError`),
		FatalError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//FatalError`)] ?? B$4)(t.message);
			return t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		HookConflictError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//HookConflictError`)] ?? C$5)(t.token, t.conflictingRunId, t.kind === `start` ? { kind: `start` } : void 0);
			return t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		HookForceClaimedError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//HookForceClaimedError`)] ?? w$4)(t.token, t.claimedByRunId, t.claimedByHookId);
			return t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		RateLimitMaxWaitError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//RateLimitMaxWaitError`)] ?? T$3)(t.key, t.wouldAcquireAt);
			return n.message = t.message, t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		LockWaitlistFullError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//LockWaitlistFullError`)] ?? E$4)(t.key);
			return n.message = t.message, t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		LockLostError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//LockLostError`)] ?? D$4)(t.key, t.fencingToken, t.leaseExpiresAt);
			return n.message = t.message, t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		LockConcurrencyTooHighError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//LockConcurrencyTooHighError`)] ?? O$5)(t.key, t.concurrency, t.maxConcurrency);
			return n.message = t.message, t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		LockFailedError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//LockFailedError`)] ?? k$6)(t.key, t.reason);
			return n.message = t.message, t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		WorkflowStartError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//WorkflowStartError`)] ?? r$4)(t.runId, t.stage, t.cause);
			return n.message = t.message, t.stack !== void 0 && (n.stack = t.stack), n;
		},
		RangeError: V$3(e, `RangeError`),
		ReferenceError: V$3(e, `ReferenceError`),
		RetryableError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//RetryableError`)] ?? V$6)(t.message, { retryAfter: new e.Date(t.retryAfter) });
			return t.stack !== void 0 && (n.stack = t.stack), `cause` in t && (n.cause = t.cause), n;
		},
		RuntimeDecryptionError: (t) => {
			let n = e[Symbol.for(`@workflow/errors//RuntimeDecryptionError`)] ?? x$4, r = {};
			`cause` in t && (r.cause = t.cause), t.context !== void 0 && (r.context = t.context);
			let i = new n(t.message, r);
			return t.stack !== void 0 && (i.stack = t.stack), i;
		},
		StreamError: (t) => {
			let n = new (e[Symbol.for(`@workflow/errors//StreamError`)] ?? F$5)(t.message, {
				...`cause` in t ? { cause: t.cause } : {},
				status: t.status,
				url: t.url
			});
			return t.stack !== void 0 && (n.stack = t.stack), n;
		},
		SyntaxError: V$3(e, `SyntaxError`),
		TypeError: V$3(e, `TypeError`),
		URIError: V$3(e, `URIError`),
		AggregateError: (t) => {
			let n = `cause` in t ? { cause: t.cause } : void 0, r = new e.AggregateError(t.errors ?? [], t.message, n);
			return t.stack !== void 0 && (r.stack = t.stack), r;
		},
		Error: (t) => {
			let n = `cause` in t ? { cause: t.cause } : void 0, r = new e.Error(t.message, n);
			return r.name = t.name, t.stack !== void 0 && (r.stack = t.stack), r;
		},
		Float32Array: (t) => new e.Float32Array(R$3(t, e)),
		Float64Array: (t) => new e.Float64Array(R$3(t, e)),
		Headers: (t) => new e.Headers(t),
		Int8Array: (t) => new e.Int8Array(R$3(t, e)),
		Int16Array: (t) => new e.Int16Array(R$3(t, e)),
		Int32Array: (t) => new e.Int32Array(R$3(t, e)),
		Map: (t) => new e.Map(t),
		RegExp: (t) => new e.RegExp(t.source, t.flags),
		Set: (t) => new e.Set(t),
		URL: (t) => new e.URL(t),
		WorkflowFunction: (e) => Object.assign(() => {
			throw Error(`Workflow functions cannot be called directly. Use start() to invoke them.`);
		}, { workflowId: e.workflowId }),
		URLSearchParams: (t) => new e.URLSearchParams(t === `.` ? `` : t),
		Uint8Array: (t) => new e.Uint8Array(R$3(t, e)),
		Uint8ClampedArray: (t) => new e.Uint8ClampedArray(R$3(t, e)),
		Uint16Array: (t) => new e.Uint16Array(R$3(t, e)),
		Uint32Array: (t) => new e.Uint32Array(R$3(t, e))
	};
}
function H$3(e) {
	if (typeof e != `object` || !e || Array.isArray(e)) return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || Object.getPrototypeOf(t) === null;
}
function _1(e, t) {
	return Object.getPrototypeOf(e) === null == (Object.getPrototypeOf(t) === null);
}
function U$3(e, t) {
	if (Object.is(e, t)) return !0;
	if (e instanceof Date && t instanceof Date) return e.getTime() === t.getTime();
	if (e instanceof Uint8Array && t instanceof Uint8Array) return e.length === t.length && e.every((e, n) => e === t[n]);
	if (Array.isArray(e) && Array.isArray(t)) {
		if (e.length !== t.length) return !1;
		for (let n = 0; n < e.length; n++) if (n in e != n in t || !U$3(e[n], t[n])) return !1;
		return !0;
	}
	if (H$3(e) && H$3(t)) {
		let n = Object.keys(e), r = Object.keys(t);
		return _1(e, t) && n.length === r.length && n.every((n, i) => r[i] === n && U$3(e[n], t[n]));
	}
	return !1;
}
function e0(e, t, n = [], r = []) {
	if (Object.is(e, t)) return r;
	if (Array.isArray(e) && Array.isArray(t)) {
		if (t0(e) || t0(t)) return r.push({
			op: `set`,
			path: n,
			value: t
		}), r;
		if (t.length >= e.length && e.every((e, n) => U$3(e, t[n]))) t.length > e.length && r.push({
			op: `append`,
			path: n,
			items: t.slice(e.length)
		});
		else if (t.length === e.length) for (let i = 0; i < t.length; i++) e0(e[i], t[i], [...n, i], r);
		else r.push({
			op: `set`,
			path: n,
			value: t
		});
		return r;
	}
	if (H$3(e) && H$3(t) && _1(e, t)) {
		let i = Object.keys(e), a = Object.keys(t);
		for (let e of i) Object.hasOwn(t, e) || r.push({
			op: `del`,
			path: [...n, e]
		});
		for (let i of a) Object.hasOwn(e, i) ? e0(e[i], t[i], [...n, i], r) : r.push({
			op: `set`,
			path: [...n, i],
			value: t[i]
		});
		return [...i.filter((e) => Object.hasOwn(t, e)), ...a.filter((t) => !Object.hasOwn(e, t))].some((e, t) => e !== a[t]) && r.push({
			op: `order`,
			path: n,
			keys: a
		}), r;
	}
	return U$3(e, t) || r.push({
		op: `set`,
		path: n,
		value: t
	}), r;
}
function t0(e) {
	for (let t = 0; t < e.length; t++) if (!(t in e)) return !0;
	return !1;
}
function n0(e, t, n, r) {
	if (Object.is(e, t)) return e;
	if (typeof t != `object` || !t) return t;
	let i = n.get(t);
	if (i !== void 0) return i;
	let a = r?.has(t) === !0;
	if (Object.isFrozen(t)) {
		let r = !a && U$3(e, t) ? e : t;
		return n.set(t, r), r;
	}
	if (Array.isArray(e) && Array.isArray(t)) {
		if (t0(e) || t0(t)) return t;
		n.set(t, t);
		let i = !a && e.length === t.length;
		for (let a = 0; a < t.length; a++) {
			if (a >= e.length) continue;
			let o = n0(e[a], t[a], n, r);
			t[a] = o, Object.is(o, e[a]) || (i = !1);
		}
		return i && n.set(t, e), i ? e : t;
	}
	if (H$3(e) && H$3(t) && _1(e, t)) {
		n.set(t, t);
		let i = Object.keys(e), o = Object.keys(t), s = !a && i.length === o.length && i.every((e, t) => o[t] === e);
		for (let i of o) {
			if (!Object.hasOwn(e, i)) {
				s = !1;
				continue;
			}
			let a = n0(e[i], t[i], n, r);
			i0(t, i, a), Object.is(a, e[i]) || (s = !1);
		}
		return s && n.set(t, e), s ? e : t;
	}
	return !a && U$3(e, t) ? e : t;
}
function r0(e) {
	try {
		return JSON.stringify(e)?.length ?? 0;
	} catch {
		return 2 ** 53 - 1;
	}
}
function i0(e, t, n) {
	!Object.hasOwn(e, t) && t in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		writable: !0,
		configurable: !0
	}) : e[t] = n;
}
function a0(e) {
	let t = Object.getPrototypeOf(e) === null ? Object.create(null) : {};
	for (let n of Object.keys(e)) i0(t, n, e[n]);
	return t;
}
function W$2(e, t, n, r, i) {
	if (n === t.length) return r(e);
	let a = t[n];
	if (Array.isArray(e)) {
		let o = i.has(e) ? e : e.slice();
		return i.add(o), o[Number(a)] = W$2(e[Number(a)], t, n + 1, r, i), o;
	}
	if (!H$3(e)) throw Error(`State change does not match its base`);
	let o = i.has(e) ? e : a0(e);
	return i.add(o), i0(o, String(a), W$2(function(e, t) {
		return Object.hasOwn(e, t) ? e[t] : void 0;
	}(e, String(a)), t, n + 1, r, i)), o;
}
var o0 = class {
	flat;
	recordTag;
	length;
	refs;
	records;
	constructor(e, t) {
		this.flat = e, this.recordTag = t, this.length = e.length;
	}
	pinned(e, t, n) {
		let r = this.recordValues().get(s0(e, t));
		if (r === void 0) return;
		let i = this.references(), a = (e) => i[e] > 1, o = /* @__PURE__ */ new WeakSet(), s = /* @__PURE__ */ new Map(), c = (e) => {
			let t = this.flat[e];
			if (typeof t != `object` || !t) return !1;
			let n = s.get(e);
			if (n !== void 0) return n;
			s.set(e, !0);
			let r = l0(this.flat[e]).map(c).includes(!0) || a(e);
			return s.set(e, r), r;
		}, l = (e, t) => {
			if (typeof t != `object` || !t) return !1;
			if (!s.has(e)) {
				s.set(e, !0);
				let n = u(e, t);
				s.set(e, n || a(e));
			}
			let n = s.get(e) === !0;
			return n && o.add(t), n;
		}, u = (e, t) => {
			let n = function(e, t) {
				let n = t;
				if (Array.isArray(e) && e[0] === `null`) {
					let t = [];
					for (let r = 1; r < e.length; r += 2) t.push([e[r + 1], n[e[r]]]);
					return t;
				}
				if (Array.isArray(e) && typeof e[0] != `string` && e[0] !== -7) return e.flatMap((e, t) => typeof e == `number` && e >= 0 ? [[e, n[t]]] : []);
				if (c0(e)) return Object.keys(e).map((t) => [e[t], n[t]]);
			}(this.flat[e], t);
			return n === void 0 ? l0(this.flat[e]).map(c).includes(!0) : n.map(([e, t]) => l(e, t)).includes(!0);
		};
		return l(r, n), o;
	}
	references() {
		if (this.refs !== void 0) return this.refs;
		let e = new Uint32Array(this.length);
		for (let t = 0; t < this.length; t++) for (let n of l0(this.flat[t])) n < this.length && e[n]++;
		return this.refs = e, e;
	}
	recordValues() {
		if (this.records !== void 0) return this.records;
		let e = /* @__PURE__ */ new Map();
		for (let t = 0; t < this.length; t++) {
			let n = this.flat[t];
			if (!Array.isArray(n) || n[0] !== this.recordTag || typeof n[1] != `number`) continue;
			let r = this.flat[n[1]];
			if (!c0(r)) continue;
			let i = (e) => typeof r[e] == `number` ? this.flat[r[e]] : void 0, a = i(`logId`), o = i(`version`);
			i(`kind`) === `full` && typeof a == `string` && typeof o == `string` && typeof r.value == `number` && e.set(s0(a, o), r.value);
		}
		return this.records = e, e;
	}
};
function s0(e, t) {
	return JSON.stringify([e, t]);
}
function c0(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function l0(e) {
	if (typeof e != `object` || !e) return [];
	if (!Array.isArray(e)) return G$1(Object.values(e));
	let t = e[0];
	return typeof t == `string` ? t === `Map` || t === `Set` ? G$1(e.slice(1)) : t === `null` ? G$1(e.filter((e, t) => t >= 2 && t % 2 == 0)) : typeof e[1] == `number` ? G$1([e[1]]) : [] : G$1(t === -7 ? e.filter((e, t) => t >= 3 && t % 2 == 1) : e);
}
function G$1(e) {
	return e.filter((e) => typeof e == `number` && e >= 0);
}
var K$2 = class extends Error {
	name = `WorkflowStateMissingError`;
};
function p0(e) {
	return e === `run-input` ? `run` : e.eventType === `hook_received` && e.eventId ? `hook:${e.eventId}` : void 0;
}
const m0 = /* @__PURE__ */ new Map();
function h0(e) {
	return JSON.stringify(e).length;
}
var g0 = class {
	id;
	path;
	constructor(e, t) {
		this.id = e, this.path = t;
	}
};
const _0 = Symbol.for(`@workflow/core//state-refs-opaque`), ev = /* @__PURE__ */ new Set([
	`null`,
	`Object`,
	`DataView`,
	`Float16Array`,
	`Temporal.Duration`,
	`Temporal.Instant`,
	`Temporal.PlainDate`,
	`Temporal.PlainTime`,
	`Temporal.PlainDateTime`,
	`Temporal.PlainMonthDay`,
	`Temporal.PlainYearMonth`,
	`Temporal.ZonedDateTime`
]);
function tv(e) {
	let t = globalThis.atob(e === `.` ? `` : e), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
	return n.buffer;
}
const q = (e) => (t) => new e(tv(t)), nv = {
	ArrayBuffer: tv,
	BigInt: (e) => BigInt(e),
	BigInt64Array: q(BigInt64Array),
	BigUint64Array: q(BigUint64Array),
	DataViewBytes: q(DataView),
	Date: (e) => new Date(e),
	Float32Array: q(Float32Array),
	Float64Array: q(Float64Array),
	Int8Array: q(Int8Array),
	Int16Array: q(Int16Array),
	Int32Array: q(Int32Array),
	Map: (e) => new Map(e),
	RegExp: (e) => new RegExp(e.source, e.flags),
	Set: (e) => new Set(e),
	URL: (e) => new URL(e),
	URLSearchParams: (e) => new URLSearchParams(e === `.` ? `` : e),
	Uint8Array: q(Uint8Array),
	Uint8ClampedArray: q(Uint8ClampedArray),
	Uint16Array: q(Uint16Array),
	Uint32Array: q(Uint32Array)
};
function rv(e) {
	if (e && typeof e == `object` && !Object.isFrozen(e) && !ArrayBuffer.isView(e)) {
		Object.freeze(e);
		for (let t of Object.keys(e)) rv(e[t]);
	}
}
function J$2(e, t) {
	if (typeof e != `string` || e.length === 0 || e.length > 256) throw Error(`Invalid ${t}`);
	return e;
}
function Y$1(e) {
	if (ArrayBuffer.isView(e)) return !0;
	switch (Object.prototype.toString.call(e)) {
		case `[object Date]`: return iv(() => Date.prototype.getTime.call(e));
		case `[object Map]`: return iv(() => Map.prototype.has.call(e, void 0));
		case `[object Set]`: return iv(() => Set.prototype.has.call(e, void 0));
		case `[object ArrayBuffer]`: return iv(() => Reflect.apply(Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, `byteLength`)?.get, e, []));
		default: return !1;
	}
}
function iv(e) {
	try {
		return e(), !0;
	} catch {
		return !1;
	}
}
function av(e, t, n) {
	let r = Object.prototype.toString.call(e);
	if (r !== `[object Map]` && r !== `[object Set]` || (n.get(e) ?? -1) >= t) return !0;
	if (t > 256) return !1;
	let i = !0, a = (e) => {
		i && (typeof e != `object` || !e ? (typeof e == `function` || typeof e == `symbol`) && (i = !1) : ov.has(e) || (Y$1(e) ? av(e, t + 1, n) || (i = !1) : sv(e, t + 1, n) || (i = !1)));
	};
	return r === `[object Map]` ? Map.prototype.forEach.call(e, (e, t) => {
		a(t), a(e);
	}) : Set.prototype.forEach.call(e, (e) => a(e)), i && n.set(e, t), i;
}
const ov = e(`@workflow/core//frozen-state`, 1, () => /* @__PURE__ */ new WeakSet());
function sv(e, t = 0, n) {
	if (typeof e != `object` || !e) return !1;
	if (ov.has(e)) return !0;
	if (t > 256 || !Object.isFrozen(e) || !Array.isArray(e) && !H$3(e)) return !1;
	n ??= /* @__PURE__ */ new Map();
	for (let t of Object.keys(e)) {
		let n = Object.getOwnPropertyDescriptor(e, t);
		if (n === void 0 || !(`value` in n)) return !1;
	}
	let r = Array.isArray(e) ? e : Object.keys(e).map((t) => e[t]);
	for (let e of r) if (typeof e != `object` || !e) {
		if (typeof e == `function` || typeof e == `symbol`) return !1;
	} else if (!ov.has(e)) {
		if (Y$1(e)) {
			if (!av(e, t + 1, n)) return !1;
		} else if (!sv(e, t + 1, n)) return !1;
	}
	return ov.add(e), !0;
}
function cv(e) {
	let t = [], n = Object.prototype.toString.call(e);
	if (n === `[object Map]` || n === `[object Set]`) try {
		return n === `[object Map]` ? Map.prototype.forEach.call(e, (e, n) => {
			t.push(n, e);
		}) : Set.prototype.forEach.call(e, (e) => {
			t.push(e);
		}), t;
	} catch {}
	for (let n of Object.keys(e)) t.push(e[n]);
	return t;
}
function lv() {
	return globalThis.crypto.randomUUID();
}
var uv = class e {
	allocateId;
	constructor(e = lv) {
		this.allocateId = e;
	}
	versions = /* @__PURE__ */ new Map();
	versionOf = /* @__PURE__ */ new WeakMap();
	owners = /* @__PURE__ */ new WeakMap();
	recentInputs = [];
	order = /* @__PURE__ */ new Map();
	latestOfLog = /* @__PURE__ */ new Map();
	reading;
	inside = /* @__PURE__ */ new WeakSet();
	standalone = !1;
	writesSourceRefs = !0;
	writesRecords = !0;
	forStep() {
		let t = new e(this.allocateId);
		return t.parent = this, t.registrations = this.registrations, t.sources = this.sources, t.strings = this.strings, t.recentInputs = [...this.recentInputs], t.standalone = this.standalone, t.writesSourceRefs = this.writesSourceRefs, t.writesRecords = this.writesRecords, Object.assign(t.stats, this.stats), t;
	}
	version(e) {
		return this.versions.get(e) ?? this.parent?.version(e);
	}
	versionOfValue(e) {
		return this.versionOf.get(e) ?? this.parent?.versionOfValue(e);
	}
	ownerOf(e) {
		return this.owners.get(e) ?? this.parent?.ownerOf(e);
	}
	rank(e) {
		return this.order.get(e) ?? this.parent?.rank(e) ?? 0;
	}
	latestVersionOf(e) {
		let t = this.latestOfLog.get(e);
		return (t === void 0 ? void 0 : this.versions.get(t)) ?? this.parent?.latestVersionOf(e);
	}
	static standalone() {
		let t = new e();
		return t.standalone = !0, t;
	}
	sources = /* @__PURE__ */ new Map();
	strings = /* @__PURE__ */ new Map();
	parent;
	registrations = { count: 0 };
	stats = {
		refs: 0,
		patches: 0,
		full: 0,
		sourceRefs: 0,
		recoveryFetches: 0,
		recoveryBytes: 0,
		recoveryMs: 0,
		collectedReplayContexts: 0
	};
	readFlattened(e, t) {
		let n = this.reading;
		this.reading = e instanceof o0 ? e : Array.isArray(e) ? new o0(e, "StateRefV1") : void 0;
		try {
			return t();
		} finally {
			this.reading = n;
		}
	}
	beginWrite() {
		this.inside = /* @__PURE__ */ new WeakSet();
	}
	reduce = (e) => this.reduceValue(e, !0);
	reduceInput = (e) => this.reduceValue(e, !1);
	reduceValue(e, t) {
		return typeof e != `object` || !e ? !1 : this.inside.has(e) ? (this.markInside(e), !1) : this.standalone || !this.writesRecords || !sv(e) ? !1 : this.reduceTracked(e, t);
	}
	markInside(e) {
		if (Y$1(e)) return;
		let t = Array.isArray(e) ? e : Object.keys(e).map((t) => e[t]);
		for (let e of t) typeof e == `object` && e && !this.isKnown(e) && this.inside.add(e);
	}
	isKnown(e) {
		let t = this.versionOfValue(e);
		return t !== void 0 && this.version(t) !== void 0;
	}
	markOps(e) {
		for (let t of e) {
			let e = t.op === `set` ? [t.value] : t.op === `append` ? t.items : [];
			for (let t of e) typeof t == `object` && t && !this.isKnown(t) && this.inside.add(t);
		}
	}
	findBase(e) {
		let t = /* @__PURE__ */ new Map(), n = [e], r;
		for (; n.length > 0;) {
			let r = n.pop();
			if (typeof r != `object` || !r || r !== e && this.versionOfValue(r) !== void 0) continue;
			let i = r === e ? void 0 : this.ownerOf(r);
			if (i !== void 0) t.set(i, (t.get(i) ?? 0) + 1);
			else if (!Y$1(r)) {
				if (Array.isArray(r)) for (let e of r) n.push(e);
				else for (let e of Object.keys(r)) n.push(r[e]);
			}
		}
		if (t.size === 0) return this.closestInput(e);
		for (let [e, n] of t) {
			if (this.version(e) === void 0) continue;
			let i = r === void 0 ? -1 : t.get(r);
			(n > i || n === i && this.rank(e) > this.rank(r)) && (r = e);
		}
		return r;
	}
	closestInput(e) {
		let t, n = 1 / 0;
		for (let r of this.recentInputs) {
			let i = this.version(r);
			if (i === void 0) continue;
			let a = e0(i.value, e);
			if (a.some((e) => e.op === `set` && e.path.length === 0)) continue;
			let o = r0(a);
			o < n && (t = r, n = o);
		}
		return t;
	}
	register(e, t) {
		this.versions.set(e, t), this.order.set(e, ++this.registrations.count), this.latestOfLog.set(t.logId, e);
		let { value: n } = t;
		if (typeof n != `object` || !n) return;
		this.versionOf.set(n, e);
		let r = [n];
		for (; r.length > 0;) {
			let t = r.pop();
			if (typeof t != `object` || !t) continue;
			let n = this.ownerOf(t) !== void 0;
			if (this.owners.set(t, e), !(n || Y$1(t))) {
				if (Array.isArray(t)) for (let e of t) r.push(e);
				else for (let e of Object.keys(t)) r.push(t[e]);
			}
		}
	}
	shareWithPrevious(e, t, n) {
		let r = this.latestVersionOf(e)?.value;
		if (typeof r != `object` || !r || typeof n != `object` || !n) return n;
		let i = this.reading?.pinned(e, t, n);
		return i === void 0 ? n : n0(r, n, /* @__PURE__ */ new Map(), i);
	}
	reduceSourceRef = (e) => e instanceof g0 && [e.id, e.path];
	reviveSourceRef = ([e, t]) => new g0(J$2(e, `state source id`), t);
	revive = (e) => this.reviveRecord(e, !0);
	reviveInput = (e) => this.reviveRecord(e, !1);
	reviveRecord(e, t) {
		switch (e.kind) {
			case `source`: return this.reviveSource(e);
			case `ref`:
			case `patch`:
			case `full`: return this.reviveTracked(e, t);
			default: throw Error(`Unknown workflow state record`);
		}
	}
	reduceTracked(e, t) {
		let n = this.versionOfValue(e), r = n === void 0 ? void 0 : this.version(n);
		if (n !== void 0 && r !== void 0) return this.stats.refs++, {
			kind: `ref`,
			logId: r.logId,
			version: n
		};
		let i = this.findBase(e), a = i === void 0 ? void 0 : this.version(i);
		if (i !== void 0 && a !== void 0) {
			let n = e0(a.value, e);
			if (n.length === 0) return t && this.versionOf.set(e, i), this.stats.refs++, {
				kind: `ref`,
				logId: a.logId,
				version: i
			};
			let r = a.bytesSinceFull + r0(n), o = a.recordsSinceFull + 1, s = this.snapshotRule(e, r, a.measured), { measured: c } = s, l = s.snapshot || o >= 1e3, u = n.some((e) => e.op === `set` && e.path.length === 0);
			if (!l && !u) {
				let s = this.allocateId();
				return t && this.register(s, {
					logId: a.logId,
					value: e,
					bytesSinceFull: r,
					recordsSinceFull: o,
					measured: c
				}), this.stats.patches++, this.markOps(n), {
					kind: `patch`,
					logId: a.logId,
					base: i,
					version: s,
					ops: this.withSourceRefs(n)
				};
			}
			return this.writeFull(e, a.logId, t, c);
		}
		return this.writeFull(e, this.allocateId(), t, void 0);
	}
	writeFull(e, t, n, r) {
		let i = this.allocateId();
		return n && this.register(i, {
			logId: t,
			value: e,
			bytesSinceFull: 0,
			recordsSinceFull: 0,
			measured: r && {
				bytes: r.bytes,
				at: 0
			}
		}), this.stats.full++, this.markInside(e), {
			kind: `full`,
			logId: t,
			version: i,
			value: Array.isArray(e) ? e.slice() : Object.getPrototypeOf(e) === null ? Object.assign(Object.create(null), e) : { ...e }
		};
	}
	snapshotRule(e, t, n) {
		if (t <= 65536) return {
			snapshot: !1,
			measured: n
		};
		if (n !== void 0 && t >= n.at) {
			let e = n.bytes - (t - n.at);
			if (2 * t <= e) return {
				snapshot: !1,
				measured: n
			};
		}
		let r = function(e) {
			try {
				return JSON.stringify(e)?.length ?? 0;
			} catch {
				return 0;
			}
		}(e);
		return {
			snapshot: 2 * t > r,
			measured: {
				bytes: r,
				at: t
			}
		};
	}
	reviveTracked(e, t) {
		let n = J$2(e.logId, `workflow state log`), r = J$2(e.version, `workflow state version`), i = this.version(r);
		if (e.kind === `ref`) {
			if (i?.logId !== n) throw new K$2(`Missing workflow state version ${n}:${r}`);
			return t || (this.recentInputs = [r, ...this.recentInputs.filter((e) => e !== r)].slice(0, 4)), i.value;
		}
		if (i !== void 0) return i.value;
		let a, o, s = 0, c = 0, l;
		if (e.kind === `full`) o = e.value, this.assertKnownTypes(o), l = this.placeholders.size > 0 && this.holdsPlaceholder(o), a = l ? o : this.shareWithPrevious(n, r, o);
		else {
			let t = typeof e.base == `string` ? this.version(e.base) : void 0;
			if (t?.logId !== n) throw new K$2(`Missing workflow state base ${n}:${String(e.base)}`);
			if (!Array.isArray(e.ops)) throw Error(`Invalid workflow state change`);
			let r = this.resolveSourceRefs(e.ops);
			this.assertKnownTypes(r), o = r, a = function(e, t) {
				let n = /* @__PURE__ */ new WeakSet(), r = e;
				for (let e of t) if (e.op === `set`) r = W$2(r, e.path, 0, () => e.value, n);
				else if (e.op === `append`) r = W$2(r, e.path, 0, (t) => {
					if (!Array.isArray(t)) throw Error(`State append does not match its base`);
					if (n.has(t)) {
						for (let n of e.items) t.push(n);
						return t;
					}
					let r = [...t, ...e.items];
					return n.add(r), r;
				}, n);
				else if (e.op === `order`) r = W$2(r, e.path, 0, (t) => {
					if (!H$3(t) || e.keys.length !== Object.keys(t).length || !e.keys.every((e) => Object.hasOwn(t, e))) throw Error(`State key order does not match its base`);
					let r = Object.getPrototypeOf(t) === null ? Object.create(null) : {};
					for (let n of e.keys) i0(r, n, t[n]);
					return n.add(r), r;
				}, n);
				else {
					let t = e.path.slice(0, -1), i = e.path[e.path.length - 1];
					r = W$2(r, t, 0, (e) => {
						if (!H$3(e)) throw Error(`State delete does not match its base`);
						let t = n.has(e) ? e : a0(e);
						return n.add(t), delete t[String(i)], t;
					}, n);
				}
				return r;
			}(t.value, r), s = t.bytesSinceFull + r0(r), c = t.recordsSinceFull + 1, l = this.placeholders.size > 0 && this.holdsPlaceholder(o);
		}
		return l || (rv(a), t && this.register(r, {
			logId: n,
			value: a,
			bytesSinceFull: s,
			recordsSinceFull: c
		})), a;
	}
	addSource(e, t) {
		if (J$2(e, `state source id`), this.sources.has(e)) return;
		let n = [], r = /* @__PURE__ */ new Map(), i = h0(e), a = (t, o) => {
			if (n.length > 64) return;
			if (typeof t == `string`) return t.length < 128 ? void 0 : (i + o < t.length && this.strings.size < 1e4 && !this.strings.has(t) && this.strings.set(t, {
				id: e,
				path: n.slice()
			}), t);
			if (typeof t != `object` || !t) return;
			let s = n.length, c = r.get(t);
			if (c?.has(s)) return c.get(s);
			c === void 0 && (c = /* @__PURE__ */ new Map(), r.set(t, c));
			let l, u = (e, t) => {
				n.push(e);
				let r = a(t, o + 1 + (typeof e == `number` ? String(e).length : h0(e)));
				n.pop(), r !== void 0 && (l ??= /* @__PURE__ */ new Map()).set(e, r);
			};
			if (Array.isArray(t)) for (let e = 0; e < t.length; e++) u(e, t[e]);
			else if (H$3(t)) for (let e of Object.keys(t)) u(e, t[e]);
			return c.set(s, l), l;
		};
		this.sources.set(e, a(t, 2) ?? m0);
	}
	reviveSource(e) {
		let t = J$2(e.id, `state source id`);
		return this.addSource(t, e.value), e.value;
	}
	withSourceRefs(e) {
		if (!this.writesSourceRefs || this.strings.size === 0) return [...e];
		let t = (e) => {
			if (typeof e == `string`) {
				let t = e.length >= 128 ? this.strings.get(e) : void 0;
				return t === void 0 ? e : (this.stats.sourceRefs++, new g0(t.id, t.path));
			}
			if (Array.isArray(e)) return e.map(t);
			if (H$3(e)) {
				let n = Object.getPrototypeOf(e) === null ? Object.create(null) : {};
				for (let r of Object.keys(e)) n[r] = t(e[r]);
				return n;
			}
			return e;
		};
		return e.map(t);
	}
	resolveSourceRefs(e) {
		if (e instanceof g0) {
			let t = this.sources.get(e.id);
			if (t === void 0) throw new K$2(`Missing workflow state source ${e.id}`);
			let n = function(e, t) {
				if (!Array.isArray(t)) return;
				let n = e;
				for (let e of t) {
					if (typeof n == `string` || n === void 0 || typeof e != `string` && typeof e != `number`) return;
					n = n.get(e);
				}
				return typeof n == `string` ? n : void 0;
			}(t, e.path);
			if (n === void 0) throw new K$2(`Missing workflow state source field`);
			return n;
		}
		if (Array.isArray(e)) return e.map((e) => this.resolveSourceRefs(e));
		if (e?.[_0] === !0) return e;
		if (H$3(e)) {
			let t = Object.getPrototypeOf(e) === null ? Object.create(null) : {};
			for (let n of Object.keys(e)) t[n] = this.resolveSourceRefs(e[n]);
			return t;
		}
		return e;
	}
	allowPlaceholders = !1;
	placeholders = /* @__PURE__ */ new Set();
	placeholderFor(e) {
		if (e.kind === `source` || e.kind === `full`) return e.value;
		let t = `<state ${String(e.version)}>`;
		return this.placeholders.add(t), t;
	}
	holdsPlaceholder(e) {
		let t = /* @__PURE__ */ new Map(), n = 1e5, r = (e, i) => {
			if (typeof e == `string`) return this.placeholders.has(e);
			if (i > 256 || typeof e != `object` || !e || (t.get(e) ?? 1 / 0) <= i) return !1;
			if (t.set(e, i), --n < 0) return !0;
			for (let t of cv(e)) if (r(t, i + 1)) return !0;
			return !1;
		};
		return r(e, 0);
	}
	assertKnownTypes(e) {
		if (this.allowPlaceholders) return;
		let t = /* @__PURE__ */ new Map(), n = (e, r) => {
			if (r > 256 || typeof e != `object` || !e || (t.get(e) ?? 1 / 0) <= r) return;
			if (t.set(e, r), e[_0] === !0) throw Error(`Workflow state holds a value that cannot be recovered without running workflow code`);
			let i = Object.prototype.toString.call(e);
			if (i === `[object Map]`) Map.prototype.forEach.call(e, (e, t) => {
				n(t, r + 1), n(e, r + 1);
			});
			else if (i === `[object Set]`) Set.prototype.forEach.call(e, (e) => n(e, r + 1));
			else for (let t of Object.keys(e)) n(e[t], r + 1);
		};
		n(e, 0);
	}
	ingest(e, t = {}, n) {
		let r = new TextDecoder().decode(e);
		if (n === void 0 && !r.includes(`StateRefV1`)) return;
		let i = () => ({ [_0]: !0 }), a = (e) => typeof e == `string` ? e === `StateRefV1` ? this.revive : e === `StateSrcV1` ? this.reviveSourceRef : Object.hasOwn(t, e) ? t[e] : Object.hasOwn(nv, e) ? nv[e] : ev.has(e) ? void 0 : i : void 0, o = new Proxy({}, {
			get: (e, t) => a(t),
			has: (e, t) => a(t) !== void 0,
			getOwnPropertyDescriptor: (e, t) => {
				let n = a(t);
				return n === void 0 ? void 0 : {
					value: n,
					enumerable: !0,
					configurable: !0
				};
			}
		}), s = JSON.parse(r), c = this.readFlattened(s, () => cn$1(s, o));
		n !== void 0 && this.addSource(n, c);
	}
	needsRecovery(t) {
		if (!new TextDecoder().decode(t).includes(`StateRefV1`)) return !1;
		let n = new e();
		for (let [e, t] of this.versions) n.versions.set(e, t);
		for (let [e, t] of this.sources) n.sources.set(e, t);
		try {
			return n.ingest(t), !1;
		} catch {
			return !0;
		}
	}
};
const X$1 = e(`@workflow/core//state-ref-contexts`, 1, () => ({
	globals: /* @__PURE__ */ new WeakMap(),
	data: /* @__PURE__ */ new WeakMap()
}));
function dv(e, t) {
	X$1.globals.set(e, t);
}
function fv(e) {
	return X$1.globals.get(e);
}
function pv(e, t, n) {
	t !== void 0 && X$1.globals.get(e)?.addSource(t, n);
}
function mv(e, t) {
	typeof e == `object` && e && t && X$1.data.set(e, t);
}
function hv(e, t) {
	typeof e == `object` && e && t && (X$1.replayInputs ??= /* @__PURE__ */ new WeakMap(), X$1.replayInputs).set(e, new WeakRef(t));
}
function gv(e) {
	if (typeof e != `object` || !e) return !1;
	let t = X$1.replayInputs?.get(e);
	return t !== void 0 && t.deref() === void 0;
}
function _v(e) {
	if (typeof e == `object` && e) return X$1.data.get(e) ?? X$1.replayInputs?.get(e)?.deref();
}
function ey(e) {
	if (e === void 0) return {};
	let { recoveryFetches: t, recoveryBytes: n, recoveryMs: r, collectedReplayContexts: i } = e.stats;
	return {
		"workflow.state_refs.recovery_fetches": t,
		"workflow.state_refs.recovery_bytes": n,
		"workflow.state_refs.recovery_ms": r,
		"workflow.state_refs.collected_replay_contexts": i
	};
}
function ty(e) {
	if (e === void 0) return;
	let { refs: t, patches: n, full: r, sourceRefs: i } = e.stats;
	return {
		refs: t,
		patches: n,
		full: r,
		sourceRefs: i
	};
}
function ny(e, t) {
	let n = ty(e);
	return n === void 0 || t === void 0 ? {} : {
		"workflow.state_refs.refs": n.refs - t.refs,
		"workflow.state_refs.patches": n.patches - t.patches,
		"workflow.state_refs.full": n.full - t.full,
		"workflow.state_refs.source_refs": n.sourceRefs - t.sourceRefs
	};
}
function ry() {
	try {
		return typeof process < `u` && process.env?.WORKFLOW_DISABLE_COMPRESSION === `1`;
	} catch {
		return !1;
	}
}
function Z$1() {
	try {
		return globalThis.process?.getBuiltinModule?.(`node:zlib`);
	} catch {}
}
function iy() {
	let e = Z$1();
	return typeof e?.zstdCompressSync == `function` && typeof e?.zstdDecompressSync == `function`;
}
function ay() {
	return typeof CompressionStream == `function` && typeof DecompressionStream == `function`;
}
async function oy(e, t, n) {
	let r = t.writable.getWriter(), i = r.write(e).then(() => r.close());
	i.catch(() => {});
	let a = [], o = 0, s = t.readable.getReader();
	for (;;) {
		let { done: e, value: t } = await s.read();
		if (e) break;
		if (a.push(t), o += t.length, n !== void 0 && o > n) throw await s.cancel().catch(() => {}), new ly(n);
	}
	await i;
	let c = new Uint8Array(o), l = 0;
	for (let e of a) c.set(e, l), l += e.length;
	return c;
}
async function sy(e) {
	return oy(e, new CompressionStream(`gzip`));
}
async function cy(e, t) {
	return oy(e, new DecompressionStream(`gzip`), t);
}
var ly = class extends Error {
	maxOutputBytes;
	constructor(e) {
		super(`Decompressed payload exceeds ${e} bytes`), this.maxOutputBytes = e, this.name = `DecompressedSizeLimitError`;
	}
};
function uy(e) {
	let t = e?.constants?.ZSTD_c_compressionLevel;
	return t === void 0 ? void 0 : { params: { [t]: 3 } };
}
function dy(e) {
	let t = Z$1();
	return new Uint8Array(t.zstdCompressSync(e, uy(t)));
}
function fy(e) {
	let t = e.constants ?? {}, n = {};
	return t.ZSTD_c_compressionLevel !== void 0 && (n[t.ZSTD_c_compressionLevel] = 3), t.ZSTD_c_windowLog !== void 0 && (n[t.ZSTD_c_windowLog] = 27), t.ZSTD_c_hashLog !== void 0 && (n[t.ZSTD_c_hashLog] = 20), t.ZSTD_c_checksumFlag !== void 0 && (n[t.ZSTD_c_checksumFlag] = 1), n;
}
let Q$2;
function py() {
	if (Q$2 !== void 0) return Q$2;
	Q$2 = !1;
	let e = Z$1();
	if (!iy() || !e) return !1;
	try {
		let t = /* @__PURE__ */ new Uint8Array(4096), n = 0x9e3779b9;
		for (let e = 0; e < t.length; e++) n ^= n << 13, n ^= n >>> 17, n ^= n << 5, t[e] = n & 255;
		Q$2 = e.zstdCompressSync(t, {
			params: fy(e),
			dictionary: t
		}).byteLength < 512;
	} catch {
		Q$2 = !1;
	}
	return Q$2;
}
async function my(e, t, n) {
	let r = Z$1();
	if (!r?.zstdCompressSync || !py()) throw Error(`zstd dictionary compression is not available`);
	let i = {
		params: fy(r),
		dictionary: t
	};
	return n?.preferAsync && e.length >= 262144 && typeof r.zstdCompress == `function` ? new Promise((t, n) => {
		r.zstdCompress(e, i, (e, r) => {
			e ? n(e) : t(new Uint8Array(r));
		});
	}) : new Uint8Array(r.zstdCompressSync(e, i));
}
function hy(e, t, n) {
	let r = Z$1();
	if (!r?.zstdDecompressSync || !py()) throw Error(`zstd dictionary decompression is not available`);
	try {
		let i = r.zstdDecompressSync(e, {
			dictionary: t,
			...n === void 0 ? {} : { maxOutputLength: n }
		});
		return new Uint8Array(i.buffer, i.byteOffset, i.byteLength);
	} catch (e) {
		throw n !== void 0 && e?.code === `ERR_BUFFER_TOO_LARGE` ? new ly(n) : e;
	}
}
function $$1(e, t, n, r) {
	e && (e.recorded = !0, e.compressed = t !== `none`, e.codec = t, e.uncompressedBytes = n, e.storedBytes = r);
}
async function gy(e, t, n, r) {
	if (!(e instanceof Uint8Array)) return e;
	if (!t || e.length < 1024 || ry()) return $$1(n, `none`, e.length, e.length), e;
	let i = function(e) {
		let t = function() {
			try {
				let e = process.env?.WORKFLOW_COMPRESSION_CODEC;
				return e === `gzip` || e === `zstd` ? e : void 0;
			} catch {}
		}();
		return e === `gzip` || t === `gzip` ? ay() ? `gzip` : `none` : iy() ? `zstd` : ay() ? `gzip` : `none`;
	}(t);
	if (i === `none`) return $$1(n, `none`, e.length, e.length), e;
	let a = i === `zstd` ? r?.preferAsync && e.length >= 262144 ? await function(e) {
		let t = Z$1();
		return typeof t?.zstdCompress == `function` ? new Promise((n, r) => {
			t.zstdCompress(e, uy(t), (e, t) => {
				e ? r(e) : n(new Uint8Array(t));
			});
		}) : Promise.resolve(dy(e));
	}(e) : dy(e) : await sy(e), o = i === `zstd` ? T.ZSTD : T.GZIP, s = 4 + a.length;
	return s >= e.length * .95 ? ($$1(n, `none`, e.length, e.length), e) : ($$1(n, i, e.length, s), eg$1(o, a));
}
async function _y(e, t, n) {
	if (!(e instanceof Uint8Array)) return e;
	let r = tg$1(e);
	if (r === T.ZSTD) {
		let { payload: r } = E$1(e), i = function(e, t) {
			let n = Z$1();
			if (!n?.zstdDecompressSync) throw Error(`Compressed (zstd) workflow data encountered but node:zlib zstd support is not available in this runtime (requires Node.js 22.15+). In the browser, register a zstd decoder via registerZstdDecoder (serialization-format.ts).`);
			if (t === void 0) return new Uint8Array(n.zstdDecompressSync(e));
			try {
				return new Uint8Array(n.zstdDecompressSync(e, { maxOutputLength: t }));
			} catch (e) {
				throw e?.code === `ERR_BUFFER_TOO_LARGE` ? new ly(t) : e;
			}
		}(r, n?.maxOutputBytes);
		return $$1(t, `zstd`, i.length, e.length), i;
	}
	if (r === T.GZIP) {
		if (!ay()) throw Error(`Compressed (gzip) workflow data encountered but DecompressionStream is not available in this runtime. Node.js 18+, browsers, and edge runtimes all support it.`);
		let { payload: r } = E$1(e), i = await cy(r, n?.maxOutputBytes);
		return $$1(t, `gzip`, i.length, e.length), i;
	}
	return $$1(t, `none`, e.length, e.length), e;
}
const e2 = Symbol.for(`workflow.serialization.sealTarget`), t2 = Symbol.for(`workflow.serialization.runKeys`);
function n2(e, t) {
	return {
		[e2]: !0,
		recipientPublicKey: e,
		aad: t
	};
}
async function r2(e) {
	let [t, n] = await Promise.all([dn(e), nh$1(e)]);
	return function(e, t, n) {
		return {
			[t2]: !0,
			aes: e,
			keyPair: t,
			aad: n
		};
	}(t, n);
}
function i2(e) {
	return typeof e == `object` && !!e && e[e2] === !0;
}
function a2(e) {
	return typeof e == `object` && !!e && e[t2] === !0;
}
function o2(e) {
	if (e) {
		if (a2(e)) return e.aes;
		if (!i2(e)) return e;
	}
}
async function s2(e) {
	return typeof e == `function` ? e() : e;
}
async function c2(e, t) {
	if (!t || !(e instanceof Uint8Array)) return e;
	if (i2(t)) {
		let n = await uh$1(t.recipientPublicKey, e, t.aad);
		return eg$1(T.SEALED, n);
	}
	let n = await fn(a2(t) ? t.aes : t, e);
	return eg$1(T.ENCRYPTED, n);
}
async function l2(e, t) {
	if (!a2(t)) throw new x$4(`Sealed data encountered but no run keypair is available. Opening a sealed payload requires the run's own encryption key material; a symmetric key or a seal-only target cannot decrypt it.`, { context: {
		operation: `decrypt`,
		byteLength: e.byteLength,
		formatPrefix: `encp`
	} });
	let { payload: n } = E$1(e);
	try {
		return await dh$1(t.keyPair, n, t.aad);
	} catch (e) {
		throw x$4.is(e) && e.context && (e.context.formatPrefix = T.SEALED), e;
	}
}
async function u2(e, t) {
	if (!(e instanceof Uint8Array)) return e;
	let n = tg$1(e);
	if (n === T.SEALED) return l2(e, t);
	if (n !== T.ENCRYPTED) return e;
	let r = o2(t);
	if (!r) throw new x$4(`Encrypted data encountered but no encryption key is available. Encryption is not configured or no key was provided for this run.`, { context: {
		operation: `decrypt`,
		byteLength: e.byteLength,
		formatPrefix: `encr`
	} });
	let { payload: i } = E$1(e);
	try {
		return await pn(r, i);
	} catch (e) {
		throw x$4.is(e) && e.context && (e.context.formatPrefix = n), e;
	}
}
function d2(e) {
	if (x$4.is(e)) throw e;
}
function m2(e) {
	if (e instanceof Error && e.name === `LockSlotNotSerializableError`) return !0;
	let t = e instanceof Error ? e.cause : void 0;
	return t !== void 0 && t !== e && m2(t) ? !0 : e instanceof me && typeof e.value == `function` && Object.hasOwn(e.value, Symbol.for(`@workflow/core//LockSlot`));
}
function h2(e, t) {
	let n = e.includes(`return value`) ? `returning` : `passing`, r = `Failed to serialize ${e}`;
	if (t instanceof me && t.path && (r += ` at path "${t.path}"`), m2(t)) return {
		message: `${r}: a lock slot from experimental_lock() cannot leave its workflow run`,
		hint: `Keep the slot in the workflow and release it there. Return or pass its fencingToken, key or leaseExpiresAt instead.`
	};
	let i = `Ensure you're ${n} workflow serializable types. Check the serialization docs to see what's serializable: https://workflow-sdk.dev/docs/foundations/serialization`;
	return t instanceof me && t.value !== void 0 && hm.error(`Serialization failed`, {
		context: e,
		problematicValue: t.value
	}), {
		message: r,
		hint: i
	};
}
function g2(e) {
	if (typeof e != `object` || !e) return;
	let { token: t, tokenRetentionUntil: n } = e;
	if (typeof t == `string` && t.length !== 0) {
		if (n instanceof Date || typeof n == `string` || typeof n == `number`) {
			let e = new Date(n);
			if (!Number.isNaN(+e)) return {
				token: t,
				tokenRetentionUntil: e
			};
		}
		return { token: t };
	}
}
function _2({ events: e, workflowRun: t, runInput: n }) {
	let r = e?.find(nf$2), a = [
		[r?.eventType ?? `run_created`, g2(r && `eventData` in r ? r.eventData?.startHook : void 0)],
		[`runInput`, g2(n?.startHook)],
		[`run`, g2(t.startHook)]
	], o, s;
	for (let [e, n] of a) if (n !== void 0) {
		if (o === void 0) o = n, s = e;
		else if (n.token !== o.token) throw new b$4(`Workflow run "${t.runId}" has conflicting start Hook tokens: ${s} and ${e} carry different ones.`);
		else o.tokenRetentionUntil === void 0 && n.tokenRetentionUntil !== void 0 && (o = {
			...o,
			tokenRetentionUntil: n.tokenRetentionUntil
		});
	}
	if (o !== void 0) return {
		token: o.token,
		hookId: w$3(t.runId),
		...o.tokenRetentionUntil === void 0 ? {} : { tokenRetentionUntil: o.tokenRetentionUntil }
	};
}
function e4(e, t) {
	let n = `hook_${e()}`;
	for (; t !== void 0 && n === t.hookId;) n = `hook_${e()}`;
	return n;
}
const ci$1 = /* @__PURE__ */ new Set([
	`PARSE_ERROR`,
	`SCHEMA_VALIDATION`,
	c$5.WORLD_CONTRACT_ERROR
]), li$1 = /* @__PURE__ */ new Set([
	`TRANSPORT`,
	`TIMEOUT`,
	c$5.STREAM_ERROR
]), ui = [
	b$4.is,
	ue$2.is,
	x$4.is,
	S$4.is
];
function di$1(e) {
	if (!g$3.is(e) || e.status !== void 0) return !1;
	let t = `cause` in e ? e.cause : void 0;
	return e.code !== void 0 && ci$1.has(e.code) || e.message.startsWith(`Failed to parse response body for `) || e.message.startsWith(`Schema validation failed for `) || typeof t == `object` && !!t && `name` in t && t.name === `ZodError`;
}
function ea$1(e) {
	return rt$2.is(e) ? !0 : F$5.is(e) ? e.status === void 0 || e.status >= 500 : g$3.is(e) ? e.status !== void 0 && e.status >= 500 || e.code !== void 0 && li$1.has(e.code) : !1;
}
function ta$1(e) {
	if (ne$1.is(e)) return c$5.USER_ERROR;
	if (oe$2.is(e)) return c$5.REPLAY_DIVERGENCE;
	if (ae$1.is(e)) return c$5.CORRUPTED_EVENT_LOG;
	if (se$2.is(e)) return c$5.MAX_EVENTS_EXCEEDED;
	if (et$2.is(e)) return c$5.DEPLOYMENT_MISMATCH;
	if (de$2.is(e)) return c$5.WORKFLOW_NOT_REGISTERED;
	if (F$5.is(e)) return c$5.STREAM_ERROR;
	if (di$1(e) || ea$1(e)) return c$5.WORLD_CONTRACT_ERROR;
	for (let t of ui) if (t(e)) return c$5.RUNTIME_ERROR;
	return c$5.USER_ERROR;
}
const na$1 = Symbol.for(`WORKFLOW_USE_STEP`), ra$1 = Symbol.for(`WORKFLOW_SET_ATTRIBUTES`), ia$1 = Symbol.for(`WORKFLOW_CREATE_HOOK`), aa$1 = Symbol.for(`WORKFLOW_SLEEP`), oa$1 = Symbol.for(`WORKFLOW_RATE_LIMIT`), sa$1 = Symbol.for(`WORKFLOW_LOCK`), ca$1 = Symbol.for(`WORKFLOW_GET_STREAM_ID`), I$2 = Symbol.for(`WORKFLOW_STABLE_ULID`), L$2 = Symbol.for(`WORKFLOW_STREAM_NAME`), la$1 = Symbol.for(`WORKFLOW_STREAM_TYPE`), ua$1 = Symbol.for(`WORKFLOW_STREAM_FRAMING`), R$2 = Symbol.for(`WORKFLOW_STREAM_SERVER_RUN_ID`), z$2 = Symbol.for(`WORKFLOW_STREAM_SERVER_DEPLOYMENT_ID`), w = Symbol.for(`WORKFLOW_STREAM_SERVER_PUBLIC_KEY`), da$1 = Symbol.for(`WORKFLOW_STREAM_DRAIN`), eo$1 = Symbol.for(`WORKFLOW_STREAM_RELEASE`), to$1 = Symbol.for(`BODY_INIT`), no$1 = Symbol.for(`WEBHOOK_RESPONSE_WRITABLE`), ro$1 = Symbol.for(`workflow-class-registry`), V$2 = Symbol.for(`WORKFLOW_ABORT_STREAM_NAME`), H$2 = Symbol.for(`WORKFLOW_ABORT_HOOK_TOKEN`), io$1 = Symbol.for(`WORKFLOW_ABORT_LISTENER_ATTACHED`), U$2 = Symbol.for(`WORKFLOW_ABORT_READER_CANCEL`), ao$1 = () => c$3(`WORKFLOW_LOCK_POLL_INTERVAL_MS`, 10, {
	integer: !0,
	min: 1
});
function W$1() {
	let e = {
		...n$4(),
		pendingOps: 0,
		producedFrames: 0,
		acceptedFrames: 0,
		frameWaiters: [],
		doneResolved: !1,
		streamEnded: !1
	};
	return e.promise.catch(() => {}), e;
}
function oo$1(e) {
	(async () => {
		await e.drainBarrier?.(), await e.releaseTransport?.();
	})().then(() => e.resolve(), (t) => e.reject(t));
}
async function so(e) {
	let t = async (t) => {
		throw await e.drainBarrier?.().catch(() => {}), t;
	}, n = e.producedFrames;
	if (e.acceptedFrames < n) {
		if (e.pipeError !== void 0) return t(e.pipeError);
		try {
			await new Promise((t, r) => {
				e.frameWaiters.push({
					target: n,
					resolve: t,
					reject: r
				});
			});
		} catch (e) {
			return t(e);
		}
	}
	if (e.pipeError !== void 0) return t(e.pipeError);
	await e.drainBarrier?.();
}
function co(e, t, n = WritableStream) {
	let r = e.getWriter(), i = Symbol(`workflow-stream-release-checkpoint`), a, o = new n({
		start(e) {
			a = e;
		},
		async write(e) {
			e !== i && (function(e) {
				e.producedFrames++;
			}(t), await r.write(e));
		},
		async close() {
			t.userWritableClosing = !0;
			try {
				await r.close();
			} finally {
				r.releaseLock();
			}
		},
		async abort(e) {
			try {
				await r.abort(e);
			} finally {
				r.releaseLock();
			}
		}
	}), s = o.getWriter.bind(o), c = (e) => e.catch((e) => {
		throw t.stepBodyReturned || (t.failuresDeliveredToStep ??= /* @__PURE__ */ new Set(), t.failuresDeliveredToStep.add(e)), e;
	});
	o.getWriter = () => {
		let e = s(), t = e.write.bind(e), n = e.close.bind(e);
		return e.write = (e) => c(t(e)), e.close = () => c(n()), e;
	}, r.closed.catch((e) => {
		a.error(e);
	});
	let l;
	return t.settleReleasedWrites = () => {
		if (t.releaseSettlementArmed = !0, l) return l;
		if (o.locked) return Promise.resolve(!1);
		if (t.userWritableClosing) return l = t.promise.then(() => !0);
		let e;
		try {
			e = s();
		} catch {
			return Promise.resolve(!1);
		}
		return l = (async () => {
			try {
				try {
					await e.write(i);
				} catch (e) {
					try {
						return await t.promise, !0;
					} catch (t) {
						throw t ?? e;
					}
				}
				return await so(t), await t.releaseTransport?.(), t.doneResolved || (t.doneResolved = !0, t.resolve()), !0;
			} catch (e) {
				throw t.doneResolved || (t.doneResolved = !0, t.reject(e)), e;
			} finally {
				e.releaseLock();
			}
		})();
	}, o;
}
function lo(e, t) {
	if (t.writablePollingInterval !== void 0) return;
	let n = setInterval(() => {
		t.doneResolved || t.streamEnded ? (clearInterval(n), t.writablePollingInterval = void 0) : t.settleReleasedWrites ? t.deferReleaseSettlement && !t.releaseSettlementArmed || e.locked || (clearInterval(n), t.writablePollingInterval = void 0, t.settleReleasedWrites().catch(() => {})) : function(e) {
			if (e.locked) return !1;
			let t;
			try {
				t = e.getWriter();
			} catch {
				return !1;
			}
			try {
				t.releaseLock();
			} catch {
				return !1;
			}
			return !0;
		}(e) && t.pendingOps === 0 && (t.doneResolved = !0, clearInterval(n), t.writablePollingInterval = void 0, oo$1(t));
	}, ao$1());
	t.writablePollingInterval = n;
}
function uo(e, t) {
	if (t.readablePollingInterval !== void 0) return;
	let n = setInterval(() => {
		t.doneResolved || t.streamEnded ? (clearInterval(n), t.readablePollingInterval = void 0) : function(e) {
			if (e.locked) return !1;
			let t;
			try {
				t = e.getReader();
			} catch {
				return !1;
			}
			try {
				t.releaseLock();
			} catch {
				return !1;
			}
			return !0;
		}(e) && t.pendingOps === 0 && (t.doneResolved = !0, clearInterval(n), t.readablePollingInterval = void 0, oo$1(t));
	}, ao$1());
	t.readablePollingInterval = n;
}
function G(e, t, n) {
	let r = t[da$1];
	typeof r == `function` && (n.drainBarrier = r);
	let i = t[eo$1];
	return typeof i == `function` && (n.releaseTransport = i), es(e, t, n);
}
async function es(e, t, n) {
	let r = e.getReader(), i = t.getWriter(), a;
	try {
		for (;;) {
			if (n.streamEnded) return;
			let e = await Promise.race([r.read(), i.closed.then(() => {
				throw new b$4(`Writable stream closed prematurely`);
			})]);
			if (n.streamEnded) return;
			if (e.done) {
				n.streamEnded = !0;
				try {
					await i.close();
				} catch (e) {
					throw await i.closed.then(() => e, (t) => t ?? e);
				}
				n.doneResolved || (n.doneResolved = !0, n.resolve());
				return;
			}
			n.pendingOps++;
			try {
				await i.write(e.value), n.acceptedFrames++;
				let t = n.frameWaiters.filter((e) => e.target <= n.acceptedFrames);
				n.frameWaiters = n.frameWaiters.filter((e) => e.target > n.acceptedFrames);
				for (let e of t) e.resolve();
			} finally {
				n.pendingOps--;
			}
		}
	} catch (e) {
		n.streamEnded = !0, n.pipeError = e, a = e;
		let t = n.frameWaiters;
		n.frameWaiters = [];
		for (let n of t) n.reject(e);
		throw n.drainBarrier && await n.drainBarrier().catch(() => {}), await i.abort(e).catch(() => {}), n.doneResolved || (n.doneResolved = !0, n.reject(e)), e;
	} finally {
		r.cancel(a).catch(() => {}), r.releaseLock(), i.releaseLock();
	}
}
function ts(e) {
	let t = e.specVersion;
	if (!(t != null && t >= 6 && t <= 11)) throw new b$4(`This Workflow runtime supports Worlds with spec version 6 through 11, but the configured World declares spec version ${t ?? `none`}. Install a World package version compatible with the current Workflow runtime.`);
}
function ns(e) {
	if (e.capabilities?.inBandFence !== !0) throw new b$4("Spec version 9 runs require the in-band writer fence (`capabilities.inBandFence`), which the configured World does not declare. A World that has not implemented the fence should declare `specVersion: mintedSpecVersion()`, which creates spec 8 runs. Once it returns `snapshot: { seq, seqInBand }` from `events.list` and refuses a stale in-band write with `InBandSupersededError` (412), it can declare `capabilities.inBandFence: true` and `specVersion: mintedSpecVersion(process.env, { inBandFence: true })`, which creates spec 9 runs by default (`WORKFLOW_SPEC_VERSION=8` opts out), or spec 10 runs once it also declares `capabilities.rateLimits` and passes `rateLimits: true`. See \"Building a World\" in the Workflow docs.");
}
function rs(e) {
	if (e.capabilities?.rateLimits !== !0) throw new b$4("Spec version 10 runs require a World that reserves rate limit slots (`capabilities.rateLimits`), which the configured World does not declare. A World that has not implemented them should declare `specVersion: mintedSpecVersion(process.env, { inBandFence: true })`, which never creates spec 10 runs. See \"Building a World\" in the Workflow docs.");
}
function is(e) {
	if (e.capabilities?.locks !== !0) throw new b$4("Spec version 11 runs require a World that keeps concurrency locks (`capabilities.locks`), which the configured World does not declare. A World that has not implemented them should not pass `locks: true` to `mintedSpecVersion`, which then never creates spec 11 runs. See \"Building a World\" in the Workflow docs.");
}
const K$1 = Symbol.for(`@workflow/world//cache`), as = Symbol.for(`@workflow/world//cachePromise`), os = Symbol.for(`@workflow/world//getWorldFn`);
async function P$2() {
	let e = globalThis;
	if (e[K$1]) return ts(e[K$1]), e[K$1];
	if (e[as]) return e[K$1] = await e[as], ts(e[K$1]), e[K$1];
	let t = e[os];
	if (t) {
		let e = await t();
		return ts(e), e;
	}
	throw Error("Workflow world runtime was not initialized. Import from the host workflow entrypoints (`workflow`, `workflow/api`, or `workflow/runtime`) so @workflow/core/runtime/world-init can register getWorld before getWorldLazy() is used.");
}
const ss = Symbol.for(`@workflow/core//localAbortDelivery`);
function cs() {
	let e = globalThis;
	return e[ss] ??= {
		listeners: /* @__PURE__ */ new Map(),
		published: /* @__PURE__ */ new Map()
	}, e[ss];
}
function ls(e, t) {
	return `${e}\0${t}`;
}
function us(e, t) {
	for (let [n, r] of e) {
		if (t - r.at < 6e4 && e.size <= 256) break;
		e.delete(n);
	}
}
function ds(e, t, n) {
	let { listeners: r, published: i } = cs(), a = ls(e, t), o = Date.now();
	i.delete(a), i.set(a, {
		packet: n,
		at: o
	}), us(i, o);
	for (let e of r.get(a) ?? []) try {
		e(n);
	} catch {}
}
function ec(e) {
	if (e.length < 4 || e.length > 1e8) throw new F$5(`Invalid abort stream packet length`);
	let t = new Uint8Array(4 + e.length);
	return new DataView(t.buffer).setUint32(0, e.length, !1), t.set(e, 4), t;
}
const tc = typeof setImmediate == `function` ? setImmediate : (e) => setTimeout(e, 0);
function nc() {
	return new Promise((e) => tc(() => e(!1)));
}
var rc = class {
	bytes = /* @__PURE__ */ new Uint8Array(1024);
	size = 0;
	append(e) {
		let t = this.size + e.length;
		if (t > 0x5f5e104) throw new F$5(`Abort stream packet exceeds maximum size`);
		if (t > this.bytes.length) {
			let e = new Uint8Array(Math.max(t, this.bytes.length * 2));
			e.set(this.bytes.subarray(0, this.size)), this.bytes = e;
		}
		this.bytes.set(e, this.size), this.size = t;
	}
	copy(e, t) {
		return this.bytes.slice(e, t);
	}
	frameLength() {
		let e = this.bytes.subarray(0, 4);
		if (tg$1(e)) return;
		let t = new DataView(e.buffer).getUint32(0, !1);
		if (t < 4 || t > 1e8) throw new F$5(`Invalid abort stream frame length`);
		return t;
	}
};
async function ic(e, t) {
	let n = new rc(), r, i = !1, a = [], o = 8, s;
	async function c(e) {
		let r = n.copy(0, e);
		try {
			return await t?.(r), r;
		} catch {}
	}
	async function l() {
		let e = [n.size, ...a.filter((e) => e < n.size)];
		a = [];
		for (let t of e) {
			let e = await c(t);
			if (e) return e;
			t !== n.size && o--;
		}
	}
	async function u() {
		for (;;) {
			let t = await e.read();
			if (t.done || t.value.length) return t;
		}
	}
	for (;;) {
		let { value: e, done: c } = await (s ?? u());
		if (s = void 0, c) {
			if (n.size === 0) return;
			if (i) return n.copy(0, n.size);
			throw new F$5(`Abort stream ended with an incomplete frame`);
		}
		if (n.append(e), n.size < 4) continue;
		if (r === void 0 && !i && (r = n.frameLength(), i = r === void 0), r !== void 0) {
			if (n.size < 4 + r) continue;
			return n.copy(4, 4 + r);
		}
		if (!t) continue;
		a.length < o && a.push(n.size);
		let f = u();
		if (f.catch(() => {}), s = f, await Promise.race([f.then((e) => !e.done, () => !1), nc()])) continue;
		let p = await l();
		if (p) return p;
	}
}
const ac = Symbol.for(`workflow-serialize`), oc = Symbol.for(`workflow-deserialize`);
function sc(e = globalThis) {
	let t = e[ro$1];
	return t || (t = /* @__PURE__ */ new Map(), e[ro$1] = t), t;
}
function lc(e, t) {
	return sc(t).get(e);
}
var uc = class {
	error;
	constructor(e) {
		this.error = e;
	}
}, dc = class {
	classId;
	data;
	original;
	constructor(e, t, n) {
		this.classId = e, this.data = t, this.original = n;
	}
};
function el(e) {
	return e instanceof dc ? e.original : e;
}
function tl(e) {
	if (typeof e != `object` || !e) return e;
	try {
		let t = F$2(e, `constructor`);
		if (!t || typeof t != `function`) return e;
		let n = F$2(t, ac);
		if (typeof n != `function`) return e;
		let r = F$2(t, `classId`);
		return typeof r == `string` ? new dc(r, n.call(t, e), e) : e;
	} catch (e) {
		return new uc(e);
	}
}
function nl() {
	return {
		Class: (e) => {
			if (typeof e != `function`) return !1;
			let t = F$2(e, `classId`);
			return typeof t == `string` && { classId: t };
		},
		Instance: (e) => {
			if (typeof e != `object` || !e) return !1;
			if (e instanceof uc) throw e.error;
			if (e instanceof dc) return {
				classId: e.classId,
				data: e.data
			};
			let t = F$2(e, `constructor`);
			if (!t || typeof t != `function`) return !1;
			let n = F$2(t, ac);
			if (typeof n != `function`) return !1;
			let r = F$2(t, `classId`);
			if (typeof r != `string`) throw Error(`Class "${String(F$2(t, `name`))}" with ${String(ac)} must have a static "classId" property.`);
			return k$3(`method`, `[WORKFLOW_SERIALIZE] (${r})`), {
				classId: r,
				data: n.call(t, e)
			};
		}
	};
}
function rl(e = globalThis) {
	return {
		Class: (t) => {
			let n = t.classId, r = lc(n, e);
			if (!r) throw Error(`Class "${n}" not found. Make sure the class is registered with registerSerializationClass.`);
			return r;
		},
		Instance: (t) => {
			let n = t.classId, r = t.data, i = lc(n, e);
			if (!i) throw Error(`Class "${n}" not found. Make sure the class is registered with registerSerializationClass.`);
			let a = i[oc];
			if (typeof a != `function`) throw Error(`Class "${n}" does not have a static ${String(oc)} method.`);
			return a.call(i, r);
		}
	};
}
function il() {
	return { StepFunction: (e) => {
		if (typeof e != `function`) return !1;
		let t = F$2(e, `stepId`);
		if (typeof t != `string`) return !1;
		let n = F$2(e, `__closureVarsFn`), r;
		typeof n == `function` && (og$1(n) || k$3(`method`, `__closureVarsFn`), r = n());
		let i = t1(e, `__boundThis`), a = i ? F$2(e, `__boundThis`) : void 0, o = F$2(e, `__boundArgs`), s = { stepId: t };
		return r !== void 0 && (s.closureVars = r), i && (s.boundThis = a), Array.isArray(o) && o.length > 0 && (s.boundArgs = o), s;
	} };
}
function al(e = globalThis) {
	let t = e[Symbol.for(`WORKFLOW_USE_STEP`)];
	return { StepFunction: (e) => {
		let n = e.stepId, r = e.closureVars;
		if (!t) throw Error(`WORKFLOW_USE_STEP not found on global object. Step functions cannot be deserialized outside workflow context.`);
		let i = r ? t(n, () => r) : t(n);
		if (`boundThis` in e) {
			let t = Array.isArray(e.boundArgs) ? e.boundArgs : [];
			return i.bind(e.boundThis, ...t);
		}
		return i;
	} };
}
const ol = new TextEncoder(), sl = new TextDecoder(), cl = { operations: { createSparseArray(e) {
	if (e > 1e5) throw RangeError(`Sparse array length ${e} exceeds the maximum of 100000`);
	return on$1.createSparseArray(e);
} } };
function ll(e, t = globalThis, n) {
	let r;
	switch (e) {
		case `workflow`:
			r = {
				...nl(),
				...il(),
				...h1(t)
			};
			break;
		case `step`:
		case `client`: r = {
			...nl(),
			...h1(t)
		};
	}
	return n ? {
		...r,
		...n
	} : r;
}
function ul(e, t = globalThis, n) {
	let r;
	switch (e) {
		case `workflow`:
			r = {
				...rl(t),
				...al(t),
				...g1(t)
			};
			break;
		case `step`:
			r = {
				...rl(t),
				...g1(t)
			};
			break;
		case `client`: r = {
			...rl(t),
			...g1(t),
			StepFunction: () => {
				throw Error(`Step functions cannot be deserialized in client context.`);
			}
		};
	}
	return n ? {
		...r,
		...n
	} : r;
}
function dl(e) {
	return e?.stateContext ?? fv(e?.global ?? globalThis) ?? uv.standalone();
}
const J$1 = {
	formatPrefix: T.DEVALUE_V1,
	serialize(e, t, n) {
		let r = ll(t, n?.global, n?.extraReducers), i = dl(n);
		i.beginWrite(), r["StateRefV1"] = n?.stateInput ? i.reduceInput : i.reduce, r["StateSrcV1"] = i.reduceSourceRef;
		let a = rg$1(n?.guestCodeStats, () => ln$1(e, r, { operations: {
			...d1,
			identify: el
		} }));
		return ol.encode(a);
	},
	deserialize(e, t, n) {
		let r = ul(t, n?.global, n?.extraRevivers), i = sl.decode(e);
		if (n?.extraRevivers?.StateRefV1) return sn$1(i, r, cl);
		let a = dl(n);
		r["StateRefV1"] = n?.stateInput ? a.reviveInput : a.revive, r["StateSrcV1"] = a.reviveSourceRef;
		let o = JSON.parse(i);
		return a.readFlattened(o, () => cn$1(o, r, cl));
	},
	deserializeLegacy(e, t, n) {
		return cn$1(e, ul(t, n?.global, n?.extraRevivers), cl);
	}
};
async function eu(e, t, n) {
	try {
		let r = J$1.serialize(e, `client`, n);
		return c2(await gy(eg$1(T.DEVALUE_V1, r), n?.compression ?? !1, n?.compressionStats, { preferAsync: !0 }), t);
	} catch (e) {
		d2(e);
		let { message: t, hint: n } = h2(`client value`, e);
		throw new le$1(t, {
			hint: n,
			cause: e
		});
	}
}
async function tu(e, t, n) {
	let r = await _y(await u2(e, t), n?.compressionStats);
	if (!(r instanceof Uint8Array)) {
		if (J$1.deserializeLegacy) return J$1.deserializeLegacy(r, `client`, n);
		throw Error(`Cannot deserialize non-binary data without legacy support`);
	}
	let { format: i, payload: a } = E$1(r);
	if (i === T.DEVALUE_V1) return J$1.deserialize(a, `client`, n);
	throw Error(`Unsupported serialization format: ${i}`);
}
var nu = class extends Error {
	name = `WorkflowStateRecoveryError`;
	static is(e) {
		return e instanceof Error && e.name === `WorkflowStateRecoveryError`;
	}
};
function ru(e) {
	return new B$4(`Cannot rebuild the frozen state in this step's input: ${e}`);
}
async function iu(e, t) {
	try {
		return await t();
	} catch (t) {
		throw Object.assign(new nu(`Could not read the run's ${e} to rebuild frozen state: ${t instanceof Error ? t.message : String(t)}`), { cause: t });
	}
}
async function au(e, t, n) {
	if (!(n instanceof Uint8Array) || tg$1(n) !== `devl`) return;
	let r = Date.now(), i = await P$2(), a = new uv();
	a.writesSourceRefs = !1;
	let { prepareReplayPayload: o } = await Promise.resolve().then(() => of), s = async (e, n) => {
		if (e === void 0) return;
		let r = (await o(e, t)).data;
		if (!(r instanceof Uint8Array) || tg$1(r) !== `devl`) return;
		let i = E$1(r).payload;
		if (n !== void 0 || new TextDecoder().decode(i).includes(`StateRefV1`)) {
			if (a.stats.recoveryBytes += r.byteLength, a.stats.recoveryBytes > 268435456) throw ru(`the run log is larger than the 256 MiB recovery limit`);
			a.ingest(i, g1(globalThis), n);
		}
	};
	await s((await iu(`input`, () => i.runs.get(e, { resolveData: `all` }))).input, p0(`run-input`));
	let c, l = /* @__PURE__ */ new Set();
	for (let t = 0; t < 1e3; t++) {
		let t = await iu(`events`, () => i.events.list({
			runId: e,
			resolveData: `skip-step-inputs`,
			pagination: {
				cursor: c,
				sortOrder: `asc`,
				limit: 1e3
			}
		}));
		a.stats.recoveryFetches++;
		for (let e of t.data) e.eventType === `hook_received` ? await s(e.eventData?.payload, p0(e)) : e.eventType === `step_completed` && await s(e.eventData?.result);
		if (!t.hasMore) return a.stats.recoveryMs = Date.now() - r, hm.debug(`Rebuilt frozen state from the run log`, {
			workflowRunId: e,
			pages: a.stats.recoveryFetches,
			bytes: a.stats.recoveryBytes,
			durationMs: a.stats.recoveryMs
		}), a;
		if (!t.cursor || l.has(t.cursor)) throw new nu(`The run log cursor did not advance while rebuilding frozen state`);
		l.add(t.cursor), c = t.cursor;
	}
	throw ru(`the run log has more than 1000 pages`);
}
async function ou(e, t, n) {
	try {
		let r = J$1.serialize(e, `step`, n);
		return c2(await gy(eg$1(T.DEVALUE_V1, r), n?.compression ?? !1, n?.compressionStats), t);
	} catch (e) {
		d2(e);
		let { message: t, hint: n } = h2(`step value`, e);
		throw new le$1(t, {
			hint: n,
			cause: e
		});
	}
}
async function su(e, t, n) {
	let r = await _y(await u2(e, t), n?.compressionStats);
	if (n?.recoverStateContext && !n.stateContext && r instanceof Uint8Array && tg$1(r) === T.DEVALUE_V1 && new uv().needsRecovery(E$1(r).payload) && (n.stateContext = await n.recoverStateContext(r)), !(r instanceof Uint8Array)) {
		if (J$1.deserializeLegacy) return J$1.deserializeLegacy(r, `step`, n);
		throw Error(`Cannot deserialize non-binary data without legacy support`);
	}
	let { format: a, payload: o } = E$1(r);
	if (a === T.DEVALUE_V1) try {
		return J$1.deserialize(o, `step`, n);
	} catch (e) {
		throw e instanceof K$2 ? Object.assign(new B$4(`Cannot read the frozen state in this step's input: ${e.message}`), { cause: e }) : e;
	}
	throw Error(`Unsupported serialization format: ${a}`);
}
const cu = Symbol.for(`WORKFLOW_STEP_CONTEXT_STORAGE`), lu = (() => {
	let e = globalThis;
	return e[cu] ??= new AsyncLocalStorage(), e[cu];
})();
function uu(e, t, n) {
	if (e === 0 && t === 0 && n === 0) return null;
	let r = [];
	e > 0 && r.push(`${e} ${t$2(`step`, `steps`, e)}`), t > 0 && r.push(`${t} ${t$2(`hook`, `hooks`, t)}`), n > 0 && r.push(`${n} ${t$2(`timer`, `timers`, n)}`);
	let i = [];
	e > 0 && i.push(`steps are completed`), t > 0 && i.push(`hooks are received`), n > 0 && i.push(`timers have elapsed`);
	let a = i.join(` and `);
	return `${r.join(` and `)} to be enqueued
  Workflow will suspend and resume when ${a}`;
}
function du(e, t) {
	let n = `${e.replace(`wrun_`, `strm_`)}_user`;
	return t ? `${n}_${Buffer.from(t, `utf-8`).toString(`base64url`)}` : n;
}
function ed(e) {
	return `strm_${e}_system_abort`;
}
function td(e) {
	if (!e.startsWith(`abrt_`)) throw Error(`Invalid abort hook token format: expected "abrt_" prefix, got "${e}"`);
	return ed(e.slice(5));
}
const nd = /* @__PURE__ */ new Set([
	`hook_received`,
	`hook_conflict`,
	`wait_completed`,
	`attr_set`,
	`run_cancelled`
]), rd = /* @__PURE__ */ new Set([`wait_completed`]);
function id(e, t) {
	return `${e}:${t}`;
}
const ad = /* @__PURE__ */ new Set([
	`run_completed`,
	`run_failed`,
	`run_cancelled`
]);
var Y;
{
	let e = Y ||= {};
	e[e.Consumed = 0] = `Consumed`, e[e.NotConsumed = 1] = `NotConsumed`, e[e.Finished = 2] = `Finished`;
}
var od = class {
	eventIndex;
	events;
	callbacks = [];
	registrations = [];
	unkeyed = [];
	keyed = /* @__PURE__ */ new Map();
	nextRegistrationSeq = 0;
	parked = [];
	resolved = /* @__PURE__ */ new Set();
	seenEventClasses = /* @__PURE__ */ new Map();
	closedEntities = /* @__PURE__ */ new Map();
	onConsumedEvent;
	onUnconsumedEvent;
	onDuplicateEvent;
	getPromiseQueue;
	isDeliveryIdle;
	eagerParkCorrelationId;
	startHookOpen = !1;
	pendingUnconsumedCheck = null;
	pendingUnconsumedTimeout = null;
	unconsumedCheckVersion = 0;
	abandoned = !1;
	lastConsumed;
	constructor(e, t) {
		this.events = [...e], this.eventIndex = 0, this.onConsumedEvent = t.onConsumedEvent, this.onUnconsumedEvent = t.onUnconsumedEvent, this.onDuplicateEvent = t.onDuplicateEvent, this.getPromiseQueue = t.getPromiseQueue, this.isDeliveryIdle = t.isDeliveryIdle, this.eagerParkCorrelationId = t.eagerParkCorrelationId;
	}
	startHookOpened() {
		this.startHookOpen = !0;
	}
	isStartHookEvent(e) {
		return this.eagerParkCorrelationId === void 0 || e.correlationId !== this.eagerParkCorrelationId ? !1 : e.eventType === `hook_received` || e.eventType === `hook_disposed` && e.eventData?.forceClaimedBy !== void 0;
	}
	oldestStrandable() {
		return this.eagerParkCorrelationId === void 0 ? this.parked[0]?.event : this.parked.find((e) => !this.isStartHookEvent(e.event))?.event;
	}
	get strandedEvent() {
		return this.oldestStrandable();
	}
	get parkedSummary() {
		if (this.eagerParkCorrelationId === void 0) {
			let e = this.parked[0]?.event;
			return e ? {
				count: this.parked.length,
				eventId: e.eventId,
				eventType: e.eventType
			} : void 0;
		}
		let e = 0, t;
		for (let { event: n } of this.parked) this.isStartHookEvent(n) ? e++ : t ??= n;
		if (t || e !== 0) return {
			count: this.parked.length - e,
			...t ? {
				eventId: t.eventId,
				eventType: t.eventType
			} : {},
			...e > 0 ? { unclaimedStartHook: e } : {}
		};
	}
	describe() {
		return {
			index: this.eventIndex,
			length: this.events.length,
			parked: this.parked.length,
			lastConsumedEventId: this.lastConsumed?.eventId
		};
	}
	append(e) {
		for (let t of e) this.events.push(t);
		process.nextTick(this.consume);
	}
	abandon() {
		this.abandoned = !0, this.unconsumedCheckVersion++, this.pendingUnconsumedCheck = null, this.pendingUnconsumedTimeout !== null && (clearTimeout(this.pendingUnconsumedTimeout), this.pendingUnconsumedTimeout = null);
	}
	subscribe(e, t = {}) {
		this.register(e, t.correlationId);
	}
	subscribeFor(e, t) {
		this.register(t, e);
	}
	register(e, t) {
		let n = {
			fn: e,
			correlationId: t,
			seq: this.nextRegistrationSeq++
		};
		if (this.callbacks.push(e), this.registrations.push(n), n.correlationId === void 0) this.unkeyed.push(n);
		else {
			let e = this.keyed.get(n.correlationId);
			e ? e.push(n) : this.keyed.set(n.correlationId, [n]);
		}
		this.pendingUnconsumedCheck !== null && (this.unconsumedCheckVersion++, this.pendingUnconsumedCheck = null, this.pendingUnconsumedTimeout !== null && (clearTimeout(this.pendingUnconsumedTimeout), this.pendingUnconsumedTimeout = null)), process.nextTick(this.consume);
	}
	notifyConsumedEvent(e) {
		if (this.onConsumedEvent) try {
			this.onConsumedEvent(e);
		} catch (e) {
			_m.error(`onConsumedEvent callback threw an error`, { error: e });
		}
	}
	consume = () => {
		for (;;) {
			this.drainParked();
			let e = this.events[this.eventIndex] ?? null;
			if (e !== null && dt$2(e)) {
				this.skipSealedNoop(e);
				continue;
			}
			let t = this.offer(e);
			if (t && this.eventIndex++, e === null) {
				t || this.handleEndOfLog();
				return;
			}
			if (!t) {
				let t = this.firstEventTypeOfClass(e);
				if (t !== void 0) {
					this.skipDuplicateEvent(e, t);
					continue;
				}
				if (this.isStartHookEvent(e)) {
					this.parkStartHookEvent(e);
					continue;
				}
				this.scheduleUnconsumedCheck(e, !0);
				return;
			}
		}
	};
	offer(e) {
		let t = this.candidatesFor(e);
		for (let n = 0; n < t.length; n++) {
			let r = t[n], i = Y.NotConsumed;
			try {
				i = r.fn(e);
			} catch (e) {
				_m.error(`EventConsumer callback threw an error`, { error: e });
			}
			if (i === Y.Consumed || i === Y.Finished) return e !== null && (e.correlationId && rd.has(e.eventType) && this.resolved.add(id(e.eventType, e.correlationId)), this.recordEventClass(e), this.lastConsumed = e, this.notifyConsumedEvent(e)), i === Y.Finished && this.unregister(r), !0;
		}
		return !1;
	}
	candidatesFor(e) {
		if (e === null || this.keyed.size === 0) return this.registrations;
		let t = e.correlationId === void 0 ? void 0 : this.keyed.get(e.correlationId);
		return function(e, t) {
			if (t.length === 0) return e;
			if (e.length === 0) return t;
			let n = [], r = 0, i = 0;
			for (; r < e.length && i < t.length;) n.push(e[r].seq < t[i].seq ? e[r++] : t[i++]);
			for (; r < e.length;) n.push(e[r++]);
			for (; i < t.length;) n.push(t[i++]);
			return n;
		}(this.unkeyed, t ?? []);
	}
	unregister(e) {
		let t = this.registrations.indexOf(e);
		t !== -1 && (this.registrations.splice(t, 1), this.callbacks.splice(t, 1));
		let n = e.correlationId === void 0 ? this.unkeyed : this.keyed.get(e.correlationId);
		if (!n) return;
		let r = n.indexOf(e);
		r !== -1 && n.splice(r, 1), n.length === 0 && e.correlationId !== void 0 && this.keyed.delete(e.correlationId);
	}
	drainParked() {
		let e = this.parked.length > 0;
		for (; e;) {
			e = !1, this.dropParkedDuplicates();
			for (let t = 0; t < this.parked.length; t++) {
				let n = this.parked[t];
				if (!this.startHookOpen && this.isStartHookEvent(n.event)) continue;
				let r = this.eventIndex, i;
				this.eventIndex = n.index;
				try {
					i = this.offer(n.event);
				} finally {
					this.eventIndex = r;
				}
				if (i) {
					this.parked.splice(t, 1), e = this.parked.length > 0;
					break;
				}
			}
		}
	}
	dropParkedDuplicates() {
		for (let e = this.parked.length - 1; e >= 0; e--) {
			let t = this.parked[e].event, n = this.firstEventTypeOfClass(t);
			if (n !== void 0) {
				this.parked.splice(e, 1), _m.debug(`Releasing a parked event that repeats a class already in the log`, {
					eventId: t.eventId,
					eventType: t.eventType,
					firstEventType: n,
					correlationId: t.correlationId
				});
				try {
					this.onDuplicateEvent?.(t, n);
				} catch (e) {
					_m.error(`onDuplicateEvent callback threw an error`, { error: e });
				}
			}
		}
	}
	park(e) {
		return !nd.has(e.eventType) || e.correlationId && this.resolved.has(id(e.eventType, e.correlationId)) ? !1 : (this.parked.push({
			event: e,
			index: this.eventIndex
		}), this.eventIndex++, _m.debug(`Parked an unclaimed event for later delivery`, {
			eventId: e.eventId,
			eventType: e.eventType,
			correlationId: e.correlationId,
			parked: this.parked.length
		}), !0);
	}
	parkStartHookEvent(e) {
		this.parked.push({
			event: e,
			index: this.eventIndex
		}), this.eventIndex++, _m.debug(`Parked a start Hook delivery for later claim`, {
			eventId: e.eventId,
			eventType: e.eventType,
			correlationId: e.correlationId,
			parked: this.parked.length
		});
	}
	eventClassKey(e) {
		let t = nn$2(e);
		return t === void 0 ? void 0 : `${t.eventClass}:${t.entity}`;
	}
	recordEventClass(e) {
		let t = this.eventClassKey(e);
		t !== void 0 && !this.seenEventClasses.has(t) && this.seenEventClasses.set(t, e.eventType);
		let n = nn$2(e);
		n !== void 0 && n.entity !== `` && tn$2.has(n.eventClass) && !this.closedEntities.has(n.entity) && this.closedEntities.set(n.entity, e.eventType);
	}
	firstEventTypeOfClass(e) {
		let t = this.eventClassKey(e), n = t === void 0 ? void 0 : this.seenEventClasses.get(t);
		return n === void 0 ? e.correlationId ? this.closedEntities.get(e.correlationId) : void 0 : n;
	}
	skipSealedNoop(e) {
		this.eventIndex++, _m.debug(`Skipping sealed-log noop event`, { eventId: e.eventId });
	}
	skipDuplicateEvent(e, t) {
		this.eventIndex++, _m.debug(`Skipping event that repeats a class already in the log`, {
			eventId: e.eventId,
			eventType: e.eventType,
			firstEventType: t,
			correlationId: e.correlationId
		});
		try {
			this.onDuplicateEvent?.(e, t);
		} catch (e) {
			_m.error(`onDuplicateEvent callback threw an error`, { error: e });
		}
	}
	handleEndOfLog() {
		if (this.parked.length === 0) return;
		let e = this.oldestStrandable();
		if (!e) return;
		let t = this.events.at(-1);
		!t || !ad.has(t.eventType) ? _m.debug(`Reached the end of the log still holding events`, {
			eventId: this.parked[0].event.eventId,
			eventType: this.parked[0].event.eventType,
			correlationId: this.parked[0].event.correlationId,
			parked: this.parked.length
		}) : this.scheduleUnconsumedCheck(e, !1);
	}
	scheduleUnconsumedCheck(e, t) {
		if (this.abandoned) return;
		let n = ++this.unconsumedCheckVersion;
		this.pendingUnconsumedCheck = this.getPromiseQueue().then(() => new Promise((e) => setTimeout(e, 0))).then(() => this.getPromiseQueue()).then(() => {
			this.whenDeliveryIdle(n, () => {
				this.pendingUnconsumedTimeout = setTimeout(() => {
					this.pendingUnconsumedTimeout = null, this.unconsumedCheckVersion === n && (this.pendingUnconsumedCheck = null, this.resolveUnconsumedEvent(e, t));
				}, c$3(`WORKFLOW_DEFERRED_CHECK_DELAY_MS`, 100, {
					integer: !0,
					min: 10
				}));
			});
		});
	}
	resolveUnconsumedEvent(e, t) {
		if (t) {
			if (this.events[this.eventIndex] !== e) return;
			if (this.park(e)) {
				this.consume();
				return;
			}
		}
		this.onUnconsumedEvent(e);
	}
	whenDeliveryIdle(e, t) {
		let n = () => {
			this.pendingUnconsumedTimeout = null, this.unconsumedCheckVersion === e && (this.isDeliveryIdle() ? t() : this.getPromiseQueue().then(() => {
				this.unconsumedCheckVersion === e && (this.pendingUnconsumedTimeout = setTimeout(n, 0));
			}));
		};
		n();
	}
};
function sd(e) {
	return `${e.eventId}:${e.correlationId ?? ``}`;
}
var cd = class {
	preparer;
	stateContext = new uv();
	preparedPayloads = /* @__PURE__ */ new Map();
	primitiveStepResults = /* @__PURE__ */ new Map();
	encryptionKey;
	nextUnscannedEventIndex = 0;
	constructor(e, t = uh) {
		this.preparer = t, this.encryptionKey = Promise.resolve(e);
	}
	prepareEvent(e) {
		this.prepareEventIfMissing(e)?.catch(() => {});
	}
	async prewarm(e, t) {
		let n = [], r = this.startPreparation(this.workflowInputKey(e.runId), e.input);
		r && n.push(r);
		for (let e = this.nextUnscannedEventIndex; e < t.length; e++) {
			let r = t[e], i = this.prepareEventIfMissing(r);
			i && n.push(i);
		}
		this.nextUnscannedEventIndex = t.length, await Promise.allSettled(n);
	}
	resetScan() {
		this.nextUnscannedEventIndex = 0;
	}
	prepareWorkflowInput(e) {
		return this.consumePreparation(this.workflowInputKey(e.runId), e.input);
	}
	prepareEventPayload(e, t, n) {
		return this.consumePreparation(this.eventPayloadKey(e, t), n);
	}
	async getStepResult(e, t) {
		if (this.primitiveStepResults.has(e)) return this.primitiveStepResults.get(e);
		let n = await t();
		return function(e) {
			if (e === null) return !0;
			let t = typeof e;
			return t !== `object` && t !== `function`;
		}(n) && this.primitiveStepResults.set(e, n), n;
	}
	consumePreparation(e, t) {
		if (!(t instanceof Uint8Array)) return this.runPreparation(t);
		let n = this.ensurePreparation(e, t);
		return n.catch(() => {
			this.preparedPayloads.get(e) === n && this.preparedPayloads.delete(e);
		}), n;
	}
	ensurePreparation(e, t) {
		let n = this.preparedPayloads.get(e);
		if (n) return n;
		let r = this.runPreparation(t);
		return this.preparedPayloads.set(e, r), r;
	}
	async runPreparation(e) {
		return this.preparer(e, await this.encryptionKey);
	}
	prepareEventIfMissing(e) {
		let t, n;
		switch (e.eventType) {
			case `run_created`: return this.startPreparation(this.workflowInputKey(e.runId), e.eventData.input);
			case `run_started`: return this.startPreparation(this.workflowInputKey(e.runId), e.eventData?.input);
			case `step_completed`:
				t = `result`, n = e.eventData?.result;
				break;
			case `step_failed`:
				t = `error`, n = e.eventData?.error;
				break;
			case `hook_received`:
				t = `payload`, n = e.eventData?.payload;
				break;
			default: return;
		}
		return this.startPreparation(this.eventPayloadKey(sd(e), t), n);
	}
	startPreparation(e, t) {
		if (t instanceof Uint8Array && !this.preparedPayloads.has(e)) return this.ensurePreparation(e, t);
	}
	workflowInputKey(e) {
		return `run:${e}:input`;
	}
	eventPayloadKey(e, t) {
		return `event:${e}:${t}`;
	}
};
function ld() {
	return class {
		aborted = !1;
		reason = void 0;
		[V$2];
		[H$2];
		#e = [];
		#t = null;
		get onabort() {
			return this.#t;
		}
		set onabort(e) {
			this.#t = e, e && this.aborted && e.call(this);
		}
		constructor(e, t) {
			this[V$2] = e, this[H$2] = t;
		}
		_setAborted(e) {
			if (!this.aborted) {
				this.aborted = !0, this.reason = e, this.#t && this.#t.call(this);
				for (let e of this.#e) e();
				this.#e = [];
			}
		}
		addEventListener(e, t) {
			e === `abort` && (this.aborted ? t() : this.#e.push(t));
		}
		removeEventListener(e, t) {
			e === `abort` && (this.#e = this.#e.filter((e) => e !== t));
		}
		throwIfAborted() {
			if (this.aborted) throw this.reason ?? new DOMException(`The operation was aborted.`, `AbortError`);
		}
	};
}
const ud = ld(), dd = e(`@workflow/core//workflowAbortSignalClasses`, 1, () => /* @__PURE__ */ new WeakMap());
function ef(e, t) {
	dd.set(e, t);
}
function tf(e) {
	return dd.get(e) ?? ud;
}
function nf(e, t = ud) {
	return class {
		signal;
		[V$2];
		[H$2];
		constructor() {
			let n = e.generateUlid(), r = ed(n), i = `abrt_${n}`;
			this[V$2] = r, this[H$2] = i, this.signal = new t(r, i);
			let a = e4(e.generateUlid, e.startHook);
			e.invocationsQueue.set(a, {
				type: `hook`,
				correlationId: a,
				token: i,
				isWebhook: !1,
				isSystem: !0
			}), e.eventsConsumer.subscribe((t) => {
				if (!t || t.correlationId !== a) return Y.NotConsumed;
				let n = `eventData` in t && t.eventData && `token` in t.eventData ? t.eventData.token : void 0;
				if (typeof n == `string` && n !== this[H$2]) return e.promiseQueue = e.promiseQueue.then(() => {
					e.onWorkflowError(new oe$2(`Replay divergence: abort hook event ${t.eventType} for ${a} belongs to token "${n}", but the current abort hook expects "${this[H$2]}"`, { eventId: t.eventId }));
				}), Y.Finished;
				if (t.eventType === `hook_created`) {
					let t = e.invocationsQueue.get(a);
					return t && t.type === `hook` && (t.hasCreatedEvent = !0), Y.Consumed;
				}
				if (t.eventType === `hook_received`) {
					let n = t.eventData?.payload, r = e.eventsConsumer.eventIndex, i = g$4(e, r, `hook`, { deliveredAt: +t.createdAt }), o = h$3(e, r, `hook`);
					return e.pendingDeliveries++, e.promiseQueue = e.promiseQueue.then(async () => {
						let r;
						try {
							if (n !== void 0) try {
								let i = await e.replayPayloadCache.prepareEventPayload(sd(t), `payload`, n), a = await r_(n, e.runId, e.encryptionKey, e.globalThis, {}, i);
								a && typeof a == `object` && `reason` in a && (r = a.reason);
							} catch {}
						} finally {
							e.pendingDeliveries--;
						}
						o.then(() => {
							i.markDelivered(), this.signal._setAborted(r);
						});
					}), e.invocationsQueue.delete(a), Y.Consumed;
				}
				return t.eventType === `hook_disposed` ? (e.invocationsQueue.delete(a), Y.Finished) : Y.NotConsumed;
			});
		}
		abort(t) {
			if (!this.signal.aborted) {
				this.signal._setAborted(t);
				for (let [, n] of e.invocationsQueue) if (n.type === `hook` && n.token === this[H$2]) {
					n.abortRequested = !0, n.abortReason = t;
					break;
				}
			}
		}
	};
}
function rf(e = ud) {
	return {
		abort(t) {
			let n = new e(``, ``);
			return n._setAborted(t ?? new DOMException(`The operation was aborted.`, `AbortError`)), n;
		},
		any(t) {
			let n = new e(``, ``), r = Array.from(t);
			for (let e of r) if (e.aborted) return n._setAborted(e.reason), n;
			let i = [], a = () => {
				for (let { signal: e, listener: t } of i) e.removeEventListener && e.removeEventListener(`abort`, t);
				i.length = 0;
			};
			for (let e of r) {
				if (!e.addEventListener) continue;
				let t = () => {
					n.aborted || (n._setAborted(e.reason), a());
				};
				i.push({
					signal: e,
					listener: t
				}), e.addEventListener(`abort`, t);
			}
			return n;
		},
		timeout() {
			throw Error(`AbortSignal.timeout() is not supported in workflow functions. Use sleep() with an AbortController instead. See: /docs/errors/abort-signal-timeout-in-workflow`);
		}
	};
}
function af(e = TypeError, t = ud) {
	let n = rf(t), r = function() {
		throw new e(`Illegal constructor`);
	};
	return Object.defineProperties(r, {
		name: {
			value: `AbortSignal`,
			configurable: !0
		},
		prototype: {
			value: t.prototype,
			writable: !1,
			enumerable: !1,
			configurable: !1
		}
	}), Object.assign(r, n);
}
var of = /* @__PURE__ */ l$5({ prepareReplayPayload: () => uh });
const O$1 = ne();
function sf(e) {
	try {
		return e.getReader({ mode: `byob` }).releaseLock(), `bytes`;
	} catch {}
}
function k$2(e) {
	return d2(e), e instanceof le$1 && e.cause !== void 0 || e instanceof b$4 && e.cause !== void 0 ? e.cause : e;
}
async function Q$1(e, t) {
	if (e.recorded) try {
		let n = await lm$1();
		if (!n) return;
		let r = e.uncompressedBytes ?? 0, i = e.storedBytes ?? 0;
		n.setAttributes({
			...lf$1(t),
			...uf$1(e.compressed ?? !1),
			...df$1(e.codec ?? `none`),
			...ff(r),
			...pf(i),
			...e.compressed && r > 0 ? mf(1 - i / r) : {}
		});
	} catch {}
}
async function cf(e) {
	let t = e.totalExecutions ?? e.executions.length;
	if (t !== 0) try {
		let n = await lm$1();
		if (!n) return;
		let r = [...new Set(e.executions.map((e) => e.detail ? `${e.kind} (${e.detail})` : e.kind))];
		n.setAttributes({
			...hf(t),
			...gf(r)
		});
	} catch {}
}
function lf(e) {
	if (ea$1(e)) return !0;
	let t = typeof e == `object` && e ? e.status : void 0;
	return typeof t == `number` && (t === 429 || t >= 500);
}
function uf(e, t) {
	let n = new TextEncoder(), r = {
		resolved: !1,
		key: void 0
	}, i;
	return new TransformStream({ async transform(a, o) {
		try {
			r.resolved || (r.key = await s2(t), r.resolved = !0, i2(r.key) && (i = fh(r.key.recipientPublicKey, r.key.aad)));
			let s = ln$1(a, e), c = n.encode(s), l = eg$1(T.DEVALUE_V1, c);
			i ? l = eg$1(T.SEALED, await i.seal(l)) : r.key && (l = await c2(l, r.key));
			let u = new Uint8Array(4 + l.length);
			new DataView(u.buffer).setUint32(0, l.length, !1), u.set(l, 4), o.enqueue(u);
		} catch (e) {
			if (x$4.is(e)) {
				o.error(e);
				return;
			}
			if (!r.resolved) {
				o.error(lf(e) ? e : new S$4(`Failed to resolve the encryption key for stream writes (owner run key lookup failed: ${e instanceof Error ? e.message : String(e)})`, { cause: e }));
				return;
			}
			let { message: t, hint: n } = h2(`stream chunk`, e);
			o.error(new le$1(t, {
				hint: n,
				cause: e
			}));
		}
	} });
}
function df(e, t) {
	let n = new TextDecoder(), r = /* @__PURE__ */ new Uint8Array(), i = {
		resolved: !1,
		key: void 0
	}, a;
	function o(e) {
		let t = new Uint8Array(r.length + e.length);
		t.set(r, 0), t.set(e, r.length), r = t;
	}
	async function s(o) {
		for (i.resolved || (i.key = await s2(t), i.resolved = !0, a2(i.key) && (a = ph(i.key.keyPair, i.key.aad))); r.length >= 4;) {
			let t = new DataView(r.buffer, r.byteOffset, r.byteLength).getUint32(0, !1);
			if (r.length < 4 + t) break;
			let s = r.slice(4, 4 + t);
			r = r.slice(4 + t);
			let { format: l, payload: u } = E$1(s);
			if (l === T.ENCRYPTED || l === T.SEALED) {
				let e = l === T.SEALED, t;
				if (!(e ? a2(i.key) : o2(i.key) !== void 0)) {
					o.error(new x$4(e ? `Sealed stream data encountered but no run keypair is available. Opening a sealed frame requires the run's own encryption key material.` : `Encrypted stream data encountered but no encryption key is available. Encryption is not configured or no key was provided for this run.`, { context: {
						operation: `decrypt`,
						byteLength: u.byteLength,
						formatPrefix: e ? `encp` : `encr`
					} }));
					return;
				}
				try {
					t = e ? await a.open(E$1(s).payload) : await u2(s, i.key);
				} catch (e) {
					throw x$4.is(e) && e.context && (e.context.formatPrefix = l), e;
				}
				({format: l, payload: u} = E$1(t));
			}
			if (l === T.DEVALUE_V1) {
				let t = n.decode(u);
				o.enqueue(sn$1(t, e));
			}
		}
	}
	return new TransformStream({
		async transform(t, i) {
			if (r.length === 0 && t.length >= 4) {
				let e = new DataView(t.buffer, t.byteOffset, t.byteLength).getUint32(0, !1);
				if (e > 0 && e < 1e8) {
					o(t), await s(i);
					return;
				}
			} else if (r.length > 0) {
				o(t), await s(i);
				return;
			}
			let a = n.decode(t).split(`
`);
			for (let t of a) t.length > 0 && i.enqueue(sn$1(t, e));
		},
		async flush(e) {
			r.length > 0 && await s(e);
		}
	});
}
function ep() {
	return new TransformStream({ transform(e, t) {
		if (e.length === 0) return;
		if (e.length > 1e8) {
			t.error(new b$4(`Byte-stream chunk of ${e.length} bytes exceeds the maximum framed chunk size (100000000). Split the data into smaller chunks before writing.`, { slug: `serialization-failed` }));
			return;
		}
		let n = new Uint8Array(4 + e.length);
		new DataView(n.buffer).setUint32(0, e.length, !1), n.set(e, 4), t.enqueue(n);
	} });
}
function tp() {
	let e = /* @__PURE__ */ new Uint8Array();
	function t(t) {
		let n = new Uint8Array(e.length + t.length);
		n.set(e, 0), n.set(t, e.length), e = n;
	}
	return new TransformStream({
		transform(n, r) {
			for (n.length > 0 && t(n); e.length >= 4;) {
				let t = new DataView(e.buffer, e.byteOffset, e.byteLength).getUint32(0, !1);
				if (t > 1e8) {
					r.error(new b$4(`Byte-stream frame length ${t} exceeds maximum (100000000). This usually means a non-framed byte stream is being read as framed.`, { slug: `serialization-failed` }));
					return;
				}
				let n = 4 + t;
				if (e.length < n) break;
				r.enqueue(e.slice(4, n)), e = e.slice(n);
			}
		},
		flush(t) {
			e.length > 0 && t.error(new b$4(`Byte-stream ended with ${e.length} bytes of incomplete frame data. The stream was truncated mid-frame.`, { slug: `serialization-failed` }));
		}
	});
}
function np(e, t, n, r, i) {
	(async () => {
		await im$1(`workflow.stream.read`, e, {
			kind: await um$1(`CLIENT`),
			attributes: {
				"workflow.run.id": t,
				"workflow.stream.name": n,
				"workflow.stream.operation": `read`,
				"workflow.stream.read.ttfc_ms": Date.now() - e,
				...typeof i == `number` ? { "workflow.stream.read.connect_ms": i } : {},
				...typeof r == `number` ? { "workflow.stream.start_index": r } : {}
			}
		});
	})();
}
function rp(e, t, n, r) {
	(async () => {
		await im$1(`workflow.stream.read.resolve_key`, e, {
			kind: await um$1(`CLIENT`),
			attributes: {
				"workflow.run.id": t,
				"workflow.stream.name": n,
				"workflow.stream.read.key_succeeded": r
			}
		});
	})();
}
function ip(e, t, n, r, i, a) {
	(async () => {
		await im$1(`workflow.stream.read.complete`, e, {
			kind: await um$1(`CLIENT`),
			attributes: {
				"workflow.run.id": t,
				"workflow.stream.name": n,
				"workflow.stream.operation": `read_complete`,
				"workflow.stream.read.total_ms": Date.now() - e,
				"workflow.stream.read.chunks": r,
				"workflow.stream.read.bytes": i,
				...typeof a == `number` ? { "workflow.stream.read.reconnects": a } : {}
			}
		});
	})();
}
var ap = class extends ReadableStream {
	#e;
	#t = !1;
	constructor(e, t, n) {
		if (typeof t != `string` || t.length === 0) throw new b$4(`"name" is required, got "${t}"`);
		let r, i = !1, a, o = 0, s = 0;
		super({
			type: `bytes`,
			pull: async (c) => {
				let l = this.#e;
				if (!l) {
					r === void 0 && (r = Date.now());
					let i = await P$2();
					if (this.#t) return;
					let o = Date.now(), s = await i.streams.get(e, t, n);
					if (a = Date.now() - o, this.#t) {
						await s.cancel().catch(() => {});
						return;
					}
					l = this.#e = s.getReader();
				}
				if (!l) {
					c.error(/* @__PURE__ */ Error(`Failed to get reader`));
					return;
				}
				let u = await l.read();
				u.done ? (this.#e = void 0, r !== void 0 && ip(r, e, t, o, s), c.close()) : (!i && u.value.byteLength > 0 && r !== void 0 && (i = !0, np(r, e, t, n, a)), o += 1, s += u.value.byteLength, c.enqueue(u.value));
			},
			cancel: async (e) => {
				this.#t = !0, this.#e &&= (await this.#e.cancel(e).catch(() => {}), void 0);
			}
		});
	}
};
function op(e, t, n, r = async () => void 0) {
	let i = n === void 0 || n >= 0, a = n ?? 0, o = 0, s = 0, c = 0, l = 0, u = 0, p, m = !1, h, g = /* @__PURE__ */ new Uint8Array(), _, v, ee = !1, y = 0, te = 0, ne = !1;
	function b() {
		if (ne) return;
		ne = !0;
		let n = Date.now();
		r().then((r) => {
			r && rp(n, e, t, !0);
		}, () => rp(n, e, t, !1));
	}
	async function x() {
		if (m) return !1;
		let r = await P$2();
		if (m) return !1;
		let s = i ? a + o : n, c = Date.now(), l = await r.streams.get(e, t, s);
		return m ? (await l.cancel(h).catch(() => {}), !1) : (v === void 0 && (v = Date.now() - c), u = Date.now(), p = l.getReader(), !0);
	}
	async function $() {
		try {
			return await (await P$2()).streams.getInfo(e, t);
		} catch {}
	}
	function B(e) {
		return !e || e.done && a + o > e.tailIndex;
	}
	async function re(n) {
		if (o > 0 || g.length > 0) {
			l = 0;
			return;
		}
		if (Date.now() - u < 1e4) return;
		let r = n ?? await $();
		if (r) {
			if (r.tailIndex < a) l = 0;
			else if (++l >= 3) throw new F$5(`Stream "${t}" of run "${e}" has no readable chunk at index ${a}, below its tail index ${r.tailIndex}: ${l} consecutive reads from that index delivered nothing. The chunk is missing from storage; read from startIndex ${a + 1} or later to continue past it.`);
		}
	}
	async function ie() {
		if (m || (p &&= (await p.cancel().catch(() => {}), void 0), m)) return !1;
		a += o, o = 0, g = /* @__PURE__ */ new Uint8Array();
		let e = c$3(`WORKFLOW_FRAMED_STREAM_MAX_RECONNECTS`, 50, {
			integer: !0,
			min: 1
		}), n = c$3(`WORKFLOW_FRAMED_STREAM_MAX_TOTAL_RECONNECTS`, 1e3, {
			integer: !0,
			min: 1
		});
		for (;;) {
			if (s++, c++, s > e) throw new F$5(`Stream "${t}" exceeded maximum reconnection attempts (${e})`);
			if (c > n) throw new F$5(`Stream "${t}" exceeded maximum total reconnection attempts (${n})`);
			try {
				return !!await x();
			} catch (e) {
				if (m) return !1;
				if (L$6.is(e)) throw e;
			}
		}
	}
	return new ReadableStream({
		pull: async (r) => {
			if (!m) for (_ === void 0 && (_ = Date.now()), b();;) {
				if (!p) try {
					if (!await x()) return;
				} catch (e) {
					if (m) return;
					r.error(e);
					return;
				}
				let a;
				try {
					a = await p.read();
				} catch (e) {
					if (m) return;
					if (!i) {
						r.error(e);
						return;
					}
					try {
						if (await re(), m || !await ie()) return;
					} catch (e) {
						r.error(e);
						return;
					}
					continue;
				}
				if (m) return;
				if (a.done || !a.value) {
					p = void 0;
					let n = i ? await $() : void 0;
					if (m) return;
					if (i && !B(n)) {
						try {
							if (await re(n), !await ie()) return;
						} catch (e) {
							r.error(e);
							return;
						}
						continue;
					}
					_ !== void 0 && ip(_, e, t, y, te, c), r.close();
					return;
				}
				let l = a.value;
				if (l.length > 0) {
					let e = new Uint8Array(g.length + l.length);
					e.set(g, 0), e.set(l, g.length), g = e;
				}
				let u = !1;
				for (; g.length >= 4;) {
					let i = 4 + new DataView(g.buffer, g.byteOffset, g.byteLength).getUint32(0, !1);
					if (g.length < i) break;
					r.enqueue(g.slice(0, i)), g = g.slice(i), o++, y++, te += i, !ee && _ !== void 0 && (ee = !0, np(_, e, t, n, v)), u = !0;
				}
				if (u) {
					s = 0;
					return;
				}
			}
		},
		cancel: async (e) => {
			m = !0, h = e;
			let t = p;
			p = void 0, t && await t.cancel(e).catch((e) => {
				console.warn(`Error closing ReadableStream reader:`, e);
			});
		}
	});
}
const sp = () => {
	let e = c$3(`WORKFLOW_STREAM_FLUSH_INTERVAL_MS`, NaN, { integer: !0 });
	return Number.isNaN(e) ? void 0 : e;
};
var C$1 = class extends WritableStream {
	constructor(e, t, n) {
		if (typeof e != `string`) throw new b$4(`"runId" must be a string, got "${typeof e}"`);
		if (typeof t != `string` || t.length === 0) throw new b$4(`"name" is required, got "${t}"`);
		let r = P$2(), i = n, a = async () => {
			i &&= (await i, void 0);
		}, o = `wrtr_${O$1()}`, s = a().then(async () => (await r).streams.createWriteSession?.(e, t, { writerId: o }));
		s.catch(() => {});
		let c = 0, l = [], u = 0, d = 0, f = 0, p = null, m = null, h, _ = sp(), v = null, ee = c$3(`WORKFLOW_STREAM_MAX_CHUNKS_PER_BATCH`, 1e3, {
			integer: !0,
			min: 1
		}), y = c$3(`WORKFLOW_STREAM_MAX_BYTES_PER_BATCH`, 1048576, {
			integer: !0,
			min: 1
		}), te = c$3(`WORKFLOW_STREAM_MAX_INFLIGHT_CHUNKS`, 1e3, {
			integer: !0,
			min: 1
		}), ne = c$3(`WORKFLOW_STREAM_MAX_BUFFERED_BYTES`, 8388608, {
			integer: !0,
			min: 1
		}), b, x = [], $ = [], B = (e) => {
			let t = [...x, ...$];
			x = [], $ = [];
			for (let n of t) n.reject(e);
		}, re = () => {
			let e = 0, t = 0;
			for (let n of l) {
				if (e >= ee || e > 0 && t + n.byteLength > y) break;
				e++, t += n.byteLength;
			}
			let n = l.slice(0, e);
			return l = l.slice(e), u -= t, {
				group: n,
				bytes: t
			};
		}, ie = async (n, i, o) => {
			await a();
			let l = await r, u = await s, d = Date.now();
			if (u) await u.write(c, n);
			else if (typeof l.streams.writeMulti == `function` && n.length > 1) await l.streams.writeMulti(e, t, n);
			else for (let r of n) await l.streams.write(e, t, r);
			c += n.length, o !== void 0 && function(e, t, n, r, i, a, o) {
				(async () => {
					await im$1(`workflow.stream.flush`, e, {
						kind: await um$1(`CLIENT`),
						attributes: {
							"workflow.run.id": n,
							"workflow.stream.name": r,
							"workflow.stream.operation": `flush`,
							"workflow.stream.flush.buffer_dwell_ms": t - e,
							"workflow.stream.flush.chunks": i,
							"workflow.stream.flush.bytes": a,
							"workflow.stream.write.chunk_rtt": o
						}
					});
				})();
			}(o, d, e, t, n.length, i, Date.now() - d);
		}, ae = async () => {
			for (; l.length > 0;) {
				p &&= (clearTimeout(p), null);
				let e = b, t = Date.now(), { group: n, bytes: r } = re();
				d = n.length, f = r, b = l.length > 0 ? t : void 0;
				try {
					await ie(n, r, e), d = 0, f = 0;
				} catch (t) {
					throw l = n.concat(l), u += r, d = 0, f = 0, b = e !== void 0 && b !== void 0 ? Math.min(e, b) : e ?? b, t;
				}
				let i = x;
				x = [];
				for (let e of i) e.resolve();
			}
		}, E = () => {
			m || h !== void 0 || l.length === 0 || (m = ae().then(() => {
				if (m = null, l.length > 0) {
					E();
					return;
				}
				let e = $;
				$ = [];
				for (let t of e) t.resolve();
			}, (e) => {
				m = null, h ??= e, B(h);
			}));
		}, oe = () => {
			p || m || (_ === void 0 ? v ??= Promise.resolve(r).then((e) => {
				_ = e.streamFlushIntervalMs ?? 0;
			}, () => {
				_ = 0;
			}).then(() => {
				l.length > 0 && oe();
			}) : _ <= 0 ? E() : p = setTimeout(() => {
				p = null, E();
			}, _));
		}, se = async () => {
			for (;;) {
				if (h !== void 0) throw h;
				if (l.length === 0 && !m) return;
				E(), await new Promise((e, t) => {
					$.push({
						resolve: e,
						reject: t
					});
				});
			}
		};
		super({
			async write(e) {
				if (h !== void 0) throw h;
				for (b === void 0 && (b = Date.now()), l.push(e), u += e.byteLength, l.length >= ee || u >= y ? E() : oe(); h === void 0 && (l.length + d >= te || u + f >= ne);) E(), await new Promise((e, t) => {
					x.push({
						resolve: e,
						reject: t
					});
				});
				if (h !== void 0) throw h;
			},
			async close() {
				await se(), await a();
				let n = await r, i = await s, o = Date.now();
				i ? await i.close() : await n.streams.close(e, t), function(e, t, n) {
					(async () => {
						await im$1(`workflow.stream.close`, e, {
							kind: await um$1(`CLIENT`),
							attributes: {
								"workflow.run.id": t,
								"workflow.stream.name": n,
								"workflow.stream.operation": `close`,
								"workflow.stream.close.rpc_ms": Date.now() - e
							}
						});
					})();
				}(o, e, t);
			},
			async abort(e) {
				try {
					await se();
				} catch {}
				p &&= (clearTimeout(p), null), l = [], u = 0, h ??= e ?? /* @__PURE__ */ Error(`Stream aborted`), B(h), await (await s.catch(() => void 0))?.dispose?.();
			}
		}), Object.defineProperty(this, da$1, {
			value: se,
			enumerable: !1,
			writable: !1
		}), Object.defineProperty(this, eo$1, {
			value: async () => {
				await (await s.catch(() => void 0))?.release?.();
			},
			enumerable: !1,
			writable: !1
		});
	}
};
function cp(e = globalThis) {
	let t = r$5(() => nm(e, `Request`, { base: !0 })), n = r$5(() => nm(e, `Response`, { base: !0 }));
	return {
		...nl(),
		...il(),
		...h1(e),
		Request: (e) => {
			if (!I$3(e, t.value)) return !1;
			let n = {
				method: F$2(e, `method`),
				url: F$2(e, `url`),
				headers: F$2(e, `headers`),
				body: F$2(e, `body`),
				duplex: F$2(e, `duplex`)
			}, r = F$2(e, no$1);
			r && (n.responseWritable = r);
			let i = F$2(e, `signal`);
			return i && (F$2(i, `aborted`) || F$2(i, V$2)) && (n.signal = i), n;
		},
		Response: (e) => I$3(e, n.value) ? {
			type: F$2(e, `type`),
			url: F$2(e, `url`),
			status: F$2(e, `status`),
			statusText: F$2(e, `statusText`),
			headers: F$2(e, `headers`),
			body: F$2(e, `body`),
			redirected: F$2(e, `redirected`)
		} : !1
	};
}
function lp(e, t, n, r, i, a, o) {
	let s = t[V$2], c = t[H$2];
	if (!s) {
		let e = (n[I$2] || O$1)();
		s = ed(e), c = `abrt_${e}`, t[V$2] = s, t[H$2] = c, t.signal && (t.signal[V$2] = s, t.signal[H$2] = c);
	}
	return function(e, t, n, r, i, a) {
		e.aborted || e[io$1] || (e[io$1] = !0, e.addEventListener(`abort`, () => {
			i.push((async () => {
				try {
					let i = await s2(r), o = await ag({
						aborted: !0,
						reason: e.reason
					}, n, i);
					ds(n, t, o);
					let s = new C$1(n, t).getWriter();
					await s.write(a ? ec(o) : o), await s.close();
				} catch {}
			})());
		}, { once: !0 }));
	}(e, s, i, a, r, o), {
		streamName: s,
		hookToken: c,
		aborted: e.aborted,
		reason: e.aborted ? e.reason : void 0
	};
}
function up(e, t) {
	let n = t[V$2] ?? t.signal?.[V$2], r = t[H$2] ?? t.signal?.[H$2];
	if (!n) throw Error(`AbortController/AbortSignal stream name is not set`);
	return {
		streamName: n,
		hookToken: r,
		aborted: e.aborted,
		reason: e.aborted ? e.reason : void 0
	};
}
function dp(e, t) {
	t.catch((e) => {
		try {
			hm.debug(`Stream pipe failed`, {
				errorName: e instanceof Error ? e.name : void 0,
				errorMessage: e instanceof Error ? e.message : String(e),
				cause: e instanceof Error && e.cause instanceof Error ? e.cause.message : void 0
			});
		} catch {}
	}), e.push(t);
}
function em(e, t) {
	return e ? e.then((e) => e ? t() : void 0, () => void 0) : t();
}
function tm(e = globalThis, t, n, r, i = !1, a, o = t, s = !1, c) {
	return {
		...cp(e),
		ReadableStream: (u) => {
			if (!(u instanceof e.ReadableStream)) return !1;
			if (u.locked) throw new le$1(`ReadableStream is locked and cannot be passed across a workflow boundary.`, { hint: `Pass the stream before calling .getReader() / .pipeThrough() / .pipeTo(), or tee it with .tee() and pass one of the branches.` });
			let d = `strm_${(e[I$2] || O$1)()}`, f = sf(u);
			dp(t, em(c, () => {
				let l = new C$1(n, d, a);
				return f === `bytes` ? i ? u.pipeThrough(ep()).pipeTo(l) : u.pipeTo(l) : u.pipeThrough(uf(tm(e, t, n, r, i, a, o, s, c), r)).pipeTo(l);
			}));
			let p = { name: d };
			return f && (p.type = f), f === `bytes` && i && (p.framing = `framed-v1`), p;
		},
		WritableStream: (t) => {
			if (!(t instanceof e.WritableStream)) return !1;
			let r = t[L$2], i = t[R$2];
			if (typeof r == `string` && typeof i == `string`) {
				let e = {
					name: r,
					runId: i
				}, n = t[w];
				typeof n == `string` && (e.encryptionPublicKey = n);
				let a = t[z$2];
				return typeof a == `string` && (e.deploymentId = a), e;
			}
			let a = `strm_${(e[I$2] || O$1)()}`;
			return dp(o, em(c, () => new ap(n, a).pipeTo(t))), { name: a };
		},
		AbortController: (i) => !e.AbortController || typeof e.AbortController != `function` || !(i instanceof e.AbortController) ? !1 : lp(i.signal, i, e, t, n, r, s),
		AbortSignal: (i) => !e.AbortSignal || typeof e.AbortSignal != `function` || !(i instanceof e.AbortSignal) ? !1 : lp(i, i, e, t, n, r, s)
	};
}
function nm(e, t, n) {
	let r = F$2(e, t) ?? F$2(globalThis, t);
	if (typeof r == `function`) return n?.base ? n1(r) : F$2(r, `prototype`);
}
function rm(e = globalThis) {
	let t = r$5(() => nm(e, `ReadableStream`)), n = r$5(() => nm(e, `WritableStream`)), r = r$5(() => nm(e, `AbortController`)), i = r$5(() => nm(e, `AbortSignal`));
	return {
		...cp(e),
		ReadableStream: (e) => {
			if (!I$3(e, t.value)) return !1;
			let n = F$2(e, to$1);
			if (n !== void 0) return { bodyInit: n };
			let r = F$2(e, L$2);
			if (!r) throw new b$4("ReadableStream `name` is not set");
			let i = { name: r }, a = F$2(e, la$1);
			a && (i.type = a);
			let o = F$2(e, ua$1);
			return o && (i.framing = o), i;
		},
		WritableStream: (e) => {
			if (!I$3(e, n.value)) return !1;
			let t = F$2(e, L$2);
			if (!t) throw new b$4("WritableStream `name` is not set");
			let r = { name: t }, i = F$2(e, R$2);
			typeof i == `string` && (r.runId = i);
			let a = F$2(e, z$2);
			typeof a == `string` && (r.deploymentId = a);
			let o = F$2(e, w);
			return typeof o == `string` && (r.encryptionPublicKey = o), r;
		},
		AbortController: (e) => {
			if (typeof e != `object` || !e) return !1;
			let t = F$2(e, V$2), n = I$3(e, r.value);
			if (t === void 0 && !n) {
				let t = F$2(e, `signal`);
				if (typeof t != `object` || !t || F$2(t, V$2) === void 0) return !1;
			}
			let i = F$2(e, `signal`);
			return i ? up(i, e) : !1;
		},
		AbortSignal: (e) => {
			if (typeof e != `object` || !e) return !1;
			let t = F$2(e, V$2) !== void 0, n = I$3(e, i.value);
			return !t && !n ? !1 : up(e, e);
		}
	};
}
function im(e = globalThis, t, n, r, i = !1, a, o = t, s = !1) {
	return {
		...cp(e),
		ReadableStream: (c) => {
			if (!(c instanceof e.ReadableStream)) return !1;
			if (c.locked) throw new le$1(`ReadableStream is locked and cannot be passed across a workflow boundary.`, { hint: `Pass the stream before calling .getReader() / .pipeThrough() / .pipeTo(), or tee it with .tee() and pass one of the branches.` });
			let u = c[L$2], d = c[la$1], f = c[ua$1];
			if (!u) {
				u = `strm_${(e[I$2] || O$1)()}`, d = sf(c), f = d === `bytes` && i ? `framed-v1` : f;
				let l = new C$1(n, u, a);
				d === `bytes` ? f === `framed-v1` ? dp(t, c.pipeThrough(ep()).pipeTo(l)) : dp(t, c.pipeTo(l)) : dp(t, c.pipeThrough(uf(im(e, t, n, r, i, a, o, s), r)).pipeTo(l));
			}
			let p = { name: u };
			return d && (p.type = d), f && (p.framing = f), p;
		},
		WritableStream: (t) => {
			if (!(t instanceof e.WritableStream)) return !1;
			let i = t[L$2], a = t[R$2];
			i || (i = `strm_${(e[I$2] || O$1)()}`, dp(o, new ap(n, i).pipeThrough(df(ch(e, o, n, r), r)).pipeTo(t)));
			let s = { name: i };
			typeof a == `string` && (s.runId = a);
			let c = t[w];
			typeof c == `string` && (s.encryptionPublicKey = c);
			let l = t[z$2];
			return typeof l == `string` && (s.deploymentId = l), s;
		},
		AbortController: (i) => !e.AbortController || typeof e.AbortController != `function` || !(i instanceof e.AbortController) ? !1 : lp(i.signal, i, e, t, n, r, s),
		AbortSignal: (i) => !e.AbortSignal || typeof e.AbortSignal != `function` || !(i instanceof e.AbortSignal) ? !1 : lp(i, i, e, t, n, r, s)
	};
}
function am(...e) {
	let t = /* @__PURE__ */ new WeakSet();
	function n(e) {
		let t = e[U$2];
		t && !t.signal.aborted && t.abort();
	}
	function r(e) {
		if (typeof e == `object` && e && !t.has(e)) {
			if (t.add(e), e instanceof AbortController) n(e), n(e.signal);
			else if (e instanceof AbortSignal) n(e);
			else if (Array.isArray(e)) for (let t of e) r(t);
			else if (e instanceof Map) for (let t of e.values()) r(t);
			else if (e instanceof Set) for (let t of e) r(t);
			else if (typeof Request < `u` && e instanceof Request) r(e.signal);
			else for (let t of Object.values(e)) r(t);
		}
	}
	for (let t of e) r(t);
}
function om(e, t, n, r, i, a) {
	let o = new AbortController(), s, c = new Promise((e) => {
		s = e;
	}), l = function(e, t, n) {
		let { listeners: r, published: i } = cs(), a = ls(e, t);
		us(i, Date.now());
		let o = i.get(a);
		if (o) return n(o.packet), () => {};
		let s = r.get(a);
		return s || (s = /* @__PURE__ */ new Set(), r.set(a, s)), s.add(n), () => {
			let e = r.get(a);
			e && (e.delete(n), e.size === 0 && r.delete(a));
		};
	}(t, n, (e) => s?.(e));
	return r.push((async () => {
		let r, s = !1;
		try {
			let u, d, f = async (e) => {
				u ??= s2(i), d = await sg(e, t, await u);
			}, p = async (t, n) => {
				try {
					(d = n) === void 0 && await f(t), e.abort(d?.reason);
				} catch {
					e.abort();
				}
			}, m = new Promise((e) => {
				o.signal.aborted ? e(void 0) : o.signal.addEventListener(`abort`, () => e(void 0), { once: !0 });
			}), h;
			try {
				r = new ap(t, n).getReader(), h = ic(r, f);
			} catch {
				h = new Promise(() => {});
			}
			let g = c.then((e) => ({
				packet: e,
				local: !0
			})), _ = await Promise.race([
				g,
				a ? h.then((e) => e ? {
					packet: e,
					local: !1
				} : void 0, () => void 0) : h.then((e) => e ? {
					packet: e,
					local: !1
				} : void 0),
				m
			]);
			if (_) await p(_.packet, _.local ? void 0 : d);
			else if (a && !o.signal.aborted) {
				s = !0;
				let e = setTimeout(l, 36e5);
				e.unref?.(), Promise.race([g, m]).then(async (t) => {
					clearTimeout(e), l(), t && await p(t.packet, void 0);
				}).catch(() => {});
			}
		} catch {} finally {
			s || l(), r?.cancel().catch(() => {});
		}
	})()), o;
}
function sm(e, t, n) {
	let r = e, i = e.signal;
	r[V$2] = t.streamName, r[H$2] = t.hookToken, i[V$2] = t.streamName, i[H$2] = t.hookToken, n && (r[U$2] = n, i[U$2] = n);
}
function cm(e, t) {
	let n = t;
	e[V$2] !== void 0 && (n[V$2] = e[V$2]), e[H$2] !== void 0 && (n[H$2] = e[H$2]), e[U$2] !== void 0 && (n[U$2] = e[U$2]);
}
function lm(e, t, n, r, i = !1) {
	let a = new AbortController();
	e.aborted ? (sm(a, e), a.abort(e.reason)) : e.streamName ? sm(a, e, om(a, n, e.streamName, t, r, i)) : sm(a, e);
	let o = a.abort.bind(a);
	return a.abort = (t) => {
		if (a.signal.aborted) return;
		o(t);
		let n = lu.getStore();
		if (n && (n.ops.push((async () => {
			try {
				let r = await ag({
					aborted: !0,
					reason: t
				}, n.workflowMetadata.workflowRunId, n.encryptionKey);
				ds(n.workflowMetadata.workflowRunId, e.streamName, r);
				let i = new C$1(n.workflowMetadata.workflowRunId, e.streamName).getWriter();
				await i.write(ec(r)), await i.close();
			} catch {}
		})()), e.hookToken)) {
			let r = (async () => {
				try {
					let { resumeHook: n } = await import("./_21.mjs").then((e) => e.a);
					await n(e.hookToken, {
						aborted: !0,
						reason: t
					});
				} catch {}
			})();
			n.preCompletionOps.push(r);
		}
	}, a;
}
function um(e, t, n, r, i = !1) {
	let a = new AbortController();
	return e.aborted ? (sm(a, e), a.abort(e.reason)) : e.streamName ? sm(a, e, om(a, n, e.streamName, t, r, i)) : sm(a, e), a.signal;
}
function dm(e = globalThis) {
	return {
		...rl(e),
		...g1(e)
	};
}
async function eh(e, t, n) {
	let r = mh(n);
	if (r) return n2(r);
	let i = await P$2();
	if (!i.getEncryptionKeyForRun) return;
	let a = t ?? (await i.runs.get(e, { resolveData: `none` })).deploymentId, o = await i.getEncryptionKeyForRun(e, { deploymentId: a });
	return o ? await dn(o, [`encrypt`]) : void 0;
}
function th(e, t, n) {
	let r;
	return () => r ??= eh(e, t, n);
}
function nh(e, { deploymentId: t, encryptionPublicKey: n }) {
	typeof t == `string` && Object.defineProperty(e, z$2, {
		value: t,
		writable: !1
	}), typeof n == `string` && Object.defineProperty(e, w, {
		value: n,
		writable: !1
	});
}
function rh({ global: e, ops: t, runId: n, name: r, key: i, deploymentId: a, encryptionPublicKey: o, runReadyBarrier: s }) {
	let c = uf(tm(e, t, n, i), i), l = new C$1(n, r, s), u = W$1();
	return t.push(u.promise), G(c.readable, l, u).catch(() => {}), lo(c.writable, u), Object.defineProperty(c.writable, L$2, {
		value: r,
		writable: !1
	}), Object.defineProperty(c.writable, R$2, {
		value: n,
		writable: !1
	}), nh(c.writable, {
		deploymentId: a,
		encryptionPublicKey: o
	}), c.writable;
}
function ih(e, t, n, r, i, a) {
	return ah((o) => oh(e, t, n, a, { onReadableState: o }).ReadableStream({
		name: r,
		startIndex: i
	}));
}
function ah(e, t) {
	let n, r, i = !1, a;
	return a = new ReadableStream({
		async pull(o) {
			try {
				n || (n = e((e) => {
					r = e;
				}).getReader(), r && !i && (i = !0, t ? t(r) : uo(a, r)));
				let s = await n.read();
				s.done ? o.close() : o.enqueue(s.value);
			} catch (e) {
				o.error(e);
			}
		},
		async cancel(e) {
			await n?.cancel(e).catch(() => {});
		}
	}, { highWaterMark: 0 });
}
function oh(e = globalThis, t, n, r, i) {
	function a(a, o = i?.onReadableState) {
		if (a.type === `bytes`) {
			let r = new ap(n, a.name, a.startIndex), i = W$1();
			t.push(i.promise);
			let { readable: s, writable: c } = a.framing === `framed-v1` ? tp() : new e.TransformStream();
			return G(r, c, i).catch(() => {}), o ? o(i) : uo(s, i), s;
		}
		let s, c = () => s ??= s2(r), l = op(n, a.name, a.startIndex, c), u = df(oh(e, t, n, c, {
			lazyStreams: i?.lazyStreams,
			liveAbortSignals: i?.liveAbortSignals
		}), c), d = W$1();
		return t.push(d.promise), G(l, u.writable, d).catch(() => {}), o ? o(d) : uo(u.readable, d), u.readable;
	}
	function o(e) {
		let t = new AbortController();
		return e.aborted && t.abort(e.reason), t;
	}
	return {
		...dm(e),
		StepFunction: () => {
			throw new le$1(`Step functions cannot be deserialized in client context. Step functions should not be returned from workflows.`, { hint: `A step function reference reached the client. Return a serializable value (e.g. the step result) instead of the step itself.` });
		},
		WorkflowFunction: (e) => Object.assign(() => {
			throw new le$1(`Workflow functions cannot be called directly. Use start() to invoke them.`, { hint: "Wrap the workflow with `start(workflowFn, { ... })` from `workflow` to begin a run instead of invoking it like a normal function." });
		}, { workflowId: e.workflowId }),
		Request: (t) => {
			let n = {
				method: t.method,
				headers: new e.Headers(t.headers),
				body: t.body,
				duplex: t.duplex
			};
			t.signal && (n.signal = t.signal);
			let r = new e.Request(t.url, n);
			return t.signal && cm(t.signal, r.signal), r;
		},
		Response: (t) => new e.Response(t.body, {
			status: t.status,
			statusText: t.statusText,
			headers: new e.Headers(t.headers)
		}),
		ReadableStream: (t) => {
			if (`bodyInit` in t) {
				let n = t.bodyInit;
				return new e.Response(n).body;
			}
			return i?.lazyStreams ? ah((e) => a(t, e), i.onReadableState) : a(t);
		},
		WritableStream: (i) => {
			let a = typeof i.runId == `string` ? i.runId : n, o = a === n ? r : th(a, i.deploymentId, i.encryptionPublicKey);
			return rh({
				global: e,
				ops: t,
				runId: a,
				name: i.name,
				key: o,
				deploymentId: i.deploymentId,
				encryptionPublicKey: i.encryptionPublicKey
			});
		},
		AbortController: (e) => i?.liveAbortSignals === !1 ? o(e) : lm(e, t, n, r),
		AbortSignal: (e) => i?.liveAbortSignals === !1 ? o(e).signal : um(e, t, n, r)
	};
}
function sh(e = globalThis) {
	return {
		...dm(e),
		...al(e),
		Request: (t) => {
			Object.setPrototypeOf(t, e.Request.prototype);
			let n = t.responseWritable;
			return n && (t[no$1] = n, delete t.responseWritable, t.respondWith = () => {
				throw new le$1("`respondWith()` must be called from within a step function.", { hint: "Move the `respondWith(...)` call inside a `\"use step\"` function — it cannot be invoked from a workflow context." });
			}), t;
		},
		WorkflowFunction: (e) => Object.assign(() => {
			throw new le$1(`Workflow functions cannot be called directly. Use start() to invoke them.`, { hint: "Wrap the workflow with `start(workflowFn, { ... })` from `workflow` to begin a run instead of invoking it like a normal function." });
		}, { workflowId: e.workflowId }),
		Response: (t) => (Object.setPrototypeOf(t, e.Response.prototype), t),
		ReadableStream: (t) => `bodyInit` in t ? Object.create(e.ReadableStream.prototype, { [to$1]: {
			value: t.bodyInit,
			writable: !1
		} }) : Object.create(e.ReadableStream.prototype, {
			[L$2]: {
				value: t.name,
				writable: !1
			},
			[la$1]: {
				value: t.type,
				writable: !1
			},
			[ua$1]: {
				value: t.framing,
				writable: !1
			}
		}),
		WritableStream: (t) => {
			let n = { [L$2]: {
				value: t.name,
				writable: !1
			} };
			return typeof t.runId == `string` && (n[R$2] = {
				value: t.runId,
				writable: !1
			}), typeof t.deploymentId == `string` && (n[z$2] = {
				value: t.deploymentId,
				writable: !1
			}), typeof t.encryptionPublicKey == `string` && (n[w] = {
				value: t.encryptionPublicKey,
				writable: !1
			}), Object.create(e.WritableStream.prototype, n);
		},
		AbortController: (t) => {
			let n = new (tf(e))(t.streamName, t.hookToken);
			return t.aborted && n._setAborted(t.reason), {
				[V$2]: t.streamName,
				[H$2]: t.hookToken,
				signal: n,
				abort: () => {}
			};
		},
		AbortSignal: (t) => {
			let n = new (tf(e))(t.streamName, t.hookToken);
			return t.aborted && n._setAborted(t.reason), n;
		}
	};
}
function ch(e = globalThis, t, n, r, i, a, o) {
	return {
		...dm(e),
		StepFunction: (e) => {
			let t = e.stepId, n = e.closureVars, r = `boundThis` in e, i = r ? e.boundThis : void 0, a = Array.isArray(e.boundArgs) ? e.boundArgs : [], o = l$6(t);
			if (!o) throw new le$1(`Step function "${t}" not found. Make sure the step function is registered.`, { hint: `Make sure the step file is included in your build (i.e. it is listed in the workflow manifest), and that the SWC plugin is configured for the file.` });
			if (!n && !r && a.length === 0) return o;
			let s = function(...e) {
				let t = r ? i : this, s = a.length > 0 ? [...a, ...e] : e;
				if (n) {
					let e = lu.getStore();
					if (!e) throw new b$4(`Cannot call step function with closure variables outside step context`);
					let r = {
						...e,
						closureVars: n
					};
					return lu.run(r, () => o.apply(t, s));
				}
				return o.apply(t, s);
			};
			return Object.defineProperty(s, "name", { value: o.name }), Object.defineProperty(s, "stepId", {
				value: t,
				writable: !1,
				enumerable: !1,
				configurable: !1
			}), o.maxRetries !== void 0 && (s.maxRetries = o.maxRetries), s;
		},
		WorkflowFunction: (e) => Object.assign(() => {
			throw new le$1(`Workflow functions cannot be called directly. Use start() to invoke them.`, { hint: "Wrap the workflow with `start(workflowFn, { ... })` from `workflow` to begin a run instead of invoking it like a normal function." });
		}, { workflowId: e.workflowId }),
		Request: (t) => {
			let n = t.responseWritable, r = {
				method: t.method,
				headers: new e.Headers(t.headers),
				body: t.body,
				duplex: t.duplex
			};
			t.signal && (r.signal = t.signal);
			let i = new e.Request(t.url, r);
			return t.signal && cm(t.signal, i.signal), n && (i.respondWith = async (e) => {
				let t = n.getWriter();
				await t.write(e), await t.close();
			}), i;
		},
		Response: (t) => new e.Response(t.body, {
			status: t.status,
			statusText: t.statusText,
			headers: new e.Headers(t.headers)
		}),
		ReadableStream: (s) => {
			if (`bodyInit` in s) {
				let t = s.bodyInit;
				return new e.Response(t).body;
			}
			let c = new ap(n, s.name);
			if (s.type === `bytes`) {
				let n = W$1();
				t.push(n.promise);
				let { readable: r, writable: i } = s.framing === `framed-v1` ? tp() : new e.TransformStream();
				return G(c, i, n).catch(() => {}), uo(r, n), r;
			}
			{
				let s = df(ch(e, t, n, r, i, a, o), r), l = W$1();
				return t.push(l.promise), G(c, s.writable, l).catch(() => {}), uo(s.readable, l), s.readable;
			}
		},
		WritableStream: (s) => {
			let c = typeof s.runId == `string` ? s.runId : n, l = typeof s.deploymentId == `string` ? s.deploymentId : c === n ? i : void 0, u = c === n ? r : th(c, l, s.encryptionPublicKey), d = c === n ? o : void 0, f = uf(im(e, t, c, u, !1, d), u), p = new C$1(c, s.name, d), m = W$1();
			m.deferReleaseSettlement = a !== void 0, a?.push(m), t.push(m.promise), G(f.readable, p, m).catch(() => {});
			let h = co(f.writable, m, e.WritableStream);
			return lo(h, m), Object.defineProperty(h, L$2, {
				value: s.name,
				writable: !1
			}), Object.defineProperty(h, R$2, {
				value: c,
				writable: !1
			}), l && Object.defineProperty(h, z$2, {
				value: l,
				writable: !1
			}), typeof s.encryptionPublicKey != `string` && c === n && a2(r) && Object.defineProperty(h, w, {
				value: oh$1(r.keyPair.publicKey),
				writable: !1
			}), typeof s.encryptionPublicKey == `string` && Object.defineProperty(h, w, {
				value: s.encryptionPublicKey,
				writable: !1
			}), h;
		},
		AbortController: (e) => lm(e, t, n, r, !0),
		AbortSignal: (e) => um(e, t, n, r, !0)
	};
}
async function lh(e, t) {
	return await c2(e, t);
}
const uh = async (e, t) => {
	let n = {}, r = await _y(await u2(e, t), n);
	return await Q$1(n, `deserialize`), { data: r };
};
function dh(e, t = globalThis, n = {}) {
	return function(e, t) {
		if (!(e instanceof Uint8Array)) {
			if (J$1.deserializeLegacy) return J$1.deserializeLegacy(e, `workflow`, t);
			throw Error(`Cannot deserialize non-binary data without legacy support`);
		}
		let { format: n, payload: r } = E$1(e);
		if (n === T.DEVALUE_V1) return J$1.deserialize(r, `workflow`, t);
		throw Error(`Unsupported serialization format: ${n}`);
	}(e.data, {
		global: t,
		extraRevivers: {
			...o_(sh(t)),
			...n
		}
	});
}
function eg(e, t = globalThis, n = {}) {
	let { data: r } = e;
	if (!(r instanceof Uint8Array)) return cn$1(r, {
		...sh(t),
		...n
	});
	let { format: i, payload: a } = E$1(r);
	if (i === T.DEVALUE_V1) return sn$1(new TextDecoder().decode(a), {
		...sh(t),
		...n
	});
	throw Error(`Unsupported serialization format: ${i}`);
}
async function tg(e, t, n, r = [], i = globalThis, a = !1, o = !1, s = !1, c = r, u = !1, d) {
	if (a) return p1(ln$1(e, tm(i, r, t, n, o, void 0, c, u, d)));
	try {
		let a = {}, l = await eu(e, n, {
			global: i,
			stateContext: uv.standalone(),
			extraReducers: a_(tm(i, r, t, n, o, void 0, c, u, d)),
			compression: s,
			compressionStats: a
		});
		return await Q$1(a, `serialize`), l;
	} catch (e) {
		let t = k$2(e), { message: n, hint: r } = h2(`workflow arguments`, t);
		throw new le$1(n, {
			hint: r,
			cause: t
		});
	}
}
async function ng(e, t, n, r = globalThis, i = {}, a) {
	return dh(a ?? await uh(e, n), r, i);
}
async function rg(e, t, n, r = globalThis, i = !1, a = !1, o) {
	if (i) return p1(ln$1(e, rm(r)));
	try {
		let t = {}, i = o ?? { executions: [] }, s = await ou(e, n, {
			global: r,
			stateContext: uv.standalone(),
			extraReducers: a_(rm(r)),
			compression: a,
			compressionStats: t,
			guestCodeStats: i
		});
		return await Q$1(t, `serialize`), await cf(i), s;
	} catch (e) {
		let t = k$2(e), { message: n, hint: r } = h2(`workflow return value`, t);
		throw new le$1(n, {
			hint: r,
			cause: t
		});
	}
}
async function ig(e, t, n, r = [], i = globalThis, a = {}) {
	let o = {}, s = await tu(e, n, {
		global: i,
		extraRevivers: {
			...o_(oh(i, r, t, n)),
			...a
		},
		compressionStats: o
	});
	return await Q$1(o, `deserialize`), s;
}
async function ag(e, t, n, r = globalThis, i = !1, a = !1, o) {
	if (i) return p1(ln$1(e, rm(r), { operations: { identify: el } }));
	try {
		let t = {}, i = o ?? { executions: [] }, s = await ou((fv(r) === void 0 ? void 0 : og(e)) ?? e, n, {
			global: r,
			stateInput: !0,
			extraReducers: a_(rm(r)),
			compression: a,
			compressionStats: t,
			guestCodeStats: i
		});
		return hv(s, fv(r)), await Q$1(t, `serialize`), await cf(i), s;
	} catch (e) {
		let t = k$2(e), { message: n, hint: r } = h2(`step arguments`, t);
		throw new le$1(n, {
			hint: r,
			cause: t
		});
	}
}
function og(e) {
	if (typeof e != `object` || !e || Array.isArray(e)) return;
	let t = [
		`args`,
		`closureVars`,
		`thisVal`
	], n = {};
	for (let r of Object.keys(e)) {
		if (!t.includes(r)) return;
		let i = Object.getOwnPropertyDescriptor(e, r);
		if (i === void 0 || !(`value` in i)) return;
		n[r] = i.value;
	}
	if (`args` in n) return n["stateRefs"] = 1, n;
}
async function sg(e, t, n, r = [], i = globalThis, a = {}, o, s, c, l) {
	let u = {}, d = l ?? _v(e), f = d === void 0 && gv(e), p = {
		global: i,
		stateContext: d,
		stateInput: !0,
		recoverStateContext: async (e) => {
			let r = await au(t, n, e);
			return r && f && r.stats.collectedReplayContexts++, r;
		},
		extraRevivers: {
			...o_(ch(i, r, t, n, o, s, c)),
			...a
		},
		compressionStats: u
	}, m = await su(e, n, p), h = (p.stateContext ?? new uv()).forStep();
	return m?.stateRefs !== 1 && (h.writesRecords = !1), mv(m, h), await Q$1(u, `deserialize`), m;
}
async function cg(e, t, n, r = [], i = globalThis, a = !1, o = !1, s = !1, c, u = r, d = !1, f) {
	if (a) return p1(ln$1(e, im(i, r, t, n, o, c, u, d)));
	try {
		let a = {}, l = await ou(e, n, {
			global: i,
			stateContext: f,
			extraReducers: a_(im(i, r, t, n, o, c, u, d)),
			compression: s,
			compressionStats: a
		});
		return await Q$1(a, `serialize`), l;
	} catch (e) {
		let t = k$2(e), { message: n, hint: r } = h2(`step return value`, t);
		throw new le$1(n, {
			hint: r,
			cause: t
		});
	}
}
async function lg(e, t, n, r = [], i = globalThis, a = !1) {
	try {
		let o = ln$1(e, im(i, r, t, n)), s = new TextEncoder().encode(o), c = eg$1(T.DEVALUE_V1, s), l = {}, u = await lh(await gy(c, a, l), n);
		return await Q$1(l, `serialize`), u;
	} catch (e) {
		let t = k$2(e), { message: n, hint: r } = h2(`step error`, t);
		throw new le$1(n, {
			hint: r,
			cause: t
		});
	}
}
async function ug(e, t, n, r = globalThis, i = {}, a) {
	return eg(a ?? await uh(e, n), r, i);
}
async function dg(e, t, n = !1) {
	try {
		let r = new TextEncoder().encode(ln$1(e)), i = eg$1(T.DEVALUE_V1, r), a = {}, o = await lh(await gy(i, n, a), t);
		return await Q$1(a, `serialize`), o;
	} catch (e) {
		let t = k$2(e), { message: n, hint: r } = h2(`dynamic workflow code`, t);
		throw new le$1(n, {
			hint: r,
			cause: t
		});
	}
}
async function e_(e, t, n = {}) {
	if (t !== void 0 || n.encryptionRequired === !0) {
		let t = tg$1(e);
		if (t !== T.ENCRYPTED) throw new le$1(`Dynamic workflow code must be encrypted with the run's key ("${T.ENCRYPTED}"), but the stored payload is ${t ? `"${t}"` : `not a recognized format`}.`);
	}
	let r = {}, i = await _y(await u2(e, t), r);
	if (await Q$1(r, `deserialize`), !(i instanceof Uint8Array)) throw new le$1(`Dynamic workflow code did not decode to binary data.`);
	let { format: a, payload: o } = E$1(i), s;
	if (a !== T.DEVALUE_V1) throw new le$1(`Unsupported serialization format for dynamic workflow code: ${a}`);
	try {
		s = sn$1(new TextDecoder().decode(o));
	} catch (e) {
		throw new le$1(`Dynamic workflow code payload is not valid devalue.`, { cause: e });
	}
	if (typeof s != `string`) throw new le$1(`Dynamic workflow code decoded to ${typeof s}, expected a string.`);
	return s;
}
async function t_(e, t, n, r = globalThis, i = !1) {
	try {
		let t = ln$1(e, rm(r)), a = new TextEncoder().encode(t), o = eg$1(T.DEVALUE_V1, a), s = {}, c = await lh(await gy(o, i, s), n);
		return await Q$1(s, `serialize`), c;
	} catch (e) {
		let t = k$2(e), { message: n, hint: r } = h2(`run error`, t);
		throw new le$1(n, {
			hint: r,
			cause: t
		});
	}
}
async function n_(e, t, n, r = [], i = globalThis, a = {}, o) {
	let s = {}, c = await _y(await u2(e, n), s);
	if (await Q$1(s, `deserialize`), !(c instanceof Uint8Array)) return cn$1(c, {
		...oh(i, r, t, n, o),
		...a
	});
	let { format: l, payload: u } = E$1(c);
	if (l === T.DEVALUE_V1) return sn$1(new TextDecoder().decode(u), {
		...oh(i, r, t, n, o),
		...a
	});
	throw Error(`Unsupported serialization format: ${l}`);
}
async function r_(e, t, n, r = globalThis, i = {}, a) {
	return dh(a ?? await uh(e, n), r, i);
}
const i_ = [
	`ReadableStream`,
	`WritableStream`,
	`Request`,
	`Response`,
	`StepFunction`,
	`AbortController`,
	`AbortSignal`
];
function a_(e) {
	let t = {};
	for (let n of i_) n in e && (t[n] = e[n]);
	return t;
}
function o_(e) {
	let t = {};
	for (let n of i_) n in e && (t[n] = e[n]);
	return t;
}
function a(e) {
	try {
		return inspect(e, {
			depth: 2,
			maxArrayLength: 10,
			maxStringLength: 200,
			breakLength: 1 / 0,
			customInspect: !1,
			getters: !1,
			showProxy: !1
		});
	} catch {
		return typeof e;
	}
}
const o = [`node`, `quickjs`];
function c(e) {
	return typeof e?.workflowVm == `string`;
}
function l$1(e = process.env) {
	let t = e.WORKFLOW_VM;
	if (t !== void 0 && t !== ``) {
		if (o.includes(t)) return t;
		throw new b$4(`Invalid WORKFLOW_VM value: "${t}". Expected one of: ${o.join(`, `)}.`);
	}
}
function u$1(e, t = process.env) {
	if (e === void 0) return l$1(t);
	if (typeof e == `string` && o.includes(e)) return e;
	throw new b$4(`Invalid start() runtime option: ${a(e)}. Expected one of: ${o.join(`, `)}.`);
}
function d(e) {
	let t = e.executionContext?.workflowVm;
	if (t !== void 0) {
		if (!o.includes(t)) throw new b$4(`Invalid executionContext.workflowVm value: "${t}". Expected one of: ${o.join(`, `)}.`);
		return t === `quickjs`;
	}
	return (l$1() ?? `node`) === `quickjs`;
}
function f(e = process.env) {
	let t = e.WORKFLOW_SNAPSHOT_THRESHOLD;
	if (t === void 0 || t === ``) return;
	let n = /^\d+$/.test(t) ? Number(t) : NaN;
	if (!Number.isSafeInteger(n)) throw new b$4(`Invalid WORKFLOW_SNAPSHOT_THRESHOLD value: "${t}". Expected a non-negative integer (0 disables snapshotting).`);
	return n;
}
function p(e, t = process.env) {
	let n = f(t);
	return n === void 0 ? e === `quickjs` ? 1e3 : void 0 : n;
}
function m$1(e) {
	return h(e) ?? 1e3;
}
function h(e) {
	let t = e.executionContext?.snapshotThreshold;
	if (t !== void 0) {
		if (typeof t != `number` || !Number.isInteger(t) || t < 0) throw new b$4(`Invalid executionContext.snapshotThreshold value: "${t}". Expected a non-negative integer.`);
		return t;
	}
	return f();
}
function g(e) {
	try {
		let t = h(e);
		return t === void 0 ? !1 : t !== 1e3 || f() !== void 0;
	} catch {
		return !0;
	}
}
function _(e, t) {
	try {
		return m$1(e);
	} catch (e) {
		return t(e.message), 0;
	}
}
function v(e = process.env) {
	let t = e.WORKFLOW_SNAPSHOT_ALLOW_UNENCRYPTED;
	return t === `1` || t === `true`;
}
function y() {
	return c$3(`WORKFLOW_MAX_QUEUE_DELIVERIES`, 48, {
		integer: !0,
		min: 1,
		max: 48
	});
}
const b = e(`@workflow/core//envWarnings`, 1, () => ({
	replayTimeoutValues: /* @__PURE__ */ new Set(),
	maxInlineStepsValues: /* @__PURE__ */ new Set(),
	maxEventsValues: /* @__PURE__ */ new Set()
}));
function x(e, n, r) {
	b.replayTimeoutValues.has(e) || (b.replayTimeoutValues.add(e), hm.warn(n, r));
}
function S() {
	let e = process.env.WORKFLOW_REPLAY_TIMEOUT_MS;
	if (!e) return 24e4;
	let t = Number(e);
	return !Number.isFinite(t) || t <= 0 ? (x(e, `Ignoring WORKFLOW_REPLAY_TIMEOUT_MS: not a positive finite number; using default`, {
		raw: e,
		defaultMs: 24e4
	}), 24e4) : t < 3e4 ? (x(e, `WORKFLOW_REPLAY_TIMEOUT_MS below minimum; clamped`, {
		raw: e,
		clampedMs: 3e4,
		minMs: 3e4
	}), 3e4) : t > 78e4 ? (x(e, `WORKFLOW_REPLAY_TIMEOUT_MS above maximum; clamped`, {
		raw: e,
		clampedMs: 78e4,
		maxMs: 78e4
	}), 78e4) : t;
}
function C() {
	return c$3(`WORKFLOW_REPLAY_TIMEOUT_MAX_RETRIES`, 3, { integer: !0 });
}
function E() {
	let e = process.env.WORKFLOW_MAX_INLINE_STEPS;
	if (!e) return 3;
	let n = Number(e);
	return !Number.isInteger(n) || n < 0 ? (b.maxInlineStepsValues.has(e) || (b.maxInlineStepsValues.add(e), hm.warn(`Ignoring WORKFLOW_MAX_INLINE_STEPS: not a nonnegative integer; using default`, {
		raw: e,
		defaultValue: 3
	})), 3) : n < 0 ? 0 : n > 16 ? (b.maxInlineStepsValues.has(e) || (b.maxInlineStepsValues.add(e), hm.warn(`WORKFLOW_MAX_INLINE_STEPS above maximum; clamped`, {
		raw: e,
		clampedValue: 16,
		maxValue: 16
	})), 16) : n;
}
function D() {
	let e = process.env.WORKFLOW_MAX_EVENTS_OVERRIDE;
	if (!e) return;
	let n = Number(e);
	if (!Number.isInteger(n) || n <= 0) b.maxEventsValues.has(e) || (b.maxEventsValues.add(e), hm.warn(`Ignoring WORKFLOW_MAX_EVENTS_OVERRIDE: not a positive integer; using server limit`, { raw: e }));
	else return n;
}
function O() {
	let e = process.env.WORKFLOW_QUICKJS_BASELINE_SNAPSHOT;
	return e === void 0 || e === `` || e !== `0` && e.toLowerCase() !== `false`;
}
function k$1() {
	let e = process.env.WORKFLOW_RETAINED_VM;
	return e === void 0 || e === `` || e !== `0` && e.toLowerCase() !== `false`;
}
function A$1() {
	let e = process.env.WORKFLOW_OPTIMISTIC_INLINE_START;
	return e === void 0 || e === `` ? !1 : e === `0` || e.toLowerCase() === `false`;
}
function j$1() {
	let e = process.env.WORKFLOW_OPTIMISTIC_BACKGROUND_START;
	return e === void 0 || e === `` ? !1 : e === `1` || e.toLowerCase() === `true`;
}
function M$1() {
	let e = process.env.WORKFLOW_TURBO;
	return e === void 0 || e === `` || e !== `0` && e.toLowerCase() !== `false`;
}
function N$1(e, t = Date.now()) {
	if (e === void 0) return !0;
	let n = e.getTime();
	return Number.isNaN(n) ? !0 : t - n <= 15e3;
}
function P$1() {
	let e = process.env.WORKFLOW_EXPERIMENTAL_DYNAMIC_WORKFLOWS;
	return e === void 0 ? !1 : e === `1` || e.toLowerCase() === `true`;
}
function F$1() {
	return c$3(`WORKFLOW_REPLAY_DIVERGENCE_MAX_RETRIES`, 3, { integer: !0 });
}
function I$1() {
	return c$3(`WORKFLOW_DEPLOYMENT_MISMATCH_MAX_RETRIES`, 3, {
		integer: !0,
		min: 0
	});
}
function R$1() {
	let e = process.env.WORKFLOW_ALLOW_SPECULATIVE_DECISIONS;
	if (e === `1` || e === `true`) return !0;
	if (e === `0` || e === `false`) return !1;
}
function z$1(e) {
	let t = R$1();
	if (t === !1 || !c(e)) return !1;
	let n = e?.["allowSpeculativeDecisions"];
	return typeof n == `boolean` ? n : t === !0;
}
function V$1() {
	return Math.min(16, c$3(`WORKFLOW_RUN_AHEAD_DEPTH`, 10, {
		integer: !0,
		min: 0
	}));
}
function H$1() {
	return c$3(`WORKFLOW_OPEN_WAIT_CLOCK_SKEW_MS`, 3e4, { integer: !0 });
}
function U$1(e, t) {
	return Math.min(e, t) + Math.max(H$1(), 1e3);
}
function k(e = process.env) {
	return e.WORKFLOW_TARGET_WORLD || (e.VERCEL_DEPLOYMENT_ID ? `vercel` : `local`);
}
var A = /* @__PURE__ */ f$4(q$1(), 1);
const it = [
	{
		format: T.ENCRYPTED,
		minVersion: `4.2.0-beta.64`
	},
	{
		format: T.GZIP,
		minVersion: `5.0.0-beta.18`
	},
	{
		format: T.ZSTD,
		minVersion: `5.0.0-beta.18`
	},
	{
		format: T.SEALED,
		minVersion: `5.0.0-beta.37`
	}
], ie = [{
	capability: `framedByteStreams`,
	minVersion: `5.0.0-beta.15`
}, {
	capability: `framedAbortStreams`,
	minVersion: `5.3.0`
}], j = /* @__PURE__ */ new Set([T.DEVALUE_V1]);
function M() {
	try {
		let e = globalThis.process?.versions;
		return !e || e.bun || e.deno ? void 0 : typeof e.node == `string` ? e.node : void 0;
	} catch {}
}
function ot(e, t) {
	if (!e || !A.default.valid(e)) return {
		supportedFormats: j,
		framedByteStreams: !1,
		framedAbortStreams: !1
	};
	let n = new Set(j);
	for (let { format: t, minVersion: r } of it) A.default.gte(e, r) && n.add(t);
	typeof t == `string` && A.default.valid(t) && A.default.satisfies(t, `^22.15.0 || >=23.8.0`) || n.delete(T.ZSTD);
	let r = {
		supportedFormats: n,
		framedByteStreams: !1,
		framedAbortStreams: !1
	};
	for (let { capability: t, minVersion: n } of ie) A.default.gte(e, n) && (r[t] = !0);
	return r;
}
function st(e) {
	return e.supportedFormats.has(T.GZIP) ? e.supportedFormats.has(T.ZSTD) ? !0 : `gzip` : !1;
}
function ut(e) {
	return Math.min(3e5 * 2 ** e, 216e5);
}
function dt(e) {
	return `wkf_child_run_completion:${e}`;
}
const en = Symbol.for(`WORKFLOW_CREATE_HOOK`), tn = Symbol.for(`WORKFLOW_SLEEP`), nn = Symbol.for(`WORKFLOW_CONTEXT`), N = Symbol.for(`@workflow/core//childRunCompletionDispatcher`);
function rn(e, t, n, r) {
	if (!t) return;
	let i = globalThis, a = i[en], o = i[tn], s = i[nn];
	if (typeof a != `function` || typeof o != `function` || s?.workflowRunId !== t) return;
	let c = i[N];
	c || (c = {
		waits: /* @__PURE__ */ new Map(),
		waiting: /* @__PURE__ */ new Map(),
		toCheck: [],
		wake: void 0,
		running: !1,
		hook: void 0,
		registered: !1,
		armed: !1,
		armGeneration: 0,
		conflicted: !1,
		safety: void 0,
		safetyIndex: 0
	}, i[N] = c);
	let p = c.waits.get(e);
	if (p) return p;
	let q = c, x = t, f = function(e) {
		let t, n = () => t ??= e(), r = Object.create(Promise.prototype);
		return Object.defineProperties(r, {
			then: { value: (e, t) => n().then(e, t) },
			catch: { value: (e) => n().catch(e) },
			finally: { value: (e) => n().finally(e) }
		}), r;
	}(async () => {
		if (!q.conflicted) {
			let t = new Promise((t) => {
				q.waiting.set(e, t);
			});
			q.toCheck.push(e), q.wake?.(), q.running || (q.running = !0, cn(q, x, a, o, r)), await t;
		}
		return await n();
	});
	return q.waits.set(e, f), f;
}
function P(e, t) {
	let n = e.waiting.get(t);
	n && (e.waiting.delete(t), n());
}
const an = Symbol.for(`WORKFLOW_HOOK_RELEASE_AWAITER`);
function on(e, t) {
	if (e.armed) return;
	e.armed = !0;
	let n = ++e.armGeneration;
	t.then((t) => {
		e.armGeneration === n && (e.armed = !1), P(e, t.runId), e.wake?.();
	}, () => {
		e.armGeneration === n && (e.armed = !1), e.conflicted = !0;
		for (let t of [...e.waiting.keys()]) P(e, t);
		e.wake?.();
	});
}
function sn(e, t) {
	e.armed && (e.armed = !1, e.armGeneration++, t[an]?.());
}
async function cn(e, t, n, r, i) {
	e.hook ??= n({
		token: dt(t),
		isSystem: !0
	});
	let a = e.hook;
	try {
		if (!e.registered) {
			if (await a.getConflict().catch(() => !0) !== null) {
				e.conflicted = !0;
				for (let t of [...e.waiting.keys()]) P(e, t);
				e.toCheck.length = 0;
				return;
			}
			e.registered = !0;
		}
		for (e.safety === void 0 && (e.safetyIndex = 0); e.waiting.size > 0 && !e.conflicted;) {
			if (e.toCheck.length > 0) {
				let t = e.toCheck.splice(0);
				for (let n of await i(t)) P(e, n);
				continue;
			}
			if (on(e, a), e.safety === void 0) {
				let t = r(ut(e.safetyIndex));
				e.safety = t, t.then(() => {
					e.safety === t && (e.safety = void 0);
				}, () => {});
			}
			let t = e.safety, n = new Promise((t) => {
				e.wake = () => t(`nudge`);
			}), o = await Promise.race([t.then(() => `safety`), n]);
			e.wake = void 0, o === `safety` && (e.safety === t && (e.safety = void 0), e.safetyIndex++, e.toCheck.push(...e.waiting.keys()));
		}
	} catch {
		e.toCheck.length = 0;
		for (let t of [...e.waiting.keys()]) P(e, t);
	} finally {
		sn(e, a), e.running = !1;
	}
}
const F = e(`@workflow/core//loadedCopies`, 1, () => ({
	markers: /* @__PURE__ */ new Set(),
	versions: /* @__PURE__ */ new Set(),
	reported: !1
})), I = function(e, t) {
	return F.markers.add(e), F.versions.add(t), F.versions.size > 1 && !F.reported && (F.reported = !0, console.error(`[workflow] This process loaded more than one version of @workflow/core (${[...F.versions].sort().join(`, `)}). Runs started by one version and replayed by another can fail with CORRUPTED_EVENT_LOG. Install a single version of \`workflow\` (and of any package that bundles it, such as eve) for the deployment.`)), t;
}("__WORKFLOW_CORE_COPY__@5.13.2__", "5.13.2");
function ln() {
	try {
		return createRequire(
			/* webpackIgnore: true */
			/* turbopackIgnore: true */
			pathToFileURL(process.cwd() + `/package.json`).href
		);
	} catch {
		return createRequire(
			/* webpackIgnore: true */
			/* turbopackIgnore: true */
			import.meta.url
		);
	}
}
const L = Symbol.for(`@workflow/world//cache`), R = Symbol.for(`@workflow/world//stubbedCache`), z = Symbol.for(`@workflow/world//cachePromise`), B = Symbol.for(`@workflow/world//stubbedCachePromise`), V = globalThis;
function H(e) {
	if (typeof e.createWorld == `function`) return e.createWorld();
	if (typeof e.default == `function`) return e.default();
	if (e.default && typeof e.default == `object`) return e.default;
	throw Error(`Invalid target world module: must export createWorld(), a default factory, or a default World instance.`);
}
function un(e) {
	if (e.startsWith(`file://`)) return e;
	if (e.startsWith(`/`)) return pathToFileURL(
		/* webpackIgnore: true */
		/* turbopackIgnore: true */
		e
	).href;
	if (e.startsWith(`./`) || e.startsWith(`../`)) return pathToFileURL(
		/* webpackIgnore: true */
		/* turbopackIgnore: true */
		process.cwd() + `/` + e
	).href;
	try {
		return pathToFileURL(
			/* webpackIgnore: true */
			/* turbopackIgnore: true */
			ln().resolve(
				/* webpackIgnore: true */
				/* turbopackIgnore: true */
				e
			)
		).href;
	} catch {
		return e;
	}
}
const U = async () => {
	let e = k(), t;
	if (e === `vercel` || e === `@workflow/world-vercel`) {
		let e = [
			`WORKFLOW_VERCEL_PROJECT`,
			`WORKFLOW_VERCEL_TEAM`,
			`WORKFLOW_VERCEL_AUTH_TOKEN`,
			`WORKFLOW_VERCEL_ENV`
		].filter((e) => process.env[e]);
		return e.length > 0 && process.env.VERCEL === `1` && console.warn(`[workflow] Warning: ${e.join(`, `)} env var(s) are set but have no effect at runtime. These are only used by the Workflow CLI. Remove them from your Vercel project environment variables.`), function() {
			throw Error(`Unsupported in eve: @workflow/core createWorld() from "@workflow/world-vercel".`);
		}();
	}
	if (e === `local`) return function() {
		throw Error(`Unsupported in eve: @workflow/core createWorld() from "@workflow/world-local".`);
	}({ dataDir: process.env.WORKFLOW_LOCAL_DATA_DIR });
	try {
		t = ln()(
			/* webpackIgnore: true */
			/* turbopackIgnore: true */
			e
		);
	} catch {
		t = await import(
			/* @vite-ignore */
			/* webpackIgnore: true */
			/* turbopackIgnore: true */
			un(e)
);
	}
	if (typeof t == `function`) return t();
	try {
		return await H(t);
	} catch {
		throw Error(`Invalid target world module: ${e}, must export a createWorld function or a default function that returns a World instance.`);
	}
}, W = async () => (V[L] || (V[z] || (V[z] = U().catch((e) => {
	throw V[z] = void 0, e;
})), V[L] = await V[z]), ts(V[L]), V[L]), er = (e) => {
	V[L] = e, V[R] = e, V[z] = void 0, V[B] = void 0;
}, tr = Symbol.for(`@workflow/world//getWorldFn`);
globalThis[tr] ??= W;
async function nr(e) {
	let t = e.runInput?.specVersion ?? e.runContext?.specVersion ?? e.runSpecVersion;
	if (t !== void 0) return { specVersion: t };
	let n = await W(), r = K(e, n), i;
	try {
		i = await em$1(`workflow.route.resolve_spec`, () => n.runs.get(e.runId, { resolveData: `none` }));
	} catch (e) {
		if (!tt$2.is(e) || r) throw e;
	}
	if (!i) {
		if (r) throw new tt$2(e.runId);
		return { specVersion: n.specVersion };
	}
	let a = i.specVersion ?? 1;
	return r && a >= 9 && (!n.capabilities?.deploymentAffinity || await n.getDeploymentId() === i.deploymentId) ? {
		specVersion: a,
		run: i,
		requeueOn: n
	} : {
		specVersion: a,
		run: i
	};
}
function l(e) {
	return !!e.capabilities?.maxConcurrency && !e.capabilities?.invoke;
}
function K(e, t) {
	return l(t) ? Object.entries(e).every(([e, t]) => t === void 0 || e === `runId` || e === `traceCarrier` || e === `requestedAt` || e === `hookResumeTiming` || e === `deploymentMismatchRetryCount` || e === `wakeEventId`) : !1;
}
const rr = /* @__PURE__ */ new Set([`TooManyRequestsError`, `InternalServerError`]), ir = /* @__PURE__ */ new Set([
	`UND_ERR_INFO`,
	`UND_ERR_REQ_RETRY`,
	`UND_ERR_SOCKET`,
	`UND_ERR_CONNECT`,
	`UND_ERR_CONNECT_TIMEOUT`,
	`UND_ERR_HEADERS_TIMEOUT`,
	`UND_ERR_BODY_TIMEOUT`,
	`UND_ERR_CLOSED`,
	`ECONNRESET`,
	`ECONNREFUSED`,
	`ECONNABORTED`,
	`ENOTFOUND`,
	`EAI_AGAIN`,
	`EPIPE`,
	`ETIMEDOUT`,
	`EHOSTUNREACH`,
	`ENETUNREACH`,
	`WORKFLOW_QUEUE_REQUEST_DEADLINE`
]);
function ar(e, t) {
	if (typeof e != `object` || !e || t.isDeploymentUnavailableError?.(e)) return !1;
	let n = e.name;
	if (n === `ConsumerDiscoveryError` || n === `ConsumerRegistryNotConfiguredError`) return !1;
	if (typeof n == `string` && rr.has(n) || ea$1(e)) return !0;
	let r = e.status ?? e.statusCode;
	return typeof r == `number` ? r >= 500 || r === 408 || r === 429 : function(e) {
		let t = e;
		for (let e = 0; t && e < 6; e++) {
			let e = t.code;
			if (typeof e == `string` && ir.has(e)) return !0;
			t = t.cause;
		}
		return !1;
	}(e);
}
function u(e, t) {
	return t === void 0 || typeof e != `object` || !e || typeof e.runId != `string` || `runSpecVersion` in e ? e : {
		...e,
		runSpecVersion: t
	};
}
const or = /^[a-zA-Z0-9_\-./@()[\]]+$/;
function sr(e, t) {
	if (!or.test(e)) throw Error(`Invalid workflow name "${e}": must only contain alphanumeric characters, underscores, hyphens, dots, forward slashes, at signs, parentheses, or square brackets`);
	return `${J$3(`workflow`, q$2(t))}${e}`;
}
const cr = ne();
function lr(e) {
	return `__health_check__${e}`;
}
function ur(e) {
	let t = ll$2.safeParse(e);
	if (t.success) return t.data;
}
function dr(e) {
	return `wrun_hc_${e}`;
}
async function ei(e, t) {
	let n = await P$2(), r = lr(e.correlationId), i, a = e.probeRunId ?? e.runId;
	if (a) try {
		let e = await n.getEncryptionKeyForRun?.(a);
		e && (i = oh$1((await nh$1(e)).publicKey));
	} catch (t) {
		hm.warn(`Health check could not derive a run public key; the caller will fall back to a key lookup`, {
			correlationId: e.correlationId,
			error: t instanceof Error ? t.message : String(t)
		});
	}
	let o = JSON.stringify({
		healthy: !0,
		correlationId: e.correlationId,
		specVersion: t ?? 8,
		workflowCoreVersion: I,
		nodeVersion: M(),
		hookResumeInputVersion: 1,
		childRunCompletionVersion: 1,
		...P$1() ? { dynamicWorkflowVersion: 1 } : {},
		...i ? { encryptionPublicKey: i } : {},
		...n.capabilities ? { capabilities: n.capabilities } : {},
		timestamp: Date.now()
	}), s = dr(e.correlationId);
	await n.streams.write(s, r, o), await n.streams.close(s, r);
}
function ti(e, t) {
	let n;
	return Promise.race([e, new Promise((e, r) => {
		n = setTimeout(() => r(/* @__PURE__ */ Error(`Operation timed out after ${t}ms`)), t);
	})]).finally(() => clearTimeout(n));
}
async function ni(e, t) {
	let n = [], r = !1, i = !1;
	for (; !r && !i;) {
		let a = e.read(), o = new Promise((e) => setTimeout(() => {
			i = !0, e({
				done: !0,
				value: void 0
			});
		}, t)), s = await Promise.race([a, o]);
		r = s.done, s.value && n.push(s.value);
	}
	return {
		chunks: n,
		timedOut: i
	};
}
function ri(e) {
	if (e.length === 0) return null;
	let t = e.reduce((e, t) => e + t.length, 0), n = new Uint8Array(t), r = 0;
	for (let t of e) n.set(t, r), r += t.length;
	let i = new TextDecoder().decode(n), a;
	try {
		a = JSON.parse(i);
	} catch {
		return i.length > 0 ? {
			healthy: !0,
			format: `text`
		} : null;
	}
	if (typeof a != `object` || !a || !(`healthy` in a) || typeof a.healthy != `boolean`) return null;
	let o = a, s = {
		healthy: o.healthy,
		format: `json`
	};
	typeof o.specVersion == `number` && (s.specVersion = o.specVersion), typeof o.workflowCoreVersion == `string` && (s.workflowCoreVersion = o.workflowCoreVersion), typeof o.nodeVersion == `string` && (s.nodeVersion = o.nodeVersion), typeof o.encryptionPublicKey == `string` && (s.encryptionPublicKey = o.encryptionPublicKey), typeof o.hookResumeInputVersion == `number` && (s.hookResumeInputVersion = o.hookResumeInputVersion), typeof o.childRunCompletionVersion == `number` && (s.childRunCompletionVersion = o.childRunCompletionVersion), typeof o.dynamicWorkflowVersion == `number` && (s.dynamicWorkflowVersion = o.dynamicWorkflowVersion);
	let c = nc$2(o.capabilities);
	return c && (s.capabilities = c), s;
}
async function ii(e, t) {
	let n = t?.timeout ?? 3e4, r = e.createRunId?.() ?? cr(), i = lr(r), a = `${J$3(`workflow`, q$2(t?.namespace))}health_check`, o = Date.now();
	try {
		for (await e.queue(a, {
			__healthCheck: !0,
			correlationId: r,
			...t?.runId ? { probeRunId: t.runId } : {}
		}, {
			specVersion: 1,
			deploymentId: t?.deploymentId
		}); Date.now() - o < n;) try {
			let t = n - (Date.now() - o), a = (await ti(e.streams.get(dr(r), i), t)).getReader(), { chunks: s, timedOut: c } = await ni(a, 500);
			if (c) {
				try {
					a.cancel();
				} catch {}
				await new Promise((e) => setTimeout(e, 100));
				continue;
			}
			let p = ri(s);
			if (p) return {
				...p,
				latencyMs: Date.now() - o
			};
			await new Promise((e) => setTimeout(e, 100));
		} catch {
			await new Promise((e) => setTimeout(e, 100));
		}
		return {
			healthy: !1,
			error: `Health check timed out after ${n}ms`
		};
	} catch (e) {
		return {
			healthy: !1,
			error: e instanceof Error ? e.message : String(e)
		};
	}
}
function J(e, t) {
	return new g$3(`Event pagination ${t} for workflow run "${e}".`, { code: c$5.WORLD_CONTRACT_ERROR });
}
function ai(e, t, n) {
	if (t) {
		if (n.has(t)) throw J(e, `did not advance`);
		n.add(t);
	}
}
function m(e, t, n) {
	if (t.length === 0) return;
	let r = n ?? new Set(e.map((e) => e.eventId));
	for (let n of t) r.has(n.eventId) || (r.add(n.eventId), e.push(n));
}
function oi(e, t) {
	let n = e.length;
	for (; n > 0;) {
		let r = e[n - 1];
		if (r.eventId === t.eventId) return;
		if (r.eventId < t.eventId) break;
		n--;
	}
	e.splice(n, 0, t);
}
function si(e, t, n, r) {
	if (t) {
		if (n === null) throw J(e, `returned more pages without a cursor`);
		if (r.has(n)) throw J(e, `repeated a cursor`);
	}
}
function ci(e, t, n) {
	return t !== null && !n && g$3.is(e) && e.status === 400;
}
function li(e) {
	return e?.sinceCursor === void 0 ? e : {
		resolveData: "skip-step-inputs",
		...e
	};
}
async function Z(e, t, n) {
	let r = n?.signal, i = n?.specVersion, o = n?.eventLimit, s = t !== void 0;
	return em$1(`workflow.replay.load`, async (n) => {
		n?.setAttributes({
			...tr$1(e),
			...ni$1(s ? `events_list_incremental` : `events_list`)
		});
		let c = [], p, q = !1, x, f = 0, Y, h = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), v = t ?? null, y = !0, b = 0, d = !1, S = await P$2(), C = Date.now();
		for (; y;) {
			r?.throwIfAborted();
			let t = Date.now(), n = v, G;
			ai(e, n, _);
			try {
				G = await S.events.list({
					runId: e,
					pagination: {
						sortOrder: `asc`,
						cursor: n ?? void 0
					},
					resolveData: "skip-step-inputs",
					...r ? { signal: r } : {},
					...i === void 0 ? {} : { specVersion: i }
				});
			} catch (t) {
				if (r?.throwIfAborted(), ci(t, n, d)) {
					hm.warn(`Event cursor was rejected; retrying with a full event reload.`, { workflowRunId: e }), c.length = 0, h.clear(), q = !1, p = void 0, f = 0, _.clear(), v = null, d = !0;
					continue;
				}
				throw t;
			}
			!q && !s && (q = !0, p = G.snapshot), x = G.maxEvents ?? x;
			let g = c.length;
			if (m(c, G.data, h), o) for (let e = g; e < c.length; e++) dt$2(c[e]) || f++;
			y = G.hasMore, si(e, y, G.cursor, _), v = G.cursor ?? v, b++, hm.debug(`Loaded event page`, {
				workflowRunId: e,
				incremental: s,
				page: b,
				pageEvents: G.data.length,
				totalEvents: c.length,
				hasMore: y,
				pageMs: Date.now() - t
			});
			let C = o?.(x);
			if (y && C !== void 0 && f >= C) {
				Y = C, hm.info(`Event load stopped at the run event ceiling`, {
					workflowRunId: e,
					totalEvents: c.length,
					workflowEvents: f,
					limit: C
				});
				break;
			}
		}
		return hm.debug(`Event load complete`, {
			workflowRunId: e,
			incremental: s,
			totalEvents: c.length,
			pagesLoaded: b,
			totalMs: Date.now() - C
		}), n?.setAttributes({
			...ir$1(c.length),
			...nf$1(b),
			...o ? rf$1(Y !== void 0) : {},
			...Y === void 0 ? {} : af$1(Y)
		}), {
			events: c,
			cursor: v,
			...p === void 0 ? {} : { snapshot: p },
			...x === void 0 ? {} : { maxEvents: x },
			...Y === void 0 ? {} : { stoppedAtEventLimit: Y }
		};
	});
}
function ce(e, t) {
	m(e.events, t.events), e.cursor = t.cursor ?? e.cursor;
}
function Q(e, t) {
	let n = e.length;
	m(e, t);
	let r = e.length - n;
	return r > 0 && e.sort((e, t) => e.eventId < t.eventId ? -1 : +(e.eventId > t.eventId)), r;
}
function di(e, t) {
	let n = t.events?.length ?? 0;
	return n === 0 ? {
		added: 0,
		offered: 0,
		truncated: !1
	} : t.hasMore === !0 ? {
		added: 0,
		offered: n,
		truncated: !0
	} : {
		added: Q(e, t.events ?? []),
		offered: n,
		truncated: !1
	};
}
function ea(e) {
	let t;
	for (let n of e) {
		let e = tf$2(n.eventId);
		(t === void 0 || e > t) && (t = e);
	}
	return t;
}
function $(e) {
	let t = /* @__PURE__ */ new Set(), n = 0;
	for (let r of e) {
		let e = tf$2(r.eventId);
		t.add(e), e > n && (n = e);
	}
	if (n === 0) return;
	let r = t.has(1) ? 1 : 2;
	if (t.size === n - r + 1) return;
	let i, a = 0;
	for (let e = r; e <= n; e++) t.has(e) || (i ??= e, a++);
	if (i !== void 0) return {
		firstMissingSlot: i,
		missingCount: a,
		maxSlot: n
	};
}
async function ta(e, t, n) {
	let r = t, i = $(r.events);
	for (let a = 0; i !== void 0 && a < 3; a++) await new Promise((e) => setTimeout(e, 25 * 2 ** a)), r = await Z(e, void 0, n), Q(r.events, t.events), i = $(r.events);
	return {
		log: r,
		gap: i
	};
}
function na(e) {
	let t = ea(e);
	return t === void 0 ? {} : { eventCount: t };
}
function ra(e, t) {
	if (!it$3.is(e)) return null;
	let n = e.details;
	if (typeof n != `object` || !n) return null;
	let { events: r, cursor: i } = n;
	if (!Array.isArray(r) || r.length === 0) return null;
	for (let e of r) if (typeof e != `object` || !e || typeof e.eventId != `string` || e.runId !== t) return null;
	return {
		events: r,
		cursor: typeof i == `string` ? i : null
	};
}
const ia = {
	"Access-Control-Allow-Origin": `*`,
	"Access-Control-Allow-Methods": `POST, OPTIONS, GET, HEAD`,
	"Access-Control-Allow-Headers": `Content-Type`
};
function aa(e, t) {
	return async (n) => {
		let r = new URL(n.url);
		return r.searchParams.has(`__health`) ? n.method === `OPTIONS` ? new Response(null, {
			status: 204,
			headers: ia
		}) : new Response(JSON.stringify({
			healthy: !0,
			endpoint: r.pathname,
			specVersion: t ?? 8,
			workflowCoreVersion: I,
			nodeVersion: M()
		}), {
			status: 200,
			headers: {
				"Content-Type": `application/json`,
				...ia
			}
		}) : await e(n);
	};
}
function oa(e, t) {
	return e?.$rootRunId ?? t;
}
function sa(e) {
	return {
		deploymentId: e.deploymentId,
		specVersion: e.specVersion ?? 1,
		...e.startedAt ? { startedAt: +e.startedAt } : {},
		rootRunId: oa(e.attributes, e.runId)
	};
}
function ca(e, t) {
	return `${e}:${function(e) {
		let t = 0x811c9dc5;
		for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
		return (t >>> 0).toString(16).padStart(8, `0`);
	}(t)}`;
}
const la = Symbol.for(`workflow.core.queueSendFailure`);
function ua(e) {
	return typeof e == `object` && !!e && e[la] === !0;
}
function da(e) {
	if (typeof e == `object` && e) try {
		Object.defineProperty(e, la, { value: !0 });
	} catch {}
	throw e;
}
async function eo(e, ...t) {
	let [n, r, i] = t;
	await to(e, n, [
		n,
		u(r, i?.specVersion),
		i
	]).catch(da);
}
async function to(e, t, n) {
	await em$1(`queue.publish`, {
		attributes: {
			...cl$1(`vercel-queue`),
			...ll$1(t),
			...dl$1(`publish`),
			..._f(`vercel-queue`),
			...ep$1(`vercel-queue`),
			...tp$1(`vqs`),
			...np$1(`publish`)
		},
		kind: await um$1(`PRODUCER`)
	}, async (t) => {
		let { messageId: r } = await e.queue(...n);
		r && t?.setAttributes(ul$1(r));
	});
}
async function no(e, t, n) {
	n.length !== 0 && await ro(e, t, n.map((e) => ({
		...e,
		message: u(e.message, e.opts?.specVersion)
	}))).catch(da);
}
async function ro(e, t, n) {
	let r = e.queueBatch?.bind(e);
	r ? await em$1(`queue.publish`, {
		attributes: {
			...cl$1(`vercel-queue`),
			...ll$1(t),
			...dl$1(`publish`),
			...fl(n.length),
			..._f(`vercel-queue`),
			...ep$1(`vercel-queue`),
			...tp$1(`vqs`),
			...np$1(`publishBatch`)
		},
		kind: await um$1(`PRODUCER`)
	}, async () => {
		let e = await r(t, n);
		if (e.length !== n.length) throw Object.assign(/* @__PURE__ */ Error(`Queue batch for ${t} returned ${e.length} result(s) for ${n.length} message(s)`), { retryable: !0 });
		let i = e.filter((e) => e.error !== void 0);
		if (i.length === 0) return;
		let a = i.some((e) => e.error !== void 0 && e.retryable), o = /* @__PURE__ */ Error(`Failed to publish ${i.length} of ${n.length} queue message(s) to ${t}: ${i[0]?.error}`);
		throw Object.assign(o, { retryable: a }), o;
	}) : await Promise.all(n.map((n) => eo(e, t, n.message, n.opts)));
}
function io(e) {
	if (e.requestedAt) try {
		return pl(Date.now() - e.requestedAt.getTime());
	} catch {}
}
async function ao(e, t, n) {
	let r = typeof t == `string` ? await e.getEncryptionKeyForRun?.(t, n) : await e.getEncryptionKeyForRun?.(t);
	return r ? await r2(r) : void 0;
}
function oo(e, t) {
	let n;
	return () => n ||= ao(e, t);
}
export { $, A$1 as A, C, C$1, D, E, E$1, F$1 as F, G, H$1 as H, I, I$1, I$2, J$3 as J, K, L$2 as L, M, M$1, N$1 as N, O, P$1 as P, P$2 as P$1, Q, R$1 as R, R$2 as R$1, S, T, U$1 as U, V$1 as V, W, W$1, X$2 as X, Y, Y$2 as Y$1, Z, _, _2, _a, _c, _d, _i, _l, _n, _o, _r, _s, _u, _v, _y, a, a2, aa, aa$1, aa$2, ac, ac$1, ac$2, ad$1 as ad, af, af$2 as af$1, ag, ag$1, ai$1 as ai, al$1 as al, am, am$1, ao, ao$2 as ao$1, ao$3 as ao$2, ap$2 as ap, ar, ar$1, ar$2, as$1 as as, au, au$1, au$2, b$3 as b, c$2 as c, c$3 as c$1, c2, ca, ca$1, ca$2, cc, cd, cd$1, ce, ce$1, cf$1 as cf, cf$2 as cf$1, cg, ci, ci$2 as ci$1, cl$1 as cl, cl$2 as cl$1, co, co$1, cp$1 as cp, cr$1 as cr, cs$1 as cs, cu$1 as cu, d, d$3 as d$1, da$2 as da, dc$1 as dc, dc$2 as dc$1, dd$1 as dd, dg, di, di$1, di$2, dl$1 as dl, dl$2 as dl$1, dn, dr$1 as dr, dr$2 as dr$1, ds, ds$1, dt, dt$2 as dt$1, du, du$1, dv, e, e4, e_, ea, ea$1, ea$2, ec, ec$1, ed$1 as ed, ef, ef$1, ef$2, eh, ei, ei$1, el$1 as el, el$2 as el$1, em$1 as em, eo, eo$2 as eo$1, eo$3 as eo$2, er, er$1, es$1 as es, eu$1 as eu, eu$2 as eu$1, ey, f, fa, fc, fi, fm, fo, fp, fr, fs, ft, fu, g, g1, ga, gc, gd, gi, gl, gm, go, gr, gs, gu, gy, h$2 as h, h2, ha, hc, hi, hl, hm, ho, hr, hs, hu, hy, ia$1 as ia, ic$1 as ic, ic$2 as ic$1, id$1 as id, id$2 as id$1, ie$1 as ie, ig, ih, ii, ii$1, il$1 as il, io, io$2 as io$1, ip$1 as ip, ir$1 as ir, is, is$1, it$2 as it, iu$1 as iu, iu$2 as iu$1, j$1 as j, k, k$1, l, l$1, l$3 as l$2, la$2 as la, lc, lc$1, ld, ld$1, lf$2 as lf, lg, lh, li, li$2 as li$1, ll$1 as ll, ll$2 as ll$1, ln$1 as ln, lo, lo$1, lo$2, lp$1 as lp, lr$1 as lr, lr$2 as lr$1, ls$1 as ls, lu, lu$1, ly, ma, mc, mh, mi, ml, mm, mo, mr, ms, mu, my, n, n2, n_, na, na$1, na$2, nc$1 as nc, nd$1 as nd, nd$2 as nd$1, ne, nf, nf$2 as nf$1, ng, ng$1, nh, nh$1, ni$1 as ni, nl$1 as nl, nm$1 as nm, nn$1 as nn, nn$2 as nn$1, no, no$1, no$2, nr, nr$1, ns, ns$1, nu, nu$1, ny, oa, oa$1, oa$2, oc, oc$1, oc$2, od, od$1, of$1 as of, of$2 as of$1, oh$1 as oh, oi, oi$1, ol$1 as ol, om$1 as om, oo, oo$2 as oo$1, op$1 as op, op$2 as op$1, or$1 as or, os$1 as os, ot, ot$2 as ot$1, ou$1 as ou, ou$2 as ou$1, p, p$2 as p$1, p0, pa, pc, pi, pm, po, pr, ps, pu, pv, py, q$2 as q, r, r2, r_, ra, ra$1, rc$1 as rc, rc$2 as rc$1, rd$1 as rd, rd$2 as rd$1, re$1 as re, rg, rh, ri$1 as ri, rl$1 as rl, rm$1 as rm, rn, ro$2 as ro, rp$1 as rp, rr$1 as rr, rr$2 as rr$1, rs, rs$1, rt$1 as rt, ru$1 as ru, ry, s$1 as s, sa, sa$1, sa$2, sc$1 as sc, sc$2 as sc$1, sd, sd$1, sf$1 as sf, sg, si, si$1, sl$1 as sl, sm$1 as sm, sn$1 as sn, so$1 as so, sp$1 as sp, sr, sr$1, sr$2, ss$1 as ss, st, st$2 as st$1, su$1 as su, t_, ta, ta$1, ta$2, tc$1 as tc, td, td$1, tf$1 as tf, tf$2 as tf$1, tg, ti$1 as ti, tl, tl$1, tl$2, tm, tm$1, tn$2 as tn, to$1 as to, to$2 as to$1, tr$1 as tr, tr$2 as tr$1, ts, ts$1, tu$1 as tu, tu$2 as tu$1, ty, u$1 as u, u$4 as u$1, u2, ua, ua$2 as ua$1, ua$3 as ua$2, uc$1 as uc, uc$2 as uc$1, ud$1 as ud, ue$1 as ue, uf, uf$2 as uf$1, ug, ui$1 as ui, ul$1 as ul, um$1 as um, un$2 as un, uo$1 as uo, up$1 as up, ur, ur$1, us$1 as us, uu, uu$1, uv, v, w, w$3 as w$1, x$3 as x, y, y$3 as y$1, z$1 as z, z$2 as z$1 };
