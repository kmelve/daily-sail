import { resolveSandboxModelPath } from "./eve153.mjs";
import { posix } from "node:path";
function normalizeModelPath(e) {
	return posix.normalize(e);
}
async function resolveAbsoluteFilePath(e, t) {
	let n = await resolveSandboxModelPath({
		path: t,
		sandbox: e
	});
	let r = function(e) {
		if (e === "$EVE_SKILLS_DIR" || e.startsWith(`$EVE_SKILLS_DIR/`)) return "$EVE_SKILLS_DIR";
		if (e === `$HOME` || e.startsWith(`$HOME/`) || e === `~` || e.startsWith(`~/`)) return `$HOME`;
	}(n);
	if (r !== void 0) throw Error(`Cannot resolve "${t}": the sandbox has no usable ${r}. Use an absolute path or a path relative to the workspace root.`);
	return e.resolvePath(n);
}
function prepareFilePathAlias(e) {
	if (typeof e != `object` || !e || Array.isArray(e) || Object.hasOwn(e, `filePath`) && e.filePath !== void 0 || typeof e.path != `string`) return e;
	let { path: t, ...n } = e;
	return {
		...n,
		filePath: t
	};
}
export { normalizeModelPath, prepareFilePathAlias, resolveAbsoluteFilePath };
