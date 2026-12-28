import { contextStorage } from "./eve6.mjs";
import { ConversationIdKey } from "./eve4.mjs";
const encoder = new TextEncoder();
function readConversationId(e) {
	if (!(typeof e != `string` || e.length === 0 || e.length > 1024 || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(e) || encoder.encode(e).byteLength > 1024)) try {
		return encodeURIComponent(e), e;
	} catch {}
}
function resolveConversationId(e, t) {
	return readConversationId((t ?? contextStorage.getStore())?.get(ConversationIdKey)) ?? e;
}
export { readConversationId, resolveConversationId };
