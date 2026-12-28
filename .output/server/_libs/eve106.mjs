import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readStampedPackageVersion } from "./eve17.mjs";
let cachedPackageInfo;
let cachedPackageLocation;
const WORKFLOW_SOURCE_MODULE_ALIASES = {
	"eve/workflow": `src/hosts/workflow/runtime/index.ts`,
	"eve/experimental/workflow": `src/public/experimental/workflow/index.ts`,
	workflow: `src/hosts/workflow/runtime/index.ts`,
	"eve/workflow/api": `src/public/workflow/api.ts`,
	"workflow/api": `src/hosts/workflow/runtime/runtime.ts`,
	"workflow/runtime": `src/hosts/workflow/runtime/runtime.ts`,
	"workflow/internal/builtins": `src/hosts/workflow/runtime/builtins.ts`
};
const WORKFLOW_MODULE_ALIASES = {
	"workflow/errors": {
		facade: `workflow-errors.js`,
		specifier: `@workflow/errors`
	},
	"workflow/internal/private": {
		facade: `workflow-core-private.js`,
		relativeFile: `private.js`,
		specifier: `@workflow/core`
	}
};
[...Object.keys(WORKFLOW_SOURCE_MODULE_ALIASES), ...Object.keys(WORKFLOW_MODULE_ALIASES)];
function resolveCurrentModulePath() {
	return typeof import.meta.filename == `string` && isAbsolute(import.meta.filename) ? import.meta.filename : function() {
		let e = Error.prepareStackTrace;
		try {
			Error.prepareStackTrace = (e, t) => t;
			let e = Error().stack?.[0]?.getFileName();
			if (typeof e != `string` || e.length === 0) throw Error(`Failed to resolve the current module path from the stack trace.`);
			return e.startsWith(`file:`) ? fileURLToPath(e) : e;
		} finally {
			Error.prepareStackTrace = e;
		}
	}();
}
const packageRequire = createRequire(resolveCurrentModulePath());
function tryResolveVerifiedPackageRoot(e) {
	try {
		let t = realpathSync.native(e);
		return tryReadInstalledPackageInfo(t, "eve") === void 0 ? void 0 : dirname(t);
	} catch {}
}
function tryResolveDirectBuildLocation(e) {
	let t = dirname(e);
	for (;;) {
		if (basename(t) === `dist`) {
			let e = tryResolveVerifiedPackageRoot(join(dirname(t), `package.json`));
			if (e !== void 0) return {
				packageBuildRoot: t,
				packageRoot: e
			};
		}
		let e = dirname(t);
		if (e === t) return;
		t = e;
	}
}
function isSourceCheckout(e) {
	return existsSync(join(e, `src`, `internal`, `application`, `package.ts`));
}
function findNearestSourceCheckoutRoot(e) {
	let t = e;
	for (;;) {
		if (isSourceCheckout(t)) return t;
		let e = dirname(t);
		if (e === t) return;
		t = e;
	}
}
function tryCreatePackageLocation(e) {
	if (isSourceCheckout(e)) return {
		packageBuildRoot: null,
		packageRoot: e
	};
	let t = join(e, `dist`);
	if (existsSync(t)) return {
		packageBuildRoot: t,
		packageRoot: e
	};
}
function resolveSelfPackageJsonPath(e) {
	return createRequire(e).resolve(`eve/package.json`);
}
function resolvePackageLocationFromModulePath(e, t = resolveSelfPackageJsonPath) {
	let n = realpathSync.native(e);
	let r = tryResolveDirectBuildLocation(n);
	if (r !== void 0) return r;
	let i = function(e) {
		let t = e;
		for (;;) {
			let e = tryResolveVerifiedPackageRoot(join(t, `package.json`));
			if (e !== void 0) return e;
			let n = dirname(t);
			if (n === t) return;
			t = n;
		}
	}(dirname(n));
	if (i !== void 0 && isSourceCheckout(i)) return {
		packageBuildRoot: null,
		packageRoot: i
	};
	try {
		let e = tryResolveVerifiedPackageRoot(t(n));
		let r = e === void 0 ? void 0 : tryCreatePackageLocation(e);
		if (r !== void 0) return r;
	} catch {}
	let a = i === void 0 ? void 0 : tryCreatePackageLocation(i);
	if (a !== void 0) return a;
	throw Error(`Failed to resolve the eve package root from "${e}".`);
}
function resolvePackageLocation() {
	return cachedPackageLocation ??= resolvePackageLocationFromModulePath(resolveCurrentModulePath());
}
function resolvePackageBuildRoot() {
	return resolvePackageLocation().packageBuildRoot;
}
function resolvePackageRoot() {
	return resolvePackageLocation().packageRoot;
}
function tryResolvePackageRoot() {
	try {
		return resolvePackageRoot();
	} catch {}
}
function resolvePackageSourceFilePath(e) {
	let t = resolvePackageBuildRoot();
	return t === null ? join(resolvePackageRoot(), e) : join(t, e.replace(/\.[cm]?tsx?$/, `.js`));
}
function resolvePackageDependencyPath(e) {
	try {
		return packageRequire.resolve(e);
	} catch (t) {
		let n = tryResolvePackageRoot();
		let r = n === void 0 || !isSourceCheckout(n) ? void 0 : resolveSourceCheckoutExport(n, e);
		if (r !== void 0) return r;
		throw t;
	}
}
function resolveSourceCheckoutExport(e, t) {
	if (t !== "eve" && !t.startsWith(`eve/`)) return;
	let n = t === "eve" ? `.` : `.${t.slice(3)}`;
	try {
		let t = JSON.parse(readFileSync(join(e, `package.json`), `utf8`)).exports?.[n];
		let r = typeof t == `string` ? t : t?.[`eve-source`] ?? t?.import ?? t?.default;
		if (r === void 0) return;
		let i = r.replace(/^\.\/dist\/src\//, `src/`).replace(/\.[cm]?js$/u, `.ts`);
		let a = join(e, i);
		return existsSync(a) ? a : void 0;
	} catch {}
}
function resolvePackageVendorFilePath(e, t, n) {
	let r = resolvePackageBuildRoot();
	if (r !== null) {
		let t = join(r, `vendor`, e);
		if (existsSync(t)) return t;
	}
	let i = packageRequire.resolve(t);
	return n === void 0 ? i : join(dirname(i), n);
}
function tryReadInstalledPackageInfo(e, t) {
	let n = function(e) {
		if (typeof e.name == `string` && typeof e.version == `string`) return {
			name: e.name,
			version: e.version
		};
	}(JSON.parse(readFileSync(e, `utf8`)));
	if (n?.name === t) return n;
}
function resolveInstalledPackageInfo() {
	if (cachedPackageInfo) return cachedPackageInfo;
	let e = function(e) {
		try {
			let t = realpathSync.native(e);
			let n = tryResolveDirectBuildLocation(t);
			if (n !== void 0) return n.packageRoot;
			let r = findNearestSourceCheckoutRoot(dirname(t));
			return r === void 0 ? void 0 : tryResolveVerifiedPackageRoot(join(r, `package.json`));
		} catch {}
	}(resolveCurrentModulePath());
	let t = e === void 0 ? void 0 : tryReadInstalledPackageInfo(join(e, `package.json`), "eve");
	if (t) return cachedPackageInfo = t;
	let n = readStampedPackageVersion();
	return cachedPackageInfo = n === void 0 ? function() {
		try {
			return tryReadInstalledPackageInfo(packageRequire.resolve(`eve/package.json`), "eve");
		} catch {}
	}() ?? {
		name: "eve",
		version: `0.0.0`
	} : {
		name: "eve",
		version: n
	};
}
function readWorkflowVersionFromManifest(e) {
	for (let t of [
		e.devDependencies,
		e.dependencies,
		e.peerDependencies
	]) {
		let e = t?.[`@workflow/core`];
		if (typeof e == `string` && e.trim().length > 0) return e;
	}
}
function resolveExpectedWorkflowVersion() {
	let e = tryResolvePackageRoot();
	if (e !== void 0) try {
		return readWorkflowVersionFromManifest(JSON.parse(readFileSync(join(e, `package.json`), `utf8`)));
	} catch {}
	try {
		return readWorkflowVersionFromManifest(JSON.parse(readFileSync(packageRequire.resolve(`eve/package.json`), `utf8`)));
	} catch {}
}
function resolveWorkflowModulePath(e) {
	let t = WORKFLOW_SOURCE_MODULE_ALIASES[e];
	if (t !== void 0) return resolvePackageSourceFilePath(t);
	let n = WORKFLOW_MODULE_ALIASES[e];
	return n === void 0 ? packageRequire.resolve(e) : resolvePackageVendorFilePath(n.facade, n.specifier, n.relativeFile);
}
export { resolveExpectedWorkflowVersion, resolveInstalledPackageInfo, resolvePackageDependencyPath, resolvePackageRoot, resolveWorkflowModulePath };
