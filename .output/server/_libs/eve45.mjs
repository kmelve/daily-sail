const LINEAGE = Symbol.for(`eve.error.lineage`);
var EveError = class EveError extends Error {
	static errorName = `EveError`;
	code;
	constructor(e, t, n) {
		if (super(t, n), new.target !== EveError && !Object.hasOwn(new.target, `errorName`)) throw TypeError(`${new.target.name} must declare its own static errorName.`);
		this.name = new.target.errorName, this.code = e;
		let r = [new.target.errorName];
		for (let e = new.target; e !== EveError;) e = Object.getPrototypeOf(e), r.push(e.errorName);
		Object.defineProperty(this, LINEAGE, { value: Object.freeze(r) });
	}
	static is(e) {
		if (typeof e != `object` || !e) return !1;
		let t = Reflect.get(e, LINEAGE);
		return Array.isArray(t) && t.includes(this.errorName);
	}
};
var SessionNotActiveError = class extends EveError {
	static errorName = `SessionNotActiveError`;
	retryable;
	constructor(e = {}) {
		let t = e.retryable === !0;
		super(t ? `session_not_ready` : `session_not_active`, t ? `The session is not ready to accept commands. Retry shortly.` : `The session is no longer active. Start a new session.`), this.retryable = t;
	}
};
function validateDeliveryIdempotencyKey(e) {
	if (e !== void 0 && (typeof e != `string` || e.length === 0 || e.length > 256)) throw Error(`idempotencyKey must be a nonempty string of at most 256 characters.`);
}
async function deliveryIdForIdempotencyKey(e) {
	let t = new Uint8Array(await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(`eve:delivery:${e}`)));
	t[6] = t[6] & 15 | 128, t[8] = t[8] & 63 | 128;
	let n = Array.from(t.subarray(0, 16), (e) => e.toString(16).padStart(2, `0`)).join(``);
	return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20, 32)}`;
}
function createChannelDeliveryMetadata(e) {
	let t = {
		channelKind: e.channelKind,
		channelName: e.channelName,
		deliveryId: crypto.randomUUID()
	};
	return e.acceptedDeploymentId !== void 0 && (t.acceptedDeploymentId = e.acceptedDeploymentId), e.requestId !== void 0 && (t.requestId = e.requestId), e.requestTraceContext !== void 0 && (t.requestTraceContext = e.requestTraceContext), t;
}
export { EveError, SessionNotActiveError, createChannelDeliveryMetadata, deliveryIdForIdempotencyKey, validateDeliveryIdempotencyKey };
