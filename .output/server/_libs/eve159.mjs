import { expectAgentToolExposure, expectBoolean, expectFunction, expectObjectRecord, expectOnlyKnownKeys, expectString, getOptionalStringRecordProperty } from "./eve11.mjs";
function normalizeAgentMessage(e) {
	if (typeof e == `string`) {
		if (e.trim() === ``) throw TypeError(`ctx.agent().send() requires a non-empty message.`);
		return e;
	}
	if (!Array.isArray(e) || e.length === 0 || e.length > 64) throw TypeError(`ctx.agent().send() requires text or between 1 and 64 text/file parts.`);
	let t = e.map((e) => {
		if (e.type === `text` && typeof e.text == `string`) return {
			type: `text`,
			text: e.text
		};
		let invalidFile = () => TypeError(`ctx.agent().send() file parts require an HTTP(S) URL, not inline bytes or base64.`);
		if (e.type !== `file` || typeof e.data != `string` && !(e.data instanceof URL)) throw invalidFile();
		let t;
		try {
			t = new URL(String(e.data));
		} catch {
			throw invalidFile();
		}
		if (t.protocol !== `http:` && t.protocol !== `https:`) throw invalidFile();
		let n = {
			type: `file`,
			data: t.href,
			mediaType: e.mediaType
		};
		return e.filename !== void 0 && (n.filename = e.filename), n;
	});
	if (!t.some((e) => e.type === `file` || e.text.trim() !== ``)) throw TypeError(`ctx.agent().send() requires a non-empty message.`);
	return t;
}
async function normalizeDynamicRemoteAgent(e) {
	let t = `Dynamic subagent "${e.name}" must return defineAgent(...), defineRemoteAgent(...), or null.`;
	let n = expectObjectRecord(e.value, t);
	if (expectOnlyKnownKeys(n, [
		`auth`,
		`description`,
		`forwardPrincipal`,
		`headers`,
		`kind`,
		`path`,
		`tool`,
		`url`
	], t), n.kind !== `remote`) throw Error(t);
	let r = await resolveUrl(n.url, t);
	let i = {};
	n.auth !== void 0 && (i.auth = expectFunction(n.auth, `${t} "auth" must be a function.`)), n.headers !== void 0 && (i.headers = typeof n.headers == `function` ? n.headers : getOptionalStringRecordProperty(n, `headers`, `${t} "headers" must be an object of string values or a function.`));
	let a = i.auth !== void 0 || i.headers !== void 0;
	let o = {
		description: expectString(n.description, t),
		path: n.path === void 0 ? "/eve/v1/session" : expectString(n.path, t),
		url: r
	};
	return n.forwardPrincipal !== void 0 && (o.forwardPrincipal = expectBoolean(n.forwardPrincipal, t)), n.tool !== void 0 && (o.tool = expectAgentToolExposure(n.tool, t)), a && (o.credentials = !0), a ? {
		config: o,
		credentials: i
	} : { config: o };
}
async function resolveUrl(e, t) {
	let n = typeof e == `function` ? await expectFunction(e, t)() : expectString(e, t);
	if (n.length === 0) throw Error(`${t} The "url" field must resolve to a non-empty string.`);
	return n;
}
export { normalizeAgentMessage, normalizeDynamicRemoteAgent };
