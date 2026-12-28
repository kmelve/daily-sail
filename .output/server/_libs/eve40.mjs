function estimateMediaTokens(e) {
	if (e.mediaType.startsWith(`image/`)) {
		if (e.width === void 0 || e.height === void 0) return 4784;
		let t = Math.ceil(e.width / 28) * Math.ceil(e.height / 28);
		return Math.min(t, 4784);
	}
	return e.mediaType === `application/pdf` && e.pages !== void 0 ? e.pages * 3e3 : Math.ceil(e.size / 3);
}
const GENERIC_MEDIA_TYPE = `application/octet-stream`;
const PDF_MEDIA_TYPE = `application/pdf`;
function mediaTypeEssence(e) {
	return e.split(`;`, 1)[0].trim().toLowerCase();
}
function verifyMediaType(e, t) {
	let n = mediaTypeEssence(t);
	if (!(n.startsWith(`image/`) || n === PDF_MEDIA_TYPE || n === GENERIC_MEDIA_TYPE)) return t;
	let r = detectImageMediaType(e) ?? (hasPdfHeader(e) ? PDF_MEDIA_TYPE : void 0);
	return r === void 0 ? VERIFIABLE_MEDIA_TYPES.has(n) ? GENERIC_MEDIA_TYPE : t : r;
}
const INLINE_IMAGE_MEDIA_TYPES = /* @__PURE__ */ new Set([
	`image/gif`,
	`image/jpeg`,
	`image/png`,
	`image/webp`
]);
const VERIFIABLE_MEDIA_TYPES = /* @__PURE__ */ new Set([
	...INLINE_IMAGE_MEDIA_TYPES,
	`image/jpg`,
	PDF_MEDIA_TYPE
]);
function readSandboxRefMeta(e) {
	let t = e instanceof URL ? e : typeof e == `string` && e.startsWith(`eve-sandbox:`) && URL.canParse(e) ? new URL(e) : void 0;
	if (t?.protocol !== `eve-sandbox:`) return;
	let n = t.searchParams.get(`path`);
	let r = t.searchParams.get(`type`);
	let i = t.searchParams.get(`size`);
	if (!i || i.trim() === ``) return;
	let a = Number(i);
	if (!n || !r || !Number.isInteger(a) || a < 0) return;
	let num = (e) => {
		let n = Number(t.searchParams.get(e) ?? NaN);
		return Number.isInteger(n) && n > 0 ? n : void 0;
	};
	let o = num(`width`);
	let s = num(`height`);
	let c = num(`pages`);
	let l = INLINE_IMAGE_MEDIA_TYPES.has(r) ? a <= 3145728 && (o ?? 0) <= 8e3 && (s ?? 0) <= 8e3 : r === PDF_MEDIA_TYPE && a <= 20971520;
	return {
		...s !== void 0 && { height: s },
		inlinesAsBytes: l,
		mediaType: r,
		...c !== void 0 && { pages: c },
		path: n,
		size: a,
		...o !== void 0 && { width: o }
	};
}
function hasPdfHeader(e) {
	return readAscii(e, 0, 5) === `%PDF-`;
}
function detectImageMediaType(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	let ascii = (t, n) => readAscii(e, t, n);
	if (e.byteLength >= 8 && t.getUint32(0) === 0x89504e47 && t.getUint32(4) === 0xd0a1a0a) return `image/png`;
	if (e.byteLength >= 3 && t.getUint16(0) === 65496 && e[2] === 255) return `image/jpeg`;
	if (ascii(0, 6) === `GIF87a` || ascii(0, 6) === `GIF89a`) return `image/gif`;
	if (ascii(0, 4) === `RIFF` && ascii(8, 12) === `WEBP`) return `image/webp`;
}
function readImageDimensions(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	let ascii = (t, n) => readAscii(e, t, n);
	if (e.byteLength >= 24 && t.getUint32(0) === 0x89504e47) return dimensions(t.getUint32(16), t.getUint32(20));
	if (e.byteLength >= 10 && ascii(0, 4) === `GIF8`) return dimensions(t.getUint16(6, !0), t.getUint16(8, !0));
	if (e.byteLength >= 4 && t.getUint16(0) === 65496) return function(e, t) {
		let n = 2;
		for (; n + 9 < e.byteLength;) {
			if (e[n] !== 255) return;
			let r = e[n + 1];
			if (r === 255) n += 1;
			else {
				if (r >= 192 && r <= 207 && r !== 196 && r !== 200 && r !== 204) return dimensions(t.getUint16(n + 7), t.getUint16(n + 5));
				n += 2 + t.getUint16(n + 2);
			}
		}
	}(e, t);
	if (e.byteLength >= 30 && ascii(0, 4) === `RIFF` && ascii(8, 12) === `WEBP`) {
		let n = ascii(12, 16);
		if (n === `VP8 `) return dimensions(t.getUint16(26, !0) & 16383, t.getUint16(28, !0) & 16383);
		if (n === `VP8L`) {
			let e = t.getUint32(21, !0);
			return dimensions((e & 16383) + 1, (e >>> 14 & 16383) + 1);
		}
		if (n === `VP8X`) return dimensions(readUint24(e, 24) + 1, readUint24(e, 27) + 1);
	}
}
function readAscii(e, t, n) {
	return String.fromCharCode(...e.subarray(t, Math.min(n, e.byteLength)));
}
function readUint24(e, t) {
	return e[t] | e[t + 1] << 8 | e[t + 2] << 16;
}
function dimensions(e, t) {
	return e > 0 && t > 0 ? {
		height: t,
		width: e
	} : void 0;
}
export { INLINE_IMAGE_MEDIA_TYPES, detectImageMediaType, estimateMediaTokens, hasPdfHeader, mediaTypeEssence, readImageDimensions, readSandboxRefMeta, verifyMediaType };
