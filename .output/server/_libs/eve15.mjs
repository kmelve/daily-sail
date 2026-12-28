function attachInputText(e, t) {
	return t !== void 0 && (e["__eveInputText"] = t), e;
}
function readInputText(e) {
	return e?.["__eveInputText"];
}
function readAnswerText(e) {
	if (typeof e?.message == `string`) return readInputText(e) ?? e.message;
}
function principalOf(e) {
	return e == null || e.principalType === `anonymous` ? "anonymous" : JSON.stringify([
		e.authenticator,
		e.issuer ?? null,
		e.principalType,
		e.principalId
	]);
}
function preservableKeys(e, t) {
	return !t?.length || principalOf(e) === `anonymous` ? [] : t.filter((e) => e !== `__proto__` && e !== `eve:forwarded-by`);
}
function continueTurnAuth(e, t, n, r) {
	if (t === void 0) return e;
	let i = principalOf(t);
	if (i !== principalOf(e)) {
		if (n === `retain` && t !== null && i !== `anonymous`) return e;
		throw Error(`A message from another principal cannot join a running turn. Gate it with isSteeringDelivery so it waits for the turn to end.`);
	}
	let a = e?.attributes;
	if (!a || !t) return t;
	let o = t.attributes;
	let s;
	for (let e of preservableKeys(t, r)) {
		if (!Object.hasOwn(a, e)) continue;
		let t = a[e];
		t === void 0 || o && Object.hasOwn(o, e) || ((s ??= { ...o })[e] = t);
	}
	return s ? {
		...t,
		attributes: s
	} : t;
}
function steeredByAfter(e, t, n) {
	return n == null || principalOf(n) === `anonymous` ? e : principalOf(n) === principalOf(t) ? [] : e.some((e) => principalOf(e) === principalOf(n)) ? e : [...e, n];
}
function taintSteeredBy(e, t, n) {
	return t == null || principalOf(t) === `anonymous` || n == null || principalOf(n) === `anonymous` || principalOf(n) === principalOf(t) || e.some((e) => principalOf(e) === principalOf(n)) ? e : [...e, n];
}
function resolvePreDeliverPrincipal(e) {
	let t = principalOf(e.deliveryAuth) === principalOf(e.previousAuth);
	let n = e.hasOpenApproval && e.hasMessagePayload && (e.previousSteeredBy?.length ?? 0) > 0 && e.deliverySteeredBy === void 0 && e.deliveryAuth != null && principalOf(e.deliveryAuth) !== `anonymous` && t;
	let r = e.previousAuth;
	let i;
	e.deliveryAuth !== void 0 && (e.startedBetweenTurns ? (r = e.deliveryAuth ?? null, i = e.deliveryAuth ?? null) : e.hasMessagePayload && t && (r = continueTurnAuth(e.previousAuth, e.deliveryAuth, void 0, e.preserveAuthAttributes) ?? null));
	let a = e.startedBetweenTurns && e.sessionStarted ? [] : e.previousSteeredBy;
	return e.hasDelivery && e.hasMessagePayload && (e.deliverySteeredBy === void 0 ? !e.startedBetweenTurns && !n && (e.principalPolicy === `retain` || e.deliveryAuth !== void 0 && t) && (a = steeredByAfter(e.previousSteeredBy ?? [], e.previousAuth, e.deliveryAuth)) : a = e.deliverySteeredBy), {
		deferCallerSteeredClear: n,
		setInitiator: i,
		steeredBy: a,
		turnAuth: r
	};
}
function resolvePostDeliverPrincipal(e) {
	let t = e.hasAnswers && !e.hadInitiator;
	let n = e.hasAnswers || e.ignoredActiveDelivery ? e.previousAuth : e.hasDelivery && !e.startedBetweenTurns ? e.resolvedHasMessage ? continueTurnAuth(e.previousAuth, e.deliveryAuth, e.principalPolicy, e.preserveAuthAttributes) : e.previousAuth : e.currentAuth;
	let r = e.hasDelivery && !e.hasAnswers && !e.ignoredActiveDelivery && e.resolvedHasMessage;
	let i = e.deferCallerSteeredClear && r;
	let a = e.startedBetweenTurns && e.sessionStarted ? [] : e.previousSteeredBy;
	return r ? e.deliverySteeredBy === void 0 ? !e.startedBetweenTurns && !i && (a = steeredByAfter(e.previousSteeredBy ?? [], n, e.deliveryAuth)) : a = e.deliverySteeredBy : e.hasAnswers && e.hasQuestionAnswers === !0 && !e.startedBetweenTurns ? a = taintSteeredBy(e.previousSteeredBy ?? [], n, e.deliveryAuth) : e.startedBetweenTurns || (a = e.previousSteeredBy ?? []), {
		clearInitiator: t,
		shouldDeferCallerClear: i,
		steeredBy: a,
		turnAuth: n
	};
}
export { attachInputText, continueTurnAuth, principalOf, readAnswerText, readInputText, resolvePostDeliverPrincipal, resolvePreDeliverPrincipal, taintSteeredBy };
