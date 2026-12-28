import { e } from "./eve149.mjs";
import { isEveDevEnvironment } from "./eve80.mjs";
import { isDefinedModel } from "./eve37.mjs";
import { MODEL_HELPERS, developmentModelBrokerAvailable, readDevelopmentModelCredential, resolveConnectionValue, resolveGatewayModelCredential, w } from "./eve146.mjs";
import { flattenAgentConfigExtensions, instructionEntriesOf, isDynamicSentinel, isRemoteAgentDefinition } from "./eve87.mjs";
import { configuredModelIdOf } from "./eve152.mjs";
import { isDynamicModelDefinition } from "./eve134.mjs";
import { serializeInputSchema, serializeOutputSchema, toInputSchema, toOutputSchema } from "./eve52.mjs";
import { isDisabledToolSentinel } from "./eve86.mjs";
import { isWorkflowToolDefinition } from "./eve95.mjs";
import { isWebSearchToolDefinition } from "./eve54.mjs";
import { loadHostMetadata, readWorkflowFunctionId, resolveSessionAgentFromSource } from "./eve8.mjs";
import { isScheduleCollectionDefinition } from "./eve161.mjs";
import { workflowCallbackErrorMessage } from "./eve71.mjs";
import { resolveNitroCompiledArtifactsSource } from "./eve241.mjs";
import { randomUUID } from "node:crypto";
import { mkdir, rm, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { isErrnoCode, isObject } from "./eve19.mjs";
import { cr } from "./eve77.mjs";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
const GATEWAY_PROVIDER = `gateway`;
function classifyModelRouting(e, t) {
	if (isDefinedModel(e)) return {
		kind: `external`,
		provider: gatewayTarget(e.id)
	};
	if (typeof e == `string`) {
		let n = {
			kind: `gateway`,
			target: gatewayTarget(e)
		};
		let r = readByokProvider(t);
		return r !== void 0 && (n.byok = r), n;
	}
	if (typeof e.provider != `string`) throw Error("Cannot classify model routing: the authored model has no string `provider`.");
	let n = typeof e.modelId == `string` ? e.modelId : ``;
	let r = e.provider.split(`.`)[0];
	if (r === GATEWAY_PROVIDER) {
		let e = {
			kind: `gateway`,
			target: gatewayTarget(n)
		};
		let r = readByokProvider(t);
		return r !== void 0 && (e.byok = r), e;
	}
	return {
		kind: `external`,
		provider: r
	};
}
function gatewayTarget(e) {
	return e.split(`/`)[0];
}
function readByokProvider(e) {
	let t = e?.[GATEWAY_PROVIDER];
	if (typeof t != `object` || !t) return;
	let n = t.byok;
	if (typeof n != `object` || !n) return;
	let [r] = Object.keys(n);
	return r;
}
MODEL_HELPERS.chatgpt.defaultModel;
function isChatGptModelRouting(e) {
	return e?.kind === `external` && e.provider === `codex`;
}
function hasEnvValue(e) {
	return e !== void 0 && e.trim().length > 0;
}
function resolveGatewayCredential(e) {
	let t = e.apiKeyFile === void 0 ? e.apiKeyInEnv === !0 ? { kind: `shell` } : void 0 : {
		kind: `env-file`,
		path: e.apiKeyFile
	};
	let n = e.oidcFile !== void 0 || e.oidcAvailable === !0;
	if (t !== void 0) return {
		credential: `api-key`,
		source: t
	};
	if (n) return e.oidcFile === void 0 ? { credential: `oidc` } : {
		credential: `oidc`,
		file: e.oidcFile
	};
}
function resolveModelEndpointStatus(e, t, n) {
	if (e.kind === `external`) return isChatGptModelRouting(e) && n !== void 0 ? {
		kind: `chatgpt`,
		...n
	} : {
		kind: `external`,
		provider: e.provider
	};
	if (t.account) return {
		kind: `gateway`,
		connected: !0,
		credential: `oauth`,
		team: t.team
	};
	let r = resolveGatewayCredential({
		apiKeyInEnv: t.apiKey,
		oidcAvailable: t.oidc
	});
	return r === void 0 ? {
		kind: `gateway`,
		connected: !1
	} : {
		kind: `gateway`,
		connected: !0,
		credential: r.credential
	};
}
function defaultModuleSource(e, t, n) {
	let r = Object.entries(e.bindings).find(([, e]) => e.logicalPath === t);
	if (r !== void 0) {
		let [e, n] = r;
		return sourceProjection({
			exportName: `default`,
			logicalPath: t,
			sourceId: e,
			sourceKind: `module`
		}, n.owner, n);
	}
	return sourceProjection({
		exportName: `default`,
		logicalPath: t,
		sourceId: n,
		sourceKind: `module`
	}, { kind: `application` }, {
		backing: {
			externalDependencies: [],
			kind: `filesystem`,
			sourcePath: `${e.agentRoot}/${t}`
		},
		logicalPath: t,
		owner: { kind: `application` },
		usage: {
			compile: !0,
			runtimeEntry: !0
		}
	});
}
function buildAgentInfoResponse(e, t) {
	let { hostMetadata: n, schedules: r } = e;
	let i = flattenAgentConfigExtensions(e.agentConfig);
	let a = n.nodes["__root__"];
	let o = i.name ?? n.agentName;
	let s = Object.entries(a.bindings).find(([, e]) => e.logicalPath === `agent.ts` || e.logicalPath === `agent.js`);
	let c = s === void 0 ? {
		binding: {
			backing: {
				externalDependencies: [],
				kind: `filesystem`,
				sourcePath: `${a.agentRoot}/agent.ts`
			},
			logicalPath: `agent.ts`,
			owner: { kind: `application` }
		},
		exportName: `default`,
		logicalPath: `agent.ts`,
		owner: { kind: `application` },
		sourceId: `agent.ts`,
		sourceKind: `module`
	} : sourceProjection({
		exportName: `default`,
		logicalPath: s[1].logicalPath,
		sourceId: s[0],
		sourceKind: `module`
	}, s[1].owner, s[1]);
	let l = function(e) {
		let t = Object.values(e.nodes).flatMap((e) => e.sourceComposition.entries).map((e) => {
			let t = {
				kind: e.kind,
				logicalPath: e.source.logicalPath,
				owner: e.source.owner,
				sourceId: e.source.sourceId
			};
			return e.kind === `shadowed` ? {
				...t,
				winnerSourceId: e.winnerSourceId
			} : t;
		});
		return {
			disabled: t.filter((e) => e.kind === `disabled`),
			shadowed: t.filter((e) => e.kind === `shadowed`)
		};
	}(n);
	let u = function(e) {
		return Object.values(e.nodes).flatMap((e) => e.remoteAgents.map((e) => ({
			...sourceProjection(e, e.owner, e.binding),
			description: e.description,
			name: e.name,
			nodeId: e.nodeId,
			parentNodeId: e.parentNodeId,
			url: e.url
		})));
	}(n);
	let d = isDynamicModelDefinition(i.model);
	let f = i.model !== void 0 && typeof i.model != `function` && !d;
	let p = d ? void 0 : a.modelRouting ?? (f ? classifyModelRouting(i.model, i.modelOptions?.providerOptions) : void 0);
	let m = configuredModelIdOf(i.model) ?? `unknown`;
	let h = Object.entries(i.connections ?? {}).flatMap(([e, t]) => {
		let n = resolveConnectionValue({
			connectionName: e,
			exportName: `default`,
			logicalPath: `connections/${e}.ts`,
			sourceId: `inline:${o}:connection:${e}`,
			sourceKind: `module`
		}, t, { kind: `application` });
		if (n.kind !== `connection`) return [];
		let r = n.definition;
		return [{
			...defaultModuleSource(a, r.logicalPath, r.sourceId),
			connectionName: r.connectionName,
			description: r.description,
			hasApproval: !1,
			hasAuthorization: r.vercelConnect !== void 0,
			hasHeaders: !1,
			protocol: r.protocol,
			url: r.url
		}];
	});
	let g = [];
	let _ = [];
	for (let [e, [t, n]] of instructionEntriesOf(i.instructions).entries()) {
		let r = t === void 0 || t === `instructions` ? `instructions.` : `instructions/${t}.`;
		let o = Object.entries(a.bindings).find(([, e]) => e.logicalPath.startsWith(r) || t !== void 0 && e.logicalPath === `instructions/${t}`);
		let s = t === void 0 ? Array.isArray(i.instructions) ? `instructions/${e}.md` : `instructions.md` : t === `instructions` ? `instructions.md` : `instructions/${t}.md`;
		let c = t === void 0 || t === `instructions` ? `instructions.ts` : `instructions/${t}.ts`;
		if (isDynamicSentinel(n)) _.push({
			...defaultModuleSource(a, o?.[1].logicalPath ?? c, o?.[0] ?? `instructions:${t ?? e}`),
			slug: t ?? String(e)
		});
		else {
			let r = typeof n == `string` ? n : typeof n == `object` && n && `content` in n ? n.content : void 0;
			if (r === void 0) continue;
			let i = typeof n == `object` && n && `role` in n && n.role === `user` ? `user` : `system`;
			g.push({
				logicalPath: o?.[1].logicalPath ?? s,
				owner: o?.[1].owner ?? { kind: `application` },
				sourceId: o?.[0] ?? `instructions:${t ?? e}`,
				sourceKind: `markdown`,
				content: r,
				name: t ?? `instructions-${e}`,
				role: i
			});
		}
	}
	let v = [];
	let y = [];
	for (let [e, t] of Object.entries(i.tools ?? {})) {
		let n = defaultModuleSource(a, `tools/${e}.ts`, `tool:${e}`);
		if (isDynamicSentinel(t)) {
			y.push({
				...n,
				slug: e
			});
			continue;
		}
		if (typeof t != `object` || !t || isDisabledToolSentinel(t)) continue;
		let r = t;
		let i = serializeOutputSchema(toOutputSchema(r.outputSchema));
		v.push({
			...n,
			description: r.description ?? ``,
			hasAuth: !1,
			hasExecute: typeof r.execute == `function` || isWorkflowToolDefinition(r),
			hasModelOutputProjection: typeof r.toModelOutput == `function`,
			hasOutputSchema: i !== void 0,
			inputSchema: serializeInputSchema(toInputSchema(r.inputSchema ?? null)) ?? null,
			name: e,
			outputSchema: i,
			requiresApproval: r.approval !== void 0
		});
	}
	let b = [];
	let x = [];
	for (let [e, t] of Object.entries(i.skills ?? {})) {
		if (isDynamicSentinel(t)) {
			x.push({
				...defaultModuleSource(a, `skills/${e}.ts`, `skill:${e}`),
				slug: e
			});
			continue;
		}
		if (typeof t != `object` || !t) continue;
		let n = t;
		let r = e;
		b.push({
			logicalPath: `skills/${r}.md`,
			owner: { kind: `application` },
			sourceId: `skill:${r}`,
			sourceKind: `markdown`,
			description: n.description ?? ``,
			license: n.license,
			markdown: n.content ?? ``,
			metadata: n.metadata,
			name: r
		});
	}
	return {
		agent: {
			agentRoot: a.agentRoot,
			appRoot: a.appRoot,
			config: {
				...c,
				binding: c.binding
			},
			description: i.description,
			model: !d && p !== void 0 ? {
				contextWindowTokens: i.modelContextWindowTokens ?? 128e3,
				endpoint: resolveModelEndpointStatus(p, t.gatewayCredentials, function(e) {
					if (e === void 0) return;
					let t = { state: e.kind };
					return e.kind === `ready` && e.accountLabel !== void 0 ? {
						...t,
						accountLabel: e.accountLabel
					} : t;
				}(t.chatgptAuth)),
				id: m,
				providerOptions: function(e) {
					if (e?.gateway?.serviceTier === `priority`) return { gateway: { serviceTier: `priority` } };
				}(i.modelOptions?.providerOptions),
				reasoning: i.reasoning,
				routing: p
			} : {
				reasoning: i.reasoning,
				routing: {
					kind: `dynamic`,
					resolver: {
						...c,
						slug: `model`
					}
				}
			},
			name: o,
			nodeId: "__root__"
		},
		capabilities: { devRoutes: t.mode === `development` },
		channels: {
			routes: a.channelRoutes.effective.map((e) => ({
				...toSource(a, e, !1),
				adapterKind: e.adapterKind,
				method: e.method,
				name: e.name,
				urlPath: e.urlPath
			})),
			shadowed: [...a.channelRoutes.shadowed]
		},
		composition: l,
		connections: h,
		diagnostics: {
			discoveryErrors: n.diagnosticsSummary.errors,
			discoveryWarnings: n.diagnosticsSummary.warnings
		},
		hooks: Object.entries(i.hooks ?? {}).map(([e, t]) => ({
			...defaultModuleSource(a, `hooks/${e}.ts`, `hook:${e}`),
			eventNames: Object.keys(t ?? {}),
			slug: e
		})),
		instructions: {
			dynamic: _,
			static: g
		},
		kernelEffects: [...i.tool === !1 ? [] : [{
			action: `subagent-call`,
			audience: [`root-session`],
			kind: `dispatch`,
			sourceId: `eve:root-defaults:tools/agent.ts`
		}], ...Object.entries(i.tools ?? {}).flatMap(([e, t]) => isWebSearchToolDefinition(t) ? [{
			audience: [],
			kind: `provider-tool`,
			sourceId: `tools/${e}.ts`
		}] : [])],
		kind: `eve-agent-info`,
		memories: Object.entries(i.memory ?? {}).map(([e, t]) => ({
			...defaultModuleSource(a, `memory/${e}.ts`, `memory:${e}`),
			description: t?.description ?? ``,
			slot: e
		})),
		mode: t.mode,
		remoteAgents: {
			entries: u,
			total: u.length
		},
		sandbox: {
			...defaultModuleSource(a, `sandbox.ts`, `sandbox`),
			provider: a.sandboxProviderName ?? `default`,
			revisionHash: a.sandboxRevisionHash ?? `static`
		},
		schedules: r.map((e) => ({
			...e.sourceKind === `module` && a.bindings[e.sourceId] === void 0 ? defaultModuleSource(a, e.logicalPath, e.sourceId) : toSource(a, {
				...e,
				owner: { kind: `application` }
			}, !1),
			cron: e.cron,
			...e.timezone !== void 0 && { timezone: e.timezone },
			hasRun: e.hasRun,
			markdown: e.markdown,
			name: e.name
		})),
		skills: {
			dynamic: x,
			static: b
		},
		subagents: {
			local: n.subagents.map((e) => {
				let t = n.nodes[e.nodeId];
				let r = function(e, t) {
					let n = flattenAgentConfigExtensions(e).subagents?.[t];
					if (!(n === void 0 || isDynamicSentinel(n) || isRemoteAgentDefinition(n))) return flattenAgentConfigExtensions(n);
				}(i, e.name);
				return {
					...toSource(a, e, !1),
					description: e.description,
					entryPath: e.entryPath,
					name: e.name,
					nodeId: e.nodeId,
					parentNodeId: e.parentNodeId,
					rootPath: e.rootPath,
					summary: {
						channels: t?.channelRoutes.effective.length ?? 0,
						connections: Object.keys(r?.connections ?? {}).length,
						hooks: Object.keys(r?.hooks ?? {}).length,
						instructions: Array.isArray(r?.instructions) ? r.instructions.length : r?.instructions === void 0 ? 0 : 1,
						memories: Object.keys(r?.memory ?? {}).length,
						schedules: Object.keys(r?.schedules ?? {}).length,
						skills: Object.keys(r?.skills ?? {}).length,
						tools: Object.keys(r?.tools ?? {}).length
					}
				};
			}),
			total: n.subagents.length
		},
		tools: {
			dynamic: y,
			static: v
		},
		version: 5,
		workspace: {
			resourceRoot: a.workspaceResourceRoot,
			rootEntries: [...a.workspaceResourceRoot.rootEntries]
		}
	};
}
function toSource(e, t, n = !0) {
	let r = e.bindings[t.sourceId];
	if (n && r === void 0) throw Error(`Compiled source "${t.sourceId}" has no binding.`);
	return sourceProjection(t, r?.owner ?? t.owner ?? { kind: `application` }, r);
}
function sourceProjection(e, t, n) {
	let r = e.sourceKind === `markdown` || e.sourceKind === `module` || e.sourceKind === `skill-package` ? e.sourceKind : `module`;
	return {
		...n !== void 0 && { binding: {
			backing: n.backing,
			logicalPath: n.logicalPath,
			owner: n.owner
		} },
		...e.exportName !== void 0 && { exportName: e.exportName },
		logicalPath: e.logicalPath,
		owner: t,
		sourceId: e.sourceId,
		sourceKind: r
	};
}
function resolveSchedulesFromConfig(e, t = `agent`) {
	if (e === void 0) return [];
	let n = [];
	for (let [r, i] of Object.entries(e)) {
		if (typeof i != `object` || !i || isScheduleCollectionDefinition(i)) continue;
		let e = i;
		if (typeof e.cron == `string`) {
			if (readWorkflowFunctionId(e.run) !== void 0) throw Error(`schedules/${r}.ts: ${workflowCallbackErrorMessage(`schedule`)}`);
			n.push({
				cron: e.cron,
				exportName: `default`,
				hasRun: typeof e.run == `function`,
				logicalPath: `schedules/${r}.ts`,
				...typeof e.content == `string` && { markdown: e.content },
				name: r,
				...typeof e.run == `function` && { run: e.run },
				sourceId: `inline:${t}:schedule:${r}`,
				sourceKind: `module`,
				...e.timezone !== void 0 && { timezone: e.timezone }
			});
		}
	}
	return n;
}
async function loadAgentInfoData(e) {
	let t = await resolveSessionAgentFromSource({ compiledArtifactsSource: e.compiledArtifactsSource });
	let n = t.hostMetadata ?? await loadHostMetadata({ compiledArtifactsSource: e.compiledArtifactsSource });
	return {
		agentConfig: t.config,
		hostMetadata: n,
		schedules: resolveSchedulesFromConfig(t.config?.schedules, t.name ?? t.id)
	};
}
function readCodexJwtExpirationMs(e) {
	let t = parseCodexJwtClaims(e);
	if (t !== void 0 && typeof t.exp == `number`) return t.exp * 1e3;
}
function extractCodexAccountIdFromToken(e) {
	let t = parseCodexJwtClaims(e);
	if (t === void 0) return;
	let n = t[`https://api.openai.com/auth`];
	let r = t.organizations;
	return readNonEmptyString(t.chatgpt_account_id) ?? readNonEmptyString(isObject(n) ? n.chatgpt_account_id : void 0) ?? readNonEmptyString(Array.isArray(r) && isObject(r[0]) ? r[0].id : void 0);
}
function extractCodexAccountLabelFromToken(e) {
	let t = parseCodexJwtClaims(e);
	if (t === void 0) return;
	let n = t[`https://api.openai.com/auth`];
	let r = readEmail(t.email) ?? readEmail(isObject(n) ? n.email : void 0);
	if (r !== void 0) return r;
	let i = readNonEmptyString(t.sub);
	return i === void 0 ? void 0 : readEmail(i.split(`|`).at(-1));
}
function readEmail(e) {
	let t = readNonEmptyString(e);
	return t !== void 0 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/u.test(t) ? t : void 0;
}
function readNonEmptyString(e) {
	return typeof e == `string` && e.trim() !== `` ? e : void 0;
}
function parseCodexJwtClaims(e) {
	if (e !== void 0) try {
		return cr(e);
	} catch {}
}
var ChatGptSignInRequiredError = class extends Error {
	constructor() {
		super(`ChatGPT subscription login expired or was revoked. Open \`/model\` in \`eve dev\` and select ChatGPT subscription to sign in.`);
	}
};
async function requestChatGptTokens(e, t = {}) {
	let n = AbortSignal.any([AbortSignal.timeout(3e4), ...t.signal ? [t.signal] : []]);
	let r;
	try {
		r = await (t.fetch ?? fetch)(`https://auth.openai.com/oauth/token`, {
			method: `POST`,
			headers: { "content-type": `application/x-www-form-urlencoded` },
			body: new URLSearchParams({
				client_id: "app_EMoamEEZ73f0CkXaXp7hrann",
				...e
			}),
			signal: n,
			redirect: `error`
		});
	} catch {
		throw t.signal?.throwIfAborted(), Error(`Could not reach ChatGPT authentication. Check your connection and retry.`);
	}
	if (!r.ok) throw t.previous && [
		400,
		401,
		403
	].includes(r.status) ? new ChatGptSignInRequiredError() : Error(`ChatGPT authentication failed (HTTP ${r.status}). Retry sign-in from /login.`);
	let i = await readChatGptAuthResponse(r);
	let a = isObject(i) && typeof i.access_token == `string` ? i.access_token : void 0;
	let o = isObject(i) && typeof i.refresh_token == `string` ? i.refresh_token : t.previous?.refreshToken;
	if (!a || !o || !isObject(i)) throw Error(`ChatGPT authentication did not return a usable session. Retry sign-in from /login.`);
	let s = typeof i.id_token == `string` ? i.id_token : void 0;
	let c = extractCodexAccountIdFromToken(s) ?? extractCodexAccountIdFromToken(a) ?? t.previous?.accountId;
	let l = extractCodexAccountLabelFromToken(s) ?? extractCodexAccountLabelFromToken(a) ?? t.previous?.accountLabel;
	let u = (t.now ?? Date.now)();
	let d = typeof i.expires_in == `number` && Number.isFinite(i.expires_in) && i.expires_in > 0 ? u + i.expires_in * 1e3 : readCodexJwtExpirationMs(a) ?? u + 36e5;
	if (!Number.isFinite(d) || d <= u) throw Error(`ChatGPT authentication returned an expired session. Retry sign-in from /login.`);
	return {
		accessToken: a,
		refreshToken: o,
		expiresAt: d,
		...c && { accountId: c },
		...l && { accountLabel: l }
	};
}
async function readChatGptAuthResponse(e) {
	let t = e.body?.getReader();
	if (!t) throw Error(`ChatGPT authentication returned an empty response. Retry from /login.`);
	try {
		let e = [];
		let n = 0;
		for (;;) {
			let { value: r, done: i } = await t.read();
			if (i) break;
			if ((n += r.byteLength) > 65536) throw Error(`Response too large.`);
			e.push(r);
		}
		return JSON.parse(Buffer.concat(e).toString(`utf8`));
	} catch {
		throw await t.cancel().catch(() => {}), Error(`ChatGPT authentication returned an invalid response. Retry from /login.`);
	} finally {
		t.releaseLock();
	}
}
var ChatGptSignedOutError = class extends Error {};
function isChatGptTokenFresh(e, t) {
	return e !== void 0 && (e.expiresAt === void 0 || e.expiresAt - 3e5 > t);
}
const SECRET_ID = {
	service: `eve`,
	name: `chatgpt`
};
var ChatGptInvalidStoredSessionError = class extends Error {
	constructor() {
		super(`The ChatGPT session in the OS secret store is invalid. Sign in again from /login to replace it.`);
	}
};
function createChatGptCredentialStore(e = join(homedir(), `.eve`, `auth`, `chatgpt.json`), t = w) {
	let n;
	async function removeLegacyFile() {
		try {
			await rm(e, { force: !0 });
		} catch {
			throw Error(`ChatGPT credentials are stored securely, but the old plaintext session could not be removed. Stop older eve processes, remove ~/.eve/auth/chatgpt.json, and retry.`);
		}
	}
	async function load() {
		let e;
		try {
			e = await t.get(SECRET_ID);
		} catch {
			throw secretStoreError();
		}
		if (e === null) {
			n = void 0;
			return;
		}
		let r;
		try {
			if (Buffer.byteLength(e) > 2560) throw Error();
			r = JSON.parse(e);
		} catch {
			throw new ChatGptInvalidStoredSessionError();
		}
		if (!isObject(r) || typeof r.sessionId != `string` || !r.sessionId || typeof r.refreshToken != `string` || !r.refreshToken) throw new ChatGptInvalidStoredSessionError();
		let i = {
			refreshToken: r.refreshToken,
			...typeof r.accountId == `string` && { accountId: r.accountId },
			...typeof r.accountLabel == `string` && { accountLabel: r.accountLabel }
		};
		let a = n?.sessionId === r.sessionId ? {
			...i,
			accessToken: n.credentials.accessToken,
			expiresAt: n.credentials.expiresAt
		} : i;
		return await removeLegacyFile(), {
			sessionId: r.sessionId,
			credentials: a
		};
	}
	let r = {
		async read() {
			return (await load())?.credentials;
		},
		async resolveToken(e) {
			let t = await r.read();
			if (!t) throw e.forceRefresh ? new ChatGptSignInRequiredError() : new ChatGptSignedOutError(`ChatGPT subscription is not signed in. Open \`/model\` in \`eve dev\` and select ChatGPT subscription to sign in.`);
			let n = tokenFromCredentials(t)?.token;
			(e.forceRefresh || !isChatGptTokenFresh(tokenFromCredentials(t), e.now())) && (t = await r.update(async (t) => {
				if (!t) throw new ChatGptSignInRequiredError();
				return `accessToken` in t && isChatGptTokenFresh(tokenFromCredentials(t), e.now()) && (!e.forceRefresh || t.accessToken !== n) ? t : requestChatGptTokens({
					grant_type: `refresh_token`,
					refresh_token: t.refreshToken
				}, {
					fetch: e.fetch,
					previous: t,
					now: e.now
				});
			}));
			let i = tokenFromCredentials(t);
			if (!i) throw Error(`ChatGPT access token is unavailable. Open \`/model\` in \`eve dev\` and select ChatGPT subscription to sign in.`);
			return i;
		},
		async update(r, i) {
			await mkdir(dirname(e), {
				recursive: !0,
				mode: 448
			});
			let a = `${e}.lock`;
			let o = Date.now() + 35e3;
			for (;;) try {
				await mkdir(a, { mode: 448 });
				break;
			} catch (e) {
				if (!isErrnoCode(e, `EEXIST`)) throw e;
				let t = await stat(a).catch((e) => {
					if (!isErrnoCode(e, `ENOENT`)) throw e;
				});
				if (t && Date.now() - t.mtimeMs > 6e5) {
					await rm(a, {
						recursive: !0,
						force: !0
					});
					continue;
				}
				if (Date.now() >= o) throw Error(`Another eve process is updating the ChatGPT session. Retry shortly.`);
				await setTimeout(100);
			}
			try {
				let e = i?.replace ? void 0 : await load();
				let a = await r(e?.credentials);
				let o = e?.sessionId ?? randomUUID();
				let s = JSON.stringify({
					sessionId: o,
					refreshToken: a.refreshToken,
					...a.accountId && { accountId: a.accountId },
					...a.accountLabel && { accountLabel: a.accountLabel }
				});
				if (Buffer.byteLength(s) > 2560) throw Error(`The ChatGPT refresh session exceeds the OS secret store's 2,560-byte limit. Use an API-key model instead.`);
				try {
					await t.set({
						...SECRET_ID,
						value: s
					});
				} catch {
					throw secretStoreError();
				}
				return n = {
					sessionId: o,
					credentials: a
				}, await removeLegacyFile(), a;
			} finally {
				await rm(a, {
					recursive: !0,
					force: !0
				});
			}
		}
	};
	return r;
}
let defaultStore;
function getDefaultChatGptCredentialStore() {
	return defaultStore ??= createChatGptCredentialStore();
}
function tokenFromCredentials(e) {
	if (`accessToken` in e) return {
		token: e.accessToken,
		expiresAt: e.expiresAt,
		...e.accountId && { accountId: e.accountId },
		...e.accountLabel && { accountLabel: e.accountLabel }
	};
}
function secretStoreError() {
	let e = process.platform === `linux` ? `Install libsecret-tools and start or unlock a Secret Service keyring with a session D-Bus. Headless sessions may need an API-key model.` : process.platform === `win32` ? `Allow Windows PowerShell and Credential Manager access in your user session.` : `Unlock your login keychain and allow credential access.`;
	return Error(`Could not access ChatGPT credentials in the OS secret store. ${e} Retry from /login.`);
}
var CodexBinaryNotFoundError = class extends Error {
	constructor(e) {
		super("The `codex` CLI was not found.", { cause: e }), this.name = `CodexBinaryNotFoundError`;
	}
};
var CodexAppServerClient = class {
	#e;
	#t;
	#n;
	#r;
	constructor(e = {}) {
		this.#e = e.command ?? `codex`, this.#t = e.env, this.#n = e.spawnProcess ?? spawnCodexAppServer;
	}
	async resolveToken(e) {
		let t = await this.#i(e.forceRefresh);
		if (t.authMethod !== `chatgpt` || t.authToken === void 0) throw e.forceRefresh ? new ChatGptSignInRequiredError() : new ChatGptSignedOutError("ChatGPT subscription is not signed in to Codex. Run `codex login` or sign in from /login.");
		let n = tokenFromCodex(t.authToken);
		if (!e.forceRefresh && !isChatGptTokenFresh(n, e.now())) {
			if ((t = await this.#i(!0)).authMethod !== `chatgpt` || t.authToken === void 0) throw new ChatGptSignInRequiredError();
			n = tokenFromCodex(t.authToken);
		}
		return n;
	}
	async #i(e) {
		let t = await this.#a();
		try {
			return await t.getAuthStatus({ refreshToken: e });
		} catch (e) {
			throw t.exited && (this.#r = void 0), e;
		}
	}
	restart() {
		let e = this.#r;
		this.#r = void 0, e?.then((e) => e.close()).catch(() => void 0);
	}
	#a() {
		return this.#r === void 0 && (this.#r = CodexAppServerConnection.start({
			command: this.#e,
			env: this.#t,
			spawnProcess: this.#n
		}).catch((e) => {
			throw this.#r = void 0, e;
		})), this.#r;
	}
};
var CodexAppServerConnection = class CodexAppServerConnection {
	#e;
	#t;
	#n = 1;
	#r = {
		status: `open`,
		pending: /* @__PURE__ */ new Map()
	};
	constructor(e) {
		this.#e = e, e.unref(), unrefStream(e.stdin), unrefStream(e.stdout), unrefStream(e.stderr), e.stderr.resume(), this.#t = createInterface({ input: e.stdout }), this.#t.on(`line`, (e) => this.#s(e)), e.once(`error`, (e) => this.#c(e)), e.once(`exit`, (e, t) => {
			let n = t === null ? `code ${e ?? `unknown`}` : `signal ${t}`;
			this.#c(Error(`Codex app-server exited with ${n}.`));
		});
	}
	get exited() {
		return this.#r.status === `closed`;
	}
	close() {
		this.#e.kill(), this.#c(Error(`Codex app-server connection was restarted.`));
	}
	static async start(e) {
		let t;
		try {
			t = e.spawnProcess(e.command, [`app-server`, `--stdio`], {
				env: e.env,
				stdio: [
					`pipe`,
					`pipe`,
					`pipe`
				]
			});
		} catch (e) {
			throw appServerError(e);
		}
		let n = new CodexAppServerConnection(t);
		try {
			return await n.#i(`initialize`, {
				capabilities: null,
				clientInfo: {
					name: `eve`,
					title: `eve`,
					version: resolveInstalledPackageInfo().version
				}
			}), n.#a(`initialized`, {}), n;
		} catch (e) {
			throw t.kill(), e;
		}
	}
	async getAuthStatus(e) {
		let t = await this.#i(`getAuthStatus`, {
			includeToken: !0,
			refreshToken: e.refreshToken
		});
		if (!isObject(t)) throw Error(`Codex app-server returned an invalid authentication response.`);
		return {
			...typeof t.authMethod == `string` && { authMethod: t.authMethod },
			...typeof t.authToken == `string` && { authToken: t.authToken },
			...typeof t.requiresOpenaiAuth == `boolean` && { requiresOpenaiAuth: t.requiresOpenaiAuth }
		};
	}
	#i(e, t) {
		if (this.#r.status === `closed`) return Promise.reject(this.#r.failure);
		let { pending: n } = this.#r;
		let r = this.#n++;
		let i = new Promise((e, t) => {
			n.set(r, {
				reject: t,
				resolve: e
			});
		});
		return this.#o({
			id: r,
			method: e,
			params: t
		}), i;
	}
	#a(e, t) {
		if (this.#r.status === `closed`) throw this.#r.failure;
		this.#o({
			method: e,
			params: t
		});
	}
	#o(e) {
		this.#e.stdin.write(`${JSON.stringify(e)}
