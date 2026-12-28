import { ContextContainer, contextStorage, parentContextOf } from "./eve6.mjs";
import { eveGlobal } from "./eve.mjs";
const SANDBOX_ENVIRONMENT_SYMBOL = Symbol.for(`eve.sandbox-environment`);
const SANDBOX_PROVIDER_RUNTIME_SYMBOL = Symbol.for(`eve.sandbox-provider-runtime`);
const SELECTOR_ENVIRONMENT = Symbol.for(`eve.sandbox-selector-environment`);
const runtimes = eveGlobal(`eve.sandbox-constructor-runtimes`, () => /* @__PURE__ */ new WeakMap());
function createSandboxEnvironment(e) {
	let t = {
		[SANDBOX_ENVIRONMENT_SYMBOL]: !0,
		[SANDBOX_PROVIDER_RUNTIME_SYMBOL]: e,
		provider: e.providerName,
		async open(...n) {
			let r = n[0];
			let i = function(e) {
				let t = e;
				for (; t !== void 0;) {
					let e = runtimes.get(t);
					if (e !== void 0) return e;
					t = parentContextOf(t);
				}
			}(contextStorage.getStore());
			if (i === void 0) throw Error("Sandbox environments can only open sandboxes inside defineSandbox(). Use `ctx.getSandbox()` to reach the session's sandbox from tools and other runtime code.");
			return await i.open({
				environment: t,
				options: r,
				provider: e
			});
		}
	};
	return t;
}
function getSandboxEnvironmentRuntime(e) {
	return e[SANDBOX_PROVIDER_RUNTIME_SYMBOL];
}
function getBoundSandboxEnvironment(e) {
	let t = typeof e == `function` ? Reflect.get(e, SELECTOR_ENVIRONMENT) : void 0;
	return isSandboxEnvironment(t) ? t : void 0;
}
function isSandboxEnvironment(e) {
	return typeof e == `object` && !!e && Reflect.get(e, SANDBOX_ENVIRONMENT_SYMBOL) === !0 && typeof Reflect.get(e, `provider`) == `string` && typeof Reflect.get(e, `open`) == `function`;
}
async function runWithSandboxConstructorRuntime(e, t) {
	let n = contextStorage.getStore();
	let r = n ?? new ContextContainer();
	let i = runtimes.get(r);
	runtimes.set(r, e);
	try {
		return n === void 0 ? await contextStorage.run(r, t) : await t();
	} finally {
		i === void 0 ? runtimes.delete(r) : runtimes.set(r, i);
	}
}
export { createSandboxEnvironment, getBoundSandboxEnvironment, getSandboxEnvironmentRuntime, isSandboxEnvironment, runWithSandboxConstructorRuntime };
