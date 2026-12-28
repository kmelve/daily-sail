import { emptyPreviews } from "./eve16.mjs";
const globals = globalThis.__eve_globals__ ??= /* @__PURE__ */ new Map();
const SESSION_VIEW_KEY = `eve.session-view-registry.v1`;
const snapshots = globals.get(SESSION_VIEW_KEY) ?? /* @__PURE__ */ new WeakMap();
globals.set(SESSION_VIEW_KEY, snapshots);
const immutableRows = /* @__PURE__ */ new WeakMap();
const EMPTY_TABLE = Object.freeze({});
const EMPTY_LIST = Object.freeze([]);
function immutable(e) {
	if (typeof e != `object` || !e) return e;
	let t = immutableRows.get(e);
	if (t !== void 0) return t;
	let n = structuredClone(e);
	let r = [n];
	let i = /* @__PURE__ */ new Set();
	for (; r.length > 0;) {
		let e = r.pop();
		if (!i.has(e)) {
			i.add(e);
			for (let t of Object.values(e)) typeof t == `object` && t && r.push(t);
			Object.freeze(e);
		}
	}
	return immutableRows.set(e, n), immutableRows.set(n, n), n;
}
function table(e) {
	let t;
	for (let n in e) {
		if (!Object.hasOwn(e, n)) continue;
		let r = immutable(e[n]);
		t ??= {}, n === `__proto__` ? Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			value: r,
			writable: !0
		}) : t[n] = r;
	}
	return t === void 0 ? EMPTY_TABLE : Object.freeze(t);
}
function snapshotOf(e, t = emptyPreviews(), n = EMPTY_LIST) {
	let r = Object.freeze({});
	return snapshots.set(r, {
		tables: Object.freeze({
			position: e.position,
			session: immutable(e.session),
			calls: table(e.calls),
			changes: table(e.changes),
			children: table(e.children),
			data: e.data?.length ? immutable(e.data) : EMPTY_LIST,
			deliveries: table(e.deliveries),
			interactions: table(e.interactions),
			parts: table(e.parts),
			responses: table(e.responses),
			runs: table(e.runs),
			tasks: table(e.tasks),
			turns: table(e.turns),
			usage: immutable(e.usage),
			selection: immutable(e.selection)
		}),
		previews: Object.freeze({
			calls: table(t.calls),
			parts: table(t.parts)
		}),
		pending: n.length ? immutable(n) : EMPTY_LIST
	}), r;
}
function snapshotState(e) {
	let t = snapshots.get(e);
	if (t === void 0) throw TypeError(`Invalid SessionView. Use emptySessionView() or a snapshot supplied by eve.`);
	return t;
}
function sessionTables(e) {
	return snapshotState(e).tables;
}
function latestTurn(e, t) {
	let n = e.session.latestTurnId;
	let r = n === void 0 ? void 0 : e.turns[n];
	return r === void 0 ? null : {
		id: r.turnId,
		input: turnInput(e, r),
		...r.metadata !== void 0 && { metadata: r.metadata },
		...t !== void 0 && r.status !== `settled` && { outputSchema: t },
		status: r.status
	};
}
function turnInput(e, t) {
	let n = `deliveryId` in t.cause ? t.cause.deliveryId : void 0;
	return Object.values(e.deliveries).filter((e) => e.turnId === t.turnId && e.parts !== void 0 && (e.deliveryId === n || e.introducedAt < t.introducedAt)).sort((e, t) => e.introducedAt - t.introducedAt).flatMap((e) => e.parts ?? []);
}
export { latestTurn, sessionTables, snapshotOf };
