import { emitSandboxLifecycle } from "./eve98.mjs";
import { bufferToStream, streamToBuffer } from "./eve99.mjs";
import { getConnectionFastPaths, withSessionFastPaths } from "./eve105.mjs";
import { posix } from "node:path";
import { createHash } from "node:crypto";
function createSandboxProviderIdentity(e) {
	return createHash(`sha256`).update(serialize(e, /* @__PURE__ */ new WeakSet())).digest(`hex`);
}
function serialize(e, t) {
	if (e === null || typeof e == `boolean` || typeof e == `number` || typeof e == `string`) return JSON.stringify(e);
	if (e === void 0) return `undefined`;
	if (typeof e == `function`) return `function:${e.toString()}`;
	if (Array.isArray(e)) return `[${e.map((e) => serialize(e, t)).join(`,`)}]`;
	if (typeof e != `object`) throw Error(`Unsupported sandbox provider identity value: ${typeof e}`);
	if (t.has(e)) throw Error(`Sandbox provider identity values cannot be circular.`);
	t.add(e);
	let n = `{${Object.entries(e).filter(([, e]) => e !== void 0).sort(([e], [t]) => e.localeCompare(t)).map(([e, n]) => `${JSON.stringify(e)}:${serialize(n, t)}`).join(`,`)}}`;
	return t.delete(e), n;
}
const SANDBOX_AGENT_ENV = { AI_AGENT: `eve` };
function createConnectionSession(e, t) {
	let evict = (e) => {
		t !== void 0 && emitSandboxLifecycle({
			kind: `mutated`,
			sessionId: t,
			...e && { paths: e }
		});
	};
	let n = e.workspaceRoot ?? "/workspace";
	if (!posix.isAbsolute(n)) throw Error(`Sandbox connection workspaceRoot must be an absolute path, but received "${n}".`);
	let resolveSandboxPath = (e) => posix.resolve(n, e);
	async function read(t) {
		return await e.readFile({
			signal: t.signal,
			path: resolveSandboxPath(t.path)
		});
	}
	async function readBytes(e) {
		let t = await read(e);
		return t === null ? null : ArrayBuffer.isView(t) ? Buffer.from(t) : await streamToBuffer(t);
	}
	async function writeFiles(t) {
		let n = t.files.map((e) => ({
			content: e.content,
			path: resolveSandboxPath(e.path)
		}));
		try {
			await e.writeFiles({
				signal: t.signal,
				files: n
			});
		} finally {
			evict(n.map((e) => e.path));
		}
	}
	async function write(e, t) {
		await writeFiles({
			signal: e.signal,
			files: [{
				content: t,
				path: e.path
			}]
		});
	}
	function trackSpawnedProcess(e) {
		return t === void 0 ? e : {
			...e.pid !== void 0 && { pid: e.pid },
			...e.stdin !== void 0 && { stdin: e.stdin },
			async kill() {
				try {
					await e.kill();
				} finally {
					evict();
				}
			},
			stderr: e.stderr,
			stdout: e.stdout,
			async wait() {
				try {
					return await e.wait();
				} finally {
					evict();
				}
			}
		};
	}
	async function rawSpawn(t) {
		let n = await e.spawn({
			signal: t.signal,
			stdin: t.stdin,
			command: t.command,
			env: t.env ?? {},
			workingDirectory: resolveSandboxPath(t.workingDirectory ?? `.`)
		});
		if (t.stdin === !0 && n.stdin === void 0) throw await Promise.resolve(n.kill()).catch(() => void 0), Error("This sandbox provider does not support `stdin` on spawn.");
		return n;
	}
	async function spawnMutating(e) {
		evict();
		try {
			return trackSpawnedProcess(await e());
		} finally {
			evict();
		}
	}
	let r = getConnectionFastPaths(e);
	let i = {
		resolvePath: resolveSandboxPath,
		async run(e) {
			evict();
			try {
				return r?.runLogin === void 0 ? await runSpawnedCommand(rawSpawn, e) : await r.runLogin({
					command: e.command,
					env: e.env ?? {},
					signal: e.signal,
					workingDirectory: resolveSandboxPath(e.workingDirectory ?? `.`)
				});
			} finally {
				evict();
			}
		},
		spawn: (e) => spawnMutating(() => rawSpawn(e)),
		async readFile(e) {
			let t = await read(e);
			return t === null || !ArrayBuffer.isView(t) ? t : bufferToStream(new Uint8Array(t.buffer, t.byteOffset, t.byteLength));
		},
		readBinaryFile: (e) => readBytes(e),
		async readTextFile(e) {
			{
				let { startLine: t, endLine: n } = e;
				if (t !== void 0 && (!Number.isInteger(t) || t < 1)) throw Error(`startLine must be a positive integer (1-based).`);
				if (n !== void 0 && (!Number.isInteger(n) || n < 1)) throw Error(`endLine must be a positive integer (1-based).`);
				if (t !== void 0 && n !== void 0 && t > n) throw Error(`startLine must not be greater than endLine.`);
			}
			let t = await readBytes(e);
			return t === null ? null : function(e, t) {
				if (t.startLine === void 0 && t.endLine === void 0) return e;
				let n = function(e) {
					let t = [];
					let n = 0;
					for (let r = 0; r < e.length; r++) e[r] === `\r` ? r + 1 < e.length && e[r + 1] === `
` ? (t.push(e.slice(n, r + 2)), n = r + 2, r++) : (t.push(e.slice(n, r + 1)), n = r + 1) : e[r] === `
` && (t.push(e.slice(n, r + 1)), n = r + 1);
					return n < e.length && t.push(e.slice(n)), t;
				}(e);
				let r = n.length;
				let i = t.startLine ?? 1;
				let a = Math.min(t.endLine ?? r, r);
				return i > r ? `` : n.slice(i - 1, a).join(``);
			}(function(e, t) {
				return t === `utf-8` || t === `utf8` ? new TextDecoder(`utf-8`, { fatal: !0 }).decode(e) : Buffer.from(e.buffer, e.byteOffset, e.byteLength).toString(t);
			}(t, e.encoding ?? `utf-8`), e);
		},
		async writeFile(e) {
			await write(e, await streamToBuffer(e.content));
		},
		async writeBinaryFile(e) {
			await write(e, e.content);
		},
		async writeTextFile(e) {
			let t = e.encoding ?? `utf-8`;
			await write(e, Buffer.from(e.content, t));
		},
		writeFiles,
		async removePath(t) {
			let n = resolveSandboxPath(t.path);
			try {
				await e.removePath({
					signal: t.signal,
					force: t.force,
					path: n,
					recursive: t.recursive
				});
			} finally {
				evict([n]);
			}
		}
	};
	let a = e.extensions ?? {};
	let o = Object.keys(a).filter((e) => Object.hasOwn(i, e) || e === `delete` || e === `stop`);
	if (o.length > 0) throw Error(`Sandbox connection extensions cannot replace the session members eve provides: ${o.join(`, `)}. Rename them.`);
	let s = {
		...a,
		...i
	};
	let c = r?.jobsRoot;
	let l = r?.resolveCanonicalWorkspaceFile;
	let u = r?.runFast;
	let d = r?.skillsRoot;
	let f = r?.spawnBounded;
	let p = r?.writeCanonicalFiles;
	if (c !== void 0 && !posix.isAbsolute(c)) throw Error(`Sandbox connection jobsRoot must be an absolute path, but received "${c}".`);
	if (d !== void 0 && !posix.isAbsolute(d)) throw Error(`Sandbox connection skillsRoot must be an absolute path, but received "${d}".`);
	return withSessionFastPaths(s, {
		...c !== void 0 && { jobsRoot: c },
		...l !== void 0 && { resolveCanonicalWorkspaceFile: (e) => l({
			path: resolveSandboxPath(e.path),
			root: resolveSandboxPath(e.root),
			signal: e.signal
		}) },
		runFast: async (e) => {
			let t = e.readOnly !== !0;
			t && evict();
			try {
				if (u !== void 0) {
					let t = await u({
						command: e.command,
						env: e.env ?? {},
						signal: e.signal,
						workingDirectory: resolveSandboxPath(e.workingDirectory ?? `.`)
					});
					if (e.maxOutputBytes !== void 0) {
						let n = resolveInternalMaxOutputBytes(e.maxOutputBytes);
						if (Buffer.byteLength(t.stdout) > n || Buffer.byteLength(t.stderr) > n) throw Error(`Sandbox internal command output exceeded the ${n}-byte limit.`);
					}
					return t;
				}
				return await runSpawnedCommand(rawSpawn, e, resolveInternalMaxOutputBytes(e.maxOutputBytes));
			} finally {
				t && evict();
			}
		},
		...d !== void 0 && { skillsRoot: d },
		...f !== void 0 && { spawnBounded: (e) => spawnMutating(() => f({
			command: e.command,
			env: e.env ?? {},
			signal: e.signal,
			workingDirectory: resolveSandboxPath(e.workingDirectory ?? `.`)
		})) },
		...p !== void 0 && { writeCanonicalFiles: async (e) => {
			try {
				await p({
					files: e.files,
					signal: e.signal
				});
			} finally {
				let t = e.files.map((e) => e.path);
				if (e.evictPaths !== void 0) for (let n of e.evictPaths) t.push(resolveSandboxPath(n));
				evict(t);
			}
		} }
	}), s;
}
function resolveInternalMaxOutputBytes(e) {
	return e === void 0 ? 4194304 : Math.min(Math.max(1, Math.floor(e)), 4194304);
}
async function runSpawnedCommand(e, t, n) {
	let r = await e(t);
	let i = !1;
	let a = n === void 0 ? void 0 : () => {
		i || (i = !0, Promise.resolve(r.kill()).catch(() => void 0));
	};
	let [o, s, { exitCode: c }] = await Promise.all([
		collectStreamToString(r.stdout, n, a),
		collectStreamToString(r.stderr, n, a),
		r.wait()
	]);
	if (i) throw Error(`Sandbox internal command output exceeded the ${n}-byte limit.`);
	return {
		exitCode: c,
		stderr: s,
		stdout: o
	};
}
async function collectStreamToString(e, t, n) {
	let r = await streamToBuffer(e, t === void 0 ? void 0 : {
		maxBytes: t,
		onOverflow: n
	});
	return new TextDecoder().decode(r);
}
export { SANDBOX_AGENT_ENV, createConnectionSession, createSandboxProviderIdentity };
