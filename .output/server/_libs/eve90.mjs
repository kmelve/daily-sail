import { displayTitle } from "./eve89.mjs";
import { askedCall } from "./eve34.mjs";
import { activeTurn, callTurn, interactionOwner, waiting } from "./eve32.mjs";
import { ownerOf } from "./eve31.mjs";
function reply(e, t) {
	return (e.turns[t]?.reply ?? []).flatMap((t) => {
		let n = e.parts[t];
		return n === void 0 || n.runId !== void 0 && e.runs[n.runId]?.outcome === `abandoned` ? [] : [n];
	});
}
function replyText(e, t) {
	let n = reply(e, t).flatMap((e) => e.kind === `text` && typeof e.value == `string` ? [e.value] : []);
	return n.length === 0 ? void 0 : n.join(`
`);
}
function interactionBatches(e, t = {}) {
	let n = /* @__PURE__ */ new Map();
	let r = Object.values(e.interactions).sort((e, t) => e.introducedAt - t.introducedAt);
	for (let e of r) {
		if (e.request.kind === `sign-in` && t.signIns !== !0) continue;
		let r = n.get(e.introducedAt);
		r === void 0 ? n.set(e.introducedAt, [e]) : r.push(e);
	}
	return [...n.values()];
}
function failure(e, t) {
	let n = t === void 0 ? void 0 : e.turns[t];
	if (n?.outcome === `failed`) return n.error ?? {
		code: `TURN_FAILED`,
		message: `The turn failed.`
	};
	if (e.session.outcome === `failed`) return e.session.error ?? {
		code: `SESSION_FAILED`,
		message: `The session failed.`
	};
}
function callLabel(e, t) {
	return e.label ?? (e.status === `settled` ? void 0 : t?.label) ?? e.capability.label ?? displayTitle(e.capability.name);
}
function showsActivity(e) {
	return e.kind !== `control` && e.hidden !== !0;
}
function activity(e, t = {}) {
	let n = t.turnId === void 0 ? activeTurn(e) : e.turns[t.turnId];
	if (Object.values(e.changes).some((e) => e.status === `running` && e.kind === `compaction` && (n === void 0 || e.turnId === void 0 || e.turnId === n.turnId))) return { kind: `compacting` };
	if (n === void 0 || n.status === `settled`) return { kind: `idle` };
	let r = waiting(e, n.turnId);
	if (r?.on === `interaction`) return {
		interactions: r.interactions,
		kind: `waiting-on-interaction`
	};
	if (r?.on === `work`) {
		let t = r.tasks.filter((t) => {
			let n = e.calls[t.startedBy.callId];
			return n === void 0 || showsActivity(n.capability);
		});
		if (t.length > 0) return {
			kind: `waiting-on-tasks`,
			tasks: t
		};
		let n = r.calls.filter((e) => showsActivity(e.capability));
		return n.length === 0 && r.calls.length > 0 ? { kind: `thinking` } : {
			kind: `calling`,
			names: n.map((e) => callLabel(e))
		};
	}
	let i = Object.values(e.calls).filter((t) => t.status === `running` && showsActivity(t.capability) && callTask(e, t) === void 0 && callTurn(e, t) === n.turnId);
	return i.length > 0 ? {
		kind: `calling`,
		names: i.map((e) => callLabel(e))
	} : { kind: `thinking` };
}
function callTask(e, t) {
	return ownerOf(e, {
		family: `call`,
		id: t.callId
	}, `task`);
}
function turnStepAt(e, t, n = 1 / 0) {
	let r = 0;
	for (let i of Object.values(e.runs)) i.step === void 0 || i.introducedAt > n || `turnId` in i.owner && i.owner.turnId === t && (r = Math.max(r, i.step));
	return r;
}
function interactionPlace(e, t) {
	let n = interactionOwner(e, t);
	let r = n.turnId ?? e.session.latestTurnId ?? `turn_0`;
	let i = {
		stepIndex: turnStepAt(e, r, t.introducedAt),
		turnId: r
	};
	let a = n.taskId ?? (`taskId` in t.subject ? t.subject.taskId : void 0);
	return a !== void 0 && (i.taskId = a), i;
}
function interaction(e, t) {
	let n = e.interactions[t];
	if (n === void 0) return;
	let r = n.request;
	if (n.request.signIn !== void 0) {
		let { callbackUrl: e, ...t } = n.request.signIn;
		r = {
			...n.request,
			signIn: t
		};
	}
	let i = {
		...interactionPlace(e, n),
		interactionId: t,
		request: r,
		status: n.status
	};
	let a = askedCall(e, n);
	a !== void 0 && (i.call = a), n.outcome !== void 0 && (i.outcome = n.outcome), n.reason !== void 0 && (i.reason = n.reason);
	let o = decidingAnswer(n);
	if (n.status === `open`) for (let n of Object.values(e.responses)) n.interactionId === t && n.status !== `settled` && n.value !== void 0 && (o = {
		...n.value,
		interactionId: t
	});
	return o !== void 0 && (i.answer = o), i;
}
function decidingAnswer(e) {
	let t = e.response;
	if (t === void 0) return;
	let n = { interactionId: e.interactionId };
	return typeof t.optionId == `string` && (n.optionId = t.optionId), typeof t.text == `string` && (n.text = t.text), n.optionId === void 0 && n.text === void 0 ? void 0 : n;
}
function responderOf(e, t) {
	let n = e.responses[t];
	return n === void 0 ? void 0 : e.deliveries[n.deliveryId]?.principal;
}
export { activity, decidingAnswer, failure, interaction, interactionBatches, reply, replyText, responderOf };
