import { INLINE_IMAGE_MEDIA_TYPES } from "./eve40.mjs";
const PATH_QUERY_KEY = `path`;
const SIZE_QUERY_KEY = `size`;
const TYPE_QUERY_KEY = `type`;
const METADATA_QUERY_KEYS = [
	`width`,
	`height`,
	`pages`
];
function isValidSize(e) {
	return Number.isFinite(e) && Number.isInteger(e) && e >= 0;
}
function encodeSandboxRef(e) {
	if (typeof e.path != `string` || e.path.length === 0) throw RangeError(`SandboxRef.path must be a non-empty string.`);
	if (!isValidSize(e.size)) throw RangeError(`SandboxRef.size must be a non-negative integer. Received: ${String(e.size)}.`);
	if (typeof e.mediaType != `string` || e.mediaType.length === 0) throw RangeError(`SandboxRef.mediaType must be a non-empty string.`);
	let t = new URL("eve-sandbox:");
	t.searchParams.set(PATH_QUERY_KEY, e.path), t.searchParams.set(SIZE_QUERY_KEY, String(e.size)), t.searchParams.set(TYPE_QUERY_KEY, e.mediaType);
	for (let n of METADATA_QUERY_KEYS) {
		let r = e[n];
		r !== void 0 && isValidSize(r) && t.searchParams.set(n, String(r));
	}
	return t;
}
function decodeSandboxRef(e) {
	let t = e instanceof URL ? e : new URL(e);
	if (t.protocol !== `eve-sandbox:`) throw Error(`SandboxRef URL must use scheme "eve-sandbox:". Got: "${t.protocol}".`);
	let n = t.searchParams.get(PATH_QUERY_KEY);
	if (n === null || n === ``) throw Error(`SandboxRef URL is missing the required "path" query param.`);
	let r = t.searchParams.get(SIZE_QUERY_KEY);
	if (r === null || r === ``) throw Error(`SandboxRef URL is missing the required "size" query param.`);
	let i = Number(r);
	if (!isValidSize(i)) throw Error(`SandboxRef URL "size" must be a non-negative integer. Got: ${JSON.stringify(r)}.`);
	let a = t.searchParams.get(TYPE_QUERY_KEY);
	if (a === null || a === ``) throw Error(`SandboxRef URL is missing the required "type" query param.`);
	let o = {
		mediaType: a,
		path: n,
		size: i
	};
	for (let e of METADATA_QUERY_KEYS) {
		let n = Number(t.searchParams.get(e) ?? NaN);
		isValidSize(n) && n > 0 && (o[e] = n);
	}
	return o;
}
function inlinesSandboxRefAsBytes(e) {
	return INLINE_IMAGE_MEDIA_TYPES.has(e.mediaType) ? e.size <= 3145728 && (e.width ?? 0) <= 8e3 && (e.height ?? 0) <= 8e3 : e.mediaType === `application/pdf` && e.size <= 20971520;
}
function isSandboxRefUrl(e) {
	return e instanceof URL && e.protocol === `eve-sandbox:`;
}
export { decodeSandboxRef, encodeSandboxRef, inlinesSandboxRefAsBytes, isSandboxRefUrl };
