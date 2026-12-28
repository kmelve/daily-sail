import { HandleEventKey, SandboxKey, ToolChannelKey } from "./eve4.mjs";
import { activeAlsContext } from "./eve6.mjs";
import { isObject } from "./eve19.mjs";
import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
import { commitOf } from "./eve35.mjs";
import { buildBaseToolContext, isAsyncIterable, isRunnableTool, toJsonValue } from "./eve37.mjs";
import { toErrorMessage } from "./eve50.mjs";
import { defineJsonSchema, toOutputSchema } from "./eve52.mjs";
import { FRAMEWORK_TOOL, liveRegistrationFields, registrationOf } from "./eve53.mjs";
import { encodeLineBytes } from "./eve62.mjs";
import { renderTaskReceipt } from "./eve65.mjs";
import { validateCustomDataPayload } from "./eve66.mjs";
import { defaultToolModelOutput } from "./eve68.mjs";
import { defineBatchResumableTool, truncateNotedInput } from "./eve69.mjs";
import { connectionToolOutputSchema, createAuthorizationContext, createPrewarmTokenResolver, isMcpContentBlockList, programCallKind, programEntry, programInputIssue, searchDirectoryCatalog, splitProgramAgentInput } from "./eve95.mjs";
import { randomBytes } from "node:crypto";
function commitDataFact(e, t) {
	let n = t !== void 0 && Object.keys(t).length > 0 ? t : void 0;
	return commitOf([{
		type: `data.emitted`,
		...n !== void 0 && { scope: n },
		data: e
	}]);
}
function buildOutOfBandDataLineBytes(e, t = (/* @__PURE__ */ new Date()).toISOString()) {
	let n = {
		at: t,
		facts: [{
			type: `data.emitted`,
			data: validateCustomDataPayload(e.kind, e.value, e.id === void 0 ? void 0 : { id: e.id })
		}],
		outOfBand: !0
	};
	return encodeLineBytes(n);
}
const TOOL_PREWARM = Symbol.for(`eve.tool-prewarm`);
function readToolPrewarm(e) {
	if (typeof e != `object` || !e) return;
	let t = Reflect.get(e, TOOL_PREWARM);
	return typeof t == `function` ? t : void 0;
}
function createToolExecuteWithAuth(e) {
	return (t, n) => {
		let r = createAuthorizationContext({ scope: e.scope });
		let i = buildBaseToolContext({
			options: n,
			toolName: e.scope
		});
		let a = n.ctx;
		let o = a?.get(HandleEventKey);
		let s = !1;
		let c = [];
		let l = {
			...i,
			messages: n.messages,
			...a?.get(ToolChannelKey) ?? {
				channel: {
					kind: `unknown`,
					metadata: {}
				},
				to: unavailableChannelTo
			},
			getToken: r.getToken,
			requireAuth: r.requireAuth,
			emitData: (t, n, r) => {
				if (s) throw Error(`Tool "${e.scope}" called ctx.emitData() after its execution settled. Await the work that calls it before returning.`);
				if (r?.scope === `turn` && i.session.turn?.id === void 0) throw Error(`Tool "${e.scope}" called ctx.emitData() with { scope: "turn" } while no turn is active. Omit scope or pass { scope: "session" }.`);
				let a = r?.scope === `session` ? void 0 : i.session.turn?.id;
				let l = commitDataFact(validateCustomDataPayload(t, n, r), a === void 0 ? void 0 : { turnId: a });
				if (o !== void 0) {
					let e;
					try {
						e = Promise.resolve(o(l));
					} catch (t) {
						e = Promise.reject(t);
					}
					e.catch(() => void 0), c.push(e);
				}
			},
			...n.approval !== void 0 && { approval: function(e, t) {
				return { responder: {
					...e,
					getToken: (n, r) => t.getResponderToken(e, n, r)
				} };
			}(n.approval.responder, r) }
		};
		let settle = (e) => {
			if (s = !0, c.length !== 0) return Promise.allSettled(c).then((t) => {
				if (!e) return;
				let n = t.find((e) => e.status === `rejected`);
				if (n !== void 0) throw n.reason;
			});
		};
		let wrapIterable = async function* (e) {
			let t = !1;
			try {
				yield* e, t = !0;
			} finally {
				await settle(t);
			}
		};
		return r.run(() => {
			try {
				let n = e.execute(t, l);
				return isAsyncIterable(n) ? wrapIterable(n) : n instanceof Promise ? n.then((e) => settle(!0)?.then(() => e) ?? e, (e) => settle(!1)?.then(() => Promise.reject(e)) ?? Promise.reject(e)) : settle(!0)?.then(() => n) ?? n;
			} catch (e) {
				let t = settle(!1);
				if (t !== void 0) return t.then(() => Promise.reject(e));
				throw e;
			}
		});
	};
}
function createToolPrewarmWithAuth(e) {
	return async ({ abortSignal: t, ctx: n }) => {
		await e.prewarm({
			abortSignal: t,
			getSandbox: async () => {
				t.aborted || await n?.get(SandboxKey)?.open();
			},
			getToken: createPrewarmTokenResolver({
				ctx: n,
				scope: e.scope
			})
		});
	};
}
const unavailableChannelTo = () => {
	throw Error(`ctx.to() is only available while a session's turn runs the tool.`);
};
function buildApprovalResponseAuth(e) {
	let t = createAuthorizationContext({
		scope: e.scope,
		boundResponder: e.responder
	});
	return {
		getToken: (n, r) => t.getToken(n, namespaceApprovalAuthOptions(e.scope, r)),
		requireAuth: (n, r) => t.requireAuth(n, namespaceApprovalAuthOptions(e.scope, r))
	};
}
function namespaceApprovalAuthOptions(e, t) {
	return t?.authKey === void 0 ? t : {
		...t,
		authKey: `${e}:${t.authKey}`
	};
}
function programResult(e, t) {
	return {
		...`error` in e ? { error: e.error } : { result: e.result },
		...(e.logs?.length ?? 0) > 0 && { logs: [...e.logs] },
		calls: { ...t }
	};
}
function programFailure(e, t) {
	return (t.completed ?? 0) > 0 ? `${e} Calls that completed before this are not undone.` : e;
}
const utf8CharBytes = (e) => e <= 127 ? 1 : e <= 2047 ? 2 : e <= 65535 ? 3 : 4;
function sliceByUtf8Bytes(e, t, n) {
	if (Buffer.byteLength(e) <= t) return e;
	let r = 0;
	let i = n ? e.length : 0;
	if (n) {
		for (; i > 0;) {
			let n = i - 1;
			n > 0 && e.charCodeAt(n) >= 56320 && e.charCodeAt(n) <= 57343 && e.charCodeAt(n - 1) >= 55296 && e.charCodeAt(n - 1) <= 56319 && --n;
			let a = utf8CharBytes(e.codePointAt(n));
			if (r + a > t) break;
			r += a, i = n;
		}
		return e.slice(i);
	}
	for (; i < e.length;) {
		let n = e.codePointAt(i);
		let a = utf8CharBytes(n);
		if (r + a > t) break;
		r += a, i += n > 65535 ? 2 : 1;
	}
	return e.slice(0, i);
}
function truncateProgramModelOutput(e) {
	let t = typeof e == `string` ? e : JSON.stringify(e ?? null);
	let n = 4e4;
	if (Buffer.byteLength(t) <= n) return defaultToolModelOutput(e);
	let r = sliceByUtf8Bytes(t, Math.floor(n * .75), !1);
	let i = sliceByUtf8Bytes(t, Math.floor(n * .25), !0);
	let a = t.length - r.length - i.length;
	return a <= 0 ? defaultToolModelOutput(e) : {
		type: `text`,
		value: `${r}
… (${String(a)} characters left out: the program's result is over ${String(1e4)} tokens. Return only what you need.) …
${i}`
	};
}
async function loadWorkflowSandboxModule() {
	throw Error("The workflow program runtime is not installed in this server. eve installs it only for agents whose manifest declares a generated-program tool; rebuild with `eve build` after adding one.");
}
var ProgramCallError = class extends Error {
	name = `ProgramCallError`;
};
const BUSY_RETRY_DELAYS_MS = [
	250,
	500,
	1e3,
	2e3,
	4e3,
	8e3
];
const LINE_TERMINATOR_RE = /[\r\n\u2028\u2029]/u;
const failed = (e) => ({
	error: e,
	logs: [],
	status: `failed`
});
const runEncodingLimit = (e) => e * 6 + 1024;
const continuationTooLargeMessage = () => `EXECUTE_CONTINUATION_LIMIT_REACHED: the results the program holds while it waits are over ${String(8)} MiB. Return less from each call, or make fewer calls per program.`;
function wrapProgram(e, t, n) {
	let r = [
		`const [console, __readLogs, __formatError] = (() => {`,
		`const logs = []; let logBytes = 0;`,
		`const utf8Bytes = (s) => { let n = 0; for (let i = 0; i < s.length; i += 1) { const c = s.charCodeAt(i); if (c < 0x80) n += 1; else if (c < 0x800) n += 2; else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) { n += 4; i += 1; } else n += 3; } return n; };`,
		`const text = (value) => { if (typeof value === "string") return value; try { const json = JSON.stringify(value); return json === undefined ? String(value) : json; } catch { return String(value); } };`,
		`const log = (...args) => { if (logBytes >= ${String(65536)}) return; const line = args.map(text).join(" "); const cost = utf8Bytes(JSON.stringify(line)) + 1; if (logBytes + cost > ${String(65536)}) { logBytes = ${String(65536)}; logs.push("(console output truncated)"); return; } logBytes += cost; logs.push(line); };`,
		`const formatError = (error) => ({ message: error instanceof Error ? error.message : text(error), name: error instanceof Error ? error.name : "", stack: error instanceof Error ? String(error.stack ?? "") : "" });`,
		`return [Object.freeze({ debug: log, error: log, info: log, log, warn: log }), () => logs.slice(), formatError];`,
		`})();`,
		`const __inflight = new Set();`,
		`const __bridge = (kind, payload) => { const p = ${t}[kind](JSON.stringify(payload)).then(JSON.parse); __inflight.add(p); const done = () => { __inflight.delete(p); }; p.then(done, done); return p; };`
	].join(` `);
	return `${n ? `${r} ${n}` : r} try { const __value = await (async () => {${e}
})(); return JSON.stringify({ ok: true, value: __value === undefined ? null : __value, logs: __readLogs() }); } catch (__error) { if (__inflight.size > 0) await Promise.allSettled([...__inflight]); return JSON.stringify({ ok: false, error: __formatError(__error), logs: __readLogs() }); }`;
}
async function runProgramSandbox(e) {
	if (e.prelude !== void 0 && LINE_TERMINATOR_RE.test(e.prelude)) throw Error(`Program sandbox prelude must be a single line.`);
	let t = Buffer.byteLength(e.code);
	if (t > 262144) return failed(`EXECUTE_SOURCE_TOO_LARGE: the program is ${String(t)} bytes, over the ${String(262144)} byte limit.`);
	let n = e.hostNamespace ?? `__eve`;
	let r = e.errorCode ?? `EXECUTE_CALL_ERROR`;
	let i = e.errorName ?? `WorkflowProgramError`;
	let { createRunner: a, createSignedContinuationCodec: o, getHostFunctionContext: s, RunError: c } = await loadWorkflowSandboxModule();
	let l = a({
		continuationAudience: e.audience ?? `eve.execute/v1`,
		continuationCodec: o({
			maxAgeMs: e.security.maxAgeMs,
			secret: e.security.signingKey
		})
	});
	let guestError = (e, t, n) => Object.assign(new c(e, t), { name: n });
	let u = Object.fromEntries(Object.entries(e.handlers).map(([e, t]) => [e, async (e) => {
		let n = s();
		let a = {
			index: n.requestIndex,
			interrupt: () => n.interrupt({ index: n.requestIndex }),
			...n.resume !== void 0 && { resumed: { resolution: n.resume.resolution } }
		};
		let o = t.errorCode ?? r;
		let c = t.errorName ?? i;
		let l;
		try {
			l = parseBridgeJson(e, `${t.label} input`, 1048576);
		} catch (e) {
			throw guestError(toErrorMessage(e), o, c);
		}
		let u;
		try {
			u = await t.handle(a, l);
		} catch (e) {
			throw e instanceof ProgramCallError ? guestError(e.message, o, c) : e;
		}
		let d = JSON.stringify(u ?? null);
		let f = Buffer.byteLength(d);
		if (f > 4194304) throw guestError(`EXECUTE_OUTPUT_TOO_LARGE: ${t.label} returned ${String(f)} bytes of JSON, over the ${String(4194304)} byte limit for one result.`, o, c);
		return d;
	}]));
	let d = {
		cpuTimeoutMs: 3e4,
		maxBridgeRequests: 2048,
		maxContinuationBytes: 8388608,
		maxHostFunctionArgumentsBytes: runEncodingLimit(1048576),
		maxHostFunctionOutputBytes: runEncodingLimit(4194304),
		maxInFlightBridgeRequests: 2048,
		maxResultBytes: runEncodingLimit(1179648),
		maxSourceBytes: 262144 + Buffer.byteLength(wrapProgram(``, n, e.prelude)),
		maxStackSizeBytes: 2097152,
		memoryLimitBytes: 67108864,
		timeoutMs: 3e5
	};
	let f = wrapProgram(e.code, n, e.prelude);
	let start = () => l.run({
		abortSignal: e.abortSignal,
		continuation: e.resume?.continuation,
		continuationContext: { callId: e.callId },
		hostFunctions: { [n]: u },
		limits: d,
		resolutions: e.resume?.resolutions.map((e) => ({ ...e })),
		source: f
	});
	let p;
	for (let t = 0;; t += 1) try {
		p = await start();
		break;
	} catch (n) {
		if (e.abortSignal?.aborted === !0) throw e.abortSignal.reason;
		if (!c.isInstance(n)) throw n;
		let r = BUSY_RETRY_DELAYS_MS[t];
		if (n.code === `RUN_CONCURRENCY_LIMIT` && r !== void 0) {
			await delayWithAbort(r, e.abortSignal);
			continue;
		}
		return failed(runFailureMessage(n));
	}
	if (p.status === `interrupted`) return {
		continuation: p.continuation,
		pending: p.interruptions.map((e) => ({
			index: e.payload.index,
			interruptionId: e.id
		})),
		status: `interrupted`
	};
	let m;
	try {
		m = parseBridgeJson(p.value, `result`, 1179648);
	} catch (e) {
		return failed(toErrorMessage(e));
	}
	if (!isObject(m)) return failed(`The program returned no result.`);
	let h = function(e) {
		if (!Array.isArray(e)) return [];
		let t = [];
		let n = 0;
		for (let r of e) {
			let e = String(r);
			let i = Buffer.byteLength(JSON.stringify(e)) + 1;
			if (n + i > 65536) {
				t.at(-1) !== `(console output truncated)` && t.push(`(console output truncated)`);
				break;
			}
			n += i, t.push(e);
		}
		return t;
	}(m.logs);
	if (m.ok === !0) {
		let e = parseJsonValue(m.value ?? null);
		let t = Buffer.byteLength(JSON.stringify(e));
		return t > 1048576 ? {
			error: `EXECUTE_VALUE_TOO_LARGE: the program's result is ${String(t)} bytes of JSON, over the ${String(1048576)} byte limit.`,
			logs: h,
			status: `failed`
		} : {
			logs: h,
			result: e,
			status: `completed`
		};
	}
	return {
		error: function(e) {
			if (!isObject(e)) return `The program failed.`;
			let t = typeof e.message == `string` ? e.message : `The program failed.`;
			let n = typeof e.name == `string` && e.name !== `` ? `${e.name}: ` : ``;
			let r = typeof e.stack == `string` ? /\(run\.js:(\d+):\d+\)/u.exec(e.stack)?.[1] : void 0;
			let i = r === void 0 ? 0 : Number(r) - 2;
			return `${n}${t}${i > 0 ? ` (line ${String(i)})` : ``}`;
		}(m.error),
		logs: h,
		status: `failed`
	};
}
function runFailureMessage(e) {
	switch (e.code) {
		case `RUN_DETACHED_BRIDGE_REQUEST`: return `The program returned while a call was still pending. Await every call before returning, including calls passed to Promise.race or Promise.any.`;
		case `RUN_CPU_TIMEOUT`: return `EXECUTE_CPU_LIMIT_REACHED: the program ran more than ${String(30)} seconds of JavaScript in one step, not counting time spent waiting on calls.`;
		case `RUN_TIMEOUT`: return `EXECUTE_TIME_LIMIT_REACHED: the program ran for more than ${String(5)} minutes without waiting on a person, an agent, or a workflow.`;
		case `RUN_CONTINUATION_TOO_LARGE`: return continuationTooLargeMessage();
		case `RUN_CONCURRENCY_LIMIT`: return `EXECUTE_RUNTIME_BUSY: no program runtime was free. Run the program again.`;
		default: return /continuation/iu.test(e.message) && /limit|large|exceed/iu.test(e.message) ? continuationTooLargeMessage() : e.message;
	}
}
function parseBridgeJson(e, t, n) {
	if (typeof e != `string`) throw TypeError(`The program's ${t} must be JSON text.`);
	let r = Buffer.byteLength(e);
	if (r > n) throw RangeError(`EXECUTE_VALUE_TOO_LARGE: the program's ${t} is ${String(r)} bytes of JSON, over the ${String(n)} byte limit.`);
	return JSON.parse(e);
}
async function delayWithAbort(e, t) {
	if (t?.aborted === !0) throw t.reason;
	await new Promise((n, r) => {
		let onAbort = () => {
			clearTimeout(i), r(t?.reason);
		};
		let i = setTimeout(() => {
			t?.removeEventListener(`abort`, onAbort), n();
		}, e);
		t?.addEventListener(`abort`, onAbort, { once: !0 });
	});
}
const MAX_WORKFLOW_PROGRAM_MAX_SUBAGENTS = 128;
const WORKFLOW_PROGRAM_MAX_AGENT_OUTPUT_BYTES = 4194304;
const AGENT_INPUT_KEYS = /* @__PURE__ */ new Set([
	`files`,
	`message`,
	`outputSchema`
]);
const FILE_KEYS = /* @__PURE__ */ new Set([
	`filename`,
	`mediaType`,
	`url`
]);
const ASK_KEYS = /* @__PURE__ */ new Set([
	`allowFreeform`,
	`display`,
	`initialOptionId`,
	`options`,
	`prompt`,
	`title`
]);
const ASK_OPTION_KEYS = /* @__PURE__ */ new Set([
	`description`,
	`id`,
	`label`,
	`style`
]);
const ASK_DISPLAYS = /* @__PURE__ */ new Set([
	`confirmation`,
	`select`,
	`text`
]);
const ASK_OPTION_STYLES = /* @__PURE__ */ new Set([
	`danger`,
	`default`,
	`primary`
]);
function parseWorkflowProgramOptions(e) {
	var t;
	let n = parseJsonObject(e);
	if (!(typeof (t = n.maxSubagents) == `number` && Number.isSafeInteger(t) && t > 0) || n.maxSubagents > MAX_WORKFLOW_PROGRAM_MAX_SUBAGENTS) throw TypeError(`workflow maxSubagents must be an integer between 1 and ${String(MAX_WORKFLOW_PROGRAM_MAX_SUBAGENTS)}.`);
	if (n.tools !== void 0 && typeof n.tools != `boolean`) throw TypeError(`workflow tools must be a boolean.`);
	let { exclude: r, maxSubagents: i } = n;
	if (n.tools !== !0) {
		if (r !== void 0) throw TypeError(`workflow exclude requires tools: true.`);
		return { maxSubagents: i };
	}
	if (r === void 0) return {
		maxSubagents: i,
		tools: !0
	};
	if (!Array.isArray(r) || r.some((e) => typeof e != `string` || e === `` || /[\s*?]/u.test(e))) throw TypeError(`workflow exclude must be an array of exact, non-empty tool names.`);
	return {
		...r.length > 0 && { exclude: [...new Set(r)] },
		maxSubagents: i,
		tools: !0
	};
}
function readWorkflowProgramAgentCall(e) {
	let t = parseJsonObject(e);
	if (typeof t.target != `string` || t.target.trim() === ``) throw TypeError(`Workflow program ctx.agent() requires a non-empty agent name.`);
	let n = parseJsonObject(t.input);
	if (typeof n.message != `string`) throw TypeError(`Workflow program ctx.agent() requires a "message" string.`);
	assertKnownKeys(n, AGENT_INPUT_KEYS, `Workflow program ctx.agent()`);
	let r = { message: n.message };
	return n.outputSchema !== void 0 && (r.outputSchema = parseJsonObject(n.outputSchema)), n.files !== void 0 && (r.files = function(e) {
		if (!Array.isArray(e)) throw TypeError(`Workflow program ctx.agent() "files" must be an array.`);
		if (e.length > 63) throw RangeError(`Workflow program ctx.agent() accepts at most ${String(63)} files.`);
		return e.map((e) => {
			let t = parseJsonObject(e);
			if (assertKnownKeys(t, FILE_KEYS, `Workflow program ctx.agent() "files" entry`), typeof t.url != `string`) throw TypeError(`Workflow program ctx.agent() file entries require an HTTPS "url" string.`);
			let n;
			try {
				n = new URL(t.url);
			} catch {
				throw TypeError(`Workflow program ctx.agent() file entries require an https:// "url", not inline bytes or base64.`);
			}
			if (n.protocol !== `https:`) throw TypeError(`Workflow program ctx.agent() file entries require an https:// "url", not inline bytes or base64.`);
			if (typeof t.mediaType != `string` || t.mediaType.trim() === ``) throw TypeError(`Workflow program ctx.agent() file entries require a non-empty "mediaType" string.`);
			if (t.filename !== void 0 && (typeof t.filename != `string` || t.filename.trim() === ``)) throw TypeError(`Workflow program ctx.agent() file entry "filename" must be a non-empty string.`);
			return t.filename === void 0 ? {
				mediaType: t.mediaType,
				url: t.url
			} : {
				filename: t.filename,
				mediaType: t.mediaType,
				url: t.url
			};
		});
	}(n.files)), {
		input: r,
		target: t.target
	};
}
function readWorkflowProgramAskRequest(e) {
	let t = parseJsonObject(e);
	if (assertKnownKeys(t, ASK_KEYS, `Workflow program ctx.ask()`), typeof t.prompt != `string` || t.prompt.trim() === ``) throw TypeError(`Workflow program ctx.ask() requires a non-empty "prompt" string.`);
	let n = { prompt: t.prompt };
	if (t.title !== void 0) {
		if (typeof t.title != `string`) throw TypeError(`Workflow program ctx.ask() "title" must be a string.`);
		n.title = t.title;
	}
	if (t.display !== void 0) {
		if (typeof t.display != `string` || !ASK_DISPLAYS.has(t.display)) throw TypeError(`Workflow program ctx.ask() "display" must be "confirmation", "select", or "text".`);
		n.display = t.display;
	}
	if (t.allowFreeform !== void 0) {
		if (typeof t.allowFreeform != `boolean`) throw TypeError(`Workflow program ctx.ask() "allowFreeform" must be a boolean.`);
		n.allowFreeform = t.allowFreeform;
	}
	if (t.options !== void 0) {
		if (!Array.isArray(t.options)) throw TypeError(`Workflow program ctx.ask() "options" must be an array.`);
		n.options = t.options.map((e) => function(e) {
			let t = parseJsonObject(e);
			if (assertKnownKeys(t, ASK_OPTION_KEYS, `Workflow program ctx.ask() "options" entry`), typeof t.id != `string` || t.id.trim() === ``) throw TypeError(`Workflow program ctx.ask() options require a non-empty "id" string.`);
			if (typeof t.label != `string` || t.label.trim() === ``) throw TypeError(`Workflow program ctx.ask() options require a non-empty "label" string.`);
			let n = {
				id: t.id,
				label: t.label
			};
			if (t.description !== void 0) {
				if (typeof t.description != `string`) throw TypeError(`Workflow program ctx.ask() option "description" must be a string.`);
				n.description = t.description;
			}
			if (t.style !== void 0) {
				if (typeof t.style != `string` || !ASK_OPTION_STYLES.has(t.style)) throw TypeError(`Workflow program ctx.ask() option "style" must be "primary", "danger", or "default".`);
				n.style = t.style;
			}
			return n;
		}(e));
	}
	if (t.initialOptionId !== void 0) {
		if (typeof t.initialOptionId != `string`) throw TypeError(`Workflow program ctx.ask() "initialOptionId" must be a string.`);
		if (n.display === `select` && !n.options?.some((e) => e.id === t.initialOptionId)) throw TypeError(`Workflow program ctx.ask() "initialOptionId" ${JSON.stringify(t.initialOptionId)} must match one of the question's option ids.`);
		n.initialOptionId = t.initialOptionId;
	}
	return n;
}
function readWorkflowProgramSleepSeconds(e) {
	if (typeof e != `number` || !Number.isFinite(e) || e <= 0 || e > 31536e3) throw RangeError(`Workflow program ctx.sleep() requires a finite number of seconds greater than 0 and at most 31536000.`);
	return e;
}
function readWorkflowProgramProgressUpdate(e) {
	return parseJsonValue(e);
}
function assertKnownKeys(e, t, n) {
	let r = Object.keys(e).find((e) => !t.has(e));
	if (r !== void 0) throw TypeError(`${n} does not accept unknown field "${r}".`);
}
const programAdmission = {
	checkEntry(e, t, n) {
		if (t === "eve__search") {
			if (e.excluded?.has("eve__search")) return {
				code: `UNAVAILABLE`,
				issue: `"eve__search" is not available in this call.`
			};
			let t = e.get("eve__search");
			return t !== void 0 && isRunnableTool(t) ? {
				entry: t,
				input: n ?? {}
			} : {
				code: `UNAVAILABLE`,
				issue: `"eve__search" is not available in this session.`
			};
		}
		let r = programEntry(e.callable, t);
		if (`issue` in r) return { issue: r.issue };
		let i = programCallKind(r.entry);
		let a = i === `agent` ? splitProgramAgentInput(t, n) : { input: n };
		return `issue` in a ? { issue: a.issue } : {
			entry: r.entry,
			input: a.input,
			isAgent: i === `agent`,
			...`outputSchema` in a && a.outputSchema !== void 0 && { outputSchema: a.outputSchema }
		};
	},
	formatInputIssue: (e, t, n) => programInputIssue(e.callable, t, n),
	async resolveOutputSchema(e, t, n, r) {
		if (e.callable.registry === void 0) return;
		let i = await connectionToolOutputSchema(e.callable.registry, e.callable.connections, t);
		if (i !== void 0 && !(i.protocol === `openapi` && (!isObject(r) || typeof r.status != `number` || r.status < 200 || r.status >= 300 || r.status === 204 || r.status === 205))) return i.protocol === `mcp` && isMcpContentBlockList(r) ? void 0 : toOutputSchema(i.schema);
	}
};
const codeModeInputSchema = defineJsonSchema({
	additionalProperties: !1,
	properties: { js: {
		description: "JavaScript statements executed inside an async function. Supply only the body, without a surrounding function declaration or arrow function. Call tools, connections, and agents as `await tools.<name>(input)` (`tools[\"name\"](input)` when the name is not an identifier), find unlisted tools with `await search({ query })`, or use `await ctx.agent(name, { message, outputSchema? })` as an alias for agent calls (also accepts `model` and `reasoning` when the target tool declares them, such as `agent({ models })`). Return one JSON-serializable value.",
		type: `string`
	} },
	required: [`js`],
	type: `object`
});
function recordCallOutcome(e, t, n, r, i) {
	i.ok || i.code === `INVALID_OUTPUT` ? e.completed = (e.completed ?? 0) + 1 : i.outcome !== void 0 && (e[i.outcome] = (e[i.outcome] ?? 0) + 1, t.length < 20 && t.push({
		input: truncateNotedInput(JSON.stringify(r ?? {})),
		outcome: i.outcome,
		tool: n
	}));
}
const formatProgramOutcome = (e, t, n) => ({
	...programResult(`error` in e ? {
		...e,
		error: programFailure(e.error, t)
	} : e, t),
	...n.length > 0 && { notCompleted: n.map((e) => ({ ...e })) }
});
function codeModeOnCancel(e, t) {
	let n = e ? { ...e.counts } : {};
	let r = e ? e.unfinished.map((e) => ({ ...e })) : [];
	for (let e of t.pendingBatchCalls ?? []) recordCallOutcome(n, r, e.name, e.input, e.outcome);
	return {
		isError: !0,
		output: formatProgramOutcome({ error: "Stopped early because a new message arrived." }, n, r)
	};
}
function codeModeOnDetach(e, t) {
	return {
		holdsTurn: !0,
		receipt: renderTaskReceipt({
			id: t.callId,
			resumable: !1,
			tool: `workflow`
		}),
		state: e
	};
}
async function runCodeModeRound(e) {
	let { code: t, counts: n, ctx: r, maxSubagents: i, signingKey: a, unfinished: o } = e;
	let failProgram = (e, t) => ({
		done: formatProgramOutcome({
			error: e,
			...t !== void 0 && { logs: t }
		}, n, o),
		isError: !0
	});
	let isSteered = () => r.yieldSignal === void 0 && r.steeringSignal?.aborted === !0;
	if (isSteered()) return failProgram("Stopped early because a new message arrived.");
	if (e.remainingTimeoutMs <= 0) return failProgram(`Program timed out after ${String(3e5)} ms.`);
	let s = /* @__PURE__ */ new Map();
	let guard = (e, t, n) => {
		if (e.resumed !== void 0) {
			let t = e.resumed.resolution;
			if (t.ok) return t.value;
			throw new ProgramCallError(t.message);
		}
		if (isSteered()) throw new ProgramCallError("Stopped early because a new message arrived.");
		if (e.index > 1024) throw new ProgramCallError(`EXECUTE_CALL_LIMIT_REACHED: a program may make at most ${String(1024)} calls; "${t}" was not called.`);
		return n();
	};
	let queue = (e, t, n) => (s.set(e.index, {
		id: String(e.index),
		input: toJsonValue(n ?? {}),
		name: t
	}), e.interrupt());
	let c = Date.now();
	let l = await runProgramSandbox({
		abortSignal: r.signal,
		callId: r.callId,
		code: t,
		errorName: `ToolError`,
		handlers: {
			call: {
				handle: async (e, t) => {
					if (e.resumed !== void 0) return guard(e, ``, () => null);
					if (!isObject(t) || typeof t.name != `string` || t.name === ``) throw new ProgramCallError(`Call a tool as tools.<name>(input), by its exact name.`);
					let n = t.name;
					if (n === "eve__search") throw new ProgramCallError(`"${n}" can't be called from a program; use search({ query }).`);
					return guard(e, n, () => queue(e, n, t.input));
				},
				label: `tools call`
			},
			search: {
				handle: async (e, t) => guard(e, `search`, async () => {
					let n = isObject(t) ? t.input : void 0;
					let i = r.toolPolicy?.("eve__search") ?? `open`;
					if (i === `excluded`) throw new ProgramCallError(`"eve__search" is not available in this call.`);
					if (i === `open`) try {
						let e = await r.runOpenTool?.("eve__search", n);
						return e === void 0 ? toJsonValue(await searchDirectoryCatalog({
							ctx: activeAlsContext(),
							directory: r.toolDirectory,
							input: n ?? {}
						})) : e.value;
					} catch (e) {
						throw new ProgramCallError(toErrorMessage(e));
					}
					return queue(e, "eve__search", n);
				}),
				label: `search()`
			}
		},
		prelude: `const tools = new Proxy(Object.freeze({}), { get: (_target, name) => typeof name !== "string" || name === "then" || name === "toJSON" ? undefined : (input) => __bridge("call", { name, input: input === undefined ? {} : input }) }); const search = (input) => __bridge("search", { input }); const ctx = Object.freeze({ agent: (name, input) => __bridge("call", { name, input: input === undefined ? {} : input }) });`,
		resume: e.continuation === void 0 ? void 0 : {
			continuation: e.continuation,
			resolutions: e.resolutions ?? []
		},
		security: {
			maxAgeMs: 31536e6,
			signingKey: a
		}
	});
	let u = e.remainingTimeoutMs - Math.max(0, Date.now() - c);
	if (l.status === `completed`) return { done: formatProgramOutcome({
		logs: l.logs,
		result: l.result
	}, n, o) };
	if (l.status === `failed`) return failProgram(l.error, l.logs);
	let d = l.pending.map(({ index: e, interruptionId: t }) => {
		let n = s.get(e);
		if (n === void 0) throw Error(`Program call ${String(e)} stopped the program without a reason.`);
		return {
			...n,
			interruptionId: t
		};
	});
	return isSteered() ? failProgram("Stopped early because a new message arrived.") : u <= 0 ? failProgram(`Program timed out after ${String(3e5)} ms.`) : {
		state: {
			batchStartedAt: Date.now(),
			code: t,
			continuation: l.continuation,
			counts: { ...n },
			pending: d,
			remainingTimeoutMs: u,
			signingKey: a,
			unfinished: o.map((e) => ({ ...e }))
		},
		wait: {
			callTools: d.map(({ id: e, input: t, name: n }) => ({
				id: e,
				input: t,
				kind: `call`,
				name: n
			})),
			options: {
				maxConcurrency: 32,
				maxSubagents: i,
				timeoutMs: u
			}
		}
	};
}
const codeModeSpecs = /* @__PURE__ */ new Map();
function codeModeTool(e) {
	let { exclude: t, maxSubagents: n } = parseWorkflowProgramOptions({
		...e?.exclude !== void 0 && { exclude: e.exclude },
		maxSubagents: e?.maxSubagents ?? 100,
		tools: !0
	});
	let r = t === void 0 ? void 0 : new Set(t);
	let i = r === void 0 ? programAdmission : {
		...programAdmission,
		checkEntry(e, t, n) {
			return r.has(t) ? {
				code: `UNAVAILABLE`,
				issue: `Tool "${t}" is excluded from this program; call it directly instead.`
			} : programAdmission.checkEntry(e, t, n);
		}
	};
	let a = [
		`Run an async JavaScript function body in the foreground that calls your tools, connections, and agents, and returns one JSON-serializable value.`,
		`Runs in the foreground: the current turn waits until the program finishes and receives its result directly.`,
		"Call any callable tool, connection tool, or agent by its flat catalog name as `await tools.<name>(input)` (use `tools[\"name\"](input)` when the name is not an identifier).",
		...t === void 0 ? [] : [`Some tools and agents are unavailable in this program. Call those directly instead.`],
		"Call `await search({ query })` to find tools that are not in your tool list.",
		"`await ctx.agent(name, { message, outputSchema? })` is available as an alias for `await tools[name](...)` (also accepts `model` and `reasoning` when the target tool declares them, such as `agent({ models })`).",
		"Each call resolves to the tool's output (or an agent's reply, or a value matching `outputSchema` when provided); a failed or rejected call throws.",
		"Start independent calls together with `Promise.all` so concurrent work runs together and approvals are requested at once, and await every call before returning.",
		"There is no fetch, file system, timers, or imports. `console.log` output is captured and returned with the result.",
		`The program may make at most ${String(1024)} total calls and invoke at most ${String(n)} agents.`
	].join(` `);
	let o = function(e) {
		let t = codeModeSpecs.get(e);
		if (t !== void 0) return t;
		let n = {
			canBackground: !0,
			onCancel: codeModeOnCancel,
			onDetach: codeModeOnDetach,
			async resume(t, n, r) {
				let i = { ...t.counts };
				let a = t.unfinished.map((e) => ({ ...e }));
				let o = n.kind === `tools` ? n.outcomes : [];
				t.pending.forEach((e, t) => {
					let n = o[t];
					n !== void 0 && recordCallOutcome(i, a, e.name, e.input, n);
				});
				let s = Math.max(0, Date.now() - t.batchStartedAt);
				return await runCodeModeRound({
					code: t.code,
					continuation: t.continuation,
					counts: i,
					ctx: r,
					maxSubagents: e,
					remainingTimeoutMs: t.remainingTimeoutMs - s,
					resolutions: t.pending.map(({ interruptionId: e }, t) => ({
						interruptionId: e,
						value: o[t] ?? {
							code: `INTERRUPTED`,
							message: `This call did not run.`,
							ok: !1,
							outcome: `interrupted`
						}
					})),
					signingKey: t.signingKey,
					unfinished: a
				});
			},
			async start(t, n) {
				return await runCodeModeRound({
					code: isObject(t) && typeof t.js == `string` ? t.js : ``,
					counts: {},
					ctx: n,
					maxSubagents: e,
					remainingTimeoutMs: 3e5,
					signingKey: randomBytes(32).toString(`base64url`),
					unfinished: []
				});
			}
		};
		return codeModeSpecs.set(e, n), n;
	}(n);
	return Object.assign(defineBatchResumableTool({
		admission: i,
		builtinId: `eve:code_mode`,
		canBackground: !0,
		description: a,
		inputSchema: codeModeInputSchema,
		onCancel: o.onCancel,
		onDetach: o.onDetach,
		onSteer: `cancel`,
		program: {
			...t !== void 0 && { exclude: t },
			maxSubagents: n,
			tools: !0
		},
		resume: o.resume,
		start: o.start,
		toModelOutput: truncateProgramModelOutput
	}), { [FRAMEWORK_TOOL]: !0 });
}
function programFields(e) {
	return e === void 0 ? {} : e.tools === !0 ? liveRegistrationFields(registrationOf(codeModeTool({
		...e.exclude !== void 0 && { exclude: e.exclude },
		maxSubagents: e.maxSubagents
	}))) : { workflowProgram: e };
}
export { ProgramCallError, WORKFLOW_PROGRAM_MAX_AGENT_OUTPUT_BYTES, buildApprovalResponseAuth, buildOutOfBandDataLineBytes, codeModeTool, commitDataFact, createToolExecuteWithAuth, createToolPrewarmWithAuth, parseWorkflowProgramOptions, programFields, readToolPrewarm, readWorkflowProgramAgentCall, readWorkflowProgramAskRequest, readWorkflowProgramProgressUpdate, readWorkflowProgramSleepSeconds, runProgramSandbox };
