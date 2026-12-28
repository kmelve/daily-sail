const IDLE_ACTIVE_TURN = { status: `idle` };
const WAIT_KIND_ORDER = [
	`approval`,
	`question`,
	`sign_in`,
	`tasks`
];
function normalizePrincipal(e) {
	return e == null || e.type === `anonymous` ? null : e.issuer === void 0 ? {
		id: e.id,
		type: e.type
	} : {
		id: e.id,
		issuer: e.issuer,
		type: e.type
	};
}
function principalIdentityKey(e) {
	return JSON.stringify([
		e.issuer ?? null,
		e.type,
		e.id
	]);
}
function waitKindOfInteraction(e) {
	switch (e) {
		case `approval`:
		case `budget`: return `approval`;
		case `question`: return `question`;
		case `sign-in`: return `sign_in`;
	}
}
function orderWaitKinds(e) {
	if (e.size === 0) return;
	let t = WAIT_KIND_ORDER.filter((t) => e.has(t));
	return t.length > 0 ? t : void 0;
}
function foldSteeredBy(e, t) {
	let n = t === null ? void 0 : principalIdentityKey(t);
	let r = /* @__PURE__ */ new Set();
	let i = [];
	for (let t of e) {
		let e = normalizePrincipal(t.principal);
		if (e === null) continue;
		let a = principalIdentityKey(e);
		if (t.kind === `question-answer`) {
			if (n === void 0 || a === n) continue;
		} else if (a === n) {
			t.canClear !== !1 && (r.clear(), i.length = 0);
			continue;
		}
		r.has(a) || (r.add(a), i.push(e));
	}
	return i.length > 0 ? i : void 0;
}
function nonEmptyLabel(e) {
	if (typeof e != `string`) return;
	let t = e.trim();
	return t.length > 0 ? t : void 0;
}
export { IDLE_ACTIVE_TURN, foldSteeredBy, nonEmptyLabel, normalizePrincipal, orderWaitKinds, waitKindOfInteraction };
