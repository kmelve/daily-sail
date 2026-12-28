import { context, createContextKey } from "./opentelemetry__api2.mjs";
const n = createContextKey(`agent.tracing.handoff`), r = () => context.active().getValue(n);
function i(t, r) {
	return context.with(context.active().setValue(n, t), r);
}
export { i, r };
