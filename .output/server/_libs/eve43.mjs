import { nodeBuffer } from "./eve5.mjs";
const encoder = new TextEncoder();
function utf8ByteLength(e) {
	return nodeBuffer ? nodeBuffer.byteLength(e, `utf8`) : encoder.encode(e).byteLength;
}
function bytesToBase64(e) {
	if (nodeBuffer) return nodeBuffer.from(e.buffer, e.byteOffset, e.byteLength).toString(`base64`);
	let t = [];
	for (let n = 0; n < e.length; n += 4096) t.push(Reflect.apply(String.fromCharCode, null, e.subarray(n, n + 4096)));
	return btoa(t.join(``));
}
function base64ToBytes(e) {
	if (nodeBuffer) return new Uint8Array(nodeBuffer.from(e, `base64`));
	let t = e.replace(/=.*$/s, ``).replace(/-/g, `+`).replace(/_/g, `/`).replace(/[^A-Za-z0-9+/]/g, ``);
	let n = t.length % 4 == 1 ? t.slice(0, -1) : t;
	let r = atob(n.padEnd(Math.ceil(n.length / 4) * 4, `=`));
	let i = new Uint8Array(r.length);
	for (let e = 0; e < r.length; e += 1) i[e] = r.charCodeAt(e);
	return i;
}
function estimateBase64ByteLength(e) {
	let t = e.replace(/\s+/g, ``);
	return t.length ? Math.max(0, Math.floor(t.length * 3 / 4) - (t.endsWith(`==`) ? 2 : +!!t.endsWith(`=`))) : 0;
}
export { base64ToBytes, bytesToBase64, estimateBase64ByteLength, utf8ByteLength };
