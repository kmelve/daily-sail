import { snapshotValue } from "./eve26.mjs";
function getAdapterKind(e) {
	return e.kind;
}
function seedChannelState(e, t) {
	return {
		...structuredClone(e),
		...snapshotValue(t)
	};
}
function deserializeRuntimeAdapter(e, t) {
	let n = e.adaptersByKind.get(t.kind);
	if (n === void 0) throw Error(`Unknown adapter kind: "${t.kind}". Declare the adapter on the route that starts this session so the runtime can rehydrate it.`);
	return {
		...n,
		state: seedChannelState(n.state, t.state)
	};
}
export { deserializeRuntimeAdapter, getAdapterKind, seedChannelState };
