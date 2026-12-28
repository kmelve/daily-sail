import { withRuntimeSandboxLifecycle, wrapSandboxSession } from "./eve73.mjs";
import { createHash, randomUUID } from "node:crypto";
import { basename, dirname, extname, isAbsolute, join, posix, relative, resolve, sep } from "node:path";
import { mkdir, readFile, readdir, rename, rm, stat, utimes, writeFile } from "node:fs/promises";
import { atomicWriteFile, renameWithTransientBusyRetry } from "./eve117.mjs";
import { isErrnoCode } from "./eve19.mjs";
import { createDiskRuntimeCompiledArtifactsSource, getRuntimeCompiledArtifactsSandboxAppRoot, loadStaticAgentEntry, readBundledCompiledArtifacts, resolveRuntimeCompilerArtifactPaths } from "./eve8.mjs";
import { canonicalSubagentNodeId, configSubagentNodeId, createSandboxPreparedArtifactsManifest, createSandboxProviderFiles, normalizeInlineSandbox, owningSandboxDefinition } from "./eve55.mjs";
import { jsonValueSchema } from "./eve214.mjs";
import { copyDirectoryAtomically } from "./eve215.mjs";
import { truncateTail } from "./eve122.mjs";
import { array, literal, object, string } from "./zod4.mjs";
import { createConnectionSession, createSandboxProviderIdentity } from "./eve170.mjs";
import { shellQuote } from "./eve120.mjs";
import { isVercelEnvironment } from "./eve79.mjs";
import { parseArgs } from "node:util";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, unlinkSync, utimesSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePackageDependencyPath, resolvePackageRoot, resolveWorkflowModulePath } from "./eve106.mjs";
import { hostname } from "node:os";
import { contextScopeValue, contextStorage } from "./eve6.mjs";
import { expectObjectRecord, interopAuthoredModuleNamespace } from "./eve11.mjs";
import { WORKFLOW_TOOL_ENTRY_POINTS } from "./eve53.mjs";
import { STABLE_WORKFLOW_NAMES } from "./eve206.mjs";
import { flattenAgentConfigExtensions, isDynamicSentinel, isRemoteAgentDefinition, normalizeSkillPackage, skillEntriesOf, skillPackageRevision } from "./eve87.mjs";
import { toErrorMessage } from "./eve50.mjs";
import { getSandboxEnvironmentRuntime, runWithSandboxConstructorRuntime } from "./eve7.mjs";
import { resolveSandboxSkillRoot } from "./eve153.mjs";
import { isEveDevEnvironment } from "./eve80.mjs";
import { createLogger } from "./eve18.mjs";
import { buildCallbackContext } from "./eve37.mjs";
import { trackActiveSandboxConnection, untrackActiveSandboxConnection } from "./eve217.mjs";
import { sandboxConnectionDisposal } from "./eve216.mjs";
import { emitSandboxLifecycle } from "./eve98.mjs";
import { principalIdentity } from "./eve78.mjs";
import { snapshotValue } from "./eve26.mjs";
import { ToolSessionSandboxUnsupportedError, recordedSandboxStopsIdle, resolvePersistedSandboxSessionState, resolveRecordedSandboxProvider } from "./eve218.mjs";
import { SandboxSessionGoneError } from "./eve219.mjs";
import { SandboxTemplateNotProvisionedError } from "./eve220.mjs";
async function writeRecoveryLeaseJournal(e, t) {
	await writeJournal(e, t);
}
async function readRecoveryLeaseJournal(e) {
	let t = await readJournal(e);
	return typeof t == `object` && t && typeof t.pid == `number` && typeof t.token == `string` ? t : void 0;
}
function resolveJournalFilePath(e) {
	return join(e, `owner.json`);
}
async function writeJournal(e, t) {
	await atomicWriteFile(resolveJournalFilePath(e), `${JSON.stringify(t, null, 2)}
`);
}
async function readJournal(e) {
	try {
		return JSON.parse(await readFile(resolveJournalFilePath(e), `utf8`));
	} catch (e) {
		if (isErrnoCode(e, `ENOENT`) || e instanceof SyntaxError) return;
		throw e;
	}
}
function startPublicationJournalHeartbeat(e) {
	let t = resolveJournalFilePath(e);
	let n = setInterval(() => {
		let e = /* @__PURE__ */ new Date();
		utimes(t, e, e).catch(() => void 0);
	}, 1e3);
	return n.unref(), () => {
		clearInterval(n);
	};
}
async function acquireRecoveryLease(e, t) {
	let n = join(e, `lease`);
	let r = {
		pid: process.pid,
		token: t
	};
	try {
		await mkdir(e, { recursive: !0 });
	} catch (e) {
		if (isErrnoCode(e, `ENOENT`)) return;
		throw e;
	}
	for (;;) {
		try {
			await mkdir(n);
			try {
				await writeRecoveryLeaseJournal(n, r);
			} catch (e) {
				throw await rm(n, {
					force: !0,
					recursive: !0
				}), e;
			}
			return {
				async complete() {
					if ((await readRecoveryLeaseJournal(n))?.token !== t) return;
					let r = `${e}.released-${t}`;
					try {
						await renameWithTransientBusyRetry(e, r);
					} catch (e) {
						if (isErrnoCode(e, `ENOENT`)) return;
						throw e;
					}
					await rm(r, {
						force: !0,
						recursive: !0
					});
				},
				async release() {
					if ((await readRecoveryLeaseJournal(n))?.token !== t) return;
					let e = `${n}.released-${t}`;
					try {
						await renameWithTransientBusyRetry(n, e);
					} catch (e) {
						if (isErrnoCode(e, `ENOENT`)) return;
						throw e;
					}
					await rm(e, {
						force: !0,
						recursive: !0
					});
				}
			};
		} catch (e) {
			if (isErrnoCode(e, `ENOENT`)) return;
			if (!isErrnoCode(e, `EEXIST`)) throw e;
		}
		let i = await readRecoveryLeaseJournal(n);
		if (i !== void 0 && isProcessAlive(i.pid) && !await isJournalStale(n) || i === void 0 && !await isPathStale(n)) return;
		let a = `${n}.stale-${t}`;
		try {
			await renameWithTransientBusyRetry(n, a);
		} catch (e) {
			if (isErrnoCode(e, `ENOENT`)) continue;
			throw e;
		}
		await rm(a, {
			force: !0,
			recursive: !0
		});
	}
}
async function isPathStale(e) {
	try {
		return Date.now() - (await stat(e)).mtimeMs >= 5e3;
	} catch (e) {
		if (isErrnoCode(e, `ENOENT`)) return !0;
		throw e;
	}
}
async function isJournalStale(e) {
	try {
		let t = await stat(resolveJournalFilePath(e));
		return Date.now() - t.mtimeMs >= 15e3;
	} catch (e) {
		if (isErrnoCode(e, `ENOENT`)) return !0;
		throw e;
	}
}
function isProcessAlive(e) {
	try {
		return process.kill(e, 0), !0;
	} catch (e) {
		return !isErrnoCode(e, `ESRCH`);
	}
}
const sandboxPreparedArtifactsManifestSchema = object({
	entries: array(object({
		artifact: jsonValueSchema,
		nodeId: string().min(1),
		providerName: string().min(1)
	}).strict()),
	kind: literal("eve-sandbox-prepared-artifacts"),
	version: literal(2)
}).strict();
async function writeSandboxPreparedArtifactsManifest(e) {
	if (e.entries.length === 0) return;
	let t = `${e.compileDirectoryPath}/sandbox-prepared-artifacts.json`;
	let n = null;
	try {
		n = sandboxPreparedArtifactsManifestSchema.parse(JSON.parse(await readFile(t, `utf8`)));
	} catch (e) {
		if (!(e instanceof Error && `code` in e && e.code === `ENOENT`)) throw e;
	}
	let r = new Map(n?.entries.map((e) => [e.nodeId, e]));
	for (let t of e.entries) r.set(t.nodeId, t);
	let i = `${t}.${randomUUID()}.tmp`;
	try {
		await writeFile(i, `${JSON.stringify(createSandboxPreparedArtifactsManifest([...r.values()]), null, 2)}
`), await rename(i, t);
	} finally {
		await rm(i, { force: !0 });
	}
}
async function loadSandboxPreparedArtifact(e) {
	let t = (e.preparedArtifacts === void 0 ? e.compiledArtifactsSource === void 0 ? null : await loadSandboxPreparedArtifactsManifest(e.compiledArtifactsSource) : e.preparedArtifacts())?.entries.find((t) => t.nodeId === e.nodeId);
	if (t !== void 0 && t.providerName !== e.providerName) throw Error(`The prepared sandbox artifact for agent node "${e.nodeId}" was created with provider "${t.providerName}", but this process selects provider "${e.providerName}". The sandbox file must select the same provider during the build and at runtime, so a selection that reads the host, such as \`process.env\` or Docker availability, can disagree. Select one provider explicitly, or use DefaultSandbox, which records its choice when the sandbox is prepared. Then rebuild with \`eve build\`, or restart \`eve dev\`.`);
	return t?.artifact;
}
async function loadSandboxPreparedArtifactsManifest(e) {
	if (e.kind === `bundled`) return readBundledCompiledArtifacts()?.sandboxPreparedArtifacts ?? null;
	if (e.kind === `memory`) return e.sandboxPreparedArtifacts ?? null;
	let t = resolveRuntimeCompilerArtifactPaths(e.appRoot).sandboxPreparedArtifactsPath;
	try {
		return sandboxPreparedArtifactsManifestSchema.parse(JSON.parse(await readFile(t, `utf8`)));
	} catch (e) {
		if (e instanceof Error && `code` in e && e.code === `ENOENT`) return null;
		throw e;
	}
}
function createLoggingSandboxSession(e) {
	let { log: t, session: n } = e;
	return wrapSandboxSession(n, {
		async run(e) {
			t?.(`preparation run: ${formatCommand(e.command)}`);
			let r = await n.run(e);
			if (r.exitCode === 1) throw Error(function(e, t) {
				return [
					`Sandbox preparation failed because sandbox.run command exited with code 1:`,
					e,
					``,
					`stdout:`,
					formatCapturedOutput(`stdout`, t.stdout),
					``,
					`stderr:`,
					formatCapturedOutput(`stderr`, t.stderr)
				].join(`
`);
			}(e.command, r));
			return r;
		},
		async spawn(e) {
			return t?.(`preparation spawn: ${formatCommand(e.command)}`), await n.spawn(e);
		},
		async writeFile(e) {
			return t?.(`preparation write file: ${e.path}`), await n.writeFile(e);
		},
		async writeBinaryFile(e) {
			return t?.(`preparation write binary file: ${e.path} (${e.content.byteLength} bytes)`), await n.writeBinaryFile(e);
		},
		async writeTextFile(e) {
			return t?.(`preparation write text file: ${e.path} (${e.content.length} chars)`), await n.writeTextFile(e);
		},
		async writeFiles(e) {
			return t?.(`preparation write files: ${e.files.length} files`), await n.writeFiles(e);
		},
		async removePath(e) {
			return t?.(`preparation remove path: ${e.path}`), await n.removePath(e);
		}
	});
}
function formatCapturedOutput(e, t) {
	let n = truncateTail(t);
	return n.truncated ? `[${e} truncated: showing last ${n.outputLines} of ${n.totalLines} lines]
${n.output}` : n.output;
}
function formatCommand(e) {
	return function(e) {
		let t = e.replaceAll(/\s+/g, ` `).trim();
		return t.length <= 240 ? t : `${t.slice(0, 239)}…`;
	}(e);
}
const WINDOWS_DRIVE_ABSOLUTE_PATH_PATTERN = /^\/?[A-Za-z]:[\\/]/;
const WINDOWS_UNC_ABSOLUTE_PATH_PATTERN = /^\\\\[^\\]/;
function normalizeEsmImportSpecifier(e) {
	var t;
	if (e.startsWith(`file://`)) return e;
	let { path: n, suffix: r } = function(e) {
		let t = e.indexOf(`?`);
		let n = e.indexOf(`#`);
		let r = t === -1 ? n : n === -1 ? t : Math.min(t, n);
		return r === -1 ? {
			path: e,
			suffix: ``
		} : {
			path: e.slice(0, r),
			suffix: e.slice(r)
		};
	}(e);
	return t = n, WINDOWS_DRIVE_ABSOLUTE_PATH_PATTERN.test(t) || WINDOWS_UNC_ABSOLUTE_PATH_PATTERN.test(t) ? `${function(e) {
		let t = e.replaceAll(`\\`, `/`);
		return t.startsWith(`//`) ? new URL(`file:${t}`).href : (/^\/[A-Za-z]:\//.test(t) && (t = t.slice(1)), new URL(`file:///${t}`).href);
	}(n)}${r}` : e.replaceAll(`\\`, `/`);
}
const ESCAPE_REGEX_RE = /[-/\\^$*+?.()|[\]{}]/g;
const EITHER_SEPARATOR = `[\\\\/]`;
function escapeRegex(e) {
	return e.replace(ESCAPE_REGEX_RE, `\\$&`);
}
function exactRegex(e, t) {
	return RegExp(`^${escapeRegex(e)}$`, t);
}
function prefixRegex(e, t) {
	return RegExp(`^${escapeRegex(e)}`, t);
}
function pathSource(e) {
	return e.split(/[\\/]/).map(escapeRegex).join(EITHER_SEPARATOR);
}
function packageModulesRegex(e) {
	let t = `${EITHER_SEPARATOR}node_modules${EITHER_SEPARATOR}`;
	return RegExp(`^${pathSource(e)}(?!.*${t})${EITHER_SEPARATOR}`, process.platform === `win32` ? `i` : void 0);
}
function include(e) {
	return {
		kind: `include`,
		expr: e
	};
}
function exclude(e) {
	return {
		kind: `exclude`,
		expr: e
	};
}
function or(...e) {
	return {
		kind: `or`,
		args: e
	};
}
function not(e) {
	return {
		kind: `not`,
		expr: e
	};
}
function id(e) {
	return {
		kind: `id`,
		pattern: e,
		params: {}
	};
}
function importerId(e) {
	return {
		kind: `importerId`,
		pattern: e,
		params: {}
	};
}
function resolveIdFilter(e, t) {
	return t === void 0 ? { id: e } : [include({
		kind: `and`,
		args: [id(e), t]
	})];
}
const PSEUDO_PACKAGES = /* @__PURE__ */ new Set([
	`server-only`,
	`client-only`,
	`next/dist/compiled/server-only`,
	`next/dist/compiled/client-only`
]);
const PSEUDO_PACKAGE_ID_PREFIX = `\0eve-pseudo-package:`;
function createPseudoPackagePlugin() {
	return {
		name: `eve-pseudo-packages`,
		resolveId: {
			filter: { id: [...PSEUDO_PACKAGES].map((e) => exactRegex(e)) },
			handler: (e) => ({ id: `${PSEUDO_PACKAGE_ID_PREFIX}${e}` })
		},
		load: {
			filter: { id: prefixRegex(PSEUDO_PACKAGE_ID_PREFIX) },
			handler: () => ({
				code: ``,
				moduleType: `js`
			})
		}
	};
}
function normalizePath(e) {
	return e.replaceAll(`\\`, `/`);
}
function onVendoredDependencyLog(e, t, n) {
	e === `warn` && function(e) {
		let t = function(e) {
			if (typeof e != `object` || !e) return [];
			let t = Array.isArray(e.ids) ? e.ids : [];
			return [
				e.id,
				...t,
				e.loc?.file
			].filter((e) => typeof e == `string`);
		}(e);
		return t.length > 0 && t.every((e) => function(e) {
			return normalizePath(e).split(`/`).includes(`node_modules`);
		}(e) || function(e) {
			return function(e, t) {
				let n = normalizePath(e).split(`/`).filter(Boolean);
				return n.some((e, r) => t.every((e, t) => n[r + t] === e));
			}(e, [`dist`, `vendor`]);
		}(e));
	}(t) || n(e, t);
}
let rolldownPromise;
let rolldownParseAstPromise;
let rolldownUtilsPromise;
function loadRolldownUtils() {
	return rolldownUtilsPromise ??= import("../_eve-pruned-rolldown.mjs");
}
function inferRolldownParserLanguage(e) {
	return e.endsWith(`.tsx`) ? `tsx` : e.endsWith(`.jsx`) ? `jsx` : /\.[cm]?ts$/.test(e) ? `ts` : `js`;
}
async function parseWithRolldownAst(e, t) {
	let { parseAst: n } = await (rolldownParseAstPromise ??= import("../_eve-pruned-rolldown.mjs"));
	return n(t, {
		astType: `ts`,
		lang: inferRolldownParserLanguage(e),
		range: !0,
		sourceType: `module`
	}, e);
}
async function parseWithRolldownModule(e, t) {
	let { parseSync: n } = await loadRolldownUtils();
	return n(e, t, {
		lang: inferRolldownParserLanguage(e),
		sourceType: `module`
	});
}
async function hasEsmModuleSyntaxWithRolldown(e, t) {
	let { parseSync: n } = await loadRolldownUtils();
	return n(e, t, {
		lang: inferRolldownParserLanguage(e),
		sourceType: `unambiguous`
	}).module.hasModuleSyntax;
}
async function buildWithRolldown(e) {
	for (let t of e.resolve?.conditionNames ?? []) if (ROLLDOWN_STANDARD_CONDITION_NAMES.has(t)) throw Error(`Rolldown resolves the standard condition ${JSON.stringify(t)} per import edge; conditionNames may contain only eve-specific additions.`);
	let { build: t } = await (rolldownPromise ??= import("../_eve-pruned-rolldown.mjs"));
	return await t({
		checks: { bundlerTimings: !1 },
		onLog: onRolldownBuildLog,
		...e,
		plugins: [createPseudoPackagePlugin(), e.plugins],
		experimental: {
			...e.experimental,
			attachDebugInfo: `none`
		}
	});
}
function onRolldownBuildLog(e, t, n) {
	e === `warn` && t.code === `UNRESOLVED_IMPORT` ? n(e, t) : onVendoredDependencyLog(e, t, n);
}
const ROLLDOWN_STANDARD_CONDITION_NAMES = /* @__PURE__ */ new Set([
	`browser`,
	`default`,
	`import`,
	`node`,
	`require`
]);
const SINGLE_CHUNK_HINT_PREFIX = `Hint: eve bundles authored code into one file with codeSplitting: false, so extra chunks usually come from a dynamic import() edge, a plugin emitting an extra chunk, or a bundler chunk-splitting edge case.`;
async function buildSingleRolldownChunk(e, t) {
	let n = /* @__PURE__ */ new Map();
	let r = t.cwd ?? process.cwd();
	return function(e, t, n, r) {
		let i = e.output.filter((e) => e.type === `chunk`);
		let a = i[0];
		if (a === void 0) throw Error(`Expected one bundled ${t}, but Rolldown emitted no chunks.`);
		if (i.length !== 1) throw Error(function(e, t, n, r) {
			let i = function(e) {
				try {
					return realpathSync(e);
				} catch {
					return e;
				}
			}(n);
			let a = [`Expected one bundled ${e}, but Rolldown emitted ${t.length} chunks:`];
			for (let e of t.slice(0, 10)) a.push(formatChunkSummaryLine(e, n, i));
			t.length > 10 && a.push(`  - ... +${t.length - 10} more chunks`);
			let o = /* @__PURE__ */ new Set();
			let s = [];
			for (let e of t) if (!e.isEntry) for (let t of e.moduleIds) o.has(t) || (o.add(t), (!t.startsWith(`\0rolldown/`) || r.has(t)) && s.push(t));
			if (s.length > 0) {
				let e = function(e, t) {
					let n = /* @__PURE__ */ new Map();
					let r = /* @__PURE__ */ new Set();
					let i = [];
					for (let t of e) r.has(t) || r.size >= 2e3 || (r.add(t), i.push({
						id: t,
						depth: 0
					}));
					let enqueue = (e, t, a, o) => {
						r.has(t) || r.size >= 2e3 || (r.add(t), n.set(t, {
							from: e,
							kind: a
						}), i.push({
							id: t,
							depth: o
						}));
					};
					for (let e = 0; e < i.length; e += 1) {
						let n = i[e];
						if (n === void 0 || n.depth >= 32) continue;
						let r = t.get(n.id);
						if (r === void 0) continue;
						let a = n.depth + 1;
						for (let e of r.importedIds) enqueue(n.id, e, `static`, a);
						for (let e of r.dynamicallyImportedIds) enqueue(n.id, e, `dynamic`, a);
					}
					return n;
				}(function(e, t, n) {
					let r = /* @__PURE__ */ new Set();
					for (let t of e) t.isEntry && t.facadeModuleId !== null && r.add(t.facadeModuleId);
					for (let [e, t] of n) t.isEntry && r.add(e);
					let i = [...r].filter((e) => !t.has(e));
					return i.length > 0 ? i : [...r];
				}(t, o, r), r);
				a.push(`Non-entry chunk module importers:`);
				for (let t of s.slice(0, 10)) {
					a.push(`  - ${formatModuleId(t, n, i)}`);
					let o = directImporterEdges(r.get(t));
					if (o.length === 0) a.push(`    (no recorded importers)`);
					else {
						for (let r of o.slice(0, 5)) a.push(`    ${formatImporterChain(t, r, e, n, i)}`);
						o.length > 5 && a.push(`    ... +${o.length - 5} more importers`);
					}
				}
				s.length > 10 && a.push(`  - ... +${s.length - 10} more non-entry modules`), a.push(`${SINGLE_CHUNK_HINT_PREFIX} Check the non-entry modules and import() edges listed above.`);
			} else a.push(`${SINGLE_CHUNK_HINT_PREFIX} Check the extra entry chunks listed above.`);
			return a.join(`
