import { isObject, isOpen, parentOf, refOf, tableOf, turnOf } from "./eve31.mjs";
const TERMINAL_OUTCOMES = {
	"call.settled": [
		`completed`,
		`failed`,
		`rejected`,
		`interrupted`,
		`abandoned`
	],
	"context.settled": [
		`completed`,
		`failed`,
		`cancelled`,
		`interrupted`
	],
	"delivery.settled": [
		`handled`,
		`awaiting-input`,
		`applied`,
		`ignored`,
		`refused`,
		`failed`
	],
	"interaction.settled": [
		`accepted`,
		`declined`,
		`invalid`,
		`failed`,
		`withdrawn`,
		`interrupted`,
		`abandoned`,
		`expired`
	],
	"model.settled": [
		`completed`,
		`failed`,
		`interrupted`,
		`abandoned`
	],
	"response.settled": [
		`applied`,
		`refused`,
		`failed`,
		`withdrawn`,
		`abandoned`,
		`expired`
	],
	"session.ended": [`completed`, `failed`],
	"task.ended": [
		`completed`,
		`failed`,
		`cancelled`
	],
	"turn.settled": [
		`completed`,
		`failed`,
		`cancelled`
	]
};
const desc = (e, t, n) => ({
	family: e,
	idField: t,
	role: n
});
const I = `introduces`;
const U = `updates`;
const T = `terminal`;
const R = `record`;
const FACT_CATALOG = {
	"call.requested": desc(`call`, `callId`, I),
	"call.settled": desc(`call`, `callId`, T),
	"call.started": desc(`call`, `callId`, U),
	"child.opened": desc(`child`, `sessionId`, I),
	"child.sent": desc(`child`, `sessionId`, R),
	"content.completed": desc(`content`, `partId`, `complete`),
	"context.settled": desc(`context`, `changeId`, T),
	"context.started": desc(`context`, `changeId`, I),
	"data.emitted": desc(`data`, ``, R),
	"delivery.admitted": desc(`delivery`, `deliveryId`, I),
	"delivery.consumed": desc(`delivery`, `deliveryId`, U),
	"delivery.settled": desc(`delivery`, `deliveryId`, T),
	"interaction.opened": desc(`interaction`, `interactionId`, I),
	"interaction.settled": desc(`interaction`, `interactionId`, T),
	"model.requested": desc(`model`, `runId`, I),
	"model.retried": desc(`model`, `runId`, U),
	"model.settled": desc(`model`, `runId`, T),
	"model.started": desc(`model`, `runId`, U),
	"response.admitted": desc(`response`, `responseId`, U),
	"response.settled": desc(`response`, `responseId`, T),
	"response.submitted": desc(`response`, `responseId`, I),
	"session.ended": desc(`session`, ``, T),
	"session.started": desc(`session`, ``, I),
	"task.ended": desc(`task`, `taskId`, T),
	"task.started": desc(`task`, `taskId`, I),
	"turn.paused": desc(`turn`, `turnId`, U),
	"turn.settled": desc(`turn`, `turnId`, T),
	"turn.started": desc(`turn`, `turnId`, I),
	"usage.recorded": desc(`usage`, ``, R)
};
const PROGRESS_CATALOG = {
	"call.input": {
		family: `call`,
		idField: `callId`
	},
	"call.progress": {
		family: `call`,
		idField: `callId`
	},
	"content.delta": {
		family: `content`,
		idField: `partId`
	}
};
function isFactType(e) {
	return typeof e == `string` && Object.hasOwn(FACT_CATALOG, e);
}
function isProgressType(e) {
	return typeof e == `string` && Object.hasOwn(PROGRESS_CATALOG, e);
}
function isTerminalType(e) {
	return isFactType(e) && FACT_CATALOG[e].role === `terminal`;
}
function isKnownOutcome(e, t) {
	return typeof t == `string` && TERMINAL_OUTCOMES[e].includes(t);
}
function contentPhase(e) {
	return e === `reply` ? `reply` : `narration`;
}
const ZERO = {
	cacheReadTokens: 0,
	cacheWriteTokens: 0,
	inputTokens: 0,
	outputTokens: 0
};
function dictionary(e) {
	return Object.assign(Object.create(null), e);
}
const TABLE_NAMES = [
	`calls`,
	`changes`,
	`children`,
	`deliveries`,
	`interactions`,
	`parts`,
	`responses`,
	`runs`,
	`tasks`,
	`turns`
];
function emptyTables(e) {
	let t = {};
	for (let n of TABLE_NAMES) t[n] = dictionary(e?.[n]);
	return t;
}
function emptySessionView() {
	return {
		...emptyTables(),
		data: [],
		position: 0,
		session: {
			status: `new`,
			turnCount: 0
		},
		usage: {
			byKind: dictionary(),
			total: ZERO
		}
	};
}
function emptyPreviews() {
	return {
		calls: dictionary(),
		parts: dictionary()
	};
}
function foldLine(e, t, n, r = {}) {
	if (n < e.position) return;
	r.retention === `operational` && function(e, t) {
		let n = /* @__PURE__ */ new Set();
		let pinPath = (t) => {
			let r = t === void 0 ? [] : [t];
			for (; r.length > 0;) {
				let t = r.pop();
				let i = `${tableOf(t.family)}:${t.id}`;
				if (n.has(i)) continue;
				n.add(i);
				let a = parentOf(e, t);
				a !== void 0 && r.push(a);
				let o = t.family === `call` ? refOf(e.calls[t.id]?.owner) : void 0;
				o !== void 0 && r.push(o);
			}
		};
		for (let t of [
			`call`,
			`run`,
			`change`,
			`interaction`,
			`delivery`
		]) {
			let n = e[tableOf(t)];
			for (let r in n) isOpen(e, {
				family: t,
				id: r
			}) && pinPath({
				family: t,
				id: r
			});
		}
		for (let t in e.responses) {
			let n = e.responses[t];
			n.status !== `settled` && (pinPath({
				family: `response`,
				id: n.responseId
			}), pinPath({
				family: `delivery`,
				id: n.deliveryId
			}));
		}
		let r = function(e) {
			let t = /* @__PURE__ */ new Set();
			e.session.latestTurnId !== void 0 && t.add(e.session.latestTurnId);
			for (let n in e.calls) {
				let r = e.calls[n];
				if (r.status === `settled`) continue;
				let i = turnOf(e, {
					family: `call`,
					id: r.callId
				});
				i !== void 0 && t.add(i);
			}
			return t;
		}(e);
		let i = e.session.latestTurnId;
		for (let t of (i === void 0 ? void 0 : e.turns[i]?.reply) ?? []) n.add(`parts:${t}`);
		let retained = (i, a) => {
			let o = tableOf(i);
			if (n.has(`${o}:${a}`) || t?.(o, a) === !0) return !0;
			let s = i === `part` ? void 0 : i === `delivery` ? e.deliveries[a]?.turnId : turnOf(e, {
				family: i,
				id: a
			});
			return s !== void 0 && r.has(s);
		};
		let dropWhere = (e, t, n) => {
			for (let r in t) n(t[r]) && !retained(e, r) && delete t[r];
		};
		let isSettled = (e) => e.status === `settled`;
		for (let t of [
			`delivery`,
			`turn`,
			`run`,
			`call`,
			`interaction`,
			`response`,
			`change`
		]) dropWhere(t, e[tableOf(t)], isSettled);
		dropWhere(`part`, e.parts, () => !0), dropWhere(`task`, e.tasks, (e) => e.status === `ended`);
		for (let t in e.children) {
			let n = e.children[t];
			(`callId` in n.owner ? e.calls[n.owner.callId] : e.tasks[n.owner.taskId]) === void 0 ? delete e.children[t] : n.deliveries !== void 0 && (e.children[t] = {
				...n,
				deliveries: void 0
			});
		}
		for (let t in e.calls) {
			let r = e.calls[t];
			r.status === `settled` && !n.has(`calls:${r.callId}`) && withholdLarge(e, r);
		}
		let a = e.data ?? [];
		if (a.length > 0) {
			let t = a.filter((e) => e.kind.length + (e.id?.length ?? 0) + (JSON.stringify(e.value)?.length ?? 0) > MAX_KEPT_VALUE_LENGTH ? !1 : e.turnId === void 0 ? e.id !== void 0 : r.has(e.turnId));
			let n = t.filter((e) => e.turnId === void 0);
			let i = t.filter((e) => e.turnId !== void 0);
			let retainLatest = (e) => e.length <= MAX_KEPT_DATA_ROWS ? new Set(e) : new Set([...e].sort((e, t) => e.updatedAt - t.updatedAt).slice(-MAX_KEPT_DATA_ROWS));
			if (n.length > MAX_KEPT_DATA_ROWS || i.length > MAX_KEPT_DATA_ROWS) {
				let r = retainLatest(n);
				let a = retainLatest(i);
				e.data = t.filter((e) => e.turnId === void 0 ? r.has(e) : a.has(e));
			} else e.data = t;
		}
	}(e, r.keep), e.position = n + 1;
	let i = r.previews;
	if (`progress` in t) i !== void 0 && foldProgress(e, i, t.progress);
	else if (Array.isArray(t.facts)) for (let r of t.facts) foldFact(e, i, r, {
		at: t.at,
		position: n
	});
}
function copyView(e) {
	return {
		...e,
		...emptyTables(e),
		data: [...e.data ?? []]
	};
}
function foldReceivedEvent(e, t, n) {
	let r = t.meta?.position?.line ?? e.position;
	let i = isProgressType(t.type) && r === e.position - 1 && (t.meta?.position?.index ?? 0) > 0;
	r < e.position && !i || (isFactType(t.type) ? foldFact(e, n, t, {
		at: t.meta?.at ?? ``,
		position: r
	}) : n !== void 0 && isProgressType(t.type) && foldProgress(e, n, t), t.meta?.endOfLine !== !1 && (e.position = r + 1));
}
function foldFact(e, t, n, r) {
	if (typeof n != `object` || !n || !isFactType(n.type) || n.data === null || typeof n.data != `object` || e.session.status === `ended` || (n.type === `model.requested` || n.type === `call.requested` || n.type === `child.opened`) && !isObject(n.data.owner)) return;
	let i = {
		introducedAt: r.position,
		startedAt: r.at
	};
	if (function(e, t, n, r) {
		let i = LIFECYCLE[t.type];
		if (i === void 0) return !1;
		let { idField: a, role: o } = FACT_CATALOG[t.type];
		let s = t.data;
		let c = i.omit;
		let l = i.rename;
		let u = Object.create(null);
		for (let e in s) Object.hasOwn(s, e) && (FOLD_FIELDS.has(e) || c !== void 0 && c.includes(e) || (u[l?.[e] ?? e] = s[e]));
		let d = u[a];
		if (typeof d != `string`) return !1;
		let f = e[i.table];
		let p = f[d];
		let closed = (e) => e.status === `settled` || e.status === `ended`;
		switch (i.status !== void 0 && (u.status = i.status), o) {
			case `introduces`:
			case `complete`: return p === void 0 && (f[d] = {
				...n,
				...u
			}, !0);
			case `updates`: return p === void 0 || (i.from === void 0 ? closed(p) : p.status !== i.from) ? !1 : (f[d] = {
				...p,
				...u
			}, !0);
			case `terminal`: return p === void 0 || closed(p) || typeof u.outcome != `string` ? !1 : (f[d] = {
				...p,
				...u,
				closedAt: r.position,
				endedAt: r.at
			}, !0);
			default: return !1;
		}
	}(e, n, i, r)) (function(e, t, n, r) {
		switch (n.type) {
			case `delivery.consumed`: {
				let t = e.deliveries[n.data.deliveryId];
				e.deliveries[t.deliveryId] = {
					...t,
					consumedAt: r.position
				};
				return;
			}
			case `turn.started`:
				e.session = {
					...e.session,
					latestTurnId: n.data.turnId,
					turnCount: e.session.turnCount + 1
				}, delete e.selection;
				return;
			case `model.requested`: {
				let { owner: t, runId: r } = n.data;
				let i = `turnId` in t ? e.turns[t.turnId] : void 0;
				if (i === void 0) return;
				let a = i.runs ?? 0;
				e.turns[i.turnId] = {
					...i,
					runs: a + 1
				}, e.runs[r] = {
					...e.runs[r],
					step: a
				};
				return;
			}
			case `model.settled`: {
				let { outcome: r, runId: i } = n.data;
				if (t !== void 0 && dropRunPreviews(e, t, i), r !== `abandoned`) return;
				let a = e.runs[i]?.owner;
				let o = a !== void 0 && `turnId` in a ? e.turns[a.turnId] : void 0;
				if (o === void 0 || o.status === `settled`) return;
				if (o.reply?.some((t) => e.parts[t]?.runId === i)) {
					let { reply: t, ...n } = o;
					e.turns[o.turnId] = n;
				}
				return;
			}
			case `call.requested`:
			case `call.settled`:
				t !== void 0 && delete t.calls[n.data.callId];
				return;
			case `content.completed`: {
				let { partId: r, phase: i, runId: a } = n.data;
				t !== void 0 && delete t.parts[r];
				let o = a === void 0 ? void 0 : e.runs[a]?.owner;
				let s = a === void 0 ? n.scope?.turnId : o !== void 0 && `turnId` in o ? o.turnId : void 0;
				a === void 0 && s !== void 0 && (e.parts[r] = {
					...e.parts[r],
					turnId: s
				});
				let c = s === void 0 ? void 0 : e.turns[s];
				if (i === `reply` && c !== void 0 && c.status !== `settled`) {
					let t = (c.reply ?? []).filter((t) => {
						let n = e.parts[t];
						return n !== void 0 && n.runId === a;
					});
					e.turns[c.turnId] = {
						...c,
						reply: [...t, r]
					};
				}
				return;
			}
			case `task.started`: {
				let t = n.data.startedBy.callId;
				let r = e.calls[t];
				r !== void 0 && r.status === `running` && r.taskId === void 0 && (e.calls[t] = {
					...r,
					taskId: n.data.taskId
				});
				return;
			}
			case `context.settled`: {
				let { outcome: t, selects: r } = n.data;
				t === `completed` && `selects` in n.data && r !== void 0 && (e.selection = r);
			}
		}
	})(e, t, n, r);
	else switch (n.type) {
		case `session.started`: {
			if (e.session.status !== `new`) return;
			let { parent: t, runtime: i } = n.data;
			e.session = {
				...e.session,
				parent: t,
				runtime: i,
				startedAt: r.at,
				status: `open`
			};
			return;
		}
		case `session.ended`: {
			let { cause: t, error: i, outcome: a } = n.data;
			if (typeof a != `string`) return;
			e.session = {
				...e.session,
				cause: t,
				closedAt: r.position,
				endedAt: r.at,
				error: i,
				outcome: a,
				status: `ended`
			};
			return;
		}
		case `child.sent`: {
			let { callId: t, childDeliveryId: r, sessionId: i } = n.data;
			let a = e.children[i];
			if (a === void 0 || a.deliveries?.some((e) => e.deliveryId === r)) return;
			e.children[i] = {
				...a,
				deliveries: [...a.deliveries ?? [], {
					callId: t,
					deliveryId: r
				}]
			};
			return;
		}
		case `data.emitted`: {
			let { id: t, kind: a, value: o } = n.data;
			if (typeof a != `string` || a.length === 0) return;
			let s = n.scope;
			let c = e.data ?? [];
			let l = t === void 0 ? -1 : c.findIndex((e) => e.kind === a && e.id === t && e.turnId === s?.turnId);
			let u = l === -1 ? void 0 : c[l];
			let d = {
				introducedAt: u?.introducedAt ?? i.introducedAt,
				startedAt: u?.startedAt ?? i.startedAt,
				...t !== void 0 && { id: t },
				kind: a,
				...s?.turnId !== void 0 && { turnId: s.turnId },
				...s?.taskId !== void 0 && { taskId: s.taskId },
				...s?.runId !== void 0 && { runId: s.runId },
				...s?.changeId !== void 0 && { changeId: s.changeId },
				updatedAt: r.position,
				updatedAtTime: r.at,
				value: o
			};
			let f = [...c];
			l === -1 ? f.push(d) : f[l] = d, e.data = f;
			return;
		}
		case `usage.recorded`: {
			let { kind: t, owner: r, usage: i } = n.data;
			if (typeof i != `object` || !i || (e.usage = addToTotals(e.usage, t, i), !isObject(r))) return;
			if (`runId` in r) {
				let t = e.runs[r.runId];
				t !== void 0 && (e.runs[t.runId] = {
					...t,
					usage: addUsage(t.usage, i)
				});
			} else if (`callId` in r) {
				let t = e.calls[r.callId];
				t !== void 0 && (e.calls[t.callId] = {
					...t,
					usage: addUsage(t.usage, i)
				});
			}
		}
	}
}
const LIFECYCLE = (() => {
	let lr = (e, t, n) => ({
		...t !== void 0 && { status: t },
		table: e,
		...n
	});
	return {
		"call.requested": lr(`calls`, `requested`),
		"call.settled": lr(`calls`, `settled`),
		"call.started": lr(`calls`, `running`, { from: `requested` }),
		"child.opened": lr(`children`),
		"content.completed": lr(`parts`),
		"context.settled": lr(`changes`, `settled`),
		"context.started": lr(`changes`, `running`),
		"delivery.admitted": lr(`deliveries`, `admitted`),
		"delivery.consumed": lr(`deliveries`, `consumed`, {
			from: `admitted`,
			omit: [`history`]
		}),
		"delivery.settled": lr(`deliveries`, `settled`),
		"interaction.opened": lr(`interactions`, `open`),
		"interaction.settled": lr(`interactions`, `settled`),
		"model.requested": lr(`runs`, `requested`),
		"model.settled": lr(`runs`, `settled`),
		"model.started": lr(`runs`, `running`),
		"response.admitted": lr(`responses`, `admitted`, { from: `submitted` }),
		"response.settled": lr(`responses`, `settled`),
		"response.submitted": lr(`responses`, `submitted`),
		"task.ended": lr(`tasks`, `ended`),
		"task.started": lr(`tasks`, `running`),
		"turn.settled": lr(`turns`, `settled`, { rename: { cause: `endedBy` } }),
		"turn.started": lr(`turns`, `running`, { omit: [`trace`] })
	};
})();
const FOLD_FIELDS = /* @__PURE__ */ new Set([
	`introducedAt`,
	`startedAt`,
	`closedAt`,
	`endedAt`,
	`consumedAt`,
	`step`,
	`runs`,
	`status`
]);
function foldProgress(e, t, n) {
	if (typeof n == `object` && n && isProgressType(n.type) && n.data !== null && typeof n.data == `object` && e.session.status !== `ended`) switch (n.type) {
		case `content.delta`: {
			let { delta: r, kind: i, partId: a } = n.data;
			if (e.parts[a] !== void 0 || typeof r != `string`) return;
			let o = t.parts[a];
			if (o !== void 0) t.parts[a] = {
				...o,
				text: o.text + r
			};
			else if (i !== void 0) {
				let o = n.scope?.runId;
				if (o !== void 0 && e.runs[o]?.status === `settled`) return;
				t.parts[a] = {
					kind: i,
					partId: a,
					runId: o,
					text: r
				};
			}
			return;
		}
		case `call.input`: {
			let { callId: r, delta: i, kind: a, name: o } = n.data;
			if (e.calls[r] !== void 0 || typeof i != `string`) return;
			let s = t.calls[r];
			if (s !== void 0) t.calls[r] = {
				...s,
				input: s.input + i
			};
			else if (o !== void 0) {
				let s = n.scope?.runId;
				if (s !== void 0 && e.runs[s]?.status === `settled`) return;
				let c = {
					callId: r,
					input: i,
					name: o,
					runId: s
				};
				t.calls[r] = a === void 0 ? c : {
					...c,
					kind: a
				};
			}
			return;
		}
		case `call.progress`: {
			let { callId: r, output: i, label: a } = n.data;
			let o = e.calls[r];
			if (o === void 0 || o.status === `settled`) return;
			let s = t.calls[r];
			t.calls[r] = {
				callId: r,
				input: s?.input ?? ``,
				name: o.capability.name,
				output: i,
				runId: `runId` in o.owner ? o.owner.runId : void 0,
				...a !== void 0 && { label: a }
			};
		}
	}
}
function dropRunPreviews(e, t, n) {
	for (let [e, r] of Object.entries(t.parts)) r.runId === n && delete t.parts[e];
	for (let [r, i] of Object.entries(t.calls)) i.runId === n && e.calls[r] === void 0 && delete t.calls[r];
}
const MAX_KEPT_VALUE_LENGTH = 16384;
const MAX_KEPT_DATA_ROWS = 64;
const checkedSmallCalls = /* @__PURE__ */ new WeakSet();
function withholdLarge(e, t) {
	if (checkedSmallCalls.has(t)) return;
	let size = (e) => e === void 0 ? 0 : JSON.stringify(e)?.length ?? 0;
	let n = size(t.input);
	let r = size(t.output);
	if (n <= MAX_KEPT_VALUE_LENGTH && r <= MAX_KEPT_VALUE_LENGTH) {
		checkedSmallCalls.add(t);
		return;
	}
	let { input: i, output: a, ...o } = t;
	let s = { ...o };
	n <= MAX_KEPT_VALUE_LENGTH ? s.input = i : s.inputRef = {
		size: n,
		mediaType: `application/json`
	}, r <= MAX_KEPT_VALUE_LENGTH ? a !== void 0 && (s.output = a) : s.outputRef = {
		size: r,
		mediaType: `application/json`
	}, checkedSmallCalls.add(s), e.calls[t.callId] = s;
}
function addUsage(e, t) {
	if (e === void 0) return t;
	let n = {
		cacheReadTokens: e.cacheReadTokens + t.cacheReadTokens,
		cacheWriteTokens: e.cacheWriteTokens + t.cacheWriteTokens,
		inputTokens: e.inputTokens + t.inputTokens,
		outputTokens: e.outputTokens + t.outputTokens
	};
	return (e.costUsd !== void 0 || t.costUsd !== void 0) && (n.costUsd = (e.costUsd ?? 0) + (t.costUsd ?? 0)), (e.marketCostUsd !== void 0 || t.marketCostUsd !== void 0) && (n.marketCostUsd = (e.marketCostUsd ?? 0) + (t.marketCostUsd ?? 0)), n;
}
function addToTotals(e, t, n) {
	return {
		byKind: dictionary({
			...e.byKind,
			[t]: addUsage(e.byKind[t], n)
		}),
		total: addUsage(e.total, n)
	};
}
export { FACT_CATALOG, contentPhase, copyView, emptyPreviews, emptySessionView, foldLine, foldReceivedEvent, isFactType, isKnownOutcome, isProgressType, isTerminalType };
