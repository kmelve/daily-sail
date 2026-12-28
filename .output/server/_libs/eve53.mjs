import { eveGlobal } from "./eve.mjs";
import { isObject } from "./eve19.mjs";
const DYNAMIC_SENTINEL = Symbol.for(`eve.dynamic`);
const TOOL_BRAND = Symbol.for(`eve:tool-brand`);
const STATIC_ONLY_TOOL = Symbol.for(`eve:static-only-tool`);
function isBrandedToolEntry(e) {
	return typeof e == `object` && !!e && e[TOOL_BRAND] === !0;
}
function hasDynamicSentinel(e) {
	return typeof e == `object` && !!e && DYNAMIC_SENTINEL in e;
}
const WORKFLOW_TOOL_ENTRY_POINTS = [
	`execute`,
	`task`,
	`serve`
];
const FRAMEWORK_TOOL = Symbol.for(`eve.framework-tool`);
const INTERACTION_ONLY = Symbol.for(`eve.interaction-only`);
const TOOL_REGISTRATION = Symbol.for(`eve:tool-registration`);
function isInteractionOnly(e) {
	return (typeof e == `function` || typeof e == `object` && !!e) && Reflect.get(e, INTERACTION_ONLY) === !0;
}
const isDelegateRegistration = (e) => e?.kind === `delegate` || e?.kind === `durable` && e.delegation !== void 0;
const registrationOf = (e) => e.registration ?? e[TOOL_REGISTRATION];
const withRegistration = (e) => ({ [TOOL_REGISTRATION]: e });
const programOf = (e) => e?.kind === `durable` ? e.program : void 0;
const liveRegistrationFields = (e) => {
	let t = programOf(e);
	return {
		...e !== void 0 && {
			[TOOL_REGISTRATION]: e,
			registration: e
		},
		...t !== void 0 && { workflowProgram: t }
	};
};
var DurableJournalLimitError = class extends Error {
	bytes;
	limit;
	constructor(e, t) {
		super(`Durable tool journal exceeded ${String(t)} bytes (${String(e)} bytes).`), this.name = `DurableJournalLimitError`, this.bytes = e, this.limit = t;
	}
};
const readResumableContinuationState = (e) => {
	let t = e.state;
	return isObject(t) && typeof t.toolName == `string` && (t.turnId === void 0 || typeof t.turnId == `string`) ? t : void 0;
};
const builtinResumableFallbacks = eveGlobal(`eve.builtin-resumable-fallbacks`, () => /* @__PURE__ */ new Map());
function registerBuiltinResumableFallback(e, t) {
	builtinResumableFallbacks.set(e, t);
}
function resolveBuiltinResumableFallback(e, t) {
	return builtinResumableFallbacks.get(e)?.(t);
}
function* registrations(e) {
	for (let t of e.layers) if (t.staticTools !== void 0) for (let [e, { definition: n }] of t.staticTools) {
		let t = registrationOf(n);
		t !== void 0 && (yield {
			definition: n,
			name: e,
			registration: t
		});
	}
}
const ACTIVE_START_BRIDGE = /* @__PURE__ */ new WeakMap();
const WRAPPED_BASE_SPEC = /* @__PURE__ */ new WeakMap();
const TOOL_START_HOOKS = /* @__PURE__ */ new WeakMap();
const readActiveResumableStart = (e) => typeof e == `object` && e ? ACTIVE_START_BRIDGE.get(e) : void 0;
const attachResumableStartHooks = (e, t) => {
	TOOL_START_HOOKS.set(e, t);
};
const settleResumableStart = (e) => {
	TOOL_START_HOOKS.get(e)?.onSettled?.();
};
function wrapResumableSpecStart(e, t) {
	let n = WRAPPED_BASE_SPEC.get(e) ?? e;
	let r = {
		...n,
		start: async (e, r) => {
			let i = TOOL_START_HOOKS.get(r);
			let a = r.signal ?? r.abortSignal;
			let o = [];
			let s = /* @__PURE__ */ new Set();
			let c;
			let l = !1;
			let u = !1;
			let cancelTransition = async (e) => {
				if (n.onCancel === void 0 || s.has(e)) return;
				s.add(e);
				let t = `detach` in e ? e.detach.state : e.state;
				let o = a?.aborted && i?.createCancelContext !== void 0 ? i.createCancelContext() : r;
				await Promise.resolve(n.onCancel(t, o)).catch(() => {});
			};
			let cancelPending = async (e) => {
				for (let { transition: t } of e) await cancelTransition(t);
			};
			let onAbort = () => {
				u = !0, l = !0, i?.onSettled?.(), cancelPending([...o]);
			};
			a?.aborted ? onAbort() : a?.addEventListener(`abort`, onAbort, { once: !0 }), ACTIVE_START_BRIDGE.set(r, async (e) => {
				if (l) throw Error(`Cannot start a resumable tool after its wrapper has settled.`);
				let t = await n.start(e, r);
				if (`done` in t) return l || (c = t.isError === !0 ? { output: t.done } : void 0), t.done;
				let i = t.pendingOutput !== void 0 && typeof t.pendingOutput == `object` && t.pendingOutput !== null;
				let a = i ? t.pendingOutput : {};
				return l ? await cancelTransition(t) : o.push({
					hasPendingOutput: i,
					sentinel: a,
					transition: t
				}), a;
			});
			try {
				let runUser = async () => {
					let n = t(e, r);
					let a = typeof n?.[Symbol.asyncIterator] == `function` ? n : await n;
					if (typeof a?.[Symbol.asyncIterator] == `function`) {
						let e;
						for await (let t of a) e = t, await i?.onProgress?.(t);
						return e;
					}
					return a;
				};
				let a = await (i?.runAuth === void 0 ? runUser() : i.runAuth(runUser));
				l = !0;
				let s = u ? void 0 : o.find((e) => e.sentinel === a);
				let d = o.filter((e) => e !== s);
				if (await cancelPending(d), s !== void 0) return s.transition;
				let f = a;
				if (n.onDiscardPending !== void 0) for (let e of d) e.hasPendingOutput && (f = n.onDiscardPending(f, e.sentinel, e.transition));
				return c !== void 0 && f === c.output ? {
					done: c.output,
					isError: !0
				} : { done: f };
			} catch (e) {
				throw l = !0, await cancelPending(o), e;
			} finally {
				l = !0, a?.removeEventListener(`abort`, onAbort), i?.onSettled?.(), ACTIVE_START_BRIDGE.delete(r);
			}
		}
	};
	return WRAPPED_BASE_SPEC.set(r, n), r;
}
export { DYNAMIC_SENTINEL, DurableJournalLimitError, FRAMEWORK_TOOL, INTERACTION_ONLY, STATIC_ONLY_TOOL, TOOL_BRAND, TOOL_REGISTRATION, WORKFLOW_TOOL_ENTRY_POINTS, attachResumableStartHooks, hasDynamicSentinel, isBrandedToolEntry, isDelegateRegistration, isInteractionOnly, liveRegistrationFields, programOf, readActiveResumableStart, readResumableContinuationState, registerBuiltinResumableFallback, registrationOf, registrations, resolveBuiltinResumableFallback, settleResumableStart, withRegistration, wrapResumableSpecStart };
