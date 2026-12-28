import { OccurrenceIdKey, ScheduleIdKey, ScheduleInstanceKey } from "./eve4.mjs";
import { principalOf } from "./eve15.mjs";
function readSerializedSessionSchedule(e) {
	let t = e[ScheduleIdKey.name];
	if (typeof t != `string`) return;
	let n = e[ScheduleInstanceKey.name];
	let r = e[OccurrenceIdKey.name];
	return {
		definition: t,
		instance: typeof n == `string` ? n : void 0,
		occurrenceId: typeof r == `string` ? r : void 0
	};
}
function readSessionSchedule(e) {
	let t = e.get(ScheduleIdKey);
	if (t !== void 0) return {
		definition: t,
		instance: e.get(ScheduleInstanceKey),
		occurrenceId: e.get(OccurrenceIdKey)
	};
}
function isUnattendedTurn(e) {
	return e?.instance !== void 0;
}
function turnCapabilities(e, t) {
	return {
		...e,
		requestInput: e?.requestInput === !0 && !isUnattendedTurn(t)
	};
}
function resolveApprovalPolicy(e) {
	return typeof e == `function` ? e : e.request;
}
function isUnauthenticatedQuestionResponder(e, t) {
	return principalOf(e) !== "anonymous" && principalOf(t) === "anonymous";
}
function sameResponder(e, t) {
	return e.authenticator === t.authenticator && (e.issuer ?? ``) === (t.issuer ?? ``) && e.principalType === t.principalType && e.principalId === t.principalId;
}
function requesterOnlyResponse(e) {
	let t = e.request.principal;
	return t === null || sameResponder(t, e.response.principal) ? { status: `allowed` } : {
		reason: "Only the person who requested this action can respond to this approval.",
		status: `rejected`
	};
}
function normalizeApprovalStatus(e) {
	if (e === void 0) return;
	if (e === !1) return `not-applicable`;
	if (e === !0) return `user-approval`;
	let t = typeof e == `object` && e ? Reflect.get(e, `type`) : e;
	if (t !== `not-applicable` && t !== `approved` && t !== `denied` && t !== `user-approval`) throw Error(`An approval policy must return an approval status, a boolean, or undefined.`);
	if (typeof e != `object` || !e) return t;
	let n = Reflect.get(e, `reason`);
	if (n !== void 0 && (typeof n != `string` || t !== `approved` && t !== `denied`)) throw Error(`Only approved and denied approval statuses accept a string reason.`);
	return t === `approved` || t === `denied` ? n === void 0 ? { type: t } : {
		type: t,
		reason: n
	} : { type: t };
}
function approvalDecision(e) {
	let t = normalizeApprovalStatus(e);
	let n = typeof t == `object` ? t.type : t;
	let r = typeof t == `object` ? t.reason : void 0;
	return n === `user-approval` ? {
		denied: !1,
		awaitsPerson: !0
	} : n === `denied` ? {
		denied: !0,
		reason: r
	} : n === `approved` ? {
		denied: !1,
		clearedBy: { policy: `approval` }
	} : { denied: !1 };
}
const NO_MEMORY = {
	pending: [],
	remembered: {}
};
const evaluationKey = Symbol.for(`eve.approval-evaluation`);
function approvalEvaluation(e) {
	return e[evaluationKey];
}
async function evaluateApproval(e, t, n = {}) {
	let { memory: r = NO_MEMORY, recheck: i = !1 } = n;
	let a = /* @__PURE__ */ new WeakMap();
	let scoped = (e) => JSON.stringify([t.toolName, e]);
	let o = { asked: !1 };
	let s = Object.freeze({
		ask: (e) => {
			let t = Object.freeze({ type: `user-approval` });
			return a.set(t, {
				...e,
				key: scoped(e.key)
			}), t;
		},
		markSteeredAsk: () => {
			o.asked = !0;
		},
		read: (e) => ({
			entry: r.remembered[scoped(e)],
			pending: r.pending.includes(scoped(e))
		}),
		recheck: i
	});
	let c = await e({
		...t,
		[evaluationKey]: s
	});
	let l = approvalDecision(c);
	if (l.awaitsPerson !== !0) return l;
	let u = typeof c == `object` && c ? a.get(c) : void 0;
	return {
		...l,
		...o.asked && { callerOnly: !0 },
		...u !== void 0 && { remember: u }
	};
}
function rememberDecisions(e, t) {
	if (t.length === 0) return e;
	let declinedLast = (e) => +(e.outcome === `declined`);
	let n = e;
	for (let { outcome: e, request: r } of [...t].sort((e, t) => e.at - t.at || declinedLast(e) - declinedLast(t))) {
		let { remember: t } = r;
		t !== void 0 && (n = {
			...n,
			[t.key]: {
				interactionId: r.interactionId,
				outcome: e,
				...t.state !== void 0 && { state: t.state }
			}
		});
	}
	return n;
}
function inheritApprovalContext(e, t) {
	let n = approvalEvaluation(e);
	return n === void 0 || approvalEvaluation(t) === n ? t : {
		...t,
		[evaluationKey]: n
	};
}
function scopeApprovalEvaluation(e, t) {
	let n = approvalEvaluation(e);
	if (n === void 0) return e;
	let scoped = (e) => JSON.stringify([t, e]);
	let r = Object.freeze({
		ask: (e) => n.ask({
			...e,
			key: scoped(e.key)
		}),
		markSteeredAsk: n.markSteeredAsk,
		read: (e) => n.read(scoped(e)),
		recheck: n.recheck
	});
	return {
		...e,
		[evaluationKey]: r
	};
}
function isApprovalRecheck(e) {
	return approvalEvaluation(e)?.recheck === !0;
}
export { approvalDecision, evaluateApproval, inheritApprovalContext, isApprovalRecheck, isUnattendedTurn, isUnauthenticatedQuestionResponder, normalizeApprovalStatus, readSerializedSessionSchedule, readSessionSchedule, rememberDecisions, requesterOnlyResponse, resolveApprovalPolicy, sameResponder, scopeApprovalEvaluation, turnCapabilities };
