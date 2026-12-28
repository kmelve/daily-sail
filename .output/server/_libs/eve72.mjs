import { deserializeUrlFilePart, getKnownByteLength, hasInternalRefScheme, isSerializedUrlFilePart, serializeUrlFilePart } from "./eve42.mjs";
import { decodeSandboxRef, isSandboxRefUrl } from "./eve41.mjs";
import { isObject } from "./eve19.mjs";
import { parseJsonObject, parseJsonValue } from "./eve25.mjs";
var InvalidSessionHistoryError = class extends Error {
	name = `InvalidSessionHistoryError`;
};
function describeFilePart(e, t, n) {
	if (isSandboxRefUrl(e)) {
		let t = decodeSandboxRef(e);
		return buildFilePart({
			filename: function(e) {
				let t = e.replaceAll(`\\`, `/`);
				let n = t.slice(t.lastIndexOf(`/`) + 1);
				return n.length > 0 ? n : e;
			}(n ?? t.path),
			mediaType: t.mediaType,
			size: t.size
		});
	}
	if (function(e) {
		if (typeof e != `object` || !e) return !1;
		let t = e.type;
		return t === `data` || t === `reference` || t === `text` || t === `url`;
	}(e)) switch (e.type) {
		case `data`: return buildFilePart({
			filename: n,
			mediaType: t,
			size: byteLengthOf(e.data)
		});
		case `reference`:
		case `text`: return buildFilePart({
			filename: n,
			mediaType: t
		});
		case `url`: return buildFilePart({
			filename: n,
			mediaType: t,
			url: clientUrl(e.url)
		});
	}
	let r = byteLengthOf(e);
	return buildFilePart(r === void 0 ? {
		filename: n,
		mediaType: t,
		url: clientUrl(e)
	} : {
		filename: n,
		mediaType: t,
		size: r
	});
}
function buildFilePart(e) {
	let t = { mediaType: e.mediaType };
	return e.filename !== void 0 && (t.filename = e.filename), e.size !== void 0 && (t.size = e.size), e.url === void 0 ? t.unavailable = !0 : t.url = e.url, t;
}
function byteLengthOf(e) {
	return getKnownByteLength(e) ?? void 0;
}
function clientUrl(e) {
	if (isSerializedUrlFilePart(e)) try {
		return httpUrl(deserializeUrlFilePart(e));
	} catch {
		return;
	}
	if (e instanceof URL) return httpUrl(e);
	if (!(typeof e != `string` || hasInternalRefScheme(e) || e.startsWith(`data:`))) try {
		return httpUrl(new URL(e));
	} catch {}
}
function httpUrl(e) {
	return e.protocol === `http:` || e.protocol === `https:` ? e.href : void 0;
}
function checkJsonBounds(e, t = {}) {
	let n = t.maxBytes ?? 1 / 0;
	let r = t.maxDepth ?? 1 / 0;
	let i = t.maxNodes ?? 1 / 0;
	let a = [{
		depth: 0,
		value: e
	}];
	let o = 1;
	let s = 0;
	for (; a.length > 0;) {
		let e = a.pop();
		if (e.depth > r) return `complexity`;
		if (typeof e.value == `string`) {
			if (n < 1 / 0 && (s += Buffer.byteLength(e.value, `utf8`)) > n) return `size`;
		} else if (Array.isArray(e.value)) {
			if (o + e.value.length > i) return `complexity`;
			o += e.value.length;
			for (let t of e.value) a.push({
				depth: e.depth + 1,
				value: t
			});
		} else if (e.value !== null && typeof e.value == `object`) {
			let t = e.value;
			for (let r of Object.keys(t)) {
				if (r === `__proto__`) return `prototype`;
				if (++o > i) return `complexity`;
				if (n < 1 / 0 && (s += Buffer.byteLength(r, `utf8`)) > n) return `size`;
				a.push({
					depth: e.depth + 1,
					value: t[r]
				});
			}
		}
	}
}
const HISTORY_FIELDS = [
	`id`,
	`role`,
	`text`,
	`parts`
];
const TEXT_PART_FIELDS = [`type`, `text`];
const FILE_PART_FIELDS = [
	`type`,
	`mediaType`,
	`filename`,
	`data`
];
const TOOL_PART_FIELDS = [
	`type`,
	`name`,
	`input`,
	`output`,
	`error`
];
const HISTORY_TOOL_NAME_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/u;
function validateSessionHistory(e) {
	if (e === void 0) return;
	if (!Array.isArray(e)) throw new InvalidSessionHistoryError(`history must be an array of messages.`);
	let t = /* @__PURE__ */ new Set();
	return e.map((e, n) => {
		let r = `history[${n}]`;
		if (!isObject(e)) throw new InvalidSessionHistoryError(`${r} must be an object.`);
		rejectUnknownFields(e, r, HISTORY_FIELDS);
		let { id: i, parts: a, role: o, text: s } = e;
		if (o !== `user` && o !== `assistant`) throw new InvalidSessionHistoryError(`${r}.role must be "user" or "assistant".`);
		let c = function(e, t, n) {
			if (e !== void 0) {
				if (typeof e != `string` || e.length === 0) throw new InvalidSessionHistoryError(`${n}.id must be a non-empty string.`);
				if (t.has(e)) throw new InvalidSessionHistoryError(`${n}.id "${e}" is not unique.`);
				return t.add(e), e;
			}
		}(i, t, r);
		if (s === void 0 == (a === void 0)) throw new InvalidSessionHistoryError(`${r} must have exactly one of text or parts.`);
		let l = c === void 0 ? {} : { id: c };
		if (s !== void 0) {
			if (typeof s != `string` || s.trim().length === 0) throw new InvalidSessionHistoryError(`${r}.text must be a non-empty string.`);
			return {
				...l,
				role: o,
				text: s
			};
		}
		return o === `user` ? {
			...l,
			parts: validateParts(a, `user`, `${r}.parts`),
			role: o
		} : {
			...l,
			parts: validateParts(a, `assistant`, `${r}.parts`),
			role: o
		};
	});
}
function toImportedHistoryMessages(e) {
	return e.map((e) => {
		let t = e.id === void 0 ? { role: e.role } : {
			id: e.id,
			role: e.role
		};
		if (e.text !== void 0) return {
			...t,
			text: e.text
		};
		let n = e.parts.flatMap((e) => e.type === `text` ? [e.text] : []).join(`
`);
		let r = e.parts.map((e) => e.type === `file` ? {
			type: `file`,
			...describeFilePart(e.data, e.mediaType, e.filename)
		} : e);
		return {
			...t,
			parts: r,
			text: n
		};
	});
}
function validateParts(e, t, n) {
	if (!Array.isArray(e) || e.length === 0) throw new InvalidSessionHistoryError(`${n} must be a non-empty array.`);
	return e.map((e, r) => {
		let i = `${n}[${r}]`;
		if (!isObject(e)) throw new InvalidSessionHistoryError(`${i} must be an object.`);
		if (e.type === `text`) return function(e, t) {
			if (rejectUnknownFields(e, t, TEXT_PART_FIELDS), typeof e.text != `string` || e.text.trim().length === 0) throw new InvalidSessionHistoryError(`${t}.text must be a non-empty string.`);
			return {
				text: e.text,
				type: `text`
			};
		}(e, i);
		if (e.type === `file`) {
			if (t === `assistant`) throw new InvalidSessionHistoryError(`${i} with type "file" is only accepted on a user message.`);
			return function(e, t) {
				rejectUnknownFields(e, t, FILE_PART_FIELDS);
				let { data: n, filename: r, mediaType: i } = e;
				if (typeof i != `string` || i.trim().length === 0) throw new InvalidSessionHistoryError(`${t}.mediaType must be a non-empty string.`);
				if (r !== void 0 && (typeof r != `string` || r.trim().length === 0)) throw new InvalidSessionHistoryError(`${t}.filename must be a non-empty string.`);
				let a = function(e, t) {
					if (typeof e == `string`) {
						let n = e.trim();
						if (n.length === 0) throw new InvalidSessionHistoryError(`${t} must be a non-empty string.`);
						if (hasInternalRefScheme(n)) throw new InvalidSessionHistoryError(`${t} must not use a framework-internal ref scheme.`);
						if (getKnownByteLength(n) === 0) throw new InvalidSessionHistoryError(`${t} must be non-empty.`);
						return n;
					}
					if (e instanceof URL) {
						if (hasInternalRefScheme(e.href)) throw new InvalidSessionHistoryError(`${t} must not use a framework-internal ref scheme.`);
						if (getKnownByteLength(e) === 0) throw new InvalidSessionHistoryError(`${t} must be non-empty.`);
						return e;
					}
					if (e instanceof Uint8Array || e instanceof ArrayBuffer) {
						if (e.byteLength === 0) throw new InvalidSessionHistoryError(`${t} must be non-empty.`);
						return e;
					}
					throw new InvalidSessionHistoryError(`${t} must be a non-empty string, URL, Uint8Array, or ArrayBuffer.`);
				}(n, `${t}.data`);
				return r === void 0 ? {
					data: a,
					mediaType: i,
					type: `file`
				} : {
					data: a,
					filename: r,
					mediaType: i,
					type: `file`
				};
			}(e, i);
		}
		if (e.type === `tool`) {
			if (t === `user`) throw new InvalidSessionHistoryError(`${i} with type "tool" is only accepted on an assistant message.`);
			return function(e, t) {
				rejectUnknownFields(e, t, TOOL_PART_FIELDS);
				let { error: n, input: r, name: i, output: a } = e;
				if (typeof i != `string` || !HISTORY_TOOL_NAME_PATTERN.test(i)) throw new InvalidSessionHistoryError(`${t}.name must be 1 to 64 ASCII letters, digits, underscores, or dashes.`);
				if (a === void 0 == (n === void 0)) throw new InvalidSessionHistoryError(`${t} must have exactly one of output or error.`);
				let o = r === void 0 ? void 0 : parseHistoryJson(r, `object`, `${t}.input`);
				let s = o === void 0 ? {
					name: i,
					type: `tool`
				} : {
					input: o,
					name: i,
					type: `tool`
				};
				if (n === void 0) return {
					...s,
					output: parseHistoryJson(a, `value`, `${t}.output`)
				};
				if (typeof n != `string` || n.trim().length === 0) throw new InvalidSessionHistoryError(`${t}.error must be a non-empty string.`);
				return {
					...s,
					error: n
				};
			}(e, i);
		}
		throw new InvalidSessionHistoryError(t === `user` ? `${i}.type must be "text" or "file".` : `${i}.type must be "text" or "tool".`);
	});
}
function parseHistoryJson(e, t, n) {
	let r;
	try {
		r = t === `object` ? parseJsonObject(e) : parseJsonValue(e);
	} catch {
		throw new InvalidSessionHistoryError(`${n} must be a JSON ${t}.`);
	}
	if (checkJsonBounds(r) === `prototype`) throw new InvalidSessionHistoryError(`${n} cannot contain prototype keys.`);
	return r;
}
function rejectUnknownFields(e, t, n) {
	let r = Object.keys(e).filter((t) => !n.includes(t) && e[t] !== void 0);
	if (r.length === 0) return;
	let i = r.slice(0, 8).sort().map((e) => JSON.stringify(e.length > 128 ? `${e.slice(0, 128)}…` : e));
	let a = r.length > 8 ? ` (and more)` : ``;
	throw new InvalidSessionHistoryError(`${t} has unknown field${r.length === 1 ? `` : `s`} ${i.join(`, `)}${a}. Accepted fields: ${n.join(`, `)}.`);
}
function normalizeSendInput(e) {
	return typeof e == `string` || Array.isArray(e) ? { message: e } : e;
}
function serializeFilePartsInMessage(e) {
	if (e === void 0 || typeof e == `string`) return e;
	let t = !1;
	let n = e.map((e) => {
		if (e.type !== `file`) return e;
		if (e.data instanceof URL) return t = !0, {
			...e,
			data: e.data.protocol === `data:` ? e.data.href : serializeUrlFilePart(e.data)
		};
		if (e.data instanceof Uint8Array || e.data instanceof ArrayBuffer) {
			t = !0;
			let n = Buffer.from(new Uint8Array(e.data)).toString(`base64`);
			return {
				...e,
				data: `data:${e.mediaType};base64,${n}`
			};
		}
		return e;
	});
	return t ? n : e;
}
function prepareSessionHistory(e) {
	let t = validateSessionHistory(e);
	return t === void 0 || t.length === 0 ? t : t.map((e) => e.role === `user` && e.parts !== void 0 ? {
		...e,
		parts: serializeFilePartsInMessage(e.parts)
	} : e);
}
export { checkJsonBounds, describeFilePart, normalizeSendInput, prepareSessionHistory, serializeFilePartsInMessage, toImportedHistoryMessages };
