import { createBundledRuntimeCompiledArtifactsSource, createDiskRuntimeCompiledArtifactsSource, readBundledCompiledArtifacts } from "./eve8.mjs";
function resolveNitroCompiledArtifactsSource(e) {
	if (e.kind === `development`) {
		if (e.inProcess !== void 0) {
			let t = e.inProcess.getAgent().source;
			if (t !== void 0) return t;
		}
		return createDiskRuntimeCompiledArtifactsSource(e.appRoot, {
			...e.agentId !== void 0 && { agentId: e.agentId },
			sandboxAppRoot: e.appRoot
		});
	}
	if (readBundledCompiledArtifacts() !== null) return createBundledRuntimeCompiledArtifactsSource(e.sandboxScope, { ...e.agentId !== void 0 && { agentId: e.agentId } });
	throw Error(`eve Nitro production requires bundled artifacts.`);
}
export { resolveNitroCompiledArtifactsSource };
