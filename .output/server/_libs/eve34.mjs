import { answeredInteractionIds, openInteractions } from "./eve32.mjs";
function askedCall(e, t) {
	if (t.origin !== void 0) return t.origin.call;
	if (!(`callId` in t.subject)) return;
	let n = e.calls[t.subject.callId];
	if (n !== void 0) return n.input === void 0 ? {
		callId: n.callId,
		name: n.capability.name
	} : {
		callId: n.callId,
		input: n.input,
		name: n.capability.name
	};
}
function openRequests(e) {
	return e === void 0 ? [] : openInteractions(e).filter((e) => e.request.kind !== `sign-in`);
}
function openSignIns(e) {
	return e === void 0 ? [] : openInteractions(e, { kind: `sign-in` });
}
function promptQueueHead(e, answered = () => !1) {
	let t = answeredInteractionIds(e);
	let n = openRequests(e).filter((e) => !answered(e.interactionId) && !t.has(e.interactionId));
	return n.find((e) => e.request.kind === `budget`) ?? n[0];
}
export { askedCall, openRequests, openSignIns, promptQueueHead };
