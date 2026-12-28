import { SessionLineTooLargeError } from "./eve62.mjs";
const encoder = new TextEncoder();
function validateCustomDataPayload(e, t, n) {
	if (typeof e != `string` || e.trim().length === 0) throw TypeError(`emitData: "kind" must be a non-empty string.`);
	if (n?.id !== void 0 && (typeof n.id != `string` || n.id.length === 0)) throw TypeError(`emitData: "id" must be a non-empty string when provided.`);
	let r;
	try {
		r = JSON.stringify(t);
	} catch (t) {
		throw TypeError(`emitData("${e}"): "value" must be JSON-serializable: ${t instanceof Error ? t.message : String(t)}`);
	}
	if (r === void 0) throw TypeError(`emitData("${e}"): "value" must be JSON-serializable (got undefined).`);
	let i = JSON.parse(r);
	let a = n?.id === void 0 ? {
		kind: e,
		value: i
	} : {
		id: n.id,
		kind: e,
		value: i
	};
	let o = encoder.encode(JSON.stringify(a)).byteLength;
	if (o > 1048576) throw new SessionLineTooLargeError(o, 1048576);
	return a;
}
export { validateCustomDataPayload };
