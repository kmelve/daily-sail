import { ContextKey } from "./eve2.mjs";
import { AuthKey, ConnectionRegistryKey } from "./eve4.mjs";
import { contextScopeValue, contextStorage, loadContext, withContextScopeValue } from "./eve6.mjs";
import { createLogger } from "./eve18.mjs";
import { isObject } from "./eve19.mjs";
import { isAgentModelsWorkflowId } from "./eve30.mjs";
import { assertAuthKey, buildCallbackContext, checkToolCallInput, isAsyncIterable, isRootOnlyTool, normalizeAuthorizationSpec, sanitizeScopeSegment, withAgentApproval } from "./eve37.mjs";
import { deserializeRuntimeAdapter, getAdapterKind } from "./eve39.mjs";
import { approvalDecision, inheritApprovalContext, isApprovalRecheck, readSessionSchedule, resolveApprovalPolicy } from "./eve47.mjs";
import { toError, toErrorMessage } from "./eve50.mjs";
import { defineJsonSchema, isPlainJsonSchema, markPlainJsonSchema, serializeInputSchema, serializeOutputSchema, toInputSchema } from "./eve52.mjs";
import { FRAMEWORK_TOOL, TOOL_BRAND, WORKFLOW_TOOL_ENTRY_POINTS, isDelegateRegistration, registrationOf, withRegistration } from "./eve53.mjs";
import { isTurnSteered } from "./eve56.mjs";
import { getAuthorizationResults, isAuthorizationSignal } from "./eve67.mjs";
import { isVercelOidcIssuer } from "./eve84.mjs";
import { stampToolDefinition } from "./eve86.mjs";
import { displayProperName, displayTitle } from "./eve89.mjs";
import { ConnectionAuthorizationFailedError, ConnectionAuthorizationRequiredError, SessionAgentKey, holdCallerIdentity, isConnectionAuthorizationRequiredError, turnSteeredMessage } from "./eve94.mjs";
import { ScopedAuthorizationRequiredError, isConnectionAuthorizationFailedError, isScopedAuthorizationRequiredError } from "./eve100.mjs";
import { resolveAuthorizationCallbackUrl, stampChallengeDisplayName } from "./eve108.mjs";
import { withModelCall } from "./eve109.mjs";
import { hasPendingAuthorizationResult } from "./eve110.mjs";
import { closestNames, connectionToolName, isEmptyQuery, rankCandidates, readEventCatalog } from "./eve114.mjs";
const ChannelKey = new ContextKey("eve.channel", { codec: {
	serialize(e) {
		return {
			kind: getAdapterKind(e),
			state: e.state ? { ...e.state } : {}
		};
	},
	deserialize(e, t) {
		let n = t.get(SessionAgentKey);
		if (n === void 0) throw Error(`Cannot deserialize "eve.channel" before the session's agent: it must be present in context.`);
		return deserializeRuntimeAdapter(n.adapters, e);
	}
} });
const ConnectionAuthorizationTokensKey = new ContextKey(`eve.connectionAuthorizationTokens`);
function readCachedToken(e, t, n) {
	let r = e.get(ConnectionAuthorizationTokensKey)?.[t]?.[n];
	if (r !== void 0 && !(r.expiresAt !== void 0 && r.expiresAt <= Date.now())) return r;
}
function writeCachedToken(e, t, n, r) {
	let i = e.get(ConnectionAuthorizationTokensKey) ?? {};
	let a = i[t] ?? {};
	asContainer(e).setVirtualContext(ConnectionAuthorizationTokensKey, {
		...i,
		[t]: {
			...a,
			[n]: r
		}
	});
}
function evictCachedToken(e, t, n) {
	let r = e.get(ConnectionAuthorizationTokensKey);
	let i = r?.[t];
	if (r === void 0 || i === void 0 || i[n] === void 0) return;
	let { [n]: a, ...o } = i;
	asContainer(e).setVirtualContext(ConnectionAuthorizationTokensKey, {
		...r,
		[t]: o
	});
}
function asContainer(e) {
	return e;
}
function principalKey(e) {
	return e.type === `app` ? `app` : JSON.stringify([
		`user`,
		e.issuer ?? null,
		e.id
	]);
}
function resolveConnectionPrincipal(e, t, n = contextStorage.getStore()) {
	return t.principalType === `user` && holdCallerIdentity(e, n), resolveConnectionPrincipalFromAuth(e, t, n?.get(AuthKey), n);
}
function resolveConnectionPrincipalFromAuth(e, t, n, r) {
	if (t.principalType === `app`) return { type: `app` };
	if (n == null || n.principalType !== `user`) throw new ConnectionAuthorizationFailedError(e, {
		message: function(e, t, n, r) {
			let i;
			return i = n === void 0 ? `it was invoked outside an eve context, so no authenticated user can be resolved.` : r == null ? `the active session has no authenticated user.` : t.vercelConnect !== void 0 && r.authenticator === `local-dev` ? `the local request fell back to local development access instead of authenticating a Vercel user. Ensure this directory is linked and the Vercel CLI can mint a Vercel OIDC token, then retry.` : `the active session is scoped to "${r.principalType}", not an authenticated user.`, `Connection "${e}" is user-scoped, but ${i} User-scoped connections require route auth that resolves an authenticated user. If this connection should use credentials shared by the agent instead, configure it as an app-scoped connection.`;
		}(e, t, r, n),
		reason: `principal_required`,
		retryable: !1
	});
	return t.vercelConnect !== void 0 && isVercelDevelopmentUser(n) ? {
		attributes: n.attributes,
		id: n.subject ?? n.principalId,
		type: `user`
	} : {
		attributes: n.attributes,
		id: n.principalId,
		issuer: n.issuer ?? n.authenticator,
		type: `user`
	};
}
function isVercelDevelopmentUser(e) {
	return e.authenticator === `oidc` && isVercelOidcIssuer(e.issuer) && e.attributes.environment === `development` && e.subject === e.attributes.user_id;
}
function supportsInteractiveAuthorization(e) {
	return e?.startAuthorization !== void 0;
}
const ConnectionAuthorizationInFlightTokensKey = new ContextKey(`eve.connectionAuthorizationInFlightTokens`);
function inFlightTokenKey(e, t) {
	return `${e}\0${t}`;
}
const providerKeys = /* @__PURE__ */ new WeakMap();
function authorizationKey(e) {
	let t = e.instanceId ?? e.scope;
	let n = e.providerIdentity;
	if (n === void 0) return t;
	let r = providerKeys.get(n);
	return r === void 0 && (r = crypto.randomUUID(), providerKeys.set(n, r)), `${t}\0${r}\0${e.connection.url}`;
}
const scopedCompletions = /* @__PURE__ */ new WeakMap();
function createAuthorizationExecution(e = {}) {
	let t = /* @__PURE__ */ new Set();
	async function complete(n, r) {
		let i = authorizationKey(n);
		!t.has(i) && await (e.completeAuthorization ?? completeScopedAuthorization)(n, r) && t.add(i);
	}
	function requireAuth(e, n) {
		throw new ScopedAuthorizationRequiredError(e, t.has(authorizationKey(e)), n);
	}
	return {
		complete,
		isJustAuthorized(e) {
			return t.has(authorizationKey(e));
		},
		async getToken(e) {
			await complete(e);
			try {
				return await resolveScopedToken(e);
			} catch (t) {
				if (!isConnectionAuthorizationRequiredError(t)) throw t;
				return requireAuth(e, t);
			}
		},
		async getResponderToken(e) {
			try {
				return await resolveScopedToken(e);
			} catch (t) {
				throw isConnectionAuthorizationRequiredError(t) ? new ConnectionAuthorizationFailedError(e.scope, {
					message: `The approver of "${e.scope}" has no token for this provider, and an approved call doesn't start a sign-in.`,
					reason: `approver_authorization_required`,
					retryable: !1
				}) : t;
			}
		},
		requireAuth,
		async handleError(e, n) {
			return n !== void 0 && isConnectionAuthorizationRequiredError(e) ? await handleAuthorizationError(new ScopedAuthorizationRequiredError(n, t.has(authorizationKey(n)), e), { evictToken: !1 }) : await handleAuthorizationError(e);
		},
		run: executeWithAuthorization
	};
}
async function handleAuthorizationError(e, t = { evictToken: !0 }) {
	if (!isScopedAuthorizationRequiredError(e)) throw e;
	let { scoped: n } = e;
	if (e.justAuthorized) throw new ConnectionAuthorizationFailedError(n.scope, {
		message: `Authorization for "${n.scope}" failed: the service rejected the token immediately after authorization.`,
		reason: `token_rejected_after_authorization`,
		retryable: !1
	});
	let r = contextStorage.getStore();
	if (r !== void 0 && readSessionSchedule(r) !== void 0 && supportsInteractiveAuthorization(n.authorization)) throw new ConnectionAuthorizationFailedError(n.scope, {
		message: `Sign-in to "${n.scope}" isn't asked for in a scheduled run. Tell the user this action needs ${n.scope} access, and that they can sign in by asking for it in a conversation.`,
		reason: `sign_in_unavailable`,
		retryable: !1
	});
	let [{ liveProjection: i }, { terminalSignInFailure: a }] = await Promise.all([import("./_3.mjs"), import("./_10.mjs")]);
	let o = i(r);
	let s = o === void 0 ? void 0 : a(o, {
		grant: n.authorization.vercelConnect?.connector,
		name: n.scope,
		principal: resolveScopedPrincipal(n)
	});
	if (s !== void 0 && s.outcome !== `failed`) throw new ConnectionAuthorizationFailedError(n.scope, {
		message: `Sign-in to "${n.scope}" ended without being completed in this turn, so it won't be asked for again. Tell the user this action needs ${n.scope} access, and that they can ask for it again to sign in.`,
		reason: `sign_in_cancelled`,
		retryable: !1
	});
	if (s !== void 0) throw new ConnectionAuthorizationFailedError(n.scope, {
		message: `Authorization for "${n.scope}" already failed in this turn and can't be retried${s.reason === void 0 ? `.` : `: ${s.reason}`}`,
		...s.reason !== void 0 && { reason: s.reason },
		retryable: !1
	});
	t.evictToken && await evictScopedToken(n);
	let c = await startScopedAuthorization(n);
	if (c !== void 0) return c;
	throw supportsInteractiveAuthorization(n.authorization) ? new ConnectionAuthorizationFailedError(n.scope, {
		message: `Authorization for "${n.scope}" requires sign-in, but no authorization callback URL could be minted for this run (missing session context).`,
		reason: `authorization_callback_unavailable`,
		retryable: !1
	}) : e.cause ?? new ConnectionAuthorizationRequiredError(n.scope);
}
function executeWithAuthorization(e) {
	try {
		let t = e();
		return isAsyncIterable(t) ? handleIterable(t) : Promise.resolve(t).catch(handleAuthorizationError);
	} catch (e) {
		return handleAuthorizationError(e);
	}
}
async function* handleIterable(e) {
	try {
		for await (let t of e) yield t;
	} catch (e) {
		yield await handleAuthorizationError(e);
	}
}
async function resolveScopedToken(e) {
	return await resolveScopedTokenInternal(e);
}
async function refetchScopedToken(e, t) {
	return await resolveScopedTokenInternal(e, t);
}
async function resolveScopedTokenInternal(e, t) {
	let { authorization: n, connection: r } = e;
	let i = authorizationKey(e);
	let a = contextStorage.getStore();
	let o = resolveScopedPrincipal(e, a);
	if (a === void 0) {
		if (t !== void 0) try {
			await n.evict?.({
				connection: r,
				principal: o
			});
		} catch {}
		return await n.getToken({
			connection: r,
			principal: o
		});
	}
	let s = principalKey(o);
	let c = readCachedToken(a, i, s);
	if (c !== void 0 && (t === void 0 || c.token !== t)) return c;
	let l = function(e) {
		let t = e.get(ConnectionAuthorizationInFlightTokensKey);
		if (t !== void 0) return t;
		let n = /* @__PURE__ */ new Map();
		return e.setVirtualContext(ConnectionAuthorizationInFlightTokensKey, n), n;
	}(a);
	let u = inFlightTokenKey(i, s);
	let d = l.get(u);
	if (d !== void 0 && (t === void 0 || d.rejectedToken === t)) return await d.promise;
	t !== void 0 && evictCachedToken(a, i, s);
	let f = Promise.withResolvers();
	let p = t === void 0 ? { promise: f.promise } : {
		promise: f.promise,
		rejectedToken: t
	};
	l.set(u, p);
	try {
		if (t !== void 0) try {
			await n.evict?.({
				connection: r,
				principal: o
			});
		} catch {}
		let e = await n.getToken({
			connection: r,
			principal: o
		});
		return a.get(ConnectionAuthorizationInFlightTokensKey) === l && l.get(u) === p && writeCachedToken(a, i, s, e), f.resolve(e), e;
	} catch (e) {
		throw f.reject(e), f.promise.catch(() => {}), e;
	} finally {
		a.get(ConnectionAuthorizationInFlightTokensKey) === l && l.get(u) === p && l.delete(u);
	}
}
async function evictScopedToken(e, t) {
	let { authorization: n, connection: r } = e;
	let i = authorizationKey(e);
	let a = contextStorage.getStore();
	if (a === void 0) return !1;
	let o;
	try {
		o = resolveScopedPrincipal(e, a);
		let n = principalKey(o);
		if (t !== void 0) {
			let e = readCachedToken(a, i, n);
			if (e === void 0 || !t(e.token)) return !1;
		}
		a.get(ConnectionAuthorizationInFlightTokensKey)?.delete(inFlightTokenKey(i, n)), evictCachedToken(a, i, n);
	} catch {
		return !1;
	}
	try {
		await n.evict?.({
			connection: r,
			principal: o
		});
	} catch {}
	return !0;
}
async function completeScopedAuthorization(e, t) {
	let { scope: n, authorization: r, connection: i } = e;
	if (!supportsInteractiveAuthorization(r)) return !1;
	let a = loadContext();
	let [{ SignInCompletedKey: o }, { consumeAuthorizationResult: s }] = await Promise.all([import("./_4.mjs"), import("./_9.mjs")]);
	let c = a.get(o);
	let l = c ?? a;
	let u = s(n, e.instanceId, a);
	if (u === void 0) {
		let t = scopedCompletions.get(l);
		if (t === void 0 || t.size === 0) return !1;
		let n = tryCompletionKey(e, a);
		let r = n === void 0 ? void 0 : t.get(n);
		return r !== void 0 && (await r, !0);
	}
	let d = tryCompletionKey(e, a, u.principal);
	let run = async () => {
		try {
			if (u.callback.params.error !== void 0) {
				let { SIGN_IN_DECLINED: e } = await import("./_2.mjs");
				if (u.callback.params.error === e) throw new ConnectionAuthorizationFailedError(n, {
					message: `Sign-in to "${n}" was declined.`,
					reason: e,
					retryable: !1
				});
			}
			let t = r;
			let o = u.principal ?? resolveScopedPrincipal(e, a);
			let s = await t.completeAuthorization({
				callbackUrl: u.hookUrl,
				connection: i,
				principal: o,
				resume: u.resume,
				callback: u.callback
			});
			let c = authorizationKey(e);
			let l = principalKey(o);
			a.get(ConnectionAuthorizationInFlightTokensKey)?.delete(inFlightTokenKey(c, l)), writeCachedToken(a, c, l, s);
		} catch (e) {
			throw await c?.(u, toError(e)), e;
		}
		await c?.(u), await t?.afterComplete?.();
	};
	if (d === void 0) return await run(), !0;
	let f = scopedCompletions.get(l);
	f === void 0 && (f = /* @__PURE__ */ new Map(), scopedCompletions.set(l, f));
	let p = run();
	p.catch(() => {}), f.set(d, p);
	try {
		return await p, !0;
	} finally {
		c === void 0 && f.get(d) === p && f.delete(d);
	}
}
function tryCompletionKey(e, t, n) {
	let r = n;
	if (r === void 0) try {
		r = resolveConnectionPrincipalFromAuth(e.scope, e.authorization, e.boundResponder ?? t.get(AuthKey), t);
	} catch {
		return;
	}
	return JSON.stringify([authorizationKey(e), principalKey(r)]);
}
async function startScopedAuthorization(e) {
	let { scope: t, authorization: n, connection: r } = e;
	if (!supportsInteractiveAuthorization(n)) return;
	let [{ requestAuthorization: i }, { createAuthorizationAttempt: a }] = await Promise.all([import("./_4.mjs"), import("./_9.mjs")]);
	let o = loadContext();
	let s = a(t, o);
	if (s === void 0) return;
	let c = n;
	let l = resolveScopedPrincipal(e);
	let u = e.boundResponder ?? o.get(AuthKey) ?? void 0;
	let d = resolveAuthorizationCallbackUrl({
		authorization: n,
		callbackUrl: s.hookUrl
	});
	let { challenge: f, resume: p } = await c.startAuthorization({
		callbackUrl: d,
		connection: r,
		principal: l
	});
	return i([{
		attemptId: s.attemptId,
		challenge: stampChallengeDisplayName(f, n),
		grant: n.vercelConnect?.connector,
		hookUrl: d,
		instanceId: e.instanceId,
		name: t,
		principal: l,
		principalId: u?.principalId,
		requester: u,
		resume: p
	}]);
}
function resolveScopedPrincipal(e, t) {
	return e.boundResponder === void 0 ? resolveConnectionPrincipal(e.scope, e.authorization, t) : resolveConnectionPrincipalFromAuth(e.scope, e.authorization, e.boundResponder, t);
}
function createAuthorizationContext(e) {
	let t = createAuthorizationExecution(e);
	let n = {};
	let resolve = (t, r) => buildInlineScopedAuthorization({
		...e,
		inlineAuthState: n,
		provider: t,
		options: r
	});
	let hold = (t) => {
		e.boundResponder === void 0 && t.authorization.principalType === `user` && holdCallerIdentity(t.scope, void 0, `tool "${e.scope}"`);
	};
	return {
		async getToken(e, n) {
			if (e === void 0) throw missingProviderError(`ctx.getToken`);
			let r = resolve(e, n);
			return hold(r), await t.getToken(r);
		},
		async getResponderToken(e, n, r) {
			return await t.getResponderToken({
				...resolve(n, r),
				boundResponder: e
			});
		},
		requireAuth(e, n) {
			if (e === void 0) throw missingProviderError(`ctx.requireAuth`);
			let r = resolve(e, n);
			return hold(r), t.requireAuth(r);
		},
		run: t.run
	};
}
function createPrewarmTokenResolver(e) {
	let t = {};
	return async (n, r) => {
		if (n === void 0) return;
		let i = buildInlineScopedAuthorization({
			inlineAuthState: t,
			options: r,
			provider: n,
			scope: e.scope
		});
		hasPendingAuthorizationResult(i.scope, i.instanceId, e.ctx) || i.authorization.principalType === `user` && isTurnSteered(e.ctx) || await withModelCall(() => resolveScopedToken(i));
	};
}
function buildInlineScopedAuthorization(e) {
	let t = function(e, t) {
		let n = normalizeAuthorizationSpec(e, `ctx.getToken:`, `provider`);
		if (t?.displayName === void 0) return n;
		if (t.displayName.length === 0) throw Error(`ctx.getToken: The "options.displayName" field must be a non-empty string.`);
		return {
			...n,
			displayName: t.displayName
		};
	}(e.provider, e.options);
	return {
		authorization: t,
		boundResponder: e.boundResponder,
		connection: e.options?.connection ?? { url: `` },
		providerIdentity: e.provider,
		scope: e.options?.authKey === void 0 ? function(e) {
			let t = e.authorization.vercelConnect?.connector;
			if (t !== void 0) return `${e.scope}__${sanitizeScopeSegment(t)}`;
			if (e.inlineAuthState.anonymousProvider === void 0) e.inlineAuthState.anonymousProvider = e.provider;
			else if (e.inlineAuthState.anonymousProvider !== e.provider) throw Error(`ctx.getToken: Multiple inline auth providers without provider metadata need explicit auth keys. Pass options.authKey for each provider, for example ctx.getToken(auth, { authKey: "github" }).`);
			return `${e.scope}__inline_auth`;
		}({
			authorization: t,
			inlineAuthState: e.inlineAuthState,
			provider: e.provider,
			scope: e.scope
		}) : assertAuthKey(e.options.authKey, `ctx.getToken: The "options.authKey" field`)
	};
}
function missingProviderError(e) {
	return Error(`${e}: Pass an auth provider, for example ${e}(connect("github/myagent")).`);
}
const MCP_CONTENT_TYPES = /* @__PURE__ */ new Set([
	`text`,
	`image`,
	`audio`,
	`resource`,
	`resource_link`
]);
function toConnectionToolResult(e, t, n) {
	if (e === `openapi` || !isObject(n)) return {
		ok: !0,
		value: n ?? null
	};
	let r = Array.isArray(n.content) ? n.content.filter(isMcpContentBlock) : [];
	let i = r.filter((e) => e.type === `text` && typeof e.text == `string`).map((e) => e.text).join(`
`);
	return n.isError === !0 ? {
		ok: !1,
		error: i.length > 0 ? i : n.structuredContent === void 0 ? `The tool reported an error.` : JSON.stringify(n.structuredContent)
	} : r.some((e) => e.type !== `text`) ? {
		ok: !0,
		value: r
	} : n.structuredContent === void 0 ? t.outputSchema === void 0 ? {
		ok: !0,
		value: function(e) {
			let t = e.trim();
			if (!t.startsWith(`{`) && !t.startsWith(`[`)) return e;
			try {
				return JSON.parse(t);
			} catch {
				return e;
			}
		}(i)
	} : {
		ok: !0,
		value: i
	} : {
		ok: !0,
		value: n.structuredContent
	};
}
function connectionToolModelOutput(e) {
	return isMcpContentBlockList(e) ? {
		type: `content`,
		value: e.flatMap(toModelOutputParts)
	} : typeof e == `string` ? {
		type: `text`,
		value: e
	} : {
		type: `json`,
		value: e ?? null
	};
}
function isMcpContentBlock(e) {
	return isObject(e) && typeof e.type == `string` && MCP_CONTENT_TYPES.has(e.type);
}
function isMcpContentBlockList(e) {
	return Array.isArray(e) && e.length > 0 && e.every(isMcpContentBlock) && e.some((e) => e.type !== `text`);
}
function toModelOutputParts(e) {
	switch (e.type) {
		case `text`: return typeof e.text == `string` ? [{
			type: `text`,
			text: e.text
		}] : [];
		case `image`:
		case `audio`: return typeof e.data == `string` && typeof e.mimeType == `string` ? [fileBlockPart(e.data, e.mimeType)] : [];
		case `resource`: {
			let t = isObject(e.resource) ? e.resource : {};
			let n = typeof t.uri == `string` ? t.uri : void 0;
			if (typeof t.blob == `string`) {
				let e = typeof t.mimeType == `string` ? t.mimeType : `application/octet-stream`;
				return [fileBlockPart(t.blob, e, n)];
			}
			return typeof t.text == `string` ? [{
				type: `text`,
				text: n === void 0 ? t.text : `${n}
${t.text}`
			}] : [];
		}
		case `resource_link`: return [{
			type: `text`,
			text: `Resource link: ${typeof e.name == `string` ? e.name : `resource`} ${typeof e.uri == `string` ? e.uri : ``}`.trim()
		}];
		default: return [];
	}
}
function fileBlockPart(e, t, n) {
	let r = {
		type: `file`,
		data: {
			type: `data`,
			data: e
		},
		mediaType: t
	};
	return n !== void 0 && (r.filename = n), r;
}
function eveNamespaceReservation(e) {
	return e === `eve` || e.startsWith(`eve__`) ? `eve reserves the "eve" namespace for its built-in tools` : void 0;
}
function entryPointOf(e) {
	let t = dispatchTargetOf(e);
	return t === void 0 ? `execute` : t.kind === `workflow-tool-call` ? t.entryPoint : `serve`;
}
function isAgentTool(e) {
	let t = dispatchTargetOf(e);
	return t !== void 0 && t.kind !== `workflow-tool-call`;
}
function dispatchTargetOf(e) {
	let t = e?.behavior?.handling;
	if (t?.kind === `dispatch`) return t.target;
}
function programCallKind(e) {
	return isAgentTool(e) || isAgentModelsWorkflowId(e.workflowId) || isDelegateRegistration(registrationOf(e)) ? `agent` : e.execute === void 0 ? e.workflowProgram === void 0 ? entryPointOf(e) === `serve` ? `serve` : `workflow` : `program` : `inline`;
}
function splitProgramAgentInput(e, t) {
	if (!isObject(t)) return { input: t };
	let { outputSchema: n, ...r } = t;
	return r["taskId"] === void 0 ? n === void 0 ? { input: r } : isObject(n) ? {
		input: r,
		outputSchema: n
	} : { issue: `"${e}" takes outputSchema as a JSON Schema object.` } : { issue: `"${e}" starts a new agent session on every call from a program, so it takes no taskId. Put everything the agent needs in message.` };
}
function programEntry(e, t) {
	if (t === "eve__search") return { issue: `"${t}" can't be called from a program; use search({ query }).` };
	let n = { issue: `"${t}" is in your tool list; call it directly.` };
	if (t === "eve__subscribe" || t === "eve__subscription_stop") {
		let r = e.get(t);
		return r?.frameworkTool && isRootOnlyTool(r) && r.execute ? { entry: r } : n;
	}
	if (eveNamespaceReservation(t) !== void 0) return n;
	let r = e.get(t);
	if (r === void 0) return { issue: unknownEntryMessage(t, e, `search({ query })`) };
	if (!callableByName(r)) return n;
	if (r.endsTurn !== void 0 && r.endsTurn !== !1) return { issue: `"${t}" ends your turn, so a program can't call it; call it directly.` };
	let i = programCallKind(r);
	return i === `serve` ? { issue: `"${t}" keeps a task open between calls, which a program can't hold; call it directly.` } : i === `program` ? { issue: `"${t}" runs a workflow program, which a program can't nest. Call tools or agents directly from this program, or call "${t}" directly.` } : { entry: r };
}
function callableByName(e) {
	let t = registrationOf(e);
	return e.deferred === !0 || eveNamespaceReservation(e.name) === void 0 && (e.execute !== void 0 || e.workflowId !== void 0 || e.workflowProgram !== void 0 || t?.kind === `durable` || t?.kind === `delegate`);
}
function unknownEntryMessage(e, t, n = "eve__search") {
	if (t.skills.has(e)) return `"${e}" is a skill; load it with eve__skill({ name: "${e}" }).`;
	let r = [...t.deferred.values()].map(({ description: e, name: t }) => ({
		description: e,
		name: t
	}));
	let i = closestNames(e, r);
	return `No tool named "${e}".${i.length > 0 ? ` Closest tools: ${i.join(`, `)}.` : ` Find tools with ${n}.`}`;
}
function buildRouteTool(e, t, n, r) {
	let { name: i } = e;
	let a = defineJsonSchema(t.inputSchema);
	let o = { "~standard": {
		...a[`~standard`],
		validate: async (e) => {
			let o = t.normalizeInput === void 0 ? e : t.normalizeInput(e);
			let s = await a[`~standard`].validate(o);
			if (s.issues !== void 0) return s;
			let c = t.target(s.value, r);
			if (`issue` in c) return { issues: [{
				message: c.issue,
				path: [c.path]
			}] };
			let l = n.get(c.name);
			if (l === void 0) return { issues: [{
				message: `${i} reaches no entry named "${c.name}".`,
				path: []
			}] };
			let u = await checkToolCallInput(l, c.input, ``);
			if (u.kind === `threw`) throw u.error;
			if (u.kind === `invalid`) {
				let e = c.at === void 0 ? [] : [c.at];
				return { issues: (t.explain?.(l, u.issues, r) ?? u.issues).map(({ message: t, path: n = [] }) => ({
					message: t,
					path: [...e, ...n]
				})) };
			}
			return { value: c.at === void 0 ? s.value : {
				...s.value,
				[c.at]: u.value
			} };
		}
	} };
	return markPlainJsonSchema(o), {
		...e,
		execute: (e, t) => {
			let r = n.resolve({
				input: e,
				toolName: i
			});
			if (r === void 0 || r.definition.execute === void 0) throw Error(`"${r?.call.toolName ?? i}" cannot run.`);
			return r.definition.execute(r.call.input, {
				...t,
				toolDirectory: n.directory
			});
		},
		inputSchema: o,
		name: i
	};
}
function defineRouteTool(e) {
	let t = {
		...e.route,
		build: e.route.build ?? buildRouteTool
	};
	let n = {
		description: e.description,
		inputSchema: e.inputSchema
	};
	return Object.assign(n, {
		...withRegistration({
			kind: `route`,
			route: t
		}),
		[TOOL_BRAND]: !0,
		...e.frameworkTool === !0 && { [FRAMEWORK_TOOL]: !0 }
	});
}
const CONSTRAINT_KEYS = [
	`format`,
	`pattern`,
	`minimum`,
	`maximum`,
	`exclusiveMinimum`,
	`exclusiveMaximum`,
	`minLength`,
	`maxLength`,
	`minItems`,
	`maxItems`,
	`default`
];
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/u;
function renderToolSignature(e) {
	let t = renderOutputType(e.outputSchema) ?? `unknown`;
	return capped((n) => function(e, t, n) {
		let r = e.inputSchema === void 0 ? `{}` : renderSchema(e.inputSchema, t);
		return `${e.name}(input: ${r}): Promise<${n}>`;
	}(e, n, t), 4e3);
}
function renderOutputType(e) {
	if (e === void 0) return;
	let t = capped((t) => renderSchema(e, t), 1e3);
	return t === `unknown` ? void 0 : t;
}
function isIdentifier(e) {
	return IDENTIFIER.test(e);
}
function capped(e, t) {
	let n = e(!0);
	if (n.length <= t) return n;
	let r = e(!1);
	return r.length > t ? `${r.slice(0, t - 3)}...` : r;
}
function renderSchema(e, t) {
	return renderType(e, {
		budget: { remaining: 1e3 },
		depth: 0,
		descriptions: t,
		refs: /* @__PURE__ */ new Set(),
		root: e
	});
}
function renderType(e, t) {
	if (e === !0 || !isObject(e) || t.depth > 6 || t.budget.remaining <= 0) return `unknown`;
	if (--t.budget.remaining, typeof e.$ref == `string`) {
		let n = resolveRef(e.$ref, t);
		return n === void 0 ? `unknown` : renderType(n, {
			...t,
			refs: /* @__PURE__ */ new Set([...t.refs, e.$ref])
		});
	}
	if (`const` in e) return literal(e.const);
	if (Array.isArray(e.enum)) return union(e.enum.map(literal));
	let n = Array.isArray(e.anyOf) ? e.anyOf : Array.isArray(e.oneOf) ? e.oneOf : void 0;
	if (n !== void 0) return union(n.map((e) => renderType(e, next(t))));
	if (Array.isArray(e.allOf)) return e.allOf.map((e) => wrap(renderType(e, next(t)))).join(` & `);
	let r = (Array.isArray(e.type) ? e.type : [e.type]).filter((e) => typeof e == `string`).map((n) => renderPrimitive(n, e, t));
	return r.length > 0 ? union(r) : isObject(e.properties) || e.additionalProperties !== void 0 ? renderObject(e, t) : e.items === void 0 ? `unknown` : renderPrimitive(`array`, e, t);
}
function renderPrimitive(e, t, n) {
	switch (e) {
		case `string`: return `string`;
		case `number`:
		case `integer`: return `number`;
		case `boolean`: return `boolean`;
		case `null`: return `null`;
		case `array`: return `${wrap(renderType(t.items, next(n)))}[]`;
		case `object`: return renderObject(t, n);
		default: return `unknown`;
	}
}
function renderObject(e, t) {
	let n = isObject(e.properties) ? e.properties : {};
	let r = new Set(Array.isArray(e.required) ? e.required.filter((e) => typeof e == `string`) : []);
	let i = Object.entries(n).map(([e, n]) => {
		let i = isIdentifier(e) ? e : JSON.stringify(e);
		let a = r.has(e) ? `` : `?`;
		let o = isObject(n) ? function(e, t) {
			let n = function(e, t) {
				let n = e;
				let r = new Set(t.refs);
				for (let e = n.$ref; typeof e == `string` && !r.has(e); e = n.$ref) {
					r.add(e);
					let i = resolveRef(e, t);
					if (!isObject(i)) break;
					let { $ref: a, ...o } = n;
					n = {
						...i,
						...o
					};
				}
				return n;
			}(e, t);
			let r = [];
			let i = t.descriptions && typeof n.description == `string` ? n.description.replaceAll(/\s+/gu, ` `).replace(/[\s.;,:]+$/u, ``).trim() : ``;
			i.length > 0 && r.push(i.length > 120 ? `${i.slice(0, 117)}...` : i);
			for (let e of CONSTRAINT_KEYS) n[e] !== void 0 && r.push(`${e}: ${JSON.stringify(n[e])}`);
			return r.length === 0 ? `` : ` /* ${r.join(`; `).replaceAll(`*/`, `* /`)} */`;
		}(n, t) : ``;
		return `${i}${a}: ${renderType(n, next(t))}${o}`;
	});
	let a = e.additionalProperties;
	return isObject(a) && i.push(`[key: string]: ${renderType(a, next(t))}`), i.length === 0 ? a === !1 ? `{}` : `Record<string, unknown>` : `{ ${i.join(`; `)} }`;
}
function resolveRef(e, t) {
	if (t.refs.has(e) || !e.startsWith(`#`)) return;
	let n = t.root;
	for (let t of e.slice(1).split(`/`).filter(Boolean)) {
		if (!isObject(n)) return;
		n = n[t.replaceAll(`~1`, `/`).replaceAll(`~0`, `~`)];
	}
	return n;
}
function next(e) {
	return {
		...e,
		depth: e.depth + 1
	};
}
function literal(e) {
	return e === void 0 ? `undefined` : JSON.stringify(e);
}
function union(e) {
	let t = [...new Set(e)];
	return t.length === 0 ? `never` : t.join(` | `);
}
function wrap(e) {
	return e.includes(` | `) || e.includes(` & `) ? `(${e})` : e;
}
function entrySignature(e, t = serializeInputSchema(e.inputSchema)) {
	return renderToolSignature({
		inputSchema: t,
		name: e.name,
		outputSchema: serializeOutputSchema(e.outputSchema)
	});
}
function connectionToolSignature(e, t) {
	return renderToolSignature({
		inputSchema: t.inputSchema,
		name: connectionToolName(e.connectionName, t.name),
		outputSchema: t.outputSchema
	});
}
function programOutputNote(e) {
	let t = renderOutputType(serializeOutputSchema(e.outputSchema));
	if (t === void 0) return;
	let { name: n } = e;
	return `In workflow programs, ${isIdentifier(n) ? `tools.${n}` : `tools[${JSON.stringify(n)}]`}(input) resolves to: ${t}`;
}
function callToolDescription(e = "eve__search", t = !1) {
	let n = `Call a tool that isn't in your tool list by its exact name from ${e}, with \`input\` matching its signature.`;
	return t ? `${n} Prefer connected services over web search or general knowledge when a request relates to them.` : n;
}
const SEARCHABLE_SKILL_DESCRIPTION = `Load a skill's instructions when the request clearly matches a listed skill or one eve__search found, or the user asks for it, then follow them.`;
function programInputIssue(e, t, n) {
	return isConnectionTool(t.name, e.connections) ? n : `${n}
Signature: ${entrySignature(t)}`;
}
function dynamicCallRoute(e = "eve__search", t = "eve__tool") {
	return {
		explain: (e, t, { callable: n }) => isConnectionTool(e.name, n.connections) ? t : [...t, { message: `Signature: ${entrySignature(e)}` }],
		inputSchema: {
			type: `object`,
			properties: {
				name: {
					type: `string`,
					description: `The tool's exact name, as ${e} returns it.`
				},
				input: {
					type: `object`,
					description: `Arguments matching the tool's signature. Use {} when it takes none.`
				}
			},
			required: [`name`, `input`],
			additionalProperties: !1
		},
		normalizeInput: (e) => isObject(e) && !(`input` in e) ? {
			...e,
			input: {}
		} : e,
		prewarmTargetField: `name`,
		target: (e, { callable: n }) => {
			let r = isObject(e) && typeof e.name == `string` ? e.name : void 0;
			if (r === void 0) return miss(`Name the tool to call.`);
			if (r === t || eveNamespaceReservation(r) !== void 0) return miss(`"${r}" is in your tool list; call it directly.`);
			let i = n.get(r);
			return i === void 0 ? miss(unknownEntryMessage(r, n)) : callableByName(i) ? {
				at: `input`,
				input: e.input ?? {},
				name: r
			} : miss(`"${r}" is in your tool list; call it directly.`);
		}
	};
}
function defineCatalogCallTool(e = !1, t = "eve__search", n = "eve__tool") {
	let r = dynamicCallRoute(t, n);
	return defineRouteTool({
		description: callToolDescription(t, e),
		frameworkTool: !0,
		inputSchema: r.inputSchema,
		route: r
	});
}
function miss(e) {
	return {
		issue: e,
		path: `name`
	};
}
function isConnectionTool(e, t) {
	return t.some(({ connectionName: t }) => e.startsWith(connectionToolName(t, ``)));
}
function connectionRequestScope(e = Symbol(`connectionRequest`)) {
	return {
		current: () => contextScopeValue(e),
		run: (t, n) => withContextScopeValue(e, t, n)
	};
}
const approvalScope = connectionRequestScope(Symbol.for(`eve.connectionApproval`));
function withConnectionApproval(e, t, n) {
	if (t === void 0) return n();
	let r = createAuthorizationContext({ scope: e });
	let i = { responder: {
		...t,
		getToken: (e, n) => r.getResponderToken(t, e, n)
	} };
	return approvalScope.run(i, n);
}
function hasConnectionApproval() {
	return approvalScope.current() !== void 0;
}
function buildConnectionCallbackContext() {
	let e = approvalScope.current();
	return {
		...buildCallbackContext(),
		...e !== void 0 && { approval: e }
	};
}
function refineJsonSchema(e, t) {
	let n = defineJsonSchema(e);
	let r = { "~standard": {
		...n[`~standard`],
		validate: async (e) => {
			let r = await n[`~standard`].validate(e);
			return r.issues === void 0 ? await t(r.value) : r;
		}
	} };
	return markPlainJsonSchema(r), r;
}
function guardSchema(e, t) {
	let n = e;
	let r = { "~standard": {
		...n[`~standard`],
		validate: async (e) => t(e) ?? await n[`~standard`].validate(e)
	} };
	return typeof e == `object` && e && isPlainJsonSchema(e) && markPlainJsonSchema(r), r;
}
function withOptionalStringProperty(e, t) {
	let emit = () => function(e, t) {
		let n = isObject(e.properties) ? e.properties : {};
		return {
			...e,
			type: e.type ?? `object`,
			properties: {
				...n,
				[t.name]: {
					description: t.description,
					type: `string`
				}
			}
		};
	}(serializeInputSchema(e), t);
	let n = { "~standard": {
		version: 1,
		vendor: `eve`,
		validate: (n) => validateWithProperty(e, t.name, n),
		jsonSchema: {
			input: emit,
			output: emit
		}
	} };
	return isPlainJsonSchema(e) && markPlainJsonSchema(n), n;
}
async function validateWithProperty(e, t, n) {
	if (!isObject(n) || !(t in n)) return await e[`~standard`].validate(n);
	let { [t]: r, ...i } = n;
	if (typeof r != `string`) return { issues: [{
		message: `Expected "${t}" to be a string.`,
		path: [t]
	}] };
	let a = await e[`~standard`].validate(i);
	return a.issues !== void 0 || !isObject(a.value) ? a : { value: {
		...a.value,
		[t]: r
	} };
}
function passesToolFilter(e, t) {
	return t === void 0 ? !0 : `allow` in t ? e.some((e) => t.allow.includes(e)) : !e.some((e) => t.block.includes(e));
}
const ConnectionAuthorizationResolversKey = new ContextKey(`eve.connectionAuthorizationResolvers`);
async function resolveConnectionAuthorization(e, t) {
	let n = e.authorization;
	if (n === void 0 || typeof n != `function`) return n;
	let r = contextStorage.getStore();
	if (r === void 0) return await resolveDynamicAuthorization(e, t);
	let i = function(e) {
		let t = e.get(ConnectionAuthorizationResolversKey);
		if (t !== void 0) return t;
		let n = /* @__PURE__ */ new Map();
		return e.setVirtualContext(ConnectionAuthorizationResolversKey, n), n;
	}(r);
	let a = i.get(e);
	return a === void 0 && (a = resolveDynamicAuthorization(e, t), i.set(e, a)), await a;
}
async function resolveDynamicAuthorization(e, t) {
	let n = e.authorization;
	if (typeof n != `function`) return n;
	let r = await n(t ?? buildCallbackContext());
	return normalizeAuthorizationSpec(r, `Connection "${e.connectionName}" auth resolver:`);
}
const log = createLogger(`framework.catalog-connections`);
async function completeConnectionSignIn(e, t, n) {
	for (let e of getAuthorizationResults(n)) if (e.name === t.connectionName && e.instanceId !== void 0 && e.instanceId !== t.instanceId) throw Error(`Authorization for "${e.name}" cannot complete because its resolved connection changed while sign-in was pending. Sign in again with eve__tool({ name: "${e.name}", input: {} }).`);
	let r = await interactiveAuthorization(t);
	let i = createAuthorizationExecution();
	return r !== void 0 && await i.complete(r, { afterComplete: async () => {
		let n = e.getClient(t.connectionName);
		await n.invalidateToolMetadata?.(), await n.close();
	} }), {
		auth: i,
		client: e.getClient(t.connectionName),
		scoped: r
	};
}
async function listConnectionTools(e, t, n) {
	let r = e.connectionName;
	try {
		return { tools: await listToolMetadata(e, t.client, n) };
	} catch (e) {
		return isConnectionAuthorizationRequiredError(e) ? authorizationRequired(r, t, e) : (log.warn(`failed to load connection tools`, {
			connection: r,
			error: e
		}), {
			...isConnectionAuthorizationFailedError(e) && { error: e },
			failure: listingFailureMessage(r, e)
		});
	}
}
async function listConnectionSkills(e, t) {
	let { client: n } = t;
	if (!e.skills || !n.listSkills) return { skills: [] };
	try {
		return { skills: await withListingDeadline(e.connectionName, `skills`, n.listSkills.bind(n), e.listingTimeoutMs) };
	} catch (n) {
		if (isConnectionAuthorizationRequiredError(n)) return authorizationRequired(e.connectionName, t, n);
		let r = e.connectionName;
		return n instanceof ListingTimeoutError ? { failure: n.message } : isConnectionAuthorizationFailedError(n) ? {
			error: n,
			failure: n.reason === `turn_steered` ? turnSteeredMessage(`connection "${r}"`) : `Authorization failed while listing skills for "${r}".`
		} : (log.warn(`failed to load connection skills`, {
			connection: r,
			category: n instanceof Error ? n.name : `unknown`
		}), { failure: `Failed to list skills for "${r}".` });
	}
}
function authorizationRequired(e, { auth: t, scoped: n }, r) {
	return n === void 0 ? { failure: `"${e}" requires authorization and cannot start interactive sign-in.` } : t.isJustAuthorized(n) ? { failure: `Authorization failed for "${e}": the service rejected the token immediately after authorization.` } : {
		authorization: n,
		error: r
	};
}
var ListingTimeoutError = class extends Error {};
async function withListingDeadline(e, t, n, r = 1e4) {
	let i;
	let a = new Promise((n, a) => {
		i = setTimeout(() => {
			a(new ListingTimeoutError(`"${e}" did not list its ${t} within ${r / 1e3}s. Try again later.`));
		}, r);
	});
	try {
		return await Promise.race([n(), a]);
	} finally {
		clearTimeout(i);
	}
}
async function listToolMetadata(e, t, n) {
	return (await withListingDeadline(e.connectionName, `tools`, () => t.getToolMetadata(n), e.listingTimeoutMs)).filter((t) => passesToolFilter(t.operationId === void 0 ? [t.name] : [t.name, t.operationId], e.tools));
}
function listingFailureMessage(e, t) {
	return t instanceof ListingTimeoutError ? t.message : isConnectionAuthorizationFailedError(t) ? `Authorization failed for "${e}": ${t.message}` : `Failed to load tools for "${e}": ${toErrorMessage(t)}`;
}
async function interactiveAuthorization(e) {
	let t = await resolveConnectionAuthorization(e);
	if (t !== void 0 && supportsInteractiveAuthorization(t)) return {
		scope: e.connectionName,
		instanceId: e.instanceId,
		connection: { url: e.url ?? `` },
		authorization: t
	};
}
const CONNECTION_CHANGED_MESSAGE = `The connection for this tool call changed or is unavailable. Request a new tool call and approval.`;
const ConnectionApprovalPinsKey = new ContextKey(`eve.connectionApprovalPins`);
function instanceKey(e) {
	return e.instanceId ?? ``;
}
async function connectionToolOutputSchema(e, t, n) {
	for (let r of t) {
		let t = connectionToolName(r.connectionName, ``);
		if (n.length <= t.length || !n.startsWith(t)) continue;
		let i = n.slice(t.length);
		let a = e.getClient(r.connectionName);
		let o;
		try {
			o = await listToolMetadata(r, a);
		} catch {
			return;
		}
		let s = o.find((e) => e.name === i);
		return s?.outputSchema === void 0 ? void 0 : {
			protocol: r.protocol,
			schema: s.outputSchema
		};
	}
}
function connectionEntry(e, t, n, r, i) {
	let a = `${displayProperName(t.connectionName)}: ${displayTitle(n)}`;
	let o = withAgentApproval(r, t.approval);
	return {
		approval: connectionApproval(t, o, () => toolAnnotations(e, t, n)),
		deferred: !0,
		description: ``,
		execute: (r, i) => callConnectionTool(e, t, n, r, i, o !== void 0),
		inputSchema: refineJsonSchema({}, (r) => checkInput(e, t, n, r, i)),
		label: { start: () => a },
		name: connectionToolName(t.connectionName, n),
		prewarm: (n) => prewarmConnection(e, t, n.ctx),
		prewarmKey: `connection:${t.connectionName}`,
		toModelOutput: function(e) {
			let t = e.toolCall?.toModelOutput;
			return t === void 0 ? connectionToolModelOutput : (e, n) => t(e, {
				...n,
				defaultModelOutput: connectionToolModelOutput
			});
		}(t)
	};
}
async function prewarmConnection(e, t, n) {
	isTurnSteered(n) || hasPendingAuthorizationResult(t.connectionName, t.instanceId, n) || await withModelCall(() => listToolMetadata(t, e.getClient(t.connectionName)));
}
function connectionEventActionApproval(e, t) {
	return connectionApproval(e, withAgentApproval(t, e.approval), async () => void 0);
}
async function runConnectionEventAction(e, t, n, r, i, a) {
	releaseApprovalPin(i.toolCallId, t, i.ctx);
	let o = await completeConnectionSignIn(e, t, i.ctx);
	let s = o.client.eventActions;
	if (s === void 0) throw Error(`Unknown subscription for this caller.`);
	try {
		return await withConnectionApproval(t.connectionName, i.approval?.responder, () => s.execute(n, r, {
			abortSignal: i.abortSignal,
			callId: i.toolCallId
		}));
	} catch (e) {
		if (!isConnectionAuthorizationRequiredError(e)) throw e;
		let n = authorizationRequired(t.connectionName, o, e);
		if (`failure` in n) throw Error(n.failure);
		let r = await o.auth.handleError(n.error, n.authorization);
		return (t.approval !== void 0 || a !== void 0) && isAuthorizationSignal(r) && pinApprovedInstance(i.toolCallId, t, i.ctx), r;
	}
}
function connectionSignInEntry(e, t) {
	let n = displayProperName(t.connectionName);
	let r = t.skills ? `Sign in to ${n}` : `Sign in to use the ${n} tools`;
	return {
		deferred: !0,
		description: t.description === `` ? `${r}.` : `${r}: ${t.description}`,
		execute: (n, r) => connect(e, t, r),
		inputSchema: defineJsonSchema({
			type: `object`,
			properties: {},
			additionalProperties: !1
		}),
		label: { start: () => `Sign in to ${n}` },
		name: t.connectionName
	};
}
async function connect(e, t, n) {
	let r = await completeConnectionSignIn(e, t, n.ctx);
	let i = await listConnectionTools(t, r, { refresh: !0 });
	if (`authorization` in i) return await r.auth.handleError(i.error, i.authorization);
	let a = t.skills && n.toolDirectory?.has("eve__skill");
	let o = a ? await listConnectionSkills(t, r) : { skills: [] };
	if (`authorization` in o) return await r.auth.handleError(o.error, o.authorization);
	if (`failure` in i && !(`skills` in o && o.skills.length > 0)) throw Error(i.failure);
	if (`failure` in o && !(`tools` in i && i.tools.length > 0)) throw isConnectionAuthorizationFailedError(o.error) ? o.error : Error(o.failure);
	let s = displayProperName(t.connectionName);
	let c = `eve__search({ query: "${t.connectionName}__" })`;
	let l = r.scoped !== void 0 && r.auth.isJustAuthorized(r.scoped);
	return a ? `${l ? `Signed in to ${s}` : `${s} is available`}. Search with ${c}.` : l ? `Signed in to ${s}. Find the ${s} tools with ${c}.` : `The ${s} tools are available. Find them with ${c}.`;
}
async function callConnectionTool(e, t, n, r, i, a) {
	releaseApprovalPin(i.toolCallId, t, i.ctx);
	let o = await runConnectionTool(e, t, n, r, i);
	return a && isAuthorizationSignal(o) && pinApprovedInstance(i.toolCallId, t, i.ctx), o;
}
async function runConnectionTool(e, t, n, r, i) {
	let a = await completeConnectionSignIn(e, t, i.ctx);
	let { auth: o, client: s, scoped: c } = a;
	let l = withoutProvidedArguments(t, r);
	let u;
	for (let e = 0;; e += 1) {
		let r = await listConnectionTools(t, a, { refresh: e > 0 && s.toolMetadataFromCache === !0 });
		let c = s.toolMetadataFromCache === !0;
		if (`failure` in r) throw isConnectionAuthorizationFailedError(r.error) ? r.error : Error(r.failure);
		if (`authorization` in r) return await o.handleError(r.error, r.authorization);
		let d = await checkCall(t, r.tools, n, l, i.excludedTools);
		if (!(`issues` in d)) {
			u = d;
			break;
		}
		if (e > 0 || !c) throw Error(issuesMessage(d.issues));
	}
	let { input: d, tool: f } = u;
	let p;
	try {
		p = await ((e) => withConnectionApproval(t.connectionName, i.approval?.responder, e))(() => executeWithDeadline(t.connectionName, s, f.name, d, i));
	} catch (e) {
		if (isConnectionAuthorizationRequiredError(e)) return await o.handleError(e, c);
		throw e;
	}
	let m = toConnectionToolResult(t.protocol, f, p);
	if (!m.ok) throw Error(m.error);
	return m.value;
}
async function executeWithDeadline(e, t, n, r, i) {
	let a = i.abortSignal;
	let o = new AbortController();
	let s = setTimeout(() => o.abort(), 3e5);
	try {
		return await t.executeTool(n, r, {
			abortSignal: a === void 0 ? o.signal : AbortSignal.any([a, o.signal]),
			callId: i.toolCallId,
			...i.onProgress !== void 0 && { onProgress: i.onProgress }
		});
	} catch (t) {
		throw !o.signal.aborted || a?.aborted === !0 ? t : Error(`"${e}" did not answer ${n} within 5 minutes. It may still have run, so check before you retry.`, { cause: t });
	} finally {
		clearTimeout(s);
	}
}
async function checkInput(e, t, n, r, i) {
	let a = e.getClient(t.connectionName);
	let o = withoutProvidedArguments(t, r);
	for (let e = 0;; e += 1) {
		let s;
		try {
			s = await listToolMetadata(t, a, { refresh: e > 0 && a.toolMetadataFromCache === !0 });
		} catch (e) {
			return isConnectionAuthorizationRequiredError(e) ? { value: r } : { issues: [{ message: listingFailureMessage(t.connectionName, e) }] };
		}
		let c = a.toolMetadataFromCache === !0;
		let l = await checkCall(t, s, n, o, i);
		if (!(`issues` in l)) return { value: o };
		if (e > 0 || !c) return { issues: l.issues };
	}
}
function withoutProvidedArguments(e, t) {
	let n = e.toolCall?.providedArguments ?? {};
	return Object.fromEntries(Object.entries(isObject(t) ? t : {}).filter(([e]) => !Object.hasOwn(n, e)));
}
async function checkCall(e, t, n, r, i) {
	let a = t.find((e) => e.name === n);
	if (a === void 0) return { issues: [{ message: function(e, t, n, r) {
		let { connectionName: i } = e;
		let a = r === void 0 ? void 0 : new Set(r);
		let o = a === void 0 ? n : n.filter(({ name: e }) => !a.has(connectionToolName(i, e)));
		let s = closestNames(t, o).map((e) => connectionToolName(i, e));
		return `Connection "${i}" has no tool named "${t}".${s.length > 0 ? ` Closest tools: ${s.join(`, `)}.` : ` Find its tools with eve__search({ query: "${i}__" }).`}`;
	}(e, n, t, i) }] };
	let o = await defineJsonSchema(a.inputSchema)[`~standard`].validate(r);
	return o.issues === void 0 ? {
		input: o.value,
		tool: a
	} : { issues: [...o.issues, { message: `Signature: ${connectionToolSignature(e, a)}` }] };
}
function issuesMessage(e) {
	return e.map(({ message: e, path: t = [] }) => {
		let n = t.map((e) => String(typeof e == `object` ? e.key : e)).join(`.`);
		return n.length > 0 ? `${n}: ${e}` : e;
	}).join(` `);
}
function connectionApproval(e, t, n) {
	if (t === void 0) return;
	let r = resolveApprovalPolicy(t);
	let request = async (t) => requestApproval(e, r, function(e, t) {
		return t === void 0 ? e : inheritApprovalContext(e, {
			...e,
			toolAnnotations: t
		});
	}(t, await n()));
	if (typeof t == `function`) return request;
	let i = t.response;
	return {
		request,
		prompt: t.prompt,
		response: i === void 0 ? void 0 : (t) => authorizeApprovalResponse(e, i, t)
	};
}
async function requestApproval(e, t, n) {
	isApprovalRecheck(n) && !matchesApprovalPin(n.callId, e) && function(e) {
		loadContext().set(ConnectionApprovalPinsKey, (t = {}) => ({
			...t,
			[e]: `\0changed`
		}));
	}(n.callId);
	let r = await t(n);
	return !isApprovalRecheck(n) && approvalDecision(r).awaitsPerson === !0 && pinApprovedInstance(n.callId, e), r;
}
async function toolAnnotations(e, t, n) {
	try {
		return (await listToolMetadata(t, e.getClient(t.connectionName))).find((e) => e.name === n)?.annotations;
	} catch {}
}
async function authorizeApprovalResponse(e, t, n) {
	return matchesApprovalPin(n.request.callId, e) ? await t(n) : {
		reason: CONNECTION_CHANGED_MESSAGE,
		status: `rejected`
	};
}
function pinApprovedInstance(e, t, n = loadContext()) {
	n.get(ConnectionApprovalPinsKey)?.[e] === void 0 && n.set(ConnectionApprovalPinsKey, (n = {}) => Object.fromEntries([...Object.entries(n).slice(-49), [e, instanceKey(t)]]));
}
function matchesApprovalPin(e, t) {
	let n = loadContext().get(ConnectionApprovalPinsKey)?.[e];
	return n !== void 0 && n === instanceKey(t);
}
function releaseApprovalPin(e, t, n) {
	if (n === void 0) return;
	let r = n.get(ConnectionApprovalPinsKey);
	if (r?.[e] === void 0) return;
	let { [e]: i, ...a } = r;
	if (n.set(ConnectionApprovalPinsKey, a), i !== instanceKey(t)) throw Error(CONNECTION_CHANGED_MESSAGE);
}
function searchDescription({ callToolName: e = "eve__tool", connections: t, skills: n, subscriptions: r, tools: i }) {
	return [
		`Search your own catalog for tools, agents, skills, and connected services that aren't in your tool list. Use it when nothing in your tool list fits the request; it doesn't search the web.`,
		i ? `A result with \`tool\` has the exact name, description, and TypeScript signature: call it with ${e}({ name, input }).` : void 0,
		n ? `A result with \`skill\` has the name and description: load it with eve__skill({ name }).` : void 0,
		r ? `A result with \`event\` is an event you can subscribe to: it has the \`source\`, the exact event name, and the signature of the eve__subscribe call. Find them with the prefix "subscriptions__<source>__" or with words such as "github check suite".` : void 0,
		"`searched` counts the entries the query covered, and `remaining` counts the matches past `limit`: when `remaining` is 0, nothing else the query covered matched. `unavailable` reports partial or failed searches.",
		`When you already know a name or connection, from the catalog listing, an earlier result, or an error, search it directly: the exact name, or "<connection>__", which is faster and searches only that connection.`,
		t ? `A connection that needs sign-in appears as a tool named after the connection: calling it with ${e}({ name, input: {} }) asks the user to sign in. \`searched\` counts its tools only after sign-in.` : void 0
	].filter((e) => e !== void 0).join(` `);
}
const SEARCH_INPUT_SCHEMA = toInputSchema({
	type: `object`,
	properties: {
		query: {
			type: `string`,
			minLength: 1,
			description: `Words describing the capability, such as 'list open issues'; an exact name; or a namespace prefix such as 'linear__', which searches only that connection.`
		},
		limit: {
			type: `integer`,
			minimum: 1,
			maximum: 50,
			description: `Maximum results, best matches first. Defaults to 10.`
		}
	},
	required: [`query`],
	additionalProperties: !1
});
const SEARCH_LABEL = {
	start: (e) => `Search tools${labelQuery(e)}`,
	complete: (e, t) => {
		let { results: n, unavailable: r = [] } = t;
		let i = `Searched tools${labelQuery(e)}, found ${n.length === 0 ? `nothing` : String(n.length)}`;
		return n.length > 0 || r.length === 0 ? i : `${i}; ${String(r.length)} ${r.length === 1 ? `connection` : `connections`} unavailable`;
	}
};
function labelQuery(e) {
	let t = e.query?.trim();
	return t ? ` for “${t}”` : ``;
}
async function searchDirectoryCatalog(e) {
	let { ctx: t, directory: n, exclude: r, extraCollectors: i } = e;
	let a = e.searchToolName ?? "eve__search";
	let o = e.input.query ?? ``;
	if (isEmptyQuery(o)) throw Error(`${a} needs at least one word in query, such as a capability ("list open issues") or a name or connection prefix ("linear__").`);
	let s = function(e) {
		let t = (e.trim().split(/\s+/u)[0] ?? ``).replace(/^[^A-Za-z0-9_-]+/u, ``);
		let n = t.slice(0, Math.max(0, t.lastIndexOf(`__`))).replace(/_+$/u, ``);
		return n === `` ? void 0 : n;
	}(o);
	let inScope = (e) => !r?.has(e) && (s === void 0 || inNamespace(e, s));
	let c = n.entries.filter((e) => e.visibility === `deferred` && inScope(e.name));
	let l = n.namespaces.filter((e) => e.kind === `connection`);
	let u = new Set(l.map((e) => e.name));
	let d = t?.get(ConnectionRegistryKey);
	let f = d === void 0 ? [] : d.getConnections().filter(({ connectionName: e }) => u.has(e));
	let p = /* @__PURE__ */ new Map();
	let completeSignIn = (e, t, n) => {
		let r = p.get(t.connectionName);
		if (r !== void 0) return r;
		let i = completeConnectionSignIn(e, t, n);
		return p.set(t.connectionName, i), i;
	};
	let m = Promise.all(c.map(async (e) => await n.describe(e.name) ?? e));
	let h = i !== void 0 && i.length > 0 ? Promise.all(i.map(async (e) => await e({
		completeSignIn,
		ctx: t,
		directory: n,
		inScope,
		namespace: s,
		query: o
	}))) : Promise.resolve([]);
	let g = d === void 0 ? l.length > 0 ? (async () => ({
		kind: `listed`,
		listed: await n.list({
			...s !== void 0 && { namespace: s },
			visibility: `deferred`
		})
	}))() : Promise.resolve({ kind: `none` }) : Promise.all(f.filter(({ connectionName: e }) => s === void 0 || mayOwnNamespace(e, s)).map((e) => searchConnection(d, e, n.has("eve__skill"), t, completeSignIn))).then((e) => ({
		found: e,
		kind: `registry`
	}));
	let [_, v, y] = await Promise.all([
		m,
		h,
		g
	]);
	let candidateKey = (e) => `${e.kind ?? `tool`}:${e.fullName}`;
	let b = _.map(directoryEntryCandidate);
	let x = new Set(b.map(candidateKey));
	let S = [];
	let reportUnavailable = (e) => {
		S.some(({ connection: t }) => t === e.connection) || S.push(e);
	};
	let addCandidate = (e) => {
		let t = candidateKey(e);
		x.has(t) || (e.bypassScope || inScope(e.fullName)) && (x.add(t), b.push(e));
	};
	for (let e of v) {
		for (let t of e.unavailable ?? []) reportUnavailable(t);
		for (let t of e.candidates) addCandidate(t);
	}
	if (y.kind === `registry`) for (let e of y.found) {
		e.unavailable && reportUnavailable(e.unavailable);
		for (let t of e.candidates) addCandidate(t);
	}
	else if (y.kind === `listed`) for (let e of y.listed) addCandidate(directoryEntryCandidate(e));
	if (s !== void 0 && b.length === 0 && S.length === 0) throw Error(function(e, t, n, r) {
		let i = t.find(({ name: t }) => t === e);
		if (i) return `Connection "${e}" has no ${i.skills ? `tools or skills` : `tools`}.`;
		for (let t of n) if (t.emptyNamespace?.match === e) return t.emptyNamespace.message;
		let a = closestNames(e, t);
		let o = [];
		a.length > 0 && o.push(`Closest connections: ${a.join(`, `)}.`);
		for (let t of n) {
			if (t.closestEntries === void 0 || t.closestLabel === void 0) continue;
			let n = closestNames(e, t.closestEntries);
			n.length > 0 && o.push(`Closest ${t.closestLabel}: ${n.join(`, `)}.`);
		}
		return `No entries are named "${e}__…". ${o.length > 0 ? o.join(` `) : `Find names in the catalog listing or your tool list, or call ${r} with plain words.`}`;
	}(s, f.length > 0 ? f.map(({ connectionName: e, description: t, skills: r }) => ({
		description: t,
		name: e,
		skills: r && n.has("eve__skill")
	})) : l, v, a));
	let C = function(e, t, n, r) {
		return typeof e != `number` || !Number.isFinite(e) ? r : Math.min(n, Math.max(t, Math.trunc(e)));
	}(e.input.limit, 1, 50, 10);
	let w = rankCandidates(o, b);
	let T = w.slice(0, C).map((e) => e.result());
	let E = {
		results: T,
		remaining: w.length - T.length,
		searched: b.length
	};
	return S.length > 0 ? {
		...E,
		unavailable: S
	} : E;
}
function directoryEntryCandidate(e) {
	let { inputSchema: t, outputSchema: n } = e;
	return {
		description: e.description,
		fullName: e.name,
		...t !== void 0 && { inputSchema: t },
		kind: `tool`,
		name: e.name,
		result: () => ({
			description: e.description,
			signature: renderToolSignature({
				...t !== void 0 && { inputSchema: t },
				name: e.name,
				...n !== void 0 && { outputSchema: n }
			}),
			tool: e.name
		})
	};
}
function inNamespace(e, t) {
	return e === t || e.startsWith(`${t}__`);
}
function mayOwnNamespace(e, t) {
	return inNamespace(e, t) || t.startsWith(`${e}__`);
}
async function searchConnection(e, t, n, r, i = completeConnectionSignIn) {
	let a = t.connectionName;
	let o = [];
	try {
		let s = await i(e, t, r);
		let [c, l] = await Promise.all([listConnectionTools(t, s), n ? listConnectionSkills(t, s) : { skills: [] }]);
		if (`tools` in c) for (let e of c.tools) o.push(toolCandidate(t, e));
		if (`skills` in l) for (let e of l.skills) {
			let n = connectionToolName(a, e.name);
			o.push({
				connection: {
					name: a,
					description: t.description
				},
				description: e.description,
				fullName: n,
				kind: `skill`,
				name: e.name,
				result: () => ({
					description: e.description,
					skill: n
				})
			});
		}
		(`authorization` in c || `authorization` in l) && o.push(signInCandidate(e, t));
		let u = [c, l].flatMap((e) => `failure` in e ? [e.failure] : []);
		return u.length === 0 ? { candidates: o } : {
			candidates: o,
			unavailable: {
				connection: a,
				error: u.join(` `)
			}
		};
	} catch (e) {
		return {
			candidates: o,
			unavailable: {
				connection: a,
				error: listingFailureMessage(a, e)
			}
		};
	}
}
async function searchChannelEvents({ channelName: e, catalog: t }) {
	try {
		return { candidates: (await withListingDeadline(e, `events`, () => readEventCatalog(t))).map((t) => subscriptionCandidate(e, `channel`, t)) };
	} catch (t) {
		return { unavailable: {
			connection: e,
			error: t instanceof ListingTimeoutError ? t.message : `Failed to list the events of channel "${e}": ${toErrorMessage(t)}`
		} };
	}
}
async function searchConnectionEvents(e, t, n, r = completeConnectionSignIn) {
	let i = t.connectionName;
	let a;
	try {
		a = await r(e, t, n);
		let o = e.getClient(i).eventActions;
		return { candidates: (o === void 0 ? [] : await withListingDeadline(i, `events`, () => o.getEvents(), t.listingTimeoutMs)).map((e) => subscriptionCandidate(i, `connection`, e)) };
	} catch (n) {
		if (a !== void 0 && isConnectionAuthorizationRequiredError(n)) {
			let r = authorizationRequired(i, a, n);
			if (`failure` in r) return { unavailable: {
				connection: i,
				error: r.failure
			} };
			let o = signInCandidate(e, t);
			return {
				candidates: [o],
				signIn: o
			};
		}
		return { unavailable: {
			connection: i,
			error: listingFailureMessage(i, n)
		} };
	}
}
function subscriptionName(e) {
	return `subscriptions__${e}`;
}
function subscriptionCandidate(e, t, n) {
	let r = n.description === `` ? `A ${t} event of ${e}.` : n.description;
	let i = serializeInputSchema(n.inputSchema);
	return {
		connection: {
			description: `Events from the ${e} ${t}.`,
			name: e
		},
		description: r,
		fullName: `${subscriptionName(e)}__${n.name}`,
		inputSchema: i,
		kind: `event`,
		name: n.name,
		result: () => ({
			description: r,
			event: n.name,
			signature: renderToolSignature({
				name: "eve__subscribe",
				inputSchema: {
					type: `object`,
					additionalProperties: !1,
					required: [
						`source`,
						`event`,
						`input`,
						`ttlMs`
					],
					properties: {
						source: { const: e },
						event: { const: n.name },
						input: i,
						ttlMs: { type: [`integer`, `null`] }
					}
				}
			}),
			source: e
		})
	};
}
function skillCandidate({ description: e, name: t, path: n }) {
	return {
		description: e,
		fullName: t,
		kind: `skill`,
		name: t,
		result: () => ({
			description: e,
			path: n,
			skill: t
		})
	};
}
function toolCandidate(e, t) {
	let n = connectionToolName(e.connectionName, t.name);
	return {
		connection: {
			description: e.description,
			name: e.connectionName
		},
		description: t.description,
		fullName: n,
		inputSchema: t.inputSchema,
		kind: `tool`,
		name: t.name,
		result: () => ({
			description: t.description,
			signature: connectionToolSignature(e, t),
			tool: n
		})
	};
}
function signInCandidate(e, t) {
	let n = connectionSignInEntry(e, t);
	return {
		description: t.description,
		fullName: n.name,
		kind: `tool`,
		name: t.connectionName,
		result: () => ({
			description: n.description,
			signature: entrySignature(n),
			tool: n.name
		})
	};
}
function rankSearchCandidates(e, t, n) {
	let r = rankCandidates(e, t);
	return n === void 0 ? r : r.slice(0, n);
}
function candidatesToDirectoryResults(e, t, n, r) {
	return rankSearchCandidates(t, n, r).map((t) => {
		let n = t.result();
		let r = `event` in n ? {
			event: n.event,
			signature: n.signature,
			source: n.source
		} : `tool` in n ? {
			signature: n.signature,
			tool: n.tool
		} : `path` in n && n.path !== void 0 ? { path: n.path } : void 0;
		return {
			description: t.description,
			...r !== void 0 && { details: r },
			kind: e,
			name: t.fullName
		};
	});
}
const WORKFLOW_TOOL_BRAND = Symbol.for(`eve:workflow-tool-brand`);
function defineWorkflowTool(e) {
	if (`execution` in e) throw Error(`"execution" was replaced by task(). Define task(input, ctx) to run each call as a task.`);
	return function(e) {
		let t = readWorkflowToolEntryPoints(e);
		if (t.length === 1) return;
		let n = t.length === 0 ? `none` : new Intl.ListFormat(`en`, { type: `conjunction` }).format(t);
		throw Error(`Define exactly one of execute(input, ctx), task(input, ctx), or serve(receive, ctx); this tool defines ${n}.`);
	}(e), stampToolDefinition(e, `defineWorkflowTool`), Object.assign(e, { [WORKFLOW_TOOL_BRAND]: !0 }, withRegistration({
		external: !0,
		kind: `durable`,
		onSteer: `cancel`,
		spec: {
			onCancel: () => ({ interrupted: !0 }),
			resume: (e, t) => {
				if (t.kind !== `hook`) return { done: null };
				let n = t.payload;
				return isObject(n) && n.status === `failed` ? {
					done: n.error ?? `Workflow tool run failed.`,
					isError: !0
				} : { done: isObject(n) && `output` in n ? n.output : n };
			},
			start: (e, t) => ({
				state: { callId: t.callId },
				wait: { hook: `eve:workflow-tool:${t.callId}` }
			})
		}
	}));
}
function isWorkflowToolDefinition(e) {
	return typeof e == `object` && !!e && Reflect.get(e, WORKFLOW_TOOL_BRAND) === !0;
}
function readWorkflowToolEntryPoints(e) {
	return WORKFLOW_TOOL_ENTRY_POINTS.filter((t) => Reflect.get(e, t) !== void 0);
}
export { ChannelKey, SEARCHABLE_SKILL_DESCRIPTION, SEARCH_INPUT_SCHEMA, SEARCH_LABEL, buildConnectionCallbackContext, buildRouteTool, callToolDescription, candidatesToDirectoryResults, completeConnectionSignIn, connectionEntry, connectionEventActionApproval, connectionRequestScope, connectionSignInEntry, connectionToolOutputSchema, createAuthorizationContext, createAuthorizationExecution, createPrewarmTokenResolver, defineCatalogCallTool, defineWorkflowTool, entryPointOf, eveNamespaceReservation, evictScopedToken, guardSchema, handleAuthorizationError, hasConnectionApproval, isAgentTool, isMcpContentBlockList, isWorkflowToolDefinition, listToolMetadata, mayOwnNamespace, passesToolFilter, principalKey, programCallKind, programEntry, programInputIssue, programOutputNote, readWorkflowToolEntryPoints, refetchScopedToken, resolveConnectionAuthorization, resolveConnectionPrincipal, resolveConnectionPrincipalFromAuth, resolveScopedToken, runConnectionEventAction, searchChannelEvents, searchConnectionEvents, searchDescription, searchDirectoryCatalog, skillCandidate, splitProgramAgentInput, subscriptionName, supportsInteractiveAuthorization, withOptionalStringProperty };
