import { contextScopeValue, withContextScopeValue } from "./eve6.mjs";
import { createLogger } from "./eve18.mjs";
import { utf8ByteLength } from "./eve43.mjs";
import { sha256Base64Url } from "./eve59.mjs";
import { canonicalJson, memoBytes } from "./eve64.mjs";
const log = createLogger(`definitions.memos`);
const RUNNING_GLOBAL_KEY = Symbol.for(`eve.reactions.memo-running`);
const memoByteSizeCache = /* @__PURE__ */ new WeakMap();
function cachedMemoBytes(e) {
	if (typeof e != `object` || !e) return memoBytes(e);
	let t = memoByteSizeCache.get(e);
	if (t !== void 0) return t;
	let n = memoBytes(e);
	return memoByteSizeCache.set(e, n), n;
}
function cloneJsonValue(e) {
	return typeof e == `object` && e ? structuredClone(e) : e;
}
function openMemos(e) {
	let t = {};
	let n = {};
	let r = /* @__PURE__ */ new Set();
	let i = 0;
	let a = !1;
	let use = (t, r, a = cachedMemoBytes(r)) => {
		if ((i += t.length + 5 + a) > 4194304) throw Error(`"${e.label}": ctx.memo (key ${t}) brought this evaluation's memos to ${Math.ceil(i / 1024)} KB of JSON; one definition or hook keeps at most 4 MB, and every step of the session carries it. Memo once per collection rather than once per row or user-supplied value, and keep IDs rather than whole records.`);
		n[t] = r;
	};
	return {
		close: () => void (a = !0),
		memo: (async (n, i) => {
			if (contextScopeValue(RUNNING_GLOBAL_KEY) === t) throw Error(`"${e.label}" called ctx.memo inside a memo. Memos don't nest: call ctx.memo from the definition, and pass what the inner one needs from outside.`);
			if (a) throw Error(`"${e.label}" called ctx.memo after its evaluation settled. Await every ctx.memo before the function returns.`);
			let o = toJson(n ?? null, `"${e.label}": ctx.memo key`, !0);
			let s = canonicalJson(o);
			let c = utf8ByteLength(s);
			if (c > 65536) throw Error(`"${e.label}": ctx.memo received a ${Math.ceil(c / 1024)} KB key; a key is at most 64 KB. Key on an ID, such as a tenant or turn ID.`);
			let l = sha256Base64Url(s).slice(0, 22);
			if (r.has(l)) throw Error(`"${e.label}" called ctx.memo twice with the same key (${l}) in one evaluation. Give each memo a distinct key, such as ["tables", ctx.session.id] and ["flags", ctx.turn?.id ?? null].`);
			r.add(l);
			let u = e.kept?.[l];
			if (u !== void 0) return use(l, u), cloneJsonValue(u);
			if (e.restoring !== void 0) throw Error(`"${e.label}": ${e.restoring} (memo key ${l}).`);
			let d = Date.now();
			let f = toJson(await withContextScopeValue(RUNNING_GLOBAL_KEY, t, () => i({
				abortSignal: e.abortSignal,
				idempotencyKey: `${e.sessionId}:${e.scope}:memo:${l}`
			})) ?? null, `"${e.label}": ctx.memo (key ${l}) returned`);
			let p = cachedMemoBytes(f);
			if (p > 1048576) throw Error(`"${e.label}": ctx.memo (key ${l}) returned ${Math.ceil(p / 1024)} KB of JSON; a memo result is at most 1 MB. Keep IDs or summaries rather than whole records.`);
			return use(l, f, p), log.debug(`Ran a memo`, {
				durationMs: Date.now() - d,
				file: e.label,
				key: l,
				reason: e.afterDeployment === !0 ? `deployment change` : `new key`
			}), cloneJsonValue(f);
		}),
		used: () => n
	};
}
function toJson(e, t, n = !1) {
	let fail = (e, n) => Error(`${t} ${e} at ${n}. Memo keys and results must be JSON: return plain data, and build tools, clients, or dates from it outside the memo.`);
	let visit = (e, r) => {
		if (e === null || typeof e == `string` || typeof e == `boolean`) return e;
		if (typeof e == `number`) {
			if (Number.isFinite(e)) return e;
			throw fail(String(e), r);
		}
		if (typeof e != `object`) throw fail(typeof e, r);
		if (Array.isArray(e)) return e.map((e, t) => {
			if (e === void 0) throw fail(`undefined`, `${r}[${t}]`);
			return visit(e, `${r}[${t}]`);
		});
		let i = Object.getPrototypeOf(e);
		if (i !== Object.prototype && i !== null) throw fail(e.constructor?.name ?? `object`, r);
		let a = {};
		for (let [i, o] of Object.entries(e)) {
			let e = /^[A-Za-z_$][\w$]*$/.test(i) ? `${r}.${i}` : `${r}[${JSON.stringify(i)}]`;
			if (o === void 0) {
				if (!n) continue;
				throw Error(`${t} has undefined at ${e}, which would share a memo with a key that leaves it out. Pass null for a missing value, such as \`tenantId ?? null\`.`);
			}
			a[i] = visit(o, e);
		}
		return a;
	};
	return visit(e, `$`);
}
export { openMemos };
