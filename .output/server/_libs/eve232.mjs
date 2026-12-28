import { isVercelEnvironment } from "./eve79.mjs";
import { interactionJson } from "./eve189.mjs";
import { P, tt } from "./eve162.mjs";
import { streamSessionLines } from "./eve208.mjs";
import { createEventReader } from "./eve57.mjs";
import { isV26Line } from "./eve183.mjs";
import { invocationOwnerKey } from "./eve78.mjs";
import { invocationContinuationToken, readOwnedInvocationRun } from "./eve231.mjs";
import { emptyPreviews, emptySessionView, foldReceivedEvent } from "./eve16.mjs";
import { openRequests, openSignIns } from "./eve34.mjs";
import { activity, failure, interaction, interactionBatches, reply, replyText } from "./eve90.mjs";
import { graphemeBoundaryAtOrAfter, previousGraphemeBoundary } from "./eve121.mjs";
import { parseAnswers } from "./eve91.mjs";
const HEADING = /(?:^|\n)[ \t]*\*\*([^*\n]+)\*\*/gu;
const SENTENCE_BOUNDARY = /(?<=[.!?])(?<!(?:^|\s)\d{1,2}\.)\s+(?=[\p{Lu}"'`(])/u;
const LIST_MARKER = /^(?:[-*+]|\d{1,2}[.)])\s+/u;
function reasoningStatus(e, t) {
	let n = [...e.matchAll(HEADING)].findLast((e) => e[1].trim() !== ``);
	if (n) return plainStatusText(n[1]);
	let r = e.split(/\r?\n/u).flatMap((e) => e.split(SENTENCE_BOUNDARY)).map((e) => e.trim().replace(LIST_MARKER, ``));
	let i = t.complete === !0 ? -1 : r.length - 1;
	for (let e = r.length - 1; e >= 0; --e) {
		let n = r[e];
		let a = e === i ? t.maxLength : 12;
		if (n.length >= a && isProse(n)) return plainStatusText(n);
	}
}
function plainStatusText(e) {
	return e.replace(/\[([^\]]+)\]\([^)]+\)/gu, `$1`).replace(/`([^`]+)`/gu, `$1`).replace(/~~([^~]+)~~/gu, `$1`).replace(/(^|[^\p{L}\p{N}])\*\*([^*]+)\*\*(?=$|[^\p{L}\p{N}])/gu, `$1$2`).replace(/(^|[^\p{L}\p{N}])__([^_]+)__(?=$|[^\p{L}\p{N}])/gu, `$1$2`).replace(/(^|[^\p{L}\p{N}*])\*([^*]+)\*(?=$|[^\p{L}\p{N}*])/gu, `$1$2`).replace(/(^|[^\p{L}\p{N}_])_([^_]+)_(?=$|[^\p{L}\p{N}_])/gu, `$1$2`).trim().replace(/\s+/gu, ` `);
}
function isProse(e) {
	return !e.startsWith("```") && /\p{L}/u.test(e);
}
function isRegionalIndicatorAt(e, t) {
	if (t < 0 || t + 1 >= e.length || e.charCodeAt(t) !== 55356) return !1;
	let n = e.charCodeAt(t + 1);
	return n >= 56806 && n <= 56831;
}
function graphemeBoundaryAtOrBefore(e, t) {
	let n = Math.max(0, Math.min(t, e.length));
	if (n === 0 || n === e.length) return n;
	let r = e.charCodeAt(n - 1);
	let i = e.charCodeAt(n);
	if (r < 128 && i < 128 && (r !== 13 || i !== 10)) return n;
	let a = Math.max(0, n - 256);
	for (a > 0 && e.charCodeAt(a) >= 56320 && e.charCodeAt(a) <= 57343 && --a; a > 0 && (isRegionalIndicatorAt(e, a) || isRegionalIndicatorAt(e, a - 2));) a = Math.max(0, a - 2);
	let o = Math.min(e.length, n + 64);
	let s = e.slice(a, o);
	let c = n - a;
	if (graphemeBoundaryAtOrAfter(s, c) === c) return n;
	let l = previousGraphemeBoundary(s, c);
	if (l > 0 || a === 0) return a + l;
	let u = e.slice(0, o);
	return graphemeBoundaryAtOrAfter(u, n) === n ? n : previousGraphemeBoundary(u, n);
}
function truncate(e, t, n = `...`) {
	if (t <= 0) return ``;
	if (e.length <= t) return e;
	if (t <= n.length) return n.slice(0, t);
	let r = graphemeBoundaryAtOrBefore(e, t - n.length);
	return `${e.slice(0, r).trimEnd()}${n}`;
}
var WorkflowAgentInvocationExecution = class {
	#e;
	#t;
	#n;
	constructor(e) {
		this.#e = e.createSession, this.#t = e.from, this.#n = e.request;
	}
	async create(e) {
		let t = `invocation:${crypto.randomUUID()}`;
		let n = await this.#e({
			auth: e.auth,
			capabilities: { requestInput: !0 },
			continuationToken: t,
			externalInvocation: {
				continuationToken: t,
				ownerKey: invocationOwnerKey(e.auth)
			},
			input: { message: e.message }
		});
		let r = await readOwnedInvocationRun(n.sessionId, e.auth, this.#n);
		if (r === void 0) throw Error(`Invocation run was unavailable after durable creation.`);
		return workingInvocation(n.sessionId, r.createdAt.toISOString(), r.expiredAt?.toISOString());
	}
	async read(e) {
		return (await this.#r(e))?.invocation;
	}
	async update(e) {
		let t = await this.#r(e);
		if (t === void 0) return { type: `not_found` };
		let { invocation: n, stream: r, token: i } = t;
		let a = r?.pending;
		if (n.status !== `awaiting-input` || a === void 0) return r !== void 0 && function(e, t) {
			let n = e.batches.at(-1);
			if (n === void 0 || t.length !== n.size) return !1;
			let r = /* @__PURE__ */ new Set();
			for (let i of t) {
				let { interactionId: t } = i;
				if (!n.has(t) || r.has(t)) return !1;
				r.add(t);
				let a = interaction(e.view, t);
				if (a?.status !== `settled` || a.answer === void 0 || a.answer.optionId !== i.optionId || a.answer.text !== i.text) return !1;
			}
			return !0;
		}(r, e.responses) ? {
			invocation: n,
			type: `success`
		} : conflict(`Invocation is not waiting for input.`);
		let o = /* @__PURE__ */ new Set();
		let s = [];
		for (let t of e.responses) {
			if (a.get(t.interactionId) === void 0) return conflict(`Unknown input request: ${t.interactionId}`);
			o.add(t.interactionId), s.push(t);
		}
		if (o.size !== e.responses.length || o.size !== a.size) return conflict(`Responses must answer the complete pending input batch exactly once.`);
		if (i === void 0) return { type: `not_found` };
		try {
			await this.#t(i).respond(parseAnswers(s), { auth: e.auth });
		} catch (e) {
			if (P.is(e)) return { type: `not_found` };
			throw e;
		}
		return {
			invocation: workingInvocation(e.invocationId, n.createdAt, n.expiresAt),
			type: `success`
		};
	}
	async cancel(e) {
		let t = await this.#r(e);
		if (t !== void 0) {
			if (function(e) {
				return e === `completed` || e === `failed` || e === `cancelled`;
			}(t.invocation.status)) return t.invocation;
			if (t.token !== void 0) {
				try {
					await this.#t(t.token).cancel({ auth: e.auth });
				} catch (e) {
					if (tt.is(e) || P.is(e)) return;
					throw e;
				}
				return await this.read(e);
			}
		}
	}
	async #r(e) {
		let t = await readOwnedInvocationRun(e.invocationId, e.auth, this.#n);
		if (t === void 0) return;
		let n = {
			createdAt: t.createdAt.toISOString(),
			expiresAt: t.expiredAt?.toISOString(),
			invocationId: t.runId
		};
		if (t.status === `cancelled`) return { invocation: {
			...n,
			sessionEnded: !0,
			status: `cancelled`
		} };
		let r = await readInvocationStream(e.invocationId);
		return {
			invocation: function(e, t, n) {
				let { result: r, settled: i } = n;
				let a = {
					...e,
					sessionEnded: n.view.session.status === `ended` || t === `completed` || t === `failed`
				};
				let o = typeof i == `object` ? i : void 0;
				let failed = () => ({
					...a,
					error: function(e, t) {
						let n = { runId: e };
						let r = vercelDeploymentId();
						return r !== void 0 && (n.vercelDeploymentId = r), t !== void 0 && (n.eveCode = t.code, t.id !== void 0 && (n.errorId = t.id), t.hint !== void 0 && (n.hint = t.hint)), {
							code: -32603,
							data: n,
							message: t?.message ?? `Invocation failed.`
						};
					}(e.invocationId, o?.error),
					status: `failed`
				});
				if (t === `failed` || o?.terminal === !0) return failed();
				if (a.sessionEnded) return o === void 0 ? {
					...a,
					result: r,
					status: i === `cancelled` ? `cancelled` : `completed`
				} : failed();
				if (n.pending !== void 0 || n.signIns.length > 0) {
					let e = function(e) {
						let t = {};
						for (let [n, r] of e) r !== void 0 && (t[n] = interactionJson(r));
						return t;
					}([...n.pending ?? [], ...n.signIns.map((e) => [e.interactionId, interaction(n.view, e.interactionId)])]);
					return {
						...a,
						interactions: e,
						pollAfterMs: 1e3,
						result: r,
						status: `awaiting-input`
					};
				}
				return o === void 0 ? i === `cancelled` ? {
					...a,
					status: `cancelled`
				} : i === `completed` ? {
					...a,
					result: r,
					status: `completed`
				} : {
					...a,
					pollAfterMs: 1e3,
					result: r,
					status: `working`,
					statusMessage: function(e, t) {
						let n = activity(e);
						if (n.kind === `calling`) return latestOf(n.names);
						if (n.kind === `waiting-on-tasks`) return latestOf(n.tasks.map((e) => e.name));
						if (n.kind !== `thinking`) return;
						let r = e.session.latestTurnId;
						let i = Object.values(t.parts).filter((t) => partTurn(e, t) === r);
						let a = i.filter((e) => e.kind === `text`).reduce((e, t) => e + t.text.length, 0);
						let o = r === void 0 ? void 0 : e.turns[r];
						if ((o?.reply ?? []).some((t) => {
							let n = e.parts[t]?.runId;
							return n !== void 0 && e.runs[n]?.step === (o?.runs ?? 0) - 1;
						}) || a >= 280) return `Writing a reply...`;
						let s = i.findLast((e) => e.kind === `reasoning`);
						let c = Object.values(e.parts).findLast((t) => t.kind === `reasoning` && typeof t.value == `string` && (t.runId === void 0 || e.runs[t.runId]?.outcome !== `abandoned`) && partTurn(e, t) === r);
						let l = (s === void 0 ? void 0 : reasoningStatus(s.text, { maxLength: 200 })) ?? (typeof c?.value == `string` ? reasoningStatus(c.value, {
							complete: !0,
							maxLength: 200
						}) : void 0);
						return l === void 0 ? `Thinking...` : truncate(l, 200);
					}(n.view, n.previews)
				} : failed();
			}(n, t.status, r),
			stream: r,
			token: invocationContinuationToken(t)
		};
	}
};
async function readInvocationStream(e) {
	let t = emptySessionView();
	let n = emptyPreviews();
	let r = createEventReader();
	for await (let { line: i, position: a, record: o } of streamSessionLines(e, { follow: !1 })) if (i === void 0) {
		if (a === 0 && isV26Line(o)) return startedOnEarlierEve(t);
	} else for (let e of r.read(i, a)) foldReceivedEvent(t, e, n);
	let i = interactionBatches(t).map((e) => new Map(e.flatMap((e) => {
		let n = interaction(t, e.interactionId);
		return n === void 0 ? [] : [[e.interactionId, n]];
	})));
	let a = new Set(openRequests(t).map((e) => e.interactionId));
	return {
		batches: i,
		pending: i.map((e) => new Map([...e].filter(([e]) => a.has(e)))).findLast((e) => e.size > 0),
		previews: n,
		result: function(e) {
			let t = e.session.latestTurnId;
			if (t === void 0 || e.turns[t]?.status !== `settled`) return;
			let n = reply(e, t).find((e) => e.kind === `result`);
			return n === void 0 ? replyText(e, t) : n.value;
		}(t),
		settled: function(e) {
			let { session: t } = e;
			let n = t.outcome === `failed` ? failure(e) : void 0;
			if (n !== void 0) return {
				error: n,
				terminal: !0
			};
			let r = t.latestTurnId === void 0 ? void 0 : e.turns[t.latestTurnId];
			let i = r?.closedAt ?? 1 / 0;
			let a = t.status !== `ended` && Object.values(e.interactions).some((e) => (e.closedAt ?? -1) > i);
			if (r?.status === `settled` && !a) {
				let t = r.outcome === `failed` ? failure(e, r.turnId) : void 0;
				return t === void 0 ? r.outcome === `cancelled` ? `cancelled` : `completed` : {
					error: t,
					terminal: !1
				};
			}
			return t.status === `ended` ? `completed` : void 0;
		}(t),
		signIns: openSignIns(t),
		view: t
	};
}
function startedOnEarlierEve(e) {
	return {
		batches: [],
		pending: void 0,
		previews: emptyPreviews(),
		result: void 0,
		settled: {
			error: {
				code: `session_version_unsupported`,
				hint: `Start a new invocation.`,
				message: `This invocation was started on an earlier eve version, and this deployment can't read it.`
			},
			terminal: !0
		},
		signIns: [],
		view: e
	};
}
function latestOf(e) {
	let t = e.at(-1);
	if (t !== void 0) return e.length === 1 ? t : `${t} (+${String(e.length - 1)} more)`;
}
function partTurn(e, t) {
	if (t.turnId !== void 0) return t.turnId;
	let n = t.runId === void 0 ? void 0 : e.runs[t.runId]?.owner;
	return n !== void 0 && `turnId` in n ? n.turnId : void 0;
}
function workingInvocation(e, t, n) {
	return {
		createdAt: t,
		expiresAt: n,
		invocationId: e,
		sessionEnded: !1,
		pollAfterMs: 1e3,
		status: `working`
	};
}
function vercelDeploymentId() {
	if (!isVercelEnvironment()) return;
	let e = process.env.VERCEL_DEPLOYMENT_ID?.trim();
	return e && e.length > 0 ? e : void 0;
}
function conflict(e) {
	return {
		message: e,
		type: `conflict`
	};
}
export { WorkflowAgentInvocationExecution };
