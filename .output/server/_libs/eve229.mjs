import { createSandboxEnvironment } from "./eve7.mjs";
function defineSandboxProvider(e) {
	return {
		name: e.name,
		environment(t) {
			let { idleTimeoutMs: n, prepare: r, ...i } = t ?? {};
			return createSandboxEnvironment({
				idleTimeoutMs: function(e, t) {
					if (t === void 0) return 3e5;
					if (t === !1 || typeof t == `number` && Number.isFinite(t) && t >= 0) return t;
					throw Error(`Sandbox provider "${e}" received idleTimeoutMs ${typeof t == `string` ? JSON.stringify(t) : String(t)}. Pass a non-negative number of milliseconds, 0 to stop the sandbox as soon as the session goes idle, or false to never stop it.`);
				}(e.name, n),
				implementation: e.environment(i),
				prepare: r,
				providerName: e.name,
				stateProtocolVersion: e.stateProtocolVersion ?? 1
			});
		}
	};
}
export { defineSandboxProvider };
