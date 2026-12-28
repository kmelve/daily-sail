import { FACT_CATALOG, copyView, emptySessionView, foldReceivedEvent, isFactType, isKnownOutcome, isProgressType, isTerminalType } from "./eve16.mjs";
import { registerStreamLineChecker } from "./eve35.mjs";
import { activeTurn, interactionOwner, subjectTurn, waiting } from "./eve32.mjs";
import { isOpen, openUnder, refOf, rowOf } from "./eve31.mjs";
const TREE_FAMILY = {
	call: `call`,
	content: `part`,
	context: `change`,
	delivery: `delivery`,
	interaction: `interaction`,
	model: `run`,
	response: `response`,
	task: `task`,
	turn: `turn`
};
const ID_FIELDS = {
	callId: `call`,
	changeId: `change`,
	deliveryId: `delivery`,
	interactionId: `interaction`,
	responseId: `response`,
	runId: `run`,
	taskId: `task`,
	turnId: `turn`
};
function referencesOf(e, t) {
	let n = [];
	for (let [r, i] of Object.entries(e)) {
		if (r === t) continue;
		let e = ID_FIELDS[r];
		if (e !== void 0 && typeof i == `string` && n.push({
			family: e,
			id: i
		}), r === `owner` || r === `subject` || r === `startedBy`) {
			let e = refOf(i);
			e !== void 0 && n.push(e);
		}
	}
	return n;
}
function createStreamChecker(e = {}) {
	let t = e.seed === void 0 ? emptySessionView() : copyView(e.seed);
	let n = /* @__PURE__ */ new Set();
	let r = /* @__PURE__ */ new Set();
	let i = t.position - 1;
	return { check(a, o) {
		let s = [];
		if (o <= i) return s;
		i = o;
		let report = (e, t, n = {}) => s.push({
			message: t,
			position: o,
			rule: e,
			...n
		});
		if (`progress` in a) return function(i, a) {
			if (typeof i != `object` || !i || !isProgressType(i.type)) return;
			let o = { type: i.type };
			let s = e.validate?.(i, `progress`);
			if (s !== void 0) a(`schema`, s, o);
			else if (t.session.status === `ended`) a(`after-session-end`, `${i.type} follows session.ended.`, o);
			else switch (i.type) {
				case `content.delta`: {
					let { partId: e, kind: r } = i.data;
					if (t.parts[e] !== void 0) a(`progress`, `content.delta for part "${e}" after it completed.`, o);
					else if (!n.has(e)) {
						r === void 0 && a(`progress`, `content.delta for unannounced part "${e}" has no kind.`, o);
						let s = i.scope?.runId;
						s !== void 0 && isOpen(t, {
							family: `run`,
							id: s
						}) || a(`progress`, `content.delta announces part "${e}" outside an open run.`, o), n.add(e);
					}
					return;
				}
				case `call.input`: {
					let { callId: e, name: n } = i.data;
					let s = t.calls[e];
					s !== void 0 && s.status === `settled` ? a(`progress`, `call.input for call "${e}" after it settled.`, o) : s === void 0 && !r.has(e) && (n === void 0 && a(`progress`, `call.input for unannounced call "${e}" has no name.`, o), r.add(e));
					return;
				}
				case `call.progress`: isOpen(t, {
					family: `call`,
					id: i.data.callId
				}) || a(`progress`, `call.progress for call "${i.data.callId}" that isn't running.`, o);
			}
		}(a.progress, report), foldReceivedEvent(t, {
			meta: { position: {
				index: 0,
				line: o
			} },
			type: ``
		}), s;
		if (!Array.isArray(a.facts) || a.facts.length === 0) return report(`envelope`, `A commit holds at least one fact.`), s;
		let c = [];
		a.facts.forEach((n, r) => {
			let i = {
				index: r,
				type: n?.type
			};
			let fail = (e, t) => report(e, t, i);
			if (typeof n != `object` || !n || typeof n.type != `string`) fail(`envelope`, `A fact has no type.`);
			else {
				if (n.type.split(`.`).length !== 2 && fail(`envelope`, `"${n.type}" isn't family.verb.`), isFactType(n.type)) {
					let i = e.validate?.(n, `fact`);
					if (i !== void 0) {
						fail(`schema`, i);
						return;
					}
					if (t.session.status === `ended`) {
						fail(`after-session-end`, `${n.type} follows session.ended.`);
						return;
					}
					let a = function(e, n) {
						let r = FACT_CATALOG[e.type];
						let i = e.data;
						if (isTerminalType(e.type) && !isKnownOutcome(e.type, i.outcome) && n(`closed-outcome`, `${e.type} has outcome "${String(i.outcome)}", outside its closed set.`), e.type === `session.started`) {
							t.session.status !== `new` && n(`introduced-twice`, `session.started appears twice.`);
							return;
						}
						if (t.session.status === `new` && n(`introduce-before-reference`, `${e.type} precedes session.started.`), e.type === `session.ended`) return `session`;
						for (let a of referencesOf(i, r.idField)) rowOf(t, a.family, a.id) === void 0 && n(`introduce-before-reference`, `${e.type} names ${a.family} "${a.id}" before it was introduced.`);
						if (e.type === `turn.started`) {
							let e = activeTurn(t);
							e !== void 0 && n(`one-open-turn`, `turn ${String(i.turnId)} started while turn ${e.turnId} is open.`);
						}
						if (e.type === `turn.paused`) for (let { interactionId: r } of e.data.awaiting) {
							let i = t.interactions[r];
							let a = i !== void 0 && (interactionOwner(t, i).turnId === e.data.turnId || subjectTurn(t, i) === e.data.turnId);
							i?.status === `open` && a || n(`paused-on-person`, `turn.paused awaits "${r}", not open under its turn.`);
						}
						e.type === `call.started` && function(e, n) {
							let { callId: r, clearedBy: i } = e;
							let a = Object.values(t.interactions).filter((e) => e.request.kind === `approval` && e.origin === void 0 && `callId` in e.subject && e.subject.callId === r).sort((e, t) => e.introducedAt - t.introducedAt);
							let o = i !== void 0 && `interactionId` in i ? i.interactionId : void 0;
							let s = a.at(-1);
							s === void 0 ? o !== void 0 && n(`cleared-before-start`, `call "${r}" names "${o}", not an approval of it.`) : a.some((e) => e.status === `open`) ? n(`cleared-before-start`, `call "${r}" starts while its approval is open.`) : s.outcome === `accepted` ? o !== s.interactionId && n(`cleared-before-start`, `call "${r}" starts cleared by ${JSON.stringify(i ?? null)}, not by its approval "${s.interactionId}".`) : n(`cleared-before-start`, `call "${r}" starts after its approval settled "${String(s.outcome)}".`);
						}(e.data, n), e.type === `call.started` && e.data.taskId !== void 0 && t.tasks[e.data.taskId]?.status === `ended` && n(`serves-running-task`, `call.started names task "${e.data.taskId}" after it ended.`);
						let a = TREE_FAMILY[r.family];
						let o = i[r.idField];
						if (a === void 0 || typeof o != `string`) return;
						let s = {
							family: a,
							id: o
						};
						let c = rowOf(t, a, o);
						switch (r.role) {
							case `introduces`:
								c !== void 0 && n(`introduced-twice`, `${e.type} introduces ${a} "${o}" again.`);
								return;
							case `complete`: {
								c !== void 0 && n(`one-terminal`, `${a} "${o}" completes twice.`);
								let r = i.runId === void 0 ? refOf(e.scope?.turnId === void 0 ? void 0 : { turnId: e.scope.turnId }) : refOf({ runId: String(i.runId) });
								if (r === void 0) {
									n(`schema`, `${a} "${o}" names no run, and its scope names no turn.`);
									return;
								}
								rowOf(t, r.family, r.id) === void 0 ? i.runId === void 0 && n(`introduce-before-reference`, `${a} "${o}" names turn "${r.id}" before it was introduced.`) : isOpen(t, r) || n(`closure`, `${a} "${o}" completes after its ${r.family} settled.`);
								return;
							}
							case `updates`:
								c === void 0 ? n(`introduce-before-reference`, `${e.type} names ${a} "${o}" before it was introduced.`) : isOpen(t, s) ? checkAttempt(e, n) : n(`one-terminal`, `${e.type} updates ${a} "${o}" after it ended.`);
								return;
							case `terminal`:
								if (c === void 0) {
									n(`introduce-before-reference`, `${e.type} ends ${a} "${o}" before it was introduced.`);
									return;
								}
								if (!isOpen(t, s)) {
									n(`one-terminal`, `${e.type} ends ${a} "${o}" a second time.`);
									return;
								}
								return s;
						}
					}(n, fail);
					a !== void 0 && c.push({
						index: r,
						ref: a
					});
				}
				foldReceivedEvent(t, {
					...n,
					meta: {
						at: a.at,
						endOfLine: r === a.facts.length - 1,
						position: {
							index: r,
							line: o
						}
					}
				});
			}
		}), function(e, n) {
			e.forEach((e, r) => {
				let i = e?.type === `turn.paused` || e?.type === `delivery.settled` && e.data.outcome === `awaiting-input` ? e.data.turnId : void 0;
				if (i !== void 0 && waiting(t, i)?.on !== `interaction` && n(`paused-on-person`, `${e.type} announces a wait turn ${i} doesn't have.`, { index: r }), e?.type !== `interaction.settled` || e.data.outcome !== `accepted` && e.data.outcome !== `declined`) return;
				let own = (e) => e?.request.kind === `approval` && e.origin === void 0;
				let a = t.interactions[e.data.interactionId];
				own(a) && Object.values(t.interactions).filter((e) => own(e) && e.introducedAt === a.introducedAt && e.status === `open`).length > 0 && n(`batch-settles-together`, `"${a.interactionId}" settled apart from its batch.`, { index: r });
			});
		}(a.facts, report);
		for (let { index: e, ref: n } of c) {
			let r = n === `session` ? `the session` : `${n.family} "${n.id}"`;
			for (let i of openUnder(t, n)) report(`closure`, `${i.family} "${i.id}" is still open when ${r} ends.`, { index: e });
		}
		return s;
	} };
	function checkAttempt(e, n) {
		if (e.type !== `model.started` && e.type !== `model.retried`) return;
		let { attempt: r, runId: i } = e.data;
		let a = t.runs[i]?.attempt;
		e.type === `model.started` && a !== void 0 && r <= a && n(`attempts`, `run "${i}" starts attempt ${r} after attempt ${a}.`), e.type === `model.retried` && r !== a && n(`attempts`, `run "${i}" retries attempt ${r}, but its current is ${a}.`);
	}
}
function registerStreamContractChecker() {
	registerStreamLineChecker((e, t, n) => {
		if (!(`facts` in t)) return;
		let r = createStreamChecker({ seed: e.session.status === `new` && t.facts[0]?.type !== `session.started` ? {
			...e,
			session: {
				...e.session,
				status: `open`
			}
		} : e }).check(t, n);
		if (r.length !== 0) throw Error(`Session event contract: ${r.map((e) => `${e.rule} at ${e.position}:${e.index ?? `progress`}: ${e.message}`).join(`; `)}`);
	});
}
export { createStreamChecker, registerStreamContractChecker };
