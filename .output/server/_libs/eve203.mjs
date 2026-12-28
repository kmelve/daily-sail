import { A } from "./eve162.mjs";
import { createHmac, timingSafeEqual } from "node:crypto";
import { W, nd$1 as nd } from "./eve163.mjs";
import { isSessionInboxHookToken } from "./eve3.mjs";
import { findRetiredOwnerRun, routesToOwnerDeployment, supportsDirectReplyOwner } from "./eve204.mjs";
import { walkCauseChain } from "./eve50.mjs";
import { X, ot } from "./eve166.mjs";
import { isObject } from "./eve19.mjs";
const InboxHookSchema = nd.omit({
	metadata: !0,
	resumeCapabilities: !0
});
function parseInboxHook(e) {
	let t = InboxHookSchema.safeParse(e);
	return t.success ? t.data : void 0;
}
function signingKey() {
	let e = process.env.EVE_INBOX_HANDLE_SECRET;
	return e !== void 0 && e.length >= 32 ? e : void 0;
}
function signature(e, t) {
	return createHmac(`sha256`, t).update(`eve:inbox:v1:`).update(e).digest();
}
function issueInboxHandle(e) {
	let t = signingKey();
	if (t === void 0) return;
	let n = parseInboxHook(e);
	if (n?.resumeContext?.encryptionPublicKey === void 0) return;
	let r = {
		...n,
		resumeContext: {
			...n.resumeContext,
			traceCarrier: void 0
		}
	};
	let i = Buffer.from(JSON.stringify(r)).toString(`base64url`);
	let a = `v1.${i}.${signature(i, t).toString(`base64url`)}`;
	return a.length <= 8192 ? a : void 0;
}
function readInboxHandle(e) {
	let t = signingKey();
	if (t === void 0 || e.length > 8192) return;
	let [n, r, i, a] = e.split(`.`);
	if (n !== `v1` || r === void 0 || i === void 0 || a !== void 0) return;
	let o = signature(r, t);
	let s = Buffer.from(i, `base64url`);
	if (o.length === s.length && timingSafeEqual(o, s)) try {
		return parseInboxHook(JSON.parse(Buffer.from(r, `base64url`).toString(`utf8`)));
	} catch {}
}
const rememberedOwners = /* @__PURE__ */ new Map();
function rememberInboxOwner(e, t) {
	let n = parseInboxHook(e);
	if (n?.resumeContext?.encryptionPublicKey !== void 0) {
		if (rememberedOwners.delete(n.token), rememberedOwners.size >= 1e4) {
			let e = rememberedOwners.keys().next();
			e.done !== !0 && rememberedOwners.delete(e.value);
		}
		rememberedOwners.set(n.token, {
			hook: n,
			sessionId: t
		});
	}
}
function recallInboxOwner(e) {
	return rememberedOwners.get(e);
}
function forgetInboxOwner(e) {
	rememberedOwners.delete(e);
}
function isOwnerDeploymentDeletedError(e) {
	for (let t of walkCauseChain(e)) if (t instanceof Error && t.name === `RunKeyFetchError` && t.status === 404 && t.message.includes(`Deployment not found`)) return !0;
	return !1;
}
function isDirectReplyPayload(e) {
	return isObject(e) && (e.kind === `send` || e.kind === `deliver`) && e.reply === !0;
}
async function assertDirectReplyOwner(e) {
	let t = await W();
	if (!await supportsDirectReplyOwner(t, e)) throw Error("This session predates Session.reply() and can't post a direct reply.");
}
var StrandedSessionOwnerError = class extends Error {
	hook;
	ownerRun;
	constructor(e, t) {
		super(`Session owner run "${e.runId}" is stranded.`), this.name = `StrandedSessionOwnerError`, this.hook = t, this.ownerRun = e;
	}
	get ownerRunId() {
		return this.ownerRun.runId;
	}
	get eveVersion() {
		return this.ownerRun.attributes["$eve.version"];
	}
};
async function currentDeploymentIdOf(e) {
	let t = process.env.VERCEL_DEPLOYMENT_ID?.trim();
	if (t !== void 0 && t.length > 0 && t !== `latest`) return t;
	try {
		let t = (await e.getDeploymentId?.())?.trim();
		if (t !== void 0 && t.length > 0 && t !== `latest`) return t;
	} catch {}
}
async function resumeRunnableHook(e, t, n, r) {
	let i = isDirectReplyPayload(t);
	let a = n !== void 0 || r !== void 0 ? await W() : void 0;
	if (a !== void 0 && routesToOwnerDeployment(a) && a.capabilities !== void 0 && `resolvedHookResume` in a.capabilities && a.capabilities.resolvedHookResume === !0) {
		let o = n !== void 0 && n.length <= 8192 ? readInboxHandle(n) : void 0;
		let s = o !== void 0 || r !== void 0 ? await currentDeploymentIdOf(a) : void 0;
		let isFreshForDeployment = (t) => t !== void 0 && t.token === e && (s === void 0 || t.resumeContext?.deploymentId === void 0 || t.resumeContext.deploymentId === s);
		let c = isFreshForDeployment(o) ? o : isFreshForDeployment(r) ? r : void 0;
		if (c !== void 0) {
			let e = !i;
			if (i) try {
				e = await supportsDirectReplyOwner(a, c.runId);
			} catch {
				e = !1;
			}
			if (e) try {
				return await ot(c, t);
			} catch (e) {
				if (!A.is(e)) throw e;
			}
		}
	}
	if (isSessionInboxHookToken(e)) {
		if (i) {
			let t = await findSessionHookHolder(e);
			if (t === void 0) throw new A(e);
			await assertRunnableSessionOwner(t), await assertDirectReplyOwner(t.runId);
		} else await assertRunnableSessionInbox(e);
	}
	return await ot(e, t);
}
async function resumeSignInCallback(e, t) {
	try {
		await resumeRunnableHook(e, t);
	} catch (e) {
		if (!A.is(e)) throw e;
	}
}
async function assertRunnableSessionInbox(e) {
	let t = await W();
	if (routesToOwnerDeployment(t)) return;
	let n = await findSessionHookHolder(e);
	n !== void 0 && await assertRunnableOwner(t, n);
}
async function assertRunnableSessionOwner(e) {
	let t = await W();
	routesToOwnerDeployment(t) || await assertRunnableOwner(t, e);
}
async function findSessionHookHolder(e) {
	try {
		return await X(e);
	} catch (e) {
		if (A.is(e)) return;
		throw e;
	}
}
async function strandedIfDeploymentDeleted(e, t) {
	if (!isOwnerDeploymentDeletedError(e)) return e;
	let n = typeof t == `string` ? t : t.runId;
	let r = typeof t == `string` ? void 0 : t;
	try {
		return new StrandedSessionOwnerError(await (await W()).runs.get(n, { resolveData: `none` }), r);
	} catch {
		return e;
	}
}
async function assertRunnableOwner(e, t) {
	let n = typeof t == `string` ? t : t.runId;
	let r = typeof t == `string` ? void 0 : t;
	let i = await findRetiredOwnerRun(e, n);
	if (i !== void 0) throw new StrandedSessionOwnerError(i, r);
}
export { StrandedSessionOwnerError, assertDirectReplyOwner, assertRunnableSessionInbox, assertRunnableSessionOwner, findSessionHookHolder, forgetInboxOwner, isDirectReplyPayload, isOwnerDeploymentDeletedError, issueInboxHandle, recallInboxOwner, rememberInboxOwner, resumeRunnableHook, resumeSignInCallback, strandedIfDeploymentDeleted };
