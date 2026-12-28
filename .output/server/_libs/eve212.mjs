import { c } from "./eve165.mjs";
import { ContinuationTokenKey, SessionIdKey, SessionInboxKey } from "./eve4.mjs";
import { askedCall } from "./eve34.mjs";
import { relayEvent } from "./eve211.mjs";
import { interactionBatches } from "./eve90.mjs";
import { isSubagentAdapterState } from "./eve128.mjs";
import { createErrorId, createLogger } from "./eve18.mjs";
import { formatCapabilityError } from "./eve207.mjs";
import { isRunTargetGone } from "./eve139.mjs";
function relayedInteractionEvents(e, t, n) {
	if (t.type !== `interaction.opened`) {
		let n = function(e, t) {
			switch (t.type) {
				case `interaction.settled`: {
					let { cause: n } = t.data;
					let r = n !== void 0 && `responseId` in n ? e.responses[n.responseId] : void 0;
					return relayEvent(`interaction.settled`, r === void 0 ? t.data : {
						...t.data,
						cause: { deliveryId: r.deliveryId }
					});
				}
				case `response.admitted`: {
					let n = e.responses[t.data.responseId];
					return n === void 0 ? void 0 : relayEvent(`response.admitted`, {
						deliveryId: n.deliveryId,
						interactionId: n.interactionId
					});
				}
				case `response.settled`: {
					let { outcome: n, reason: r, responseId: i } = t.data;
					let a = e.responses[i];
					if (a === void 0 || n === `applied`) return;
					let { deliveryId: o, interactionId: s } = a;
					return relayEvent(`response.settled`, {
						deliveryId: o,
						interactionId: s,
						outcome: n,
						reason: r
					});
				}
			}
		}(e, t);
		return n === void 0 ? [] : [n];
	}
	let r = e.interactions[t.data.interactionId];
	return (interactionBatches(e, { signIns: !0 }).find((e) => e[0] === r) ?? []).map((t) => {
		let r = askedCall(e, t);
		let i = {
			interactionId: t.interactionId,
			sessionId: n
		};
		return relayEvent(`interaction.opened`, {
			audience: t.audience,
			interactionId: t.interactionId,
			origin: r === void 0 ? i : {
				...i,
				call: r
			},
			request: t.request,
			subject: t.subject
		});
	});
}
const log = createLogger(`execution.subagent-adapter`);
const SUBAGENT_ADAPTER = {
	kind: "subagent",
	async "interaction.opened"(e, t) {
		await relay(e, t);
	},
	async "interaction.settled"(e, t) {
		await relay(e, t);
	},
	async "response.admitted"(e, t) {
		await relay(e, t);
	},
	async "response.settled"(e, t) {
		await relay(e, t);
	}
};
async function relay(e, t) {
	let n = t.state;
	if (!isSubagentAdapterState(n) || t.view === void 0) return;
	let r = t.ctx.require(SessionIdKey);
	let i = relayedInteractionEvents(t.view, e, r);
	i.length !== 0 && await forwardToParentStep({
		hookPayload: {
			callId: n.callId,
			childSessionId: r,
			events: i,
			kind: `subagent-interaction`,
			subagentName: n.subagentName,
			...i.some((e) => e.type === `interaction.opened` && e.data.request.kind !== `sign-in`) && { route: {
				childContinuationToken: t.ctx.require(ContinuationTokenKey),
				...t.ctx.get(SessionInboxKey) !== void 0 && { childSessionInbox: t.ctx.get(SessionInboxKey) },
				...t.inputSource !== void 0 && { inputSource: t.inputSource }
			} }
		},
		parentContinuationToken: n.parentContinuationToken
	});
}
async function forwardToParentStep(e) {
	try {
		let { resumeRoutedHook: t } = await import("./_17.mjs");
		await t(e.parentContinuationToken, e.hookPayload);
	} catch (t) {
		if (log.warn(`failed to forward a child's interaction to its parent`, {
			callId: e.hookPayload.callId,
			childSessionId: e.hookPayload.childSessionId,
			errorId: createErrorId(),
			eventTypes: e.hookPayload.events.map((e) => e.type),
			subagentName: e.hookPayload.subagentName,
			error: formatCapabilityError(t, [e.parentContinuationToken, e.hookPayload.route?.childContinuationToken])
		}), isRunTargetGone(t)) return;
		throw t;
	}
}
c("step//eve@1.30.0//forwardToParentStep", forwardToParentStep);
export { SUBAGENT_ADAPTER, relayedInteractionEvents };
