function eveGlobalRegistry() {
	let e = globalThis;
	return e.__eve_globals__ ??= /* @__PURE__ */ new Map();
}
function eveGlobal(e, t) {
	let n = eveGlobalRegistry();
	if (n.has(e)) return n.get(e);
	let r = t();
	return n.set(e, r), r;
}
export { eveGlobal };
