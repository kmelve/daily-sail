import { sandboxConnectionPooling } from "./eve216.mjs";
import { toErrorMessage } from "./eve50.mjs";
var SandboxConnectionPool = class {
	#e = /* @__PURE__ */ new Map();
	#t;
	#n;
	#r;
	#i = /* @__PURE__ */ new WeakMap();
	#a = 0;
	constructor(e = {}) {
		this.#t = e.idleMs ?? 6e4, this.#n = e.maxIdleConnections ?? 64, this.#r = e.now ?? (() => Date.now());
	}
	get size() {
		return this.#e.size;
	}
	reopen(e) {
		let t = this.#s(e);
		let n = this.#e.get(t);
		if (n !== void 0) {
			if (n.expiresAt <= this.#r() || n.pooling.isReusable?.() === !1) this.#e.delete(t);
			else return this.#o(t, n.pooling), n.pooling.reopen();
		}
	}
	remember(e, t) {
		let n = sandboxConnectionPooling(t);
		n !== void 0 && n.isReusable?.() !== !1 && this.#o(this.#s(e), n);
	}
	touch(e) {
		let t = this.#s(e);
		let n = this.#e.get(t);
		n !== void 0 && (n.pooling.isReusable?.() === !1 ? this.#e.delete(t) : this.#o(t, n.pooling));
	}
	discardSession(e) {
		let t = this.#i.get(e.provider);
		if (t === void 0) return;
		let n = `${t}\0${e.ownerNodeId}\0${e.sessionId}\0`;
		for (let e of this.#e.keys()) e.startsWith(n) && this.#e.delete(e);
	}
	clear() {
		this.#e.clear();
	}
	#o(e, t) {
		for (this.#e.delete(e), this.#e.set(e, {
			expiresAt: this.#r() + this.#t,
			pooling: t
		}); this.#e.size > this.#n;) {
			let e = this.#e.keys().next().value;
			if (e === void 0) break;
			this.#e.delete(e);
		}
	}
	#s(e) {
		return [
			this.#c(e.provider),
			e.ownerNodeId,
			e.sessionId,
			e.authScope,
			e.persisted.providerName,
			String(e.persisted.stateProtocolVersion),
			e.persisted.generation,
			JSON.stringify(e.persisted.state)
		].join(`\0`);
	}
	#c(e) {
		let t = this.#i.get(e);
		return t === void 0 && (t = this.#a++, this.#i.set(e, t)), t;
	}
};
const sandboxConnectionPool = new SandboxConnectionPool();
const activeSandboxConnections = /* @__PURE__ */ new Map();
function createKey(e) {
	return `${e.providerName}\0${e.sessionId}`;
}
function trackActiveSandboxConnection(e) {
	activeSandboxConnections.set(createKey(e), e.connection);
}
function untrackActiveSandboxConnection(e) {
	let t = createKey(e);
	(e.connection === void 0 || activeSandboxConnections.get(t) === e.connection) && activeSandboxConnections.delete(t);
}
async function shutdownActiveSandboxConnections(e) {
	sandboxConnectionPool.clear();
	let t = [...activeSandboxConnections.entries()];
	activeSandboxConnections.clear();
	let n = await Promise.allSettled(t.map(([, e]) => e.stop()));
	for (let [r, i] of n.entries()) if (i.status === `rejected`) {
		let n = t[r];
		e?.log?.(`failed to shut down sandbox "${n?.[0] ?? `unknown`}": ${toErrorMessage(i.reason)}`);
	}
}
export { sandboxConnectionPool, shutdownActiveSandboxConnections, trackActiveSandboxConnection, untrackActiveSandboxConnection };
