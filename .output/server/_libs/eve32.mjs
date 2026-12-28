import { isOpen, openUnder, ownerOf, refOf, rowOf } from "./eve31.mjs";
function activeTurn(e) {
	if (e.session.status === `ended`) return;
	let t = e.session.latestTurnId;
	let n = t === void 0 ? void 0 : e.turns[t];
	return n !== void 0 && n.status !== `settled` ? n : void 0;
}
function openInteractions(e, t = {}) {
	return e.session.status === `ended` ? [] : Object.values(e.interactions).filter((n) => {
		if (n.status !== `open` || t.kind !== void 0 && n.request.kind !== t.kind) return !1;
		let r = t.about;
		if (r === void 0) return !0;
		if (`callId` in r) {
			let t = e.calls[r.callId];
			return `callId` in n.subject && n.subject.callId === r.callId || n.origin?.call?.callId === r.callId || t?.taskId !== void 0 && interactionOwner(e, n).taskId === t.taskId;
		}
		return `taskId` in r ? interactionOwner(e, n).taskId === r.taskId : `turnId` in r ? interactionOwner(e, n).turnId === r.turnId : function(e, t) {
			let [n, r] = Object.entries(e)[0] ?? [];
			let [i, a] = Object.entries(t)[0] ?? [];
			return n === i && r === a;
		}(n.subject, r);
	}).sort((e, t) => e.introducedAt - t.introducedAt);
}
function answeredInteractionIds(e) {
	return new Set(Object.values(e.responses).filter((e) => e.status === `admitted`).map((e) => e.interactionId));
}
function callRun(e, t) {
	let n = callOwnerRoot(e, t);
	return n !== void 0 && `runId` in n ? n.runId : void 0;
}
function callOwnerRoot(e, t) {
	let n = /* @__PURE__ */ new Set();
	let r = t;
	for (; r !== void 0 && !n.has(r.callId);) {
		if (n.add(r.callId), !(`callId` in r.owner)) return r.owner;
		r = e.calls[r.owner.callId];
	}
}
function callTurn(e, t) {
	let n = callOwnerRoot(e, t);
	if (n !== void 0) {
		if (`turnId` in n) return n.turnId;
		if (`runId` in n) return e.runs[n.runId] === void 0 ? void 0 : runTurn(e, n.runId);
	}
}
function runTurn(e, t) {
	return ownerOf(e, {
		family: `run`,
		id: t
	}, `turn`);
}
function interactionOwner(e, t) {
	let n = {
		family: `interaction`,
		id: t.interactionId
	};
	let r = {};
	for (let t of [
		`turn`,
		`task`,
		`run`,
		`change`
	]) {
		let i = ownerOf(e, n, t);
		i !== void 0 && (r[`${t}Id`] = i);
	}
	return r;
}
function openWork(e, t) {
	if (e.session.status === `ended`) return {
		calls: [],
		changes: [],
		deliveries: [],
		interactions: [],
		responses: [],
		runs: [],
		tasks: []
	};
	let n = `session` in t ? `session` : refOf(t);
	let r = openUnder(e, n);
	n !== `session` && n.family !== `turn` && isOpen(e, n) && r.push(n);
	let rows = (t) => r.flatMap((n) => {
		let r = n.family === t ? rowOf(e, t, n.id) : void 0;
		return r === void 0 ? [] : [r];
	});
	let i = new Set(n !== `session` && n.family === `turn` ? Object.values(e.responses).flatMap((t) => {
		let r = ownerOf(e, {
			family: `response`,
			id: t.responseId
		}, `turn`);
		let i = e.interactions[t.interactionId];
		return r === n.id || i !== void 0 && subjectTurn(e, i) === n.id ? [t.deliveryId] : [];
	}) : []);
	let a = [...rows(`delivery`), ...Object.values(e.deliveries).filter((e) => e.status === `admitted` && i.has(e.deliveryId))];
	return {
		calls: rows(`call`),
		changes: rows(`change`),
		deliveries: a,
		interactions: rows(`interaction`),
		responses: rows(`response`),
		runs: rows(`run`),
		tasks: rows(`task`)
	};
}
function subjectTurn(e, t) {
	let { subject: n } = t;
	if (`turnId` in n) return n.turnId;
	if (`callId` in n) {
		let t = e.calls[n.callId];
		return t === void 0 ? void 0 : callTurn(e, t);
	}
}
function waiting(e, t) {
	if (e.session.status === `ended`) return;
	let n = e.turns[t];
	if (n === void 0 || n.status === `settled`) return;
	let r = openWork(e, { turnId: t });
	if (r.runs.length > 0 || r.changes.length > 0) return { on: `session` };
	let i = new Set(openInteractions(e).flatMap((e) => `responseId` in e.subject ? [e.subject.responseId] : []));
	let responseTurn = (t) => {
		let n = ownerOf(e, {
			family: `response`,
			id: t.responseId
		}, `turn`);
		if (n !== void 0) return n;
		let r = e.deliveries[t.deliveryId]?.turnId;
		if (r !== void 0) return r;
		let i = e.interactions[t.interactionId];
		return i === void 0 ? void 0 : subjectTurn(e, i);
	};
	if (Object.values(e.responses).some((n) => n.status === `submitted` && e.interactions[n.interactionId]?.status === `open` && !i.has(n.responseId) && responseTurn(n) === t)) return { on: `session` };
	let a = Math.max(-1, ...Object.values(e.runs).filter((n) => runTurn(e, n.runId) === t).map((e) => e.introducedAt), ...Object.values(e.interactions).filter((n) => interactionOwner(e, n).turnId === t || subjectTurn(e, n) === t).map((e) => e.introducedAt), ...Object.values(e.responses).filter((n) => n.status !== `submitted` && e.deliveries[n.deliveryId]?.turnId === t).map((e) => e.introducedAt));
	if (Object.values(e.deliveries).some((e) => e.status === `consumed` && e.turnId === t && (e.consumedAt ?? -1) > a)) return { on: `session` };
	let o = Object.values(e.interactions);
	let about = (e) => new Set(o.flatMap((t) => e(t) ? [...`callId` in t.subject ? [t.subject.callId] : [], ...t.origin?.call === void 0 ? [] : [t.origin.call.callId]] : []));
	let s = about((e) => e.status === `open`);
	for (let t of s) {
		let n = e.calls[t]?.owner;
		for (; n !== void 0 && `callId` in n && !s.has(n.callId);) s.add(n.callId), n = e.calls[n.callId]?.owner;
	}
	let c = about((e) => e.status === `settled` && e.outcome === `accepted`);
	let l = Object.values(e.calls).filter((n) => n.status !== `settled` && callTurn(e, n) === t);
	let u = l.filter((e) => e.status === `running`);
	let d = answeredInteractionIds(e);
	if (!o.some((e) => e.status === `open` && e.request.kind === `sign-in` && `turnId` in e.subject && e.subject.turnId === t && !d.has(e.interactionId)) && u.some((e) => e.taskId === void 0 && e.capability.name !== `eve__task_wait` && !s.has(e.callId))) return { on: `session` };
	let f = l.filter((e) => e.status === `requested` && !s.has(e.callId));
	if (f.some((e) => c.has(e.callId)) || f.some((e) => e.capability.kind === `control` && e.capability.name === `eve__task_cancel`) || f.length > 0 && u.length === 0) return { on: `session` };
	let p = openInteractions(e).filter((n) => !d.has(n.interactionId) && !function(e, t) {
		let n = t.request.signIn?.waitsOn;
		return n !== void 0 && e.interactions[n]?.status === `settled`;
	}(e, n) && !(`callId` in n.subject && e.calls[n.subject.callId]?.status === `settled`) && (interactionOwner(e, n).turnId === t || subjectTurn(e, n) === t));
	if (p.length > 0) return {
		interactions: p,
		on: `interaction`
	};
	if (u.length > 0) {
		let t = new Set(u.flatMap((e) => e.taskId ?? []));
		if (u.some((e) => e.capability.name === `eve__task_wait`)) for (let n of Object.values(e.tasks)) n.status === `running` && t.add(n.taskId);
		return {
			on: `work`,
			calls: u,
			tasks: [...t].flatMap((t) => e.tasks[t] ?? [])
		};
	}
	return { on: `session` };
}
export { activeTurn, answeredInteractionIds, callRun, callTurn, interactionOwner, openInteractions, openWork, runTurn, subjectTurn, waiting };
