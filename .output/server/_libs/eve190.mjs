import { constants } from "node:fs";
import { lstat, open, readdir, realpath } from "node:fs/promises";
import n from "node:path";
import { getActiveRuntimeSession, resolveRuntimeCompilerArtifactPaths } from "./eve8.mjs";
function isSkillEntryFileName(e) {
	return e.toLowerCase() === `skill.md`;
}
var SkillReadError = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = `SkillReadError`, this.code = e;
	}
};
function installBundledSkillFiles(e) {
	let t = JSON.parse(e.index);
	getActiveRuntimeSession().skillFiles = {
		read: e.read,
		skills: new Map(t.skills.map(([e, t, n]) => [e, {
			directories: n,
			files: t
		}]))
	};
}
function createCompiledSkillFileSource(e) {
	if (e.compiledArtifactsSource.kind !== `disk` && e.compiledArtifactsSource.kind !== `memory`) return bundledSkillFileSource;
	let { compileDirectoryPath: t } = resolveRuntimeCompilerArtifactPaths(e.compiledArtifactsSource.appRoot);
	return createDiskSkillFileSource(`${t}/${e.workspaceResourceRoot.logicalPath}/skills`);
}
const bundledSkillFileSource = {
	async listFiles(e) {
		return (installedSkillFiles().skills.get(e)?.files ?? []).map(([e, t]) => ({
			path: e,
			size: t
		}));
	},
	async listDirectories(e) {
		return installedSkillFiles().skills.get(e)?.directories ?? [];
	},
	async readFile(e, t) {
		let n = installedSkillFiles();
		let r = n.skills.get(e)?.files.find(([e]) => e === t);
		if (r === void 0) throw unknownFile(e, t);
		let [, i, a] = r;
		if (a === null) throw tooLarge(e, t, i);
		return (await n.read(a)).slice();
	}
};
function installedSkillFiles() {
	let e = getActiveRuntimeSession().skillFiles;
	if (e === null) throw new SkillReadError(`unavailable`, "Skill files are not available: this server was not built by `eve build`, so it carries no skill files.");
	return e;
}
function createDiskSkillFileSource(e) {
	return {
		async listFiles(t) {
			let n = `${e}/${t}`;
			if (!await isRealDirectory(n)) return [];
			let { files: r } = await walkSkill(n);
			return r.sort((e, t) => comparePaths(e.path, t.path));
		},
		async listDirectories(t) {
			let n = `${e}/${t}`;
			if (!await isRealDirectory(n)) return [];
			let { directories: r } = await walkSkill(n);
			return r.sort(comparePaths);
		},
		async readFile(t, n$1) {
			let r = `${e}/${t}`;
			if (!await isRealDirectory(r)) throw unknownFile(t, n$1);
			let i = n$1.split(`/`);
			let a = r;
			for (let [e, r] of i.entries()) {
				a = `${a}/${r}`;
				let o = await lstatOrUndefined(a);
				let s = e === i.length - 1;
				if (o === void 0 || (s ? !o.isFile() : !o.isDirectory())) throw unknownFile(t, n$1);
			}
			let [o, s] = await Promise.all([realpath(r), realpath(a)]);
			let c = n.relative(o, s);
			if (c === `` || n.isAbsolute(c) || c.split(n.sep)[0] === `..`) throw unknownFile(t, n$1);
			let l = await open(a, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
			try {
				let e = await l.stat();
				if (!e.isFile()) throw unknownFile(t, n$1);
				if (e.size > 524288) throw tooLarge(t, n$1, e.size);
				return new Uint8Array(await l.readFile());
			} finally {
				await l.close();
			}
		}
	};
}
async function lstatOrUndefined(e) {
	try {
		return await lstat(e);
	} catch (e) {
		if (e instanceof Error && `code` in e && (e.code === `ENOENT` || e.code === `ENOTDIR`)) return;
		throw e;
	}
}
async function isRealDirectory(e) {
	return (await lstatOrUndefined(e))?.isDirectory() === !0;
}
async function walkSkill(e) {
	let t = [];
	let n = [];
	let walk = async (e, r) => {
		for (let i of await readdir(e, { withFileTypes: !0 })) {
			let a = r === `` ? i.name : `${r}/${i.name}`;
			if (i.isDirectory()) n.push(a), await walk(`${e}/${i.name}`, a);
			else if (i.isFile()) {
				let n = await lstatOrUndefined(`${e}/${i.name}`);
				n?.isFile() === !0 && t.push({
					path: a,
					size: n.size
				});
			}
		}
	};
	return await walk(e, ``), {
		directories: n,
		files: t
	};
}
function unknownFile(e, t) {
	return new SkillReadError(`unknown-file`, `Skill "${e}" has no file "${t}".`);
}
function tooLarge(e, t, n) {
	return new SkillReadError(`too-large`, `Skill "${e}" file "${t}" is ${n} bytes, over the 524288-byte limit.`);
}
async function readSkillFile(e) {
	let t = e.path ?? `SKILL.md`;
	{
		let e = t;
		let invalid = (t) => new SkillReadError(`invalid-path`, `Skill file path "${e}" ${t}.`);
		if (e.length === 0) throw invalid(`must not be empty`);
		if (e.startsWith(`/`) || /^[A-Za-z]:/.test(e)) throw invalid(`must be relative to the skill root`);
		if (e.includes(`\\`) || e.includes(`\0`)) throw invalid(`must use "/" separators and contain no NUL bytes`);
		if (e.split(`/`).some((e) => e === `` || e === `.` || e === `..`)) throw invalid(`must not contain empty, ".", or ".." segments`);
	}
	let n = await e.source.listFiles(e.skill);
	let r = n.find((e) => e.path === t) ?? (isSkillEntryFileName(t) ? n.find((e) => isSkillEntryFileName(e.path)) : void 0);
	if (r === void 0) throw unknownFile(e.skill, t);
	if (r.size > 524288) throw tooLarge(e.skill, r.path, r.size);
	let i = await e.source.readFile(e.skill, r.path);
	if (i.byteLength > 524288) throw tooLarge(e.skill, r.path, i.byteLength);
	return i;
}
function comparePaths(e, t) {
	return e < t ? -1 : +(e > t);
}
export { SkillReadError, comparePaths, createCompiledSkillFileSource, installBundledSkillFiles, isSkillEntryFileName, readSkillFile };
