import { S as S$2, ce as ce$1, de as de$1, ie as ie$1, p } from "./eve116.mjs";
import { _enum, any, array, base64, boolean, discriminatedUnion, json, literal, looseObject, never, number, object, optional, record, string, union, unknown } from "./zod4.mjs";
import { ZodIssueCode } from "./zod5.mjs";
import { datetime } from "./zod6.mjs";
import { NEVER, config, en_default, safeParseAsync, toJSONSchema } from "./zod.mjs";
async function v(e, t) {
	if (e == null) return;
	let n = t?.abortSignal;
	return new Promise((t, r) => {
		if (n?.aborted) {
			r(y());
			return;
		}
		let i = setTimeout(() => {
			a(), t();
		}, e), a = () => {
			clearTimeout(i), n?.removeEventListener(`abort`, o);
		}, o = () => {
			a(), r(y());
		};
		n?.addEventListener(`abort`, o);
	});
}
function y() {
	return new DOMException(`Delay was aborted`, `AbortError`);
}
new TextDecoder();
const { btoa: re, atob: ie } = globalThis;
function ae(e) {
	let t = e.replace(/-/g, `+`).replace(/_/g, `/`), n = ie(t), r = new Uint8Array(n.length);
	for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
	return r;
}
function T$1(e) {
	if (typeof globalThis.Buffer?.from == `function`) return globalThis.Buffer.from(e.buffer, e.byteOffset, e.byteLength).toString(`base64`);
	let t = [];
	for (let n = 0; n < e.length; n += 4096) t.push(String.fromCodePoint(...e.subarray(n, n + 4096)));
	return re(t.join(``));
}
Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype), Symbol.toStringTag).get;
Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, `byteLength`).get;
function D$1(e = globalThis) {
	return e.navigator?.userAgent ? e.navigator.userAgent.toLowerCase() : e.process?.versions?.node ? `node.js/${e.process.version}` : e.EdgeRuntime ? `vercel-edge` : ``;
}
function O$1(e) {
	return (e instanceof Error || typeof DOMException == `function` && e instanceof DOMException) && (e.name === `AbortError` || e.name === `ResponseAborted` || e.name === `TimeoutError`);
}
function ct$1(e) {
	if (e == null) return {};
	let t = {};
	if (e instanceof Headers) e.forEach((e, n) => {
		t[n.toLowerCase()] = e;
	});
	else {
		Array.isArray(e) || (e = Object.entries(e));
		for (let [n, r] of e) r != null && (t[n.toLowerCase()] = r);
	}
	return t;
}
function j$1(e, ...t) {
	let n = new Headers(ct$1(e)), r = n.get(`user-agent`) || ``;
	return n.set(`user-agent`, [r, ...t].filter(Boolean).join(` `)), Object.fromEntries(n.entries());
}
async function M$1(e) {
	try {
		await e.body?.cancel();
	} catch {}
}
const er$1 = `AI_DownloadError`, tr$1 = `vercel.ai.error.${er$1}`, nr$1 = Symbol.for(tr$1);
var N$1 = class extends p {
	constructor({ url: e, statusCode: t, statusText: n, cause: r, message: i = r == null ? `Failed to download ${e}: ${t} ${n}` : `Failed to download ${e}: ${r}` }) {
		super({
			name: er$1,
			message: i,
			cause: r
		}), this[nr$1] = !0, this.url = e, this.statusCode = t, this.statusText = n;
	}
	static isInstance(e) {
		return p.hasMarker(e, tr$1);
	}
};
function rr$1(e = globalThis) {
	return e.window != null;
}
function P$1(e, t) {
	try {
		return new URL(e).origin === new URL(t).origin;
	} catch {
		return !1;
	}
}
const ir$1 = [
	`connection`,
	`keep-alive`,
	`te`,
	`trailer`,
	`transfer-encoding`,
	`upgrade`,
	`host`,
	`forwarded`,
	`proxy-authorization`,
	`via`,
	`x-forwarded-for`,
	`x-forwarded-host`,
	`x-forwarded-proto`,
	`x-real-ip`,
	`metadata`,
	`metadata-flavor`,
	`x-aws-ec2-metadata-token`,
	`x-metadata-token`,
	`cookie`,
	`set-cookie`
];
function ar$1(e) {
	let t = new Headers(e);
	for (let e of ir$1) t.delete(e);
	return t;
}
function F$1(e) {
	let t;
	try {
		t = new URL(e);
	} catch {
		throw new N$1({
			url: e,
			message: `Invalid URL: ${e}`
		});
	}
	if (t.protocol === `data:`) return;
	if (t.protocol !== `http:` && t.protocol !== `https:`) throw new N$1({
		url: e,
		message: `URL scheme must be http, https, or data, got ${t.protocol}`
	});
	let n = t.hostname.toLowerCase(), r = n.length;
	for (; r > 0 && n[r - 1] === `.`;) r--;
	let i = n.slice(0, r);
	if (!i) throw new N$1({
		url: e,
		message: `URL must have a hostname`
	});
	if (i === `localhost` || i.endsWith(`.local`) || i.endsWith(`.localhost`) || i.endsWith(`.internal`)) throw new N$1({
		url: e,
		message: `URL with hostname ${i} is not allowed`
	});
	if (i.startsWith(`[`) && i.endsWith(`]`)) {
		if (function(e) {
			let t = function(e) {
				let t = e.toLowerCase(), n = t.indexOf(`%`);
				n !== -1 && (t = t.slice(0, n));
				let r = t.split(`::`);
				if (r.length > 2) return null;
				let i = (e) => {
					if (e === ``) return [];
					let t = [], n = e.split(`:`);
					for (let e = 0; e < n.length; e++) {
						let r = n[e];
						if (r.includes(`.`)) {
							if (e !== n.length - 1 || !or$1(r)) return null;
							let [i, a, o, s] = r.split(`.`).map(Number);
							t.push(i << 8 | a, o << 8 | s);
						} else {
							if (!/^[0-9a-f]{1,4}$/.test(r)) return null;
							t.push(parseInt(r, 16));
						}
					}
					return t;
				}, a = i(r[0]);
				if (a === null) return null;
				if (r.length === 2) {
					let e = i(r[1]);
					if (e === null) return null;
					let t = 8 - a.length - e.length;
					return t < 0 ? null : [
						...a,
						...Array(t).fill(0),
						...e
					];
				}
				return a.length === 8 ? a : null;
			}(e);
			if (t === null) return !0;
			let n = (e) => t.slice(0, e).every((e) => e === 0);
			return n(7) && (t[7] === 0 || t[7] === 1) || (t[0] & 65024) == 64512 || (t[0] & 65472) == 65152 || (t[0] & 65472) == 65216 || (t[0] & 65280) == 65280 || t[0] === 8193 && t[1] === 3512 || t[0] === 16383 && !(t[1] & 61440) ? !0 : n(6) || n(5) && t[5] === 65535 || n(4) && t[4] === 65535 && t[5] === 0 || t[0] === 100 && t[1] === 65435 && t[2] === 0 && t[3] === 0 && t[4] === 0 && t[5] === 0 || t[0] === 100 && t[1] === 65435 && t[2] === 1 ? sr$1(`${t[6] >> 8 & 255}.${t[6] & 255}.${t[7] >> 8 & 255}.${t[7] & 255}`) : !1;
		}(i.slice(1, -1))) throw new N$1({
			url: e,
			message: `URL with IPv6 address ${i} is not allowed`
		});
	} else if (or$1(i) && sr$1(i)) throw new N$1({
		url: e,
		message: `URL with IP address ${i} is not allowed`
	});
}
function or$1(e) {
	let t = e.split(`.`);
	return t.length === 4 && t.every((e) => {
		let t = Number(e);
		return Number.isInteger(t) && t >= 0 && t <= 255 && String(t) === e;
	});
}
function sr$1(e) {
	let [t, n, r] = e.split(`.`).map(Number);
	return t === 0 || t === 10 || t === 100 && n >= 64 && n <= 127 || t === 127 || t === 169 && n === 254 || t === 172 && n >= 16 && n <= 31 || t === 192 && n === 0 && r === 0 || t === 192 && n === 0 && r === 2 || t === 192 && n === 168 || t === 198 && (n === 18 || n === 19) || t === 198 && n === 51 && r === 100 || t === 203 && n === 0 && r === 113 || t >= 224;
}
const cr$1 = /* @__PURE__ */ new Set([
	301,
	302,
	303,
	307,
	308
]);
async function lr$1({ url: e, init: t, fetch: n, trustedOrigin: r, redirect: i = `error`, requireDnsValidation: a = !1 }) {
	let o = e.toString();
	if (!(r !== void 0 && P$1(o, r)) && (F$1(o), a && (n == null || n === globalThis.fetch) && !(rr$1() && typeof document < `u`))) throw new N$1({
		url: o,
		message: `This server runtime requires a custom fetch with connect-time DNS validation for untrusted URLs`
	});
	return await (n ?? globalThis.fetch)(e, {
		...t,
		redirect: i
	});
}
async function ur$1({ url: e, headers: t, abortSignal: n, maxRedirects: r = 10, fetch: i, trustedOrigin: a }) {
	let o = t === void 0 ? void 0 : ar$1(t), s = (e) => {
		let t = {
			signal: n,
			redirect: e
		};
		return o !== void 0 && (t.headers = new Headers(o)), t;
	}, c = e;
	for (let t = 0; t <= r; t++) {
		a !== void 0 && P$1(c, a) || F$1(c);
		let t = i ?? globalThis.fetch, n = await t(c, s(`manual`));
		if (n.type === `opaqueredirect`) {
			if (!rr$1()) throw new N$1({
				url: e,
				message: `Redirect from ${c} could not be validated and was blocked`
			});
			return await t(c, s(`follow`));
		}
		let r = n.headers?.get(`location`);
		if (cr$1.has(n.status) && r) {
			M$1(n);
			let t = new URL(r, c).toString();
			if (new URL(c).protocol === `https:` && new URL(t).protocol === `http:`) throw new N$1({
				url: e,
				message: `Redirect from HTTPS to HTTP was blocked`
			});
			if (o !== void 0 && !P$1(t, c)) {
				let e = o.get(`user-agent`);
				o = new Headers(e == null ? void 0 : { "user-agent": e });
			}
			c = t;
		} else return n;
	}
	throw new N$1({
		url: e,
		message: `Too many redirects (max ${r})`
	});
}
const dr$1 = /* @__PURE__ */ new Set([
	`accept`,
	`accept-language`,
	`baggage`,
	`cache-control`,
	`idempotency-key`,
	`if-match`,
	`if-modified-since`,
	`if-none-match`,
	`if-range`,
	`if-unmodified-since`,
	`pragma`,
	`range`,
	`traceparent`,
	`tracestate`,
	`user-agent`,
	`x-correlation-id`,
	`x-request-id`
]);
async function ei$1({ headers: e, credentialedOrigin: t, untrustedFirstHopHeaders: n, ...r }) {
	let i;
	if (e !== void 0) {
		i = ar$1(e);
		let a = t ?? r.trustedOrigin;
		if (a === void 0 || !P$1(r.url, a)) {
			let e = /* @__PURE__ */ new Set([...dr$1, ...(n ?? []).map((e) => e.toLowerCase())]);
			i = new Headers([...i].filter(([t]) => e.has(t)));
		}
	}
	return ur$1({
		...r,
		headers: i
	});
}
function li$1(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
const oa$1 = /"(?:_|\\u005[Ff])(?:_|\\u005[Ff])(?:p|\\u0070)(?:r|\\u0072)(?:o|\\u006[Ff])(?:t|\\u0074)(?:o|\\u006[Ff])(?:_|\\u005[Ff])(?:_|\\u005[Ff])"\s*:/, sa$1 = /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/;
function ca$1(e) {
	let t = JSON.parse(e);
	return typeof t != `object` || !t || oa$1.test(e) === !1 && sa$1.test(e) === !1 ? t : function(e) {
		let t = [e];
		for (; t.length;) {
			let e = t;
			t = [];
			for (let n of e) {
				if (Object.prototype.hasOwnProperty.call(n, `__proto__`) || Object.prototype.hasOwnProperty.call(n, `constructor`) && n.constructor !== null && typeof n.constructor == `object` && Object.prototype.hasOwnProperty.call(n.constructor, `prototype`)) throw SyntaxError(`Object contains forbidden prototype property`);
				for (let e in n) {
					let r = n[e];
					r && typeof r == `object` && t.push(r);
				}
			}
		}
		return e;
	}(t);
}
function B(e) {
	let { stackTraceLimit: t } = Error;
	try {
		Error.stackTraceLimit = 0;
	} catch {
		return ca$1(e);
	}
	try {
		return ca$1(e);
	} finally {
		Error.stackTraceLimit = t;
	}
}
function V$1(e) {
	return e;
}
function io(e) {
	return {
		...e,
		type: `dynamic`
	};
}
const ns$1 = ({ maxRetries: e = 2, initialDelayInMs: t = 2e3, backoffFactor: n = 2, abortSignal: r, shouldRetry: i, getDelayInMs: a = ({ exponentialBackoffDelay: e }) => e, createRetryError: o = ({ message: e }) => Error(e) }) => async (s) => rs$1(s, {
	maxRetries: e,
	delayInMs: t,
	backoffFactor: n,
	abortSignal: r,
	shouldRetry: i,
	getDelayInMs: a,
	createRetryError: o
});
async function rs$1(e, { maxRetries: t, delayInMs: n, backoffFactor: r, abortSignal: i, shouldRetry: a, getDelayInMs: o, createRetryError: s }, c = []) {
	try {
		return await e();
	} catch (l) {
		if (O$1(l) || t === 0) throw l;
		let u = S$2(l), d = [...c, l], f = d.length;
		if (f > t) throw s({
			message: `Failed after ${f} attempts. Last error: ${u}`,
			reason: `maxRetriesExceeded`,
			errors: d
		});
		if (await a(l) && f <= t) return await v(o({
			error: l,
			exponentialBackoffDelay: n
		}), { abortSignal: i }), rs$1(e, {
			maxRetries: t,
			delayInMs: r * n,
			backoffFactor: r,
			abortSignal: i,
			shouldRetry: a,
			getDelayInMs: o,
			createRetryError: s
		}, d);
		throw f === 1 ? l : s({
			message: `Failed after ${f} attempts with non-retryable error: '${u}'`,
			reason: `errorNotRetryable`,
			errors: d
		});
	}
}
var ic$1 = class extends Error {
	constructor(e, t) {
		super(e), this.name = `ParseError`, this.type = t.type, this.field = t.field, this.value = t.value, this.line = t.line;
	}
};
function ac$1(e) {}
function oc$1(e, t, n) {
	return n === 100 && e.charCodeAt(t + 1) === 97 && e.charCodeAt(t + 2) === 116 && e.charCodeAt(t + 3) === 97 && e.charCodeAt(t + 4) === 58;
}
function sc$1(e, t, n) {
	return n === 101 && e.charCodeAt(t + 1) === 118 && e.charCodeAt(t + 2) === 101 && e.charCodeAt(t + 3) === 110 && e.charCodeAt(t + 4) === 116 && e.charCodeAt(t + 5) === 58;
}
var cc$1 = class extends TransformStream {
	constructor({ onError: e, onRetry: t, onComment: n, maxBufferSize: r } = {}) {
		let i;
		super({
			start(a) {
				i = function(e) {
					if (typeof e == `function`) throw TypeError("`config` must be an object, got a function instead. Did you mean `createParser({onEvent: fn})`?");
					let { onEvent: t = ac$1, onError: n = ac$1, onRetry: r = ac$1, onComment: i, maxBufferSize: a } = e, o = [], s = 0, c = !0, l, u = ``, d = 0, f, p = !1;
					function m() {
						a !== void 0 && (s + u.length <= a || (p = !0, o.length = 0, s = 0, l = void 0, u = ``, d = 0, f = void 0, n(new ic$1(`Buffered data exceeded max buffer size of ${a} characters`, { type: `max-buffer-size-exceeded` }))));
					}
					function _(e) {
						let n = 0;
						if (e.indexOf(`\r`) === -1) {
							let r = e.indexOf(`
`, n);
							for (; r !== -1;) {
								if (n === r) {
									d > 0 && t({
										id: l,
										event: f,
										data: u
									}), l = void 0, u = ``, d = 0, f = void 0, n = r + 1, r = e.indexOf(`
`, n);
									continue;
								}
								let i = e.charCodeAt(n);
								if (oc$1(e, n, i)) {
									let i = e.charCodeAt(n + 5) === 32 ? n + 6 : n + 5, a = e.slice(i, r);
									if (d === 0 && e.charCodeAt(r + 1) === 10) {
										t({
											id: l,
											event: f,
											data: a
										}), l = void 0, u = ``, f = void 0, n = r + 2, r = e.indexOf(`
`, n);
										continue;
									}
									u = d === 0 ? a : `${u}
${a}`, d++;
								} else sc$1(e, n, i) ? f = e.slice(e.charCodeAt(n + 6) === 32 ? n + 7 : n + 6, r) || void 0 : g(e, n, r);
								n = r + 1, r = e.indexOf(`
`, n);
							}
							return e.slice(n);
						}
						for (; n < e.length;) {
							let t = e.indexOf(`\r`, n), r = e.indexOf(`
`, n), i = -1;
							if (t !== -1 && r !== -1 ? i = t < r ? t : r : t === -1 ? r !== -1 && (i = r) : i = t === e.length - 1 ? -1 : t, i === -1) break;
							g(e, n, i), n = i + 1, e.charCodeAt(n - 1) === 13 && e.charCodeAt(n) === 10 && n++;
						}
						return e.slice(n);
					}
					function g(e, n, r) {
						if (n === r) {
							d > 0 && t({
								id: l,
								event: f,
								data: u
							}), l = void 0, u = ``, d = 0, f = void 0;
							return;
						}
						let a = e.charCodeAt(n);
						if (oc$1(e, n, a)) {
							let t = e.charCodeAt(n + 5) === 32 ? n + 6 : n + 5, i = e.slice(t, r);
							u = d === 0 ? i : `${u}
${i}`, d++;
							return;
						}
						if (sc$1(e, n, a)) {
							f = e.slice(e.charCodeAt(n + 6) === 32 ? n + 7 : n + 6, r) || void 0;
							return;
						}
						if (a === 105 && e.charCodeAt(n + 1) === 100 && e.charCodeAt(n + 2) === 58) {
							let t = e.slice(e.charCodeAt(n + 3) === 32 ? n + 4 : n + 3, r);
							t.includes(`\0`) || (l = t);
							return;
						}
						if (a === 58) {
							if (i) {
								let t = e.slice(n, r);
								i(t.slice(e.charCodeAt(n + 1) === 32 ? 2 : 1));
							}
							return;
						}
						let o = e.slice(n, r), s = o.indexOf(`:`);
						if (s === -1) {
							h(o, ``, o);
							return;
						}
						let c = o.slice(0, s), p = o.charCodeAt(s + 1) === 32 ? 2 : 1;
						h(c, o.slice(s + p), o);
					}
					function h(e, t, i) {
						switch (e) {
							case `event`:
								f = t || void 0;
								break;
							case `data`:
								u = d === 0 ? t : `${u}
${t}`, d++;
								break;
							case `id`:
								t.includes(`\0`) || (l = t);
								break;
							case `retry`:
								/^\d+$/.test(t) ? r(parseInt(t, 10)) : n(new ic$1(`Invalid \`retry\` value: "${t}"`, {
									type: `invalid-retry`,
									value: t,
									line: i
								}));
								break;
							default: n(new ic$1(`Unknown field "${e.length > 20 ? `${e.slice(0, 20)}…` : e}"`, {
								type: `unknown-field`,
								field: e,
								value: t,
								line: i
							}));
						}
					}
					return {
						feed: function(e) {
							if (p) throw Error("Cannot feed parser: it was terminated after exceeding the configured max buffer size. Call `reset()` to resume parsing.");
							if (c && (c = !1, e.charCodeAt(0) === 239 && e.charCodeAt(1) === 187 && e.charCodeAt(2) === 191 && (e = e.slice(3))), o.length === 0) {
								let t = _(e);
								t !== `` && (o.push(t), s = t.length), m();
								return;
							}
							if (e.indexOf(`
`) === -1 && e.indexOf(`\r`) === -1) {
								o.push(e), s += e.length, m();
								return;
							}
							o.push(e);
							let t = o.join(``);
							o.length = 0, s = 0;
							let n = _(t);
							n !== `` && (o.push(n), s = n.length), m();
						},
						reset: function(e = {}) {
							if (e.consume && o.length > 0) {
								let e = o.join(``);
								g(e, 0, e.length);
							}
							c = !0, l = void 0, u = ``, d = 0, f = void 0, o.length = 0, s = 0, p = !1;
						}
					};
				}({
					onEvent: (e) => {
						a.enqueue(e);
					},
					onError(t) {
						typeof e == `function` && e(t), (e === `terminate` || t.type === `max-buffer-size-exceeded`) && a.error(t);
					},
					onRetry: t,
					onComment: n,
					maxBufferSize: r
				});
			},
			transform(e) {
				i.feed(e);
			}
		});
	}
};
const lc$1 = Symbol.for(`vercel.ai.schema`);
function W$1(e, { validate: t } = {}) {
	return {
		[lc$1]: !0,
		_type: void 0,
		get jsonSchema() {
			return typeof e == `function` && (e = e()), e;
		},
		validate: t
	};
}
function dc$1(e) {
	return typeof e == `object` && !!e && lc$1 in e && e[lc$1] === !0 && `jsonSchema` in e && `validate` in e;
}
function el$1(e) {
	return `_zod` in e;
}
function tl$1() {
	config().localeError || config(en_default());
}
async function nl$1(e, t) {
	tl$1();
	let n = await safeParseAsync(e, t);
	return n.success ? {
		success: !0,
		value: n.data
	} : {
		success: !1,
		error: n.error
	};
}
async function rl$1(e, t) {
	let n = await e.safeParseAsync(t);
	return n.success ? {
		success: !0,
		value: n.data
	} : {
		success: !1,
		error: n.error
	};
}
async function il$1(e, t) {
	let n = await e[`~standard`].validate(t);
	return n.issues === void 0 && `value` in n ? {
		success: !0,
		value: n.value
	} : {
		success: !1,
		error: new ce$1({
			value: t,
			cause: n.issues
		})
	};
}
async function al$1(e, t) {
	if (dc$1(e)) return e.validate == null ? {
		success: !0,
		value: t
	} : e.validate(t);
	if ((typeof e == `object` || typeof e == `function`) && e !== null && `~standard` in e && typeof e[`~standard`] == `object` && e[`~standard`] !== null) return e[`~standard`].vendor === `zod` ? el$1(e) ? nl$1(e, t) : rl$1(e, t) : il$1(e, t);
	if (typeof e == `function`) {
		let n = e();
		return dc$1(n) ? n.validate == null ? {
			success: !0,
			value: t
		} : n.validate(t) : {
			success: !1,
			error: new ce$1({
				value: t,
				cause: /* @__PURE__ */ Error(`Invalid lazy schema.`)
			})
		};
	}
	return {
		success: !1,
		error: new ce$1({
			value: t,
			cause: /* @__PURE__ */ Error(`Invalid schema.`)
		})
	};
}
async function ol$1({ value: e, schema: t, context: n }) {
	let r = await G$1({
		value: e,
		schema: t,
		context: n
	});
	if (!r.success) throw ce$1.wrap({
		value: e,
		cause: r.error,
		context: n
	});
	return r.value;
}
async function G$1({ value: e, schema: t, context: n }) {
	try {
		let r = await al$1(t, e);
		return r.success ? {
			success: !0,
			value: r.value,
			rawValue: e
		} : {
			success: !1,
			error: ce$1.wrap({
				value: e,
				cause: r.error,
				context: n
			}),
			rawValue: e
		};
	} catch (t) {
		return {
			success: !1,
			error: ce$1.wrap({
				value: e,
				cause: t,
				context: n
			}),
			rawValue: e
		};
	}
}
async function K$1({ text: e, schema: t }) {
	try {
		let n = B(e);
		return t == null ? n : await ol$1({
			value: n,
			schema: t
		});
	} catch (t) {
		throw ie$1.isInstance(t) || ce$1.isInstance(t) ? t : new ie$1({
			text: e,
			cause: t
		});
	}
}
async function sl$1({ text: e, schema: t }) {
	try {
		let n = B(e);
		return t == null ? {
			success: !0,
			value: n,
			rawValue: n
		} : await G$1({
			value: n,
			schema: t
		});
	} catch (t) {
		return {
			success: !1,
			error: ie$1.isInstance(t) ? t : new ie$1({
				text: e,
				cause: t
			}),
			rawValue: void 0
		};
	}
}
function dl$1(e) {
	if (e.type === `object` || Array.isArray(e.type) && e.type.includes(`object`)) {
		let { additionalProperties: t } = e;
		e.additionalProperties = t != null && typeof t != `boolean` && q$1(t);
		let { properties: n } = e;
		if (n != null) for (let e of Object.keys(n)) n[e] = q$1(n[e]);
	}
	e.items != null && (e.items = Array.isArray(e.items) ? e.items.map(q$1) : q$1(e.items)), e.anyOf != null && (e.anyOf = e.anyOf.map(q$1)), e.allOf != null && (e.allOf = e.allOf.map(q$1)), e.oneOf != null && (e.oneOf = e.oneOf.map(q$1));
	let { definitions: t } = e;
	if (t != null) for (let e of Object.keys(t)) t[e] = q$1(t[e]);
	return e;
}
function q$1(e) {
	return typeof e == `boolean` ? e : dl$1(e);
}
const eu$1 = Symbol(`Let zodToJsonSchema decide on which parser to use`), tu$1 = {
	name: void 0,
	$refStrategy: `root`,
	basePath: [`#`],
	effectStrategy: `input`,
	pipeStrategy: `all`,
	dateStrategy: `format:date-time`,
	mapStrategy: `entries`,
	removeAdditionalStrategy: `passthrough`,
	allowedAdditionalProperties: !0,
	rejectedAdditionalProperties: !1,
	definitionPath: `definitions`,
	strictUnions: !1,
	definitions: {},
	errorMessages: !1,
	patternStrategy: `escape`,
	applyRegexFlags: !1,
	emailStrategy: `format:email`,
	base64Strategy: `contentEncoding:base64`,
	nameStrategy: `ref`
};
function J$1() {
	return {};
}
function nu$1(e, t) {
	let n = { type: `array` };
	return e.type?._def && e.type?._def?.typeName !== `ZodAny` && (n.items = Q$1(e.type._def, {
		...t,
		currentPath: [...t.currentPath, `items`]
	})), e.minLength && (n.minItems = e.minLength.value), e.maxLength && (n.maxItems = e.maxLength.value), e.exactLength && (n.minItems = e.exactLength.value, n.maxItems = e.exactLength.value), n;
}
function ru$1(e) {
	let t = {
		type: `integer`,
		format: `int64`
	};
	if (!e.checks) return t;
	for (let n of e.checks) switch (n.kind) {
		case `min`:
			n.inclusive ? t.minimum = n.value : t.exclusiveMinimum = n.value;
			break;
		case `max`:
			n.inclusive ? t.maximum = n.value : t.exclusiveMaximum = n.value;
			break;
		case `multipleOf`: t.multipleOf = n.value;
	}
	return t;
}
function iu$1() {
	return { type: `boolean` };
}
function au$1(e, t) {
	return Q$1(e.type._def, t);
}
const ou$1 = (e, t) => Q$1(e.innerType._def, t);
function su$1(e, t, n) {
	let r = n ?? t.dateStrategy;
	if (Array.isArray(r)) return { anyOf: r.map((n) => su$1(e, t, n)) };
	switch (r) {
		case `string`:
		case `format:date-time`: return {
			type: `string`,
			format: `date-time`
		};
		case `format:date`: return {
			type: `string`,
			format: `date`
		};
		case `integer`: return cu$1(e);
	}
}
const cu$1 = (e) => {
	let t = {
		type: `integer`,
		format: `unix-time`
	};
	for (let n of e.checks) switch (n.kind) {
		case `min`:
			t.minimum = n.value;
			break;
		case `max`: t.maximum = n.value;
	}
	return t;
};
function lu$1(e, t) {
	return {
		...Q$1(e.innerType._def, t),
		default: e.defaultValue()
	};
}
function uu$1(e, t) {
	return t.effectStrategy === `input` ? Q$1(e.schema._def, t) : J$1();
}
function du$1(e) {
	return {
		type: `string`,
		enum: Array.from(e.values)
	};
}
function ed$1(e, t) {
	let n = [Q$1(e.left._def, {
		...t,
		currentPath: [
			...t.currentPath,
			`allOf`,
			`0`
		]
	}), Q$1(e.right._def, {
		...t,
		currentPath: [
			...t.currentPath,
			`allOf`,
			`1`
		]
	})].filter((e) => !!e), r = [];
	return n.forEach((e) => {
		if (!(`type` in e && e.type === `string`) && `allOf` in e) r.push(...e.allOf);
		else {
			let t = e;
			if (`additionalProperties` in e && e.additionalProperties === !1) {
				let { additionalProperties: n, ...r } = e;
				t = r;
			}
			r.push(t);
		}
	}), r.length ? { allOf: r } : void 0;
}
function td$1(e) {
	let t = typeof e.value;
	return t !== `bigint` && t !== `number` && t !== `boolean` && t !== `string` ? { type: Array.isArray(e.value) ? `array` : `object` } : {
		type: t === `bigint` ? `integer` : t,
		const: e.value
	};
}
let nd$1;
const Y$1 = {
	cuid: /^[cC][^\s-]{8,}$/,
	cuid2: /^[0-9a-z]+$/,
	ulid: /^[0-9A-HJKMNP-TV-Z]{26}$/,
	email: /^(?!\.)(?!.*\.\.)([a-zA-Z0-9_'+\-.]*)[a-zA-Z0-9_+-]@([a-zA-Z0-9][a-zA-Z0-9-]*\.)+[a-zA-Z]{2,}$/,
	emoji: () => (nd$1 === void 0 && (nd$1 = RegExp(`^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`, `u`)), nd$1),
	uuid: /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/,
	ipv4: /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/,
	ipv4Cidr: /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/,
	ipv6: /^(([a-f0-9]{1,4}:){7}|::([a-f0-9]{1,4}:){0,6}|([a-f0-9]{1,4}:){1}:([a-f0-9]{1,4}:){0,5}|([a-f0-9]{1,4}:){2}:([a-f0-9]{1,4}:){0,4}|([a-f0-9]{1,4}:){3}:([a-f0-9]{1,4}:){0,3}|([a-f0-9]{1,4}:){4}:([a-f0-9]{1,4}:){0,2}|([a-f0-9]{1,4}:){5}:([a-f0-9]{1,4}:){0,1})([a-f0-9]{1,4}|(((25[0-5])|(2[0-4][0-9])|(1[0-9]{2})|([0-9]{1,2}))\.){3}((25[0-5])|(2[0-4][0-9])|(1[0-9]{2})|([0-9]{1,2})))$/,
	ipv6Cidr: /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/,
	base64: /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/,
	base64url: /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/,
	nanoid: /^[a-zA-Z0-9_-]{21}$/,
	jwt: /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/
};
function rd$1(e, t) {
	let n = { type: `string` };
	if (e.checks) for (let r of e.checks) switch (r.kind) {
		case `min`:
			n.minLength = typeof n.minLength == `number` ? Math.max(n.minLength, r.value) : r.value;
			break;
		case `max`:
			n.maxLength = typeof n.maxLength == `number` ? Math.min(n.maxLength, r.value) : r.value;
			break;
		case `email`:
			switch (t.emailStrategy) {
				case `format:email`:
					X$1(n, `email`, r.message, t);
					break;
				case `format:idn-email`:
					X$1(n, `idn-email`, r.message, t);
					break;
				case `pattern:zod`: Z$1(n, Y$1.email, r.message, t);
			}
			break;
		case `url`:
			X$1(n, `uri`, r.message, t);
			break;
		case `uuid`:
			X$1(n, `uuid`, r.message, t);
			break;
		case `regex`:
			Z$1(n, r.regex, r.message, t);
			break;
		case `cuid`:
			Z$1(n, Y$1.cuid, r.message, t);
			break;
		case `cuid2`:
			Z$1(n, Y$1.cuid2, r.message, t);
			break;
		case `startsWith`:
			Z$1(n, RegExp(`^${id$1(r.value, t)}`), r.message, t);
			break;
		case `endsWith`:
			Z$1(n, RegExp(`${id$1(r.value, t)}$`), r.message, t);
			break;
		case `datetime`:
			X$1(n, `date-time`, r.message, t);
			break;
		case `date`:
			X$1(n, `date`, r.message, t);
			break;
		case `time`:
			X$1(n, `time`, r.message, t);
			break;
		case `duration`:
			X$1(n, `duration`, r.message, t);
			break;
		case `length`:
			n.minLength = typeof n.minLength == `number` ? Math.max(n.minLength, r.value) : r.value, n.maxLength = typeof n.maxLength == `number` ? Math.min(n.maxLength, r.value) : r.value;
			break;
		case `includes`:
			Z$1(n, RegExp(id$1(r.value, t)), r.message, t);
			break;
		case `ip`:
			r.version !== `v6` && X$1(n, `ipv4`, r.message, t), r.version !== `v4` && X$1(n, `ipv6`, r.message, t);
			break;
		case `base64url`:
			Z$1(n, Y$1.base64url, r.message, t);
			break;
		case `jwt`:
			Z$1(n, Y$1.jwt, r.message, t);
			break;
		case `cidr`:
			r.version !== `v6` && Z$1(n, Y$1.ipv4Cidr, r.message, t), r.version !== `v4` && Z$1(n, Y$1.ipv6Cidr, r.message, t);
			break;
		case `emoji`:
			Z$1(n, Y$1.emoji(), r.message, t);
			break;
		case `ulid`:
			Z$1(n, Y$1.ulid, r.message, t);
			break;
		case `base64`:
			switch (t.base64Strategy) {
				case `format:binary`:
					X$1(n, `binary`, r.message, t);
					break;
				case `contentEncoding:base64`:
					n.contentEncoding = `base64`;
					break;
				case `pattern:zod`: Z$1(n, Y$1.base64, r.message, t);
			}
			break;
		case `nanoid`: Z$1(n, Y$1.nanoid, r.message, t);
	}
	return n;
}
function id$1(e, t) {
	return t.patternStrategy === `escape` ? function(e) {
		let t = ``;
		for (let n = 0; n < e.length; n++) ad$1.has(e[n]) || (t += `\\`), t += e[n];
		return t;
	}(e) : e;
}
const ad$1 = /* @__PURE__ */ new Set(`ABCDEFGHIJKLMNOPQRSTUVXYZabcdefghijklmnopqrstuvxyz0123456789`);
function X$1(e, t, n, r) {
	e.format || e.anyOf?.some((e) => e.format) ? (e.anyOf ||= [], e.format && (e.anyOf.push({ format: e.format }), delete e.format), e.anyOf.push({
		format: t,
		...n && r.errorMessages && { errorMessage: { format: n } }
	})) : e.format = t;
}
function Z$1(e, t, n, r) {
	e.pattern || e.allOf?.some((e) => e.pattern) ? (e.allOf ||= [], e.pattern && (e.allOf.push({ pattern: e.pattern }), delete e.pattern), e.allOf.push({
		pattern: od$1(t, r),
		...n && r.errorMessages && { errorMessage: { pattern: n } }
	})) : e.pattern = od$1(t, r);
}
function od$1(e, t) {
	if (!t.applyRegexFlags || !e.flags) return e.source;
	let n = {
		i: e.flags.includes(`i`),
		m: e.flags.includes(`m`),
		s: e.flags.includes(`s`)
	}, r = n.i ? e.source.toLowerCase() : e.source, i = ``, a = !1, o = !1, s = !1;
	for (let e = 0; e < r.length; e++) if (a) i += r[e], a = !1;
	else {
		if (n.i) {
			if (o) {
				if (r[e].match(/[a-z]/)) {
					s ? (i += r[e], i += `${r[e - 2]}-${r[e]}`.toUpperCase(), s = !1) : r[e + 1] === `-` && r[e + 2]?.match(/[a-z]/) ? (i += r[e], s = !0) : i += `${r[e]}${r[e].toUpperCase()}`;
					continue;
				}
			} else if (r[e].match(/[a-z]/)) {
				i += `[${r[e]}${r[e].toUpperCase()}]`;
				continue;
			}
		}
		if (n.m) {
			if (r[e] === `^`) {
				i += `(^|(?<=[\r
]))`;
				continue;
			}
			if (r[e] === `$`) {
				i += `($|(?=[\r
]))`;
				continue;
			}
		}
		n.s && r[e] === `.` ? i += o ? `${r[e]}\r
` : `[${r[e]}\r
]` : (i += r[e], r[e] === `\\` ? a = !0 : o && r[e] === `]` ? o = !1 : !o && r[e] === `[` && (o = !0));
	}
	try {
		new RegExp(i);
	} catch {
		return console.warn(`Could not convert regex pattern at ${t.currentPath.join(`/`)} to a flag-independent form! Falling back to the flag-ignorant source`), e.source;
	}
	return i;
}
function sd$1(e, t) {
	let n = {
		type: `object`,
		additionalProperties: Q$1(e.valueType._def, {
			...t,
			currentPath: [...t.currentPath, `additionalProperties`]
		}) ?? t.allowedAdditionalProperties
	};
	if (e.keyType?._def.typeName === `ZodString` && e.keyType._def.checks?.length) {
		let { type: r, ...i } = rd$1(e.keyType._def, t);
		return {
			...n,
			propertyNames: i
		};
	}
	if (e.keyType?._def.typeName === `ZodEnum`) return {
		...n,
		propertyNames: { enum: e.keyType._def.values }
	};
	if (e.keyType?._def.typeName === `ZodBranded` && e.keyType._def.type._def.typeName === `ZodString` && e.keyType._def.type._def.checks?.length) {
		let { type: r, ...i } = au$1(e.keyType._def, t);
		return {
			...n,
			propertyNames: i
		};
	}
	return n;
}
function cd$1(e, t) {
	return t.mapStrategy === `record` ? sd$1(e, t) : {
		type: `array`,
		maxItems: 125,
		items: {
			type: `array`,
			items: [Q$1(e.keyType._def, {
				...t,
				currentPath: [
					...t.currentPath,
					`items`,
					`items`,
					`0`
				]
			}) || J$1(), Q$1(e.valueType._def, {
				...t,
				currentPath: [
					...t.currentPath,
					`items`,
					`items`,
					`1`
				]
			}) || J$1()],
			minItems: 2,
			maxItems: 2
		}
	};
}
function ld$1(e) {
	let t = e.values, n = Object.keys(e.values).filter((e) => typeof t[t[e]] != `number`).map((e) => t[e]), r = Array.from(new Set(n.map((e) => typeof e)));
	return {
		type: r.length === 1 ? r[0] === `string` ? `string` : `number` : [`string`, `number`],
		enum: n
	};
}
function ud$1() {
	return { not: J$1() };
}
function dd$1() {
	return { type: `null` };
}
const ef$1 = {
	ZodString: `string`,
	ZodNumber: `number`,
	ZodBigInt: `integer`,
	ZodBoolean: `boolean`,
	ZodNull: `null`
};
function tf$1(e, t) {
	let n = e.options instanceof Map ? Array.from(e.options.values()) : e.options;
	if (n.every((e) => e._def.typeName in ef$1 && (!e._def.checks || !e._def.checks.length))) {
		let e = [];
		for (let t of n) {
			let n = ef$1[t._def.typeName];
			n && !e.includes(n) && e.push(n);
		}
		return { type: e.length > 1 ? e : e[0] };
	}
	if (n.every((e) => e._def.typeName === `ZodLiteral` && !e.description)) {
		let e = [];
		for (let t of n) {
			let n = typeof t._def.value;
			switch (n) {
				case `string`:
				case `number`:
				case `boolean`:
					e.push(n);
					break;
				case `bigint`:
					e.push(`integer`);
					break;
				case `object`: t._def.value === null && e.push(`null`);
			}
		}
		if (e.length === n.length) {
			let t = e.filter((e, t, n) => n.indexOf(e) === t), r = [];
			for (let e of n) r.includes(e._def.value) || r.push(e._def.value);
			return {
				type: t.length > 1 ? t : t[0],
				enum: r
			};
		}
	} else if (n.every((e) => e._def.typeName === `ZodEnum`)) {
		let e = [];
		for (let t of n) for (let n of t._def.values) e.includes(n) || e.push(n);
		return {
			type: `string`,
			enum: e
		};
	}
	return nf$1(e, t);
}
const nf$1 = (e, t) => {
	let n = (e.options instanceof Map ? Array.from(e.options.values()) : e.options).map((e, n) => Q$1(e._def, {
		...t,
		currentPath: [
			...t.currentPath,
			`anyOf`,
			`${n}`
		]
	})).filter((e) => !!e && (!t.strictUnions || typeof e == `object` && Object.keys(e).length > 0));
	return n.length ? { anyOf: n } : void 0;
};
function rf$1(e, t) {
	if ([
		`ZodString`,
		`ZodNumber`,
		`ZodBigInt`,
		`ZodBoolean`,
		`ZodNull`
	].includes(e.innerType._def.typeName) && (!e.innerType._def.checks || !e.innerType._def.checks.length)) return { type: [ef$1[e.innerType._def.typeName], `null`] };
	let n = Q$1(e.innerType._def, {
		...t,
		currentPath: [
			...t.currentPath,
			`anyOf`,
			`0`
		]
	});
	return n && { anyOf: [n, { type: `null` }] };
}
function af$1(e) {
	let t = { type: `number` };
	if (!e.checks) return t;
	for (let n of e.checks) switch (n.kind) {
		case `int`:
			t.type = `integer`;
			break;
		case `min`:
			n.inclusive ? t.minimum = n.value : t.exclusiveMinimum = n.value;
			break;
		case `max`:
			n.inclusive ? t.maximum = n.value : t.exclusiveMaximum = n.value;
			break;
		case `multipleOf`: t.multipleOf = n.value;
	}
	return t;
}
function of$1(e, t) {
	let n = {
		type: `object`,
		properties: {}
	}, r = [], i = e.shape();
	for (let e in i) {
		let a = i[e];
		if (a === void 0 || a._def === void 0) continue;
		let o = sf$1(a), s = Q$1(a._def, {
			...t,
			currentPath: [
				...t.currentPath,
				`properties`,
				e
			],
			propertyPath: [
				...t.currentPath,
				`properties`,
				e
			]
		});
		s !== void 0 && (n.properties[e] = s, o || r.push(e));
	}
	r.length && (n.required = r);
	let a = function(e, t) {
		if (e.catchall._def.typeName !== `ZodNever`) return Q$1(e.catchall._def, {
			...t,
			currentPath: [...t.currentPath, `additionalProperties`]
		});
		switch (e.unknownKeys) {
			case `passthrough`: return t.allowedAdditionalProperties;
			case `strict`: return t.rejectedAdditionalProperties;
			case `strip`: return t.removeAdditionalStrategy === `strict` ? t.allowedAdditionalProperties : t.rejectedAdditionalProperties;
		}
	}(e, t);
	return a !== void 0 && (n.additionalProperties = a), n;
}
function sf$1(e) {
	try {
		return e.isOptional();
	} catch {
		return !0;
	}
}
const cf$1 = (e, t) => {
	if (t.currentPath.toString() === t.propertyPath?.toString()) return Q$1(e.innerType._def, t);
	let n = Q$1(e.innerType._def, {
		...t,
		currentPath: [
			...t.currentPath,
			`anyOf`,
			`1`
		]
	});
	return n ? { anyOf: [{ not: J$1() }, n] } : J$1();
}, lf$1 = (e, t) => {
	if (t.pipeStrategy === `input`) return Q$1(e.in._def, t);
	if (t.pipeStrategy === `output`) return Q$1(e.out._def, t);
	let n = Q$1(e.in._def, {
		...t,
		currentPath: [
			...t.currentPath,
			`allOf`,
			`0`
		]
	});
	return { allOf: [n, Q$1(e.out._def, {
		...t,
		currentPath: [
			...t.currentPath,
			`allOf`,
			n ? `1` : `0`
		]
	})].filter((e) => e !== void 0) };
};
function uf$1(e, t) {
	return Q$1(e.type._def, t);
}
function df(e, t) {
	let n = {
		type: `array`,
		uniqueItems: !0,
		items: Q$1(e.valueType._def, {
			...t,
			currentPath: [...t.currentPath, `items`]
		})
	};
	return e.minSize && (n.minItems = e.minSize.value), e.maxSize && (n.maxItems = e.maxSize.value), n;
}
function ep(e, t) {
	return e.rest ? {
		type: `array`,
		minItems: e.items.length,
		items: e.items.map((e, n) => Q$1(e._def, {
			...t,
			currentPath: [
				...t.currentPath,
				`items`,
				`${n}`
			]
		})).filter((e) => e !== void 0),
		additionalItems: Q$1(e.rest._def, {
			...t,
			currentPath: [...t.currentPath, `additionalItems`]
		})
	} : {
		type: `array`,
		minItems: e.items.length,
		maxItems: e.items.length,
		items: e.items.map((e, n) => Q$1(e._def, {
			...t,
			currentPath: [
				...t.currentPath,
				`items`,
				`${n}`
			]
		})).filter((e) => e !== void 0)
	};
}
function tp() {
	return { not: J$1() };
}
function np$1() {
	return J$1();
}
const rp = (e, t) => Q$1(e.innerType._def, t), ip = (e, t, n) => {
	switch (t) {
		case `ZodString`: return rd$1(e, n);
		case `ZodNumber`: return af$1(e);
		case `ZodObject`: return of$1(e, n);
		case `ZodBigInt`: return ru$1(e);
		case `ZodBoolean`: return iu$1();
		case `ZodDate`: return su$1(e, n);
		case `ZodUndefined`: return tp();
		case `ZodNull`: return dd$1();
		case `ZodArray`: return nu$1(e, n);
		case `ZodUnion`:
		case `ZodDiscriminatedUnion`: return tf$1(e, n);
		case `ZodIntersection`: return ed$1(e, n);
		case `ZodTuple`: return ep(e, n);
		case `ZodRecord`: return sd$1(e, n);
		case `ZodLiteral`: return td$1(e);
		case `ZodEnum`: return du$1(e);
		case `ZodNativeEnum`: return ld$1(e);
		case `ZodNullable`: return rf$1(e, n);
		case `ZodOptional`: return cf$1(e, n);
		case `ZodMap`: return cd$1(e, n);
		case `ZodSet`: return df(e, n);
		case `ZodLazy`: return () => e.getter()._def;
		case `ZodPromise`: return uf$1(e, n);
		case `ZodNaN`:
		case `ZodNever`: return ud$1();
		case `ZodEffects`: return uu$1(e, n);
		case `ZodAny`: return J$1();
		case `ZodUnknown`: return np$1();
		case `ZodDefault`: return lu$1(e, n);
		case `ZodBranded`: return au$1(e, n);
		case `ZodReadonly`: return rp(e, n);
		case `ZodCatch`: return ou$1(e, n);
		case `ZodPipeline`: return lf$1(e, n);
	}
}, ap = (e, t) => {
	let n = 0;
	for (; n < e.length && n < t.length && e[n] === t[n]; n++);
	return [(e.length - n).toString(), ...t.slice(n)].join(`/`);
};
function Q$1(e, t, n = !1) {
	let r = t.seen.get(e);
	if (t.override) {
		let i = t.override?.(e, t, r, n);
		if (i !== eu$1) return i;
	}
	if (r && !n) {
		let e = op(r, t);
		if (e !== void 0) return e;
	}
	let i = {
		def: e,
		path: t.currentPath,
		jsonSchema: void 0
	};
	t.seen.set(e, i);
	let a = ip(e, e.typeName, t), o = typeof a == `function` ? Q$1(a(), t) : a;
	if (o && sp(e, t, o), t.postProcess) {
		let n = t.postProcess(o, e, t);
		return i.jsonSchema = o, n;
	}
	return i.jsonSchema = o, o;
}
const op = (e, t) => {
	switch (t.$refStrategy) {
		case `root`: return { $ref: e.path.join(`/`) };
		case `relative`: return { $ref: ap(t.currentPath, e.path) };
		case `none`:
		case `seen`: return e.path.length < t.currentPath.length && e.path.every((e, n) => t.currentPath[n] === e) ? (console.warn(`Recursive reference detected at ${t.currentPath.join(`/`)}! Defaulting to any`), J$1()) : t.$refStrategy === `seen` ? J$1() : void 0;
	}
}, sp = (e, t, n) => (e.description && (n.description = e.description), n), cp = (e) => {
	let t = typeof e == `string` ? {
		...tu$1,
		name: e
	} : {
		...tu$1,
		...e
	}, n = t.name === void 0 ? t.basePath : [
		...t.basePath,
		t.definitionPath,
		t.name
	];
	return {
		...t,
		currentPath: n,
		propertyPath: void 0,
		seen: new Map(Object.entries(t.definitions).map(([e, n]) => [n._def, {
			def: n._def,
			path: [
				...t.basePath,
				t.definitionPath,
				e
			],
			jsonSchema: void 0
		}]))
	};
}, lp = (e, t) => {
	let n = cp(t), r;
	if (typeof t == `object` && t.definitions) {
		r = {};
		for (let [e, i] of Object.entries(t.definitions)) r[e] = Q$1(i._def, {
			...n,
			currentPath: [
				...n.basePath,
				n.definitionPath,
				e
			]
		}, !0) ?? J$1();
	}
	let i = typeof t == `string` ? t : t?.nameStrategy === `title` ? void 0 : t?.name, a = Q$1(e._def, i === void 0 ? n : {
		...n,
		currentPath: [
			...n.basePath,
			n.definitionPath,
			i
		]
	}, !1) ?? J$1(), o = typeof t == `object` && t.name !== void 0 && t.nameStrategy === `title` ? t.name : void 0;
	o !== void 0 && (a.title = o);
	let s = i === void 0 ? r ? {
		...a,
		[n.definitionPath]: r
	} : a : {
		$ref: [
			...n.$refStrategy === `relative` ? [] : n.basePath,
			n.definitionPath,
			i
		].join(`/`),
		[n.definitionPath]: {
			...r,
			[i]: a
		}
	};
	return s.$schema = `http://json-schema.org/draft-07/schema#`, s;
};
function up(e) {
	return e == null ? W$1({
		type: `object`,
		properties: {},
		additionalProperties: !1
	}) : dc$1(e) ? e : `~standard` in e ? e[`~standard`].vendor === `zod` ? dp(e) : function(e) {
		return W$1(() => {
			if (e[`~standard`].jsonSchema == null) throw Error(`Standard schema vendor '${e[`~standard`].vendor}' does not support JSON Schema conversion.`);
			return dl$1(e[`~standard`].jsonSchema.input({ target: `draft-07` }));
		}, { validate: (t) => il$1(e, t) });
	}(e) : e();
}
function dp(e, t) {
	return el$1(e) ? function(e, t) {
		tl$1();
		let n = t?.useReferences ?? !1;
		return W$1(() => dl$1(toJSONSchema(e, {
			target: `draft-7`,
			io: `input`,
			reused: n ? `ref` : `inline`
		})), { validate: (t) => nl$1(e, t) });
	}(e, t) : function(e, t) {
		let n = t?.useReferences ?? !1;
		return W$1(() => lp(e, { $refStrategy: n ? `root` : `none` }), { validate: (t) => rl$1(e, t) });
	}(e, t);
}
new TextDecoder();
let w;
w = globalThis.crypto?.webcrypto ?? globalThis.crypto ?? import(`node:crypto`).then((e) => e.webcrypto);
async function T(e) {
	return (await w).getRandomValues(new Uint8Array(e));
}
async function E(e) {
	let t = ``;
	for (; t.length < e;) {
		let n = await T(e - t.length);
		for (let e of n) e < 198 && (t += `abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._~`[e % 66]);
	}
	return t;
}
async function D(e) {
	return await E(e);
}
async function ee(e) {
	let t = await (await w).subtle.digest(`SHA-256`, new TextEncoder().encode(e));
	return btoa(String.fromCharCode(...new Uint8Array(t))).replace(/\//g, `_`).replace(/\+/g, `-`).replace(/=/g, ``);
}
async function te(e) {
	if ((e ||= 43) < 43 || e > 128) throw `Expected a length between 43 and 128. Received ${e}.`;
	let t = await D(e);
	return {
		code_verifier: t,
		code_challenge: await ee(t)
	};
}
const O = `2026-07-28`, k = `2025-11-25`, ne = [
	O,
	k,
	`2025-06-18`,
	`2025-03-26`,
	`2024-11-05`
], t = optional(record(string(), unknown())), n = looseObject({
	name: string(),
	version: string(),
	title: optional(string())
}), r = looseObject({ _meta: optional(object({}).loose()) }), A = r.extend({ resultType: optional(string()) }), oe = object({
	method: string(),
	params: optional(r)
}), se = looseObject({ "io.modelcontextprotocol/subscriptionId": optional(union([string(), number().int()])) }), j = looseObject({ _meta: optional(se) }), ce = j.extend({
	requestId: union([string(), number().int()]),
	reason: optional(string())
});
object({
	method: literal(`notifications/cancelled`),
	params: ce
});
const ue = union([string(), number().int()]), de = j.extend({
	progressToken: ue,
	progress: number(),
	total: optional(number()),
	message: optional(string())
});
object({
	method: literal(`notifications/progress`),
	params: de
});
const tt = looseObject({
	toolsListChanged: optional(boolean()),
	promptsListChanged: optional(boolean()),
	resourcesListChanged: optional(boolean()),
	resourceSubscriptions: optional(array(string()))
}), nt = A.extend({ _meta: optional(se) }), rt = j.extend({ notifications: tt });
object({
	method: literal(`notifications/subscriptions/acknowledged`),
	params: rt
});
const at = object({
	method: literal(`notifications/tools/list_changed`),
	params: optional(j)
}), ot = object({
	method: literal(`notifications/prompts/list_changed`),
	params: optional(j)
}), st = object({
	method: literal(`notifications/resources/list_changed`),
	params: optional(j)
}), ct = j.extend({ uri: string() }), lt = object({
	method: literal(`notifications/resources/updated`),
	params: ct
}), ut = object({ applyDefaults: optional(boolean()) }).loose(), dt = looseObject({
	events: looseObject({ listChanged: boolean().nullish() }).nullish(),
	extensions: optional(record(string(), unknown())),
	experimental: optional(object({}).loose()),
	logging: optional(object({}).loose()),
	completions: optional(object({}).loose()),
	prompts: optional(looseObject({ listChanged: optional(boolean()) })),
	resources: optional(looseObject({
		subscribe: optional(boolean()),
		listChanged: optional(boolean())
	})),
	tools: optional(looseObject({ listChanged: optional(boolean()) })),
	elicitation: optional(ut)
});
object({ elicitation: optional(ut) }).loose();
const en = A.extend({
	supportedVersions: array(string()),
	capabilities: dt,
	instructions: optional(string()),
	ttlMs: optional(number()),
	cacheScope: optional(union([literal(`public`), literal(`private`)]))
}), tn = A.extend({
	protocolVersion: string(),
	capabilities: dt,
	serverInfo: n,
	instructions: optional(string())
}), M = A.extend({ nextCursor: optional(string()) }), nn = object({
	name: string(),
	title: optional(string()),
	description: optional(string()),
	inputSchema: looseObject({
		type: optional(unknown()),
		properties: optional(object({}).loose())
	}),
	outputSchema: optional(object({}).loose()),
	annotations: optional(object({
		title: optional(string()),
		readOnlyHint: optional(boolean()),
		destructiveHint: optional(boolean()),
		idempotentHint: optional(boolean()),
		openWorldHint: optional(boolean())
	}).loose()),
	_meta: t
}).loose(), rn = M.extend({ tools: array(nn) }), an = object({
	type: literal(`text`),
	text: string()
}).loose(), on = object({
	type: literal(`image`),
	data: base64(),
	mimeType: string()
}).loose(), sn = object({
	uri: string(),
	name: string(),
	title: optional(string()),
	description: optional(string()),
	mimeType: optional(string()),
	size: optional(number())
}).loose(), cn = M.extend({ resources: array(sn) }), ln = object({
	uri: string(),
	name: optional(string()),
	title: optional(string()),
	mimeType: optional(string())
}).loose(), un = ln.extend({ text: string() }), dn = ln.extend({ blob: base64() }), er = object({
	type: literal(`resource`),
	resource: union([un, dn])
}).loose(), tr = object({
	type: literal(`resource_link`),
	uri: string(),
	name: string(),
	description: optional(string()),
	mimeType: optional(string())
}).loose(), nr = object({ type: string() }).loose().refine((e) => ![
	`text`,
	`image`,
	`resource`,
	`resource_link`
].includes(e.type), { message: `Known content types must match their schema` }), rr = A.extend({
	content: array(union([
		an,
		on,
		er,
		tr,
		nr
	])),
	structuredContent: optional(unknown()),
	isError: boolean().default(!1).optional()
}), ir = A.extend({
	content: never().optional(),
	structuredContent: json(),
	isError: boolean().default(!1).optional()
}).transform((e) => ({
	...e,
	content: [{
		type: `text`,
		text: JSON.stringify(e.structuredContent)
	}]
})).pipe(rr), ar = rr.or(ir).or(A.extend({ toolResult: unknown().nonoptional() })), or = object({
	uriTemplate: string(),
	name: string(),
	title: optional(string()),
	description: optional(string()),
	mimeType: optional(string())
}).loose(), sr = M.extend({ resourceTemplates: array(or) }), cr = A.extend({ contents: array(union([un, dn])) }), lr = object({
	type: literal(`ref/prompt`),
	name: string()
}).loose(), ur = object({
	type: literal(`ref/resource`),
	uri: string()
}).loose(), dr = object({
	name: string(),
	value: string()
}).loose();
r.extend({
	ref: union([lr, ur]),
	argument: dr,
	context: optional(object({ arguments: record(string(), string()) }).loose())
});
const ei = A.extend({ completion: object({
	values: array(string()).max(100),
	total: optional(number().int()),
	hasMore: optional(boolean())
}).loose() }), ti = object({
	name: string(),
	description: optional(string()),
	required: optional(boolean())
}).loose(), ni = object({
	name: string(),
	title: optional(string()),
	description: optional(string()),
	arguments: optional(array(ti))
}).loose(), ri = M.extend({ prompts: array(ni) }), ii = object({
	role: union([literal(`user`), literal(`assistant`)]),
	content: union([
		an,
		on,
		er,
		tr
	])
}).loose(), ai = A.extend({
	description: optional(string()),
	messages: array(ii)
}), oi = r.extend({
	message: string(),
	requestedSchema: unknown()
}), N = oe.extend({
	method: literal(`elicitation/create`),
	params: oi
}), si = A.extend({
	action: union([
		literal(`accept`),
		literal(`decline`),
		literal(`cancel`)
	]),
	content: optional(record(string(), unknown()))
}), ci = A.extend({
	resultType: literal(`input_required`),
	inputRequests: record(string(), oe).optional(),
	requestState: string().optional()
}).refine((e) => e.inputRequests !== void 0 || e.requestState !== void 0, { message: `input_required must include inputRequests or requestState` }), li = N.extend({ params: oi.extend({
	mode: literal(`form`).optional(),
	requestedSchema: looseObject({ type: literal(`object`) })
}) }), ui = object({
	jsonrpc: literal(`2.0`),
	id: union([string(), number().int()])
}).merge(oe).strict(), di = object({
	jsonrpc: literal(`2.0`),
	id: union([string(), number().int()]),
	result: A
}).strict(), ea = object({
	jsonrpc: literal(`2.0`),
	id: optional(union([string(), number().int()])),
	error: object({
		code: number().int(),
		message: string(),
		data: optional(unknown())
	})
}).strict(), ta = object({ jsonrpc: literal(`2.0`) }).merge(object({
	method: string(),
	params: optional(r)
})).strict(), na = union([
	ui,
	ta,
	di,
	ea
]);
function P(e) {
	return na.parse(e);
}
async function F(e) {
	return P(await K$1({ text: e }));
}
const ra = `vercel.ai.error.AI_MCPClientError`, ia = Symbol.for(ra);
var I = class extends p {
	constructor({ name: e = `MCPClientError`, message: t, cause: n, data: r, code: i, statusCode: a, url: o, responseBody: s }) {
		super({
			name: e,
			message: t,
			cause: n
		}), this[ia] = !0, this.data = r, this.code = i, this.statusCode = a, this.url = o, this.responseBody = s;
	}
	static isInstance(e) {
		return p.hasMarker(e, ra);
	}
};
const R = array(unknown()).transform((e) => e.filter((e) => typeof e == `string`)).optional().catch(void 0), oa = looseObject({
	connectDomains: R,
	resourceDomains: R,
	frameDomains: R,
	baseUriDomains: R
});
looseObject({
	prefersBorder: boolean().optional().catch(void 0),
	csp: oa.optional().catch(void 0),
	permissions: record(string(), unknown()).optional().catch(void 0)
});
function ca(e) {
	var t;
	let n = function(e) {
		let t = e?.ui;
		return de$1(t) ? t : void 0;
	}(e._meta), r = n?.resourceUri ?? e._meta?.[`ui/resourceUri`], i = (t = n?.visibility, Array.isArray(t) ? t.filter((e) => e === `model` || e === `app`) : void 0);
	if (r !== void 0) {
		if (typeof r != `string` || !r.startsWith(`ui://`)) throw Error(`Invalid MCP App resource URI: ${JSON.stringify(r)}`);
	} else if (n == null) return;
	return {
		...n,
		...r == null ? {} : { resourceUri: r },
		...i == null ? {} : { visibility: i }
	};
}
function to({ name: e, title: t, description: n, inputSchema: r, annotations: i, _meta: a }, o) {
	let s = t ?? i?.title, c = ca({ _meta: a });
	return {
		description: n,
		title: s,
		metadata: {
			...o == null ? {} : { clientName: o },
			toolName: e,
			...s == null ? {} : { title: s },
			...i == null ? {} : { annotations: {
				...i.title == null ? {} : { title: i.title },
				...i.readOnlyHint == null ? {} : { readOnlyHint: i.readOnlyHint },
				...i.destructiveHint == null ? {} : { destructiveHint: i.destructiveHint },
				...i.idempotentHint == null ? {} : { idempotentHint: i.idempotentHint },
				...i.openWorldHint == null ? {} : { openWorldHint: i.openWorldHint }
			} },
			...c?.resourceUri == null ? {} : { app: {
				...c,
				mimeType: "text/html;profile=mcp-app"
			} }
		},
		inputSchema: W$1({
			...r,
			properties: r.properties ?? {},
			additionalProperties: !1
		}),
		toModelOutput: no,
		_meta: a
	};
}
function no({ output: e }) {
	if (typeof e == `string`) return {
		type: `text`,
		value: e
	};
	if (typeof e != `object` || !e) return {
		type: `json`,
		value: e ?? null
	};
	if (`isError` in e && e.isError === !0) {
		let t = function(e) {
			if (`content` in e && Array.isArray(e.content)) {
				let t = e.content;
				if (t.length > 0 && t.every((e) => e?.type === `text` && typeof e.text == `string`)) return {
					type: `error-text`,
					value: t.map((e) => e.text).join(`
`)
				};
				let n = `structuredContent` in e ? e.structuredContent : void 0;
				return {
					type: `error-json`,
					value: t.length > 0 ? t : n ?? null
				};
			}
			if (`structuredContent` in e && e.structuredContent !== void 0) return {
				type: `error-json`,
				value: e.structuredContent
			};
			if (`toolResult` in e && e.toolResult !== void 0) return {
				type: `error-json`,
				value: e.toolResult
			};
		}(e);
		if (t != null) return t;
	}
	return !(`content` in e) || !Array.isArray(e.content) ? {
		type: `json`,
		value: e
	} : {
		type: `content`,
		value: e.content.map((e) => e.type === `text` && `text` in e ? {
			type: `text`,
			text: e.text
		} : e.type === `image` && `data` in e && `mimeType` in e ? {
			type: `file`,
			mediaType: e.mimeType,
			data: {
				type: `data`,
				data: e.data
			}
		} : {
			type: `text`,
			text: JSON.stringify(e)
		})
	};
}
function ro(e) {
	let t = e.slice(6);
	if (!e.startsWith(`whsec_`) || !/^[A-Za-z0-9+/]+={0,2}$/.test(t)) throw new I({ message: `Invalid MCP event signing secret` });
	let n = ae(t);
	if (n.length < 24 || n.length > 64) throw new I({ message: `MCP event signing secrets must contain 24–64 random bytes` });
	return n;
}
const ao = union([boolean(), record(string(), unknown())]), oo = looseObject({
	name: string().min(1),
	description: string().nullish(),
	delivery: array(_enum([
		`webhook`,
		`poll`,
		`push`
	])).min(1),
	inputSchema: ao,
	payloadSchema: ao
}), so = A.extend({
	events: array(oo),
	nextCursor: string().nullish()
}), co = A.extend({
	id: string().min(1),
	refreshBefore: datetime({ offset: !0 }).nullable(),
	cursor: string().nullish().transform((e) => e ?? null),
	truncated: boolean()
});
looseObject({
	eventId: string().min(1),
	name: string().min(1),
	timestamp: datetime({ offset: !0 }),
	data: record(string(), unknown()),
	cursor: string().nullish()
});
discriminatedUnion(`type`, [looseObject({
	type: literal(`gap`),
	cursor: string()
}), looseObject({
	type: literal(`terminated`),
	error: looseObject({
		code: number().int(),
		message: string(),
		data: unknown().nullish()
	})
})]).transform((e) => e.type === `gap` ? {
	...e,
	truncated: !0
} : e);
const es = `mcp_event_subscription`;
function ts({ request: e, store: t, validateArguments: n }) {
	function r() {
		if (!t) throw new I({ message: `Configure experimental_events.store to manage direct event subscriptions` });
		return t;
	}
	async function i({ id: e, key: t }) {
		let n = r(), i = e === void 0 ? await n.get(t) : await n.getById(e);
		if (!i) throw new I({ message: `Unknown MCP event subscription: ${e ?? t}` });
		return i;
	}
	async function a(t, n) {
		let i = await e({
			request: {
				method: `events/subscribe`,
				params: {
					name: t.name,
					arguments: t.arguments,
					delivery: t.delivery,
					cursor: t.cursor,
					...t.ttlMs === void 0 ? {} : { ttlMs: t.ttlMs },
					...t.maxAgeMs === void 0 ? {} : { maxAgeMs: t.maxAgeMs }
				}
			},
			resultSchema: co,
			options: n
		});
		return await r().update(t.key, {
			id: i.id,
			refreshBefore: i.refreshBefore,
			cursor: i.cursor,
			truncated: i.truncated,
			status: `active`
		}), i;
	}
	let s = {
		list({ params: t, options: n } = {}) {
			return e({
				request: {
					method: `events/list`,
					params: t
				},
				resultSchema: so,
				options: n
			});
		},
		async subscribe({ name: e, arguments: t = {}, delivery: i, cursor: c = null, ttlMs: l, maxAgeMs: u, options: d }) {
			let f = r(), p = new URL(i.url), m = i.allowInsecureLocalhost === !0 && p.protocol === `http:` && (p.hostname === `127.0.0.1` || p.hostname === `[::1]`);
			if (p.protocol !== `https:` && !m || p.username || p.password || p.hash) throw new I({ message: `MCP event callback URLs must use HTTPS without credentials or fragments` });
			if (i.mode !== `webhook`) throw new I({ message: `Only webhook event delivery is supported` });
			if (l != null && (!Number.isSafeInteger(l) || l <= 0) || u != null && (!Number.isSafeInteger(u) || u < 0)) throw new I({ message: `Invalid MCP event subscription lifetime or replay age` });
			let h, g = /* @__PURE__ */ new Set(), _;
			do {
				let t = await s.list({
					params: { cursor: h },
					options: d
				});
				if (_ = t.events.find((t) => t.name === e)) break;
				if ((h = t.nextCursor ?? void 0) != null) {
					if (g.has(h)) throw new I({ message: `Repeated MCP events pagination cursor` });
					g.add(h);
				}
			} while (h != null);
			if (!_) throw new I({ message: `Unknown MCP event: ${e}` });
			if (!_.delivery.includes(`webhook`)) throw new I({ message: `MCP event ${e} does not support webhook delivery` });
			await n?.({
				definition: _,
				arguments: t
			});
			let v = i.secret ?? `whsec_${T$1(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(32)))}`;
			ro(v);
			let y = crypto.randomUUID();
			p.searchParams.set(es, y);
			let b = {
				key: y,
				name: e,
				arguments: structuredClone(t),
				definition: _,
				delivery: {
					mode: `webhook`,
					url: p.href,
					secret: v
				},
				cursor: c,
				truncated: !1,
				ttlMs: l,
				maxAgeMs: u,
				status: `pending`
			};
			return await f.set(b), a(b, d);
		},
		async refresh(e) {
			let t = await i(e);
			return await r().update(t.key, { status: `pending` }), a(t, e.options);
		},
		async unsubscribe(t) {
			let n = await i(t);
			await e({
				request: {
					method: `events/unsubscribe`,
					params: {
						name: n.name,
						arguments: n.arguments,
						delivery: {
							mode: `webhook`,
							url: n.delivery.url
						}
					}
				},
				resultSchema: A,
				options: t.options
			}), await r().delete(n.key);
		}
	};
	return s;
}
const ns = `2.0.122`, z = string().url().superRefine((e, t) => {
	if (!URL.canParse(e)) return t.addIssue({
		code: ZodIssueCode.custom,
		message: `URL must be parseable`,
		fatal: !0
	}), NEVER;
}).refine((e) => {
	let t = new URL(e);
	return t.protocol !== `javascript:` && t.protocol !== `data:` && t.protocol !== `vbscript:`;
}, { message: `URL cannot use javascript:, data:, or vbscript: scheme` }), rs = object({
	access_token: string(),
	id_token: string().optional(),
	token_type: string(),
	expires_in: number().optional(),
	scope: string().optional(),
	refresh_token: string().optional(),
	issuer: z.optional(),
	authorization_server: z.optional(),
	token_endpoint: z.optional()
}).strip(), is = looseObject({
	resource: string().url(),
	authorization_servers: array(z).optional(),
	jwks_uri: string().url().optional(),
	scopes_supported: array(string()).optional(),
	bearer_methods_supported: array(string()).optional(),
	resource_signing_alg_values_supported: array(string()).optional(),
	resource_name: string().optional(),
	resource_documentation: string().optional(),
	resource_policy_uri: string().url().optional(),
	resource_tos_uri: string().url().optional(),
	tls_client_certificate_bound_access_tokens: boolean().optional(),
	authorization_details_types_supported: array(string()).optional(),
	dpop_signing_alg_values_supported: array(string()).optional(),
	dpop_bound_access_tokens_required: boolean().optional()
}), as = looseObject({
	issuer: string(),
	authorization_endpoint: z,
	token_endpoint: z,
	registration_endpoint: z.optional(),
	authorization_response_iss_parameter_supported: boolean().optional(),
	client_id_metadata_document_supported: boolean().optional(),
	scopes_supported: array(string()).optional(),
	response_types_supported: array(string()),
	grant_types_supported: array(string()).optional(),
	code_challenge_methods_supported: array(string()).optional(),
	token_endpoint_auth_methods_supported: array(string()).optional(),
	token_endpoint_auth_signing_alg_values_supported: array(string()).optional()
}), os = looseObject({
	issuer: string(),
	authorization_endpoint: z,
	token_endpoint: z,
	userinfo_endpoint: z.optional(),
	jwks_uri: z,
	registration_endpoint: z.optional(),
	authorization_response_iss_parameter_supported: boolean().optional(),
	client_id_metadata_document_supported: boolean().optional(),
	scopes_supported: array(string()).optional(),
	response_types_supported: array(string()),
	grant_types_supported: array(string()).optional(),
	subject_types_supported: array(string()),
	id_token_signing_alg_values_supported: array(string()),
	claims_supported: array(string()).optional(),
	token_endpoint_auth_methods_supported: array(string()).optional()
}).merge(as.pick({ code_challenge_methods_supported: !0 })), ss = object({
	client_id: string(),
	client_secret: string().optional(),
	client_id_issued_at: number().optional(),
	client_secret_expires_at: number().optional(),
	issuer: z.optional(),
	authorization_server: z.optional(),
	token_endpoint: z.optional()
}).strip(), cs = object({
	redirect_uris: array(z),
	application_type: union([literal(`native`), literal(`web`)]).optional(),
	token_endpoint_auth_method: string().optional(),
	grant_types: array(string()).optional(),
	response_types: array(string()).optional(),
	client_name: string().optional(),
	client_uri: z.optional(),
	logo_uri: z.optional(),
	scope: string().optional(),
	contacts: array(string()).optional(),
	tos_uri: z.optional(),
	policy_uri: string().optional(),
	jwks_uri: z.optional(),
	jwks: any().optional(),
	software_id: string().optional(),
	software_version: string().optional(),
	software_statement: string().optional()
}).strip(), ls = object({
	error: string(),
	error_description: string().optional(),
	error_uri: string().optional()
}), us = cs.merge(ss), ds = `vercel.ai.error.AI_MCPClientOAuthError`, ec = Symbol.for(ds);
var S = class extends p {
	constructor({ name: e = `MCPClientOAuthError`, message: t, cause: n }) {
		super({
			name: e,
			message: t,
			cause: n
		}), this[ec] = !0;
	}
	static isInstance(e) {
		return p.hasMarker(e, ds);
	}
}, V = class extends S {
	static {
		this.errorCode = `server_error`;
	}
}, tc = class extends S {
	static {
		this.errorCode = `invalid_client`;
	}
}, nc = class extends S {
	static {
		this.errorCode = `invalid_grant`;
	}
}, rc = class extends S {
	static {
		this.errorCode = `unauthorized_client`;
	}
};
const ic = `vercel.ai.error.AI_AuthorizationServerMismatchError`, ac = Symbol.for(ic);
var H = class extends S {
	static {
		this.errorCode = `authorization_server_mismatch`;
	}
	constructor({ message: e, cause: t }) {
		super({
			name: `AuthorizationServerMismatchError`,
			message: e,
			cause: t
		}), this[ac] = !0;
	}
	static isInstance(e) {
		return p.hasMarker(e, ic);
	}
};
const oc = {
	[V.errorCode]: V,
	[tc.errorCode]: tc,
	[nc.errorCode]: nc,
	[rc.errorCode]: rc
};
function sc(e) {
	let t = e.href;
	return e.pathname === `/` && t.endsWith(`/`) ? t.slice(0, -1) : t;
}
function cc({ requestedResource: e, configuredResource: t }) {
	let n = new URL(typeof e == `string` ? e : e.href), r = new URL(typeof t == `string` ? t : t.href);
	if (n.origin !== r.origin || n.pathname.length < r.pathname.length) return !1;
	let i = n.pathname.endsWith(`/`) ? n.pathname : n.pathname + `/`, a = r.pathname.endsWith(`/`) ? r.pathname : r.pathname + `/`;
	return i.startsWith(a);
}
var U = class extends Error {
	constructor(e = `Unauthorized`) {
		super(e), this.name = `UnauthorizedError`;
	}
};
function W(e) {
	return new URL(e).href;
}
function G(e) {
	let t = e.toLowerCase(), n = t.length;
	for (; n > 0 && t[n - 1] === `.`;) n--;
	let r = t.slice(0, n);
	return r === `localhost` || r.endsWith(`.localhost`) || r === `127.0.0.1` || r === `[::1]` || r === `::1`;
}
function K(e, { allowLoopback: t = !1 } = {}) {
	if (!t || e.protocol !== `http:` && e.protocol !== `https:` || !G(e.hostname)) try {
		F$1(e.href);
	} catch (t) {
		throw new S({
			message: `OAuth endpoint URL is not allowed: ${e.href}`,
			cause: t
		});
	}
}
function lc(e) {
	let t = new URL(e);
	return G(t.hostname) ? t.origin : void 0;
}
function uc({ callbackIssuer: e, expectedIssuer: t }) {
	if (e != null && e !== t) throw new S({ message: `OAuth authorization response issuer ${e} does not match expected issuer ${t}` });
}
function dc(e, t) {
	return {
		...e,
		issuer: t.issuer,
		authorization_server: t.authorizationServerUrl,
		token_endpoint: t.tokenEndpoint
	};
}
function el(e, t) {
	return {
		...e,
		issuer: t.issuer,
		authorization_server: t.authorizationServerUrl,
		token_endpoint: t.tokenEndpoint
	};
}
function q(e) {
	if (e?.authorization_server && e.token_endpoint) return {
		issuer: e.issuer,
		authorizationServerUrl: W(e.authorization_server),
		tokenEndpoint: W(e.token_endpoint)
	};
}
async function J({ provider: e, clientInformation: t, tokens: n }) {
	let r = q(n);
	if (r) return r;
	let i = await e.authorizationServerInformation?.();
	return i ? {
		issuer: i.issuer,
		authorizationServerUrl: W(i.authorizationServerUrl),
		tokenEndpoint: W(i.tokenEndpoint)
	} : q(t);
}
async function tl({ provider: e, clientInformation: t, authorizationServerInformation: n }) {
	return e.saveAuthorizationServerInformation ? (await e.saveAuthorizationServerInformation(n), !0) : e.saveClientInformation ? (await e.saveClientInformation(el(t, n)), !0) : !1;
}
function Y({ storedAuthorizationServerInformation: e, currentAuthorizationServerInformation: t }) {
	if (e.issuer != null && t.issuer != null && e.issuer !== t.issuer || e.authorizationServerUrl !== t.authorizationServerUrl || e.tokenEndpoint !== t.tokenEndpoint) throw new H({ message: `OAuth authorization server metadata does not match the metadata that issued the stored credentials` });
}
function X(e) {
	let t = e.headers.get(`www-authenticate`) ?? e.headers.get(`WWW-Authenticate`);
	if (!t) return {};
	let [n, r] = t.split(` `);
	if (n.toLowerCase() !== `bearer` || !r) return {};
	let i = t.match(/(?:^|[,\s])resource_metadata="([^"]*)"/i), a = t.match(/(?:^|[,\s])scope="([^"]*)"/i)?.[1], o;
	try {
		o = i ? new URL(i[1]) : void 0;
	} catch {}
	return {
		resourceMetadataUrl: o,
		scope: a
	};
}
function nl({ scope: e, resourceMetadata: t, clientMetadata: n }) {
	return e || t?.scopes_supported?.join(` `) || n.scope;
}
function rl(e, t = ``, n = {}) {
	return t.endsWith(`/`) && (t = t.slice(0, -1)), n.prependPathname ? `${t}/.well-known/${e}` : `/.well-known/${e}${t}`;
}
async function il(e, t, n = fetch, r) {
	try {
		return await ei$1({
			url: e.href,
			fetch: async (e, i) => lr$1({
				url: e,
				init: {
					...i,
					headers: new Headers(i?.headers).has(`MCP-Protocol-Version`) ? t : void 0
				},
				fetch: n,
				trustedOrigin: r,
				redirect: `manual`,
				requireDnsValidation: !0
			}),
			headers: t,
			trustedOrigin: r,
			untrustedFirstHopHeaders: [`mcp-protocol-version`]
		});
	} catch (i) {
		if (i instanceof TypeError) return t ? il(e, void 0, n, r) : void 0;
		throw i;
	}
}
async function al(e, t, n = fetch, r) {
	return await il(e, { "MCP-Protocol-Version": t }, n, r);
}
async function ol(e, t, n, r) {
	let i = new URL(e), a = r?.protocolVersion ?? `2026-07-28`, o;
	if (r?.metadataUrl) o = new URL(r.metadataUrl);
	else {
		let e = rl(t, i.pathname);
		o = new URL(e, r?.metadataServerUrl ?? i), o.search = i.search;
	}
	let s = await al(o, a, n, r?.trustedOrigin);
	return !r?.metadataUrl && function(e, t) {
		return !e || e.status >= 400 && e.status < 500 && t !== `/`;
	}(s, i.pathname) && (s = await al(new URL(`/.well-known/${t}`, i), a, n, r?.trustedOrigin)), s;
}
async function Z(e) {
	return B(await e.text());
}
async function sl(e, t, n = fetch) {
	let r = await ol(e, `oauth-protected-resource`, n, {
		protocolVersion: t?.protocolVersion,
		metadataUrl: t?.resourceMetadataUrl,
		trustedOrigin: new URL(e).origin
	});
	if (!r || r.status === 404) throw Error(`Resource server does not implement OAuth 2.0 Protected Resource Metadata.`);
	if (!r.ok) throw Error(`HTTP ${r.status} trying to load well-known OAuth protected resource metadata.`);
	return is.parse(await Z(r));
}
function cl(e, t) {
	if (!(e.issuer === t || t === new URL(t).origin && e.issuer === `${t}/`)) throw new S({ message: `OAuth authorization server metadata issuer ${e.issuer} does not match expected issuer ${t}` });
}
async function ll(e, { fetchFn: t = fetch, protocolVersion: n = O, trustedOrigin: r } = {}) {
	let i = { "MCP-Protocol-Version": n }, a = new URL(e).origin, o = function(e) {
		let t = typeof e == `string` ? new URL(e) : e, n = t.pathname !== `/`, r = t.origin, i = [];
		if (!n) return i.push({
			url: new URL(`/.well-known/oauth-authorization-server`, t.origin),
			type: `oauth`,
			expectedIssuer: r
		}), i.push({
			url: new URL(`/.well-known/openid-configuration`, t.origin),
			type: `oidc`,
			expectedIssuer: r
		}), i;
		let a = t.pathname;
		a.endsWith(`/`) && (a = a.slice(0, -1));
		let o = `${t.origin}${a}`;
		i.push({
			url: new URL(`/.well-known/oauth-authorization-server${a}`, t.origin),
			type: `oauth`,
			expectedIssuer: o
		}), i.push({
			url: new URL(`/.well-known/oauth-authorization-server`, t.origin),
			type: `oauth`,
			expectedIssuer: r
		}), i.push({
			url: new URL(`/.well-known/openid-configuration${a}`, t.origin),
			type: `oidc`,
			expectedIssuer: o
		});
		let s = new URL(t.origin);
		return s.pathname = `${a}/.well-known/openid-configuration`, i.push({
			url: s,
			type: `oidc`,
			expectedIssuer: o
		}), i;
	}(e);
	if (o.some(({ url: e }) => e.origin !== a)) throw new S({ message: `OAuth discovery URL changed authorization-server origin` });
	for (let { url: e, type: n, expectedIssuer: a } of o) {
		let o = await il(e, i, t, r);
		if (o) {
			if (!o.ok) {
				if (o.status >= 400 && o.status < 500) continue;
				throw Error(`HTTP ${o.status} trying to load ${n === `oauth` ? `OAuth` : `OpenID provider`} metadata from ${e}`);
			}
			if (n === `oauth`) {
				let e = as.parse(await Z(o));
				return cl(e, a), e;
			}
			{
				let t = os.parse(await Z(o));
				if (cl(t, a), !t.code_challenge_methods_supported?.includes(`S256`)) throw Error(`Incompatible OIDC provider at ${e}: does not support S256 code challenge method required by MCP specification`);
				return t;
			}
		}
	}
}
async function ul(e, { metadata: t, clientInformation: n, redirectUrl: r, scope: i, state: a, resource: o }) {
	let s = `code`, c = `S256`, l;
	if (t) {
		if (l = new URL(t.authorization_endpoint), !t.response_types_supported.includes(s)) throw Error(`Incompatible auth server: does not support response type ${s}`);
		if (!t.code_challenge_methods_supported || !t.code_challenge_methods_supported.includes(c)) throw Error(`Incompatible auth server: does not support code challenge method ${c}`);
	} else l = new URL(`/authorize`, e);
	let u = await te(), d = u.code_verifier, f = u.code_challenge;
	return l.searchParams.set(`response_type`, s), l.searchParams.set(`client_id`, n.client_id), l.searchParams.set(`code_challenge`, f), l.searchParams.set(`code_challenge_method`, c), l.searchParams.set(`redirect_uri`, String(r)), a && l.searchParams.set(`state`, a), i && l.searchParams.set(`scope`, i), i?.includes(`offline_access`) && l.searchParams.append(`prompt`, `consent`), o && l.searchParams.set(`resource`, sc(o)), {
		authorizationUrl: l,
		codeVerifier: d
	};
}
function dl(e, t) {
	let n = e.client_secret !== void 0;
	return t.length === 0 ? n ? `client_secret_post` : `none` : n && t.includes(`client_secret_basic`) ? `client_secret_basic` : n && t.includes(`client_secret_post`) ? `client_secret_post` : t.includes(`none`) ? `none` : n ? `client_secret_post` : `none`;
}
function eu(e, t, n, r) {
	let { client_id: i, client_secret: a } = t;
	switch (e) {
		case `client_secret_basic`:
			tu(i, a, n);
			return;
		case `client_secret_post`:
			nu(i, a, r);
			return;
		case `none`:
			ru(i, r);
			return;
		default: throw Error(`Unsupported client authentication method: ${e}`);
	}
}
function tu(e, t, n) {
	if (!t) throw Error(`client_secret_basic authentication requires a client_secret`);
	let r = btoa(`${e}:${t}`);
	n.set(`Authorization`, `Basic ${r}`);
}
function nu(e, t, n) {
	n.set(`client_id`, e), t && n.set(`client_secret`, t);
}
function ru(e, t) {
	t.set(`client_id`, e);
}
async function iu(e) {
	let t = e instanceof Response ? e.status : void 0, n = e instanceof Response ? await e.text() : e;
	try {
		let { error: e, error_description: t, error_uri: r } = ls.parse(await K$1({ text: n }));
		return new (oc[e] || V)({
			message: t || ``,
			cause: r
		});
	} catch (e) {
		return new V({ message: `${t ? `HTTP ${t}: ` : ``}Invalid OAuth error response: ${e}. Raw body: ${n}` });
	}
}
async function au(e, { metadata: t, clientInformation: n, authorizationCode: r, codeVerifier: i, redirectUri: a, resource: o, addClientAuthentication: s, fetchFn: l, trustedOrigin: u = lc(e) }) {
	let d = `authorization_code`, f = t?.token_endpoint ? new URL(t.token_endpoint) : new URL(`/token`, e);
	if (K(f, { allowLoopback: f.origin === u }), t?.grant_types_supported && !t.grant_types_supported.includes(d)) throw Error(`Incompatible auth server: does not support grant type ${d}`);
	let p = new Headers({
		"Content-Type": `application/x-www-form-urlencoded`,
		Accept: `application/json`
	}), m = new URLSearchParams({
		grant_type: d,
		code: r,
		code_verifier: i,
		redirect_uri: String(a)
	});
	s ? await s(p, m, e, t) : eu(dl(n, t?.token_endpoint_auth_methods_supported ?? []), n, p, m), o && m.set(`resource`, sc(o));
	let h = await lr$1({
		url: f,
		init: {
			method: `POST`,
			headers: p,
			body: m
		},
		fetch: l,
		trustedOrigin: u,
		requireDnsValidation: !0
	});
	if (!h.ok) throw await iu(h);
	return rs.parse(await Z(h));
}
async function ou(e, { metadata: t, clientInformation: n, refreshToken: r, resource: i, addClientAuthentication: a, fetchFn: o, trustedOrigin: s = lc(e) }) {
	let l = `refresh_token`, u;
	if (t) {
		if (u = new URL(t.token_endpoint), t.grant_types_supported && !t.grant_types_supported.includes(l)) throw Error(`Incompatible auth server: does not support grant type ${l}`);
	} else u = new URL(`/token`, e);
	K(u, { allowLoopback: u.origin === s });
	let d = new Headers({
		"Content-Type": `application/x-www-form-urlencoded`,
		Accept: `application/json`
	}), f = new URLSearchParams({
		grant_type: l,
		refresh_token: r
	});
	a ? await a(d, f, e, t) : eu(dl(n, t?.token_endpoint_auth_methods_supported ?? []), n, d, f), i && f.set(`resource`, sc(i));
	let p = await lr$1({
		url: u,
		init: {
			method: `POST`,
			headers: d,
			body: f
		},
		fetch: o,
		trustedOrigin: s,
		requireDnsValidation: !0
	});
	if (!p.ok) throw await iu(p);
	return rs.parse({
		refresh_token: r,
		...await Z(p)
	});
}
async function su(e, { metadata: t, clientMetadata: n, fetchFn: r, trustedOrigin: i = lc(e) }) {
	let a;
	if (t) {
		if (!t.registration_endpoint) throw Error(`Incompatible auth server: does not support dynamic client registration`);
		a = new URL(t.registration_endpoint);
	} else a = new URL(`/register`, e);
	K(a, { allowLoopback: a.origin === i });
	let o = n.application_type ?? (n.redirect_uris.every((e) => {
		let t = new URL(e);
		return (t.protocol === `http:` || t.protocol === `https:`) && G(t.hostname) || t.protocol !== `http:` && t.protocol !== `https:`;
	}) ? `native` : `web`), s = await lr$1({
		url: a,
		init: {
			method: `POST`,
			headers: { "Content-Type": `application/json` },
			body: JSON.stringify({
				...n,
				application_type: o
			})
		},
		fetch: r,
		trustedOrigin: i,
		requireDnsValidation: !0
	});
	if (!s.ok) throw await iu(s);
	return us.parse(await Z(s));
}
async function cu(e, t) {
	let n = {};
	try {
		return await uu(e, t, n);
	} catch (r) {
		if (r instanceof tc || r instanceof rc) {
			if (t.authorizationCode !== void 0 || !await e.isClientInformationDynamicallyRegistered?.()) throw r;
			return await e.invalidateCredentials?.(`all`), await uu(e, t);
		}
		if (r instanceof nc && n.tokens) {
			let r = q(n.tokens);
			return await e.invalidateCredentials?.(`tokens`, { tokens: n.tokens }), await uu(e, t, void 0, r);
		}
		throw r;
	}
}
async function lu(e, t, n) {
	var r = new URL(typeof e == `string` ? e : e.href);
	let i = (r.hash = ``, r);
	if (t.validateResourceURL) return await t.validateResourceURL(i, n?.resource) ?? i;
	if (!n) return i;
	if (!cc({
		requestedResource: i,
		configuredResource: n.resource
	})) throw Error(`Protected resource ${n.resource} does not match expected ${i} (or origin)`);
	return new URL(n.resource);
}
async function uu(e, { serverUrl: t, authorizationCode: n, callbackState: r, callbackIssuer: i, scope: a, resourceMetadataUrl: o, fetchFn: s }, c, l) {
	let u, d, f, p;
	(function(e, t) {
		if (!t) return;
		let n = new URL(e).origin;
		if (t.origin !== n) throw new S({ message: `OAuth protected resource metadata URL ${t.href} must have the same origin as the MCP server URL ${n}` });
	})(t, o);
	try {
		(u = await sl(t, { resourceMetadataUrl: o }, s)).authorization_servers && u.authorization_servers.length > 0 && (d = u.authorization_servers[0]);
	} catch {}
	n !== void 0 && (f = await Promise.resolve(e.clientInformation())) && (p = await J({
		provider: e,
		clientInformation: f
	})), d ||= p?.authorizationServerUrl ?? t;
	let m = new URL(t), h = new URL(d), g = m.origin, _ = h.origin, v = _ === g || G(m.hostname) && G(h.hostname) ? _ : void 0;
	v || K(new URL(d));
	let y = await lu(t, e, u);
	await e.validateAuthorizationServerURL?.(t, d);
	let b = await ll(d, {
		fetchFn: s,
		trustedOrigin: v
	}), x = function(e, t) {
		return {
			issuer: t?.issuer ?? String(e),
			authorizationServerUrl: W(e),
			tokenEndpoint: W(t?.token_endpoint ? new URL(t.token_endpoint) : new URL(`/token`, e))
		};
	}(d, b);
	l && Y({
		storedAuthorizationServerInformation: l,
		currentAuthorizationServerInformation: x
	});
	let B = e.clientMetadata, C = nl({
		scope: a,
		resourceMetadata: u,
		clientMetadata: B
	});
	n === void 0 && (f = await Promise.resolve(e.clientInformation()));
	let w = n === void 0 ? await e.tokens() : void 0;
	if (f) {
		if (f.issuer != null && f.issuer !== x.issuer) throw new H({ message: `OAuth authorization server does not match the issuer of the client credentials` });
		let t = q(f);
		t && Y({
			storedAuthorizationServerInformation: t,
			currentAuthorizationServerInformation: x
		});
		let n = p ?? await J({
			provider: e,
			clientInformation: f,
			tokens: w
		}) ?? l;
		if (n && Y({
			storedAuthorizationServerInformation: n,
			currentAuthorizationServerInformation: x
		}), (f.client_secret != null || e.addClientAuthentication) && f.issuer == null && !n) throw new H({ message: `OAuth client credentials must be bound to an authorization server: configure their issuer or store authorization server information` });
	}
	let T = w?.refresh_token ? await J({
		provider: e,
		clientInformation: f,
		tokens: w
	}) : void 0;
	if (w?.refresh_token) {
		if (T) Y({
			storedAuthorizationServerInformation: T,
			currentAuthorizationServerInformation: x
		});
		else if (await e.invalidateCredentials?.(`tokens`, { tokens: { ...w } }), (await e.tokens())?.refresh_token) throw new S({ message: `Stored OAuth tokens without an authorization server binding must be cleared before starting authorization` });
	}
	if (!f) {
		if (n !== void 0) throw Error(`Existing OAuth client information is required when exchanging an authorization code`);
		if (!e.saveClientInformation) throw Error(`OAuth client information must be saveable for dynamic registration`);
		f = el(await su(d, {
			metadata: b,
			clientMetadata: {
				...B,
				scope: C
			},
			fetchFn: s,
			trustedOrigin: v
		}), x), await e.saveClientInformation(f);
	}
	if (n !== void 0) {
		if (e.storedState) {
			let t = await e.storedState();
			if (t !== void 0 && t !== r) throw Error(`OAuth state parameter mismatch - possible CSRF attack`);
		}
		let t = p ?? await J({
			provider: e,
			clientInformation: f
		});
		if (!t) throw new S({ message: `Stored OAuth authorization server metadata is required when exchanging an authorization code` });
		uc({
			callbackIssuer: i,
			expectedIssuer: t.issuer ?? b?.issuer ?? String(d)
		}), Y({
			storedAuthorizationServerInformation: t,
			currentAuthorizationServerInformation: x
		});
		let a = await e.codeVerifier(), o = await au(d, {
			metadata: b,
			clientInformation: f,
			authorizationCode: n,
			codeVerifier: a,
			redirectUri: e.redirectUrl,
			resource: y,
			addClientAuthentication: e.addClientAuthentication,
			fetchFn: s,
			trustedOrigin: v
		});
		return await e.saveTokens(dc(o, x)), `AUTHORIZED`;
	}
	if (w?.refresh_token && T) try {
		c && (c.tokens = { ...w });
		let t = await ou(d, {
			metadata: b,
			clientInformation: f,
			refreshToken: w.refresh_token,
			resource: y,
			addClientAuthentication: e.addClientAuthentication,
			fetchFn: s,
			trustedOrigin: v
		});
		return await e.saveTokens(dc(t, x)), `AUTHORIZED`;
	} catch (e) {
		if (!(!(e instanceof S) || e instanceof V)) throw e;
	}
	let E = e.state ? await e.state() : void 0;
	E && e.saveState && await e.saveState(E);
	let { authorizationUrl: D, codeVerifier: ee } = await ul(d, {
		metadata: b,
		clientInformation: f,
		state: E,
		redirectUrl: e.redirectUrl,
		scope: C,
		resource: y
	});
	if (!await tl({
		provider: e,
		clientInformation: f,
		authorizationServerInformation: x
	})) throw new S({ message: `OAuth authorization server metadata must be saveable before starting authorization` });
	return await e.saveCodeVerifier(ee), await e.redirectToAuthorization(D), `REDIRECT`;
}
function du(e) {
	return e === void 0 || e === `message`;
}
var ed = class {
	constructor({ url: e, headers: t, authProvider: n, redirect: r = `error`, fetch: i }) {
		this.sendsCancellationNotification = !0, this.connected = !1, this.url = new URL(e), this.headers = t, this.authProvider = n, this.redirectMode = r, this.fetchFn = i ?? globalThis.fetch.bind(globalThis), this.customFetch = i;
	}
	setProtocolVersion(e) {
		this.protocolVersion = e;
	}
	async commonHeaders(e) {
		let t = {
			...this.headers,
			...e,
			"mcp-protocol-version": this.protocolVersion ?? `2025-11-25`
		};
		if (this.authProvider) {
			let e = await this.authProvider.tokens();
			e?.access_token && (t.Authorization = `Bearer ${e.access_token}`);
		}
		return j$1(t, `ai-sdk/${ns}`, D$1());
	}
	authorizeOnce(e, t) {
		return this.authProvider ? (this.authPromise ||= cu(this.authProvider, {
			serverUrl: this.url,
			resourceMetadataUrl: e,
			scope: t,
			fetchFn: this.customFetch
		}).finally(() => {
			this.authPromise = void 0;
		}), this.authPromise) : Promise.resolve(`REDIRECT`);
	}
	async accessTokenChanged(e) {
		let t = (await this.authProvider?.tokens())?.access_token;
		return t != null && e !== `Bearer ${t}`;
	}
	async start() {
		return new Promise((e, t) => {
			if (this.connected) return e();
			this.abortController = new AbortController();
			let n = async (r = !1) => {
				try {
					let i = await this.commonHeaders({ Accept: `text/event-stream` }), a = await this.fetchFn(this.url.href, {
						headers: i,
						signal: this.abortController?.signal,
						redirect: this.redirectMode
					});
					if (a.status === 401 && this.authProvider && !r) {
						let { resourceMetadataUrl: e, scope: r } = X(a);
						this.resourceMetadataUrl = e;
						try {
							if (await this.authorizeOnce(this.resourceMetadataUrl, r) !== `AUTHORIZED`) {
								let e = new U();
								return this.onerror?.(e), t(e);
							}
						} catch (e) {
							return this.onerror?.(e), t(e);
						}
						return n(!0);
					}
					if (!a.ok || !a.body) {
						let e = await a.text().catch(() => null), n = `MCP SSE Transport Error: ${a.status} ${a.statusText}${e ? `: ${e}` : ``}`;
						a.status === 405 && (n += ". This server does not support SSE transport. Try using `http` transport instead");
						let r = new I({
							message: n,
							statusCode: a.status,
							url: this.url.href,
							responseBody: e ?? void 0
						});
						return this.onerror?.(r), t(r);
					}
					let o = a.body.pipeThrough(new TextDecoderStream()).pipeThrough(new cc$1()).getReader(), s = async () => {
						try {
							for (;;) {
								let { done: t, value: n } = await o.read();
								if (t) {
									if (this.abortController?.signal.aborted) return;
									throw this.connected ? (this.connected = !1, new I({ message: `MCP SSE Transport Error: Connection closed unexpectedly` })) : new I({ message: `MCP SSE Transport Error: Connection closed before endpoint event was received` });
								}
								let { event: r, data: i } = n;
								if (r === `endpoint`) {
									if (this.endpoint) continue;
									let t = new URL(i, this.url);
									if (t.origin !== this.url.origin) throw this.connected = !1, this.endpoint = void 0, this.sseConnection?.close(), this.abortController?.abort(), new I({ message: `MCP SSE Transport Error: Endpoint origin does not match connection origin: ${t.origin}` });
									this.endpoint = t, this.connected = !0, e();
								} else if (du(r)) try {
									let e = await F(i);
									this.onmessage?.(e);
								} catch (e) {
									let t = new I({
										message: `MCP SSE Transport Error: Failed to parse message`,
										cause: e
									});
									this.onerror?.(t);
								}
							}
						} catch (e) {
							if (e instanceof Error && e.name === `AbortError`) return;
							this.onerror?.(e), t(e);
						}
					};
					this.sseConnection = { close: () => o.cancel() }, s();
				} catch (e) {
					if (e instanceof Error && e.name === `AbortError`) return;
					this.onerror?.(e), t(e);
				}
			};
			n();
		});
	}
	async close() {
		this.connected = !1, this.endpoint = void 0, this.sseConnection?.close(), this.abortController?.abort(), this.onclose?.();
	}
	async send(e, t) {
		if (t?.signal?.throwIfAborted(), !this.endpoint || !this.connected) throw new I({ message: `MCP SSE Transport Error: Not connected` });
		let n = this.endpoint, r = this.abortController?.signal, i = t?.signal == null ? r : r == null ? t.signal : AbortSignal.any([r, t.signal]), a = async (r = !1) => {
			try {
				let t = await this.commonHeaders({ "Content-Type": `application/json` }), o = {
					method: `POST`,
					headers: t,
					body: JSON.stringify(e),
					signal: i,
					redirect: this.redirectMode
				}, s = await this.fetchFn(n.href, o);
				if (s.status === 401 && this.authProvider && !r) {
					if (await this.accessTokenChanged(new Headers(t).get(`authorization`) ?? void 0)) return a(!0);
					let { resourceMetadataUrl: e, scope: n } = X(s);
					if (this.resourceMetadataUrl = e, await this.authorizeOnce(this.resourceMetadataUrl, n) !== `AUTHORIZED`) throw new U();
					return a(!0);
				}
				if (!s.ok) {
					let e = await s.text().catch(() => null);
					throw new I({
						message: `MCP SSE Transport Error: POSTing to endpoint (HTTP ${s.status}): ${e}`,
						statusCode: s.status,
						url: n.href,
						responseBody: e ?? void 0
					});
				}
			} catch (e) {
				throw t?.signal?.aborted || this.onerror?.(e), e;
			}
		};
		await a();
	}
};
const td = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/, nd = /^=\?base64\?.*\?=$/;
function rd(e) {
	return [...e].every((e) => {
		let t = e.charCodeAt(0);
		return t === 9 || t >= 32 && t <= 126;
	}) && e.trim() === e && !nd.test(e) ? e : `=?base64?${T$1(new TextEncoder().encode(e))}?=`;
}
function id(e, t) {
	let n = e;
	for (let e of t) {
		if (!li$1(n)) return;
		n = n[e];
	}
	return n;
}
function ad({ bindings: e, args: t }) {
	let n = {};
	for (let r of e) {
		let e = id(t, r.path);
		if (e != null) {
			if (r.valueType === `string` && typeof e != `string` || r.valueType === `boolean` && typeof e != `boolean` || r.valueType === `integer` && !Number.isSafeInteger(e)) throw TypeError(`Tool argument "${r.path.join(`.`)}" does not match its x-mcp-header type`);
			n[`Mcp-Param-${r.headerName}`] = rd(String(e));
		}
	}
	return n;
}
const od = /* @__PURE__ */ new Set([
	`tools/call`,
	`prompts/get`,
	`events/subscribe`,
	`events/unsubscribe`,
	`events/poll`,
	`events/stream`
]);
function sd(e) {
	return e === void 0 || e === `message`;
}
var cd = class {
	get dropsAbortedResponses() {
		return this.isModernProtocol();
	}
	constructor({ url: e, headers: t, authProvider: n, redirect: r = `error`, initialSessionId: i, initialProtocolVersion: a, onSessionIdChange: o, onSessionExpired: s, terminateSessionOnClose: c = !0, fetch: l }) {
		this.supportsProtocolVersionDiscovery = !0, this.waitsForProtocolVersionDiscovery = !0, this.supportsMcpToolParameterHeaders = !0, this.inboundReconnectAttempts = 0, this.reconnectionOptions = {
			initialReconnectionDelay: 1e3,
			maxReconnectionDelay: 3e4,
			reconnectionDelayGrowFactor: 1.5,
			maxRetries: 2
		}, this.url = new URL(e), this.headers = t, this.authProvider = n, this.redirectMode = r, this.sessionId = i, this.protocolVersion = a ?? `2025-11-25`, this.onSessionIdChange = o, this.onSessionExpired = s, this.terminateSessionOnClose = c, this.fetchFn = l ?? globalThis.fetch.bind(globalThis), this.customFetch = l;
	}
	setProtocolVersion(e) {
		this.protocolVersion = e, this.abortController && (this.isModernProtocol() ? (this.inboundSseConnection?.close(), this.inboundSseConnection = void 0) : this.sessionId && this.startInboundSse());
	}
	isModernProtocol() {
		return (this.protocolVersion ?? `2026-07-28`) === O;
	}
	async commonHeaders({ base: e, includeSessionId: t = !0 }) {
		let n = {
			...this.headers,
			...e,
			"mcp-protocol-version": this.protocolVersion ?? `2025-11-25`
		};
		if (!this.isModernProtocol() && t && this.sessionId && (n[`mcp-session-id`] = this.sessionId), this.authProvider) {
			let e = await this.authProvider.tokens();
			e?.access_token && (n.Authorization = `Bearer ${e.access_token}`);
		}
		return j$1(n, `ai-sdk/${ns}`, D$1());
	}
	setSessionId(e) {
		this.sessionId !== e && (this.sessionId = e, this.onSessionIdChange?.(e));
	}
	applySessionIdFromResponse(e) {
		if (this.isModernProtocol()) return;
		let t = e.headers.get(`mcp-session-id`);
		t && this.setSessionId(t);
	}
	expireSessionId(e) {
		this.sessionId === e && this.setSessionId(void 0), this.onSessionExpired?.(e);
	}
	authorizeOnce(e, t) {
		return this.authProvider ? (this.authPromise ||= cu(this.authProvider, {
			serverUrl: this.url,
			resourceMetadataUrl: e,
			scope: t,
			fetchFn: this.customFetch
		}).finally(() => {
			this.authPromise = void 0;
		}), this.authPromise) : Promise.resolve(`REDIRECT`);
	}
	async start() {
		if (this.abortController) throw new I({ message: `MCP HTTP Transport Error: Transport already started. Note: client.connect() calls start() automatically.` });
		this.abortController = new AbortController(), this.protocolVersion != null && this.protocolVersion !== `2026-07-28` && this.startInboundSse();
	}
	async close(e) {
		this.inboundSseConnection?.close(), this.abortController?.abort();
		try {
			if (!this.isModernProtocol() && this.sessionId && this.terminateSessionOnClose && this.abortController) {
				e?.signal?.throwIfAborted();
				let t = await this.commonHeaders({ base: {} });
				e?.signal?.throwIfAborted();
				let n = new AbortController(), r = setTimeout(() => n.abort(), 5e3);
				await this.fetchFn(this.url.href, {
					method: `DELETE`,
					headers: t,
					signal: e?.signal ?? n.signal,
					redirect: this.redirectMode
				}).catch(() => void 0).finally(() => clearTimeout(r));
			}
		} catch {}
		this.onclose?.();
	}
	async send(e, t) {
		t?.signal?.throwIfAborted();
		let n = this.abortController?.signal, r = t?.signal == null ? n : n == null ? t.signal : AbortSignal.any([n, t.signal]), i = async (n = !1) => {
			try {
				let a = `method` in e && e.method === `initialize`, o = a ? void 0 : this.sessionId, s = {
					method: `POST`,
					headers: await this.commonHeaders({
						base: {
							"Content-Type": `application/json`,
							Accept: `application/json, text/event-stream`,
							...this.isModernProtocol() ? t?.headers : {},
							...this.isModernProtocol() && `method` in e && `id` in e ? this.getStandardRequestHeaders(e) : {}
						},
						includeSessionId: !a
					}),
					body: JSON.stringify(e),
					signal: r,
					redirect: this.redirectMode
				}, c = await this.fetchFn(this.url.href, s);
				if (this.applySessionIdFromResponse(c), c.status === 401 && this.authProvider && !n) {
					let { resourceMetadataUrl: e, scope: t } = X(c);
					this.resourceMetadataUrl = e;
					try {
						if (await this.authorizeOnce(this.resourceMetadataUrl, t) !== `AUTHORIZED`) throw new U();
					} catch (e) {
						throw this.onerror?.(e), e;
					}
					return i(!0);
				}
				if (c.status === 202) {
					!this.isModernProtocol() && !this.inboundSseConnection && this.startInboundSse();
					return;
				}
				if (!c.ok) {
					let t = await c.text().catch(() => null);
					if (`id` in e && t != null) {
						let e = await F(t).catch(() => void 0);
						if (e != null && `error` in e) return new I({
							message: e.error.message,
							code: e.error.code,
							data: e.error.data,
							cause: e.error,
							statusCode: c.status,
							url: this.url.href,
							responseBody: t
						});
					}
					let n = `MCP HTTP Transport Error: POSTing to endpoint (HTTP ${c.status}): ${t}`;
					c.status === 404 && (!this.isModernProtocol() && o ? (this.expireSessionId(o), n += ". The MCP session expired. Create a new client without `initialSessionId` to start a fresh session") : this.isModernProtocol() || (n += ". This server does not support HTTP transport. Try using `sse` transport instead"));
					let r = new I({
						message: n,
						statusCode: c.status,
						url: this.url.href,
						responseBody: t ?? void 0
					});
					throw this.onerror?.(r), r;
				}
				if (!(`id` in e)) return;
				let u = c.headers.get(`content-type`) || ``;
				if (u.includes(`application/json`)) {
					let e = await K$1({ text: await c.text() });
					if (r?.aborted) return;
					let t = Array.isArray(e) ? e.map((e) => P(e)) : [P(e)];
					for (let e of t) {
						if (r?.aborted) return;
						this.onmessage?.(e);
					}
					return;
				}
				if (u.includes(`text/event-stream`)) {
					if (!c.body) {
						let e = new I({
							message: `MCP HTTP Transport Error: text/event-stream response without body`,
							statusCode: c.status,
							url: this.url.href
						});
						throw this.onerror?.(e), e;
					}
					let t = c.body.pipeThrough(new TextDecoderStream()).pipeThrough(new cc$1()).getReader(), n = `method` in e ? e.id : void 0, i = !1;
					(async () => {
						let e = () => {
							t.cancel().catch(() => {});
						};
						r?.aborted ? e() : r?.addEventListener(`abort`, e, { once: !0 });
						try {
							for (;;) {
								if (r?.aborted) return;
								let { done: e, value: a } = await t.read();
								if (e) return;
								let { event: o, data: s } = a;
								if (sd(o)) try {
									let e = await F(s);
									if (r?.aborted) return;
									if ((`result` in e || `error` in e) && e.id === n && (i = !0), this.onmessage?.(e), i) {
										await t.cancel().catch(() => {});
										return;
									}
								} catch (e) {
									let t = new I({
										message: `MCP HTTP Transport Error: Failed to parse message`,
										cause: e
									});
									this.onerror?.(t);
								}
							}
						} catch (e) {
							if (r?.aborted || e instanceof Error && e.name === `AbortError`) return;
							this.onerror?.(e);
						} finally {
							r?.removeEventListener(`abort`, e), t.releaseLock(), n !== void 0 && !i && !r?.aborted && this.onmessage?.({
								jsonrpc: `2.0`,
								id: n,
								error: {
									code: -32e3,
									message: `MCP HTTP Transport Error: SSE stream ended before the response for request ${n}`
								}
							});
						}
					})().catch((e) => {
						r?.aborted || e instanceof Error && e.name === `AbortError` || this.onerror?.(e);
					});
					return;
				}
				let f = new I({
					message: `MCP HTTP Transport Error: Unexpected content type: ${u}`,
					statusCode: c.status,
					url: this.url.href
				});
				throw this.onerror?.(f), f;
			} catch (e) {
				throw t?.signal?.aborted || this.onerror?.(e), e;
			}
		}, a = await i();
		if (a != null) throw a;
	}
	getStandardRequestHeaders(e) {
		let t = { "Mcp-Method": e.method }, n = e.params, r = e.method === `resources/read` ? n?.uri : od.has(e.method) ? n?.name : void 0;
		return typeof r == `string` && (t[`Mcp-Name`] = rd(r)), t;
	}
	getNextReconnectionDelay(e) {
		let { initialReconnectionDelay: t, reconnectionDelayGrowFactor: n, maxReconnectionDelay: r } = this.reconnectionOptions;
		return Math.min(t * n ** +e, r);
	}
	scheduleInboundSseReconnection() {
		let { maxRetries: e } = this.reconnectionOptions;
		if (e > 0 && this.inboundReconnectAttempts >= e) {
			this.onerror?.(new I({ message: `MCP HTTP Transport Error: Maximum reconnection attempts (${e}) exceeded.` }));
			return;
		}
		let t = this.getNextReconnectionDelay(this.inboundReconnectAttempts);
		this.inboundReconnectAttempts += 1, setTimeout(() => {
			this.abortController?.signal.aborted || this.startInboundSse(!1, this.lastInboundEventId);
		}, t);
	}
	startInboundSse(e = !1, t) {
		if (this.isModernProtocol() || this.inboundSseConnection) return;
		let n = { close() {} };
		this.inboundSseConnection = n, this.openInboundSse(e, t).finally(() => {
			this.inboundSseConnection === n && (this.inboundSseConnection = void 0);
		}).catch((e) => {
			e instanceof Error && e.name === `AbortError` || this.onerror?.(e);
		});
	}
	async openInboundSse(e = !1, t) {
		if (!this.isModernProtocol()) try {
			let n = this.sessionId, r = await this.commonHeaders({ base: { Accept: `text/event-stream` } });
			t && (r[`last-event-id`] = t);
			let i = await this.fetchFn(this.url.href, {
				method: `GET`,
				headers: r,
				signal: this.abortController?.signal,
				redirect: this.redirectMode
			});
			if (this.applySessionIdFromResponse(i), i.status === 401 && this.authProvider && !e) {
				let { resourceMetadataUrl: e, scope: n } = X(i);
				this.resourceMetadataUrl = e;
				try {
					if (await this.authorizeOnce(this.resourceMetadataUrl, n) !== `AUTHORIZED`) {
						let e = new U();
						this.onerror?.(e);
						return;
					}
				} catch (e) {
					this.onerror?.(e);
					return;
				}
				return this.openInboundSse(!0, t);
			}
			if (i.status === 405) return;
			if (!i.ok || !i.body) {
				i.status === 404 && n && this.expireSessionId(n);
				let e = new I({
					message: `MCP HTTP Transport Error: GET SSE failed: ${i.status} ${i.statusText}`,
					statusCode: i.status,
					url: this.url.href
				});
				this.onerror?.(e);
				return;
			}
			let a = i.body.pipeThrough(new TextDecoderStream()).pipeThrough(new cc$1()).getReader(), o = async () => {
				try {
					for (;;) {
						let { done: e, value: t } = await a.read();
						if (e) return;
						let { event: n, data: r, id: i } = t;
						if (i && (this.lastInboundEventId = i), sd(n)) try {
							let e = await F(r);
							this.onmessage?.(e);
						} catch (e) {
							let t = new I({
								message: `MCP HTTP Transport Error: Failed to parse message`,
								cause: e
							});
							this.onerror?.(t);
						}
					}
				} catch (e) {
					if (e instanceof Error && e.name === `AbortError`) return;
					this.onerror?.(e), this.abortController?.signal.aborted || this.scheduleInboundSseReconnection();
				}
			};
			this.inboundSseConnection = { close: () => {
				a.cancel().catch((e) => {
					e instanceof Error && e.name === `AbortError` || this.onerror?.(e);
				});
			} }, this.inboundReconnectAttempts = 0;
			let s = this.inboundSseConnection;
			o().finally(() => {
				this.inboundSseConnection === s && (this.inboundSseConnection = void 0);
			}).catch((e) => {
				e instanceof Error && e.name === `AbortError` || (this.onerror?.(e), this.abortController?.signal.aborted || this.scheduleInboundSseReconnection());
			});
		} catch (e) {
			if (e instanceof Error && e.name === `AbortError`) return;
			this.onerror?.(e), this.abortController?.signal.aborted || this.scheduleInboundSseReconnection();
		}
	}
};
function ld(e) {
	return `start` in e && typeof e.start == `function` && `send` in e && typeof e.send == `function` && `close` in e && typeof e.close == `function`;
}
const ud = [
	-32020,
	-32021,
	-32022
], dd = [
	`ConnectionRefused`,
	`ConnectionClosed`,
	`FailedToOpenSocket`,
	`ECONNRESET`,
	`ECONNREFUSED`,
	`ETIMEDOUT`,
	`EPIPE`
], ef = [
	`ConnectionRefused`,
	`FailedToOpenSocket`,
	`ECONNREFUSED`
];
function tf(e) {
	if (typeof e == `object` && e && `statusCode` in e && typeof e.statusCode == `number`) return e.statusCode;
}
function nf(e) {
	if (typeof e == `object` && e && `code` in e && typeof e.code == `string`) return e.code;
}
function rf(e) {
	return e?.readOnlyHint === !0 || e?.idempotentHint === !0;
}
function af({ timeout: e, maxTotalTimeout: t }) {
	return e == null ? t : t == null ? e : Math.min(e, t);
}
function of(e) {
	if (typeof e == `number`) return Number.isInteger(e) ? e : void 0;
	if (typeof e == `string` && e.trim().length > 0) {
		let t = Number(e);
		return Number.isInteger(t) ? t : void 0;
	}
}
function sf(e) {
	if (typeof e == `string`) return e.length > 0 ? e : void 0;
	if (e instanceof Error) return e.message.length > 0 ? e.message : void 0;
	if (typeof e == `object` && e && `message` in e && typeof e.message == `string` && e.message.length > 0) return e.message;
}
function Q(e, t) {
	return t == null ? e : new Promise((n, r) => {
		let i = () => {
			t.removeEventListener(`abort`, a);
		}, a = () => {
			i(), r(t.reason);
		};
		t.aborted ? a() : (t.addEventListener(`abort`, a, { once: !0 }), e.then((e) => {
			i(), n(e);
		}).catch((e) => {
			i(), r(e);
		}));
	});
}
async function cf(e) {
	let t = new lf(e);
	return await t.init(), t;
}
var lf = class {
	constructor({ experimental_events: e, transport: t, name: n, clientName: r = n ?? `ai-sdk-mcp-client`, version: i = `1.0.0`, onUncaughtError: a, maxRetries: o, capabilities: s, initialInitializeResult: c, initializationOptions: l, protocolVersionDiscovery: u = !0 }) {
		if (this.requestMessageId = 0, this.responseHandlers = /* @__PURE__ */ new Map(), this.progressHandlers = /* @__PURE__ */ new Map(), this.cancelledRequestIds = /* @__PURE__ */ new Map(), this.subscriptions = /* @__PURE__ */ new Map(), this.notificationHandlers = /* @__PURE__ */ new Set(), this.serverCapabilities = {}, this._serverInfo = {
			name: ``,
			version: ``
		}, this._initializeResult = {
			protocolVersion: k,
			capabilities: {},
			serverInfo: this._serverInfo
		}, this.protocolEra = `legacy`, this.protocolVersion = k, this.toolHeaderBindings = /* @__PURE__ */ new Map(), this.isClosed = !0, this.closeController = new AbortController(), e?.adapter !== void 0 && (e.store !== void 0 || e.validateArguments !== void 0)) throw new I({ message: `Configure experimental_events with either an adapter or a store, not both. Managed adapters own argument validation.` });
		if (e?.adapter !== void 0 && typeof e.adapter?.createAdapter != `function`) throw new I({ message: `experimental_events.adapter must implement createAdapter. Wrap bound operations with { createAdapter: () => operations }.` });
		let d = e?.adapter?.createAdapter({ transport: ld(t) ? { type: `custom` } : {
			type: t.type,
			url: t.url
		} });
		e?.adapter !== void 0 && function(e) {
			if (e != null && (typeof e == `object` || typeof e == `function`) && `then` in e && typeof e.then == `function`) throw Promise.resolve(e).catch(() => {}), new I({ message: `experimental_events.adapter.createAdapter() must return operations synchronously. Promise and thenable results are not supported.` });
			if (typeof e != `object` || !e || !(`subscribe` in e) || typeof e.subscribe != `function` || !(`getSubscription` in e) || typeof e.getSubscription != `function` || !(`listSubscriptions` in e) || typeof e.listSubscriptions != `function` || !(`unsubscribe` in e) || typeof e.unsubscribe != `function`) throw new I({ message: `experimental_events.adapter.createAdapter() must return an object implementing subscribe, getSubscription, listSubscriptions, and unsubscribe.` });
		}(d), this.onUncaughtError = a, this.maxRetries = function(e) {
			if (e == null) return 0;
			if (!Number.isInteger(e)) throw new I({ message: `maxRetries must be an integer` });
			if (e < 0) throw new I({ message: `maxRetries must be >= 0` });
			return e;
		}(o), this.clientCapabilities = s ?? {}, this.initialInitializeResult = c, this.initializationOptions = l, this.protocolVersionDiscovery = u, this.transport = ld(t) ? t : function(e) {
			switch (e.type) {
				case `sse`: return new ed(e);
				case `http`: return new cd({
					...e,
					initialProtocolVersion: e.initialProtocolVersion ?? `2026-07-28`
				});
				default: throw new I({ message: `Unsupported or invalid transport configuration. If you are using a custom transport, make sure it implements the MCPTransport interface.` });
			}
		}(t), this.transport.onclose = () => this.onClose(), this.transport.onerror = (e) => this.onError(e), this.transport.onmessage = (e) => {
			`method` in e ? `id` in e ? this.onRequestMessage(e) : this.onNotificationMessage(e) : this.onResponse(e);
		}, this.clientInfo = {
			name: r,
			version: i
		};
		let f = ts({
			request: (e) => this.request(e),
			store: e?.store,
			validateArguments: e?.validateArguments
		});
		this.experimental_events = d ? function(e, t) {
			return {
				list: t,
				subscribe: (t) => e.subscribe(t),
				getSubscription: (t) => e.getSubscription(t),
				listSubscriptions: (t) => e.listSubscriptions(t),
				unsubscribe: (t) => e.unsubscribe(t)
			};
		}(d, f.list) : f;
	}
	get serverInfo() {
		return this._serverInfo;
	}
	get initializeResult() {
		return this._initializeResult;
	}
	get instructions() {
		return this._serverInstructions;
	}
	async init() {
		let e = this.initializationOptions?.signal, t = this.initializationOptions ? af(this.initializationOptions) : void 0, n = t == null ? void 0 : new AbortController(), r = e == null ? n?.signal : n == null ? e : AbortSignal.any([e, n.signal]), i, a;
		t != null && (i = setTimeout(() => {
			a = new I({ message: `MCP client initialization timed out after ${t}ms` }), n?.abort(a);
		}, t));
		try {
			if (this.isClosed = !1, r?.throwIfAborted(), await Q(this.transport.start(), r), this.initialInitializeResult) {
				let e = tn.parse(this.initialInitializeResult);
				return this.applyInitializeResult(e), this;
			}
			if (this.protocolVersionDiscovery && this.transport.supportsProtocolVersionDiscovery && await this.tryProtocolDiscovery(r)) return this;
			this.protocolEra = `legacy`, this.protocolVersion === O && (this.protocolVersion = k), this.setTransportProtocolVersion(this.protocolVersion);
			let e = await this.request({
				request: {
					method: `initialize`,
					params: {
						protocolVersion: this.protocolVersion,
						capabilities: this.clientCapabilities,
						clientInfo: this.clientInfo
					}
				},
				resultSchema: tn,
				options: { signal: r }
			});
			if (e === void 0) throw new I({ message: `Server sent invalid initialize result` });
			return this.applyInitializeResult(e), await this.notification({ method: `notifications/initialized` }, { signal: r }), this;
		} catch (t) {
			try {
				await Q(this.transport.close({ signal: r }), r);
			} catch {}
			throw this.onClose(), a ?? (e?.aborted ? new I({
				message: `MCP client initialization was aborted`,
				cause: e.reason
			}) : t);
		} finally {
			i != null && clearTimeout(i);
		}
	}
	async tryProtocolDiscovery(e) {
		this.protocolEra = `modern`, this.protocolVersion = O, this.setTransportProtocolVersion(this.protocolVersion);
		try {
			let t = await this.request({
				request: { method: `server/discover` },
				resultSchema: en,
				options: {
					signal: e,
					timeout: this.transport.waitsForProtocolVersionDiscovery ? void 0 : 1e3
				}
			});
			return this.applyDiscoverResult(t), !0;
		} catch (e) {
			if (I.isInstance(e) && e.code != null && ud.includes(e.code)) {
				if (e.code === -32022 && e.data != null && typeof e.data == `object` && `supported` in e.data && Array.isArray(e.data.supported) && e.data.supported.every((e) => typeof e == `string`)) {
					let t = e.data.supported, n = ne.find((e) => e !== O && t.includes(e));
					if (n !== void 0) return this.protocolVersion = n, !1;
				}
				throw e;
			}
			if (this.transport.waitsForProtocolVersionDiscovery && !I.isInstance(e)) throw e;
			return !1;
		}
	}
	applyDiscoverResult(e) {
		if (!e.supportedVersions.includes(this.protocolVersion)) throw new I({ message: `Server does not support the requested protocol version: ${this.protocolVersion}` });
		let t = e._meta?.[`io.modelcontextprotocol/serverInfo`];
		typeof t == `object` && t && `name` in t && typeof t.name == `string` && `version` in t && typeof t.version == `string` && (this._serverInfo = t), this.serverCapabilities = e.capabilities, this._serverInstructions = e.instructions, this._initializeResult = {
			protocolVersion: this.protocolVersion,
			capabilities: e.capabilities,
			serverInfo: this._serverInfo,
			instructions: e.instructions
		};
	}
	setTransportProtocolVersion(e) {
		this.transport.setProtocolVersion ? this.transport.setProtocolVersion(e) : this.transport.protocolVersion = e;
	}
	applyInitializeResult(e) {
		if (!ne.includes(e.protocolVersion)) throw new I({ message: `Server's protocol version is not supported: ${e.protocolVersion}` });
		this.serverCapabilities = e.capabilities, this.protocolEra = `legacy`, this.protocolVersion = e.protocolVersion, this._serverInfo = e.serverInfo, this._initializeResult = e, this.setTransportProtocolVersion(e.protocolVersion), this._serverInstructions = e.instructions;
	}
	async close() {
		this.isClosed || (await this.transport?.close(), this.onClose());
	}
	send(e, t) {
		return t == null ? this.transport.send(e) : this.transport.send(e, t);
	}
	assertCapability(e) {
		switch (e) {
			case `initialize`:
			case `server/discover`: break;
			case `completion/complete`:
				if (!this.serverCapabilities.completions) throw new I({ message: `Server does not support completions` });
				break;
			case `events/list`:
			case `events/subscribe`:
			case `events/unsubscribe`:
				if (!this.serverCapabilities.events && this.serverCapabilities.extensions?.[`io.modelcontextprotocol/events`] == null) throw new I({ message: `Server does not support events` });
				break;
			case `tools/list`:
			case `tools/call`:
				if (!this.serverCapabilities.tools) throw new I({ message: `Server does not support tools` });
				break;
			case `skills/list`:
			case `skills/get`:
				if (!this.serverCapabilities.extensions?.[`io.modelcontextprotocol/skills`]) throw new I({ message: `Server does not support skills` });
				break;
			case `resources/list`:
			case `resources/read`:
			case `resources/templates/list`:
				if (!this.serverCapabilities.resources) throw new I({ message: `Server does not support resources` });
				break;
			case `prompts/list`:
			case `prompts/get`:
				if (!this.serverCapabilities.prompts) throw new I({ message: `Server does not support prompts` });
				break;
			case `subscriptions/listen`:
				if (this.protocolEra !== `modern`) throw new I({ message: `subscriptions/listen requires MCP protocol version 2026-07-28` });
				break;
			default: throw new I({ message: `Unsupported method: ${e}` });
		}
	}
	async request({ request: e, resultSchema: t, options: n }) {
		if (this.isClosed || this.protocolEra !== `modern` || ![
			`tools/call`,
			`prompts/get`,
			`resources/read`
		].includes(e.method)) return this.requestOnce({
			request: e,
			resultSchema: t,
			options: n
		});
		n?.signal?.throwIfAborted();
		let r = n?.maxTotalTimeout, a = r == null ? void 0 : new AbortController(), o = r == null ? void 0 : new I({ message: `Request timed out after ${r}ms` });
		if (r != null && r <= 0) throw o;
		let s = r == null ? void 0 : setTimeout(() => a?.abort(o), r), c = AbortSignal.any([
			this.closeController.signal,
			...a == null ? [] : [a.signal],
			...n?.signal == null ? [] : [n.signal]
		]), l = e;
		try {
			for (let r = 0;; r++) {
				c.throwIfAborted();
				let a = Date.now(), o = await this.requestOnce({
					request: l,
					resultSchema: A,
					options: {
						signal: c,
						timeout: n?.timeout,
						onProgress: n?.onProgress,
						resetTimeoutOnProgress: n?.resetTimeoutOnProgress
					},
					allowInputRequired: !0
				});
				if (o.resultType !== `input_required`) return t.parse(o);
				let { inputRequests: s, requestState: u } = ci.parse(o);
				if (r === 10) throw new I({ message: `Request still requires input after 10 rounds` });
				let d = n?.timeout == null ? void 0 : n.resetTimeoutOnProgress ? n.timeout : Math.max(0, n.timeout - (Date.now() - a)), f = d == null ? void 0 : new AbortController(), p = d == null ? void 0 : new I({ message: `Request timed out after ${n?.timeout}ms` }), m = f == null ? c : AbortSignal.any([c, f.signal]), h = d == null ? void 0 : setTimeout(() => f?.abort(p), d);
				try {
					if (m.throwIfAborted(), d != null && d <= 0) throw p;
					let t = Object.create(null);
					for (let [e, n] of Object.entries(s ?? {})) {
						if (m.throwIfAborted(), n.method !== `elicitation/create` || n.params?.mode != null && n.params.mode !== `form`) throw new I({ message: `Unsupported input request: ${n.method}. Only form elicitation is supported.` });
						if (!this.elicitationRequestHandler) throw new I({ message: `Server requested input, but no handler is registered. Use onElicitationRequest to handle elicitation.` });
						let r = li.parse(n), i = await Q(Promise.resolve(this.elicitationRequestHandler(r)), m);
						t[e] = si.parse(i);
					}
					let n = Object.keys(t).length > 0;
					n || await v(250, { abortSignal: m }), m.throwIfAborted(), l = {
						...e,
						params: {
							...e.params,
							...n ? { inputResponses: t } : {},
							...u === void 0 ? {} : { requestState: u }
						}
					};
				} catch (e) {
					throw m.aborted ? n?.signal?.aborted ? new I({
						message: `Request was aborted`,
						cause: n.signal.reason
					}) : m.reason : e;
				} finally {
					h != null && clearTimeout(h);
				}
			}
		} catch (e) {
			throw c.aborted ? n?.signal?.aborted ? new I({
				message: `Request was aborted`,
				cause: n.signal.reason
			}) : c.reason : I.isInstance(e) ? e : new I({
				message: `Failed to process server response`,
				cause: e
			});
		} finally {
			s != null && clearTimeout(s);
		}
	}
	async requestOnce({ request: e, resultSchema: t, options: n, allowInputRequired: r = !1 }) {
		return new Promise((i, a) => {
			if (this.isClosed) return a(new I({ message: `Attempted to send a request from a closed client` }));
			this.assertCapability(e.method);
			let o = n?.signal;
			o?.throwIfAborted();
			let s = !!n?.resetTimeoutOnProgress && n?.timeout != null, c = s ? n.timeout : void 0, l = s ? n?.maxTotalTimeout : void 0, u = s || n == null ? void 0 : af(n);
			if (l != null && l <= 0) return a(new I({ message: `Request timed out after ${l}ms` }));
			if (c != null && c <= 0) return a(new I({ message: `Request timed out after ${c}ms` }));
			if (u != null && u <= 0) return a(new I({ message: `Request timed out after ${u}ms` }));
			let d = u != null || c != null || l != null ? new AbortController() : void 0, f = o == null ? d?.signal : d == null ? o : AbortSignal.any([o, d.signal]), p, m, h = !1, g = this.requestMessageId++, _ = n?.onProgress == null ? void 0 : g, v = this.protocolEra === `modern` ? {
				...e,
				params: {
					...e.params,
					_meta: {
						...e.params?._meta,
						..._ === void 0 ? {} : { progressToken: _ },
						"io.modelcontextprotocol/protocolVersion": this.protocolVersion,
						"io.modelcontextprotocol/clientCapabilities": this.clientCapabilities,
						"io.modelcontextprotocol/clientInfo": this.clientInfo
					}
				}
			} : _ === void 0 ? e : {
				...e,
				params: {
					...e.params,
					_meta: {
						...e.params?._meta,
						progressToken: _
					}
				}
			}, y = {
				...v,
				jsonrpc: `2.0`,
				id: g
			}, b = this.getToolRequestHeaders(v), x = () => {
				a(new I({
					message: `Request was aborted`,
					cause: o?.reason
				}));
			}, B = () => {
				h = !0, this.responseHandlers.delete(g), _ !== void 0 && this.progressHandlers.delete(_), o?.removeEventListener(`abort`, w), p != null && (clearTimeout(p), p = void 0), m != null && (clearTimeout(m), m = void 0);
			}, C = (e) => {
				B(), a(e);
			}, w = () => {
				h || (this.recordCancelledRequestId(g), B(), this.sendCancellationNotification(g, sf(o?.reason)), x());
			}, T = (e) => {
				if (h) return;
				let t = new I({ message: `Request timed out after ${e}ms` });
				this.recordCancelledRequestId(g), B(), d?.abort(t), this.sendCancellationNotification(g, t.message), a(t);
			}, E = () => {
				h || c == null || (p != null && clearTimeout(p), p = setTimeout(() => T(c), c));
			};
			this.responseHandlers.set(g, (n) => {
				if (o?.aborted) return B(), x();
				if (n instanceof Error) return C(n);
				try {
					if (this.protocolEra === `modern` && n.result.resultType == null) throw new I({ message: `Modern MCP result is missing resultType` });
					if (n.result.resultType === `input_required` && !r) throw new I({ message: `Input-required results are not supported for ${e.method} on protocol ${this.protocolVersion}` });
					let a = t.parse(n.result);
					B(), i(a);
				} catch (e) {
					let t = I.isInstance(e) ? e : new I({
						message: `Failed to parse server response`,
						cause: e
					});
					C(t);
				}
			}), _ !== void 0 && n?.onProgress != null && this.progressHandlers.set(_, {
				onProgress: n.onProgress,
				...s ? { resetTimeout: E } : {}
			}), o?.addEventListener(`abort`, w, { once: !0 }), s ? (E(), l != null && (m = setTimeout(() => T(l), l))) : u != null && (p = setTimeout(() => T(u), u));
			let D = {
				...f == null ? {} : { signal: f },
				...b == null ? {} : { headers: b }
			};
			(Object.keys(D).length === 0 ? this.send(y) : this.send(y, D)).catch((e) => {
				C(e);
			});
		});
	}
	async listTools({ params: e, options: t } = {}) {
		let n = await this.request({
			request: {
				method: `tools/list`,
				params: e
			},
			resultSchema: rn,
			options: t
		});
		return this.prepareToolDefinitions(n, e?.cursor == null);
	}
	prepareToolDefinitions(e, t = !1) {
		if (this.protocolEra !== `modern` || !this.transport.supportsMcpToolParameterHeaders) return e;
		t && this.toolHeaderBindings.clear();
		let n = e.tools.filter((e) => {
			let t = function(e) {
				if (!li$1(e)) return {
					success: !1,
					error: `inputSchema must be a JSON Schema object`
				};
				let t = [], n = /* @__PURE__ */ new Set(), r, i = (e, a, o) => {
					if (r == null && li$1(e)) {
						if (`x-mcp-header` in e) {
							if (!o || a.length === 0) {
								r = `x-mcp-header is not on a statically reachable property`;
								return;
							}
							let i = e[`x-mcp-header`];
							if (typeof i != `string` || !td.test(i)) {
								r = `x-mcp-header must be a non-empty HTTP token`;
								return;
							}
							let s = i.toLowerCase();
							if (n.has(s)) {
								r = `x-mcp-header value "${i}" is not unique`;
								return;
							}
							let c = e.type;
							if (c !== `boolean` && c !== `integer` && c !== `string`) {
								r = `x-mcp-header can only annotate boolean, integer, or string properties`;
								return;
							}
							n.add(s), t.push({
								headerName: i,
								path: a,
								valueType: c
							});
						}
						for (let [t, n] of Object.entries(e)) if (t !== `x-mcp-header`) {
							if (t === `properties` && li$1(n)) for (let [e, t] of Object.entries(n)) i(t, [...a, e], o);
							else i(n, a, !1);
						}
					}
				};
				return i(e, [], !0), r == null ? {
					success: !0,
					bindings: t
				} : {
					success: !1,
					error: r
				};
			}(e.inputSchema);
			return t.success ? (this.toolHeaderBindings.set(e.name, t.bindings), !0) : (this.onError(new I({ message: `Ignoring MCP tool "${e.name}": ${t.error}` })), !1);
		});
		return {
			...e,
			tools: n
		};
	}
	getToolRequestHeaders(e) {
		if (this.protocolEra !== `modern` || e.method !== `tools/call` || typeof e.params?.name != `string`) return;
		let t = this.toolHeaderBindings.get(e.params.name);
		if (t == null || t.length === 0) return;
		let n = e.params.arguments;
		if (typeof n == `object` && n && !Array.isArray(n)) try {
			return ad({
				bindings: t,
				args: n
			});
		} catch (t) {
			throw new I({
				message: `Failed to create MCP headers for tool "${e.params.name}"`,
				cause: t
			});
		}
	}
	async callToolWithRetry({ options: e, repeatable: t, execute: n }) {
		return this.maxRetries === 0 ? n() : ns$1({
			maxRetries: this.maxRetries,
			abortSignal: e?.signal,
			shouldRetry: (e) => function(e) {
				let t = tf(e);
				if (t != null) return t === 408 || t === 409 || t === 429 || t >= 500;
				if (I.isInstance(e) && e.code != null) return !1;
				let n = nf(e);
				return n != null && dd.includes(n);
			}(e) && (t || function(e) {
				let t = nf(e);
				return tf(e) == null && t != null && ef.includes(t);
			}(e)),
			createRetryError: ({ message: e, errors: t }) => new I({
				message: e,
				cause: t[t.length - 1]
			})
		})(n);
	}
	async callTool({ name: e, arguments: t, options: n }) {
		return this.callToolInternal({
			name: e,
			args: t,
			options: n,
			repeatable: !1
		});
	}
	async callToolInternal({ name: e, args: t = {}, options: n, repeatable: r }) {
		return this.callToolWithRetry({
			options: n,
			repeatable: r,
			execute: () => this.request({
				request: {
					method: `tools/call`,
					params: {
						name: e,
						arguments: t
					}
				},
				resultSchema: ar,
				options: n
			})
		});
	}
	async requestSkills(e, t, n) {
		return this.request({
			request: {
				method: e,
				params: t
			},
			resultSchema: looseObject({}),
			options: n
		});
	}
	async listResourcesInternal({ params: e, options: t } = {}) {
		return this.request({
			request: {
				method: `resources/list`,
				params: e
			},
			resultSchema: cn,
			options: t
		});
	}
	async readResourceInternal({ uri: e, options: t }) {
		return this.request({
			request: {
				method: `resources/read`,
				params: { uri: e }
			},
			resultSchema: cr,
			options: t
		});
	}
	async listResourceTemplatesInternal({ params: e, options: t } = {}) {
		return this.request({
			request: {
				method: `resources/templates/list`,
				params: e
			},
			resultSchema: sr,
			options: t
		});
	}
	async listPromptsInternal({ params: e, options: t } = {}) {
		return this.request({
			request: {
				method: `prompts/list`,
				params: e
			},
			resultSchema: ri,
			options: t
		});
	}
	async getPromptInternal({ name: e, args: t, options: n }) {
		return this.request({
			request: {
				method: `prompts/get`,
				params: {
					name: e,
					arguments: t
				}
			},
			resultSchema: ai,
			options: n
		});
	}
	async completeInternal({ options: e, ...t }) {
		return this.request({
			request: {
				method: `completion/complete`,
				params: t
			},
			resultSchema: ei,
			options: e
		});
	}
	async notification(e, t) {
		let n = {
			...e,
			jsonrpc: `2.0`
		};
		await Q(this.send(n, t?.signal == null ? void 0 : { signal: t.signal }), t?.signal);
	}
	pruneCancelledRequestIds(e) {
		let t = e - 6e4;
		for (let [e, n] of this.cancelledRequestIds) {
			if (n > t) break;
			this.cancelledRequestIds.delete(e);
		}
	}
	recordCancelledRequestId(e) {
		if (this.transport.dropsAbortedResponses) return;
		let t = Date.now();
		for (this.pruneCancelledRequestIds(t); this.cancelledRequestIds.size >= 1024;) {
			let e = this.cancelledRequestIds.keys().next().value;
			if (e === void 0) break;
			this.cancelledRequestIds.delete(e);
		}
		this.cancelledRequestIds.set(e, t);
	}
	consumeCancelledRequestId(e) {
		return this.pruneCancelledRequestIds(Date.now()), this.cancelledRequestIds.delete(e);
	}
	sendCancellationNotification(e, t) {
		this.transport.sendsCancellationNotification && !this.isClosed && this.notification({
			method: `notifications/cancelled`,
			params: {
				requestId: e,
				...t === void 0 ? {} : { reason: t }
			}
		}).catch(() => {});
	}
	async tools({ schemas: e = `automatic` } = {}) {
		let t = await this.listTools(), n = [...t.tools], r = /* @__PURE__ */ new Set(), i = 1;
		for (; t.nextCursor != null;) {
			let e = t.nextCursor;
			if (r.has(e)) throw new I({ message: `Repeated MCP tools pagination cursor` });
			if (i >= 100) throw new I({ message: `MCP tools pagination exceeded 100 pages. Paginate manually with listTools({ params: { cursor } }) and toolsFromDefinitions().` });
			r.add(e), i++, t = await this.listTools({ params: { cursor: e } }), n.push(...t.tools);
		}
		return this.toolsFromDefinitions({
			...t,
			tools: n
		}, { schemas: e });
	}
	toolsFromDefinitions(e, { schemas: t = `automatic` } = {}) {
		e = this.prepareToolDefinitions(e);
		let n = Object.create(null);
		for (let r of e.tools) {
			let { name: e } = r;
			if (t !== `automatic` && !Object.prototype.hasOwnProperty.call(t, e)) continue;
			let i = this, a = t === `automatic` ? void 0 : t[e]?.outputSchema, o = to(r, this.clientInfo.name), s = rf(r.annotations), c = async (t, n) => {
				n?.abortSignal?.throwIfAborted();
				let r = await i.callToolInternal({
					name: e,
					args: t,
					options: { signal: n?.abortSignal },
					repeatable: s
				});
				return r.isError || a == null ? r : i.extractStructuredContent(r, a, e);
			};
			n[e] = t === `automatic` ? io({
				...o,
				execute: c
			}) : V$1({
				...o,
				inputSchema: t[e].inputSchema,
				...a == null ? {} : { outputSchema: a },
				execute: c
			});
		}
		return n;
	}
	async extractStructuredContent(e, t, n) {
		if (`structuredContent` in e && e.structuredContent != null) {
			let r = await G$1({
				value: e.structuredContent,
				schema: up(t)
			});
			if (!r.success) throw new I({
				message: `Tool "${n}" returned structuredContent that does not match the expected outputSchema`,
				cause: r.error
			});
			return r.value;
		}
		if (`content` in e && Array.isArray(e.content)) {
			let r = e.content.find((e) => e.type === `text`);
			if (r && `text` in r) {
				let e = await sl$1({
					text: r.text,
					schema: t
				});
				if (!e.success) throw new I({
					message: `Tool "${n}" returned content that does not match the expected outputSchema`,
					cause: e.error
				});
				return e.value;
			}
		}
		throw new I({ message: `Tool "${n}" did not return structuredContent or parseable text content` });
	}
	listResources({ params: e, options: t } = {}) {
		return this.listResourcesInternal({
			params: e,
			options: t
		});
	}
	readResource({ uri: e, options: t }) {
		return this.readResourceInternal({
			uri: e,
			options: t
		});
	}
	listResourceTemplates({ params: e, options: t } = {}) {
		return this.listResourceTemplatesInternal({
			params: e,
			options: t
		});
	}
	listPrompts({ params: e, options: t } = {}) {
		return this.listPromptsInternal({
			params: e,
			options: t
		});
	}
	getPrompt({ name: e, arguments: t, options: n }) {
		return this.getPromptInternal({
			name: e,
			args: t,
			options: n
		});
	}
	experimental_listPrompts(e) {
		return this.listPrompts(e);
	}
	experimental_getPrompt(e) {
		return this.getPrompt(e);
	}
	complete(e) {
		return this.completeInternal(e);
	}
	onElicitationRequest(e, t) {
		if (e !== N) throw new I({ message: `Unsupported request schema. Only ElicitationRequestSchema is supported.` });
		this.elicitationRequestHandler = t;
	}
	onNotification(e) {
		return this.notificationHandlers.add(e), () => {
			this.notificationHandlers.delete(e);
		};
	}
	subscribe({ notifications: e, onNotification: t, options: n }) {
		return new Promise((r, i) => {
			if (this.isClosed) return i(new I({ message: `Attempted to send a request from a closed client` }));
			this.assertCapability(`subscriptions/listen`);
			let a = n?.signal;
			if (a?.aborted) return i(new I({
				message: `Request was aborted`,
				cause: a.reason
			}));
			let o = n == null ? void 0 : af(n);
			if (o != null && o <= 0) return i(new I({ message: `Request timed out after ${o}ms` }));
			let s = tt.parse(e), c = this.requestMessageId++, l = new AbortController(), u, d = !1, f, p, m = new Promise((e) => {
				p = e;
			}), h = () => {
				u != null && (clearTimeout(u), u = void 0);
			}, g = () => {
				h(), this.subscriptions.delete(c), this.responseHandlers.delete(c), this.closeController.signal.removeEventListener(`abort`, b), a?.removeEventListener(`abort`, x);
			}, _ = (e) => {
				if (d) return;
				d = !0;
				let t = B.acknowledged;
				g(), l.signal.aborted || l.abort(e), p({
					graceful: !1,
					error: e
				}), t || i(e);
			}, v = (e) => {
				if (d) return;
				d = !0;
				let t = B.acknowledged;
				this.recordCancelledRequestId(c), g();
				let n = new I({ message: e != null && e.length > 0 ? `Subscription was cancelled by server: ${e}` : `Subscription was cancelled by server` });
				l.signal.aborted || l.abort(n), p({
					graceful: !1,
					...e === void 0 ? {} : { reason: e }
				}), t || i(n);
			}, y = (e = `Subscription closed by client`) => f ?? (d ? (l.signal.aborted || l.abort(Error(e)), Promise.resolve()) : (d = !0, this.recordCancelledRequestId(c), g(), l.signal.aborted || l.abort(Error(e)), p({
				graceful: !1,
				reason: e
			}), f = this.transport.sendsCancellationNotification && !this.isClosed ? this.notification({
				method: `notifications/cancelled`,
				params: {
					requestId: c,
					reason: e
				}
			}).catch(() => {}) : Promise.resolve())), b = () => {
				_(this.closeController.signal.reason ?? new I({ message: `Connection closed` }));
			}, x = () => {
				if (!d) {
					if (B.acknowledged) y(sf(a?.reason) ?? `Subscription closed by client`);
					else {
						d = !0;
						let e = new I({
							message: `Request was aborted`,
							cause: a?.reason
						});
						this.recordCancelledRequestId(c), g(), l.signal.aborted || l.abort(e), this.sendCancellationNotification(c, sf(a?.reason)), p({
							graceful: !1,
							error: e
						}), i(e);
					}
				}
			}, B = {
				acknowledged: !1,
				onNotification: t,
				onAcknowledged: (e) => {
					d || B.acknowledged || (B.acknowledged = !0, h(), r({
						id: c,
						notifications: e,
						closed: m,
						close: () => y()
					}));
				},
				onCancelled: (e) => {
					v(e);
				},
				onError: (e) => {
					_(e);
				}
			};
			this.subscriptions.set(c, B), this.responseHandlers.set(c, (e) => {
				if (d) return;
				if (e instanceof Error) {
					_(e);
					return;
				}
				if (!B.acknowledged) {
					_(new I({ message: `Server closed subscription before sending acknowledgment` }));
					return;
				}
				let t = nt.safeParse(e.result);
				t.success ? (d = !0, g(), l.signal.aborted || l.abort(), p({ graceful: !0 })) : _(new I({
					message: `Failed to parse server response`,
					cause: t.error
				}));
			}), this.closeController.signal.addEventListener(`abort`, b, { once: !0 }), a?.addEventListener(`abort`, x, { once: !0 }), o != null && (u = setTimeout(() => {
				if (d || B.acknowledged) return;
				d = !0;
				let e = new I({ message: `Request timed out after ${o}ms` });
				this.recordCancelledRequestId(c), g(), l.signal.aborted || l.abort(e), this.sendCancellationNotification(c, e.message), p({
					graceful: !1,
					error: e
				}), i(e);
			}, o));
			let C = {
				jsonrpc: `2.0`,
				id: c,
				method: `subscriptions/listen`,
				params: {
					notifications: s,
					_meta: {
						"io.modelcontextprotocol/protocolVersion": this.protocolVersion,
						"io.modelcontextprotocol/clientCapabilities": this.clientCapabilities,
						"io.modelcontextprotocol/clientInfo": this.clientInfo
					}
				}
			};
			this.send(C, { signal: l.signal }).catch((e) => {
				_(e);
			});
		});
	}
	handleSubscriptionChangeNotification(e) {
		let t = of(e.params?._meta?.[`io.modelcontextprotocol/subscriptionId`]);
		if (t === void 0) return;
		let n = this.subscriptions.get(t);
		if (n != null) {
			if (!n.acknowledged) this.onError(new I({ message: `Received ${e.method} before acknowledgment for subscription ${t}` }));
			else try {
				Promise.resolve(n.onNotification(e)).catch((e) => {
					this.onError(e);
				});
			} catch (e) {
				this.onError(e);
			}
		}
	}
	onNotificationMessage(e) {
		switch (e.method) {
			case `notifications/progress`: {
				let t = de.safeParse(e.params);
				if (t.success) {
					let e = this.progressHandlers.get(t.data.progressToken);
					if (e != null) {
						e.resetTimeout?.();
						try {
							Promise.resolve(e.onProgress(t.data)).catch((e) => {
								this.onError(e);
							});
						} catch (e) {
							this.onError(e);
						}
					}
				}
				break;
			}
			case `notifications/cancelled`: {
				let t = ce.safeParse(e.params);
				if (t.success) {
					let e = of(t.data.requestId);
					e !== void 0 && this.subscriptions.get(e)?.onCancelled(t.data.reason);
				}
				break;
			}
			case `notifications/subscriptions/acknowledged`: {
				let t = rt.safeParse(e.params);
				if (t.success) {
					let e = of(t.data._meta?.[`io.modelcontextprotocol/subscriptionId`]);
					if (e !== void 0) {
						let n = this.subscriptions.get(e);
						n != null && (n.acknowledged ? this.onError(new I({ message: `Received duplicate acknowledgment for subscription ${e}` })) : n.onAcknowledged(t.data.notifications));
					}
				}
				break;
			}
			case `notifications/tools/list_changed`: {
				let t = at.safeParse({
					method: e.method,
					params: e.params
				});
				t.success && this.handleSubscriptionChangeNotification(t.data);
				break;
			}
			case `notifications/prompts/list_changed`: {
				let t = ot.safeParse({
					method: e.method,
					params: e.params
				});
				t.success && this.handleSubscriptionChangeNotification(t.data);
				break;
			}
			case `notifications/resources/list_changed`: {
				let t = st.safeParse({
					method: e.method,
					params: e.params
				});
				t.success && this.handleSubscriptionChangeNotification(t.data);
				break;
			}
			case `notifications/resources/updated`: {
				let t = lt.safeParse({
					method: e.method,
					params: e.params
				});
				t.success && this.handleSubscriptionChangeNotification(t.data);
			}
		}
		this.dispatchNotification(e);
	}
	dispatchNotification(e) {
		for (let t of [...this.notificationHandlers]) try {
			Promise.resolve(t(e)).catch((e) => {
				this.onError(e);
			});
		} catch (e) {
			this.onError(e);
		}
	}
	async onRequestMessage(e) {
		try {
			if (e.method === `ping`) {
				await this.transport.send({
					jsonrpc: `2.0`,
					id: e.id,
					result: {}
				});
				return;
			}
			if (e.method !== `elicitation/create`) {
				await this.transport.send({
					jsonrpc: `2.0`,
					id: e.id,
					error: {
						code: -32601,
						message: `Unsupported request method: ${e.method}`
					}
				});
				return;
			}
			if (!this.elicitationRequestHandler) {
				await this.transport.send({
					jsonrpc: `2.0`,
					id: e.id,
					error: {
						code: -32601,
						message: `No elicitation handler registered on client`
					}
				});
				return;
			}
			let t = N.safeParse({
				method: e.method,
				params: e.params
			});
			if (!t.success) {
				await this.transport.send({
					jsonrpc: `2.0`,
					id: e.id,
					error: {
						code: -32602,
						message: `Invalid elicitation request: ${t.error.message}`,
						data: t.error.issues
					}
				});
				return;
			}
			try {
				let n = await this.elicitationRequestHandler(t.data), r = si.parse(n);
				await this.transport.send({
					jsonrpc: `2.0`,
					id: e.id,
					result: r
				});
			} catch (t) {
				await this.transport.send({
					jsonrpc: `2.0`,
					id: e.id,
					error: {
						code: -32603,
						message: t instanceof Error ? t.message : `Failed to handle elicitation request`
					}
				}), this.onError(t);
			}
		} catch (e) {
			this.onError(e);
		}
	}
	onClose() {
		if (this.isClosed) return;
		this.isClosed = !0;
		let e = new I({ message: `Connection closed` });
		this.closeController.abort(e);
		for (let t of this.responseHandlers.values()) t(e);
		this.responseHandlers.clear(), this.progressHandlers.clear(), this.cancelledRequestIds.clear();
		for (let t of [...this.subscriptions.values()]) t.onError(e);
		this.subscriptions.clear();
	}
	onError(e) {
		this.onUncaughtError && this.onUncaughtError(e);
	}
	onResponse(e) {
		if (e.id == null) {
			this.onError(new I({ message: `Protocol error: Received a response without a message ID: ${JSON.stringify(e)}` }));
			return;
		}
		let t = Number(e.id), n = this.responseHandlers.get(t);
		if (n === void 0) {
			if (this.consumeCancelledRequestId(t)) return;
			throw new I({ message: `Protocol error: Received a response for an unknown message ID: ${JSON.stringify(e)}` });
		}
		this.responseHandlers.delete(t), n(`result` in e ? e : new I({
			message: e.error.message,
			code: e.error.code,
			data: e.error.data,
			cause: e.error
		}));
	}
};
new TextEncoder();
object({
	type: literal(`verification`),
	challenge: string().min(1)
});
export { H, I, N, P, S, U, at, ce, cf, ct, cu, de, lt, nt, ot, rt, si, st, tt };
