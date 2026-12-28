import { utf8ByteLength } from "./eve43.mjs";
import { sha256Base64Url } from "./eve59.mjs";
function memoBytes(e) {
	return utf8ByteLength(JSON.stringify(e));
}
function canonicalJson(e) {
	if (typeof e != `object` || !e) return JSON.stringify(e);
	if (Array.isArray(e)) return `[${e.map(canonicalJson).join(`,`)}]`;
	let t = e;
	return `{${Object.keys(t).sort().map((e) => `${JSON.stringify(e)}:${canonicalJson(t[e])}`).join(`,`)}}`;
}
function digestOf(e) {
	return sha256Base64Url(canonicalJson(e)).slice(0, 22);
}
function digestCanonicalList(e) {
	return sha256Base64Url(`[${e.join(`,`)}]`).slice(0, 22);
}
function declarationVersionFor(e) {
	return digestOf(e ?? null);
}
function overrideDeclarationVersion(e, t) {
	return digestOf({
		base: e ?? null,
		...t
	});
}
export { canonicalJson, declarationVersionFor, digestCanonicalList, digestOf, memoBytes, overrideDeclarationVersion };
