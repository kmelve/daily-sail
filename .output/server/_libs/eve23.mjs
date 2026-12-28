const INSTRUMENTATION_RUNTIME_KEY = Symbol.for(`eve.instrumentation-runtime`);
const store = globalThis;
function registerInstrumentationRuntime(e) {
	let t = store[INSTRUMENTATION_RUNTIME_KEY];
	return t === void 0 ? (store[INSTRUMENTATION_RUNTIME_KEY] = e, e) : (t.otelSettings = e.otelSettings, t);
}
function getInstrumentationRuntime() {
	return store[INSTRUMENTATION_RUNTIME_KEY];
}
export { getInstrumentationRuntime, registerInstrumentationRuntime };
