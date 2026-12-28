const nodeBuffer = typeof Buffer == `function` ? Buffer : void 0;
function readEnv(e) {
	return typeof process > `u` ? void 0 : process.env[e];
}
function nodeBuiltin(e) {
	if (typeof process < `u`) switch (e) {
		case `node:async_hooks`: return process.getBuiltinModule?.(`node:async_hooks`);
		case `node:crypto`: return process.getBuiltinModule?.(`node:crypto`);
		case `node:module`: return process.getBuiltinModule?.(`node:module`);
	}
}
export { nodeBuffer, nodeBuiltin, readEnv };
