import { defined } from "./eve58.mjs";
function relayEvent(e, t) {
	return {
		data: defined(t),
		type: e
	};
}
export { relayEvent };
