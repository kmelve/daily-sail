import { normalizeChannelAudience } from "./eve27.mjs";
import { isPlainRecord, isThenable } from "./eve19.mjs";
import { normalizeConversationSpace, resolveConversationContext } from "./eve49.mjs";
import { getAdapterKind } from "./eve39.mjs";
import { createLogger, formatError } from "./eve18.mjs";
import { parseJsonObject } from "./eve25.mjs";
import { isInstrumentationChannelKind, normalizeInstrumentationChannelKind } from "./eve48.mjs";
import { readForwardedTraceAssertion } from "./eve28.mjs";
function resolveInstrumentationProjection(e) {
	let { invoke: t, log: n, source: r } = e;
	let i;
	try {
		i = t();
	} catch (e) {
		n.warn(`ignoring instrumentation projection after projector failure`, {
			error: formatError(e),
			source: r
		});
		return;
	}
	if (isThenable(i)) n.warn(`ignoring instrumentation projection because it returned a Promise`, { source: r }), Promise.resolve(i).catch((e) => {
		n.warn(`ignored instrumentation projection Promise rejected`, {
			error: formatError(e),
			source: r
		});
	});
	else if (i !== void 0) {
		if (!isPlainRecord(i)) n.warn(`ignoring instrumentation projection because it is not a record`, { source: r });
		else try {
			return parseJsonObject(i);
		} catch (e) {
			n.warn(`ignoring instrumentation projection because it is outside the JSON contract`, {
				error: formatError(e),
				source: r
			});
		}
	}
}
const log = createLogger(`channel.instrumentation`);
function buildChannelInstrumentationProjection(e) {
	let { adapter: t, channelName: n, existingKind: r } = e;
	return {
		channelType: getAdapterKind(t),
		kind: function(e) {
			let { adapter: t, channelName: n, existingKind: r } = e;
			if (r !== void 0) return r;
			if (n !== void 0 && n.length > 0) return `channel:${n}`;
			let i = getAdapterKind(t);
			return isInstrumentationChannelKind(i) ? i : `channel:${i}`;
		}({
			adapter: t,
			channelName: n,
			existingKind: r
		}),
		metadata: function(e) {
			let t = e.instrumentation?.metadata;
			if (t === void 0) return {};
			let { audience: n, ...r } = resolveInstrumentationProjection({
				invoke: () => t(e.state),
				log,
				source: getAdapterKind(e)
			}) ?? {};
			return r;
		}(t)
	};
}
function resolveAudience(e, t) {
	return function(e, t) {
		let n = e.instrumentation?.audience;
		if (n === void 0) return `unknown`;
		try {
			let e = n(t);
			return isThenable(e) ? (console.warn(`ignoring channel audience classifier because it returned a Promise`), Promise.resolve(e).catch(() => void 0), `unknown`) : normalizeChannelAudience(e);
		} catch {
			return console.warn(`ignoring channel audience classifier after failure`), `unknown`;
		}
	}(e, t);
}
function resolveSpace(e) {
	let t = e.instrumentation?.space;
	if (t !== void 0) try {
		let n = t({ state: e.state });
		if (isThenable(n)) {
			console.warn(`ignoring channel space projection because it returned a Promise`), Promise.resolve(n).catch(() => void 0);
			return;
		}
		return normalizeConversationSpace(n);
	} catch {
		console.warn(`ignoring channel space projection after failure`);
	}
}
function buildConversationContext(e, t) {
	let n = Object.hasOwn(e, `audienceAuth`) ? e.audienceAuth ?? null : e.auth;
	let r = buildChannelInstrumentationProjection({
		adapter: e.adapter,
		channelName: e.channelName
	});
	let i = {
		kind: normalizeInstrumentationChannelKind(r.kind),
		name: e.channelName
	};
	let a = e.inheritedConversation;
	let o = readForwardedTraceAssertion(e.parentTraceContext?.forwardedTracePolicy);
	let s = o?.originAudience ?? a?.audience ?? resolveAudience(e.adapter, {
		state: e.adapter.state,
		caller: toAudienceCaller(n),
		channel: i,
		environment: t
	});
	let c = a === void 0 ? resolveSpace(e.adapter) : a.space;
	return {
		...resolveConversationContext(void 0, {
			channelKind: r.kind,
			environment: t,
			forwardedTracePolicy: o,
			principalType: n?.principalType
		}),
		audience: s,
		channel: i,
		...c !== void 0 && { space: c }
	};
}
function toAudienceCaller(e) {
	return e == null || e.principalType === `anonymous` ? { type: `anonymous` } : {
		type: `principal`,
		principal: {
			attributes: e.attributes,
			authenticator: e.authenticator,
			kind: e.principalType
		}
	};
}
export { buildChannelInstrumentationProjection, buildConversationContext, resolveInstrumentationProjection };
