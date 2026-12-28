var ee = Object.create, _ = Object.defineProperty, v = Object.getOwnPropertyDescriptor, te = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t, n, r) => {
	if (t && typeof t == `object` || typeof t == `function`) for (let i of te(t)) !a.call(e, i) && i !== n && (r = v(t, i), _(e, i, {
		get: r && r.get && !r.configurable ? r.get : () => t[i],
		enumerable: !r || r.enumerable
	}));
	return e;
}, s = /* @__PURE__ */ ((e, t, n) => (n = e == null ? {} : ee(i(e)), o(_(n, `default`, {
	value: e,
	enumerable: !0
}), e)))((/* @__PURE__ */ ((e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports))(((e, t) => {
	var n = 36e5, r = n * 24, i = r * 7, a = r * 365.25;
	t.exports = function(e, t) {
		t ||= {};
		var s = typeof e;
		if (s === `string` && e.length > 0) return function(e) {
			if (!((e = String(e)).length > 100)) {
				var t = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(e);
				if (t) {
					var o = parseFloat(t[1]);
					switch ((t[2] || `ms`).toLowerCase()) {
						case `years`:
						case `year`:
						case `yrs`:
						case `yr`:
						case `y`: return o * a;
						case `weeks`:
						case `week`:
						case `w`: return o * i;
						case `days`:
						case `day`:
						case `d`: return o * r;
						case `hours`:
						case `hour`:
						case `hrs`:
						case `hr`:
						case `h`: return o * n;
						case `minutes`:
						case `minute`:
						case `mins`:
						case `min`:
						case `m`: return o * 6e4;
						case `seconds`:
						case `second`:
						case `secs`:
						case `sec`:
						case `s`: return o * 1e3;
						case `milliseconds`:
						case `millisecond`:
						case `msecs`:
						case `msec`:
						case `ms`: return o;
					}
				}
			}
		}(e);
		if (s === `number` && isFinite(e)) return t.long ? function(e) {
			var t = Math.abs(e);
			return t >= r ? o(e, t, r, `day`) : t >= n ? o(e, t, n, `hour`) : t >= 6e4 ? o(e, t, 6e4, `minute`) : t >= 1e3 ? o(e, t, 1e3, `second`) : e + ` ms`;
		}(e) : function(e) {
			var t = Math.abs(e);
			return t >= r ? Math.round(e / r) + `d` : t >= n ? Math.round(e / n) + `h` : t >= 6e4 ? Math.round(e / 6e4) + `m` : t >= 1e3 ? Math.round(e / 1e3) + `s` : e + `ms`;
		}(e);
		throw Error(`val is not a non-empty string or a valid number. val=` + JSON.stringify(e));
	};
	function o(e, t, n, r) {
		var i = t >= n * 1.5;
		return Math.round(e / n) + ` ` + r + (i ? `s` : ``);
	}
})))(), 1);
const c = {
	USER_ERROR: `USER_ERROR`,
	RUNTIME_ERROR: `RUNTIME_ERROR`,
	CORRUPTED_EVENT_LOG: `CORRUPTED_EVENT_LOG`,
	REPLAY_DIVERGENCE: `REPLAY_DIVERGENCE`,
	MAX_DELIVERIES_EXCEEDED: `MAX_DELIVERIES_EXCEEDED`,
	MAX_EVENTS_EXCEEDED: `MAX_EVENTS_EXCEEDED`,
	REPLAY_TIMEOUT: `REPLAY_TIMEOUT`,
	STREAM_ERROR: `STREAM_ERROR`,
	WORLD_CONTRACT_ERROR: `WORLD_CONTRACT_ERROR`,
	DEPLOYMENT_MISMATCH: `DEPLOYMENT_MISMATCH`,
	WORKFLOW_NOT_REGISTERED: `WORKFLOW_NOT_REGISTERED`
};
function l(e) {
	return typeof e == `object` && !!e && `name` in e && `message` in e;
}
function u(e, t) {
	if (t.length === 0) return e;
	let n = [e];
	return t.forEach((e, r) => {
		let i = r === t.length - 1, a = i ? `╰▶ ` : `├▶ `, o = i ? `   ` : `│  `;
		`${e.label}: ${e.value}`.split(`
`).forEach((e, t) => {
			n.push(`${t === 0 ? a : o}${e}`);
		});
	}), n.join(`
`);
}
function d(e, t) {
	let n = [];
	return e && n.push({
		label: `hint`,
		value: e
	}), t && n.push({
		label: `docs`,
		value: `https://workflow-sdk.dev/err/${t}`
	}), n;
}
function f(e, t) {
	return u(e, d(t.hint, t.slug));
}
const m = {
	NODE_JS_MODULE_IN_WORKFLOW: `node-js-module-in-workflow`,
	START_INVALID_WORKFLOW_FUNCTION: `start-invalid-workflow-function`,
	SERIALIZATION_FAILED: `serialization-failed`,
	WEBHOOK_INVALID_RESPOND_WITH_VALUE: `webhook-invalid-respond-with-value`,
	WEBHOOK_RESPONSE_NOT_SENT: `webhook-response-not-sent`,
	FETCH_IN_WORKFLOW_FUNCTION: `fetch-in-workflow`,
	TIMEOUT_FUNCTIONS_IN_WORKFLOW: `timeout-in-workflow`,
	HOOK_CONFLICT: `hook-conflict`,
	HOOK_FORCE_CLAIMED: `hook-force-claimed`,
	RATE_LIMIT_MAX_WAIT: `rate-limit-max-wait`,
	LOCK_WAITLIST_FULL: `lock-waitlist-full`,
	LOCK_LOST: `lock-lost`,
	LOCK_CONCURRENCY_TOO_HIGH: `lock-concurrency-too-high`,
	LOCK_FAILED: `lock-failed`,
	CORRUPTED_EVENT_LOG: `corrupted-event-log`,
	REPLAY_DIVERGENCE: `replay-divergence`,
	STEP_NOT_REGISTERED: `step-not-registered`,
	WORKFLOW_NOT_REGISTERED: `workflow-not-registered`,
	RUNTIME_DECRYPTION_FAILED: `runtime-decryption-failed`,
	DEPLOYMENT_MISMATCH: `deployment-mismatch`,
	MAX_EVENTS_EXCEEDED: `max-events-exceeded`,
	REPLAY_TIMEOUT: `replay-timeout`
};
var h = class extends Error {
	cause;
	constructor(e, t) {
		let n = u(e, d(void 0, t?.slug));
		super(n, { cause: t?.cause }), t?.cause !== void 0 && (this.cause = t.cause), t?.cause instanceof Error && (this.stack = `${this.stack}
Caused by: ${t.cause.stack}`);
	}
	static is(e) {
		return l(e) && e.name === `WorkflowError`;
	}
}, g = class extends h {
	status;
	code;
	url;
	retryAfter;
	field;
	reason;
	constructor(e, t) {
		super(e, { cause: t?.cause }), this.name = `WorkflowWorldError`, this.status = t?.status, this.code = t?.code, this.url = t?.url, this.retryAfter = t?.retryAfter, this.field = t?.field, this.reason = t?.reason;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowWorldError`;
	}
};
var r = class extends h {
	runId;
	stage;
	constructor(e, t, n) {
		let r = l(n) ? n.message : n === void 0 ? `unknown error` : String(n);
		super(`Could not confirm whether workflow run "${e}" was ${t === `queue` ? `queued` : `admitted`}: ${r}. Retrying with the same hook token is safe while the token is held: it never admits a second run while the first one holds it.`, { cause: n }), this.name = `WorkflowStartError`, this.runId = e, this.stage = t;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowStartError`;
	}
};
var ne = class extends h {
	fatal = !0;
	constructor(e, t) {
		super(u(e, [{
			label: `hint`,
			value: "Set the WORKFLOW_EXPERIMENTAL_DYNAMIC_WORKFLOWS=1 environment variable on your project, then redeploy (or restart your dev server) so the new value takes effect."
		}, {
			label: `docs`,
			value: `https://workflow-sdk.dev/docs/advanced/dynamic-workflows#enabling-dynamic-workflows`
		}]), { cause: t?.cause }), this.name = `DynamicWorkflowsNotEnabledError`;
	}
	static is(e) {
		return l(e) && e.name === `DynamicWorkflowsNotEnabledError`;
	}
}, re = class extends h {
	fatal = !0;
	runId;
	errorCode;
	constructor(e, t, n = {}) {
		let r = t instanceof Error ? t.message : typeof t == `string` ? t : t && typeof t == `object` && `message` in t ? String(t.message) : `Unknown error`;
		super(`Workflow run "${e}" failed: ${r}`, { cause: t }), this.name = `WorkflowRunFailedError`, this.runId = e, n.errorCode !== void 0 && (this.errorCode = n.errorCode);
	}
	static is(e) {
		return l(e) && e.name === `WorkflowRunFailedError`;
	}
}, ie = class extends h {
	runId;
	status;
	constructor(e, t) {
		super(`Workflow run "${e}" has not completed`, {}), this.name = `WorkflowRunNotCompletedError`, this.runId = e, this.status = t;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowRunNotCompletedError`;
	}
}, b = class extends h {
	constructor(e, t) {
		super(e, { ...t }), this.name = `WorkflowRuntimeError`;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowRuntimeError`;
	}
}, ae = class extends b {
	constructor(e, t) {
		super(e, {
			...t,
			slug: m.CORRUPTED_EVENT_LOG
		}), this.name = `CorruptedEventLogError`;
	}
	static is(e) {
		return l(e) && e.name === `CorruptedEventLogError`;
	}
}, oe = class extends b {
	eventId;
	constructor(e, t) {
		super(e, {
			...t,
			slug: m.REPLAY_DIVERGENCE
		}), this.name = `ReplayDivergenceError`, this.eventId = t.eventId;
	}
	static is(e) {
		return l(e) && e.name === `ReplayDivergenceError` && typeof e.eventId == `string`;
	}
}, se = class extends h {
	eventCount;
	limit;
	eventCountIsLowerBound;
	constructor(e, t, n) {
		let r = n?.eventCountIsLowerBound === !0;
		super(f(r ? `Workflow exceeded the maximum of ${t} events per run (its event log holds at least ${e} events)` : `Workflow exceeded the maximum of ${t} events per run`, {
			hint: `Run long-running workflows on the QuickJS VM with snapshotting by setting WORKFLOW_VM=quickjs in the environment that starts runs. Snapshotted QuickJS runs resume without replaying the full event log and are exempt from the default per-run event limit. Runs keep the VM they started with. Alternatively, split the work into child workflows.`,
			slug: n?.slug ?? m.MAX_EVENTS_EXCEEDED
		}), { cause: n?.cause }), this.name = `MaxEventsExceededError`, this.eventCount = e, this.limit = t, this.eventCountIsLowerBound = r;
	}
	static is(e) {
		return l(e) && e.name === `MaxEventsExceededError`;
	}
}, x = class extends b {
	constructor(e, t) {
		super(e, {
			cause: t?.cause,
			slug: m.RUNTIME_DECRYPTION_FAILED
		}), this.name = `RuntimeDecryptionError`, t?.context !== void 0 && (this.context = t.context);
	}
	static is(e) {
		return l(e) && e.name === `RuntimeDecryptionError`;
	}
}, S = class extends b {
	fatal = !0;
	constructor(e, t) {
		super(e, { cause: t?.cause }), this.name = `EncryptionKeyLookupError`;
	}
	static is(e) {
		return l(e) && e.name === `EncryptionKeyLookupError`;
	}
}, le = class extends h {
	hint;
	fatal = !0;
	constructor(e, t) {
		let n = u(e, d(t?.hint, void 0));
		super(n, { cause: t?.cause }), this.name = `SerializationError`, this.hint = t?.hint;
	}
	static is(e) {
		return l(e) && e.name === `SerializationError`;
	}
}, ue = class extends b {
	stepName;
	constructor(e) {
		super(`Step "${e}" is not registered in the current deployment. This usually indicates a build or bundling issue that caused the step to not be included in the deployment.`, { slug: m.STEP_NOT_REGISTERED }), this.name = `StepNotRegisteredError`, this.stepName = e;
	}
	static is(e) {
		return l(e) && e.name === `StepNotRegisteredError`;
	}
}, de = class extends b {
	workflowName;
	constructor(e) {
		super(`Workflow "${e}" is not registered in the current deployment. This usually means a run was started against a deployment that does not have this workflow, or there was a build/bundling issue.`, { slug: m.WORKFLOW_NOT_REGISTERED }), this.name = `WorkflowNotRegisteredError`, this.workflowName = e;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowNotRegisteredError`;
	}
}, et = class extends b {
	runId;
	expectedDeploymentId;
	actualDeploymentId;
	recoveryAttempts;
	constructor(e, t, n, r) {
		let i = r?.recoveryAttempts ?? 0, a = i > 0 ? ` The runtime re-routed the message to "${t}" ${i} ${i === 1 ? `time` : `times`} and it kept arriving elsewhere, so the run was stopped to protect against code-skew errors.` : ` The run was stopped to protect against code-skew errors.`;
		super(`Workflow run "${e}" is pinned to deployment "${t}", but was received by deployment "${n}".${a} Verify that the run's deployment is still available and that queue callbacks are routed to it.`, {
			slug: m.DEPLOYMENT_MISMATCH,
			cause: r?.cause
		}), this.name = `WorkflowDeploymentMismatchError`, this.runId = e, this.expectedDeploymentId = t, this.actualDeploymentId = n, this.recoveryAttempts = i;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowDeploymentMismatchError`;
	}
}, tt = class extends h {
	runId;
	constructor(e) {
		super(`Workflow run "${e}" not found`, {}), this.name = `WorkflowRunNotFoundError`, this.runId = e;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowRunNotFoundError`;
	}
}, C = class extends h {
	token;
	conflictingRunId;
	kind;
	constructor(e, t, n) {
		super(n?.kind === `start` ? `No run was created: workflow run "${t}" already owns this hook token` : `Hook token "${e}" is already in use by another workflow${t ? ` (run "${t}")` : ``}`, { slug: m.HOOK_CONFLICT }), this.name = `HookConflictError`, this.token = e, t !== void 0 && (this.conflictingRunId = t), n?.kind !== void 0 && (this.kind = n.kind);
	}
	static is(e) {
		return l(e) && e.name === `HookConflictError`;
	}
}, w = class extends h {
	token;
	claimedByRunId;
	claimedByHookId;
	constructor(e, t, n) {
		super(`Hook token "${e}" was force-claimed by another workflow (run "${t}")`, { slug: m.HOOK_FORCE_CLAIMED }), this.name = `HookForceClaimedError`, this.token = e, this.claimedByRunId = t, n !== void 0 && (this.claimedByHookId = n);
	}
	static is(e) {
		return l(e) && e.name === `HookForceClaimedError`;
	}
}, T = class extends h {
	key;
	wouldAcquireAt;
	constructor(e, t) {
		super(`Rate limit "${e}" has no slot within the call's maxWait` + (t ? ` (next slot at ${t.toISOString()})` : ``), { slug: m.RATE_LIMIT_MAX_WAIT }), this.name = `RateLimitMaxWaitError`, this.key = e, t !== void 0 && (this.wouldAcquireAt = t);
	}
	static is(e) {
		return l(e) && e.name === `RateLimitMaxWaitError`;
	}
}, E = class extends h {
	key;
	constructor(e) {
		super(`Lock ${JSON.stringify(e)} has too many calls waiting for it already`, { slug: m.LOCK_WAITLIST_FULL }), this.name = `LockWaitlistFullError`, this.key = e;
	}
	static is(e) {
		return l(e) && e.name === `LockWaitlistFullError`;
	}
}, D = class extends h {
	key;
	fencingToken;
	leaseExpiresAt;
	reason;
	constructor(e, t, n) {
		let r = +n;
		super(`Lock ${JSON.stringify(e)}: its lease expired at ${Number.isNaN(r) ? `an unknown time` : new Date(r).toISOString()} while held. A step that was already running could finish, but nothing more can run under it`, { slug: m.LOCK_LOST }), this.name = `LockLostError`, this.key = e, this.fencingToken = t, this.leaseExpiresAt = n, this.reason = `lease_expired`;
	}
	static is(e) {
		return l(e) && e.name === `LockLostError`;
	}
}, O = class extends h {
	key;
	concurrency;
	maxConcurrency;
	constructor(e, t, n) {
		super(n === void 0 ? `Lock ${JSON.stringify(e)} asked for concurrency ${t}, which is more than this World accepts` : `Lock ${JSON.stringify(e)} asked for concurrency ${t}, but this World accepts at most ${n}`, { slug: m.LOCK_CONCURRENCY_TOO_HIGH }), this.name = `LockConcurrencyTooHighError`, this.key = e, this.concurrency = t, n !== void 0 && (this.maxConcurrency = n);
	}
	static is(e) {
		return l(e) && e.name === `LockConcurrencyTooHighError`;
	}
}, k = class extends h {
	key;
	reason;
	constructor(e, t) {
		super(`Lock ${JSON.stringify(e)} failed before it was held (${t})`, { slug: m.LOCK_FAILED }), this.name = `LockFailedError`, this.key = e, this.reason = t;
	}
	static is(e) {
		return l(e) && e.name === `LockFailedError`;
	}
};
const nt = {
	REQUEST_MISMATCH: `lock-request-mismatch`,
	ACQUIRED_WITHOUT_CREATED: `lock-acquired-without-lock-created`,
	NOT_HELD: `lock-not-held`,
	CALL_UNKNOWN: `lock-call-unknown`
};
var A = class extends h {
	token;
	constructor(e) {
		super(`Hook not found`, {}), this.name = `HookNotFoundError`, this.token = e;
	}
	static is(e) {
		return l(e) && e.name === `HookNotFoundError`;
	}
}, j = class extends g {
	constructor(e, t) {
		super(e, t), this.name = `EntityConflictError`;
	}
	static is(e) {
		return l(e) && e.name === `EntityConflictError`;
	}
};
function N(e) {
	return j.is(e) && e.code === `run-already-started`;
}
var P = class extends g {
	runId;
	runStatus;
	expiredAt;
	constructor(e, t, n, r) {
		super(e, {
			status: 410,
			code: `run-expired`
		}), this.runId = t, this.runStatus = n, this.expiredAt = r, this.name = `RunExpiredError`;
	}
	static is(e) {
		return l(e) && e.name === `RunExpiredError`;
	}
}, F = class extends g {
	constructor(e, t) {
		super(e, {
			code: c.STREAM_ERROR,
			cause: t?.cause,
			url: t?.url,
			status: t?.status
		}), this.name = `StreamError`;
	}
	static is(e) {
		return l(e) && (e.name === `StreamError` || e.name === `StreamWriteOutcomeUnknownError`);
	}
}, L = class extends g {
	runId;
	streamId;
	expiredAt;
	constructor(e, t, n, r) {
		super(e, {
			status: 410,
			code: `stream-expired`
		}), this.runId = t, this.streamId = n, this.expiredAt = r, this.name = `StreamExpiredError`;
	}
	static is(e) {
		return l(e) && e.name === `StreamExpiredError`;
	}
}, R = class extends g {
	retryAt;
	lockHandoffs;
	lockTick;
	constructor(e, t) {
		super(e, { retryAfter: t?.retryAfter }), this.name = `TooEarlyError`, t?.retryAt !== void 0 && (this.retryAt = t.retryAt), t?.lockTick !== void 0 && (this.lockTick = t.lockTick), t?.lockHandoffs !== void 0 && t.lockHandoffs.length > 0 && (this.lockHandoffs = t.lockHandoffs);
	}
	static is(e) {
		return l(e) && e.name === `TooEarlyError`;
	}
}, rt = class extends g {
	retryAfter;
	constructor(e, t) {
		super(e), this.name = `ThrottleError`, this.retryAfter = t?.retryAfter;
	}
	static is(e) {
		return l(e) && e.name === `ThrottleError`;
	}
}, it = class extends g {
	details;
	constructor(e, t) {
		super(e, {
			status: 412,
			retryAfter: t?.retryAfter
		}), this.name = `PreconditionFailedError`, this.details = t?.details;
	}
	static is(e) {
		return l(e) && e.name === `PreconditionFailedError`;
	}
};
var at = class extends g {
	seq;
	seqInBand;
	constructor(e, t) {
		super(e, {
			status: 412,
			code: "in-band-superseded"
		}), this.name = `InBandSupersededError`, this.seq = t?.seq, this.seqInBand = t?.seqInBand;
	}
	static is(e) {
		return l(e) && e.name === `InBandSupersededError`;
	}
}, ot = class extends h {
	fatal = !0;
	runId;
	constructor(e) {
		super(`Workflow run "${e}" cancelled`, {}), this.name = `WorkflowRunCancelledError`, this.runId = e;
	}
	static is(e) {
		return l(e) && e.name === `WorkflowRunCancelledError`;
	}
}, st = class extends h {
	runSpecVersion;
	worldSpecVersion;
	constructor(e, t) {
		super(`Run requires spec version ${e}, but world supports version ${t}. Please upgrade 'workflow' package.`), this.name = `RunNotSupportedError`, this.runSpecVersion = e, this.worldSpecVersion = t;
	}
	static is(e) {
		return l(e) && e.name === `RunNotSupportedError`;
	}
}, B = class extends Error {
	fatal = !0;
	constructor(e) {
		super(e), this.name = `FatalError`;
	}
	static is(e) {
		return l(e) ? e.name === `FatalError` || e.fatal === !0 : !1;
	}
}, V = class extends Error {
	retryAfter;
	constructor(e, t = {}) {
		super(e), this.name = `RetryableError`, this.retryAfter = t.retryAfter === void 0 ? new Date(Date.now() + 1e3) : function(e) {
			let t = function(e) {
				if (typeof e == `string`) {
					let t = (0, s.default)(e);
					if (typeof t != `number` || t < 0) throw Error(`Invalid duration: "${e}". Expected a valid duration string like "1s", "1m", "1h", etc.`);
					return new Date(Date.now() + t);
				}
				if (typeof e == `number`) {
					if (e < 0 || !Number.isFinite(e)) throw Error(`Invalid duration: ${e}. Expected a non-negative finite number of milliseconds.`);
					return new Date(Date.now() + e);
				}
				if (e instanceof Date || e && typeof e == `object` && typeof e.getTime == `function`) return e instanceof Date ? e : new Date(e.getTime());
				throw Error(`Invalid duration parameter. Expected a duration string, number (milliseconds), or Date object.`);
			}(e);
			if (Number.isNaN(t.getTime())) throw Error(typeof e == `object` ? `Invalid date: the Date object does not hold a valid time.` : `Invalid duration: ${JSON.stringify(e)} ends past the latest time a Date can represent.`);
			return t;
		}(t.retryAfter);
	}
	static is(e) {
		return l(e) && e.name === `RetryableError`;
	}
};
const H = Symbol.for(`@workflow/errors//FatalError`), U = Symbol.for(`@workflow/errors//RetryableError`), W = Symbol.for(`@workflow/errors//HookConflictError`), G = Symbol.for(`@workflow/errors//HookForceClaimedError`), K = Symbol.for(`@workflow/errors//RateLimitMaxWaitError`), q = Symbol.for(`@workflow/errors//LockWaitlistFullError`), J = Symbol.for(`@workflow/errors//LockLostError`), Y = Symbol.for(`@workflow/errors//LockConcurrencyTooHighError`), X = Symbol.for(`@workflow/errors//LockFailedError`), Z = Symbol.for(`@workflow/errors//RuntimeDecryptionError`), Q = Symbol.for(`@workflow/errors//StreamError`), $ = Symbol.for(`@workflow/errors//WorkflowStartError`);
typeof globalThis < `u` && (Object.hasOwn(globalThis, H) || Object.defineProperty(globalThis, H, {
	value: B,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, U) || Object.defineProperty(globalThis, U, {
	value: V,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, W) || Object.defineProperty(globalThis, W, {
	value: C,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, G) || Object.defineProperty(globalThis, G, {
	value: w,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, q) || Object.defineProperty(globalThis, q, {
	value: E,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, J) || Object.defineProperty(globalThis, J, {
	value: D,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, Y) || Object.defineProperty(globalThis, Y, {
	value: O,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, X) || Object.defineProperty(globalThis, X, {
	value: k,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, K) || Object.defineProperty(globalThis, K, {
	value: T,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, Z) || Object.defineProperty(globalThis, Z, {
	value: x,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, Q) || Object.defineProperty(globalThis, Q, {
	value: F,
	writable: !1,
	enumerable: !1,
	configurable: !1
}), Object.hasOwn(globalThis, $) || Object.defineProperty(globalThis, $, {
	value: r,
	writable: !1,
	enumerable: !1,
	configurable: !1
}));
export { A, B, C, D, E, F, L, N, O, P, R, S, T, V, ae, at, b, c, de, et, f, g, ie, it, j, k, le, m, ne, nt, oe, ot, r, re, rt, se, st, tt, ue, w, x };
