import { ContextKey } from "./eve2.mjs";
const StepToolProvenanceKey = new ContextKey(`eve.stepToolProvenance`);
const STEP_PROVENANCE_BY_MESSAGES = /* @__PURE__ */ new WeakMap();
function attachStepToolProvenance(e, t) {
	STEP_PROVENANCE_BY_MESSAGES.set(e, t);
}
function readStepToolProvenance(e) {
	return STEP_PROVENANCE_BY_MESSAGES.get(e);
}
export { StepToolProvenanceKey, attachStepToolProvenance, readStepToolProvenance };
