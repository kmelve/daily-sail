import { isBlockedDestinationHost } from "./eve81.mjs";
import http from "node:http";
import { constants, createBrotliDecompress, createGunzip, createInflate, createInflateRaw, createZstdDecompress } from "node:zlib";
import { lookup } from "node:dns";
import https from "node:https";
import { Readable, Transform, compose } from "node:stream";
function maxBytesOf(e) {
	return e === `disabled` ? 0 : e.maxBytes;
}
async function readBoundedBytes(e, t, n, r) {
	let i = e.headers.get(`content-length`);
	let a = i !== null && i.trim() !== `` ? Number(i) : NaN;
	if (Number.isFinite(a) && a > t) throw await e.body?.cancel().catch(() => void 0), n(t);
	if (e.body === null) return Buffer.alloc(0);
	let o = r?.preallocate === !0 && Number.isSafeInteger(a) && a > 0 ? a : 0;
	let s;
	let c = e.body.getReader();
	let l = [];
	let u = 0;
	try {
		for (;;) {
			let { done: e, value: r } = await c.read();
			if (e) break;
			if (r.byteLength !== 0) {
				if (u + r.byteLength > t) throw await c.cancel().catch(() => void 0), n(t);
				o > 0 && s === void 0 && (r.byteLength <= o ? s = Buffer.alloc(o) : o = 0), s !== void 0 && u + r.byteLength <= s.byteLength ? s.set(r, u) : (s !== void 0 && (l.push(s.subarray(0, u)), s = void 0, o = 0), l.push(r)), u += r.byteLength;
			}
		}
	} finally {
		c.releaseLock();
	}
	if (s !== void 0) {
		if (u === s.byteLength) return s;
		let e = Buffer.alloc(u);
		return s.copy(e, 0, 0, u), e;
	}
	return Buffer.concat(l, u);
}
const REDIRECT_STATUSES = /* @__PURE__ */ new Set([
	301,
	302,
	303,
	307,
	308
]);
const NULL_BODY_STATUSES = /* @__PURE__ */ new Set([
	204,
	205,
	304
]);
const ZLIB_TOLERANT_OPTIONS = {
	finishFlush: constants.Z_SYNC_FLUSH,
	flush: constants.Z_SYNC_FLUSH
};
const BROTLI_TOLERANT_OPTIONS = {
	finishFlush: constants.BROTLI_OPERATION_FLUSH,
	flush: constants.BROTLI_OPERATION_FLUSH
};
const ZSTD_BOUNDED_OPTIONS = {
	finishFlush: constants.ZSTD_e_end,
	flush: constants.ZSTD_e_continue,
	params: { [constants.ZSTD_d_windowLogMax]: 23 }
};
const DECODERS = {
	br: () => createBrotliDecompress(BROTLI_TOLERANT_OPTIONS),
	deflate: () => new DeflateDecoder(),
	gzip: () => createGunzip(ZLIB_TOLERANT_OPTIONS),
	"x-gzip": () => createGunzip(ZLIB_TOLERANT_OPTIONS),
	zstd: () => createZstdDecompress(ZSTD_BOUNDED_OPTIONS)
};
var UnsafeDestinationError = class extends Error {
	constructor(e = `URL must not target localhost, private, link-local, or reserved IP addresses.`) {
		super(e), this.name = `UnsafeDestinationError`;
	}
};
var ResponseTooLargeError = class extends Error {
	constructor(e) {
		super(`Response too large (exceeds ${e} bytes).`), this.name = `ResponseTooLargeError`;
	}
};
function assertPublicHostname(e, t) {
	if (isBlockedDestinationHost(e, t)) throw new UnsafeDestinationError();
}
async function requestPublicDestination(e, t, n) {
	let r = typeof e == `string` ? new URL(e) : e;
	if (r.protocol !== `http:` && r.protocol !== `https:`) throw new UnsafeDestinationError(`URL must use http or https.`);
	assertPublicHostname(r.hostname, t);
	let i = n.signal;
	if (i?.aborted) throw abortReason(i);
	let a = function(e) {
		if (e.username === `` && e.password === ``) return e;
		let t = new URL(e.href);
		return t.username = ``, t.password = ``, t;
	}(r);
	let o = (n.method ?? `GET`).toUpperCase();
	let s = function(e, t) {
		let n = {};
		let r = !1;
		let i = !1;
		if (e !== void 0) for (let [t, a] of Object.entries(e)) {
			n[t] = a;
			let e = t.toLowerCase();
			e === `accept-encoding` && (r = !0), e === `content-length` && (i = !0);
		}
		return r || (n[`accept-encoding`] = `gzip, deflate, br`), t !== void 0 && !i && (n[`content-length`] = String(Buffer.byteLength(t, `utf8`))), n;
	}(n.headers, n.body);
	let c = a.protocol === `https:` ? https.request : http.request;
	let l = {
		agent: !1,
		headers: s,
		lookup: function(e) {
			return (t, n, r) => {
				lookup(t, {
					all: !0,
					verbatim: !0
				}, (i, a) => {
					if (i !== null) {
						r(i, ``, 0);
						return;
					}
					if (a.some(({ address: t }) => isBlockedDestinationHost(t, e))) {
						r(new UnsafeDestinationError(), ``, 0);
						return;
					}
					let o = n.family === void 0 || n.family === 0 ? a : a.filter(({ family: e }) => e === n.family);
					if (o.length === 0) {
						let e = Error(`Unable to resolve URL hostname "${t}" in the requested IP family.`);
						Object.assign(e, { code: `ENOTFOUND` }), r(e, ``, 0);
						return;
					}
					if (n.all === !0) {
						r(null, o);
						return;
					}
					let s = o[0];
					r(null, s.address, s.family);
				});
			};
		}(t),
		method: o,
		...i !== void 0 && { signal: i }
	};
	return await new Promise((e, t) => {
		let r = !1;
		let s = !1;
		let u;
		let resolveOnce = (t) => {
			r || (r = !0, e(t));
		};
		let rejectOnce = (e) => {
			r || (r = !0, t(e));
		};
		let d = c(a, l, (e) => {
			s = !0, u = e, handleResponse(d, e, o, n).then(resolveOnce, rejectOnce);
		});
		d.on(`upgrade`, (e, t) => {
			t.destroy(), d.destroy(), rejectOnce(TypeError(`Protocol upgrades are not supported.`));
		}), d.on(`error`, (e) => {
			s ? u !== void 0 && !u.destroyed && u.destroy(i?.aborted ? void 0 : e) : rejectOnce(i?.aborted ? abortReason(i) : e);
		}), d.on(`close`, () => {
			s || rejectOnce(i?.aborted ? abortReason(i) : Error(`Request closed before receiving a response.`));
		}), n.body === void 0 ? d.end() : d.end(n.body, `utf8`);
	});
}
async function handleResponse(e, t, n, r) {
	let i = t.statusCode ?? 0;
	let a = (t.statusMessage ?? ``).replace(/[^\t\x20-\x7e\x80-\xff]/g, ``);
	if (r.redirect === `error` && REDIRECT_STATUSES.has(i)) throw destroyQuietly(t, e), TypeError(`Unexpected redirect response.`);
	if (i < 200 || i > 599) throw destroyQuietly(t, e), TypeError(`Invalid HTTP status code: ${i}`);
	let o = function(e) {
		let t = new Headers();
		for (let n = 0; n + 1 < e.length; n += 2) {
			let r = e[n];
			let i = e[n + 1];
			try {
				t.append(r, i);
			} catch {}
		}
		return t;
	}(t.rawHeaders);
	if (NULL_BODY_STATUSES.has(i) || n === `HEAD` || r.redirect === `manual` && REDIRECT_STATUSES.has(i) && o.has(`location`)) return destroyQuietly(t, e), new Response(null, {
		headers: o,
		status: i,
		statusText: a
	});
	let s = function(e) {
		if (e === null) return;
		let t = Number.parseInt(e, 10);
		return Number.isFinite(t) && t >= 0 ? t : void 0;
	}(o.get(`content-length`));
	if (s !== void 0 && s > r.maxResponseSize) throw destroyQuietly(t, e), new ResponseTooLargeError(r.maxResponseSize);
	let c = function(e) {
		if (e === null || e.trim() === ``) return [];
		let t = e.split(`,`).map((e) => e.trim().toLowerCase()).filter((e) => e.length > 0 && e !== `identity`).reverse();
		return t.length > 5 ? `too-many` : t.every((e) => Object.hasOwn(DECODERS, e)) ? t : [];
	}(o.get(`content-encoding`));
	if (c === `too-many`) throw destroyQuietly(t, e), Error(`Too many content-encoding layers (exceeds 5).`);
	let l = await readBoundedNodeBody(e, t, c, r.maxResponseSize, r.signal);
	let u = l.byteLength === 0 ? null : l.buffer;
	return new Response(u, {
		headers: o,
		status: i,
		statusText: a
	});
}
async function readBoundedNodeBody(e, t, n, r, i) {
	let a = [t];
	let onAbort = () => {
		destroyQuietly(...a, e);
	};
	if (i !== void 0) {
		if (i.aborted) throw destroyQuietly(t, e), abortReason(i);
		i.addEventListener(`abort`, onAbort, { once: !0 });
	}
	try {
		let o = t;
		if (n.length > 0) {
			let e = t[Symbol.asyncIterator]();
			let s;
			for (; s === void 0;) {
				let n = await e.next();
				if (i?.aborted) throw abortReason(i);
				if (n.done) {
					if (!t.complete) throw Error(`Response stream closed before completion.`);
					return /* @__PURE__ */ new Uint8Array();
				}
				let a = toUint8Array(n.value);
				if (a.byteLength > 0) {
					if (a.byteLength > r) throw new ResponseTooLargeError(r);
					s = a;
				}
			}
			let c = Readable.from(replayChunks(s, e, r));
			let l = n.map((e) => DECODERS[e]());
			c.on(`error`, IGNORE_ERROR);
			for (let e of l) e.on(`error`, IGNORE_ERROR);
			a.push(c, ...l), o = c;
			for (let e = 0; e < l.length; e += 1) o = compose(o, l[e]), e + 1 < l.length && o.on(`error`, IGNORE_ERROR), a.push(o);
		}
		let s = [];
		let c = 0;
		for await (let t of o) {
			if (i?.aborted) throw destroyQuietly(...a, e), abortReason(i);
			let n = toUint8Array(t);
			if ((c += n.byteLength) > r) throw destroyQuietly(...a, e), new ResponseTooLargeError(r);
			s.push(n);
		}
		if (i?.aborted) throw abortReason(i);
		if (!t.complete) throw Error(`Response stream closed before completion.`);
		let l = new Uint8Array(c);
		let u = 0;
		for (let e of s) l.set(e, u), u += e.byteLength;
		return l;
	} catch (e) {
		throw i?.aborted ? abortReason(i) : e;
	} finally {
		i !== void 0 && i.removeEventListener(`abort`, onAbort), destroyQuietly(...a, e);
	}
}
async function* replayChunks(e, t, n) {
	let r = e.byteLength;
	for (yield e;;) {
		let e = await t.next();
		if (e.done) return;
		let i = toUint8Array(e.value);
		if (i.byteLength > 0) {
			if ((r += i.byteLength) > n) throw new ResponseTooLargeError(n);
			yield i;
		}
	}
}
var DeflateDecoder = class extends Transform {
	#e;
	#t;
	_read(e) {
		this.#e?.resume(), super._read(e);
	}
	_transform(e, t, n) {
		if (e.byteLength === 0) {
			n();
			return;
		}
		let r = e;
		if (this.#e === void 0) {
			if (this.#t !== void 0) r = Buffer.concat([this.#t, e]), this.#t = void 0;
			else if (e.byteLength === 1 && isPlausibleZlibHeaderStart(e[0])) {
				this.#t = Buffer.from(e), n();
				return;
			}
			this.#n(r);
		}
		let i = this.#e;
		i.write(r) ? n() : i.once(`drain`, () => n());
	}
	_flush(e) {
		if (this.#e === void 0) {
			if (this.#t === void 0) {
				e();
				return;
			}
			let t = this.#t;
			this.#t = void 0, this.#n(t), this.#e.write(t);
		}
		let t = !1;
		let finish = (n) => {
			t || (t = !0, e(n ?? void 0));
		};
		let n = this.#e;
		n.once(`end`, () => finish()), n.once(`error`, (e) => finish(e)), n.end();
	}
	_destroy(e, t) {
		this.#e !== void 0 && !this.#e.destroyed && (this.#e.on(`error`, () => {}), this.#e.destroy()), t(e);
	}
	#n(e) {
		let t = function(e) {
			if (e.byteLength < 2) return !1;
			let t = e[0];
			let n = e[1];
			return isPlausibleZlibHeaderStart(t) && (t << 8 | n) % 31 == 0;
		}(e) ? createInflate(ZLIB_TOLERANT_OPTIONS) : createInflateRaw(ZLIB_TOLERANT_OPTIONS);
		this.#e = t, t.on(`data`, (e) => {
			this.push(e) || t.pause();
		}), t.on(`error`, (e) => {
			this.destroyed || this.destroy(e);
		});
	}
};
function isPlausibleZlibHeaderStart(e) {
	return (e & 15) == 8 && e >> 4 <= 7;
}
function toUint8Array(e) {
	return e instanceof Uint8Array ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength) : new Uint8Array(Buffer.from(String(e)));
}
const IGNORE_ERROR = () => {};
function destroyQuietly(...e) {
	for (let t of e) t.off(`error`, IGNORE_ERROR), t.on(`error`, IGNORE_ERROR), t.destroyed || t.destroy();
}
function abortReason(e) {
	return e.reason ?? new DOMException(`The operation was aborted.`, `AbortError`);
}
const WEB_FETCH_DESTINATION_POLICY = { allowLoopback: !1 };
async function requestPublicUrl(e, t) {
	let n = parseHttpsUrl(e);
	for (let e = 0;; e++) {
		let r = e < 10;
		let i = await requestPublicDestination(n, WEB_FETCH_DESTINATION_POLICY, {
			headers: t.headers,
			maxResponseSize: t.maxResponseSize,
			...r && { redirect: `manual` },
			signal: t.signal
		});
		let a = i.headers.get(`location`);
		if (a !== null && REDIRECT_STATUSES.has(i.status) && r) {
			let r = parseHttpsUrl(new URL(a, n).toString());
			t.onRedirect !== void 0 && await t.onRedirect({
				from: n,
				redirectCount: e + 1,
				to: r
			}), n = r;
		} else return i;
	}
}
function parseHttpsUrl(e) {
	let t;
	try {
		t = new URL(e);
	} catch {
		throw Error(`URL must be a valid absolute https:// URL.`);
	}
	if (t.protocol !== `https:`) throw Error(`URL must start with https://`);
	return t;
}
export { UnsafeDestinationError, assertPublicHostname, maxBytesOf, parseHttpsUrl, readBoundedBytes, requestPublicDestination, requestPublicUrl };
