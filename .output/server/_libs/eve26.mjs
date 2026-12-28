function snapshotValue(e) {
	return Array.isArray(e) ? e.map((e) => snapshotValue(e)) : isPlainObject(e) ? objectLike(e, Object.keys(e).map((t) => [t, snapshotValue(e[t])])) : e;
}
const deeplyFrozen = /* @__PURE__ */ new WeakSet();
const deeplyFrozenData = /* @__PURE__ */ new WeakSet();
const DYNAMIC_ENTRY = Symbol();
function isDeeplyFrozen(e) {
	return frozenNodeCount(e, 0, deeplyFrozen, !0) !== -1;
}
function isDeeplyFrozenData(e) {
	return frozenNodeCount(e, 0, deeplyFrozenData, !1) !== -1;
}
function markDeeplyFrozen(e) {
	return !deeplyFrozen.has(e) && (deeplyFrozen.add(e), !0);
}
function staticProperty(e, t) {
	let n = Object.getOwnPropertyDescriptor(e, t);
	return n === void 0 ? t in e ? DYNAMIC_ENTRY : void 0 : `value` in n ? n.value : DYNAMIC_ENTRY;
}
function frozenNodeCount(e, t, n, r) {
	if (e === null || typeof e != `object` && typeof e != `function`) return 0;
	if (!Array.isArray(e) && !isPlainObject(e)) return r ? 0 : -1;
	if (n.has(e)) return 1;
	if (!Object.isFrozen(e) || !r && `toJSON` in e) return -1;
	let i = 1;
	if (Array.isArray(e)) for (let a = 0; a < e.length; a++) {
		let o = r ? e[a] : staticProperty(e, a);
		if (o === DYNAMIC_ENTRY) return -1;
		let s = frozenNodeCount(o, t + 1, n, r);
		if (s === -1) return -1;
		i += s;
	}
	else for (let a in e) {
		if (!Object.hasOwn(e, a)) continue;
		let o = r ? e[a] : staticProperty(e, a);
		if (o === DYNAMIC_ENTRY) return -1;
		let s = frozenNodeCount(o, t + 1, n, r);
		if (s === -1) return -1;
		i += s;
	}
	return (t <= 1 || i >= 32) && n.add(e), i;
}
function isPlainObject(e) {
	if (typeof e != `object` || !e || Array.isArray(e)) return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || Object.getPrototypeOf(t) === null;
}
function isDictionary(e) {
	return Object.getPrototypeOf(e) === null;
}
function objectLike(e, t) {
	let n = Object.fromEntries(t);
	return isDictionary(e) ? Object.assign(Object.create(null), n) : n;
}
export { isDeeplyFrozen, isDeeplyFrozenData, isDictionary, isPlainObject, markDeeplyFrozen, objectLike, snapshotValue };
