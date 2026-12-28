import { estimateBase64ByteLength } from "./eve43.mjs";
const EVE_URL_SCHEME = `eve-url:`;
function serializeUrlFilePart(e) {
	return `${EVE_URL_SCHEME}${e.href}`;
}
function isSerializedUrlFilePart(e) {
	return typeof e == `string` && e.startsWith(EVE_URL_SCHEME);
}
function deserializeUrlFilePart(e) {
	return new URL(e.slice(8));
}
const INTERNAL_REF_SCHEMES = [
	EVE_URL_SCHEME,
	`eve-blob:`,
	"eve-sandbox:",
	"chat-sdk-file:"
];
function hasInternalRefScheme(e) {
	let t = /^\s*([a-z][a-z\d+.-]*:)/i.exec(e)?.[1]?.toLowerCase();
	return t !== void 0 && INTERNAL_REF_SCHEMES.includes(t);
}
const SCHEME_PREFIX = /^[a-z][a-z\d+.-]*:/i;
const REFERENCE = { kind: `reference` };
const UNREADABLE = { kind: `unreadable` };
function readFileData(e) {
	if (e instanceof Uint8Array) return {
		bytes: Buffer.isBuffer(e) ? e : Buffer.from(e),
		kind: `bytes`
	};
	if (e instanceof ArrayBuffer) return {
		bytes: Buffer.from(new Uint8Array(e)),
		kind: `bytes`
	};
	if (e instanceof URL) return e.protocol === `data:` ? decodeDataUrl(e.href) : {
		kind: `link`,
		url: e
	};
	if (typeof e == `string`) return function(e) {
		if (e.startsWith(`data:`)) return decodeDataUrl(e);
		if (SCHEME_PREFIX.test(e)) {
			if (hasInternalRefScheme(e)) return UNREADABLE;
			let t = URL.parse(e);
			return t === null ? UNREADABLE : {
				kind: `link`,
				url: t
			};
		}
		return {
			bytes: Buffer.from(e, `base64`),
			kind: `bytes`
		};
	}(e);
	if (typeof e != `object` || !e) return UNREADABLE;
	switch (e.type) {
		case `data`: return readFileData(e.data);
		case `url`: return e.url instanceof URL || typeof e.url == `string` ? readFileData(e.url) : UNREADABLE;
		case `text`: return typeof e.text == `string` ? {
			bytes: Buffer.from(e.text, `utf8`),
			kind: `bytes`
		} : UNREADABLE;
		case `reference`: return REFERENCE;
		default: return isProviderReference(e) ? REFERENCE : UNREADABLE;
	}
}
function isUnresolvedFileData(e) {
	if (e instanceof Uint8Array || e instanceof ArrayBuffer) return !1;
	if (typeof e == `string`) return SCHEME_PREFIX.test(e) && !e.startsWith(`data:`);
	if (e instanceof URL) return e.protocol !== `data:`;
	if (typeof e != `object` || !e) return !0;
	switch (e.type) {
		case `data`: return isUnresolvedFileData(e.data);
		case `url`: return !0;
		case `text`: return typeof e.text != `string`;
		case `reference`: return !1;
		default: return !isProviderReference(e);
	}
}
function getKnownByteLength(e) {
	return e instanceof Uint8Array || e instanceof ArrayBuffer ? e.byteLength : e instanceof URL ? e.protocol === `data:` ? computeStringByteLength(e.href) : null : typeof e == `string` ? e.startsWith(`data:`) ? computeStringByteLength(e) : SCHEME_PREFIX.test(e) ? null : estimateBase64ByteLength(e) : null;
}
function isProviderReference(e) {
	let t = Object.values(e);
	return t.length > 0 && t.every((e) => typeof e == `string`);
}
function decodeDataUrl(e) {
	let t = e.indexOf(`,`);
	if (t === -1) return UNREADABLE;
	let n = e.slice(5, t);
	let r = e.slice(t + 1);
	if (n.endsWith(`;base64`)) return {
		bytes: Buffer.from(r, `base64`),
		kind: `bytes`
	};
	try {
		return {
			bytes: Buffer.from(decodeURIComponent(r), `utf8`),
			kind: `bytes`
		};
	} catch {
		return UNREADABLE;
	}
}
function computeStringByteLength(e) {
	let t = e.indexOf(`,`);
	if (t === -1) return null;
	let n = e.slice(5, t);
	let r = e.slice(t + 1);
	if (n.endsWith(`;base64`)) return estimateBase64ByteLength(r);
	try {
		return Buffer.byteLength(decodeURIComponent(r), `utf8`);
	} catch {
		return Buffer.byteLength(r, `utf8`);
	}
}
export { deserializeUrlFilePart, getKnownByteLength, hasInternalRefScheme, isSerializedUrlFilePart, isUnresolvedFileData, readFileData, serializeUrlFilePart };
