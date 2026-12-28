import { sessionCommandHookToken, sessionInboxHookToken } from "./eve3.mjs";
import { ContextKey } from "./eve2.mjs";
import { SessionIdKey } from "./eve4.mjs";
import { createBrowserCallbackUrl } from "./eve75.mjs";
import { CallbackBaseUrlKey, PendingAuthorizationResultKey } from "./eve67.mjs";
import { createEveConnectionCallbackRoutePath } from "./eve74.mjs";
const ENCODING = `0123456789ABCDEFGHJKMNPQRSTVWXYZ`;
const TIME_MAX = 2 ** 48 - 1;
function createUlidFactory() {
	let e = -1;
	let t = /* @__PURE__ */ new Uint8Array(10);
	return function() {
		let n = Date.now();
		if (!Number.isInteger(n) || n < 0 || n > TIME_MAX) throw Error(`Cannot mint a ULID: timestamp must be an integer from 0 to ${TIME_MAX}.`);
		if (n > e) e = n, randomFill(t);
		else if (!function(e) {
			for (let t = e.length - 1; t >= 0; --t) {
				let n = e[t] ?? 0;
				if (n < 255) return e[t] = n + 1, e.fill(0, t + 1), !0;
			}
			return !1;
		}(t)) {
			if (e === TIME_MAX) throw Error(`Cannot mint a ULID: random component overflowed at the maximum timestamp.`);
			e += 1, randomFill(t);
		}
		return `${function(e) {
			let t = e;
			let n = ``;
			for (let e = 0; e < 10; e += 1) n = ENCODING[t % 32] + n, t = Math.floor(t / 32);
			return n;
		}(e)}${function(e) {
			let t = 0;
			let n = 0;
			let r = ``;
			for (let i of e) {
				for (t = t << 8 | i, n += 8; n >= 5;) n -= 5, r += ENCODING[t >>> n & 31];
				t &= (1 << n) - 1;
			}
			return r;
		}(t)}`;
	};
}
const createUlid = createUlidFactory();
function randomFill(e) {
	let t = globalThis.crypto;
	if (typeof t?.getRandomValues != `function`) throw Error(`Cannot mint a ULID: globalThis.crypto.getRandomValues is unavailable.`);
	t.getRandomValues(e);
}
function hasPendingAuthorizationResult(e, t, n) {
	let r = n?.get(PendingAuthorizationResultKey);
	return r === void 0 || r.length === 0 ? !1 : r.some((n) => n.name === e && (t === void 0 || n.instanceId === void 0 || n.instanceId === t));
}
function consumeAuthorizationResult(e, t, n) {
	let r = n.get(PendingAuthorizationResultKey);
	if (!r || r.length === 0) return;
	let i = r.findIndex((n) => n.name === e && n.instanceId === t);
	if (i === -1 && t !== void 0 && r.some((t) => t.name === e && t.instanceId !== void 0)) throw Error(`Authorization for "${e}" cannot complete because its resolved connection changed while sign-in was pending. Start sign-in again.`);
	if (i === -1) return;
	let a = r[i];
	let o = r.filter((e, t) => t !== i);
	return n.delete(PendingAuthorizationResultKey), o.length > 0 && n.set(PendingAuthorizationResultKey, o), a;
}
function getHookUrl(e, t, n) {
	let r = n.get(SessionIdKey);
	let i = n.get(CallbackBaseUrlKey);
	let a = n.get(AuthorizationHookKey) ?? (r ? authHookToken(r) : void 0);
	if (a && i) return createBrowserCallbackUrl(i, createEveConnectionCallbackRoutePath(e, t, a));
}
function createAuthorizationAttempt(e, t) {
	let n = createUlid();
	let r = getHookUrl(e, n, t);
	return r === void 0 ? void 0 : {
		attemptId: n,
		hookUrl: r
	};
}
function authHookToken(e) {
	return sessionInboxHookToken(sessionCommandHookToken(e));
}
const AuthorizationHookKey = new ContextKey(`eve.authorizationHook`);
export { AuthorizationHookKey, authHookToken, consumeAuthorizationResult, createAuthorizationAttempt, createUlid, getHookUrl, hasPendingAuthorizationResult };
