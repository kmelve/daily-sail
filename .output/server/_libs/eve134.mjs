import { eveGlobal } from "./eve.mjs";
import { AgentIdentityKey, AuthKey, ChannelDeliveryKey, ChannelInstrumentationKey, ConnectionRegistryKey, HistoryStateKey, PendingDataPublicationsKey, SessionIdKey } from "./eve4.mjs";
import { hasNativeAsyncContext } from "./eve6.mjs";
import { expectBoolean, expectObjectRecord, expectOnlyKnownKeys, expectString } from "./eve11.mjs";
import { continueTurnAuth, principalOf } from "./eve15.mjs";
import { createLogger } from "./eve18.mjs";
import { isNonEmptyString, isObject } from "./eve19.mjs";
import { parseJsonValue } from "./eve25.mjs";
import { continuationKey } from "./eve29.mjs";
import { activeTurn } from "./eve32.mjs";
import { activeTurnIdOf, latestTurnIdOf } from "./eve33.mjs";
import { announcementDigest, currentProjection } from "./eve35.mjs";
import { DefinitionFailedError, DefinitionsStateKey as DefinitionsStateKey$1, EMPTY_STACK, SECTION_ORDER, buildCallbackContext, chooseModel, defineHarness, deleteLiveSessionKeys, effectiveModelId, forgetHarnessLive, harnessStepDraft, invalidateHarnessCaches, liveSessionKeyOf, mutateDefinitionsState, readDefinitionsStateBase, sandboxOf, section, sessionFrameOf, touchLiveSession, withDefinitionsStateBatch, writeDefinitionsStateBase } from "./eve37.mjs";
import { getAdapterKind } from "./eve39.mjs";
import { toErrorMessage } from "./eve50.mjs";
import { hasDynamicSentinel } from "./eve53.mjs";
import { sha256Base64Url } from "./eve59.mjs";
import { normalizeMessage } from "./eve60.mjs";
import { canonicalJson, digestOf, memoBytes } from "./eve64.mjs";
import { validateCustomDataPayload } from "./eve66.mjs";
import { withUsageInEffect } from "./eve69.mjs";
import { serializeFilePartsInMessage } from "./eve72.mjs";
import { SessionAgentKey } from "./eve94.mjs";
import { ChannelKey, eveNamespaceReservation } from "./eve95.mjs";
import { openMemos } from "./eve135.mjs";
function sessionAgent(e) {
	let t = e.get(SessionAgentKey);
	if (t === void 0) throw Error(`The session has no agent in its context.`);
	return t;
}
const sessionHarness = async (e) => await e.get(SessionAgentKey)?.harness() ?? EMPTY_STACK;
const HOOK_CONTINUE_KEYS = {
	"*": !0,
	"call.input": !1,
	"call.progress": !1,
	"call.requested": !1,
	"call.settled": !1,
	"call.started": !1,
	"child.opened": !1,
	"content.completed": !1,
	"content.delta": !1,
	"context.settled": !1,
	"context.started": !1,
	"delivery.admitted": !1,
	"delivery.consumed": !1,
	"delivery.settled": !1,
	"interaction.opened": !1,
	"interaction.settled": !1,
	"model.requested": !1,
	"model.retried": !1,
	"model.settled": !1,
	"model.started": !1,
	"response.admitted": !1,
	"response.settled": !1,
	"response.submitted": !1,
	"session.ended": !1,
	"session.started": !1,
	"task.ended": !1,
	"task.started": !1,
	"turn.paused": !1,
	"turn.settled": !0,
	"turn.started": !1,
	"usage.recorded": !1
};
function assertHookForm(e, t) {
	if (typeof e != `object` || !e) throw Error(`${t} takes an object with events handlers.`);
	let { events: n, ...r } = e;
	let i = Object.keys(r).filter((e) => e !== `kind`);
	if (i.length > 0) throw Error(`${t} takes only events handlers; unknown key(s): ${i.join(`, `)}. A hook acts on a condition from a handler, such as "*", with ctx.cancel.`);
	if (typeof n != `object` || !n) throw Error(`${t} requires events: an object of handlers keyed by event type.`);
}
function coalesceDeliveries(e) {
	let [t, ...n] = e;
	if (t === void 0) throw Error(`Cannot coalesce an empty delivery batch.`);
	let r = t.auth;
	let i = t.caller;
	let a = t.preserveAuthAttributes;
	let o = t.steeredBy;
	let s = [...t.payloads];
	let c = [...t.deliveryMetadata ?? []];
	for (let e of n) {
		let t = s.length;
		if (e.auth !== void 0) {
			let t = r !== void 0 && principalOf(r) === principalOf(e.auth);
			a = t ? intersectAttributeKeys(a, e.preserveAuthAttributes) : e.preserveAuthAttributes, r = t ? continueTurnAuth(r, e.auth, void 0, e.preserveAuthAttributes) : e.auth;
		}
		if (e.caller !== void 0) {
			if (i !== void 0 && i.callId !== e.caller.callId) throw Error(`Cannot coalesce deliveries from different turns.`);
			i = e.caller;
		}
		o = e.steeredBy, s.push(...e.payloads), c.push(...(e.deliveryMetadata ?? []).map((e) => ({
			...e,
			payloadIndex: e.payloadIndex + t
		})));
	}
	let l = {
		...t,
		auth: r,
		caller: i,
		deliveryMetadata: c.length === 0 ? void 0 : c,
		payloads: s
	};
	let u = l;
	return a === void 0 ? delete u.preserveAuthAttributes : u.preserveAuthAttributes = a, o === void 0 ? delete u.steeredBy : u.steeredBy = o, l;
}
function intersectAttributeKeys(e, t) {
	if (!e?.length || !t?.length) return;
	let n = new Set(t);
	let r = e.filter((e) => n.has(e));
	return r.length === 0 ? void 0 : r;
}
function selectDeliveryPayloads(e, t) {
	let n = t.flatMap(({ index: t }, n) => (e.deliveryMetadata ?? []).filter((e) => e.payloadIndex === t).map((e) => ({
		...e,
		payloadIndex: n
	})));
	return {
		...e,
		payloads: t.map(({ payload: e }) => e),
		deliveryMetadata: n.length === 0 ? void 0 : n
	};
}
const log$1 = createLogger(`hooks`);
const neverAborted$1 = new AbortController().signal;
const boundHooks = /* @__PURE__ */ new WeakMap();
function hookLayer(e, t) {
	let n = `hook:${e.slug}`;
	let r = e.logicalPath;
	let i = Object.fromEntries(Object.entries(e.events).filter(([, e]) => e !== void 0));
	let a = defineHarness({ on: i }).layers[0];
	return boundHooks.set(a, {
		...t && { agent: t },
		hook: e,
		id: n,
		label: r
	}), {
		compiledHook: !0,
		definition: a,
		id: n,
		label: r
	};
}
const isCompiledHookLayer = (e) => e.definition !== void 0 && boundHooks.has(e.definition);
async function runHookLayer(e, t) {
	let n = e.definition ? boundHooks.get(e.definition) : void 0;
	if (n) for (let { event: e, position: r, progress: i, view: a } of t.written) {
		let { meta: o, ...s } = e;
		if (s.type !== `data.emitted`) for (let e of i ? [s.type] : [s.type, `*`]) {
			let i = n.hook.events[e];
			i && await runHandler(n, t, {
				at: o?.at,
				event: s,
				handler: i,
				key: e,
				occurrence: `${r.line}.${r.index}`,
				position: r,
				view: a
			});
		}
	}
}
async function runHandler(e, t, n) {
	let { base: r, ctx: i } = t;
	let { hook: a, id: o, label: s } = e;
	let c = t.signal ?? neverAborted$1;
	let l = sessionFrameOf(i, {
		at: n.at,
		view: n.view
	});
	let u = r.session.id;
	let d = `${u}:${o}:${n.occurrence}:${n.key}`;
	let f = `${o}#${n.key}`;
	let p = !1;
	let m = openMemos({
		abortSignal: c,
		afterDeployment: !1,
		kept: readDefinitionsState(i).memos?.[f],
		label: s,
		scope: f,
		sessionId: u
	});
	let h = [];
	let g = [];
	let assertOpen = (e) => {
		if (p) throw Error(`Hook "${s}" called ctx.${e}() after its handler settled. Await the work that calls it before the handler returns.`);
	};
	let _ = {
		cancelTurn: (e) => (assertOpen(`cancel`), void h.push({
			...e !== void 0 && { reason: e },
			type: `cancel`
		})),
		continueTurn: (e, r = {}) => {
			if (assertOpen(`continue`), normalizeMessage(e) === void 0) throw TypeError(`Hook "${s}" called ctx.continue() without a message.`);
			if (n.event.type !== `turn.settled`) return {
				queued: !1,
				reason: `not-settled`
			};
			let { outcome: c, turnId: l } = n.event.data;
			let d = readDefinitionsState(i);
			if (c !== `completed` && (c !== `cancelled` || d.cancelledTurnId !== l || d.cancelledBy !== o)) return {
				queued: !1,
				reason: `not-completed`
			};
			let f = [...h.flatMap((e) => e.type === `continue` && e.turnId === l ? [e.delivery] : []), ...d.continuation?.turnId === l ? [d.continuation.delivery] : []];
			if (f.some(({ deliveryMetadata: e }) => e?.some((e) => e.hook === a.slug))) return {
				queued: !1,
				reason: `already-queued`
			};
			let actsFor = (e) => principalOf(e === void 0 ? t.auth : e);
			return f.length > 0 && actsFor(f[0].auth) !== actsFor(r.auth) ? {
				queued: !1,
				reason: `auth-conflict`
			} : (h.push({
				delivery: {
					...r.auth !== void 0 && { auth: r.auth },
					deliveryMetadata: [{
						channelKind: t.channelKind,
						channelName: t.channelName,
						deliveryId: crypto.randomUUID(),
						hook: a.slug,
						payloadIndex: 0
					}],
					idempotencyKey: continuationKey(u, l),
					kind: `deliver`,
					payloads: [{
						...r.context !== void 0 && { context: r.context },
						message: serializeFilePartsInMessage(e)
					}],
					turnPolicy: `queue`
				},
				turnId: l,
				type: `continue`
			}), { queued: !0 });
		},
		emitData: (e, t, r) => {
			if (assertOpen(`emitData`), n.event.type === `session.ended`) return;
			let i = validateCustomDataPayload(e, t, r);
			let a = n.event.type.startsWith(`delivery.`) || n.event.type.startsWith(`session.`);
			let o;
			if (r?.scope !== `session` && (!a || r?.scope === `turn`)) {
				let e = `scope` in n.event ? n.event.scope : void 0;
				let t = `turnId` in n.event.data && typeof n.event.data.turnId == `string` ? n.event.data.turnId : void 0;
				let i = e?.turnId ?? t ?? (n.event.type === `delivery.settled` ? void 0 : activeTurn(n.view)?.turnId);
				if (o = i === void 0 ? e : {
					...e,
					turnId: i
				}, r?.scope === `turn` && !o?.turnId) throw Error(`Hook "${s}" called ctx.emitData() with { scope: "turn" } while no turn is active. Omit scope or pass { scope: "session" }.`);
			}
			g.push({
				data: i,
				scope: o
			});
		},
		endSession: (e) => {
			assertOpen(`end`), n.event.type !== `session.ended` && h.push({
				hook: a.slug,
				...e !== void 0 && { reason: e },
				type: `end`
			});
		}
	};
	let saveMemos = (e) => {
		let t = m.used();
		let n = readDefinitionsState(i);
		let r = Object.keys(t).length > 0;
		if (!e) {
			if (!r) {
				if (!n.memos || !(f in n.memos)) return;
				let e = { ...n.memos };
				delete e[f];
				let { memos: t, ...r } = n;
				writeDefinitionsState(i, Object.keys(e).length > 0 ? {
					...r,
					memos: e
				} : r);
				return;
			}
			writeDefinitionsState(i, {
				...n,
				memos: {
					...n.memos,
					[f]: t
				}
			});
			return;
		}
		if (!r) return;
		let a = {
			...n.memos?.[f],
			...t
		};
		memoBytes(a) <= 4194304 && writeDefinitionsState(i, {
			...n,
			memos: {
				...n.memos,
				[f]: a
			}
		});
	};
	try {
		await n.handler(n.event, {
			...r,
			...l,
			agent: e.agent ?? t.agent,
			cancel: _.cancelTurn,
			emitData: _.emitData,
			end: _.endSession,
			memo: m.memo,
			occurrence: {
				abortSignal: c,
				idempotencyKey: d
			},
			position: n.position,
			session: {
				...r.session,
				...l.session
			},
			...HOOK_CONTINUE_KEYS[n.key] && { continue: _.continueTurn }
		}), saveMemos(!1), p = !0, g.length && t.onEmitData(g);
		let a = (n.event.type === `delivery.admitted` || n.event.type === `session.started`) && activeTurnIdOf(currentProjection(i)) === void 0 ? t.cancelBeforeTurn : void 0;
		if (!a) applyCommands(i, o, d, h);
		else {
			let e = h.find((e) => e.type === `end`);
			if (e) applyCommands(i, o, d, [e]), a({
				hook: s,
				...e.reason !== void 0 && { reason: e.reason }
			});
			else if (n.event.type === `delivery.admitted`) {
				let e = t.written.flatMap(({ event: e }) => e.type === `delivery.admitted` ? [e.data.deliveryId] : []);
				for (let t of h) t.type === `cancel` && (writeDefinitionsState(i, {
					...readDefinitionsState(i),
					cancelledOpening: {
						by: o,
						deliveryIds: e
					}
				}), a({
					hook: s,
					...t.reason !== void 0 && { reason: t.reason }
				}));
			}
		}
	} catch (t) {
		saveMemos(!0), reportEffectFailure(i, e, t, d);
	} finally {
		p = !0, m.close();
	}
}
function applyCommands(e, t, n, r) {
	if (!r.length) return;
	let i = readDefinitionsState(e);
	let a = [...i.intents ?? []];
	let { continuation: o, sessionEnd: s } = i;
	let c = activeTurnIdOf(currentProjection(e));
	let l = !1;
	let addCancel = (e) => {
		c === void 0 || i.cancelledTurnId === c || a.some((e) => e.type === `cancel` && e.turnId === c) || (a.push({
			occurrence: n,
			reactionId: t,
			...e && { reason: e },
			turnId: c,
			type: `cancel`
		}), l = !0);
	};
	for (let e of r) if (e.type === `end`) s || (s = { hook: e.hook }, l = !0), o && (o = void 0, l = !0), addCancel(e.reason);
	else if (e.type === `continue` && !s) {
		let t = o?.turnId === e.turnId ? o : void 0;
		o = {
			delivery: t ? coalesceDeliveries([t.delivery, e.delivery]) : e.delivery,
			turnId: e.turnId
		}, l = !0;
	} else e.type === `cancel` && addCancel(e.reason);
	if (!l) return;
	let { continuation: u, ...d } = i;
	writeDefinitionsState(e, {
		...d,
		intents: a,
		...o && { continuation: o },
		...s && { sessionEnd: s }
	});
}
const popIntents = (e, t) => {
	let n = readDefinitionsState(e);
	let r = (n.intents ?? []).filter(t);
	return r.length && writeDefinitionsState(e, {
		...n,
		intents: (n.intents ?? []).filter((e) => !t(e))
	}), r;
};
function reportEffectFailure(e, t, n, r) {
	let i = activeTurnIdOf(currentProjection(e));
	let a = toErrorMessage(n);
	let o = `${t.id.startsWith(`memory:`) ? `Memory` : `Hook`} "${t.label}"`;
	if (log$1.error(`${o} failed.`, {
		error: a,
		occurrence: r,
		turnId: i
	}), i === void 0) return;
	let s = readDefinitionsState(e);
	(s.intents ?? []).some((e) => e.type === `fail` && e.turnId === i) || writeDefinitionsState(e, {
		...s,
		intents: [...s.intents ?? [], {
			occurrence: r ?? `fail:${i}`,
			reactionId: t.id,
			reason: `${o} failed: ${a}`,
			turnId: i,
			type: `fail`
		}]
	});
}
function settleHookCommands(e, t, n) {
	let r = activeTurnIdOf(currentProjection(e));
	popIntents(e, (e) => (e.type === `cancel` || e.type === `fail`) && e.turnId !== r);
	let [i] = (readDefinitionsState(e).intents ?? []).filter((e) => e.type === `cancel`);
	i && n.cancelTurn && (popIntents(e, (e) => e.type === `cancel`), writeDefinitionsState(e, {
		...readDefinitionsState(e),
		cancelledBy: i.reactionId,
		cancelledTurnId: i.turnId
	}), n.cancelTurn({
		hook: t.find(({ id: e }) => e === i.reactionId)?.label ?? i.reactionId,
		...i.reason !== void 0 && { reason: i.reason }
	}));
	let { continuation: a, ...o } = readDefinitionsState(e);
	if (!a) return;
	let s = n.written.some(({ event: e }) => e.type === `context.settled` ? e.data.kind === `clear` && e.data.outcome === `completed` : e.type === `delivery.admitted` && e.data.source && `control` in e.data.source && (e.data.source.control === `cancel` || e.data.source.control === `reset`));
	(o.sessionEnd || a.turnId !== latestTurnIdOf(currentProjection(e)) || s) && writeDefinitionsState(e, o);
}
function bindOpeningCancel(e, t) {
	let { cancelledOpening: n, ...r } = e;
	let i = n ? t.find(({ event: e }) => e.type === `turn.started`)?.event : void 0;
	if (!n || i?.type !== `turn.started`) return e;
	let { cause: a, turnId: o } = i.data;
	return `deliveryId` in a && n.deliveryIds.includes(a.deliveryId) ? {
		...r,
		cancelledBy: n.by,
		cancelledTurnId: o
	} : r;
}
function agentInstructionsOf(e) {
	let t = (e ?? []).filter((e) => e.role === `system` && e.content.trim().length > 0);
	if (t.length === 0) return;
	let n = t.length === 1 ? t[0] : void 0;
	let r = n !== void 0 && n.owner?.kind !== `extension` ? n.name : `instructions`;
	return {
		content: t.map((e) => e.content).join(`

`).trim(),
		name: r
	};
}
function renderInstructionsBlock(e) {
	return `Instructions (${e.name})
${e.content}`;
}
function createWorkspacePromptSection(e) {
	return e.rootEntries.length === 0 ? void 0 : [
		`Workspace`,
		`- You have access to authored files mounted at the workspace root for this run.`,
		"- The workspace root is the directory where `bash` commands start; `pwd` prints its absolute path.",
		`- Root entries under the workspace root:`,
		...e.rootEntries.map((e) => `  - ${e}`),
		"- For questions about workspace paths or file availability, verify with `bash` first using commands like `pwd`, `ls`, and `find`.",
		"- If the required `bash` verification fails, report that failure directly instead of answering from this overview.",
		"- Use the `bash` tool with `ls`, `find`, and `rg` to inspect deeper contents when needed.",
		`- Do not claim these files are unavailable unless a workspace or tool call actually fails.`
	].join(`
`);
}
const ANTHROPIC_PROMPT_CACHE_TTLS = [`5m`, `1h`];
function isDynamicModelDefinition(e) {
	return hasDynamicSentinel(e);
}
const AGENT_WORKFLOW_RETENTION_VALUES = [0, `default`];
const AGENT_WORKFLOW_VM_VALUES = [`node`, `quickjs`];
const TASK_ID_INPUT = `taskId`;
function assertNoOwnTaskIdInput(e, t) {
	let n = e?.properties;
	if (isObject(n) && TASK_ID_INPUT in n) throw Error(`${t} inputSchema declares "${TASK_ID_INPUT}", which eve adds to a serve tool's model input to send a call to a running task. Rename the field.`);
}
function normalizeInstructionsDefinition(e, t) {
	let n = expectObjectRecord(e, t);
	expectOnlyKnownKeys(n, [`content`, `role`], t);
	let r = n.role === void 0 ? `system` : expectString(n.role, t);
	if (r !== `system` && r !== `user`) throw Error(`${t} Expected "role" to be one of: system, user.`);
	return {
		content: expectString(n.content, t),
		role: r
	};
}
function normalizeExperimentalCacheAwareWaits(e, t) {
	return expectBoolean(e, `${t} "modelOptions.experimentalCacheAwareWaits" must be a boolean.`);
}
function normalizeAgentPromptCache(e, t) {
	let n = expectObjectRecord(e, `${t} "modelOptions.promptCache" must be an object.`);
	if (expectOnlyKnownKeys(n, [`anthropic`], `${t} In "modelOptions.promptCache":`), n.anthropic === void 0) return {};
	let r = expectObjectRecord(n.anthropic, `${t} "modelOptions.promptCache.anthropic" must be an object.`);
	expectOnlyKnownKeys(r, [`ttl`], `${t} In "modelOptions.promptCache.anthropic":`);
	let i = r.ttl;
	if (i === void 0) return { anthropic: {} };
	if (!ANTHROPIC_PROMPT_CACHE_TTLS.includes(i)) throw Error(`${t} "modelOptions.promptCache.anthropic.ttl" must be "5m" or "1h"; received ${JSON.stringify(i)}.`);
	return { anthropic: { ttl: i } };
}
const INSTRUCTIONS_BRAND = Symbol.for(`eve:instructions-brand`);
function isBrandedInstructionsEntry(e) {
	return typeof e == `object` && !!e && e[INSTRUCTIONS_BRAND] === !0;
}
const layerUserInstructions = /* @__PURE__ */ new WeakMap();
const SANDBOX_TOOL_NAMES = /* @__PURE__ */ new Set([
	`bash`,
	`read_file`,
	`write_file`,
	`edit_file`,
	`glob`,
	`grep`
]);
const STATIC_WORKSPACE_ROOT_PROVIDERS = /* @__PURE__ */ new Set([
	`default`,
	`docker`,
	`just-bash`,
	`vercel`
]);
function instructionsLayerFor(e) {
	let t = e === void 0 ? void 0 : (e ?? []).flatMap((e) => {
		let t = e.content.trim();
		return e.role === `user` && t.length > 0 ? [{
			content: t,
			key: `eve.instructions:${e.name}`
		}] : [];
	});
	let n = e === void 0 ? void 0 : agentInstructionsOf(e);
	let r = {
		id: `eve.instructions`,
		label: `the agent's instructions`,
		resolveAnnouncements: async (e, n) => mergeAnnouncements(await n(), Object.fromEntries((t ?? staticUserInstructions(e.container)).map(({ content: e, key: t }) => [t, userInstruction(e, digestOf(e))]))),
		resolveSystem: async (e, t) => {
			let r = await t();
			let i = n;
			return [...r, section(`eve.instructions`, i === void 0 ? `` : renderInstructionsBlock(i), {
				order: SECTION_ORDER.instructions,
				staticPrefix: !0
			})];
		}
	};
	return t !== void 0 && layerUserInstructions.set(r, t), r;
}
function createWorkspaceHarness(e) {
	let t = e?.workspaceSpec === void 0 ? void 0 : createWorkspacePromptSection(e.workspaceSpec);
	let n = e?.sandboxProvider;
	let r = n !== void 0 && (STATIC_WORKSPACE_ROOT_PROVIDERS.has(n) || n === `host` && e?.resolveHostCwd !== void 0);
	return defineHarness({ async instructions(i, a) {
		let o = r ? i.getTools().then((t) => Object.keys(t).some((e) => SANDBOX_TOOL_NAMES.has(e)) ? STATIC_WORKSPACE_ROOT_PROVIDERS.has(n) ? "/workspace" : e?.resolveHostCwd?.() : void 0) : Promise.resolve(void 0);
		let [s, c] = await Promise.all([a(), o]);
		let l = [...c === void 0 ? [] : [`Current working directory: ${c}`], ...t === void 0 ? [] : [t]];
		if (l.length === 0) return s;
		let u = l.join(`

`);
		if (s.length === 0) return [{ text: u }];
		let d = s[0];
		return s.with(0, {
			...d,
			text: `${d.text}

${u}`
		});
	} });
}
function dynamicInstructionsLayer(e) {
	let t = `instructions:${e.slug}`;
	let n = authoredEvaluate(e.evaluate);
	return dynamicLayer({
		id: t,
		label: e.logicalPath
	}, async (t) => ({ value: function(e, t) {
		if (t == null) return null;
		if (!isBrandedInstructionsEntry(t)) throw Error(`The dynamic instructions "${e.slug}" returned an unbranded value — wrap with defineInstructions().`);
		let n = normalizeInstructionsDefinition(t, `Expected dynamic instructions to match the public eve shape.`);
		let r = n.content.trim();
		return r.length === 0 ? null : {
			content: r,
			role: n.role ?? `system`
		};
	}(e, await n(t)) }), {
		announcements: (e, n) => {
			let r = n?.value;
			return r === void 0 ? e : mergeAnnouncements(e, { [t]: userInstruction(r?.role === `user` ? r.content : void 0, r?.role === `user` ? n?.digest ?? digestOf(r) : ``) });
		},
		system: (e, n) => {
			let r = n?.value;
			return r?.role === `system` && r.content !== `` ? [...e, section(t, r.content, {
				order: SECTION_ORDER.dynamicInstructions,
				part: `own`
			})] : e;
		}
	});
}
function userInstruction(e, t) {
	return {
		initial: ``,
		kind: `context.instruction`,
		render: () => e,
		value: e === void 0 ? `` : t
	};
}
function staticUserInstructions(e, t) {
	if (t !== void 0) {
		let e = t.layers.flatMap((e) => layerUserInstructions.get(e) ?? []);
		if (e.length > 0 || t.layers.some((e) => layerUserInstructions.has(e))) return e;
	}
	return [];
}
const DefinitionsStateKey = DefinitionsStateKey$1;
const readDefinitionsState = (e) => readDefinitionsStateBase(e);
const writeDefinitionsState = (e, t) => writeDefinitionsStateBase(e, t);
const log = createLogger(`definitions`);
const neverAborted = new AbortController().signal;
const EMPTY_OBJECT_DIGEST = digestOf({});
const readDynamicMemos = (e, t) => readDefinitionsState(e).memos?.[t];
const liveSessions = eveGlobal(`eve.cached-slot.live-sessions`, () => /* @__PURE__ */ new Map());
const stepPrepareCache = eveGlobal(`eve.cached-slot.step-prepare-memo`, () => /* @__PURE__ */ new WeakMap());
const stepEvalCache = eveGlobal(`eve.cached-slot.step-slot-memo`, () => /* @__PURE__ */ new WeakMap());
const stepFrameMemo = eveGlobal(`eve.cached-slot.step-frame-memo`, () => /* @__PURE__ */ new WeakMap());
const memoDigestCache = /* @__PURE__ */ new WeakMap();
const entryVersionCache = /* @__PURE__ */ new WeakMap();
const liveOf = (e, t, n) => {
	let r = e.get(SessionIdKey);
	if (!isNonEmptyString(r)) return;
	let i = liveSessionKeyOf(e, r);
	let a = liveSessions.get(i);
	let o = a?.get(t);
	if (a !== void 0 && o !== void 0 && o.digest === n.digest) return touchLiveSession(liveSessions, i, a), o.live;
};
function forgetSessionLive(e) {
	deleteLiveSessionKeys(liveSessions, e), forgetHarnessLive(e);
}
const sessionIdOf = (e) => {
	let t = e.get(SessionIdKey);
	if (!isNonEmptyString(t)) throw Error(`Session ID is unavailable in context.`);
	return t;
};
const dynamicEntriesOf = (e, t) => {
	let n = readDefinitionsState(e).slots;
	if (n === void 0) return [];
	let r = `${t}:`;
	let i = [];
	for (let t in n) {
		if (!t.startsWith(r)) continue;
		let a = n[t];
		i.push({
			id: t,
			live: liveOf(e, t, a),
			slot: a
		});
	}
	return i;
};
const slotsOf = dynamicEntriesOf;
const entryVersions = (e, t) => {
	let n = readDefinitionsState(e).memos?.[t];
	let r = EMPTY_OBJECT_DIGEST;
	if (n !== void 0) {
		let e = memoDigestCache.get(n);
		e === void 0 ? (r = digestOf(n), memoDigestCache.set(n, r)) : r = e;
	}
	return (e) => {
		if (typeof e != `object` || !e) return digestOf({
			memos: r,
			offered: e
		});
		let t = entryVersionCache.get(e);
		if (t !== void 0 && t.memos === r) return t.version;
		let n = t === void 0 ? canonicalJson(e) : t.canonical;
		let i = sha256Base64Url(`{"memos":${JSON.stringify(r)},"offered":${n}}`).slice(0, 22);
		return entryVersionCache.set(e, {
			canonical: n,
			memos: r,
			version: i
		}), i;
	};
};
const connectionEntries = (e) => Array.isArray(e.value) ? e.value : [];
function dynamicConnectionVersions(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { id: n, slot: r } of dynamicEntriesOf(e, `connection`)) {
		let i = entryVersions(e, n);
		for (let e of connectionEntries(r)) typeof e?.name == `string` && !t.has(e.name) && t.set(e.name, i(e));
	}
	return t;
}
function sessionConnectionNames(e) {
	let t = e.get(ConnectionRegistryKey);
	return [.../* @__PURE__ */ new Set([...t?.getStaticConnectionNames?.() ?? t?.getConnectionNames() ?? [], ...function(e) {
		let t = readDefinitionsState(e).slots;
		if (t === void 0) return [];
		let n = [];
		for (let e in t) if (e.startsWith(`connection:`)) for (let r of connectionEntries(t[e])) typeof r?.name == `string` && n.push(r.name);
		return n;
	}(e)])];
}
const authoredEvaluate = (e) => (t) => {
	if (typeof e != `function`) throw Error(`Expected a dynamic evaluator function.`);
	let n = Object.getOwnPropertyDescriptors(t);
	return delete n.abortSignal, delete n.ctx, delete n.history, e(Object.defineProperties({}, n));
};
const requireHistory = (e, t) => {
	if (e === void 0) throw Error(`Dynamic definition "${t}" requires conversation history.`);
	return e;
};
function mergeMemos(e, t, n) {
	if (Object.keys(n).length === 0) return;
	let r = {
		...readDefinitionsState(e).memos?.[t],
		...n
	};
	memoBytes(r) <= 4194304 && mutateDefinitionsState(e, { memos: {
		id: t,
		value: r
	} });
}
function failDynamic(e, t, n, r) {
	if (t === `evaluate`) throw log.error(`Dynamic definition "${e.label}" failed; the turn fails.`, { error: toErrorMessage(r) }), new DefinitionFailedError(e.label, r);
	return log.warn(`Dynamic definition "${e.label}" didn't evaluate for this step.`, { error: toErrorMessage(r) }), n ? {
		digest: n.digest,
		value: n.value
	} : void 0;
}
const evalCacheKey = (e, t) => `${e.mode}:${e.model?.id ?? ``}:${t}`;
function prepareDynamic(e, t, n, r) {
	let i = stepPrepareCache.get(e.where) ?? (stepPrepareCache.set(e.where, /* @__PURE__ */ new Map()), stepPrepareCache.get(e.where));
	let a = evalCacheKey(e, t.id);
	let o = i.get(a);
	if (o) return o;
	let s = (async () => {
		if (e.container.get(SessionIdKey) === void 0) return { kind: `skip` };
		let i = e.container;
		let a = readDefinitionsState(i).slots?.[t.id];
		let o = a ? liveOf(i, t.id, a) : void 0;
		let s = e.mode === `read` && e.model !== void 0 && e.model.id !== effectiveModelId(i) && a?.modelId !== void 0 && a.modelId !== e.model.id;
		let c = a?.live === !0 && o === void 0 && e.where.metadataOnly !== !0;
		if (e.mode === `read` && a !== void 0 && (!c || e.where.metadataOnly) && !s) return {
			kept: o === void 0 ? {
				digest: a.digest,
				value: a.value
			} : {
				digest: a.digest,
				live: o,
				value: a.value
			},
			kind: `reuse`
		};
		if (e.mode === `read` && a === void 0 && !s) return { kind: `skip` };
		let l = s ? `evaluate` : e.mode;
		let u = e.where.signal ?? neverAborted;
		let d = r?.choosesModel === !0;
		let f = (d ? void 0 : e.model ?? await e.getModel())?.id ?? effectiveModelId(i);
		let p = readDefinitionsState(i).discarded ?? [];
		let m = openMemos({
			abortSignal: u,
			afterDeployment: p.includes(t.id),
			kept: readDynamicMemos(i, t.id),
			label: t.label,
			scope: t.id,
			sessionId: i.get(SessionIdKey) ?? ``
		});
		let h;
		let g = Object.defineProperties({
			...function(e, t) {
				let n = stepFrameMemo.get(e.where);
				return n === void 0 && (n = sessionFrameOf(t), stepFrameMemo.set(e.where, n)), {
					...n,
					now: new Date(n.now.getTime())
				};
			}(e, i),
			abortSignal: u,
			ctx: i,
			getSandbox: d ? () => {
				throw Error(`"${t.label}" called ctx.getSandbox() while choosing the model. Choose the model from the session, and read the sandbox in the definitions that use it.`);
			} : e.mode === `read` && !s ? () => {
				throw Error(`"${t.label}" called ctx.getSandbox() while eve rebuilt it in a fresh process, before the step opened its sandbox. eve evaluates it again, with the sandbox, before the next model call.`);
			} : sandboxOf(i),
			history: e.where.history,
			memo: m.memo,
			messages: async () => requireHistory(e.where.history, t.label)
		}, { model: {
			enumerable: !0,
			get() {
				if (d) throw Error(`"${t.label}" read ctx.model while choosing the model. The model field's function runs before the model is chosen.`);
				if (f === void 0) throw Error(`"${t.label}" read ctx.model before the session chose one.`);
				return { id: h = f };
			}
		} });
		try {
			let e = await n(g);
			return {
				...s && { ephemeral: !0 },
				kind: `evaluated`,
				memos: m.used(),
				mode: l,
				...h !== void 0 && { modelId: h },
				prev: a,
				prevLive: o,
				raw: e
			};
		} catch (t) {
			return {
				error: t,
				kind: `failed`,
				memos: m.used(),
				mode: e.mode,
				prev: a
			};
		} finally {
			m.close();
		}
	})();
	return i.set(a, s), s;
}
function evaluateDynamic(e, t, n, r) {
	let i = stepEvalCache.get(e.where) ?? (stepEvalCache.set(e.where, /* @__PURE__ */ new Map()), stepEvalCache.get(e.where));
	let a = evalCacheKey(e, t.id);
	let o = i.get(a);
	if (o) return o;
	let s = (async () => {
		let i = await prepareDynamic(e, t, n, r);
		if (i.kind === `skip`) return;
		if (i.kind === `reuse`) return i.kept;
		if (e.where.signal?.aborted) throw e.where.signal.reason ?? Error(`Step aborted.`);
		let a = e.container;
		if (i.kind === `failed`) return mergeMemos(a, t.id, i.memos), failDynamic(t, i.mode, i.prev, i.error);
		let o;
		try {
			o = r?.finalize ? await r.finalize(i.raw, a) : i.raw;
		} catch (n) {
			if (e.where.signal?.aborted) throw e.where.signal.reason ?? n;
			return mergeMemos(a, t.id, i.memos), failDynamic(t, i.mode, i.prev, n);
		}
		if (e.where.signal?.aborted) throw e.where.signal.reason ?? Error(`Step aborted.`);
		let s = o?.digest === void 0 ? parseJsonValue(o?.value ?? null) : o.value ?? null;
		let c = o?.digest ?? digestOf(s);
		let l = o?.live !== void 0;
		if (i.ephemeral === !0) return mergeMemos(a, t.id, i.memos), l ? {
			digest: c,
			live: o.live,
			value: s
		} : {
			digest: c,
			value: s
		};
		let u = i.prev;
		let d = u?.digest === c;
		let f = l && u !== void 0 && i.prevLive !== void 0;
		let p = readDefinitionsState(a);
		let m = p.discarded ?? [];
		let h = d ? u.since : p.latest[`*`] ?? (u?.since ?? 0) + 1;
		let g = {
			digest: c,
			...l && { live: !0 },
			...i.modelId !== void 0 && { modelId: i.modelId },
			since: h,
			value: s
		};
		let _ = i.memos;
		let v = m.includes(t.id);
		let y = Object.keys(_).length > 0;
		let b = p.memos?.[t.id];
		let x = !d || u?.live !== g.live || u?.modelId !== g.modelId;
		let S = y ? !function(e, t) {
			if (e === void 0) return !1;
			let n = Object.keys(e);
			let r = Object.keys(t);
			if (n.length !== r.length) return !1;
			for (let n of r) if (!Object.hasOwn(e, n) || e[n] !== t[n] && digestOf(e[n]) !== digestOf(t[n])) return !1;
			return !0;
		}(b, _) : b !== void 0;
		(x || S || v) && mutateDefinitionsState(a, {
			...v && { clearDiscardedId: t.id },
			...S && { memos: {
				id: t.id,
				value: y ? _ : void 0
			} },
			...x && { slot: {
				id: t.id,
				record: g
			} }
		});
		let C = a.get(SessionIdKey);
		if (isNonEmptyString(C)) {
			let e = liveSessionKeyOf(a, C);
			if (l) {
				let n = liveSessions.get(e) ?? /* @__PURE__ */ new Map();
				touchLiveSession(liveSessions, e, n), n.set(t.id, {
					digest: c,
					live: o.live
				});
			} else {
				let n = liveSessions.get(e);
				n?.delete(t.id), n?.size === 0 && liveSessions.delete(e);
			}
		}
		return t.install && (!d || l && !f) && await t.install(a), l ? {
			digest: c,
			live: o.live,
			value: s
		} : {
			digest: c,
			value: s
		};
	})();
	return i.set(a, s), s;
}
function dynamicLayer(e, t, n) {
	let load = (r) => evaluateDynamic(r, e, t, n);
	let resolveWith = (r) => async (i, a) => {
		if (!hasNativeAsyncContext) return r(await a(), await load(i), i);
		let o = a();
		return ((r) => prepareDynamic(r, e, t, n))(i).catch(() => {}), r(await o, await load(i), i);
	};
	return {
		id: e.id,
		...e.install && { install: e.install },
		label: e.label,
		...n.announcements && { resolveAnnouncements: resolveWith(n.announcements) },
		...n.model && { resolveModel: async (e, t) => e.where.model?.purpose === `compaction` ? t() : n.model(t, await load(e), e) },
		...n.system && { resolveSystem: resolveWith(n.system) },
		...n.tools && { resolveTools: resolveWith(n.tools) }
	};
}
async function runEffects(e, t, n) {
	if (!t.written.length) return;
	let r = n ?? await sessionHarness(e);
	let i = readDefinitionsState(e);
	let a = { ...i.latest };
	let o = i.at;
	for (let { event: e, position: n, progress: r } of t.written) if (a[e.type] = n.line, !r && (a[`*`] = n.line, o = e.meta?.at ?? o, e.type === `context.started` || e.type === `context.settled`)) {
		let t = e.data.kind ?? ``;
		(e.type === `context.started` || e.data.outcome === `completed`) && (a[`${e.type}:${t}`] = n.line);
	}
	writeDefinitionsState(e, bindOpeningCancel({
		...i,
		...o !== void 0 && { at: o },
		latest: a
	}, t.written));
	let cancelBeforeTurn;
	let s = [...r.layers].reverse();
	let c = s.filter(isCompiledHookLayer);
	if (c.length > 0) {
		let n = e.get(AgentIdentityKey);
		let r = e.get(ChannelDeliveryKey);
		let resolveKind = () => {
			let t = e.get(ChannelKey);
			return e.get(ChannelInstrumentationKey)?.kind ?? r?.channelKind ?? (t ? getAdapterKind(t) : void 0) ?? `api`;
		};
		let i = e.get(SessionAgentKey);
		let a = {
			agent: {
				id: n?.id ?? i?.id ?? ``,
				name: n?.name ?? i?.name ?? ``
			},
			auth: e.get(AuthKey),
			base: buildCallbackContext(),
			...t.cancelBeforeTurn && { cancelBeforeTurn: (e) => cancelBeforeTurn ??= () => t.cancelBeforeTurn(e) },
			get channelKind() {
				return resolveKind();
			},
			get channelName() {
				return r?.channelName ?? resolveKind();
			},
			ctx: e,
			onEmitData: (t) => {
				let n = e.get(PendingDataPublicationsKey) ?? [];
				n.push(...t), e.setVirtualContext(PendingDataPublicationsKey, n);
			},
			signal: t.abortSignal,
			written: t.written
		};
		for (let e of c) await withUsageInEffect(() => runHookLayer(e, a));
	}
	settleHookCommands(e, s, t), cancelBeforeTurn?.();
}
async function restoreStack(e, t = {}) {
	let n = t.harness ?? await sessionHarness(e);
	let r = e.get(HistoryStateKey) ?? {};
	let i = staticUserInstructions(e, n).filter(({ key: e }) => r.announcements?.[e] === void 0);
	if (i.length > 0) {
		let n = new Set((t.conversation ?? []).flatMap((e) => e.role === `user` ? typeof e.content == `string` ? [e.content] : Array.isArray(e.content) ? e.content.flatMap((e) => e.type === `text` ? [e.text] : []) : [] : []));
		let a = { ...r.announcements };
		let o = { ...r.messages };
		let s = !1;
		for (let { content: e, key: t } of i) n.has(e) && (a[t] = digestOf(e), o[t] = announcementDigest(`context.instruction`, e), s = !0);
		s && e.set(HistoryStateKey, {
			...r,
			announcements: a,
			messages: o
		});
	}
	await withDefinitionsStateBatch(e, async () => {
		let r = readDefinitionsState(e);
		let i = invalidateHarnessCaches(e, n, t.revision ?? r.revision);
		let a = t.revision !== void 0 && t.revision !== r.revision;
		if (a) {
			let { memos: n, ...i } = r;
			let a = r.revision !== void 0 && n && Object.keys(n).length > 0;
			r.revision !== void 0 && log.info(`The session moved to another deployment; its memos run again.`), r = {
				...a ? i : r,
				...a && { discarded: Object.keys(n) },
				revision: t.revision
			}, writeDefinitionsState(e, r);
		}
		let o = globalThis.process?.env;
		let s = o?.NODE_ENV !== `production` && o?.EVE_DEFINITIONS_COLD === `1`;
		let c = e.get(SessionIdKey);
		(i || a || s) && isNonEmptyString(c) && forgetSessionLive(c);
		let l = new Set(n.layers.flatMap((e) => e.id ? [e.id] : []));
		if (r.slots) {
			let t = Object.fromEntries(Object.entries(r.slots).filter(([e]) => l.has(e)));
			Object.keys(t).length !== Object.keys(r.slots).length && writeDefinitionsState(e, {
				...r,
				slots: t
			});
		}
		if (t.restoreLive === !1) return;
		let u = new AbortController();
		let d = t.abortSignal === void 0 ? u.signal : AbortSignal.any([t.abortSignal, u.signal]);
		let f = {
			history: t.conversation,
			signal: d
		};
		await chooseModel(n, e, {
			container: e,
			mode: `read`,
			where: f
		});
		let p = harnessStepDraft(n, {
			container: e,
			mode: `read`,
			where: f
		});
		if (hasNativeAsyncContext) try {
			await Promise.all([
				p.tools(),
				p.system(),
				p.announcements()
			]);
		} catch (e) {
			throw u.abort(e), e;
		}
		else await p.tools(), await p.system(), await p.announcements();
	});
}
async function installStack(e, t) {
	let n = [...new Set([...(t ?? await sessionHarness(e)).layers].reverse().flatMap((e) => e.install === void 0 ? [] : [e.install]))];
	if (hasNativeAsyncContext && n.length > 1) {
		let t = await Promise.allSettled(n.map(async (t) => await t(e)));
		for (let e of t) if (e.status === `rejected`) throw e.reason;
	} else for (let t of n) await t(e);
}
const mergeNamed = (e, t) => (n, r) => {
	let i = new Map(n);
	for (let [n, a] of r) {
		let r = i.get(n);
		r ? (t || a.source !== void 0) && log.error(`${e} "${n}" from "${a.source ?? ``}" collides with the one from "${r.source ?? ``}"; the first keeps it.`) : i.set(n, a);
	}
	return i;
};
const mergeToolEntries = mergeNamed(`Tool`, !0);
const mergeSkills = mergeNamed(`Skill`, !1);
const mergeAnnouncements = (e, t) => {
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) e in n ? log.error(`Two definitions make the announcement "${e}"; the first keeps it.`) : n[e] = r;
	return n;
};
const TOOL_SLUG_PATTERN = /^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/;
const SKILL_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
const CONNECTION_SLUG_PATTERN = /^[a-z][a-z0-9-]{0,63}$/;
function namedEntries(e, t, n) {
	let fail = (t) => {
		throw Error(`The defineDynamic() in "${e.logicalPath}" ${t}`);
	};
	if (t == null) return [];
	let r = e.extensionNamespace === void 0 ? `` : `${e.extensionNamespace}__`;
	let i = n.is(t);
	return !i && (typeof t != `object` || Array.isArray(t)) && fail(`must return ${n.made}, a map of ${n.made} values, or null.`), (i ? [[e.slug, t]] : Object.entries(t)).map(([e, t]) => {
		n.is(t) || fail(`returned "${e}" without ${n.made}.`), !i && !n.pattern.test(e) && fail(`returned illegal ${n.noun} name "${e}". ${n.rule}`);
		let a = i ? e : `${r}${e}`;
		n.qualifiedPattern !== void 0 && !n.qualifiedPattern.test(a) && fail(`returned illegal ${n.noun} name "${a}". ${n.rule}`);
		let o = eveNamespaceReservation(a);
		return o !== void 0 && fail(`returned the reserved ${n.noun} name "${a}". ${o}; rename it.`), {
			entry: t,
			name: a
		};
	});
}
export { AGENT_WORKFLOW_RETENTION_VALUES, AGENT_WORKFLOW_VM_VALUES, CONNECTION_SLUG_PATTERN, DefinitionsStateKey, INSTRUCTIONS_BRAND, SKILL_NAME_PATTERN, TOOL_SLUG_PATTERN, assertHookForm, assertNoOwnTaskIdInput, authoredEvaluate, createWorkspaceHarness, dynamicConnectionVersions, dynamicInstructionsLayer, dynamicLayer, entryVersions, evaluateDynamic, forgetSessionLive, hookLayer, installStack, instructionsLayerFor, isDynamicModelDefinition, mergeSkills, mergeToolEntries, namedEntries, normalizeAgentPromptCache, normalizeExperimentalCacheAwareWaits, readDefinitionsState, readDynamicMemos, renderInstructionsBlock, requireHistory, restoreStack, runEffects, selectDeliveryPayloads, sessionAgent, sessionConnectionNames, sessionHarness, sessionIdOf, slotsOf };