`);
	}
	#s(e) {
		if (this.#r.status === `closed`) return;
		let t;
		try {
			t = JSON.parse(e);
		} catch {
			return;
		}
		if (typeof t.id != `number`) return;
		let n = this.#r.pending.get(t.id);
		n !== void 0 && (this.#r.pending.delete(t.id), t.error === void 0 ? n.resolve(t.result) : n.reject(Error(t.error.message ?? `Codex app-server request failed (${t.error.code}).`)));
	}
	#c(e) {
		if (this.#r.status === `closed`) return;
		let t = appServerError(e);
		let { next: n, rejected: r } = function(e, t) {
			switch (e.status) {
				case `open`: {
					let n = [...e.pending.values()];
					return e.pending.clear(), {
						next: {
							status: `closed`,
							failure: t.failure
						},
						rejected: n
					};
				}
				case `closed`: return {
					next: e,
					rejected: []
				};
			}
		}(this.#r, {
			type: `fail`,
			failure: t
		});
		this.#r = n, this.#t.close();
		for (let e of r) e.reject(t);
	}
};
function spawnCodexAppServer(e, t, n) {
	return spawn(e, [...t], n);
}
function unrefStream(e) {
	`unref` in e && typeof e.unref == `function` && e.unref();
}
function tokenFromCodex(e) {
	let t = extractCodexAccountIdFromToken(e);
	let n = extractCodexAccountLabelFromToken(e);
	let r = readCodexJwtExpirationMs(e);
	return {
		token: e,
		...t !== void 0 && { accountId: t },
		...n !== void 0 && { accountLabel: n },
		...r !== void 0 && { expiresAt: r }
	};
}
function appServerError(e) {
	if (isErrnoCode(e, `ENOENT`)) return new CodexBinaryNotFoundError(e);
	let t = e instanceof Error ? e.message : String(e);
	return Error(`Codex app-server is unavailable: ${t}`, { cause: e });
}
function createCodexTokenBroker(e = {}) {
	let t = e.appServer ?? new CodexAppServerClient(e);
	let n = e.store ?? getDefaultChatGptCredentialStore();
	let r = e.now ?? Date.now;
	let i;
	let a = { kind: `checking` };
	let o;
	let s;
	let c;
	return {
		credentialOwner() {
			return i;
		},
		getToken(e) {
			return getToken(e.reason);
		},
		refreshState() {
			if (c !== void 0) return c;
			let e = refreshAuthState();
			return c = e, e.finally(() => {
				c === e && (c = void 0);
			}), e;
		},
		state() {
			return a;
		}
	};
	async function refreshAuthState() {
		s !== void 0 && await s.promise.catch(() => void 0), i === `codex` && (a.kind === `signed-out` || a.kind === `reauth-required`) ? t.restart?.() : i === `eve` && (i = void 0), o = void 0;
		try {
			await getToken(`request`);
		} catch {}
		return a;
	}
	function getToken(e) {
		let t = e === `rejected`;
		if (!t && o !== void 0 && isChatGptTokenFresh(o, r())) return Promise.resolve(o);
		if (s !== void 0 && (!t || s.forced)) return s.promise;
		let n = s?.promise;
		let i = (n === void 0 ? resolveToken(t) : n.catch(() => void 0).then(() => resolveToken(t))).finally(() => {
			s?.promise === i && (s = void 0);
		});
		return s = {
			forced: t,
			promise: i
		}, i;
	}
	async function resolveToken(s) {
		try {
			let c;
			if (i === `eve`) c = await n.resolveToken({
				forceRefresh: s,
				fetch: e.fetch,
				now: r
			});
			else try {
				c = await t.resolveToken({
					forceRefresh: s,
					now: r
				}), i = `codex`;
			} catch (t) {
				if (!(t instanceof CodexBinaryNotFoundError)) throw i ??= `codex`, t;
				i = `eve`, c = await n.resolveToken({
					forceRefresh: s,
					fetch: e.fetch,
					now: r
				});
			}
			return o = c, a = readyState(c), c;
		} catch (e) {
			throw o = void 0, a = e instanceof ChatGptSignInRequiredError ? { kind: `reauth-required` } : e instanceof ChatGptSignedOutError ? { kind: `signed-out` } : {
				kind: `unavailable`,
				reason: e instanceof Error ? e.message : String(e)
			}, e;
		}
	}
}
let defaultBroker;
function getDefaultCodexTokenBroker() {
	return defaultBroker ??= createCodexTokenBroker();
}
function readyState(e) {
	return {
		kind: `ready`,
		...e.accountLabel !== void 0 && { accountLabel: e.accountLabel }
	};
}
async function createAgentInfoPayload(e, t = resolveNitroCompiledArtifactsSource(e)) {
	let n = await loadAgentInfoData({ compiledArtifactsSource: t });
	let r = n.agentConfig;
	let i = isDynamicModelDefinition(r.model);
	let a = r.model !== void 0 && typeof r.model != `function` && !i;
	let o = i ? void 0 : n.hostMetadata.nodes["__root__"]?.modelRouting ?? (a ? classifyModelRouting(r.model, r.modelOptions?.providerOptions) : void 0);
	let s = {
		gatewayCredentials: o === void 0 ? {
			apiKey: !1,
			oidc: !1
		} : await resolveGatewayCredentialPresence(o),
		mode: e.kind
	};
	return buildAgentInfoResponse(n, isChatGptModelRouting(o) ? {
		...s,
		chatgptAuth: await resolveChatGptAuthState()
	} : s);
}
async function resolveChatGptAuthState() {
	if (!developmentModelBrokerAvailable()) return getDefaultCodexTokenBroker().refreshState();
	try {
		return {
			accountLabel: (await readDevelopmentModelCredential(`chatgpt`))?.accountLabel,
			kind: `ready`
		};
	} catch {
		return { kind: `signed-out` };
	}
}
async function resolveGatewayCredentialPresence(e$1) {
	if (e$1.kind === `gateway` && isEveDevEnvironment()) try {
		let e = await readDevelopmentModelCredential(`gateway`) ?? await resolveGatewayModelCredential();
		return {
			account: e.kind === `oauth`,
			apiKey: e.kind === `api-key`,
			oidc: e.kind === `oidc`,
			team: e.teamName
		};
	} catch {
		return {
			apiKey: !1,
			oidc: !1
		};
	}
	let t = hasEnvValue(process.env.AI_GATEWAY_API_KEY);
	if (e$1.kind === `external` || t) return {
		apiKey: t,
		oidc: !1
	};
	try {
		return await e(), {
			apiKey: !1,
			oidc: !0
		};
	} catch {
		return {
			apiKey: !1,
			oidc: !1
		};
	}
}
async function handleAgentInfoRequest(e, t) {
	return new Response(JSON.stringify(await createAgentInfoPayload(e, t)), { headers: {
		"cache-control": `no-store`,
		"content-type": `application/json; charset=utf-8`
	} });
}
export { createAgentInfoPayload, handleAgentInfoRequest };
