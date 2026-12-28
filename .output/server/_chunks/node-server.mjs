import { H3Core, HTTPError, NodeResponse, defineHandler, serve as serve$1, toEventHandler, traceChannelRequest } from "../_libs/eve+h3+rou3+srvx.mjs";
import "./compiled-artifacts-bootstrap.mjs";
import { applyLocalWorkflowWorldDeliveryTimeoutDefaults, assertLocalWorkflowQueueAuthEnforced, closeInstalledWorkflowWorld, connectionDrainPlugin, ensureWorkflowWorldInstalled, installWorkflowDeploymentId, installWorkflowWorld, resolveLocalWorkflowWorldDataDirectory, ry, sandboxShutdownPlugin } from "../_libs/eve270.mjs";
import { installBundledSkillFiles } from "../_libs/eve190.mjs";
import { installInstrumentationPlugin } from "./compiled-artifacts-instrumentation.mjs";
import { readCompiledArtifactsOverride } from "../_libs/eve8.mjs";
import { workflowEntryReference } from "../_libs/eve182.mjs";
import { promises } from "node:fs";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
if (globalThis.Response !== NodeResponse) globalThis.Response = NodeResponse;
function e$2(t, n, r, i) {
	for (let a = r; a < t.length; a += 1) try {
		let r = i ? i.run(() => t[a](...n)) : t[a](...n);
		if (r && typeof r.then == `function`) return Promise.resolve(r).then(() => e$2(t, n, a + 1, i));
	} catch (e) {
		return Promise.reject(e);
	}
}
var t$1 = class {
	_hooks;
	constructor() {
		this._hooks = {};
	}
	hook(e, t) {
		return !e || typeof t != `function` ? () => {} : (this._hooks[e] = this._hooks[e] || [], this._hooks[e].push(t), () => {
			t &&= (this.removeHook(e, t), void 0);
		});
	}
	removeHook(e, t) {
		let n = this._hooks[e];
		if (n) {
			let r = n.indexOf(t);
			r !== -1 && n.splice(r, 1), n.length === 0 && (this._hooks[e] = void 0);
		}
	}
	callHook(t, ...n) {
		let r = this._hooks[t];
		if (r && r.length !== 0) return e$2(r.slice(), n, 0);
	}
};
var route_config_default = JSON.parse("{\"kind\":\"production\",\"sandboxScope\":\"57a102a06840f50c\"}");
let channelDispatchModule$43;
const loadChannelDispatch$43 = () => channelDispatchModule$43 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$43 = void 0;
	throw error;
});
var me_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$43()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /api/me", route_config_default));
let channelDispatchModule$42;
const loadChannelDispatch$42 = () => channelDispatchModule$42 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$42 = void 0;
	throw error;
});
var join_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$42()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /api/join", route_config_default));
let channelDispatchModule$41;
const loadChannelDispatch$41 = () => channelDispatchModule$41 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$41 = void 0;
	throw error;
});
var code_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$41()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /api/code", route_config_default));
let channelDispatchModule$40;
const loadChannelDispatch$40 = () => channelDispatchModule$40 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$40 = void 0;
	throw error;
});
var leave_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$40()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /api/leave", route_config_default));
let channelDispatchModule$39;
const loadChannelDispatch$39 = () => channelDispatchModule$39 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$39 = void 0;
	throw error;
});
var log_default$1 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$39()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /api/log", route_config_default));
let channelDispatchModule$38;
const loadChannelDispatch$38 = () => channelDispatchModule$38 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$38 = void 0;
	throw error;
});
var log_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$38()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /api/log", route_config_default));
let channelDispatchModule$37;
const loadChannelDispatch$37 = () => channelDispatchModule$37 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$37 = void 0;
	throw error;
});
var wind_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$37()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /api/wind", route_config_default));
let channelDispatchModule$36;
const loadChannelDispatch$36 = () => channelDispatchModule$36 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$36 = void 0;
	throw error;
});
var oauth_authorization_server_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$36()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /.well-known/oauth-authorization-server", route_config_default));
let channelDispatchModule$35;
const loadChannelDispatch$35 = () => channelDispatchModule$35 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$35 = void 0;
	throw error;
});
var register_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$35()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /oauth/register", route_config_default));
let channelDispatchModule$34;
const loadChannelDispatch$34 = () => channelDispatchModule$34 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$34 = void 0;
	throw error;
});
var authorize_default$1 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$34()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /oauth/authorize", route_config_default));
let channelDispatchModule$33;
const loadChannelDispatch$33 = () => channelDispatchModule$33 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$33 = void 0;
	throw error;
});
var authorize_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$33()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /oauth/authorize", route_config_default));
let channelDispatchModule$32;
const loadChannelDispatch$32 = () => channelDispatchModule$32 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$32 = void 0;
	throw error;
});
var token_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$32()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /oauth/token", route_config_default));
let channelDispatchModule$31;
const loadChannelDispatch$31 = () => channelDispatchModule$31 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$31 = void 0;
	throw error;
});
var health_default$1 = async (event) => {
	if (readCompiledArtifactsOverride() !== void 0) return Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$31()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/health", route_config_default));
	return await traceChannelRequest({
		request: event.req,
		routeKey: "GET /eve/v1/health"
	}, async (span) => {
		span?.channel({
			channelName: "eve",
			channelKind: "channel:eve"
		});
		return Response.json({
			ok: true,
			status: "ready",
			workflowId: workflowEntryReference.workflowId
		});
	});
};
let channelDispatchModule$30;
const loadChannelDispatch$30 = () => channelDispatchModule$30 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$30 = void 0;
	throw error;
});
var health_default = async (event) => {
	if (readCompiledArtifactsOverride() !== void 0) return Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$30()]).then(([, mod]) => mod.dispatchChannelRequest(event, "HEAD /eve/v1/health", route_config_default));
	return await traceChannelRequest({
		request: event.req,
		routeKey: "HEAD /eve/v1/health"
	}, async (span) => {
		span?.channel({
			channelName: "eve",
			channelKind: "channel:eve"
		});
		return Response.json({
			ok: true,
			status: "ready",
			workflowId: workflowEntryReference.workflowId
		});
	});
};
let channelDispatchModule$29;
const loadChannelDispatch$29 = () => channelDispatchModule$29 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$29 = void 0;
	throw error;
});
var info_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$29()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/info", route_config_default));
let channelDispatchModule$28;
const loadChannelDispatch$28 = () => channelDispatchModule$28 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$28 = void 0;
	throw error;
});
var _token_default$9 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$28()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/connections/:name/callback/:token", route_config_default));
let channelDispatchModule$27;
const loadChannelDispatch$27 = () => channelDispatchModule$27 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$27 = void 0;
	throw error;
});
var _token_default$8 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$27()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/connections/:name/callback/:token", route_config_default));
let channelDispatchModule$26;
const loadChannelDispatch$26 = () => channelDispatchModule$26 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$26 = void 0;
	throw error;
});
var _token_default$7 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$26()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/connections/:name/callback/:attemptId/:token", route_config_default));
let channelDispatchModule$25;
const loadChannelDispatch$25 = () => channelDispatchModule$25 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$25 = void 0;
	throw error;
});
var _token_default$6 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$25()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/connections/:name/callback/:attemptId/:token", route_config_default));
let channelDispatchModule$24;
const loadChannelDispatch$24 = () => channelDispatchModule$24 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$24 = void 0;
	throw error;
});
var _token_default$5 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$24()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/callback/:token", route_config_default));
let channelDispatchModule$23;
const loadChannelDispatch$23 = () => channelDispatchModule$23 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$23 = void 0;
	throw error;
});
var _token_default$4 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$23()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /.well-known/workflow/v1/webhook/:token", route_config_default));
let channelDispatchModule$22;
const loadChannelDispatch$22 = () => channelDispatchModule$22 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$22 = void 0;
	throw error;
});
var _token_default$3 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$22()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /.well-known/workflow/v1/webhook/:token", route_config_default));
let channelDispatchModule$21;
const loadChannelDispatch$21 = () => channelDispatchModule$21 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$21 = void 0;
	throw error;
});
var _token_default$2 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$21()]).then(([, mod]) => mod.dispatchChannelRequest(event, "PUT /.well-known/workflow/v1/webhook/:token", route_config_default));
let channelDispatchModule$20;
const loadChannelDispatch$20 = () => channelDispatchModule$20 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$20 = void 0;
	throw error;
});
var _token_default$1 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$20()]).then(([, mod]) => mod.dispatchChannelRequest(event, "PATCH /.well-known/workflow/v1/webhook/:token", route_config_default));
let channelDispatchModule$19;
const loadChannelDispatch$19 = () => channelDispatchModule$19 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$19 = void 0;
	throw error;
});
var _token_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$19()]).then(([, mod]) => mod.dispatchChannelRequest(event, "DELETE /.well-known/workflow/v1/webhook/:token", route_config_default));
let channelDispatchModule$18;
const loadChannelDispatch$18 = () => channelDispatchModule$18 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$18 = void 0;
	throw error;
});
var session_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$18()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/session", route_config_default));
let channelDispatchModule$17;
const loadChannelDispatch$17 = () => channelDispatchModule$17 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$17 = void 0;
	throw error;
});
var _sessionId_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$17()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/session/:sessionId", route_config_default));
let channelDispatchModule$16;
const loadChannelDispatch$16 = () => channelDispatchModule$16 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$16 = void 0;
	throw error;
});
var cancel_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$16()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/session/:sessionId/cancel", route_config_default));
let channelDispatchModule$15;
const loadChannelDispatch$15 = () => channelDispatchModule$15 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$15 = void 0;
	throw error;
});
var compact_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$15()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/session/:sessionId/compact", route_config_default));
let channelDispatchModule$14;
const loadChannelDispatch$14 = () => channelDispatchModule$14 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$14 = void 0;
	throw error;
});
var clear_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$14()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/session/:sessionId/clear", route_config_default));
let channelDispatchModule$13;
const loadChannelDispatch$13 = () => channelDispatchModule$13 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$13 = void 0;
	throw error;
});
var end_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$13()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/session/:sessionId/end", route_config_default));
let channelDispatchModule$12;
const loadChannelDispatch$12 = () => channelDispatchModule$12 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$12 = void 0;
	throw error;
});
var reset_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$12()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /eve/v1/session/:sessionId/reset", route_config_default));
let channelDispatchModule$11;
const loadChannelDispatch$11 = () => channelDispatchModule$11 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$11 = void 0;
	throw error;
});
var stubs_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$11()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/session/:sessionId/stubs", route_config_default));
let channelDispatchModule$10;
const loadChannelDispatch$10 = () => channelDispatchModule$10 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$10 = void 0;
	throw error;
});
var stream_default$2 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$10()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/session/:sessionId/stream", route_config_default));
let channelDispatchModule$9;
const loadChannelDispatch$9 = () => channelDispatchModule$9 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$9 = void 0;
	throw error;
});
var stream_default$1 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$9()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/session/:sessionId/descendants/stream", route_config_default));
let channelDispatchModule$8;
const loadChannelDispatch$8 = () => channelDispatchModule$8 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$8 = void 0;
	throw error;
});
var stream_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$8()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /eve/v1/session/:parentSessionId/subagents/:callId/:childSessionId/stream", route_config_default));
let channelDispatchModule$7;
const loadChannelDispatch$7 = () => channelDispatchModule$7 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$7 = void 0;
	throw error;
});
var _mjs_default$1 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$7()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /", route_config_default));
let channelDispatchModule$6;
const loadChannelDispatch$6 = () => channelDispatchModule$6 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$6 = void 0;
	throw error;
});
var _mjs_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$6()]).then(([, mod]) => mod.dispatchChannelRequest(event, "HEAD /", route_config_default));
let channelDispatchModule$5;
const loadChannelDispatch$5 = () => channelDispatchModule$5 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$5 = void 0;
	throw error;
});
var mcp_default$5 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$5()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /.well-known/oauth-protected-resource/mcp", route_config_default));
let channelDispatchModule$4;
const loadChannelDispatch$4 = () => channelDispatchModule$4 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$4 = void 0;
	throw error;
});
var mcp_default$4 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$4()]).then(([, mod]) => mod.dispatchChannelRequest(event, "HEAD /.well-known/oauth-protected-resource/mcp", route_config_default));
let channelDispatchModule$3;
const loadChannelDispatch$3 = () => channelDispatchModule$3 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$3 = void 0;
	throw error;
});
var mcp_default$3 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$3()]).then(([, mod]) => mod.dispatchChannelRequest(event, "OPTIONS /.well-known/oauth-protected-resource/mcp", route_config_default));
let channelDispatchModule$2;
const loadChannelDispatch$2 = () => channelDispatchModule$2 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$2 = void 0;
	throw error;
});
var mcp_default$2 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$2()]).then(([, mod]) => mod.dispatchChannelRequest(event, "GET /mcp", route_config_default));
let channelDispatchModule$1;
const loadChannelDispatch$1 = () => channelDispatchModule$1 ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule$1 = void 0;
	throw error;
});
var mcp_default$1 = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch$1()]).then(([, mod]) => mod.dispatchChannelRequest(event, "POST /mcp", route_config_default));
let channelDispatchModule;
const loadChannelDispatch = () => channelDispatchModule ??= import("../_libs/_50.mjs").catch((error) => {
	channelDispatchModule = void 0;
	throw error;
});
var mcp_default = async (event) => Promise.all([ensureWorkflowWorldInstalled(), loadChannelDispatch()]).then(([, mod]) => mod.dispatchChannelRequest(event, "DELETE /mcp", route_config_default));
let workflowModule;
const loadWorkflow = () => workflowModule ??= import("./workflows.mjs").catch((error) => {
	workflowModule = void 0;
	throw error;
});
var workflows_handler_default = async ({ req }) => {
	const [, { POST }] = await Promise.all([ensureWorkflowWorldInstalled(), loadWorkflow()]);
	return await POST(req);
};
const e$1 = /%2f/gi;
function t(e = ``) {
	try {
		return decodeURIComponent(`` + e);
	} catch {
		return `` + e;
	}
}
function n(n) {
	return t(n.replace(e$1, `%252F`));
}
const r = /\/$|\/\?|\/#/;
function a(e = ``, t) {
	return t ? r.test(e) : e.endsWith(`/`);
}
function o(e = ``, t) {
	if (!t) return (a(e) ? e.slice(0, -1) : e) || `/`;
	if (!a(e, !0)) return e || `/`;
	let n = e, r = ``, i = e.indexOf(`#`);
	i !== -1 && (n = e.slice(0, i), r = e.slice(i));
	let [o, ...s] = n.split(`?`);
	return ((o.endsWith(`/`) ? o.slice(0, -1) : o) || `/`) + (s.length > 0 ? `?${s.join(`?`)}` : ``) + r;
}
var public_assets_data_default = {};
const ENCODING_EXTS = Object.assign(Object.create(null), {
	br: ".br",
	gzip: ".gz",
	zstd: ".zst"
});
function createPublicAssetsLookup(manifest) {
	let entries;
	let dirs;
	function load() {
		entries = /* @__PURE__ */ new Map();
		dirs = /* @__PURE__ */ new Map();
		for (const id in manifest) {
			entries.set(id, manifest[id]);
			if (id.endsWith("/index.html")) {
				const dir = id.slice(0, -11) || "/";
				dirs.set(dir, id);
				if (!(dir in manifest)) entries.set(dir, DIR);
			}
		}
		return entries;
	}
	function resolveCopy(id) {
		const n = id.length;
		const encoding = id.charCodeAt(n - 3) === 46 ? id.endsWith("br") ? "br" : id.endsWith("gz") ? "gzip" : void 0 : id.charCodeAt(n - 4) === 46 && id.endsWith("zst") ? "zstd" : void 0;
		if (encoding) {
			const plainId = id.slice(0, -ENCODING_EXTS[encoding].length);
			const entry = entries.get(plainId);
			return entry && serve(plainId, entry, encoding);
		}
	}
	return {
		hasAsset(id) {
			return (entries || load()).has(id) || !!resolveCopy(id);
		},
		isAssetFile(id) {
			const map = entries || load();
			const entry = map.get(id);
			if (entry?.etag !== void 0) return true;
			if (entry || id.endsWith("/")) {
				const dir = id.length > 1 && id.endsWith("/") ? id.slice(0, -1) : id;
				if (map.get(dirs.get(dir))?.etag !== void 0) return true;
			}
			return !!resolveCopy(id);
		},
		hasEncodedVariants(id) {
			const map = entries || load();
			return !!(map.get(id)?.variants || map.get(dirs.get(id))?.variants);
		},
		resolveAsset(id, encodings) {
			const map = entries || load();
			const found = map.get(id);
			const entry = found === DIR ? void 0 : found;
			const indexId = dirs.get(id);
			const index = indexId && map.get(indexId);
			for (const encoding of encodings) {
				const served = entry && serve(id, entry, encoding) || !encoding && resolveCopy(id) || index && serve(indexId, index, encoding);
				if (served) return served;
			}
		}
	};
}
const DIR = {};
const lookup = createPublicAssetsLookup(public_assets_data_default);
const hasAsset = lookup.hasAsset;
lookup.isAssetFile;
const hasEncodedVariants = lookup.hasEncodedVariants;
const resolveAsset = lookup.resolveAsset;
function serve(id, entry, encoding) {
	if (!encoding) return entry.etag === void 0 ? void 0 : entry._served ??= {
		id,
		asset: entry
	};
	const ext = ENCODING_EXTS[encoding];
	const variant = ext && entry.variants?.[encoding];
	if (variant) return variant._served ??= {
		id,
		asset: {
			type: entry.type,
			encoding,
			etag: variant.etag,
			mtime: variant.mtime ?? entry.mtime,
			size: variant.size,
			path: entry.path + ext
		}
	};
}
const MAX_BUFFERED_SIZE = 2 ** 30;
function readAsset(id, { encoding, range } = {}) {
	const entry = public_assets_data_default[id];
	const assetPath = entry.path + (encoding ? ENCODING_EXTS[encoding] : "");
	const size = (encoding ? entry.variants?.[encoding]?.size : entry.size) ?? 0;
	const main = globalThis.__nitro_main__;
	const path = main ? resolve(dirname(fileURLToPath(main)), assetPath) : assetPath;
	return (range || size > MAX_BUFFERED_SIZE ? readStream(path, range) : promises.readFile(path)).catch((error) => {
		if (error?.code !== "ENOENT") throw error;
	});
}
async function readStream(path, range) {
	const handle = await promises.open(path);
	return Readable.toWeb(handle.createReadStream(range && {
		start: range.start,
		end: range.end
	}));
}
function isPublicAssetBaseURL(id = "") {
	return false;
}
const METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
const encodingsCache = /* @__PURE__ */ new Map();
const noCacheHeaders = { "cache-control": "no-store" };
const RANGE_RE = /^bytes=(\d*)-(\d*)$/i;
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	const path = o(event.url.pathname);
	const id = path.includes("%") ? n(path) : path;
	if (!hasAsset(id) && !isPublicAssetBaseURL(id)) return;
	const encodings = getEncodings(event.req.headers.get("accept-encoding") || "");
	const served = resolveAsset(id, encodings);
	if (hasEncodedVariants(id)) {
		event.res.headers.append("Vary", "Accept-Encoding");
		event.res.errHeaders.append("Vary", "Accept-Encoding");
	}
	if (!served) {
		if (isPublicAssetBaseURL(id)) throw new HTTPError({
			status: 404,
			headers: noCacheHeaders
		});
		return;
	}
	const { asset } = served;
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", asset._lastModified ??= new Date(asset.mtime).toUTCString());
	const precondition = evaluatePreconditions(event.req.headers, asset);
	if (precondition === 412) throw new HTTPError({
		status: 412,
		headers: noCacheHeaders
	});
	if (precondition === 304) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	let range;
	if (!asset.encoding && asset.size > 0) {
		event.res.headers.set("Accept-Ranges", "bytes");
		const ifRange = event.req.headers.get("if-range");
		if (event.req.method === "GET" && (!ifRange || ifRange === asset.etag && !ifRange.startsWith("W/"))) range = parseRange(event.req.headers.get("range") || "", asset.size);
	}
	if (range === "unsatisfiable") throw new HTTPError({
		status: 416,
		headers: {
			...noCacheHeaders,
			"Content-Range": `bytes */${asset.size}`
		}
	});
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	const toBody = (data) => {
		if (data === null || data === void 0) throw new HTTPError({
			status: 404,
			headers: noCacheHeaders
		});
		if (event.req.method === "HEAD" && data instanceof ReadableStream) data.cancel().catch(() => {});
		if (!range) return data;
		const length = range.end - range.start + 1;
		event.res.status = 206;
		event.res.headers.set("Content-Range", `bytes ${range.start}-${range.end}/${asset.size}`);
		event.res.headers.set("Content-Length", length.toString());
		return data instanceof Uint8Array && data.byteLength > length ? data.subarray(range.start, range.end + 1) : data;
	};
	const data = readAsset(served.id, {
		encoding: asset.encoding,
		range
	});
	return typeof data?.then === "function" ? data.then(toBody) : toBody(data);
});
function evaluatePreconditions(headers, asset) {
	const ifMatch = headers.get("if-match");
	if (ifMatch === null ? isModifiedSince(asset.mtime, headers.get("if-unmodified-since")) : !matchesETag(ifMatch, asset.etag, true)) return 412;
	const ifNoneMatch = headers.get("if-none-match");
	if (ifNoneMatch === null ? isModifiedSince(asset.mtime, headers.get("if-modified-since")) === false : matchesETag(ifNoneMatch, asset.etag, false)) return 304;
}
function matchesETag(header, etag, strong) {
	if (header.trim() === "*") return true;
	if (!etag || strong && etag.startsWith("W/")) return false;
	const opaque = etag.replace(/^W\//, "");
	return header.split(",").some((candidate) => {
		candidate = candidate.trim();
		return strong ? candidate === etag : candidate.replace(/^W\//, "") === opaque;
	});
}
function isModifiedSince(mtime, header) {
	if (!header) return;
	const since = Date.parse(header);
	const modified = Date.parse(mtime);
	if (Number.isNaN(since) || Number.isNaN(modified)) return;
	return Math.floor(modified / 1e3) * 1e3 > since;
}
function getEncodings(header) {
	let encodings = encodingsCache.get(header);
	if (!encodings) {
		encodings = parseAcceptEncoding(header);
		if (header.length > 256) return encodings;
		if (encodingsCache.size >= 64) encodingsCache.delete(encodingsCache.keys().next().value);
		encodingsCache.set(header, encodings);
	}
	return encodings;
}
function parseAcceptEncoding(header) {
	const weights = /* @__PURE__ */ new Map();
	for (const entry of header.split(",")) {
		const [name, ...parameters] = entry.split(";");
		const quality = parameters.map((parameter) => parameter.trim().split("=")).find(([key]) => key.trim().toLowerCase() === "q")?.[1];
		const weight = quality === void 0 ? 1 : Number.parseFloat(quality);
		const token = name.trim().toLowerCase();
		weights.set(token, Math.max(weights.get(token) ?? 0, Number.isNaN(weight) ? 1 : weight));
	}
	const encodings = [...Object.keys(ENCODING_EXTS), "identity"].map((name) => ({
		encoding: name === "identity" ? "" : name,
		weight: weights.get(name) ?? weights.get("*") ?? 0
	})).filter((entry) => entry.weight > 0).sort((a, b) => b.weight - a.weight).map((entry) => entry.encoding);
	return encodings.includes("") ? encodings : [...encodings, ""];
}
function parseRange(header, size) {
	const match = RANGE_RE.exec(header);
	if (!match || size === 0) return;
	const [, startStr, endStr] = match;
	if (!startStr) {
		if (!endStr) return;
		const suffix = Number(endStr);
		if (suffix === 0) return "unsatisfiable";
		return {
			start: Math.max(size - suffix, 0),
			end: size - 1
		};
	}
	const start = Number(startStr);
	if (endStr && Number(endStr) < start) return;
	if (start >= size) return "unsatisfiable";
	return {
		start,
		end: endStr ? Math.min(Number(endStr), size - 1) : size - 1
	};
}
const findRoute = /* @__PURE__ */ (() => {
	const $0 = {
		route: "/api/me",
		method: "GET",
		handler: toEventHandler(me_default)
	}, $1 = {
		route: "/api/join",
		method: "POST",
		handler: toEventHandler(join_default)
	}, $2 = {
		route: "/api/code",
		method: "POST",
		handler: toEventHandler(code_default)
	}, $3 = {
		route: "/api/leave",
		method: "POST",
		handler: toEventHandler(leave_default)
	}, $4 = {
		route: "/api/log",
		method: "GET",
		handler: toEventHandler(log_default$1)
	}, $5 = {
		route: "/api/log",
		method: "POST",
		handler: toEventHandler(log_default)
	}, $6 = {
		route: "/api/wind",
		method: "GET",
		handler: toEventHandler(wind_default)
	}, $7 = {
		route: "/.well-known/oauth-authorization-server",
		method: "GET",
		handler: toEventHandler(oauth_authorization_server_default)
	}, $8 = {
		route: "/oauth/register",
		method: "POST",
		handler: toEventHandler(register_default)
	}, $9 = {
		route: "/oauth/authorize",
		method: "GET",
		handler: toEventHandler(authorize_default$1)
	}, $10 = {
		route: "/oauth/authorize",
		method: "POST",
		handler: toEventHandler(authorize_default)
	}, $11 = {
		route: "/oauth/token",
		method: "POST",
		handler: toEventHandler(token_default)
	}, $12 = {
		route: "/eve/v1/health",
		method: "GET",
		handler: toEventHandler(health_default$1)
	}, $13 = {
		route: "/eve/v1/health",
		method: "HEAD",
		handler: toEventHandler(health_default)
	}, $14 = {
		route: "/eve/v1/info",
		method: "GET",
		handler: toEventHandler(info_default)
	}, $15 = {
		route: "/eve/v1/session",
		method: "POST",
		handler: toEventHandler(session_default)
	}, $16 = {
		route: "/",
		method: "GET",
		handler: toEventHandler(_mjs_default$1)
	}, $17 = {
		route: "/",
		method: "HEAD",
		handler: toEventHandler(_mjs_default)
	}, $18 = {
		route: "/.well-known/oauth-protected-resource/mcp",
		method: "GET",
		handler: toEventHandler(mcp_default$5)
	}, $19 = {
		route: "/.well-known/oauth-protected-resource/mcp",
		method: "HEAD",
		handler: toEventHandler(mcp_default$4)
	}, $20 = {
		route: "/.well-known/oauth-protected-resource/mcp",
		method: "OPTIONS",
		handler: toEventHandler(mcp_default$3)
	}, $21 = {
		route: "/mcp",
		method: "GET",
		handler: toEventHandler(mcp_default$2)
	}, $22 = {
		route: "/mcp",
		method: "POST",
		handler: toEventHandler(mcp_default$1)
	}, $23 = {
		route: "/mcp",
		method: "DELETE",
		handler: toEventHandler(mcp_default)
	}, $24 = {
		route: "/.well-known/workflow/v1/flow",
		handler: toEventHandler(workflows_handler_default)
	}, $25 = {
		__proto__: null,
		"/api/me": {
			__proto__: null,
			"GET": $0
		},
		"/api/join": {
			__proto__: null,
			"POST": $1
		},
		"/api/code": {
			__proto__: null,
			"POST": $2
		},
		"/api/leave": {
			__proto__: null,
			"POST": $3
		},
		"/api/log": {
			__proto__: null,
			"GET": $4,
			"POST": $5
		},
		"/api/wind": {
			__proto__: null,
			"GET": $6
		},
		"/.well-known/oauth-authorization-server": {
			__proto__: null,
			"GET": $7
		},
		"/oauth/register": {
			__proto__: null,
			"POST": $8
		},
		"/oauth/authorize": {
			__proto__: null,
			"GET": $9,
			"POST": $10
		},
		"/oauth/token": {
			__proto__: null,
			"POST": $11
		},
		"/eve/v1/health": {
			__proto__: null,
			"GET": $12,
			"HEAD": $13
		},
		"/eve/v1/info": {
			__proto__: null,
			"GET": $14
		},
		"/eve/v1/session": {
			__proto__: null,
			"POST": $15
		},
		"": {
			__proto__: null,
			"GET": $16,
			"HEAD": $17
		},
		"/.well-known/oauth-protected-resource/mcp": {
			__proto__: null,
			"GET": $18,
			"HEAD": $19,
			"OPTIONS": $20
		},
		"/mcp": {
			__proto__: null,
			"GET": $21,
			"POST": $22,
			"DELETE": $23
		},
		"/.well-known/workflow/v1/flow": {
			__proto__: null,
			"": $24
		}
	}, $26 = {
		route: "/.well-known/workflow/v1/webhook/:token",
		method: "GET",
		handler: toEventHandler(_token_default$4)
	}, $27 = {
		route: "/.well-known/workflow/v1/webhook/:token",
		method: "POST",
		handler: toEventHandler(_token_default$3)
	}, $28 = {
		route: "/.well-known/workflow/v1/webhook/:token",
		method: "PUT",
		handler: toEventHandler(_token_default$2)
	}, $29 = {
		route: "/.well-known/workflow/v1/webhook/:token",
		method: "PATCH",
		handler: toEventHandler(_token_default$1)
	}, $30 = {
		route: "/.well-known/workflow/v1/webhook/:token",
		method: "DELETE",
		handler: toEventHandler(_token_default)
	}, $31 = {
		route: "/eve/v1/connections/:name/callback/:token",
		method: "GET",
		handler: toEventHandler(_token_default$9)
	}, $32 = {
		route: "/eve/v1/connections/:name/callback/:token",
		method: "POST",
		handler: toEventHandler(_token_default$8)
	}, $33 = {
		route: "/eve/v1/connections/:name/callback/:attemptId/:token",
		method: "GET",
		handler: toEventHandler(_token_default$7)
	}, $34 = {
		route: "/eve/v1/connections/:name/callback/:attemptId/:token",
		method: "POST",
		handler: toEventHandler(_token_default$6)
	}, $35 = {
		route: "/eve/v1/callback/:token",
		method: "POST",
		handler: toEventHandler(_token_default$5)
	}, $36 = {
		route: "/eve/v1/session/:sessionId",
		method: "POST",
		handler: toEventHandler(_sessionId_default)
	}, $37 = {
		route: "/eve/v1/session/:sessionId/cancel",
		method: "POST",
		handler: toEventHandler(cancel_default)
	}, $38 = {
		route: "/eve/v1/session/:sessionId/compact",
		method: "POST",
		handler: toEventHandler(compact_default)
	}, $39 = {
		route: "/eve/v1/session/:sessionId/clear",
		method: "POST",
		handler: toEventHandler(clear_default)
	}, $40 = {
		route: "/eve/v1/session/:sessionId/end",
		method: "POST",
		handler: toEventHandler(end_default)
	}, $41 = {
		route: "/eve/v1/session/:sessionId/reset",
		method: "POST",
		handler: toEventHandler(reset_default)
	}, $42 = {
		route: "/eve/v1/session/:sessionId/stubs",
		method: "GET",
		handler: toEventHandler(stubs_default)
	}, $43 = {
		route: "/eve/v1/session/:sessionId/stream",
		method: "GET",
		handler: toEventHandler(stream_default$2)
	}, $44 = {
		route: "/eve/v1/session/:sessionId/descendants/stream",
		method: "GET",
		handler: toEventHandler(stream_default$1)
	}, $45 = {
		route: "/eve/v1/session/:parentSessionId/subagents/:callId/:childSessionId/stream",
		method: "GET",
		handler: toEventHandler(stream_default)
	};
	return (m, p) => {
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
		let _n = $25[p];
		if (_n !== void 0) {
			let _d = _n[m];
			if (_d === void 0) _d = _n[""];
			if (_d !== void 0) return { data: _d };
		}
		let s = p.split("/");
		let l = s.length;
		if (l > 1) {
			if (s[1] === ".well-known") {
				if (l > 2) {
					if (s[2] === "workflow") {
						if (l > 3) {
							if (s[3] === "v1") {
								if (l > 4) {
									if (s[4] === "webhook") {
										if (l === 6) {
											if (m === "GET") {
												if (s[5]) return {
													data: $26,
													params: { "token": s[5] }
												};
											} else if (m === "POST") {
												if (s[5]) return {
													data: $27,
													params: { "token": s[5] }
												};
											} else if (m === "PUT") {
												if (s[5]) return {
													data: $28,
													params: { "token": s[5] }
												};
											} else if (m === "PATCH") {
												if (s[5]) return {
													data: $29,
													params: { "token": s[5] }
												};
											} else if (m === "DELETE") {
												if (s[5]) return {
													data: $30,
													params: { "token": s[5] }
												};
											}
										}
									}
								}
							}
						}
					}
				}
			} else if (s[1] === "eve") {
				if (l > 2) {
					if (s[2] === "v1") {
						if (l > 3) {
							if (s[3] === "connections") {
								if (l > 5) {
									if (s[5] === "callback") {
										if (l === 7) {
											if (m === "GET") {
												if (s[4] && s[6]) return {
													data: $31,
													params: {
														"name": s[4],
														"token": s[6]
													}
												};
											} else if (m === "POST") {
												if (s[4] && s[6]) return {
													data: $32,
													params: {
														"name": s[4],
														"token": s[6]
													}
												};
											}
										}
										if (l === 8) {
											if (m === "GET") {
												if (s[4] && s[6] && s[7]) return {
													data: $33,
													params: {
														"name": s[4],
														"attemptId": s[6],
														"token": s[7]
													}
												};
											} else if (m === "POST") {
												if (s[4] && s[6] && s[7]) return {
													data: $34,
													params: {
														"name": s[4],
														"attemptId": s[6],
														"token": s[7]
													}
												};
											}
										}
									}
								}
							} else if (s[3] === "callback") {
								if (l === 5) {
									if (m === "POST") {
										if (s[4]) return {
											data: $35,
											params: { "token": s[4] }
										};
									}
								}
							} else if (s[3] === "session") {
								if (l === 5) {
									if (m === "POST") {
										if (s[4]) return {
											data: $36,
											params: { "sessionId": s[4] }
										};
									}
								} else if (s[5] === "cancel") {
									if (l === 6) {
										if (m === "POST") {
											if (s[4]) return {
												data: $37,
												params: { "sessionId": s[4] }
											};
										}
									}
								} else if (s[5] === "compact") {
									if (l === 6) {
										if (m === "POST") {
											if (s[4]) return {
												data: $38,
												params: { "sessionId": s[4] }
											};
										}
									}
								} else if (s[5] === "clear") {
									if (l === 6) {
										if (m === "POST") {
											if (s[4]) return {
												data: $39,
												params: { "sessionId": s[4] }
											};
										}
									}
								} else if (s[5] === "end") {
									if (l === 6) {
										if (m === "POST") {
											if (s[4]) return {
												data: $40,
												params: { "sessionId": s[4] }
											};
										}
									}
								} else if (s[5] === "reset") {
									if (l === 6) {
										if (m === "POST") {
											if (s[4]) return {
												data: $41,
												params: { "sessionId": s[4] }
											};
										}
									}
								} else if (s[5] === "stubs") {
									if (l === 6) {
										if (m === "GET") {
											if (s[4]) return {
												data: $42,
												params: { "sessionId": s[4] }
											};
										}
									}
								} else if (s[5] === "stream") {
									if (l === 6) {
										if (m === "GET") {
											if (s[4]) return {
												data: $43,
												params: { "sessionId": s[4] }
											};
										}
									}
								} else if (s[5] === "descendants") {
									if (l > 6) {
										if (s[6] === "stream") {
											if (l === 7) {
												if (m === "GET") {
													if (s[4]) return {
														data: $44,
														params: { "sessionId": s[4] }
													};
												}
											}
										}
									}
								} else if (s[5] === "subagents") {
									if (l > 8) {
										if (s[8] === "stream") {
											if (l === 9) {
												if (m === "GET") {
													if (s[4] && s[6] && s[7]) return {
														data: $45,
														params: {
															"parentSessionId": s[4],
															"callId": s[6],
															"childSessionId": s[7]
														}
													};
												}
											}
										}
									}
								}
							}
						}
					}
				}
			}
		}
	};
})();
const globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
function createErrorHeaders(error, event, unhandled) {
	const headers = new Headers(unhandled ? {} : error.headers);
	const errHeaders = event.res?.errHeaders;
	if (errHeaders) for (const [name, value] of errHeaders) if (name === "set-cookie") headers.append(name, value);
	else headers.set(name, value);
	return headers;
}
const errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
			const path = url.pathname === baseURL.slice(0, -1) ? "" : url.pathname.slice(1);
			return {
				status: 302,
				headers: new Headers({ location: `${baseURL}${path}${url.search}` })
			};
		}
	}
	const headers = createErrorHeaders(error, event, unhandled);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
const errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
let installPromise;
function installWorkflowWorldPlugin() {
	return installPromise ??= (async () => {
		installWorkflowDeploymentId("eve_54d3d206c159fe4e49ff43e573e7a6cf");
		assertLocalWorkflowQueueAuthEnforced();
		applyLocalWorkflowWorldDeliveryTimeoutDefaults();
		const workflowWorld = await ry({
			dataDir: resolveLocalWorkflowWorldDataDirectory(process.cwd()),
			recoverActiveRuns: true
		});
		await installWorkflowWorld({
			packageName: void 0,
			world: workflowWorld
		});
	})().catch((error) => {
		installPromise = void 0;
		throw error;
	});
}
await installWorkflowWorldPlugin();
function eveRuntimePlugin(nitroApp) {
	nitroApp.hooks.hook("close", closeInstalledWorkflowWorld);
}
const files = {};
function installSkillFilesPlugin() {
	installBundledSkillFiles({
		index: "{\"skills\":[]}",
		read: async (sha256) => (await files[sha256]()).default
	});
}
const plugins = [
	eveRuntimePlugin,
	installSkillFilesPlugin,
	installInstrumentationPlugin,
	sandboxShutdownPlugin,
	connectionDrainPlugin
];
function initAsyncPlugins(app, pending, plugins) {
	const h3 = app.h3;
	const onRequest = h3.config.onRequest;
	const gate = (event) => app.ready ? app.ready.then(() => onRequest?.(event)) : onRequest?.(event);
	h3.config.onRequest = gate;
	const ready = (async () => {
		await pending;
		for (const plugin of plugins) await plugin(app);
	})().then(() => {
		if (h3.config.onRequest === gate) h3.config.onRequest = onRequest;
		h3["~dispatch"] = h3["~composed"] = void 0;
		app.ready = void 0;
	}, (error) => {
		app.captureError?.(error, { tags: ["plugin"] });
		throw error;
	});
	app.ready = ready;
	ready.then();
	return app;
}
function createNitroApp() {
	const hooks = new t$1();
	const captureError = (error, errorCtx) => {
		const promise = hooks.callHook("error", error, errorCtx)?.catch?.((hookError) => {
			console.error("Error while capturing another error", hookError);
		});
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
			if (promise && typeof errorCtx.event.req.waitUntil === "function") errorCtx.event.req.waitUntil(promise);
		}
	};
	const h3App = createH3App({ onError(error, event) {
		captureError(error, { event });
		return error_handler_default(error, event);
	} });
	h3App.config.onRequest = (event) => {
		return hooks.callHook("request", event)?.catch?.((error) => {
			captureError(error, {
				event,
				tags: ["request"]
			});
		});
	};
	h3App.config.onResponse = (res, event) => {
		return hooks.callHook("response", res, event)?.catch?.((error) => {
			captureError(error, {
				event,
				tags: ["response"]
			});
		});
	};
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks,
		captureError
	};
}
function initNitroPlugins(app) {
	for (let i = 0; i < plugins.length; i++) {
		let result;
		try {
			result = plugins[i](app);
		} catch (error) {
			app.captureError?.(error, { tags: ["plugin"] });
			throw error;
		}
		if (typeof result?.then === "function") return initAsyncPlugins(app, result, plugins.slice(i + 1));
	}
	app.h3["~dispatch"] = app.h3["~composed"] = void 0;
	return app;
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => {
		return findRoute(event.req.method, event.url.pathname) ?? findMethodNotAllowed(event.req.method, event.url.pathname);
	};
	const findMethodNotAllowed = createMethodNotAllowedMatcher(findRoute, [
		"DELETE",
		"GET",
		"HEAD",
		"OPTIONS",
		"PATCH",
		"POST",
		"PUT"
	]);
	h3App["~middleware"].push(...globalMiddleware);
	return h3App;
}
const APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	initNitroPlugins(instance);
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new t$1();
}
function createMethodNotAllowedMatcher(findRoute, methods) {
	return (method, pathname) => {
		let allow;
		for (const m of methods) if (m !== method && findRoute(m, pathname)) allow = allow ? `${allow}, ${m}` : m;
		if (!allow) return;
		return { data: { handler: () => new HTTPError({
			status: 405,
			statusText: "Method Not Allowed",
			message: `Method ${method} is not allowed for ${pathname} (allowed: ${allow})`,
			headers: { allow }
		}) } };
	};
}
function e(e, t, n, r = 0, i = 0, a = 0, o = 0) {
	let s = e >= 0 && e < 100, c = Date.UTC(s ? e + 400 : e, t, n, r, i, a, o);
	return s ? c - 126227808e5 : c;
}
e(1, 0, 1);
var D = (e) => (e < 10 ? `0` : ``) + e;
({
	everyMinute: `Every minute`,
	everySecond: `Every second`,
	everyXMinutes: (e) => `every ${e} minutes`,
	everyXSeconds: (e) => `every ${e} seconds`,
	everyXHours: (e) => `of every ${e} hours`,
	everyXMonths: (e) => `every ${e} months`,
	everyXYears: (e) => `every ${e} years`,
	timeOfDay: (e, t, n) => `${D(e)}:${D(t)}` + (n === void 0 ? `` : `:${D(n)}`),
	atTime: (e) => `At ${e}`,
	atTimeAndEveryXSeconds: (e, t) => `At ${e}, every ${t} seconds`,
	atTimeAtSecond: (e, t) => `At ${e}, at second ${t}`,
	atPhrase: (e) => `At ${e}`,
	onPhrase: (e) => `on ${e}`,
	inPhrase: (e) => `in ${e}`,
	secondPhrase: (e) => `second ${e}`,
	minutePhrase: (e) => `minute ${e}`,
	minutePastEveryHourPhrase: (e) => `${e} past every hour`,
	hourPhrase: (e) => `of hour ${e}`,
	everyPastPhrase: (e, t) => `${e} past ${t}`,
	pastHourPhrase: (e) => `hour ${e}`,
	yearPhrase: (e) => `year ${e}`,
	dayPhrase: (e) => `day ${e}`,
	lastDayOfMonth: `the last day of the month`,
	lastWeekdayOfMonth: `the last weekday of the month`,
	weekdayNearestDay: (e) => `the weekday nearest day ${e}`,
	lastDayOfWeekOfMonth: (e) => `the last ${e} of the month`,
	nthDayOfWeekOfMonth: (e, t) => `the ${e}${[
		`st`,
		`nd`,
		`rd`
	][e - 1] ?? `th`} ${t} of the month`,
	ifAlso: (e) => `(if it is also ${e})`,
	ifAlsoOneOf: (e) => `(if it is also one of: ${e})`,
	and: `and`,
	serialAnd: `, and`,
	or: `or`,
	dayNames: [
		`Sunday`,
		`Monday`,
		`Tuesday`,
		`Wednesday`,
		`Thursday`,
		`Friday`,
		`Saturday`
	],
	monthNames: [
		`January`,
		`February`,
		`March`,
		`April`,
		`May`,
		`June`,
		`July`,
		`August`,
		`September`,
		`October`,
		`November`,
		`December`
	]
}).timeOfDay;
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
const serverEntryOptions = {};
const tracingSrvxPlugins = [];
function resolveServeOptions(opts) {
	const { port, hostname, tls, ...entryOptions } = serverEntryOptions;
	const env = globalThis.process?.env || {};
	const _parsedPort = Number.parseInt(env.NITRO_PORT || env.PORT || "");
	const cert = env.NITRO_SSL_CERT;
	const key = env.NITRO_SSL_KEY;
	const socketPath = env.NITRO_UNIX_SOCKET;
	const resolved = {
		...entryOptions,
		port: Number.isNaN(_parsedPort) ? port ?? 3e3 : _parsedPort,
		hostname: env.NITRO_HOST || env.HOST || hostname,
		tls: cert && key ? {
			cert,
			key
		} : tls,
		...opts,
		plugins: [...tracingSrvxPlugins, ...opts.plugins || []]
	};
	for (const runtime of [
		"node",
		"bun",
		"deno"
	]) if (entryOptions[runtime] && opts[runtime]) resolved[runtime] = {
		...entryOptions[runtime],
		...opts[runtime]
	};
	if (socketPath) {
		resolved.node = {
			...resolved.node,
			path: socketPath
		};
		resolved.bun = {
			...resolved.bun,
			unix: socketPath
		};
		resolved.deno = {
			...resolved.deno,
			path: socketPath
		};
	}
	return resolved;
}
function setupCloseHooks(server) {
	const closeServer = server.close.bind(server);
	let shutdown;
	let closeHooks;
	server.close = (closeActiveConnections) => {
		const closing = closeServer(closeActiveConnections);
		shutdown ??= callShutdownHooks({
			timeout: resolveShutdownTimeout(server),
			closing
		});
		return closing.finally(() => closeHooks ??= shutdown.then(callCloseHooks));
	};
}
async function callCloseHooks() {
	try {
		await useNitroHooks().callHook("close");
	} catch (error) {
		console.error("[nitro] Error while calling `close` hooks:", error);
	}
}
async function callShutdownHooks({ timeout, closing }) {
	const controller = new AbortController();
	let pending = 0;
	let timer;
	await new Promise((resolve) => {
		timer = setTimeout(() => {
			console.warn(`[nitro] Shutdown did not finish within ${timeout}ms.`);
			controller.abort();
			resolve();
		}, timeout);
		const waitUntil = (promise) => {
			pending++;
			Promise.resolve(promise).catch((error) => console.error("[nitro] Error while shutting down:", error)).finally(() => --pending || resolve());
		};
		waitUntil(closing.catch(() => {}));
		waitUntil(Promise.resolve(useNitroHooks().callHook("shutdown", {
			waitUntil,
			signal: controller.signal
		})));
	});
	clearTimeout(timer);
}
function resolveShutdownTimeout(server) {
	const config = server.options?.gracefulShutdown;
	return (typeof config === "object" && config.gracefulTimeout || Number.parseInt(globalThis.process?.env?.SERVER_SHUTDOWN_TIMEOUT || "") || 5) * 1e3;
}
const nitroApp = useNitroApp();
const server = serve$1(resolveServeOptions({ fetch: nitroApp.fetch }));
server.ready().catch((error) => {
	console.error("[nitro] Failed to start server:", error);
	process.exit(1);
});
setupCloseHooks(server);
trapUnhandledErrors();
var node_server_default = {};
export { node_server_default as default };
