import { attachParentContext, contextStorage } from "./eve6.mjs";
import { AuthKey, InitiatorAuthKey, SessionKey, SteeredByKey, TurnDeliveryIdsKey } from "./eve4.mjs";
function readTurnAuthority(e) {
	return {
		current: e.get(AuthKey) ?? null,
		deliveryIds: e.get(TurnDeliveryIdsKey) ?? [],
		initiator: e.get(InitiatorAuthKey) ?? null,
		steeredBy: e.get(SteeredByKey) ?? []
	};
}
function isTurnSteered(e) {
	return (e?.get(SteeredByKey) ?? []).length > 0;
}
function sessionAuthSummary(e, t = {}) {
	let n = readTurnAuthority(e);
	let r = t.fallbackInitiatorToCurrent === !0 ? n.initiator ?? n.current : n.initiator;
	return {
		current: n.current,
		initiator: r,
		...n.steeredBy.length > 0 && { steeredBy: n.steeredBy }
	};
}
function clearTurnSteeredBy(e) {
	e.delete(SteeredByKey);
}
const ISOLATED_CREDENTIAL_CACHE_KEYS = [
	`eve.connectionAuthorizationResolvers`,
	`eve.connectionAuthorizationTokens`,
	`eve.connectionAuthorizationInFlightTokens`
];
const SCOPED_AUTH_KEYS = /* @__PURE__ */ new Set([
	AuthKey.name,
	InitiatorAuthKey.name,
	SteeredByKey.name,
	SessionKey.name,
	...ISOLATED_CREDENTIAL_CACHE_KEYS
]);
async function runWithDetachedAuthSnapshot(e, t, n) {
	if (e === void 0) return await n(void 0);
	let r = function(e, t) {
		let n = /* @__PURE__ */ new Map();
		let r = /* @__PURE__ */ new Map();
		let i = new Set(ISOLATED_CREDENTIAL_CACHE_KEYS);
		let a = t?.current ?? null;
		let o = t?.initiator ?? a;
		let s = t?.steeredBy;
		n.set(AuthKey.name, a), r.set(AuthKey.name, AuthKey), n.set(InitiatorAuthKey.name, o), r.set(InitiatorAuthKey.name, InitiatorAuthKey), s?.length ? (n.set(SteeredByKey.name, [...s]), r.set(SteeredByKey.name, SteeredByKey)) : i.add(SteeredByKey.name);
		let c = e.get(SessionKey);
		c !== void 0 && (n.set(SessionKey.name, {
			...c,
			auth: {
				current: a,
				initiator: o,
				...s?.length && { steeredBy: [...s] }
			}
		}), r.set(SessionKey.name, SessionKey));
		let l = {
			get localDevRequest() {
				return e.localDevRequest;
			},
			get(t) {
				if (n.has(t.name)) return n.get(t.name);
				if (!i.has(t.name)) return e.get(t);
			},
			has(t) {
				return n.has(t.name) ? !0 : !i.has(t.name) && e.has(t);
			},
			require(e) {
				if (!l.has(e)) throw Error(`Context key "${e.name}" is not set.`);
				return l.get(e);
			},
			set(t, a) {
				if (SCOPED_AUTH_KEYS.has(t.name)) {
					let e = typeof a == `function` ? a(l.get(t)) : a;
					return i.delete(t.name), n.set(t.name, e), r.set(t.name, t), e;
				}
				return e.set(t, a);
			},
			ensure(e, t) {
				return l.has(e) ? l.require(e) : l.set(e, t());
			},
			delete(t) {
				if (SCOPED_AUTH_KEYS.has(t.name)) {
					let e = l.has(t);
					return n.delete(t.name), r.delete(t.name), i.add(t.name), e;
				}
				return e.delete(t);
			},
			setVirtualContext(t, a) {
				SCOPED_AUTH_KEYS.has(t.name) ? (i.delete(t.name), n.set(t.name, a), r.set(t.name, t)) : e.setVirtualContext(t, a);
			},
			*entries() {
				let t = /* @__PURE__ */ new Set();
				for (let [r, a] of e.entries()) i.has(r.name) || (t.add(r.name), yield [r, n.has(r.name) ? n.get(r.name) : a]);
				for (let [e, i] of n) {
					if (t.has(e)) continue;
					let n = r.get(e);
					n !== void 0 && (yield [n, i]);
				}
			}
		};
		return attachParentContext(l, e);
	}(e, t);
	return await contextStorage.run(r, () => n(r));
}
export { clearTurnSteeredBy, isTurnSteered, runWithDetachedAuthSnapshot, sessionAuthSummary };