`);
		}(t, i, n, r));
		return a;
	}(await buildWithRolldown({
		...t,
		plugins: [t.plugins, function(e) {
			return {
				name: `eve-single-chunk-module-graph`,
				generateBundle: {
					order: `post`,
					handler(t, n) {
						let r = 0;
						for (let e of Object.values(n)) if (e.type === `chunk` && ++r > 1) break;
						if (!(r <= 1)) for (let t of this.getModuleIds()) {
							let n = this.getModuleInfo(t);
							n !== null && e.set(t, {
								importedIds: [...n.importedIds],
								dynamicallyImportedIds: [...n.dynamicallyImportedIds],
								importers: [...n.importers],
								dynamicImporters: [...n.dynamicImporters],
								isEntry: n.isEntry
							});
						}
					}
				}
			};
		}(n)],
		write: !1,
		output: {
			...t.output,
			codeSplitting: !1
		}
	}), e, r, n);
}
function formatModuleId(e, t, n) {
	if (e.includes(`\0`)) return e.replaceAll(`\0`, `\\0`);
	if (!isAbsolute(e)) return e;
	let r = relative(t, e);
	let i = n === t ? r : relative(n, e);
	let a = i.length < r.length ? i : r;
	return a.length === 0 ? `.` : a.replaceAll(`\\`, `/`);
}
function formatChunkSummaryLine(e, t, n) {
	let r = e.isEntry ? `entry` : `non-entry`;
	let i;
	if (e.moduleIds.length === 0) i = e.facadeModuleId === null ? `(no modules)` : `(no inlined modules; facade for ${formatModuleId(e.facadeModuleId, t, n)})`;
	else {
		let r = e.moduleIds.slice(0, 8).map((e) => formatModuleId(e, t, n));
		let a = e.moduleIds.length - r.length;
		i = a > 0 ? `${r.join(`, `)}, +${a} more` : r.join(`, `);
	}
	return `  - ${e.fileName} (${r}): ${i}`;
}
function directImporterEdges(e) {
	if (e === void 0) return [];
	let t = [];
	for (let n of new Set(e.importers)) t.push({
		from: n,
		kind: `static`
	});
	for (let n of new Set(e.dynamicImporters)) t.push({
		from: n,
		kind: `dynamic`
	});
	return t;
}
function formatEdgeArrow(e) {
	return e === `dynamic` ? ` --import()--> ` : ` -> `;
}
function formatImporterChain(e, t, n, r, i) {
	let a = [
		formatModuleId(e, r, i),
		formatEdgeArrow(t.kind),
		formatModuleId(t.from, r, i)
	];
	let o = /* @__PURE__ */ new Set([t.from]);
	let s = t.from;
	for (let e = 0; e < 32; e += 1) {
		let e = n.get(s);
		if (e === void 0 || o.has(e.from)) break;
		o.add(e.from), a.push(formatEdgeArrow(e.kind), formatModuleId(e.from, r, i)), s = e.from;
	}
	return a.reverse(), a.join(``);
}
const MOUNT_QUERY = `?eve-mount=`;
const MOUNT_BIND_PREFIX = `\0eve-mount-bind:`;
const MOUNT_BIND_SUFFIX = `.mjs`;
const EXTENSION_DECLARATION_BASENAME = /^extension\.[cm]?[jt]sx?$/;
function canonicalizePath(e) {
	try {
		return realpathSync(e);
	} catch {
		return resolve(e);
	}
}
function within(e, t) {
	return e === t || e.startsWith(`${t}${sep}`);
}
function isExtensionModule(e, t) {
	return within(e, t) || within(e, join(dirname(t), `_chunks`));
}
function parseExtensionMountId(e) {
	let t = e.indexOf(`?`);
	if (t < 0) return {
		filePath: e,
		mountId: void 0
	};
	let n = e.indexOf(`#`, t);
	let r = n < 0 ? e.slice(t + 1) : e.slice(t + 1, n);
	let i = MOUNT_QUERY.slice(1);
	for (let n of r.split(`&`)) if (n.startsWith(i)) return {
		filePath: e.slice(0, t),
		mountId: decodeURIComponent(n.slice(i.length))
	};
	return {
		filePath: e,
		mountId: void 0
	};
}
function tagExtensionMountId(e, t) {
	return `${e}${MOUNT_QUERY}${encodeURIComponent(t)}`;
}
function resolveExtensionMountForId(e, t, n) {
	let { filePath: r, mountId: i } = parseExtensionMountId(e);
	let a = i === void 0 ? n : t?.find((e) => e.mountId === i);
	return a !== void 0 && isExtensionModule(canonicalizePath(r), canonicalizePath(a.sourceRoot)) ? a : void 0;
}
function extensionModuleType(e) {
	let t = e.slice(e.lastIndexOf(`.`) + 1);
	return t === `json` ? `json` : t === `tsx` ? `tsx` : t === `jsx` ? `jsx` : t === `ts` || t === `mts` || t === `cts` ? `ts` : `js`;
}
function lookupStaticImport(e, t, n) {
	for (let r of e.module.staticImports) for (let e of r.entries) if (!(e.isType || e.localName.value !== t)) {
		if (n !== void 0) {
			if (e.importName.kind === `NamespaceObject`) return {
				source: r.moduleRequest.value,
				importedName: n
			};
		} else {
			if (e.importName.kind === `Default`) return {
				source: r.moduleRequest.value,
				importedName: `default`
			};
			if (e.importName.kind === `Name` && e.importName.name !== null) return {
				source: r.moduleRequest.value,
				importedName: e.importName.name
			};
		}
	}
}
function findReexportedBindingOrigin(e, t) {
	for (let n of e.module.staticExports) for (let r of n.entries) {
		if (r.isType || !(r.exportName.kind === `Default` ? t === "default" : r.exportName.kind === `Name` && r.exportName.name === t)) continue;
		if (r.moduleRequest !== null) return r.importName.kind === `Name` && r.importName.name !== null ? {
			source: r.moduleRequest.value,
			importedName: r.importName.name
		} : void 0;
		if (r.exportName.kind !== `Default`) return;
		if (r.localName.name !== null) return lookupStaticImport(e, r.localName.name);
		if (e.module.staticImports.length === 0) return;
		let n = e.program.body.find((e) => e.type === `ExportDefaultDeclaration`)?.declaration;
		if (n === void 0) return;
		let i = n;
		for (; i.type === `ParenthesizedExpression` || i.type === `TSAsExpression` || i.type === `TSSatisfiesExpression` || i.type === `TSNonNullExpression` || i.type === `TSTypeAssertion`;) i = i.expression;
		return i.type === `Identifier` ? lookupStaticImport(e, i.name) : i.type === `MemberExpression` && !i.computed && i.object.type === `Identifier` && i.property.type === `Identifier` ? lookupStaticImport(e, i.object.name, i.property.name) : void 0;
	}
}
function isRelativeOrPathSpecifier(e) {
	return e.startsWith(`.`) || e.startsWith(`/`) || e.startsWith(`file:`);
}
function collectExtensionBundleSpecifiers(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) {
		n.specifier !== void 0 && n.specifier.length > 0 && !isRelativeOrPathSpecifier(n.specifier) ? t.add(n.specifier) : n.packageName !== void 0 && n.packageName.length > 0 && n.packageName !== "eve" && t.add(n.packageName);
		let e = n.programmaticImport?.specifier;
		e !== void 0 && e.length > 0 && !isRelativeOrPathSpecifier(e) && t.add(e);
	}
	return t;
}
function matchesExtensionSpecifier(e, t) {
	if (e === void 0 || e.size === 0) return !1;
	if (e.has(t)) return !0;
	for (let n of e) if (t.startsWith(`${n}/`)) return !0;
	return !1;
}
function createExtensionMountPlugin(e, t = /* @__PURE__ */ new Map(), n = {}) {
	if (e.length === 0) return null;
	let r = n.bindHandles === !0;
	let i = /* @__PURE__ */ new Map();
	let canonical = (e) => {
		let t = i.get(e);
		return t === void 0 && (t = canonicalizePath(e), i.set(e, t)), t;
	};
	let a = e.map((e) => ({
		...e,
		bundleSpecifiers: collectExtensionBundleSpecifiers([e]),
		root: canonical(e.sourceRoot)
	}));
	let o = /* @__PURE__ */ new Map();
	for (let e of a) {
		if (e.mountSourcePath === void 0 || e.programmaticImport !== void 0) continue;
		let t = canonical(resolve(e.mountSourcePath));
		o.set(t, [...o.get(t) ?? [], e]);
	}
	let s = new Map(a.map((e) => [e.mountId, e]));
	let c = new Map([...t].map(([e, t]) => [canonical(e), s.get(t)]));
	let l = /* @__PURE__ */ new Set();
	let u = /* @__PURE__ */ new Map();
	let resolveHandleFiles = (e, t) => {
		let n = u.get(e);
		return n === void 0 && (n = (async () => {
			let n = /* @__PURE__ */ new Set();
			let r;
			try {
				r = readdirSync(e);
			} catch {
				return n;
			}
			let i = r.filter((e) => EXTENSION_DECLARATION_BASENAME.test(e)).sort();
			for (let r of i) {
				let i = /* @__PURE__ */ new Set();
				let a = canonical(join(e, r));
				let o = `default`;
				for (; !i.has(`${a}\0${o}`);) {
					i.add(`${a}\0${o}`), n.add(a);
					let r;
					try {
						r = readFileSync(a, `utf8`);
					} catch {
						break;
					}
					let s = await parseWithRolldownModule(a, r);
					if (s.errors.length > 0) break;
					let c = findReexportedBindingOrigin(s, o);
					if (c === void 0) break;
					let l = await t(c.source, a);
					if (l === null || l.external || l.id.startsWith(`\0`)) break;
					let u = canonical(l.id);
					if (!isExtensionModule(u, e)) break;
					a = u, o = c.importedName;
				}
			}
			return n;
		})(), u.set(e, n)), n;
	};
	return {
		name: `eve-extension-mount`,
		async resolveId(e, t, n) {
			if (e === `eve/context` || e.startsWith(`\0`)) return;
			let i = t?.startsWith(MOUNT_BIND_PREFIX) === !0;
			let { filePath: u, mountId: d } = parseExtensionMountId(e);
			let f = t === void 0 ? void 0 : parseExtensionMountId(t);
			let p = f?.mountId;
			let m = f?.filePath;
			let h = m === void 0 || m.startsWith(`\0`) ? void 0 : canonical(m);
			let g = h === void 0 ? [] : o.get(h) ?? [];
			let _ = g.length === 1 ? g[0] : g.find((e) => p !== void 0 && e.mountId.startsWith(`${p}/`));
			let v = _ !== void 0 && (u === _.specifier || u === _.programmaticImport?.specifier) ? _ : void 0;
			let y = h === void 0 ? void 0 : c.get(h);
			let b = d ?? v?.mountId ?? p ?? _?.mountId ?? y?.mountId;
			let x = b === void 0 ? void 0 : s.get(b);
			if (b !== void 0 && x === void 0) throw Error(`Unknown extension mount "${b}".`);
			let S = x !== void 0 && h !== void 0 && !isExtensionModule(h, x.root) && c.get(h) === x;
			let C = x !== void 0 && (u === x.specifier || u === x.programmaticImport?.specifier) ? x : void 0;
			let w = await this.resolve(C?.programmaticImport?.entryPath ?? u, i ? void 0 : m, {
				skipSelf: !0,
				kind: C !== void 0 || i ? `import-statement` : n.kind,
				attributes: n.attributes
			});
			if (w === null || w.id.startsWith(`\0`)) return w;
			if (w.external) {
				if (C !== void 0) throw Error(`Extension export "${u}" for mount "${b}" was externalized; it must be bundled to isolate its configuration.`);
				let e = a.find((e) => matchesExtensionSpecifier(e.bundleSpecifiers, u));
				if (e !== void 0) throw Error(`Extension export "${u}" for mount "${e.mountId}" was externalized; it must be bundled to isolate its configuration.`);
				return w;
			}
			if (!/\.(?:[cm]?[jt]sx?|json)$/.test(w.id)) return w;
			let T = canonical(w.id);
			let E = i || g.length > 0 || p !== void 0 && h !== void 0 && l.has(h);
			let isHandleFile = async (e, t) => dirname(e) === t && EXTENSION_DECLARATION_BASENAME.test(basename(e)) ? !0 : (await resolveHandleFiles(t, (e, t) => this.resolve(e, t, {
				skipSelf: !0,
				kind: `import-statement`
			}))).has(e);
			let tagTarget = async (e, t, n) => {
				if (t && l.add(T), r && !E && (t || await isHandleFile(T, e.root)) && !(p === e.mountId && h !== void 0 && await isHandleFile(h, e.root))) return { id: `${MOUNT_BIND_PREFIX}${encodeURIComponent(e.mountId)}:${T}${MOUNT_BIND_SUFFIX}` };
				let i = tagExtensionMountId(T, e.mountId);
				return n ? {
					id: i,
					moduleSideEffects: `no-treeshake`
				} : { id: i };
			};
			if (x !== void 0 && (C !== void 0 || i && l.has(T) || !S && isExtensionModule(T, x.root))) return await tagTarget(x, C !== void 0, !1);
			if (S) return w;
			if (x === void 0 && (t === void 0 || t.startsWith(`\0`))) return;
			let D = o.has(T);
			let O = a.filter((e) => isExtensionModule(T, e.root));
			if (x !== void 0) {
				let e = O.filter((e) => x.mountId.startsWith(`${e.mountId}/`)).sort((e, t) => t.mountId.length - e.mountId.length)[0] ?? (O.length === 1 ? O[0] : void 0);
				return e === void 0 ? i || D ? {
					id: T,
					moduleSideEffects: `no-treeshake`
				} : w : await tagTarget(e, !1, i || D);
			}
			let k = O.filter((e) => !a.some((t) => e.mountId.startsWith(`${t.mountId}/`)));
			let A = k.length > 0 ? k : O;
			if (A.length > 1) throw Error(`Import "${e}" from "${t}" refers to multiple extension mounts (${A.map((e) => e.mountId).join(`, `)}). Import it from an owned mount or contribution instead.`);
			return A.length === 1 ? await tagTarget(A[0], !1, !1) : D ? {
				id: T,
				moduleSideEffects: `no-treeshake`
			} : void 0;
		},
		load: {
			filter: { id: r ? [new RegExp(escapeRegex(MOUNT_QUERY)), prefixRegex(MOUNT_BIND_PREFIX)] : new RegExp(escapeRegex(MOUNT_QUERY)) },
			async handler(e) {
				if (r && e.startsWith(MOUNT_BIND_PREFIX) && e.endsWith(MOUNT_BIND_SUFFIX)) {
					let t = e.slice(16, -4);
					let n = t.indexOf(`:`);
					if (n < 0) return;
					let r = decodeURIComponent(t.slice(0, n));
					let i = t.slice(n + 1);
					let o = s.get(r);
					if (o === void 0) return;
					let c = a.filter((e) => e.mountId === o.mountId || o.mountId.startsWith(`${e.mountId}/`)).sort((e, t) => e.mountId.length - t.mountId.length);
					let l = [];
					for (let [e, t] of c.entries()) t.programmaticImport === void 0 ? t.mountSourcePath !== void 0 && l.push(`import ${JSON.stringify(tagExtensionMountId(t.mountSourcePath, t.mountId))};`) : l.push(`import * as __eveMount_${e} from ${JSON.stringify(tagExtensionMountId(t.programmaticImport.specifier, t.mountId))};`, `__eveMount_${e}.default(${JSON.stringify(t.programmaticImport.config)});`);
					let u = tagExtensionMountId(i, r);
					let d = await this.load({ id: u });
					let f = JSON.stringify(u);
					return l.push(`export * from ${f};`), (d.exports.includes(`default`) || d.inputFormat !== `es`) && l.push(`export { default } from ${f};`), {
						code: `${l.join(`
`)}
`,
						moduleSideEffects: `no-treeshake`,
						moduleType: `js`
					};
				}
				let { filePath: t, mountId: n } = parseExtensionMountId(e);
				if (n !== void 0 && /\.(?:[cm]?[jt]sx?|json)$/.test(t)) return {
					code: readFileSync(t, `utf8`),
					moduleType: extensionModuleType(t)
				};
			}
		}
	};
}
const createCompiledSubagentNodeId = (e, t) => e === "__root__" ? t : `${e}::${t}`;
function authoredModuleConditions(e = process.execArgv, t = process.env.NODE_OPTIONS ?? ``) {
	let { values: n } = parseArgs({
		args: [...function(e) {
			let t = [];
			let n = ``;
			let r = !1;
			for (let i = 0; i < e.length; i++) {
				let a = e[i];
				a === `\\` && r && i + 1 < e.length ? n += e[++i] : a === `"` ? r = !r : /\s/.test(a) && !r ? (n.length > 0 && t.push(n), n = ``) : n += a;
			}
			return n.length > 0 && t.push(n), t;
		}(t), ...e],
		allowPositionals: !0,
		strict: !1,
		options: { conditions: {
			type: `string`,
			multiple: !0,
			short: `C`
		} }
	});
	return [.../* @__PURE__ */ new Set([`eve-source`, ...n.conditions ?? []])].filter((e) => typeof e == `string` && !ROLLDOWN_STANDARD_CONDITION_NAMES.has(e));
}
const NODE_MODULES_SEGMENT = `/node_modules/`;
function installedDependencyClosure(e, t) {
	let n = t?.includeOptional ?? !0;
	let r = [];
	let i = /* @__PURE__ */ new Set();
	let a = e.map(toCanonicalPath$2);
	for (let e = a.pop(); e !== void 0; e = a.pop()) {
		if (i.has(e)) continue;
		i.add(e);
		let t = readPackageManifest(e, n);
		r.push({
			name: t.name,
			root: e
		});
		for (let n of t.dependencies) {
			let t = findInstalledDependencyRoot(n, e);
			t === void 0 ? r.push({
				name: n,
				root: ``
			}) : a.push(t);
		}
	}
	return r;
}
function createInstalledPackageScope(e) {
	let t;
	let roots = () => t ??= new Set(installedDependencyClosure(e).map((e) => e.root).filter((e) => e !== ``));
	let n = /* @__PURE__ */ new Map();
	return {
		includes(t) {
			if (e.length === 0) return !1;
			let r = dirname(toCanonicalPath$2(t));
			let i = n.get(r);
			if (i === void 0) {
				let e = installedPackageRoot(t);
				i = e !== void 0 && roots().has(e), n.set(r, i);
			}
			return i;
		},
		nodeModulesDirectories() {
			let e = /* @__PURE__ */ new Set();
			for (let t of roots()) {
				let n = t.replaceAll(`\\`, `/`);
				let r = n.lastIndexOf(NODE_MODULES_SEGMENT);
				r !== -1 && e.add(n.slice(r + 14));
			}
			return [...e];
		},
		rootsOutsideNodeModules() {
			return [...roots()].filter((e) => !e.replaceAll(`\\`, `/`).includes(NODE_MODULES_SEGMENT));
		}
	};
}
function installedPackageRoot(e) {
	let t = dirname(toCanonicalPath$2(e));
	for (;;) {
		if (readPackageManifest(t).name !== void 0) return t;
		let e = dirname(t);
		if (e === t) return;
		t = e;
	}
}
function readPackageManifest(e, t = !0) {
	try {
		let n = JSON.parse(readFileSync(join(e, `package.json`), `utf8`));
		let r = [
			...objectKeys(n.dependencies),
			...t ? objectKeys(n.optionalDependencies) : [],
			...peerDependencyNames(n, t)
		];
		return {
			name: typeof n.name == `string` ? n.name : void 0,
			dependencies: [...new Set(r)]
		};
	} catch {
		return {
			name: void 0,
			dependencies: []
		};
	}
}
function objectKeys(e) {
	return typeof e == `object` && e ? Object.keys(e) : [];
}
function peerDependencyNames(e, t) {
	let n = objectKeys(e.peerDependencies);
	if (t) return n;
	let r = e.peerDependenciesMeta !== null && typeof e.peerDependenciesMeta == `object` ? e.peerDependenciesMeta : void 0;
	return r === void 0 ? n : n.filter((e) => {
		let t = r[e];
		return !(typeof t == `object` && t && t.optional === !0);
	});
}
function findInstalledDependencyRoot(e, t) {
	let n = (createRequire(join(t, `package.json`)).resolve.paths(e) ?? []).map((t) => join(t, e, `package.json`)).find(existsSync);
	return n === void 0 ? void 0 : toCanonicalPath$2(dirname(n));
}
function toCanonicalPath$2(e) {
	try {
		return realpathSync.native(e);
	} catch {
		return resolve(e);
	}
}
function isPathInsideOrEqual(e, t) {
	let n = relative(resolve(t), resolve(e));
	return n === `` || n !== `..` && !n.startsWith(`..${sep}`) && !isAbsolute(n);
}
const RESOLVE_EXTENSIONS = [
	`.ts`,
	`.tsx`,
	`.mts`,
	`.cts`,
	`.js`,
	`.jsx`,
	`.mjs`,
	`.cjs`,
	`.json`
];
const VIRTUAL_CJS_EXTERNAL_PREFIX = `\0eve-cjs-external:`;
const VIRTUAL_CJS_EXTERNAL_RAW_PREFIX = `\0eve-cjs-external-raw:`;
const VIRTUAL_CJS_EXTERNAL_SUFFIX = `.proxy`;
const commonJsExternalProxyLoadHook = {
	filter: { id: [prefixRegex(VIRTUAL_CJS_EXTERNAL_PREFIX), prefixRegex(VIRTUAL_CJS_EXTERNAL_RAW_PREFIX)] },
	handler(e) {
		if (e.endsWith(VIRTUAL_CJS_EXTERNAL_SUFFIX)) {
			if (e.startsWith(VIRTUAL_CJS_EXTERNAL_PREFIX)) {
				let t = e.slice(18, -6);
				let n = `${VIRTUAL_CJS_EXTERNAL_RAW_PREFIX}${t}${VIRTUAL_CJS_EXTERNAL_SUFFIX}`;
				return {
					code: `import d from ${JSON.stringify(t)}; export default d; export * from ${JSON.stringify(n)}; export * from ${JSON.stringify(t)};`,
					moduleType: `js`
				};
			}
			if (e.startsWith(VIRTUAL_CJS_EXTERNAL_RAW_PREFIX)) {
				let t = e.slice(22, -6);
				return {
					code: `import d from ${JSON.stringify(t)}; module.exports = d;`,
					moduleType: `js`
				};
			}
		}
	}
};
function resolveCommonJsExternalProxyEdge(e, t) {
	if (e.startsWith(VIRTUAL_CJS_EXTERNAL_RAW_PREFIX)) return { id: e };
	if (t?.startsWith(VIRTUAL_CJS_EXTERNAL_PREFIX) === !0 || t?.startsWith(VIRTUAL_CJS_EXTERNAL_RAW_PREFIX) === !0) return {
		external: !0,
		id: e
	};
}
function createRuntimeLoaderPackageBoundaryPlugin(e) {
	let t = toCanonicalPath$1(e.packageRoot);
	let n = [.../* @__PURE__ */ new Set([t, ...(e.ownedPackageRoots ?? []).map(toCanonicalPath$1)])];
	let r = /* @__PURE__ */ new Map();
	let i = /* @__PURE__ */ new Map();
	return {
		name: `eve-runtime-loader-package-boundary`,
		buildStart() {
			r.clear(), i.clear();
		},
		async resolveId(a, o, s) {
			var c;
			let l = resolveCommonJsExternalProxyEdge(a, o);
			if (l !== void 0) return l;
			if (!isPackageImport(a) || matchesExtensionSpecifier(e.extensionSpecifiers, a)) return;
			if (isFrameworkRuntimeImport(a, o)) return {
				external: !0,
				id: toExternalModuleId(a === `eve` || a.startsWith(`eve/`) ? normalizeEsmImportSpecifier(resolvePackageDependencyPath(a)) : resolveFrameworkRuntimeImport(a), s.kind)
			};
			if (a.startsWith(`#`)) {
				let t = resolvePackageImport(a, o, e.packageRoot);
				if (t !== void 0) return isFrameworkPackagePath(t) ? {
					external: !0,
					id: toExternalModuleId(normalizeEsmImportSpecifier(t), s.kind)
				} : { id: t };
			}
			let u = await resolveConfiguredExternalModule.call(this, {
				externalDependencies: e.externalDependencies,
				importer: o,
				kind: s.kind,
				packageRoot: e.packageRoot,
				source: a
			});
			if (u !== void 0) {
				let e = resolveExistingExternalFilePath(u.resolvedId) ?? u.resolvedId;
				return await resolveExternalWithCommonJsInterop(toExternalModuleId(normalizeEsmImportSpecifier(e), s.kind), e, s, r);
			}
			if (o === void 0 || o.startsWith(`\0`)) return;
			let d = resolve(o);
			let f = await this.resolve(a, o, {
				kind: s.kind,
				skipSelf: !0
			});
			if (isOwnedByPackageRoot(toCanonicalPath$1(d), t)) {
				if (f === null || typeof f.id != `string`) throw Error(`Cannot resolve package "${a}" imported from "${d}". Install it with your package manager (e.g. \`pnpm install\`); a running \`eve dev\` retries on the next rebuild.`);
				return isNodeModulesPath$1(f.id) ? await resolveExternalWithCommonJsInterop(a, f.id, s, r) : void 0;
			}
			if (f === null || f.external || typeof f.id != `string` || f.id.startsWith(`\0`)) return;
			let p = (c = f.id, isAbsolute(c) ? toCanonicalPath$1(c) : c);
			if (isNodeModulesPath$1(p) && !isFrameworkPackagePath(p) && !n.some((e) => isOwnedByPackageRoot(p, e)) && function(e, t) {
				if (e.endsWith(`.mjs`)) return !0;
				if (!e.endsWith(`.js`)) return !1;
				let n = nearestPackageRoot(e);
				if (n === void 0) return !1;
				let r = t.get(n);
				if (r !== void 0) return r;
				let i = readPackageJson(n)?.type === `module`;
				return t.set(n, i), i;
			}(p, i)) return {
				external: !0,
				id: toExternalModuleId(normalizeEsmImportSpecifier(p), s.kind)
			};
		},
		load: commonJsExternalProxyLoadHook
	};
}
async function resolveConfiguredExternalModule(e) {
	let t = resolveConfiguredExternalDependency(e.source, e.externalDependencies);
	if (t === void 0) return;
	let n = await this.resolve(e.source, e.importer, {
		kind: e.kind,
		skipSelf: !0
	});
	if (n === null && (n = await this.resolve(e.source, join(e.packageRoot, `package.json`), {
		kind: e.kind,
		skipSelf: !0
	})), n === null || typeof n.id != `string`) throw Error(`Cannot resolve external package "${e.source}".`);
	return {
		packageName: t,
		resolvedId: n.id
	};
}
function normalizeExternalDependencies(e = []) {
	return [...new Set(e)].sort();
}
function resolveConfiguredExternalDependency(e, t) {
	return t.find((t) => e === t || e.startsWith(`${t}/`));
}
function readPackageJson(e) {
	try {
		return JSON.parse(readFileSync(join(e, `package.json`), `utf8`));
	} catch {}
}
function nearestPackageRoot(e) {
	if (!isAbsolute(e)) return;
	let t = dirname(toCanonicalPath$1(e));
	for (; basename(t) !== `node_modules`;) {
		if (existsSync(join(t, `package.json`))) return t;
		let e = dirname(t);
		if (e === t) return;
		t = e;
	}
}
async function resolveExternalWithCommonJsInterop(e, t, n, r) {
	return n.kind === `import-statement` && await isCommonJsModuleFile(t, r) ? { id: `${VIRTUAL_CJS_EXTERNAL_PREFIX}${e}${VIRTUAL_CJS_EXTERNAL_SUFFIX}` } : {
		external: !0,
		id: e
	};
}
async function isCommonJsModuleFile(e, t) {
	let n = stripPathQuery(e);
	let r = t.get(n);
	if (r !== void 0) return r;
	let i = await detectCommonJsModuleFile(n);
	return t.set(n, i), i;
}
async function detectCommonJsModuleFile(e) {
	let t = extname(e).toLowerCase();
	if (t === `.cjs` || t === `.cts`) return !0;
	if (t === `.mjs` || t === `.mts` || t === `.json` || t === `.wasm` || t === `.node`) return !1;
	let n = function(e) {
		let t = nearestPackageRoot(e);
		if (t === void 0) return;
		let n = readPackageJson(t)?.type;
		return n === `module` || n === `commonjs` ? n : void 0;
	}(e);
	if (n === `module`) return !1;
	if (n === `commonjs`) return !0;
	let r;
	try {
		r = readFileSync(e, `utf8`);
	} catch {
		return !1;
	}
	return !await hasEsmModuleSyntaxWithRolldown(e, r);
}
function stripPathQuery(e) {
	return existsSync(e) ? e : e.split(/[?#]/u, 1)[0] ?? e;
}
function resolvePackageImport(e, t, n) {
	let r = t === void 0 || t.startsWith(`\0`) ? n : nearestPackageRoot(t) ?? n;
	try {
		let t = createRequire(join(r, `package.json`)).resolve(e);
		return isPathInsideOrEqual(toCanonicalPath$1(t), toCanonicalPath$1(r)) ? t : void 0;
	} catch {}
}
let canonicalFrameworkPackageRoot;
function isFrameworkPackagePath(e) {
	return canonicalFrameworkPackageRoot ??= toCanonicalPath$1(resolvePackageRoot()), nearestPackageRoot(e) === canonicalFrameworkPackageRoot;
}
function isOwnedByPackageRoot(e, t) {
	return isAbsolute(e) && isPathInsideOrEqual(e, t) && !isNodeModulesPath$1(`/${relative(t, e)}`);
}
function toExternalModuleId(e, t) {
	return t === `require-call` && e.startsWith(`file:`) ? fileURLToPath(e) : e;
}
function resolveExistingExternalFilePath(e) {
	if (existsSync(e)) return e;
	for (let t of RESOLVE_EXTENSIONS) {
		let n = `${e}${t}`;
		if (existsSync(n)) return n;
	}
}
function isPackageImport(e) {
	return isPathImport(e) || /^(?:node|data|file):/.test(e) ? !1 : !e.startsWith(`@/`);
}
function isPathImport(e) {
	return e.startsWith(`.`) || e.startsWith(`/`) || /^[A-Za-z]:[\\/]/.test(e);
}
const SELF_MODIFICATION_MOUNT_SPECIFIERS = /* @__PURE__ */ new Set([
	`eve/self-modification`,
	`eve/extensions/self-modification/local`,
	`eve/extensions/self-modification/remote`
]);
function isFrameworkRuntimeImport(e, t) {
	return SELF_MODIFICATION_MOUNT_SPECIFIERS.has(e) ? !1 : e === `eve` || e.startsWith(`eve/`) ? !0 : e === `workflow` || e.startsWith(`workflow/`) || e.startsWith(`@workflow/`) ? t === void 0 || !isNodeModulesPath$1(t) : !1;
}
function resolveFrameworkRuntimeImport(e) {
	return e === `eve` || e.startsWith(`eve/`) ? e : normalizeEsmImportSpecifier(resolveWorkflowModulePath(e));
}
function isNodeModulesPath$1(e) {
	return e.replaceAll(`\\`, `/`).includes(`/node_modules/`);
}
function isAuthoredSourcePath(e) {
	return isAbsolute(e) && !isNodeModulesPath$1(e);
}
function resolveAuthoredPackageRoot(e) {
	let t = findAuthoredPackageRoot(dirname(e));
	if (t === void 0) throw Error(`Failed to resolve the authored package root for "${e}".`);
	return t;
}
function findAuthoredPackageRoot(e) {
	let t = e;
	for (;;) {
		if (existsSync(join(t, `package.json`))) return realpathSync(t);
		let e = dirname(t);
		if (e === t) return;
		t = e;
	}
}
function toCanonicalPath$1(e) {
	try {
		return realpathSync.native(e);
	} catch {
		return resolve(e);
	}
}
const AUTHORED_ASSET_CODE_EXTENSIONS = [
	`.ts`,
	`.tsx`,
	`.mts`,
	`.cts`,
	`.js`,
	`.jsx`,
	`.mjs`,
	`.cjs`,
	`.json`
];
const RESOLVE_FILTER = /^(?:\.|\/|[A-Za-z]:[\\/])/;
function createAuthoredAssetImportPlugin(e) {
	let t = toCanonicalPath(e.packageRoot);
	let n = [
		/\?raw$/,
		/[?&]attributes=/,
		new RegExp(String.raw`\.(?!(?:${AUTHORED_ASSET_CODE_EXTENSIONS.map((e) => e.slice(1)).join(`|`)}|node)(?:[?#]|$))[^./?#]*(?:[?#].*)?$`)
	];
	let handles = (t) => e.authoredSourceOnly !== !0 || isAuthoredSourcePath(t) || e.handlesInstalledModule?.(t) === !0;
	let r = /* @__PURE__ */ new Set();
	return {
		name: `eve-authored-asset-import`,
		options(e) {
			return {
				...e,
				experimental: {
					...e.experimental,
					importAttributes: !0
				}
			};
		},
		resolveId: {
			filter: resolveIdFilter(RESOLVE_FILTER, e.importerFilter),
			handler(e, n, { attributes: i, importerRawId: a }) {
				let o = a ?? n;
				if (!isPotentialAuthoredAssetImport(e, i) || o === void 0 || o.startsWith(`\0`) || !handles(o)) return;
				let { path: s, suffix: c } = splitImportSuffix(e);
				let l = isAbsolute(s) ? s : resolve(dirname(o), s);
				if (!function(e) {
					try {
						return statSync(e).isFile();
					} catch {
						return !1;
					}
				}(l)) return;
				let u = toCanonicalPath(l);
				let d = findAuthoredPackageRoot(dirname(toCanonicalPath(o))) ?? t;
				if (!isPathInsideOrEqual(u, t) && !isPathInsideOrEqual(u, d)) throw Error(`Authored asset import "${e}" from "${o}" resolves outside package root "${d}".`);
				let f = `${u}${c}`;
				return r.add(f), f;
			}
		},
		load: {
			filter: { id: n },
			async handler(e, { attributes: t, rawId: n }) {
				let { path: i, suffix: a } = splitImportSuffix(n);
				let o = assetImportType(t);
				if (o === `bytes` || !isPotentialAuthoredAssetImport(n, t) || !(r.has(n) || handles(i))) return;
				if (o === `text` || a === `?raw`) {
					let e = await readAssetText(i);
					return e === void 0 ? void 0 : {
						code: `export default ${JSON.stringify(e)};`,
						moduleType: `js`
					};
				}
				let s = await readAssetDataUrl(i);
				if (s !== void 0) return {
					code: `export default ${JSON.stringify(s)};`,
					moduleType: `js`
				};
			}
		}
	};
}
function toCanonicalPath(e) {
	let t = resolve(e);
	try {
		return realpathSync.native(t);
	} catch {
		return t;
	}
}
async function readAssetText(e) {
	try {
		return await readFile(e, `utf8`);
	} catch (e) {
		if (isPathNotFoundError$1(e)) return;
		throw e;
	}
}
function assetImportType(e) {
	return e.type === `text` || e.type === `bytes` ? e.type : void 0;
}
function isPotentialAuthoredAssetImport(e, t) {
	if (e.startsWith(`\0`) || e.startsWith(`node:`) || e.startsWith(`data:`) || e.startsWith(`file:`)) return !1;
	let { path: n, suffix: r } = splitImportSuffix(e);
	if (!n.startsWith(`.`) && !n.startsWith(`/`) && !/^[A-Za-z]:[\\/]/.test(n)) return !1;
	if (r === `?raw` || assetImportType(t) !== void 0) return !0;
	let i = extname(n);
	return i.length > 0 && i !== `.node` && !AUTHORED_ASSET_CODE_EXTENSIONS.includes(i);
}
function splitImportSuffix(e) {
	let t = e.indexOf(`?`);
	let n = e.indexOf(`#`);
	let r = t === -1 ? n : n === -1 ? t : Math.min(t, n);
	return r === -1 ? {
		path: e,
		suffix: ``
	} : {
		path: e.slice(0, r),
		suffix: e.slice(r)
	};
}
async function readAssetDataUrl(e) {
	try {
		let t = await readFile(e);
		return `data:${getAssetMimeType(e)};base64,${t.toString(`base64`)}`;
	} catch (e) {
		if (isPathNotFoundError$1(e)) return;
		throw e;
	}
}
function isPathNotFoundError$1(e) {
	return typeof e == `object` && !!e && `code` in e && (e.code === `ENOENT` || e.code === `ENOTDIR`);
}
function getAssetMimeType(e) {
	switch (extname(e).toLowerCase()) {
		case `.css`: return `text/css`;
		case `.csv`: return `text/csv`;
		case `.gif`: return `image/gif`;
		case `.html`: return `text/html`;
		case `.jpg`:
		case `.jpeg`: return `image/jpeg`;
		case `.png`: return `image/png`;
		case `.svg`: return `image/svg+xml`;
		case `.txt`: return `text/plain`;
		case `.wasm`: return `application/wasm`;
		case `.webp`: return `image/webp`;
		default: return `application/octet-stream`;
	}
}
function e(e, i = !1) {
	let a = e.length, o = 0, s = ``, c = 0, l = 16, u = 0, d = 0, f = 0, p = 0, m = 0;
	function h(t, n) {
		let r = 0, i = 0;
		for (; r < t || !n;) {
			let t = e.charCodeAt(o);
			if (t >= 48 && t <= 57) i = i * 16 + t - 48;
			else if (t >= 65 && t <= 70) i = i * 16 + t - 65 + 10;
			else if (t >= 97 && t <= 102) i = i * 16 + t - 97 + 10;
			else break;
			o++, r++;
		}
		return r < t && (i = -1), i;
	}
	function g() {
		let t = o;
		if (e.charCodeAt(o) === 48) o++;
		else for (o++; o < e.length && r(e.charCodeAt(o));) o++;
		if (o < e.length && e.charCodeAt(o) === 46) {
			if (++o < e.length && r(e.charCodeAt(o))) for (o++; o < e.length && r(e.charCodeAt(o));) o++;
			else return m = 3, e.substring(t, o);
		}
		let n = o;
		if (o < e.length && (e.charCodeAt(o) === 69 || e.charCodeAt(o) === 101)) {
			if ((++o < e.length && e.charCodeAt(o) === 43 || e.charCodeAt(o) === 45) && o++, o < e.length && r(e.charCodeAt(o))) {
				for (o++; o < e.length && r(e.charCodeAt(o));) o++;
				n = o;
			} else m = 3;
		}
		return e.substring(t, n);
	}
	function _() {
		let t = ``, r = o;
		for (;;) {
			if (o >= a) {
				t += e.substring(r, o), m = 2;
				break;
			}
			let i = e.charCodeAt(o);
			if (i === 34) {
				t += e.substring(r, o), o++;
				break;
			}
			if (i === 92) {
				if (t += e.substring(r, o), ++o >= a) {
					m = 2;
					break;
				}
				switch (e.charCodeAt(o++)) {
					case 34:
						t += `"`;
						break;
					case 92:
						t += `\\`;
						break;
					case 47:
						t += `/`;
						break;
					case 98:
						t += `\b`;
						break;
					case 102:
						t += `\f`;
						break;
					case 110:
						t += `
`;
						break;
					case 114:
						t += `\r`;
						break;
					case 116:
						t += `	`;
						break;
					case 117:
						let e = h(4, !0);
						e >= 0 ? t += String.fromCharCode(e) : m = 4;
						break;
					default: m = 5;
				}
				r = o;
			} else {
				if (i >= 0 && i <= 31) {
					if (n(i)) {
						t += e.substring(r, o), m = 2;
						break;
					}
					m = 6;
				}
				o++;
			}
		}
		return t;
	}
	function v() {
		if (s = ``, m = 0, c = o, d = u, p = f, o >= a) return c = a, l = 17;
		let i = e.charCodeAt(o);
		if (t(i)) {
			do
				o++, s += String.fromCharCode(i), i = e.charCodeAt(o);
			while (t(i));
			return l = 15;
		}
		if (n(i)) return o++, s += String.fromCharCode(i), i === 13 && e.charCodeAt(o) === 10 && (o++, s += `
`), u++, f = o, l = 14;
		switch (i) {
			case 123: return o++, l = 1;
			case 125: return o++, l = 2;
			case 91: return o++, l = 3;
			case 93: return o++, l = 4;
			case 58: return o++, l = 6;
			case 44: return o++, l = 5;
			case 34: return o++, s = _(), l = 10;
			case 47:
				let t = o - 1;
				if (e.charCodeAt(o + 1) === 47) {
					for (o += 2; o < a && !n(e.charCodeAt(o));) o++;
					return s = e.substring(t, o), l = 12;
				}
				if (e.charCodeAt(o + 1) === 42) {
					o += 2;
					let r = a - 1, i = !1;
					for (; o < r;) {
						let t = e.charCodeAt(o);
						if (t === 42 && e.charCodeAt(o + 1) === 47) {
							o += 2, i = !0;
							break;
						}
						o++, n(t) && (t === 13 && e.charCodeAt(o) === 10 && o++, u++, f = o);
					}
					return i || (o++, m = 1), s = e.substring(t, o), l = 13;
				}
				return s += String.fromCharCode(i), o++, l = 16;
			case 45: if (s += String.fromCharCode(i), ++o === a || !r(e.charCodeAt(o))) return l = 16;
			case 48:
			case 49:
			case 50:
			case 51:
			case 52:
			case 53:
			case 54:
			case 55:
			case 56:
			case 57: return s += g(), l = 11;
			default:
				for (; o < a && y(i);) o++, i = e.charCodeAt(o);
				if (c !== o) {
					switch (s = e.substring(c, o)) {
						case `true`: return l = 8;
						case `false`: return l = 9;
						case `null`: return l = 7;
					}
					return l = 16;
				}
				return s += String.fromCharCode(i), o++, l = 16;
		}
	}
	function y(e) {
		if (t(e) || n(e)) return !1;
		switch (e) {
			case 125:
			case 93:
			case 123:
			case 91:
			case 34:
			case 58:
			case 44:
			case 47: return !1;
		}
		return !0;
	}
	return {
		setPosition: function(e) {
			o = e, s = ``, c = 0, l = 16, m = 0;
		},
		getPosition: () => o,
		scan: i ? function() {
			let e;
			do
				e = v();
			while (e >= 12 && e <= 15);
			return e;
		} : v,
		getToken: () => l,
		getTokenValue: () => s,
		getTokenOffset: () => c,
		getTokenLength: () => o - c,
		getTokenStartLine: () => d,
		getTokenStartCharacter: () => c - p,
		getTokenError: () => m
	};
}
function t(e) {
	return e === 32 || e === 9;
}
function n(e) {
	return e === 10 || e === 13;
}
function r(e) {
	return e >= 48 && e <= 57;
}
var i;
{
	let e = i ||= {};
	e[e.lineFeed = 10] = `lineFeed`, e[e.carriageReturn = 13] = `carriageReturn`, e[e.space = 32] = `space`, e[e._0 = 48] = `_0`, e[e._1 = 49] = `_1`, e[e._2 = 50] = `_2`, e[e._3 = 51] = `_3`, e[e._4 = 52] = `_4`, e[e._5 = 53] = `_5`, e[e._6 = 54] = `_6`, e[e._7 = 55] = `_7`, e[e._8 = 56] = `_8`, e[e._9 = 57] = `_9`, e[e.a = 97] = `a`, e[e.b = 98] = `b`, e[e.c = 99] = `c`, e[e.d = 100] = `d`, e[e.e = 101] = `e`, e[e.f = 102] = `f`, e[e.g = 103] = `g`, e[e.h = 104] = `h`, e[e.i = 105] = `i`, e[e.j = 106] = `j`, e[e.k = 107] = `k`, e[e.l = 108] = `l`, e[e.m = 109] = `m`, e[e.n = 110] = `n`, e[e.o = 111] = `o`, e[e.p = 112] = `p`, e[e.q = 113] = `q`, e[e.r = 114] = `r`, e[e.s = 115] = `s`, e[e.t = 116] = `t`, e[e.u = 117] = `u`, e[e.v = 118] = `v`, e[e.w = 119] = `w`, e[e.x = 120] = `x`, e[e.y = 121] = `y`, e[e.z = 122] = `z`, e[e.A = 65] = `A`, e[e.B = 66] = `B`, e[e.C = 67] = `C`, e[e.D = 68] = `D`, e[e.E = 69] = `E`, e[e.F = 70] = `F`, e[e.G = 71] = `G`, e[e.H = 72] = `H`, e[e.I = 73] = `I`, e[e.J = 74] = `J`, e[e.K = 75] = `K`, e[e.L = 76] = `L`, e[e.M = 77] = `M`, e[e.N = 78] = `N`, e[e.O = 79] = `O`, e[e.P = 80] = `P`, e[e.Q = 81] = `Q`, e[e.R = 82] = `R`, e[e.S = 83] = `S`, e[e.T = 84] = `T`, e[e.U = 85] = `U`, e[e.V = 86] = `V`, e[e.W = 87] = `W`, e[e.X = 88] = `X`, e[e.Y = 89] = `Y`, e[e.Z = 90] = `Z`, e[e.asterisk = 42] = `asterisk`, e[e.backslash = 92] = `backslash`, e[e.closeBrace = 125] = `closeBrace`, e[e.closeBracket = 93] = `closeBracket`, e[e.colon = 58] = `colon`, e[e.comma = 44] = `comma`, e[e.dot = 46] = `dot`, e[e.doubleQuote = 34] = `doubleQuote`, e[e.minus = 45] = `minus`, e[e.openBrace = 123] = `openBrace`, e[e.openBracket = 91] = `openBracket`, e[e.plus = 43] = `plus`, e[e.slash = 47] = `slash`, e[e.formFeed = 12] = `formFeed`, e[e.tab = 9] = `tab`;
}
Array(20).fill(0).map((e, t) => ` `.repeat(t));
Array(200).fill(0).map((e, t) => `
` + ` `.repeat(t)), Array(200).fill(0).map((e, t) => `\r` + ` `.repeat(t)), Array(200).fill(0).map((e, t) => `\r
` + ` `.repeat(t)), Array(200).fill(0).map((e, t) => `
` + `	`.repeat(t)), Array(200).fill(0).map((e, t) => `\r` + `	`.repeat(t)), Array(200).fill(0).map((e, t) => `\r
` + `	`.repeat(t));
var u;
{
	let e = u ||= {};
	e.DEFAULT = { allowTrailingComma: !1 };
}
function p(t, n, r = u.DEFAULT) {
	let i = e(t, !1), a = [], o = 0;
	function s(e) {
		return e ? (t) => o === 0 && e(t, i.getTokenOffset(), i.getTokenLength(), i.getTokenStartLine(), i.getTokenStartCharacter()) : () => !0;
	}
	function c(e) {
		return e ? (t) => o === 0 && e(t, i.getTokenOffset(), i.getTokenLength(), i.getTokenStartLine(), i.getTokenStartCharacter(), () => a.slice()) : () => !0;
	}
	function l(e) {
		return e ? () => {
			o > 0 ? o++ : e(i.getTokenOffset(), i.getTokenLength(), i.getTokenStartLine(), i.getTokenStartCharacter(), () => a.slice()) === !1 && (o = 1);
		} : () => !0;
	}
	function d(e) {
		return e ? () => {
			o > 0 && o--, o === 0 && e(i.getTokenOffset(), i.getTokenLength(), i.getTokenStartLine(), i.getTokenStartCharacter());
		} : () => !0;
	}
	let f = l(n.onObjectBegin), p = c(n.onObjectProperty), m = d(n.onObjectEnd), h = l(n.onArrayBegin), g = d(n.onArrayEnd), _ = c(n.onLiteralValue), v = s(n.onSeparator), y = function(e) {
		return e ? () => o === 0 && e(i.getTokenOffset(), i.getTokenLength(), i.getTokenStartLine(), i.getTokenStartCharacter()) : () => !0;
	}(n.onComment), b = s(n.onError), x = r && r.disallowComments, S = r && r.allowTrailingComma;
	function C() {
		for (;;) {
			let e = i.scan();
			switch (i.getTokenError()) {
				case 4:
					w(14);
					break;
				case 5:
					w(15);
					break;
				case 3:
					w(13);
					break;
				case 1:
					x || w(11);
					break;
				case 2:
					w(12);
					break;
				case 6: w(16);
			}
			switch (e) {
				case 12:
				case 13:
					x ? w(10) : y();
					break;
				case 16:
					w(1);
					break;
				case 15:
				case 14: break;
				default: return e;
			}
		}
	}
	function w(e, t = [], n = []) {
		if (b(e), t.length + n.length > 0) {
			let e = i.getToken();
			for (; e !== 17;) {
				if (t.indexOf(e) !== -1) {
					C();
					break;
				}
				if (n.indexOf(e) !== -1) break;
				e = C();
			}
		}
	}
	function T(e) {
		let t = i.getTokenValue();
		return e ? _(t) : (p(t), a.push(t)), C(), !0;
	}
	function E() {
		switch (i.getToken()) {
			case 11:
				let e = i.getTokenValue(), t = Number(e);
				isNaN(t) && (w(2), t = 0), _(t);
				break;
			case 7:
				_(null);
				break;
			case 8:
				_(!0);
				break;
			case 9:
				_(!1);
				break;
			default: return !1;
		}
		return C(), !0;
	}
	function D() {
		return i.getToken() === 10 ? (T(!1), i.getToken() === 6 ? (v(`:`), C(), A() || w(4, [], [2, 5])) : w(5, [], [2, 5]), a.pop(), !0) : (w(3, [], [2, 5]), !1);
	}
	function O() {
		f(), C();
		let e = !1;
		for (; i.getToken() !== 2 && i.getToken() !== 17;) {
			if (i.getToken() === 5) {
				if (e || w(4, [], []), v(`,`), C(), i.getToken() === 2 && S) break;
			} else e && w(6, [], []);
			D() || w(4, [], [2, 5]), e = !0;
		}
		return m(), i.getToken() === 2 ? C() : w(7, [2], []), !0;
	}
	function k() {
		h(), C();
		let e = !0, t = !1;
		for (; i.getToken() !== 4 && i.getToken() !== 17;) {
			if (i.getToken() === 5) {
				if (t || w(4, [], []), v(`,`), C(), i.getToken() === 4 && S) break;
			} else t && w(6, [], []);
			e ? (a.push(0), e = !1) : a[a.length - 1]++, A() || w(4, [], [4, 5]), t = !0;
		}
		return g(), e || a.pop(), i.getToken() === 4 ? C() : w(8, [4], []), !0;
	}
	function A() {
		switch (i.getToken()) {
			case 3: return k();
			case 1: return O();
			case 10: return T(!0);
			default: return E();
		}
	}
	return C(), i.getToken() === 17 ? r.allowEmptyContent ? !0 : (w(4, [], []), !1) : A() ? (i.getToken() !== 17 && w(9, [], []), !0) : (w(4, [], []), !1);
}
var g;
{
	let e = g ||= {};
	e[e.None = 0] = `None`, e[e.UnexpectedEndOfComment = 1] = `UnexpectedEndOfComment`, e[e.UnexpectedEndOfString = 2] = `UnexpectedEndOfString`, e[e.UnexpectedEndOfNumber = 3] = `UnexpectedEndOfNumber`, e[e.InvalidUnicode = 4] = `InvalidUnicode`, e[e.InvalidEscapeCharacter = 5] = `InvalidEscapeCharacter`, e[e.InvalidCharacter = 6] = `InvalidCharacter`;
}
var _;
{
	let e = _ ||= {};
	e[e.OpenBraceToken = 1] = `OpenBraceToken`, e[e.CloseBraceToken = 2] = `CloseBraceToken`, e[e.OpenBracketToken = 3] = `OpenBracketToken`, e[e.CloseBracketToken = 4] = `CloseBracketToken`, e[e.CommaToken = 5] = `CommaToken`, e[e.ColonToken = 6] = `ColonToken`, e[e.NullKeyword = 7] = `NullKeyword`, e[e.TrueKeyword = 8] = `TrueKeyword`, e[e.FalseKeyword = 9] = `FalseKeyword`, e[e.StringLiteral = 10] = `StringLiteral`, e[e.NumericLiteral = 11] = `NumericLiteral`, e[e.LineCommentTrivia = 12] = `LineCommentTrivia`, e[e.BlockCommentTrivia = 13] = `BlockCommentTrivia`, e[e.LineBreakTrivia = 14] = `LineBreakTrivia`, e[e.Trivia = 15] = `Trivia`, e[e.Unknown = 16] = `Unknown`, e[e.EOF = 17] = `EOF`;
}
const v = function(e, t = [], n = u.DEFAULT) {
	let r = null, i = [], a = [];
	function o(e) {
		Array.isArray(i) ? i.push(e) : r !== null && (i[r] = e);
	}
	return p(e, {
		onObjectBegin: () => {
			let e = {};
			o(e), a.push(i), i = e, r = null;
		},
		onObjectProperty: (e) => {
			r = e;
		},
		onObjectEnd: () => {
			i = a.pop();
		},
		onArrayBegin: () => {
			let e = [];
			o(e), a.push(i), i = e, r = null;
		},
		onArrayEnd: () => {
			i = a.pop();
		},
		onLiteralValue: o,
		onError: (e, n, r) => {
			t.push({
				error: e,
				offset: n,
				length: r
			});
		}
	}, n), i[0];
};
var y;
{
	let e = y ||= {};
	e[e.InvalidSymbol = 1] = `InvalidSymbol`, e[e.InvalidNumberFormat = 2] = `InvalidNumberFormat`, e[e.PropertyNameExpected = 3] = `PropertyNameExpected`, e[e.ValueExpected = 4] = `ValueExpected`, e[e.ColonExpected = 5] = `ColonExpected`, e[e.CommaExpected = 6] = `CommaExpected`, e[e.CloseBraceExpected = 7] = `CloseBraceExpected`, e[e.CloseBracketExpected = 8] = `CloseBracketExpected`, e[e.EndOfFileExpected = 9] = `EndOfFileExpected`, e[e.InvalidCommentToken = 10] = `InvalidCommentToken`, e[e.UnexpectedEndOfComment = 11] = `UnexpectedEndOfComment`, e[e.UnexpectedEndOfString = 12] = `UnexpectedEndOfString`, e[e.UnexpectedEndOfNumber = 13] = `UnexpectedEndOfNumber`, e[e.InvalidUnicode = 14] = `InvalidUnicode`, e[e.InvalidEscapeCharacter = 15] = `InvalidEscapeCharacter`, e[e.InvalidCharacter = 16] = `InvalidCharacter`;
}
const NON_PACKAGE_IMPORT_FILTER = /^(?:\.|\/|[A-Za-z]:[\\/]|node:|data:|file:)/;
const packageTsConfigPathsCache = /* @__PURE__ */ new Map();
const nearestPackageRootCache = /* @__PURE__ */ new Map();
function createAuthoredPackageTsConfigPathsPlugin(e) {
	let t = function() {
		let e = /* @__PURE__ */ new Map();
		return (t) => {
			let n = e.get(t);
			if (n !== void 0) return n;
			let r = stat(t).catch(() => void 0);
			return e.set(t, r), r;
		};
	}();
	let n = e.authoredSourceOnly === !0 ? packageModulesRegex(realpathSync.native(resolvePackageRoot())) : void 0;
	return {
		name: `eve-package-tsconfig-paths`,
		resolveId: {
			filter: n === void 0 ? { id: { exclude: NON_PACKAGE_IMPORT_FILTER } } : [
				exclude(id(NON_PACKAGE_IMPORT_FILTER)),
				exclude(importerId(n)),
				...e.importerFilter === void 0 ? [] : [include(e.importerFilter)]
			],
			async handler(r, i, a) {
				if (i === void 0 || i.startsWith(`\0`) || r.startsWith(`.`) || r.startsWith(`/`) || /^[A-Za-z]:[\\/]/.test(r) || /^(?:node|data|file):/.test(r) || n?.test(i) === !0 || e.authoredSourceOnly === !0 && isNodeModulesPath$1(i) && e.handlesInstalledModule?.(i) !== !0) return;
				let o = resolve(i);
				if (isPathInsideOrEqual(o, e.appPackageRoot)) return;
				let s = await function(e, t) {
					let n = dirname(e);
					let r = nearestPackageRootCache.get(n);
					if (r !== void 0) return r;
					let i = findNearestPackageRoot(n, t);
					return nearestPackageRootCache.set(n, i), i;
				}(o, t);
				if (s === void 0 || isPathInsideOrEqual(s, e.appPackageRoot)) return;
				let c = await function(e) {
					let t = packageTsConfigPathsCache.get(e);
					if (t !== void 0) return t;
					let n = readPackageTsConfigPaths(e);
					return packageTsConfigPathsCache.set(e, n), n;
				}(s);
				if (c !== void 0) for (let n of createTsConfigPathCandidates(r, c)) {
					let r = await this.resolve(n, i, {
						kind: a.kind,
						skipSelf: !0
					});
					if (r !== null) return r;
					let o = await resolveExistingPath(n, e.extensions, t);
					if (o !== void 0) return { id: o };
				}
			}
		}
	};
}
async function readPackageTsConfigPaths(e) {
	let t = await readPackageConfig(e);
	if (t === void 0) return;
	let n = [];
	let r = v(t.source, n, { allowTrailingComma: !0 });
	if (n.length > 0 || !isObjectRecord(r)) return;
	let i = r.compilerOptions;
	if (!isObjectRecord(i) || !isObjectRecord(i.paths)) return;
	let a = dirname(t.path);
	let o = typeof i.baseUrl == `string` ? resolve(a, i.baseUrl) : a;
	let s = Object.entries(i.paths).flatMap(([e, t]) => !Array.isArray(t) || !t.every((e) => typeof e == `string`) ? [] : [{
		pattern: e,
		targets: t
	}]).sort((e, t) => t.pattern.length - e.pattern.length);
	if (s.length !== 0) return {
		baseDirectory: o,
		entries: s
	};
}
async function readPackageConfig(e) {
	for (let t of [`tsconfig.json`, `jsconfig.json`]) {
		let n = join(e, t);
		try {
			return {
				path: n,
				source: await readFile(n, `utf8`)
			};
		} catch (e) {
			if (!isPathNotFoundError(e)) throw e;
		}
	}
}
function createTsConfigPathCandidates(e, t) {
	let n = [];
	for (let r of t.entries) {
		let i = matchTsConfigPathPattern(e, r.pattern);
		if (i !== void 0) for (let e of r.targets) {
			let r = e.includes(`*`) ? e.replaceAll(`*`, i) : e;
			n.push(resolve(t.baseDirectory, r));
		}
	}
	return n;
}
function matchTsConfigPathPattern(e, t) {
	let n = t.indexOf(`*`);
	if (n === -1) return e === t ? `` : void 0;
	let r = t.slice(0, n);
	let i = t.slice(n + 1);
	if (e.startsWith(r) && e.endsWith(i)) return e.slice(r.length, e.length - i.length);
}
async function resolveExistingPath(e, t, n) {
	if (await existsAsFile(e, n)) return e;
	for (let r of t) {
		let t = `${e}${r}`;
		if (await existsAsFile(t, n)) return t;
	}
	for (let r of t) {
		let t = join(e, `index${r}`);
		if (await existsAsFile(t, n)) return t;
	}
}
async function existsAsFile(e, t) {
	return (await t(e))?.isFile() ?? !1;
}
async function findNearestPackageRoot(e, t) {
	let n = e;
	for (;;) {
		if (await pathExists(join(n, `package.json`), t)) return n;
		let e = dirname(n);
		if (e === n) return;
		n = e;
	}
}
async function pathExists(e, t) {
	return await t(e) !== void 0;
}
function isPathNotFoundError(e) {
	return typeof e == `object` && !!e && `code` in e && (e.code === `ENOENT` || e.code === `ENOTDIR`);
}
function isObjectRecord(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
const PATH_IMPORT_FILTER = /^(?:\.|\/|[A-Za-z]:[\\/])/;
function createAuthoredRelativeExtensionResolverPlugin(e) {
	let t = function() {
		let e = /* @__PURE__ */ new Map();
		return (t) => {
			let n = e.get(t);
			if (n !== void 0) return n;
			let r = !1;
			try {
				r = statSync(t).isFile();
			} catch {}
			return e.set(t, r), r;
		};
	}();
	return {
		name: `eve-authored-relative-extension-resolver`,
		resolveId: {
			filter: resolveIdFilter(PATH_IMPORT_FILTER, e.importerFilter),
			handler(n, r) {
				if (r === void 0 || r.startsWith(`\0`) || !isPathImport(n) || e.authoredSourceOnly === !0 && !isAuthoredSourcePath(r) && e.handlesInstalledModule?.(r) !== !0) return;
				let i = function(e, t, n) {
					if (n(e)) return e;
					for (let r of t) {
						let t = `${e}${r}`;
						if (n(t)) return t;
					}
					for (let r of t) {
						let t = join(e, `index${r}`);
						if (n(t)) return t;
					}
				}(isAbsolute(n) ? n : resolve(dirname(r), n), e.extensions, t);
				if (i === void 0) return;
				let a = isNodeModulesPath$1(i) ? function(e) {
					try {
						return realpathSync(e);
					} catch {
						return e;
					}
				}(i) : i;
				let o = function(e, t) {
					for (let n = dirname(e);; n = dirname(n)) {
						let e = join(n, `package.json`);
						if (t(e)) return e;
						if (dirname(n) === n) return;
					}
				}(a, t);
				return o === void 0 ? { id: a } : {
					id: a,
					packageJsonPath: o
				};
			}
		}
	};
}
const NODE_MODULES = /[\\/]node_modules[\\/]/;
function createAuthoredPlugins(e) {
	let t = e.authoredSourceOnly ?? !1;
	let n = e.extensions ?? RESOLVE_EXTENSIONS;
	let r = createInstalledPackageScope(e.hostBundledPackageRoots ?? []);
	let i = r.includes;
	let a = t ? function(e) {
		let t = not(importerId(NODE_MODULES));
		let n = [...importerInside(NODE_MODULES.source, e.nodeModulesDirectories()), ...importerInside(`^`, e.rootsOutsideNodeModules())];
		return n.length === 0 ? t : or(t, ...n);
	}(r) : void 0;
	return [
		createAuthoredAssetImportPlugin({
			authoredSourceOnly: t,
			handlesInstalledModule: i,
			importerFilter: a,
			packageRoot: e.packageRoot
		}),
		createAuthoredRelativeExtensionResolverPlugin({
			authoredSourceOnly: t,
			extensions: n,
			handlesInstalledModule: i,
			importerFilter: a
		}),
		createAuthoredPackageTsConfigPathsPlugin({
			appPackageRoot: e.packageRoot,
			authoredSourceOnly: t,
			extensions: n,
			handlesInstalledModule: i,
			importerFilter: a
		})
	];
}
function importerInside(e, t) {
	if (t.length === 0) return [];
	let n = t.map(pathSource).join(`|`);
	return [importerId(new RegExp(String.raw`${e}(?:${n})[\\/]`, `i`))];
}
function resolveAuthoredTsConfigPath(e) {
	for (let t of [`tsconfig.json`, `jsconfig.json`]) {
		let n = join(e, t);
		if (existsSync(n)) return n;
	}
	return !1;
}
const cache = /* @__PURE__ */ new Map();
let cachedSourceLength = 0;
async function parseWorkflowSourceAst(e, t) {
	let n = `${inferRolldownParserLanguage(e)}\0${t}`;
	if (cache.has(n)) {
		let e = cache.get(n);
		return cache.delete(n), cache.set(n, e), e;
	}
	let r = await parseWithRolldownAst(e, t);
	if (n.length > 1048576 || cache.has(n)) return r;
	cache.set(n, r), cachedSourceLength += n.length;
	for (let e of cache.keys()) {
		if (cachedSourceLength <= 1048576) break;
		cache.delete(e), cachedSourceLength -= e.length;
	}
	return r;
}
function isWalkableAstNode(e) {
	return typeof e == `object` && !!e && typeof e.type == `string`;
}
const VALUE_BEARING_TS_EXPRESSIONS = /* @__PURE__ */ new Set([
	`TSAsExpression`,
	`TSInstantiationExpression`,
	`TSNonNullExpression`,
	`TSSatisfiesExpression`,
	`TSTypeAssertion`
]);
function collectBindingPatternReferences(e, t) {
	if (isWalkableAstNode(e) && e.type !== `Identifier`) {
		if (e.type === `AssignmentPattern`) collectBindingPatternReferences(e.left, t), collectAstReferencedIdentifiers(e.right, t);
		else if (e.type === `RestElement`) collectBindingPatternReferences(e.argument, t);
		else if (e.type === `ArrayPattern` && Array.isArray(e.elements)) for (let n of e.elements) collectBindingPatternReferences(n, t);
		else if (e.type === `ObjectPattern` && Array.isArray(e.properties)) for (let n of e.properties) isWalkableAstNode(n) && (n.type === `RestElement` ? collectBindingPatternReferences(n.argument, t) : (n.computed === !0 && collectAstReferencedIdentifiers(n.key, t), collectBindingPatternReferences(n.value, t)));
	}
}
function collectAstReferencedIdentifiers(e, t = /* @__PURE__ */ new Set()) {
	if (!isWalkableAstNode(e) || e.type === `ImportDeclaration`) return t;
	if (e.type.startsWith(`TS`)) return VALUE_BEARING_TS_EXPRESSIONS.has(e.type) && collectAstReferencedIdentifiers(e.expression, t), t;
	if (e.type === `Identifier`) return typeof e.name == `string` && t.add(e.name), t;
	if (e.type === `ExportNamedDeclaration` && e.source != null) return t;
	if (e.type === `ExportSpecifier`) return e.exportKind !== `type` && collectAstReferencedIdentifiers(e.local, t), t;
	if (e.type === `VariableDeclarator`) return collectBindingPatternReferences(e.id, t), collectAstReferencedIdentifiers(e.init, t), t;
	let n = (e.type === `Property` || e.type === `MethodDefinition` || e.type === `PropertyDefinition`) && e.computed !== !0;
	let r = e.type === `MemberExpression` && e.computed !== !0;
	let i = e.type === `FunctionDeclaration` || e.type === `FunctionExpression` || e.type === `ClassDeclaration` || e.type === `ClassExpression`;
	let a = e.type === `LabeledStatement` || e.type === `BreakStatement` || e.type === `ContinueStatement`;
	for (let [o, s] of Object.entries(e)) if (!(n && o === `key` || r && o === `property` || i && o === `id` || a && o === `label`)) {
		if (Array.isArray(s)) for (let e of s) collectAstReferencedIdentifiers(e, t);
		else isWalkableAstNode(s) && collectAstReferencedIdentifiers(s, t);
	}
	return t;
}
const BANNER_LINES = [
	{
		importLine: `import { fileURLToPath as __eveFileURLToPath } from "node:url";`,
		declarationLine: `const __filename = __eveFileURLToPath(import.meta.url);`,
		bindingName: `__filename`
	},
	{
		importLine: `import { dirname as __eveDirname } from "node:path";`,
		declarationLine: `const __dirname = __eveDirname(__filename);`,
		bindingName: `__dirname`
	},
	{
		importLine: `import { createRequire as __eveCreateRequire } from "node:module";`,
		declarationLine: `const require = __eveCreateRequire(import.meta.url);`,
		bindingName: `require`
	}
];
const FILENAME_BANNER_LINE = BANNER_LINES[0];
const DIRNAME_BANNER_LINE = BANNER_LINES[1];
BANNER_LINES[2];
const STANDALONE_DIRNAME_DECLARATION = `const __dirname = __eveDirname(__eveFileURLToPath(import.meta.url));`;
const DEAD_BANNER_CALL_LINES = /* @__PURE__ */ new Set([
	`__eveFileURLToPath(import.meta.url);`,
	`__eveDirname(__filename);`,
	`__eveDirname(__eveFileURLToPath(import.meta.url));`,
	`__eveCreateRequire(import.meta.url);`
]);
[...BANNER_LINES.flatMap((e) => [e.importLine, e.declarationLine]), ...DEAD_BANNER_CALL_LINES];
function buildNodeEsmCompatBanner(e) {
	let t = [];
	let n = [];
	let r = function(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e.body) if (n.type === `VariableDeclaration`) for (let e of n.declarations ?? []) e.id.type === `Identifier` && e.id.name !== void 0 && t.add(e.id.name);
		return t;
	}(e);
	let i = r.has(FILENAME_BANNER_LINE.bindingName);
	let a = r.has(DIRNAME_BANNER_LINE.bindingName);
	for (let e of BANNER_LINES) r.has(e.bindingName) || (t.push(e.importLine), n.push(e === DIRNAME_BANNER_LINE && i ? STANDALONE_DIRNAME_DECLARATION : e.declarationLine));
	return i && !a && t.unshift(FILENAME_BANNER_LINE.importLine), n.length === 0 ? `` : [...t, ...n].join(`
`);
}
function createNodeEsmCompatBannerPlugin() {
	return {
		name: `eve-node-esm-compat-banner`,
		renderChunk(e, t) {
			let n = buildNodeEsmCompatBanner(COMPATIBILITY_BINDING_DECLARATION.test(e) || function(e) {
				if (!e.includes(`\\u`)) return !1;
				for (let t of e.matchAll(ESCAPED_IDENTIFIER_DECLARATION)) {
					let e = t[1].replace(IDENTIFIER_ESCAPE_PATTERN, (e) => {
						let t = Number.parseInt(e.slice(2).replace(/[{}]/g, ``), 16);
						return t <= 1114111 ? String.fromCodePoint(t) : `�`;
					});
					if (BANNER_LINES.some((t) => t.bindingName === e)) return !0;
				}
				return !1;
			}(e) ? this.parse(e) : { body: [] });
			return n === `` ? null : {
				code: `${n}
${e}`,
				map: createPrependedLineSourceMap({
					insertedLineCount: n.split(`
`).length,
					source: t?.fileName ?? `eve-node-esm-compat-banner-input`,
					sourceContent: e
				})
			};
		}
	};
}
const DECLARATION_TRIVIA = String.raw`(?:\s|/\*(?:[^*]|\*(?!/))*\*/|//[^\r\n\u2028\u2029]*[\r\n\u2028\u2029])*`;
const DECLARATION_START = String.raw`(?:(?<![\w$"'\x60])(?:var|let|const|using)\b|,)${DECLARATION_TRIVIA}`;
const BINDING_END = String.raw`(?![\w$])`;
const COMPATIBILITY_BINDING_DECLARATION = new RegExp(String.raw`${DECLARATION_START}(?:__filename|__dirname|require)${BINDING_END}`);
const IDENTIFIER_ESCAPE = String.raw`\\u(?:[\da-fA-F]{4}|\{[\da-fA-F]+\})`;
const ESCAPED_IDENTIFIER_DECLARATION = new RegExp(String.raw`${DECLARATION_START}([\w$]*(?:${IDENTIFIER_ESCAPE}[\w$]*)+)`, `g`);
const IDENTIFIER_ESCAPE_PATTERN = new RegExp(IDENTIFIER_ESCAPE, `g`);
function createPrependedLineSourceMap({ insertedLineCount: e, source: t, sourceContent: n }) {
	let r = n.split(`
`).length;
	return {
		version: 3,
		sources: [t],
		sourcesContent: [n],
		names: [],
		mappings: `${`;`.repeat(e)}AAAA${`;AACA`.repeat(r - 1)}`
	};
}
function createAuthoredModuleBuildOptions(e) {
	return {
		cwd: e.packageRoot,
		platform: `node`,
		plugins: [
			...e.plugins,
			...createAuthoredPlugins({ packageRoot: e.packageRoot }),
			createNodeEsmCompatBannerPlugin(),
			e.packageBoundaryPlugin
		],
		resolve: {
			conditionNames: authoredModuleConditions(),
			extensions: [...RESOLVE_EXTENSIONS]
		},
		tsconfig: resolveAuthoredTsConfigPath(e.packageRoot)
	};
}
function evaluatedBundleSourcemap() {
	return process.sourceMapsEnabled ? `inline` : !1;
}
const LEASE_DIRECTORY_NAME = `.leases`;
const RENAME_COLLISION_CODES = /* @__PURE__ */ new Set([
	`EPERM`,
	`EACCES`,
	`EBUSY`,
	`EEXIST`
]);
const RENAME_COLLISION_RETRY_DELAYS_MS = [
	5,
	10,
	20,
	40
];
const SYNC_WAIT_BUFFER = new Int32Array(new SharedArrayBuffer(4));
const leases = /* @__PURE__ */ new Map();
let heartbeat;
function writeAuthoredModuleCacheFile(e, t, n) {
	registerLease(e);
	let r = join(e, t);
	try {
		let e = /* @__PURE__ */ new Date();
		utimesSync(r, e, e);
	} catch (t) {
		if (t.code !== `ENOENT`) {
			try {
				writeFileAtomically(r, n);
			} catch {}
			return r;
		}
		try {
			writeFileAtomically(r, n);
		} catch (t) {
			if (t.code !== `ENOENT`) throw t;
			leases.delete(e), registerLease(e), writeFileAtomically(r, n);
		}
	}
	return r;
}
function registerLease(e) {
	if (leases.has(e)) return;
	let t = {
		host: hostname(),
		pid: process.pid,
		since: Date.now()
	};
	let n = join(e, LEASE_DIRECTORY_NAME, `${process.pid}-${randomUUID()}.json`);
	leases.set(e, {
		path: n,
		lease: t
	});
	try {
		writeLease(n, t);
	} catch {}
	heartbeat === void 0 && (heartbeat = setInterval(refreshLeases, 6e4).unref(), process.once(`exit`, releaseLeases));
}
function writeLease(e, t) {
	mkdirSync(join(e, `..`), { recursive: !0 }), writeFileSync(e, JSON.stringify(t));
}
function refreshLeases() {
	let e = /* @__PURE__ */ new Date();
	for (let { path: t, lease: n } of leases.values()) try {
		utimesSync(t, e, e);
	} catch {
		try {
			writeLease(t, n);
		} catch {}
	}
}
function releaseLeases() {
	for (let { path: e } of leases.values()) try {
		unlinkSync(e);
	} catch {}
}
function writeFileAtomically(e, t) {
	let n = `${e}.${randomUUID()}.tmp`;
	let r = Buffer.byteLength(t);
	let i = !1;
	try {
		writeFileSync(n, t);
		for (let t = 0;; t += 1) try {
			renameSync(n, e), i = !0;
			return;
		} catch (n) {
			if (!RENAME_COLLISION_CODES.has(n.code)) throw n;
			if (hasCompleteFile(e, r)) return;
			let i = RENAME_COLLISION_RETRY_DELAYS_MS[t];
			if (i === void 0) throw n;
			if (Atomics.wait(SYNC_WAIT_BUFFER, 0, 0, i), hasCompleteFile(e, r)) return;
		}
	} finally {
		if (!i) try {
			unlinkSync(n);
		} catch {}
	}
}
function hasCompleteFile(e, t) {
	try {
		let n = statSync(e);
		return n.isFile() && n.size === t;
	} catch {
		return !1;
	}
}
function createAuthoredModuleBundleError(e, t) {
	let n = t instanceof Error ? t.message : String(t);
	let r = [];
	return (/\.node(?:\b|["'?])/i.test(n) || /native addon|native module|invalid utf-?8|Could not load .*\.node/i.test(n)) && r.push(`If this comes from a native Node package, keep that package external with agent build.externalDependencies so Vercel/Nitro traces it instead of bundling it.`), /Unexpected character|No loader is configured|Could not load|Unknown file extension/i.test(n) && r.push(`If this comes from an asset import, eve only supports assets that Rolldown can emit for a Node ESM bundle; otherwise load the file through fs/import.meta.url or externalize the package.`), Error([
		`Failed to bundle authored module "${e}".`,
		n,
		...r.map((e) => `Hint: ${e}`)
	].join(`
`));
}
function createAuthoredModuleEvaluationError(e, t) {
	let n = function(e) {
		if (!(e instanceof Error) || e.code !== `ERR_MODULE_NOT_FOUND` || typeof e.url != `string`) return;
		let t = function(e) {
			try {
				let t = new URL(e);
				return t.protocol === `file:` ? fileURLToPath(t) : void 0;
			} catch {}
		}(e.url);
		if (t === void 0 || extname(t) !== ``) return;
		let n = function(e) {
			let t = dirname(resolve(e));
			for (;;) {
				let e = join(t, `package.json`);
				if (existsSync(e) && isNodeModulesPath(e)) try {
					let n = JSON.parse(readFileSync(e, `utf8`));
					if (typeof n.name == `string` && n.name.length > 0) return {
						name: n.name,
						root: t
					};
				} catch {
					return;
				}
				let n = dirname(t);
				if (n === t) return;
				t = n;
			}
		}(t);
		if (n === void 0) return;
		let r = function(e, t) {
			return relative(e, t).replaceAll(`\\`, `/`);
		}(n.root, t);
		return function(e) {
			for (let t of [
				`.js`,
				`.mjs`,
				`.cjs`
			]) {
				let n = `${e}${t}`;
				try {
					if (statSync(n).isFile()) return n;
				} catch {}
			}
		}(t) === void 0 ? [
			`Failed to load an installed package:`,
			`  Package: ${n.name} (loaded outside the authored bundle)`,
			`  Missing: ${r}`,
			`  Reason: Package output may be incomplete, incorrectly installed, or incompatible with a standalone Node runtime.`,
			`  Hint: Verify the installed package version and output, use a Node-compatible entrypoint, or report the missing module to the package publisher.`
		].join(`
`) : [
			`Failed to load an installed package:`,
			`  Package: ${n.name} (loaded outside the authored bundle)`,
			`  Import: ${r}`,
			`  Reason: Node's ESM loader does not infer file extensions for relative imports.`,
			`  Hint: Use a Node-compatible package or entrypoint, or report the extensionless import to the package publisher.`
		].join(`
`);
	}(t);
	return Error([
		`Failed to evaluate authored module:`,
		`  ${e}`,
		...n === void 0 ? [] : [``, n]
	].join(`
`), { cause: t });
}
function isNodeModulesPath(e) {
	return e.replaceAll(`\\`, `/`).includes(`/node_modules/`);
}
const IN_PROCESS_COMPILE_KEY = Symbol.for(`eve.in-process-compile`);
function isInProcessCompile() {
	return contextScopeValue(IN_PROCESS_COMPILE_KEY) === !0;
}
const VIRTUAL_PREFIX = `\0eve-ext-scope:`;
function scopeHooks(e, t) {
	return {
		name: e,
		resolveId: {
			filter: { id: exactRegex(`eve/context`) },
			handler(e, n) {
				if (e !== `eve/context` || n === void 0 || n.startsWith(`\0`)) return;
				let r = t(n);
				if (r !== void 0) return `${VIRTUAL_PREFIX}context:${encodeURIComponent(r)}`;
			}
		},
		load: {
			filter: { id: prefixRegex(VIRTUAL_PREFIX) },
			handler(e) {
				if (!e.startsWith(VIRTUAL_PREFIX)) return;
				let t = e.slice(15);
				let n = t.indexOf(`:`);
				return t.slice(0, n) === `context` ? {
					code: function(e) {
						return [
							`import { defineMountedState } from "eve/internal/mount-state";`,
							`export { getCurrentAuth } from "eve/context";`,
							`export function defineState(name, initial) {`,
							`  return defineMountedState(${JSON.stringify(e)}, name, initial);`,
							`}`,
							``
						].join(`
`);
					}(decodeURIComponent(t.slice(n + 1))),
					moduleType: `js`
				} : void 0;
			}
		}
	};
}
function createFixedMountScopePlugin(e) {
	return scopeHooks(`eve-extension-scope-fixed`, () => e);
}
function mayContainWorkflowDirective(e) {
	return e.includes(`use step`) || e.includes(`use workflow`) || e.includes(`\\`);
}
function readWorkflowDirective(e) {
	let t = e?.expression;
	let n = e?.directive ?? (e?.type === `ExpressionStatement` && t?.type === `Literal` ? t.value : void 0);
	return n === `use step` || n === `use workflow` ? n : void 0;
}
const WORKFLOW_DIRECTIVE_CODE_FILTER = /use step|\\|workflow|defineWorkflowTool/;
function formatEntryPointMethods() {
	return new Intl.ListFormat(`en`, { type: `disjunction` }).format(WORKFLOW_TOOL_ENTRY_POINTS.map((e) => `"${e}"`));
}
const REMOVED_WORKFLOW_HELPERS = /* @__PURE__ */ new Set([`agent`, `ask`]);
async function prepareAuthoredWorkflowDirectives(e) {
	if (!WORKFLOW_DIRECTIVE_CODE_FILTER.test(e.source)) return {
		hasDirectives: !1,
		hasWorkflowDirective: !1,
		source: e.source
	};
	let n = await parseWorkflowSourceAst(/\.[cm]?js$/.test(e.filePath) ? `${e.filePath}.jsx` : e.filePath, e.source);
	let r = n.body ?? [];
	visit(n, (t) => {
		let n = t.source?.value ?? (t.type === `CallExpression` && t.callee?.name === `require` ? t.arguments?.[0]?.value : void 0);
		if (n === `eve/workflow`) {
			let n = t.specifiers?.find(isRemovedWorkflowHelper);
			if (n !== void 0) throw Error(`${e.filePath}: "${specifierName(n)}" is no longer exported from "eve/workflow". Use defineWorkflowTool() from "eve/tools" and call ctx.agent(target, input) or ctx.ask(request) in its executor.`);
		}
		if (typeof n == `string` && (n === `workflow` || n.startsWith(`workflow/`))) throw Error(`${e.filePath}: Import from \`eve/workflow\` (or \`eve/workflow/api\`) instead of "${n}". Only documented exports are supported; other Workflow SDK subpaths and exports are not public eve APIs.`);
	});
	for (let t of r) {
		if (typeof t.directive != `string`) break;
		let n = readWorkflowDirective(t);
		if (n !== void 0) throw Error(`${JSON.stringify(n)} in "${e.filePath}" is a module-level directive. Put it as the first statement of the function it marks: a top-level "async function" declaration or the ${formatEntryPointMethods()} method of a default-exported defineWorkflowTool().`);
	}
	let i = /* @__PURE__ */ new Set();
	for (let e of r) {
		let t = e.type === `FunctionDeclaration` ? e : e.type === `ExportNamedDeclaration` && e.declaration?.type === `FunctionDeclaration` ? e.declaration : void 0;
		t !== void 0 && i.add(t);
	}
	let a = function(e) {
		let t = /* @__PURE__ */ new Set();
		let n = /* @__PURE__ */ new Set();
		for (let r of e) {
			if (r.type !== `ImportDeclaration`) continue;
			let e = r.source?.value;
			if (e === `eve` || e === `eve/tools`) for (let e of r.specifiers ?? []) {
				let r = e.local?.name;
				r !== void 0 && (e.type === `ImportNamespaceSpecifier` && n.add(r), e.type === `ImportSpecifier` && specifierName(e) === `defineWorkflowTool` && t.add(r));
			}
		}
		return {
			names: t,
			namespaces: n
		};
	}(r);
	let o = [...function(e) {
		let t = e.find((e) => e.type === `ExportDefaultDeclaration`)?.declaration;
		return inlineEntryPoints((t?.type === `CallExpression` ? t.arguments?.[0] : t) ?? void 0, `the default export`, (e) => e);
	}(r), ...function(e, t) {
		let n = [];
		for (let r of e) {
			let e = r.type === `ExportNamedDeclaration` ? r.declaration : r;
			if (e?.type === `VariableDeclaration` && e.kind === `const`) for (let r of e.declarations ?? []) {
				let e = r.id?.type === `Identifier` ? r.id.name : void 0;
				let i = unwrapExpression(r.init);
				e !== void 0 && i?.type === `CallExpression` && isWorkflowToolDefiner(i.callee, t) && n.push(...inlineEntryPoints(i.arguments?.[0], `"${e}"`, (t) => `${e}$${t}`));
			}
		}
		return n;
	}(r, a)];
	for (let e of o) i.add(e.fn);
	(function(e, t, n, r) {
		if (r.names.size === 0 && r.namespaces.size === 0) return;
		let i = t.find((e) => e.type === `ExportDefaultDeclaration`);
		visit(n, (n) => {
			if (n.type !== `CallExpression` || n === i?.declaration || !isWorkflowToolDefiner(n.callee, r)) return;
			let a = n.arguments?.[0];
			if (a?.type === `ObjectExpression`) for (let n of a.properties ?? []) {
				if (n.type !== `Property` || n.computed === !0) continue;
				let r = readPropertyName(n.key);
				if (r === void 0 || !WORKFLOW_TOOL_ENTRY_POINTS.some((e) => e === r)) continue;
				let i = unwrapExpression(n.value);
				let a = localFunction(t, i);
				if (a === void 0) continue;
				let o = readLeadingDirective(a);
				if (!(o === `use workflow` || o !== void 0 && a === i)) throw Error(`The "${r}" of a defineWorkflowTool() in "${e}" is ${a.type === `FunctionDeclaration` ? `the function "${a.id?.name}"` : describeFunction(a)} without "use workflow", so it can't run as a workflow. Declare it as a top-level "async function" that starts with "use workflow", and pass that function as "${r}".`);
			}
		});
	})(e.filePath, r, n, a);
	let s = function(e) {
		let t = [];
		return visit(e, (e) => {
			if (!isFunctionLike(e)) return;
			let n = readLeadingDirective(e);
			n !== void 0 && t.push({
				directive: n,
				fn: e
			});
		}), t;
	}(n);
	if (s.length === 0) return {
		hasDirectives: !1,
		hasWorkflowDirective: !1,
		source: e.source
	};
	let c = s.some((e) => e.directive === `use workflow`);
	for (let t of s) {
		if (!i.has(t.fn)) {
			let r = nestedToolEntryPoint(n, a, t.fn);
			throw Error(r === void 0 ? `${JSON.stringify(t.directive)} in "${e.filePath}" marks ${describeFunction(t.fn)}. Workflow directives must mark a top-level "async function" declaration or the ${formatEntryPointMethods()} method of a defineWorkflowTool() that is the default export or a top-level const.` : `${JSON.stringify(t.directive)} in "${e.filePath}" marks the "${r}" of a defineWorkflowTool() that isn't declared at the top level of the module, such as one created inside defineDynamic(). A workflow can't read the variables around it, so eve can only compile it at the top level: assign the defineWorkflowTool() to a top-level const, and return that const from defineDynamic().`);
		}
		if (t.fn.async !== !0) throw Error(`${JSON.stringify(t.directive)} in "${e.filePath}" marks ${describeFunction(t.fn)}, which is not async. Declare it with "async function".`);
		let r = o.find((e) => e.fn === t.fn);
		if (r !== void 0 && t.directive !== `use workflow`) throw Error(`"use step" in "${e.filePath}" marks ${r.owner}'s "${r.name}" method. A tool's "${r.name}" can be a workflow ("use workflow"); steps are the helper functions it calls.`);
	}
	let l = o.filter((e) => s.some((t) => t.fn === e.fn));
	if (l.length === 0) return {
		hasDirectives: !0,
		hasWorkflowDirective: c,
		source: e.source
	};
	for (let t of l) if (declaresTopLevelBinding(r, t.hoistedName)) throw Error(`"use workflow" in "${e.filePath}" marks the "${t.name}" method, but the module also declares a top-level "${t.hoistedName}" binding. eve hoists that method to a top-level "async function ${t.hoistedName}"; rename the existing binding.`);
	return {
		hasDirectives: !0,
		hasWorkflowDirective: c,
		source: function(e, t) {
			let n = [...t].sort((e, t) => (t.property.start ?? 0) - (e.property.start ?? 0));
			let r = e;
			let i = [];
			for (let e of n) {
				let t = hoistEntryPointMethod(r, e);
				r = t.source, i.unshift(t.declaration);
			}
			return `${r}${i.map((e) => `
${e}
`).join(``)}`;
		}(e.source, l)
	};
}
function isWorkflowToolDefiner(e, t) {
	return e?.type === `Identifier` ? t.names.has(e.name ?? ``) : e?.type !== `MemberExpression` || e.computed === !0 ? !1 : e.object?.type === `Identifier` && t.namespaces.has(e.object.name ?? ``) && readPropertyName(e.property) === `defineWorkflowTool`;
}
function localFunction(e, t) {
	if (t !== void 0) {
		if (isFunctionLike(t)) return t;
		if (t.type === `Identifier`) for (let n of e) {
			let e = n.type === `ExportNamedDeclaration` ? n.declaration : n;
			if (e != null) {
				if (e.type === `FunctionDeclaration` && e.id?.name === t.name) return e;
				if (e.type === `VariableDeclaration`) for (let n of e.declarations ?? []) {
					if (n.id?.name !== t.name) continue;
					let e = unwrapExpression(n.init);
					return e !== void 0 && isFunctionLike(e) ? e : void 0;
				}
			}
		}
	}
}
function unwrapExpression(e) {
	let t = isAstNode(e) ? e : void 0;
	for (; t !== void 0 && (t.type === `TSAsExpression` || t.type === `TSSatisfiesExpression` || t.type === `TSNonNullExpression` || t.type === `ParenthesizedExpression`);) t = isAstNode(t.expression) ? t.expression : void 0;
	return t;
}
function inlineEntryPoints(e, t, n) {
	if (e?.type !== `ObjectExpression`) return [];
	let r = [];
	for (let i of e.properties ?? []) {
		if (i.type !== `Property` || i.kind !== `init` || i.computed === !0) continue;
		let e = readPropertyName(i.key);
		let a = i.value;
		e !== void 0 && WORKFLOW_TOOL_ENTRY_POINTS.some((t) => t === e) && isAstNode(a) && isFunctionLike(a) && r.push({
			fn: a,
			hoistedName: n(e),
			name: e,
			owner: t,
			property: i
		});
	}
	return r;
}
function nestedToolEntryPoint(e, t, n) {
	let r;
	return visit(e, (e) => {
		if (r !== void 0 || e.type !== `CallExpression` || !isWorkflowToolDefiner(e.callee, t)) return;
		let i = e.arguments?.[0];
		if (i?.type === `ObjectExpression`) for (let e of i.properties ?? []) e.type === `Property` && e.value === n && (r = readPropertyName(e.key));
	}), r;
}
function hoistEntryPointMethod(e, t) {
	let { fn: n, hoistedName: r, name: i, property: a } = t;
	if (a.start === void 0 || a.end === void 0 || !isAstNode(n.body) || n.body.start === void 0 || n.body.end === void 0) throw Error(`Cannot hoist a "${i}" method without source ranges.`);
	let o = n.params ?? [];
	let s = o[0];
	let c = o[o.length - 1];
	let l = s?.start === void 0 || c?.end === void 0 ? `` : e.slice(s.start, c.end);
	let u = sliceNode(e, n.typeParameters);
	let d = sliceNode(e, n.returnType);
	let f = e.slice(n.body.start, n.body.end);
	let p = `async function${n.generator === !0 ? `*` : ``} ${r}${u}(${l})${d} ${f}`;
	let m = r === i ? i : `${i}: ${r}`;
	return {
		declaration: p,
		source: `${e.slice(0, a.start)}${m}${e.slice(a.end)}`
	};
}
function sliceNode(e, t) {
	return t == null || t.start === void 0 || t.end === void 0 ? `` : e.slice(t.start, t.end);
}
function declaresTopLevelBinding(e, t) {
	for (let n of e) {
		let e = n.type === `ExportNamedDeclaration` ? n.declaration : n;
		if (e != null) {
			if ((e.type === `FunctionDeclaration` || e.type === `ClassDeclaration`) && e.id?.name === t) return !0;
			if (e.type === `VariableDeclaration`) {
				for (let n of e.declarations ?? []) if (n.id?.name === t) return !0;
			}
			if (e.type === `ImportDeclaration`) {
				for (let n of e.specifiers ?? []) if (n.local?.name === t) return !0;
			}
		}
	}
	return !1;
}
function readLeadingDirective(e) {
	if (isAstNode(e.body) && e.body.type === `BlockStatement` && Array.isArray(e.body.body)) return readWorkflowDirective(e.body.body[0]);
}
function describeFunction(e) {
	return e.type === `FunctionDeclaration` ? e.id?.name === void 0 ? `a nested function declaration` : `the nested function "${e.id.name}"` : e.type === `ArrowFunctionExpression` ? `an arrow function` : e.id?.name === void 0 ? `a function expression` : `the function "${e.id.name}"`;
}
function readPropertyName(e) {
	if (e != null) {
		if (e.type === `Identifier`) return e.name;
		if (e.type === `Literal` && typeof e.value == `string`) return e.value;
	}
}
function isFunctionLike(e) {
	return e.type === `FunctionDeclaration` || e.type === `FunctionExpression` || e.type === `ArrowFunctionExpression`;
}
function specifierName(e) {
	let t = e.type === `ImportSpecifier` ? e.imported : e.local;
	return t?.name ?? t?.value;
}
function isRemovedWorkflowHelper(e) {
	if (e.type !== `ImportSpecifier` && e.type !== `ExportSpecifier`) return !1;
	let t = specifierName(e);
	return typeof t == `string` && REMOVED_WORKFLOW_HELPERS.has(t);
}
function visit(e, t) {
	if (!e.type?.startsWith(`TS`)) {
		t(e);
		for (let n of Object.values(e)) if (Array.isArray(n)) for (let e of n) isAstNode(e) && visit(e, t);
		else isAstNode(n) && visit(n, t);
	}
}
function isAstNode(e) {
	return typeof e == `object` && !!e && typeof e.type == `string`;
}
const LEGACY_WORKFLOW_FILES = /* @__PURE__ */ new Map([
	[`hosts/workflow/agent-sessions/steps`, `execution/agent-sessions/steps`],
	[`hosts/workflow/code-mode/agent-call`, `execution/code-mode/agent-call`],
	[`hosts/workflow/dynamic-workflow/program-step`, `execution/dynamic-workflow/program-step`],
	[`hosts/workflow/dynamic-workflow/security-step`, `execution/dynamic-workflow/security-step`],
	[`hosts/workflow/dynamic-workflow/tool`, `execution/dynamic-workflow/tool`],
	[`hosts/workflow/host/dispatch-step`, `execution/workflow-host/dispatch-step`],
	[`hosts/workflow/host/turn-step`, `execution/workflow-host/turn-step`],
	[`hosts/workflow/runtime/builtins`, `internal/workflow/builtins`],
	[`hosts/workflow/runtime/close-session-stream-step`, `execution/close-session-stream-step`],
	[`hosts/workflow/runtime/continuation-conflict-step`, `execution/continuation-conflict-step`],
	[`hosts/workflow/runtime/coordination-dispatch-step`, `execution/coordination-dispatch-step`],
	[`hosts/workflow/runtime/proxied-deliver-step`, `execution/proxied-deliver-step`],
	[`hosts/workflow/runtime/report-dropped-wire-payload-step`, `execution/report-dropped-wire-payload-step`],
	[`hosts/workflow/runtime/settle-cancelled-turn-step`, `execution/settle-cancelled-turn-step`],
	[`hosts/workflow/runtime/terminal-session-completion-step`, `execution/terminal-session-completion-step`],
	[`hosts/workflow/runtime/terminal-session-failure-step`, `execution/terminal-session-failure-step`],
	[`hosts/workflow/runtime/terminate-child-sessions-step`, `execution/terminate-child-sessions-step`],
	[`hosts/workflow/sandbox/bash-job-steps`, `execution/sandbox/bash-job-steps`],
	[`hosts/workflow/sandbox/bash-job-workflow`, `execution/sandbox/bash-job-workflow`],
	[`hosts/workflow/session/end-sandbox-step`, `execution/session/end-sandbox-step`],
	[`hosts/workflow/session/entry`, `execution/session/entry`],
	[`hosts/workflow/session/handoff-steps`, `execution/session/handoff-steps`],
	[`hosts/workflow/session/idle-sandbox-step`, `execution/session/idle-sandbox-step`],
	[`hosts/workflow/session/ingest-delivery-step`, `execution/session/ingest-delivery-step`],
	[`hosts/workflow/session/prewarm-step`, `execution/session/prewarm-step`],
	[`hosts/workflow/session/settle-control-delivery-step`, `execution/session/settle-control-delivery-step`],
	[`hosts/workflow/session/settle-duplicate-delivery-step`, `execution/session/settle-duplicate-delivery-step`],
	[`hosts/workflow/session/task-tool-tracing-step`, `execution/session/task-tool-tracing-step`],
	[`hosts/workflow/session/timeout-steps`, `execution/session/timeout-steps`],
	[`hosts/workflow/session/timeout-workflow`, `execution/session/timeout-workflow`],
	[`hosts/workflow/subagents/adapter`, `subagents/adapter`],
	[`hosts/workflow/subagents/event-proxy-step`, `subagents/event-proxy-step`],
	[`hosts/workflow/subagents/parent-notification`, `subagents/parent-notification`],
	[`hosts/workflow/subagents/workflow`, `runtime/subagents/workflow`],
	[`hosts/workflow/subscriptions/steps`, `runtime/subscriptions/steps`],
	[`hosts/workflow/subscriptions/workflow`, `runtime/subscriptions/workflow`],
	[`hosts/workflow/tasks/steps`, `execution/tasks/steps`],
	[`hosts/workflow/tool-stubs/steps`, `execution/tool-stubs/steps`],
	[`hosts/workflow/tools/agent-router-workflow`, `execution/tools/agent-router-workflow`],
	[`hosts/workflow/tools/apply-run-messages-step`, `execution/tools/workflow/apply-run-messages-step`],
	[`hosts/workflow/tools/interrupt`, `execution/tools/workflow/interrupt`],
	[`hosts/workflow/tools/provided/ask-question-workflow`, `tools/provided/ask-question-workflow`],
	[`hosts/workflow/tools/provided/sleep-workflow`, `tools/provided/sleep-workflow`],
	[`hosts/workflow/tools/resume-hook-step`, `execution/tools/workflow/resume-hook-step`],
	[`hosts/workflow/tools/withdraw-step`, `execution/tools/workflow/withdraw-step`],
	[`hosts/workflow/tools/workflow`, `execution/tools/workflow/workflow`]
]);
function preserveFrameworkWorkflowFilename(e) {
	let t = /^(.*\bsrc\/)(hosts\/workflow\/.+?)(\.[cm]?[jt]sx?)$/.exec(e);
	if (t === null) return e;
	let [, n, r, i] = t;
	let a = LEGACY_WORKFLOW_FILES.get(r);
	return a === void 0 ? e : `${n}${a}${i}`;
}
const BUILTIN_STEP_NAMES = /* @__PURE__ */ new Set([
	`__builtin_response_array_buffer`,
	`__builtin_response_json`,
	`__builtin_response_text`,
	`__builtin_set_attributes`
]);
async function transformWorkflowDirectives(e) {
	if (e.mode === !1 || !mayContainWorkflowDirective(e.source)) return {
		code: e.source,
		workflowManifest: {}
	};
	let t = await parseWorkflowSource(e.filename, e.source);
	let n = findDirectiveFunctions(t);
	let r = e.authorizeSteps === !0;
	let i = r && n.some((e) => e.directive === `use step` && !BUILTIN_STEP_NAMES.has(e.name));
	if (n.length === 0) return {
		code: e.source,
		workflowManifest: {}
	};
	let a = e.moduleSpecifier ?? `./${stripJavaScriptExtension(e.filename)}`;
	let o = e.stableModuleSpecifier ?? a;
	let s = e.framework && e.moduleSpecifier === void 0 ? a.replace(/^\.\/dist\/src\//, `./src/`) : a;
	let c = {};
	let l = [];
	let u = [];
	let d = !1;
	let f = e.authored ? `eve/internal/workflow-step-execution` : `#hosts/workflow/tools/step-execution.js`;
	for (let t of n) {
		if (t.directive === `use step`) {
			let n = createStepId(s, t.name);
			c.steps ??= {};
			let i = c.steps[e.filename] ??= {};
			i[t.name] = { stepId: n };
			let a = authorizationTwinId(s, t.name, r);
			if (a !== void 0 && (i[`${t.name}${AUTHORIZATION_STEP_SUFFIX}`] = { stepId: a }), e.mode === `workflow`) {
				let e = t.exportPrefix.length > 0 ? `export ` : ``;
				l.push({
					end: t.rangeEnd,
					start: t.rangeStart,
					text: `${e}var ${t.name} = ${createStepProxy(s, t.name, r)};`
				});
			} else if (e.mode !== `metadata`) {
				if (l.push({
					end: t.directiveEnd,
					start: t.directiveStart,
					text: ``
				}), e.mode === `step`) {
					d = !0;
					let e = a === void 0 ? t.name : `withWorkflowStepScope(${t.name})`;
					u.push(`registerStepFunction(${JSON.stringify(n)}, ${e});`), a !== void 0 && u.push(`registerStepFunction(${JSON.stringify(a)}, withWorkflowStepAuthorization(${t.name}));`);
				} else u.push(`${t.name}.stepId = ${JSON.stringify(n)};`);
			}
			continue;
		}
		let n = createWorkflowId(e.stableWorkflowNames?.has(t.name) === !0 ? o : a, t.name);
		c.workflows ??= {};
		let i = c.workflows[e.filename] ??= {};
		i[t.name] = { workflowId: n }, e.mode === `workflow` ? (l.push({
			end: t.directiveEnd,
			start: t.directiveStart,
			text: ``
		}), u.push(`${t.name}.workflowId = ${JSON.stringify(n)};`), u.push(`globalThis.__private_workflows.set(${JSON.stringify(n)}, ${t.name});`)) : (e.mode === `metadata` || l.push({
			end: t.directiveEnd,
			start: t.directiveStart,
			text: `throw new Error(${JSON.stringify(`You attempted to execute workflow ${t.name} function directly. To start a workflow, use start(${t.name}) from eve/workflow/api`)});`
		}), u.push(`${t.name}.workflowId = ${JSON.stringify(n)};`));
	}
	let p = `/**__internal_workflows${JSON.stringify(c)}*/;`;
	let m = [];
	d && m.push(`import { registerStepFunction } from "workflow/internal/private";`), i && e.mode === `workflow` ? m.push(`import { workflowToolStep } from ${JSON.stringify(`#hosts/workflow/tools/step.js`)};`) : i && d && m.push(`import { withWorkflowStepAuthorization, withWorkflowStepScope } from ${JSON.stringify(f)};`);
	let h = [...m, p].join(`
`);
	let g = n.some((e) => e.directive === `use workflow`);
	if (e.mode === `workflow` && !g && e.authored !== !0) return {
		code: `${h}
${function(e, t, n, r, i) {
			let a = function(e, t) {
				let n = [];
				let r = function(e) {
					let t = /* @__PURE__ */ new Map();
					for (let n of e.body ?? []) if (isLocalReExportDeclaration(n)) for (let e of n.specifiers ?? []) {
						let n = e.local?.name;
						let r = e.exported?.name ?? n;
						if (n !== void 0 && r !== void 0) {
							let e = t.get(n) ?? [];
							e.push(r), t.set(n, e);
						}
					}
					return t;
				}(t);
				for (let i of t.body ?? []) if (i.type === `ExportNamedDeclaration` && i.declaration?.type === `VariableDeclaration` && i.declaration.kind === `const` && i.start !== void 0 && i.end !== void 0 && (i.declaration.declarations ?? []).every(isLiteralValueDeclarator)) n.push(e.slice(i.start, i.end).trim());
				else if (i.type === `VariableDeclaration` && (i.kind === `const` || i.kind === `var` || i.kind === `let`)) for (let t of i.declarations ?? []) {
					if (!isLiteralValueDeclarator(t) || t.start === void 0 || t.end === void 0) continue;
					let a = t.id?.name;
					if (a === void 0) continue;
					let o = r.get(a);
					if (o === void 0 || o.length === 0) continue;
					let s = e.slice(t.start, t.end).trim();
					let c = o.map((e) => e === a ? a : `${a} as ${e}`);
					n.push(`${i.kind} ${s};
export { ${c.join(`, `)} };`);
				}
				return n;
			}(e, t);
			let o = n.filter((e) => e.directive === `use step`).map((e) => `${e.exported ? `export ` : ``}var ${e.name} = ${createStepProxy(r, e.name, i)};`);
			let s = [...a, ...o];
			return s.length > 0 ? `${s.join(`
`)}
` : ``;
		}(e.source, t, n, s, r)}`,
		workflowManifest: c
	};
	if (e.mode === `workflow` && e.authored === !0) {
		let e = new Set(n.filter((e) => e.directive === `use step`).map((e) => e.rangeStart));
		l.push(...function(e, t) {
			let n = /* @__PURE__ */ new Set();
			for (let t of e.body ?? []) {
				if (t.type !== `ImportDeclaration`) continue;
				let e = t.source?.value;
				if (typeof e == `string` && /^eve(?:\/|$)/.test(e) && !NON_DEFINER_EVE_SPECIFIERS.has(e)) for (let e of readValueImportBindings(t)) n.add(e);
			}
			if (n.size === 0) return [];
			let r = /* @__PURE__ */ new Set();
			let i = /* @__PURE__ */ new Set();
			let a = /* @__PURE__ */ new Map();
			for (let t of e.body ?? []) {
				if (t.start === void 0 || t.end === void 0) continue;
				if (t.type === `ExportDefaultDeclaration`) {
					isEveDefinerCall(t.declaration, n) && r.add(t);
					continue;
				}
				let e = t.type === `ExportNamedDeclaration` ? t.declaration : t;
				if (e?.type !== `VariableDeclaration` || e.declarations?.length !== 1) continue;
				let i = e.declarations[0];
				let o = i.id?.name;
				o !== void 0 && i.init != null && isEveDefinerCall(i.init, n) && a.set(t, {
					init: i.init,
					name: o
				});
			}
			let o = a.size > 0;
			for (; o;) {
				o = !1;
				let n = /* @__PURE__ */ new Set();
				for (let i of e.body ?? []) {
					if (r.has(i) || isLocalReExportDeclaration(i) || i.start !== void 0 && t.has(i.start)) continue;
					let e = a.get(i);
					if (e === void 0) collectAstReferencedIdentifiers(i, n);
					else {
						let t = collectAstReferencedIdentifiers(e.init);
						t.delete(e.name);
						for (let e of t) n.add(e);
					}
				}
				for (let [e, t] of a) n.has(t.name) || (r.add(e), i.add(t.name), a.delete(e), o = !0);
			}
			let s = [];
			for (let e of r) s.push({
				end: e.end,
				start: e.start,
				text: ``
			});
			if (i.size > 0) for (let t of e.body ?? []) {
				if (!isLocalReExportDeclaration(t) || t.start === void 0 || t.end === void 0) continue;
				let e = t.specifiers ?? [];
				let n = e.filter((e) => e.exportKind === `type` || !i.has(e.local?.name ?? ``));
				if (n.length !== e.length) {
					if (n.length === 0) s.push({
						end: t.end,
						start: t.start,
						text: ``
					});
					else {
						let e = n.map((e) => {
							let t = e.exportKind === `type` ? `type ` : ``;
							let n = e.local?.name ?? ``;
							let r = typeof e.exported?.value == `string` ? JSON.stringify(e.exported.value) : e.exported?.name ?? n;
							return `${t}${n === r ? n : `${n} as ${r}`}`;
						});
						s.push({
							end: t.end,
							start: t.start,
							text: `export { ${e.join(`, `)} };`
						});
					}
				}
			}
			return s;
		}(t, e));
	}
	let _ = applySourceReplacements(e.source, l);
	return {
		code: `${h}
${e.mode === `workflow` ? await stripUnusedValueImports(e.filename, _) : _}${u.length > 0 ? `
${u.join(`
`)}
` : ``}`,
		workflowManifest: c
	};
}
async function parseWorkflowSource(e, t) {
	return await parseWorkflowSourceAst(e, t);
}
const AUTHORIZATION_STEP_SUFFIX = `:eve-authorization`;
function authorizationTwinId(e, t, n) {
	if (n && !BUILTIN_STEP_NAMES.has(t)) return createStepId(e, `${t}${AUTHORIZATION_STEP_SUFFIX}`);
}
function createStepProxy(e, t, n) {
	let useStep = (e) => `globalThis[Symbol.for("WORKFLOW_USE_STEP")](${JSON.stringify(e)})`;
	let r = useStep(createStepId(e, t));
	let i = authorizationTwinId(e, t, n);
	return i === void 0 ? r : `workflowToolStep(${r}, ${useStep(i)})`;
}
function findDirectiveFunctions(e) {
	let t = [];
	let n = function(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of e.body ?? []) if (isLocalReExportDeclaration(n)) for (let e of n.specifiers ?? []) {
			let n = e.local?.name;
			n !== void 0 && t.add(n);
		}
		return t;
	}(e);
	for (let r of e.body ?? []) {
		let e = readTopLevelFunctionDeclaration(r);
		if (e === null) continue;
		let i = e.fn;
		let a = i.id?.name;
		let o = readBlockStatements(i.body);
		if (i.async !== !0 || a === void 0 || o === void 0) continue;
		let s = readFunctionDirective(o[0]);
		s !== null && t.push({
			directive: s.value,
			directiveEnd: s.end,
			directiveStart: s.start,
			exportPrefix: e.exported ? `export ` : ``,
			exported: e.exported || n.has(a),
			name: a,
			rangeEnd: e.end,
			rangeStart: e.start
		});
	}
	return t;
}
function readTopLevelFunctionDeclaration(e) {
	return e.type === `FunctionDeclaration` ? readFunctionDeclarationRange(e, !1, e) : e.type !== `ExportNamedDeclaration` || e.declaration?.type !== `FunctionDeclaration` ? null : readFunctionDeclarationRange(e.declaration, !0, e);
}
function readFunctionDeclarationRange(e, t, n) {
	return e.start === void 0 || e.end === void 0 || n.start === void 0 || n.end === void 0 ? null : {
		end: n.end,
		exported: t,
		fn: e,
		start: n.start
	};
}
function readBlockStatements(e) {
	return e === void 0 || function(e) {
		return Array.isArray(e);
	}(e) ? e : e.body;
}
function readFunctionDirective(e) {
	let t = readWorkflowDirective(e);
	return t === void 0 || e?.start === void 0 || e.end === void 0 ? null : {
		end: e.end,
		start: e.start,
		value: t
	};
}
function applySourceReplacements(e, t) {
	let n = ``;
	let r = 0;
	for (let i of [...t].sort((e, t) => e.start - t.start)) n += e.slice(r, i.start), n += i.text, r = i.end;
	return n + e.slice(r);
}
const NON_DEFINER_EVE_SPECIFIERS = /* @__PURE__ */ new Set([
	`eve/experimental/workflow`,
	`eve/extension`,
	`eve/workflow`,
	`eve/workflow/api`
]);
function unwrapTypeExpression(e) {
	let t = e;
	for (; t != null && (t.type === `TSAsExpression` || t.type === `TSSatisfiesExpression` || t.type === `TSNonNullExpression` || t.type === `TSTypeAssertion` || t.type === `ParenthesizedExpression`);) t = t.expression;
	return t;
}
function isEveDefinerCall(e, t) {
	let n = unwrapTypeExpression(e);
	if (n?.type !== `CallExpression`) return !1;
	let r = n.callee;
	let i = r?.type === `MemberExpression` ? r.object : r;
	return i?.type === `Identifier` && t.has(i.name ?? ``);
}
function isLocalReExportDeclaration(e) {
	return e.type === `ExportNamedDeclaration` && e.exportKind !== `type` && (e.declaration === void 0 || e.declaration === null) && (e.source === void 0 || e.source === null);
}
async function stripUnusedValueImports(e, t) {
	let n = await parseWorkflowSource(e, t);
	let r = function(e) {
		return collectAstReferencedIdentifiers(e);
	}(n);
	let i = [];
	for (let e of n.body ?? []) {
		if (e.type !== `ImportDeclaration` || e.start === void 0 || e.end === void 0) continue;
		let n = readValueImportBindings(e);
		n.length > 0 && n.every((e) => !r.has(e)) && i.push({
			end: extendRemovalEnd(t, e.end),
			start: e.start,
			text: ``
		});
	}
	return i.length > 0 ? applySourceReplacements(t, i) : t;
}
function isLiteralValueDeclarator(e) {
	return function(e) {
		let t = unwrapTypeExpression(e);
		return t == null ? !1 : t.type === `Literal` ? t.value === null || typeof t.value == `boolean` || typeof t.value == `number` || typeof t.value == `string` : t.type === `TemplateLiteral` && (t.expressions ?? []).length === 0 || t.type === `UnaryExpression` && t.argument?.type === `Literal` && typeof t.argument.value == `number`;
	}(e.init);
}
function readValueImportBindings(e) {
	return e.importKind === `type` ? [] : (e.specifiers ?? []).filter((e) => e.importKind !== `type`).map((e) => e.local?.name).filter((e) => e !== void 0);
}
function extendRemovalEnd(e, t) {
	let n = t;
	for (; n < e.length && (e[n] === ` ` || e[n] === `	`);) n += 1;
	return e[n] === `\r` && e[n + 1] === `
` ? n + 2 : e[n] === `
` ? n + 1 : n;
}
function stripJavaScriptExtension(e) {
	return e.replace(/\.(?:[cm]?[jt]sx?)$/, ``);
}
function createWorkflowId(e, t) {
	return `workflow//${e}//${t}`;
}
function createStepId(e, t) {
	return BUILTIN_STEP_NAMES.has(t) ? t : `step//${e}//${t}`;
}
const packageJsonCache = /* @__PURE__ */ new Map();
const projectDepsCache = /* @__PURE__ */ new Map();
async function applyWorkflowTransform(e, t, n, r, i, a = /* @__PURE__ */ new Set([
	...STABLE_WORKFLOW_NAMES,
	"agentToolServeWorkflow",
	"programAgentCallWorkflow"
]), o) {
	let s = i ?? process.cwd();
	let c = r === void 0 ? isAbsolute(e) ? e : join(s, e) : r;
	let { moduleSpecifier: l, stableModuleSpecifier: u } = resolveModuleSpecifier(c, s, n === `metadata`);
	let d = r === void 0 ? void 0 : function(e, t, n) {
		if (n !== void 0 && isAbsolute(e)) {
			let t = toRealPath(e).replace(/\\/g, `/`);
			let r = toRealPath(n.sourceRoot);
			let i = [[r, ``], [join(dirname(r), "_chunks"), `(chunks)`]];
			for (let [e, r] of i) {
				let i = e.replace(/\\/g, `/`).replace(/\/$/, ``);
				if (t.startsWith(`${i}/`)) {
					let e = t.slice(i.length + 1);
					let a = `@eve-mount/[${n.mountId}]${r}/`;
					return {
						filename: `${a}${e}`,
						moduleSpecifier: `${a}${stripJavaScriptExtension(e)}`
					};
				}
			}
		}
		if (isAuthoredApplicationModule(e, t)) return {
			filename: authoredRelativePath(e, t),
			moduleSpecifier: function(e, t) {
				let n = stripJavaScriptExtension(authoredRelativePath(e, t));
				return n.startsWith(`../`) ? n : `./${n}`;
			}(e, t)
		};
	}(r, s, o);
	if (d !== void 0) {
		let e = n === !1 ? void 0 : await prepareAuthoredWorkflowDirectives({
			filePath: r,
			source: t
		});
		return transformWorkflowDirectives({
			authored: !0,
			authorizeSteps: !0,
			filename: d.filename,
			mode: e?.hasDirectives === !0 && n,
			moduleSpecifier: d.moduleSpecifier,
			source: e?.source ?? t,
			stableModuleSpecifier: void 0,
			stableWorkflowNames: a
		});
	}
	let f = findPackageJson(c)?.name === "eve";
	return transformWorkflowDirectives({
		authorizeSteps: function(e) {
			if (!isAbsolute(e)) return !1;
			let t = toRealPath(e).replace(/\\/g, `/`);
			if (isInNodeModules(t)) return !1;
			let n = findPackageJson(t);
			if (n?.name !== "eve") return !1;
			let r = toRealPath(n.dir).replace(/\\/g, `/`).replace(/\/$/, ``);
			return t.startsWith(`${r}/src/testing/`);
		}(c),
		filename: f ? preserveFrameworkWorkflowFilename(e) : e,
		framework: f,
		mode: n,
		moduleSpecifier: l,
		source: t,
		stableModuleSpecifier: u,
		stableWorkflowNames: a
	});
}
function isAuthoredApplicationModule(e, t) {
	if (!isAbsolute(e)) return !1;
	let n = toRealPath(t).replace(/\\/g, `/`).replace(/\/$/, ``);
	let r = toRealPath(e).replace(/\\/g, `/`);
	if (isInNodeModules(r)) return !1;
	if (!r.startsWith(`${n}/`)) {
		let e = findPackageRoot(n);
		if (e === null || findPackageRoot(dirname(r)) !== e) return !1;
	}
	return findPackageJson(r)?.name !== "eve";
}
function authoredRelativePath(e, t) {
	return toRelativeImportPath(toRealPath(e), toRealPath(t)).replace(/^\.\//, ``);
}
const packageRootCache = /* @__PURE__ */ new Map();
function findPackageRoot(e) {
	let t = packageRootCache.get(e);
	if (t !== void 0) return t;
	let n = dirname(e);
	let r = existsSync(join(e, `package.json`)) ? e : n === e ? null : findPackageRoot(n);
	return packageRootCache.set(e, r), r;
}
function toRealPath(e) {
	try {
		return realpathSync(e);
	} catch {
		return resolve(e);
	}
}
function resolveModuleSpecifier(e, t, n = !1) {
	let r = isInNodeModules(e);
	let i = !r && isWorkspacePackage(e, t);
	let a = findPackageJson(e);
	if (n && a !== null) return {
		moduleSpecifier: `${a.name}@${a.version}`,
		stableModuleSpecifier: a.name
	};
	if (!r && !i) return {
		moduleSpecifier: void 0,
		stableModuleSpecifier: a?.name === "eve" ? "eve" : void 0
	};
	if (a === null) return {
		moduleSpecifier: void 0,
		stableModuleSpecifier: void 0
	};
	let o = resolveExportSubpath(e, a);
	let s = o ? `${a.name}${o}` : a.name;
	return {
		moduleSpecifier: `${s}@${a.version}`,
		stableModuleSpecifier: s
	};
}
function findPackageJson(e) {
	let t = dirname(e);
	let n = [];
	for (; t !== dirname(t);) {
		let e = packageJsonCache.get(t);
		if (e !== void 0) {
			for (let t of n) packageJsonCache.set(t, e);
			return e;
		}
		n.push(t);
		let r = join(t, `package.json`);
		if (existsSync(r)) try {
			let e = JSON.parse(readFileSync(r, `utf8`));
			if (typeof e.name == `string` && typeof e.version == `string`) {
				let r = {
					dir: t,
					exports: e.exports,
					main: e.main,
					module: e.module,
					name: e.name,
					version: e.version
				};
				packageJsonCache.set(t, r);
				for (let e of n) packageJsonCache.set(e, r);
				return r;
			}
		} catch {}
		t = dirname(t);
	}
	for (let e of n) packageJsonCache.set(e, null);
	return null;
}
function resolveExportSubpath(e, t) {
	if (t.exports === null || typeof t.exports != `object` || Array.isArray(t.exports)) return ``;
	let n = e.replace(/\\/g, `/`);
	let r = t.dir.replace(/\\/g, `/`);
	let i = n.startsWith(`${r}/`) ? `./${n.substring(r.length + 1)}` : null;
	if (i === null) return ``;
	for (let [e, n] of Object.entries(t.exports)) {
		let t = resolveExportTarget(n);
		if (t !== null && normalizeExportPath(t) === i) return e === `.` ? `` : e.substring(1);
	}
	return ``;
}
function resolveExportTarget(e) {
	if (typeof e == `string`) return e;
	if (Array.isArray(e)) {
		for (let t of e) {
			let e = resolveExportTarget(t);
			if (e !== null) return e;
		}
		return null;
	}
	if (typeof e == `object` && e) for (let t of [
		`workflow`,
		`default`,
		`require`,
		`import`,
		`node`
	]) {
		let n = resolveExportTarget(e[t]);
		if (n !== null) return n;
	}
	return null;
}
function normalizeExportPath(e) {
	return e.startsWith(`./`) ? e : `./${e}`;
}
function isInNodeModules(e) {
	return e.split(sep).join(`/`).includes(`/node_modules/`);
}
function getProjectDependencies(e) {
	let t = projectDepsCache.get(e);
	if (t !== void 0) return t;
	let n = /* @__PURE__ */ new Set();
	let r = join(e, `package.json`);
	if (existsSync(r)) try {
		let e = JSON.parse(readFileSync(r, `utf8`));
		for (let t of [
			`dependencies`,
			`devDependencies`,
			`peerDependencies`,
			`optionalDependencies`
		]) {
			let r = e[t];
			if (typeof r == `object` && r && !Array.isArray(r)) for (let e of Object.keys(r)) n.add(e);
		}
	} catch {}
	return projectDepsCache.set(e, n), n;
}
function isWorkspacePackage(e, t) {
	if (isInNodeModules(e)) return !1;
	let n = findPackageJson(e);
	return n === null || resolve(n.dir) === resolve(t) ? !1 : getProjectDependencies(t).has(n.name);
}
function toRelativeImportPath(e, t) {
	let n = t.replace(/\\/g, `/`);
	let r = e.replace(/\\/g, `/`);
	let i = r.startsWith(`${n}/`) ? r.substring(n.length + 1) : relative(t, e).replace(/\\/g, `/`);
	return i.startsWith(`.`) || (i = `./${i}`), i;
}
const AUTHORED_BUNDLED_MODULE_EXTENSION = /\.[cm]?[jt]sx?$/;
const AUTHORED_MODULE_BUNDLE_DIRECTORY_PATH = join(`node_modules`, `.cache`, `eve`, `authored-modules`);
const inFlightModuleLoads = /* @__PURE__ */ new Map();
function loadAuthoredModuleNamespace(e, t = {}) {
	let n = function(e, t) {
		return `${e}\0${normalizeExternalDependencies(t.externalDependencies).join(`\0`)}\0${t.extension?.mountId ?? ``}\0${t.extension?.evaluationId ?? ``}\0${t.appRoot ?? ``}`;
	}(resolve(e), t);
	let r = inFlightModuleLoads.get(n);
	if (r !== void 0) return r;
	let i = (async () => {
		try {
			return await doLoadAuthoredModuleNamespace(e, t);
		} finally {
			inFlightModuleLoads.delete(n);
		}
	})();
	return inFlightModuleLoads.set(n, i), i;
}
async function doLoadAuthoredModuleNamespace(e, t) {
	let n = AUTHORED_BUNDLED_MODULE_EXTENSION.test(e) ? await loadBundledAuthoredModule(e, t) : await import(createFileImportSpecifier(e));
	return expectObjectRecord(interopAuthoredModuleNamespace(n), `Expected "${e}" to export a module namespace object.`);
}
function createFileImportSpecifier(e) {
	let t = e.replaceAll(`\\`, `/`);
	return /^[A-Za-z]:\//.test(t) ? `file:///${encodeURI(t)}` : t.startsWith(`/`) ? `file://${encodeURI(t)}` : t;
}
async function bundleAuthoredModuleCode(e, t = {}) {
	let n = resolveAuthoredPackageRoot(e);
	let r = t.extension?.entry;
	let i = t.extension?.mountId;
	let a = r === void 0 ? [] : [...t.extension?.ancestors ?? [], {
		...r,
		mountId: i
	}];
	let o = r === void 0 && i !== void 0 && t.extension?.sourceRoot !== void 0 ? {
		mountId: i,
		sourceRoot: t.extension.sourceRoot
	} : void 0;
	return await buildAuthoredModuleBundle(e, t, {
		packageBoundaryPlugin: createRuntimeLoaderPackageBoundaryPlugin({
			externalDependencies: normalizeExternalDependencies(t.externalDependencies),
			packageRoot: n,
			ownedPackageRoots: a.map((e) => findAuthoredPackageRoot(e.sourceRoot)).filter((e) => e !== void 0),
			extensionSpecifiers: collectExtensionBundleSpecifiers(a)
		}),
		plugins: [
			...r === void 0 ? [] : [{
				name: `eve-compile-mount-entry`,
				resolveId(e) {
					if (e === `\0eve-compile-mount-entry` || e.startsWith(`\0eve-compile-mount-init-`)) return e;
				},
				load(t) {
					if (t.startsWith(`\0eve-compile-mount-init-`)) {
						let e = Number(t.slice(24));
						let n = a[e];
						if (n === void 0 || n.declarationPath === void 0) return;
						let r = JSON.stringify(tagExtensionMountId(n.declarationPath, n.mountId));
						return n.config === void 0 ? `import ${r};` : `import _ext from ${r}; const _bind = _ext?.[Symbol.for("eve.extension-bind-validated")]; if (typeof _bind === "function") _bind(${JSON.stringify(n.config)}); else if (typeof _ext === "function") _ext(${JSON.stringify(n.config)});`;
					}
					if (t !== `\0eve-compile-mount-entry`) return;
					let n = a.map((e, t) => e.declarationPath === void 0 ? `import ${JSON.stringify(tagExtensionMountId(e.mountSourcePath, e.mountId))};` : `import ${JSON.stringify(`\0eve-compile-mount-init-${t}`)};`);
					let r = tagExtensionMountId(e, i);
					return `${n.join(` `)} export * from ${JSON.stringify(r)}; import entry from ${JSON.stringify(r)}; export default entry;`;
				}
			}],
			createAuthoredWorkflowDirectivePlugin({
				appRoot: t.appRoot ?? n,
				extensionMounts: a,
				fixedExtensionMount: o
			}),
			...r === void 0 ? [] : [createExtensionMountPlugin(a)]
		],
		sourcemap: evaluatedBundleSourcemap()
	});
}
async function buildAuthoredModuleBundle(e, t, n) {
	let r = resolveAuthoredPackageRoot(e);
	try {
		return (await buildSingleRolldownChunk(`authored module for "${e}"`, {
			...createAuthoredModuleBuildOptions({
				packageBoundaryPlugin: n.packageBoundaryPlugin,
				packageRoot: r,
				plugins: [...n.plugins, t.extension === void 0 ? null : createFixedMountScopePlugin(t.extension.mountId)]
			}),
			input: t.extension?.entry === void 0 ? e : `\0eve-compile-mount-entry`,
			output: {
				comments: !1,
				format: `esm`,
				sourcemap: n.sourcemap
			}
		})).code;
	} catch (t) {
		throw createAuthoredModuleBundleError(e, t);
	}
}
function createAuthoredWorkflowDirectivePlugin(e) {
	let t = isInProcessCompile();
	return {
		name: `eve-authored-workflow-directives`,
		transform: {
			filter: {
				id: /\.[cm]?[jt]sx?(?:\?|$)/,
				code: WORKFLOW_DIRECTIVE_CODE_FILTER
			},
			async handler(n, r) {
				if (t || isInProcessCompile()) return;
				let { filePath: i } = parseExtensionMountId(r);
				if (!AUTHORED_BUNDLED_MODULE_EXTENSION.test(i)) return;
				let a = resolveExtensionMountForId(r, e.extensionMounts, e.fixedExtensionMount);
				if (a === void 0 && (isNodeModulesPath$1(i) || !isAuthoredApplicationModule(i, e.appRoot))) return;
				let o = await applyWorkflowTransform(i, n, `client`, i, e.appRoot, void 0, a);
				return e.recorder?.record(r, o.workflowManifest), o.code === n ? void 0 : {
					code: o.code,
					map: null
				};
			}
		}
	};
}
async function loadBundledAuthoredModule(e, t) {
	let n = t.extension === void 0 ? await t.graph?.entryPath(e, t.externalDependencies ?? []) : void 0;
	let r = n === void 0 ? await writeAuthoredModuleBundle(e, t) : createFileImportSpecifier(n);
	try {
		return await import(r);
	} catch (t) {
		throw createAuthoredModuleEvaluationError(e, t);
	}
}
async function writeAuthoredModuleBundle(e, t) {
	let n = await bundleAuthoredModuleCode(e, t);
	let r = normalizeExternalDependencies(t.externalDependencies);
	let i = createHash(`sha1`).update(e).update(`\0`).update(r.join(`\0`)).update(`\0`).update(t.extension?.mountId ?? ``).update(`\0`).update(n).digest(`hex`);
	let o = writeAuthoredModuleCacheFile(join(resolveAuthoredPackageRoot(e), AUTHORED_MODULE_BUNDLE_DIRECTORY_PATH), `${i}.mjs`, n);
	let s = t.extension?.evaluationId ?? ``;
	return `${createFileImportSpecifier(o)}?v=${i}&instance=${encodeURIComponent(s)}`;
}
function resolveSandboxCacheDirectory(e) {
	return join(e, `.eve`, `sandbox-cache`);
}
const RESOURCE_WORKSPACE_DIRECTORY = `workspace`;
const RESOURCE_SKILLS_DIRECTORY = `skills`;
async function materializeWorkspaceDirectory(e) {
	let t = await readdir(e, { withFileTypes: !0 });
	let hasDirectory = (e) => t.some((t) => t.name === e && t.isDirectory());
	let n = hasDirectory(RESOURCE_WORKSPACE_DIRECTORY);
	let r = hasDirectory(RESOURCE_SKILLS_DIRECTORY);
	return !n && !r ? {
		skills: [],
		workspace: await readResourceTree(e)
	} : {
		skills: r ? await readResourceTree(join(e, RESOURCE_SKILLS_DIRECTORY)) : [],
		workspace: n ? await readResourceTree(join(e, RESOURCE_WORKSPACE_DIRECTORY)) : []
	};
}
async function readResourceTree(e) {
	let t = [];
	return await addResourceFiles({
		files: t,
		relativeDirectoryPath: `.`,
		sourceDirectoryPath: e
	}), t.sort((e, t) => e.relativePath.localeCompare(t.relativePath)), t;
}
async function addResourceFiles(e) {
	let t = await readdir(e.sourceDirectoryPath, { withFileTypes: !0 });
	for (let n of t) {
		if (!n.isDirectory() && !n.isFile()) continue;
		let t = join(e.sourceDirectoryPath, n.name);
		let r = posix.join(e.relativeDirectoryPath, n.name);
		n.isDirectory() ? await addResourceFiles({
			files: e.files,
			relativeDirectoryPath: r,
			sourceDirectoryPath: t
		}) : e.files.push({
			content: await readFile(t),
			relativePath: r
		});
	}
}
const diskPreparedArtifactStore = { async write(e) {
	await writeSandboxPreparedArtifactsManifest(e);
} };
async function prewarmSandboxes(e) {
	let t = await collectPrewarmTargets(e);
	if (t.length === 0) return;
	let n = e.preparedArtifactStore ?? diskPreparedArtifactStore;
	let r = e.dispatch ?? (async ({ context: e, provider: t }) => await t.implementation.prepare(e));
	e.log?.(`eve: initializing ${formatSandboxTemplateCount(t.length)}...`);
	let i = await Promise.allSettled(t.map(async ({ label: t, nodeId: n, provider: i, ...a }) => {
		let logProviderProgress = (n) => {
			!n.startsWith(`checking `) && !n.startsWith(`reusing `) && e.log?.(`eve: sandbox template "${t}" (${i.providerName}): ${n}`);
		};
		try {
			return {
				nodeId: n,
				provider: i,
				result: await r({
					context: createSandboxPrepareContext({
						...a,
						appRoot: e.appRoot,
						log: logProviderProgress,
						provider: i,
						storagePath: resolveSandboxCacheDirectory(e.appRoot)
					}),
					provider: i
				})
			};
		} catch (n) {
			let r = formatPrewarmFailureForEnvironment({
				providerName: i.providerName,
				error: n
			});
			throw e.log?.(`eve: failed to initialize sandbox template "${t}" on provider "${i.providerName}": ${toErrorMessage(r)}`), r;
		}
	}));
	let a = i.find((e) => e.status === `rejected`);
	if (a?.status === `rejected`) throw a.reason;
	let o = i.flatMap((e) => e.status === `fulfilled` ? [{
		artifact: e.value.result,
		nodeId: e.value.nodeId,
		providerName: e.value.provider.providerName
	}] : []);
	await n.write({
		compileDirectoryPath: e.compileDirectoryPath,
		entries: o
	}), e.log?.(`eve: initialized ${formatSandboxTemplateCount(t.length)}.`);
}
async function prewarmAppSandboxes(e) {
	let t = e.compiledArtifactsSource ?? createDiskRuntimeCompiledArtifactsSource(e.appRoot);
	if (t.kind !== `disk` && t.kind !== `memory`) throw Error(`prewarmAppSandboxes requires disk- or memory-backed compiled artifacts.`);
	let n = e.agentConfig === void 0 ? await loadAgentConfigFromArtifacts({ compiledArtifactsSource: t }) : {
		agentConfig: e.agentConfig,
		hostMetadata: e.hostMetadata
	};
	await prewarmSandboxes({
		agentConfig: n.agentConfig,
		appRoot: getRuntimeCompiledArtifactsSandboxAppRoot(t) ?? e.appRoot,
		compileDirectoryPath: resolveRuntimeCompilerArtifactPaths(t.appRoot).compileDirectoryPath,
		compiledArtifactsSource: t,
		dispatch: e.dispatch,
		hostMetadata: n.hostMetadata,
		log: e.log,
		preparedArtifactStore: e.preparedArtifactStore
	});
}
async function collectPrewarmTargets(e) {
	let t = [];
	return await Promise.all(function(e, t) {
		let n = /* @__PURE__ */ new Map();
		for (let [e, r] of Object.entries(t?.nodes ?? {})) n.set(canonicalSubagentNodeId(e), r);
		let r = [];
		let walk = (e, i, a) => {
			let o = flattenAgentConfigExtensions(e);
			let s = t?.nodes[a] ?? t?.nodes[i] ?? n.get(canonicalSubagentNodeId(i));
			r.push({
				...s !== void 0 && { agentRoot: s.agentRoot },
				config: o,
				nodeId: i,
				...s?.sandboxRevisionHash !== void 0 && { sandboxRevisionHash: s.sandboxRevisionHash },
				workspaceResourceRoot: s?.workspaceResourceRoot ?? {
					logicalPath: ``,
					rootEntries: []
				}
			});
			for (let [e, t] of Object.entries(o.subagents ?? {})) if (!isRemoteAgentDefinition(t)) {
				if (isDynamicSentinel(t)) {
					let n = { ...t };
					if (n.sandbox === void 0 && n.subagents === void 0) continue;
					walk(n, configSubagentNodeId(i, e), createCompiledSubagentNodeId(a, `subagents/${e}`));
				} else walk(t, configSubagentNodeId(i, e), createCompiledSubagentNodeId(a, `subagents/${e}`));
			}
		};
		return walk(e, "__root__", "__root__"), r;
	}(e.agentConfig, e.hostMetadata).map(async ({ agentRoot: n, config: r, nodeId: i, sandboxRevisionHash: a, workspaceResourceRoot: o }) => {
		if (r.sandbox === void 0) return;
		let s = normalizeInlineSandbox(r.sandbox, r.name ?? `agent`, i, e.appRoot, void 0, void 0, void 0, a).registry.sandbox.definition;
		if (s.kind === `parent`) return;
		let c = join(n !== void 0 && e.hostMetadata !== void 0 ? resolve(e.appRoot, relative(e.hostMetadata.appRoot, n)) : join(e.appRoot, `agent`), `sandbox`);
		let l = getSandboxEnvironmentRuntime(s.environment);
		let u = await loadSandboxProviderResources({
			compileDirectoryPath: e.compileDirectoryPath,
			skills: function(e) {
				return skillEntriesOf(e.skills).flatMap(([e, t]) => isDynamicSentinel(t) || typeof t != `object` || !t ? [] : typeof t.description == `string` ? [{
					...t,
					content: t.content ?? ``,
					description: t.description,
					name: t.name ?? e
				}] : []);
			}(r),
			workspaceResourceRoot: o
		});
		t.push({
			files: createSandboxProviderFiles(c),
			label: i === "__root__" ? `root` : i,
			nodeId: i,
			provider: l,
			resources: u,
			sourceRevision: s.revisionHash
		});
	})), t.sort((e, t) => e.label.localeCompare(t.label));
}
async function loadSandboxProviderResources(e) {
	let { contentHash: t, logicalPath: n } = e.workspaceResourceRoot;
	if (t !== void 0) {
		let r = `${e.compileDirectoryPath}/${n}`;
		return {
			key: t,
			path: r,
			...await materializeWorkspaceDirectory(r)
		};
	}
	if (e.skills === void 0 || e.skills.length === 0) return {};
	let r = createHash(`sha256`).update(`eve-inline-skills-v1\0`);
	let i = [];
	for (let t of [...e.skills].sort((e, t) => e.name.localeCompare(t.name))) {
		let e = normalizeSkillPackage(t);
		r.update(e.name).update(`\0`).update(skillPackageRevision(e)).update(`\0`);
		for (let t of e.files) i.push({
			content: t.content,
			relativePath: `${e.name}/${t.relativePath}`
		});
	}
	return {
		key: r.digest(`hex`),
		skills: i
	};
}
function createSandboxPrepareContext(e) {
	let { log: t, resources: n, storagePath: r } = e;
	let { prepare: i } = e.provider;
	let a = n.workspace ?? [];
	let o = n.skills ?? [];
	let s = n.key === void 0 ? void 0 : n.path;
	return {
		files: e.files,
		isEmpty: a.length === 0 && o.length === 0 && i === void 0,
		log: t,
		async populate(e, n) {
			let r = createConnectionSession(e);
			if (n?.mountedAt !== void 0 && s !== void 0) t(`copying workspace and skills from mounted resources`), await copyMountedResources(r, shellQuote(n.mountedAt));
			else if (a.length > 0 || o.length > 0) {
				t(`writing workspace and skills`);
				let bytes = (e) => typeof e.content == `string` ? Buffer.from(e.content) : e.content;
				let e = o.length > 0 ? await resolveSandboxSkillRoot({ sandbox: r }) : void 0;
				await r.writeFiles({ files: [...a.map((e) => ({
					content: bytes(e),
					path: r.resolvePath(e.relativePath)
				})), ...o.map((t) => ({
					content: bytes(t),
					path: e === `/` ? `/${t.relativePath}` : `${e}/${t.relativePath}`
				}))] });
			}
			i !== void 0 && (t(`running sandbox preparation`), await i(createLoggingSandboxSession({
				log: t,
				session: r
			})));
		},
		resolveProjectPath: (t) => resolve(e.appRoot, t),
		async resourcesDirectory() {
			if (n.key === void 0 || s === void 0) return;
			let t = join(r, e.provider.providerName, `resources`, n.key);
			return await copyDirectoryAtomically(s, t), t;
		},
		storagePath: r,
		templateKey(t) {
			assertSandboxIdentity(t, `identity`, /* @__PURE__ */ new WeakSet());
			for (let e of [`resources`, `sourceRevision`]) if (Object.hasOwn(t, e)) throw Error(`ctx.templateKey() reserves "${e}": eve adds the workspace and skill files and the sandbox source revision itself. Rename that identity field.`);
			let r = n.key;
			return createSandboxProviderIdentity({
				...t,
				resources: {
					skills: r === void 0 ? void 0 : `${r}:skills`,
					workspace: r === void 0 ? void 0 : `${r}:workspace`
				},
				sourceRevision: e.sourceRevision
			});
		}
	};
}
async function copyMountedResources(e, t) {
	let n = shellQuote(e.resolvePath(`.`));
	let r = await e.run({ command: [
		`set -e`,
		`if [ -d ${t}/workspace ]; then cp -a ${t}/workspace/. ${n}/; fi`,
		`if [ -d ${t}/skills ]; then`,
		`  mkdir -p "$HOME/.agents"`,
		`  rm -rf "$HOME/.agents/skills"`,
		`  mkdir -p "$HOME/.agents/skills"`,
		`  cp -a ${t}/skills/. "$HOME/.agents/skills/"`,
		`fi`
	].join(`
`) });
	if (r.exitCode !== 0) throw Error(`Failed to hydrate sandbox resources: ${r.stderr || r.stdout}`);
}
function assertSandboxIdentity(e, t, n) {
	if (e == null || typeof e == `function` || typeof e == `string` || typeof e == `boolean` || typeof e == `number` && Number.isFinite(e)) return;
	let r = typeof e == `object` ? Object.getPrototypeOf(e) : void 0;
	if (typeof e != `object` || !(Array.isArray(e) || r === Object.prototype || r === null)) throw Error(`ctx.templateKey() accepts only JSON values, plain objects, arrays, and functions, but ${t} is ${typeof e == `object` && e ? `a ${e.constructor?.name ?? `non-plain object`}` : typeof e == `number` ? String(e) : `a ${typeof e}`}. Pass a JSON form, such as a string.`);
	if (n.has(e)) throw Error(`ctx.templateKey() cannot hash a circular value at ${t}.`);
	n.add(e);
	for (let [r, i] of Object.entries(e)) assertSandboxIdentity(i, Array.isArray(e) ? `${t}[${r}]` : `${t}.${r}`, n);
	n.delete(e);
}
async function loadAgentConfigFromArtifacts(e) {
	if (e.compiledArtifactsSource.kind === `memory`) return {
		agentConfig: e.compiledArtifactsSource.agentConfig,
		hostMetadata: e.compiledArtifactsSource.hostMetadata
	};
	let { appRoot: t } = e.compiledArtifactsSource;
	let n = await loadStaticAgentEntry({
		compiledArtifactsSource: e.compiledArtifactsSource,
		importAgentEntry: (e) => loadAuthoredModuleNamespace(e, { appRoot: t })
	});
	return {
		agentConfig: n.agentConfig,
		hostMetadata: n.hostMetadata
	};
}
function formatSandboxTemplateCount(e) {
	return `${e} sandbox ${e === 1 ? `template` : `templates`}`;
}
function formatPrewarmFailureForEnvironment(e) {
	return !isVercelEnvironment() || e.providerName !== `docker` ? e.error : Error(`The ${e.providerName} sandbox provider is not available when deploying on Vercel. Vercel build containers cannot run local Docker containers. Use DefaultSandbox.environment() so eve selects Vercel Sandbox on Vercel, or configure VercelSandbox.environment() explicitly. Original ${e.providerName} error: ${toErrorMessage(e.error)}`, { cause: e.error });
}
async function ensureDevelopmentSandboxesPrepared(e) {
	if (await loadSandboxPreparedArtifact(e) !== void 0) return;
	let t = e.compiledArtifactsSource;
	let { compileDirectoryPath: n } = resolveRuntimeCompilerArtifactPaths(t.appRoot);
	let r = join(n, `sandbox-preparation.lock`);
	let i = Date.now() + 6e5;
	await mkdir(n, { recursive: !0 });
	let a = randomUUID();
	let o;
	for (; (o = await acquireRecoveryLease(r, a)) === void 0;) {
		if (Date.now() >= i) throw Error(`Timed out after 10 minutes waiting for another request or eve dev worker to prepare sandbox environments (this request needs provider "${e.providerName}"). Check the eve dev output or run \`eve logs\` to see which step is slow, such as an image pull, a Dockerfile build, or a \`prepare\` callback. Retry after preparation finishes, or restart eve dev to cancel it.`);
		await new Promise((e) => setTimeout(e, 250));
	}
	let s = startPublicationJournalHeartbeat(join(r, `lease`));
	try {
		if (await loadSandboxPreparedArtifact(e) !== void 0) return;
		await prewarmAppSandboxes({
			appRoot: t.sandboxAppRoot ?? t.appRoot,
			compiledArtifactsSource: t,
			log: (e) => console.info(e)
		});
	} finally {
		s(), await o.complete();
	}
}
function isToolSessionId(e) {
	return e.startsWith("tool_session_");
}
function validateToolSessionKey(e) {
	if (e.length === 0) return `The tool session key must not be empty.`;
	if (e.length > 512) return `The tool session key must be at most 512 characters.`;
}
function deriveToolSessionId(e) {
	let t = [
		`eve.tool-session.v1`,
		principalIdentity(e.current),
		e.key
	];
	e.forwardedBy !== void 0 && t.push(principalIdentity(e.forwardedBy)), e.servedAgent !== void 0 && t.push({ servedAgent: e.servedAgent });
	let n = JSON.stringify(t);
	return `tool_session_${createHash(`sha256`).update(n, `utf8`).digest(`hex`)}`;
}
function isSandboxPreparedArtifact(e) {
	return e === null || typeof e == `boolean` || typeof e == `number` || typeof e == `string` ? !0 : Array.isArray(e) ? e.every(isSandboxPreparedArtifact) : typeof e == `object` && !!e && Object.values(e).every(isSandboxPreparedArtifact);
}
const pendingSandboxStarts = /* @__PURE__ */ new Map();
const log = createLogger(`execution.sandbox`);
function idleStop(e, t) {
	let n = e.sandbox;
	if (n === null || isToolSessionId(t)) return;
	let r = owningSandboxDefinition(n);
	if (r.kind !== `independent`) return;
	let i = getSandboxEnvironmentRuntime(r.environment);
	let { idleTimeoutMs: a } = i;
	if (i.implementation.onSessionIdle !== void 0 && a !== !1) return {
		idleTimeoutMs: a,
		provider: i
	};
}
function sandboxIdleTimeoutMs(e, t, n) {
	let r = idleStop(e, t);
	if (r !== void 0 && recordedSandboxStopsIdle(r.provider, n)) return r.idleTimeoutMs;
}
async function ensureSandboxAccess(e) {
	let t = e.registry.sandbox;
	let n = t === null ? void 0 : owningSandboxDefinition(t);
	let r = resolvePersistedSandboxSessionState(e.state?.session, n?.kind === `independent` ? getSandboxEnvironmentRuntime(n.environment) : void 0);
	let i = /* @__PURE__ */ new Set();
	let a;
	let o;
	let s;
	let c;
	let l;
	let u = e.shutdownTracking ?? `session`;
	let d = e.appRoot ?? (e.compiledArtifactsSource === void 0 ? void 0 : getRuntimeCompiledArtifactsSandboxAppRoot(e.compiledArtifactsSource)) ?? process.cwd();
	let f = e.ownsSandbox === !1 ? void 0 : idleStop(e.registry, e.sessionId);
	let p = f?.idleTimeoutMs;
	let m = e.state?.running !== void 0;
	let h = m;
	let g = !1;
	let _ = !1;
	let captured = () => h && f !== void 0 && recordedSandboxStopsIdle(f.provider, r) ? {
		session: r,
		running: { idleTimeoutMs: f.idleTimeoutMs }
	} : { session: r };
	if (t === null) return {
		async captureState() {
			return captured();
		},
		currentGeneration: () => null,
		async end() {},
		idleTimeoutMs: p,
		async get() {
			return null;
		},
		async open() {
			return null;
		},
		peek: () => null,
		prepare() {},
		async release() {},
		sessionId: e.sessionId,
		async settle() {},
		async stop() {},
		async stopIdle() {},
		wasTouched: () => !1
	};
	let v = owningSandboxDefinition(t);
	let y = t.inheritance?.nodeId ?? e.nodeId;
	async function disposeConnections() {
		let e = [...i];
		i.clear(), await Promise.all(e.map((e) => e()));
	}
	function poolKey(t, n) {
		return {
			authScope: e.pool.authScope,
			ownerNodeId: y,
			persisted: n,
			provider: t,
			sessionId: e.sessionId
		};
	}
	function discardPooled(t) {
		e.pool?.pool.discardSession({
			ownerNodeId: y,
			provider: t,
			sessionId: e.sessionId
		});
	}
	function providerContext(t) {
		let n = contextStorage.getStore() === void 0 ? {
			auth: {
				current: null,
				initiator: null
			},
			id: e.sessionId,
			turn: {
				id: t,
				sequence: 0
			}
		} : buildCallbackContext().session;
		return {
			kind: isToolSessionId(e.sessionId) ? `tool-session` : `session`,
			resolveProjectPath: (e) => resolve(d, e),
			session: {
				...n,
				id: e.sessionId
			},
			storagePath: resolveSandboxCacheDirectory(d)
		};
	}
	function activeDefinition() {
		if (v.kind !== `independent`) throw Error(`Sandbox "${v.logicalPath}" uses defineParentSandbox(), but this agent has no parent sandbox to share. Only a declared subagent can share its parent's sandbox. Give this agent its own sandbox with defineSandbox() and an exported environment.`);
		return v;
	}
	async function loadArtifact(t) {
		let n = await loadSandboxPreparedArtifact({
			compiledArtifactsSource: e.compiledArtifactsSource,
			nodeId: y,
			preparedArtifacts: e.preparedArtifacts,
			providerName: t.providerName
		});
		if (n === void 0) throw new SandboxTemplateNotProvisionedError({
			nodeId: y,
			providerName: t.providerName
		});
		return n;
	}
	async function open(t, n, i, o) {
		if (s !== void 0) throw Error("A sandbox definition can open only one sandbox. Call `environment.open()` once in the defineSandbox() selector and return that sandbox.");
		let c = activeDefinition();
		if (i !== c.environment) throw Error(`Sandbox "${c.logicalPath}" opened an environment other than the one it exports as \`environment\`. Call \`open()\` on the exported environment. A selector cannot open an environment created inside the selector or exported by another sandbox file.`);
		if (t !== getSandboxEnvironmentRuntime(c.environment)) throw Error(`Sandbox "${c.logicalPath}" selected a different provider.`);
		if (r !== null) throw Error(`Sandbox "${c.logicalPath}" already opened this session's sandbox. Call \`environment.open()\` once in the defineSandbox() selector and return that sandbox.`);
		let l = await loadArtifact(t);
		return s = (async () => {
			let i = await t.implementation.start(o, n, l);
			if (!isSandboxPreparedArtifact(i.state)) throw Error(`Sandbox provider "${t.providerName}" returned non-serializable session state.`);
			let a = await openSandbox(t, o, i.connection, i.state);
			return r = {
				generation: randomUUID(),
				providerName: t.providerName,
				state: i.state,
				stateProtocolVersion: t.stateProtocolVersion
			}, e.pool?.pool.remember(poolKey(t, r), i.connection), a;
		})().catch((e) => {
			throw s = void 0, e;
		}), a = await s, a.sandbox;
	}
	async function resumePersisted(t, n = f === void 0 || m) {
		if (r === null) throw Error(`Sandbox session state is missing.`);
		let i = getSandboxEnvironmentRuntime(activeDefinition().environment);
		if (r.providerName !== i.providerName) throw new SandboxSessionGoneError(`This session's sandbox was created by provider "${r.providerName}", but the agent now selects provider "${i.providerName}". eve cannot move a sandbox between providers, so the session continues in a fresh sandbox without the old sandbox's files.`);
		if (r.stateProtocolVersion !== i.stateProtocolVersion) throw new SandboxSessionGoneError(`Sandbox session state protocol ${r.stateProtocolVersion} is incompatible with provider "${i.providerName}" protocol ${i.stateProtocolVersion}.`);
		let o = snapshotValue(r.state);
		let c = n ? e.pool?.pool.reopen(poolKey(i, r)) : void 0;
		if (c !== void 0) s = openSandbox(i, t, c, o).catch((e) => {
			throw s = void 0, e;
		});
		else {
			n || discardPooled(i);
			let a = await loadArtifact(i);
			let c = r;
			s = i.implementation.resume(t, a, o).then(async (n) => {
				let r = await openSandbox(i, t, n, o);
				return e.pool?.pool.remember(poolKey(i, c), n), r;
			}).catch((e) => {
				throw s = void 0, e;
			});
		}
		return a = await s, track(a), a;
	}
	async function resolveOpened() {
		let t = activeDefinition();
		let n = getSandboxEnvironmentRuntime(t.environment);
		let i = providerContext(`sandbox-initialization`);
		if (i.kind === `tool-session` && n.implementation.toolSessions !== !0) throw new ToolSessionSandboxUnsupportedError(n.providerName);
		if (e.prepareSandboxes === void 0 ? isEveDevEnvironment() && e.compiledArtifactsSource?.kind === `disk` && await ensureDevelopmentSandboxesPrepared({
			compiledArtifactsSource: e.compiledArtifactsSource,
			nodeId: y,
			providerName: n.providerName
		}) : await e.prepareSandboxes(), r !== null) try {
			return await resumePersisted(i);
		} catch (t) {
			if (!SandboxSessionGoneError.is(t)) throw t;
			log.warn(`session sandbox is gone, starting a fresh one`, {
				error: t,
				providerName: r.providerName,
				sessionId: e.sessionId
			}), emitSandboxLifecycle({
				kind: `recreated`,
				sessionId: e.sessionId
			}), r = null;
		}
		let a = [
			d,
			y,
			e.sessionId
		].join(`\0`);
		let o = pendingSandboxStarts.get(a);
		for (; o !== void 0;) {
			if ((r = await o) !== null) return await resumePersisted(i, !0);
			o = pendingSandboxStarts.get(a);
		}
		let s = startOpened(i);
		let c = s.then(() => r, () => null);
		pendingSandboxStarts.set(a, c);
		try {
			return await s;
		} finally {
			pendingSandboxStarts.get(a) === c && pendingSandboxStarts.delete(a);
		}
	}
	async function startOpened(e) {
		let t = activeDefinition();
		try {
			let n = await runWithSandboxConstructorRuntime({ open: ({ environment: t, options: n, provider: r }) => open(r, n, t, e) }, async () => t.selector({ session: e.session }));
			if (a === void 0 || n !== a.sandbox) throw Error(`Sandbox "${t.logicalPath}" must return the sandbox it opens.`);
		} catch (e) {
			throw discardPooled(getSandboxEnvironmentRuntime(t.environment)), await disposeConnections().catch(() => void 0), await a?.close().catch(() => void 0), a = void 0, s = void 0, r = null, e;
		}
		return track(a), a;
	}
	function requireOpened() {
		return c === void 0 ? (g = !0, h = !0, c = resolveOpened().catch((e) => {
			throw c = void 0, e;
		})) : c;
	}
	async function openSession() {
		return (await requireOpened()).sandbox;
	}
	let b = Promise.resolve();
	function track(t) {
		u !== `none` && trackActiveSandboxConnection({
			connection: t,
			providerName: t.providerName,
			sessionId: e.sessionId
		});
	}
	function forgetOpened() {
		let e = a;
		return a = void 0, s = void 0, c = void 0, l = void 0, e;
	}
	function forgetSandbox(t) {
		forgetOpened(), o = void 0, untrackActiveSandboxConnection({
			providerName: t,
			sessionId: e.sessionId
		}), g = !0, r = null, h = !1;
	}
	async function recordedProvider(t) {
		let n = r?.providerName === t.providerName && r.stateProtocolVersion === t.stateProtocolVersion ? snapshotValue(r.state) : null;
		return await resolveRecordedSandboxProvider(t, n, () => loadSandboxPreparedArtifact({
			compiledArtifactsSource: e.compiledArtifactsSource,
			nodeId: y,
			preparedArtifacts: e.preparedArtifacts,
			providerName: t.providerName
		}));
	}
	return {
		environment: v.kind === `independent` ? v.environment : void 0,
		idleTimeoutMs: p,
		sessionId: e.sessionId,
		async captureState() {
			return s !== void 0 && await s, captured();
		},
		currentGeneration() {
			if (r === null || v.kind !== `independent`) return null;
			let e = getSandboxEnvironmentRuntime(v.environment);
			return r.providerName !== e.providerName || r.stateProtocolVersion !== e.stateProtocolVersion ? null : r.generation ?? ``;
		},
		async delete(t) {
			if (e.ownsSandbox === !1) throw Error(`Only the owning session can delete this sandbox.`);
			await b;
			let n = await requireOpened();
			await disposeConnections(), await n.delete(t), forgetSandbox(n.providerName);
		},
		async end(t) {
			if (e.ownsSandbox === !1) return;
			_ = !0, await b, c !== void 0 && await c.catch(() => void 0), await disposeConnections(), await a?.close().catch((t) => {
				log.warn(`failed to close a sandbox connection at session end`, {
					error: t,
					sessionId: e.sessionId
				});
			});
			let n = getSandboxEnvironmentRuntime(activeDefinition().environment);
			discardPooled(n);
			let r = await recordedProvider(n);
			try {
				await r?.implementation.onSessionEnd(providerContext(`sandbox-cleanup`), r.state, { reason: t });
			} finally {
				emitSandboxLifecycle({
					kind: `stopped`,
					reason: `session-end`,
					sessionId: e.sessionId
				});
			}
			forgetSandbox(n.providerName);
		},
		async get() {
			await b;
			let e = c;
			try {
				return await openSession();
			} catch (t) {
				if (e !== void 0 && e === l) return await openSession();
				throw t;
			}
		},
		markUnhealthy() {
			_ = !0;
		},
		async open() {
			let e = c === void 0;
			let t = requireOpened();
			return e && (l = t), (await t).sandbox;
		},
		prepare(t) {
			{
				let n = t === void 0 ? requireOpened : () => t(openSession);
				let report = (t) => {
					log.warn(`background sandbox preparation failed; it runs again when it is needed`, {
						error: t,
						sessionId: e.sessionId
					});
				};
				b = b.then(async () => {
					try {
						await n();
					} catch {
						await n().catch(report);
					}
				});
			}
		},
		peek: () => a?.sandbox ?? null,
		async settle() {
			await b;
		},
		async release() {
			await b, c !== void 0 && await c.catch(() => void 0), await disposeConnections();
			let t = forgetOpened();
			if (e.pool !== void 0 && v.kind === `independent`) {
				let n = getSandboxEnvironmentRuntime(v.environment);
				_ ? discardPooled(n) : t !== void 0 && r !== null && e.pool.pool.touch(poolKey(n, r));
			}
			o !== void 0 && u !== `session` && (untrackActiveSandboxConnection({
				connection: o,
				providerName: o.providerName,
				sessionId: e.sessionId
			}), o = void 0), t === void 0 || u === `session` && !t.closable || (untrackActiveSandboxConnection({
				connection: t,
				providerName: t.providerName,
				sessionId: e.sessionId
			}), await t.close());
		},
		async stop() {
			_ = !0, await b;
			let t = await requireOpened();
			await t.stop(), g = !0, h = !1, forgetOpened(), t.closable ? untrackActiveSandboxConnection({
				connection: t,
				providerName: t.providerName,
				sessionId: e.sessionId
			}) : o = t;
		},
		async stopIdle({ signal: e }) {
			if (f !== void 0) {
				g = !0, h = !1, discardPooled(f.provider);
				try {
					let t = await recordedProvider(f.provider);
					await t?.implementation.onSessionIdle?.(providerContext(`sandbox-idle`), t.state, { signal: e });
				} finally {
					discardPooled(f.provider);
				}
			}
		},
		wasTouched: () => g
	};
	async function openSandbox(t, n, r, a) {
		let o = sandboxConnectionDisposal(r);
		let s;
		try {
			s = createConnectionSession(r, e.sessionId);
		} catch (t) {
			throw await o?.().catch(() => void 0), await r.close?.().catch((t) => {
				log.warn(`failed to close a sandbox connection eve could not use`, {
					error: t,
					sessionId: e.sessionId
				});
			}), t;
		}
		o !== void 0 && i.add(o);
		let c = function(e) {
			let t;
			return () => t ??= e().finally(() => {
				t = void 0;
			});
		}(() => r.stop());
		let l = function(e) {
			let t;
			return () => t ??= e().catch((e) => {
				throw t = void 0, e;
			});
		}(async () => await r.close?.());
		let u = {
			closable: r.close !== void 0,
			close: l,
			async delete(r) {
				_ = !0, discardPooled(t);
				try {
					await o?.(), await l();
				} finally {
					try {
						await t.implementation.onSessionEnd(n, a, {
							signal: r?.signal,
							reason: `deleted`
						});
					} finally {
						emitSandboxLifecycle({
							kind: `stopped`,
							reason: `deleted`,
							sessionId: e.sessionId
						});
					}
				}
			},
			providerName: t.providerName,
			sandbox: withRuntimeSandboxLifecycle(s, (e) => u.delete(e), () => u.stop()),
			async stop() {
				_ = !0, discardPooled(t);
				try {
					await c();
				} finally {
					await l();
				}
			}
		};
		return u;
	}
}
export { deriveToolSessionId, ensureSandboxAccess, sandboxIdleTimeoutMs, validateToolSessionKey };
