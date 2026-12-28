import { isWebSearchToolDefinition } from "./eve54.mjs";
import { invocationOwnerKey } from "./eve78.mjs";
import { isDisabledToolSentinel } from "./eve86.mjs";
import { flattenAgentConfigExtensions, isDynamicSentinel, isRemoteAgentDefinition } from "./eve87.mjs";
import { eveNamespaceReservation } from "./eve95.mjs";
import { resolveInstalledPackageInfo } from "./eve106.mjs";
import { connectionToolName } from "./eve114.mjs";
import { workflowRuns } from "./eve129.mjs";
import { CONNECTION_SLUG_PATTERN, TOOL_SLUG_PATTERN } from "./eve134.mjs";
import { readInProcessRun } from "./eve140.mjs";
import { isScheduleCollectionDefinition, isScheduleCollectionTool, scheduleCollectionToolPrefix } from "./eve161.mjs";
var InvalidToolStubTargetError = class extends Error {};
const DEFAULT_ROOT_ONLY_TOOLS = /* @__PURE__ */ new Set(["agent"]);
const DEFAULT_TOOL_NAMES = /* @__PURE__ */ new Set([
	`bash`,
	`read_file`,
	`write_file`,
	`edit_file`,
	`web_fetch`,
	`web_search`
]);
function extensionNamespaceOf(e) {
	let t = e.lastIndexOf(`__`);
	return t > 0 ? e.slice(0, t) : void 0;
}
function unqualifiedName(e, t) {
	if (t === void 0) return e;
	let n = `${t}__`;
	return e.startsWith(n) ? e.slice(n.length) : ``;
}
function validateToolStubTargets(e, t) {
	for (let n of e) {
		let e = stubTargetKind(t, n.tool.split(`/`));
		if (e === void 0) throw new InvalidToolStubTargetError(`Tool stub "${n.id}" names an unknown or unsupported tool path "${n.tool}".`);
		if (e === `provider-tool` && Object.keys(n.match ?? {}).length > 0) throw new InvalidToolStubTargetError(`Tool stub "${n.id}" must be unconditional: the model provider runs "${n.tool}", so this stub must answer every call. Remove match or set it to {}.`);
	}
}
function stubTargetKind(e, t) {
	if (t.some((e) => e.length === 0)) return;
	let n = flattenAgentConfigExtensions(e);
	for (let [e, r] of t.entries()) {
		if (e === t.length - 1) return stubTargetKindOf(n, r, e > 0);
		if (e === 0 && r === "agent") continue;
		let i = n.subagents?.[r];
		if (i === void 0 || isRemoteAgentDefinition(i)) return;
		n = flattenAgentConfigExtensions(i);
	}
}
function stubTargetKindOf(e, t, n) {
	let r = e.tools?.[t];
	if (r !== void 0) return isDisabledToolSentinel(r) || n && DEFAULT_ROOT_ONLY_TOOLS.has(t) ? void 0 : isWebSearchToolDefinition(r) ? `provider-tool` : `tool`;
	if (e.defaultTools !== !1 && DEFAULT_TOOL_NAMES.has(t)) return t === `web_search` ? `provider-tool` : `tool`;
	let i = e.subagents?.[t];
	if (i !== void 0) return (typeof i == `object` && i ? Reflect.get(i, `tool`) : void 0) === !1 ? void 0 : `tool`;
	if (!n && t === "agent" && e.tool !== !1) return `tool`;
	if (eveNamespaceReservation(t) === void 0) {
		for (let [n, r] of Object.entries(e.connections ?? {})) if (!isDynamicSentinel(r)) {
			let e = connectionToolName(n, ``);
			if (t.startsWith(e)) return t.length > e.length ? `tool` : void 0;
		}
		for (let [n, r] of Object.entries(e.connections ?? {})) {
			if (!isDynamicSentinel(r)) continue;
			let e = connectionToolName(n, ``);
			if (t.startsWith(e) && t.length > e.length) return `tool`;
			let i = unqualifiedName(t, extensionNamespaceOf(n));
			let a = i.indexOf(`__`);
			if (a > 0 && a + 2 < i.length && CONNECTION_SLUG_PATTERN.test(i.slice(0, a))) return `tool`;
		}
		if (TOOL_SLUG_PATTERN.test(t)) {
			for (let [n, r] of Object.entries(e.tools ?? {})) if (isDynamicSentinel(r) && (n === t || TOOL_SLUG_PATTERN.test(unqualifiedName(t, extensionNamespaceOf(n))))) return `tool`;
			for (let [n] of Object.entries(e.memory ?? {})) if (t.startsWith(`${n}__`)) return `tool`;
			for (let [n, r] of Object.entries(e.schedules ?? {})) if (isScheduleCollectionDefinition(r) && r.tool !== !1 && isScheduleCollectionTool(scheduleCollectionToolPrefix(n), t)) return `tool`;
		}
	}
}
function truncateForTag(e, t = 256) {
	if (t <= 0) return ``;
	let n = new TextEncoder();
	if (n.encode(e).length <= t) return e;
	let r = e.length;
	for (; r > 0;) {
		let i = e.charCodeAt(r - 1);
		if (i >= 55296 && i <= 56319) {
			--r;
			continue;
		}
		let a = e.slice(0, r);
		if (n.encode(a).length <= t) return a;
		--r;
	}
	return ``;
}
function normalizeEveAttributes(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r !== void 0 && (t[n] = truncateForTag(typeof r == `string` ? r : String(r)));
	return t;
}
const FIRST_SESSION_MEMBERS_VERSION = [
	1,
	10,
	0
];
const SEMVER_PREFIX = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/;
function isSessionOperator(e) {
	return e.principalType === `local-dev` && e.authenticator === `local-dev` || e.principalType === `runtime` && e.authenticator === `oidc`;
}
function sessionMembersAttribute(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of [
		e.auth,
		e.audienceAuth,
		e.initiatorAuth
	]) n != null && t.add(invocationOwnerKey(n));
	return t.size === 0 ? `-` : [...t].join(` `);
}
function sessionAddressAttributes(e) {
	return e === void 0 || e === `` ? {} : { ["$eve.session_address"]: new TextEncoder().encode(e).length > 256 ? `-` : e };
}
async function readSessionMembers(e) {
	let t = readInProcessRun(e);
	if (t !== void 0) {
		let e = t.attributes["$eve.session_readers"];
		return e === void 0 ? { kind: `denied` } : sessionMembers(e, t.attributes);
	}
	let n = await workflowRuns.readWorldRun(e, { resolveData: `none` });
	if (n === void 0) return { kind: `denied` };
	let r = n.attributes?.["$eve.session_readers"];
	return r === void 0 ? function(e) {
		if (e.expiredAt !== void 0 && e.expiredAt.getTime() <= Date.now()) return !1;
		let t = e.attributes?.["$eve.type"];
		if (t !== `session` && t !== `subagent`) return !1;
		let n = e.attributes?.["$eve.version"];
		return n !== void 0 && function(e) {
			let t = parseVersionCore(e);
			if (t === void 0) return !1;
			let n = parseVersionCore(resolveInstalledPackageInfo().version);
			return compareVersionCore(t, n !== void 0 && compareVersionCore(n, FIRST_SESSION_MEMBERS_VERSION) < 0 ? n : FIRST_SESSION_MEMBERS_VERSION) < 0;
		}(n);
	}(n) ? { kind: `legacy` } : { kind: `denied` } : sessionMembers(r, n.attributes ?? {});
}
function sessionMembers(e, t) {
	let n = e === `-` || e.length === 0 ? /* @__PURE__ */ new Set() : new Set(e.split(` `));
	return {
		kind: `members`,
		agent: t["$eve.session_agent"],
		address: t["$eve.session_address"],
		includes: (e) => n.has(invocationOwnerKey(e))
	};
}
function parseVersionCore(e) {
	let t = SEMVER_PREFIX.exec(e.trim());
	if (t !== null) return [
		Number(t[1]),
		Number(t[2]),
		Number(t[3])
	];
}
function compareVersionCore(e, t) {
	return e[0] === t[0] ? e[1] === t[1] ? e[2] - t[2] : e[1] - t[1] : e[0] - t[0];
}
export { InvalidToolStubTargetError, isSessionOperator, normalizeEveAttributes, readSessionMembers, sessionAddressAttributes, sessionMembersAttribute, validateToolStubTargets };
