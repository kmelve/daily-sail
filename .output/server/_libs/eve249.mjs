import { assertPublicHostname, parseHttpsUrl, readBoundedBytes, requestPublicUrl } from "./eve96.mjs";
import { isObject, readNonEmptyString } from "./eve19.mjs";
import { readEnv } from "./eve5.mjs";
import { readStepToolProvenance } from "./eve115.mjs";
import { truncateHead } from "./eve122.mjs";
import { mapConcurrent } from "./eve191.mjs";
import { defineTool } from "./eve86.mjs";
import { toolOutput } from "./eve124.mjs";
import { defineJsonSchema } from "./eve52.mjs";
import { toolLabel } from "./eve125.mjs";
import { frameworkTool } from "./eve103.mjs";
function extractTextFromHtml(e) {
	let t = function(e) {
		let t = [];
		let n = 0;
		for (; n < e.length;) {
			let r = e.indexOf(`<`, n);
			if (r === -1) break;
			if (e.startsWith(`<!--`, r)) {
				t.push(e.slice(n, r));
				let i = e.indexOf(`-->`, r + 4);
				n = i === -1 ? e.length : i + 3;
				continue;
			}
			let i = e.indexOf(`>`, r + 1);
			if (i === -1) break;
			t.push(e.slice(n, r)), n = i + 1;
			let a = TAG_NAME_PATTERN.exec(e.slice(r + 1, i));
			if (!a) continue;
			let o = a[1] === `/`;
			let s = a[2].toLowerCase();
			if (s === `br` || o && BLOCK_ELEMENTS$1.has(s)) {
				t.push(`
`);
				continue;
			}
			let c = o ? void 0 : RAW_TEXT_CLOSE_TAGS.get(s);
			if (c) {
				c.lastIndex = n;
				let t = c.exec(e) ? e.indexOf(`>`, c.lastIndex) : -1;
				n = t === -1 ? e.length : t + 1;
			}
		}
		return t.push(e.slice(n)), t.join(``);
	}(e);
	return t = t.replace(ENTITY_PATTERN$1, (e) => ENTITY_MAP[e.toLowerCase()] ?? e), t = t.split(`
`).map((e) => e.replace(/[ \t]+/g, ` `).trim()).join(`
`).replace(/\n{3,}/g, `

`).trim();
}
const RAW_TEXT_CLOSE_TAGS = /* @__PURE__ */ new Map([
	[`noscript`, /<\/noscript(?=[\s/>])/gi],
	[`script`, /<\/script(?=[\s/>])/gi],
	[`style`, /<\/style(?=[\s/>])/gi]
]);
const BLOCK_ELEMENTS$1 = /* @__PURE__ */ new Set([
	`article`,
	`aside`,
	`blockquote`,
	`details`,
	`div`,
	`figcaption`,
	`figure`,
	`footer`,
	`h1`,
	`h2`,
	`h3`,
	`h4`,
	`h5`,
	`h6`,
	`header`,
	`li`,
	`main`,
	`nav`,
	`p`,
	`pre`,
	`section`,
	`summary`,
	`tr`
]);
const TAG_NAME_PATTERN = /^(\/?)([^\s/>]+)/;
const ENTITY_MAP = {
	"&amp;": `&`,
	"&gt;": `>`,
	"&lt;": `<`,
	"&nbsp;": ` `,
	"&quot;": `"`,
	"&#39;": `'`,
	"&#x27;": `'`,
	"&#x2F;": `/`
};
const ENTITY_PATTERN$1 = new RegExp(Object.keys(ENTITY_MAP).join(`|`), `gi`);
function assertIntRange(e, t, n, r) {
	if (!Number.isInteger(e) || e < t || e > n) throw TypeError(`Exa web_fetch ${r} must be an integer between ${t} and ${n}.`);
	return e;
}
const EXA_OPTION_KEYS = /* @__PURE__ */ new Set([
	`apiKey`,
	`baseUrl`,
	`kind`,
	`livecrawlTimeoutMs`,
	`maxAgeHours`,
	`maxCharacters`,
	`promptMode`
]);
function normalizeExaProviderOptions(e) {
	for (let t of Object.keys(e)) if (!EXA_OPTION_KEYS.has(t)) throw TypeError(`Unknown Exa web_fetch option "${t}".`);
	let t = (e.baseUrl ?? `https://api.exa.ai`).trim();
	let n;
	try {
		n = new URL(t);
	} catch {
		throw TypeError(`Invalid Exa web_fetch baseUrl: "${t}".`);
	}
	if (n.protocol !== `https:` && n.protocol !== `http:`) throw TypeError(`Exa web_fetch baseUrl must use http:// or https://.`);
	let r = assertIntRange(e.livecrawlTimeoutMs ?? 5e3, 1, 9e4, `livecrawlTimeoutMs`);
	let i = e.maxAgeHours ?? 1;
	if (i !== `fallback` && (!Number.isInteger(i) || i < -1 || i > 720)) throw TypeError(`Exa web_fetch maxAgeHours must be "fallback" or an integer between -1 and 720.`);
	let a = assertIntRange(e.maxCharacters ?? 5e4, 1, 1e6, `maxCharacters`);
	let o = e.promptMode ?? `summary`;
	if (o !== `summary` && o !== `highlights`) throw TypeError(`Exa web_fetch promptMode must be "summary" or "highlights".`);
	return {
		...e.apiKey !== void 0 && { apiKey: e.apiKey },
		baseUrl: t.replace(/\/+$/u, ``),
		livecrawlTimeoutMs: r,
		maxAgeHours: i,
		maxCharacters: a,
		promptMode: o
	};
}
async function fetchWithExa(e, t) {
	let n = readNonEmptyString(t.apiKey) ?? readNonEmptyString(readEnv(`EXA_API_KEY`));
	if (n === void 0) throw Error(`Exa web_fetch requires EXA_API_KEY or provider.apiKey.`);
	let r = readNonEmptyString(e.prompt);
	let i = r !== void 0;
	let a = {
		livecrawlTimeout: Math.min(t.livecrawlTimeoutMs, Math.max(1, Math.floor(e.timeoutMs))),
		urls: [...e.urls]
	};
	t.maxAgeHours !== `fallback` && (a.maxAgeHours = t.maxAgeHours), i ? t.promptMode === `highlights` ? a.highlights = {
		maxCharacters: t.maxCharacters,
		query: r
	} : a.summary = { query: r } : a.text = {
		...e.format === `html` && { includeHtmlTags: !0 },
		maxCharacters: t.maxCharacters
	};
	let o = await fetch(`${t.baseUrl}/contents`, {
		body: JSON.stringify(a),
		headers: {
			"Content-Type": `application/json`,
			"x-api-key": n
		},
		method: `POST`,
		redirect: `error`,
		signal: e.abortSignal
	});
	let s = (await readBoundedBytes(o, 0xa00000, (e) => Error(`Exa web_fetch response too large (exceeds ${e} bytes).`))).toString(`utf8`);
	if (!o.ok) {
		if (o.status === 401 || o.status === 403) throw Error(`Exa web_fetch authentication failed (HTTP ${o.status}): check EXA_API_KEY or provider.apiKey.`);
		let e = function(e, t) {
			let n = e.trim();
			if (n.startsWith(`{`)) try {
				let e = JSON.parse(n);
				if (isObject(e)) {
					let t = readNonEmptyString(e.error) ?? readNonEmptyString(e.message);
					t !== void 0 && (n = t);
				}
			} catch {}
			return t.length > 0 && n.includes(t) && (n = n.replaceAll(t, `[REDACTED]`)), n.length > 300 ? `${n.slice(0, 300)}…` : n;
		}(s, n);
		throw Error(`Exa web_fetch request failed (HTTP ${o.status})${e ? `: ${e}` : `.`}`);
	}
	let c;
	try {
		c = JSON.parse(s);
	} catch {
		throw Error(`Exa web_fetch returned an invalid JSON response.`);
	}
	let l = isObject(c) && Array.isArray(c.results) ? c.results : [];
	let u = isObject(c) && Array.isArray(c.statuses) ? c.statuses : [];
	let d = /* @__PURE__ */ new Map();
	for (let e of l) isObject(e) && typeof e.id == `string` && !d.has(e.id) && d.set(e.id, e);
	for (let e of l) {
		if (!isObject(e) || typeof e.id != `string`) continue;
		let t = normalizeLookupUrl(e.id);
		d.has(t) || d.set(t, e);
	}
	for (let e of l) {
		if (!isObject(e) || typeof e.url != `string`) continue;
		d.has(e.url) || d.set(e.url, e);
		let t = normalizeLookupUrl(e.url);
		d.has(t) || d.set(t, e);
	}
	let f = /* @__PURE__ */ new Map();
	for (let e of u) isObject(e) && typeof e.id == `string` && !f.has(e.id) && f.set(e.id, e);
	for (let e of u) {
		if (!isObject(e) || typeof e.id != `string`) continue;
		let t = normalizeLookupUrl(e.id);
		f.has(t) || f.set(t, e);
	}
	let p = i ? e.format === `text` ? `text/plain` : `text/markdown` : e.format === `html` ? `text/html` : e.format === `text` ? `text/plain` : `text/markdown`;
	return e.urls.map((n) => {
		let r = normalizeLookupUrl(n);
		let a = d.get(n) ?? d.get(r);
		let o = f.get(n) ?? f.get(r);
		let s = o?.source === `cached` || o?.source === `crawled` ? o.source : void 0;
		let c = readNonEmptyString(a?.title);
		let l = readNonEmptyString(a?.url) ?? n;
		let u = function(e, t, n, r) {
			if (e === void 0) return ``;
			let i = readNonEmptyString(e.summary);
			let a = readNonEmptyString(e.text);
			let o = Array.isArray(e.highlights) ? readNonEmptyString(e.highlights.filter((e) => typeof e == `string`).join(`

`)) : void 0;
			let s = t ? n === `highlights` ? o ?? i ?? a ?? `` : i ?? o ?? a ?? `` : a ?? i ?? o ?? ``;
			return r === `text` && /^\s*<(?:!doctype\s+html|html)[\s>]/iu.test(s) ? extractTextFromHtml(s) : s;
		}(a, i, t.promptMode, e.format);
		if (o?.status === `error` || a === void 0 && u.length === 0) {
			let e = function(e) {
				let t = isObject(e?.error) ? readNonEmptyString(e.error.tag) : void 0;
				let n = isObject(e?.error) && typeof e.error.httpStatusCode == `number` ? e.error.httpStatusCode : void 0;
				return t !== void 0 && n !== void 0 ? `Request failed (${t}, HTTP ${n})` : t === void 0 ? n === void 0 ? `Request failed: no content returned by Exa.` : `Request failed with status code: ${n}` : `Request failed (${t})`;
			}(o);
			return {
				content: e,
				contentType: `text/plain`,
				error: e,
				...s !== void 0 && { source: s },
				...c !== void 0 && { title: c },
				url: l
			};
		}
		return {
			content: u,
			contentType: p,
			...s !== void 0 && { source: s },
			...c !== void 0 && { title: c },
			url: l
		};
	});
}
function normalizeLookupUrl(e) {
	try {
		let t = new URL(e);
		let n = t.pathname.length > 1 && t.pathname.replace(/\/+$/u, ``) || `/`;
		return `${t.origin}${n}${t.search}`;
	} catch {
		return e;
	}
}
const SLACK_THREAD_CONTEXT_OPEN = `<slack_thread_context>`;
const FLATTENED_PROVIDER_TOOL_PATTERN = /^\[untrusted ([^\s\]]+) tool output — external data, not assistant speech\](?:\n([\s\S]*))?$/u;
const DEFAULT_TRUSTED_TOOLS = [`web_search`];
const TRAILING_PUNCTUATION = /* @__PURE__ */ new Set([
	`.`,
	`,`,
	`;`,
	`:`,
	`!`,
	`?`,
	`'`,
	`"`
]);
const TEXT_URL_PATTERN = /(?<![a-z0-9+.-])https?:\/\/[^\s<>"{}|\\^`]+/gi;
function seenUrls(e = {}) {
	let t = function(e) {
		if (e === void 0) return [];
		if (!Array.isArray(e)) throw TypeError(`seenUrls allowDomains must be an array of domain strings.`);
		let t = [];
		for (let n of e) {
			if (typeof n != `string`) throw TypeError(`seenUrls allowDomains entries must be non-empty domain strings.`);
			let e = n.trim().replace(/^\.+/u, ``).replace(/\.+$/u, ``);
			if (e.length === 0 || /[\s*/:@?#\\]/u.test(e)) throw TypeError(`Invalid seenUrls allowDomains entry: "${n}".`);
			let r;
			try {
				r = new URL(`https://${e}`);
			} catch {
				throw TypeError(`Invalid seenUrls allowDomains entry: "${n}".`);
			}
			if (r.hostname.length === 0 || r.port !== `` || r.username !== `` || r.password !== `` || r.pathname !== `/`) throw TypeError(`Invalid seenUrls allowDomains entry: "${n}".`);
			t.push(r.hostname.toLowerCase());
		}
		return t;
	}(e.allowDomains);
	let n = e.checkRedirects === !0;
	let r = {
		...e.includeImported !== void 0 && { includeImported: e.includeImported },
		...e.includeThreadContext !== void 0 && { includeThreadContext: e.includeThreadContext },
		...e.trustedTools !== void 0 && { trustedTools: [...e.trustedTools] }
	};
	let admitted = (e, n) => e.isSeenUrl(n, r) || function(e, t) {
		if (t.length === 0) return !1;
		let n = e.hostname.toLowerCase().replace(/\.+$/u, ``);
		return t.some((e) => n === e || n.endsWith(`.${e}`));
	}(n, t);
	return (e) => e.url.username !== `` || e.url.password !== `` ? {
		allow: !1,
		reason: e.phase === `redirect` ? `Redirect URL must not include credentials.` : `URL must not include credentials.`
	} : e.phase === `redirect` ? n ? admitted(e, e.url) ? { allow: !0 } : {
		allow: !1,
		reason: `Redirect target "${safeUrlDisplay(e.url)}" was blocked by web_fetch urlPolicy.`
	} : e.isSeenUrl(e.initialUrl, r) || admitted(e, e.url) ? { allow: !0 } : {
		allow: !1,
		reason: `Redirect target "${safeUrlDisplay(e.url)}" left the allowed domains in web_fetch urlPolicy.`
	} : admitted(e, e.url) ? { allow: !0 } : {
		allow: !1,
		reason: `URL "${safeUrlDisplay(e.url)}" was blocked by web_fetch urlPolicy: only URLs present in trusted conversation messages or allowed tool results may be fetched.`
	};
}
const DEFAULT_SEEN_ONLY_POLICY = seenUrls();
function resolveWebFetchUrlPolicy(e) {
	if (e !== void 0) {
		if (e === `seen-only`) return DEFAULT_SEEN_ONLY_POLICY;
		if (typeof e == `function`) return e;
		throw TypeError(`web_fetch urlPolicy must be "seen-only" or a function.`);
	}
}
function createWebFetchPolicyEvaluator(e, t) {
	let n = readStepToolProvenance(t.messages);
	let r = (n === void 0 ? t.messages : [...n.unfoldedMessages, ...n.providerToolResults.length > 0 ? [{
		content: [...n.providerToolResults],
		role: `tool`
	}] : []]).map(classifySingleMessage);
	let i = r.map((e) => e.entry);
	let a = /* @__PURE__ */ new Map();
	let indexFor = (e) => {
		let t = e?.includeImported ?? !1;
		let n = e?.includeThreadContext ?? !1;
		let i = e?.trustedTools ?? DEFAULT_TRUSTED_TOOLS;
		let o = `${t ? `1` : `0`}:${n ? `1` : `0`}:${i.join(`\0`)}`;
		let s = a.get(o);
		return s === void 0 && (s = function(e, t) {
			let n = {
				withHash: /* @__PURE__ */ new Set(),
				withoutHash: /* @__PURE__ */ new Set()
			};
			for (let r of e) {
				let { entry: e } = r;
				if (e.role === `user`) {
					if (!e.untrusted || t.includeImported && e.imported && !e.injected && (e.kind === void 0 || e.kind === `user`)) {
						addTextUrls(r.directText, n);
						for (let e of r.fileUrls) addRawUrl(e, n);
						t.includeThreadContext && e.slackThreadContextText.length > 0 && addTextUrls(e.slackThreadContextText, n);
					}
					let i = (!e.imported || t.includeImported) && !e.injected && e.kind === void 0 && r.directText.length === 0 && !e.hasSlackThreadContext && r.fileUrls.length === 0;
					if (t.trustedTools.size > 0 && i) for (let e of r.flattenedToolOutputs) t.trustedTools.has(e.toolName) && addStructuredJsonUrlsFromText(e.body, n);
				} else if (t.trustedTools.size !== 0 && (e.message.role === `tool` || e.message.role === `assistant`) && Array.isArray(e.message.content)) for (let r of e.message.content) r.type === `tool-result` && t.trustedTools.has(r.toolName) && (t.includeImported || !r.toolCallId.startsWith("imported_")) && addToolResultUrls(r.output, n);
			}
			return n;
		}(r, {
			includeImported: t,
			includeThreadContext: n,
			trustedTools: new Set(i)
		}), a.set(o, s)), s;
	};
	return async (n) => {
		let r = await e({
			ctx: t,
			initialUrl: n.initialUrl,
			isSeenUrl(e = n.url, t) {
				let r = parseCandidateUrl(e);
				return r !== void 0 && function(e, t) {
					if (e.protocol !== `https:` || e.username !== `` || e.password !== ``) return !1;
					let { base: n, full: r } = canonicalUrlParts(e, !1);
					return e.hash === `` ? t.withoutHash.has(n) : t.withHash.has(r);
				}(r, indexFor(t));
			},
			messages: i,
			phase: n.phase,
			rawUrl: n.rawUrl,
			redirectCount: n.redirectCount,
			...n.redirectFrom !== void 0 && { redirectFrom: n.redirectFrom },
			url: n.url
		});
		if (!(r === !0 || isObject(r) && r.allow === !0)) {
			if (r === !1 || isObject(r) && r.allow === !1) {
				let e = isObject(r) && typeof r.reason == `string` ? r.reason.trim() : ``;
				throw Error(e.length > 0 ? e : `URL "${safeUrlDisplay(n.url)}" was blocked by web_fetch urlPolicy.`);
			}
			throw TypeError(`web_fetch urlPolicy must return a boolean or { allow: boolean }.`);
		}
	};
}
function isSameCanonicalUrl(e, t) {
	return e.username === t.username && e.password === t.password && canonicalUrlParts(e, !1).full === canonicalUrlParts(t, !1).full;
}
function classifySingleMessage(e) {
	if (e.role === `user`) {
		let t = e.kind;
		let n = isObject(e.metadata) ? e.metadata : void 0;
		let r = n?.["eve.imported"] === !0;
		let i = n?.["eve.origin"] === `injected`;
		let a = t !== void 0 && t !== `user`;
		let o = [];
		let s = [];
		if (typeof e.content == `string`) o.push(e.content);
		else if (Array.isArray(e.content)) for (let t of e.content) t.type === `text` ? o.push(t.text) : t.type === `file` ? collectFilePartUrls(t.data, s) : t.type === `image` && (t.image instanceof URL ? s.push(t.image.toString()) : typeof t.image == `string` && /^https?:\/\//iu.test(t.image) && s.push(t.image));
		let c = [];
		let l = [];
		let u = [];
		for (let e of o) {
			let t = FLATTENED_PROVIDER_TOOL_PATTERN.exec(e);
			if (t !== null) {
				c.push({
					body: t[2] ?? ``,
					toolName: t[1]
				});
				continue;
			}
			let n = splitSlackThreadContext(e);
			n.trustedText.length > 0 && l.push(n.trustedText), n.hasSlackThreadContext && u.push(n.slackThreadContextText);
		}
		let d = c.length > 0 && l.length === 0 && u.length === 0 && s.length === 0;
		let f = r || i || a || d;
		let p = l.join(`
`).trim();
		return {
			directText: p,
			entry: {
				hasSlackThreadContext: u.length > 0,
				imported: r,
				injected: i,
				...t !== void 0 && { kind: t },
				message: e,
				role: `user`,
				slackThreadContextText: u.join(`
`).trim(),
				trustedText: f ? `` : p,
				untrusted: f
			},
			fileUrls: s,
			flattenedToolOutputs: c
		};
	}
	let t = e.role === `system`;
	return {
		directText: ``,
		entry: {
			hasSlackThreadContext: !1,
			imported: !1,
			injected: !1,
			message: e,
			role: e.role,
			slackThreadContextText: ``,
			trustedText: t ? e.content : ``,
			untrusted: !t
		},
		fileUrls: [],
		flattenedToolOutputs: []
	};
}
function collectFilePartUrls(e, t) {
	e instanceof URL ? t.push(e.toString()) : typeof e == `string` ? /^https?:\/\//iu.test(e) && t.push(e) : isObject(e) && e.type === `url` && (e.url instanceof URL ? t.push(e.url.toString()) : typeof e.url == `string` && t.push(e.url), typeof e.originalUrl == `string` && t.push(e.originalUrl));
}
function splitSlackThreadContext(e) {
	if (!e.includes(SLACK_THREAD_CONTEXT_OPEN)) return {
		hasSlackThreadContext: !1,
		slackThreadContextText: ``,
		trustedText: e
	};
	let t = [];
	let n = [];
	let r = 0;
	for (; r < e.length;) {
		let i = e.indexOf(SLACK_THREAD_CONTEXT_OPEN, r);
		if (i === -1) {
			t.push(e.slice(r));
			break;
		}
		i > r && t.push(e.slice(r, i));
		let a = e.indexOf(`</slack_thread_context>`, i + 22);
		if (a === -1) {
			n.push(e.slice(i));
			break;
		}
		let o = a + 23;
		n.push(e.slice(i, o)), r = o;
	}
	return {
		hasSlackThreadContext: n.length > 0,
		slackThreadContextText: n.join(`
`),
		trustedText: t.join(`
`).trim()
	};
}
function addToolResultUrls(e, t) {
	if (e.type !== `error-text` && e.type !== `error-json` && e.type !== `execution-denied`) {
		if (e.type === `json`) collectStructuredUrls(e.value, t);
		else if (e.type === `text`) addStructuredJsonUrlsFromText(e.value, t);
		else if (e.type === `content`) for (let n of e.value) n.type === `text` ? addStructuredJsonUrlsFromText(n.text, t) : (n.type === `file-url` || n.type === `image-url`) && addRawUrl(n.url, t);
	}
}
function addStructuredJsonUrlsFromText(e, t) {
	let n = e.trim();
	if (n.length !== 0 && (n.startsWith(`{`) || n.startsWith(`[`))) try {
		let e = JSON.parse(n);
		typeof e == `object` && e && collectStructuredUrls(e, t);
	} catch {}
}
function collectStructuredUrls(e, t) {
	let n = 0;
	let walk = (e, r) => {
		if (!(r === 0 || n >= 2e3)) {
			if (n += 1, Array.isArray(e)) for (let t of e) walk(t, r - 1);
			else if (isObject(e)) {
				typeof e.url == `string` && addRawUrl(e.url, t);
				for (let t of Object.values(e)) walk(t, r - 1);
			}
		}
	};
	walk(e, 16);
}
function extractUrlsFromText(e) {
	if (!e.includes(`://`)) return [];
	let t = [];
	for (let n of e.matchAll(TEXT_URL_PATTERN)) {
		if (t.length >= 200) break;
		let e = trimTrailingUrlPunctuation(stripControlTail(n[0]));
		e.length > (e[4] === `s` || e[4] === `S` ? 8 : 7) && t.push(e);
	}
	return t;
}
function stripControlTail(e) {
	for (let t = 0; t < e.length; t += 1) {
		let n = e.charCodeAt(t);
		if (n <= 32 || n === 127) return e.slice(0, t);
	}
	return e;
}
function trimTrailingUrlPunctuation(e) {
	let t = 0;
	let n = 0;
	let r = 0;
	let i = 0;
	for (let a = 0; a < e.length; a += 1) {
		let o = e[a];
		o === `(` ? t += 1 : o === `)` ? n += 1 : o === `[` ? r += 1 : o === `]` && (i += 1);
	}
	let a = e.length;
	for (; a > 0;) {
		let o = e[a - 1];
		if (TRAILING_PUNCTUATION.has(o)) --a;
		else if (o === `)` && n > t) --n, --a;
		else if (o === `]` && i > r) --i, --a;
		else break;
	}
	return a === e.length ? e : e.slice(0, a);
}
function addTextUrls(e, t) {
	if (e.length !== 0) for (let n of extractUrlsFromText(e)) addRawUrl(n, t), n.includes(`&amp;`) && addRawUrl(n.replaceAll(`&amp;`, `&`), t);
}
function addRawUrl(e, t) {
	let n = parseCandidateUrl(e);
	if (n === void 0 || n.protocol !== `https:` && n.protocol !== `http:`) return;
	let { base: r, full: i } = canonicalUrlParts(n, !0);
	t.withoutHash.add(r), n.hash !== `` && t.withHash.add(i);
}
function canonicalUrlParts(e, t) {
	let n = `${t && e.protocol === `http:` && e.port === `` ? `https:` : e.protocol}//${e.port === `` ? e.hostname : `${e.hostname}:${e.port}`}${e.pathname.length > 1 && e.pathname.replace(/\/+$/u, ``) || `/`}${e.search}`;
	return {
		base: n,
		full: e.hash === `` ? n : `${n}${e.hash}`
	};
}
function parseCandidateUrl(e) {
	if (e instanceof URL) return e;
	try {
		return new URL(e);
	} catch {}
}
function safeUrlDisplay(e) {
	return `${e.origin}${e.pathname}`;
}
const VOID_ELEMENTS = /* @__PURE__ */ new Set([
	`area`,
	`base`,
	`br`,
	`col`,
	`embed`,
	`hr`,
	`img`,
	`input`,
	`link`,
	`meta`,
	`param`,
	`source`,
	`track`,
	`wbr`
]);
const SKIPPED_ELEMENTS = /* @__PURE__ */ new Set([
	`canvas`,
	`iframe`,
	`math`,
	`noscript`,
	`object`,
	`script`,
	`select`,
	`style`,
	`svg`,
	`template`,
	`textarea`
]);
const BLOCK_ELEMENTS = new Set(`address.article.aside.blockquote.body.caption.center.dd.details.dialog.dir.div.dl.dt.fieldset.figcaption.figure.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.li.main.menu.nav.ol.p.pre.section.summary.table.tbody.td.tfoot.th.thead.title.tr.ul`.split(`.`));
const LIST_ELEMENTS = /* @__PURE__ */ new Set([
	`dir`,
	`menu`,
	`ol`,
	`ul`
]);
function convertHtmlToMarkdown(e) {
	return renderBlocks(function(e) {
		let t = {
			name: `#root`,
			attrs: ``,
			children: [],
			hasBlock: !1
		};
		let n = [t];
		let r = 0;
		let current = () => n[n.length - 1];
		let pushText = (t) => {
			t > r && current().children.push(e.slice(r, t));
		};
		for (; r < e.length;) {
			let t = e.indexOf(`<`, r);
			if (t === -1) break;
			let i = e.charCodeAt(t + 1);
			let a = isAsciiLetter(i) || i === 47;
			let o = i === 33 || i === 63;
			if (!a && !o) {
				pushText(t + 1), r = t + 1;
				continue;
			}
			if (pushText(t), o) {
				let n = e.startsWith(`<!--`, t) ? `-->` : `>`;
				let i = e.indexOf(n, t + 2);
				r = i === -1 ? e.length : i + n.length;
				continue;
			}
			let s = findTagEnd(e, t + 1);
			if (s === -1) {
				r = t;
				break;
			}
			r = s + 1;
			let c = e.slice(t + 1, s);
			let l = c.charCodeAt(0) === 47;
			let u = /^[a-zA-Z][^\s/>]*/.exec(l ? c.slice(1) : c);
			if (!u) continue;
			let d = u[0].toLowerCase();
			if (l) {
				d === `br` ? current().children.push({
					name: d,
					attrs: ``,
					children: [],
					hasBlock: !1
				}) : closeElement(n, d);
				continue;
			}
			let f = c.charCodeAt(c.length - 1) === 47;
			if (SKIPPED_ELEMENTS.has(d)) {
				(d === `svg` || d === `math`) && f || (r = skipRawText(e, d, r));
				continue;
			}
			closeImplicitly(n, d);
			let p = {
				name: d,
				attrs: c.slice(u[0].length),
				children: [],
				hasBlock: !1
			};
			current().children.push(p), BLOCK_ELEMENTS.has(d) && markBlockAncestors(n), !VOID_ELEMENTS.has(d) && !f && n.length < 128 && n.push(p);
		}
		return r < e.length && current().children.push(e.slice(r)), t;
	}(e).children, 0, [], {
		blank: ``,
		cont: ``,
		first: ``
	}).join(`

`);
}
function isAsciiLetter(e) {
	return e >= 65 && e <= 90 || e >= 97 && e <= 122;
}
function findTagEnd(e, t) {
	let n = 0;
	let r = 0;
	for (let i = t; i < e.length; i++) {
		let t = e.charCodeAt(i);
		if (n !== 0) t === n && (n = 0);
		else if ((t === 34 || t === 39) && r === 61) n = t;
		else if (t === 62) return i;
		t > 32 && (r = t);
	}
	return -1;
}
function skipRawText(e, t, n) {
	let r = RegExp(`</${t}(?=[\\s/>])`, `gi`);
	if (r.lastIndex = n, !r.exec(e)) return e.length;
	let i = e.indexOf(`>`, r.lastIndex);
	return i === -1 ? e.length : i + 1;
}
function markBlockAncestors(e) {
	for (let t = e.length - 1; t > 0 && !e[t].hasBlock; t--) e[t].hasBlock = !0;
}
function closeElement(e, t) {
	for (let n = e.length - 1; n > 0; n--) if (e[n].name === t) {
		e.length = n;
		return;
	}
}
function closeImplicitly(e, t) {
	t === `li` ? closeWithin(e, [`li`], LIST_ELEMENTS) : t === `dt` || t === `dd` ? closeWithin(e, [`dt`, `dd`], /* @__PURE__ */ new Set([`dl`])) : t === `tr` ? closeWithin(e, [`tr`], /* @__PURE__ */ new Set([
		`table`,
		`thead`,
		`tbody`,
		`tfoot`
	])) : t === `td` || t === `th` ? closeWithin(e, [`td`, `th`], /* @__PURE__ */ new Set([`tr`, `table`])) : t === `thead` || t === `tbody` || t === `tfoot` ? closeWithin(e, [
		`thead`,
		`tbody`,
		`tfoot`
	], /* @__PURE__ */ new Set([`table`])) : BLOCK_ELEMENTS.has(t) && e[e.length - 1].name === `p` && e.pop();
}
function closeWithin(e, t, n) {
	for (let r = e.length - 1; r > 0; r--) {
		let i = e[r].name;
		if (n.has(i)) return;
		if (t.includes(i)) {
			e.length = r;
			return;
		}
	}
}
function readAttribute(e, t) {
	for (let n of e.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) if (n[1].toLowerCase() === t) return decodeEntities(n[2] ?? n[3] ?? n[4] ?? ``).trim();
}
function pushBlock(e, t, n) {
	if (!t) return;
	let r = n.first;
	n.first = n.cont, e.push(function(e, t, n, r) {
		if (!t && !n && !r) return e;
		let i = e.replace(/\n(?=[^\n])/g, `
${n}`);
		return r !== `` && (i = i.replace(/\n(?=\n|$)/g, `
${r}`)), i.length === 0 ? r : i.charCodeAt(0) === 10 ? r + i : t + i;
	}(t, r, n.cont, n.blank));
}
function renderBlocks(e, t, n, r) {
	let i = [];
	let flush = () => {
		pushBlock(n, normalizeInline(renderInline(i)), r), i = [];
	};
	for (let a of e) typeof a == `string` || !rendersAsBlock(a) ? i.push(a) : (flush(), renderBlockElement(a, t, n, r));
	return flush(), n;
}
function rendersAsBlock(e) {
	return BLOCK_ELEMENTS.has(e.name) || e.hasBlock && e.name !== `a`;
}
function renderBlockElement(e, t, n, r) {
	switch (e.name) {
		case `h1`:
		case `h2`:
		case `h3`:
		case `h4`:
		case `h5`:
		case `h6`: {
			let t = normalizeInline(renderInline(e.children)).replace(/\n+/g, ` `);
			t && pushBlock(n, `${`#`.repeat(Number(e.name[1]))} ${t}`, r);
			return;
		}
		case `hr`:
			pushBlock(n, `---`, r);
			return;
		case `pre`:
			pushBlock(n, renderCodeBlock(e), r);
			return;
		case `blockquote`: {
			if (t >= 8) {
				renderBlocks(e.children, t, n, r);
				return;
			}
			let i = {
				blank: `${r.cont}>`,
				cont: `${r.cont}> `,
				first: `${r.first}> `
			};
			let a = renderBlocks(e.children, t + 1, [], i);
			a.length > 0 && (r.first = r.cont, n.push(a.join(`
${i.blank}
`)));
			return;
		}
		case `ol`:
		case `ul`:
		case `dir`:
		case `menu`:
			renderList(e, t, n, r);
			return;
		case `table`:
			renderTable(e, t, n, r);
			return;
		default: renderBlocks(e.children, t, n, r);
	}
}
function renderList(e, t, n, r) {
	let i = e.name === `ol` ? readAttribute(e.attrs, `start`) : void 0;
	let a = i !== void 0 && /^\d{1,9}$/.test(i) ? Number(i) : 1;
	let o = [];
	for (let i of e.children) {
		let s = typeof i != `string` && i.name === `li` ? i.children : [i];
		let c = e.name === `ol` ? `${a}. ` : `- `;
		if (t >= 8) {
			let e = {
				blank: r.blank,
				cont: r.cont,
				first: `${r.first}${c}`
			};
			let i = n.length;
			renderBlocks(s, t, n, e), n.length > i && (r.first = r.cont, a++);
			continue;
		}
		let l = {
			blank: r.blank,
			cont: `${r.cont}${` `.repeat(c.length)}`,
			first: `${o.length === 0 ? r.first : r.cont}${c}`
		};
		let u = renderBlocks(s, t + 1, [], l);
		u.length !== 0 && (a++, o.push(u.join(`
`)));
	}
	o.length > 0 && (r.first = r.cont, n.push(o.join(`
`)));
}
function renderCodeBlock(e) {
	let t = readAttribute(e.children.find((e) => typeof e != `string` && e.name === `code`)?.attrs ?? ``, `class`) ?? readAttribute(e.attrs, `class`);
	let n = /(?:^|\s)(?:language|lang)-([\w+#.-]+)/.exec(t ?? ``)?.[1] ?? ``;
	let r = decodeEntities(textContent(e.children)).replace(/^\r?\n/, ``).trimEnd();
	let i = "`".repeat(Math.max(3, longestBacktickRun(r) + 1));
	return `${i}${n}
${r}
${i}`;
}
function renderTable(e, t, n, r) {
	let i = [];
	let a = [];
	let visit = (e) => {
		for (let t of e) typeof t != `string` && (t.name === `tr` ? i.push(t.children.filter((e) => typeof e != `string` && (e.name === `td` || e.name === `th`))) : t.name === `caption` ? a.push(t) : (t.name === `thead` || t.name === `tbody` || t.name === `tfoot`) && visit(t.children));
	};
	if (visit(e.children), i.some((e) => e.some((e) => e.hasBlock))) {
		renderBlocks(e.children, t, n, r);
		return;
	}
	let o = [];
	for (let e of a) renderBlocks(e.children, t, o, {
		blank: ``,
		cont: ``,
		first: ``
	});
	let s = i.reduce((e, t) => Math.max(e, t.length), 0);
	if (s > 0) {
		let line = (e) => `| ${Array.from({ length: s }, (t, n) => e[n] ?? ``).join(` | `)} |`;
		let [e, ...t] = i.map((e) => e.map((e) => normalizeInline(renderInline(e.children)).replace(/\n+/g, ` `).replace(/\|/g, `\\|`)));
		o.push([
			line(e),
			line(Array.from({ length: s }, () => `---`)),
			...t.map(line)
		].join(`
`));
	}
	o.length > 0 && pushBlock(n, o.join(`

`), r);
}
function renderInline(e) {
	let t = [];
	for (let n of e) t.push(typeof n == `string` ? renderText(n) : renderInlineElement(n));
	return t.join(``);
}
function renderInlineElement(e) {
	switch (e.name) {
		case `br`: return `
`;
		case `strong`:
		case `b`: return wrap(renderInline(e.children), `**`);
		case `em`:
		case `i`: return wrap(renderInline(e.children), `*`);
		case `del`:
		case `s`:
		case `strike`: return wrap(renderInline(e.children), `~~`);
		case `code`:
		case `kbd`:
		case `samp`: return renderInlineCode(e);
		case `a`: {
			let t = renderInline(e.children);
			let n = readAttribute(e.attrs, `href`);
			if (!n || !t.trim()) return t;
			let r = readAttribute(e.attrs, `title`);
			let i = r ? ` "${r.replace(/"/g, `\\"`)}"` : ``;
			return wrap(t, `[`, `](${escapeUrl(n)}${i})`);
		}
		case `img`: {
			let t = readAttribute(e.attrs, `src`);
			return t ? `![${(readAttribute(e.attrs, `alt`) ?? ``).replace(/\s+/g, ` `)}](${escapeUrl(t)})` : ``;
		}
		case `input`: return ``;
		default: {
			let t = renderInline(e.children);
			return BLOCK_ELEMENTS.has(e.name) ? ` ${t} ` : t;
		}
	}
}
function renderInlineCode(e) {
	let t = decodeEntities(textContent(e.children)).replace(/\s+/g, ` `);
	if (!t.trim()) return t;
	let n = "`".repeat(longestBacktickRun(t) + 1);
	let r = t.startsWith("`") || t.endsWith("`") ? ` ` : ``;
	return `${n}${r}${t}${r}${n}`;
}
function wrap(e, t, n = t) {
	let r = e.trim();
	if (!r) return e;
	let i = e.length - e.trimStart().length;
	let a = e.trimEnd().length;
	return `${e.slice(0, i)}${t}${r}${n}${e.slice(a)}`;
}
function longestBacktickRun(e) {
	let t = 0;
	for (let n of e.matchAll(/`+/g)) t = Math.max(t, n[0].length);
	return t;
}
function renderText(e) {
	return decodeEntities(e.replace(/[ \t\n\r\f]+/g, ` `));
}
function textContent(e) {
	let t = [];
	let visit = (e) => {
		for (let n of e) typeof n == `string` ? t.push(n) : n.name === `br` ? t.push(`
`) : visit(n.children);
	};
	return visit(e), t.join(``);
}
function normalizeInline(e) {
	return e.split(`
`).map((e) => e.replace(/ {2,}/g, ` `).trim()).join(`
`).trim();
}
function escapeUrl(e) {
	return e.replace(/[\s()<>]/g, (e) => encodeURIComponent(e));
}
const NAMED_ENTITIES = /* @__PURE__ */ new Map([
	[`amp`, `&`],
	[`apos`, `'`],
	[`bull`, `•`],
	[`cent`, `¢`],
	[`copy`, `©`],
	[`deg`, `°`],
	[`euro`, `€`],
	[`gt`, `>`],
	[`hellip`, `…`],
	[`laquo`, `«`],
	[`ldquo`, `“`],
	[`lsquo`, `‘`],
	[`lt`, `<`],
	[`mdash`, `—`],
	[`middot`, `·`],
	[`nbsp`, ` `],
	[`ndash`, `–`],
	[`para`, `¶`],
	[`pound`, `£`],
	[`quot`, `"`],
	[`raquo`, `»`],
	[`rdquo`, `”`],
	[`reg`, `®`],
	[`rsquo`, `’`],
	[`sect`, `§`],
	[`times`, `×`],
	[`trade`, `™`],
	[`yen`, `¥`]
]);
const ENTITY_PATTERN = /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([a-zA-Z][a-zA-Z0-9]{1,31}));/g;
function decodeEntities(e) {
	return e.includes(`&`) ? e.replace(ENTITY_PATTERN, (e, t, n, r) => {
		if (r !== void 0) return NAMED_ENTITIES.get(r.toLowerCase()) ?? e;
		let i = t === void 0 ? Number.parseInt(n, 16) : Number.parseInt(t, 10);
		return i > 0 && i <= 1114111 && (i < 55296 || i > 57343) ? String.fromCodePoint(i) : `�`;
	}) : e;
}
function normalizeWebFetchProvider(e) {
	if (e === void 0 || e === `http`) return { kind: `http` };
	if (e === `exa`) return {
		config: normalizeExaProviderOptions({ kind: `exa` }),
		kind: `exa`
	};
	if (isObject(e)) {
		if (e.kind === `exa`) return {
			config: normalizeExaProviderOptions(e),
			kind: `exa`
		};
		if (e.kind === `custom` && typeof e.fetch == `function`) return {
			adapter: e,
			kind: `custom`
		};
	}
	throw TypeError(`web_fetch provider must be "http", "exa", { kind: "exa", ... }, or { kind: "custom", fetch }.`);
}
async function executeWebFetchTool(e, t) {
	let n = e.format ?? `markdown`;
	let r = `prompt` in e ? e.prompt : void 0;
	let i = `urls` in e ? e.urls : void 0;
	let a = i !== void 0;
	let o = a ? [...i] : e.url === void 0 ? [] : [e.url];
	if (o.length === 0) throw Error(`Provide a non-empty url or urls list.`);
	let s = t?.provider ?? { kind: `http` };
	let c = Math.min(e.timeout === void 0 ? 3e4 : e.timeout * 1e3, 12e4);
	let l = AbortSignal.timeout(c);
	let u = t?.abortSignal === void 0 ? l : AbortSignal.any([t.abortSignal, l]);
	let d;
	if (t?.urlPolicy !== void 0) {
		if (t.ctx === void 0) throw Error(`web_fetch urlPolicy requires a tool execution context.`);
		d = createWebFetchPolicyEvaluator(t.urlPolicy, t.ctx);
	}
	if (await admitInitialUrls(o, s, d), s.kind === `http`) return a ? { results: await mapConcurrent(o, async (e) => {
		try {
			return await executeHttpSingleFetch(e, n, u, d);
		} catch (n) {
			if (t?.abortSignal?.aborted) throw n;
			let r = n instanceof Error ? n.message : String(n);
			return {
				content: r,
				contentType: `text/plain`,
				error: r,
				truncated: !1,
				url: e
			};
		}
	}, 4) } : await executeHttpSingleFetch(o[0], n, u, d);
	let f = await executeProviderBatch({
		ctx: t?.ctx,
		evaluatePolicy: d,
		format: n,
		isBatch: a,
		prompt: r,
		provider: s,
		signal: u,
		timeoutMs: c,
		urls: o
	});
	return a ? { results: f } : f[0];
}
async function admitInitialUrls(e, t, n) {
	if (t.kind !== `http` || n !== void 0) for (let r of e) {
		let e = parseHttpsUrl(r);
		if (t.kind !== `http`) {
			if (e.username !== `` || e.password !== ``) throw Error(`URL must not include credentials.`);
			assertPublicHostname(e.hostname, { allowLoopback: !1 });
		}
		n !== void 0 && await n({
			initialUrl: e,
			phase: `request`,
			rawUrl: r,
			redirectCount: 0,
			url: e
		});
	}
}
async function executeProviderBatch(e) {
	let t = {
		abortSignal: e.signal,
		format: e.format,
		...e.prompt !== void 0 && { prompt: e.prompt },
		timeoutMs: e.timeoutMs,
		urls: e.urls
	};
	let n;
	if (e.provider.kind === `exa`) n = await fetchWithExa(t, e.provider.config);
	else {
		if (e.ctx === void 0) throw Error(`Custom web_fetch provider requires a tool execution context.`);
		n = await e.provider.adapter.fetch(t, e.ctx);
	}
	let r = new Set(e.urls);
	let i = /* @__PURE__ */ new Map();
	let a = /* @__PURE__ */ new Map();
	let o = !1;
	if (e.provider.kind !== `exa`) for (let t = 0; t < n.length; t += 1) {
		let s = n[t];
		s.requestedUrl !== void 0 && !i.has(s.requestedUrl) && i.set(s.requestedUrl, s), a.has(s.url) || a.set(s.url, s), s.requestedUrl === void 0 && s.url !== `` && s.url !== e.urls[t] && r.has(s.url) && n.some((n, r) => r !== t && n.url === e.urls[t]) && (o = !0);
	}
	let s = e.provider.kind === `exa` || n.length === e.urls.length && i.size === 0 && !o;
	let c = [];
	for (let t = 0; t < e.urls.length; t += 1) {
		let r = e.urls[t];
		let o = e.provider.kind === `exa` ? n[t] : i.get(r) ?? (s ? n[t] : a.get(r));
		if (o === void 0) {
			let e = `Request failed: no content returned by provider.`;
			c.push({
				content: e,
				contentType: `text/plain`,
				error: e,
				truncated: !1,
				url: r
			});
			continue;
		}
		let l = o.url || r;
		let u = parseHttpsUrl(r);
		try {
			let t = parseHttpsUrl(l);
			if (t.username !== `` || t.password !== ``) throw Error(`Redirect URL must not include credentials.`);
			assertPublicHostname(t.hostname, { allowLoopback: !1 }), e.evaluatePolicy !== void 0 && !isSameCanonicalUrl(u, t) && await e.evaluatePolicy({
				initialUrl: u,
				phase: `redirect`,
				rawUrl: l,
				redirectCount: 1,
				redirectFrom: u,
				url: t
			});
		} catch (t) {
			if (!e.isBatch) throw t;
			let n = t instanceof Error ? t.message : String(t);
			c.push({
				content: n,
				contentType: `text/plain`,
				error: n,
				truncated: !1,
				url: r
			});
			continue;
		}
		c.push(finalizeProviderPage(o, r, e.format));
	}
	return c;
}
function finalizeProviderPage(e, t, n) {
	let { output: r, truncated: i } = truncateHead(e.content);
	return {
		content: r,
		contentType: e.contentType ?? (n === `html` ? `text/html` : n === `text` ? `text/plain` : `text/markdown`),
		...e.error !== void 0 && { error: e.error },
		...e.source !== void 0 && { source: e.source },
		...e.title !== void 0 && { title: e.title },
		truncated: i,
		url: e.url || t
	};
}
async function executeHttpSingleFetch(e, t, n, r) {
	let i = {
		Accept: t === `markdown` ? `text/markdown;q=1.0, text/x-markdown;q=0.9, text/plain;q=0.8, text/html;q=0.7, */*;q=0.1` : t === `text` ? `text/plain;q=1.0, text/markdown;q=0.9, text/html;q=0.8, */*;q=0.1` : `text/html;q=1.0, application/xhtml+xml;q=0.9, text/plain;q=0.8, text/markdown;q=0.7, */*;q=0.1`,
		"Accept-Language": `en-US,en;q=0.9`,
		"User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36`
	};
	let a = r === void 0 ? void 0 : parseHttpsUrl(e);
	let o = r !== void 0 && a !== void 0 ? async ({ from: e, redirectCount: t, to: n }) => {
		await r({
			initialUrl: a,
			phase: `redirect`,
			rawUrl: n.toString(),
			redirectCount: t,
			redirectFrom: e,
			url: n
		});
	} : void 0;
	let s = await requestPublicUrl(e, {
		headers: i,
		maxResponseSize: 5242880,
		...o !== void 0 && { onRedirect: o },
		signal: n
	});
	let c = s.status === 403 && s.headers.get(`cf-mitigated`) === `challenge` ? await requestPublicUrl(e, {
		headers: {
			...i,
			"User-Agent": "eve"
		},
		maxResponseSize: 5242880,
		...o !== void 0 && { onRedirect: o },
		signal: n
	}) : s;
	let l = await c.arrayBuffer();
	let u = c.headers.get(`content-type`) ?? ``;
	let d = new TextDecoder().decode(l);
	let f = u.includes(`text/html`) || u.trim() === `` && /^\s*<(?:!doctype\s+html|html)[\s>]/i.test(d);
	let p;
	if (p = t === `markdown` && f ? convertHtmlToMarkdown(d) : t === `text` && f ? extractTextFromHtml(d) : d, !c.ok) {
		let e = `Request failed with status code: ${c.status}`;
		p = p.length === 0 ? e : `${e}

${p}`;
	}
	let { output: m, truncated: h } = truncateHead(p);
	return {
		content: m,
		contentType: u,
		truncated: h,
		url: e
	};
}
const WEB_FETCH_COMMON_INPUT_PROPERTIES = {
	format: {
		type: `string`,
		enum: [
			`markdown`,
			`text`,
			`html`
		],
		description: `The format to return the content in (text, markdown, or html). HTML responses are automatically converted to the requested format. Defaults to "markdown".`
	},
	timeout: {
		type: `number`,
		description: `Optional timeout in seconds, greater than 0. Defaults to 30, max 120.`
	}
};
const WEB_FETCH_BASE_OUTPUT_PROPERTIES = {
	content: { type: `string` },
	contentType: { type: `string` },
	truncated: { type: `boolean` },
	url: { type: `string` }
};
const WEB_FETCH_INPUT_SCHEMA = defineJsonSchema({
	type: `object`,
	properties: {
		...WEB_FETCH_COMMON_INPUT_PROPERTIES,
		url: {
			type: `string`,
			description: `The fully-formed URL to fetch content from. Must start with https://.`
		}
	},
	required: [`url`],
	additionalProperties: !1
}, (e) => e.timeout !== void 0 && !(e.timeout > 0) ? `timeout must be greater than 0 seconds.` : void 0);
const WEB_FETCH_OUTPUT_SCHEMA = defineJsonSchema({
	type: `object`,
	properties: WEB_FETCH_BASE_OUTPUT_PROPERTIES,
	required: [
		`content`,
		`contentType`,
		`truncated`,
		`url`
	],
	additionalProperties: !1
});
const WEB_FETCH_PAGE_SCHEMA = {
	type: `object`,
	properties: {
		...WEB_FETCH_BASE_OUTPUT_PROPERTIES,
		error: { type: `string` },
		source: {
			type: `string`,
			enum: [`cached`, `crawled`]
		},
		title: { type: `string` }
	},
	required: [
		`content`,
		`contentType`,
		`truncated`,
		`url`
	],
	additionalProperties: !1
};
const WEB_FETCH_BATCH_OUTPUT_SCHEMA = defineJsonSchema({ anyOf: [WEB_FETCH_PAGE_SCHEMA, {
	type: `object`,
	properties: { results: {
		type: `array`,
		items: WEB_FETCH_PAGE_SCHEMA
	} },
	required: [`results`],
	additionalProperties: !1
}] });
const WEB_FETCH_OPTION_KEYS = /* @__PURE__ */ new Set([
	`maxUrls`,
	`provider`,
	`urlPolicy`
]);
function createWebFetch(e = {}) {
	if (typeof e != `object` || !e || Array.isArray(e)) throw TypeError(`createWebFetch() options must be an object.`);
	for (let t of Object.keys(e)) if (!WEB_FETCH_OPTION_KEYS.has(t)) throw TypeError(`Unknown createWebFetch() option "${t}".`);
	let t = normalizeWebFetchProvider(e.provider);
	let n = resolveWebFetchUrlPolicy(e.urlPolicy);
	let r = e.maxUrls ?? (t.kind === `http` ? 1 : 10);
	if (!Number.isInteger(r) || r < 1 || r > 20) throw TypeError(`web_fetch maxUrls must be an integer between 1 and 20.`);
	let i = t.kind === `http` && r === 1;
	let a = i ? WEB_FETCH_INPUT_SCHEMA : function(e, t) {
		let n = {
			...WEB_FETCH_COMMON_INPUT_PROPERTIES,
			url: {
				type: `string`,
				description: e > 1 ? `A single fully-formed https:// URL to fetch. Provide either url or urls, not both.` : `The fully-formed URL to fetch content from. Must start with https://.`
			}
		};
		return e > 1 && (n.urls = {
			type: `array`,
			items: { type: `string` },
			description: `Up to ${e} fully-formed https:// URLs to fetch in one batch. Provide either url or urls, not both.`
		}), t && (n.prompt = {
			type: `string`,
			description: `Optional question or focus describing what information to extract from the page(s).`
		}), defineJsonSchema({
			type: `object`,
			properties: n,
			...e === 1 && { required: [`url`] },
			additionalProperties: !1
		}, (t) => {
			if (t.timeout !== void 0 && !(t.timeout > 0)) return `timeout must be greater than 0 seconds.`;
			let n = t.url !== void 0;
			let r = t.urls !== void 0;
			if (n && r) return `Provide either url or urls, not both.`;
			if (!n && !r) return e > 1 ? `Provide either url or urls.` : `url is required.`;
			if (r && (t.urls.length === 0 || t.urls.length > e)) return `urls must contain between 1 and ${e} URLs.`;
		});
	}(r, t.kind !== `http`);
	let o = i ? WEB_FETCH_OUTPUT_SCHEMA : WEB_FETCH_BATCH_OUTPUT_SCHEMA;
	return frameworkTool(defineTool({
		description: i ? "Fetch an `https://` URL and return its content as markdown, text, or html (max 5 MB response, capped at 50 KB / 2000 lines)." : function(e, t) {
			return e === `exa` ? t > 1 ? `Fetch one or more \`https://\` URLs (up to ${t}) with JS-rendered content extraction and return clean markdown, text, or html (capped at 50 KB / 2000 lines per URL). Pass \`prompt\` to request a focused summary for each page.` : "Fetch an `https://` URL with JS-rendered content extraction and return clean markdown, text, or html (capped at 50 KB / 2000 lines). Pass `prompt` to request a focused summary." : e === `custom` ? t > 1 ? `Fetch one or more \`https://\` URLs (up to ${t}) and return their content as markdown, text, or html (capped at 50 KB / 2000 lines per URL).` : "Fetch an `https://` URL and return its content as markdown, text, or html (capped at 50 KB / 2000 lines)." : `Fetch one or more \`https://\` URLs (up to ${t}) and return their content as markdown, text, or html (max 5 MB per response, capped at 50 KB / 2000 lines per URL).`;
		}(t.kind, r),
		async execute(e, r) {
			return await executeWebFetchTool(e, {
				abortSignal: r.abortSignal,
				ctx: r,
				provider: t,
				...n !== void 0 && { urlPolicy: n }
			});
		},
		inputSchema: a,
		label: { start: resolveFetchLabel },
		outputSchema: o,
		toModelOutput: (e) => function(e, t) {
			if (typeof e == `string`) return toolOutput.text(e);
			if (isWebFetchPage(e, t)) return toolOutput.text(formatPageBody(e));
			if (t && function(e) {
				if (!isObject(e)) return !1;
				let t = Object.keys(e);
				return t.length === 1 && t[0] === `results` && Array.isArray(e.results) && e.results.every((e) => isWebFetchPage(e, !0));
			}(e)) {
				let t = e.results.map((e) => `${e.title ? `## ${e.url} — ${e.title}` : `## ${e.url}`}

${formatPageBody(e)}`);
				return toolOutput.text(t.join(`

---

`));
			}
			return toolOutput.json(e);
		}(e, !i)
	}));
}
const webFetch = createWebFetch();
function resolveFetchLabel(e) {
	if (typeof e.url == `string` && e.url.trim() !== ``) return toolLabel(`Fetch`, e.url);
	if (Array.isArray(e.urls)) {
		if (e.urls.length === 1) return toolLabel(`Fetch`, e.urls[0]);
		if (e.urls.length > 1) return `Fetch ${e.urls.length} URLs`;
	}
	return `Fetch`;
}
const WEB_FETCH_OUTPUT_KEYS = /* @__PURE__ */ new Set([
	`content`,
	`contentType`,
	`truncated`,
	`url`
]);
const WEB_FETCH_PAGE_KEYS = /* @__PURE__ */ new Set([
	...WEB_FETCH_OUTPUT_KEYS,
	`error`,
	`source`,
	`title`
]);
function formatPageBody(e) {
	let t = e.error !== void 0 && e.error.length > 0 && !e.content.includes(e.error) ? e.content.length > 0 ? `Error: ${e.error}
${e.content}` : `Error: ${e.error}` : e.content;
	return e.truncated ? `${t}
[truncated]` : t;
}
function isWebFetchPage(e, t) {
	if (!isObject(e)) return !1;
	let n = t ? WEB_FETCH_PAGE_KEYS : WEB_FETCH_OUTPUT_KEYS;
	return Object.keys(e).every((e) => n.has(e)) && typeof e.content == `string` && typeof e.contentType == `string` && typeof e.truncated == `boolean` && typeof e.url == `string` && (e.error === void 0 || typeof e.error == `string`) && (e.title === void 0 || typeof e.title == `string`) && (e.source === void 0 || e.source === `cached` || e.source === `crawled`);
}
export { WEB_FETCH_INPUT_SCHEMA, WEB_FETCH_OUTPUT_SCHEMA, createWebFetch, seenUrls, webFetch };
