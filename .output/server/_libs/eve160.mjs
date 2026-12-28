const built = /* @__PURE__ */ new WeakMap();
function namedScopeCollectionName(e, t, n) {
	return (typeof n == `function` ? void 0 : n.id) ?? `${e}/${t}`;
}
function namedScopeDefinition(e, t) {
	let n = e.scopes !== void 0 && Object.hasOwn(e.scopes, t) ? e.scopes[t] : void 0;
	if (n === void 0) throw Error(`Dynamic schedules definition has no scope "${t}". Its scopes are: ${Object.keys(e.scopes ?? {}).join(`, `) || `none`}.`);
	let r = built.get(e);
	r === void 0 && (r = /* @__PURE__ */ new Map(), built.set(e, r));
	let i = r.get(t);
	if (i !== void 0) return i;
	let a = typeof n == `function` ? { resolve: n } : n;
	let { scopes: o, id: s, ...c } = e;
	let l = a.preparePayload ?? c.preparePayload;
	let u = {
		...c,
		...a.run !== void 0 && { run: a.run },
		...a.approval !== void 0 && { approval: {
			...c.approval,
			...a.approval
		} },
		...l !== void 0 && { preparePayload: (e, n) => l(e, {
			...n,
			scopeName: t
		}) },
		scope: (e) => a.resolve({
			...e,
			scopeName: t
		})
	};
	return r.set(t, u), u;
}
export { namedScopeCollectionName, namedScopeDefinition };
