import { commandDelivery, controlCommand, createSession, getAttachedCommandDelivery, sessionCallbackToTurnCaller, storedTurnPolicy, toSessionSendOptions } from "./eve88.mjs";
import { seedChannelState } from "./eve39.mjs";
import { SessionNotActiveError, createChannelDeliveryMetadata, validateDeliveryIdempotencyKey } from "./eve45.mjs";
import { normalizeSendInput, prepareSessionHistory, serializeFilePartsInMessage } from "./eve72.mjs";
import { attachInputText, readInputText } from "./eve15.mjs";
import { SessionStrandedError, describeStrandedSession } from "./eve46.mjs";
import { isReservedSessionCommandToken } from "./eve3.mjs";
import { contextStorage } from "./eve6.mjs";
import { readSessionSchedule } from "./eve47.mjs";
import { parseAnswers } from "./eve91.mjs";
import { isCompiledChannel } from "./eve12.mjs";
const startsNewAddress = Symbol(`eve.channel.startsNewAddress`);
function createChannelAddress(e) {
	let t = e.metadata ?? {};
	let n = `${e.channelName}:${e.continuationToken}`;
	if (isReservedSessionCommandToken(n)) throw Error(`Channel address "${n}" uses eve's reserved session namespace.`);
	let toSession = (n) => createSession(n, e.runtime, {
		...t,
		preserveAuthAttributes: e.adapter.preserveAuthAttributes,
		turnPolicy: e.turnPolicy
	});
	return {
		continuationToken: e.continuationToken,
		async deliver(r, i) {
			validateDeliveryIdempotencyKey(i.idempotencyKey);
			let a = createChannelDeliveryMetadata({
				channelKind: `channel:${e.channelName}`,
				channelName: e.channelName,
				...t
			});
			let o = function(e) {
				let { history: t, ...n } = e;
				let r = prepareSessionHistory(t);
				return r === void 0 ? n : {
					...n,
					history: r
				};
			}(normalizeSendInput(r));
			let s = sessionCallbackToTurnCaller(i.callback);
			let c = contextStorage.getStore();
			let l = c === void 0 ? void 0 : readSessionSchedule(c);
			let u = e.adapter.preserveAuthAttributes;
			let d = {
				...l !== void 0 && { schedule: l },
				idempotencyKey: i.idempotencyKey,
				auth: i.auth,
				delivery: a,
				kind: `send`,
				payload: {
					...o,
					message: serializeFilePartsInMessage(o.message)
				},
				...u !== void 0 && u.length > 0 && { preserveAuthAttributes: u },
				requestId: t.requestId,
				...o.message === void 0 ? { turnPolicy: void 0 } : storedTurnPolicy(i.turnPolicy ?? e.turnPolicy ?? "steer")
			};
			let f = s === void 0 ? d : {
				...d,
				caller: s
			};
			let p = i.state;
			let m = {
				...e.adapter,
				state: seedChannelState(e.adapter.state, p)
			};
			let h = {
				idempotencyKey: i.idempotencyKey,
				adapter: m,
				auth: i.auth,
				capabilities: { requestInput: !0 },
				callback: i.callback,
				channelName: e.channelName,
				continuationConflictCommand: f,
				continuationToken: n,
				delivery: a,
				initiatorAuth: i.initiatorAuth,
				input: attachInputText({
					context: o.context,
					history: o.history,
					message: serializeFilePartsInMessage(o.message) ?? ``,
					...o.metadata !== void 0 && { metadata: o.metadata },
					outputSchema: o.outputSchema,
					state: o.state
				}, readInputText(o)),
				requestId: t.requestId,
				title: i.title
			};
			let g = o.answers !== void 0 && o.answers.length > 0;
			let _ = i[startsNewAddress] === !0 && !g ? void 0 : await e.runtime.dispatchContinuation({
				command: f,
				continuationToken: n,
				successor: h
			});
			if (_?.status === `accepted`) return commandDelivery(e.runtime, _, a.deliveryId);
			if (g) throw new SessionNotActiveError();
			let v = await e.runtime.createSession(h);
			let y = getAttachedCommandDelivery(v);
			return y === void 0 ? commandDelivery(e.runtime, {
				status: `accepted`,
				sessionId: v.sessionId
			}, a.deliveryId) : y;
		},
		async create(r) {
			let i = prepareSessionHistory(r.history);
			let a;
			try {
				a = await e.runtime.resolveContinuation(n, { runnable: !0 });
			} catch (e) {
				throw SessionStrandedError.is(e) ? new SessionStrandedError(e.owner, describeStrandedSession(e.owner, `Call end() on the address, then create() again to start a session from your history.`)) : e;
			}
			if (a !== void 0) return {
				created: !1,
				session: toSession(a.sessionId)
			};
			let o = r.state;
			let s = await e.runtime.createSession({
				adapter: {
					...e.adapter,
					state: seedChannelState(e.adapter.state, o)
				},
				auth: r.auth,
				capabilities: { requestInput: !0 },
				channelName: e.channelName,
				continuationToken: n,
				initiatorAuth: r.initiatorAuth,
				input: i === void 0 ? {} : { history: i },
				requestId: t.requestId,
				title: r.title
			});
			return {
				created: s.claimedContinuation !== !1,
				session: toSession(s.sessionId)
			};
		},
		async send(e, t) {
			return await this.deliver({ message: e }, t);
		},
		async respond(e, t) {
			if (e === void 0 || e.length === 0) throw Error(`respond() requires at least one answer.`);
			return await this.deliver({ answers: e }, t);
		},
		async cancel(t) {
			let r = controlCommand({
				kind: `cancel`,
				turnId: t?.turnId
			}, t);
			let i = await e.runtime.dispatchContinuation({
				command: r,
				continuationToken: n
			});
			return commandDelivery(e.runtime, i, r.deliveryId);
		},
		async compact(t) {
			let r = controlCommand({ kind: `compact` }, t);
			let i = await e.runtime.dispatchContinuation({
				command: r,
				continuationToken: n
			});
			return commandDelivery(e.runtime, i, r.deliveryId);
		},
		async clear(t) {
			let r = controlCommand({ kind: `clear` }, t);
			let i = await e.runtime.dispatchContinuation({
				command: r,
				continuationToken: n
			});
			return commandDelivery(e.runtime, i, r.deliveryId);
		},
		async end(t) {
			let r = controlCommand({
				kind: `reset`,
				reason: t?.reason
			}, t);
			let i = await e.runtime.dispatchContinuation({
				command: r,
				continuationToken: n
			});
			return commandDelivery(e.runtime, i, r.deliveryId, { follow: !1 });
		},
		async resolveSession() {
			let t = await e.runtime.resolveContinuation(n);
			return t === void 0 ? void 0 : toSession(t.sessionId);
		}
	};
}
function createChannelAddressFn(e) {
	return (t) => createChannelAddress({
		...e,
		continuationToken: t
	});
}
function createChannelOperations(e) {
	let t = createChannelAddressFn(e);
	return {
		from(e) {
			let n = t(e);
			return {
				async send(e, t) {
					return await n.deliver(attachInputText({
						context: t.context,
						history: t.history,
						message: e,
						...t.metadata !== void 0 && { metadata: t.metadata },
						outputSchema: t.outputSchema,
						state: t.state
					}, t.answerText), t);
				},
				async create(e) {
					return await n.create(e);
				},
				async respond(e, t) {
					if (e.length === 0) throw Error(`respond() requires at least one answer.`);
					let r = parseAnswers(e);
					return await n.deliver({
						context: t.context,
						outputSchema: t.outputSchema,
						answers: r,
						state: t.state
					}, t);
				},
				async cancel(e) {
					return await n.cancel(e);
				},
				async compact(e) {
					return await n.compact(e);
				},
				async clear(e) {
					return await n.clear(e);
				},
				async end(e) {
					return await n.end(e);
				}
			};
		},
		async resolveSession(e) {
			return await t(e).resolveSession();
		}
	};
}
function toCrossChannelTargets(e) {
	return e.flatMap((e) => e.definition === void 0 ? [] : [{
		name: e.name,
		definition: e.definition,
		receive: e.receive,
		adapter: e.adapter,
		turnPolicy: e.turnPolicy
	}]);
}
function createCrossChannelToFn(e, t, n = {}) {
	return (r, i) => {
		let a = function(e, t) {
			for (let n of t) if (n.definition === e) return n;
			let n = function(e, t) {
				if (!isCompiledChannel(e)) return null;
				let n = createRouteFingerprint(e);
				if (n === null) return null;
				let r = /* @__PURE__ */ new Map();
				for (let e of t) createRouteFingerprint(e.definition) === n && r.set(e.name, e);
				if (r.size === 1) return [...r.values()][0];
				if (r.size > 1) throw Error(`ctx.to(): the channel passed as the first argument matches multiple registered channels by route shape. Import a channel with a unique route set from agent/channels/<name>.ts before passing it to ctx.to().`);
				return null;
			}(e, t);
			if (n !== null) return n;
			throw Error(`ctx.to(): the channel passed as the first argument is not registered in this agent's channels/. Import the channel module's default export from agent/channels/<name>.ts and pass that value.`);
		}(r, t);
		return { async send(t, r) {
			return await invokeChannelReceive({
				runtime: e,
				source: n,
				target: a,
				input: {
					...toSessionSendOptions(r),
					message: t,
					target: i
				},
				turnPolicy: r.turnPolicy
			});
		} };
	};
}
async function invokeChannelReceive(e) {
	let { name: t } = e.target;
	if (!e.target.receive) throw Error(`ctx.to(): channel "${t}" does not implement receive(). Declare a receive hook on the channel to accept cross-channel sessions.`);
	if (!e.target.adapter) throw Error(`ctx.to(): channel "${t}" has no adapter — cannot build ctx.from().`);
	let n = createChannelOperations({
		adapter: e.target.adapter,
		channelName: t,
		metadata: {
			...e.source,
			channelKind: `channel:${t}`,
			channelName: t
		},
		runtime: e.runtime,
		turnPolicy: e.turnPolicy ?? e.target.turnPolicy
	});
	return await e.target.receive(e.input, n);
}
function createRouteFingerprint(e) {
	return e.routes.length === 0 ? null : e.routes.map((e) => `${e.method.toUpperCase()} ${e.path}`).sort().join(`
`);
}
export { createChannelOperations, createCrossChannelToFn, toCrossChannelTargets };
