import { contextScopeValue, withContextScopeValue } from "./eve6.mjs";
const MODEL_CALL = Symbol.for(`eve.modelCall`);
function withModelCall(e) {
	return withContextScopeValue(MODEL_CALL, !0, e);
}
function isInModelCallScope() {
	return contextScopeValue(MODEL_CALL) === !0;
}
export { isInModelCallScope, withModelCall };
