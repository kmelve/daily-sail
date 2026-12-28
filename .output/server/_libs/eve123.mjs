import { randomUUID } from "node:crypto";
import { getSessionJobsRoot, runInternalCommand, spawnBoundedCommand } from "./eve105.mjs";
import { shellQuote } from "./eve120.mjs";
import { capLineLength, truncateTail } from "./eve122.mjs";
import { isEveDevEnvironment } from "./eve80.mjs";
import { readActiveResumableStart } from "./eve53.mjs";
import { renderTaskReceipt } from "./eve65.mjs";
import { defineResumableTool } from "./eve69.mjs";
import { frameworkTool } from "./eve103.mjs";
import { toolOutput } from "./eve124.mjs";
import { toolLabel } from "./eve125.mjs";
import { defineJsonSchema } from "./eve52.mjs";
const BASH_YIELD_SECONDS = 120;
const BASH_MAX_YIELD_SECONDS = 120;
function resolveBashYieldSeconds(e) {
	return e === void 0 || !Number.isFinite(e) ? 120 : Math.min(Math.max(e, 1), 120);
}
const MAX_BASH_INTERNAL_OUTPUT_BYTES = 59392;
const STREAM_TAIL_BYTES = 102400;
const MEASURE_STREAM = `_eve_keep=0
_eve_measure_stream() {
  [ -f "$1" ] && [ ! -L "$1" ] && [ -s "$1" ] || return 1
  _eve_bytes=$(wc -c 2>/dev/null < "$1") || { _eve_bytes=0; _eve_keep=1; }
  if [ "$_eve_bytes" -ge 51200 ]; then
    _eve_keep=1
  elif [ "$_eve_keep" -eq 0 ] && [ "$_eve_bytes" -gt ${Math.min(2e3, 2e3)} ]; then
    LC_ALL=C awk 'NR > 2000 || length($0) > 2000 { exit 1 }' 2>/dev/null < "$1" || _eve_keep=1
  fi
}`;
const LAUNCHER = `_eve_d=$1 _eve_cmd=$2 _eve_retained=$3
shift 3
mkdir -p "$_eve_d" 2>/dev/null || { unset _eve_retained; eval "$_eve_cmd"; exit; }
trap 'exit 0' USR1
echo "\${BASHPID:-$$}" > "$_eve_d/launcher"
set -m
(
  trap : TERM INT
  (unset _eve_d _eve_retained; eval "$_eve_cmd") > "$_eve_d/stdout" 2> "$_eve_d/stderr"
  code=$?
  echo "$code" > "$_eve_d/exit.tmp" && mv -f "$_eve_d/exit.tmp" "$_eve_d/exit"
  exit "$code"
) < /dev/null > /dev/null 2>&1 &
pid=$!
set +m
trap 'kill -TERM -- -"$pid" 2>/dev/null; sleep 0.1; kill -KILL -- -"$pid" 2>/dev/null; exit 143' TERM HUP
echo "$pid" > "$_eve_d/pid"
wait "$pid" 2> /dev/null
code=$?
trap - TERM HUP
mkdir "$_eve_d/claimed" 2> /dev/null || exit 0
${MEASURE_STREAM}
for _eve_s in stdout stderr; do
  if _eve_measure_stream "$_eve_d/$_eve_s"; then
    if [ "$_eve_bytes" -gt 524288 ]; then
      if [ "$_eve_s" = stdout ]; then tail -c ${STREAM_TAIL_BYTES} "$_eve_d/$_eve_s"; else tail -c ${STREAM_TAIL_BYTES} "$_eve_d/$_eve_s" >&2; fi
    else
      if [ "$_eve_s" = stdout ]; then cat "$_eve_d/$_eve_s"; else cat "$_eve_d/$_eve_s" >&2; fi
    fi
  fi
done
if [ "$_eve_keep" -eq 0 ]; then
  rm -rf "$_eve_d"
else
  [ -f "$_eve_d/stdout" ] && [ ! -L "$_eve_d/stdout" ] && printf '%s' "$_eve_retained"
  [ -f "$_eve_d/stderr" ] && [ ! -L "$_eve_d/stderr" ] && printf '%s' "$_eve_retained" >&2
fi
exit "$code"`;
async function executeBashOnSandbox(e, t, n = {}) {
	let r = function(e) {
		let t = e.replaceAll(/\s+/g, ` `).trim();
		return t.length <= 240 ? t : `${t.slice(0, 239)}…`;
	}(t.command);
	logDevelopmentSandboxCommand(`eve: starting sandbox command: ${r}`);
	let i = resolveBashWaitSeconds(t.timeout, n.yieldSeconds);
	let a = await withDevelopmentSandboxProgress(r, () => runCommand(e, t.command, i, n.abortSignal, n.onTimeout, n.yieldSignal));
	return logDevelopmentSandboxCommand(a.status === `running` ? `eve: sandbox command still running as pid ${a.pid}: ${r}` : `eve: sandbox command finished (exit ${a.exitCode}): ${r}`), a;
}
function resolveBashWaitSeconds(e, t) {
	let n = resolveBashYieldSeconds(t);
	return e === void 0 || !Number.isFinite(e) || e > 120 ? n : Math.max(e, 1);
}
function formatBashPromotionPreview(e, t) {
	return `${[e.stdout, e.stderr && `[stderr]
${e.stderr}`].filter((e) => e.length > 0).map((e) => e.endsWith(`
`) ? e : `${e}
`).join(`
`)}Still running after ${t}s (pid ${e.pid}, output in ${e.outputDirectory}). Stop it with eve__task_cancel if it appears hung.`;
}
function assertValidPid(e) {
	if (!Number.isInteger(e) || e <= 0) throw RangeError(`Expected a positive integer process group id, received ${String(e)}.`);
	return String(e);
}
const killProcessGroupShell = (e) => `kill -TERM -- -${e} 2>/dev/null; sleep 0.2; kill -KILL -- -${e} 2>/dev/null`;
const appendLine = (e, t) => `${e}${e && !e.endsWith(`
`) ? `
` : ``}${t}
`;
const byteTail = (e, t) => ({
	overflowed: t > Buffer.byteLength(e),
	text: e
});
function buildStreamReadCommands(e, t, n) {
	return [
		MEASURE_STREAM,
		`out_bytes=0; err_bytes=0`,
		`_eve_measure_stream stdout && out_bytes=$_eve_bytes`,
		`_eve_measure_stream stderr && err_bytes=$_eve_bytes`,
		`printf '%s done %s %d %d %s\\n' ${e} ${n} "$out_bytes" "$err_bytes" "$_eve_keep"`,
		`[ -f stdout ] && [ ! -L stdout ] && tail -c 51200 stdout 2>/dev/null`,
		`[ -f stderr ] && [ ! -L stderr ] && tail -c 51200 stderr >&2 2>/dev/null`,
		`[ "$_eve_keep" -eq 0 ] && rm -rf ${t}`
	];
}
function parseReadStreamsOutput(e, t, n) {
	let r = RegExp(`(?:^|\\n)${t} done (\\d+) (\\d+) (\\d+) (\\d+)\\n`).exec(e.stdout);
	if (r === null) return;
	let i = Number(r[1]);
	let a = Number.isInteger(i) && i >= 0 && i <= 255 ? i : 1;
	let o = e.stdout.slice(r.index + r[0].length);
	return {
		exitCode: a,
		streams: formatStreams({
			stderr: byteTail(e.stderr, Number(r[3])),
			stdout: byteTail(o, Number(r[2]))
		}, r[4] === `1` ? n : void 0)
	};
}
async function pollBashJobOnSandbox(e, t) {
	let n = assertValidPid(t.pid);
	let r = `eve-bash-poll:${randomUUID().slice(0, 8)}`;
	let i = shellQuote(t.directory);
	let a = await runInternalCommand(e, {
		command: [
			`cd ${i} 2>/dev/null || exit 0`,
			`if { [ ! -f exit ] || [ -L exit ] || [ ! -s exit ]; } && kill -0 -- -${n} 2>/dev/null; then printf '%s running\\n' ${r}; exit 0; fi`,
			`_nl='
'`,
			`code=1`,
			`if [ -f exit ] && [ ! -L exit ]; then`,
			`  raw_len="$(($(head -c 8 exit 2>/dev/null | wc -c)))"`,
			`  if [ "$raw_len" -ge 1 ] && [ "$raw_len" -le 4 ]; then`,
			`    raw_exit="$(head -c 4 exit 2>/dev/null | tr '\\0' '?'; printf .)"`,
			"    raw_exit=\"${raw_exit%.}\"",
			"    case \"$raw_exit\" in *\"$_nl\") raw_exit=\"${raw_exit%?}\" ;; esac",
			`    case "$raw_exit" in 0|[1-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9]|25[0-5]) code="$raw_exit" ;; esac`,
			`  fi`,
			`fi`,
			...buildStreamReadCommands(r, i, `"$code"`)
		].join(`
`),
		maxOutputBytes: MAX_BASH_INTERNAL_OUTPUT_BYTES
	});
	if (RegExp(`(?:^|\\n)${r} running(?:\\n|$)`).test(a.stdout)) return { status: `running` };
	let o = parseReadStreamsOutput(a, r, t.directory);
	return o === void 0 ? {
		result: {
			exitCode: 1,
			status: `completed`,
			stderr: `Process group ${t.pid} exited without an exit code.
`,
			stdout: ``,
			truncated: !1
		},
		status: `completed`
	} : {
		result: {
			...o.streams,
			exitCode: o.exitCode,
			status: `completed`
		},
		status: `completed`
	};
}
async function cancelBashJobOnSandbox(e, t, n = {}) {
	let r = assertValidPid(t.pid);
	let i = n.keepOutputDirectory === !0 ? `` : `; rm -rf ${shellQuote(t.directory)}`;
	try {
		await runInternalCommand(e, Object.assign({
			command: `${killProcessGroupShell(r)}${i}`,
			maxOutputBytes: 4096
		}, { [Symbol.for(`eve.sandbox.cleanup`)]: !0 }));
	} catch {}
}
async function timeoutBashJobOnSandbox(e, t, n) {
	let r = assertValidPid(t.pid);
	let i = `eve-bash-timeout:${randomUUID().slice(0, 8)}`;
	let a = shellQuote(t.directory);
	try {
		let o = parseReadStreamsOutput(await runInternalCommand(e, {
			command: [
				killProcessGroupShell(r),
				`cd ${a} 2>/dev/null || exit 0`,
				...buildStreamReadCommands(i, a, `124`)
			].join(`
`),
			maxOutputBytes: MAX_BASH_INTERNAL_OUTPUT_BYTES
		}), i, t.directory);
		if (o !== void 0) return {
			exitCode: 124,
			status: `completed`,
			stderr: appendLine(o.streams.stderr, n),
			stdout: o.streams.stdout,
			truncated: o.streams.truncated
		};
	} catch {}
	return {
		exitCode: 124,
		status: `completed`,
		stderr: `${n}
`,
		stdout: ``,
		truncated: !1
	};
}
async function runCommand(e, t, n, r, i = `background`, a) {
	r?.throwIfAborted();
	let o = randomUUID();
	let s = o.slice(0, 8);
	let c = `eve-bash-retained:${o}`;
	let l = `${getSessionJobsRoot(e) ?? `/tmp/.eve/jobs`}/${s}`;
	let u = new AbortController();
	let cancel = () => {
		u.abort(r?.reason);
		let t = shellQuote(l);
		Promise.resolve(runInternalCommand(e, {
			command: `p="$(head -c 16 ${t}/pid 2>/dev/null)"; case "$p" in ''|*[!0-9]*) ;; *) kill -TERM -- -"$p" 2>/dev/null; sleep 0.2; kill -KILL -- -"$p" 2>/dev/null ;; esac; rm -rf ${t}`,
			maxOutputBytes: 4096
		})).catch(() => {});
	};
	r?.addEventListener(`abort`, cancel, { once: !0 });
	try {
		let o = await spawnBoundedCommand(e, {
			signal: u.signal,
			command: launchCommand(t, l, c)
		});
		let d = Promise.all([
			readTail(o.stdout, c),
			readTail(o.stderr, c),
			o.wait()
		]).then(([e, t, { exitCode: n }]) => ({
			exitCode: n,
			stderr: t,
			stdout: e
		}));
		let f = Date.now();
		let p = await waitUpToOrYield(d, n * 1e3, a);
		if (p.kind === `done`) return completed(l, p.value);
		let m = p.kind === `yielded`;
		let h = await claimRunningJob(e, l, s, n);
		if (h === void 0 && m) {
			let t = await waitUpTo(d, Math.max(0, n * 1e3 - (Date.now() - f)));
			if (t !== void 0) return completed(l, t);
			m = !1, h = await claimRunningJob(e, l, s, n);
		}
		if (h === void 0) {
			let e = await waitUpTo(d, 2e3);
			if (e !== void 0) return completed(l, e);
			let t = d.catch(() => void 0);
			await Promise.resolve(o.kill()).catch(() => {});
			let i = await waitUpTo(t, 500);
			if (i === void 0 && (u.abort(), i = await waitUpTo(t, 2e3)), r?.aborted) throw r.reason;
			let a = `Command timed out after ${n} seconds.`;
			return i === void 0 ? {
				exitCode: 124,
				status: `completed`,
				stderr: `${a}
`,
				stdout: ``,
				truncated: !1
			} : {
				...formatStreams({
					stderr: {
						overflowed: i.stderr.overflowed,
						text: appendLine(i.stderr.text, a)
					},
					stdout: i.stdout
				}),
				exitCode: i.exitCode === 0 ? 124 : i.exitCode,
				status: `completed`
			};
		}
		return d.catch(() => {}), !m && i === `kill` ? (await cancelBashJobOnSandbox(e, {
			directory: h.outputDirectory,
			pid: h.pid
		}, { keepOutputDirectory: h.truncated }), {
			exitCode: 124,
			status: `completed`,
			stderr: appendLine(h.stderr, `Command timed out after ${n} seconds and was killed.`),
			stdout: h.stdout,
			truncated: h.truncated
		}) : m ? {
			...h,
			yieldedBySignal: !0
		} : h;
	} finally {
		r?.removeEventListener(`abort`, cancel);
	}
}
function launchCommand(e, t, n) {
	return [
		`if command -v bash >/dev/null 2>&1 && kill -0 "$$" 2>/dev/null; then`,
		`  set -- ${shellQuote(t)} ${shellQuote(e)} ${shellQuote(n)}`,
		`  eval ${shellQuote(LAUNCHER)}`,
		`fi`,
		`eval ${shellQuote(e)}`
	].join(`
`);
}
async function claimRunningJob(e, t, n, r) {
	let i = `eve-bash:${n}`;
	let a = await runInternalCommand(e, {
		command: [
			`cd ${shellQuote(t)} 2>/dev/null || exit 0`,
			`i=0; while [ "$i" -lt 20 ] && { [ ! -s pid ] || [ ! -f stdout ] || [ ! -f stderr ]; }; do sleep 0.025; i=$((i+1)); done`,
			`[ -f pid ] && [ ! -L pid ] && [ -s pid ] && [ -f stdout ] && [ ! -L stdout ] && [ -f stderr ] && [ ! -L stderr ] && mkdir claimed 2>/dev/null || exit 0`,
			`launcher_pid="$(head -c 16 launcher 2>/dev/null)"`,
			`case "$launcher_pid" in ''|*[!0-9]*) ;; *) kill -USR1 "$launcher_pid" 2>/dev/null ;; esac`,
			`job_pid="$(head -c 16 pid 2>/dev/null)"`,
			`case "$job_pid" in ''|*[!0-9]*) exit 0 ;; esac`,
			`printf '%s %s %s %s\\n' ${i} "$job_pid" "$(($(wc -c < stdout)))" "$(($(wc -c < stderr)))"`,
			`tail -c 51200 stdout`,
			`tail -c 51200 stderr >&2`
		].join(`
`),
		maxOutputBytes: MAX_BASH_INTERNAL_OUTPUT_BYTES
	});
	let o = RegExp(`(?:^|\\n)${i} (\\d+) (\\d+) (\\d+)\\n`).exec(a.stdout);
	if (o === null) return;
	let s = Number(o[1]);
	let c = a.stdout.slice(o.index + o[0].length);
	return {
		...formatStreams({
			stderr: byteTail(a.stderr, Number(o[3])),
			stdout: byteTail(c, Number(o[2]))
		}, t),
		message: `The command is still running after ${r} seconds as process group ${s}; this result includes its output so far. It keeps writing to ${t}/stdout and ${t}/stderr, and writes its exit code to ${t}/exit when it finishes. Check on it with later commands such as \`tail ${t}/stdout\` or \`cat ${t}/exit\`, and stop it with \`kill -- -${s}\`. If the command appears hung or unintended, stop it right away with \`kill -- -${s}\` so it does not consume resources or hold locks. To wait for it in one call instead of polling, run \`while [ ! -e ${t}/exit ] && kill -0 -- -${s} 2>/dev/null; do sleep 1; done; cat ${t}/exit 2>/dev/null || echo "process group ${s} exited without an exit code"\` with a \`timeout\` of up to 120 seconds.`,
		outputDirectory: t,
		pid: s,
		status: `running`
	};
}
async function readTail(e, t) {
	let n = new TextDecoder();
	let r = [];
	let i = 0;
	let a = 0;
	let o = ``;
	let s = !1;
	let append = (e) => {
		o.length <= 2e3 && (o += e.slice(0, 2001 - o.length));
	};
	let finishLine = () => {
		let e = Buffer.byteLength(capLineLength(o)) + 1;
		for (r.push({
			bytes: e,
			text: o
		}), a += e, o = ``; a - r[i].bytes > 51200 || r.length - i > 2e3;) a -= r[i].bytes, i++, s = !0;
		i > r.length - i && (r.splice(0, i), i = 0);
	};
	let decode = (e) => {
		let t = 0;
		for (let n = e.indexOf(`
`); n !== -1; n = e.indexOf(`
`, t)) append(e.slice(t, n)), finishLine(), t = n + 1;
		append(e.slice(t));
	};
	let c = ``;
	for await (let r of e) {
		let e = c + n.decode(r, { stream: !0 });
		let i = Math.max(0, e.length - t.length);
		decode(e.slice(0, i)), c = e.slice(i);
	}
	c += n.decode();
	let l = c.endsWith(t);
	return decode(l ? c.slice(0, -t.length) : c), {
		fileRetained: l,
		overflowed: s,
		text: [...r.slice(i).map((e) => e.text), o].join(`
`)
	};
}
async function waitUpToOrYield(e, t, n) {
	if (n?.aborted) return e.catch(() => {}), { kind: `yielded` };
	let r;
	let onYield;
	try {
		return await new Promise((i, a) => {
			e.then((e) => i({
				kind: `done`,
				value: e
			}), (e) => a(e)), r = setTimeout(() => i({ kind: `timeout` }), t), n !== void 0 && (onYield = () => i({ kind: `yielded` }), n.addEventListener(`abort`, onYield, { once: !0 }));
		});
	} finally {
		clearTimeout(r), onYield !== void 0 && n?.removeEventListener(`abort`, onYield);
	}
}
async function waitUpTo(e, t) {
	let n;
	try {
		return await Promise.race([e, new Promise((e) => {
			n = setTimeout(() => e(void 0), t);
		})]);
	} finally {
		clearTimeout(n);
	}
}
function completed(e, t) {
	return {
		...formatStreams(t, e),
		exitCode: t.exitCode,
		status: `completed`
	};
}
function formatStreams(e, t) {
	let n = formatStream(`stdout`, e.stdout, t);
	let r = formatStream(`stderr`, e.stderr, t);
	return {
		stderr: r.output,
		stdout: n.output,
		truncated: n.truncated || r.truncated
	};
}
function formatStream(e, t, n) {
	let r = truncateTail(t.text);
	let i = n === void 0 || t.fileRetained === !1 ? `` : `; full output: ${n}/${e}`;
	return !t.overflowed && !r.truncated ? {
		output: (r.lineTruncated && i !== `` ? `[${e} truncated: line exceeded 2000 chars${i}]
` : ``) + r.output,
		truncated: r.lineTruncated
	} : {
		output: `[${e} truncated: showing last ${r.outputLines} lines${i}]
${r.output}`,
		truncated: !0
	};
}
async function withDevelopmentSandboxProgress(e, t) {
	if (!isEveDevEnvironment()) return await t();
	let n = Date.now();
	let r = setInterval(() => {
		logDevelopmentSandboxCommand(`eve: waiting for sandbox command (${Math.round((Date.now() - n) / 1e3)}s elapsed): ${e}`);
	}, 5e3);
	r.unref?.();
	try {
		return await t();
	} catch (t) {
		throw logDevelopmentSandboxCommand(`eve: sandbox command failed: ${e}`), t;
	} finally {
		clearInterval(r);
	}
}
function logDevelopmentSandboxCommand(e) {
	isEveDevEnvironment() && console.log(e);
}
function createBashInputSchema(e) {
	return defineJsonSchema({
		type: `object`,
		properties: {
			command: {
				type: `string`,
				description: `The shell command to execute.`
			},
			timeout: {
				type: `number`,
				description: `Seconds to wait. Explicit values up to 120 kill on expiry; omit or pass >120 to wait up to ${e}s then continue as a background task.`
			}
		},
		required: [`command`],
		additionalProperties: !1
	});
}
const BASH_INPUT_SCHEMA = createBashInputSchema(120);
const BASH_OUTPUT_SCHEMA = defineJsonSchema({ oneOf: [{
	type: `object`,
	properties: {
		status: { const: `completed` },
		exitCode: { type: `number` },
		stderr: { type: `string` },
		stdout: { type: `string` },
		truncated: { type: `boolean` }
	},
	required: [
		`status`,
		`exitCode`,
		`stderr`,
		`stdout`,
		`truncated`
	],
	additionalProperties: !1
}, {
	type: `object`,
	properties: {
		status: { const: `running` },
		pid: { type: `number` },
		outputDirectory: { type: `string` },
		message: { type: `string` },
		stderr: { type: `string` },
		stdout: { type: `string` },
		truncated: { type: `boolean` }
	},
	required: [
		`status`,
		`pid`,
		`outputDirectory`,
		`message`,
		`stderr`,
		`stdout`,
		`truncated`
	],
	additionalProperties: !1
}] });
const bashOnTimeout = (e) => e !== void 0 && Number.isFinite(e) && e <= 120 ? `kill` : `background`;
function createBashTool(e = {}) {
	let t = resolveBashYieldSeconds(e.yieldSeconds);
	return frameworkTool(Object.assign(defineResumableTool({
		builtinId: `eve:bash`,
		canBackground: !0,
		description: `Execute a shell command in the workspace. Pass an explicit \`timeout\` (up to 120s) to kill on expiry, or omit / pass >120s to wait up to ${t}s then continue as a background task whose result arrives on completion. Returns stdout, then any stderr under \`[stderr]\` (or \`(no output)\`); non-zero exits end with \`[exit code: N]\`.`,
		detaches: !0,
		execute: async (e, n) => {
			let r = readActiveResumableStart(n);
			return r === void 0 ? await executeBashOnSandbox(await n.getSandbox(), e, {
				abortSignal: n.abortSignal ?? n.signal,
				onTimeout: bashOnTimeout(e.timeout),
				yieldSeconds: t
			}) : await r(e);
		},
		inputSchema: t === 120 ? BASH_INPUT_SCHEMA : createBashInputSchema(t),
		outputSchema: BASH_OUTPUT_SCHEMA,
		onCancel: async (e, t) => {
			await cancelBashJobOnSandbox(await t.getSandbox(), e);
		},
		onDetach: (e, t) => {
			let n = t.now();
			let r = e.deadlineMs ?? n + 18e5;
			let i = {
				deadlineMs: r,
				directory: e.directory,
				pid: e.pid
			};
			let a = [e.previewStdout ?? ``, e.previewStderr ? `[stderr]
${e.previewStderr}` : ``].filter((e) => e.length > 0).map((e) => e.endsWith(`
`) ? e : `${e}
`).join(`
`);
			return {
				receipt: `${renderTaskReceipt({
					id: t.callId,
					resumable: !1,
					tool: `bash`
				})}
${a}Still running (pid ${e.pid}, output in ${e.directory}). Stop it with eve__task_cancel if it appears hung.`,
				state: i,
				wait: { wakeAt: Math.min(n + 2e3, r) }
			};
		},
		onDiscardPending: (e, t, n) => {
			if (typeof e != `object` || !e || Array.isArray(e) || t.status !== `running` || e.status !== `running` || e.pid !== t.pid || e.outputDirectory !== t.outputDirectory) return e;
			let { message: r, outputDirectory: i, pid: a, ...o } = e;
			let s = typeof e.stderr == `string` ? e.stderr : ``;
			let c = `detach` in n;
			let l = c ? `Command exceeded wait window and was stopped because the wrapper did not forward the running bash result directly.` : `Command was interrupted by steering and stopped because the wrapper did not forward the running bash result directly.`;
			let u = s === `` ? `${l}
` : `${s.endsWith(`
`) ? s : `${s}
`}${l}
`;
			return {
				...o,
				exitCode: c ? 124 : 143,
				status: `completed`,
				stderr: u,
				stdout: typeof e.stdout == `string` ? e.stdout : ``,
				truncated: typeof e.truncated == `boolean` && e.truncated
			};
		},
		onSteer: `keep`,
		resume: async (e, n, r) => {
			let i = await r.getSandbox();
			let a = await pollBashJobOnSandbox(i, e);
			if (a.status === `completed`) return { done: a.result };
			let o = r.now();
			let s = e.deadlineMs ?? o + 18e5;
			if (o >= s) return {
				done: await timeoutBashJobOnSandbox(i, e, `Command timed out after 30 minutes and was killed.`),
				isError: !0
			};
			if (e.yieldDeadlineMs !== void 0 && o >= e.yieldDeadlineMs) {
				let n = formatBashPromotionPreview({
					message: ``,
					outputDirectory: e.directory,
					pid: e.pid,
					status: `running`,
					stderr: e.previewStderr ?? ``,
					stdout: e.previewStdout ?? ``,
					truncated: !1
				}, e.waitSeconds ?? t);
				return { detach: {
					receipt: `${renderTaskReceipt({
						id: r.callId,
						resumable: !1,
						tool: `bash`
					})}
${n}`,
					state: {
						deadlineMs: s,
						directory: e.directory,
						pid: e.pid
					},
					wait: { wakeAt: Math.min(o + 2e3, s) }
				} };
			}
			let c = Math.min(o + 5e3, s, ...e.yieldDeadlineMs === void 0 ? [] : [e.yieldDeadlineMs]);
			return {
				state: e.deadlineMs === void 0 ? {
					...e,
					deadlineMs: s
				} : e,
				wait: { wakeAt: c }
			};
		},
		start: async (e, n) => {
			let r = n.now();
			let i = bashOnTimeout(e.timeout);
			let a = await executeBashOnSandbox(await n.getSandbox(), e, {
				abortSignal: n.signal,
				onTimeout: i,
				yieldSeconds: t,
				...i === `background` && n.yieldSignal !== void 0 && { yieldSignal: n.yieldSignal }
			});
			if (a.status === `completed`) return { done: a };
			let { yieldedBySignal: o, ...s } = a;
			let c = resolveBashWaitSeconds(e.timeout, t);
			let l = n.now();
			let u = l + 18e5;
			if (o === !0) {
				let e = Math.min(r + c * 1e3, u);
				return {
					pendingOutput: s,
					state: {
						deadlineMs: u,
						directory: a.outputDirectory,
						pid: a.pid,
						...a.stderr.length > 0 && { previewStderr: a.stderr },
						...a.stdout.length > 0 && { previewStdout: a.stdout },
						waitSeconds: c,
						yieldDeadlineMs: e
					},
					wait: { wakeAt: Math.min(l + 2e3, e) }
				};
			}
			return {
				detach: {
					receipt: `${renderTaskReceipt({
						id: n.callId,
						resumable: !1,
						tool: `bash`
					})}
${formatBashPromotionPreview(a, c)}`,
					state: {
						deadlineMs: u,
						directory: a.outputDirectory,
						pid: a.pid
					},
					wait: { wakeAt: Math.min(l + 2e3, u) }
				},
				pendingOutput: s
			};
		},
		toModelOutput: bashModelOutput
	}), { label: { start: (e) => toolLabel(`Run`, e.command) } }));
}
const bash = createBashTool();
const BASH_OUTPUT_KEYS = /* @__PURE__ */ new Set([
	`exitCode`,
	`message`,
	`outputDirectory`,
	`pid`,
	`status`,
	`stderr`,
	`stdout`,
	`truncated`
]);
function bashModelOutput(e) {
	if (typeof e == `string`) return toolOutput.text(e);
	if (!(typeof e == `object` && e && Object.keys(e).every((e) => BASH_OUTPUT_KEYS.has(e)) && typeof e.stdout == `string` && typeof e.stderr == `string` && (e.status === `completed` && typeof e.exitCode == `number` || e.status === `running` && typeof e.message == `string`))) return toolOutput.json(e);
	let t = [e.stdout, e.stderr && `[stderr]
${e.stderr}`].filter((e) => e.length > 0).map((e) => e.endsWith(`
`) ? e : `${e}
`).join(`
`);
	return e.status === `running` ? toolOutput.text(`${t}${e.message}`) : e.exitCode === 0 ? toolOutput.text(t === `` ? `(no output)` : t) : toolOutput.errorText(`${t}[exit code: ${e.exitCode}]`);
}
export { BASH_INPUT_SCHEMA, BASH_MAX_YIELD_SECONDS, BASH_OUTPUT_SCHEMA, BASH_YIELD_SECONDS, bash, createBashTool, resolveBashYieldSeconds };
