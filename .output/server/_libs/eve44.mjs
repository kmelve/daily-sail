import { getKnownByteLength } from "./eve42.mjs";
import { mediaTypeEssence } from "./eve40.mjs";
const DEFAULT_UPLOAD_POLICY = Object.freeze({
	allowedMediaTypes: `*`,
	maxBytes: 26214400
});
function mergeUploadPolicy(e, t = DEFAULT_UPLOAD_POLICY) {
	if (e === `disabled`) return `disabled`;
	if (e === void 0) return t;
	let n = e.maxBytes ?? t.maxBytes;
	let r = e.allowedMediaTypes ?? t.allowedMediaTypes;
	if (n < 0 || !Number.isFinite(n)) throw RangeError(`UploadPolicy.maxBytes must be a non-negative finite number. Received: ${String(n)}.`);
	return {
		allowedMediaTypes: r,
		maxBytes: n
	};
}
function isMediaTypeAllowed(e, t) {
	if (t === `disabled`) return !1;
	if (t.allowedMediaTypes === `*`) return !0;
	let n = mediaTypeEssence(e);
	if (n === ``) return !1;
	for (let e of t.allowedMediaTypes) {
		let t = mediaTypeEssence(e);
		if (t === n) return !0;
		if (t.endsWith(`/*`)) {
			let e = t.slice(0, -1);
			if (n.startsWith(e)) return !0;
		}
	}
	return !1;
}
function evaluateFilePart(e, t) {
	if (t === `disabled` || !isMediaTypeAllowed(e.mediaType, t)) {
		let n = {
			allowedMediaTypes: t === `disabled` || t.allowedMediaTypes === `*` ? [] : [...t.allowedMediaTypes],
			kind: `disallowed-media-type`,
			mediaType: e.mediaType
		};
		return e.filename === void 0 ? n : {
			...n,
			filename: e.filename
		};
	}
	let n = getKnownByteLength(e.data);
	if (n !== null && n > t.maxBytes) {
		let r = {
			byteLength: n,
			kind: `too-large`,
			limit: t.maxBytes,
			mediaType: e.mediaType
		};
		return e.filename === void 0 ? r : {
			...r,
			filename: e.filename
		};
	}
	return null;
}
function collectUploadPolicyViolations(e, t) {
	if (typeof e == `string`) return [];
	let n = [];
	for (let r of e) {
		if (r.type !== `file`) continue;
		let e = evaluateFilePart(r, t);
		e !== null && n.push(e);
	}
	return n;
}
function formatUploadPolicyViolation(e) {
	let t = e.filename ?? e.mediaType;
	if (e.kind === `too-large`) return `${t} (${e.byteLength} bytes) exceeds the ${e.limit}-byte upload limit.`;
	let n = e.allowedMediaTypes.length > 0 ? ` Allowed: ${e.allowedMediaTypes.join(`, `)}.` : ``;
	return `${t} has media type "${e.mediaType}" which is not allowed by this route.${n}`;
}
function uploadPolicyRejectionNote(e, t, n, r) {
	if (t === void 0) return;
	let reject = (t) => ({
		text: `Attachment ${e.filename?.trim() || `file`} was not accepted: ${t}`,
		type: `text`
	});
	if (t === `disabled`) return reject(`file uploads are disabled on this channel.`);
	if (r !== void 0 && r > t.maxBytes) return reject(`it is ${r} bytes, over this channel's ${t.maxBytes}-byte upload limit.`);
	if (n !== void 0 && !isMediaTypeAllowed(n, t)) return reject(`this channel doesn't accept ${n} files.`);
}
export { DEFAULT_UPLOAD_POLICY, collectUploadPolicyViolations, formatUploadPolicyViolation, mergeUploadPolicy, uploadPolicyRejectionNote };
