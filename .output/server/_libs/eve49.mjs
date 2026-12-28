import { ContextKey } from "./eve2.mjs";
import { normalizeInstrumentationChannelKind } from "./eve48.mjs";
import { isNonEmptyString, isObject } from "./eve19.mjs";
import { normalizeChannelAudience } from "./eve27.mjs";
const CONVERSATION_SPACE_TYPES = [`direct`, `shared`];
function readSpaceId(e) {
	if (typeof e != `string`) return;
	let t = e.trim();
	if (!(t.length === 0 || t.length > 512 || /[\u0000-\u001f\u007f]/u.test(t))) return t;
}
function normalizeConversationSpace(e) {
	if (!isObject(e)) return;
	let t = readSpaceId(e.id);
	let n = e.type;
	if (t === void 0 || typeof n != `string` || !CONVERSATION_SPACE_TYPES.includes(n)) return;
	let r = readSpaceId(e.workspaceId);
	let i = e.visibility === `public` || e.visibility === `private` ? e.visibility : void 0;
	return {
		id: t,
		type: n,
		...i !== void 0 && { visibility: i },
		...r !== void 0 && { workspaceId: r }
	};
}
const UNKNOWN_CONVERSATION_CONTEXT = {
	audience: `unknown`,
	channel: { kind: `unknown` },
	environment: `production`,
	principalType: `anonymous`
};
function resolveConversationContext(e, t, n = {}) {
	return e === void 0 ? {
		...UNKNOWN_CONVERSATION_CONTEXT,
		audience: t.forwardedTracePolicy?.originAudience ?? `unknown`,
		channel: { kind: normalizeInstrumentationChannelKind(t.channelKind) },
		environment: t.environment,
		principalType: t.principalType ?? `anonymous`
	} : !n.forwardedOverridesStored || t.forwardedTracePolicy === void 0 ? e : {
		...e,
		audience: t.forwardedTracePolicy.originAudience
	};
}
const ConversationContextKey = new ContextKey(`eve.conversation`, { codec: {
	serialize: (e) => e,
	deserialize: (e) => normalizeConversationContext(e) ?? UNKNOWN_CONVERSATION_CONTEXT
} });
function normalizeConversationContext(e) {
	if (!isObject(e)) return;
	let t = function(e) {
		if (isObject(e)) return {
			kind: normalizeInstrumentationChannelKind(typeof e.kind == `string` ? e.kind : void 0),
			name: isNonEmptyString(e.name) ? e.name : void 0
		};
	}(e.channel);
	let n = e.environment;
	let r = e.principalType;
	if (t === void 0 || n !== `development` && n !== `preview` && n !== `production` || !isNonEmptyString(r)) return;
	let i = normalizeConversationSpace(e.space);
	return {
		audience: normalizeChannelAudience(e.audience),
		channel: t,
		environment: n,
		principalType: r,
		...i !== void 0 && { space: i }
	};
}
export { ConversationContextKey, normalizeConversationContext, normalizeConversationSpace, resolveConversationContext };
