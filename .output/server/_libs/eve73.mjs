import { createHash } from "node:crypto";
import { basename, dirname, extname, posix } from "node:path";
import { buildChannelContext } from "./eve88.mjs";
import { getAdapterKind } from "./eve39.mjs";
import { AgentIdentityKey, AuthKey, ChannelInstrumentationKey, OccurrenceIdKey, ParentSessionKey, ParentTraceContextKey, SandboxKey, ScheduleIdKey, SessionCallbackKey, SessionIdKey, SessionTitleKey, SessionTraceSeedKey, UploadPolicyKey } from "./eve4.mjs";
import { ChannelKey, createAuthorizationContext, createAuthorizationExecution, evictScopedToken, handleAuthorizationError, supportsInteractiveAuthorization } from "./eve95.mjs";
import { deserializeUrlFilePart, isSerializedUrlFilePart, isUnresolvedFileData, readFileData } from "./eve42.mjs";
import { CORE_HOST_REALM, createLogger, logError, registerCoreHost } from "./eve18.mjs";
import { maxBytesOf, requestPublicUrl } from "./eve96.mjs";
import { verifyMediaType } from "./eve40.mjs";
import { readMediaMetadata, readSandboxFileBounded } from "./eve97.mjs";
import { DEFAULT_UPLOAD_POLICY, uploadPolicyRejectionNote } from "./eve44.mjs";
import { onSandboxLifecycle } from "./eve98.mjs";
import { decodeSandboxRef, encodeSandboxRef, inlinesSandboxRefAsBytes, isSandboxRefUrl } from "./eve41.mjs";
import { approvedClearance, callSettledFrom, callStarted, commitBatches, consumed, createModelCallError, isDefinedModel, isModelCallError, modelSignInName, normalizeProviderToolHistory, orphanedChildBatches, toAiSdkMessages, unchanged, withdrawInteraction } from "./eve37.mjs";
import { toError, toErrorMessage, walkCauseChain } from "./eve50.mjs";
import { isObject } from "./eve19.mjs";
import { isTurnCancellation } from "./eve29.mjs";
import { isConnectionAuthorizationFailedError, isScopedAuthorizationRequiredError } from "./eve100.mjs";
import { batchApprovalAsks, currentProjection, definedFields, inWorkPhase, interactionSettled, isLiveWorkPhaseKind, isWorkApproved, readHitlState, reduceWorkPhase, responseAdmitted, responseSettled, responseSubmitted, saveTransition, sessionView, setWorkPhase, signInInteractionId, transition } from "./eve35.mjs";
import { resolveFrameworkToolFromUpstreamType } from "./eve54.mjs";
import { gateway, jsonSchema } from "./@ai-sdk/gateway+[...].mjs";
import { wrapLanguageModel } from "./ai.mjs";
import { appendPackageUserAgent } from "./eve101.mjs";
import { readEnv } from "./eve5.mjs";
import { validateWebSearchExaOptions } from "./eve102.mjs";
import { forwardSessionFastPaths } from "./eve105.mjs";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
import { registerStreamContractChecker } from "./eve107.mjs";
import { CallbackBaseUrlKey, PendingAuthorizationResultKey } from "./eve67.mjs";
import { settleEndingSignIns, stepSignInWaiter } from "./eve111.mjs";
import { isRuntimeLanguageModel } from "./eve112.mjs";
import { signInAttemptKey, waitingSignIn } from "./eve61.mjs";
import { displayProperName } from "./eve89.mjs";
import { buildApprovalResponseAuth, codeModeTool } from "./eve113.mjs";
import { rememberDecisions } from "./eve47.mjs";
import { interruptedCallResult, resolveApprovalOutcome } from "./eve69.mjs";
import { defined, deliveryApplied, fact } from "./eve58.mjs";
import { isSessionLimitContinuationRequestId } from "./eve30.mjs";
import { eveGlobal } from "./eve.mjs";
import { registerBuiltinResumableFallback } from "./eve53.mjs";
import { eveLoggingTelemetrySink } from "./eve118.mjs";
import { DEFAULT_ASK_QUESTION, DEFAULT_SLEEP } from "./eve119.mjs";
import { bash } from "./eve123.mjs";
import { formatTraceparent } from "./eve142.mjs";
import { ROOT_CONTEXT, context } from "./opentelemetry__api2.mjs";
import { trace } from "./opentelemetry__api5.mjs";
import { D, P, k, u } from "./eve20.mjs";
import { contextStorage } from "./eve6.mjs";
import { getInstrumentationRuntime } from "./eve23.mjs";
import { ConversationContextKey, resolveConversationContext } from "./eve49.mjs";
import { resolveInstrumentationEnvironment } from "./eve80.mjs";
import { isSubagentAdapterState } from "./eve128.mjs";
import { readInstrumentationPrincipals } from "./eve24.mjs";
import { readForwardedTraceAssertion, resolveForwardedTraceSeed, resolveTracePolicy } from "./eve28.mjs";
import { SessionAgentKey } from "./eve94.mjs";
import { ContextAgentTraceStateStore, eveOutputMapping } from "./eve38.mjs";
import { markAgentTraceContext } from "./eve143.mjs";
import { withChannelAudience } from "./eve117.mjs";
var EveAttachmentError = class extends Error {
	kind;
	adapterKind;
	cause;
	constructor(e) {
		super(e.message), this.name = `EveAttachmentError`, this.kind = e.kind, e.adapterKind !== void 0 && (this.adapterKind = e.adapterKind), e.cause !== void 0 && (this.cause = e.cause);
	}
};
function buildAdapterContext(e, t) {
	let n = buildChannelContext(t);
	let r = {
		ctx: t,
		state: e.state ?? {},
		session: n.session,
		get continuation() {
			return n.continuation;
		}
	};
	return e.createAdapterContext ? e.createAdapterContext(r) : r;
}
const GENERIC_MEDIA_TYPES = /* @__PURE__ */ new Set([`application/octet-stream`, `binary/octet-stream`]);
function createPublicDownloads(e) {
	let t = 0;
	let n = Promise.resolve();
	return async (r, i) => {
		if (r.protocol === `https:` && ++t > 10) throw refusal(i, `eve downloads at most 10 links per message.`);
		let a = n.then(() => fetchPublicAttachment(r, i, e));
		return n = a.catch(() => void 0), await a;
	};
}
async function fetchPublicAttachment(e, t, n) {
	if (e.protocol !== `https:`) throw refusal(t, `eve downloads only public https:// links.`);
	let r;
	try {
		r = await requestPublicUrl(e.href, {
			headers: {},
			maxResponseSize: n,
			signal: AbortSignal.timeout(3e4)
		});
	} catch (e) {
		throw refusal(t, `The link could not be downloaded.`, e);
	}
	if (!r.ok) throw refusal(t, `The link returned HTTP ${r.status}.`);
	let i = r.headers.get(`content-type`)?.split(`;`, 1)[0]?.trim().toLowerCase();
	if (i === `text/html`) throw refusal(t, `The link returned a web page instead of a file.`);
	let a = Buffer.from(await r.arrayBuffer());
	return i === void 0 || i === `` || GENERIC_MEDIA_TYPES.has(i) ? { bytes: a } : {
		bytes: a,
		mediaType: i
	};
}
function refusal(e, t, n) {
	return new EveAttachmentError({
		adapterKind: e,
		cause: n,
		kind: `resolver-threw`,
		message: t
	});
}
const cachedRefBytes = /* @__PURE__ */ new Map();
const activeRefReads = /* @__PURE__ */ new Map();
let cachedRefBytesTotal = 0;
function cacheKey(e, t, n) {
	return JSON.stringify([
		e,
		t ?? null,
		n.path,
		n.size,
		n.mediaType
	]);
}
function deleteEntry(e, t) {
	cachedRefBytes.delete(e), cachedRefBytesTotal -= t.bytes.byteLength;
}
function normalizePath(e) {
	let t = posix.normalize(e);
	return t.length > 1 && t.endsWith(`/`) ? t.slice(0, -1) : t;
}
function matchesPaths(e, t) {
	return t.some((t) => e === t || e.startsWith(t === `/` ? `/` : `${t}/`));
}
function readCachedRefBytes(e, t, n) {
	if (t === null) return;
	let r = cacheKey(e, t, n);
	let i = cachedRefBytes.get(r);
	return i !== void 0 && (cachedRefBytes.delete(r), cachedRefBytes.set(r, i)), i?.bytes;
}
async function readThroughRefCache(e, t, n, r) {
	let i = {
		path: normalizePath(t.path),
		stale: !1
	};
	let a = activeRefReads.get(e);
	a === void 0 && (a = /* @__PURE__ */ new Set(), activeRefReads.set(e, a)), a.add(i);
	try {
		let a = await n();
		return a !== null && !i.stale && cacheRefBytes(e, r(), t, a), a;
	} finally {
		a.delete(i), a.size === 0 && activeRefReads.delete(e);
	}
}
function cacheRefBytes(e, t, n, r) {
	if (t === null || r.byteLength > 67108864) return;
	let i = cacheKey(e, t, n);
	if (!cachedRefBytes.has(i)) {
		cachedRefBytes.set(i, {
			bytes: Buffer.from(r),
			path: normalizePath(n.path),
			scope: e
		}), cachedRefBytesTotal += r.byteLength;
		for (let [e, t] of cachedRefBytes) {
			if (cachedRefBytesTotal <= 67108864) break;
			deleteEntry(e, t);
		}
	}
}
function evictCachedRefs(e, t) {
	if (t !== void 0 && t.length === 0) return;
	let n = t?.map(normalizePath);
	let r = activeRefReads.get(e);
	if (r !== void 0) for (let e of r) (n === void 0 || matchesPaths(e.path, n)) && (e.stale = !0);
	if (cachedRefBytes.size !== 0) for (let [t, r] of cachedRefBytes) r.scope === e && (n === void 0 || matchesPaths(r.path, n)) && deleteEntry(t, r);
}
onSandboxLifecycle((e) => {
	e.kind === `mutated` ? evictCachedRefs(e.sessionId, e.paths) : evictCachedRefs(e.sessionId);
});
const HYDRATED_BLOB_PART = Symbol.for(`eve:hydrated-blob-part`);
const log$1 = createLogger(`harness.attachment-staging`);
const UNSAFE_FILENAME_CHARS = /[^\w.-]+/g;
const DEFAULT_MEDIA_TYPE = `application/octet-stream`;
const MEDIA_TYPE_EXTENSIONS = {
	"application/pdf": `.pdf`,
	"image/gif": `.gif`,
	"image/jpeg": `.jpg`,
	"image/png": `.png`,
	"image/webp": `.webp`
};
function hasUserFileParts(e) {
	return e.role === `user` && Array.isArray(e.content) && hasFileParts(e.content);
}
async function stageAttachmentsToSandbox(e, t) {
	return !Array.isArray(e) || !hasFileParts(e) ? e : (await createContentStager(t))(e);
}
async function stageHistoryAttachments(e, t) {
	if (!e.some(hasUserFileParts)) return [...e];
	let n = await createContentStager(t);
	return Promise.all(e.map(async (e) => hasUserFileParts(e) ? {
		...e,
		content: await n(e.content)
	} : e));
}
async function createContentStager(e) {
	let t = e.get(ChannelKey);
	let n = t?.uploadPolicy ?? e.get(UploadPolicyKey);
	let r = refCacheScope(e);
	let i = await activeSandbox(r.access);
	if (i === null) return async (e) => reconstitueFilePartUrls(e).map((e) => {
		if (e.type !== `file` || isSandboxRefUrl(e.data)) return e;
		if (n === `disabled`) return uploadPolicyRejectionNote(e, n);
		let t = readFileData(e.data);
		if (n !== void 0 && (t.kind === `bytes` || t.kind === `reference`)) {
			let r = e.mediaType ?? DEFAULT_MEDIA_TYPE;
			let i = t.kind === `bytes` ? t.bytes : void 0;
			let a = uploadPolicyRejectionNote(e, n, i ? verifyMediaType(i, r) : r, i?.byteLength);
			if (a) return a;
		}
		return t.kind === `reference` ? e : attachmentNote(e, `could not be stored: no sandbox is available.`);
	});
	let a = t ? buildAdapterContext(t, e) : {
		ctx: e,
		state: {},
		session: buildChannelContext(e).session
	};
	let o = createPublicDownloads(maxBytesOf(n ?? DEFAULT_UPLOAD_POLICY));
	return (e) => Promise.all(reconstitueFilePartUrls(e).map(async (e) => e.type === `file` ? stageFilePart(e, i, a, o, n, r) : e));
}
async function stageToolResultMedia(e, t, n) {
	if (!e.some(hasInlineToolResultFile)) return [...e];
	let r = n?.mode ?? `sandbox`;
	let i = refCacheScope(t);
	let a;
	let openSandbox = () => a ??= activeSandbox(i.access);
	return Promise.all(e.map(async (e) => {
		if (e.role !== `tool` || !hasInlineToolResultFile(e)) return e;
		let t = await Promise.all(e.content.map(async (e) => e.type === `tool-result` ? {
			...e,
			output: await stageToolOutputFiles(e.output, openSandbox, i, r)
		} : e));
		return {
			...e,
			content: t
		};
	}));
}
async function hydrateSandboxAttachments(e, t, n) {
	let r = function(e) {
		let t = !1;
		let n = e.map((e) => {
			if (e.role !== `user` || !Array.isArray(e.content) || !e.content.some(isUnresolvedFilePart)) return e;
			t = !0;
			let n = e.content.map((e) => isUnresolvedFilePart(e) ? attachmentNote(e, `could not be retrieved.`) : e);
			return {
				...e,
				content: n
			};
		});
		return t ? n : e;
	}(e);
	if (!function(e) {
		for (let t of e) if (messageContainsHydratableAttachment(t)) return !0;
		return !1;
	}(r)) return r;
	let i = function(e, t) {
		let n;
		let r = e?.sessionId ?? t;
		return async (t) => {
			let i = r === void 0 ? void 0 : readCachedRefBytes(r, e?.currentGeneration?.(), t);
			if (i !== void 0) return i;
			if (e === void 0) throw Error(`Cannot hydrate attachment ${t.path}: no SandboxKey is bound on the active eve context. Hydration must run inside a step scope with the framework sandbox provider installed.`);
			let a = await (n ??= activeSandbox(e));
			return r === void 0 ? await readSandboxRefBytes(t, a) : await readThroughRefCache(r, t, () => readSandboxRefBytes(t, a), () => e.currentGeneration?.());
		};
	}(t.get(SandboxKey), t.get(SessionIdKey));
	let a = Array(r.length);
	let o = [];
	for (let e = r.length - 1; e >= 0; --e) {
		let t = r[e];
		messageContainsHydratableAttachment(t) ? o.push(hydrateMessageContent(t.content, i, n).then((n) => {
			a[e] = {
				...t,
				content: n
			};
		})) : a[e] = t;
	}
	return await Promise.all(o), a;
}
function refCacheScope(e) {
	let t = e.get(SandboxKey);
	return {
		access: t,
		scope: t?.sessionId ?? e.get(SessionIdKey)
	};
}
async function activeSandbox(e) {
	if (e === void 0) return null;
	try {
		return await e.open();
	} catch (e) {
		return log$1.warn(`session sandbox unavailable, degrading attachments to text`, { error: e }), null;
	}
}
function isUnresolvedFilePart(e) {
	return e.type === `file` && !isSandboxRefUrl(e.data) && isUnresolvedFileData(e.data);
}
function hasFileParts(e) {
	for (let t of e) if (t.type === `file`) return !0;
	return !1;
}
function isInlineUserFilePart(e) {
	return typeof e == `object` && !!e && e.type === `file` && !isSandboxRefUrl(e.data) && Reflect.get(e, HYDRATED_BLOB_PART) !== !0;
}
function messageContainsHydratableAttachment(e) {
	let t = e.content;
	if (!Array.isArray(t)) return !1;
	for (let e of t) if (isSandboxRefFilePart(e) || isInlineUserFilePart(e) || e.type === `tool-result` && contentOutputParts(e.output).some((e) => isToolOutputRefFile(e) || isInlineToolOutputFile(e))) return !0;
	return !1;
}
function contentOutputParts(e) {
	return e.type === `content` ? e.value : [];
}
function hasInlineToolResultFile(e) {
	return e.role === `tool` && e.content.some((e) => e.type === `tool-result` && contentOutputParts(e.output).some(isInlineToolOutputFile));
}
function isInlineToolOutputFile(e) {
	return e.type === `file` ? e.data !== null && typeof e.data == `object` && e.data.type === `data` : (e.type === `file-data` || e.type === `image-data` || e.type === `media`) && typeof e.data == `string` && typeof e.mediaType == `string`;
}
function isToolOutputRefFile(e) {
	return e.type === `file` && e.data.type === `url` && isSandboxRefUrl(e.data.url);
}
async function stageToolOutputFiles(e, t, n, r = `sandbox`) {
	if (e.type !== `content` || !e.value.some(isInlineToolOutputFile)) return e;
	let i = 0;
	let a = [];
	for (let o of e.value) {
		if (!isInlineToolOutputFile(o)) {
			a.push(o);
			continue;
		}
		let e = o;
		let s = typeof e.data == `string` ? e.data : e.data.data;
		let c = readFileData(s);
		if (c.kind === `link`) {
			a.push(o);
			continue;
		}
		if (r === `inline` && c.kind === `bytes` && c.bytes.byteLength <= 3145728 && i + c.bytes.byteLength <= 0xa00000) {
			i += c.bytes.byteLength, a.push(o);
			continue;
		}
		let l = await t();
		let u = {
			data: {
				data: s,
				type: `data`
			},
			...e.filename !== void 0 && { filename: e.filename },
			mediaType: e.mediaType,
			type: `file`
		};
		if (l === null || c.kind !== `bytes`) a.push(unstoredFileNote(u));
		else try {
			let t = await writeSandboxRef(c.bytes, e.mediaType, e.filename, l, n);
			a.push({
				...o,
				...e.filename !== void 0 && { filename: e.filename },
				data: {
					type: `url`,
					url: encodeSandboxRef(t)
				},
				mediaType: t.mediaType,
				type: `file`
			});
		} catch (e) {
			log$1.warn(`sandbox write failed for a tool-result file, degrading it to text`, { error: e }), a.push(unstoredFileNote(u));
		}
	}
	return {
		...e,
		value: a
	};
}
function unstoredFileNote(e) {
	return {
		text: `Returned file ${e.filename ?? `file`} (${e.mediaType}) could not be stored.`,
		type: `text`
	};
}
function isSandboxRefFilePart(e) {
	return typeof e == `object` && !!e && e.type === `file` && isSandboxRefUrl(e.data);
}
function sandboxAttachmentView(e, t, n) {
	return {
		canInline: inlinesSandboxRefAsBytes(e),
		...n !== void 0 && { filename: n },
		mediaType: e.mediaType,
		path: e.path,
		size: e.size,
		source: t,
		storage: `sandbox`
	};
}
function inlineAttachmentView(e, t, n, r) {
	let i = readMediaMetadata(e, t);
	return {
		canInline: inlinesSandboxRefAsBytes({
			...i,
			path: ``
		}),
		...r !== void 0 && { filename: r },
		mediaType: t,
		size: e.byteLength,
		source: n,
		storage: `inline`
	};
}
async function invokeAttachmentRenderer(e, t, n) {
	try {
		return await e(t, n);
	} catch (e) {
		return log$1.warn(`attachment renderer failed, degrading to text reference`, {
			error: e,
			mediaType: t.mediaType,
			storage: t.storage
		}), {
			kind: `note`,
			text: `Attached file ${t.storage === `sandbox` ? t.path : t.filename ?? `file`} (${t.mediaType})`
		};
	}
}
function canInlineSandboxDecision(e, t) {
	return e.canInline || t.force === !0 && e.size <= 20971520;
}
async function hydrateMessageContent(e, t, n) {
	return Array.isArray(e) ? (await Promise.all(e.map(async (e) => {
		if (isSandboxRefFilePart(e)) {
			let r = decodeSandboxRef(e.data);
			let i = sandboxAttachmentView(r, `user`, e.filename);
			let a;
			let readBytes = () => a ??= t(r);
			let o = await invokeAttachmentRenderer(n, i, readBytes);
			if (o.kind === `note`) return [{
				text: o.text,
				type: `text`
			}];
			if (!canInlineSandboxDecision(i, o)) return [{
				text: o.fallback,
				type: `text`
			}];
			let s = await readBytes();
			if (s === null || !i.canInline && s.byteLength > 20971520) return [{
				text: o.fallback,
				type: `text`
			}];
			let c = {
				...e,
				data: s,
				mediaType: r.mediaType
			};
			return o.label === void 0 ? [c] : [{
				text: o.label,
				type: `text`
			}, c];
		}
		if (isInlineUserFilePart(e)) {
			let t = readFileData(e.data);
			if (t.kind === `bytes`) {
				let r = await invokeAttachmentRenderer(n, inlineAttachmentView(t.bytes, e.mediaType ?? DEFAULT_MEDIA_TYPE, `user`, e.filename), async () => t.bytes);
				return r.kind === `note` ? [{
					text: r.text,
					type: `text`
				}] : r.label === void 0 ? [e] : [{
					text: r.label,
					type: `text`
				}, e];
			}
		}
		return e.type === `tool-result` ? [{
			...e,
			output: await hydrateToolOutput(e.output, t, n)
		}] : [e];
	}))).flat() : e;
}
async function hydrateToolOutput(e, t, n) {
	if (e.type !== `content` || !e.value.some((e) => isToolOutputRefFile(e) || isInlineToolOutputFile(e))) return e;
	let r = await Promise.all(e.value.map(async (e) => {
		if (isToolOutputRefFile(e) && e.data.type === `url`) {
			let r = decodeSandboxRef(e.data.url);
			let i = sandboxAttachmentView(r, `tool`, e.filename);
			let a;
			let readBytes = () => a ??= t(r);
			let o = await invokeAttachmentRenderer(n, i, readBytes);
			if (o.kind === `note`) return [{
				text: o.text,
				type: `text`
			}];
			if (!canInlineSandboxDecision(i, o)) return [{
				text: o.fallback,
				type: `text`
			}];
			let s = await readBytes();
			if (s === null || !i.canInline && s.byteLength > 20971520) return [{
				text: o.fallback,
				type: `text`
			}];
			let c = {
				...e,
				data: {
					data: Buffer.from(s).toString(`base64`),
					type: `data`
				}
			};
			return o.label === void 0 ? [c] : [{
				text: o.label,
				type: `text`
			}, c];
		}
		if (isInlineToolOutputFile(e)) {
			let t = typeof e.data == `string` ? e.data : e.data.data;
			let r = readFileData(t);
			if (r.kind === `bytes`) {
				let t = await invokeAttachmentRenderer(n, inlineAttachmentView(r.bytes, e.mediaType, `tool`, e.filename), async () => r.bytes);
				return t.kind === `note` ? [{
					text: t.text,
					type: `text`
				}] : t.label === void 0 ? [e] : [{
					text: t.label,
					type: `text`
				}, e];
			}
		}
		return [e];
	}));
	return {
		...e,
		value: r.flat()
	};
}
async function readSandboxRefBytes(e, t) {
	if (t === null) return null;
	let n = await readSandboxFileBounded(t, e.path, e.size);
	if (n === null) return log$1.warn(`sandbox-ref attachment bytes missing on hydration — degrading to text reference`, {
		mediaType: e.mediaType,
		path: e.path,
		size: e.size
	}), null;
	let { bytes: r } = n;
	return n.overflowed || r.byteLength !== e.size || sha256Prefix(r) !== basename(dirname(e.path)) ? (log$1.warn(`sandbox-ref attachment bytes changed since staging — degrading to text reference`, {
		mediaType: e.mediaType,
		path: e.path,
		size: e.size
	}), null) : r;
}
async function stageFilePart(e, t, n, r, i, a) {
	if (isSandboxRefUrl(e.data)) return e;
	if (i === `disabled`) return attachmentNote(e, `was not accepted: file uploads are disabled on this channel.`);
	let o = readFileData(e.data);
	if (o.kind === `bytes`) return stageResolvedBytes(e, { bytes: o.bytes }, t, i, a);
	if (o.kind === `reference`) return e;
	if (o.kind === `unreadable`) return log$1.warn(`attachment data is not bytes, base64, or a URL — degrading to text part`, {
		filename: e.filename,
		mediaType: e.mediaType
	}), attachmentNote(e, `could not be read.`);
	let s;
	try {
		s = await resolveLink(o.url, n, r);
	} catch (t) {
		if (!(t instanceof EveAttachmentError)) throw t;
		return log$1.warn(`attachment resolver failed — degrading to text part`, {
			adapterKind: t.adapterKind,
			error: t.cause,
			filename: e.filename,
			kind: t.kind
		}), attachmentNote(e, `could not be retrieved: ${t.message}`);
	}
	return stageResolvedBytes(e, s, t, i, a);
}
function attachmentNote(e, t) {
	return {
		text: `Attachment ${e.filename?.trim() || `file`} ${t}`,
		type: `text`
	};
}
async function stageResolvedBytes(e, t, n, r, i) {
	let a = verifyMediaType(t.bytes, t.mediaType ?? e.mediaType ?? DEFAULT_MEDIA_TYPE);
	let o = uploadPolicyRejectionNote(e, r, a, t.bytes.byteLength);
	if (o) return o;
	let s = await writeSandboxRef(t.bytes, a, t.filename ?? e.filename, n, i);
	return {
		...e,
		data: encodeSandboxRef(s),
		filename: s.path,
		mediaType: s.mediaType
	};
}
async function writeSandboxRef(e, t, n, r, i) {
	let a = verifyMediaType(e, t);
	let o = sha256Prefix(e);
	let s = `.eve/attachments/${o}/${function(e, t, n) {
		let r = e === void 0 ? `` : basename(e).replace(UNSAFE_FILENAME_CHARS, `_`);
		let i = r.length > 0 ? r : `file-${t}`;
		let a = MEDIA_TYPE_EXTENSIONS[n];
		return a === void 0 || extname(i) !== `` ? i : `${i}${a}`;
	}(n, o, a)}`;
	await r.writeBinaryFile({
		content: e,
		path: s
	});
	let c = {
		...readMediaMetadata(e, a),
		path: r.resolvePath(s)
	};
	return i.scope !== void 0 && inlinesSandboxRefAsBytes(c) && cacheRefBytes(i.scope, i.access?.currentGeneration?.(), c, e), c;
}
async function resolveLink(e, t, n) {
	let r = t.ctx.get(ChannelKey);
	let i = r === void 0 ? `none` : getAdapterKind(r);
	if (r?.fetchFile !== void 0) {
		let n;
		try {
			n = await r.fetchFile(e.href, t);
		} catch (e) {
			throw e instanceof EveAttachmentError ? new EveAttachmentError({
				adapterKind: i,
				cause: e.cause,
				kind: e.kind,
				message: e.message
			}) : new EveAttachmentError({
				adapterKind: i,
				cause: e,
				kind: `resolver-threw`,
				message: `Attachment retrieval failed in the "${i}" channel.`
			});
		}
		if (n !== null) return Buffer.isBuffer(n) ? { bytes: n } : n;
	}
	return n(e, i);
}
function reconstitueFilePartUrls(e) {
	let t = !1;
	let n = e.map((e) => e.type === `file` && isSerializedUrlFilePart(e.data) ? (t = !0, {
		...e,
		data: deserializeUrlFilePart(e.data)
	}) : e);
	return t ? n : e;
}
function sha256Prefix(e) {
	return createHash(`sha256`).update(e).digest(`hex`).slice(0, 16);
}
function evaluateSemanticErrorRules(e, t) {
	for (let n of e) {
		let e = t.chain.find((e) => n.when(e));
		if (e === void 0) continue;
		let r = {
			id: n.id,
			name: n.name,
			tags: n.tags,
			message: typeof n.message == `string` ? n.message : n.message(e)
		};
		let i = typeof n.hint == `function` ? n.hint(e) : n.hint;
		return i !== void 0 && i.length > 0 && (r.hint = i), r;
	}
	return null;
}
function nameIs(...e) {
	return (t) => t.name !== void 0 && e.includes(t.name);
}
function codeIs(...e) {
	return (t) => t.code !== void 0 && e.includes(t.code);
}
function statusCodeIs(...e) {
	return (t) => t.statusCode !== void 0 && e.includes(t.statusCode);
}
function typeIs(...e) {
	return (t) => t.type !== void 0 && e.includes(t.type);
}
function messageIs(...e) {
	return (t) => e.includes(t.message.trim());
}
function messageMatches(e) {
	return (t) => e.test(t.message);
}
function allOf(...e) {
	return (t) => e.every((e) => e(t));
}
function anyOf(...e) {
	return (t) => e.some((e) => e(t));
}
function extractErrorSignals(e) {
	let t = [];
	for (let n of walkCauseChain(e)) {
		if (!isObject(n)) continue;
		let e = typeof n.responseBody == `string` && n.responseBody.length > 0 ? n.responseBody : void 0;
		let r = readProviderErrorBodies(n, e);
		let i = { message: typeof n.message == `string` ? n.message : `` };
		typeof n.name == `string` && n.name.length > 0 && (i.name = n.name);
		let a = readErrorField(n, r, `code`);
		a !== void 0 && (i.code = a), typeof n.statusCode == `number` && (i.statusCode = n.statusCode), typeof n.type == `string` && n.type.length > 0 && (i.ownType = n.type);
		let o = readErrorField(n, r, `type`);
		o !== void 0 && (i.type = o);
		let s = r.map((e) => readBodyField(e, `message`)).find(Boolean);
		s !== void 0 && (i.bodyMessage = s), typeof n.hint == `string` && n.hint.length > 0 && (i.hint = n.hint), r.length > 0 && (i.bodies = r), e !== void 0 && (i.responseBody = e), typeof n.generationId == `string` && n.generationId.length > 0 && (i.generationId = n.generationId), n.isRetryable === !0 && (i.isRetryable = !0), isObject(n.requestBodyValues) && (i.hasRequestBody = !0), t.push(i);
	}
	return { chain: t };
}
function readProviderErrorBodies(e, t) {
	let n = [];
	if (e.data !== void 0 && n.push(e.data), t !== void 0) try {
		n.push(JSON.parse(t));
	} catch {
		return n;
	}
	return n;
}
function readErrorField(e, t, n) {
	let r = e[n];
	if (typeof r == `string` && r.length > 0) return r;
	for (let e of t) {
		let t = readBodyField(e, n);
		if (t !== void 0) return t;
	}
}
function readBodyField(e, t) {
	if (!isObject(e)) return;
	let n = isObject(e.error) ? e.error : isObject(e.response) && isObject(e.response.error) ? e.response.error : void 0;
	if (n !== void 0 && typeof n[t] == `string`) {
		let e = n[t];
		return e.length > 0 ? e : void 0;
	}
	let r = e[t];
	return typeof r == `string` && r.length > 0 ? r : void 0;
}
const DOMAIN_RULES = [];
function registerSemanticErrorRules(e) {
	let t = e.filter((e) => !DOMAIN_RULES.some((t) => t.id === e.id));
	return DOMAIN_RULES.push(...t), () => {
		for (let e of t) {
			let t = DOMAIN_RULES.indexOf(e);
			t >= 0 && DOMAIN_RULES.splice(t, 1);
		}
	};
}
function summarizeKnownErrorSignals(e) {
	return evaluateSemanticErrorRules(DOMAIN_RULES, e);
}
function summarizeKnownError(e) {
	return summarizeKnownErrorSignals(extractErrorSignals(e));
}
const CONTEXT_OVERFLOW_RE = /prompt is too long|exceed context limit|input is too long|maximum context length|exceeds the context window|input token count.*exceeds the maximum/i;
const IMAGE_REJECTION_RE = /image\s+dimensions?\s+exceed|at\s+most\s+\d+\s+image\s+blocks?|too\s+many\s+images?\b|maximum\s+(?:number\s+of\s+)?images?\b|image\s+exceeds\s+\d+(?:\.\d+)?\s*(?:[KM]i?B|bytes?)\s+maximum|could\s+not\s+process\s+image|image\s+is\s+corrupt|invalid[\s_]image|unsupported[\s_]image|image_too_large|image_parse_error/i;
const REFUSAL_CODE_RE = /^(?:(?:cyber|bio)_policy|invalid_prompt|content_filter)$/;
const RETRYABLE_TYPE_RE = /^(?:(?:overloaded|timeout)_error|rate_limit_exceeded)$/;
const TERMINAL_TYPE_RE = /^(?:(?:authentication|invalid_request)_error|model_not_found)$/;
const TRANSIENT_NETWORK_CODE_RE = /^(?:E(?:CONN(?:REFUSED|RESET)|AI_AGAIN|NOTFOUND|PIPE|TIMEDOUT)|UND_ERR_(?:BODY_TIMEOUT|CONNECT_TIMEOUT|HEADERS_TIMEOUT|SOCKET))$/;
const TRANSIENT_NETWORK_MSG_RE = /^(?:fetch failed|socket hang up|terminated)$/;
const UNSUPPORTED_TOOL_PATTERNS = [
	/tool type ['"]([\w.-]+)['"] is not supported/i,
	/Input tag ['"]([\w.-]+)['"] found using ['"]type['"] does not match/i,
	/Invalid value: ['"]([\w.-]+)['"]/i
];
const UNSUPPORTED_WEB_SEARCH_RE = /web search is not supported for this request|Invalid encrypted_content in (?:web_)?search_result block/i;
const hasUnsupportedProviderToolMessage = (e) => UNSUPPORTED_WEB_SEARCH_RE.test(e) || UNSUPPORTED_TOOL_PATTERNS.some((t) => t.test(e));
function readModelSignals(e) {
	let t;
	let n;
	let r;
	let i;
	let a;
	let o;
	for (let s of e.chain) i ??= s.statusCode, n ??= s.generationId ?? s.bodies?.find((e) => isObject(e) && typeof e.generationId == `string`)?.generationId, a ??= s.type, o ??= s.ownType, t ??= s.bodyMessage, r ??= s.responseBody?.slice(0, 1e3);
	return a ??= o, {
		apiErrorMessage: t,
		generationId: n,
		responseBodySnippet: r,
		statusCode: i,
		upstreamType: a
	};
}
const isRetryableStatus = (e) => e === 408 || e === 409 || e === 429 || e !== void 0 && e >= 500;
const linkText = (e) => `${e.message} ${e.bodyMessage ?? ``}`;
const isOverflow = (e) => e.chain.some((e) => e.code === `context_length_exceeded` || (e.statusCode === 400 || e.statusCode === 413) && CONTEXT_OVERFLOW_RE.test(linkText(e)));
const isImageRejection = (e) => e.chain.some((e) => (e.statusCode === 400 || e.statusCode === 413 || e.statusCode === 422) && IMAGE_REJECTION_RE.test(linkText(e)));
const isRefused = (e, t) => t?.tags.includes(`refused`) === !0 || e.chain.some((e) => e.name === `ContentFilteredModelResponseError` || e.code !== void 0 && REFUSAL_CODE_RE.test(e.code));
const isAmbiguousGatewayBadRequest = (e, t) => {
	if (t !== 400) return !1;
	let n = e.chain.find((e) => e.name?.startsWith(`Gateway`) || e.ownType?.endsWith(`_error`) || e.ownType === `rate_limit_exceeded`);
	if (n?.name !== `GatewayInternalServerError` && n?.ownType !== `internal_server_error`) return !1;
	let r = e.chain.find((e) => e.name === `AI_APICallError` || e.responseBody !== void 0 || !!e.bodies?.length || e.hasRequestBody);
	return !r?.type || r.type === `internal_server_error`;
};
const gwOf = (e, t, n) => n?.describeGatewayFailure?.(e, t);
function describeModelCallError(e, t) {
	let n = extractErrorSignals(e);
	let r = summarizeKnownErrorSignals(n);
	let i = gwOf(n, r, t);
	let a = i?.maskedByok?.message === void 0 ? r : null;
	let o = a === null ? i ? i.rejection ?? null : function(e) {
		let t = readModelSignals(e);
		return t.apiErrorMessage && !isRetryableStatus(t.statusCode) ? {
			message: t.apiErrorMessage.slice(0, 800),
			name: `Model provider API error`
		} : null;
	}(n) : null;
	return {
		message: a?.message ?? o?.message ?? toErrorMessage(e),
		refused: i?.maskedByok?.transient !== !0 && isRefused(n, r),
		rejection: o,
		summary: a
	};
}
function extractUnsupportedProviderToolTypes(e) {
	let t = /* @__PURE__ */ new Set();
	let scan = (e) => {
		if (typeof e == `string`) {
			for (let n of UNSUPPORTED_TOOL_PATTERNS) {
				let r = n.exec(e)?.[1];
				r && t.add(r);
			}
			UNSUPPORTED_WEB_SEARCH_RE.test(e) && t.add(`web_search`);
		} else Array.isArray(e) ? e.forEach(scan) : isObject(e) && Object.values(e).forEach(scan);
	};
	for (let t of extractErrorSignals(e).chain) scan(t.bodies?.length ? t.bodies : t.responseBody);
	return [...t];
}
function extractModelCallErrorDetails(e, t) {
	let n = extractErrorSignals(e);
	let r = gwOf(n, null, t);
	let i = {};
	for (let t of walkCauseChain(e)) if (t instanceof ContentFilteredModelResponseError) {
		i.finishReason = `content-filter`, t.generationId !== void 0 && (i.generationId = t.generationId);
		break;
	}
	if (r?.details) return Object.assign(i, r.details);
	for (let [e, t] of Object.entries(readModelSignals(n))) (typeof t == `string` && t || typeof t == `number` && Number.isFinite(t)) && (i[e] = t);
	return i;
}
function extractMaxOutputTokensRejection(e) {
	let t = readModelSignals(extractErrorSignals(e));
	if (t.statusCode !== 400 && t.statusCode !== 422) return;
	let n = [
		e instanceof Error ? e.message : ``,
		t.apiErrorMessage,
		t.responseBodySnippet
	].filter(Boolean).join(` `);
	if (!/\b(?:max_tokens|max_completion_tokens|max_output_tokens|maxOutputTokens|output tokens?)\b/i.test(n)) return;
	let r = /(?:<=|>|maximum(?:\s+of)?|at most|limit(?:\s+of)?|cannot exceed|must be less than or equal to|max(?:imum)?\s+value\s+is|up to)\s*([0-9,]+)/i.exec(n)?.[1];
	let i = r ? Number(r.replaceAll(`,`, ``)) : NaN;
	return {
		rejected: !0,
		...Number.isInteger(i) && i >= 256 && { maxAllowed: i }
	};
}
var EmptyModelResponseError = class extends Error {
	finishReason;
	reasoningTail;
	truncatedToolNames;
	constructor(e) {
		let t = e?.truncatedToolNames?.length ? ` while streaming ${e.truncatedToolNames.join(`, `)}` : ``;
		let n = e?.finishReason === `length` ? `The model hit the output length limit${t} before producing a complete response. Please try again with a smaller or split request.` : `The model did not return a response. Please try again.`;
		super(n, e), this.name = `EmptyModelResponseError`, this.finishReason = e?.finishReason, this.reasoningTail = e?.reasoningTail, this.truncatedToolNames = e?.truncatedToolNames;
	}
};
var ModelStreamStalledError = class extends Error {
	isRetryable = !0;
	constructor(e) {
		super(`The model stopped responding. Please try again.`, e), this.name = `ModelStreamStalledError`;
	}
};
var ContentFilteredModelResponseError = class extends Error {
	generationId;
	constructor(e) {
		super(`The model provider filtered this response.`), this.name = `ContentFilteredModelResponseError`, this.generationId = e;
	}
};
function normalizeModelStreamError(e) {
	let t = toError(e);
	return t !== e && Object.defineProperty(t, "cause", {
		configurable: !0,
		value: e
	}), t;
}
const isNoOutputGeneratedError = (e) => extractErrorSignals(e).chain.some((e) => e.name === `AI_NoOutputGeneratedError`);
var ModelCredentialFailure = class extends Error {
	code;
	scoped;
	constructor(e, t, n) {
		super(`${e}: ${t.scope}`, { cause: n }), this.name = `ModelCredentialFailure`, this.code = e, this.scoped = t;
	}
};
function credentialErrorIn(e) {
	for (let t of walkCauseChain(e)) if (t instanceof ModelCredentialFailure || isScopedAuthorizationRequiredError(t)) return t;
}
const rejectsCredential = (e) => readModelSignals(extractErrorSignals(e)).statusCode === 401;
function classifyReason(e, t) {
	if (e instanceof EmptyModelResponseError) return {
		class: `recoverable`,
		reason: definedFields({
			finishReason: e.finishReason,
			kind: `empty_response`
		}),
		retryable: !0
	};
	if (isNoOutputGeneratedError(e)) return {
		class: `recoverable`,
		reason: { kind: `empty_response` },
		retryable: !0
	};
	if (e instanceof ContentFilteredModelResponseError) return {
		class: `recoverable`,
		reason: { kind: `content_filtered` },
		retryable: !1
	};
	let n = extractErrorSignals(e);
	let r = summarizeKnownErrorSignals(n);
	let i = gwOf(n, r, t);
	let { statusCode: a, upstreamType: o } = readModelSignals(n);
	let hasTag = (e) => r?.tags.includes(e) === !0;
	let s = [...new Set(extractUnsupportedProviderToolTypes(e).map(resolveFrameworkToolFromUpstreamType).filter((e) => e !== null))];
	let out = (t, i, o = !0) => ({
		class: t,
		reason: definedFields(i === `request_rejected` ? {
			imageRejected: r?.id === `model-image-rejected` || isImageRejection(n) ? !0 : void 0,
			kind: i,
			maxOutputTokensLimit: extractMaxOutputTokensRejection(e)?.maxAllowed,
			status: a,
			unsupportedTools: s.length ? s : void 0
		} : {
			kind: i,
			status: o ? a : void 0
		}),
		retryable: t === `retry`
	});
	return i?.maskedByok?.transient ? out(`retry`, `transient`) : r?.id === `model-context-overflow` || isOverflow(n) ? out(`recoverable`, `context_overflow`, !1) : isRefused(n, r) ? out(`recoverable`, `content_filtered`, !1) : hasTag(`recoverable`) || isImageRejection(n) || n.chain.some((e) => /^Your credit balance is too low to access the Anthropic API(?:[.!]|$)/i.test((e.bodyMessage ?? e.message).trim())) ? out(`recoverable`, `request_rejected`) : a === 401 || a === 403 || r?.id === `model-provider-api-key-missing` || o === `authentication_error` || n.chain.some((e) => e.name === `LoadAPIKeyError` || e.name === `AI_LoadAPIKeyError`) ? out(`terminal`, `auth`) : hasTag(`config`) ? out(`terminal`, `request_rejected`) : a === 429 || o === `rate_limit_exceeded` ? {
		class: `retry`,
		reason: definedFields({
			kind: `rate_limit`,
			retryAfterMs: extractRetryAfterMs(e),
			status: a
		}),
		retryable: !0
	} : i?.gatewayTerminal || o !== void 0 && TERMINAL_TYPE_RE.test(o) || r?.id === `model-capability-unsupported` ? out(`terminal`, `request_rejected`) : hasTag(`transient`) || n.chain.some((e) => e.isRetryable === !0 || e.code !== void 0 && TRANSIENT_NETWORK_CODE_RE.test(e.code) || TRANSIENT_NETWORK_MSG_RE.test(e.message.trim())) || n.chain[0]?.name === `AI_TypeValidationError` || i?.retryableGatewayType || o !== void 0 && RETRYABLE_TYPE_RE.test(o) || isRetryableStatus(a) ? out(`retry`, `transient`) : a === 402 || isAmbiguousGatewayBadRequest(n, a) ? out(`recoverable`, `request_rejected`) : a !== void 0 && a >= 400 && a < 500 || s.length > 0 ? out(`terminal`, `request_rejected`) : out(`recoverable`, `unknown`);
}
function classifyModelCallError(e, t) {
	if (isTurnCancellation(e) || credentialErrorIn(e) !== void 0) return `terminal`;
	if (isModelCallError(e)) {
		if (e.cause !== void 0) return classifyModelCallError(e.cause, t);
		let { kind: n } = e.reason;
		return n === `rate_limit` || n === `transient` ? `retry` : n === `auth` || n === `request_rejected` ? `terminal` : `recoverable`;
	}
	return classifyReason(e, t).class;
}
function extractRetryAfterMs(e) {
	if (isModelCallError(e) && e.reason.kind === `rate_limit`) return e.reason.retryAfterMs;
	for (let t of walkCauseChain(e)) {
		if (!isObject(t) || !isObject(t.responseHeaders)) continue;
		let e;
		for (let [n, r] of Object.entries(t.responseHeaders)) {
			if (typeof r != `string`) continue;
			let t = n.toLowerCase();
			let i = r.trim();
			let a = Number(i);
			if (t === `retry-after-ms` && Number.isFinite(a) && a > 0) return a;
			if (t === `retry-after` && e === void 0) {
				if (Number.isFinite(a) && a > 0) e = Math.ceil(a * 1e3);
				else {
					let t = Date.parse(i);
					Number.isFinite(t) && t > Date.now() && (e = t - Date.now());
				}
			}
		}
		if (e !== void 0) return e;
	}
}
function isContextOverflowError(e) {
	if (isModelCallError(e)) return e.reason.kind === `context_overflow`;
	let t = extractErrorSignals(e);
	return summarizeKnownErrorSignals(t)?.id === `model-context-overflow` || isOverflow(t);
}
function toModelCallError(e, t) {
	if (isModelCallError(e)) return e;
	for (let t of walkCauseChain(e)) if (isObject(t) && t.name === `AI_NoSuchProviderReferenceError`) {
		let e = isObject(t.reference) ? t.reference : {};
		let n = Object.keys(e).filter((t) => typeof e[t] == `string` && e[t].length > 0).sort();
		return createModelCallError({
			message: `Missing provider file reference for provider "${typeof t.provider == `string` ? t.provider : `unknown`}" (available providers: ${n.join(`, `) || `none`}).`,
			reason: { kind: `request_rejected` },
			retryable: !1
		});
	}
	let n = toError(e);
	let { reason: r, retryable: i } = classifyReason(e, t);
	return createModelCallError({
		cause: n,
		message: n.message,
		reason: r,
		retryable: i
	});
}
const WORKFLOW_STREAM_WRITE_ERROR_PATTERN = /^Stream (write|close) failed: HTTP (\d+)(?: \(([^)]*)\))?/;
function extractWorkflowStreamWriteErrorDetails(e) {
	for (let t of causeChainMessages(e)) {
		let e = parseStreamErrorMessage(t);
		if (e !== null) return e;
	}
	return null;
}
function parseStreamErrorMessage(e) {
	let t = WORKFLOW_STREAM_WRITE_ERROR_PATTERN.exec(e);
	if (t === null) return null;
	let n = Number(t[2]);
	let r = { operation: t[1] ?? `` };
	Number.isFinite(n) && (r.statusCode = n);
	for (let e of (t[3] ?? ``).split(`; `)) e.startsWith(`PUT `) ? r.url = e.slice(4) : e.startsWith(`x-vercel-id=`) ? r.vercelId = e.slice(12) : e.startsWith(`x-vercel-error=`) && (r.vercelError = e.slice(15));
	return r;
}
function* causeChainMessages(e) {
	let t = /* @__PURE__ */ new Set();
	let n = e;
	for (; n != null && !t.has(n);) if (t.add(n), n instanceof Error) yield n.message, n = n.cause;
	else if (isObject(n) && typeof n.message == `string`) yield n.message, n = n.cause;
	else return;
}
const UNINFORMATIVE_MESSAGES = /* @__PURE__ */ new Set([
	`[object Object]`,
	`AI_APICallError`,
	`Bad Request`,
	`Internal Server Error`
]);
const DETAIL_KEYS = [
	`apiErrorMessage`,
	`gatewayName`,
	`gatewayType`,
	`statusCode`,
	`generationId`,
	`upstreamStatusCode`,
	`upstreamType`,
	`upstreamMessage`,
	`responseBodySnippet`
];
const str = (e, t) => isObject(e) && typeof e[t] == `string` && e[t].length > 0 ? e[t] : void 0;
const obj = (e, t) => isObject(e) && isObject(e[t]) ? e[t] : void 0;
const trunc = (e, t) => e.length <= t ? e : `${e.slice(0, t)}...<truncated>`;
const isInformative = (e) => {
	let t = e.trim();
	return t.length > 0 && !UNINFORMATIVE_MESSAGES.has(t);
};
function firstInformative(e) {
	for (let t of e) if (t !== void 0 && isInformative(t)) return trunc(t, 800);
}
function appendNestedMessages(e, t) {
	if (typeof t == `string`) t.length > 0 && e.push(t);
	else if (isObject(t)) {
		for (let n of [
			`message`,
			`error`,
			`description`,
			`error_description`
		]) {
			let r = str(t, n);
			r !== void 0 && e.push(r);
		}
		appendNestedMessages(e, t.error);
	}
}
function nestedApiMessages(e) {
	if (!isObject(e)) return [];
	let t = [];
	for (let n of [`message`, `error_description`]) {
		let r = str(e, n);
		r !== void 0 && t.push(r);
	}
	return appendNestedMessages(t, e.error), appendNestedMessages(t, e.code), t;
}
const gatewayModelAttempts = (e) => {
	let t = obj(obj(obj(e, `providerMetadata`), `gateway`), `routing`);
	return Array.isArray(t?.modelAttempts) ? t.modelAttempts : [];
};
const providerAttemptsOf = (e) => isObject(e) && Array.isArray(e.providerAttempts) ? e.providerAttempts : [];
function hasTransientGatewayFallbackRejection(e) {
	let t = !1;
	let n = !1;
	for (let r of gatewayModelAttempts(e)) for (let e of providerAttemptsOf(r)) {
		if (!isObject(e)) continue;
		typeof e.statusCode == `number` && isRetryableStatus(e.statusCode) && (t = !0);
		let r = str(e, `error`) ?? str(e.error, `message`);
		if (r !== void 0 && (/Invalid encrypted_content in \w+ block/i.test(r) || hasUnsupportedProviderToolMessage(r)) && (n = !0), t && n) return !0;
	}
	return !1;
}
const eveModelErrorsPort = {
	describeGatewayFailure: function(e, t) {
		let n = e.chain.find((e) => e.name?.startsWith(`Gateway`) || e.ownType?.endsWith(`_error`) || e.ownType === `rate_limit_exceeded`);
		let r = e.chain.find((e) => e.name === `AI_APICallError` || e.responseBody !== void 0 || !!e.bodies?.length || e.hasRequestBody === !0);
		let i = function(e) {
			for (let t of e?.bodies ?? []) {
				if (!isObject(t)) continue;
				let e = obj(t, `error`);
				let n = str(t, `generationId`);
				let r = str(e, `message`) ?? str(t, `message`);
				let i = str(e, `type`) ?? str(t, `type`);
				let a = firstInformative([
					r,
					...nestedApiMessages(e),
					...nestedApiMessages(t)
				]);
				if (r || i || n || a) return {
					apiErrorMessage: a,
					generationId: n,
					message: r,
					type: i
				};
			}
		}(r);
		let a = {
			apiCallError: r !== void 0,
			apiErrorMessage: i?.apiErrorMessage ?? firstInformative([r?.message]),
			gatewayName: n?.name,
			gatewayType: n?.ownType,
			generationId: n?.generationId ?? i?.generationId,
			responseBodySnippet: r?.responseBody === void 0 ? void 0 : trunc(r.responseBody, 1e3),
			statusCode: n?.statusCode ?? r?.statusCode ?? e.chain.find((e) => e.statusCode !== void 0)?.statusCode,
			upstreamMessage: i?.message,
			upstreamStatusCode: r?.statusCode,
			upstreamType: i?.type
		};
		let o = function(e) {
			for (let t of e.chain) for (let e of t.bodies ?? []) {
				let t = providerAttemptsOf(gatewayModelAttempts(e).at(-1));
				if (t.length < 2) continue;
				let n = t.at(-1);
				let r = str(n, `provider`);
				if (isObject(n) && n.success === !1 && n.credentialType === `system` && r) for (let e = t.length - 2; e >= 0; --e) {
					let n = t[e];
					if (isObject(n) && n.success === !1 && n.credentialType === `byok` && n.provider === r) {
						let e = typeof n.statusCode == `number` ? n.statusCode : void 0;
						return {
							message: str(n, `error`)?.trim() || void 0,
							transient: e === void 0 || !Number.isFinite(e) || e <= 0 || isRetryableStatus(e)
						};
					}
				}
			}
		}(e);
		let s = {};
		for (let e of DETAIL_KEYS) {
			let t = a[e];
			(typeof t == `string` && t.length > 0 || typeof t == `number` && Number.isFinite(t)) && (s[e] = t);
		}
		return {
			details: s,
			gatewayTerminal: a.upstreamType !== void 0 && TERMINAL_TYPE_RE.test(a.upstreamType) || a.gatewayType === `invalid_request_error` || a.gatewayName === `GatewayInvalidRequestError`,
			maskedByok: o,
			rejection: function(e, t) {
				let n = e.gatewayName !== void 0 || e.gatewayType !== void 0;
				let r = n ? `AI Gateway model request rejected` : `Model provider API error`;
				if (t !== void 0) return {
					message: trunc(t, 800),
					name: r
				};
				let i = e.statusCode ?? e.upstreamStatusCode;
				if (((e) => e === 408 || e === 429 || e !== void 0 && e >= 500)(i)) return null;
				if (e.apiErrorMessage !== void 0) return {
					message: e.apiErrorMessage,
					name: r
				};
				if (e.statusCode === 400 && n) return {
					message: `AI Gateway rejected the model request before the agent produced a response.`,
					name: `AI Gateway model request rejected`
				};
				if (!e.apiCallError) return null;
				let a = e.responseBodySnippet;
				let o = e.upstreamType && isInformative(e.upstreamType) ? e.upstreamType : void 0;
				if (i === void 0 && a === void 0 && o === void 0) return null;
				let s = [i === void 0 ? void 0 : `HTTP ${i}`, o].filter((e) => e !== void 0).join(`, `);
				let c = s ? `Model provider API request failed (${s})` : `Model provider API request failed`;
				return {
					message: a === void 0 ? `${c}.` : `${c}: ${a}`,
					name: r
				};
			}(a, o?.message),
			retryableGatewayType: a.upstreamType !== void 0 && RETRYABLE_TYPE_RE.test(a.upstreamType) || a.statusCode === 400 && e.chain.some((e) => e.bodies?.some(hasTransientGatewayFallbackRejection))
		};
	},
	extractWorkflowStreamWriteDetails: extractWorkflowStreamWriteErrorDetails
};
function buildGatewayAttributionHeaders(e, t) {
	if (!e.gateway) return;
	let n = t?.agentName ?? t?.agentId;
	let r = readEnv(`VERCEL_PROJECT_PRODUCTION_URL`) || readEnv(`VERCEL_URL`);
	let i = r ? `https://${r}` : void 0;
	let a = Object.fromEntries(appendPackageUserAgent(new Headers()));
	return n && (a[`x-title`] = n), i && (a[`http-referer`] = i), a;
}
function withGatewayTraceContext(e, t, n) {
	if (!t.gateway || n === void 0) return e;
	let r = globalThis.AI_SDK_DEFAULT_PROVIDER ?? gateway;
	if (typeof e == `string` && typeof r.languageModel != `function`) return e;
	let i = typeof e == `string` ? r.languageModel(e) : e;
	return i.provider.split(`.`)[0] === `gateway` ? wrapLanguageModel({
		model: i,
		middleware: { async transformParams({ params: e }) {
			let t = n();
			return t === void 0 ? e : {
				...e,
				headers: {
					...e.headers,
					...t
				}
			};
		} }
	}) : e;
}
const eveGatewayModelPort = {
	attributionHeaders: buildGatewayAttributionHeaders,
	withTraceContext: withGatewayTraceContext
};
var CompactionOverLimitError = class extends Error {
	name = `CompactionOverLimitError`;
};
var CompactionResultOverLimitError = class extends CompactionOverLimitError {
	name = `CompactionResultOverLimitError`;
};
function assertThreshold(e) {
	if (!(e >= 0 && e <= 1)) throw Error(`A compaction threshold is a fraction of the context window from 0 to 1, and ${e} is not.`);
}
function thresholdTokens(e, t, n) {
	let r = e === void 0 ? 2e5 : Math.max(1, Math.floor(e * t));
	return n === void 0 ? r : Math.min(n, r);
}
function budgetAt(e, t, n) {
	let r = thresholdTokens(e, t, n);
	let i = Math.floor((e ?? 2e5) * .5);
	let a = r > 1 ? Math.max(1, Math.min(r - 1, Math.floor(r * .6))) : 1;
	return {
		target: Math.min(a, i),
		threshold: r
	};
}
function budgetAgainstWindow(e) {
	return {
		target: Math.floor(e * .5),
		threshold: e
	};
}
function belowThreshold(e, t, n = 0) {
	return !e.requested && !e.overflow && e.tokens + n <= t;
}
function assertFixedPartFits(e) {
	if (e.fixedTokens >= e.threshold) throw new CompactionOverLimitError(`The agent's system prompt, tools, memory and context take ~${Math.round(e.fixedTokens)} tokens, over this model's ~${e.threshold}-token compaction limit. Shorten the instructions, remove tools or trim memory, or raise the compaction threshold.`);
}
function historyBudget(e, t) {
	let n = t.fixedTokens * t.estimateRatio;
	assertFixedPartFits({
		fixedTokens: n,
		threshold: e.threshold
	});
	let r = e.threshold - n;
	let i = Math.max(1, Math.floor(r / t.estimateRatio));
	let a = r * Math.min(.6, e.target / e.threshold);
	let o = Math.max(1, Math.floor(a / t.summaryRatio));
	let s = i > 1 ? Math.max(1, Math.min(i - 1, Math.floor(i * .6))) : 1;
	return {
		target: Math.min(o, s),
		threshold: i
	};
}
const CONTINUATION = {
	role: `user`,
	content: `Continue.`
};
function stripAssistantParts(e, t) {
	return e.flatMap((e) => {
		if (e.role !== `assistant` || !Array.isArray(e.content)) return [e];
		let n = e.content.filter((e) => !t(e));
		return n.length === e.content.length ? [e] : n.length === 0 ? [] : [{
			...e,
			content: n
		}];
	});
}
function createNativeCompactionProfile(e) {
	return {
		compact: async (t, n) => {
			if (belowThreshold(t, thresholdTokens(t.model.contextWindowTokens, n))) return;
			let r = await t.getHistory();
			let i = e.recordAt(toAiSdkMessages(r));
			if (i !== -1 && r.slice(i + 1).every((e) => e.role === `user`)) return;
			let a = r.findLastIndex((e) => e.role !== `user`);
			let o = a === -1 ? r.length : a + 1;
			let s = await t.call({
				messages: r.slice(0, o),
				promptCache: `turn`,
				providerOptions: e.triggerOptions(),
				tools: `turn`
			});
			return e.assertReply(t, {
				finishReason: s.finishReason,
				messages: toAiSdkMessages(s.messages)
			}), [...s.messages, ...r.slice(o)];
		},
		isTrigger: e.isTrigger,
		keepRecord: function(e) {
			return (t) => async (n) => {
				let r = await n.getHistory();
				let i = e(toAiSdkMessages(r));
				if (i === -1) return await t(n);
				let a = r.slice(0, i + 1);
				let o = r.slice(i + 1);
				if (o.length === 0) return;
				let s = n.estimate(a);
				let c = await t({
					...n,
					fixedTokens: n.fixedTokens + s,
					getHistory: async () => o,
					tokens: Math.max(0, n.tokens - s)
				});
				return c === void 0 ? void 0 : [...a, ...c];
			};
		}(e.recordAt),
		prepare: ({ gateway: t, messages: n, providerOptions: r }) => {
			let i = e.recordAt(n);
			if (i === -1 && !e.isTrigger(r)) return {
				messages: [...n],
				providerOptions: r
			};
			let a = r?.gateway?.only;
			if (t && Array.isArray(a) && !a.includes(e.gatewayVendor)) throw Error(e.gatewayOnlyError(a));
			let o = function(e) {
				let t = 0;
				for (; t < e.length && e[t].role === `system`;) t += 1;
				return t;
			}(n);
			return {
				messages: i >= o && e.isStandaloneRecord(n[i]) && n.slice(o, i).every((e) => e.role === `user`) ? function(e, t, n) {
					return n <= t ? [...e] : [
						...e.slice(0, t),
						e[n],
						...e.slice(t, n),
						...e.slice(n + 1)
					];
				}(n[i + 1]?.role === `user` ? n : [
					...n.slice(0, i + 1),
					CONTINUATION,
					...n.slice(i + 1)
				], o, i) : [...n],
				providerOptions: t ? {
					...r,
					gateway: {
						...r?.gateway,
						only: [e.gatewayVendor]
					}
				} : r
			};
		}
	};
}
const COMPACTING_MODEL = /claude-(?:(?:opus|sonnet|haiku)-5(?:[.-]|$)|fable-|(?:opus-4[.-][678]|sonnet-4[.-]6)(?:[.-]|$))/;
function supportsAnthropicCompaction(e) {
	let t = e.provider.toLowerCase();
	let n = e.modelId.toLowerCase();
	return (t.split(`.`)[0] === `gateway` ? n.startsWith(`anthropic/`) : t.includes(`anthropic`) || t.includes(`bedrock`) && n.includes(`anthropic`)) && COMPACTING_MODEL.test(n);
}
function compactionPartOf(e) {
	if (e.type !== `text` || !isObject(e.providerOptions)) return;
	let t = e.providerOptions.anthropic;
	if (isObject(t) && t.type === `compaction`) return { signed: typeof t.signature == `string` };
}
function compactionOf(e) {
	if (e.role === `assistant` && Array.isArray(e.content)) for (let t of e.content) {
		let e = compactionPartOf(t);
		if (e !== void 0) return e;
	}
}
function holdsAnthropicCompaction(e) {
	return e !== void 0 && compactionOf(e) !== void 0;
}
function isAnthropicMessageMetadataPart(e) {
	return e.type === `custom` && e.kind === `anthropic.message_start`;
}
function lastCompactionIndex(e) {
	return e.findLastIndex(holdsAnthropicCompaction);
}
function withoutAnthropicCompaction(e) {
	return stripAssistantParts(e, (e) => compactionPartOf(e) !== void 0);
}
function anthropicUnreadableWarning(e, t) {
	if (lastCompactionIndex(e) !== -1) return `The history holds an Anthropic compaction block that ${t.provider} ${t.modelId} cannot read, so eve leaves it out of the request and the model loses what it held. Switch back to Anthropic, or compact again with a text strategy.`;
}
const anthropicNativeCompaction = createNativeCompactionProfile({
	assertReply: (e, { finishReason: t, messages: n }) => {
		let r = n.at(-1);
		let i = r === void 0 ? void 0 : compactionOf(r);
		if (i === void 0) throw Error(`${e.model.provider ?? `unknown`} ${e.model.id} answered the compaction request without a compaction block (finish reason: ${t}).`);
		if (!i.signed) throw Error(`${e.model.provider ?? `unknown`} ${e.model.id} answered the compaction request with an unsigned compaction block, which cannot be replayed.`);
	},
	gatewayOnlyError: (e) => `Anthropic compaction, a compaction request or a stored compaction block, only works on Anthropic, and this agent's gateway.only (${e.join(`, `)}) excludes anthropic, so eve did not send the history.`,
	gatewayVendor: `anthropic`,
	isStandaloneRecord: function(e) {
		if (e.role !== `assistant` || !Array.isArray(e.content)) return !1;
		let t = !1;
		for (let n of e.content) if (!isAnthropicMessageMetadataPart(n)) {
			if (compactionPartOf(n)?.signed !== !0) return !1;
			t = !0;
		}
		return t;
	},
	isTrigger: (e) => e?.anthropic?.compaction !== void 0,
	recordAt: lastCompactionIndex,
	triggerOptions: () => ({ anthropic: { compaction: { type: `summarize` } } })
});
function supportsOpenAICompaction(e) {
	let t = e.provider.toLowerCase();
	return t === `openai` || t === `openai.responses` || t.split(`.`)[0] === `gateway` && e.modelId.toLowerCase().startsWith(`openai/`);
}
function isRecordPart(e) {
	return e.type === `custom` && e.kind === `openai.compaction`;
}
function holdsRecord(e) {
	return e.role === `assistant` && Array.isArray(e.content) && e.content.some(isRecordPart);
}
function lastRecordIndex(e) {
	return e.findLastIndex(holdsRecord);
}
function withoutOpenAICompaction(e) {
	return stripAssistantParts(e, isRecordPart);
}
function openaiUnreadableWarning(e, t) {
	if (lastRecordIndex(e) !== -1) return `The history holds an OpenAI compaction record that ${t.provider} ${t.modelId} cannot read, so eve leaves it out of the request and the model loses what it held. Switch back to the OpenAI Responses API, or compact again with a text strategy.`;
}
const openaiNativeCompaction = createNativeCompactionProfile({
	assertReply: (e, { messages: t }) => {
		let n = t.at(-1);
		if (n === void 0 || !holdsRecord(n)) throw Error(`${e.model.provider ?? `unknown`} ${e.model.id} answered the compaction request without a compaction record.`);
	},
	gatewayOnlyError: (e) => `OpenAI compaction, a compaction request or a stored record, only works on OpenAI, and this agent's gateway.only (${e.join(`, `)}) excludes openai, so eve did not send the history.`,
	gatewayVendor: `openai`,
	isStandaloneRecord: function(e) {
		return e.role === `assistant` && Array.isArray(e.content) && e.content.length > 0 && e.content.every(isRecordPart);
	},
	isTrigger: (e) => e?.openai?.compactionTrigger === !0,
	recordAt: lastRecordIndex,
	triggerOptions: () => ({ openai: { compactionTrigger: !0 } })
});
function foreignCompaction(e) {
	return e.nativeCompaction === anthropicNativeCompaction ? {
		strip: withoutOpenAICompaction,
		warn: openaiUnreadableWarning
	} : e.nativeCompaction === openaiNativeCompaction ? {
		strip: withoutAnthropicCompaction,
		warn: anthropicUnreadableWarning
	} : {
		strip: (e) => withoutAnthropicCompaction(withoutOpenAICompaction(e)),
		warn: (e, t) => openaiUnreadableWarning(e, t) ?? anthropicUnreadableWarning(e, t)
	};
}
function prepareNativeCompactionRequest(e, t) {
	let n = foreignCompaction(e).strip(t.messages);
	return e.nativeCompaction === void 0 ? {
		messages: n,
		providerOptions: t.providerOptions
	} : e.nativeCompaction.prepare({
		gateway: e.gateway,
		messages: n,
		providerOptions: t.providerOptions
	});
}
function unreadableCompactionWarning(e, t, n) {
	return foreignCompaction(e).warn(t, n);
}
function nativeCompactionFor(e) {
	return supportsOpenAICompaction(e) ? openaiNativeCompaction : supportsAnthropicCompaction(e) ? anthropicNativeCompaction : void 0;
}
const WEB_SEARCH_OPENAI_OUTPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	additionalProperties: !1,
	properties: {
		action: { oneOf: [
			{
				additionalProperties: !1,
				properties: {
					queries: {
						items: { type: `string` },
						type: `array`
					},
					query: { type: `string` },
					type: {
						const: `search`,
						type: `string`
					}
				},
				required: [`type`],
				type: `object`
			},
			{
				additionalProperties: !1,
				properties: {
					type: {
						const: `openPage`,
						type: `string`
					},
					url: { anyOf: [{ type: `string` }, { type: `null` }] }
				},
				required: [`type`],
				type: `object`
			},
			{
				additionalProperties: !1,
				properties: {
					pattern: { anyOf: [{ type: `string` }, { type: `null` }] },
					type: {
						const: `findInPage`,
						type: `string`
					},
					url: { anyOf: [{ type: `string` }, { type: `null` }] }
				},
				required: [`type`],
				type: `object`
			}
		] },
		sources: {
			items: { oneOf: [{
				additionalProperties: !1,
				properties: {
					type: {
						const: `url`,
						type: `string`
					},
					url: { type: `string` }
				},
				required: [`type`, `url`],
				type: `object`
			}, {
				additionalProperties: !1,
				properties: {
					name: { type: `string` },
					type: {
						const: `api`,
						type: `string`
					}
				},
				required: [`type`, `name`],
				type: `object`
			}] },
			type: `array`
		}
	},
	type: `object`
};
const WEB_SEARCH_ANTHROPIC_OUTPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	items: {
		additionalProperties: !1,
		properties: {
			encryptedContent: { type: `string` },
			pageAge: { anyOf: [{ type: `string` }, { type: `null` }] },
			title: { anyOf: [{ type: `string` }, { type: `null` }] },
			type: {
				const: `web_search_result`,
				type: `string`
			},
			url: { type: `string` }
		},
		required: [
			`url`,
			`title`,
			`pageAge`,
			`encryptedContent`,
			`type`
		],
		type: `object`
	},
	type: `array`
};
const WEB_SEARCH_GOOGLE_OUTPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	additionalProperties: !1,
	properties: {},
	type: `object`
};
const WEB_SEARCH_EXA_OUTPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	anyOf: [{
		properties: {
			costDollars: {
				additionalProperties: !1,
				properties: {
					search: {
						additionalProperties: { type: `number` },
						type: `object`
					},
					total: { type: `number` }
				},
				type: `object`
			},
			requestId: { type: `string` },
			resolvedSearchType: { type: `string` },
			results: {
				items: {
					properties: {
						author: { anyOf: [{ type: `string` }, { type: `null` }] },
						entities: {
							items: {
								properties: {
									id: { type: `string` },
									properties: { type: `object` },
									type: { type: `string` },
									version: { type: `number` }
								},
								required: [
									`id`,
									`type`,
									`version`,
									`properties`
								],
								type: `object`
							},
							type: `array`
						},
						extras: {
							additionalProperties: !1,
							properties: {
								imageLinks: {
									items: { type: `string` },
									type: `array`
								},
								links: {
									items: { type: `string` },
									type: `array`
								}
							},
							type: `object`
						},
						favicon: { anyOf: [{ type: `string` }, { type: `null` }] },
						highlightScores: {
							items: { type: `number` },
							type: `array`
						},
						highlights: {
							items: { type: `string` },
							type: `array`
						},
						id: { type: `string` },
						image: { anyOf: [{ type: `string` }, { type: `null` }] },
						publishedDate: { anyOf: [{ type: `string` }, { type: `null` }] },
						score: { anyOf: [{ type: `number` }, { type: `null` }] },
						subpages: {
							items: {},
							type: `array`
						},
						summary: { type: `string` },
						text: { type: `string` },
						title: { anyOf: [{ type: `string` }, { type: `null` }] },
						url: { type: `string` }
					},
					required: [`url`, `id`],
					type: `object`
				},
				type: `array`
			},
			searchTime: { type: `number` },
			searchType: { type: `string` }
		},
		required: [`requestId`, `results`],
		type: `object`
	}, {
		additionalProperties: !1,
		properties: {
			error: {
				enum: [
					`api_error`,
					`rate_limit`,
					`timeout`,
					`invalid_input`,
					`configuration_error`,
					`execution_error`,
					`unknown`
				],
				type: `string`
			},
			message: { type: `string` },
			statusCode: { type: `number` }
		},
		required: [`error`, `message`],
		type: `object`
	}]
};
const WEB_SEARCH_PARALLEL_OUTPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	anyOf: [{
		additionalProperties: !1,
		properties: {
			results: {
				items: {
					additionalProperties: !1,
					properties: {
						excerpt: { type: `string` },
						publishDate: { anyOf: [{ type: `string` }, { type: `null` }] },
						relevanceScore: { type: `number` },
						title: { type: `string` },
						url: { type: `string` }
					},
					required: [
						`url`,
						`title`,
						`excerpt`
					],
					type: `object`
				},
				type: `array`
			},
			searchId: { type: `string` }
		},
		required: [`searchId`, `results`],
		type: `object`
	}, {
		additionalProperties: !1,
		properties: {
			error: {
				enum: [
					`api_error`,
					`rate_limit`,
					`timeout`,
					`invalid_input`,
					`configuration_error`,
					`unknown`
				],
				type: `string`
			},
			message: { type: `string` },
			statusCode: { type: `number` }
		},
		required: [`error`, `message`],
		type: `object`
	}]
};
const OPENAI_WEB_SEARCH_INPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	type: `object`,
	properties: {},
	additionalProperties: !1
};
const ANTHROPIC_WEB_SEARCH_INPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	type: `object`,
	properties: { query: { type: `string` } },
	required: [`query`],
	additionalProperties: !1
};
const GOOGLE_SEARCH_INPUT_SCHEMA = {
	$schema: `http://json-schema.org/draft-07/schema#`,
	type: `object`,
	properties: { queries: {
		type: `array`,
		items: { type: `string` }
	} },
	additionalProperties: {}
};
function createProviderTool(e) {
	return {
		type: `provider`,
		isProviderExecuted: !0,
		id: e.id,
		args: {},
		inputSchema: jsonSchema(e.inputSchema),
		outputSchema: jsonSchema(e.outputSchema),
		onInputStart: void 0,
		onInputDelta: void 0,
		onInputAvailable: void 0,
		supportsDeferredResults: e.supportsDeferredResults
	};
}
const builtinProviderTools = {
	openai: async () => createProviderTool({
		id: `openai.web_search`,
		inputSchema: OPENAI_WEB_SEARCH_INPUT_SCHEMA,
		outputSchema: WEB_SEARCH_OPENAI_OUTPUT_SCHEMA
	}),
	anthropic: async () => createProviderTool({
		id: `anthropic.web_search_20250305`,
		inputSchema: ANTHROPIC_WEB_SEARCH_INPUT_SCHEMA,
		outputSchema: WEB_SEARCH_ANTHROPIC_OUTPUT_SCHEMA,
		supportsDeferredResults: !0
	}),
	google: async () => createProviderTool({
		id: `google.google_search`,
		inputSchema: GOOGLE_SEARCH_INPUT_SCHEMA,
		outputSchema: WEB_SEARCH_GOOGLE_OUTPUT_SCHEMA
	})
};
function resolveWebSearchOutputSchema(e) {
	switch (e) {
		case `anthropic`: return WEB_SEARCH_ANTHROPIC_OUTPUT_SCHEMA;
		case `exa`: return WEB_SEARCH_EXA_OUTPUT_SCHEMA;
		case `google`: return WEB_SEARCH_GOOGLE_OUTPUT_SCHEMA;
		case `openai`: return WEB_SEARCH_OPENAI_OUTPUT_SCHEMA;
		case `parallel`: return WEB_SEARCH_PARALLEL_OUTPUT_SCHEMA;
	}
}
function resolveWebSearchBackend(e, t = { provider: `parallel` }) {
	return e.gateway ? t.provider === `native` ? resolveNativeWebSearchBackend(e) ?? t.fallback ?? null : t.provider : resolveNativeWebSearchBackend(e);
}
function resolveNativeWebSearchBackend(e) {
	return !NATIVE_WEB_SEARCH_BACKENDS.has(e.provider) || e.provider === `google` && e.googleSearchDropsTools ? null : e.provider;
}
const NATIVE_WEB_SEARCH_BACKENDS = /* @__PURE__ */ new Set([
	`anthropic`,
	`google`,
	`openai`
]);
async function resolveWebSearchProviderTool(e, t) {
	switch (e) {
		case `browserbase`: {
			let { gateway: e } = await import("./_7.mjs").then((n) => n.dist_exports);
			return e.tools.browserbaseSearch();
		}
		case `tako`: {
			let { gateway: e } = await import("./_7.mjs").then((n) => n.dist_exports);
			return e.tools.takoSearch();
		}
		case `exa`: {
			let { gateway: n } = await import("./_7.mjs").then((n) => n.dist_exports);
			return attachWebSearchOutputSchema(n.tools.exaSearch(toGatewayExaSearchConfig(t?.providerOptions?.exa)), e);
		}
		case `parallel`: {
			let { gateway: t } = await import("./_7.mjs").then((n) => n.dist_exports);
			return attachWebSearchOutputSchema(t.tools.parallelSearch(), e);
		}
		case `openai`:
		case `anthropic`:
		case `google`: return await builtinProviderTools[e]();
	}
}
function toGatewayExaSearchConfig(e) {
	var t;
	let n = e === void 0 ? void 0 : validateWebSearchExaOptions(e, `Invalid webSearch() Exa options:`);
	return {
		contents: n?.contents === void 0 ? { highlights: { maxCharacters: 1e3 } } : (t = n.contents, {
			...t.text !== void 0 && { text: typeof t.text == `boolean` ? t.text : {
				...t.text.maxCharacters !== void 0 && { maxCharacters: t.text.maxCharacters },
				...t.text.includeHtmlTags !== void 0 && { includeHtmlTags: t.text.includeHtmlTags },
				...t.text.verbosity !== void 0 && { verbosity: t.text.verbosity },
				...t.text.includeSections !== void 0 && { includeSections: [...t.text.includeSections] },
				...t.text.excludeSections !== void 0 && { excludeSections: [...t.text.excludeSections] }
			} },
			...t.highlights !== void 0 && { highlights: typeof t.highlights == `boolean` ? t.highlights : {
				...t.highlights.query !== void 0 && { query: t.highlights.query },
				...t.highlights.maxCharacters !== void 0 && { maxCharacters: t.highlights.maxCharacters }
			} },
			...t.maxAgeHours !== void 0 && { maxAgeHours: t.maxAgeHours },
			...t.livecrawlTimeout !== void 0 && { livecrawlTimeout: t.livecrawlTimeout },
			...t.subpages !== void 0 && { subpages: t.subpages },
			...t.subpageTarget !== void 0 && { subpageTarget: typeof t.subpageTarget == `string` ? t.subpageTarget : [...t.subpageTarget] },
			...t.extras !== void 0 && { extras: {
				...t.extras.links !== void 0 && { links: t.extras.links },
				...t.extras.imageLinks !== void 0 && { imageLinks: t.extras.imageLinks }
			} }
		}),
		numResults: n?.numResults ?? 10,
		...n?.type !== void 0 && { type: n.type },
		...n?.category !== void 0 && { category: n.category },
		...n?.userLocation !== void 0 && { userLocation: n.userLocation },
		...n?.includeDomains !== void 0 && { includeDomains: [...n.includeDomains] },
		...n?.excludeDomains !== void 0 && { excludeDomains: [...n.excludeDomains] },
		...n?.startPublishedDate !== void 0 && { startPublishedDate: n.startPublishedDate },
		...n?.endPublishedDate !== void 0 && { endPublishedDate: n.endPublishedDate }
	};
}
function attachWebSearchOutputSchema(e, t) {
	return {
		...e,
		outputSchema: jsonSchema(resolveWebSearchOutputSchema(t))
	};
}
const GATEWAY_AUTH_FAILURE_SUMMARY_NAME = `AI Gateway authentication failed`;
function textMatches(e) {
	return (t) => e.test(t.message) || t.bodyMessage !== void 0 && e.test(t.bodyMessage);
}
const gatewayBudgetFailure = anyOf(typeIs(`quota_for_entity_exceeded`), statusCodeIs(402));
const gatewayAuthenticationFailure = anyOf(nameIs(`GatewayAuthenticationError`), typeIs(`authentication_error`), messageMatches(/AI Gateway authentication/i));
const GATEWAY_RULES = [
	{
		id: `gateway-billing-required`,
		name: `AI Gateway billing setup required`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: messageMatches(/AI Gateway requires a valid credit card on file/),
		message: (e) => e.message,
		hint: `Add a valid credit card or credits in the Vercel dashboard, then retry.`
	},
	{
		id: `gateway-credit-check-throttled`,
		name: `AI Gateway credit check throttled`,
		tags: [`gateway`, `transient`],
		when: messageMatches(/credit balance verification is temporarily throttled/i),
		message: `AI Gateway temporarily throttled its credit balance check.`,
		hint: `Retries are automatic; if it persists, wait a moment and retry.`
	},
	{
		id: `gateway-credit-exhausted`,
		name: `AI Gateway credit balance exhausted`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: anyOf(typeIs(`insufficient_funds`), messageMatches(/A positive credit balance is required/i)),
		message: `AI Gateway requires a positive credit balance to process requests.`,
		hint: `Add credits in the Vercel dashboard, then retry.`
	},
	{
		id: `gateway-user-budget-exhausted`,
		name: `AI Gateway user budget exceeded`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: allOf(gatewayBudgetFailure, textMatches(/User budget exceeded/i)),
		message: `Your AI Gateway user budget has been exceeded.`,
		hint: `Ask a team owner or AI Gateway Budget Manager to increase your user budget, then retry.`
	},
	{
		id: `gateway-team-budget-exhausted`,
		name: `AI Gateway team budget exceeded`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: allOf(gatewayBudgetFailure, textMatches(/Team budget exceeded/i)),
		message: `The AI Gateway team budget has been exceeded.`,
		hint: `Ask your administrator to increase the team budget, then retry.`
	},
	{
		id: `gateway-project-budget-exhausted`,
		name: `AI Gateway project budget exceeded`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: allOf(gatewayBudgetFailure, textMatches(/Project budget exceeded/i)),
		message: `The AI Gateway project budget has been exceeded.`,
		hint: `Ask your administrator to increase the project budget, then retry.`
	},
	{
		id: `gateway-api-key-budget-exhausted`,
		name: `AI Gateway API key budget exceeded`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: allOf(gatewayBudgetFailure, textMatches(/API key budget exceeded/i)),
		message: `The AI Gateway API key budget has been exceeded.`,
		hint: `Increase the API key budget in the Vercel dashboard or switch to another key, then retry.`
	},
	{
		id: `gateway-budget-exhausted`,
		name: `AI Gateway budget exceeded`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: typeIs(`quota_for_entity_exceeded`),
		message: `An AI Gateway budget has been exceeded.`,
		hint: `Check your AI Gateway budgets in the Vercel dashboard or ask an administrator to increase the limit, then retry.`
	},
	{
		id: `gateway-free-tier-model-restricted`,
		name: `Model unavailable on AI Gateway free tier`,
		tags: [
			`gateway`,
			`config`,
			`recoverable`
		],
		when: messageMatches(/Free tier users do not have access to this model/),
		message: (e) => e.message,
		hint: `Switch to a model available on the free tier or upgrade your Vercel plan, then retry.`
	},
	{
		id: `gateway-free-tier-rate-limited`,
		name: `AI Gateway free tier rate limit exceeded`,
		tags: [`gateway`, `recoverable`],
		when: messageMatches(/Free tier requests on this model are rate-limited/),
		message: (e) => e.message,
		hint: `Wait for the free-tier limit to reset or upgrade your Vercel plan, then retry.`
	},
	{
		id: `gateway-policy-refused`,
		name: `AI Gateway policy refused the request`,
		tags: [`gateway`],
		when: typeIs(`no_providers_available`, `access_policy_denied`),
		message: (e) => e.bodyMessage ?? e.message,
		hint: `Switch to a model or provider the team's AI Gateway settings allow, or ask a team owner to change them.`
	},
	{
		id: `gateway-auth-invalid-api-key`,
		name: GATEWAY_AUTH_FAILURE_SUMMARY_NAME,
		tags: [`gateway`, `config`],
		when: allOf(gatewayAuthenticationFailure, messageMatches(/Invalid API key/i)),
		message: `AI Gateway rejected the provided API key.`,
		hint: "Update or unset `AI_GATEWAY_API_KEY` (check your shell profile if you did not set it for this project) — manage keys at https://vercel.com/dashboard/ai/api-keys. Unsetting it falls back to OIDC via `eve link`."
	},
	{
		id: `gateway-auth-invalid-oidc-token`,
		name: GATEWAY_AUTH_FAILURE_SUMMARY_NAME,
		tags: [`gateway`, `config`],
		when: allOf(gatewayAuthenticationFailure, messageMatches(/Invalid OIDC token/i)),
		message: `AI Gateway rejected the OIDC token.`,
		hint: "Run `eve link` to refresh `VERCEL_OIDC_TOKEN` in `.env.local`, or set `AI_GATEWAY_API_KEY` — create a key at https://vercel.com/dashboard/ai/api-keys."
	},
	{
		id: `gateway-auth-missing-credentials`,
		name: GATEWAY_AUTH_FAILURE_SUMMARY_NAME,
		tags: [`gateway`, `config`],
		when: gatewayAuthenticationFailure,
		message: `AI Gateway received no credentials.`,
		hint: "Run `eve link` to populate `VERCEL_OIDC_TOKEN`, or set `AI_GATEWAY_API_KEY` — create a key at https://vercel.com/dashboard/ai/api-keys."
	},
	{
		id: `model-not-found`,
		name: `Model not found`,
		tags: [`gateway`, `config`],
		when: anyOf(nameIs(`GatewayModelNotFoundError`, `AI_NoSuchModelError`), typeIs(`model_not_found`)),
		message: `The requested model is not available.`,
		hint: "Check the model id in `agent.ts` (`model:`) or switch models with `/model` in `eve dev` — browse available models at https://vercel.com/ai-gateway/models."
	},
	{
		id: `gateway-rate-limited`,
		name: `AI Gateway rate limit exceeded`,
		tags: [`gateway`, `transient`],
		when: anyOf(nameIs(`GatewayRateLimitError`), typeIs(`rate_limit_exceeded`)),
		message: `AI Gateway rate-limited the request.`,
		hint: `Retries are automatic; if it persists, reduce request volume or review your plan limits at https://vercel.com/ai-gateway.`
	},
	{
		id: `gateway-upstream-unavailable`,
		name: `Model provider unavailable`,
		tags: [`gateway`, `transient`],
		when: anyOf(nameIs(`GatewayTimeoutError`), typeIs(`timeout_error`, `overloaded_error`)),
		message: `The model provider is overloaded or timing out upstream of AI Gateway.`,
		hint: "This is transient — retry shortly, or switch models with `/model` in `eve dev`."
	},
	{
		id: `gateway-stream-timeout`,
		name: `AI Gateway stream timed out`,
		tags: [`gateway`, `transient`],
		when: codeIs(`gateway_stream_timeout`),
		message: `AI Gateway ended the model stream before the response finished.`,
		hint: "eve already retried the request. Split the task into smaller turns, or switch models with `/model` in `eve dev`."
	},
	{
		id: `gateway-stream-terminated`,
		name: `AI Gateway stream terminated`,
		tags: [`gateway`, `transient`],
		when: anyOf(codeIs(`gateway_stream_terminated`), messageIs(`Upstream stream ended before terminal chunk`)),
		message: `AI Gateway's stream from the model provider ended before the response finished.`
	}
];
const MODEL_PROVIDER_RULES = [
	{
		id: `model-context-overflow`,
		name: `Model context window exceeded`,
		tags: [`model-provider`, `recoverable`],
		when: anyOf(codeIs(`context_length_exceeded`), allOf(statusCodeIs(400, 413), messageMatches(CONTEXT_OVERFLOW_RE))),
		message: `The request exceeds the model's context window.`,
		hint: "Send a shorter message or start a new session. If this repeats, lower `compaction.threshold` in `agent.ts` so compaction runs sooner, or shorten the agent's instructions, tools, or memory."
	},
	{
		id: `model-image-rejected`,
		name: `Model provider rejected image input`,
		tags: [`model-provider`, `recoverable`],
		when: allOf(statusCodeIs(400, 413, 422), (e) => IMAGE_REJECTION_RE.test(`${e.message} ${e.bodyMessage ?? ``}`)),
		message: `The model provider rejected one or more images in the request.`,
		hint: `Resize or remove the image and try again.`
	},
	{
		id: `anthropic-credit-exhausted`,
		name: `Anthropic credit balance exhausted`,
		tags: [`model-provider`, `recoverable`],
		when: allOf(statusCodeIs(400), typeIs(`invalid_request_error`), (e) => /^Your credit balance is too low to access the Anthropic API(?:[.!]|$)/i.test((e.bodyMessage ?? e.message).trim())),
		message: `The Anthropic account used for this request is out of credits.`,
		hint: `Add credits to the Anthropic account, then retry in this session.`
	},
	{
		id: `model-provider-api-key-missing`,
		name: `Model provider API key missing`,
		tags: [`model-provider`, `config`],
		when: anyOf(nameIs(`LoadAPIKeyError`, `AI_LoadAPIKeyError`), messageMatches(/API key is missing/i)),
		message: `The model provider could not load an API key.`,
		hint: "Export the provider's API key environment variable (for example `AI_GATEWAY_API_KEY` or `OPENAI_API_KEY`) and try again."
	},
	{
		id: `empty-model-response`,
		name: `Empty model response`,
		tags: [`model-provider`, `transient`],
		when: nameIs(`EmptyModelResponseError`),
		message: (e) => e.message
	},
	{
		id: `model-response-content-filtered`,
		name: `Model response filtered`,
		tags: [
			`model-provider`,
			`recoverable`,
			`refused`
		],
		when: nameIs(`ContentFilteredModelResponseError`),
		message: `The model provider filtered this response.`,
		hint: `Review the request and its context against your model provider's content policy.`
	},
	{
		id: `model-request-cyber-policy-refused`,
		name: `Model request refused`,
		tags: [
			`model-provider`,
			`recoverable`,
			`refused`
		],
		when: codeIs(`cyber_policy`),
		message: `The model provider refused this request for possible cybersecurity risk.`,
		hint: `Review the request against your model provider's usage policies.`
	},
	{
		id: `model-request-bio-policy-refused`,
		name: `Model request refused`,
		tags: [
			`model-provider`,
			`recoverable`,
			`refused`
		],
		when: codeIs(`bio_policy`),
		message: `The model provider refused this request for possible biological risk.`,
		hint: `Review the request against your model provider's usage policies.`
	},
	{
		id: `model-request-invalid-prompt-refused`,
		name: `Model request refused`,
		tags: [
			`model-provider`,
			`recoverable`,
			`refused`
		],
		when: codeIs(`invalid_prompt`),
		message: `The model provider refused this request for a possible usage policy violation.`,
		hint: `Review the request against your model provider's usage policies.`
	},
	{
		id: `model-request-content-filter-refused`,
		name: `Model request refused`,
		tags: [
			`model-provider`,
			`recoverable`,
			`refused`
		],
		when: codeIs(`content_filter`),
		message: `The model provider's content filter blocked this request.`,
		hint: `Review the request and its context against your model provider's content policy.`
	},
	{
		id: `model-capability-unsupported`,
		name: `Model capability not supported`,
		tags: [`model-provider`],
		when: nameIs(`AI_UnsupportedFunctionalityError`),
		message: `The selected model does not support a capability this agent uses (a tool type, modality, or feature).`,
		hint: `Remove the unsupported tool or switch to a model that supports it.`
	}
];
const passThroughMessage = (e) => e.message;
const passThroughHint = (e) => e.hint;
const SANDBOX_RULES = [{
	id: `sandbox-docker-cli-missing`,
	name: `Docker CLI not found`,
	tags: [`sandbox`, `config`],
	when: nameIs(`DockerUnavailableError`),
	message: passThroughMessage,
	hint: passThroughHint
}, {
	id: `sandbox-docker-daemon-unreachable`,
	name: `Docker daemon unreachable`,
	tags: [`sandbox`, `config`],
	when: nameIs(`DockerDaemonUnavailableError`),
	message: passThroughMessage,
	hint: passThroughHint
}];
const NETWORK_ERROR_CODES = [
	`ECONNREFUSED`,
	`ECONNRESET`,
	`EAI_AGAIN`,
	`ENOTFOUND`,
	`EPIPE`,
	`ETIMEDOUT`,
	`UND_ERR_BODY_TIMEOUT`,
	`UND_ERR_CONNECT_TIMEOUT`,
	`UND_ERR_HEADERS_TIMEOUT`,
	`UND_ERR_SOCKET`
];
const NETWORK_FAILURE_HINT = `Check your internet connection and that the target service is reachable, then try again.`;
const SYSTEM_RULES = [
	{
		id: `port-already-in-use`,
		name: `Port already in use`,
		tags: [`system`, `config`],
		when: codeIs(`EADDRINUSE`),
		message: "The port is already in use — another process (perhaps another `eve dev`) is listening on it.",
		hint: "Stop that process or pass a different `--port`."
	},
	{
		id: `disk-full`,
		name: `Disk full`,
		tags: [`system`],
		when: codeIs(`ENOSPC`),
		message: `The disk is full, so writes are failing.`,
		hint: `Free up space and retry.`
	},
	{
		id: `network-request-failed`,
		name: `Network request failed`,
		tags: [`system`, `transient`],
		when: codeIs(...NETWORK_ERROR_CODES),
		message: (e) => networkFailureMessage(e.code ?? `network error`),
		hint: NETWORK_FAILURE_HINT
	},
	{
		id: `network-request-failed`,
		name: `Network request failed`,
		tags: [`system`, `transient`],
		when: messageIs(`fetch failed`, `socket hang up`, `terminated`),
		message: (e) => networkFailureMessage(e.message.trim()),
		hint: NETWORK_FAILURE_HINT
	}
];
function networkFailureMessage(e) {
	return `A network request failed before completing (${e}).`;
}
const WORKFLOW_RULES = [
	{
		id: `workflow-store-version-mismatch`,
		name: `Local session store incompatible`,
		tags: [`workflow`],
		when: nameIs(`NewerSchemaError`),
		message: "The local workflow store (`.eve/.workflow-data`) was written by a newer eve version.",
		hint: `Upgrade eve, or remove that directory to reset local sessions, then retry.`
	},
	{
		id: `workflow-store-inaccessible`,
		name: `Local session store inaccessible`,
		tags: [`workflow`],
		when: nameIs(`DataDirAccessError`),
		message: "The local workflow store (`.eve/.workflow-data`) could not be created or accessed.",
		hint: `Check filesystem permissions and free disk space, then retry.`
	},
	{
		id: `workflow-replay-divergence`,
		name: `Durable replay diverged`,
		tags: [`workflow`],
		when: nameIs(`ReplayDivergenceError`),
		message: `The durable workflow replay diverged from the recorded run — usually caused by code changing mid-session in a way the runtime cannot reconcile.`,
		hint: "Start a fresh session (`/new` in `eve dev`)."
	},
	{
		id: `workflow-event-log-corrupted`,
		name: `Durable event log corrupted`,
		tags: [`workflow`],
		when: nameIs(`CorruptedEventLogError`),
		message: `The durable event log for this run is corrupted.`,
		hint: "Remove `.eve/.workflow-data` to reset local sessions, then retry."
	},
	{
		id: `workflow-run-not-found`,
		name: `Session run not found`,
		tags: [`workflow`],
		when: nameIs(`WorkflowRunNotFoundError`),
		message: `This session's durable run no longer exists (the local store was reset or pruned).`,
		hint: `Start a new session.`
	}
];
function wrapSandboxSession(e, t, n) {
	let r = function(e, t) {
		for (let n of Object.keys(t)) {
			let r = Reflect.getOwnPropertyDescriptor(e, n);
			if (r !== void 0 && !r.configurable && !r.writable && !Object.is(r.value, t[n])) return !0;
		}
		return !1;
	}(e, t);
	let i = r ? Object.create(Object.getPrototypeOf(e)) : e;
	let a = new Proxy(i, {
		get(n, i) {
			if (typeof i == `string` && Object.hasOwn(t, i)) return t[i];
			let a = Reflect.get(e, i, e);
			if (typeof a != `function`) return a;
			let o = r ? void 0 : Reflect.getOwnPropertyDescriptor(e, i);
			return o !== void 0 && !o.configurable && !o.writable ? a : a.bind(e);
		},
		...r && {
			getOwnPropertyDescriptor(n, r) {
				if (typeof r == `string` && Object.hasOwn(t, r)) return {
					configurable: !0,
					enumerable: !0,
					value: t[r],
					writable: !0
				};
				let i = Reflect.getOwnPropertyDescriptor(e, r);
				return i === void 0 ? void 0 : {
					...i,
					configurable: !0
				};
			},
			getPrototypeOf() {
				return Object.getPrototypeOf(e);
			},
			ownKeys() {
				return Array.from(/* @__PURE__ */ new Set([...Reflect.ownKeys(e), ...Reflect.ownKeys(t)]));
			}
		},
		has(n, r) {
			return typeof r == `string` && Object.hasOwn(t, r) || r in e;
		}
	});
	return forwardSessionFastPaths(e, a, n);
}
function bindSandboxAbortSignal(e, t) {
	let compose = (e) => AbortSignal.any(e === void 0 ? [t] : [t, e]);
	return wrapSandboxSession(e, {
		run: (t) => {
			let n = Reflect.get(t, Symbol.for(`eve.sandbox.cleanup`)) === !0 ? AbortSignal.timeout(5e3) : compose(t.signal);
			return e.run({
				...t,
				signal: n
			});
		},
		spawn: (t) => e.spawn({
			...t,
			signal: compose(t.signal)
		}),
		readFile: (t) => e.readFile({
			...t,
			signal: compose(t.signal)
		}),
		readBinaryFile: (t) => e.readBinaryFile({
			...t,
			signal: compose(t.signal)
		}),
		readTextFile: (t) => e.readTextFile({
			...t,
			signal: compose(t.signal)
		}),
		writeFile: (t) => e.writeFile({
			...t,
			signal: compose(t.signal)
		}),
		writeBinaryFile: (t) => e.writeBinaryFile({
			...t,
			signal: compose(t.signal)
		}),
		writeTextFile: (t) => e.writeTextFile({
			...t,
			signal: compose(t.signal)
		}),
		writeFiles: (t) => e.writeFiles({
			...t,
			signal: compose(t.signal)
		}),
		removePath: (t) => e.removePath({
			...t,
			signal: compose(t.signal)
		})
	}, compose);
}
const SANDBOX_FRAMEWORK_TOOLS = /* @__PURE__ */ new Set([
	`bash`,
	`edit_file`,
	`glob`,
	`grep`,
	`read_file`,
	`write_file`
]);
function isSandboxFrameworkTool(e) {
	return SANDBOX_FRAMEWORK_TOOLS.has(e);
}
function withRuntimeSandboxLifecycle(e, t, n) {
	let r = new Proxy(Object.create(null), {
		get(r, i) {
			if (i === `delete`) return t;
			if (i === `stop`) return n;
			let a = Reflect.get(e, i, e);
			return typeof a == `function` ? a.bind(e) : a;
		},
		getOwnPropertyDescriptor(t, n) {
			if (n === `delete` || n === `stop`) return {
				configurable: !0,
				enumerable: !0,
				writable: !1
			};
			let r = Reflect.getOwnPropertyDescriptor(e, n);
			return r === void 0 ? void 0 : {
				...r,
				configurable: !0
			};
		},
		has(t, n) {
			return n === `delete` || n === `stop` || Reflect.has(e, n);
		},
		ownKeys() {
			return [.../* @__PURE__ */ new Set([
				...Reflect.ownKeys(e),
				`delete`,
				`stop`
			])];
		}
	});
	return forwardSessionFastPaths(e, r);
}
function matchAuthorizationCallbacks(e, t) {
	let n = [];
	let r = [];
	let i = /* @__PURE__ */ new Set();
	for (let a of t) {
		let t = a.authorizationCallback;
		if (t === void 0) {
			r.push(a);
			continue;
		}
		let o = e.find((e) => e.name === t.connectionName && typeof t.attemptId == `string` && e.attemptId === t.attemptId);
		let s = o?.attemptId;
		o === void 0 || s === void 0 || o.principal === void 0 || i.has(s) || (i.add(s), n.push({
			challenge: o,
			result: {
				attemptId: s,
				callback: t.callback,
				hookUrl: o.hookUrl,
				instanceId: o.instanceId,
				name: o.name,
				principal: o.principal,
				resume: o.resume
			}
		}));
	}
	return {
		matches: n,
		remainingPayloads: r
	};
}
async function credentialedModel(e) {
	if (!isDefinedModel(e)) return { model: e };
	let t = createAuthorizationExecution();
	let n = {
		authorization: e.auth,
		connection: { url: `` },
		scope: modelSignInName(e)
	};
	let create = async () => function(e, t, n) {
		try {
			let n = e.create(t);
			if (!isRuntimeLanguageModel(n)) throw Error(`create returned no language model.`);
			return wrapLanguageModel({
				middleware: {},
				model: n
			});
		} catch (e) {
			throw new ModelCredentialFailure(`MODEL_CREATE_FAILED`, n, e);
		}
	}(e, await credentialFor(t, n), n);
	let r = await create();
	let i = !1;
	return {
		model: wrapLanguageModel({
			middleware: {
				wrapGenerate: ({ params: e }) => r.doGenerate(e),
				wrapStream: ({ params: e }) => r.doStream(e)
			},
			model: r
		}),
		scoped: n,
		async renew(e) {
			await evictScopedToken(n), i && t.requireAuth(n, e), i = !0, r = await create();
		}
	};
}
async function credentialFor(e, t) {
	try {
		return await e.getToken(t);
	} catch (e) {
		throw isScopedAuthorizationRequiredError(e) ? e : new ModelCredentialFailure(credentialFailureCode(e), t, e);
	}
}
function credentialFailureCode(e) {
	return isConnectionAuthorizationFailedError(e) ? `MODEL_AUTHORIZATION_FAILED` : `MODEL_CREDENTIAL_FAILED`;
}
async function prepareModelSignIn(e) {
	if (!supportsInteractiveAuthorization(e.scoped.authorization)) throw new ModelCredentialFailure(`MODEL_AUTHORIZATION_FAILED`, e.scoped, e.cause);
	try {
		return await handleAuthorizationError(e, { evictToken: !1 });
	} catch (t) {
		throw new ModelCredentialFailure(credentialFailureCode(t), e.scoped, t);
	}
}
function credentialFailureMessage({ code: e, cause: t, scoped: n }, r) {
	let i = function(e, t) {
		let n = Object.values(e.interactions).flatMap((e) => e.request.signIn ?? []).findLast((e) => e.name === t.scope);
		return t.authorization.displayName ?? n?.displayName ?? displayProperName(t.scope);
	}(r, n);
	switch (e) {
		case `MODEL_AUTHORIZATION_FAILED`: return signInFailureMessage(i, t);
		case `MODEL_CREATE_FAILED`: return `eve couldn't build the model from the ${i} credential.`;
		case `MODEL_CREDENTIAL_FAILED`: return `eve couldn't get the ${i} credential.`;
	}
}
function signInFailureMessage(e, t) {
	if (!isConnectionAuthorizationFailedError(t)) return rejectsCredential(t) ? `${e} rejected the credential.` : `The turn got no ${e} credential.`;
	switch (t.reason) {
		case "access_denied":
		case `sign_in_cancelled`: return `The ${e} sign-in ended without a credential.`;
		case `sign_in_unavailable`: return `A scheduled turn can't ask for the ${e} sign-in.`;
		case `principal_required`: return `The ${e} credential needs a signed-in user.`;
		case `token_rejected_after_authorization`: return `${e} rejected the credential from the sign-in.`;
		case `app_not_installed`:
		case `authorization_callback_unavailable`: return `The turn got no ${e} credential.`;
		default: return `${e}: ${t.message}`;
	}
}
function taskIdForCall(e, t) {
	let n = e.calls[t];
	return n?.taskId === void 0 ? Object.values(e.tasks).find((e) => e.startedBy.callId === t)?.taskId : n.taskId;
}
function childOwnsCall(e, t, n) {
	if (`callId` in t.owner && t.owner.callId === n || t.deliveries?.some((e) => e.callId === n) === !0) return !0;
	let r = taskIdForCall(e, n);
	return `taskId` in t.owner && (r === t.owner.taskId || e.tasks[t.owner.taskId]?.startedBy.callId === n) ? !0 : r === void 0 ? !1 : `callId` in t.owner && taskIdForCall(e, t.owner.callId) === r || t.deliveries?.some((t) => taskIdForCall(e, t.callId) === r) === !0;
}
function resolveRelaySubjectCallId(e, t) {
	let { callId: n, childSessionId: r } = t;
	let i = e.calls[n];
	let isRunningTask = (t) => t !== void 0 && e.tasks[t]?.status === `running`;
	if (i !== void 0 && i.status !== `settled`) return n;
	let a = e.children[r];
	if (a?.deliveries !== void 0 && childOwnsCall(e, a, n)) for (let t = a.deliveries.length - 1; t >= 0; --t) {
		let n = a.deliveries[t].callId;
		let r = e.calls[n];
		if (r !== void 0 && (r.status !== `settled` || isRunningTask(r.taskId))) return n;
	}
	let o = taskIdForCall(e, n);
	if (o !== void 0 && isRunningTask(o)) {
		let t;
		let r = i?.introducedAt ?? -1;
		for (let n of Object.values(e.calls)) n.taskId === o && n.introducedAt > r && (r = n.introducedAt, t = n.callId);
		return t === void 0 ? n : t;
	}
}
function matchesRelayedMirror(e, t, n) {
	if (t.origin === void 0 || !(`callId` in t.subject)) return !1;
	let r = t.subject.callId;
	if (r === n.callId) return !0;
	if (t.origin.sessionId !== n.childSessionId) return !1;
	let i = e.children[n.childSessionId];
	if (i !== void 0 && childOwnsCall(e, i, n.callId) && childOwnsCall(e, i, r)) return !0;
	let a = taskIdForCall(e, n.callId);
	let o = taskIdForCall(e, r);
	return a !== void 0 && a === o;
}
function isStaleRelayedOrBudgetAnswer(e, t) {
	if (e.session.status === `new`) return !1;
	let n = e.interactions[t];
	return n === void 0 ? isSessionLimitContinuationRequestId(t) : n.status === `settled` && n.request.kind === `budget`;
}
function staleRelayedAnswerReason(e, t) {
	if (e.length === 1) {
		let n = e[0];
		return t.interactions[n]?.status === `settled` ? `Interaction "${n}" is already settled.` : `Interaction "${n}" is no longer open.`;
	}
	return `The answered interactions are no longer open.`;
}
function hasDeliverableParentContent(e) {
	return e === void 0 ? !1 : e.message !== void 0 || (e.answers?.length ?? 0) > 0 || (e.history?.length ?? 0) > 0;
}
function recoverInterruptedBatch(e, t) {
	let n = Object.entries(e);
	let r = /* @__PURE__ */ new Map();
	for (let [e, i] of n) {
		let n = t(e);
		if (r.set(e, n), i.phase.kind !== `running_driver` && n.started) return {
			disposition: `stop`,
			reason: `started_call`,
			updates: []
		};
	}
	let i = [];
	let a = /* @__PURE__ */ new Map();
	for (let [e, t] of n) {
		let n = r.get(e);
		t.phase.kind === `awaiting_approval` && n.interactionSettled === !0 ? n.interactionAccepted === !0 && n.projectionCallStatus === `requested` && !n.started && !n.hasAttemptOutcome ? (i.push({
			action: `mark_ready`,
			callId: e
		}), a.set(e, `ready`)) : (i.push({
			action: `settle_approval`,
			callId: e
		}), a.set(e, `settled`)) : isWorkApproved(t) && (n.hasAttemptOutcome || n.projectionCallStatus === `settled`) ? (i.push({
			action: `settle_approved`,
			callId: e
		}), a.set(e, `settled`)) : a.set(e, t.phase.kind);
	}
	if (i.length === 0) return {
		disposition: `keep`,
		reason: `unchanged`,
		updates: i
	};
	for (let e of a.values()) if (isLiveWorkPhaseKind(e)) return {
		disposition: `keep`,
		reason: `still_live`,
		updates: i
	};
	return {
		disposition: `stop`,
		reason: `no_live_work`,
		updates: i
	};
}
const FORWARDED_SHARE = /^(.+)_forwarded_\d+$/;
function forwardedShareId(e, t) {
	return t === 0 ? e : `${e}_forwarded_${t}`;
}
function forwardedFrom(e) {
	return FORWARDED_SHARE.exec(e)?.[1] ?? e;
}
function clearedByAttempt(e) {
	return transition({
		events: [],
		history: { rewrite: [] },
		signIns: [],
		turn: {
			batches: [],
			remembered: e.turn.remembered
		}
	});
}
function refuseDispatchedCall(e, t) {
	return unchanged(e, [callSettledFrom(t.result, {
		cause: { policy: t.policy },
		rejected: e.projection.view.calls[t.result.callId]?.status !== `running`
	})]);
}
function startDispatchedCalls(e, t) {
	let n = new Set(Object.keys(e.projection.view.tasks));
	return unchanged(e, [
		...t.executing.map(({ callId: e, clearedBy: t }) => callStarted(e, { clearedBy: t })),
		...t.started.flatMap((t) => startTask(e, t, n).events),
		...t.refused.map(({ policy: t, result: n }) => callSettledFrom(n, {
			cause: { policy: t },
			rejected: e.projection.view.calls[n.callId]?.status !== `running`
		}))
	]);
}
function startTask(e, t, n) {
	let r = [];
	return (n?.has(t.taskId) ?? e.projection.view.tasks[t.taskId] !== void 0) || (n?.add(t.taskId), r.push({
		type: `task.started`,
		data: {
			taskId: t.taskId,
			kind: t.kind,
			name: t.name,
			startedBy: { callId: t.callId }
		}
	})), e.projection.view.calls[t.callId]?.status !== `running` && r.push({
		type: `call.started`,
		data: defined({
			callId: t.callId,
			taskId: t.taskId,
			clearedBy: t.clearedBy
		})
	}), unchanged(e, r);
}
function settleTask(e, t) {
	let { outcome: n } = t;
	let r = n.status === `completed` ? n.output : void 0;
	let i = t.calls.filter(({ callId: t }) => e.projection.view.calls[t]?.status !== `settled`);
	let a = t.calls[0]?.callId;
	let o = i.map(({ callId: e }) => fact(`call.settled`, {
		callId: e,
		error: n.status === `failed` ? {
			code: `TASK_FAILED`,
			message: n.error
		} : void 0,
		outcome: n.status === `cancelled` ? `interrupted` : n.status,
		output: e === a ? r : void 0,
		outputOf: e !== a && r !== void 0 && a !== void 0 ? { callId: a } : void 0,
		reason: n.status === `cancelled` ? n.reason ?? `task-cancelled` : void 0
	}));
	return unchanged(e, o);
}
function endTask(e, t) {
	let n = e.projection.view.tasks[t.taskId];
	if (n === void 0 || n.status === `ended`) return unchanged(e, []);
	let { outcome: r } = t;
	return unchanged(e, [fact(`task.ended`, {
		error: r.status === `failed` ? {
			code: `TASK_FAILED`,
			message: r.error
		} : void 0,
		outcome: r.status,
		reason: r.status === `cancelled` ? r.reason ?? `task-ended` : void 0,
		taskId: t.taskId
	})]);
}
function relay(e, t) {
	let { payload: n } = t;
	let r = e.projection.view;
	let i = n.route === void 0 ? void 0 : {
		...n.route,
		...t.workflowAsk !== void 0 && { workflowAsk: t.workflowAsk },
		...t.runId !== void 0 && { runId: t.runId }
	};
	let a = [];
	let o = {};
	let s = resolveRelaySubjectCallId(r, {
		callId: n.callId,
		childSessionId: n.childSessionId
	});
	for (let e of n.events) {
		let c = e.data.interactionId;
		let l = r.interactions[c];
		let u = t.relays?.get(c) ?? i;
		if ((e.type !== `interaction.opened` || s !== void 0) && (e.type === `interaction.opened` || relayedMirror(r, n, c) !== void 0)) switch (e.type) {
			case `interaction.opened`:
				if (l !== void 0 || s === void 0) break;
				a.push({
					data: waitingSignIn(r, {
						...e.data,
						origin: e.data.origin ?? {
							interactionId: c,
							sessionId: n.childSessionId
						},
						subject: { callId: s }
					}, t.callsBack),
					type: `interaction.opened`
				}), i !== void 0 && e.data.request.kind !== `sign-in` && (o[c] = i);
				break;
			case `interaction.settled`:
				if (l?.status !== `open`) break;
				a.push(...mirrorSettled(r, e.data, u));
				break;
			case `response.admitted`: {
				let t = l === void 0 ? void 0 : forwardedAnswer(r, c, e.data.deliveryId, u);
				t !== void 0 && r.responses[t]?.status === `submitted` && a.push(responseAdmitted(t));
				break;
			}
			case `response.settled`: {
				let t = l === void 0 ? void 0 : forwardedAnswer(r, c, e.data.deliveryId, u);
				t !== void 0 && e.data.outcome !== `applied` && a.push(responseSettled(t, e.data.outcome, e.data.reason));
			}
		}
	}
	return Object.keys(o).length > 0 ? {
		...unchanged(e, a),
		relays: o
	} : unchanged(e, a);
}
function relayedMirror(e, t, n) {
	let r = e.interactions[n];
	if (r !== void 0) return matchesRelayedMirror(e, r, {
		callId: t.callId,
		childSessionId: t.childSessionId
	}) ? r : void 0;
}
function mirrorSettled(e, t, n) {
	let r = t.outcome === `accepted` || t.outcome === `declined` || t.outcome === `invalid`;
	let i = t.cause !== void 0 && `deliveryId` in t.cause ? t.cause.deliveryId : void 0;
	let a = r ? forwardedAnswer(e, t.interactionId, i, n) : void 0;
	let o = a === void 0 ? [] : [responseSettled(a, `applied`, t.reason)];
	let s = a === void 0 ? t.cause !== void 0 && (`policy` in t.cause || `hook` in t.cause) ? t.cause : void 0 : { responseId: a };
	return o.push(fact(`interaction.settled`, {
		...t,
		cause: s
	})), o;
}
function forwardedAnswer(e, t, n, r) {
	let i = Object.values(e.responses).filter((e) => e.interactionId === t && e.status !== `settled`);
	if (n === void 0) return i.length === 1 ? i[0].responseId : void 0;
	if (r?.remote !== void 0) {
		let e = r.receipts ?? {};
		let t = Object.hasOwn(e, n) ? e[n] : void 0;
		return i.find((e) => e.deliveryId === t)?.responseId;
	}
	let a = forwardedFrom(n);
	return (i.find((e) => e.deliveryId === n) ?? i.find((e) => e.deliveryId === a))?.responseId;
}
function routeAnswer(e, t) {
	let n = e.projection.view;
	let r = [];
	let i = /* @__PURE__ */ new Set();
	for (let e of t.deliveries) {
		if (n.deliveries[e.deliveryId] !== void 0 || i.has(e.deliveryId)) continue;
		i.add(e.deliveryId);
		let { deliveryId: t, metadata: a, principal: o, source: s } = e;
		r.push(fact(`delivery.admitted`, defined({
			deliveryId: t,
			metadata: a,
			principal: o,
			source: s
		}))), e.consumed !== void 0 && r.push(consumed({
			deliveryId: t,
			parts: e.consumed.parts
		}, e.consumed.turnId));
	}
	let known = (e) => i.has(e) || n.deliveries[e] !== void 0;
	let a = /* @__PURE__ */ new Map();
	for (let e of t.forwarded) n.responses[e.responseId] === void 0 && n.interactions[e.interactionId]?.status === `open` && known(e.deliveryId) && (a.set(e.responseId, e), r.push(responseSubmitted(e)));
	let o = /* @__PURE__ */ new Set();
	for (let { reason: e, responseId: i } of t.refused ?? []) o.has(i) || (a.has(i) || n.responses[i] !== void 0 && n.responses[i].status !== `settled`) && (o.add(i), r.push(responseSettled(i, `refused`, e)));
	let s = /* @__PURE__ */ new Set();
	for (let { answer: e, outcome: i } of t.decided) {
		let t = n.interactions[e.interactionId];
		if (t?.status !== `open` || s.has(t.interactionId)) continue;
		s.add(t.interactionId);
		let c = [...Object.values(n.responses).filter((e) => e.interactionId === t.interactionId && e.status !== `settled` && !o.has(e.responseId)).map((e) => e.responseId), ...[...a.values()].filter((e) => e.interactionId === t.interactionId && !o.has(e.responseId)).map((e) => e.responseId)].at(-1);
		c !== void 0 && r.push(responseSettled(c, `applied`)), r.push(interactionSettled(t.interactionId, i, {
			cause: c === void 0 ? void 0 : { responseId: c },
			response: e
		}));
	}
	for (let e of t.withdrawn ?? []) n.interactions[e]?.status !== `open` || s.has(e) || (s.add(e), r.push(withdrawInteraction(e, `asker-ended`)));
	for (let e of t.deliveries) e.consumed === void 0 && e.continues !== !0 && i.has(e.deliveryId) && r.push(e.refused === void 0 ? deliveryApplied(e.deliveryId) : fact(`delivery.settled`, {
		deliveryId: e.deliveryId,
		outcome: `refused`,
		reason: e.refused.reason
	}));
	return t.relays === void 0 ? unchanged(e, r) : {
		...unchanged(e, r),
		relays: t.relays
	};
}
function matchSignIns(e, t) {
	let n = new Set(t.attemptIds);
	return {
		...unchanged(e, []),
		signIns: e.signIns.filter((e) => !n.has(signInAttemptKey(e)))
	};
}
function stopInterruptedSteps(e, t, n) {
	let r = e.projection.view;
	let i = [];
	let a = [];
	let o = [];
	for (let n of e.turn.batches) {
		let s = batchApprovalAsks(n);
		let c = new Map(s.map((e) => [e.call.callId, e]));
		let l = s.filter((e) => t.settledInteractions.has(e.interactionId));
		for (let e of l) {
			let t = r.interactions[e.interactionId];
			if (t?.outcome !== `accepted` && t?.outcome !== `declined`) continue;
			let n = t.cause;
			let i = n !== void 0 && `responseId` in n ? n.responseId : void 0;
			let a = i === void 0 ? 0 : r.responses[i]?.introducedAt ?? 0;
			o.push({
				at: a,
				outcome: t.outcome,
				request: e
			});
		}
		let u = recoverInterruptedBatch(n.work, (e) => {
			let n = t.calls.get(e);
			let i = c.get(e);
			let a = i === void 0 ? void 0 : r.interactions[i.interactionId];
			return {
				hasAttemptOutcome: n?.outcome !== void 0,
				interactionAccepted: a?.status === `settled` && a.outcome === `accepted`,
				interactionSettled: i !== void 0 && t.settledInteractions.has(i.interactionId),
				projectionCallStatus: r.calls[e]?.status,
				started: n?.started === !0
			};
		});
		if (u.reason === `started_call`) {
			i.push(n);
			continue;
		}
		if (u.reason === `unchanged`) {
			a.push(n);
			continue;
		}
		let d = n;
		for (let { action: n, callId: i } of u.updates) if (n === `mark_ready`) {
			let t = c.get(i);
			let n = r.interactions[t.interactionId]?.cause;
			let a = n !== void 0 && `responseId` in n ? e.responders[n.responseId]?.responder : void 0;
			d = setWorkPhase(d, i, (e) => reduceWorkPhase(e.phase, {
				clearing: {
					interactionId: t.interactionId,
					responder: a
				},
				type: `approve`
			}));
		} else if (n === `settle_approval`) {
			let e = c.get(i);
			let n = settledRequestResult(r, t.calls.get(i), e);
			d = setWorkPhase(d, i, (e) => reduceWorkPhase(e.phase, {
				result: n.output,
				type: `settle`
			}));
		} else {
			let e = d.work[i];
			let n = isWorkApproved(e) ? e.phase.interactionId : void 0;
			let a = settledRequestResult(r, t.calls.get(i), {
				call: {
					callId: i,
					input: e.call.input,
					toolName: e.call.toolName
				},
				interactionId: n
			});
			d = setWorkPhase(d, i, (e) => reduceWorkPhase(e.phase, {
				result: a.output,
				type: `settle`
			}));
		}
		u.disposition === `keep` ? a.push(d) : i.push(d);
	}
	let s = rememberDecisions(e.turn.remembered, o);
	let approvalOptions = (e) => ({ approved: approvedClearance(r, e) !== void 0 });
	let c = orphanedChildBatches(a, i.filter((e) => e.owner === void 0), e.turn.detached);
	let { history: l, turn: u } = commitBatches({
		...e.turn,
		batches: a,
		remembered: s
	}, i, (e) => interruptedCallResult(t.calls.get(e), approvalOptions(e)), (e) => ({
		approved: approvalOptions(e).approved,
		call: t.calls.get(e)
	}), n);
	let d = function(e, t, n) {
		if (n === void 0) return e;
		let r = new Map(n.map((e) => [e.kind, e]));
		let i = !1;
		let a = e.batches.map((e) => {
			let n = e;
			for (let [a, o] of Object.entries(e.work)) {
				if (!inWorkPhase(o, `running_driver`)) continue;
				let e = r.get(o.phase.driver.kind)?.recoverInterrupted;
				if (e === void 0) continue;
				let s = {
					callId: a,
					...o.phase.driver
				};
				let c = e(s, t);
				if (c !== s) {
					let { callId: e, ...t } = c;
					n = setWorkPhase(n, a, (e) => reduceWorkPhase(e.phase, {
						driver: t,
						type: `start_driver`
					})), i = !0;
				}
			}
			return n;
		});
		return i ? {
			...e,
			batches: a
		} : e;
	}(u, t.calls, n);
	return transition({
		events: [],
		history: l,
		stopped: [...i, ...c],
		turn: d
	});
}
function settledRequestResult(e, t, n) {
	let { callId: r, toolName: i } = n.call;
	let a = n.interactionId === void 0 ? void 0 : e.interactions[n.interactionId];
	return {
		output: a?.outcome === `declined` || a?.outcome === `invalid` || a?.outcome === `withdrawn` && t?.outcome !== `failed` ? {
			reason: resolveApprovalOutcome(a.response).reason,
			type: `execution-denied`
		} : t?.outcome === `rejected` ? {
			reason: t.error ?? "Tool execution was denied.",
			type: `execution-denied`
		} : {
			type: `error-text`,
			value: t?.error ?? interruptedCallResult(t)
		},
		toolCallId: r,
		toolName: i,
		type: `tool-result`
	};
}
function dropClosedSignInResults(e) {
	let t = e.get(PendingAuthorizationResultKey);
	if (t === void 0) return;
	let { interactions: n } = currentProjection(e).view;
	let r = t.filter((e) => n[signInInteractionId(e)]?.status === `open`);
	r.length !== t.length && (e.delete(PendingAuthorizationResultKey), r.length > 0 && e.set(PendingAuthorizationResultKey, r));
}
function consumeAuthorizationCallbacks(e) {
	let { ctx: t } = e;
	let n = e.session;
	let r = e.input;
	let i;
	if (r?.authorizationCallbacks !== void 0 && r.authorizationCallbacks.length > 0) {
		let { signIns: e } = readHitlState(n.state);
		if (e.length > 0) {
			let { matches: a } = matchAuthorizationCallbacks(e, r.authorizationCallbacks.map((e) => ({ authorizationCallback: e })));
			if (a.length > 0) {
				t.set(PendingAuthorizationResultKey, a.map((e) => e.result));
				let e = matchSignIns(sessionView(currentProjection(t), n.state), { attemptIds: a.map((e) => e.result.attemptId) });
				n = saveTransition(n, e), i = {
					challenges: a.map((e) => e.challenge),
					declined: new Set(a.flatMap(({ result: e }) => e.callback.params.error === "access_denied" ? [e.attemptId] : []))
				};
			}
		}
		if (!(r.message !== void 0 || r.answers !== void 0 && r.answers.length > 0 || r.runtimeActionResults !== void 0 && r.runtimeActionResults.length > 0 || r.delegatedUsage !== void 0)) r = void 0;
		else {
			let { authorizationCallbacks: e, ...t } = r;
			r = t;
		}
	}
	return {
		cleanup: () => dropClosedSignInResults(t),
		session: n,
		...i !== void 0 && { signInCompletions: i },
		stepInput: r
	};
}
function createEveAuthPorts(e = {}) {
	let t = e.callbackBaseUrl?.trim().replace(/\/+$/, ``);
	let n = t && t.length > 0 ? t : void 0;
	return { auth: {
		authorization: {
			buildApprovalResponseAuth,
			consumeCallbacks(e) {
				return n !== void 0 && e.ctx.get(CallbackBaseUrlKey) === void 0 && e.ctx.set(CallbackBaseUrlKey, n), consumeAuthorizationCallbacks(e);
			},
			createToolAuth({ responder: e, scope: t }) {
				let n = createAuthorizationContext({ scope: t });
				return {
					...e !== void 0 && { approval: { responder: {
						...e,
						getToken: (t, r) => n.getResponderToken(e, t, r)
					} } },
					getToken: n.getToken,
					requireAuth: n.requireAuth,
					run: n.run
				};
			},
			handleAuthorizationError,
			settleEndingSignIns,
			stepSignInWaiter
		},
		modelCredentials: {
			credentialedModel: (e) => credentialedModel(e),
			credentialFailureMessage,
			prepareModelSignIn
		}
	} };
}
const registration = eveGlobal(`eve.core-host-registered${CORE_HOST_REALM}`, () => ({ done: !1 }));
let localRegistered = !1;
function createEveCoreHost() {
	return {
		...createEveAuthPorts(),
		host: {
			attachments: {
				hydrateSandboxAttachments,
				stageAttachmentsToSandbox,
				stageHistoryAttachments,
				stageToolResultMedia
			},
			sandbox: {
				bindSandboxAbortSignal,
				forwardSessionFastPaths,
				isSandboxFrameworkTool,
				wrapSandboxLifecycle: withRuntimeSandboxLifecycle
			}
		},
		provider: {
			gateway: eveGatewayModelPort,
			modelErrors: eveModelErrorsPort,
			nativeCompaction: {
				nativeFor: nativeCompactionFor,
				prepareNative: prepareNativeCompactionRequest,
				warnUnreadable: unreadableCompactionWarning
			},
			normalizeProviderToolHistory,
			webSearchProvider: {
				resolveWebSearchBackend,
				resolveWebSearchProviderTool: (e, t) => resolveWebSearchProviderTool(e, t)
			}
		},
		telemetry: {
			...eveLoggingTelemetrySink,
			packageUserAgent: () => {
				let { name: e, version: t } = resolveInstalledPackageInfo();
				return `${e}/${t}`;
			}
		}
	};
}
function ensureEveCoreHostRegistered() {
	localRegistered || (localRegistered = !0, registerSemanticErrorRules([
		...GATEWAY_RULES,
		...WORKFLOW_RULES,
		...SANDBOX_RULES,
		...MODEL_PROVIDER_RULES,
		...SYSTEM_RULES
	]), registerStreamContractChecker(), registerBuiltinResumableFallback(`eve:ask_question`, () => DEFAULT_ASK_QUESTION), registerBuiltinResumableFallback(`eve:sleep`, () => DEFAULT_SLEEP), registerBuiltinResumableFallback(`eve:bash`, () => bash), registerBuiltinResumableFallback(`eve:code_mode`, (e) => {
		let t = Array.isArray(e?.exclude) ? e.exclude.filter((e) => typeof e == `string`) : void 0;
		return codeModeTool({
			...t !== void 0 && { exclude: t },
			...typeof e?.maxSubagents == `number` && { maxSubagents: e.maxSubagents }
		});
	})), registration.done || (registration.done = !0, registerCoreHost(createEveCoreHost()));
}
ensureEveCoreHostRegistered();
function resolveParentLineage(e, t, n) {
	if (e === void 0) return;
	let r = t?.state;
	let i = isSubagentAdapterState(r) ? r : void 0;
	return {
		callId: n?.callId ?? i?.callId ?? e.callId,
		sessionId: e.sessionId,
		subagentName: n?.subagentName ?? i?.subagentName,
		turnId: e.turn.id
	};
}
function readInstrumentationSessionContext(e) {
	let t = e.get(ParentTraceContextKey);
	let n = e.get(SessionTraceSeedKey);
	let r = resolveForwardedTraceSeed(n, t?.forwardedTracePolicy);
	let i = n === void 0 || r === void 0 ? void 0 : {
		...n,
		...r
	};
	let a = e.get(ParentSessionKey);
	let o = e.get(ChannelKey);
	let s = e.get(ChannelInstrumentationKey);
	let c = readForwardedTraceAssertion(i?.forwardedTracePolicy) ?? readForwardedTraceAssertion(t?.forwardedTracePolicy);
	let l = resolveConversationContext(e.get(ConversationContextKey), {
		channelKind: s?.kind,
		environment: resolveInstrumentationEnvironment(),
		forwardedTracePolicy: c,
		principalType: e.get(AuthKey)?.principalType
	});
	return {
		audience: l.audience,
		channel: o,
		conversation: l,
		context: e,
		forwardedTracePolicy: c,
		instrumentation: s,
		parent: a,
		parentLineage: resolveParentLineage(a, o, e.get(SessionCallbackKey)),
		parentTraceContext: e.get(ParentTraceContextKey),
		principals: readInstrumentationPrincipals(e, l, i?.decision),
		scheduleId: e.get(ScheduleIdKey),
		scheduleOccurrenceId: e.get(OccurrenceIdKey),
		title: e.get(SessionTitleKey),
		traceSeed: i
	};
}
const log = createLogger(`connection.events`);
function connectionEventTraceContext(e) {
	if (typeof e != `object` || !e) return;
	let { traceId: t, spanId: n, traceFlags: r } = e;
	if (typeof t != `string` || typeof n != `string` || r !== 0 && r !== 1) return;
	let i = {
		traceId: t,
		spanId: n,
		traceFlags: r
	};
	return formatTraceparent(i) === void 0 ? void 0 : i;
}
function connectionEventAttributes(e) {
	let t = {};
	for (let [n, r] of Object.entries({
		"agent.connection.name": e.connectionName,
		"agent.run.id": e.sessionId,
		"connect.subscription.id": e.subscriptionId,
		"connect.delivery.id": e.deliveryId,
		"eve.connection.event.binding.id": e.bindingId
	})) r !== void 0 && (t[n] = u(r, 256));
	return t;
}
function connectionEventError(e) {
	let t = Error(`Connection event operation failed`);
	if (e instanceof Error && [
		`Error`,
		`TypeError`,
		`RangeError`,
		`SyntaxError`,
		`AbortError`,
		`TimeoutError`,
		`MCPClientError`
	].includes(e.name) && (t.name = e.name), typeof e != `object` || !e) return t;
	let n = e.code;
	let r = e.statusCode ?? e.status;
	let i = typeof n == `number` && Number.isFinite(n) || typeof n == `string` && [
		`invalid_delivery`,
		`verification_unavailable`,
		`configuration_error`,
		`ETIMEDOUT`,
		`ECONNRESET`,
		`ECONNREFUSED`,
		`ENOTFOUND`,
		`EAI_AGAIN`
	].includes(n) ? n : void 0;
	return i !== void 0 && Object.assign(t, { code: i }), typeof r == `number` && Number.isInteger(r) && r >= 100 && r <= 599 && Object.assign(t, { statusCode: r }), t;
}
function connectionEventErrorFields(e) {
	return {
		...typeof e.code == `string` || typeof e.code == `number` ? { errorCode: e.code } : void 0,
		...typeof e.statusCode == `number` ? { statusCode: e.statusCode } : void 0
	};
}
async function withConnectionEventSpan(e, t) {
	return contextStorage.run(e.ctx, async () => {
		let n = P({
			tracerName: `eve.connection.events`,
			mapping: eveOutputMapping()
		});
		let r = connectionEventAttributes({
			...e,
			sessionId: e.ctx.require(SessionIdKey)
		});
		let run = async (n) => {
			try {
				return await t(n);
			} catch (t) {
				let n = connectionEventError(t);
				throw logError(log, `connection event operation failed`, n, {
					...r,
					...connectionEventErrorFields(n),
					operation: e.operation
				}), t;
			}
		};
		let i = sideSpanHost(e.ctx, connectionEventTraceContext(e.requestTraceContext));
		if (i === void 0) return n.suppressed(() => run());
		let a = `agent.connection.event.${e.operation}`;
		let o = n.startSpan({
			type: `step`,
			operationId: a,
			name: a,
			kind: e.operation.startsWith(`on`) ? `CONSUMER` : `INTERNAL`,
			attributes: {
				...r,
				"operation.name": a,
				"resource.name": a
			}
		}, { context: i });
		try {
			let t = await n.run({
				type: `step`,
				reference: o.reference,
				capture: {
					emit: !0,
					recordInputs: !1,
					recordOutputs: !1
				}
			}, () => run(connectionEventTraceContext(o.reference)), i);
			return [
				`subscribe`,
				`get`,
				`unsubscribe`
			].includes(e.operation) && typeof t == `object` && t && (typeof t.id == `string` && o.setAttribute(`connect.subscription.id`, u(t.id, 256)), typeof t.status == `string` && [
				`pending`,
				`active`,
				`needs_auth`,
				`stopped`,
				`expired`,
				`failed`
			].includes(t.status) && o.setAttribute(`connect.subscription.status`, t.status)), o.setAttribute(`eve.connection.event.outcome`, `completed`), o.setStatus(`OK`), t;
		} catch (e) {
			throw o.setAttribute(`eve.connection.event.outcome`, `failed`), o.fail(void 0, `connection_event_error`), e;
		} finally {
			o.end(), await getInstrumentationRuntime().forceFlush().catch(() => log.warn(`flushing connection event traces failed`));
		}
	});
}
function sideSpanHost(e, t) {
	let n = getInstrumentationRuntime()?.otelSettings;
	if (n === void 0) return;
	let r = e.require(SessionIdKey);
	let i = new ContextAgentTraceStateStore().get(`session`, r);
	let a = readInstrumentationSessionContext(e);
	let o = a.traceSeed?.decision ?? i?.decision ?? resolveTracePolicy(n.tracePolicy, {
		...a.conversation,
		agentName: e.get(AgentIdentityKey)?.name ?? e.get(SessionAgentKey)?.name ?? `eve`
	});
	let s = k();
	let c = t ?? s?.reference ?? i?.context;
	if (o.action === `drop` || s?.capture.emit === !1 || a.traceSeed !== void 0 && !(a.traceSeed.traceFlags & 1) || i !== void 0 && !(i.context.traceFlags & 1) || c !== void 0 && !(c.traceFlags & 1)) return;
	let l = c === void 0 ? context.active() : trace.setSpan(ROOT_CONTEXT, trace.wrapSpanContext(c));
	return markAgentTraceContext(D(withChannelAudience(l, a.audience), !1));
}
export { CompactionOverLimitError, CompactionResultOverLimitError, ContentFilteredModelResponseError, EmptyModelResponseError, GATEWAY_RULES, ModelCredentialFailure, ModelStreamStalledError, assertThreshold, belowThreshold, budgetAgainstWindow, budgetAt, buildAdapterContext, classifyModelCallError, clearedByAttempt, connectionEventAttributes, connectionEventError, connectionEventErrorFields, connectionEventTraceContext, createEveCoreHost, credentialErrorIn, describeModelCallError, endTask, extractMaxOutputTokensRejection, extractModelCallErrorDetails, extractRetryAfterMs, forwardedShareId, hasDeliverableParentContent, hasUserFileParts, historyBudget, isContextOverflowError, isNoOutputGeneratedError, isStaleRelayedOrBudgetAnswer, matchAuthorizationCallbacks, matchSignIns, normalizeModelStreamError, readInstrumentationSessionContext, refuseDispatchedCall, registerSemanticErrorRules, rejectsCredential, relay, relayedMirror, routeAnswer, settleTask, sideSpanHost, stageAttachmentsToSandbox, stageHistoryAttachments, staleRelayedAnswerReason, startDispatchedCalls, startTask, stopInterruptedSteps, summarizeKnownError, thresholdTokens, toModelCallError, withConnectionEventSpan, withRuntimeSandboxLifecycle, wrapSandboxSession };
