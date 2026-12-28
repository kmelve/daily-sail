import { parseJsonObject } from "./eve25.mjs";
function parseIncludeTailIndexParam(e) {
	let t = e.searchParams.get(`includeTailIndex`);
	return t === `1` || t === `true`;
}
function parseFollowParam(e) {
	let t = e.searchParams.get(`follow`);
	return t !== `0` && t !== `false`;
}
function parseStartIndexValue(e) {
	if (e === null || e.length === 0) return;
	let t = Number(e);
	return !/^-?\d+$/.test(e) || !Number.isSafeInteger(t) ? null : t;
}
function parseTurnMetadataValue(e) {
	if (e === void 0) return {
		ok: !0,
		value: void 0
	};
	let t;
	try {
		t = parseJsonObject(e);
	} catch {
		return {
			ok: !1,
			error: `Expected 'metadata' to be a plain JSON object.`
		};
	}
	let n = JSON.stringify(t);
	return n === void 0 || new TextEncoder().encode(n).byteLength > 65536 ? {
		ok: !1,
		error: `'metadata' must be a JSON object of at most 65536 UTF-8 bytes.`
	} : {
		ok: !0,
		value: t
	};
}
const ndjsonEncoder = new TextEncoder();
function parseTurnPolicyField(e) {
	if (e !== void 0) return e === `queue` || e === `steer` ? e : Response.json({
		error: `Expected 'turnPolicy' to be either 'queue' or 'steer'.`,
		ok: !1
	}, { status: 400 });
}
function parseOutputSchemaField(e) {
	if (e !== void 0) try {
		return parseJsonObject(e);
	} catch {
		return Response.json({
			error: `Expected 'outputSchema' to be a JSON-serializable object.`,
			ok: !1
		}, { status: 400 });
	}
}
function emitNdjsonFrame(e) {
	return ndjsonEncoder.encode(`${JSON.stringify(e)}
`);
}
export { emitNdjsonFrame, parseFollowParam, parseIncludeTailIndexParam, parseOutputSchemaField, parseStartIndexValue, parseTurnMetadataValue, parseTurnPolicyField };
