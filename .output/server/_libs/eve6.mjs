import { resolveKey } from "./eve2.mjs";
import { LocalDevRequestKey } from "./eve4.mjs";
import { eveGlobal } from "./eve.mjs";
import { nodeBuiltin } from "./eve5.mjs";
var ContextContainer = class {
	_durableValues = /* @__PURE__ */ new Map();
	_virtualValues = /* @__PURE__ */ new Map();
	constructor(e) {
		let t = e !== void 0 && Object.hasOwn(e, `localDevRequest`) ? e.localDevRequest : contextStorage.getStore()?.localDevRequest;
		t !== void 0 && this._durableValues.set(LocalDevRequestKey.name, t);
	}
	get localDevRequest() {
		return this.get(LocalDevRequestKey);
	}
	get(e) {
		return this._virtualValues.has(e.name) ? this._virtualValues.get(e.name) : this._durableValues.get(e.name);
	}
	require(e) {
		if (!this.has(e)) throw Error(`Context key "${e.name}" is not set.`);
		return this.get(e);
	}
	has(e) {
		return this._virtualValues.has(e.name) || this._durableValues.has(e.name);
	}
	set(e, t) {
		let n = typeof t == `function` ? t(this.get(e)) : t;
		return this._durableValues.set(e.name, n), n;
	}
	ensure(e, t) {
		return this.has(e) ? this.require(e) : this.set(e, t());
	}
	delete(e) {
		let t = this._durableValues.delete(e.name);
		let n = this._virtualValues.delete(e.name);
		return t || n;
	}
	clearVirtualContext() {
		this._virtualValues.clear();
	}
	setVirtualContext(e, t) {
		this._virtualValues.set(e.name, t);
	}
	*entries() {
		for (let [e, t] of this._durableValues) {
			let n = resolveKey(e);
			n !== void 0 && (yield [n, t]);
		}
	}
};
const PARENT_CONTEXT = Symbol.for(`eve.parent-context`);
function parentContextOf(e) {
	if (!(PARENT_CONTEXT in e)) return;
	let t = e[PARENT_CONTEXT];
	return t === void 0 || t === e ? void 0 : t;
}
function rootContextOf(e) {
	let t = e;
	for (;;) {
		let e = parentContextOf(t);
		if (e === void 0) return t;
		t = e;
	}
}
function attachParentContext(e, t) {
	return Object.defineProperty(e, PARENT_CONTEXT, {
		enumerable: !1,
		value: t
	}), e;
}
function abortReasonOf(e) {
	return e.reason ?? new DOMException(`Aborted`, `AbortError`);
}
function createFallbackScopeStorage() {
	let e = [];
	let t = [];
	let n = 0;
	let r = !1;
	let hasPending = () => e.some((e) => e.pending);
	let wakeNext = () => {
		r || t.length === 0 || hasPending() || (r = !0, queueMicrotask(() => {
			r = !1, hasPending() || t.shift()?.wake();
		}));
	};
	let enqueueWaiter = (e, n) => new Promise((r, i) => {
		let a = {
			priority: e,
			wake() {
				n?.removeEventListener(`abort`, onAbort), r();
			}
		};
		let onAbort = () => {
			let e = t.indexOf(a);
			e !== -1 && t.splice(e, 1), i(abortReasonOf(n));
		};
		if (n !== void 0) {
			if (n.aborted) {
				i(abortReasonOf(n));
				return;
			}
			n.addEventListener(`abort`, onAbort, { once: !0 });
		}
		if (e === `foreground`) {
			let e = t.length;
			for (let n = 0; n < t.length; n += 1) if (t[n].priority === `background`) {
				e = n;
				break;
			}
			t.splice(e, 0, a);
		} else t.push(a);
	});
	let popFrame = (t) => {
		t.active = !1, t.pending = !1;
		let n = e.lastIndexOf(t);
		n !== -1 && e.splice(n, 1), wakeNext();
	};
	return {
		getStore: () => e.at(-1)?.store,
		run(t, r) {
			if (e.some((e) => e.pending && function(e, t) {
				if (e?.context !== void 0 && t?.context !== void 0 && (typeof e.context == `object` && e.context !== null ? rootContextOf(e.context) : e.context) !== (typeof t.context == `object` && t.context !== null ? rootContextOf(t.context) : t.context)) return !0;
				if (e?.values !== void 0 && t?.values !== void 0) {
					for (let [n, r] of e.values) if (t.values.has(n) && t.values.get(n) !== r) return !0;
				}
				return !1;
			}(t, e.store))) throw Error(`Concurrent async context scopes require native AsyncLocalStorage or TC39 AsyncContext.`);
			let i = {
				active: !0,
				id: n += 1,
				pending: !1,
				store: t
			};
			e.push(i);
			try {
				let e = r();
				return i.pending = e instanceof Promise, i.pending ? e.finally(() => popFrame(i)) : e;
			} finally {
				i.pending || popFrame(i);
			}
		},
		async runExclusive(t, r) {
			let i = r?.priority ?? `foreground`;
			let a = r?.signal;
			if (a?.aborted) throw abortReasonOf(a);
			for (; hasPending();) if (await enqueueWaiter(i, a), a?.aborted) throw wakeNext(), abortReasonOf(a);
			let o = {
				active: !0,
				id: n += 1,
				pending: !0,
				priority: i,
				store: {}
			};
			e.push(o);
			try {
				return await t();
			} finally {
				popFrame(o);
			}
		},
		suspend(t, n) {
			if (e.length === 0 || n !== void 0 && !e.some((e) => e.store === n || typeof e.store == `object` && e.store !== null && `context` in e.store && e.store.context === n)) return t();
			let r = e.splice(0, e.length);
			let i = r.find((e) => e.priority !== void 0)?.priority ?? `foreground`;
			let restore = () => {
				for (let t of r) t.active && e.push(t);
				wakeNext();
			};
			let a = !1;
			try {
				let e = t();
				return (a = e instanceof Promise) ? (wakeNext(), (async () => {
					try {
						return await e;
					} finally {
						for (; r.some((e) => e.active) && hasPending();) await enqueueWaiter(i, void 0);
						restore();
					}
				})()) : e;
			} finally {
				a || restore();
			}
		}
	};
}
const hasNativeAsyncContext = (() => {
	let e = globalThis;
	return (e.AsyncLocalStorage ?? nodeBuiltin(`node:async_hooks`)?.AsyncLocalStorage) !== void 0 || e.AsyncContext !== void 0;
})();
const storage = eveGlobal(`eve.context-storage`, () => function() {
	let e = globalThis;
	let t = e.AsyncLocalStorage ?? nodeBuiltin(`node:async_hooks`)?.AsyncLocalStorage;
	if (t !== void 0) return new t();
	if (e.AsyncContext !== void 0) {
		let t = new e.AsyncContext.Variable();
		return {
			getStore: () => t.get(),
			run: (e, n) => t.run(e, n)
		};
	}
	return createFallbackScopeStorage();
}());
const contextStorage = {
	getStore: () => storage.getStore()?.context,
	run: (e, t) => {
		let n = storage.getStore();
		return storage.run(n?.values === void 0 ? { context: e } : {
			context: e,
			values: n.values
		}, t);
	}
};
function contextScopeValue(e) {
	return storage.getStore()?.values?.get(e);
}
function withContextScopeValue(e, t, n) {
	let r = storage.getStore();
	let i = new Map(r?.values);
	return i.set(e, t), storage.run({
		context: r?.context,
		values: i
	}, n);
}
function activeAlsContext() {
	return contextStorage.getStore();
}
function readActiveContextKey(e) {
	return contextStorage.getStore()?.get(e);
}
function updateActiveVirtualContext(e, t) {
	let n = contextStorage.getStore();
	n !== void 0 && n.setVirtualContext(e, t(n.get(e)));
}
function loadContext() {
	let e = contextStorage.getStore();
	if (e === void 0) throw Error(`No active eve context. Call this function only from code eve runs, such as tools, hooks, channel handlers, and model callbacks.`);
	return e;
}
export { ContextContainer, activeAlsContext, attachParentContext, contextScopeValue, contextStorage, hasNativeAsyncContext, loadContext, parentContextOf, readActiveContextKey, rootContextOf, updateActiveVirtualContext, withContextScopeValue };
